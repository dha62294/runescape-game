'use strict';
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const { randomUUID, randomBytes, createHash, timingSafeEqual, scrypt: scryptCallback } = require('node:crypto');
const { promisify } = require('node:util');
const { WebSocketServer, WebSocket } = require('ws');
const scrypt = promisify(scryptCallback);
const { REGROW, ENEMY_TYPES, SPELLS, WEAPONS, HAIR_STYLES, HAIR_COLORS, ARMORS, ACTIONS, DOGS, DOG_BARKS, createWorld } = require('./world-state.js');

const port = Number(process.env.PORT || 3001);
const hasKey = (obj, key) => Object.prototype.hasOwnProperty.call(obj, String(key));
const supabaseUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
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
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || req.socket.remoteAddress || 'unknown';
}
function checkLoginLimit(key) {
  const entry = loginAttempts.get(key);
  if (!entry) return null;
  const now = Date.now();
  if (entry.resetAt <= now) { loginAttempts.delete(key); return null; }
  if (entry.count < loginMaxAttempts) return null;
  return {seconds:Math.max(1, Math.ceil((entry.resetAt - now) / 1000))};
}
function recordLoginFailure(key) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) loginAttempts.set(key, {count:1, resetAt:now + loginWindowMs});
  else entry.count += 1;
}
function clearLoginFailures(key) { loginAttempts.delete(key); }
function sendJson(res, status, value) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'});
  res.end(JSON.stringify(value));
}
function supabaseHeaders(extra = {}) {
  return {apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, ...extra};
}
function readJsonBody(req, limit = 65536) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > limit) { reject(Object.assign(new Error('Request body is too large.'), {status:413})); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try { const raw = Buffer.concat(chunks).toString('utf8'); resolve(raw ? JSON.parse(raw) : {}); }
      catch { reject(Object.assign(new Error('Invalid JSON body.'), {status:400})); }
    });
    req.on('error', reject);
  });
}
function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const index = part.indexOf('=');
    if (index < 1) continue;
    try { out[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim()); } catch {}
  }
  return out;
}
function setSessionCookie(req, res, token, maxAge = sessionMaxAge) {
  const secure = req.headers['x-forwarded-proto'] === 'https' || Boolean(req.socket.encrypted);
  const value = token ? encodeURIComponent(token) : '';
  res.setHeader('Set-Cookie', `${sessionCookie}=${value}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`);
}
const hashToken = token => createHash('sha256').update(token).digest('hex');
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
    method:'POST',
    headers:supabaseHeaders({'Content-Type':'application/json', Prefer:'return=minimal'}),
    body:JSON.stringify({token_hash:hashToken(token), account_id:accountId, expires_at:expiresAt})
  });
  if (!response.ok) throw new Error(`Session create failed (${response.status}).`);
  return token;
}
async function getSession(req) {
  const token = parseCookies(req)[sessionCookie];
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const tokenHash = hashToken(token);
  const now = encodeURIComponent(new Date().toISOString());
  const sessionResponse = await fetch(`${supabaseUrl}/rest/v1/player_sessions?token_hash=eq.${tokenHash}&expires_at=gt.${now}&select=account_id&limit=1`, {headers:supabaseHeaders()});
  if (!sessionResponse.ok) throw new Error(`Session read failed (${sessionResponse.status}).`);
  const sessions = await sessionResponse.json();
  const session = Array.isArray(sessions) ? sessions[0] : null;
  if (!session) return null;
  const accountResponse = await fetch(`${supabaseUrl}/rest/v1/player_accounts?id=eq.${encodeURIComponent(session.account_id)}&select=id,username&limit=1`, {headers:supabaseHeaders()});
  if (!accountResponse.ok) throw new Error(`Account read failed (${accountResponse.status}).`);
  const accounts = await accountResponse.json();
  const account = Array.isArray(accounts) ? accounts[0] : null;
  return account ? {tokenHash, account} : null;
}
async function handleAuth(req, res, url) {
  if (url.pathname === '/api/auth/me' && req.method === 'GET') {
    if (!supabaseReady) { sendJson(res, 200, {user:null, configured:false}); return; }
    try {
      const session = await getSession(req);
      sendJson(res, 200, {user:session?.account || null, configured:true});
    } catch (error) {
      console.error('Auth check error:', error.message);
      sendJson(res, 502, {error:'Could not reach the account database.'});
    }
    return;
  }
  if (url.pathname === '/api/auth/logout' && req.method === 'POST') {
    try {
      const token = parseCookies(req)[sessionCookie];
      if (supabaseReady && token && /^[a-f0-9]{64}$/.test(token)) {
        await fetch(`${supabaseUrl}/rest/v1/player_sessions?token_hash=eq.${hashToken(token)}`, {method:'DELETE', headers:supabaseHeaders()});
      }
    } catch (error) { console.error('Logout error:', error.message); }
    setSessionCookie(req, res, '', 0);
    sendJson(res, 200, {ok:true});
    return;
  }
  if (!supabaseReady) { sendJson(res, 503, {configured:false, error:'Accounts are not configured on this server.'}); return; }
  if (req.method !== 'POST' || !['/api/auth/register', '/api/auth/login'].includes(url.pathname)) { sendJson(res, 404, {error:'Not found.'}); return; }
  try {
    const body = await readJsonBody(req);
    const username = String(body?.username || '').trim();
    const password = String(body?.password || '');
    if (!usernamePattern.test(username)) { sendJson(res, 400, {error:'Username must be 3-18 letters, numbers, _ or -.'}); return; }
    if (password.length < 6 || password.length > 72) { sendJson(res, 400, {error:'Password must be 6-72 characters.'}); return; }
    if (url.pathname === '/api/auth/register') {
      const passwordHash = await hashPassword(password);
      const response = await fetch(`${supabaseUrl}/rest/v1/player_accounts`, {
        method:'POST',
        headers:supabaseHeaders({'Content-Type':'application/json', Prefer:'return=representation'}),
        body:JSON.stringify({username, username_lower:username.toLowerCase(), password_hash:passwordHash})
      });
      if (response.status === 409) { sendJson(res, 409, {error:'That username is already taken.'}); return; }
      if (!response.ok) throw new Error(`Account create failed (${response.status}).`);
      const accounts = await response.json();
      const account = Array.isArray(accounts) ? accounts[0] : null;
      if (!account) throw new Error('Account create returned no account.');
      const token = await createSession(account.id);
      setSessionCookie(req, res, token);
      sendJson(res, 200, {ok:true, user:{id:account.id, username:account.username}});
      return;
    }
    const limitKey = `${clientIp(req)}|${username.toLowerCase()}`;
    const limited = checkLoginLimit(limitKey);
    if (limited) {
      const minutes = Math.ceil(limited.seconds / 60);
      const message = limited.seconds >= 60 ? `Too many login attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.` : `Too many login attempts. Try again in ${limited.seconds} second${limited.seconds === 1 ? '' : 's'}.`;
      sendJson(res, 429, {error:message});
      return;
    }
    const response = await fetch(`${supabaseUrl}/rest/v1/player_accounts?username_lower=eq.${encodeURIComponent(username.toLowerCase())}&select=id,username,password_hash&limit=1`, {headers:supabaseHeaders()});
    if (!response.ok) throw new Error(`Account read failed (${response.status}).`);
    const accounts = await response.json();
    const account = Array.isArray(accounts) ? accounts[0] : null;
    if (!account || !(await verifyPassword(password, account.password_hash))) {
      recordLoginFailure(limitKey);
      sendJson(res, 401, {error:'Wrong username or password.'});
      return;
    }
    clearLoginFailures(limitKey);
    const token = await createSession(account.id);
    setSessionCookie(req, res, token);
    sendJson(res, 200, {ok:true, user:{id:account.id, username:account.username}});
  } catch (error) {
    console.error('Auth error:', error.message);
    sendJson(res, error.status || 502, {error:error.status ? error.message : 'Could not reach the account database.'});
  }
}
async function handleProgress(req, res, url) {
  if (!supabaseReady) { sendJson(res, 503, {configured:false, error:'Cloud saves are not configured on this server.'}); return; }
  try {
    const session = await getSession(req);
    const account = session?.account || null;
    if (req.method === 'GET') {
      const key = account ? account.id : (url.searchParams.get('key') || '');
      if (!account && !progressKeyPattern.test(key)) { sendJson(res, 400, {error:'Invalid player key.'}); return; }
      const response = await fetch(`${supabaseUrl}/rest/v1/player_progress?player_key=eq.${encodeURIComponent(key)}&select=name,state,updated_at&limit=1`, {headers:supabaseHeaders()});
      if (!response.ok) throw new Error(`Supabase read failed (${response.status}).`);
      const rows = await response.json();
      const row = Array.isArray(rows) ? rows[0] : null;
      sendJson(res, 200, {save:row?.state ?? null, name:row?.name ?? null, updatedAt:row?.updated_at ?? null, account});
      return;
    }
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const bodyKey = account ? account.id : String(body?.key || '');
      if (!account && !progressKeyPattern.test(bodyKey)) { sendJson(res, 400, {error:'Invalid player key.'}); return; }
      if (!body.state || typeof body.state !== 'object' || Array.isArray(body.state)) { sendJson(res, 400, {error:'Invalid save data.'}); return; }
      const name = account ? account.username : (String(body.name || 'Traveler').replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,18) || 'Traveler');
      const state = {...body.state, savedAt: Number(body.state.savedAt) || Date.now()};
      const updatedAt = new Date().toISOString();
      const response = await fetch(`${supabaseUrl}/rest/v1/player_progress?on_conflict=player_key`, {
        method:'POST',
        headers:supabaseHeaders({'Content-Type':'application/json', Prefer:'resolution=merge-duplicates,return=minimal'}),
        body:JSON.stringify({player_key:bodyKey, name, state, updated_at:updatedAt})
      });
      if (!response.ok) throw new Error(`Supabase write failed (${response.status}).`);
      sendJson(res, 200, {ok:true, configured:true, updatedAt, account});
      return;
    }
    sendJson(res, 405, {error:'Method not allowed.'});
  } catch (error) {
    console.error('Progress sync error:', error.message);
    sendJson(res, error.status || 502, {error:error.status ? error.message : 'Could not reach the save database.'});
  }
}
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/art.js', ['art.js', 'text/javascript; charset=utf-8']],
  ['/game.js', ['game.js', 'text/javascript; charset=utf-8']],
  ['/world.js', ['world.js', 'text/javascript; charset=utf-8']],
  ['/world-state.js', ['world-state.js', 'text/javascript; charset=utf-8']]
]);
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/health') {
    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({ok:true, players:players.size, supabase:supabaseReady}));
    return;
  }
  if (url.pathname === '/api/progress') { handleProgress(req, res, url); return; }
  if (url.pathname.startsWith('/api/auth/')) { handleAuth(req, res, url); return; }
  const file = files.get(url.pathname);
  if (!file || req.method !== 'GET') { res.writeHead(404); res.end('Not found'); return; }
  const [name, type] = file;
  res.writeHead(200, {'Content-Type':type, 'Cache-Control':'public, max-age=60'});
  fs.createReadStream(path.join(__dirname, name)).pipe(res);
});
const wss = new WebSocketServer({noServer:true, maxPayload:1024});
const players = new Map();
const world = createWorld();
function send(ws, value) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(value)); }
function broadcast(value, except) { for (const p of players.values()) if (p.ws !== except) send(p.ws, value); }
function publicPlayer(p) { return {id:p.id, name:p.name, x:p.x, y:p.y, weapon:p.weapon, hairStyle:p.hairStyle, hairColor:p.hairColor, armor:p.armor}; }
function inRange(p, target) { return Math.abs(p.x-target.x)+Math.abs(p.y-target.y) <= 3; }
function worldSnapshot() {
  const now = Date.now();
  return {
    nodes: Object.fromEntries([...world.nodes.values()].filter(n => n.cool > now).map(n => [n.id, n.cool])),
    enemies: world.enemies.map(({id,type,hp,deadUntil}) => ({id,type,hp,deadUntil})),
    t: now
  };
}
server.on('upgrade', (req, socket, head) => {
  if (new URL(req.url, 'http://localhost').pathname !== '/world') { socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws));
});
wss.on('connection', ws => {
  const id = randomUUID();
  const p = {id, name:'Traveler', x:9, y:13, weapon:'training', hairStyle:'short', hairColor:'brown', armor:'cloth', ws, lastMove:0, lastGather:0, lastAttack:0, lastCast:0, lastAction:0, lastChat:0, lastBark:0};
  players.set(id,p);
  send(ws,{type:'welcome', id, players:[...players.values()].map(publicPlayer), ...worldSnapshot()});
  broadcast({type:'join', player:publicPlayer(p)}, ws);
  ws.on('message', data => {
    let m; try { m=JSON.parse(data.toString()); } catch { return; }
    if (m.type === 'hello') {
      p.name=String(m.name || 'Traveler').replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,18) || 'Traveler';
      if (WEAPONS.includes(m.weapon)) p.weapon = m.weapon;
      if (hasKey(HAIR_STYLES, m.hairStyle)) p.hairStyle = m.hairStyle;
      if (hasKey(HAIR_COLORS, m.hairColor)) p.hairColor = m.hairColor;
      if (hasKey(ARMORS, m.armor)) p.armor = m.armor;
      broadcast({type:'move', player:publicPlayer(p)}, ws);
    }
    if (m.type === 'appearance') {
      if (hasKey(HAIR_STYLES, m.hairStyle)) p.hairStyle = m.hairStyle;
      if (hasKey(HAIR_COLORS, m.hairColor)) p.hairColor = m.hairColor;
      if (hasKey(ARMORS, m.armor)) p.armor = m.armor;
      broadcast({type:'move', player:publicPlayer(p)}, ws);
    }
    if (m.type === 'weapon') {
      if (WEAPONS.includes(m.weapon)) { p.weapon = m.weapon; broadcast({type:'move', player:publicPlayer(p)}); }
    }
    if (m.type === 'action') {
      const kind = String(m.kind || '');
      if (!ACTIONS.includes(kind)) return;
      const now = Date.now();
      if (now-p.lastAction<150) return;
      p.lastAction = now;
      const label = typeof m.label === 'string' ? m.label.replace(/[^+\dA-Za-z !]/g,'').slice(0,20) : '';
      broadcast({type:'action', by:id, kind, label, x:p.x, y:p.y, t:now});
    }
    if (m.type === 'chat') {
      const text = String(m.text || '').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,120);
      if (!text) return;
      const now = Date.now();
      if (now-p.lastChat<400) return;
      p.lastChat = now;
      broadcast({type:'chat', by:id, name:p.name, text, t:now});
    }
    if (m.type === 'bark') {
      const dog = DOGS.find(d => d.id === String(m.id || ''));
      if (!dog) return;
      const now = Date.now();
      if (now-p.lastBark<350) return;
      p.lastBark = now;
      const barks = DOG_BARKS[dog.id] || ['Woof!'];
      const text = barks[Math.floor(Math.random()*barks.length)];
      broadcast({type:'bark', by:id, dog:dog.id, text, t:now});
    }
    if (m.type === 'move') {
      const now=Date.now(), x=Number(m.x), y=Number(m.y);
      if (now-p.lastMove<60 || !Number.isFinite(x) || !Number.isFinite(y) || x<0 || x>=38 || y<0 || y>=28) return;
      p.lastMove=now;p.x=Math.round(x*100)/100;p.y=Math.round(y*100)/100;
      broadcast({type:'move', player:publicPlayer(p)}, ws);
    }
    if (m.type === 'gather') {
      const node = world.nodes.get(String(m.id || ''));
      if (!node) return;
      const now = Date.now();
      if (now-p.lastGather<120) return;
      if (!inRange(p,node)) { send(ws,{type:'reject', message:'Move closer to reach that resource.'}); return; }
      if (node.cool > now) { const seconds=Math.ceil((node.cool-now)/1000);const message=node.type==='tree'?`This tree regrows in ${seconds}s.`:node.type==='fish'?`The fishing spot is available again in ${seconds}s.`:`This ore regrows in ${seconds}s.`;send(ws,{type:'reject', message}); return; }
      p.lastGather = now;
      node.cool = now + REGROW[node.type];
      broadcast({type:'node', id:node.id, cool:node.cool, by:id, t:now});
    }
    if (m.type === 'attack') {
      const e = world.enemies.find(e => e.id === String(m.id || ''));
      if (!e) return;
      const now = Date.now();
      if (now-p.lastAttack<700) return;
      if (!inRange(p,e)) { send(ws,{type:'reject', message:`Move closer to fight that ${ENEMY_TYPES[e.type].name.toLowerCase()}.`}); return; }
      if (e.deadUntil > now) { send(ws,{type:'reject', message:`That ${ENEMY_TYPES[e.type].name.toLowerCase()} is already defeated.`}); return; }
      const damage = Math.max(1, Math.min(60, Math.round(Number(m.damage) || 14)));
      p.lastAttack = now;
      e.hp = Math.max(0, e.hp - damage);
      const killed = e.hp === 0;
      if (killed) e.deadUntil = now + ENEMY_TYPES[e.type].respawn;
      broadcast({type:'enemy', id:e.id, hp:e.hp, deadUntil:e.deadUntil, by:id, damage, killed, t:now});
    }
    if (m.type === 'cast') {
      const spellKey = String(m.spell || '');
      const spell = SPELLS[spellKey];
      if (!spell) return;
      if (spell.heal && m.target != null) { send(ws,{type:'reject', message:`${spell.name} can only heal you.`}); return; }
      const now = Date.now();
      if (now-p.lastCast<spell.cooldown) return;
      let e = null;
      if (!spell.heal) {
        e = world.enemies.find(en => en.id === String(m.target || ''));
        if (!e || e.deadUntil > now) return;
        if (Math.abs(p.x-e.x)+Math.abs(p.y-e.y) > spell.range) { send(ws,{type:'reject', message:`Move closer to cast ${spell.name}.`}); return; }
      }
      p.lastCast = now;
      broadcast({type:'cast', by:id, spell:spellKey, x:p.x, y:p.y, tx:e?e.x:p.x, ty:e?e.y:p.y, t:now});
      if (e) {
        const lvl = Math.min(20, Math.max(1, Math.round(Number(m.level) || 1)));
        const damage = spell.damage + (lvl-1)*2;
        e.hp = Math.max(0, e.hp - damage);
        const killed = e.hp === 0;
        if (killed) e.deadUntil = now + ENEMY_TYPES[e.type].respawn;
        broadcast({type:'enemy', id:e.id, hp:e.hp, deadUntil:e.deadUntil, by:id, damage, killed, spell:spellKey, t:now});
      }
    }
  });
  ws.isAlive=true;ws.on('pong',()=>{ws.isAlive=true});
  ws.on('close', () => { players.delete(id);broadcast({type:'leave',id}); });
  ws.on('error', () => {});
});
setInterval(()=>{
  const now = Date.now();
  for (const [key, entry] of loginAttempts) if (entry.resetAt <= now) loginAttempts.delete(key);
  for (const e of world.enemies) {
    if (e.deadUntil && e.deadUntil <= now) {
      e.hp = ENEMY_TYPES[e.type].hp;
      e.deadUntil = 0;
      broadcast({type:'enemy', id:e.id, hp:e.hp, deadUntil:0, t:now});
    }
  }
},500).unref();
setInterval(()=>{for(const ws of wss.clients){if(!ws.isAlive){ws.terminate();continue}ws.isAlive=false;ws.ping()}},30000).unref();
server.listen(port,'0.0.0.0',()=>console.log(`Embervale world listening on ${port}`));
