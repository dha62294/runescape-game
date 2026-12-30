/*
 * Passwords, sessions, login limits, and the account HTTP API.
 */
'use strict';

const { randomBytes, createHash, timingSafeEqual, scrypt: scryptCallback } = require('node:crypto');
const { promisify } = require('node:util');
const {
  supabaseUrl,
  supabaseReady,
  supabaseHeaders,
  sessionCookie,
  sessionMaxAge,
  usernamePattern,
  parseCookies,
  setSessionCookie,
  sendJson,
  readJsonBody,
  clientIp,
  checkLoginLimit,
  recordLoginFailure,
  clearLoginFailures,
} = require('./config.js');
const { players, send } = require('./state.js');
const { flushProgress } = require('./progress.js');

const scrypt = promisify(scryptCallback);
const hashToken = (token) => createHash('sha256').update(token).digest('hex');

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${hash.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  const [scheme, salt, hashHex] = String(stored || '').split('$');
  if (scheme !== 'scrypt' || !salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scrypt(password, salt, expected.length || 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

async function createSession(accountId) {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + sessionMaxAge * 1000).toISOString();
  const response = await fetch(`${supabaseUrl}/rest/v1/player_sessions`, {
    method: 'POST',
    headers: supabaseHeaders({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
    body: JSON.stringify({ token_hash: hashToken(token), account_id: accountId, expires_at: expiresAt }),
  });
  if (!response.ok) throw new Error(`Session create failed (${response.status}).`);
  return token;
}

async function clearAccountSessions(accountId) {
  const response = await fetch(
    `${supabaseUrl}/rest/v1/player_sessions?account_id=eq.${encodeURIComponent(accountId)}`,
    { method: 'DELETE', headers: supabaseHeaders() },
  );
  if (!response.ok) throw new Error(`Session cleanup failed (${response.status}).`);
}

async function endAccountConnections(
  accountId,
  keepTokenHash,
  message = 'This account was signed in on another device.',
) {
  const targets = [...players.values()].filter((p) => p.account?.id === accountId && p.sessionHash !== keepTokenHash);
  for (const p of targets) {
    if (p.saveTimer) {
      clearTimeout(p.saveTimer);
      p.saveTimer = null;
    }
    if (p.positionDirty || p.manaDirty) {
      p.dirty = true;
      p.positionDirty = false;
      p.manaDirty = false;
    }
    const started = Date.now();
    while (p.saving && Date.now() - started < 1500) await new Promise((resolve) => setTimeout(resolve, 25));
    try {
      await flushProgress(p);
    } catch {}
    p.canPersist = false;
    send(p.ws, { type: 'session_end', message });
    p.ws.close(4001, 'Session ended');
  }
}

async function getSession(req) {
  const token = parseCookies(req)[sessionCookie];
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const tokenHash = hashToken(token);
  const now = encodeURIComponent(new Date().toISOString());
  const sessionResponse = await fetch(
    `${supabaseUrl}/rest/v1/player_sessions?token_hash=eq.${tokenHash}&expires_at=gt.${now}&select=account_id&limit=1`,
    { headers: supabaseHeaders() },
  );
  if (!sessionResponse.ok) throw new Error(`Session read failed (${sessionResponse.status}).`);
  const sessions = await sessionResponse.json();
  const session = Array.isArray(sessions) ? sessions[0] : null;
  if (!session) return null;
  const accountResponse = await fetch(
    `${supabaseUrl}/rest/v1/player_accounts?id=eq.${encodeURIComponent(session.account_id)}&select=id,username&limit=1`,
    { headers: supabaseHeaders() },
  );
  if (!accountResponse.ok) throw new Error(`Account read failed (${accountResponse.status}).`);
  const accounts = await accountResponse.json();
  const account = Array.isArray(accounts) ? accounts[0] : null;
  return account ? { tokenHash, account } : null;
}

async function handleAuth(req, res, url) {
  if (url.pathname === '/api/auth/me' && req.method === 'GET') {
    if (!supabaseReady) {
      sendJson(res, 200, { user: null, configured: false });
      return;
    }
    try {
      const session = await getSession(req);
      sendJson(res, 200, { user: session?.account || null, configured: true });
    } catch (error) {
      console.error('Auth check error:', error.message);
      sendJson(res, 502, { error: 'Could not reach the account database.' });
    }
    return;
  }
  if (url.pathname === '/api/auth/logout' && req.method === 'POST') {
    try {
      const token = parseCookies(req)[sessionCookie];
      if (supabaseReady && token && /^[a-f0-9]{64}$/.test(token)) {
        const session = await getSession(req);
        if (session) {
          await clearAccountSessions(session.account.id);
          await endAccountConnections(session.account.id, null, 'You signed out.');
        } else {
          await fetch(`${supabaseUrl}/rest/v1/player_sessions?token_hash=eq.${hashToken(token)}`, {
            method: 'DELETE',
            headers: supabaseHeaders(),
          });
        }
      }
    } catch (error) {
      console.error('Logout error:', error.message);
    }
    setSessionCookie(req, res, '', 0);
    sendJson(res, 200, { ok: true });
    return;
  }
  if (!supabaseReady) {
    sendJson(res, 503, { configured: false, error: 'Accounts are not configured on this server.' });
    return;
  }
  if (req.method !== 'POST' || !['/api/auth/register', '/api/auth/login'].includes(url.pathname)) {
    sendJson(res, 404, { error: 'Not found.' });
    return;
  }
  try {
    const body = await readJsonBody(req);
    const username = String(body?.username || '').trim();
    const password = String(body?.password || '');
    if (!usernamePattern.test(username)) {
      sendJson(res, 400, { error: 'Username must be 3-18 letters, numbers, _ or -.' });
      return;
    }
    if (password.length < 6 || password.length > 72) {
      sendJson(res, 400, { error: 'Password must be 6-72 characters.' });
      return;
    }
    if (url.pathname === '/api/auth/register') {
      const passwordHash = await hashPassword(password);
      const response = await fetch(`${supabaseUrl}/rest/v1/player_accounts`, {
        method: 'POST',
        headers: supabaseHeaders({ 'Content-Type': 'application/json', Prefer: 'return=representation' }),
        body: JSON.stringify({ username, username_lower: username.toLowerCase(), password_hash: passwordHash }),
      });
      if (response.status === 409) {
        sendJson(res, 409, { error: 'That username is already taken.' });
        return;
      }
      if (!response.ok) throw new Error(`Account create failed (${response.status}).`);
      const accounts = await response.json();
      const account = Array.isArray(accounts) ? accounts[0] : null;
      if (!account) throw new Error('Account create returned no account.');
      const token = await createSession(account.id);
      setSessionCookie(req, res, token);
      sendJson(res, 200, { ok: true, user: { id: account.id, username: account.username } });
      return;
    }
    const limitKey = `${clientIp(req)}|${username.toLowerCase()}`;
    const limited = checkLoginLimit(limitKey);
    if (limited) {
      const minutes = Math.ceil(limited.seconds / 60);
      const message =
        limited.seconds >= 60
          ? `Too many login attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`
          : `Too many login attempts. Try again in ${limited.seconds} second${limited.seconds === 1 ? '' : 's'}.`;
      sendJson(res, 429, { error: message });
      return;
    }
    const response = await fetch(
      `${supabaseUrl}/rest/v1/player_accounts?username_lower=eq.${encodeURIComponent(username.toLowerCase())}&select=id,username,password_hash&limit=1`,
      { headers: supabaseHeaders() },
    );
    if (!response.ok) throw new Error(`Account read failed (${response.status}).`);
    const accounts = await response.json();
    const account = Array.isArray(accounts) ? accounts[0] : null;
    if (!account || !(await verifyPassword(password, account.password_hash))) {
      recordLoginFailure(limitKey);
      sendJson(res, 401, { error: 'Wrong username or password.' });
      return;
    }
    clearLoginFailures(limitKey);
    await clearAccountSessions(account.id);
    const token = await createSession(account.id);
    await endAccountConnections(account.id, hashToken(token));
    setSessionCookie(req, res, token);
    sendJson(res, 200, { ok: true, user: { id: account.id, username: account.username } });
  } catch (error) {
    console.error('Auth error:', error.message);
    sendJson(res, error.status || 502, {
      error: error.status ? error.message : 'Could not reach the account database.',
    });
  }
}

module.exports = {
  hashToken,
  hashPassword,
  verifyPassword,
  createSession,
  clearAccountSessions,
  endAccountConnections,
  getSession,
  handleAuth,
};
