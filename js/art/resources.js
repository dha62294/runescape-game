/*
 * Embervale resource artwork, Old School RuneScape style.
 * Flat-shaded blocky trees, rocks, ore rocks, fishing spots, and stations.
 * Load after core.js. Attaches resource draw functions to EmberArt.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse, poly, rand } = Core;
  const INK = '#1b2620';

  // Flat translucent shadow under an object (hard edge, like OSRS entity shadows).
  function shadow(c, cx, cy, rx, ry) {
    ellipse(c, cx, cy, rx, ry, 'rgba(12,24,16,.36)');
  }
  // Filled polygon with a dark hand-drawn outline.
  function shape(c, pts, fill, ink = INK, lw = 1.6) {
    poly(c, pts, fill);
    if (ink) {
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
      c.closePath();
      c.stroke();
    }
  }
  function block(c, x, y, w, h, fill, ink = INK, lw = 1.4) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
    if (ink) {
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    }
  }

  // ── Trees ────────────────────────────────────────────────────────────────────
  // Stair-stepped pixel blob silhouette in classic OSRS oak shape.
  const CANOPY = [
    [-8, -22], [8, -22], [8, -18], [18, -18], [18, -12], [26, -12], [26, -2], [30, -2],
    [30, 8], [26, 8], [26, 16], [18, 16], [18, 22], [8, 22], [8, 18], [-4, 18], [-4, 22],
    [-14, 22], [-14, 18], [-22, 18], [-22, 12], [-28, 12], [-28, 2], [-30, 2], [-30, -8],
    [-26, -8], [-26, -14], [-18, -14], [-18, -18], [-8, -18],
  ];
  function tree(c, x, y, seed, now) {
    const cx = x + 24,
      sway = Math.round(Math.sin(now / 1700 + seed) * 1);
    shadow(c, cx, y + 43, 22, 6);
    // Chunky trunk with flared roots, visible under the crown.
    shape(
      c,
      [
        [cx - 10, y + 43],
        [cx - 6, y + 18],
        [cx + 6, y + 18],
        [cx + 10, y + 43],
        [cx + 5, y + 44],
        [cx + 1, y + 38],
        [cx - 4, y + 44],
      ],
      '#6b4a2d',
    );
    block(c, cx - 4, y + 20, 4, 16, '#8a623d', null);
    block(c, cx + 1, y + 20, 3, 16, '#4a311f', null);
    block(c, cx - 2, y + 27, 6, 2, '#4a311f', null);
    block(c, cx - 1, y + 33, 5, 2, '#4a311f', null);
    // Layered flat crown: dark edge ring, body, mid tone, top-left light.
    const ccx = cx + sway;
    const ring = (sx, sy, ox, oy, fill, ink, lw) => {
      const pts = CANOPY.map(([px, py]) => [ccx + px * sx + ox, y + py * sy + oy]);
      shape(c, pts, fill, ink || null, lw || 1.6);
    };
    ring(1.03, 1.03, 0, 0, '#142a1b', null);
    ring(0.95, 0.95, 0, 0, '#2f6238', '#142a1b', 2);
    ring(0.82, 0.8, -2, -2, '#3f7c44', null);
    ring(0.6, 0.58, -6, -6, '#579650', null);
    // Chunky leaf clumps and lit pixel clusters.
    block(c, ccx - 21, y - 10, 12, 6, '#6dab5c', null);
    block(c, ccx - 10, y - 17, 13, 5, '#6dab5c', null);
    block(c, ccx + 2, y - 13, 8, 4, '#80bd6b', null);
    block(c, ccx - 23, y - 1, 10, 5, '#4c8a47', null);
    block(c, ccx - 11, y + 6, 12, 5, '#4c8a47', null);
    // Dark leaf gaps on the lower right.
    block(c, ccx + 8, y + 1, 10, 5, '#2a5833', null);
    block(c, ccx + 14, y + 8, 8, 5, '#2a5833', null);
    block(c, ccx + 1, y + 11, 9, 5, '#32673a', null);
    block(c, ccx - 20, y + 8, 8, 5, '#32673a', null);
    // A few bright pixel flecks.
    for (let i = 0; i < 4; i++) {
      const ox = -16 + Math.floor(rand(seed * 5 + i, 2) * 26),
        oy = -14 + Math.floor(rand(seed, 7 + i) * 18);
      block(c, ccx + ox, y + oy, 3, 2, '#9bd283', null);
    }
  }

  function stump(c, x, y) {
    shadow(c, x + 24, y + 42, 16, 5);
    // Roots and short blocky stump.
    shape(c, [[x + 12, y + 41], [x + 16, y + 37], [x + 32, y + 37], [x + 37, y + 42], [x + 31, y + 43], [x + 24, y + 40], [x + 16, y + 43]], '#5f4129');
    block(c, x + 15, y + 28, 18, 11, '#7a5534');
    block(c, x + 15, y + 28, 5, 11, '#966b42', null);
    block(c, x + 26, y + 28, 7, 11, '#5c3f27', null);
    block(c, x + 15, y + 27, 18, 4, '#c39a63', '#4a3320', 1.2);
    block(c, x + 19, y + 28, 10, 2, '#a67c4c', null);
    block(c, x + 20, y + 36, 8, 2, '#4e3420', null);
    block(c, x + 9, y + 40, 6, 3, '#557a4a', null);
    block(c, x + 34, y + 40, 6, 3, '#557a4a', null);
  }

  // ── Rocks and ore ────────────────────────────────────────────────────────────
  function boulder(c, x, y, pal) {
    shadow(c, x + 24, y + 41, 22, 6);
    // Back chunk.
    shape(c, [[x + 5, y + 36], [x + 8, y + 24], [x + 18, y + 19], [x + 24, y + 29], [x + 18, y + 40], [x + 9, y + 41]], pal.dark);
    shape(c, [[x + 8, y + 24], [x + 18, y + 19], [x + 20, y + 26], [x + 12, y + 30]], pal.mid, null);
    // Main boulder.
    shape(
      c,
      [
        [x + 11, y + 22],
        [x + 20, y + 11],
        [x + 34, y + 9],
        [x + 43, y + 19],
        [x + 44, y + 35],
        [x + 37, y + 42],
        [x + 17, y + 42],
        [x + 9, y + 34],
      ],
      pal.base,
    );
    // Flat facets.
    shape(c, [[x + 11, y + 22], [x + 20, y + 11], [x + 34, y + 9], [x + 29, y + 20], [x + 16, y + 27]], pal.light, null);
    shape(c, [[x + 29, y + 20], [x + 34, y + 9], [x + 43, y + 19], [x + 44, y + 35], [x + 34, y + 31]], pal.mid, null);
    shape(c, [[x + 11, y + 22], [x + 16, y + 27], [x + 20, y + 42], [x + 17, y + 42], [x + 9, y + 34]], pal.dark, null);
    shape(c, [[x + 16, y + 27], [x + 34, y + 31], [x + 37, y + 42], [x + 20, y + 42]], pal.base, '#1d2526', 1.2);
    shape(c, [[x + 34, y + 31], [x + 44, y + 35], [x + 37, y + 42]], pal.dark, null);
    // Cracks.
    c.strokeStyle = '#1d2526';
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(x + 24, y + 16);
    c.lineTo(x + 26, y + 22);
    c.lineTo(x + 22, y + 27);
    c.stroke();
  }
  const ROCK_PAL = { base: '#6f7c79', light: '#a4b0a8', mid: '#8a9790', dark: '#4a5654' };
  function rock(c, x, y) {
    boulder(c, x, y, ROCK_PAL);
    block(c, x + 30, y + 30, 7, 4, '#b59458', '#3b3425', 1);
    block(c, x + 33, y + 32, 3, 2, '#e0be7a', null);
  }
  function depletedRock(c, x, y, now) {
    shadow(c, x + 24, y + 41, 18, 5);
    shape(c, [[x + 7, y + 39], [x + 12, y + 30], [x + 23, y + 32], [x + 27, y + 40]], '#77837f');
    shape(c, [[x + 24, y + 40], [x + 31, y + 32], [x + 41, y + 34], [x + 43, y + 40]], '#8f9a92');
    shape(c, [[x + 12, y + 30], [x + 23, y + 32], [x + 19, y + 35]], '#a6b1a8', null);
    shape(c, [[x + 31, y + 32], [x + 41, y + 34], [x + 36, y + 36]], '#a6b1a8', null);
    block(c, x + 17, y + 36, 14, 4, '#3e4a46', null);
    const glint = 0.5 + Math.sin(now / 460 + x) * 0.2;
    block(c, x + 20, y + 37, 4, 2, `rgba(214,190,132,${glint})`, null);
  }
  const ORE_LOOK = {
    copper: { base: '#7d6658', light: '#b79a84', mid: '#977b67', dark: '#514036', ore: '#c8743c', oreHi: '#f2a86b', glow: null },
    tin: { base: '#6c757b', light: '#aeb8bd', mid: '#8c969b', dark: '#464e52', ore: '#d7dee2', oreHi: '#f7fbfc', glow: null },
    coal: { base: '#5b6368', light: '#8f999e', mid: '#737d82', dark: '#3c4347', ore: '#1c2023', oreHi: '#3e474c', glow: null },
    silver: { base: '#687780', light: '#a9b6ba', mid: '#839296', dark: '#465359', ore: '#c9d3d5', oreHi: '#f4fbfb', glow: null },
    gold: { base: '#776a4b', light: '#b3a073', mid: '#95845d', dark: '#514731', ore: '#e0af35', oreHi: '#ffe27a', glow: null },
    gem: { base: '#5e5b84', light: '#9895c4', mid: '#7a77a8', dark: '#403e60', ore: '#58d6d2', oreHi: '#b4f7f2', glow: '#e48bea' },
  };
  function oreRock(c, x, y, kind) {
    const look = ORE_LOOK[kind] || ORE_LOOK.coal;
    boulder(c, x, y, look);
    // Ore veins: chunky lumps with highlight pixels.
    const lumps =
      kind === 'gem'
        ? [
            [x + 17, y + 23, 8],
            [x + 31, y + 19, 9],
            [x + 26, y + 34, 7],
            [x + 37, y + 29, 6],
          ]
        : [
            [x + 15, y + 23, 7, 5],
            [x + 28, y + 17, 8, 5],
            [x + 34, y + 27, 7, 5],
            [x + 21, y + 33, 9, 5],
            [x + 29, y + 37, 5, 4],
          ];
    for (let i = 0; i < lumps.length; i++) {
      const [ox, oy, w, h] = lumps[i];
      if (kind === 'gem') {
        const s = w;
        poly(c, [[ox, oy - s], [ox + s, oy], [ox, oy + s], [ox - s, oy]], look.ore);
        c.strokeStyle = '#27304a';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(ox, oy - s);
        c.lineTo(ox + s, oy);
        c.lineTo(ox, oy + s);
        c.lineTo(ox - s, oy);
        c.closePath();
        c.stroke();
        poly(c, [[ox, oy - s + 2], [ox + s - 3, oy], [ox, oy - 1]], look.oreHi);
        poly(c, [[ox, oy + 1], [ox + 2, oy + s - 2], [ox - 2, oy + s - 2]], look.glow);
      } else {
        block(c, ox, oy, w, h, look.ore, '#22282b', 1);
        block(c, ox + 1, oy + 1, Math.max(2, w - 4), 2, look.oreHi, null);
        block(c, ox + w - 3, oy + h - 2, 2, 2, look.dark, null);
      }
    }
  }
  function depletedOre(c, x, y, kind, now) {
    const look = ORE_LOOK[kind] || ORE_LOOK.coal;
    shadow(c, x + 24, y + 41, 18, 5);
    shape(c, [[x + 7, y + 39], [x + 12, y + 31], [x + 23, y + 33], [x + 27, y + 40]], '#5d696d');
    shape(c, [[x + 24, y + 40], [x + 31, y + 32], [x + 41, y + 34], [x + 43, y + 40]], '#77858a');
    shape(c, [[x + 12, y + 31], [x + 23, y + 33], [x + 19, y + 36]], '#96a4a8', null);
    shape(c, [[x + 31, y + 32], [x + 41, y + 34], [x + 36, y + 36]], '#96a4a8', null);
    const pulse = 0.45 + Math.sin(now / 480 + x) * 0.18;
    for (let i = 0; i < 3; i++) {
      const xx = x + 12 + i * 10,
        yy = y + 33 + (i % 2) * 3;
      block(c, xx, yy, 5, 3, look.ore, '#22282b', 0.8);
      block(c, xx + 1, yy + 1, 2, 1, `rgba(255,255,255,${pulse})`, null);
    }
  }

  // ── Fishing spot ─────────────────────────────────────────────────────────────
  function fish(c, x, y, now) {
    const bob = Math.round(Math.sin(now / 420 + x) * 2);
    // Flat ripples.
    c.strokeStyle = '#8fc7d6';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x + 24, y + 33, 15, 6, 0, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = '#bfe4ea';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(x + 24, y + 33, 9 + bob, 3.5, 0, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#1b4a63';
    c.fillRect(x + 16, y + 31, 16, 4);
    // Leaping fish.
    const fy = y + 18 + bob;
    shape(c, [[x + 15, fy + 6], [x + 22, fy - 2], [x + 33, fy], [x + 30, fy + 7], [x + 21, fy + 8]], '#4f88a6', '#1b3342', 1.2);
    shape(c, [[x + 15, fy + 6], [x + 10, fy + 1], [x + 13, fy + 9]], '#3d708c', '#1b3342', 1.2);
    block(c, x + 26, fy - 3, 6, 2, '#7fb0c4', null);
    block(c, x + 29, fy + 1, 2, 2, '#12242e', null);
    block(c, x + 19, fy + 5, 9, 2, '#d7e7e4', null);
    // Droplets.
    block(c, x + 12, fy + 10, 2, 2, '#bfe4ea', null);
    block(c, x + 35, fy + 8, 2, 2, '#bfe4ea', null);
  }

  // Deep-pool fishing spot: bigger silver trout leaping from darker water.
  function deepFish(c, x, y, now) {
    const bob = Math.round(Math.sin(now / 500 + x) * 2);
    c.strokeStyle = '#7fb6d4';
    c.lineWidth = 2.2;
    c.beginPath();
    c.ellipse(x + 24, y + 34, 17, 7, 0, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = '#c7edf5';
    c.lineWidth = 1.3;
    c.beginPath();
    c.ellipse(x + 24, y + 34, 10 + bob, 4, 0, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#143b52';
    c.fillRect(x + 13, y + 32, 22, 4);
    // Big leaping silver trout.
    const fy = y + 16 + bob;
    shape(c, [[x + 12, fy + 6], [x + 20, fy - 4], [x + 34, fy - 2], [x + 33, fy + 7], [x + 19, fy + 9]], '#a9c9d8', '#1b3342', 1.3);
    shape(c, [[x + 12, fy + 6], [x + 6, fy], [x + 9, fy + 10]], '#6f9cb2', '#1b3342', 1.3);
    block(c, x + 25, fy - 5, 8, 2, '#eef7fb', null);
    block(c, x + 28, fy + 1, 2, 2, '#12242e', null);
    block(c, x + 17, fy + 4, 11, 2, '#dbe8e3', null);
    block(c, x + 22, fy - 1, 3, 2, '#7fb0c4', null);
    block(c, x + 9, fy + 11, 2, 2, '#c7edf5', null);
    block(c, x + 36, fy + 8, 2, 2, '#d9f4fa', null);
  }

  // ── Village stations ─────────────────────────────────────────────────────────
  function furnace(c, x, y, now) {
    const flick = 0.75 + Math.sin(now / 130 + x) * 0.2;
    shadow(c, x + 24, y + 42, 21, 6);
    // Flat fading smoke blocks.
    for (let i = 0; i < 3; i++) {
      const t = (now / 1500 + i * 0.33) % 1;
      block(c, x + 21 + Math.round(Math.sin(now / 500 + i * 2) * 3), y + 2 - Math.round(t * 15), 6 - Math.round(t * 3), 5, `rgba(205,208,200,${0.42 * (1 - t)})`, null);
    }
    // Stone chimney and body.
    block(c, x + 17, y + 5, 14, 20, '#7f7a6e', '#2a2823', 1.5);
    block(c, x + 17, y + 5, 5, 20, '#9c9688', null);
    block(c, x + 15, y + 3, 18, 5, '#615d54', '#2a2823', 1.5);
    block(c, x + 19, y + 4, 8, 2, '#3c3832', null);
    shape(c, [[x + 7, y + 42], [x + 10, y + 20], [x + 38, y + 20], [x + 41, y + 42]], '#777266', '#2a2823', 1.8);
    // Brick lines and lit face.
    block(c, x + 10, y + 20, 8, 22, '#969082', null);
    block(c, x + 31, y + 20, 7, 22, '#615c52', null);
    c.strokeStyle = '#443f38';
    c.lineWidth = 1.2;
    for (const yy of [25, 31, 37]) {
      c.beginPath();
      c.moveTo(x + 9, y + yy);
      c.lineTo(x + 39, y + yy);
      c.stroke();
    }
    for (const [bx, yy] of [
      [15, 23],
      [23, 23],
      [31, 23],
      [13, 28],
      [21, 28],
      [29, 28],
      [36, 28],
      [15, 34],
      [34, 34],
    ]) {
      c.beginPath();
      c.moveTo(x + bx, y + yy - 2.5);
      c.lineTo(x + bx, y + yy + 2.5);
      c.stroke();
    }
    // Arched fire mouth.
    shape(c, [[x + 15, y + 42], [x + 15, y + 32], [x + 20, y + 28], [x + 28, y + 28], [x + 33, y + 32], [x + 33, y + 42]], '#201512', '#1a1310', 1.6);
    // Flat fire tongues.
    poly(c, [[x + 17, y + 41], [x + 20, y + 33], [x + 22, y + 37], [x + 24, y + 30 + Math.round(Math.sin(now / 150) * 1.5)], [x + 27, y + 37], [x + 29, y + 33], [x + 31, y + 41]], `rgba(240,140,44,${flick})`);
    poly(c, [[x + 20, y + 41], [x + 22, y + 36], [x + 24, y + 39], [x + 26, y + 35], [x + 28, y + 41]], `rgba(255,214,110,${flick})`);
    block(c, x + 29, y + 3, 4, 3, '#5e4a36', null);
  }
  function anvil(c, x, y) {
    shadow(c, x + 24, y + 42, 19, 5);
    // Oak stump.
    shape(c, [[x + 14, y + 42], [x + 16, y + 29], [x + 32, y + 29], [x + 34, y + 42]], '#6d4a2e', '#2a1f15', 1.6);
    block(c, x + 16, y + 29, 5, 13, '#8d633e', null);
    block(c, x + 28, y + 29, 4, 13, '#523624', null);
    block(c, x + 15, y + 28, 18, 4, '#b98a55', '#2a1f15', 1.2);
    block(c, x + 19, y + 29, 9, 2, '#976e42', null);
    block(c, x + 18, y + 36, 12, 2, '#4c3220', null);
    // Blocky anvil: horn, face, waist, foot.
    shape(c, [[x + 11, y + 17], [x + 39, y + 17], [x + 39, y + 21], [x + 31, y + 23], [x + 29, y + 27], [x + 36, y + 29], [x + 36, y + 32], [x + 12, y + 32], [x + 12, y + 29], [x + 19, y + 27], [x + 17, y + 23], [x + 11, y + 21]], '#4d555b', '#1c2226', 1.8);
    shape(c, [[x + 4, y + 19], [x + 11, y + 16], [x + 11, y + 22]], '#5d666c', '#1c2226', 1.6);
    block(c, x + 13, y + 18, 25, 3, '#8b969c', null);
    block(c, x + 13, y + 18, 25, 1, '#b9c3c8', null);
    block(c, x + 20, y + 24, 5, 6, '#697379', null);
    block(c, x + 15, y + 29, 18, 2, '#687278', null);
  }
  function cookingRange(c, x, y, now) {
    const flick = 0.75 + Math.sin(now / 140 + x) * 0.2;
    shadow(c, x + 24, y + 42, 21, 6);
    // Stone hearth.
    shape(c, [[x + 6, y + 42], [x + 8, y + 23], [x + 40, y + 23], [x + 42, y + 42]], '#807a6d', '#2a2823', 1.8);
    shape(c, [[x + 8, y + 23], [x + 13, y + 19], [x + 35, y + 19], [x + 40, y + 23]], '#a39b8a', '#2a2823', 1.6);
    block(c, x + 8, y + 24, 8, 18, '#9a9384', null);
    block(c, x + 33, y + 24, 8, 18, '#655f55', null);
    c.strokeStyle = '#464138';
    c.lineWidth = 1.2;
    for (const yy of [29, 35]) {
      c.beginPath();
      c.moveTo(x + 8, y + yy);
      c.lineTo(x + 40, y + yy);
      c.stroke();
    }
    for (const [bx, yy] of [
      [16, 26],
      [24, 26],
      [32, 26],
      [14, 32],
      [36, 32],
    ]) {
      c.beginPath();
      c.moveTo(x + bx, y + yy - 2);
      c.lineTo(x + bx, y + yy + 2);
      c.stroke();
    }
    // Fire mouth.
    shape(c, [[x + 15, y + 41], [x + 15, y + 34], [x + 20, y + 31], [x + 28, y + 31], [x + 33, y + 34], [x + 33, y + 41]], '#201512', '#1a1310', 1.6);
    poly(c, [[x + 17, y + 40], [x + 20, y + 35], [x + 23, y + 38], [x + 25, y + 33 + Math.round(Math.sin(now / 160) * 1.4)], [x + 28, y + 38], [x + 31, y + 40]], `rgba(245,162,62,${flick})`);
    // Iron pot sitting on the hearth.
    block(c, x + 14, y + 11, 20, 9, '#464f55', '#1c2124', 1.5);
    block(c, x + 14, y + 11, 5, 9, '#657078', null);
    block(c, x + 12, y + 10, 24, 4, '#5c666c', '#1c2124', 1.4);
    block(c, x + 15, y + 11, 18, 2, '#9a5f2c', null);
    // Flat steam blocks.
    for (let i = 0; i < 3; i++) {
      const t = (now / 1700 + i * 0.33) % 1;
      block(c, x + 19 + i * 4 + Math.round(Math.sin(now / 600 + i) * 2), y + 6 - Math.round(t * 14), 4, 4, `rgba(235,238,230,${0.42 * (1 - t)})`, null);
    }
  }

  Object.assign(Art, { tree, stump, rock, depletedRock, oreRock, depletedOre, fish, deepFish, furnace, anvil, cookingRange });
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
