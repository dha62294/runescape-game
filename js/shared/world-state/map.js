/*
 * Embervale map layout, resource and enemy spawns, and world creation.
 * Browser: merges into window.EmberWorldState. Node: CommonJS module.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign((root.EmberWorldState = root.EmberWorldState || {}), api);
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const MAP_WIDTH = 54,
    MAP_HEIGHT = 28,
    MINE_START_X = 37;
  const AREA_OVERWORLD = 'overworld',
    AREA_MINE = 'mine';
  // The overworld cave mouth is at the east edge of the road; the cave side has its own exit back.
  const CAVE_ENTRANCE = { x: MINE_START_X - 1, y: 13 };
  const CAVE_ENTRY = { x: MINE_START_X + 1, y: 13 };
  const CAVE_EXIT = { x: MINE_START_X, y: 13 };
  const OVERWORLD_EXIT = { x: MINE_START_X - 2, y: 13 };
  // Sealed gate to the Deep Warden's chamber in the Deep Mine.
  // Two blocked tiles at y = 23; the corridor to the boss room lies below them.
  const MINE_GATE = { x: 45, y: 23, quest: 'gold' };

  function areaForX(x) {
    return Number(x) >= MINE_START_X ? AREA_MINE : AREA_OVERWORLD;
  }
  function isArea(area) {
    return area === AREA_OVERWORLD || area === AREA_MINE;
  }
  function areaTileAllowed(area, x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (y < 1 || y >= MAP_HEIGHT - 1) return false;
    if (area === AREA_MINE) {
      return x > MINE_START_X && x < MAP_WIDTH - 1 && !mineWall(x, y);
    }
    if (area === AREA_OVERWORLD) {
      return x >= 1 && x < MINE_START_X - 1;
    }
    return false;
  }
  const TREES = [
    [7, 9],
    [5, 8],
    [12, 8],
    [18, 8],
    [16, 7],
    [4, 15],
    [15, 17],
    [19, 10],
    [22, 7],
    [24, 16],
    [3, 6],
    [17, 22],
    [11, 23],
    [25, 21],
    [30, 20],
    [34, 17],
    [33, 25],
  ];
  const ROCKS = [
    [29, 6],
    [31, 8],
    [34, 10],
    [28, 10],
    [32, 5],
    [35, 7],
    [25, 5],
    [29, 16],
    [33, 18],
  ];
  // Copper and tin rocks on the ridge. Smelt one of each into a bronze ingot.
  const COPPER = [
    [25, 6],
    [27, 15],
  ];
  const TIN = [
    [27, 6],
    [31, 16],
  ];
  const COAL = [
    [42, 7],
    [46, 8],
    [49, 10],
    [43, 12],
    [50, 14],
  ];
  const SILVER = [
    [44, 6],
    [47, 10],
    [41, 15],
    [48, 18],
    [45, 21],
  ];
  const GOLD = [
    [46, 14],
    [49, 20],
    [43, 19],
    [50, 8],
  ];
  const GEM = [
    [45, 4],
    [43, 26],
    [51, 16],
    [41, 22],
  ];
  const FISH = [
    [4, 19],
    [6, 19],
    [8, 21],
    [6, 23],
  ];
  // Silver trout live in the deep pool south-east of the village. A sturdy rod is needed.
  const DEEP_FISH = [
    [22, 22],
    [26, 22],
    [22, 24],
    [26, 24],
  ];
  // Water tiles where fishing spots can appear. Spots move between these tiles.
  const pondTile = (x, y) => (x - 5) ** 2 / 15 + (y - 21) ** 2 / 9 < 1;
  const deepPoolTile = (x, y) => (x - 24) ** 2 / 11 + (y - 23) ** 2 / 2.6 < 1;
  function waterTiles(test) {
    const tiles = [];
    for (let y = 1; y < MAP_HEIGHT - 1; y++)
      for (let x = 1; x < MINE_START_X - 1; x++) if (test(x, y)) tiles.push([x, y]);
    return tiles;
  }
  const FISHING_GROUNDS = {
    fish: { area: AREA_OVERWORLD, tiles: waterTiles(pondTile) },
    deepfish: { area: AREA_OVERWORLD, tiles: waterTiles(deepPoolTile) },
  };
  // Crafting stations in Oakmeadow: furnace, anvil, and cooking range.
  const STATIONS = [
    { type: 'furnace', x: 5, y: 11, area: AREA_OVERWORLD },
    { type: 'anvil', x: 9, y: 11, area: AREA_OVERWORLD },
    { type: 'cooking', x: 14, y: 11, area: AREA_OVERWORLD },
  ];
  const SLIMES = [
    [19, 15],
    [23, 11],
    [25, 18],
    [31, 14],
    [17, 19],
  ];
  const BATS = [
    [21, 6],
    [26, 9],
    [15, 5],
    [30, 22],
  ];
  const GOBLINS = [
    [27, 13],
    [33, 13],
    [20, 21],
    [14, 24],
  ];
  const SKELETONS = [
    [35, 12],
    [36, 21],
    [29, 24],
  ];
  const SPIDERS = [
    [41, 8],
    [47, 12],
    [50, 18],
    [44, 22],
  ];
  const BEETLES = [
    [49, 6],
    [42, 17],
    [48, 21],
    [46, 10],
  ];
  const GHOSTS = [
    [45, 16],
    [50, 11],
    [43, 20],
  ];
  const REGROW = { tree: 20000, rock: 20000, copper: 18000, tin: 18000, fish: 3500, deepfish: 6500, coal: 18000, silver: 22000, gold: 26000, gem: 32000 };
  // Work needed to harvest a resource. Better tools and rods do more work per swing.
  const GATHER_WORK = { tree: 8, rock: 8, copper: 8, tin: 8, coal: 10, silver: 12, gold: 14, gem: 16, fish: 6, deepfish: 12 };
  const SLIME_RESPAWN = 8500;
  const SLIME_MAX_HP = 35;
  const ENEMY_TYPES = {
    slime: { name: 'Slime', hp: 35, respawn: 8500, coins: 6, hit: 7, xp: 12 },
    bat: { name: 'Cave bat', hp: 24, respawn: 7000, coins: 5, hit: 5, xp: 10 },
    goblin: { name: 'Goblin', hp: 50, respawn: 11000, coins: 10, hit: 9, xp: 18 },
    skeleton: { name: 'Skeleton', hp: 65, respawn: 13000, coins: 14, hit: 11, xp: 22 },
    spider: { name: 'Cave spider', hp: 40, respawn: 9000, coins: 8, hit: 8, xp: 15 },
    beetle: { name: 'Rock beetle', hp: 55, respawn: 10000, coins: 11, hit: 10, xp: 20 },
    ghost: { name: 'Mine ghost', hp: 75, respawn: 14000, coins: 18, hit: 13, xp: 26 },
    warden: { name: 'Deep Warden', hp: 280, respawn: 90000, coins: 120, hit: 16, xp: 90, boss: true },
  };
  const ENEMY_SPAWNS = [
    ...SLIMES.map(([x, y]) => ({ type: 'slime', x, y })),
    ...BATS.map(([x, y]) => ({ type: 'bat', x, y })),
    ...GOBLINS.map(([x, y]) => ({ type: 'goblin', x, y })),
    ...SKELETONS.map(([x, y]) => ({ type: 'skeleton', x, y })),
    ...SPIDERS.map(([x, y]) => ({ type: 'spider', x, y })),
    ...BEETLES.map(([x, y]) => ({ type: 'beetle', x, y })),
    ...GHOSTS.map(([x, y]) => ({ type: 'ghost', x, y })),
    { type: 'warden', x: 45, y: 26 },
  ].map((spawn) => ({ ...spawn, area: areaForX(spawn.x) }));

  function mineWall(x, y) {
    if (x < MINE_START_X) return false;
    if (x >= 37 && x <= 39 && y >= 12 && y <= 14) return false;
    if (x >= 40 && x <= 51 && y >= 5 && y <= 23) return false;
    if (x >= 43 && x <= 48 && y >= 3 && y <= 4) return false;
    // Deep Warden's chamber below the sealed gate.
    if (x >= 43 && x <= 48 && y >= 25 && y <= 26) return false;
    if ((x === MINE_GATE.x || x === MINE_GATE.x + 1) && y === MINE_GATE.y + 1) return false;
    return true;
  }

  function createWorld() {
    const nodes = new Map();
    for (const [type, coords] of [
      ['tree', TREES],
      ['rock', ROCKS],
      ['copper', COPPER],
      ['tin', TIN],
      ['coal', COAL],
      ['silver', SILVER],
      ['gold', GOLD],
      ['gem', GEM],
      ['fish', FISH],
      ['deepfish', DEEP_FISH],
    ]) {
      const movingSpot = Boolean(FISHING_GROUNDS[type]);
      coords.forEach(([x, y], index) => {
        // Moving fishing spots keep a stable id when they change tiles.
        const id = movingSpot ? `${type}:${index}` : `${type}:${x}:${y}`;
        nodes.set(id, { id, type, x, y, area: areaForX(x), cool: 0, work: GATHER_WORK[type] || 0 });
      });
    }
    const enemies = ENEMY_SPAWNS.map((s, id) => {
      const cfg = ENEMY_TYPES[s.type];
      return {
        id: `${s.type}:${id}`,
        type: s.type,
        area: s.area,
        x: s.x,
        y: s.y,
        home: [s.x, s.y],
        hp: cfg.hp,
        max: cfg.hp,
        deadUntil: 0,
        hitAt: 0,
      };
    });
    return { nodes, enemies };
  }

  return {
    MAP_WIDTH,
    MAP_HEIGHT,
    MINE_START_X,
    AREA_OVERWORLD,
    AREA_MINE,
    CAVE_ENTRANCE,
    CAVE_ENTRY,
    CAVE_EXIT,
    OVERWORLD_EXIT,
    MINE_GATE,
    areaForX,
    isArea,
    areaTileAllowed,
    mineWall,
    TREES,
    ROCKS,
    COPPER,
    TIN,
    COAL,
    SILVER,
    GOLD,
    GEM,
    FISH,
    DEEP_FISH,
    FISHING_GROUNDS,
    STATIONS,
    SLIMES,
    BATS,
    GOBLINS,
    SKELETONS,
    SPIDERS,
    BEETLES,
    GHOSTS,
    REGROW,
    GATHER_WORK,
    SLIME_RESPAWN,
    SLIME_MAX_HP,
    ENEMY_TYPES,
    ENEMY_SPAWNS,
    createWorld,
  };
});
