/*
 * RuneScape-style fishing: one cast starts a session that catches fish over time,
 * and fishing spots move around their pond or pool every few seconds.
 */
'use strict';

const { world, players, broadcast } = require('./state.js');
const {
  ITEM_NAMES,
  GATHER_RULES,
  sendProgress,
  rejectAction,
  queueProgressSave,
} = require('./progress.js');
const {
  RODS,
  FISHING_GROUNDS,
  FISHING_SPOT_MOVE_MS,
  fishCatchMs,
  AREA_OVERWORLD,
} = require('../js/shared/world-state/index.js');

const isFishingNode = (node) => Boolean(node && (node.type === 'fish' || node.type === 'deepfish'));

function rodFor(p) {
  const s = p.account && p.progress ? p.progress : null;
  const id = s ? s.rod : 'training';
  return (s && RODS[id]) || RODS.training;
}

function stopFishing(p, options = {}) {
  if (!p.fishJob) return;
  p.fishJob = null;
  if (options.notify !== false) {
    broadcast({ type: 'fish', action: 'stop', by: p.id, t: Date.now() });
  }
  if (options.message) rejectAction(p, options.message);
}

function startFishing(p, node, now = Date.now()) {
  if (!isFishingNode(node)) return false;
  const rod = rodFor(p);
  if (node.type === 'deepfish' && !rod.deep) {
    rejectAction(p, 'You need a stronger rod to fish in the deep pool.');
    return false;
  }
  if (p.fishJob) stopFishing(p);
  p.fishJob = { nodeId: node.id, nextAt: now + fishCatchMs(node.type, rod) };
  broadcast({
    type: 'fish',
    action: 'cast',
    id: node.id,
    nodeType: node.type,
    x: node.x,
    y: node.y,
    by: p.id,
    t: now,
  });
  return true;
}

function tickFishing(now = Date.now()) {
  for (const p of players.values()) {
    const job = p.fishJob;
    if (!job) continue;
    const node = world.nodes.get(job.nodeId);
    if (!isFishingNode(node)) {
      stopFishing(p, { message: 'Fishing stopped.' });
      continue;
    }
    if (
      (node.area || AREA_OVERWORLD) !== (p.area || AREA_OVERWORLD) ||
      Math.abs(p.x - node.x) + Math.abs(p.y - node.y) > 3
    ) {
      stopFishing(p, { message: 'Fishing stopped: move closer to the fishing spot.' });
      continue;
    }
    const rod = rodFor(p);
    if (node.type === 'deepfish' && !rod.deep) {
      stopFishing(p, { message: 'Fishing stopped: you need a stronger rod to fish in the deep pool.' });
      continue;
    }
    if (now < job.nextAt) continue;
    job.nextAt = now + fishCatchMs(node.type, rod);
    const s = p.account && p.progress ? p.progress : null;
    const rule = GATHER_RULES[node.type];
    if (s && rule) {
      s.inv[rule.item] = (s.inv[rule.item] || 0) + 1;
      s.xp[rule.skill] = (s.xp[rule.skill] || 0) + rule.xp;
      if (rule.key) s.progress[rule.key] = (s.progress[rule.key] || 0) + 1;
      s.savedAt = now;
      sendProgress(p, { notice: rule.text });
      queueProgressSave(p);
    }
    broadcast({
      type: 'fish',
      action: 'catch',
      id: node.id,
      nodeType: node.type,
      x: node.x,
      y: node.y,
      by: p.id,
      label: rule ? `+1 ${ITEM_NAMES[rule.item]}` : '',
      t: now,
    });
  }
}

function spotDelay(type, random = Math.random) {
  const range = FISHING_SPOT_MOVE_MS[type] || FISHING_SPOT_MOVE_MS.fish;
  return range[0] + random() * (range[1] - range[0]);
}

function tickFishingSpots(now = Date.now(), random = Math.random) {
  for (const node of world.nodes.values()) {
    if (!isFishingNode(node)) continue;
    if (!node.moveAt) {
      node.moveAt = now + spotDelay(node.type, random);
      continue;
    }
    if (now < node.moveAt) continue;
    const ground = FISHING_GROUNDS[node.type];
    if (!ground || !ground.tiles.length) {
      node.moveAt = now + 5000;
      continue;
    }
    const occupied = new Set();
    for (const other of world.nodes.values()) {
      if (other !== node && other.type === node.type) occupied.add(`${other.x},${other.y}`);
    }
    const choices = ground.tiles.filter(
      ([x, y]) => (x !== node.x || y !== node.y) && !occupied.has(`${x},${y}`),
    );
    if (!choices.length) {
      node.moveAt = now + 5000;
      continue;
    }
    const [x, y] = choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))];
    for (const p of players.values()) {
      if (!p.fishJob || p.fishJob.nodeId !== node.id) continue;
      p.fishJob = null;
      broadcast({ type: 'fish', action: 'stop', by: p.id, t: now });
      rejectAction(p, 'The fishing spot moved.');
    }
    node.x = x;
    node.y = y;
    node.moveAt = now + spotDelay(node.type, random);
    broadcast({
      type: 'fish',
      action: 'move',
      id: node.id,
      nodeType: node.type,
      x,
      y,
      t: now,
    });
  }
}

module.exports = { startFishing, stopFishing, tickFishing, tickFishingSpots, isFishingNode };
