/*
 * WebSocket world server: upgrade auth, connection setup, and game loops.
 */
'use strict';

const { randomUUID } = require('node:crypto');
const { WebSocketServer } = require('ws');
const { supabaseReady, loginAttempts } = require('./config.js');
const { players, world, send, broadcast, publicPlayer, worldSnapshot } = require('./state.js');
const { getSession } = require('./auth.js');
const {
  sanitizeProgress,
  syncPlayerFromProgress,
  sendProgress,
  queueProgressSave,
  flushProgress,
  fetchProgressState,
} = require('./progress.js');
const { handleMessage } = require('./actions.js');
const { tickCooking } = require('./economy.js');
const { tickFishing, tickFishingSpots } = require('./fishing.js');
const { ENEMY_TYPES, maxManaFor } = require('../js/shared/world-state/index.js');

const wss = new WebSocketServer({ noServer: true, maxPayload: 1024 });

async function handleUpgrade(req, socket, head) {
  if (new URL(req.url, 'http://localhost').pathname !== '/world') {
    socket.destroy();
    return;
  }
  let session = null,
    loaded = null;
  if (supabaseReady) {
    try {
      session = await getSession(req);
    } catch (error) {
      console.error('World auth error:', error.message);
    }
    if (session?.account) {
      try {
        loaded = await fetchProgressState(session.account.id);
      } catch (error) {
        console.error('World progress load error:', error.message);
      }
    }
  }
  if (socket.destroyed) return;
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, session, loaded));
}

wss.on('connection', (ws, session, loaded) => {
  const id = randomUUID();
  const account = session?.account && loaded ? session.account : null;
  const p = {
    id,
    name: 'Traveler',
    area: 'overworld',
    x: 9,
    y: 13,
    weapon: 'training',
    hairStyle: 'short',
    hairColor: 'brown',
    beardStyle: 'none',
    armor: 'cloth',
    ws,
    account,
    sessionHash: session?.tokenHash || null,
    progress: null,
    canPersist: false,
    dirty: false,
    saving: false,
    saveAgain: false,
    saveTimer: null,
    positionDirty: false,
    manaDirty: false,
    lastManaAt: Date.now(),
    lastShop: 0,
    lastMove: 0,
    lastGather: 0,
    lastAttack: 0,
    lastCast: 0,
    lastAction: 0,
    lastChat: 0,
    lastBark: 0,
    cookJob: null,
    fishJob: null,
  };
  if (account) {
    p.progress = sanitizeProgress(loaded.state);
    p.canPersist = true;
    p.name = account.username;
    syncPlayerFromProgress(p);
  }
  players.set(id, p);
  send(ws, { type: 'welcome', id, players: [...players.values()].map(publicPlayer), ...worldSnapshot() });
  if (account) {
    sendProgress(p, { initial: true });
    if (!loaded.found) queueProgressSave(p, 50);
  }
  broadcast({ type: 'join', player: publicPlayer(p) }, ws);
  ws.on('message', (data) => {
    let m;
    try {
      m = JSON.parse(data.toString());
    } catch {
      return;
    }
    handleMessage(p, m);
  });
  ws.isAlive = true;
  ws.on('pong', () => {
    ws.isAlive = true;
  });
  ws.on('close', () => {
    players.delete(id);
    broadcast({ type: 'leave', id });
    if (p.account && p.progress) {
      if (p.saveTimer) {
        clearTimeout(p.saveTimer);
        p.saveTimer = null;
      }
      if (p.positionDirty || p.manaDirty) {
        p.dirty = true;
        p.positionDirty = false;
        p.manaDirty = false;
      }
      if (p.dirty) flushProgress(p);
    }
  });
  ws.on('error', () => {});
});

function startWorldLoops() {
  setInterval(() => tickCooking(Date.now()), 100).unref();
  setInterval(() => {
    const now = Date.now();
    tickFishing(now);
    tickFishingSpots(now);
  }, 200).unref();
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of loginAttempts) if (entry.resetAt <= now) loginAttempts.delete(key);
    for (const p of players.values()) {
      if (p.account && p.progress && now - p.lastManaAt >= 1100) {
        p.lastManaAt = now;
        const maxMp = maxManaFor(p.progress.xp.magic);
        if (p.progress.mp < maxMp) {
          p.progress.mp = Math.min(maxMp, p.progress.mp + 1);
          p.manaDirty = true;
          send(p.ws, { type: 'mana', mp: p.progress.mp });
        }
      }
    }
    for (const e of world.enemies) {
      if (e.deadUntil && e.deadUntil <= now) {
        e.hp = ENEMY_TYPES[e.type].hp;
        e.deadUntil = 0;
        broadcast({ type: 'enemy', id: e.id, hp: e.hp, deadUntil: 0, t: now });
      }
    }
  }, 500).unref();
  setInterval(() => {
    for (const p of players.values()) {
      if (!p.account || !p.progress) continue;
      if (p.positionDirty || p.manaDirty) {
        p.positionDirty = false;
        p.manaDirty = false;
        queueProgressSave(p, 0);
      }
    }
  }, 8000).unref();
  setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.isAlive) {
        ws.terminate();
        continue;
      }
      ws.isAlive = false;
      ws.ping();
    }
  }, 30000).unref();
}

module.exports = { wss, handleUpgrade, startWorldLoops };
