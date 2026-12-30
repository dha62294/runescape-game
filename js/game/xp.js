/*
 * Embervale skill XP helpers.
 * Browser global: EmberGameXp.
 * Depends on EmberGameData.skillNames.
 */
window.EmberGameXp = (() => {
  'use strict';

  function level(xp) {
    return 1 + Math.floor(Math.sqrt(xp / 45));
  }

  function xpForLevel(l) {
    return 45 * (l - 1) * (l - 1);
  }

  function topXpSkill(xp) {
    let best = 'woodcutting',
      bestXp = -1;
    for (const skill of Object.keys(window.EmberGameData.skillNames)) {
      const value = Number(xp?.[skill]) || 0;
      if (value > bestXp) {
        best = skill;
        bestXp = value;
      }
    }
    return best;
  }

  return { level, xpForLevel, topXpSkill };
})();
