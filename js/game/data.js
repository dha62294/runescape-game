/*
 * Embervale game content tables and saved-state model.
 * Browser global: EmberGameData.
 * Depends on EmberWorldState for skill and appearance rules.
 */
window.EmberGameData = (() => {
  'use strict';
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
  } = EmberWorldState;

  const MINE_ORES = ['copper', 'tin', 'coal', 'silver', 'gold', 'gem'];
  // ── Game content tables ──────────────────────────────────────────────────────
  const itemInfo = {
    wood: ['🪵', 'Oak log'],
    ore: ['🪨', 'Iron ore'],
    copper: ['🟠', 'Copper ore'],
    tin: ['⚪', 'Tin ore'],
    coal: ['⚫', 'Coal'],
    silver: ['⚪', 'Silver ore'],
    gold: ['🟡', 'Gold ore'],
    gem: ['💎', 'Gem'],
    fish: ['🐟', 'Fresh fish'],
    trout: ['🐠', 'Silver trout'],
    potion: ['🧪', 'Health potion'],
    bread: ['🍞', 'Bread'],
    cheese: ['🧀', 'Cheese'],
    stew: ['🍲', 'Hearty stew'],
    bronze_bar: ['🥉', 'Bronze ingot'],
    iron_bar: ['🧱', 'Iron ingot'],
    steel_bar: ['⚙️', 'Steel ingot'],
    silver_bar: ['🥈', 'Silver ingot'],
    cooked_fish: ['🍽️', 'Cooked fish'],
    cooked_trout: ['🥘', 'Cooked trout'],
  };
  const foodInfo = {
    bread: { heal: 15, price: 8 },
    cheese: { heal: 25, price: 14 },
    stew: { heal: 45, price: 30 },
    cooked_fish: { heal: 20, price: 0 },
    cooked_trout: { heal: 35, price: 0 },
  };
  const sellPrices = {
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
  const BUILDINGS = [
    { type: 'sell', name: 'Sell shop', x: 3, y: 10 },
    { type: 'armor', name: 'Forge', x: 7, y: 10 },
    { type: 'barber', name: 'Barber shop', x: 12, y: 10 },
    { type: 'food', name: 'Food shop', x: 16, y: 10 },
    { type: 'tools', name: 'Tool shop', x: 20, y: 10 },
    { type: 'fishing', name: 'Fishing shop', x: 11, y: 19 },
  ];
  const buildingAtTile = (x, y) => BUILDINGS.find((b) => x >= b.x && x <= b.x + 1 && y >= b.y && y <= b.y + 1);
  const buildingFronts = (b) => [
    { x: b.x, y: b.y + 2 },
    { x: b.x + 1, y: b.y + 2 },
  ];
  const entranceAt = (x, y) => BUILDINGS.find((b) => buildingFronts(b).some((t) => t.x === x && t.y === y));
  const skillNames = {
    woodcutting: 'Woodcutting',
    mining: 'Mining',
    fishing: 'Fishing',
    smithing: 'Smithing',
    cooking: 'Cooking',
    combat: 'Combat',
    health: 'Health',
    magic: 'Magic',
  };
  const skillIcons = {
    woodcutting: '🪓',
    mining: '⛏️',
    fishing: '🎣',
    smithing: '🔨',
    cooking: '🍳',
    combat: '⚔️',
    health: '❤️',
    magic: '✨',
  };
  const weaponInfo = {
    training: { name: 'Training sword', icon: '🗡️', bonus: 0 },
    bronze: { name: 'Bronze sword', icon: '⚔️', bonus: 5 },
    iron: { name: 'Iron sword', icon: '⚔️', bonus: 10 },
    steel: { name: 'Steel sword', icon: '⚔️', bonus: 16 },
  };
  const quests = [
    { id: 'wood', icon: '🪵', title: 'The Lumberjack', desc: 'Gather 5 oak logs from the grove.', need: 5, reward: 30 },
    {
      id: 'ore',
      icon: '⛏️',
      title: 'Stone & Steel',
      desc: 'Mine 4 iron ore from the eastern ridge.',
      need: 4,
      reward: 40,
    },
    { id: 'slime', icon: '⚔️', title: 'A Slime Situation', desc: 'Defeat 3 slimes in the wilds.', need: 3, reward: 55 },
    {
      id: 'goblin',
      icon: '👹',
      title: 'Goblin Trouble',
      desc: 'Defeat 3 goblins in the wildlands.',
      need: 3,
      reward: 65,
    },
    { id: 'silver', icon: '⛏️', title: 'Deep Down', desc: 'Mine 3 silver ore in the Deep Mine.', need: 3, reward: 75 },
    { id: 'magic', icon: '✨', title: 'Arcane Awakening', desc: 'Cast 6 spells with your magic.', need: 6, reward: 50 },
    {
      id: 'gold',
      icon: '🗝️',
      title: 'The Sealed Deep',
      desc: 'The trader asks for 2 gold ore from the Deep Mine. In return he will open the old gate to the Deep Warden.',
      need: 2,
      reward: 80,
    },
  ];

  // ── Game state model ────────────────────────────────────────────────────────
  const initial = () => ({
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
  });
  function hydrateState(s) {
    if (!s || !s.inv || !s.xp) return initial();
    const next = {
      ...initial(),
      ...s,
      inv: { ...initial().inv, ...s.inv },
      xp: { ...initial().xp, ...s.xp },
      progress: { ...initial().progress, ...s.progress },
      weapons: Array.isArray(s.weapons) ? s.weapons : ['training'],
      weapon: weaponInfo[s.weapon] ? s.weapon : 'training',
      axes: Array.isArray(s.axes) ? [...new Set(['training', ...s.axes.filter((id) => AXES[id])])] : ['training'],
      axe: AXES[s.axe] ? s.axe : 'training',
      pickaxes: Array.isArray(s.pickaxes) ? [...new Set(['training', ...s.pickaxes.filter((id) => PICKAXES[id])])] : ['training'],
      pickaxe: PICKAXES[s.pickaxe] ? s.pickaxe : 'training',
      rods: Array.isArray(s.rods) ? [...new Set(['training', ...s.rods.filter((id) => RODS[id])])] : ['training'],
      rod: RODS[s.rod] ? s.rod : 'training',
      armors: Array.isArray(s.armors) ? [...new Set(['cloth', ...s.armors.filter((id) => ARMORS[id])])] : ['cloth'],
      armor: ARMORS[s.armor] ? s.armor : 'cloth',
      hairStyle: HAIR_STYLES[s.hairStyle] ? s.hairStyle : 'short',
      hairColor: HAIR_COLORS[s.hairColor] ? s.hairColor : 'brown',
      beardStyle: BEARD_STYLES[s.beardStyle] ? s.beardStyle : 'none',
      spell: SPELLS[s.spell] ? s.spell : 'firebolt',
      claimed: Array.isArray(s.claimed) ? [...new Set(s.claimed.filter((id) => quests.some((q) => q.id === id)))] : [],
      savedAt: Number(s.savedAt) || 0,
    };
    if (!next.armors.includes(next.armor)) next.armors.push(next.armor);
    if (!next.axes.includes(next.axe)) next.axes.push(next.axe);
    if (!next.pickaxes.includes(next.pickaxe)) next.pickaxes.push(next.pickaxe);
    if (!next.rods.includes(next.rod)) next.rods.push(next.rod);
    if (next.armed && SPELLS[next.spell]?.heal) next.armed = false;
    const maxHp = maxHealthFor(next.xp.health),
      maxMp = maxManaFor(next.xp.magic);
    const hp = Number(s.hp),
      mp = Number(s.mp);
    next.hp = Number.isFinite(hp) ? Math.max(1, Math.min(maxHp, Math.round(hp))) : maxHp;
    next.mp = Number.isFinite(mp) ? Math.max(0, Math.min(maxMp, Math.round(mp))) : maxMp;
    const x = Number(s.x),
      y = Number(s.y);
    let area = isArea(s.area) ? s.area : areaForX(Number.isFinite(x) ? Math.round(x) : 9);
    if (area === AREA_MINE) {
      const ty = Number.isFinite(y) ? Math.round(y) : -1;
      const behindLockedGate = ty > MINE_GATE.y && !next.claimed.includes(MINE_GATE.quest);
      if (
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !areaTileAllowed(area, Math.round(x), ty) ||
        behindLockedGate
      ) {
        next.x = CAVE_ENTRY.x;
        next.y = CAVE_ENTRY.y;
      } else {
        next.x = Math.round(x);
        next.y = Math.round(y);
      }
    } else {
      if (
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !areaTileAllowed(AREA_OVERWORLD, Math.round(x), Math.round(y))
      ) {
        next.x = 9;
        next.y = 13;
      } else {
        next.x = Math.round(x);
        next.y = Math.round(y);
      }
    }
    next.area = area;
    return next;
  }

  return {
    MINE_ORES,
    itemInfo,
    foodInfo,
    sellPrices,
    BUILDINGS,
    buildingAtTile,
    buildingFronts,
    entranceAt,
    skillNames,
    skillIcons,
    weaponInfo,
    quests,
    initial,
    hydrateState,
  };
})();
