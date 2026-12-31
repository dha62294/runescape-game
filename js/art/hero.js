/*
 * Embervale Old School RuneScape-style hero artwork.
 * Flat-shaded, blocky, front-facing figures: big boxy head, huge white eyes,
 * thick dark outlines, dithered pixel texture, chunky armour, kite shields.
 * Load after characters.js. Replaces EmberArt.person.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse } = Core;
  const INK = '#1c1612';
  const SKIN = '#d9a17a';
  const SKIN_LIT = '#edbd94';
  const SKIN_DK = '#b9815d';
  const SKIN_DEEP = '#986548';
  const EYE_WHITE = '#f7f2e5';
  const PUPIL = '#1e1713';

  // Palettes keep the same shape as the older renderer so shields still map cleanly.
  const TRADER_LOOK = {
    torso: '#7d684c',
    sleeve: '#6a563e',
    pants: '#40382f',
    boot: '#3c2c22',
    bootTop: '#57402d',
    trim: '#d6b87a',
    leather: '#5d442b',
    metal: 0,
    shield: null,
  };
  const ARMOR_LOOKS = {
    cloth: {
      torso: '#2f7d98',
      sleeve: '#2a7189',
      pants: '#403c35',
      boot: '#4b3323',
      bootTop: '#5f4330',
      trim: '#e6c47d',
      leather: '#5b3f28',
      metal: 0,
      shield: null,
    },
    leather: {
      torso: '#9a663a',
      sleeve: '#84562e',
      pants: '#7c512e',
      boot: '#462f21',
      bootTop: '#5c3e2b',
      trim: '#e6c388',
      leather: '#6a4429',
      metal: 0,
      shield: {
        rim: '#6b5a44',
        rimLight: '#b8a585',
        field: '#8a5732',
        fieldLight: '#b47d4a',
        fieldDark: '#56341c',
        boss: '#d8b46a',
        emblem: 'wood',
      },
    },
    iron: {
      torso: '#a6b4b9',
      sleeve: '#909ea3',
      pants: '#7f8c92',
      boot: '#6c797f',
      bootTop: '#8d9a9f',
      trim: '#cdb783',
      ember: '#eef4f2',
      leather: '#4b3624',
      metal: 1,
      shield: {
        rim: '#6f5a3a',
        rimLight: '#c9b285',
        field: '#7d8a8f',
        fieldLight: '#b8c4c7',
        fieldDark: '#4d585d',
        boss: '#cdb783',
        emblem: 'cross',
      },
    },
    steel: {
      torso: '#bdd2e4',
      sleeve: '#94abc2',
      pants: '#748ba3',
      boot: '#566b80',
      bootTop: '#8ea4ba',
      trim: '#d8bd76',
      ember: '#6fa7dd',
      leather: '#4b3624',
      metal: 1,
      shield: {
        rim: '#8fa0ad',
        rimLight: '#e3edf5',
        field: '#2f5f91',
        fieldLight: '#5b92c7',
        fieldDark: '#1d3f63',
        boss: '#d8bd76',
        emblem: 'diamond',
      },
    },
    antidragon: {
      torso: '#ad4236',
      sleeve: '#952f2a',
      pants: '#5c3a3c',
      boot: '#644036',
      bootTop: '#8a5440',
      trim: '#eeb44c',
      ember: '#ff9a3c',
      leather: '#4b2e24',
      metal: 1,
      shield: {
        rim: '#a37630',
        rimLight: '#f3d18b',
        field: '#7f2b27',
        fieldLight: '#bd4a35',
        fieldDark: '#42191f',
        boss: '#f08b36',
        emblem: 'eye',
      },
    },
  };

  // ── Colour and flat-shape helpers ─────────────────────────────────────────
  function rgbOf(hex) {
    const s = String(hex || '#888888').replace('#', '');
    const n = parseInt(s.length === 3 ? s[0] + s[0] + s[1] + s[1] + s[2] + s[2] : s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function clamp255(v) {
    return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
  }
  const SH_CACHE = new Map();
  function sh(hex, f) {
    const key = hex + '|' + f.toFixed(3);
    let v = SH_CACHE.get(key);
    if (v) return v;
    const c = rgbOf(hex);
    v = 'rgb(' + clamp255(c[0] * f) + ',' + clamp255(c[1] * f) + ',' + clamp255(c[2] * f) + ')';
    SH_CACHE.set(key, v);
    return v;
  }
  function mix(hexA, hexB, t) {
    const a = rgbOf(hexA),
      b = rgbOf(hexB);
    return (
      'rgb(' +
      clamp255(a[0] + (b[0] - a[0]) * t) +
      ',' +
      clamp255(a[1] + (b[1] - a[1]) * t) +
      ',' +
      clamp255(a[2] + (b[2] - a[2]) * t) +
      ')'
    );
  }
  function rgba(hex, a) {
    const c = rgbOf(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function hash(i, j, seed) {
    let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul((seed | 0) + 17, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function trace(c, pts) {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
  }
  function rel(cx, U, arr) {
    const out = new Array(arr.length);
    for (let i = 0; i < arr.length; i++) out[i] = [cx + arr[i][0], U + arr[i][1]];
    return out;
  }
  function boxPts(x, y, w, h, cut) {
    const q = Math.min(cut == null ? 1.6 : cut, w * 0.42, h * 0.42);
    return [
      [x + q, y],
      [x + w - q, y],
      [x + w, y + q],
      [x + w, y + h - q],
      [x + w - q, y + h],
      [x + q, y + h],
      [x, y + h - q],
      [x, y + q],
    ];
  }
  // Flat fill + top/left light strips + right/bottom dark strips + pixel dither + ink outline.
  function shape(c, pts, col, o) {
    o = o || {};
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const x = pts[i][0],
        y = pts[i][1];
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    trace(c, pts);
    c.fillStyle = col;
    c.fill();
    const w = x1 - x0,
      h = y1 - y0;
    c.save();
    c.clip();
    if (o.shade !== false) {
      const li = o.light == null ? 0.17 : o.light;
      const dk = o.dark == null ? 0.22 : o.dark;
      const t = Math.max(1.1, Math.min(2.8, h * 0.2));
      const l = Math.max(1.1, Math.min(3.0, w * 0.16));
      c.fillStyle = sh(col, 1 + li);
      c.fillRect(x0, y0, w, t);
      c.fillRect(x0, y0, l, h);
      c.fillStyle = sh(col, 1 - dk);
      c.fillRect(x1 - l, y0, l, h);
      c.fillRect(x0, y1 - t, w, t);
      if (o.dither !== false) {
        const seed = o.seed || 1;
        const dens = o.density == null ? 0.13 : o.density;
        const step = o.step || 2.6;
        let row = 0;
        for (let gy = y0 + 0.7; gy < y1 - 1.4; gy += step, row++) {
          const off = row % 2 ? step * 0.5 : 0;
          for (let gx = x0 + 0.7 + off; gx < x1 - 1.4; gx += step) {
            const r = hash(Math.round(gx * 2), Math.round(gy * 2), seed);
            if (r < dens) {
              c.fillStyle = sh(col, r < dens * 0.45 ? 1.26 : 0.76);
              c.fillRect(gx, gy, 1.9, 1.9);
            }
          }
        }
      }
    }
    if (o.extra) o.extra(c, x0, y0, w, h);
    c.restore();
    if (o.stroke !== false) {
      c.strokeStyle = o.ink || INK;
      c.lineWidth = o.lw == null ? 1.1 : o.lw;
      c.lineJoin = 'round';
      c.stroke();
    }
  }
  function box(c, x, y, w, h, col, o) {
    shape(c, boxPts(x, y, w, h, o && o.cut), col, o);
  }
  // Simple flat straight line with an ink under-line.
  function seam(c, x1, y1, x2, y2, col, lw, ink) {
    if (ink !== false) {
      c.strokeStyle = ink || INK;
      c.lineWidth = (lw || 1) + 1.1;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    }
    if (col) {
      c.strokeStyle = col;
      c.lineWidth = lw || 1;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    }
  }

  // ── Weapons and tools (origin = grip in hand, blade points up) ────────────
  const SWORDS = {
    training: { blade: '#b7c2c6', edge: '#eef4f5', dark: '#7f8b90', guard: '#7b5a35', grip: '#5a3d24', pommel: '#a2854f' },
    bronze: { blade: '#c68a4e', edge: '#f3c07c', dark: '#8b5a2c', guard: '#7a5a2e', grip: '#4d3118', pommel: '#c68a4e' },
    iron: { blade: '#aebbc6', edge: '#edf4f9', dark: '#74808c', guard: '#5f6a72', grip: '#3f2c1c', pommel: '#94a1ab' },
  };
  function drawSword(c, weapon) {
    const s = SWORDS[weapon] || SWORDS.training;
    // Blade: wide, short, pointed tip.
    shape(
      c,
      [[-3.2, -3.2], [3.2, -3.2], [3.5, -20.6], [2.2, -25.4], [0, -28.6], [-2.2, -25.4], [-3.5, -20.6]],
      s.blade,
      {
        seed: 71,
        light: 0.2,
        dark: 0.24,
        density: 0.1,
        lw: 1.15,
        extra(cl, x0, y0, w, h) {
          cl.fillStyle = s.edge;
          cl.fillRect(x0, y0, 1.5, h); // bright left edge
          cl.fillStyle = s.dark;
          cl.fillRect(x0 + 1.5, y0, 1.1, h); // fuller groove
          cl.fillRect(x0 + w - 1.7, y0, 1.7, h);
          cl.fillStyle = 'rgba(255,255,255,.45)';
          cl.fillRect(x0 + 2.9, y0 + 2, 0.8, h * 0.45);
        },
      },
    );
    // Crossguard, grip, pommel.
    box(c, -5.8, -4.0, 11.6, 2.2, s.guard, { cut: 0.7, seed: 72, dither: false, light: 0.24, dark: 0.26, lw: 1.05 });
    box(c, -1.6, -2.2, 3.2, 5.8, s.grip, { cut: 0.6, seed: 73, dither: false, lw: 1.0 });
    c.strokeStyle = sh(s.grip, 0.7);
    c.lineWidth = 0.65;
    for (const yy of [0.2, 1.8]) {
      c.beginPath();
      c.moveTo(-1.2, yy);
      c.lineTo(1.2, yy + 0.5);
      c.stroke();
    }
    box(c, -2.6, 3.4, 5.2, 2.6, s.pommel, { cut: 1.0, seed: 74, dither: false, light: 0.24, dark: 0.26, lw: 1.05 });
  }
  function drawAxe(c) {
    box(c, -1.5, -20.0, 3.0, 27.0, '#8a5a2e', { cut: 0.7, seed: 81, dither: false, light: 0.2, dark: 0.24, lw: 1.1, extra(cl, x0, y0, w, h) {
      cl.fillStyle = 'rgba(40,22,8,.35)';
      cl.fillRect(x0 + 1.0, y0 + 2, 0.7, h - 4);
    } });
    shape(
      c,
      [[1.5, -19.8], [1.5, -8.4], [7.6, -7.4], [10.6, -10.0], [10.4, -15.2], [7.0, -19.0], [3.4, -20.4]],
      '#b3c0c6',
      {
        seed: 82,
        light: 0.25,
        dark: 0.28,
        density: 0.12,
        lw: 1.2,
        extra(cl, x0, y0, w, h) {
          cl.fillStyle = '#e9f1f4';
          cl.fillRect(x0 + w - 2.2, y0, 2.2, h);
          cl.fillStyle = '#7d8a90';
          cl.fillRect(x0, y0 + h - 2.0, w, 2.0);
        },
      },
    );
    box(c, -3.6, -18.2, 5.4, 4.4, '#97a4aa', { cut: 1.0, seed: 83, dither: false, light: 0.22, dark: 0.26, lw: 1.05 });
  }
  function drawPick(c) {
    box(c, -1.5, -19.6, 3.0, 26.6, '#8a5a2e', { cut: 0.7, seed: 84, dither: false, light: 0.2, dark: 0.24, lw: 1.1 });
    shape(
      c,
      [[-12.0, -15.0], [-9.0, -18.6], [-4.8, -19.8], [0, -18.6], [4.8, -19.8], [9.0, -18.6], [12.0, -15.0], [8.2, -15.8], [4.0, -16.6], [0, -14.6], [-4.0, -16.6], [-8.2, -15.8]],
      '#b3c0c6',
      {
        seed: 85,
        light: 0.25,
        dark: 0.28,
        density: 0.12,
        lw: 1.2,
        extra(cl, x0, y0, w, h) {
          cl.fillStyle = '#e9f1f4';
          cl.fillRect(x0 + 1.6, y0 + h - 2.6, 2.4, 2.0);
          cl.fillRect(x0 + w - 4.0, y0 + h - 2.6, 2.4, 2.0);
          cl.fillStyle = '#7d8a90';
          cl.fillRect(x0 + w * 0.5 - 1.2, y0, 2.4, h);
        },
      },
    );
  }
  function drawRod(c) {
    box(c, -1.1, -21.0, 2.2, 27.6, '#8a5a2e', { cut: 0.6, seed: 86, dither: false, light: 0.22, dark: 0.24, lw: 1.05 });
    box(c, 1.0, -0.8, 4.0, 3.2, '#9aa7ad', { cut: 0.9, seed: 87, dither: false, lw: 0.95 });
    // Line and bobber.
    c.strokeStyle = '#efe9d4';
    c.lineWidth = 1.0;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(0, -21.0);
    c.lineTo(8.6, -14.6);
    c.lineTo(8.6, 1.6);
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = 0.7;
    c.beginPath();
    c.arc(8.6, 4.0, 2.5, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#e2574a';
    c.beginPath();
    c.arc(8.6, 4.0, 2.1, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f7f2e5';
    c.beginPath();
    c.arc(8.6, 4.0, 2.1, Math.PI * 0.5, Math.PI * 1.5);
    c.fill();
  }
  function drawStaff(c, active) {
    box(c, -1.3, -15.4, 2.6, 22.4, '#7b5230', { cut: 0.7, seed: 88, dither: false, light: 0.22, dark: 0.26, lw: 1.1 });
    c.fillStyle = '#4f321b';
    c.fillRect(-1.1, -10.0, 2.2, 1.4);
    c.fillRect(-1.1, -3.6, 2.2, 1.4);
    // Orb in a claw cup.
    shape(c, [[-4.4, -16.2], [4.4, -16.2], [3.2, -19.0], [-3.2, -19.0]], '#a3762f', { seed: 89, dither: false, lw: 1.1, light: 0.24, dark: 0.26 });
    c.beginPath();
    c.arc(0, -22.4, 5.0, 0, Math.PI * 2);
    c.fillStyle = '#ff9a3c';
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.15;
    c.stroke();
    c.beginPath();
    c.arc(-0.4, -22.8, 3.5, 0, Math.PI * 2);
    c.fillStyle = '#ffc45e';
    c.fill();
    c.fillStyle = '#fff3c4';
    c.fillRect(-2.4, -25.0, 2.2, 2.2);
    if (active) {
      c.strokeStyle = '#ffdf8a';
      c.lineWidth = 1.3;
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        c.beginPath();
        c.moveTo(dx * 6.2, -22.4 + dy * 6.2);
        c.lineTo(dx * 8.4, -22.4 + dy * 8.4);
        c.stroke();
      }
    }
  }
  function drawTool(c, tool, weapon, active) {
    if (tool === 'axe') drawAxe(c);
    else if (tool === 'pick') drawPick(c);
    else if (tool === 'rod') drawRod(c);
    else if (tool === 'staff') drawStaff(c, active);
    else drawSword(c, weapon);
  }

  // ── Kite shield (origin = shield centre) ──────────────────────────────────
  const SHIELD_PTS = [
    [0, -10.9], [4.0, -10.5], [7.4, -8.1], [7.8, -4.2], [7.1, 1.6], [3.6, 7.1],
    [0, 11.8], [-3.6, 7.1], [-7.1, 1.6], [-7.8, -4.2], [-7.4, -8.1], [-4.0, -10.5],
  ];
  function drawShield(c, sd) {
    shape(c, SHIELD_PTS, sd.rim, { seed: 5, light: 0.24, dark: 0.3, density: 0.1, lw: 1.3 });
    const field = SHIELD_PTS.map(([x, y]) => [x * 0.74, y * 0.77 + 0.3]);
    shape(c, field, sd.field, { seed: 6, light: 0.2, dark: 0.26, density: 0.13, lw: 1.05 });
    c.save();
    trace(c, field);
    c.clip();
    if (sd.emblem === 'wood') {
      c.fillStyle = sd.fieldDark;
      for (const x of [-3.4, -1.1, 1.2, 3.5]) c.fillRect(x, -12, 0.9, 24);
      c.fillStyle = rgba(sd.fieldLight, 0.5);
      for (const x of [-2.3, 0.1, 2.5]) c.fillRect(x, -12, 0.8, 24);
    } else if (sd.emblem === 'cross') {
      c.fillStyle = sd.fieldDark;
      c.fillRect(-2.5, -12, 5.0, 24);
      c.fillRect(-9, -4.3, 18, 4.6);
      c.fillStyle = sd.boss;
      c.fillRect(-1.8, -12, 3.6, 24);
      c.fillRect(-9, -3.5, 18, 2.9);
      c.fillStyle = 'rgba(255,255,255,.28)';
      c.fillRect(-1.8, -12, 1.1, 24);
      c.fillRect(-9, -3.5, 18, 0.9);
    } else if (sd.emblem === 'diamond') {
      shape(c, [[0, -8.6], [4.6, -1.8], [0, 8.6], [-4.6, -1.8]], sd.boss, { seed: 7, dither: false, lw: 1.0, light: 0.22, dark: 0.24 });
      shape(c, [[0, -5.6], [2.9, -1.8], [0, 5.6], [-2.9, -1.8]], sd.fieldLight, { seed: 8, dither: false, lw: 0.85, light: 0.25, dark: 0.22 });
      c.fillStyle = 'rgba(255,255,255,.34)';
      c.fillRect(-0.6, -4.4, 1.3, 3.2);
    } else if (sd.emblem === 'eye') {
      shape(c, [[-6.2, -1.4], [-4.4, -4.4], [0, -5.8], [4.4, -4.4], [6.2, -1.4], [4.4, 1.8], [0, 3.4], [-4.4, 1.8]], sd.boss, { seed: 9, dither: false, lw: 1.0, light: 0.22, dark: 0.24 });
      shape(c, [[-4.6, -1.4], [-3.2, -3.3], [0, -4.2], [3.2, -3.3], [4.6, -1.4], [3.2, 0.7], [0, 1.8], [-3.2, 0.7]], '#3a1418', { seed: 10, dither: false, lw: 0.8, shade: false });
      c.beginPath();
      c.arc(0, -1.3, 2.5, 0, Math.PI * 2);
      c.fillStyle = '#ff9a3c';
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 0.8;
      c.stroke();
      c.beginPath();
      c.ellipse(0, -1.3, 0.8, 2.1, 0, 0, Math.PI * 2);
      c.fillStyle = '#2a0f0c';
      c.fill();
      c.fillStyle = '#fff0c8';
      c.fillRect(-1.5, -2.8, 0.9, 0.9);
    }
    c.restore();
    // Boss stud.
    shape(c, [[-2.1, 0.2], [-1.3, -1.0], [1.3, -1.0], [2.1, 0.2], [1.3, 1.4], [-1.3, 1.4]], sd.boss, { seed: 11, dither: false, lw: 1.0, light: 0.28, dark: 0.28 });
    c.fillStyle = 'rgba(255,250,225,.7)';
    c.fillRect(-1.2, -0.5, 1.0, 0.8);
    // Rim rivets.
    for (const [rx, ry] of [[-5.8, -6.6], [5.8, -6.6], [-6.2, -1.6], [6.2, -1.6], [-4.2, 3.8], [4.2, 3.8]]) {
      c.fillStyle = sd.fieldDark;
      c.fillRect(rx - 0.8, ry - 0.8, 1.7, 1.7);
      c.fillStyle = sd.rimLight;
      c.fillRect(rx - 0.8, ry - 0.8, 1.0, 1.0);
    }
  }

  // ── Legs and boots ────────────────────────────────────────────────────────
  function drawLegs(c, cx, U, look, isMetal, liftL, liftR) {
    for (const side of [-1, 1]) {
      const rx = cx + side * 5.0;
      const lift = side < 0 ? liftL : liftR;
      const top = U + 25.8 - lift;
      const bootTop = U + 38.0 - lift;
      const base = U + 46.0 - lift;
      const seed = side < 0 ? 101 : 111;
      box(c, rx - 4.4, top, 8.8, bootTop - top + 1.2, look.pants, { cut: 1.6, seed, lw: 1.15 });
      if (isMetal) {
        box(c, rx - 2.2, top + 2.4, 4.4, 7.4, sh(look.pants, 1.18), { cut: 1.0, seed: seed + 1, dither: false, light: 0.2, dark: 0.16, lw: 0.8 });
        box(c, rx - 4.3, top + 6.4, 8.6, 1.9, look.trim, { cut: 0.6, seed: seed + 2, dither: false, light: 0.2, dark: 0.22, lw: 0.85 });
        c.fillStyle = 'rgba(255,255,255,.3)';
        c.fillRect(rx - 1.8, top + 3.0, 0.9, 3.0);
      } else {
        c.strokeStyle = sh(look.pants, 0.68);
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(rx - 0.9, top + 2.2);
        c.lineTo(rx - 0.9, bootTop - 1.2);
        c.stroke();
      }
      // Boot: chunky block with cuff, toe seam and sole.
      box(c, rx - 4.9, bootTop, 9.8, base - bootTop, look.boot, { cut: 1.8, seed: seed + 3, lw: 1.2 });
      box(c, rx - 5.3, bootTop - 1.3, 10.6, 3.0, look.bootTop, { cut: 1.0, seed: seed + 4, dither: false, lw: 0.95 });
      c.fillStyle = sh(look.boot, 0.56);
      c.fillRect(rx - 4.6, base - 2.2, 9.2, 2.2);
      c.fillStyle = sh(look.boot, 1.3);
      c.fillRect(rx - 3.6, bootTop + 4.8, 3.4, 1.7);
      c.fillStyle = sh(look.boot, 0.72);
      c.fillRect(rx - 4.4, base - 4.8, 8.8, 0.8);
    }
  }

  // ── Torso, tunic skirt, belt and trader apron ─────────────────────────────
  function drawTorso(c, cx, U, look, armorKey, isMetal, trader) {
    const skirt = rel(cx, U, [
      [-12.3, 23.8], [12.3, 23.8], [13.0, 28.4], [9.2, 29.6], [4.6, 30.0], [1.4, 29.6],
      [0.4, 28.0], [-0.4, 28.0], [-1.4, 29.6], [-4.6, 30.0], [-9.2, 29.6], [-13.0, 28.4],
    ]);
    const skirtCol = isMetal ? sh(look.torso, 0.9) : look.torso;
    shape(c, skirt, skirtCol, {
      seed: 121, lw: 1.25, light: 0.16, dark: 0.24,
      extra(cl, x0, y0, w, h) {
        if (!isMetal && !trader) {
          cl.fillStyle = look.trim;
          cl.fillRect(x0, y0 + h - 2.6, w, 1.8);
          cl.fillStyle = 'rgba(0,0,0,.2)';
          cl.fillRect(x0, y0 + h - 0.9, w, 0.9);
        } else if (isMetal) {
          cl.fillStyle = 'rgba(255,255,255,.24)';
          cl.fillRect(cx - 0.9, y0, 1.8, h);
          cl.fillStyle = 'rgba(0,0,0,.24)';
          cl.fillRect(x0 + w * 0.17, y0, 1.2, h);
          cl.fillRect(x0 + w * 0.83 - 1.2, y0, 1.2, h);
        }
      },
    });
    // Chest: broad shoulders tapering to the belt.
    const chest = rel(cx, U, [
      [-9.0, 11.4], [9.0, 11.4], [11.6, 11.9], [13.0, 14.0], [12.6, 18.6], [11.0, 23.8],
      [-11.0, 23.8], [-12.6, 18.6], [-13.0, 14.0], [-11.6, 11.9],
    ]);
    shape(c, chest, look.torso, {
      seed: 122, lw: 1.3, light: 0.18, dark: 0.24,
      extra(cl, x0, y0, w, h) {
        if (isMetal) {
          cl.fillStyle = 'rgba(18,24,30,.3)';
          cl.fillRect(x0, y0 + 6.4, w, 1.0);
          cl.fillRect(x0, y0 + 10.2, w, 1.0);
          cl.fillStyle = 'rgba(255,255,255,.3)';
          cl.fillRect(cx - 0.9, y0 + 2.8, 1.8, h - 4.8);
          cl.fillStyle = 'rgba(255,255,255,.22)';
          cl.fillRect(cx - 9.4, y0 + 3.4, 2.2, 4.4);
          cl.fillStyle = 'rgba(0,0,0,.22)';
          cl.fillRect(cx + 7.0, y0 + 3.4, 2.6, 5.2);
        } else {
          cl.strokeStyle = 'rgba(0,0,0,.2)';
          cl.lineWidth = 0.9;
          cl.beginPath();
          cl.moveTo(cx - 8.0, y0 + 6.0);
          cl.lineTo(cx - 8.8, y0 + 11.0);
          cl.moveTo(cx + 8.0, y0 + 6.0);
          cl.lineTo(cx + 8.8, y0 + 11.0);
          cl.stroke();
        }
      },
    });
    // Neckline.
    shape(c, rel(cx, U, [[-3.2, 11.4], [3.2, 11.4], [0, 15.0]]), SKIN_DK, { seed: 126, lw: 0.95, shade: false, dither: false });
    if (isMetal) {
      // Plate collar pads on each side of the V neck.
      for (const side of [-1, 1]) {
        shape(c, rel(cx, U, side < 0 ? [[-11.2, 11.2], [-3.4, 11.2], [-1.0, 14.2], [-9.2, 13.6]] : [[11.2, 11.2], [3.4, 11.2], [1.0, 14.2], [9.2, 13.6]]), sh(look.torso, 1.14), { seed: 127 + side, lw: 1.0, light: 0.22, dark: 0.22, density: 0.08 });
      }
      // Chest emblem: trim diamond with glowing inlay.
      shape(c, rel(cx, U, [[0, 15.6], [4.4, 19.0], [0, 22.4], [-4.4, 19.0]]), look.trim, { seed: 128, lw: 1.0, dither: false, light: 0.26, dark: 0.26 });
      const gem = look.ember || look.trim;
      shape(c, rel(cx, U, [[0, 17.0], [2.5, 19.0], [0, 21.0], [-2.5, 19.0]]), gem, {
        seed: 129, lw: 0.85, dither: false, light: 0.3, dark: 0.3,
        extra(cl) {
          cl.fillStyle = 'rgba(255,255,255,.55)';
          cl.fillRect(cx - 1.6, U + 17.8, 1.2, 1.8);
        },
      });
      // Corner rivets.
      for (const [rx, ry] of [[-9.6, 13.4], [9.6, 13.4], [-8.0, 21.8], [8.0, 21.8]]) {
        c.fillStyle = sh(look.trim, 0.72);
        c.fillRect(cx + rx - 0.9, U + ry - 0.9, 1.8, 1.8);
        c.fillStyle = sh(look.trim, 1.3);
        c.fillRect(cx + rx - 0.9, U + ry - 0.9, 1.0, 1.0);
      }
      // Antidragon scale notches.
      if (armorKey === 'antidragon') {
        c.fillStyle = 'rgba(255,190,90,.4)';
        for (const side of [-1, 1]) {
          c.fillRect(cx + side * 6.9 - 1.5, U + 14.8, 3.0, 1.0);
          c.fillRect(cx + side * 7.4 - 1.5, U + 16.8, 3.0, 1.0);
          c.fillRect(cx + side * 6.7 - 1.5, U + 20.6, 3.0, 1.0);
        }
      }
    } else {
      // Tunic V-collar trim (ink under-line, then trim colour).
      c.strokeStyle = INK;
      c.lineWidth = 3.2;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(cx - 4.8, U + 11.6);
      c.lineTo(cx, U + 16.6);
      c.lineTo(cx + 4.8, U + 11.6);
      c.stroke();
      c.strokeStyle = look.trim;
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(cx - 4.8, U + 11.6);
      c.lineTo(cx, U + 16.6);
      c.lineTo(cx + 4.8, U + 11.6);
      c.stroke();
      if (armorKey === 'leather') {
        // Cross strap and stitching.
        shape(c, rel(cx, U, [[-9.2, 11.6], [-6.4, 11.6], [8.0, 21.8], [5.2, 22.6]]), look.leather, { seed: 133, lw: 1.0, dither: false, light: 0.2, dark: 0.22, density: 0.08 });
        c.strokeStyle = 'rgba(255,236,200,.6)';
        c.setLineDash([1.6, 1.3]);
        c.lineWidth = 0.7;
        for (const yy of [16.8, 20.4]) {
          c.beginPath();
          c.moveTo(cx - 7.6, U + yy);
          c.lineTo(cx + 7.6, U + yy);
          c.stroke();
        }
        c.setLineDash([]);
      }
    }
    // Belt.
    const beltCol = isMetal ? sh(look.torso, 0.64) : look.leather;
    box(c, cx - 11.6, U + 23.2, 23.2, 2.8, beltCol, { cut: 0.9, seed: 123, dither: false, light: 0.2, dark: 0.24, lw: 1.1 });
    if (isMetal) {
      c.fillStyle = look.trim;
      c.fillRect(cx - 11.2, U + 23.6, 7.6, 0.9);
      c.fillRect(cx + 3.6, U + 23.6, 7.6, 0.9);
    }
    box(c, cx - 2.3, U + 22.9, 4.6, 3.4, look.trim, { cut: 0.8, seed: 124, dither: false, light: 0.24, dark: 0.26, lw: 1.0 });
    box(c, cx - 1.1, U + 23.75, 2.2, 1.7, sh(look.trim, 0.45), { cut: 0.5, seed: 125, dither: false, stroke: false, shade: false });
    if (trader) {
      // Apron straps, cloth and waist tie.
      seam(c, cx - 4.9, U + 15.4, cx - 5.5, U + 11.6, '#cdbb98', 2.1);
      seam(c, cx + 4.9, U + 15.4, cx + 5.5, U + 11.6, '#cdbb98', 2.1);
      const pts = rel(cx, U, [[-6.2, 15.2], [6.2, 15.2], [7.0, 31.0], [3.6, 31.6], [0, 31.2], [-3.6, 31.6], [-7.0, 31.0]]);
      shape(c, pts, '#cdbb98', {
        seed: 131, lw: 1.15, light: 0.14, dark: 0.2, density: 0.1,
        extra(cl, x0, y0, w, h) {
          cl.strokeStyle = 'rgba(96,74,44,.6)';
          cl.lineWidth = 0.8;
          cl.strokeRect(cx - 3.4, U + 23.4, 6.8, 4.6);
          cl.fillStyle = 'rgba(96,74,44,.35)';
          cl.fillRect(x0 + 1.5, y0 + 1.6, 0.9, h - 3.0);
          cl.fillRect(x0 + w - 2.4, y0 + 1.6, 0.9, h - 3.0);
        },
      });
      box(c, cx - 11.7, U + 24.2, 23.4, 1.7, '#b8a683', { cut: 0.5, seed: 132, dither: false, lw: 0.85, light: 0.18, dark: 0.2 });
    }
  }

  // ── Arms, fists, weapons and shoulder plates ──────────────────────────────
  function drawArm(c, cx, U, side, rot, look, sleeveOn, tool, toolRel, toolActive, weapon) {
    const px = cx + side * 13.8;
    const py = U + 14.6;
    c.save();
    c.translate(px, py);
    c.rotate(rot);
    const seed = side < 0 ? 141 : 151;
    if (sleeveOn) {
      box(c, -3.6, -2.8, 7.2, 9.8, look.sleeve, { cut: 1.7, seed, lw: 1.15 });
      box(c, -3.8, 5.2, 7.6, 2.2, look.trim, { cut: 0.7, seed: seed + 1, dither: false, lw: 0.9 });
      // Forearm: bare skin.
      box(c, -2.8, 5.6, 5.6, 12.0, SKIN, { cut: 1.5, seed: seed + 2, light: 0.14, dark: 0.18, density: 0.06, lw: 1.1 });
    } else {
      // Bare arm that starts under the metal shoulder plate.
      box(c, -2.9, -2.8, 5.8, 20.8, SKIN, { cut: 1.6, seed: seed + 2, light: 0.14, dark: 0.18, density: 0.06, lw: 1.1 });
    }
    c.fillStyle = sh(SKIN, 0.8);
    c.fillRect(-2.4, 11.0, 4.8, 0.8);
    // Tool sits behind the fist so it reads as gripped.
    if (tool) {
      c.save();
      c.translate(0, 20.0);
      c.rotate(toolRel);
      const ts = toolActive ? 0.76 : 0.66;
      c.scale(ts, ts);
      drawTool(c, tool, weapon, toolActive);
      c.restore();
    }
    // Fist: chunky mitten.
    box(c, -3.4, 16.4, 6.8, 6.6, SKIN, { cut: 1.9, seed: seed + 3, light: 0.16, dark: 0.2, density: 0.06, lw: 1.2 });
    box(c, side < 0 ? 1.9 : -4.1, 18.0, 2.2, 3.2, SKIN, { cut: 0.8, seed: seed + 4, dither: false, lw: 1.0, light: 0.14, dark: 0.18 });
    c.strokeStyle = sh(SKIN, 0.72);
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(-2.4, 19.2);
    c.lineTo(2.4, 19.2);
    c.stroke();
    c.restore();
    return [px - Math.sin(rot) * 20.0, py + Math.cos(rot) * 20.0];
  }
  function drawPauldron(c, cx, U, look, side) {
    const px = cx + side * 12.9;
    const col = side < 0 ? sh(look.torso, 1.06) : sh(look.torso, 0.94);
    box(c, px - 4.9, U + 10.6, 9.8, 5.9, col, { cut: 2.3, seed: side < 0 ? 161 : 162, light: 0.26, dark: 0.3, density: 0.11, lw: 1.2 });
    c.fillStyle = look.trim;
    c.fillRect(px - 3.8, U + 15.2, 7.6, 1.2);
    c.fillStyle = sh(look.trim, 1.35);
    c.fillRect(px - 1.1, U + 11.8, 2.2, 2.2);
    c.fillStyle = sh(look.trim, 0.6);
    c.fillRect(px - 1.1, U + 13.2, 2.2, 0.7);
  }

  // ── Head and face ─────────────────────────────────────────────────────────
  function drawHead(c, cx, U, blink) {
    // Ears behind the face block.
    for (const side of [-1, 1]) {
      box(c, cx + side * 11.5 - 1.65, U + 0.4, 3.3, 4.9, SKIN_DK, { cut: 1.2, seed: 171 + side, dither: false, lw: 1.05, light: 0.12, dark: 0.18 });
      c.fillStyle = sh(SKIN, 0.72);
      c.fillRect(cx + side * 11.5 - 0.65, U + 1.8, 1.3, 2.0);
    }
    // Face: one big rounded-square block.
    box(c, cx - 10.6, U - 5.8, 21.2, 16.0, SKIN, { cut: 3.1, seed: 175, lw: 1.3, light: 0.13, dark: 0.17, density: 0.07, step: 3.0 });
    c.fillStyle = rgba(SKIN_DEEP, 0.28);
    c.fillRect(cx - 6.8, U + 8.7, 13.6, 1.0);
    c.fillStyle = rgba(SKIN_LIT, 0.5);
    c.fillRect(cx - 7.0, U - 4.2, 3.8, 1.4);
    // Eyebrows.
    for (const side of [-1, 1]) {
      shape(c, rel(cx, U, side < 0 ? [[-8.0, -1.1], [-2.1, -0.45], [-2.1, 0.65], [-8.0, 0.1]] : [[8.0, -1.1], [2.1, -0.45], [2.1, 0.65], [8.0, 0.1]]), '#3b2a1e', { seed: 176, lw: 0.8, shade: false, dither: false });
    }
    // Eyes: white blocks with large dark pupils.
    for (const side of [-1, 1]) {
      const ex = cx + side * 4.6;
      const ey = U + 2.9;
      box(c, ex - 2.35, ey - 2.0, 4.7, 4.0, EYE_WHITE, { cut: 1.35, seed: 177, lw: 1.0, light: 0.05, dark: 0.1, dither: false });
      if (blink) {
        c.strokeStyle = '#3a2417';
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(ex - 1.9, ey + 0.2);
        c.lineTo(ex + 1.9, ey + 0.2);
        c.stroke();
      } else {
        const px = ex - 1.15 - side * 0.2;
        box(c, px, ey - 1.6, 2.3, 3.2, PUPIL, { cut: 0.9, seed: 178, lw: 0.65, shade: false, dither: false, ink: '#120d0a' });
        c.fillStyle = 'rgba(255,255,255,.85)';
        c.fillRect(px + 0.35, ey - 1.2, 0.8, 0.8);
      }
    }
    // Nose: small blocky wedge in the middle of the face.
    shape(c, rel(cx, U, [[-1.2, 1.5], [1.2, 1.5], [1.7, 4.9], [2.4, 5.9], [-2.4, 5.9], [-1.7, 4.9]]), SKIN_DK, {
      seed: 179, lw: 0.95, shade: false,
      extra(cl) {
        cl.fillStyle = sh(SKIN, 1.08);
        cl.fillRect(cx - 1.2, U + 1.7, 0.8, 3.6);
        cl.fillStyle = SKIN_DEEP;
        cl.fillRect(cx + 1.1, U + 1.7, 0.6, 4.4);
        cl.fillStyle = 'rgba(60,34,20,.5)';
        cl.fillRect(cx - 2.0, U + 5.6, 4.0, 0.7);
      },
    });
    // Mouth line and lower lip.
    seam(c, cx - 2.3, U + 7.7, cx + 2.3, U + 7.7, '#7d4636', 1.05, '#4c281e');
    c.strokeStyle = sh(SKIN, 1.1);
    c.lineWidth = 0.75;
    c.beginPath();
    c.moveTo(cx - 1.5, U + 8.6);
    c.lineTo(cx + 1.5, U + 8.6);
    c.stroke();
  }

  // ── Beards ────────────────────────────────────────────────────────────────
  function drawBeard(c, cx, U, style, hair) {
    if (!style || style === 'none') return;
    const hd = sh(hair, 0.84);
    if (style === 'stubble') {
      const pts = rel(cx, U, [[-8.8, 3.2], [-6.4, 5.2], [-2.9, 5.6], [2.9, 5.6], [6.4, 5.2], [8.8, 3.2], [8.5, 8.4], [5.0, 10.4], [0, 10.8], [-5.0, 10.4], [-8.5, 8.4]]);
      trace(c, pts);
      c.fillStyle = rgba(hair, 0.32);
      c.fill();
      c.save();
      trace(c, pts);
      c.clip();
      c.fillStyle = rgba(hair, 0.5);
      for (let i = 0; i < 30; i++) {
        c.fillRect(cx - 8.4 + hash(i, 1, 181) * 16.8, U + 4.0 + hash(i, 2, 181) * 6.2, 1.2, 1.2);
      }
      c.restore();
      c.fillStyle = rgba(hair, 0.58);
      c.fillRect(cx - 4.4, U + 5.7, 8.8, 1.5);
      return;
    }
    const stache = () => {
      for (const side of [-1, 1]) {
        shape(c, rel(cx, U, side < 0 ? [[-0.9, 5.4], [-5.2, 5.5], [-5.7, 6.9], [-2.6, 7.5], [-0.9, 6.8]] : [[0.9, 5.4], [5.2, 5.5], [5.7, 6.9], [2.6, 7.5], [0.9, 6.8]]), hd, { seed: 182, lw: 0.95, light: 0.2, dark: 0.22, dither: false });
      }
    };
    const fullMass = () => {
      for (const side of [-1, 1]) {
        shape(c, rel(cx, U, side < 0 ? [[-11.0, 1.0], [-8.6, 1.6], [-8.0, 6.4], [-8.8, 9.4], [-11.0, 8.6]] : [[11.0, 1.0], [8.6, 1.6], [8.0, 6.4], [8.8, 9.4], [11.0, 8.6]]), hair, { seed: 183, lw: 1.1, light: 0.2, dark: 0.24 });
      }
      shape(c, rel(cx, U, [[-9.8, 7.8], [-6.2, 8.4], [-3.0, 8.7], [3.0, 8.7], [6.2, 8.4], [9.8, 7.8], [9.2, 10.6], [5.2, 12.3], [0, 12.8], [-5.2, 12.3], [-9.2, 10.6]]), hair, { seed: 184, lw: 1.15, light: 0.2, dark: 0.26 });
      c.fillStyle = sh(SKIN, 0.94);
      c.fillRect(cx - 2.2, U + 8.5, 4.4, 0.8);
    };
    if (style === 'mustache') {
      stache();
    } else if (style === 'goatee') {
      stache();
      shape(c, rel(cx, U, [[-2.9, 8.2], [2.9, 8.2], [2.3, 10.6], [1.3, 12.8], [0, 13.8], [-1.3, 12.8], [-2.3, 10.6]]), hd, { seed: 185, lw: 1.05, light: 0.22, dark: 0.24 });
    } else if (style === 'mutton') {
      stache();
      for (const side of [-1, 1]) {
        shape(c, rel(cx, U, side < 0 ? [[-11.6, 1.6], [-8.4, 2.2], [-7.8, 6.8], [-8.4, 10.0], [-11.4, 9.4], [-12.2, 5.4]] : [[11.6, 1.6], [8.4, 2.2], [7.8, 6.8], [8.4, 10.0], [11.4, 9.4], [12.2, 5.4]]), hair, { seed: 186, lw: 1.1, light: 0.2, dark: 0.26 });
      }
    } else if (style === 'full') {
      fullMass();
      stache();
    } else if (style === 'long') {
      fullMass();
      shape(c, rel(cx, U, [[-5.3, 11.6], [5.3, 11.6], [5.8, 15.8], [4.2, 19.4], [2.0, 21.6], [0, 22.6], [-2.0, 21.6], [-4.2, 19.4], [-5.8, 15.8]]), hd, {
        seed: 187, lw: 1.15, light: 0.2, dark: 0.26,
        extra(cl, x0, y0, w, h) {
          cl.fillStyle = sh(hair, 1.12);
          cl.fillRect(cx - 1.0, y0 + 1.0, 1.8, h - 4.0);
          cl.fillStyle = rgba(INK, 0.25);
          cl.fillRect(cx - 3.4, y0 + 3.0, 0.9, h - 8.0);
          cl.fillRect(cx + 2.6, y0 + 3.0, 0.9, h - 8.0);
        },
      });
      stache();
    } else if (style === 'wizard') {
      fullMass();
      for (const side of [-1, 1]) {
        shape(c, rel(cx, U, side < 0 ? [[-8.6, 9.6], [-6.0, 11.2], [-7.2, 15.4], [-9.0, 17.0], [-9.6, 13.4]] : [[8.6, 9.6], [6.0, 11.2], [7.2, 15.4], [9.0, 17.0], [9.6, 13.4]]), hd, { seed: 189, lw: 1.0, light: 0.2, dark: 0.24 });
      }
      shape(c, rel(cx, U, [[-5.9, 11.6], [5.9, 11.6], [6.3, 16.6], [4.3, 21.6], [1.8, 25.0], [0, 26.8], [-1.8, 25.0], [-4.3, 21.6], [-6.3, 16.6]]), hd, {
        seed: 188, lw: 1.2, light: 0.22, dark: 0.26,
        extra(cl, x0, y0, w, h) {
          cl.fillStyle = sh(hair, 1.2);
          cl.fillRect(cx - 1.2, y0 + 1.0, 2.2, h - 5.0);
          cl.fillStyle = rgba(INK, 0.22);
          cl.fillRect(cx - 3.6, y0 + 3.0, 1.0, h - 10.0);
          cl.fillRect(cx + 2.8, y0 + 3.0, 1.0, h - 10.0);
        },
      });
      stache();
    }
  }

  // ── Hair ──────────────────────────────────────────────────────────────────
  function hairCap(c, cx, U, col, seed) {
    shape(c, rel(cx, U, [
      [-11.7, -2.6], [-11.7, -4.9], [-9.2, -7.6], [9.2, -7.6], [11.7, -4.9], [11.7, -2.6],
      [10.1, -2.5], [8.2, -3.7], [6.0, -2.3], [3.7, -3.9], [1.2, -2.4], [-1.4, -4.0],
      [-3.9, -2.3], [-6.1, -3.8], [-8.4, -2.3], [-10.1, -2.9],
    ]), col, { seed, lw: 1.3, light: 0.26, dark: 0.28, density: 0.16, step: 2.4 });
  }
  function sideburns(c, cx, U, col) {
    for (const side of [-1, 1]) {
      box(c, side < 0 ? cx - 11.6 : cx + 8.5, U - 1.4, 3.1, 3.8, sh(col, 0.92), { cut: 0.8, seed: 201 + side, dither: false, lw: 1.0, light: 0.18, dark: 0.22 });
    }
  }
  function drawHairBack(c, cx, U, hair, style, trader) {
    const st = trader ? 'short' : style;
    const dark = sh(hair, 0.8);
    if (st === 'long') {
      shape(c, rel(cx, U, [[-11.4, -1.6], [-12.4, 8.0], [-11.8, 14.6], [-8.4, 16.0], [-2.4, 14.6], [2.4, 14.6], [8.4, 16.0], [11.8, 14.6], [12.4, 8.0], [11.4, -1.6]]), dark, { seed: 191, lw: 1.25, light: 0.2, dark: 0.24, density: 0.14 });
    } else if (st === 'ponytail') {
      shape(c, rel(cx, U, [[10.4, -3.8], [15.2, -3.4], [17.2, 0], [17.0, 6.0], [15.8, 11.4], [13.4, 15.0], [11.2, 13.4], [13.0, 8.4], [12.6, 3.0]]), hair, { seed: 192, lw: 1.25, light: 0.22, dark: 0.28, density: 0.16 });
      c.strokeStyle = sh(hair, 0.7);
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(cx + 14.6, U + 1.0);
      c.lineTo(cx + 14.2, U + 11.0);
      c.stroke();
    } else if (st === 'twintails') {
      for (const side of [-1, 1]) {
        shape(c, rel(cx, U, side < 0 ? [[-11.2, -2.0], [-15.6, -1.4], [-17.0, 3.2], [-16.2, 10.0], [-14.4, 14.8], [-11.8, 15.8], [-10.6, 12.0], [-12.4, 6.0]] : [[11.2, -2.0], [15.6, -1.4], [17.0, 3.2], [16.2, 10.0], [14.4, 14.8], [11.8, 15.8], [10.6, 12.0], [12.4, 6.0]]), dark, { seed: 193 + side, lw: 1.2, light: 0.2, dark: 0.26, density: 0.14 });
      }
    }
  }
  function drawHairBehindHead(c, cx, U, hair, style, trader) {
    const st = trader ? 'short' : style;
    if (st === 'afro') {
      shape(c, rel(cx, U, [[-14.4, -5.2], [-14.0, -9.8], [-10.4, -13.2], [-4.4, -14.0], [0, -13.2], [4.4, -14.0], [10.4, -13.2], [14.0, -9.8], [14.4, -5.2], [13.6, -1.8], [8.6, 0.6], [-8.6, 0.6], [-13.6, -1.8]]), hair, {
        seed: 194, lw: 1.3, light: 0.24, dark: 0.28, density: 0.2, step: 2.2,
        extra(cl) {
          cl.fillStyle = sh(hair, 1.24);
          cl.fillRect(cx - 8.4, U - 11.2, 4.6, 2.2);
          cl.fillRect(cx - 1.2, U - 12.4, 4.4, 2.2);
          cl.fillRect(cx + 5.2, U - 11.2, 4.2, 2.2);
        },
      });
    } else if (st === 'bob') {
      shape(c, rel(cx, U, [[-12.0, -3.0], [-14.2, 0.2], [-14.4, 7.4], [-11.8, 9.2], [-8.0, 6.0], [8.0, 6.0], [11.8, 9.2], [14.4, 7.4], [14.2, 0.2], [12.0, -3.0]]), sh(hair, 0.82), { seed: 195, lw: 1.25, light: 0.2, dark: 0.26, density: 0.14 });
    }
  }
  function topTufts(c, cx, U, hair, st, accent) {
    if (st === 'short') {
      shape(c, rel(cx, U, [[-5.6, -6.8], [-4.6, -9.0], [-1.2, -8.2], [0.2, -7.4], [-1.6, -5.8]]), hair, { seed: 251, lw: 1.1, light: 0.26, dark: 0.26, density: 0.14 });
      shape(c, rel(cx, U, [[1.4, -7.4], [3.4, -8.8], [6.2, -7.6], [5.0, -6.4], [2.2, -6.0]]), hair, { seed: 252, lw: 1.1, light: 0.26, dark: 0.26, density: 0.14 });
    } else if (st === 'ponytail') {
      box(c, cx + 10.2, U - 4.8, 4.4, 2.6, accent, { cut: 1.0, seed: 253, lw: 1.0, light: 0.24, dark: 0.24, dither: false });
    } else if (st === 'bun') {
      box(c, cx - 4.8, U - 12.8, 9.6, 5.6, hair, { cut: 2.6, seed: 254, lw: 1.3, light: 0.28, dark: 0.3, density: 0.16 });
      box(c, cx - 5.0, U - 8.6, 10.0, 2.0, accent, { cut: 0.7, seed: 255, lw: 0.95, light: 0.22, dark: 0.24, dither: false });
      c.strokeStyle = sh(hair, 0.74);
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(cx - 2.0, U - 11.8);
      c.lineTo(cx - 0.6, U - 9.6);
      c.moveTo(cx + 1.4, U - 12.0);
      c.lineTo(cx + 2.4, U - 9.8);
      c.stroke();
    } else if (st === 'twintails') {
      for (const side of [-1, 1]) {
        box(c, cx + side * 12.6 - 2.3, U - 4.0, 4.6, 2.8, accent, { cut: 1.0, seed: 256 + side, lw: 1.0, light: 0.24, dark: 0.24, dither: false });
      }
    }
  }
  function drawHairFront(c, cx, U, hair, style, accent, trader) {
    const st = trader ? 'short' : style;
    if (st === 'afro') {
      // Bumpy hairline over the forehead and round side puffs.
      shape(c, rel(cx, U, [[-10.8, -2.8], [-10.9, -4.8], [-8.4, -6.6], [-5.4, -5.6], [-2.8, -7.0], [0, -5.8], [2.8, -7.0], [5.4, -5.6], [8.4, -6.6], [10.9, -4.8], [10.8, -2.8], [8.6, -2.3], [6.4, -3.8], [4.0, -2.5], [1.6, -4.0], [-0.8, -2.6], [-3.2, -4.0], [-5.6, -2.5], [-8.0, -3.8], [-9.8, -2.3]]), hair, { seed: 211, lw: 1.3, light: 0.26, dark: 0.28, density: 0.2, step: 2.2 });
      for (const side of [-1, 1]) {
        box(c, cx + side * 12.2 - 2.1, U - 2.2, 4.2, 5.4, hair, { cut: 1.4, seed: 212 + side, lw: 1.15, light: 0.22, dark: 0.26, density: 0.18 });
      }
      return;
    }
    if (st === 'mohawk') {
      // Shaved sides: short stubble, then the tall center crest.
      for (const side of [-1, 1]) {
        shape(c, rel(cx, U, side < 0 ? [[-11.8, -3.8], [-8.0, -6.6], [-5.0, -5.2], [-5.6, -1.4], [-8.2, -1.0], [-11.6, -1.8]] : [[11.8, -3.8], [8.0, -6.6], [5.0, -5.2], [5.6, -1.4], [8.2, -1.0], [11.6, -1.8]]), mix(hair, '#c9a07c', 0.68), { seed: 213, lw: 1.05, shade: false, density: 0.16, step: 2.2 });
      }
      shape(c, rel(cx, U, [[-3.1, -6.0], [-2.0, -7.8], [2.0, -7.8], [3.1, -6.0], [3.1, -1.9], [2.0, -2.8], [0.6, -1.5], [-0.8, -2.8], [-2.0, -1.5], [-3.1, -2.2]]), hair, { seed: 214, lw: 1.25, light: 0.24, dark: 0.28, density: 0.16 });
      const crest = [[-3.4, 3.0, -9.4, -10.8], [0, 3.8, -8.0, -13.0], [3.4, 3.0, -9.4, -10.8]];
      for (let i = 0; i < crest.length; i++) {
        const [sx, hw, base, tip] = crest[i];
        shape(c, rel(cx, U, [[sx - hw, base], [sx - hw * 0.6, base - (base - tip) * 0.55], [sx, tip], [sx + hw * 0.62, base - (base - tip) * 0.5], [sx + hw, base]]), hair, { seed: 215 + i, lw: 1.2, light: 0.26, dark: 0.28, density: 0.16, step: 2.4 });
      }
      return;
    }
    if (st === 'spiky') {
      // Spikes sit behind the cap so their bases are covered by the fringe.
      const spikes = [[-8.2, -3.8, -8.8, 3.4], [-3.8, -5.2, -11.6, 3.8], [0.2, -5.8, -12.8, 4.0], [4.2, -5.0, -11.2, 3.8], [8.4, -3.8, -8.6, 3.4]];
      for (let i = 0; i < spikes.length; i++) {
        const [sx, base, tip, hw] = spikes[i];
        shape(c, rel(cx, U, [[sx - hw, base], [sx - hw * 0.55, tip + 1.4], [sx + 0.4, tip], [sx + hw * 0.7, tip + 2.2], [sx + hw, base]]), hair, { seed: 221 + i, lw: 1.25, light: 0.26, dark: 0.28, density: 0.15 });
      }
      hairCap(c, cx, U, hair, 222);
      sideburns(c, cx, U, hair);
      return;
    }
    hairCap(c, cx, U, hair, 223);
    topTufts(c, cx, U, hair, st, accent);
    if (st === 'bob') {
      for (const side of [-1, 1]) {
        shape(c, rel(cx, U, side < 0 ? [[-11.4, -3.2], [-14.4, -2.2], [-15.0, 2.6], [-14.4, 7.2], [-12.4, 9.0], [-10.4, 8.0], [-10.2, -0.4]] : [[11.4, -3.2], [14.4, -2.2], [15.0, 2.6], [14.4, 7.2], [12.4, 9.0], [10.4, 8.0], [10.2, -0.4]]), hair, { seed: 231 + side, lw: 1.25, light: 0.24, dark: 0.28, density: 0.15 });
      }
    } else {
      sideburns(c, cx, U, hair);
    }
    if (trader) {
      // Headband across the forehead with knot and tail.
      box(c, cx - 12.2, U - 3.8, 24.4, 2.6, accent, { cut: 0.9, seed: 241, lw: 1.15, light: 0.24, dark: 0.26, dither: false });
      box(c, cx + 10.4, U - 4.2, 3.6, 3.4, accent, { cut: 1.1, seed: 242, lw: 1.05, light: 0.22, dark: 0.24, dither: false });
      shape(c, rel(cx, U, [[12.4, -1.6], [15.6, 0.6], [16.4, 4.4], [14.6, 6.2], [13.4, 3.2], [11.4, 2.4]]), accent, { seed: 243, lw: 1.05, light: 0.22, dark: 0.26, dither: false });
    }
  }
  function drawHairOver(c, cx, U, hair, style, trader) {
    const st = trader ? 'short' : style;
    if (st === 'long') {
      for (const side of [-1, 1]) {
        shape(c, rel(cx, U, side < 0 ? [[-14.2, -1.2], [-10.9, -1.8], [-10.7, 9.4], [-11.8, 13.8], [-13.8, 13.0], [-14.6, 6.0]] : [[14.2, -1.2], [10.9, -1.8], [10.7, 9.4], [11.8, 13.8], [13.8, 13.0], [14.6, 6.0]]), hair, { seed: 261 + side, lw: 1.25, light: 0.24, dark: 0.28, density: 0.15 });
      }
    } else if (st === 'braids') {
      for (const side of [-1, 1]) {
        for (let k = 0; k < 4; k++) {
          const bx = cx + side * (14.2 + (k % 2 ? 0.55 : -0.35));
          box(c, bx - 2.3, U + 0.6 + k * 4.0, 4.6, 4.4, k % 2 ? sh(hair, 1.08) : sh(hair, 0.94), { cut: 1.4, seed: 262 + k + side * 3, lw: 1.15, light: 0.22, dark: 0.26, density: 0.14 });
        }
        box(c, cx + side * 14.2 - 2.6, U + 17.0, 5.2, 2.2, '#d6b87a', { cut: 0.8, seed: 268 + side, lw: 1.0, light: 0.22, dark: 0.24, dither: false });
      }
    } else if (st === 'twintails') {
      for (const side of [-1, 1]) {
        shape(c, rel(cx, U, side < 0 ? [[-14.2, -1.6], [-11.4, -2.0], [-11.8, 4.6], [-12.4, 9.4], [-11.8, 14.6], [-13.8, 18.4], [-16.2, 14.0], [-16.6, 7.4], [-15.8, 2.0]] : [[14.2, -1.6], [11.4, -2.0], [11.8, 4.6], [12.4, 9.4], [11.8, 14.6], [13.8, 18.4], [16.2, 14.0], [16.6, 7.4], [15.8, 2.0]]), hair, { seed: 271 + side, lw: 1.25, light: 0.24, dark: 0.28, density: 0.16 });
        c.strokeStyle = sh(hair, 0.72);
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(cx + side * 14.6, U + 2.0);
        c.lineTo(cx + side * 14.8, U + 14.0);
        c.stroke();
      }
    }
  }

  // Draws the whole head assembly (head, hair, beard) slightly smaller so the
  // figure keeps a readable body-to-head ratio.
  const HEAD_SCALE = 0.9;
  function withHeadScale(c, cx, U, draw) {
    c.save();
    c.translate(cx, U + 10.2);
    c.scale(HEAD_SCALE, HEAD_SCALE);
    c.translate(-cx, -(U + 10.2));
    draw();
    c.restore();
  }

  // ── Full figure ───────────────────────────────────────────────────────────
  function drawHero(c, x, y, trader, now, pose) {
    pose = pose || {};
    const look = trader ? TRADER_LOOK : ARMOR_LOOKS[pose.armor] || ARMOR_LOOKS.cloth;
    const armorKey = !trader && ARMOR_LOOKS[pose.armor] ? pose.armor : 'cloth';
    const styles = ['short', 'long', 'ponytail', 'bun', 'spiky', 'bob', 'braids', 'mohawk', 'afro', 'twintails'];
    const style = !trader && styles.includes(pose.hairStyle) ? pose.hairStyle : 'short';
    const beard = trader ? 'none' : pose.beardStyle || 'none';
    const hairHex = trader ? '#5a4030' : /^#[0-9a-f]{3,6}$/i.test(pose.hairColor || '') ? pose.hairColor : '#6a4229';
    const isMetal = !!look.metal;

    const phase = now / 95;
    const moving = !!(pose.moving && !trader);
    const wv = moving ? Math.sin(phase) : 0;
    const active = !!(
      !trader &&
      pose.action &&
      ['tree', 'rock', 'fish', 'combat', 'magic'].includes(pose.action.kind) &&
      now - pose.action.at >= 0 &&
      now - pose.action.at < 450
    );
    const kind = active ? pose.action.kind : 'combat';
    const p = active ? (now - pose.action.at) / 450 : 0;
    const raise = active ? Math.sin(p * Math.PI) : 0;
    const bob = trader || pose.preview ? 0 : moving ? Math.abs(Math.sin(phase)) * 1.1 : Math.sin(now / 640) * 0.25;

    const cx = x + 24;
    const U = y - bob;
    const liftL = Math.max(0, wv) * 4.0;
    const liftR = Math.max(0, -wv) * 4.0;

    // Arm and weapon motion.
    const raiseAmp = kind === 'fish' ? 0.62 : kind === 'magic' ? 0.55 : 1.35;
    const rotL = 0.08 + wv * 0.17 + (active ? raise * 0.1 : 0);
    const rotR = -0.09 + wv * 0.19 - raise * raiseAmp;
    let tiltAbs = 0.2 + wv * 0.08;
    if (active) {
      if (kind === 'fish') tiltAbs = -0.5 + p * 0.95;
      else if (kind === 'magic') tiltAbs = -0.35 + Math.sin(p * Math.PI) * 0.95;
      else tiltAbs = -1.35 + p * 2.7;
    }
    let tool = 'sword';
    if (active) {
      if (kind === 'tree') tool = 'axe';
      else if (kind === 'rock') tool = 'pick';
      else if (kind === 'fish') tool = 'rod';
      else if (kind === 'magic') tool = 'staff';
    }

    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    // Ground shadow.
    ellipse(c, cx, U + 46.7, 13.8, 3.7, 'rgba(8,22,16,.34)');
    ellipse(c, cx, U + 47.2, 9.6, 2.2, 'rgba(5,14,10,.4)');

    withHeadScale(c, cx, U, () => drawHairBack(c, cx, U, hairHex, style, trader));
    drawLegs(c, cx, U, look, isMetal, liftL, liftR);
    drawTorso(c, cx, U, look, armorKey, isMetal, trader);
    box(c, cx - 3.7, U + 9.4, 7.4, 4.0, SKIN_DK, { cut: 1.1, seed: 281, lw: 0.95, light: 0.1, dark: 0.16, dither: false });
    const blink = !pose.preview && now % 5200 < 120;
    withHeadScale(c, cx, U, () => {
      drawHairBehindHead(c, cx, U, hairHex, style, trader);
      drawHead(c, cx, U, blink);
      drawBeard(c, cx, U, beard, hairHex);
      drawHairFront(c, cx, U, hairHex, style, look.trim, trader);
    });

    // Shield arm (viewer left).
    drawArm(c, cx, U, -1, rotL, look, !isMetal, null, 0, false, pose.weapon);
    if (!trader && look.shield) {
      const handX = cx - 13.8 - Math.sin(rotL) * 20.0;
      const handY = U + 14.6 + Math.cos(rotL) * 20.0;
      c.save();
      c.translate(handX - 1.2, handY - 1.8);
      c.rotate(-0.06 + wv * 0.04);
      c.scale(0.87, 0.87);
      drawShield(c, look.shield);
      c.restore();
    }
    // Weapon arm (viewer right).
    drawArm(c, cx, U, 1, rotR, look, !isMetal, tool, tiltAbs - rotR, active, pose.weapon);
    if (isMetal && !trader) {
      drawPauldron(c, cx, U, look, -1);
      drawPauldron(c, cx, U, look, 1);
    }
    withHeadScale(c, cx, U, () => drawHairOver(c, cx, U, hairHex, style, trader));
    // Staff orb flash during a magic cast.
    if (active && kind === 'magic') {
      const handX = cx + 13.8 - Math.sin(rotR) * 20.0;
      const handY = U + 14.6 + Math.cos(rotR) * 20.0;
      const ox = handX + Math.sin(tiltAbs) * 17.2;
      const oy = handY - Math.cos(tiltAbs) * 17.2;
      c.fillStyle = 'rgba(255,236,160,.9)';
      c.fillRect(ox - 1.2, oy - 4.6, 2.4, 9.2);
      c.fillRect(ox - 4.6, oy - 1.2, 9.2, 2.4);
      c.fillStyle = 'rgba(255,251,224,.95)';
      c.fillRect(ox - 2.0, oy - 2.0, 4.0, 4.0);
    }
    c.restore();
  }
  Art.person = drawHero;
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
