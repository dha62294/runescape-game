/*
 * Embervale terrain artwork, Old School RuneScape style.
 * Flat-shaded, blocky tile map baked once into a cached canvas.
 * Load after core.js. Attaches EmberArt.ground.
 */
(function (Art, Core) {
  'use strict';
  const { T, W, H, MINE_X, rand, road, pond, deepPool, mountain, mineWall } = Core;
  const isWater = (x, y) => pond(x, y) || deepPool(x, y);
  const terrain = document.createElement('canvas');
  terrain.width = W * T;
  terrain.height = H * T;
  const g = terrain.getContext('2d');

  // Hard-edged OSRS tile grid: subtle dark seam on bottom/right, light seam on top/left.
  function grid(px, py) {
    g.fillStyle = 'rgba(10,18,14,.13)';
    g.fillRect(px, py + T - 1, T + 1, 1);
    g.fillRect(px + T - 1, py, 1, T + 1);
    g.fillStyle = 'rgba(255,255,255,.035)';
    g.fillRect(px, py, T, 1);
    g.fillRect(px, py, 1, T);
  }

  function mineFloor(px, py, x, y, r, d) {
    g.fillStyle = r > 0.5 ? '#484139' : '#4e463d';
    g.fillRect(px, py, T + 1, T + 1);
    // Flat dark ochre scuffs and square-ish pebbles.
    for (let i = 0; i < 4; i++) {
      const xx = px + Math.floor(rand(x * 13 + i, y) * 36),
        yy = py + Math.floor(rand(x, y * 17 + i) * 36),
        w = 5 + Math.floor(rand(i, x) * 7);
      g.fillStyle = i % 2 ? '#5c5245' : '#3a342e';
      g.fillRect(xx, yy, w, 3);
    }
    g.strokeStyle = '#2e2925';
    g.lineWidth = 1;
    for (let i = 0; i < 2; i++) {
      const xx = px + 8 + Math.floor(rand(x * 23 + i, y) * 28),
        yy = py + 8 + Math.floor(rand(x, y * 31 + i) * 28);
      g.beginPath();
      g.moveTo(xx, yy);
      g.lineTo(xx + 6, yy + 4);
      g.lineTo(xx + 3, yy + 9);
      g.stroke();
    }
    if (d > 0.8) {
      g.fillStyle = '#6a5f50';
      g.fillRect(px + 18, py + 24, 7, 5);
      g.fillStyle = '#7d715e';
      g.fillRect(px + 19, py + 24, 5, 2);
    }
    // Old mine rails along the entrance tunnel.
    if (y === 13 && x >= 37 && x <= 45) {
      g.fillStyle = '#3a2b1e';
      for (let i = 0; i < 3; i++) g.fillRect(px + i * 17 + 3, py + 17, 5, 14);
      g.fillStyle = '#7d8582';
      g.fillRect(px, py + 20, T + 1, 2);
      g.fillRect(px, py + 28, T + 1, 2);
      g.fillStyle = '#b7bdb6';
      g.fillRect(px, py + 20, T + 1, 1);
    }
    // Flat shadow along the cave wall edges.
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ])
      if (mineWall(x + dx, y + dy)) {
        g.fillStyle = 'rgba(8,12,14,.38)';
        if (dx) g.fillRect(dx < 0 ? px : px + T - 8, py, 8, T + 1);
        if (dy) g.fillRect(px, dy < 0 ? py : py + T - 8, T + 1, 8);
      }
  }

  function mineWallTile(px, py, x, y, r, d) {
    g.fillStyle = r > 0.5 ? '#1a2226' : '#1f282d';
    g.fillRect(px, py, T + 1, T + 1);
    // Chunky stacked rock blocks.
    const blocks = [
      [1, 3, 23, 19],
      [25, 1, 22, 22],
      [2, 24, 19, 22],
      [22, 25, 25, 20],
    ];
    for (let i = 0; i < blocks.length; i++) {
      const [bx, by, bw, bh] = blocks[i];
      const xx = px + bx,
        yy = py + by;
      g.fillStyle = i % 2 ? '#2a363b' : '#263237';
      g.fillRect(xx, yy, bw, bh);
      g.fillStyle = i % 2 ? '#34444a' : '#2f3e44';
      g.fillRect(xx, yy, bw, 4);
      g.fillStyle = '#131b1f';
      g.fillRect(xx, yy + bh - 3, bw, 3);
      g.fillRect(xx + bw - 2, yy, 2, bh);
      g.strokeStyle = '#0d1316';
      g.lineWidth = 1;
      g.strokeRect(xx + 0.5, yy + 0.5, bw - 1, bh - 1);
      g.fillStyle = '#3f5259';
      g.fillRect(xx + 3, yy + 2, Math.max(4, bw - 12), 2);
    }
    if (d > 0.7) {
      const cx = px + 18 + Math.floor(r * 10),
        cy = py + 14 + Math.floor(d * 12);
      g.fillStyle = '#1f4d52';
      g.fillRect(cx - 5, cy - 5, 10, 10);
      g.fillStyle = '#5bd4d5';
      g.beginPath();
      g.moveTo(cx, cy - 6);
      g.lineTo(cx + 5, cy);
      g.lineTo(cx, cy + 6);
      g.lineTo(cx - 5, cy);
      g.closePath();
      g.fill();
      g.fillStyle = '#a4f2ec';
      g.beginPath();
      g.moveTo(cx, cy - 5);
      g.lineTo(cx + 3, cy - 1);
      g.lineTo(cx, cy);
      g.lineTo(cx - 3, cy - 1);
      g.closePath();
      g.fill();
    }
  }

  function water(px, py, x, y, r, d) {
    g.fillStyle = deepPool(x, y) ? (r > 0.5 ? '#1f5578' : '#246189') : r > 0.5 ? '#2c6c93' : '#31759d';
    g.fillRect(px, py, T + 1, T + 1);
    g.fillStyle = '#245b7c';
    g.fillRect(px + 4, py + 10, 16, 3);
    g.fillRect(px + 26, py + 28, 14, 3);
    g.fillStyle = '#4f95bb';
    g.fillRect(px + 12, py + 18, 18, 2);
    g.fillRect(px + 30, py + 6, 10, 2);
    if (d > 0.62) {
      g.fillStyle = '#5c9a55';
      g.fillRect(px + 28, py + 30, 10, 5);
      g.fillStyle = '#7fb36e';
      g.fillRect(px + 30, py + 29, 6, 2);
    }
    // Sandy bank on the edge tiles.
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ])
      if (!isWater(x + dx, y + dy)) {
        g.fillStyle = '#b9a877';
        if (dx) g.fillRect(dx < 0 ? px : px + T - 6, py, 6, T + 1);
        if (dy) g.fillRect(px, dy < 0 ? py : py + T - 6, T + 1, 6);
        g.fillStyle = '#97885f';
        if (dx) g.fillRect(dx < 0 ? px : px + T - 2, py, 2, T + 1);
        if (dy) g.fillRect(px, dy < 0 ? py : py + T - 2, T + 1, 2);
      }
  }

  function roadTile(px, py, x, y, r, d) {
    g.fillStyle = r > 0.5 ? '#b1986b' : '#a88f63';
    g.fillRect(px, py, T + 1, T + 1);
    // Flat pebbles and cart ruts.
    for (let i = 0; i < 4; i++) {
      const xx = px + Math.floor(rand(x * 13 + i, y) * 38),
        yy = py + Math.floor(rand(x, y * 17 + i) * 38);
      const s = 3 + Math.floor(rand(i, x) * 4);
      g.fillStyle = i % 2 ? '#c6af81' : '#8d7650';
      g.fillRect(xx, yy, s, Math.max(2, s - 1));
    }
    if (d > 0.76) {
      g.fillStyle = '#d0b98c';
      g.fillRect(px + 14, py + 28, 9, 5);
      g.fillStyle = '#8a7149';
      g.fillRect(px + 14, py + 32, 9, 2);
    }
    if (!road(x, y - 1)) {
      g.fillStyle = '#6d8a55';
      g.fillRect(px, py, T + 1, 3);
      g.fillStyle = '#5c7848';
      g.fillRect(px, py, T + 1, 1);
    }
    if (!road(x, y + 1)) {
      g.fillStyle = '#6d8a55';
      g.fillRect(px, py + T - 3, T + 1, 3);
      g.fillStyle = '#5c7848';
      g.fillRect(px, py + T, T + 1, 1);
    }
  }

  function grassFlat(px, py, x, y, r, d) {
    const stony = mountain(x, y);
    g.fillStyle = stony
      ? r > 0.5
        ? '#657566'
        : '#5c6d60'
      : r > 0.55
        ? '#507c48'
        : r > 0.25
          ? '#4b7644'
          : '#557f4b';
    g.fillRect(px, py, T + 1, T + 1);
    // Chunky flat shade patches instead of smooth blobs.
    g.fillStyle = stony ? '#526257' : '#3e6a3a';
    g.fillRect(px + 4 + Math.floor(r * 10), py + 6 + Math.floor(d * 8), 16, 5);
    g.fillRect(px + 20 + Math.floor(d * 8), py + 26 + Math.floor(r * 6), 14, 4);
    g.fillStyle = stony ? '#7f8d7f' : '#67955a';
    g.fillRect(px + 8 + Math.floor(d * 12), py + 18 + Math.floor(r * 8), 12, 3);
    // Classic little grass tufts.
    const tufts = 2 + Math.floor(r * 3);
    for (let i = 0; i < tufts; i++) {
      const xx = px + 5 + Math.floor(rand(x * 23 + i, y) * 36),
        yy = py + 7 + Math.floor(rand(x, y * 31 + i) * 32);
      g.strokeStyle = stony ? '#3f554b' : '#2f5a32';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(xx, yy + 4);
      g.lineTo(xx - 2, yy - 2);
      g.moveTo(xx, yy + 4);
      g.lineTo(xx + 1, yy - 3);
      g.moveTo(xx, yy + 4);
      g.lineTo(xx + 3, yy);
      g.stroke();
      g.strokeStyle = stony ? '#8b9c88' : '#7aa968';
      g.beginPath();
      g.moveTo(xx, yy + 4);
      g.lineTo(xx, yy - 2);
      g.stroke();
    }
    if (stony) {
      // Chunky grey rock plate on high ground.
      g.fillStyle = '#4f5b52';
      g.fillRect(px + 24, py + 10, 17, 14);
      g.fillStyle = '#7c887c';
      g.fillRect(px + 26, py + 11, 13, 5);
      g.fillStyle = '#39453e';
      g.fillRect(px + 24, py + 21, 17, 3);
      g.strokeStyle = '#2b352f';
      g.lineWidth = 1;
      g.strokeRect(px + 24.5, py + 10.5, 16, 13);
    } else if (d > 0.9) {
      // Sparse tiny OSRS flowers as flat pixel clusters.
      const xx = px + 10 + Math.floor(r * 24),
        yy = py + 12 + Math.floor(d * 22);
      g.fillStyle = '#e8d56a';
      g.fillRect(xx, yy, 3, 3);
      g.fillStyle = '#f6ecac';
      g.fillRect(xx, yy, 2, 2);
      g.fillStyle = '#3d6a38';
      g.fillRect(xx + 1, yy + 3, 1, 3);
      if (d > 0.96) {
        g.fillStyle = '#ece7dc';
        g.fillRect(xx + 9, yy + 8, 2, 2);
        g.fillStyle = '#3d6a38';
        g.fillRect(xx + 9, yy + 10, 1, 2);
      }
    }
  }

  function tile(x, y) {
    const px = x * T,
      py = y * T,
      r = rand(x, y),
      d = rand(x + 37, y + 81);
    if (x >= MINE_X) {
      if (mineWall(x, y)) mineWallTile(px, py, x, y, r, d);
      else mineFloor(px, py, x, y, r, d);
    } else if (isWater(x, y)) {
      water(px, py, x, y, r, d);
    } else if (road(x, y)) {
      roadTile(px, py, x, y, r, d);
    } else {
      grassFlat(px, py, x, y, r, d);
    }
    grid(px, py);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) tile(x, y);

  // Reeds along each water shore, drawn as flat stalks.
  for (let y = 14; y < H; y++)
    for (let x = 0; x < MINE_X; x++)
      if (isWater(x, y)) {
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          if (!isWater(x + dx, y + dy) && rand(x * 3 + dx, y * 5 + dy) > 0.55) {
            const px = x * T + 24 + dx * 19,
              py = y * T + 24 + dy * 19;
            g.fillStyle = '#3e6b3f';
            g.fillRect(px - 4, py - 9, 2, 10);
            g.fillRect(px, py - 11, 2, 12);
            g.fillRect(px + 4, py - 8, 2, 9);
            g.fillStyle = '#6e9950';
            g.fillRect(px, py - 11, 1, 5);
          }
      }

  function ground(c, cam, w, h, now) {
    c.drawImage(terrain, cam.x, cam.y, w, h, 0, 0, w, h);
    // Small flat shimmer dashes on the ponds.
    for (let y = 14; y < H; y++)
      for (let x = 0; x < MINE_X; x++)
        if (isWater(x, y)) {
          const sx = x * T - cam.x,
            sy = y * T - cam.y;
          if (sx < -T || sx > w || sy < -T || sy > h) continue;
          const shift = Math.floor(((now / 90 + x * 7 + y * 13) % 24) + 0);
          const a = 0.2 + (Math.sin(now / 500 + x * 2 + y * 3) + 1) * 0.12;
          c.fillStyle = `rgba(196,232,236,${a})`;
          c.fillRect(sx + 6 + (shift % 12), sy + 16 + ((x + y) % 3) * 8, 10, 2);
          c.fillRect(sx + 26 - (shift % 10), sy + 34 - ((x + y) % 2) * 10, 7, 2);
        }
  }

  Object.assign(Art, { ground });
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
