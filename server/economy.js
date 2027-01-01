/*
 * Server-side validation for consumables, shops, and quest rewards.
 */
'use strict';

const { hasKey } = require('./config.js');
const { broadcast, publicPlayer } = require('./state.js');
const {
  ITEM_NAMES,
  ITEM_HEAL,
  FOOD_PRICES,
  SELL_PRICES,
  WEAPON_STATS,
  QUEST_RULES,
  sendProgress,
  rejectAction,
  queueProgressSave,
} = require('./progress.js');
const {
  ARMORS,
  AXES,
  PICKAXES,
  RECIPES,
  STATIONS,
  AREA_OVERWORLD,
  STATION_NAMES,
  maxHealthFor,
} = require('../js/shared/world-state/index.js');

function handleEconomyAction(p, m) {
  const id = p.id;
  const ws = p.ws;
  if (m.type === 'use') {
    if (!p.account || !p.progress) return;
    const item = String(m.item || '');
    if (!hasKey(ITEM_HEAL, item)) return;
    if (!(p.progress.inv[item] > 0)) {
      rejectAction(p, 'None left.');
      return;
    }
    const maxHp = maxHealthFor(p.progress.xp.health);
    if (p.progress.hp >= maxHp) {
      rejectAction(p, 'Already at full health.');
      return;
    }
    p.progress.inv[item]--;
    p.progress.hp = Math.min(maxHp, p.progress.hp + ITEM_HEAL[item]);
    const notice = item === 'potion' ? 'Health restored.' : `Ate ${ITEM_NAMES[item]}. +${ITEM_HEAL[item]} HP`;
    sendProgress(p, { notice });
    queueProgressSave(p);
    broadcast({
      type: 'action',
      by: id,
      kind: 'heal',
      label: `+${ITEM_HEAL[item]} HP`,
      x: p.x,
      y: p.y,
      t: Date.now(),
    });
  }
  if (m.type === 'shop') {
    if (!p.account || !p.progress) return;
    const action = String(m.action || ''),
      id = String(m.id || '');
    const s = p.progress;
    if (action === 'buyweapon') {
      if (!hasKey(WEAPON_STATS, id) || id === 'training') return;
      if (s.weapons.includes(id)) {
        rejectAction(p, `You already own the ${WEAPON_STATS[id].name}.`);
        return;
      }
      const price = WEAPON_STATS[id].price;
      if (s.coins < price) {
        rejectAction(p, 'Not enough coins.');
        return;
      }
      s.coins -= price;
      s.weapons.push(id);
      s.weapon = id;
      p.weapon = id;
      sendProgress(p, { notice: `Bought and equipped ${WEAPON_STATS[id].name}.` });
      queueProgressSave(p);
      broadcast({ type: 'move', player: publicPlayer(p) }, ws);
      return;
    }
    if (action === 'buytool') {
      const [kind, tid] = id.split(':');
      const table = kind === 'axe' ? AXES : kind === 'pickaxe' ? PICKAXES : null;
      if (!table || !hasKey(table, tid) || tid === 'training') return;
      const listKey = kind === 'axe' ? 'axes' : 'pickaxes';
      const t = table[tid];
      if (s[listKey].includes(tid)) {
        rejectAction(p, `You already own the ${t.name}.`);
        return;
      }
      if (s.coins < t.price) {
        rejectAction(p, 'Not enough coins.');
        return;
      }
      s.coins -= t.price;
      s[listKey].push(tid);
      s[kind] = tid;
      sendProgress(p, { notice: `Bought and equipped ${t.name}.` });
      queueProgressSave(p);
      return;
    }
    if (action === 'buyarmor') {
      if (!hasKey(ARMORS, id) || id === 'cloth') return;
      if (s.armors.includes(id)) {
        rejectAction(p, `You already own ${ARMORS[id].name}.`);
        return;
      }
      if (s.coins < ARMORS[id].price) {
        rejectAction(p, 'Not enough coins.');
        return;
      }
      s.coins -= ARMORS[id].price;
      s.armors.push(id);
      s.armor = id;
      p.armor = id;
      sendProgress(p, { notice: `Bought and equipped ${ARMORS[id].name}.` });
      queueProgressSave(p);
      broadcast({ type: 'move', player: publicPlayer(p) }, ws);
      return;
    }
    if (action === 'buyfood') {
      if (!hasKey(FOOD_PRICES, id)) return;
      const price = FOOD_PRICES[id];
      if (s.coins < price) {
        rejectAction(p, 'Not enough coins.');
        return;
      }
      s.coins -= price;
      s.inv[id] = (s.inv[id] || 0) + 1;
      const notice = id === 'potion' ? 'Bought a health potion.' : `Bought ${ITEM_NAMES[id]}.`;
      sendProgress(p, { notice });
      queueProgressSave(p);
      return;
    }
    if (action === 'sell') {
      if (!hasKey(SELL_PRICES, id)) return;
      if (!(s.inv[id] > 0)) {
        rejectAction(p, 'You have none to sell.');
        return;
      }
      s.inv[id]--;
      s.coins += SELL_PRICES[id];
      sendProgress(p, { notice: `Sold ${ITEM_NAMES[id]} for ${SELL_PRICES[id]} coins.` });
      queueProgressSave(p);
    }
  }
  if (m.type === 'craft') {
    if (!p.account || !p.progress) return;
    const station = String(m.station || ''),
      rid = String(m.recipe || '');
    const recipe = (RECIPES[station] || []).find((r) => r.id === rid);
    if (!recipe) return;
    const stationDef = STATIONS.find((st) => st.type === station);
    if (
      !stationDef ||
      (p.area || AREA_OVERWORLD) !== stationDef.area ||
      Math.abs(p.x - stationDef.x) + Math.abs(p.y - stationDef.y) > 3
    ) {
      rejectAction(p, `Move closer to the ${STATION_NAMES[station] || 'station'}.`);
      return;
    }
    const s = p.progress;
    if (recipe.weapon) {
      if (!hasKey(WEAPON_STATS, recipe.weapon)) return;
      if (s.weapons.includes(recipe.weapon)) {
        rejectAction(p, `You already own the ${WEAPON_STATS[recipe.weapon].name}.`);
        return;
      }
    }
    if (recipe.armor) {
      if (!hasKey(ARMORS, recipe.armor)) return;
      if (s.armors.includes(recipe.armor)) {
        rejectAction(p, `You already own ${ARMORS[recipe.armor].name}.`);
        return;
      }
    }
    for (const [item, n] of Object.entries(recipe.need)) {
      if (!((s.inv[item] | 0) >= n)) {
        rejectAction(p, 'You need more materials.');
        return;
      }
    }
    for (const [item, n] of Object.entries(recipe.need)) s.inv[item] -= n;
    if (recipe.out) s.inv[recipe.out] = (s.inv[recipe.out] || 0) + 1;
    let notice = `${recipe.verb} +${recipe.xp} ${recipe.skill} XP.`;
    if (recipe.weapon) {
      s.weapons.push(recipe.weapon);
      s.weapon = recipe.weapon;
      p.weapon = recipe.weapon;
      notice = `Forged and equipped ${WEAPON_STATS[recipe.weapon].name}.`;
      broadcast({ type: 'move', player: publicPlayer(p) }, ws);
    }
    if (recipe.armor) {
      s.armors.push(recipe.armor);
      s.armor = recipe.armor;
      p.armor = recipe.armor;
      notice = `Forged and equipped ${ARMORS[recipe.armor].name}.`;
      broadcast({ type: 'move', player: publicPlayer(p) }, ws);
    }
    s.xp[recipe.skill] = (s.xp[recipe.skill] || 0) + recipe.xp;
    s.savedAt = Date.now();
    sendProgress(p, { notice });
    queueProgressSave(p);
    broadcast({
      type: 'action',
      by: id,
      kind: 'reward',
      label: recipe.out ? `+1 ${ITEM_NAMES[recipe.out]}` : recipe.name,
      x: p.x,
      y: p.y,
      t: Date.now(),
    });
    return;
  }
  if (m.type === 'claim') {
    if (!p.account || !p.progress) return;
    const id = String(m.id || ''),
      rule = QUEST_RULES[id];
    if (!rule || p.progress.claimed.includes(id)) return;
    if ((p.progress.progress[id] || 0) < rule.need) {
      rejectAction(p, 'That quest is not complete yet.');
      return;
    }
    p.progress.claimed.push(id);
    p.progress.coins += rule.reward;
    sendProgress(p, {
      notice:
        id === 'gold'
          ? `Quest complete! The trader unlocks the old mine gate. +${rule.reward} coins`
          : `Quest complete! +${rule.reward} coins`,
    });
    queueProgressSave(p);
    broadcast({
      type: 'action',
      by: id,
      kind: 'reward',
      label: `+${rule.reward} coins`,
      x: p.x,
      y: p.y,
      t: Date.now(),
    });
  }
}

module.exports = { handleEconomyAction };
