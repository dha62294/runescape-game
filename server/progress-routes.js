/*
 * HTTP route for cloud progress fallback endpoints.
 */
'use strict';

const {
  supabaseUrl,
  supabaseReady,
  supabaseHeaders,
  progressKeyPattern,
  sendJson,
  readJsonBody,
} = require('./config.js');
const { getSession } = require('./auth.js');

async function handleProgress(req, res, url) {
  if (!supabaseReady) {
    sendJson(res, 503, { configured: false, error: 'Cloud saves are not configured on this server.' });
    return;
  }
  try {
    const session = await getSession(req);
    const account = session?.account || null;
    if (req.method === 'GET') {
      const key = account ? account.id : url.searchParams.get('key') || '';
      if (!account && !progressKeyPattern.test(key)) {
        sendJson(res, 400, { error: 'Invalid player key.' });
        return;
      }
      const response = await fetch(
        `${supabaseUrl}/rest/v1/player_progress?player_key=eq.${encodeURIComponent(key)}&select=name,state,updated_at&limit=1`,
        { headers: supabaseHeaders() },
      );
      if (!response.ok) throw new Error(`Supabase read failed (${response.status}).`);
      const rows = await response.json();
      const row = Array.isArray(rows) ? rows[0] : null;
      sendJson(res, 200, {
        save: row?.state ?? null,
        name: row?.name ?? null,
        updatedAt: row?.updated_at ?? null,
        account,
      });
      return;
    }
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const bodyKey = account ? account.id : String(body?.key || '');
      if (!account && !progressKeyPattern.test(bodyKey)) {
        sendJson(res, 400, { error: 'Invalid player key.' });
        return;
      }
      if (!body.state || typeof body.state !== 'object' || Array.isArray(body.state)) {
        sendJson(res, 400, { error: 'Invalid save data.' });
        return;
      }
      const name = account
        ? account.username
        : String(body.name || 'Traveler')
            .replace(/[^a-zA-Z0-9 _-]/g, '')
            .trim()
            .slice(0, 18) || 'Traveler';
      const state = { ...body.state, savedAt: Number(body.state.savedAt) || Date.now() };
      const updatedAt = new Date().toISOString();
      const response = await fetch(`${supabaseUrl}/rest/v1/player_progress?on_conflict=player_key`, {
        method: 'POST',
        headers: supabaseHeaders({
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal',
        }),
        body: JSON.stringify({ player_key: bodyKey, name, state, updated_at: updatedAt }),
      });
      if (!response.ok) throw new Error(`Supabase write failed (${response.status}).`);
      sendJson(res, 200, { ok: true, configured: true, updatedAt, account });
      return;
    }
    sendJson(res, 405, { error: 'Method not allowed.' });
  } catch (error) {
    console.error('Progress sync error:', error.message);
    sendJson(res, error.status || 502, { error: error.status ? error.message : 'Could not reach the save database.' });
  }
}

module.exports = { handleProgress };
