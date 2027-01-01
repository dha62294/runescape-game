/*
 * Shared in-memory state for the Embervale world server.
 */
'use strict';

const { WebSocket } = require('ws');
const { createWorld } = require('../js/shared/world-state/index.js');

const players = new Map();
const world = createWorld();

function send(ws, value) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(value));
}

function broadcast(value, except) {
  for (const p of players.values()) if (p.ws !== except) send(p.ws, value);
}

function publicPlayer(p) {
  return {
    id: p.id,
    name: p.name,
    area: p.area || 'overworld',
    x: p.x,
    y: p.y,
    weapon: p.weapon,
    hairStyle: p.hairStyle,
    hairColor: p.hairColor,
    beardStyle: p.beardStyle,
    armor: p.armor,
  };
}

function inRange(p, target) {
  return Math.abs(p.x - target.x) + Math.abs(p.y - target.y) <= 3;
}

function worldSnapshot() {
  const now = Date.now();
  const spots = [...world.nodes.values()]
    .filter((n) => n.type === 'fish' || n.type === 'deepfish')
    .map(({ id, type, x, y }) => ({ id, type, x, y }));
  return {
    nodes: Object.fromEntries([...world.nodes.values()].filter((n) => n.cool > now).map((n) => [n.id, n.cool])),
    spots,
    enemies: world.enemies.map(({ id, type, area, hp, deadUntil }) => ({ id, type, area, hp, deadUntil })),
    t: now,
  };
}

module.exports = { players, world, send, broadcast, publicPlayer, inRange, worldSnapshot };
