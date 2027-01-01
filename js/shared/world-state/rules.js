/*
 * Embervale skills, spells, appearance options, equipment, and dog rules.
 * Browser: merges into window.EmberWorldState. Node: CommonJS module.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign((root.EmberWorldState = root.EmberWorldState || {}), api);
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const SPELLS = {
    firebolt: { name: 'Fire Bolt', icon: '🔥', mana: 10, damage: 17, range: 5, cooldown: 900, color: '#ff9c5a' },
    frostbolt: { name: 'Frost Bolt', icon: '❄️', mana: 6, damage: 11, range: 6, cooldown: 650, color: '#9de6ff' },
    mend: { name: 'Mend', icon: '✨', mana: 12, heal: 28, cooldown: 1300, color: '#9ce7c0' },
  };
  const SPELL_KEYS = ['firebolt', 'frostbolt', 'mend'];
  const BASE_HEALTH = 90;
  const HEALTH_PER_LEVEL = 10;
  const BASE_MANA = 40;
  const MANA_PER_LEVEL = 10;
  const MAX_MANA = 50;

  function levelFromXp(xp) {
    return 1 + Math.floor(Math.sqrt(Math.max(0, Number(xp) || 0) / 45));
  }
  function maxHealthFor(healthXp) {
    return BASE_HEALTH + HEALTH_PER_LEVEL * levelFromXp(healthXp);
  }
  function maxManaFor(magicXp) {
    return BASE_MANA + MANA_PER_LEVEL * levelFromXp(magicXp);
  }

  const WEAPONS = ['training', 'bronze', 'iron', 'steel'];
  // Axes and pickaxes. Each swing adds `power` work to a tree or rock.
  const TOOL_SWING_MS = 600;
  const AXES = {
    training: { name: 'Worn axe', icon: '🪓', power: 1, price: 0, desc: 'Chipped and slow.' },
    bronze: { name: 'Bronze axe', icon: '🪓', power: 2, price: 35, desc: 'Faster than the worn axe.' },
    iron: { name: 'Iron axe', icon: '🪓', power: 3, price: 90, desc: 'Faster than bronze.' },
    steel: { name: 'Steel axe', icon: '🪓', power: 5, price: 180, desc: 'The fastest axe in the shop.' },
  };
  const PICKAXES = {
    training: { name: 'Worn pickaxe', icon: '⛏️', power: 1, price: 0, desc: 'Chipped and slow.' },
    bronze: { name: 'Bronze pickaxe', icon: '⛏️', power: 2, price: 40, desc: 'Faster than the worn pickaxe.' },
    iron: { name: 'Iron pickaxe', icon: '⛏️', power: 3, price: 100, desc: 'Faster than bronze.' },
    steel: { name: 'Steel pickaxe', icon: '⛏️', power: 5, price: 200, desc: 'The fastest pickaxe in the shop.' },
  };
  // Fishing rods. Higher `power` means faster catches while the line is out.
  // A rod with `deep: true` is needed for the deep pool.
  const RODS = {
    training: { name: 'Worn rod', icon: '🎣', power: 1, price: 0, deep: false, desc: 'Only strong enough for the village pond.' },
    sturdy: { name: 'Sturdy rod', icon: '🎣', power: 2, price: 45, deep: true, desc: 'Strong enough to fish the deep pool.' },
    steel: { name: 'Steel rod', icon: '🎣', power: 4, price: 140, deep: true, desc: 'The fastest rod in the shop.' },
  };
  // Seconds between catches while a line is out, and how often spots move.
  const FISH_CATCH_MS = { fish: 2600, deepfish: 3400 };
  const FISHING_SPOT_MOVE_MS = { fish: [9000, 15000], deepfish: [12000, 19000] };
  function fishCatchMs(nodeType, rod) {
    const base = FISH_CATCH_MS[nodeType] || FISH_CATCH_MS.fish;
    const power = Math.max(1, Number(rod?.power) || 1);
    return Math.round(base / Math.sqrt(power));
  }
  const HAIR_STYLES = {
    short: 'Short',
    long: 'Long',
    ponytail: 'Ponytail',
    bun: 'Bun',
    spiky: 'Spiky',
    bob: 'Bob',
    braids: 'Braids',
    mohawk: 'Mohawk',
    afro: 'Afro',
    twintails: 'Twin tails',
  };
  const HAIR_COLORS = {
    black: { name: 'Black', hex: '#2b2420' },
    brown: { name: 'Chestnut', hex: '#6a4229' },
    auburn: { name: 'Auburn', hex: '#a34f2c' },
    blonde: { name: 'Golden', hex: '#d9b45b' },
    silver: { name: 'Silver', hex: '#c6cbd0' },
    plum: { name: 'Plum', hex: '#7b447d' },
    teal: { name: 'Teal', hex: '#2f8580' },
  };
  const BEARD_STYLES = {
    none: 'Clean-shaven',
    stubble: 'Stubble',
    mustache: 'Mustache',
    goatee: 'Goatee',
    full: 'Full beard',
    long: 'Long beard',
    mutton: 'Mutton chops',
    wizard: 'Wizard beard',
  };
  const ARMORS = {
    cloth: { name: 'Traveler garb', icon: '🧥', reduce: 0, desc: 'Simple cloth. No damage reduction.' },
    leather: { name: 'Leather armor', icon: '🦺', reduce: 2, desc: 'Reduces damage by 2.' },
    iron: { name: 'Iron armor', icon: '🛡️', reduce: 4, desc: 'Reduces damage by 4.' },
    steel: { name: 'Steel armor', icon: '🛡️', reduce: 6, desc: 'Reduces damage by 6.' },
    antidragon: { name: 'Anti-dragon armor', icon: '🐉', reduce: 8, desc: 'Reduces damage by 8.' },
  };
  const ACTIONS = ['tree', 'rock', 'fish', 'combat', 'magic', 'heal', 'reward'];
  // Each cooked or smelted item takes this many milliseconds. Shared by the browser and the world server.
  const COOK_TIME_MS = 1800;
  const SMELT_TIME_MS = 1800;
  // Crafting recipes per station. Shared by the browser and the world server.
  const RECIPES = {
    furnace: [
      {
        id: 'bronze_bar',
        name: 'Bronze ingot',
        icon: '🥉',
        need: { copper: 1, tin: 1 },
        out: 'bronze_bar',
        xp: 8,
        skill: 'smithing',
        verb: 'Smelted a bronze ingot.',
      },
      {
        id: 'iron_bar',
        name: 'Iron ingot',
        icon: '🧱',
        need: { ore: 1, coal: 1 },
        out: 'iron_bar',
        xp: 12,
        skill: 'smithing',
        verb: 'Smelted an iron ingot.',
      },
      {
        id: 'steel_bar',
        name: 'Steel ingot',
        icon: '⚙️',
        need: { ore: 1, coal: 2 },
        out: 'steel_bar',
        xp: 18,
        skill: 'smithing',
        verb: 'Smelted a steel ingot.',
      },
      {
        id: 'silver_bar',
        name: 'Silver ingot',
        icon: '🥈',
        need: { silver: 1 },
        out: 'silver_bar',
        xp: 10,
        skill: 'smithing',
        verb: 'Smelted a silver ingot.',
      },
    ],
    anvil: [
      {
        id: 'leather_armor',
        name: 'Leather armor',
        icon: '🦺',
        need: { wood: 2 },
        armor: 'leather',
        xp: 12,
        skill: 'smithing',
        verb: 'Crafted leather armor from oak bark.',
      },
      {
        id: 'bronze_sword',
        name: 'Bronze sword',
        icon: '⚔️',
        need: { bronze_bar: 2 },
        weapon: 'bronze',
        xp: 20,
        skill: 'smithing',
        verb: 'Forged a bronze sword.',
      },
      {
        id: 'iron_sword',
        name: 'Iron sword',
        icon: '⚔️',
        need: { iron_bar: 2 },
        weapon: 'iron',
        xp: 25,
        skill: 'smithing',
        verb: 'Forged an iron sword.',
      },
      {
        id: 'steel_sword',
        name: 'Steel sword',
        icon: '⚔️',
        need: { steel_bar: 2 },
        weapon: 'steel',
        xp: 35,
        skill: 'smithing',
        verb: 'Forged a steel sword.',
      },
      {
        id: 'iron_armor',
        name: 'Iron armor',
        icon: '🛡️',
        need: { iron_bar: 3 },
        armor: 'iron',
        xp: 30,
        skill: 'smithing',
        verb: 'Forged iron armor.',
      },
      {
        id: 'steel_armor',
        name: 'Steel armor',
        icon: '🛡️',
        need: { steel_bar: 3 },
        armor: 'steel',
        xp: 40,
        skill: 'smithing',
        verb: 'Forged steel armor.',
      },
      {
        id: 'antidragon_armor',
        name: 'Anti-dragon armor',
        icon: '🐉',
        need: { steel_bar: 3, silver_bar: 2, gem: 1 },
        armor: 'antidragon',
        xp: 60,
        skill: 'smithing',
        verb: 'Forged anti-dragon armor.',
      },
    ],
    cooking: [
      {
        id: 'cooked_fish',
        name: 'Cooked fish',
        icon: '🍽️',
        need: { fish: 1, wood: 1 },
        out: 'cooked_fish',
        xp: 10,
        skill: 'cooking',
        verb: 'Cooked a fish over the range.',
      },
      {
        id: 'cooked_trout',
        name: 'Cooked trout',
        icon: '🥘',
        need: { trout: 1, wood: 1 },
        out: 'cooked_trout',
        xp: 18,
        skill: 'cooking',
        verb: 'Cooked a silver trout over the range.',
      },
    ],
  };
  const STATION_NAMES = { furnace: 'Furnace', anvil: 'Forge', cooking: 'Cooking range' };
  const DOGS = [
    { id: 'louie', name: 'Louie', coat: 'white', x: 11, y: 12 },
    { id: 'china', name: 'China', coat: 'lightBlack', x: 6, y: 12 },
    { id: 'ripley', name: 'Ripley', coat: 'black', x: 12, y: 14 },
  ];
  const DOG_BARKS = {
    louie: ['*Zipper noise*'],
    china: ['Ruff!', 'Woof woof!'],
    ripley: ['Grr... woof!', 'Ruff!'],
  };
  // Rio, the turquoise green cheek conure that lives beside the village road.
  const CONURE = { id: 'rio', name: 'Rio', x: 10, y: 14 };
  const CONURE_SCREECHES = ['SKREEE!', 'SKREEEECH!', 'SQUAWK! SKREEE!', 'KREE-KREE-KREE!'];

  return {
    SPELLS,
    SPELL_KEYS,
    BASE_HEALTH,
    HEALTH_PER_LEVEL,
    BASE_MANA,
    MANA_PER_LEVEL,
    MAX_MANA,
    levelFromXp,
    maxHealthFor,
    maxManaFor,
    WEAPONS,
    TOOL_SWING_MS,
    AXES,
    PICKAXES,
    RODS,
    FISH_CATCH_MS,
    FISHING_SPOT_MOVE_MS,
    fishCatchMs,
    HAIR_STYLES,
    HAIR_COLORS,
    BEARD_STYLES,
    ARMORS,
    ACTIONS,
    COOK_TIME_MS,
    SMELT_TIME_MS,
    RECIPES,
    STATION_NAMES,
    DOGS,
    DOG_BARKS,
    CONURE,
    CONURE_SCREECHES,
  };
});
