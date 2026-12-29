'use strict';
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const { randomUUID } = require('node:crypto');
const { WebSocketServer, WebSocket } = require('ws');

const port = Number(process.env.PORT || 3001);
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/art.js', ['art.js', 'text/javascript; charset=utf-8']],
  ['/game.js', ['game.js', 'text/javascript; charset=utf-8']],
  ['/world.js', ['world.js', 'text/javascript; charset=utf-8']]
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
function send(ws, value) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(value)); }
function broadcast(value, except) { for (const p of players.values()) if (p.ws !== except) send(p.ws, value); }
function publicPlayer(p) { return {id:p.id, name:p.name, x:p.x, y:p.y}; }
server.on('upgrade', (req, socket, head) => {
  if (new URL(req.url, 'http://localhost').pathname !== '/world') { socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws));
});
wss.on('connection', ws => {
  const id = randomUUID();
  const p = {id, name:'Traveler', x:9, y:13, ws, lastMove:0};
  players.set(id,p);
  send(ws,{type:'welcome', id, players:[...players.values()].map(publicPlayer)});
  broadcast({type:'join', player:publicPlayer(p)}, ws);
  ws.on('message', data => {
    let m; try { m=JSON.parse(data.toString()); } catch { return; }
    if (m.type === 'hello') {
      p.name=String(m.name || 'Traveler').replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,18) || 'Traveler';
      broadcast({type:'move', player:publicPlayer(p)}, ws);
    }
    if (m.type === 'move') {
      const now=Date.now(), x=Number(m.x), y=Number(m.y);
      if (now-p.lastMove<60 || !Number.isFinite(x) || !Number.isFinite(y) || x<0 || x>=38 || y<0 || y>=28) return;
      p.lastMove=now;p.x=Math.round(x*100)/100;p.y=Math.round(y*100)/100;
      broadcast({type:'move', player:publicPlayer(p)}, ws);
    }
  });
  ws.isAlive=true;ws.on('pong',()=>{ws.isAlive=true});
  ws.on('close', () => { players.delete(id);broadcast({type:'leave',id}); });
  ws.on('error', () => {});
});
setInterval(()=>{for(const ws of wss.clients){if(!ws.isAlive){ws.terminate();continue}ws.isAlive=false;ws.ping()}},30000).unref();
server.listen(port,'0.0.0.0',()=>console.log(`Embervale world listening on ${port}`));
