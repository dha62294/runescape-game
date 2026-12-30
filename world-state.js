/* Shared world layout and timing rules for Embervale. Used by both the browser and the world server. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EmberWorldState = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const TREES = [[7,9],[5,8],[12,8],[18,8],[16,7],[4,15],[15,17],[19,10],[22,7],[24,16],[3,6],[17,22],[11,23],[25,21],[30,20],[34,17],[33,25]];
  const ROCKS = [[29,6],[31,8],[34,10],[28,10],[32,5],[35,7],[25,5],[29,16],[33,18]];
  const FISH = [[4,19],[6,19],[8,21],[6,23]];
  const SLIMES = [[19,15],[23,11],[25,18],[31,14],[17,19]];
  const BATS = [[21,6],[26,9],[15,5],[30,22]];
  const GOBLINS = [[27,13],[33,13],[20,21],[14,24]];
  const SKELETONS = [[35,12],[36,21],[29,24]];
  const REGROW = {tree:20000, rock:20000, fish:3500};
  const SLIME_RESPAWN = 8500;
  const SLIME_MAX_HP = 35;
  const ENEMY_TYPES = {
    slime:    {name:'Slime',    hp:35, respawn:8500,  coins:6,  hit:7,  xp:12},
    bat:      {name:'Cave bat', hp:24, respawn:7000,  coins:5,  hit:5,  xp:10},
    goblin:   {name:'Goblin',   hp:50, respawn:11000, coins:10, hit:9,  xp:18},
    skeleton: {name:'Skeleton', hp:65, respawn:13000, coins:14, hit:11, xp:22}
  };
  const ENEMY_SPAWNS = [
    ...SLIMES.map(([x,y]) => ({type:'slime',x,y})),
    ...BATS.map(([x,y]) => ({type:'bat',x,y})),
    ...GOBLINS.map(([x,y]) => ({type:'goblin',x,y})),
    ...SKELETONS.map(([x,y]) => ({type:'skeleton',x,y}))
  ];
  const SPELLS = {
    firebolt:  {name:'Fire Bolt',  icon:'🔥', mana:10, damage:17, range:5, cooldown:900,  color:'#ff9c5a'},
    frostbolt: {name:'Frost Bolt', icon:'❄️', mana:6,  damage:11, range:6, cooldown:650,  color:'#9de6ff'},
    mend:      {name:'Mend',       icon:'✨', mana:12, heal:28,   cooldown:1300, color:'#9ce7c0'}
  };
  const SPELL_KEYS = ['firebolt','frostbolt','mend'];
  const BASE_HEALTH = 90;
  const HEALTH_PER_LEVEL = 10;
  const BASE_MANA = 40;
  const MANA_PER_LEVEL = 10;
  const MAX_MANA = 50;
  function levelFromXp(xp) { return 1 + Math.floor(Math.sqrt(Math.max(0, Number(xp) || 0) / 45)); }
  function maxHealthFor(healthXp) { return BASE_HEALTH + HEALTH_PER_LEVEL * levelFromXp(healthXp); }
  function maxManaFor(magicXp) { return BASE_MANA + MANA_PER_LEVEL * levelFromXp(magicXp); }
  const WEAPONS = ['training','bronze','iron'];
  const HAIR_STYLES = {
    short:'Short', long:'Long', ponytail:'Ponytail', bun:'Bun', spiky:'Spiky',
    bob:'Bob', braids:'Braids', mohawk:'Mohawk', afro:'Afro', twintails:'Twin tails'
  };
  const HAIR_COLORS = {
    black:{name:'Black', hex:'#2b2420'},
    brown:{name:'Chestnut', hex:'#6a4229'},
    auburn:{name:'Auburn', hex:'#a34f2c'},
    blonde:{name:'Golden', hex:'#d9b45b'},
    silver:{name:'Silver', hex:'#c6cbd0'},
    plum:{name:'Plum', hex:'#7b447d'},
    teal:{name:'Teal', hex:'#2f8580'}
  };
  const ARMORS = {
    cloth:   {name:'Traveler garb', icon:'🧥', reduce:0, price:0,  desc:'Simple cloth. No damage reduction.'},
    leather: {name:'Leather armor', icon:'🦺', reduce:2, price:45, desc:'Reduces damage by 2.'},
    iron:    {name:'Iron armor',    icon:'🛡️', reduce:4, price:95, desc:'Reduces damage by 4.'},
    steel:   {name:'Steel armor',   icon:'🛡️', reduce:6, price:160, desc:'Reduces damage by 6.'},
    antidragon:{name:'Anti-dragon armor', icon:'🐉', reduce:8, price:260, desc:'Reduces damage by 8.'}
  };
  const ACTIONS = ['tree','rock','fish','combat','magic','heal','reward'];
  const DOGS = [
    {id:'louie', name:'Louie', coat:'white', x:11, y:12},
    {id:'china', name:'China', coat:'lightBlack', x:6, y:12},
    {id:'ripley', name:'Ripley', coat:'black', x:12, y:14}
  ];
  const DOG_BARKS = {
    louie:['*Zipper noise*'],
    china:['Ruff!','Woof woof!'],
    ripley:['Grr... woof!','Ruff!']
  };

  function createWorld() {
    const nodes = new Map();
    for (const [type, coords] of [['tree',TREES],['rock',ROCKS],['fish',FISH]]) {
      for (const [x,y] of coords) {
        const id = `${type}:${x}:${y}`;
        nodes.set(id, {id, type, x, y, cool:0});
      }
    }
    const enemies = ENEMY_SPAWNS.map((s, id) => {
      const cfg = ENEMY_TYPES[s.type];
      return {id:`${s.type}:${id}`, type:s.type, x:s.x, y:s.y, home:[s.x,s.y], hp:cfg.hp, max:cfg.hp, deadUntil:0, hitAt:0};
    });
    return {nodes, enemies};
  }

  return {TREES, ROCKS, FISH, SLIMES, BATS, GOBLINS, SKELETONS, REGROW, SLIME_RESPAWN, SLIME_MAX_HP, ENEMY_TYPES, ENEMY_SPAWNS, SPELLS, SPELL_KEYS, BASE_HEALTH, HEALTH_PER_LEVEL, BASE_MANA, MANA_PER_LEVEL, MAX_MANA, levelFromXp, maxHealthFor, maxManaFor, WEAPONS, HAIR_STYLES, HAIR_COLORS, ARMORS, ACTIONS, DOGS, DOG_BARKS, createWorld};
});
