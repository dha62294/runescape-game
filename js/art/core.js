/*
 * Embervale artwork core.
 * Shared canvas constants and drawing helpers used by the other art modules.
 * Browser global: EmberArtCore (plus the EmberArt registry).
 */
(function (root) {
  'use strict';
  const T = 48,
    W = 54,
    H = 28,
    MINE_X = 37;
  const rand = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const road = (x, y) => Math.abs(y - 13) <= 1 || (Math.abs(x - 9) <= 1 && y >= 8 && y <= 20);
  const pond = (x, y) => (x - 5) ** 2 / 15 + (y - 21) ** 2 / 9 < 1;
  const deepPool = (x, y) => (x - 24) ** 2 / 11 + (y - 23) ** 2 / 2.6 < 1;
  const mountain = (x, y) => x > 27 && y < 12 && rand(x, y) > 0.19;
  // Must match js/shared/world-state/map.js so art and movement agree.
  const mineWall = (x, y) => {
    if (x < MINE_X) return false;
    if (x >= 37 && x <= 39 && y >= 12 && y <= 14) return false;
    if (x >= 40 && x <= 51 && y >= 5 && y <= 23) return false;
    if (x >= 43 && x <= 48 && y >= 3 && y <= 4) return false;
    if (x >= 43 && x <= 48 && y >= 25 && y <= 26) return false;
    if ((x === 45 || x === 46) && y === 24) return false;
    return true;
  };
  const ellipse = (c, x, y, rx, ry, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  };
  const poly = (c, points, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
    c.closePath();
    c.fill();
  };

  root.EmberArtCore = { T, W, H, MINE_X, rand, road, pond, deepPool, mountain, mineWall, ellipse, poly };
  root.EmberArt = root.EmberArt || {};
})(window);
