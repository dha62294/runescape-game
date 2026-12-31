/*
 * Embervale OSRS-style hero artwork.
 * Renders the player and trader as low-poly 3D models with painted shading,
 * in the style of Old School RuneScape characters.
 * Load after characters.js. Replaces EmberArt.person.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse } = Core;

  // Camera and light.
  const PITCH = 0.2;
  const COS_P = Math.cos(PITCH);
  const SIN_P = Math.sin(PITCH);
  const SCALE = 0.95;
  const LIGHT = norm3([-0.44, 0.72, 0.62]);
  const HALF = norm3([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);

  function norm3(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function hexToRgb(hex) {
    const s = String(hex || '#888888').replace('#', '');
    const n = parseInt(s.length === 3 ? s[0] + s[0] + s[1] + s[1] + s[2] + s[2] : s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixRgb(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  // Palettes: base colours are lit at run time.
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
      pants: '#88959b',
      boot: '#748187',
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
      torso: '#c3d5e5',
      sleeve: '#94abc2',
      pants: '#7c93ab',
      boot: '#5e7389',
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
      pants: '#583a3d',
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
  const SKIN = '#dca57d';
  const SKIN_DARK = '#c28e68';
  // Head, hair, and beard meshes are lifted so the neck shows above the collar.
  const HEAD_LIFT = 0.9;

  /*
   * Low-poly mesh helpers. Every face stores:
   * p: array of 3D points, c: [r,g,b], m: specular strength, sh: shininess, part: bone name.
   */
  function addLoft(faces, ringsIn, segs, o) {
    const rings = ringsIn.length > 1 && ringsIn[ringsIn.length - 1].y < ringsIn[0].y ? ringsIn.slice().reverse() : ringsIn;
    const base = Array.isArray(o.col) ? o.col : hexToRgb(o.col);
    const part = o.part || 'body';
    const pts = rings.map((r) => {
      const e = r.e || 1;
      const out = [];
      for (let j = 0; j < segs; j++) {
        const th = ((j + 0.5) / segs) * Math.PI * 2;
        const s = Math.sin(th),
          co = Math.cos(th);
        const sx = Math.sign(s) * Math.pow(Math.abs(s), e);
        const sz = Math.sign(co) * Math.pow(Math.abs(co), e);
        out.push([(r.cx || 0) + r.rx * sx, r.y, (r.cz || 0) + r.rz * sz]);
      }
      return out;
    });
    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < segs; j++) {
        const j2 = (j + 1) % segs;
        let c = ((j + 1) / segs) * Math.PI * 2;
        c = ((((c + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
        if (o.skip && o.skip(c, rings[i].y, rings[i + 1].y, j, i)) continue;
        const k = o.jitter ? 1 + o.jitter * Math.sin(j * 2.3 + i * 1.7 + 0.4) : 1;
        let col = base;
        if (o.tint) col = o.tint(base, c, j, i);
        faces.push({
          p: [pts[i][j], pts[i][j2], pts[i + 1][j2], pts[i + 1][j]],
          c: [col[0] * k, col[1] * k, col[2] * k],
          m: o.m || 0,
          sh: o.sh || 10,
          part: o.partFn ? o.partFn(i, c) : part,
        });
      }
    }
    if (o.capTop) faces.push({ p: pts[rings.length - 1].slice(), c: base.slice(), m: o.m || 0, sh: o.sh || 10, part });
    if (o.capBottom)
      faces.push({ p: pts[0].slice().reverse(), c: base.slice(), m: o.m || 0, sh: o.sh || 10, part });
  }

  function addBall(faces, cx, cy, cz, rx, ry, rz, o) {
    const n = o.rings || 6,
      segs = o.segs || 8;
    const rings = [];
    for (let k = 0; k < n; k++) {
      const lat = -Math.PI / 2 + ((k + 0.5) / n) * Math.PI;
      const f = Math.cos(lat);
      rings.push({ y: cy + ry * Math.sin(lat), rx: rx * f, rz: rz * f, cx, cz, e: o.e || 1 });
    }
    addLoft(faces, rings, segs, Object.assign({ capTop: true, capBottom: true }, o));
  }

  const CACHE = new Map();
  function getModel(trader, armorKey, hairStyle, hairHex, beardStyle) {
    const key = (trader ? 't' : 'p') + '|' + armorKey + '|' + hairStyle + '|' + hairHex + '|' + beardStyle;
    let m = CACHE.get(key);
    if (!m) {
      m = buildModel(trader, armorKey, hairStyle, hairHex, beardStyle);
      CACHE.set(key, m);
    }
    return m;
  }

  function buildModel(trader, armorKey, hairStyle, hairHex, beardStyle) {
    const look = trader ? TRADER_LOOK : ARMOR_LOOKS[armorKey] || ARMOR_LOOKS.cloth;
    const faces = [];
    const isMetal = !!look.metal;
    const bodyM = isMetal ? 0.8 : 0.04;
    const bodySh = isMetal ? 20 : 8;
    const trimM = isMetal ? 0.65 : 0.1;
    const skinM = 0.1;
    const parts = { faces };
    const hairRgb = hexToRgb(trader ? '#5a4030' : hairHex);
    const style = trader ? 'short' : hairStyle;

    // Torso.
    addLoft(
      faces,
      [
        { y: 21.6, rx: 7.2, rz: 4.75, e: 0.82 },
        { y: 22.8, rx: 7.0, rz: 4.55, e: 0.82 },
        { y: 25.2, rx: 7.6, rz: 4.9, e: 0.82 },
        { y: 27.6, rx: 6.25, rz: 4.2, e: 0.82 },
        { y: 30.6, rx: 7.5, rz: 4.9, e: 0.8 },
        { y: 34.2, rx: 8.6, rz: 5.3, e: 0.8 },
        { y: 37.4, rx: 9.2, rz: 5.0, e: 0.8 },
        { y: 39.2, rx: 7.9, rz: 4.15, e: 0.86 },
        { y: 40.2, rx: 3.5, rz: 2.95, e: 0.92 },
      ],
      12,
      { col: look.torso, m: bodyM, sh: bodySh, part: 'torso' },
    );

    // Collar band.
    addLoft(
      faces,
      [
        { y: 39.7, rx: 4.85, rz: 3.8, e: 0.9 },
        { y: 40.65, rx: 3.85, rz: 3.15, e: 0.9 },
      ],
      10,
      { col: look.trim, m: trimM, sh: 14, part: 'torso' },
    );

    // Belt or waist trim band.
    addLoft(
      faces,
      [
        { y: 25.7, rx: 7.85, rz: 5.05, e: 0.82 },
        { y: 27.3, rx: 6.55, rz: 4.4, e: 0.82 },
      ],
      12,
      { col: isMetal ? look.trim : look.leather, m: isMetal ? trimM : 0.12, sh: 12, part: 'torso' },
    );

    // Neck.
    addLoft(
      faces,
      [
        { y: 38.1, rx: 2.42, rz: 2.42, cz: 0.4, e: 0.95 },
        { y: 41.2, rx: 2.2, rz: 2.2, cz: 0.4, e: 0.95 },
      ],
      8,
      { col: SKIN_DARK, m: skinM, sh: 6, part: 'head' },
    );

    // Arms and hands.
    for (const s of [-1, 1]) {
      const part = s < 0 ? 'armL' : 'armR';
      // Upper arm (sleeve or plate).
      addLoft(
        faces,
        [
          { y: 37.4, rx: 2.85, rz: 2.85, cx: s * 9.3, cz: 0.05, e: 0.92 },
          { y: 35.6, rx: 2.95, rz: 2.95, cx: s * 9.95, cz: 0.1, e: 0.9 },
          { y: 32.4, rx: 2.7, rz: 2.7, cx: s * 10.65, cz: 0.25, e: 0.9 },
          { y: 29.3, rx: 2.55, rz: 2.55, cx: s * 10.85, cz: 0.4, e: 0.9 },
        ],
        8,
        { col: look.sleeve, m: isMetal ? bodyM : 0.05, sh: bodySh, part },
      );
      // Cuff.
      addLoft(
        faces,
        [
          { y: 28.8, rx: 2.68, rz: 2.68, cx: s * 10.87, cz: 0.45, e: 0.9 },
          { y: 29.6, rx: 2.74, rz: 2.74, cx: s * 10.83, cz: 0.42, e: 0.9 },
        ],
        8,
        { col: look.trim, m: trimM, sh: 12, part },
      );
      // Forearm.
      addLoft(
        faces,
        [
          { y: 29.2, rx: 2.45, rz: 2.45, cx: s * 10.87, cz: 0.45, e: 0.92 },
          { y: 25.4, rx: 2.32, rz: 2.32, cx: s * 11.12, cz: 0.9, e: 0.92 },
          { y: 22.0, rx: 2.02, rz: 2.02, cx: s * 11.42, cz: 1.35, e: 0.92 },
        ],
        8,
        { col: isMetal ? look.sleeve : SKIN, m: isMetal ? bodyM : skinM, sh: isMetal ? bodySh : 6, part },
      );
      // Hand.
      addBall(faces, s * 11.65, 20.5, 1.7, 2.08, 2.45, 2.08, {
        col: isMetal ? look.sleeve : SKIN,
        m: isMetal ? bodyM : skinM,
        sh: isMetal ? bodySh : 6,
        rings: 5,
        segs: 7,
        part,
      });
      // Thumb.
      addBall(faces, s * 10.15, 21.1, 2.5, 0.82, 1.1, 0.9, {
        col: isMetal ? look.sleeve : SKIN,
        m: isMetal ? bodyM : skinM,
        sh: isMetal ? bodySh : 6,
        rings: 4,
        segs: 6,
        part,
      });
    }

    // Legs and boots (thigh and shin are separate bones so knees can bend).
    for (const s of [-1, 1]) {
      const thigh = s < 0 ? 'thighL' : 'thighR';
      const shin = s < 0 ? 'shinL' : 'shinR';
      addLoft(
        faces,
        [
          { y: 12.6, rx: 3.05, rz: 3.15, cx: s * 4.25, cz: 0.1, e: 0.88 },
          { y: 16.0, rx: 3.22, rz: 3.32, cx: s * 4.28, e: 0.88 },
          { y: 20.4, rx: 3.46, rz: 3.56, cx: s * 4.3, e: 0.88 },
          { y: 24.4, rx: 3.52, rz: 3.62, cx: s * 4.25, e: 0.88 },
        ],
        8,
        { col: look.pants, m: isMetal ? bodyM : 0.04, sh: bodySh, part: thigh },
      );
      addLoft(
        faces,
        [
          { y: 6.0, rx: 2.5, rz: 2.65, cx: s * 4.25, cz: 0.2, e: 0.88 },
          { y: 9.2, rx: 2.76, rz: 2.9, cx: s * 4.25, cz: 0.15, e: 0.88 },
          { y: 13.0, rx: 3.02, rz: 3.12, cx: s * 4.25, cz: 0.1, e: 0.88 },
        ],
        8,
        { col: look.pants, m: isMetal ? bodyM : 0.04, sh: bodySh, part: shin },
      );
      addBall(faces, s * 4.25, 12.85, 0.1, 3.08, 2.45, 3.18, {
        col: look.pants,
        m: isMetal ? bodyM : 0.04,
        sh: bodySh,
        rings: 4,
        segs: 8,
        part: shin,
      });
      // Knee plates on metal armour.
      if (isMetal) {
        addBall(faces, s * 4.25, 12.9, 1.85, 2.45, 1.95, 1.55, {
          col: look.bootTop,
          m: 0.7,
          sh: 18,
          rings: 4,
          segs: 8,
          part: shin,
        });
      }
      // Boot.
      addLoft(
        faces,
        [
          { y: 0.2, rx: 2.6, rz: 4.15, cx: s * 4.28, cz: 2.35, e: 0.85 },
          { y: 1.5, rx: 2.76, rz: 3.95, cx: s * 4.26, cz: 2.2, e: 0.85 },
          { y: 3.5, rx: 2.84, rz: 3.32, cx: s * 4.24, cz: 0.95, e: 0.88 },
          { y: 5.2, rx: 3.0, rz: 3.12, cx: s * 4.24, cz: 0.35, e: 0.9 },
          { y: 6.7, rx: 2.9, rz: 3.0, cx: s * 4.24, cz: 0.2, e: 0.9 },
        ],
        8,
        { col: look.boot, m: isMetal ? 0.55 : 0.14, sh: 12, part: shin, capBottom: true },
      );
      // Boot cuff.
      addLoft(
        faces,
        [
          { y: 5.9, rx: 3.12, rz: 3.22, cx: s * 4.24, cz: 0.25, e: 0.9 },
          { y: 7.0, rx: 3.02, rz: 3.1, cx: s * 4.24, cz: 0.2, e: 0.9 },
        ],
        8,
        { col: look.bootTop, m: isMetal ? 0.65 : 0.14, sh: 12, part: shin },
      );
    }

    // Pauldrons on plate armour.
    if (isMetal) {
      for (const s of [-1, 1]) {
        addBall(faces, s * 9.7, 38.3, 0.1, 3.15, 1.7, 3.5, {
          col: [Math.min(255, hexToRgb(look.torso)[0] * 1.04), Math.min(255, hexToRgb(look.torso)[1] * 1.04), Math.min(255, hexToRgb(look.torso)[2] * 1.04)],
          m: 0.55,
          sh: 18,
          rings: 5,
          segs: 10,
          part: 'torso',
        });
      }
    }

    // Head, ears.
    addBall(faces, 0, 43.0, 0.15, 4.32, 4.64, 4.52, {
      col: SKIN,
      m: skinM,
      sh: 6,
      rings: 8,
      segs: 10,
      e: 0.94,
      part: 'head',
    });
    for (const s of [-1, 1]) {
      addBall(faces, s * 4.52, 42.6, 0.35, 0.78, 1.38, 1.0, {
        col: SKIN_DARK,
        m: skinM,
        sh: 6,
        rings: 4,
        segs: 6,
        part: 'head',
      });
    }

    // Hair.
    const hc = (mult) => [
      Math.min(255, hairRgb[0] * mult),
      Math.min(255, hairRgb[1] * mult),
      Math.min(255, hairRgb[2] * mult),
    ];
    const HAIR_YS = [38.4, 39.4, 40.4, 41.4, 42.4, 43.4, 44.2, 44.9, 45.4, 45.9, 46.5, 47.1, 47.6, 47.9];
    function hairShell(opt) {
      const rings = [];
      for (const y of opt.ys || HAIR_YS) {
        let t = (y - opt.cy) / opt.ry;
        t = Math.max(-1, Math.min(1, t));
        const f = Math.sqrt(1 - t * t);
        rings.push({ y, rx: opt.rx * f, rz: opt.rz * f, cx: opt.cx || 0, cz: opt.cz || 0 });
      }
      addLoft(faces, rings, opt.segs || 10, {
        col: hairRgb,
        m: 0.16,
        sh: 10,
        part: 'head',
        jitter: opt.jitter || 0.055,
        capTop: true,
        skip: (c, y0) => {
          if (opt.skip) return opt.skip(c, y0);
          const a = Math.abs(c);
          let minY;
          if (a < 0.72) minY = opt.front;
          else if (a < 1.35) minY = opt.side;
          else if (a < 2.15) minY = opt.side + ((opt.back - opt.side) * (a - 1.35)) / 0.8;
          else minY = opt.back;
          return y0 < minY - 0.01;
        },
      });
    }
    const baseHair = { cy: 43.1, rx: 5.04, ry: 5.16, rz: 5.24, cz: -0.15 };
    const hairOpts = (o) => Object.assign({}, baseHair, { front: 45.4, side: 43.0, back: 39.6 }, o);
    function addSideburns() {
      for (const s of [-1, 1]) {
        addBall(faces, s * 4.34, 42.75, 1.8, 0.64, 1.5, 0.85, {
          col: hc(0.97),
          m: 0.16,
          sh: 10,
          part: 'head',
          rings: 4,
          segs: 6,
        });
      }
    }
    function addFringe(drop) {
      const bumps = [
        [-3.15, 46.05, 3.42, 1.25, 0.78, 1.0, 0.95],
        [-1.25, 45.95, 3.9, 1.9, 1.05, 1.08, 1.04],
        [1.15, 45.98, 3.88, 1.75, 0.96, 1.06, 0.98],
        [3.15, 46.08, 3.4, 1.2, 0.78, 0.98, 1.02],
      ];
      for (const [bx, by, bz, rx, ry, rz, mt] of bumps) {
        addBall(faces, bx, by + (drop || 0), bz, rx, ry, rz, {
          col: hc(mt),
          m: 0.16,
          sh: 10,
          part: 'head',
          rings: 4,
          segs: 6,
        });
      }
    }
    function spike(cx0, cz0, y0, h, r, leanX, leanZ, mult) {
      addLoft(
        faces,
        [
          { y: y0, rx: r, rz: r, cx: cx0, cz: cz0, e: 0.95 },
          { y: y0 + h * 0.45, rx: r * 0.72, rz: r * 0.72, cx: cx0 + (leanX || 0) * 0.45, cz: cz0 + (leanZ || 0) * 0.45, e: 0.95 },
          { y: y0 + h, rx: 0.1, rz: 0.1, cx: cx0 + (leanX || 0), cz: cz0 + (leanZ || 0), e: 1 },
        ],
        5,
        { col: hc(mult || 1), m: 0.16, sh: 10, part: 'head' },
      );
    }
    function ballHair(cx0, cy0, cz0, rx, ry, rz, mult, rings, segs) {
      addBall(faces, cx0, cy0, cz0, rx, ry, rz, {
        col: hc(mult || 1),
        m: 0.16,
        sh: 10,
        part: 'head',
        rings: rings || 5,
        segs: segs || 7,
      });
    }

    if (style === 'bob') {
      hairShell({ cy: 43.1, rx: 5.0, ry: 4.95, rz: 5.2, cz: -0.15, front: 44.9, side: 39.6, back: 39.5 });
      addFringe(-0.55);
    } else if (style === 'long') {
      hairShell(hairOpts({ front: 45.2, side: 39.7, back: 40.4 }));
      addFringe(-0.15);
      addLoft(
        faces,
        [
          { y: 27.0, rx: 3.0, rz: 1.0, cz: -4.8 },
          { y: 30.5, rx: 4.0, rz: 1.35, cz: -5.3 },
          { y: 35.0, rx: 4.75, rz: 1.55, cz: -5.4 },
          { y: 39.5, rx: 4.85, rz: 1.65, cz: -4.7 },
          { y: 42.5, rx: 4.5, rz: 1.55, cz: -3.7 },
        ],
        8,
        { col: hairRgb, m: 0.16, sh: 10, part: 'head', jitter: 0.05, capBottom: true },
      );
      for (const s of [-1, 1]) {
        addLoft(
          faces,
          [
            { y: 32.6, rx: 0.5, rz: 0.45, cx: s * 5.5, cz: 3.1 },
            { y: 34.6, rx: 1.35, rz: 1.15, cx: s * 5.85, cz: 3.2 },
            { y: 37.4, rx: 1.6, rz: 1.35, cx: s * 5.75, cz: 2.85 },
            { y: 40.0, rx: 1.55, rz: 1.35, cx: s * 5.2, cz: 2.0 },
            { y: 42.2, rx: 1.3, rz: 1.2, cx: s * 4.65, cz: 0.75 },
          ],
          6,
          { col: hairRgb, m: 0.16, sh: 10, part: 'head', jitter: 0.05 },
        );
      }
    } else if (style === 'ponytail') {
      hairShell(hairOpts({}));
      addFringe(0);
      addSideburns();
      addLoft(
        faces,
        [
          { y: 37.4, rx: 0.55, rz: 0.5, cx: 5.5, cz: -0.4 },
          { y: 39.8, rx: 1.3, rz: 1.2, cx: 6.0, cz: -0.8 },
          { y: 42.6, rx: 1.8, rz: 1.6, cx: 5.9, cz: -1.2 },
          { y: 45.2, rx: 1.9, rz: 1.7, cx: 4.9, cz: -1.6 },
          { y: 47.0, rx: 1.6, rz: 1.5, cx: 2.9, cz: -1.8 },
          { y: 47.9, rx: 1.05, rz: 1.05, cx: 1.0, cz: -1.2 },
        ],
        7,
        { col: hairRgb, m: 0.16, sh: 10, part: 'head', jitter: 0.05 },
      );
      addBall(faces, 3.6, 47.1, -1.7, 1.35, 0.52, 1.35, {
        col: look.trim,
        m: trimM,
        sh: 12,
        part: 'head',
        rings: 4,
        segs: 7,
      });
    } else if (style === 'bun') {
      hairShell(hairOpts({}));
      addFringe(0);
      addSideburns();
      ballHair(0, 47.6, -1.5, 2.25, 1.95, 2.2, 1.02, 5, 8);
      addBall(faces, 0, 47.25, -0.95, 1.5, 0.55, 1.55, {
        col: look.trim,
        m: trimM,
        sh: 12,
        part: 'head',
        rings: 4,
        segs: 7,
      });
    } else if (style === 'spiky') {
      hairShell(hairOpts({}));
      addFringe(0.1);
      addSideburns();
      const spikes = [
        [0, 0.2, 47.0, 3.0, 1.35, 0, -0.3],
        [-2.2, 0.4, 46.6, 2.7, 1.2, -0.7, -0.2],
        [2.2, 0.4, 46.6, 2.7, 1.2, 0.7, -0.2],
        [-3.3, -1.2, 45.3, 2.4, 1.1, -0.9, -0.2],
        [3.3, -1.2, 45.3, 2.4, 1.1, 0.9, -0.2],
        [-1.3, -2.4, 45.6, 2.6, 1.2, -0.4, -0.9],
        [1.3, -2.4, 45.6, 2.6, 1.2, 0.4, -0.9],
        [0, 2.3, 46.0, 2.1, 1.1, 0, 0.6],
        [0, -2.9, 45.8, 2.4, 1.2, 0, -1.1],
      ];
      for (const [sx0, sz0, sy0, sh, sr, lx, lz] of spikes) spike(sx0, sz0, sy0, sh, sr, lx, lz);
    } else if (style === 'braids') {
      hairShell(hairOpts({}));
      addFringe(0);
      addSideburns();
      for (const s of [-1, 1]) {
        for (let k = 0; k < 5; k++) {
          const side = k % 2 ? 0.45 : -0.32;
          ballHair(s * (4.7 + side), 41.4 - k * 2.55, 1.7 + k * 0.3, 1.24, 1.6, 1.24, k % 2 ? 1.07 : 0.94, 4, 6);
        }
        addBall(faces, s * 4.7, 29.6, 3.05, 0.9, 0.62, 0.9, {
          col: look.trim,
          m: trimM,
          sh: 12,
          part: 'head',
          rings: 4,
          segs: 6,
        });
      }
    } else if (style === 'mohawk') {
      hairShell(
        hairOpts({
          skip: (c, y0) => Math.abs(Math.sin(c)) > 0.45 || y0 < 43.3,
        }),
      );
      const crest = [
        [0.55, 3.1, 46.1, 2.1, 1.1, 1.1, 0.15],
        [-0.5, 1.7, 47.0, 2.6, 1.2, -1.0, 0],
        [0.45, -0.1, 47.5, 2.9, 1.25, 0.9, -0.1],
        [-0.45, -1.9, 47.0, 2.5, 1.15, -0.9, -0.2],
        [0.35, -3.3, 46.0, 2.0, 1.05, 0.7, -0.5],
      ];
      for (const [cx0, cz0, y0, h, r, lx, lz] of crest) spike(cx0, cz0, y0, h, r, lx, lz);
    } else if (style === 'afro') {
      hairShell({ cy: 44.1, rx: 6.1, ry: 5.35, rz: 5.7, cz: -0.2, front: 44.3, side: 40.4, back: 39.4, jitter: 0.1 });
      const lumps = [
        [0, 44.1, 4.9, 2.05, 0.98, 6, 8],
        [-4.6, 45.1, 2.7, 1.95, 1.04, 5, 7],
        [4.6, 45.1, 2.7, 1.95, 0.96, 5, 7],
        [-5.3, 42.6, 1.0, 1.85, 0.97, 5, 7],
        [5.3, 42.6, 1.0, 1.85, 1.03, 5, 7],
        [-3.3, 47.4, 1.5, 1.85, 1.02, 5, 7],
        [3.3, 47.4, 1.5, 1.85, 0.95, 5, 7],
        [0, 48.5, 0.9, 1.95, 0.99, 5, 7],
        [-2.1, 42.9, 4.5, 1.85, 0.96, 5, 7],
        [2.1, 42.9, 4.5, 1.85, 1.05, 5, 7],
        [0, 45.3, 5.1, 1.75, 1.03, 5, 7],
      ];
      for (const [bx, by, bz, r, mt, rg, sg] of lumps) ballHair(bx, by, bz, r, r * 0.92, r, mt, rg, sg);
    } else if (style === 'twintails') {
      hairShell(hairOpts({}));
      addFringe(0);
      addSideburns();
      for (const s of [-1, 1]) {
        addLoft(
          faces,
          [
            { y: 32.4, rx: 0.45, rz: 0.45, cx: s * 5.7, cz: 0.9 },
            { y: 34.8, rx: 1.25, rz: 1.15, cx: s * 5.95, cz: 1.1 },
            { y: 38.0, rx: 1.55, rz: 1.35, cx: s * 6.1, cz: 0.9 },
            { y: 41.2, rx: 1.6, rz: 1.4, cx: s * 5.9, cz: 0.5 },
            { y: 44.3, rx: 1.45, rz: 1.3, cx: s * 5.4, cz: 0 },
            { y: 46.4, rx: 0.9, rz: 0.9, cx: s * 4.8, cz: -0.35 },
          ],
          7,
          { col: hairRgb, m: 0.16, sh: 10, part: 'head', jitter: 0.04 },
        );
        addBall(faces, s * 5.55, 44.7, 0.15, 1.35, 0.52, 1.4, {
          col: look.trim,
          m: trimM,
          sh: 12,
          part: 'head',
          rings: 4,
          segs: 7,
        });
      }
    } else {
      hairShell(hairOpts({}));
      if (!trader) {
        addFringe(0);
        addSideburns();
      }
    }

    // Facial hair.
    const beard = trader ? 'none' : beardStyle;
    const bcol = hc(0.93);
    const beardBall = (cx0, cy0, cz0, rx, ry, rz, col, rings, segs) =>
      addBall(faces, cx0, cy0, cz0, rx, ry, rz, {
        col: col || bcol,
        m: 0.15,
        sh: 9,
        part: 'head',
        rings: rings || 5,
        segs: segs || 7,
      });
    if (beard === 'stubble') {
      beardBall(0, 40.15, 2.1, 3.65, 2.55, 2.75, mixRgb(hexToRgb(SKIN), hairRgb, 0.42), 5, 8);
    } else if (beard === 'mutton') {
      for (const s of [-1, 1]) beardBall(s * 3.78, 40.35, 1.65, 1.55, 3.1, 2.15, null, 5, 7);
      beardBall(0, 42.15, 4.35, 2.25, 0.58, 0.68);
    } else if (beard === 'mustache') {
      beardBall(0, 42.15, 4.35, 2.3, 0.6, 0.7);
    } else if (beard === 'goatee') {
      beardBall(0, 39.55, 3.2, 1.7, 2.2, 1.65);
      beardBall(0, 42.15, 4.35, 2.25, 0.58, 0.68);
    } else if (beard === 'full' || beard === 'long' || beard === 'wizard') {
      beardBall(0, 39.3, 2.45, 3.4, 2.6, 2.7, null, 6, 8);
      for (const s of [-1, 1]) beardBall(s * 3.78, 41.2, 1.65, 1.2, 2.3, 1.65, null, 5, 7);
      beardBall(0, 42.15, 4.35, 2.25, 0.58, 0.68);
      if (beard === 'long') {
        addLoft(
          faces,
          [
            { y: 33.4, rx: 0.8, rz: 0.7, cz: 3.55 },
            { y: 35.5, rx: 1.7, rz: 1.35, cz: 3.35 },
            { y: 37.8, rx: 2.55, rz: 1.95, cz: 3.05 },
            { y: 39.8, rx: 2.8, rz: 2.1, cz: 2.65 },
          ],
          8,
          { col: bcol, m: 0.15, sh: 9, part: 'head', jitter: 0.05, capBottom: true },
        );
      } else if (beard === 'wizard') {
        addLoft(
          faces,
          [
            { y: 30.6, rx: 0.55, rz: 0.5, cz: 3.75 },
            { y: 33.0, rx: 1.4, rz: 1.05, cz: 3.55 },
            { y: 36.0, rx: 2.15, rz: 1.6, cz: 3.25 },
            { y: 38.6, rx: 2.7, rz: 2.0, cz: 2.85 },
            { y: 40.0, rx: 2.8, rz: 2.1, cz: 2.55 },
          ],
          8,
          { col: bcol, m: 0.15, sh: 9, part: 'head', jitter: 0.05, capBottom: true },
        );
      }
    }

    // Trader headband and knot.
    if (trader) {
      addLoft(
        faces,
        [
          { y: 45.0, rx: 4.5, rz: 4.75, cz: -0.1 },
          { y: 45.95, rx: 4.2, rz: 4.5, cz: -0.1 },
        ],
        10,
        { col: look.trim, m: trimM, sh: 12, part: 'head' },
      );
      for (const k of [0, 1]) {
        addLoft(
          faces,
          [
            { y: 41.5 - k * 0.4, rx: 0.55, rz: 0.5, cx: -4.4 - k * 0.8, cz: -2.7 - k * 0.4 },
            { y: 44.0, rx: 0.78, rz: 0.65, cx: -3.85 - k * 0.5, cz: -2.4 - k * 0.3 },
            { y: 45.6, rx: 0.65, rz: 0.6, cx: -3.5 - k * 0.3, cz: -2.2 - k * 0.2 },
          ],
          5,
          { col: look.trim, m: trimM, sh: 12, part: 'head' },
        );
      }
    }

    parts.look = look;
    parts.style = style;
    parts.beard = beard;
    parts.trader = trader;
    parts.isMetal = isMetal;
    parts.hairRgb = hairRgb;
    return parts;
  }


  function shadeCss(rgb, f) {
    return (
      'rgb(' +
      Math.max(0, Math.min(255, Math.round(rgb[0] * f))) +
      ',' +
      Math.max(0, Math.min(255, Math.round(rgb[1] * f))) +
      ',' +
      Math.max(0, Math.min(255, Math.round(rgb[2] * f))) +
      ')'
    );
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  // Small 2D eye, drawn on the projected face.
  function drawEye(c, ex, ey, closed) {
    c.save();
    c.translate(ex, ey);
    if (closed) {
      c.strokeStyle = '#3a2417';
      c.lineWidth = 0.34;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-0.8, 0.08);
      c.quadraticCurveTo(0, 0.34, 0.8, 0.08);
      c.stroke();
      c.restore();
      return;
    }
    c.beginPath();
    c.moveTo(-0.98, 0.06);
    c.quadraticCurveTo(0, -0.9, 0.98, 0.06);
    c.quadraticCurveTo(0, 0.82, -0.98, 0.06);
    c.fillStyle = '#f3e8d6';
    c.fill();
    c.lineWidth = 0.26;
    c.strokeStyle = '#4a2c1a';
    c.stroke();
    c.beginPath();
    c.arc(0.02, 0.03, 0.4, 0, Math.PI * 2);
    c.fillStyle = '#4f6a78';
    c.fill();
    c.beginPath();
    c.arc(0.03, 0.05, 0.21, 0, Math.PI * 2);
    c.fillStyle = '#14100c';
    c.fill();
    c.beginPath();
    c.arc(-0.07, -0.08, 0.12, 0, Math.PI * 2);
    c.fillStyle = '#fff6e0';
    c.fill();
    c.beginPath();
    c.moveTo(-1.06, 0.02);
    c.quadraticCurveTo(0, -1.02, 1.06, 0.02);
    c.lineWidth = 0.34;
    c.strokeStyle = '#3a2216';
    c.lineCap = 'round';
    c.stroke();
    c.restore();
  }

  function shieldPath(c) {
    c.beginPath();
    c.moveTo(0, -11.8);
    c.bezierCurveTo(4.4, -12.0, 7.8, -10.5, 8.5, -7.3);
    c.lineTo(8.7, -2.2);
    c.bezierCurveTo(8.4, 3.8, 4.8, 9.3, 0, 12.4);
    c.bezierCurveTo(-4.8, 9.3, -8.4, 3.8, -8.7, -2.2);
    c.lineTo(-8.5, -7.3);
    c.bezierCurveTo(-7.8, -10.5, -4.4, -12.0, 0, -11.8);
    c.closePath();
  }

  // Flat kite shield with rim, field, heraldry, sheen and rivets.
  function drawShield(c, sx, sy, sh, tilt, sc) {
    c.save();
    c.translate(sx, sy);
    c.rotate(tilt || 0);
    c.scale(sc, sc);
    c.lineJoin = 'round';
    shieldPath(c);
    const rg = c.createLinearGradient(-8, -12, 8, 12);
    rg.addColorStop(0, sh.rimLight);
    rg.addColorStop(0.45, sh.rim);
    rg.addColorStop(1, shadeCss(hexToRgb(sh.rim), 0.6));
    c.fillStyle = rg;
    c.fill();
    c.strokeStyle = 'rgba(30,20,12,.85)';
    c.lineWidth = 0.9;
    c.stroke();
    c.save();
    c.translate(0, 0.2);
    c.scale(0.845, 0.86);
    shieldPath(c);
    const fg = c.createLinearGradient(-7, -10, 7, 10);
    fg.addColorStop(0, sh.fieldLight);
    fg.addColorStop(0.5, sh.field);
    fg.addColorStop(1, sh.fieldDark);
    c.fillStyle = fg;
    c.fill();
    c.strokeStyle = 'rgba(20,12,8,.5)';
    c.lineWidth = 0.7;
    c.stroke();
    c.restore();
    c.save();
    c.translate(0, 0.2);
    c.scale(0.845, 0.86);
    shieldPath(c);
    c.clip();
    if (sh.emblem === 'wood') {
      c.strokeStyle = 'rgba(45,25,12,.55)';
      c.lineWidth = 0.55;
      for (const x of [-2.9, 0.1, 3.0]) {
        c.beginPath();
        c.moveTo(x, -13);
        c.bezierCurveTo(x + 0.5, -5, x - 0.5, 4, x, 13);
        c.stroke();
      }
      c.strokeStyle = 'rgba(255,220,170,.18)';
      c.lineWidth = 0.4;
      for (const x of [-1.4, 1.6]) {
        c.beginPath();
        c.moveTo(x, -9);
        c.lineTo(x + 0.2, 3);
        c.stroke();
      }
    } else if (sh.emblem === 'cross') {
      c.fillStyle = 'rgba(20,12,8,.35)';
      c.fillRect(-1.75, -13, 3.5, 26);
      c.fillRect(-9, -3.6, 18, 3.4);
      c.fillStyle = sh.rimLight;
      c.fillRect(-1.15, -13, 2.3, 26);
      c.fillRect(-9, -2.95, 18, 2.1);
      c.fillStyle = 'rgba(20,12,8,.22)';
      c.fillRect(0.4, -13, 0.55, 26);
      c.fillRect(-9, -2.95, 18, 0.6);
    } else if (sh.emblem === 'diamond') {
      c.fillStyle = sh.boss;
      c.beginPath();
      c.moveTo(0, -7.9);
      c.lineTo(4.6, -1.7);
      c.lineTo(0, 8.2);
      c.lineTo(-4.6, -1.7);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(20,12,8,.4)';
      c.beginPath();
      c.moveTo(0, -6.0);
      c.lineTo(3.4, -1.7);
      c.lineTo(0, 6.1);
      c.lineTo(-3.4, -1.7);
      c.closePath();
      c.fill();
      c.fillStyle = sh.fieldLight;
      c.beginPath();
      c.moveTo(0, -5.2);
      c.lineTo(2.8, -1.7);
      c.lineTo(0, 5.2);
      c.lineTo(-2.8, -1.7);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)';
      c.beginPath();
      c.moveTo(0, -5.2);
      c.lineTo(2.8, -1.7);
      c.lineTo(0, -1.4);
      c.closePath();
      c.fill();
    } else if (sh.emblem === 'eye') {
      c.fillStyle = sh.boss;
      c.beginPath();
      c.moveTo(-5.6, -1.6);
      c.quadraticCurveTo(0, -6.6, 5.6, -1.6);
      c.quadraticCurveTo(0, 3.6, -5.6, -1.6);
      c.closePath();
      c.fill();
      c.fillStyle = sh.fieldDark;
      c.beginPath();
      c.moveTo(-4.1, -1.6);
      c.quadraticCurveTo(0, -5.0, 4.1, -1.6);
      c.quadraticCurveTo(0, 2.2, -4.1, -1.6);
      c.closePath();
      c.fill();
      c.fillStyle = '#f08b36';
      c.beginPath();
      c.arc(0, -1.5, 1.7, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#2a0f0c';
      c.beginPath();
      c.ellipse(0, -1.5, 0.55, 1.5, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffe2b0';
      c.beginPath();
      c.arc(-0.55, -2.0, 0.35, 0, Math.PI * 2);
      c.fill();
    }
    const sheen = c.createLinearGradient(-8, -12, 4, 8);
    sheen.addColorStop(0, 'rgba(255,255,255,.28)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,.04)');
    sheen.addColorStop(1, 'rgba(0,0,0,.18)');
    c.fillStyle = sheen;
    c.fillRect(-10, -13, 20, 27);
    c.restore();
    if (sh.emblem === 'wood' || sh.emblem === 'cross') {
      c.beginPath();
      c.arc(0, -1.6, 1.9, 0, Math.PI * 2);
      c.fillStyle = sh.boss;
      c.fill();
      c.strokeStyle = 'rgba(30,20,10,.65)';
      c.lineWidth = 0.4;
      c.stroke();
      c.beginPath();
      c.arc(-0.6, -2.2, 0.65, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,246,210,.65)';
      c.fill();
    }
    for (const [rx, ry] of [
      [-6.6, -6.6],
      [6.6, -6.6],
      [-7.3, -1.6],
      [7.3, -1.6],
      [-4.8, 4.4],
      [4.8, 4.4],
      [-2.0, 8.6],
      [2.0, 8.6],
    ]) {
      c.beginPath();
      c.arc(rx, ry, 0.5, 0, Math.PI * 2);
      c.fillStyle = 'rgba(30,20,10,.55)';
      c.fill();
      c.beginPath();
      c.arc(rx - 0.15, ry - 0.15, 0.24, 0, Math.PI * 2);
      c.fillStyle = sh.rimLight;
      c.fill();
    }
    c.restore();
  }

  // Rotate a point around a pivot on the X axis (forward/back swing).
  function rotX(p, px, py, pz, a) {
    if (!a) return p;
    const ca = Math.cos(a),
      sa = Math.sin(a);
    const dy = p[1] - py,
      dz = p[2] - pz;
    return [p[0], py + dy * ca - dz * sa, pz + dy * sa + dz * ca];
  }
  function rotZ(p, px, py, pz, a) {
    if (!a) return p;
    const ca = Math.cos(a),
      sa = Math.sin(a);
    const dx = p[0] - px,
      dy = p[1] - py;
    return [px + dx * ca - dy * sa, py + dx * sa + dy * ca, p[2]];
  }
  const HIPS = { L: [-4.25, 23.4, 0], R: [4.25, 23.4, 0] };
  const KNEES = { L: [-4.25, 12.85, 0.1], R: [4.25, 12.85, 0.1] };
  const SHOULDERS = { L: [-9.95, 37.9, 0], R: [9.95, 37.9, 0] };
  function bonePoint(part, p, ang) {
    if (part === 'thighL') return rotX(p, HIPS.L[0], HIPS.L[1], 0, ang.legL);
    if (part === 'thighR') return rotX(p, HIPS.R[0], HIPS.R[1], 0, ang.legR);
    if (part === 'shinL')
      return rotX(rotX(p, KNEES.L[0], KNEES.L[1], KNEES.L[2], ang.kneeL), HIPS.L[0], HIPS.L[1], 0, ang.legL);
    if (part === 'shinR')
      return rotX(rotX(p, KNEES.R[0], KNEES.R[1], KNEES.R[2], ang.kneeR), HIPS.R[0], HIPS.R[1], 0, ang.legR);
    if (part === 'armL')
      return rotZ(rotX(p, SHOULDERS.L[0], SHOULDERS.L[1], 0, ang.armL), SHOULDERS.L[0], SHOULDERS.L[1], 0, ang.armLz);
    if (part === 'armR')
      return rotZ(rotX(p, SHOULDERS.R[0], SHOULDERS.R[1], 0, ang.armR), SHOULDERS.R[0], SHOULDERS.R[1], 0, ang.armRz);
    return p;
  }

  function detailedHero(c, x, y, trader, now, pose) {
    pose = pose || {};
    const look = trader ? TRADER_LOOK : ARMOR_LOOKS[pose.armor] || ARMOR_LOOKS.cloth;
    const armorKey = ARMOR_LOOKS[pose.armor] ? pose.armor : 'cloth';
    const styles = ['short', 'long', 'ponytail', 'bun', 'spiky', 'bob', 'braids', 'mohawk', 'afro', 'twintails'];
    const style = styles.includes(pose.hairStyle) ? pose.hairStyle : 'short';
    const beard = pose.beardStyle || 'none';
    const hairHex = /^#[0-9a-f]{3,6}$/i.test(pose.hairColor || '') ? pose.hairColor : '#6a4229';
    const model = getModel(trader, armorKey, style, hairHex, beard);
    const faces = model.faces;

    const phase = now / 95;
    const wv = pose.moving && !trader ? Math.sin(phase) : 0;
    const active =
      !trader &&
      pose.action &&
      ['tree', 'rock', 'fish', 'combat', 'magic'].includes(pose.action.kind) &&
      now - pose.action.at >= 0 &&
      now - pose.action.at < 450;
    const kind = active ? pose.action.kind : 'combat';
    const p = active ? (now - pose.action.at) / 450 : 0;
    const amp = kind === 'fish' ? 0.5 : kind === 'magic' ? 0.75 : kind === 'tree' ? 0.88 : kind === 'rock' ? 0.92 : 0.96;
    const raise = active ? Math.sin(p * Math.PI) : 0;
    const bob = pose.moving && !trader ? Math.abs(Math.sin(phase)) * 1.25 : trader ? 0 : Math.sin(now / 620) * 0.3;
    const ang = {
      legL: wv * 0.5,
      legR: -wv * 0.5,
      kneeL: Math.max(0, -wv) * 0.9,
      kneeR: Math.max(0, wv) * 0.9,
      armL: -wv * 0.22,
      armLz: -0.04,
      armR: wv * 0.3 + (active ? -raise * amp * 0.85 : 0),
      armRz: active ? raise * amp * 1.15 : 0,
    };

    const cx = x + 24;
    const cyBase = y + 45.4 - bob;
    const pr = (px, py, pz) => {
      const yc = py * COS_P - pz * SIN_P;
      return [cx + px * SCALE, cyBase - yc * SCALE];
    };
    // Face features follow the lifted head.
    const prF = (px, py, pz) => pr(px, py + HEAD_LIFT, pz);

    // Transform, cull, light and sort all faces.
    const out = [];
    for (const f of faces) {
      const pts = f.p;
      const n = pts.length;
      const cam = new Array(n);
      let depth = 0;
      for (let i = 0; i < n; i++) {
        let q = f.part === 'torso' || f.part === 'head' ? pts[i] : bonePoint(f.part, pts[i], ang);
        if (f.part === 'head') q = [q[0], q[1] + HEAD_LIFT, q[2]];
        const yc = q[1] * COS_P - q[2] * SIN_P;
        const zc = q[1] * SIN_P + q[2] * COS_P;
        cam[i] = [q[0], yc, zc];
        depth += zc;
      }
      depth /= n;
      const a0 = cam[0],
        a1 = cam[1],
        a2 = cam[2];
      const ux = a1[0] - a0[0],
        uy = a1[1] - a0[1],
        uz = a1[2] - a0[2];
      const vx = a2[0] - a0[0],
        vy = a2[1] - a0[1],
        vz = a2[2] - a0[2];
      let nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl;
      ny /= nl;
      nz /= nl;
      if (nz <= 0.01) continue;
      const d = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
      const metal = f.m > 0.3;
      const fac = Math.min(1.14, (metal ? 0.46 : 0.54) + (metal ? 0.82 : 0.56) * d);
      let sp = 0;
      if (f.m > 0) {
        const h = Math.max(0, nx * HALF[0] + ny * HALF[1] + nz * HALF[2]);
        sp = Math.pow(h, f.sh) * f.m + (metal ? Math.pow(h, 3) * 0.16 * f.m : 0);
        if (sp > 0.95) sp = 0.95;
      }
      const rgb = f.c;
      const css =
        'rgb(' +
        Math.min(255, Math.round(rgb[0] * fac + (255 - rgb[0]) * sp)) +
        ',' +
        Math.min(255, Math.round(rgb[1] * fac + (255 - rgb[1]) * sp)) +
        ',' +
        Math.min(255, Math.round(rgb[2] * fac + (255 - rgb[2]) * sp)) +
        ')';
      out.push({ d: depth, cam, css });
    }
    out.sort((a, b) => a.d - b.d);

    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';

    // Ground shadow.
    ellipse(c, cx, y + 45.7, 11.4, 3.1, '#0c1f1860');
    ellipse(c, cx, y + 46.0, 8.2, 1.9, '#07151066');

    for (const o of out) {
      c.beginPath();
      const p0 = o.cam[0];
      c.moveTo(cx + p0[0] * SCALE, cyBase - p0[1] * SCALE);
      for (let i = 1; i < o.cam.length; i++) {
        const q = o.cam[i];
        c.lineTo(cx + q[0] * SCALE, cyBase - q[1] * SCALE);
      }
      c.closePath();
      c.fillStyle = o.css;
      c.fill();
      c.strokeStyle = o.css;
      c.lineWidth = 0.35;
      c.stroke();
    }

    // Face.
    {
      const browRgb = mixRgb(model.hairRgb, [96, 66, 42], 0.22);
      const closed = !pose.preview && now % 4800 < 110;
      for (const s of [-1, 1]) {
        const e = prF(s * 1.86, 43.22, 4.22);
        drawEye(c, e[0], e[1], closed);
        const b1 = prF(s * 0.72, 44.52, 4.16), b2 = prF(s * 1.86, 44.74, 3.96), b3 = prF(s * 2.98, 44.7, 3.5);
        c.strokeStyle = shadeCss(browRgb, 1);
        c.lineWidth = 0.44;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(b1[0], b1[1]);
        c.quadraticCurveTo(b2[0], b2[1] - 0.18, b3[0], b3[1]);
        c.stroke();
      }
      const ckL = prF(-2.4, 42.25, 3.95), ckR = prF(2.4, 42.25, 3.95);
      ellipse(c, ckL[0], ckL[1], 0.95, 0.68, 'rgba(180,100,70,.08)');
      ellipse(c, ckR[0], ckR[1], 0.95, 0.68, 'rgba(180,100,70,.08)');
      const n1 = prF(0.45, 43.6, 4.34), n2 = prF(0.56, 42.52, 4.46), n3 = prF(0, 42.22, 4.52), n4 = prF(-0.52, 42.44, 4.42);
      c.strokeStyle = 'rgba(150,95,60,.52)';
      c.lineWidth = 0.32;
      c.beginPath();
      c.moveTo(n1[0], n1[1]);
      c.quadraticCurveTo(n1[0] + 0.4, n2[1] + 0.5, n2[0], n2[1]);
      c.quadraticCurveTo(n3[0], n3[1] + 0.4, n4[0], n4[1]);
      c.stroke();
      ellipse(c, n3[0] - 0.15, n3[1] - 0.05, 0.52, 0.22, 'rgba(110,65,40,.4)');
      if (!['full', 'long', 'wizard'].includes(model.beard)) {
        const m1 = prF(-0.95, 41.2, 4.38), m2 = prF(0, 41.06, 4.52), m3 = prF(0.95, 41.2, 4.38);
        c.strokeStyle = 'rgba(110,58,44,.9)';
        c.lineWidth = 0.34;
        c.beginPath();
        c.moveTo(m1[0], m1[1]);
        c.quadraticCurveTo(m2[0], m2[1] + 0.46, m3[0], m3[1]);
        c.stroke();
        const lp = prF(0, 40.72, 4.44);
        ellipse(c, lp[0], lp[1], 0.68, 0.2, 'rgba(170,95,72,.22)');
      }
    }

    // Belt buckle and pouch.
    {
      const trimRgb = hexToRgb(look.trim);
      const bk = pr(0, 26.5, 5.12);
      c.save();
      c.translate(bk[0], bk[1]);
      c.fillStyle = shadeCss(trimRgb, 0.92);
      rr(c, -1.45, -1.2, 2.9, 2.4, 0.55);
      c.fill();
      c.strokeStyle = 'rgba(40,25,12,.7)';
      c.lineWidth = 0.28;
      c.stroke();
      c.fillStyle = shadeCss(trimRgb, 0.55);
      rr(c, -0.85, -0.65, 1.7, 1.3, 0.3);
      c.fill();
      c.fillStyle = shadeCss(trimRgb, 1.25);
      c.fillRect(-1.2, -0.95, 0.55, 0.4);
      c.restore();
      const pc = pr(4.85, 25.8, 4.35);
      const lr = hexToRgb(look.leather);
      c.fillStyle = shadeCss(lr, 1.05);
      rr(c, pc[0] - 1.6, pc[1] - 1.8, 3.2, 3.7, 0.8);
      c.fill();
      c.strokeStyle = 'rgba(30,18,10,.65)';
      c.lineWidth = 0.3;
      c.stroke();
      c.fillStyle = shadeCss(lr, 0.8);
      rr(c, pc[0] - 1.6, pc[1] - 1.8, 3.2, 1.6, 0.7);
      c.fill();
      ellipse(c, pc[0], pc[1] - 0.35, 0.42, 0.42, shadeCss(trimRgb, 0.95));
    }

    // Armour chest details and cloth details.
    if (!trader) {
      const trimRgb = hexToRgb(look.trim);
      if (model.isMetal) {
        const acRgb = hexToRgb(look.ember || look.trim);
        const g = pr(0, 35.4, 5.5);
        c.save();
        c.translate(g[0], g[1]);
        c.beginPath();
        c.moveTo(0, -2.4);
        c.lineTo(1.8, 0);
        c.lineTo(0, 2.4);
        c.lineTo(-1.8, 0);
        c.closePath();
        c.fillStyle = shadeCss(trimRgb, 0.95);
        c.fill();
        c.strokeStyle = 'rgba(50,32,12,.75)';
        c.lineWidth = 0.3;
        c.stroke();
        c.beginPath();
        c.moveTo(0, -1.62);
        c.lineTo(1.16, 0);
        c.lineTo(0, 1.62);
        c.lineTo(-1.16, 0);
        c.closePath();
        const gr = c.createLinearGradient(-1.2, -1.9, 1.2, 1.9);
        gr.addColorStop(0, shadeCss(acRgb, 1.4));
        gr.addColorStop(1, shadeCss(acRgb, 0.72));
        c.fillStyle = gr;
        c.fill();
        c.restore();
        c.strokeStyle = 'rgba(60,40,15,.45)';
        c.lineWidth = 0.32;
        for (const s of [-1, 1]) {
          const a = pr(s * 1.4, 37.8, 5.2), b = pr(s * 4.4, 36.4, 4.85), d2 = pr(s * 5.6, 33.2, 4.4);
          c.beginPath();
          c.moveTo(a[0], a[1]);
          c.quadraticCurveTo(b[0], b[1], d2[0], d2[1]);
          c.stroke();
        }
        // Painted metal light: centre ridge, lit-side gleam, lower shadow.
        const r1 = pr(0, 39.4, 4.75), r2 = pr(0, 37.1, 5.35);
        c.strokeStyle = 'rgba(255,255,255,.32)';
        c.lineWidth = 0.62;
        c.beginPath();
        c.moveTo(r1[0], r1[1]);
        c.lineTo(r2[0], r2[1]);
        c.stroke();
        const g1 = pr(-7.6, 36.9, 4.45), g2 = pr(-8.9, 39.1, 3.7);
        c.strokeStyle = 'rgba(255,255,255,.3)';
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(g1[0], g1[1]);
        c.quadraticCurveTo((g1[0] + g2[0]) / 2 - 1.8, (g1[1] + g2[1]) / 2 - 0.2, g2[0], g2[1]);
        c.stroke();
        const sh1 = pr(-6.3, 28.0, 4.95), sh2 = pr(6.3, 28.0, 4.95);
        c.strokeStyle = 'rgba(10,20,30,.28)';
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(sh1[0], sh1[1]);
        c.quadraticCurveTo((sh1[0] + sh2[0]) / 2, sh1[1] + 0.9, sh2[0], sh2[1]);
        c.stroke();
        const rivet = (rx0, ry0, rz0) => {
          const q = pr(rx0, ry0, rz0);
          ellipse(c, q[0], q[1], 0.4, 0.4, shadeCss(trimRgb, 0.72));
          ellipse(c, q[0] - 0.1, q[1] - 0.12, 0.19, 0.19, shadeCss(trimRgb, 1.35));
        };
        for (const s of [-1, 1]) {
          rivet(s * 4.7, 39.2, 4.4);
          rivet(s * 6.5, 26.6, 4.72);
          rivet(s * 2.6, 26.5, 5.14);
        }
      } else {
        const v1 = pr(-1.7, 39.8, 4.7), v2 = pr(0, 37.65, 5.45), v3 = pr(1.7, 39.8, 4.7);
        c.beginPath();
        c.moveTo(v1[0], v1[1]);
        c.lineTo(v2[0], v2[1]);
        c.lineTo(v3[0], v3[1]);
        c.closePath();
        c.fillStyle = '#b07a52';
        c.fill();
        c.strokeStyle = shadeCss(trimRgb, 0.95);
        c.lineWidth = 0.52;
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(v1[0], v1[1]);
        c.lineTo(v2[0], v2[1]);
        c.lineTo(v3[0], v3[1]);
        c.stroke();
        // Cloth folds beside the chest.
        c.strokeStyle = armorKey === 'leather' ? 'rgba(45,25,10,.3)' : 'rgba(10,30,40,.3)';
        c.lineWidth = 0.5;
        for (const s of [-1, 1]) {
          const f1 = pr(s * 4.3, 35.0, 5.0), f2 = pr(s * 3.3, 28.6, 5.0);
          c.beginPath();
          c.moveTo(f1[0], f1[1]);
          c.quadraticCurveTo(f1[0] + s * 0.9, (f1[1] + f2[1]) / 2, f2[0], f2[1]);
          c.stroke();
        }
        c.strokeStyle = shadeCss(trimRgb, 0.86);
        c.lineWidth = 0.3;
        for (let k = 0; k < 2; k++) {
          const yy = 38.95 - k * 0.72;
          const t = (39.8 - yy) / 2.15;
          const hw = 1.7 * (1 - t) * 0.6 + 0.22;
          const a = pr(-hw, yy, 5.35 - k * 0.05), b = pr(hw, yy - 0.08, 5.35 - k * 0.05);
          const a2 = pr(hw, yy - 0.32, 5.3 - k * 0.05), b2 = pr(-hw, yy - 0.4, 5.3 - k * 0.05);
          c.beginPath();
          c.moveTo(a[0], a[1]);
          c.lineTo(b[0], b[1]);
          c.moveTo(a2[0], a2[1]);
          c.lineTo(b2[0], b2[1]);
          c.stroke();
        }
        if (armorKey === 'leather') {
          c.setLineDash([0.55, 0.45]);
          c.strokeStyle = 'rgba(60,35,18,.55)';
          c.lineWidth = 0.3;
          for (const yy of [33.6, 30.6]) {
            const a = pr(-6.5, yy, 4.75), b = pr(6.5, yy, 4.75);
            c.beginPath();
            c.moveTo(a[0], a[1]);
            c.lineTo(b[0], b[1]);
            c.stroke();
          }
          const t1 = pr(0, 37.4, 5.6), t2 = pr(0, 28.3, 5.05);
          c.beginPath();
          c.moveTo(t1[0], t1[1]);
          c.lineTo(t2[0], t2[1]);
          c.stroke();
          c.setLineDash([]);
        }
      }
    }

    // Trader apron.
    if (trader) {
      const a1 = pr(-3.15, 37.2, 5.55), a2 = pr(3.15, 37.2, 5.55), a3 = pr(3.5, 23.0, 5.05), a4 = pr(-3.5, 23.0, 5.05);
      c.beginPath();
      c.moveTo(a1[0], a1[1]);
      c.lineTo(a2[0], a2[1]);
      c.lineTo(a3[0], a3[1]);
      c.lineTo(a4[0], a4[1]);
      c.closePath();
      const ag = c.createLinearGradient(a1[0], a1[1], a3[0], a3[1]);
      ag.addColorStop(0, '#c8b694');
      ag.addColorStop(0.5, '#b3a283');
      ag.addColorStop(1, '#94846a');
      c.fillStyle = ag;
      c.fill();
      c.strokeStyle = 'rgba(60,45,25,.6)';
      c.lineWidth = 0.3;
      c.stroke();
      c.strokeStyle = '#a39174';
      c.lineWidth = 0.85;
      for (const s of [-1, 1]) {
        const t0 = pr(s * 2.7, 37.3, 5.45), t1 = pr(s * 1.85, 40.1, 4.55);
        c.beginPath();
        c.moveTo(t0[0], t0[1]);
        c.lineTo(t1[0], t1[1]);
        c.stroke();
      }
      const p1 = pr(-1.8, 31.4, 5.45), p2 = pr(1.8, 28.3, 5.2);
      c.strokeStyle = 'rgba(70,52,30,.75)';
      c.lineWidth = 0.32;
      rr(c, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], 0.5);
      c.stroke();
      const w1 = pr(-4.8, 27.0, 4.9), w2 = pr(4.8, 27.0, 4.9);
      c.strokeStyle = 'rgba(90,70,45,.8)';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(w1[0], w1[1]);
      c.lineTo(w2[0], w2[1]);
      c.stroke();
    }

    // Shield on the left arm.
    if (!trader && look.shield) {
      const anchor = bonePoint('armL', [-12.15, 26.8, 5.2], ang);
      const sp = pr(anchor[0], anchor[1], anchor[2]);
      drawShield(c, sp[0], sp[1], look.shield, -0.03 + wv * 0.035, 0.96);
    }

    // Tool or sword in the right hand.
    if (!trader) {
      const hp = bonePoint('armR', [12.05, 19.9, 2.4], ang);
      const hsp = pr(hp[0], hp[1], hp[2]);
      c.save();
      c.translate(hsp[0] + 0.4, hsp[1] + 0.4);
      c.rotate(active ? (kind === 'fish' ? -0.45 + p * 0.95 : -1.0 + p * 2.0) : 0.3);
      const sc = active ? 0.74 : 0.6;
      c.scale(sc, sc);
      Art.handTool(c, kind, pose.weapon);
      c.restore();
    }
    c.restore();
  }
  Art.person = detailedHero;
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
