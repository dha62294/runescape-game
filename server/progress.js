/*
 * Player progress rules, validation, and Supabase save/load helpers.
 */
'use strict';

const { supabaseUrl, supabaseReady, supabaseHeaders, hasKey } = require('./config.js');
const { send } = require('./state.js');
const {
  SPELLS,
  maxHealthFor,
  maxManaFor,
  HAIR_STYLES,
  HAIR_COLORS,
  BEARD_STYLES,
  ARMORS,
  AXES,
  PICKAXES,
  RODS,
  AREA_OVERWORLD,
  AREA_MINE,
  CAVE_ENTRY,
  MINE_GATE,
  isArea,
  areaForX,
  areaTileAllowed,
} = require('../js/shared/world-state/index.js');

const SKILL_KEYS = ['woodcutting', 'mining', 'fishing', 'smithing', 'cooking', 'combat', 'health', 'magic'];
const ITEM_KEYS = [
  'wood',
  'ore',
  'copper',
  'tin',
  'coal',
  'silver',
  'gold',
  'gem',
  'fish',
  'trout',
  'potion',
  'bread',
  'cheese',
  'stew',
  'iron_bar',
  'steel_bar',
  'bronze_bar',
  'silver_bar',
  'cooked_fish',
  'cooked_trout',
];
const PROGRESS_KEYS = ['wood', 'ore', 'slime', 'goblin', 'silver', 'magic', 'gold'];
const ITEM_NAMES = {
  wood: 'Oak log',
  ore: 'Iron ore',
  copper: 'Copper ore',
  tin: 'Tin ore',
  coal: 'Coal',
  silver: 'Silver ore',
  gold: 'Gold ore',
  gem: 'Gem',
  fish: 'Fresh fish',
  trout: 'Silver trout',
  potion: 'Health potion',
  bread: 'Bread',
  cheese: 'Cheese',
  stew: 'Hearty stew',
  bronze_bar: 'Bronze ingot',
  iron_bar: 'Iron ingot',
  steel_bar: 'Steel ingot',
  silver_bar: 'Silver ingot',
  cooked_fish: 'Cooked fish',
  cooked_trout: 'Cooked trout',
};
const ITEM_HEAL = { potion: 40, bread: 15, cheese: 25, stew: 45, cooked_fish: 20, cooked_trout: 35 };
const FOOD_PRICES = { potion: 25, bread: 8, cheese: 14, stew: 30 };
const SELL_PRICES = {
  wood: 7,
  ore: 12,
  copper: 10,
  tin: 10,
  coal: 18,
  silver: 28,
  gold: 45,
  gem: 70,
  fish: 9,
  trout: 24,
  bronze_bar: 24,
  iron_bar: 32,
  steel_bar: 48,
  silver_bar: 38,
  cooked_fish: 16,
  cooked_trout: 38,
};
const WEAPON_STATS = {
  training: { name: 'Training sword', bonus: 0 },
  bronze: { name: 'Bronze sword', bonus: 5 },
  iron: { name: 'Iron sword', bonus: 10 },
  steel: { name: 'Steel sword', bonus: 16 },
};
const QUEST_RULES = {
  wood: { need: 5, reward: 30 },
  ore: { need: 4, reward: 40 },
  slime: { need: 3, reward: 55 },
  goblin: { need: 3, reward: 65 },
  silver: { need: 3, reward: 75 },
  magic: { need: 6, reward: 50 },
  gold: { need: 2, reward: 80 },
};
const GATHER_RULES = {
  tree: { item: 'wood', skill: 'woodcutting', xp: 8, key: 'wood', text: 'Chopped an oak log.' },
  rock: { item: 'ore', skill: 'mining', xp: 10, key: 'ore', text: 'Mined iron ore.' },
  copper: { item: 'copper', skill: 'mining', xp: 8, key: null, text: 'Mined copper ore.' },
  tin: { item: 'tin', skill: 'mining', xp: 8, key: null, text: 'Mined tin ore.' },
  coal: { item: 'coal', skill: 'mining', xp: 14, key: null, text: 'Mined coal.' },
  silver: { item: 'silver', skill: 'mining', xp: 18, key: 'silver', text: 'Mined silver ore.' },
  gold: { item: 'gold', skill: 'mining', xp: 24, key: 'gold', text: 'Mined gold ore.' },
  gem: { item: 'gem', skill: 'mining', xp: 30, key: null, text: 'Mined a gem.' },
  fish: { item: 'fish', skill: 'fishing', xp: 7, key: null, text: 'Caught a fresh fish.' },
  deepfish: { item: 'trout', skill: 'fishing', xp: 14, key: null, text: 'Caught a silver trout.' },
};

function defaultProgress() {
  return {
    area: AREA_OVERWORLD,
    x: 9,
    y: 13,
    hp: maxHealthFor(0),
    mp: maxManaFor(0),
    coins: 20,
    inv: {
      wood: 0,
      ore: 0,
      copper: 0,
      tin: 0,
      coal: 0,
      silver: 0,
      gold: 0,
      gem: 0,
      fish: 0,
      trout: 0,
      potion: 2,
      bread: 1,
      cheese: 0,
      stew: 0,
      bronze_bar: 0,
      iron_bar: 0,
      steel_bar: 0,
      silver_bar: 0,
      cooked_fish: 0,
      cooked_trout: 0,
    },
    xp: { woodcutting: 0, mining: 0, fishing: 0, smithing: 0, cooking: 0, combat: 0, health: 0, magic: 0 },
    progress: { wood: 0, ore: 0, slime: 0, goblin: 0, silver: 0, magic: 0, gold: 0 },
    claimed: [],
    kills: 0,
    nodes: {},
    weapons: ['training'],
    weapon: 'training',
    axes: ['training'],
    axe: 'training',
    pickaxes: ['training'],
    pickaxe: 'training',
    rods: ['training'],
    rod: 'training',
    armors: ['cloth'],
    armor: 'cloth',
    hairStyle: 'short',
    hairColor: 'brown',
    beardStyle: 'none',
    spell: 'firebolt',
    armed: false,
    savedAt: 0,
  };
}

function safeCount(value, fallback = 0) {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.max(0, Math.min(100000000, n)) : fallback;
}

function sanitizeProgress(raw) {
  const base = defaultProgress();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const s = raw;
  const x = Number(s.x),
    y = Number(s.y),
    hp = Number(s.hp),
    mp = Number(s.mp);
  const claimed = Array.isArray(s.claimed)
    ? [...new Set(s.claimed.filter((id) => hasKey(QUEST_RULES, id)))]
    : [];
  let rx = Number.isFinite(x) ? Math.round(x) : base.x;
  let ry = Number.isFinite(y) ? Math.round(y) : base.y;
  let area = isArea(s.area) ? s.area : areaForX(rx);
  if (area === AREA_MINE) {
    const behindLockedGate = ry > MINE_GATE.y && !claimed.includes(MINE_GATE.quest);
    if (!areaTileAllowed(AREA_MINE, rx, ry) || behindLockedGate) {
      rx = CAVE_ENTRY.x;
      ry = CAVE_ENTRY.y;
    }
  } else {
    area = AREA_OVERWORLD;
    if (!areaTileAllowed(AREA_OVERWORLD, rx, ry)) {
      rx = 9;
      ry = 13;
    }
  }
  base.area = area;
  base.x = rx;
  base.y = ry;
  base.coins = safeCount(s.coins, 20);
  base.kills = safeCount(s.kills, 0);
  for (const key of ITEM_KEYS) base.inv[key] = safeCount(s.inv?.[key], base.inv[key]);
  for (const key of SKILL_KEYS) base.xp[key] = safeCount(s.xp?.[key], 0);
  const maxHp = maxHealthFor(base.xp.health),
    maxMp = maxManaFor(base.xp.magic);
  base.hp = Number.isFinite(hp) ? Math.max(1, Math.min(maxHp, Math.round(hp))) : maxHp;
  base.mp = Number.isFinite(mp) ? Math.max(0, Math.min(maxMp, Math.round(mp))) : maxMp;
  for (const key of PROGRESS_KEYS) base.progress[key] = safeCount(s.progress?.[key], 0);
  base.claimed = claimed;
  const weapons = Array.isArray(s.weapons) ? s.weapons.filter((id) => hasKey(WEAPON_STATS, id)) : [];
  base.weapons = [...new Set(['training', ...weapons])];
  const axes = Array.isArray(s.axes) ? s.axes.filter((id) => hasKey(AXES, id)) : [];
  base.axes = [...new Set(['training', ...axes])];
  const pickaxes = Array.isArray(s.pickaxes) ? s.pickaxes.filter((id) => hasKey(PICKAXES, id)) : [];
  base.pickaxes = [...new Set(['training', ...pickaxes])];
  const rods = Array.isArray(s.rods) ? s.rods.filter((id) => hasKey(RODS, id)) : [];
  base.rods = [...new Set(['training', ...rods])];
  const armors = Array.isArray(s.armors) ? s.armors.filter((id) => hasKey(ARMORS, id)) : [];
  base.armors = [...new Set(['cloth', ...armors])];
  base.weapon = base.weapons.includes(s.weapon) ? s.weapon : 'training';
  base.axe = base.axes.includes(s.axe) ? s.axe : 'training';
  base.pickaxe = base.pickaxes.includes(s.pickaxe) ? s.pickaxe : 'training';
  base.rod = base.rods.includes(s.rod) ? s.rod : 'training';
  base.armor = base.armors.includes(s.armor) ? s.armor : 'cloth';
  base.hairStyle = hasKey(HAIR_STYLES, s.hairStyle) ? s.hairStyle : 'short';
  base.hairColor = hasKey(HAIR_COLORS, s.hairColor) ? s.hairColor : 'brown';
  base.beardStyle = hasKey(BEARD_STYLES, s.beardStyle) ? s.beardStyle : 'none';
  base.spell = hasKey(SPELLS, s.spell) ? s.spell : 'firebolt';
  base.armed = Boolean(s.armed) && !SPELLS[base.spell].heal;
  base.savedAt = Number(s.savedAt) || 0;
  return base;
}

function levelFromXp(xp) {
  return 1 + Math.floor(Math.sqrt(Math.max(0, Number(xp) || 0) / 45));
}

function progressForClient(p) {
  return { ...p.progress, savedAt: p.progress.savedAt || 0 };
}

function sendProgress(p, options = {}) {
  if (!p.account || !p.progress) return;
  send(p.ws, {
    type: 'progress',
    state: progressForClient(p),
    initial: Boolean(options.initial),
    teleport: Boolean(options.teleport),
    notice: options.notice || '',
  });
}

function rejectAction(p, message) {
  send(p.ws, { type: 'reject', message });
}

function syncPlayerFromProgress(p) {
  const s = p.progress;
  if (!s) return;
  p.area = s.area || AREA_OVERWORLD;
  p.x = s.x;
  p.y = s.y;
  p.weapon = s.weapon;
  p.armor = s.armor;
  p.hairStyle = s.hairStyle;
  p.hairColor = s.hairColor;
  p.beardStyle = s.beardStyle;
}

async function fetchProgressState(accountId) {
  const response = await fetch(
    `${supabaseUrl}/rest/v1/player_progress?player_key=eq.${encodeURIComponent(accountId)}&select=state&limit=1`,
    { headers: supabaseHeaders() },
  );
  if (!response.ok) throw new Error(`Supabase read failed (${response.status}).`);
  const rows = await response.json();
  const row = Array.isArray(rows) ? rows[0] : null;
  return { found: Boolean(row), state: row?.state ?? null };
}

function queueProgressSave(p, delay = 900) {
  if (!p.account || !p.progress || !p.canPersist || !supabaseReady) return;
  p.progress.savedAt = Date.now();
  p.dirty = true;
  if (p.saveTimer) return;
  p.saveTimer = setTimeout(() => {
    p.saveTimer = null;
    flushProgress(p);
  }, delay);
  p.saveTimer.unref?.();
}

async function flushProgress(p) {
  if (!p.account || !p.progress || !p.canPersist || !supabaseReady) return;
  if (p.saving) {
    p.saveAgain = true;
    return;
  }
  if (!p.dirty) return;
  p.dirty = false;
  p.saving = true;
  const state = { ...p.progress, savedAt: Date.now() };
  const updatedAt = new Date().toISOString();
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/player_progress?on_conflict=player_key`, {
      method: 'POST',
      headers: supabaseHeaders({
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify({ player_key: p.account.id, name: p.account.username, state, updated_at: updatedAt }),
    });
    if (!response.ok) throw new Error(`Supabase write failed (${response.status}).`);
    p.progress.savedAt = state.savedAt;
  } catch (error) {
    p.dirty = true;
    console.error('Player progress save error:', error.message);
  } finally {
    p.saving = false;
    if ((p.dirty || p.saveAgain) && !p.saveTimer) {
      p.saveAgain = false;
      p.saveTimer = setTimeout(() => {
        p.saveTimer = null;
        flushProgress(p);
      }, 2500);
      p.saveTimer.unref?.();
    }
  }
}

module.exports = {
  SKILL_KEYS,
  ITEM_KEYS,
  PROGRESS_KEYS,
  ITEM_NAMES,
  ITEM_HEAL,
  FOOD_PRICES,
  SELL_PRICES,
  WEAPON_STATS,
  QUEST_RULES,
  GATHER_RULES,
  defaultProgress,
  sanitizeProgress,
  levelFromXp,
  progressForClient,
  sendProgress,
  rejectAction,
  syncPlayerFromProgress,
  fetchProgressState,
  queueProgressSave,
  flushProgress,
};
