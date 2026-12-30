/*
 * Server configuration and shared HTTP/auth helpers for Embervale.
 */
'use strict';

const port = Number(process.env.PORT || 3001);
const hasKey = (obj, key) => Object.prototype.hasOwnProperty.call(obj, String(key));
const supabaseUrl = String(process.env.SUPABASE_URL || '')
  .trim()
  .replace(/\/+$/, '');
const supabaseKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || '').trim();
const supabaseReady = Boolean(supabaseUrl && supabaseKey);
const progressKeyPattern = /^[A-Za-z0-9_-]{16,80}$/;
const usernamePattern = /^[A-Za-z0-9_-]{3,18}$/;
const sessionCookie = 'embervale_session';
const sessionMaxAge = 60 * 60 * 24 * 30;
const loginAttempts = new Map();
const loginMaxAttempts = 5;
const loginWindowMs = 10 * 60 * 1000;

function clientIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '')
    .split(',')[0]
    .trim();
  return forwarded || req.socket.remoteAddress || 'unknown';
}

function checkLoginLimit(key) {
  const entry = loginAttempts.get(key);
  if (!entry) return null;
  const now = Date.now();
  if (entry.resetAt <= now) {
    loginAttempts.delete(key);
    return null;
  }
  if (entry.count < loginMaxAttempts) return null;
  return { seconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
}

function recordLoginFailure(key) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) loginAttempts.set(key, { count: 1, resetAt: now + loginWindowMs });
  else entry.count += 1;
}

function clearLoginFailures(key) {
  loginAttempts.delete(key);
}

function sendJson(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

function supabaseHeaders(extra = {}) {
  return { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, ...extra };
}

function readJsonBody(req, limit = 65536) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error('Request body is too large.'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON body.'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const index = part.indexOf('=');
    if (index < 1) continue;
    try {
      out[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
    } catch {}
  }
  return out;
}

function setSessionCookie(req, res, token, maxAge = sessionMaxAge) {
  const secure = req.headers['x-forwarded-proto'] === 'https' || Boolean(req.socket.encrypted);
  const value = token ? encodeURIComponent(token) : '';
  res.setHeader(
    'Set-Cookie',
    `${sessionCookie}=${value}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`,
  );
}

module.exports = {
  port,
  hasKey,
  supabaseUrl,
  supabaseKey,
  supabaseReady,
  progressKeyPattern,
  usernamePattern,
  sessionCookie,
  sessionMaxAge,
  loginAttempts,
  loginMaxAttempts,
  loginWindowMs,
  clientIp,
  checkLoginLimit,
  recordLoginFailure,
  clearLoginFailures,
  sendJson,
  supabaseHeaders,
  readJsonBody,
  parseCookies,
  setSessionCookie,
};
