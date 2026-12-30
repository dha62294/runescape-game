/*
 * Embervale HTTP server and static file routes.
 */
'use strict';

const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const { port, supabaseReady } = require('./config.js');
const { players } = require('./state.js');
const { handleAuth } = require('./auth.js');
const { handleProgress } = require('./progress-routes.js');
const { handleUpgrade, startWorldLoops } = require('./sockets.js');

const projectRoot = path.join(__dirname, '..');
const jsRoot = path.join(projectRoot, 'js');
const rootFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
]);

function serveFile(res, filePath, type) {
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'public, max-age=60' });
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(404);
      res.end('Not found');
    } else res.destroy();
  });
  stream.pipe(res);
}

function resolveJsFile(pathname) {
  let relative;
  try {
    relative = decodeURIComponent(pathname.slice('/js/'.length));
  } catch {
    return null;
  }
  if (!relative || relative.includes('\0') || !relative.endsWith('.js')) return null;
  const filePath = path.resolve(jsRoot, relative);
  if (!filePath.startsWith(jsRoot + path.sep)) return null;
  try {
    if (!fs.statSync(filePath).isFile()) return null;
  } catch {
    return null;
  }
  return filePath;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, players: players.size, supabase: supabaseReady }));
    return;
  }
  if (url.pathname === '/api/progress') {
    handleProgress(req, res, url);
    return;
  }
  if (url.pathname.startsWith('/api/auth/')) {
    handleAuth(req, res, url);
    return;
  }
  if (req.method !== 'GET') {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const rootFile = rootFiles.get(url.pathname);
  if (rootFile) {
    serveFile(res, path.join(projectRoot, rootFile[0]), rootFile[1]);
    return;
  }
  if (url.pathname.startsWith('/js/')) {
    const filePath = resolveJsFile(url.pathname);
    if (filePath) {
      serveFile(res, filePath, 'text/javascript; charset=utf-8');
      return;
    }
  }
  res.writeHead(404);
  res.end('Not found');
});

server.on('upgrade', handleUpgrade);
startWorldLoops();
server.listen(port, '0.0.0.0', () => console.log(`Embervale world listening on ${port}`));
