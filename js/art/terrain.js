/*
 * Embervale terrain artwork.
 * Builds the cached terrain canvas once at load and draws the animated ground layer.
 * Load after core.js. Attaches EmberArt.ground.
 */
(function (Art, Core) {
  'use strict';
  const { T, W, H, MINE_X, rand, road, pond, mountain, mineWall, ellipse, poly } = Core;
  const terrain = document.createElement('canvas');
  terrain.width = W * T;
  terrain.height = H * T;
  const g = terrain.getContext('2d');

  function tile(x, y) {
    const px = x * T,
      py = y * T,
      r = rand(x, y),
      d = rand(x + 37, y + 81);
    if (x >= MINE_X) {
      if (mineWall(x, y)) {
        g.fillStyle = r > 0.5 ? '#1b2428' : '#212c30';
        g.fillRect(px, py, T + 1, T + 1);
        for (let i = 0; i < 4; i++) {
          const xx = px + rand(x * 13 + i, y) * 38,
            yy = py + rand(x, y * 17 + i) * 38;
          poly(
            g,
            [
              [xx - 8, yy + 5],
              [xx - 2, yy - 5],
              [xx + 7, yy - 2],
              [xx + 6, yy + 6],
            ],
            i % 2 ? '#2b383d' : '#162024',
          );
          g.strokeStyle = '#0e1518aa';
          g.lineWidth = 1;
          g.stroke();
        }
        if (d > 0.72) {
          const cx = px + 12 + r * 24,
            cy = py + 12 + d * 22;
          poly(
            g,
            [
              [cx, cy - 5],
              [cx + 4, cy],
              [cx, cy + 5],
              [cx - 4, cy],
            ],
            '#5bd4d5',
          );
          poly(
            g,
            [
              [cx, cy - 4],
              [cx + 3, cy],
              [cx, cy + 4],
              [cx - 3, cy],
            ],
            '#6fe1df',
          );
          ellipse(g, cx, cy, 6, 6, 'rgba(105,225,220,.12)');
        }
        poly(
          g,
          [
            [px + 3, py + 4],
            [px + 15, py],
            [px + 11, py + 9],
          ],
          '#33424766',
        );
      } else {
        g.fillStyle = r > 0.5 ? '#3c3933' : '#464138';
        g.fillRect(px, py, T + 1, T + 1);
        for (let i = 0; i < 5; i++) {
          const xx = px + rand(x * 13 + i, y) * T,
            yy = py + rand(x, y * 17 + i) * T;
          ellipse(g, xx, yy, 3 + rand(i, x) * 5, 2, i % 2 ? '#59524788' : '#2b282366');
        }
        for (let i = 0; i < 3; i++) {
          const xx = px + 5 + rand(x * 23 + i, y) * 38,
            yy = py + 5 + rand(x, y * 31 + i) * 38;
          g.strokeStyle = '#26231f77';
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(xx, yy);
          g.lineTo(xx + 7 - rand(i, x) * 14, yy + 6 + rand(x, i) * 7);
          g.stroke();
        }
        if (y === 13 && x >= 37 && x <= 45) {
          g.fillStyle = '#33271d';
          for (let i = 0; i < 3; i++) g.fillRect(px + i * 17 + 3, py + 17, 5, 14);
          g.strokeStyle = '#8b9694';
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(px, py + 20);
          g.lineTo(px + T, py + 20);
          g.moveTo(px, py + 28);
          g.lineTo(px + T, py + 28);
          g.stroke();
          g.strokeStyle = '#c0cac6aa';
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(px, py + 19);
          g.lineTo(px + T, py + 19);
          g.stroke();
        }
        for (const [dx, dy] of [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ])
          if (mineWall(x + dx, y + dy)) {
            if (dx) ((g.fillStyle = 'rgba(8,12,14,.34)'), g.fillRect(dx < 0 ? px : px + T - 7, py, 7, T + 1));
            if (dy) ((g.fillStyle = 'rgba(8,12,14,.28)'), g.fillRect(px, dy < 0 ? py : py + T - 7, T + 1, 7));
          }
      }
      return;
    }
    if (pond(x, y)) {
      g.fillStyle = r > 0.5 ? '#286a7c' : '#317489';
      g.fillRect(px, py, T + 1, T + 1);
      const glow = g.createLinearGradient(px, py, px + T, py + T);
      glow.addColorStop(0, '#72b8b634');
      glow.addColorStop(0.6, '#ffffff00');
      glow.addColorStop(1, '#102e4830');
      g.fillStyle = glow;
      g.fillRect(px, py, T, T);
      for (let i = 0; i < 3; i++) {
        let xx = px + 6 + rand(x * 4 + i, y) * 35,
          yy = py + 5 + rand(x, y * 7 + i) * 36;
        g.strokeStyle = i === 0 ? '#b9e1ce88' : '#a1d3d455';
        g.lineWidth = 1.5;
        g.beginPath();
        g.ellipse(xx, yy, 6 + i * 2, 2, 0, 0.1, Math.PI - 0.1);
        g.stroke();
      }
      if (d > 0.65) {
        ellipse(g, px + 33, py + 32, 7, 3, '#79a75d');
        ellipse(g, px + 31, py + 31, 2, 1, '#b5cf83');
      }
    } else if (road(x, y)) {
      g.fillStyle = r > 0.5 ? '#a98e68' : '#ad946e';
      g.fillRect(px, py, T + 1, T + 1);
      for (let i = 0; i < 6; i++) {
        const xx = px + rand(x * 13 + i, y) * T,
          yy = py + rand(x, y * 17 + i) * T;
        ellipse(g, xx, yy, 2 + rand(i, x) * 3, 1.5, i % 2 ? '#c4aa7c88' : '#735e4577');
      }
      if (!road(x, y - 1))
        for (let i = 0; i < 5; i++)
          ellipse(g, px + i * 11 + rand(i, x) * 4, py + rand(x + i, y) * 8, 5, 2, '#648458aa');
      if (!road(x, y + 1))
        for (let i = 0; i < 5; i++)
          ellipse(g, px + i * 11 + rand(i, y) * 4, py + T - rand(x, y + i) * 8, 5, 2, '#648458aa');
      if (d > 0.8)
        poly(
          g,
          [
            [px + 13, py + 30],
            [px + 20, py + 29],
            [px + 23, py + 33],
            [px + 15, py + 34],
          ],
          '#d3b68966',
        );
    } else {
      g.fillStyle = mountain(x, y)
        ? r > 0.5
          ? '#566b62'
          : '#607369'
        : r > 0.6
          ? '#4f7654'
          : r > 0.27
            ? '#547b58'
            : '#587f5b';
      g.fillRect(px, py, T + 1, T + 1);
      for (let i = 0; i < 5; i++) {
        const xx = px + rand(x * 13 + i, y) * T,
          yy = py + rand(x, y * 17 + i) * T;
        ellipse(g, xx, yy, 4 + rand(i, x) * 6, 2.5, mountain(x, y) ? '#3d57524b' : i % 2 ? '#84a87046' : '#315d4355');
      }
      if (mountain(x, y)) {
        poly(
          g,
          [
            [px + 10, py + 37],
            [px + 16, py + 27],
            [px + 28, py + 27],
            [px + 34, py + 38],
          ],
          '#87958a88',
        );
        ellipse(g, px + 20, py + 30, 7, 2, '#aab5a277');
      } else {
        for (let i = 0; i < 4; i++) {
          const xx = px + 5 + rand(x * 23 + i, y) * 38,
            yy = py + 5 + rand(x, y * 31 + i) * 38;
          g.strokeStyle = i % 2 ? '#8fae7888' : '#284e3c88';
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(xx, yy + 3);
          g.lineTo(xx - 2, yy - 2);
          g.moveTo(xx, yy + 2);
          g.lineTo(xx + 2, yy - 3);
          g.stroke();
        }
        if (d > 0.7) {
          const xx = px + 8 + r * 28,
            yy = py + 11 + d * 25;
          ellipse(g, xx, yy, 3, 3, '#e6c676');
          ellipse(g, xx + 4, yy + 2, 2, 2, '#f4e5a5');
          ellipse(g, xx - 3, yy - 2, 2, 2, '#d7978a');
        }
      }
    }
    // Soft sun flecks reduce the tiled look without changing walkable cells.
    if (r > 0.93 && !pond(x, y)) ellipse(g, px + 31, py + 8, 8, 3, '#eee2ac13');
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) tile(x, y);
  // Irregular shore outline and reeds.
  for (let y = 16; y < 27; y++)
    for (let x = 0; x < 12; x++)
      if (pond(x, y)) {
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          if (!pond(x + dx, y + dy)) {
            const px = x * T + 24,
              py = y * T + 24;
            ellipse(g, px + dx * 19, py + dy * 19, dx ? 3 : 17, dy ? 3 : 17, '#b8bd8a66');
          }
      }
  function ground(c, cam, w, h, now) {
    c.drawImage(terrain, cam.x, cam.y, w, h, 0, 0, w, h);
    // Live water glints, shore ripples, and drifting fireflies.
    for (let y = 17; y < 26; y++)
      for (let x = 1; x < 10; x++)
        if (pond(x, y)) {
          const sx = x * T - cam.x,
            sy = y * T - cam.y;
          if (sx < -T || sx > w || sy < -T || sy > h) continue;
          const phase = (now / 1400 + rand(x, y) * 7) % 1;
          c.strokeStyle = `rgba(190,238,224,${(1 - phase) * 0.32})`;
          c.lineWidth = 1.2;
          c.beginPath();
          c.ellipse(sx + 24, sy + 24, 4 + phase * 18, 1.5 + phase * 4, 0, 0.1, 2.8);
          c.stroke();
          const shimmer = Math.sin(now / 480 + x * 4 + y * 6) * 0.5 + 0.5;
          ellipse(c, sx + 11 + shimmer * 18, sy + 11, 2.5, 1, `rgba(223,250,223,${0.12 + shimmer * 0.23})`);
        }
    for (let i = 0; i < 13; i++) {
      const wx = rand(i, 17) * W * T,
        wy = rand(i, 23) * H * T;
      const sx = wx - cam.x + Math.sin(now / 1800 + i) * 8,
        sy = wy - cam.y + Math.cos(now / 2100 + i) * 9;
      if (
        sx < 0 ||
        sx > w ||
        sy < 0 ||
        sy > h ||
        pond(Math.floor(wx / T), Math.floor(wy / T)) ||
        Math.floor(wx / T) >= MINE_X
      )
        continue;
      const a = 0.14 + (Math.sin(now / 600 + i * 7) + 1) * 0.14;
      ellipse(c, sx, sy, 1.6, 1.6, `rgba(245,226,153,${a})`);
    }
    const v = c.createRadialGradient(
      w * 0.5,
      h * 0.46,
      Math.min(w, h) * 0.15,
      w * 0.5,
      h * 0.46,
      Math.max(w, h) * 0.72,
    );
    v.addColorStop(0, '#071d1700');
    v.addColorStop(1, '#071b204c');
    c.fillStyle = v;
    c.fillRect(0, 0, w, h);
  }

  Object.assign(Art, { ground });
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
