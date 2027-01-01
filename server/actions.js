/*
 * WebSocket message handlers for movement, gathering, combat, and spells.
 */
'use strict';

const { hasKey } = require('./config.js');
const { world, broadcast, publicPlayer, send, inRange } = require('./state.js');
const {
  ITEM_NAMES,
  GATHER_RULES,
  WEAPON_STATS,
  levelFromXp,
  defaultProgress,
  sendProgress,
  rejectAction,
  queueProgressSave,
  syncPlayerFromProgress,
} = require('./progress.js');
const { handleEconomyAction } = require('./economy.js');
const { startFishing, stopFishing } = require('./fishing.js');
const {
  REGROW,
  ENEMY_TYPES,
  SPELLS,
  maxHealthFor,
  WEAPONS,
  AXES,
  PICKAXES,
  RODS,
  GATHER_WORK,
  HAIR_STYLES,
  HAIR_COLORS,
  BEARD_STYLES,
  ARMORS,
  ACTIONS,
  DOGS,
  DOG_BARKS,
  AREA_OVERWORLD,
  AREA_MINE,
  MINE_GATE,
  isArea,
  areaTileAllowed,
} = require('../js/shared/world-state/index.js');

function handleMessage(p, m) {
  const id = p.id;
  const ws = p.ws;
  if (m.type === 'hello') {
    if (p.account) p.name = p.account.username;
    else {
      p.name =
        String(m.name || 'Traveler')
          .replace(/[^a-zA-Z0-9 _-]/g, '')
          .trim()
          .slice(0, 18) || 'Traveler';
      if (WEAPONS.includes(m.weapon)) p.weapon = m.weapon;
      if (hasKey(HAIR_STYLES, m.hairStyle)) p.hairStyle = m.hairStyle;
      if (hasKey(HAIR_COLORS, m.hairColor)) p.hairColor = m.hairColor;
      if (hasKey(BEARD_STYLES, m.beardStyle)) p.beardStyle = m.beardStyle;
      if (hasKey(ARMORS, m.armor)) p.armor = m.armor;
    }
    broadcast({ type: 'move', player: publicPlayer(p) }, ws);
  }
  if (m.type === 'appearance') {
    if (hasKey(HAIR_STYLES, m.hairStyle)) p.hairStyle = m.hairStyle;
    if (hasKey(HAIR_COLORS, m.hairColor)) p.hairColor = m.hairColor;
    if (hasKey(BEARD_STYLES, m.beardStyle)) p.beardStyle = m.beardStyle;
    if (hasKey(ARMORS, m.armor) && (!p.progress || p.progress.armors.includes(m.armor))) p.armor = m.armor;
    if (p.account && p.progress) {
      p.progress.hairStyle = p.hairStyle;
      p.progress.hairColor = p.hairColor;
      p.progress.beardStyle = p.beardStyle;
      p.progress.armor = p.armor;
      queueProgressSave(p);
    }
    broadcast({ type: 'move', player: publicPlayer(p) }, ws);
  }
  if (m.type === 'weapon') {
    if (WEAPONS.includes(m.weapon) && (!p.progress || p.progress.weapons.includes(m.weapon))) {
      p.weapon = m.weapon;
      if (p.progress) {
        p.progress.weapon = m.weapon;
        queueProgressSave(p);
      }
      broadcast({ type: 'move', player: publicPlayer(p) });
    }
  }
  if (m.type === 'tool') {
    if (!p.account || !p.progress) return;
    const kind = String(m.kind || '');
    const table = kind === 'axe' ? AXES : kind === 'pickaxe' ? PICKAXES : kind === 'rod' ? RODS : null;
    const toolId = String(m.id || '');
    if (!table || !hasKey(table, toolId)) return;
    const owned = kind === 'axe' ? p.progress.axes : kind === 'pickaxe' ? p.progress.pickaxes : p.progress.rods;
    if (!owned.includes(toolId)) return;
    p.progress[kind] = toolId;
    queueProgressSave(p);
  }
  if (m.type === 'action') {
    const kind = String(m.kind || '');
    if (!ACTIONS.includes(kind)) return;
    const now = Date.now();
    if (now - p.lastAction < 150) return;
    p.lastAction = now;
    const label = typeof m.label === 'string' ? m.label.replace(/[^+\dA-Za-z !]/g, '').slice(0, 20) : '';
    broadcast({ type: 'action', by: id, kind, label, x: p.x, y: p.y, t: now });
  }
  if (m.type === 'chat') {
    const text = String(m.text || '')
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .trim()
      .slice(0, 120);
    if (!text) return;
    const now = Date.now();
    if (now - p.lastChat < 400) return;
    p.lastChat = now;
    broadcast({ type: 'chat', by: id, name: p.name, text, t: now });
  }
  if (m.type === 'bark') {
    const dog = DOGS.find((d) => d.id === String(m.id || ''));
    if (!dog) return;
    const now = Date.now();
    if (now - p.lastBark < 350) return;
    p.lastBark = now;
    const barks = DOG_BARKS[dog.id] || ['Woof!'];
    const text = barks[Math.floor(Math.random() * barks.length)];
    broadcast({ type: 'bark', by: id, dog: dog.id, text, t: now });
  }
  if (m.type === 'move') {
    const now = Date.now(),
      x = Number(m.x),
      y = Number(m.y),
      area = isArea(m.area) ? m.area : p.area || AREA_OVERWORLD;
    const areaChanged = area !== p.area;
    if ((now - p.lastMove < 60 && !areaChanged) || !Number.isFinite(x) || !Number.isFinite(y)) return;
    if (!areaTileAllowed(area, Math.round(x), Math.round(y))) return;
    const rx = Math.round(x),
      ry = Math.round(y);
    const gateLocked =
      area === AREA_MINE && !(p.progress && p.progress.claimed.includes(MINE_GATE.quest));
    if (
      gateLocked &&
      (ry > MINE_GATE.y || (ry === MINE_GATE.y && (rx === MINE_GATE.x || rx === MINE_GATE.x + 1)))
    ) {
      send(ws, { type: 'reject', message: 'The old mine gate is sealed.' });
      return;
    }
    p.lastMove = now;
    if (
      p.fishJob &&
      (area !== (p.area || AREA_OVERWORLD) || rx !== Math.round(p.x) || ry !== Math.round(p.y))
    )
      stopFishing(p);
    p.area = area;
    p.x = Math.round(x * 100) / 100;
    p.y = Math.round(y * 100) / 100;
    if (p.account && p.progress) {
      p.progress.area = area;
      p.progress.x = Math.round(p.x);
      p.progress.y = Math.round(p.y);
      p.positionDirty = true;
      if (areaChanged) queueProgressSave(p, 100);
    }
    broadcast({ type: 'move', player: publicPlayer(p) }, ws);
  }
  if (m.type === 'gather') {
    const node = world.nodes.get(String(m.id || ''));
    if (!node) return;
    const now = Date.now();
    const isToolNode = Boolean(GATHER_WORK[node.type]);
    const isFishingSpot = node.type === 'fish' || node.type === 'deepfish';
    if (now - p.lastGather < (isFishingSpot ? 150 : isToolNode ? 400 : 120)) return;
    if ((node.area || AREA_OVERWORLD) !== (p.area || AREA_OVERWORLD) || !inRange(p, node)) {
      send(ws, { type: 'reject', message: 'Move closer to reach that resource.' });
      return;
    }
    if (node.cool > now) {
      const seconds = Math.ceil((node.cool - now) / 1000);
      const message =
        node.type === 'tree'
          ? `This tree regrows in ${seconds}s.`
          : node.type === 'fish'
            ? `The fishing spot is available again in ${seconds}s.`
            : node.type === 'deepfish'
              ? `The deep pool is available again in ${seconds}s.`
              : `This ore regrows in ${seconds}s.`;
      send(ws, { type: 'reject', message });
      return;
    }
    p.lastGather = now;
    if (node.type === 'fish' || node.type === 'deepfish') {
      startFishing(p, node, now);
      return;
    }
    const rule = GATHER_RULES[node.type];
    const s = p.account && p.progress ? p.progress : null;
    if (isToolNode) {
      const kind = node.type === 'tree' ? 'axe' : node.type === 'fish' || node.type === 'deepfish' ? 'rod' : 'pickaxe';
      const table = kind === 'axe' ? AXES : kind === 'pickaxe' ? PICKAXES : RODS;
      const toolId = s ? s[kind] : 'training';
      const tool = (s && table[toolId]) || table.training;
      if (node.type === 'deepfish' && !tool.deep) {
        send(ws, { type: 'reject', message: 'You need a stronger rod to fish in the deep pool.' });
        return;
      }
      const maxWork = GATHER_WORK[node.type];
      if (!(node.work > 0)) node.work = maxWork;
      node.work = Math.max(0, node.work - tool.power);
      const done = node.work === 0;
      let reward = null;
      if (done) {
        node.cool = now + REGROW[node.type];
        if (s && rule) {
          s.inv[rule.item] = (s.inv[rule.item] || 0) + 1;
          s.xp[rule.skill] += rule.xp;
          if (rule.key) s.progress[rule.key] = (s.progress[rule.key] || 0) + 1;
          s.savedAt = Date.now();
          reward = { item: rule.item, label: `+1 ${ITEM_NAMES[rule.item]}`, text: rule.text };
          sendProgress(p);
          queueProgressSave(p);
        }
      }
      broadcast({ type: 'node', id: node.id, cool: node.cool, work: node.work, maxWork, done, by: id, t: now, reward });
      return;
    }
    node.cool = now + REGROW[node.type];
    let reward = null;
    if (s && rule) {
      s.inv[rule.item] = (s.inv[rule.item] || 0) + 1;
      s.xp[rule.skill] += rule.xp;
      if (rule.key) s.progress[rule.key] = (s.progress[rule.key] || 0) + 1;
      s.savedAt = Date.now();
      reward = { item: rule.item, label: `+1 ${ITEM_NAMES[rule.item]}`, text: rule.text };
      sendProgress(p);
      queueProgressSave(p);
    }
    broadcast({ type: 'node', id: node.id, cool: node.cool, done: true, by: id, t: now, reward });
  }
  if (m.type === 'attack') {
    const e = world.enemies.find((e) => e.id === String(m.id || ''));
    if (!e) return;
    const now = Date.now();
    if (now - p.lastAttack < 700) return;
    if ((e.area || AREA_OVERWORLD) !== (p.area || AREA_OVERWORLD) || !inRange(p, e)) {
      send(ws, { type: 'reject', message: `Move closer to fight that ${ENEMY_TYPES[e.type].name.toLowerCase()}.` });
      return;
    }
    if (e.type === 'warden' && !((p.area || AREA_OVERWORLD) === AREA_MINE && p.y > MINE_GATE.y)) {
      send(ws, { type: 'reject', message: 'The Deep Warden waits beyond the sealed gate.' });
      return;
    }
    if (e.deadUntil > now) {
      send(ws, { type: 'reject', message: `That ${ENEMY_TYPES[e.type].name.toLowerCase()} is already defeated.` });
      return;
    }
    const authoritative = Boolean(p.account && p.progress);
    const damage = authoritative
      ? 14 + levelFromXp(p.progress.xp.combat) * 2 + (WEAPON_STATS[p.progress.weapon] || WEAPON_STATS.training).bonus
      : Math.max(1, Math.min(60, Math.round(Number(m.damage) || 14)));
    p.lastAttack = now;
    e.hp = Math.max(0, e.hp - damage);
    const killed = e.hp === 0;
    if (killed) e.deadUntil = now + ENEMY_TYPES[e.type].respawn;
    let outcome = null;
    if (authoritative) {
      const cfg = ENEMY_TYPES[e.type];
      const s = p.progress;
      s.xp.combat += cfg.xp;
      if (killed) {
        s.kills++;
        s.progress[e.type] = (s.progress[e.type] || 0) + 1;
        s.coins += cfg.coins;
        outcome = { coins: cfg.coins };
        s.savedAt = Date.now();
        sendProgress(p);
        queueProgressSave(p);
      } else {
        const reduction = ARMORS[s.armor]?.reduce || 0;
        const hit = Math.max(1, cfg.hit - reduction);
        s.hp = Math.max(0, s.hp - hit);
        s.xp.health += hit;
        let fainted = false;
        if (s.hp === 0) {
          fainted = true;
          s.hp = maxHealthFor(s.xp.health);
          s.area = AREA_OVERWORLD;
          s.x = 9;
          s.y = 13;
          s.coins = Math.max(0, s.coins - 10);
          stopFishing(p);
          p.area = AREA_OVERWORLD;
          p.x = 9;
          p.y = 13;
          broadcast({ type: 'move', player: publicPlayer(p) }, ws);
        }
        outcome = { hit, fainted };
        s.savedAt = Date.now();
        sendProgress(p, { teleport: fainted });
        queueProgressSave(p);
      }
    }
    broadcast({ type: 'enemy', id: e.id, hp: e.hp, deadUntil: e.deadUntil, by: id, damage, killed, outcome, t: now });
  }
  if (m.type === 'cast') {
    const spellKey = String(m.spell || '');
    const spell = SPELLS[spellKey];
    if (!spell) return;
    if (spell.heal && m.target != null) {
      send(ws, { type: 'reject', message: `${spell.name} can only heal you.` });
      return;
    }
    const now = Date.now();
    if (now - p.lastCast < spell.cooldown) return;
    let e = null;
    if (!spell.heal) {
      e = world.enemies.find((en) => en.id === String(m.target || ''));
      if (!e || e.deadUntil > now) return;
      if (e.type === 'warden' && !((p.area || AREA_OVERWORLD) === AREA_MINE && p.y > MINE_GATE.y)) {
        send(ws, { type: 'reject', message: 'The Deep Warden waits beyond the sealed gate.' });
        return;
      }
      if (
        (e.area || AREA_OVERWORLD) !== (p.area || AREA_OVERWORLD) ||
        Math.abs(p.x - e.x) + Math.abs(p.y - e.y) > spell.range
      ) {
        send(ws, { type: 'reject', message: `Move closer to cast ${spell.name}.` });
        return;
      }
    }
    const authoritative = Boolean(p.account && p.progress);
    if (authoritative && p.progress.mp < spell.mana) {
      send(ws, { type: 'reject', message: `Need ${spell.mana} mana for ${spell.name}.` });
      return;
    }
    p.lastCast = now;
    let damage = 0,
      killed = false,
      outcome = null;
    if (e) {
      const lvl = authoritative
        ? levelFromXp(p.progress.xp.magic)
        : Math.min(20, Math.max(1, Math.round(Number(m.level) || 1)));
      damage = spell.damage + (lvl - 1) * 2;
    }
    if (authoritative) {
      const s = p.progress;
      s.mp = Math.max(0, s.mp - spell.mana);
      s.xp.magic += 8;
      s.progress.magic = (s.progress.magic || 0) + 1;
      if (spell.heal) {
        s.hp = Math.min(maxHealthFor(s.xp.health), s.hp + spell.heal);
      } else if (e) {
        e.hp = Math.max(0, e.hp - damage);
        killed = e.hp === 0;
        if (killed) {
          const cfg = ENEMY_TYPES[e.type];
          e.deadUntil = now + cfg.respawn;
          s.kills++;
          s.progress[e.type] = (s.progress[e.type] || 0) + 1;
          s.coins += cfg.coins;
          outcome = { coins: cfg.coins };
        } else outcome = { coins: 0 };
      }
      s.savedAt = Date.now();
      sendProgress(p);
      queueProgressSave(p);
    }
    broadcast({
      type: 'cast',
      by: id,
      spell: spellKey,
      x: p.x,
      y: p.y,
      tx: e ? e.x : p.x,
      ty: e ? e.y : p.y,
      t: now,
    });
    if (e) {
      if (!authoritative) {
        e.hp = Math.max(0, e.hp - damage);
        killed = e.hp === 0;
        if (killed) e.deadUntil = now + ENEMY_TYPES[e.type].respawn;
      }
      broadcast({
        type: 'enemy',
        id: e.id,
        hp: e.hp,
        deadUntil: e.deadUntil,
        by: id,
        damage,
        killed,
        spell: spellKey,
        outcome,
        t: now,
      });
    }
  }
  if (m.type === 'fishstop') {
    stopFishing(p);
    return;
  }
  if (m.type === 'use' || m.type === 'shop' || m.type === 'craft' || m.type === 'claim') {
    handleEconomyAction(p, m);
    return;
  }
  if (m.type === 'loadout') {
    if (!p.account || !p.progress) return;
    if (hasKey(SPELLS, m.spell)) p.progress.spell = m.spell;
    p.progress.armed = Boolean(m.armed) && !SPELLS[p.progress.spell].heal;
    queueProgressSave(p);
  }
  if (m.type === 'reset') {
    if (!p.account || !p.progress) return;
    stopFishing(p);
    p.cookJob = null;
    send(ws, { type: 'cook', active: false });
    p.progress = defaultProgress();
    syncPlayerFromProgress(p);
    sendProgress(p, { initial: true, notice: 'A new adventure begins.' });
    queueProgressSave(p, 50);
    broadcast({ type: 'move', player: publicPlayer(p) });
  }
}

module.exports = { handleMessage };
