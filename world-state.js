/* Shared world layout and timing rules for Embervale. Used by both the browser and the world server. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EmberWorldState = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const TREES = [[7,9],[5,10],[12,8],[14,10],[16,7],[4,15],[15,17],[19,10],[22,7],[24,16],[3,6],[17,22],[11,23],[25,21],[30,20],[34,17],[33,25]];
  const ROCKS = [[29,6],[31,8],[34,10],[28,10],[32,5],[35,7],[25,5],[29,16],[33,18]];
  const FISH = [[4,19],[6,19],[8,21],[6,23]];
  const SLIMES = [[19,15],[23,11],[25,18],[31,14],[17,19]];
  const REGROW = {tree:20000, rock:20000, fish:3500};
  const SLIME_RESPAWN = 8500;
  const SLIME_MAX_HP = 35;
  const WEAPONS = ['training','bronze','iron'];
  const ACTIONS = ['tree','rock','fish','combat','heal','reward'];
  const DOGS = [
    {id:'louie', name:'Louie', coat:'white', x:11, y:12},
    {id:'china', name:'China', coat:'lightBlack', x:7, y:12},
    {id:'ripley', name:'Ripley', coat:'black', x:12, y:14}
  ];
  const DOG_BARKS = {
    louie:['Woof!','Yip yip!'],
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
    const enemies = SLIMES.map(([x,y], id) => ({id, x, y, home:[x,y], hp:SLIME_MAX_HP, max:SLIME_MAX_HP, deadUntil:0, hitAt:0}));
    return {nodes, enemies};
  }

  return {TREES, ROCKS, FISH, SLIMES, REGROW, SLIME_RESPAWN, SLIME_MAX_HP, WEAPONS, ACTIONS, DOGS, DOG_BARKS, createWorld};
});
