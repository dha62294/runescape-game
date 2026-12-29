'use strict';
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const { randomUUID } = require('node:crypto');
const { WebSocketServer, WebSocket } = require('ws');
const { REGROW, ENEMY_TYPES, SPELLS, WEAPONS, ACTIONS, DOGS, DOG_BARKS, createWorld } = require('./world-state.js');

const port = Number(process.env.PORT || 3001);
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
    res.end(JSON.stringify({ok:true, players:players.size}));
    return;
  }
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
function publicPlayer(p) { return {id:p.id, name:p.name, x:p.x, y:p.y, weapon:p.weapon}; }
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
  const p = {id, name:'Traveler', x:9, y:13, weapon:'training', ws, lastMove:0, lastGather:0, lastAttack:0, lastCast:0, lastAction:0, lastChat:0, lastBark:0};
  players.set(id,p);
  send(ws,{type:'welcome', id, players:[...players.values()].map(publicPlayer), ...worldSnapshot()});
  broadcast({type:'join', player:publicPlayer(p)}, ws);
  ws.on('message', data => {
    let m; try { m=JSON.parse(data.toString()); } catch { return; }
    if (m.type === 'hello') {
      p.name=String(m.name || 'Traveler').replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,18) || 'Traveler';
      if (WEAPONS.includes(m.weapon)) p.weapon = m.weapon;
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
