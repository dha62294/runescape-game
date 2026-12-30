/*
 * Embervale detailed hero artwork.
 * Draws a taller, more detailed player model with layered armor, faces, and hair.
 * Load after characters.js. Replaces EmberArt.person.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse } = Core;
  const TRADER_LOOK = {
    tunic: '#7a6247',
    tunicLight: '#9a7e5d',
    tunicShade: '#4c3b2c',
    sleeve: '#6c563f',
    sleeveLight: '#8a7156',
    sleeveDark: '#49392b',
    pants: '#3b332b',
    pantsLight: '#544a3f',
    pantsShade: '#231e19',
    boot: '#3c2c22',
    bootLight: '#5e4734',
    bootDark: '#261a13',
    trim: '#d6b87a',
    trimDark: '#94794a',
    accent: '#f0d79f',
    leather: '#5d442b',
    shield: null,
  };
  const ARMOR_LOOKS = {
    cloth: {
      tunic: '#2a6f88',
      tunicLight: '#4695ad',
      tunicShade: '#174156',
      sleeve: '#256178',
      sleeveLight: '#3a829c',
      sleeveDark: '#133a4b',
      pants: '#3b3933',
      pantsLight: '#565348',
      pantsShade: '#23221e',
      boot: '#4b3323',
      bootLight: '#74543a',
      bootDark: '#2f1f14',
      trim: '#e6c47d',
      trimDark: '#a98645',
      accent: '#f3dfa8',
      leather: '#5b3f28',
      shield: null,
    },
    leather: {
      tunic: '#8a5a35',
      tunicLight: '#b57d4a',
      tunicShade: '#56361f',
      sleeve: '#79502f',
      sleeveLight: '#9c6b41',
      sleeveDark: '#482c19',
      pants: '#3d3831',
      pantsLight: '#595146',
      pantsShade: '#24201b',
      boot: '#462f21',
      bootLight: '#6f4d35',
      bootDark: '#2a1b12',
      trim: '#e6c388',
      trimDark: '#a3804b',
      accent: '#f1d8a7',
      leather: '#6a4429',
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
      plate: '#96a4a9',
      plateLight: '#d3dfe0',
      plateDark: '#4f5f66',
      sleeve: '#5f7078',
      sleeveLight: '#84969d',
      sleeveDark: '#36444b',
      pants: '#3b434a',
      pantsLight: '#57626a',
      pantsShade: '#252b30',
      boot: '#3f4a51',
      bootLight: '#6d7c83',
      bootDark: '#242c31',
      trim: '#cdb783',
      trimDark: '#8a7544',
      accent: '#e8f1f1',
      ember: '#eaf5f5',
      leather: '#4b3624',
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
      plate: '#b6c7d6',
      plateLight: '#f0f7fc',
      plateDark: '#4f6579',
      sleeve: '#7d91a6',
      sleeveLight: '#a9bdd1',
      sleeveDark: '#4d6074',
      pants: '#303d4c',
      pantsLight: '#4a5a6d',
      pantsShade: '#1d2732',
      boot: '#42546a',
      bootLight: '#8498ac',
      bootDark: '#2a3644',
      trim: '#d8bd76',
      trimDark: '#98803f',
      accent: '#6fa7dd',
      ember: '#a9d6f7',
      leather: '#4b3624',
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
      plate: '#8a2f29',
      plateLight: '#c9583f',
      plateDark: '#42191f',
      sleeve: '#69262a',
      sleeveLight: '#943d38',
      sleeveDark: '#3c1419',
      pants: '#2c2328',
      pantsLight: '#46373d',
      pantsShade: '#181317',
      boot: '#3e2c2b',
      bootLight: '#866249',
      bootDark: '#251a1a',
      trim: '#edbd68',
      trimDark: '#a37630',
      accent: '#f08b36',
      ember: '#ffd08a',
      leather: '#3a231a',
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
  function shadeColor(hex, amount) {
    const clean = String(hex || '#6a4229').replace('#', '');
    const n = parseInt(
      clean.length === 3
        ? clean
            .split('')
            .map((ch) => ch + ch)
            .join('')
        : clean,
      16,
    );
    const clamp = (v) => Math.max(0, Math.min(255, v));
    return `rgb(${clamp((n >> 16) + amount)},${clamp(((n >> 8) & 255) + amount)},${clamp((n & 255) + amount)})`;
  }
  function detailedHero(c, x, y, trader, now, pose = {}) {
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const walking = pose.moving && !trader;
    const bob = trader ? 0 : walking ? Math.abs(Math.sin(now / 105)) * 1.5 : Math.sin(now / 620) * 0.35;
    const step = walking ? Math.sin(now / 105) * 2.8 : 0;
    const swing = walking ? Math.sin(now / 105) * 2.4 : 0;
    const Y = (v) => y + v + bob;
    const ink = 'rgba(22,16,12,.8)';
    const inkSoft = 'rgba(22,16,12,.55)';
    const skin = '#d9a273',
      skinLight = '#f2c69a',
      skinShade = '#b67f54',
      skinDeep = '#8a5a37',
      skinLine = '#6d452c';
    const hairKey = pose.hairColor || '#6a4229';
    const hair = /^#[0-9a-f]{3,6}$/i.test(hairKey) ? hairKey : '#6a4229';
    const hairDark = shadeColor(hair, -52),
      hairMid = shadeColor(hair, -16),
      hairLight = shadeColor(hair, 40),
      hairShine = shadeColor(hair, 86);
    const styles = ['short', 'long', 'ponytail', 'bun', 'spiky', 'bob', 'braids', 'mohawk', 'afro', 'twintails'];
    const style = styles.includes(pose.hairStyle) ? pose.hairStyle : 'short';
    const look = trader ? TRADER_LOOK : ARMOR_LOOKS[pose.armor] || ARMOR_LOOKS.cloth;
    const armor = trader ? 'cloth' : ARMOR_LOOKS[pose.armor] ? pose.armor : 'cloth';
    const isPlate = !trader && (armor === 'iron' || armor === 'steel' || armor === 'antidragon');
    const active =
      !trader &&
      pose.action &&
      ['tree', 'rock', 'fish', 'combat', 'magic'].includes(pose.action.kind) &&
      now - pose.action.at >= 0 &&
      now - pose.action.at < 450;
    const kind = active ? pose.action.kind : 'combat';
    const actionP = active ? (now - pose.action.at) / 450 : 0;
    const blink = !trader && !pose.preview && now % 4800 < 100;
    const grad = (x0, y0, x1, y1, stops) => {
      const g2 = c.createLinearGradient(x0, y0, x1, y1);
      for (const [p, col] of stops) g2.addColorStop(p, col);
      return g2;
    };
    const shape = (pts, fill, stroke, lw = 0.75) => {
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
      c.closePath();
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = lw;
        c.stroke();
      }
    };
    const line = (pts, color, lw = 0.65, dash) => {
      c.strokeStyle = color;
      c.lineWidth = lw;
      if (dash) c.setLineDash(dash);
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
      c.stroke();
      if (dash) c.setLineDash([]);
    };
    const rivet = (rx, ry, r, base, light) => {
      ellipse(c, rx, ry, r, r, base);
      if (light) ellipse(c, rx - r * 0.3, ry - r * 0.3, r * 0.42, r * 0.42, light);
    };

    // Soft ground shadow.
    ellipse(c, x + 24, Y(45.9), 12.4, 3.4, '#0c1f1870');
    ellipse(c, x + 24, Y(45.6), 8.8, 2.2, '#07151066');

    // Hair mass behind the body.
    if (!trader) {
      if (style === 'long') {
        shape(
          [
            [x + 16.4, Y(4.2)],
            [x + 31.6, Y(4.2)],
            [x + 33.0, Y(10.5)],
            [x + 32.4, Y(18)],
            [x + 31.2, Y(25.4)],
            [x + 27.4, Y(27.4)],
            [x + 26.6, Y(17)],
            [x + 26.2, Y(11.8)],
            [x + 21.8, Y(11.8)],
            [x + 21.4, Y(17)],
            [x + 20.6, Y(27.4)],
            [x + 16.8, Y(25.4)],
            [x + 15.6, Y(18)],
            [x + 15.0, Y(10.5)],
          ],
          grad(x + 15, Y(4), x + 33, Y(26), [
            [0, hairDark],
            [0.35, hair],
            [0.7, hairMid],
            [1, hairDark],
          ]),
          hairDark,
          0.7,
        );
        line(
          [
            [x + 17.2, Y(8)],
            [x + 16.6, Y(16)],
            [x + 17.8, Y(24)],
          ],
          hairMid,
          0.65,
        );
        line(
          [
            [x + 30.8, Y(8)],
            [x + 31.6, Y(16)],
            [x + 30.4, Y(24)],
          ],
          hairDark,
          0.7,
        );
        line(
          [
            [x + 30.2, Y(6.4)],
            [x + 31.8, Y(13)],
            [x + 30.8, Y(21)],
          ],
          hairLight,
          0.55,
        );
      } else if (style === 'bob') {
        shape(
          [
            [x + 17.0, Y(4.4)],
            [x + 31.0, Y(4.4)],
            [x + 32.4, Y(9)],
            [x + 31.8, Y(13.8)],
            [x + 28.8, Y(15.6)],
            [x + 19.2, Y(15.6)],
            [x + 16.2, Y(13.8)],
            [x + 15.6, Y(9)],
          ],
          grad(x + 15, Y(4), x + 33, Y(15), [
            [0, hairMid],
            [0.5, hair],
            [1, hairDark],
          ]),
          hairDark,
          0.7,
        );
      } else if (style === 'afro') {
        const puffs = [
          [17.4, 8.6, 4.6],
          [19.6, 4.8, 4.8],
          [24, 3.2, 5.2],
          [28.4, 4.8, 4.8],
          [30.6, 8.6, 4.6],
          [30.4, 13.4, 4.0],
          [17.6, 13.4, 4.0],
        ];
        for (const [ox, oy, r] of puffs) ellipse(c, x + ox, Y(oy), r, r, hairDark);
        for (const [ox, oy, r] of puffs) ellipse(c, x + ox, Y(oy - 0.4), r - 0.7, r - 0.7, hair);
        for (const [ox, oy, r] of puffs.slice(0, 5))
          ellipse(c, x + ox - 0.5, Y(oy - 1.0), r * 0.45, r * 0.35, hairMid);
      } else if (style === 'ponytail') {
        shape(
          [
            [x + 28.4, Y(3.6)],
            [x + 32.8, Y(5.0)],
            [x + 36.0, Y(9.6)],
            [x + 36.2, Y(16.4)],
            [x + 34.4, Y(22.6)],
            [x + 31.4, Y(24.4)],
            [x + 30.8, Y(18.4)],
            [x + 31.4, Y(12.4)],
            [x + 30.4, Y(8.4)],
          ],
          grad(x + 29, Y(3.6), x + 36, Y(24), [
            [0, hairMid],
            [0.45, hair],
            [1, hairDark],
          ]),
          hairDark,
          0.7,
        );
        line(
          [
            [x + 32.4, Y(6.6)],
            [x + 35.0, Y(11.6)],
            [x + 34.8, Y(19.6)],
          ],
          hairLight,
          0.6,
        );
        line(
          [
            [x + 33.8, Y(11)],
            [x + 33.4, Y(17)],
            [x + 32.4, Y(22)],
          ],
          hairDark,
          0.65,
        );
        line(
          [
            [x + 35.2, Y(12.6)],
            [x + 35.2, Y(17.6)],
            [x + 34.2, Y(21.4)],
          ],
          hairMid,
          0.5,
        );
      }
    }
    // Legs: shaped trousers with jointed armor or wraps.
    const drawLeg = (lx, st, side) => {
      const ly = y + 29.7 + bob * 0.12;
      const kneeX = lx + st * 0.4,
        ankleX = lx + st * 0.6;
      const legPts = [
        [lx - 3.4, ly],
        [lx + 3.4, ly],
        [kneeX + 3.1, ly + 4.2],
        [kneeX + 2.65, ly + 8.2],
        [ankleX + 2.45, ly + 12.9],
        [ankleX - 2.45, ly + 12.9],
        [kneeX - 2.65, ly + 8.2],
        [kneeX - 3.1, ly + 4.2],
      ];
      shape(
        legPts,
        grad(lx - 3.4, ly, lx + 3.2, ly + 4.5, [
          [0, look.pantsLight],
          [0.5, look.pants],
          [1, look.pantsShade],
        ]),
        ink,
        0.75,
      );
      shape(
        [
          [lx + (side < 0 ? 1.3 : -3.0), ly + 0.5],
          [lx + (side < 0 ? 3.2 : -1.1), ly + 0.5],
          [kneeX + (side < 0 ? 2.9 : -1.3), ly + 8.1],
          [ankleX + (side < 0 ? 2.3 : -1.6), ly + 12.7],
          [ankleX + (side < 0 ? 0.7 : -2.4), ly + 12.7],
          [kneeX + (side < 0 ? 1.1 : -2.7), ly + 8.1],
        ],
        'rgba(0,0,0,.2)',
      );
      if (isPlate) {
        // Cuisse, poleyn, and greave.
        shape(
          [
            [lx - 3.2, ly + 0.9],
            [lx + 3.2, ly + 0.9],
            [kneeX + 2.85, ly + 7.1],
            [kneeX - 2.85, ly + 7.1],
          ],
          grad(lx - 3.2, ly, lx + 3.0, ly + 7, [
            [0, look.plateLight],
            [0.45, look.plate],
            [1, look.plateDark],
          ]),
          look.plateDark,
          0.7,
        );
        shape(
          [
            [lx + (side < 0 ? -2.9 : 0.8), ly + 1.3],
            [lx + (side < 0 ? -1.0 : 2.7), ly + 1.3],
            [kneeX + (side < 0 ? -0.9 : 2.4), ly + 6.7],
            [kneeX + (side < 0 ? -2.6 : 0.6), ly + 6.7],
          ],
          'rgba(255,255,255,.32)',
        );
        line(
          [
            [lx - 3.1, ly + 3.4],
            [lx + 3.1, ly + 3.2],
          ],
          look.plateDark,
          1.0,
        );
        rivet(lx + 2.6, ly + 3.3, 0.7, look.trimDark, look.trim);
        // Poleyn (knee cop).
        ellipse(c, kneeX, ly + 7.75, 2.8, 2.1, look.plateDark);
        ellipse(c, kneeX, ly + 7.65, 2.35, 1.7, look.plate);
        ellipse(c, kneeX - 0.55, ly + 7.25, 1.15, 0.72, look.plateLight);
        line(
          [
            [kneeX - 1.9, ly + 8.1],
            [kneeX, ly + 8.5],
            [kneeX + 1.9, ly + 8.1],
          ],
          look.trim,
          0.75,
        );
        // Greave.
        shape(
          [
            [kneeX - 2.65, ly + 9.4],
            [kneeX + 2.65, ly + 9.4],
            [ankleX + 2.3, ly + 12.9],
            [ankleX - 2.3, ly + 12.9],
          ],
          grad(kneeX - 2.65, ly + 9.4, kneeX + 2.4, ly + 12.9, [
            [0, look.plateLight],
            [0.45, look.plate],
            [1, look.plateDark],
          ]),
          look.plateDark,
          0.7,
        );
        shape(
          [
            [kneeX + (side < 0 ? 1.2 : -2.1), ly + 9.7],
            [kneeX + (side < 0 ? 2.3 : -1.0), ly + 9.7],
            [ankleX + (side < 0 ? 1.9 : -0.9), ly + 12.5],
            [ankleX + (side < 0 ? 0.9 : -1.9), ly + 12.5],
          ],
          'rgba(10,16,20,.28)',
        );
        line(
          [
            [kneeX, ly + 9.7],
            [ankleX, ly + 12.6],
          ],
          look.plateLight,
          0.65,
        );
        line(
          [
            [kneeX + 0.7, ly + 9.7],
            [ankleX + 0.7, ly + 12.6],
          ],
          look.plateDark,
          0.6,
        );
        line(
          [
            [kneeX - 2.3, ly + 10.2],
            [kneeX + 2.3, ly + 10.2],
          ],
          look.trim,
          0.65,
        );
        rivet(kneeX - 1.7, ly + 11.4, 0.62, look.trimDark, look.trim);
        rivet(kneeX + 1.7, ly + 11.4, 0.62, look.trimDark, look.trim);
      } else {
        // Cloth folds at hip and knee.
        c.strokeStyle = 'rgba(0,0,0,.24)';
        c.lineWidth = 0.65;
        c.beginPath();
        c.moveTo(kneeX - side * 2.0, ly + 2.8);
        c.quadraticCurveTo(kneeX - side * 0.2, ly + 3.6, kneeX + side * 1.8, ly + 3.1);
        c.moveTo(kneeX - 1.5, ly + 8.9);
        c.quadraticCurveTo(kneeX - side * 0.4, ly + 9.8, kneeX + side * 1.4, ly + 9.3);
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.1)';
        c.lineWidth = 0.55;
        c.beginPath();
        c.moveTo(kneeX - side * 1.6, ly + 3.3);
        c.quadraticCurveTo(kneeX, ly + 3.9, kneeX + side * 1.4, ly + 3.6);
        c.stroke();
        if (!trader && armor === 'leather') {
          // Leather knee patch and thigh strap.
          shape(
            [
              [kneeX - 2.3, ly + 7.4],
              [kneeX + 2.3, ly + 7.4],
              [kneeX + 2.0, ly + 9.4],
              [kneeX - 2.0, ly + 9.4],
            ],
            '#6a4429',
            '#452b18',
            0.65,
          );
          c.strokeStyle = '#d9b77b';
          c.lineWidth = 0.65;
          c.setLineDash([1.3, 1.3]);
          c.beginPath();
          c.moveTo(kneeX - 2.0, ly + 8.3);
          c.lineTo(kneeX + 2.0, ly + 8.3);
          c.stroke();
          c.setLineDash([]);
          line(
            [
              [lx - 3.2, ly + 4.4],
              [lx + 3.2, ly + 4.2],
            ],
            '#4a2d18',
            1.1,
          );
          rivet(lx - side * 2.4, ly + 4.3, 0.62, '#8a6533', '#e6c388');
        } else if (!trader) {
          // Crisscross cloth wraps from knee to ankle.
          c.strokeStyle = look.pantsLight;
          c.lineWidth = 0.8;
          c.beginPath();
          for (let i = 0; i < 3; i++) {
            const wy = ly + 9.6 + i * 1.05;
            c.moveTo(kneeX - 2.2, wy);
            c.lineTo(kneeX + 2.2, wy + 0.6);
            c.moveTo(kneeX + 2.2, wy);
            c.lineTo(kneeX - 2.2, wy + 0.6);
          }
          c.stroke();
          c.strokeStyle = 'rgba(0,0,0,.25)';
          c.lineWidth = 0.5;
          c.beginPath();
          c.moveTo(kneeX - 2.2, ly + 10.2);
          c.lineTo(kneeX + 2.2, ly + 10.8);
          c.moveTo(kneeX + 2.2, ly + 10.2);
          c.lineTo(kneeX - 2.2, ly + 10.8);
          c.stroke();
        }
      }
      // Boot with cuff, ankle strap, and toe cap.
      const bx = ankleX + side * 0.6 + st * 0.25;
      const boot = [
        [bx - 3.05, ly + 12.2],
        [bx + 3.05, ly + 12.2],
        [bx + 3.15 + side * 0.25, ly + 14.2],
        [bx + 4.85 + side * 1.0, ly + 15.6],
        [bx + 4.95 + side * 1.15, ly + 16.55],
        [bx - 3.65 + side * 0.45, ly + 16.55],
        [bx - 3.55 + side * 0.45, ly + 15.2],
      ];
      shape(
        boot,
        grad(bx - 3.2, ly + 12.2, bx + 3.4, ly + 16.5, [
          [0, look.bootLight],
          [0.45, look.boot],
          [1, look.bootDark],
        ]),
        ink,
        0.75,
      );
      shape(
        [
          [bx - 3.35, ly + 12.3],
          [bx + 3.35, ly + 12.3],
          [bx + 3.25, ly + 13.6],
          [bx - 3.25, ly + 13.6],
        ],
        grad(bx - 3.3, ly + 12.3, bx + 3.3, ly + 13.6, [
          [0, look.bootLight],
          [0.6, look.boot],
          [1, look.bootDark],
        ]),
        inkSoft,
        0.6,
      );
      line(
        [
          [bx - 3.15, ly + 12.55],
          [bx + 3.15, ly + 12.55],
        ],
        'rgba(255,255,255,.2)',
        0.5,
      );
      // Ankle strap and buckle.
      line(
        [
          [bx - 3.0, ly + 14.3],
          [bx + 3.0, ly + 14.1],
        ],
        look.leather || '#4b3624',
        1.15,
      );
      rivet(bx + side * 1.2, ly + 14.2, 0.68, look.trimDark, look.trim);
      // Sole, heel, and toe highlight.
      line(
        [
          [bx - 3.65 + side * 0.45, ly + 16.35],
          [bx + 4.9 + side * 1.1, ly + 16.35],
        ],
        '#1b1310',
        1.15,
      );
      line(
        [
          [bx - 3.5 + side * 0.45, ly + 15.9],
          [bx + 4.4 + side * 1.0, ly + 15.9],
        ],
        '#2a1d16',
        0.6,
      );
      ellipse(
        c,
        bx + side * 1.15,
        ly + 14.9,
        1.85,
        0.7,
        isPlate ? 'rgba(245,252,255,.6)' : 'rgba(255,255,255,.16)',
      );
      if (isPlate) {
        shape(
          [
            [bx - 1.6 + side * 0.5, ly + 14.6],
            [bx + 2.1 + side * 0.9, ly + 14.6],
            [bx + 3.6 + side * 1.1, ly + 15.8],
            [bx - 2.0 + side * 0.5, ly + 15.8],
          ],
          'rgba(255,255,255,.18)',
        );
        line(
          [
            [bx - 3.0 + side * 0.4, ly + 15.1],
            [bx + 3.4 + side * 0.8, ly + 15.1],
          ],
          look.trim,
          0.65,
        );
      } else {
        // Toe seam.
        line(
          [
            [bx - 2.5 + side * 0.5, ly + 14.7],
            [bx - 1.8 + side * 0.5, ly + 16.2],
          ],
          'rgba(20,12,8,.4)',
          0.55,
        );
      }
    };
    drawLeg(x + 18.95, step, -1);
    drawLeg(x + 29.05, -step, 1);
    // Torso base with soft form shading.
    const torso = [
      [x + 13.8, Y(15.6)],
      [x + 17.0, Y(14.3)],
      [x + 21.0, Y(13.9)],
      [x + 24, Y(13.7)],
      [x + 27.0, Y(13.9)],
      [x + 31.0, Y(14.3)],
      [x + 34.2, Y(15.6)],
      [x + 33.6, Y(18.4)],
      [x + 31.8, Y(22.6)],
      [x + 30.2, Y(26.2)],
      [x + 30.0, Y(30.9)],
      [x + 24, Y(31.8)],
      [x + 18.0, Y(30.9)],
      [x + 17.8, Y(26.2)],
      [x + 16.2, Y(22.6)],
      [x + 14.4, Y(18.4)],
    ];
    shape(
      torso,
      isPlate
        ? grad(x + 14, Y(14), x + 34, Y(31), [
            [0, shadeColor(look.plateDark, -14)],
            [0.5, look.plateDark],
            [1, shadeColor(look.plateDark, -26)],
          ])
        : grad(x + 14, Y(14), x + 34, Y(32), [
            [0, look.tunicLight],
            [0.45, look.tunic],
            [1, look.tunicShade],
          ]),
      ink,
      0.8,
    );
    if (!isPlate) {
      shape(
        [
          [x + 29.0, Y(15.4)],
          [x + 33.4, Y(16.4)],
          [x + 33.0, Y(20)],
          [x + 31.0, Y(28.4)],
          [x + 29.0, Y(29.4)],
          [x + 28.4, Y(21)],
        ],
        'rgba(8,12,16,.16)',
      );
      c.strokeStyle = 'rgba(255,255,255,.16)';
      c.lineWidth = 0.85;
      c.beginPath();
      c.moveTo(x + 15.2, Y(17.2));
      c.quadraticCurveTo(x + 14.8, Y(21.6), x + 16.8, Y(27));
      c.stroke();
    }

    if (isPlate) {
      // Chainmail glints near collar and waist.
      for (const [mx, my] of [
        [19.0, 16.0],
        [20.4, 16.5],
        [21.8, 16.9],
        [26.2, 16.9],
        [27.6, 16.5],
        [29.0, 16.0],
        [18.8, 29.0],
        [20.4, 29.4],
        [22.0, 29.6],
        [26.0, 29.6],
        [27.6, 29.4],
        [29.2, 29.0],
      ])
        ellipse(c, x + mx, Y(my), 0.48, 0.4, 'rgba(226,238,244,.22)');
      // Cuirass.
      const cuirass = [
        [x + 16.0, Y(16.2)],
        [x + 20.4, Y(15.2)],
        [x + 24, Y(15.0)],
        [x + 27.6, Y(15.2)],
        [x + 32.0, Y(16.2)],
        [x + 31.4, Y(19.6)],
        [x + 30.4, Y(23.4)],
        [x + 29.8, Y(27.4)],
        [x + 24, Y(28.8)],
        [x + 18.2, Y(27.4)],
        [x + 17.6, Y(23.4)],
        [x + 16.6, Y(19.6)],
      ];
      shape(
        cuirass,
        grad(x + 16, Y(15), x + 31, Y(29), [
          [0, look.plateLight],
          [0.42, look.plate],
          [1, look.plateDark],
        ]),
        look.plateDark,
        0.9,
      );
      shape(
        [
          [x + 16.8, Y(17.4)],
          [x + 22.4, Y(15.9)],
          [x + 23.4, Y(20.4)],
          [x + 17.8, Y(20.8)],
        ],
        'rgba(255,255,255,.24)',
      );
      // Pectoral contours and center keel.
      line(
        [
          [x + 23.6, Y(21.0)],
          [x + 21.0, Y(21.4)],
          [x + 18.4, Y(20.4)],
        ],
        look.plateDark,
        0.65,
      );
      line(
        [
          [x + 24.4, Y(21.0)],
          [x + 27.0, Y(21.4)],
          [x + 29.6, Y(20.4)],
        ],
        look.plateDark,
        0.65,
      );
      line(
        [
          [x + 23.55, Y(15.7)],
          [x + 23.55, Y(21.0)],
        ],
        look.accent,
        0.6,
      );
      line(
        [
          [x + 24.45, Y(15.7)],
          [x + 24.45, Y(21.0)],
        ],
        look.plateDark,
        0.55,
      );
      // Gilded neckline.
      line(
        [
          [x + 19.4, Y(15.6)],
          [x + 21.4, Y(16.8)],
          [x + 24, Y(17.3)],
          [x + 26.6, Y(16.8)],
          [x + 28.6, Y(15.6)],
        ],
        look.trimDark,
        1.9,
      );
      line(
        [
          [x + 19.6, Y(15.55)],
          [x + 21.5, Y(16.65)],
          [x + 24, Y(17.15)],
          [x + 26.5, Y(16.65)],
          [x + 28.4, Y(15.55)],
        ],
        look.trim,
        1.1,
      );
      line(
        [
          [x + 20.0, Y(15.45)],
          [x + 21.7, Y(16.35)],
          [x + 24, Y(16.8)],
        ],
        'rgba(255,246,214,.55)',
        0.45,
      );
      rivet(x + 17.2, Y(21.9), 0.82, look.trimDark, look.trim);
      rivet(x + 30.8, Y(21.9), 0.82, look.trimDark, look.trim);
      rivet(x + 17.8, Y(25.0), 0.7, look.trimDark, look.trim);
      rivet(x + 30.2, Y(25.0), 0.7, look.trimDark, look.trim);
      // Overlapping abdominal lames.
      for (let i = 0; i < 3; i++) {
        const l0 = 22.0 + i * 1.95;
        shape(
          [
            [x + 18.4, Y(l0)],
            [x + 24, Y(l0 + 1.15)],
            [x + 29.6, Y(l0)],
            [x + 30.0, Y(l0 + 1.0)],
            [x + 29.2, Y(l0 + 2.0)],
            [x + 24, Y(l0 + 3.0)],
            [x + 18.8, Y(l0 + 2.0)],
            [x + 18.0, Y(l0 + 1.0)],
          ],
          grad(x + 18, Y(l0), x + 30, Y(l0 + 3), [
            [0, look.plateLight],
            [0.5, look.plate],
            [1, look.plateDark],
          ]),
          look.plateDark,
          0.55,
        );
        line(
          [
            [x + 18.7, Y(l0 + 2.0)],
            [x + 24, Y(l0 + 3.0)],
            [x + 29.3, Y(l0 + 2.0)],
          ],
          'rgba(10,14,18,.35)',
          0.6,
        );
        line(
          [
            [x + 19.2, Y(l0 + 0.35)],
            [x + 24, Y(l0 + 1.45)],
            [x + 28.8, Y(l0 + 0.35)],
          ],
          'rgba(255,255,255,.35)',
          0.5,
        );
      }
      if (armor === 'steel') {
        // Blue enamel lozenge with gold border.
        shape(
          [
            [x + 24, Y(18.2)],
            [x + 27.5, Y(21.4)],
            [x + 24, Y(25.2)],
            [x + 20.5, Y(21.4)],
          ],
          look.trim,
          look.trimDark,
          0.65,
        );
        shape(
          [
            [x + 24, Y(19.2)],
            [x + 26.5, Y(21.4)],
            [x + 24, Y(24.0)],
            [x + 21.5, Y(21.4)],
          ],
          grad(x + 21.5, Y(19.2), x + 26.5, Y(24), [
            [0, '#7fb4e2'],
            [0.5, '#3f6a9a'],
            [1, '#23466b'],
          ]),
          '#1d3a57',
          0.5,
        );
        line(
          [
            [x + 24, Y(19.4)],
            [x + 24, Y(23.8)],
          ],
          'rgba(180,220,250,.45)',
          0.5,
        );
        ellipse(c, x + 23.2, Y(20.9), 0.85, 1.15, 'rgba(255,255,255,.55)');
      } else if (armor === 'antidragon') {
        // Gold dragon ribs over crimson plate.
        for (let i = 0; i < 5; i++) {
          const dy = 17.3 + i * 1.85,
            hh = 5.1 - i * 0.28;
          line(
            [
              [x + 24 - hh, Y(dy)],
              [x + 24, Y(dy + 1.65)],
              [x + 24 + hh, Y(dy)],
            ],
            look.trimDark,
            1.25,
          );
          line(
            [
              [x + 24 - hh + 0.25, Y(dy - 0.05)],
              [x + 24, Y(dy + 1.5)],
              [x + 24 + hh - 0.25, Y(dy - 0.05)],
            ],
            look.trim,
            0.75,
          );
        }
        // Ember gem.
        const glow = c.createRadialGradient(x + 24, Y(21.4), 0.4, x + 24, Y(21.4), 4.4);
        glow.addColorStop(0, 'rgba(255,190,110,.85)');
        glow.addColorStop(0.5, 'rgba(240,139,54,.35)');
        glow.addColorStop(1, 'rgba(240,139,54,0)');
        ellipse(c, x + 24, Y(21.4), 4.4, 4.4, glow);
        shape(
          [
            [x + 24, Y(19.1)],
            [x + 26.4, Y(21.4)],
            [x + 24, Y(24.4)],
            [x + 21.6, Y(21.4)],
          ],
          look.trim,
          '#6d4519',
          0.65,
        );
        shape(
          [
            [x + 24, Y(20.1)],
            [x + 25.5, Y(21.4)],
            [x + 24, Y(23.1)],
            [x + 22.5, Y(21.4)],
          ],
          '#f08b36',
        );
        ellipse(c, x + 23.4, Y(21.0), 0.6, 0.95, 'rgba(255,240,200,.8)');
      } else {
        // Hammered iron texture.
        for (const [sx, sy] of [
          [18.4, 18.4],
          [20.2, 17.6],
          [27.4, 17.8],
          [29.2, 18.8],
          [19.4, 21.8],
          [28.6, 22.4],
          [21.2, 25.2],
          [26.8, 25.6],
          [22.4, 19.8],
          [25.8, 20.2],
        ]) {
          ellipse(c, x + sx, Y(sy), 0.55, 0.42, 'rgba(255,255,255,.26)');
          ellipse(c, x + sx + 0.5, Y(sy + 0.5), 0.5, 0.36, 'rgba(20,28,32,.22)');
        }
        line(
          [
            [x + 24, Y(17.6)],
            [x + 24, Y(20.8)],
          ],
          look.accent,
          0.65,
        );
      }
      // Hip tassets.
      for (const i of [-1, 0, 1]) {
        const fx = x + 24 + i * 5.1,
          fy = Y(29.5);
        shape(
          [
            [fx - 2.9, fy],
            [fx + 2.9, fy],
            [fx + 3.1, Y(32.2)],
            [fx, Y(33.5 - Math.abs(i) * 0.4)],
            [fx - 3.1, Y(32.2)],
          ],
          grad(fx - 3, fy, fx + 3, Y(33.5), [
            [0, look.plateLight],
            [0.5, look.plate],
            [1, look.plateDark],
          ]),
          look.plateDark,
          0.6,
        );
        line(
          [
            [fx - 2.6, Y(31.8)],
            [fx, Y(32.9 - Math.abs(i) * 0.4)],
            [fx + 2.6, Y(31.8)],
          ],
          look.trim,
          0.65,
        );
        rivet(fx, Y(30.4), 0.62, look.trimDark, look.trim);
      }
    } else if (!trader && armor === 'leather') {
      // Quilted leather vest with diagonal strap and side lacing.
      const vest = [
        [x + 15.4, Y(15.9)],
        [x + 19.6, Y(14.6)],
        [x + 24, Y(14.4)],
        [x + 28.4, Y(14.6)],
        [x + 32.6, Y(15.9)],
        [x + 31.6, Y(19.2)],
        [x + 30.4, Y(23.2)],
        [x + 29.6, Y(28.6)],
        [x + 24, Y(29.8)],
        [x + 18.4, Y(28.6)],
        [x + 17.6, Y(23.2)],
        [x + 16.4, Y(19.2)],
      ];
      shape(
        vest,
        grad(x + 15, Y(14.5), x + 31, Y(29.5), [
          [0, '#b57d4a'],
          [0.5, '#8a5a35'],
          [1, '#5c3a21'],
        ]),
        '#4a2d18',
        0.8,
      );
      shape(
        [
          [x + 24, Y(14.4)],
          [x + 28.4, Y(14.6)],
          [x + 32.6, Y(15.9)],
          [x + 31.6, Y(19.2)],
          [x + 30.4, Y(23.2)],
          [x + 29.6, Y(28.6)],
          [x + 24, Y(29.8)],
        ],
        'rgba(40,22,10,.2)',
      );
      for (const qy of [18.8, 21.9, 25.0]) {
        c.strokeStyle = '#4e301b';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(x + 16.8, Y(qy + 0.6));
        c.quadraticCurveTo(x + 24, Y(qy + 1.4), x + 31.2, Y(qy + 0.6));
        c.stroke();
        c.strokeStyle = '#d9b77b';
        c.lineWidth = 0.65;
        c.setLineDash([1.5, 1.4]);
        c.beginPath();
        c.moveTo(x + 17.2, Y(qy + 1.25));
        c.quadraticCurveTo(x + 24, Y(qy + 2.05), x + 30.8, Y(qy + 1.25));
        c.stroke();
        c.setLineDash([]);
        c.strokeStyle = 'rgba(255,255,255,.15)';
        c.lineWidth = 0.5;
        c.beginPath();
        c.moveTo(x + 17.4, Y(qy - 0.3));
        c.quadraticCurveTo(x + 24, Y(qy + 0.5), x + 30.6, Y(qy - 0.3));
        c.stroke();
      }
      shape(
        [
          [x + 19.0, Y(14.8)],
          [x + 21.6, Y(14.6)],
          [x + 31.0, Y(28.2)],
          [x + 28.4, Y(28.6)],
        ],
        '#5b3a22',
        '#3a2313',
        0.6,
      );
      line(
        [
          [x + 19.5, Y(15.2)],
          [x + 28.8, Y(28.0)],
        ],
        '#d9b77b',
        0.6,
        [1.6, 1.5],
      );
      shape(
        [
          [x + 23.9, Y(20.5)],
          [x + 25.7, Y(20.4)],
          [x + 25.9, Y(22.3)],
          [x + 24.0, Y(22.4)],
        ],
        '#4a2d18',
        '#2e1c0f',
        0.55,
      );
      rivet(x + 24.85, Y(21.4), 0.7, '#8a6533', '#e6c388');
      // Raised leather collar.
      shape(
        [
          [x + 19.8, Y(15.0)],
          [x + 24, Y(16.6)],
          [x + 28.2, Y(15.0)],
          [x + 27.2, Y(14.0)],
          [x + 24, Y(14.8)],
          [x + 20.8, Y(14.0)],
        ],
        '#6a4429',
        '#3a2313',
        0.65,
      );
      for (const lx2 of [17.6, 30.4]) {
        c.strokeStyle = '#d9b77b';
        c.lineWidth = 0.65;
        c.beginPath();
        for (const dy of [18.4, 19.8, 21.2, 22.6, 24.0]) {
          c.moveTo(x + lx2 - 0.9, Y(dy));
          c.lineTo(x + lx2 + 0.9, Y(dy + 0.8));
          c.moveTo(x + lx2 + 0.9, Y(dy));
          c.lineTo(x + lx2 - 0.9, Y(dy + 0.8));
        }
        c.stroke();
      }
    } else {
      // Soft V-neck tunic with linen undershirt and lacing.
      shape(
        [
          [x + 19.9, Y(14.7)],
          [x + 28.1, Y(14.7)],
          [x + 24, Y(20.4)],
        ],
        look.trim,
        look.trimDark,
        0.6,
      );
      shape(
        [
          [x + 20.9, Y(15.0)],
          [x + 27.1, Y(15.0)],
          [x + 24, Y(19.0)],
        ],
        '#e6dbc4',
      );
      shape(
        [
          [x + 22.6, Y(15.0)],
          [x + 27.1, Y(15.0)],
          [x + 24, Y(19.0)],
        ],
        '#c9b99a',
      );
      line(
        [
          [x + 24, Y(19.2)],
          [x + 24, Y(28.4)],
        ],
        look.tunicShade,
        0.8,
      );
      c.strokeStyle = look.accent;
      c.lineWidth = 0.6;
      c.beginPath();
      for (const ly2 of [19.4, 20.7, 22.0]) {
        c.moveTo(x + 22.8, Y(ly2));
        c.lineTo(x + 25.2, Y(ly2 + 0.8));
        c.moveTo(x + 25.2, Y(ly2));
        c.lineTo(x + 22.8, Y(ly2 + 0.8));
      }
      c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.16)';
      c.lineWidth = 0.65;
      c.beginPath();
      c.moveTo(x + 19.0, Y(22.2));
      c.quadraticCurveTo(x + 18.4, Y(25.2), x + 19.6, Y(28.2));
      c.moveTo(x + 29.0, Y(22.2));
      c.quadraticCurveTo(x + 29.6, Y(25.2), x + 28.4, Y(28.2));
      c.moveTo(x + 21.6, Y(24.6));
      c.quadraticCurveTo(x + 21.4, Y(26.4), x + 22.0, Y(27.8));
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.14)';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(x + 18.8, Y(22.2));
      c.quadraticCurveTo(x + 18.2, Y(25.2), x + 19.4, Y(28.2));
      c.stroke();
      line(
        [
          [x + 18.2, Y(30.2)],
          [x + 24, Y(31.0)],
          [x + 29.8, Y(30.2)],
        ],
        look.trim,
        1.1,
      );
      line(
        [
          [x + 18.2, Y(30.9)],
          [x + 24, Y(31.7)],
          [x + 29.8, Y(30.9)],
        ],
        look.trimDark,
        0.6,
        [1.4, 1.4],
      );
      if (trader) {
        // Canvas apron with neck straps, pocket, and wear marks.
        shape(
          [
            [x + 19.2, Y(16.8)],
            [x + 28.8, Y(16.8)],
            [x + 30.2, Y(30.4)],
            [x + 24, Y(31.5)],
            [x + 17.8, Y(30.4)],
          ],
          grad(x + 18, Y(16.8), x + 30, Y(31.5), [
            [0, '#d8c8a0'],
            [0.5, '#b9a67d'],
            [1, '#8f7c59'],
          ]),
          '#5c4a33',
          0.7,
        );
        line(
          [
            [x + 19.8, Y(17.0)],
            [x + 24.6, Y(13.8)],
          ],
          '#8a6f4c',
          1.1,
        );
        line(
          [
            [x + 28.2, Y(17.0)],
            [x + 23.4, Y(13.8)],
          ],
          '#8a6f4c',
          1.1,
        );
        shape(
          [
            [x + 22.0, Y(23.4)],
            [x + 27.6, Y(23.4)],
            [x + 27.5, Y(27.2)],
            [x + 24.8, Y(27.6)],
            [x + 22.1, Y(27.2)],
          ],
          '#c7b48a',
          '#6f5c40',
          0.6,
        );
        line(
          [
            [x + 22.4, Y(23.9)],
            [x + 27.2, Y(23.9)],
          ],
          '#8a7451',
          0.55,
          [1.3, 1.3],
        );
        line(
          [
            [x + 24.8, Y(24.4)],
            [x + 24.8, Y(27.2)],
          ],
          '#8a7451',
          0.5,
        );
        line(
          [
            [x + 20.4, Y(20.4)],
            [x + 19.8, Y(26.4)],
            [x + 20.6, Y(30.0)],
          ],
          'rgba(70,52,30,.25)',
          0.9,
        );
        line(
          [
            [x + 28.2, Y(19.4)],
            [x + 28.8, Y(25.6)],
            [x + 28.2, Y(29.8)],
          ],
          'rgba(255,250,235,.25)',
          0.8,
        );
        ellipse(c, x + 21.4, Y(22.2), 1.4, 0.7, 'rgba(90,65,35,.14)');
        ellipse(c, x + 27.0, Y(29.2), 1.1, 0.5, 'rgba(90,65,35,.12)');
      }
    }
    // Belt with buckle and hip pouch.
    if (isPlate) {
      shape(
        [
          [x + 17.8, Y(29.4)],
          [x + 24, Y(30.0)],
          [x + 30.2, Y(29.4)],
          [x + 30.2, Y(31.4)],
          [x + 24, Y(32.0)],
          [x + 17.8, Y(31.4)],
        ],
        grad(x + 17.8, Y(29.4), x + 30.2, Y(32), [
          [0, '#5b3f28'],
          [1, '#2f1f14'],
        ]),
        '#1f140d',
        0.65,
      );
      shape(
        [
          [x + 22.4, Y(29.2)],
          [x + 25.6, Y(29.2)],
          [x + 25.8, Y(32.0)],
          [x + 22.2, Y(32.0)],
        ],
        grad(x + 22.2, Y(29.2), x + 25.8, Y(32), [
          [0, look.trim],
          [0.6, look.trimDark],
          [1, '#5f4a24'],
        ]),
        '#6f5226',
        0.6,
      );
      shape(
        [
          [x + 23.3, Y(29.9)],
          [x + 24.7, Y(29.9)],
          [x + 24.8, Y(31.3)],
          [x + 23.2, Y(31.3)],
        ],
        '#2f1f14',
      );
      ellipse(c, x + 23.5, Y(29.8), 0.55, 0.4, 'rgba(255,245,210,.8)');
    } else {
      const bl = look.leather || '#5b3f28';
      shape(
        [
          [x + 16.6, Y(29.2)],
          [x + 24, Y(29.8)],
          [x + 31.4, Y(29.2)],
          [x + 31.3, Y(31.8)],
          [x + 24, Y(32.4)],
          [x + 16.7, Y(31.8)],
        ],
        grad(x + 16.6, Y(29.2), x + 31.4, Y(32.4), [
          [0, shadeColor(bl, 26)],
          [0.5, bl],
          [1, shadeColor(bl, -20)],
        ]),
        '#1f140d',
        0.65,
      );
      line(
        [
          [x + 17.3, Y(29.9)],
          [x + 24, Y(30.5)],
          [x + 30.7, Y(29.9)],
        ],
        'rgba(255,255,255,.18)',
        0.55,
      );
      // Belt holes.
      for (const hx of [20.0, 20.9, 27.1, 28.0]) ellipse(c, x + hx, Y(30.8), 0.42, 0.34, 'rgba(15,9,6,.65)');
      // Buckle.
      shape(
        [
          [x + 22.4, Y(29.0)],
          [x + 25.6, Y(29.0)],
          [x + 25.8, Y(31.9)],
          [x + 22.2, Y(31.9)],
        ],
        grad(x + 22.2, Y(29.0), x + 25.8, Y(31.9), [
          [0, look.trim],
          [0.55, look.trimDark],
          [1, '#5f4a24'],
        ]),
        '#6f5226',
        0.6,
      );
      shape(
        [
          [x + 23.3, Y(29.7)],
          [x + 24.7, Y(29.7)],
          [x + 24.8, Y(31.2)],
          [x + 23.2, Y(31.2)],
        ],
        '#3b2a1b',
      );
      ellipse(c, x + 23.5, Y(29.6), 0.55, 0.4, 'rgba(255,245,210,.8)');
      // Hip pouch on the right.
      const pg = [
        [x + 28.3, Y(29.8)],
        [x + 32.2, Y(29.7)],
        [x + 32.5, Y(33.2)],
        [x + 30.3, Y(33.8)],
        [x + 28.1, Y(33.2)],
      ];
      shape(
        pg,
        grad(x + 28.1, Y(29.7), x + 32.5, Y(33.8), [
          [0, shadeColor(bl, 30)],
          [1, shadeColor(bl, -14)],
        ]),
        ink,
        0.65,
      );
      shape(
        [
          [x + 28.2, Y(29.8)],
          [x + 32.2, Y(29.7)],
          [x + 32.1, Y(31.2)],
          [x + 30.2, Y(31.9)],
          [x + 28.2, Y(31.2)],
        ],
        shadeColor(bl, 12),
        '#2a1b10',
        0.55,
      );
      rivet(x + 30.2, Y(31.0), 0.62, look.trimDark, look.trim);
      line(
        [
          [x + 28.6, Y(32.2)],
          [x + 30.2, Y(32.9)],
          [x + 31.8, Y(32.2)],
        ],
        'rgba(255,255,255,.14)',
        0.5,
      );
    }
    // Jointed arms with layered guards and detailed hands.
    for (const side of [-1, 1]) {
      const sw = side * swing;
      const shX = x + 24 + side * 10.3 + sw * 0.3;
      const shY = Y(15.8);
      const elX = shX + side * 0.4 + sw * 0.2;
      const elY = shY + 8.5;
      const wrX = shX + side * 0.15 + sw * 0.65;
      const wrY = shY + 16.0;
      const upper = [
        [shX - 2.75, shY],
        [shX + 2.75, shY],
        [elX + 2.55, elY - 1.8],
        [elX + 2.4, elY + 0.2],
        [elX - 2.4, elY + 0.2],
        [elX - 2.55, elY - 1.8],
      ];
      const fore = [
        [elX - 2.35, elY - 0.4],
        [elX + 2.35, elY - 0.4],
        [wrX + 2.0, wrY - 2.2],
        [wrX + 1.9, wrY],
        [wrX - 1.9, wrY],
        [wrX - 2.0, wrY - 2.2],
      ];
      shape(
        upper,
        isPlate
          ? grad(shX - 2.7, shY, shX + 2.7, elY, [
              [0, look.plateLight],
              [0.5, look.plate],
              [1, look.plateDark],
            ])
          : grad(shX - 2.7, shY, shX + 2.7, elY, [
              [0, look.sleeveLight],
              [0.5, look.sleeve],
              [1, look.sleeveDark],
            ]),
        isPlate ? look.plateDark : ink,
        0.75,
      );
      if (isPlate) {
        line(
          [
            [shX + side * 0.9, shY + 1.8],
            [elX + side * 0.8, elY - 1.4],
          ],
          look.plateLight,
          0.7,
        );
        line(
          [
            [shX - side * 1.4, shY + 1.8],
            [elX - side * 1.3, elY - 1.2],
          ],
          look.plateDark,
          0.55,
        );
      } else {
        line(
          [
            [shX + side * 1.4, shY + 1.2],
            [elX + side * 1.2, elY - 2.4],
          ],
          'rgba(255,255,255,.16)',
          0.7,
        );
        c.strokeStyle = 'rgba(0,0,0,.2)';
        c.lineWidth = 0.6;
        c.beginPath();
        c.moveTo(shX - side * 2.0, shY + 5.6);
        c.quadraticCurveTo(shX, shY + 6.6, shX + side * 2.0, shY + 5.4);
        c.stroke();
      }
      // Elbow cop or cloth crease.
      if (isPlate) {
        ellipse(c, elX + side * 0.35, elY + 0.05, 2.55, 2.1, look.plateDark);
        ellipse(c, elX + side * 0.35, elY, 2.1, 1.65, look.plate);
        ellipse(c, elX + side * 0.35 - 0.5, elY - 0.4, 0.95, 0.62, look.plateLight);
        line(
          [
            [elX - 1.6 + side * 0.35, elY + 1.0],
            [elX + side * 0.35, elY + 1.45],
            [elX + 1.6 + side * 0.35, elY + 1.0],
          ],
          look.trim,
          0.65,
        );
      } else {
        c.strokeStyle = 'rgba(0,0,0,.22)';
        c.lineWidth = 0.65;
        c.beginPath();
        c.moveTo(elX - 1.7, elY - 0.6);
        c.quadraticCurveTo(elX, elY + 0.4, elX + 1.7, elY - 0.7);
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.12)';
        c.lineWidth = 0.55;
        c.beginPath();
        c.moveTo(elX - 1.4, elY - 1.1);
        c.quadraticCurveTo(elX, elY - 0.3, elX + 1.4, elY - 1.2);
        c.stroke();
      }
      // Forearm: vambrace, bracer, or cuff.
      if (isPlate) {
        shape(
          fore,
          grad(elX - 2.3, elY, wrX + 2, wrY, [
            [0, look.plateLight],
            [0.45, look.plate],
            [1, look.plateDark],
          ]),
          look.plateDark,
          0.75,
        );
        line(
          [
            [elX + side * 0.9, elY + 1.2],
            [wrX + side * 0.8, wrY - 1.2],
          ],
          look.plateLight,
          0.7,
        );
        line(
          [
            [elX - side * 1.3, elY + 1.0],
            [wrX - side * 1.2, wrY - 1.0],
          ],
          look.plateDark,
          0.55,
        );
        line(
          [
            [elX - 2.3, elY + 1.8],
            [elX + 2.2, elY + 1.6],
          ],
          look.trim,
          0.8,
        );
        line(
          [
            [wrX - 1.95, wrY - 1.2],
            [wrX + 1.95, wrY - 1.2],
          ],
          look.trim,
          0.9,
        );
        rivet(elX + side * 1.2, elY + 4.2, 0.6, look.trimDark, look.trim);
        rivet(wrX - side * 0.8, wrY - 3.2, 0.6, look.trimDark, look.trim);
      } else if (!trader && armor === 'leather') {
        shape(
          fore,
          grad(elX - 2.3, elY, wrX + 2, wrY, [
            [0, '#8a5f3a'],
            [0.5, '#6f492c'],
            [1, '#452b18'],
          ]),
          '#2e1c0f',
          0.75,
        );
        line(
          [
            [elX - 2.2, elY + 2.4],
            [wrX + 1.9, wrY - 2.4],
          ],
          '#d9b77b',
          0.65,
          [1.5, 1.4],
        );
        line(
          [
            [elX - 2.2, elY + 4.2],
            [wrX + 1.9, wrY - 0.4],
          ],
          '#d9b77b',
          0.65,
          [1.5, 1.4],
        );
        line(
          [
            [elX - 2.2, elY + 3.0],
            [wrX + 1.9, wrY - 1.4],
          ],
          '#4a2d18',
          1.1,
        );
        rivet((elX + wrX) / 2 + side * 1.2, (elY + wrY) / 2 + 0.4, 0.65, '#8a6533', '#e6c388');
        line(
          [
            [wrX - 1.9, wrY - 0.8],
            [wrX + 1.9, wrY - 0.8],
          ],
          '#3a2313',
          1.0,
        );
      } else {
        shape(
          fore,
          grad(elX - 2.3, elY, wrX + 2, wrY, [
            [0, look.sleeveLight],
            [0.5, look.sleeve],
            [1, look.sleeveDark],
          ]),
          ink,
          0.75,
        );
        line(
          [
            [elX + side * 1.2, elY + 1.0],
            [wrX + side * 1.0, wrY - 1.8],
          ],
          'rgba(255,255,255,.16)',
          0.65,
        );
        shape(
          [
            [wrX - 2.0, wrY - 1.5],
            [wrX + 2.0, wrY - 1.5],
            [wrX + 1.95, wrY + 0.1],
            [wrX - 1.95, wrY + 0.1],
          ],
          look.trim,
          look.trimDark,
          0.55,
        );
        line(
          [
            [wrX - 1.8, wrY - 1.25],
            [wrX + 1.8, wrY - 1.25],
          ],
          'rgba(255,246,214,.55)',
          0.45,
        );
      }
      // Hand with thumb, knuckles, or gauntlet plates.
      const hx = wrX + side * 0.35 + sw * 0.08,
        hy = wrY + 0.45;
      c.fillStyle = isPlate
        ? grad(hx - 2.3, hy, hx + 2.4, hy + 5.6, [
            [0, look.plateLight],
            [0.5, look.plate],
            [1, look.plateDark],
          ])
        : grad(hx - 2.3, hy, hx + 2.4, hy + 5.6, [
            [0, skinLight],
            [0.45, skin],
            [1, skinShade],
          ]);
      c.beginPath();
      c.moveTo(hx - 2.35, hy + 0.4);
      c.quadraticCurveTo(hx, hy - 0.75, hx + 2.35, hy + 0.4);
      c.lineTo(hx + 2.55, hy + 3.0);
      c.quadraticCurveTo(hx + 2.1, hy + 5.4, hx + 0.3, hy + 5.7);
      c.quadraticCurveTo(hx - 2.2, hy + 5.3, hx - 2.5, hy + 2.9);
      c.closePath();
      c.fill();
      c.strokeStyle = isPlate ? look.plateDark : inkSoft;
      c.lineWidth = 0.72;
      c.stroke();
      if (isPlate) {
        shape(
          [
            [hx - 2.6, hy - 0.2],
            [hx + 2.6, hy - 0.2],
            [hx + 2.5, hy + 1.5],
            [hx - 2.5, hy + 1.5],
          ],
          grad(hx - 2.6, hy, hx + 2.6, hy + 1.5, [
            [0, look.plateLight],
            [0.5, look.plate],
            [1, look.plateDark],
          ]),
          look.plateDark,
          0.65,
        );
        line(
          [
            [hx - 2.3, hy + 0.95],
            [hx + 2.3, hy + 0.95],
          ],
          look.trim,
          0.7,
        );
        line(
          [
            [hx - 0.7, hy + 1.8],
            [hx - 0.6, hy + 5.2],
          ],
          look.plateDark,
          0.6,
        );
        line(
          [
            [hx + 0.8, hy + 1.8],
            [hx + 0.85, hy + 5.0],
          ],
          look.plateDark,
          0.6,
        );
        line(
          [
            [hx - 0.6, hy + 3.4],
            [hx + 0.8, hy + 3.4],
          ],
          'rgba(10,16,20,.35)',
          0.5,
        );
        ellipse(c, hx - side * 1.9, hy + 2.4, 1.2, 1.85, look.plateDark);
        ellipse(c, hx - side * 1.85, hy + 2.25, 0.85, 1.4, look.plate);
        ellipse(c, hx + (side < 0 ? -0.9 : 0.9), hy + 2.0, 1.0, 1.35, 'rgba(255,255,255,.35)');
      } else {
        ellipse(c, hx - side * 2.3, hy + 2.5, 1.2, 1.85, skinShade);
        ellipse(c, hx - side * 2.2, hy + 2.3, 0.82, 1.35, skin);
        ellipse(c, hx - side * 2.15, hy + 1.85, 0.5, 0.55, 'rgba(255,238,214,.45)');
        c.strokeStyle = 'rgba(118,74,48,.75)';
        c.lineWidth = 0.58;
        c.beginPath();
        c.moveTo(hx - side * 0.5, hy + 3.3);
        c.lineTo(hx - side * 0.45, hy + 5.2);
        c.moveTo(hx + side * 0.85, hy + 3.1);
        c.lineTo(hx + side * 0.85, hy + 4.95);
        c.stroke();
        line(
          [
            [hx - 2.0, hy + 2.1],
            [hx + 2.05, hy + 2.0],
          ],
          'rgba(120,76,50,.35)',
          0.55,
        );
        ellipse(c, hx + (side < 0 ? -0.85 : 0.85), hy + 1.35, 1.05, 1.3, 'rgba(255,240,220,.32)');
      }
    }
    // Heraldic kite shield on the off-hand.
    if (!trader && look.shield) {
      const sh = look.shield;
      const bx = x + 9.6 - swing * 0.22,
        by = y + 28.2 + bob;
      const outer = [
        [bx - 4.5, by - 7.5],
        [bx, by - 8.4],
        [bx + 4.5, by - 7.5],
        [bx + 4.95, by - 2.2],
        [bx + 4.3, by + 3.2],
        [bx + 2.2, by + 7.0],
        [bx, by + 9.7],
        [bx - 2.2, by + 7.0],
        [bx - 4.3, by + 3.2],
        [bx - 4.95, by - 2.2],
      ];
      const inner = outer.map(([px, py]) => [bx + (px - bx) * 0.84, by + 0.3 + (py - by - 0.3) * 0.87]);
      shape(
        outer,
        grad(bx - 4.6, by - 8, bx + 4.6, by + 9, [
          [0, sh.rimLight],
          [0.45, sh.rim],
          [1, shadeColor(sh.rim, -42)],
        ]),
        shadeColor(sh.rim, -55),
        0.8,
      );
      c.save();
      c.beginPath();
      c.moveTo(inner[0][0], inner[0][1]);
      for (let i = 1; i < inner.length; i++) c.lineTo(inner[i][0], inner[i][1]);
      c.closePath();
      c.clip();
      c.fillStyle = grad(bx - 4, by - 7, bx + 4, by + 8, [
        [0, sh.fieldLight],
        [0.45, sh.field],
        [1, sh.fieldDark],
      ]);
      c.fillRect(bx - 6, by - 10, 12, 21);
      shape(
        [
          [bx - 4.4, by - 5.6],
          [bx - 0.6, by - 7.6],
          [bx + 0.8, by + 2.4],
          [bx - 2.4, by + 4.0],
        ],
        'rgba(255,255,255,.18)',
      );
      if (sh.emblem === 'wood') {
        for (const px of [-1.9, 0, 1.9]) {
          line(
            [
              [bx + px, by - 7.4],
              [bx + px * 0.9, by + 8.6],
            ],
            'rgba(45,25,12,.55)',
            0.7,
          );
          line(
            [
              [bx + px + 0.5, by - 6.4],
              [bx + px * 0.9 + 0.5, by + 5.4],
            ],
            'rgba(255,225,180,.16)',
            0.45,
          );
        }
        for (const [gy2, gw] of [
          [-4.4, 1.4],
          [1.2, 1.7],
          [4.8, 1.2],
        ]) {
          c.strokeStyle = 'rgba(50,28,14,.4)';
          c.lineWidth = 0.55;
          c.beginPath();
          c.moveTo(bx - gw, by + gy2);
          c.quadraticCurveTo(bx, by + gy2 + 0.7, bx + gw, by + gy2);
          c.stroke();
        }
        line(
          [
            [bx, by - 7.4],
            [bx, by + 8.6],
          ],
          '#4a3120',
          1.15,
        );
        line(
          [
            [bx - 4.2, by - 1.6],
            [bx + 4.2, by - 1.6],
          ],
          '#4a3120',
          1.15,
        );
      } else if (sh.emblem === 'cross') {
        shape(
          [
            [bx - 0.9, by - 7.6],
            [bx + 0.9, by - 7.6],
            [bx + 0.9, by + 8.4],
            [bx - 0.9, by + 8.4],
          ],
          grad(bx - 0.9, by - 7, bx + 0.9, by + 8, [
            [0, '#f0d9a2'],
            [0.5, sh.rim],
            [1, sh.boss],
          ]),
        );
        shape(
          [
            [bx - 4.2, by - 2.3],
            [bx + 4.2, by - 2.3],
            [bx + 4.2, by - 0.6],
            [bx - 4.2, by - 0.6],
          ],
          grad(bx - 4, by - 2.3, bx + 4, by - 0.6, [
            [0, '#f0d9a2'],
            [0.5, sh.rim],
            [1, sh.boss],
          ]),
        );
        line(
          [
            [bx - 0.45, by - 7.2],
            [bx - 0.45, by + 7.8],
          ],
          'rgba(255,246,214,.5)',
          0.45,
        );
        line(
          [
            [bx - 4.0, by - 1.7],
            [bx + 4.0, by - 1.7],
          ],
          'rgba(255,246,214,.5)',
          0.45,
        );
      } else if (sh.emblem === 'diamond') {
        shape(
          [
            [bx, by - 6.4],
            [bx + 3.6, by - 1.4],
            [bx, by + 6.8],
            [bx - 3.6, by - 1.4],
          ],
          grad(bx - 3.6, by - 6, bx + 3.6, by + 6.8, [
            [0, '#f5de9e'],
            [0.5, sh.boss],
            [1, '#8a6d34'],
          ]),
          '#5f4a24',
          0.55,
        );
        shape(
          [
            [bx, by - 4.8],
            [bx + 2.4, by - 1.4],
            [bx, by + 4.4],
            [bx - 2.4, by - 1.4],
          ],
          grad(bx - 2.4, by - 4.4, bx + 2.4, by + 4.4, [
            [0, '#8fc0ea'],
            [0.5, sh.field],
            [1, '#16324f'],
          ]),
          '#1a3552',
          0.45,
        );
        line(
          [
            [bx, by - 4.6],
            [bx, by + 4.2],
          ],
          'rgba(190,225,255,.5)',
          0.5,
        );
        ellipse(c, bx - 0.85, by - 2.0, 0.7, 1.1, 'rgba(255,255,255,.55)');
        for (const [ox, oy] of [
          [-3.2, -1.4],
          [3.2, -1.4],
          [0, -5.8],
        ])
          rivet(bx + ox, by + oy, 0.6, '#f0d9a2', '#fff6d8');
      } else {
        // Dragon-eye emblem with ember glow.
        const glow = c.createRadialGradient(bx, by + 0.4, 0.4, bx, by + 0.4, 4.6);
        glow.addColorStop(0, 'rgba(255,190,110,.85)');
        glow.addColorStop(0.55, 'rgba(240,139,54,.32)');
        glow.addColorStop(1, 'rgba(240,139,54,0)');
        ellipse(c, bx, by + 0.4, 4.6, 4.6, glow);
        line(
          [
            [bx, by - 7.4],
            [bx, by + 8.4],
          ],
          sh.rim,
          1.3,
        );
        line(
          [
            [bx - 0.35, by - 7.2],
            [bx - 0.35, by + 8.2],
          ],
          sh.rimLight,
          0.45,
        );
        for (const [gy2, gw] of [
          [-4.6, 2.4],
          [4.4, 2.0],
        ]) {
          c.strokeStyle = sh.rim;
          c.lineWidth = 0.85;
          c.beginPath();
          c.moveTo(bx - gw, by + gy2);
          c.quadraticCurveTo(bx, by + gy2 + 1.1, bx + gw, by + gy2);
          c.stroke();
          c.strokeStyle = sh.rimLight;
          c.lineWidth = 0.4;
          c.beginPath();
          c.moveTo(bx - gw + 0.3, by + gy2 - 0.15);
          c.quadraticCurveTo(bx, by + gy2 + 0.9, bx + gw - 0.3, by + gy2 - 0.15);
          c.stroke();
        }
        ellipse(c, bx, by + 0.4, 2.3, 1.7, '#5f2018');
        ellipse(c, bx, by + 0.4, 1.9, 1.35, sh.boss);
        ellipse(c, bx, by + 0.4, 1.35, 0.95, '#ffd08a');
        ellipse(c, bx, by + 0.4, 0.42, 0.9, '#2a0f0a');
        ellipse(c, bx - 0.6, by - 0.2, 0.38, 0.42, 'rgba(255,255,255,.85)');
      }
      c.restore();
      c.strokeStyle = shadeColor(sh.rim, -40);
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(inner[0][0], inner[0][1]);
      for (let i = 1; i < inner.length; i++) c.lineTo(inner[i][0], inner[i][1]);
      c.closePath();
      c.stroke();
      // Rim rivets and top highlight.
      for (const [ox, oy] of [
        [-3.9, -5.1],
        [3.9, -5.1],
        [-4.3, -0.4],
        [4.3, -0.4],
        [-2.8, 4.6],
        [2.8, 4.6],
      ])
        rivet(bx + ox, by + oy, 0.58, shadeColor(sh.rim, -26), sh.rimLight);
      c.strokeStyle = 'rgba(255,246,214,.6)';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(bx - 4.0, by - 6.6);
      c.quadraticCurveTo(bx, by - 9.3, bx + 4.0, by - 6.6);
      c.stroke();
    }
    // Layered shoulder guards.
    for (const sx of [13.8, 34.2]) {
      const side = sx < 24 ? -1 : 1;
      if (isPlate) {
        if (armor === 'antidragon') {
          shape(
            [
              [x + sx + side * 1.4, Y(15.4)],
              [x + sx + side * 5.6, Y(15.0)],
              [x + sx + side * 8.0, Y(8.4)],
              [x + sx + side * 5.2, Y(11.6)],
              [x + sx + side * 2.4, Y(13.0)],
            ],
            grad(x + sx + side * 2, Y(14.6), x + sx + side * 8, Y(8.6), [
              [0, '#f3d18b'],
              [0.5, '#d9a654'],
              [1, '#7c4d1e'],
            ]),
            '#5f3d16',
            0.65,
          );
          line(
            [
              [x + sx + side * 3.0, Y(14.0)],
              [x + sx + side * 7.0, Y(9.4)],
            ],
            'rgba(255,246,214,.55)',
            0.55,
          );
          line(
            [
              [x + sx + side * 2.6, Y(14.2)],
              [x + sx + side * 5.0, Y(12.0)],
            ],
            'rgba(90,55,20,.55)',
            0.6,
          );
        }
        const dome = [
          [x + sx - 4.4, Y(19.2)],
          [x + sx - 3.8, Y(16.2)],
          [x + sx - 0.8, Y(14.4)],
          [x + sx + 2.8, Y(14.7)],
          [x + sx + 4.4, Y(16.6)],
          [x + sx + 4.5, Y(19.6)],
          [x + sx + 3.6, Y(21.6)],
          [x + sx - 3.6, Y(21.6)],
        ];
        shape(
          dome,
          grad(x + sx - 4.4, Y(14.4), x + sx + 4.4, Y(21.6), [
            [0, look.plateLight],
            [0.45, look.plate],
            [1, look.plateDark],
          ]),
          look.plateDark,
          0.8,
        );
        shape(
          [
            [x + sx - 3.4, Y(17.0)],
            [x + sx - 0.6, Y(15.5)],
            [x + sx + 2.9, Y(15.8)],
            [x + sx + 3.4, Y(17.6)],
            [x + sx - 0.2, Y(17.2)],
            [x + sx - 3.4, Y(18.2)],
          ],
          'rgba(255,255,255,.34)',
        );
        shape(
          [
            [x + sx - 3.9, Y(19.2)],
            [x + sx + 3.9, Y(19.2)],
            [x + sx + 3.8, Y(20.9)],
            [x + sx, Y(21.8)],
            [x + sx - 3.8, Y(20.9)],
          ],
          grad(x + sx - 4, Y(19.2), x + sx + 4, Y(21.8), [
            [0, look.plateLight],
            [0.5, look.plate],
            [1, look.plateDark],
          ]),
          look.plateDark,
          0.6,
        );
        line(
          [
            [x + sx - 3.5, Y(20.8)],
            [x + sx, Y(21.6)],
            [x + sx + 3.5, Y(20.8)],
          ],
          look.trim,
          0.75,
        );
        rivet(x + sx, Y(19.0), 0.72, look.trimDark, look.trim);
        rivet(x + sx - 3.1, Y(19.5), 0.55, look.trimDark, look.trim);
        rivet(x + sx + 3.1, Y(19.5), 0.55, look.trimDark, look.trim);
        if (armor === 'steel') {
          shape(
            [
              [x + sx, Y(16.6)],
              [x + sx + 1.7, Y(18.2)],
              [x + sx, Y(19.0)],
              [x + sx - 1.7, Y(18.2)],
            ],
            look.trim,
            look.trimDark,
            0.5,
          );
          shape(
            [
              [x + sx, Y(17.1)],
              [x + sx + 1.0, Y(18.2)],
              [x + sx, Y(18.6)],
              [x + sx - 1.0, Y(18.2)],
            ],
            '#4f83b6',
          );
          ellipse(c, x + sx - 0.35, Y(17.9), 0.35, 0.5, 'rgba(255,255,255,.7)');
        } else if (armor === 'antidragon') {
          ellipse(c, x + sx, Y(16.7), 1.1, 1.1, look.trim);
          ellipse(c, x + sx, Y(16.7), 0.68, 0.68, look.accent);
          ellipse(c, x + sx - 0.25, Y(16.5), 0.32, 0.36, 'rgba(255,245,210,.85)');
          line(
            [
              [x + sx - 3.7, Y(16.0)],
              [x + sx - 2.6, Y(18.6)],
              [x + sx - 3.6, Y(21.2)],
            ],
            look.trim,
            0.7,
          );
          line(
            [
              [x + sx + 3.7, Y(16.0)],
              [x + sx + 2.6, Y(18.6)],
              [x + sx + 3.6, Y(21.2)],
            ],
            look.trim,
            0.7,
          );
        }
      } else if (!trader && armor === 'leather') {
        const pad = [
          [x + sx - 4.0, Y(18.6)],
          [x + sx - 2.8, Y(16.2)],
          [x + sx + 0.2, Y(15.4)],
          [x + sx + 3.4, Y(16.4)],
          [x + sx + 4.0, Y(18.8)],
          [x + sx + 3.4, Y(21.4)],
          [x + sx - 3.4, Y(21.4)],
        ];
        shape(
          pad,
          grad(x + sx - 4, Y(15.4), x + sx + 4, Y(21.4), [
            [0, '#a06c3e'],
            [0.5, '#7a4b2b'],
            [1, '#55331b'],
          ]),
          ink,
          0.75,
        );
        shape(
          [
            [x + sx - 3.1, Y(16.9)],
            [x + sx + 0.2, Y(16.0)],
            [x + sx + 3.0, Y(16.8)],
            [x + sx + 2.2, Y(18.0)],
            [x + sx - 0.2, Y(17.4)],
            [x + sx - 2.8, Y(18.2)],
          ],
          'rgba(255,255,255,.22)',
        );
        shape(
          [
            [x + sx - 3.7, Y(19.3)],
            [x + sx + 3.7, Y(19.3)],
            [x + sx + 3.3, Y(21.2)],
            [x + sx - 3.3, Y(21.2)],
          ],
          '#6a4228',
          '#3a2313',
          0.55,
        );
        line(
          [
            [x + sx - 3.2, Y(20.5)],
            [x + sx, Y(21.1)],
            [x + sx + 3.2, Y(20.5)],
          ],
          '#d9b77b',
          0.6,
          [1.4, 1.3],
        );
        rivet(x + sx, Y(18.7), 0.78, '#8a6533', '#e6c388');
      } else {
        shape(
          [
            [x + sx - 3.3, Y(16.8)],
            [x + sx - 0.4, Y(15.6)],
            [x + sx + 2.9, Y(16.4)],
            [x + sx + 3.4, Y(18.6)],
            [x + sx + 2.2, Y(19.5)],
            [x + sx - 0.2, Y(18.4)],
            [x + sx - 2.8, Y(19.3)],
          ],
          grad(x + sx - 3.3, Y(15.6), x + sx + 3.4, Y(19.5), [
            [0, look.sleeveLight],
            [0.5, look.sleeve],
            [1, look.sleeveDark],
          ]),
          ink,
          0.7,
        );
        line(
          [
            [x + sx - 2.8, Y(17.9)],
            [x + sx - 0.2, Y(17.0)],
            [x + sx + 2.7, Y(17.8)],
          ],
          'rgba(255,255,255,.2)',
          0.6,
        );
        line(
          [
            [x + sx - 2.9, Y(18.4)],
            [x + sx - 0.2, Y(17.6)],
            [x + sx + 2.9, Y(18.6)],
          ],
          'rgba(0,0,0,.22)',
          0.55,
        );
        if (!trader) {
          line(
            [
              [x + sx - 2.6, Y(18.1)],
              [x + sx - 0.2, Y(17.3)],
              [x + sx + 2.6, Y(18.1)],
            ],
            look.trim,
            0.6,
            [1.2, 1.2],
          );
        }
      }
    }
    // Neck with collarbone shading.
    shape(
      [
        [x + 21.3, Y(11.4)],
        [x + 26.7, Y(11.4)],
        [x + 27.0, Y(15.0)],
        [x + 24, Y(16.4)],
        [x + 21.0, Y(15.0)],
      ],
      grad(x + 21, Y(11.4), x + 27, Y(16.2), [
        [0, skinDeep],
        [0.6, skinShade],
        [1, '#7a4f31'],
      ]),
      inkSoft,
      0.65,
    );
    line(
      [
        [x + 21.8, Y(14.9)],
        [x + 23.2, Y(15.3)],
        [x + 24, Y(15.4)],
        [x + 24.8, Y(15.3)],
        [x + 26.2, Y(14.9)],
      ],
      'rgba(122,79,49,.65)',
      0.6,
    );
    ellipse(c, x + 24, Y(15.15), 1.2, 0.45, 'rgba(120,78,48,.4)');
    // Ears with inner shading.
    for (const ex of [x + 18.2, x + 29.8]) {
      const dir = ex < x + 24 ? 1 : -1;
      ellipse(c, ex, Y(8.9), 1.25, 1.95, skinShade);
      ellipse(c, ex, Y(8.85), 0.82, 1.4, skin);
      c.strokeStyle = '#9a6644';
      c.lineWidth = 0.55;
      c.beginPath();
      c.moveTo(ex + dir * 0.2, Y(8.1));
      c.quadraticCurveTo(ex - dir * 0.25, Y(8.8), ex + dir * 0.1, Y(9.6));
      c.stroke();
      ellipse(c, ex - dir * 0.3, Y(8.35), 0.35, 0.6, 'rgba(255,235,210,.35)');
    }
    // Rounded head with cheek and jaw planes.
    const headPts = [
      [x + 20.4, Y(2.4)],
      [x + 24, Y(1.9)],
      [x + 27.6, Y(2.4)],
      [x + 29.3, Y(4.2)],
      [x + 29.8, Y(6.8)],
      [x + 29.5, Y(9.2)],
      [x + 28.8, Y(11.3)],
      [x + 27.4, Y(12.9)],
      [x + 25.6, Y(13.7)],
      [x + 24, Y(13.9)],
      [x + 22.4, Y(13.7)],
      [x + 20.6, Y(12.9)],
      [x + 19.2, Y(11.3)],
      [x + 18.5, Y(9.2)],
      [x + 18.2, Y(6.8)],
      [x + 18.7, Y(4.2)],
    ];
    shape(
      headPts,
      grad(x + 18.3, Y(1.8), x + 29.8, Y(13.8), [
        [0, skinLight],
        [0.4, skin],
        [1, '#c08a5d'],
      ]),
    );
    shape(
      [
        [x + 27.8, Y(3.9)],
        [x + 29.2, Y(4.5)],
        [x + 29.7, Y(6.9)],
        [x + 29.4, Y(9.3)],
        [x + 28.6, Y(11.4)],
        [x + 27.2, Y(12.9)],
        [x + 26.4, Y(13.4)],
        [x + 26.5, Y(11.0)],
        [x + 27.4, Y(9.0)],
        [x + 27.6, Y(6.4)],
      ],
      'rgba(150,92,56,.32)',
    );
    ellipse(c, x + 21.1, Y(9.9), 1.5, 0.85, 'rgba(255,238,214,.35)');
    shape(
      [
        [x + 21.0, Y(11.9)],
        [x + 27.0, Y(11.9)],
        [x + 26.2, Y(13.3)],
        [x + 24, Y(13.9)],
        [x + 21.8, Y(13.3)],
      ],
      'rgba(248,212,174,.3)',
    );
    c.strokeStyle = 'rgba(70,46,30,.55)';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(headPts[0][0], headPts[0][1]);
    for (let i = 1; i < headPts.length; i++) c.lineTo(headPts[i][0], headPts[i][1]);
    c.closePath();
    c.stroke();
    // Soft hairline shadow under the hair.
    c.save();
    c.globalAlpha = 0.16;
    c.fillStyle = '#3a2517';
    c.beginPath();
    c.moveTo(x + 18.5, Y(6.2));
    c.quadraticCurveTo(x + 24, Y(4.2), x + 29.5, Y(6.2));
    c.lineTo(x + 29.0, Y(7.4));
    c.quadraticCurveTo(x + 24, Y(5.6), x + 19.0, Y(7.4));
    c.closePath();
    c.fill();
    c.restore();
    // Eyes, brows, nose, and lips.
    for (const dx of [-2.4, 2.4]) {
      const ex = x + 24 + dx,
        ey = Y(8.35),
        s = dx < 0 ? -1 : 1;
      ellipse(c, ex, ey + 0.15, 1.8, 1.15, 'rgba(128,82,52,.26)');
      if (blink) {
        c.strokeStyle = '#34271f';
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(ex - 1.3, ey - 0.05);
        c.quadraticCurveTo(ex, ey + 0.65, ex + 1.3, ey - 0.05);
        c.stroke();
      } else {
        c.fillStyle = '#f5efe3';
        c.beginPath();
        c.ellipse(ex, ey, 1.22, 0.78, 0, 0, Math.PI * 2);
        c.fill();
        ellipse(c, ex + 0.04, ey + 0.03, 0.66, 0.72, '#5a3e29');
        ellipse(c, ex + 0.04, ey + 0.08, 0.35, 0.42, '#1d1510');
        ellipse(c, ex - 0.22, ey - 0.26, 0.24, 0.24, '#ffffff');
        c.strokeStyle = '#332319';
        c.lineWidth = 0.78;
        c.beginPath();
        c.moveTo(ex - 1.34, ey - 0.2);
        c.quadraticCurveTo(ex, ey - 1.05, ex + 1.34, ey - 0.2);
        c.stroke();
        c.beginPath();
        c.moveTo(ex + s * 1.34, ey - 0.2);
        c.lineTo(ex + s * 1.66, ey - 0.42);
        c.stroke();
        c.strokeStyle = 'rgba(140,92,62,.6)';
        c.lineWidth = 0.5;
        c.beginPath();
        c.moveTo(ex - 0.95, ey + 0.62);
        c.quadraticCurveTo(ex, ey + 0.85, ex + 0.95, ey + 0.62);
        c.stroke();
      }
      c.strokeStyle = hairDark;
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(ex - s * 1.6, Y(6.85));
      c.quadraticCurveTo(ex + s * 0.0, Y(6.2), ex + s * 1.9, Y(6.75));
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.12)';
      c.lineWidth = 0.45;
      c.beginPath();
      c.moveTo(ex - s * 1.2, Y(6.6));
      c.quadraticCurveTo(ex, Y(6.05), ex + s * 1.4, Y(6.55));
      c.stroke();
    }
    // Nose bridge, tip, and nostrils.
    ellipse(c, x + 24, Y(10.3), 1.35, 2.2, 'rgba(255,234,208,.18)');
    c.strokeStyle = 'rgba(140,88,56,.55)';
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(x + 23.4, Y(7.9));
    c.quadraticCurveTo(x + 23.0, Y(9.4), x + 22.85, Y(10.9));
    c.stroke();
    ellipse(c, x + 24.1, Y(10.55), 1.25, 0.85, 'rgba(255,240,220,.32)');
    c.strokeStyle = skinShade;
    c.lineWidth = 0.75;
    c.beginPath();
    c.moveTo(x + 22.6, Y(11.35));
    c.quadraticCurveTo(x + 23.0, Y(11.85), x + 23.65, Y(11.6));
    c.moveTo(x + 25.4, Y(11.35));
    c.quadraticCurveTo(x + 25.0, Y(11.85), x + 24.35, Y(11.6));
    c.stroke();
    ellipse(c, x + 23.1, Y(11.5), 0.38, 0.24, 'rgba(80,48,30,.55)');
    ellipse(c, x + 24.9, Y(11.5), 0.38, 0.24, 'rgba(80,48,30,.55)');
    // Lips with a cupid's bow and lower-lip highlight.
    shape(
      [
        [x + 21.75, Y(12.55)],
        [x + 22.9, Y(12.2)],
        [x + 24, Y(12.35)],
        [x + 25.1, Y(12.2)],
        [x + 26.25, Y(12.55)],
        [x + 25.1, Y(12.75)],
        [x + 24, Y(12.8)],
        [x + 22.9, Y(12.75)],
      ],
      '#a5614f',
    );
    c.strokeStyle = '#6f3d31';
    c.lineWidth = 0.75;
    c.beginPath();
    c.moveTo(x + 21.75, Y(12.55));
    c.quadraticCurveTo(x + 24, Y(12.95), x + 26.25, Y(12.55));
    c.stroke();
    shape(
      [
        [x + 22.3, Y(12.85)],
        [x + 24, Y(13.12)],
        [x + 25.7, Y(12.85)],
        [x + 25.1, Y(13.35)],
        [x + 24, Y(13.5)],
        [x + 22.9, Y(13.35)],
      ],
      '#c07a65',
    );
    c.strokeStyle = 'rgba(255,230,210,.4)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(x + 23.0, Y(13.05));
    c.quadraticCurveTo(x + 24, Y(13.25), x + 25.0, Y(13.05));
    c.stroke();
    c.strokeStyle = 'rgba(120,72,46,.45)';
    c.lineWidth = 0.65;
    c.beginPath();
    c.moveTo(x + 22.7, Y(13.72));
    c.quadraticCurveTo(x + 24, Y(13.96), x + 25.3, Y(13.72));
    c.stroke();
    // Front hair and headwear.
    if (trader) {
      shape(
        [
          [x + 18.1, Y(5.8)],
          [x + 18.7, Y(2.8)],
          [x + 21.3, Y(1.5)],
          [x + 26.7, Y(1.5)],
          [x + 29.3, Y(2.8)],
          [x + 29.9, Y(5.8)],
          [x + 27.8, Y(4.6)],
          [x + 24, Y(5.0)],
          [x + 20.2, Y(4.6)],
        ],
        grad(x + 18, Y(1.5), x + 30, Y(5.8), [
          [0, '#5b4433'],
          [0.5, '#463528'],
          [1, '#33251c'],
        ]),
        '#2b1e15',
        0.7,
      );
      line(
        [
          [x + 19.4, Y(3.6)],
          [x + 22.0, Y(2.6)],
          [x + 24.6, Y(2.8)],
        ],
        'rgba(160,130,100,.35)',
        0.6,
      );
      // Headband with a loose knot on the right.
      shape(
        [
          [x + 18.0, Y(4.9)],
          [x + 24, Y(5.4)],
          [x + 30.0, Y(4.9)],
          [x + 29.7, Y(6.2)],
          [x + 24, Y(6.7)],
          [x + 18.3, Y(6.2)],
        ],
        grad(x + 18, Y(4.9), x + 30, Y(6.7), [
          [0, '#f0d08c'],
          [0.5, '#c9a15b'],
          [1, '#8f6d38'],
        ]),
        '#6f5226',
        0.6,
      );
      line(
        [
          [x + 18.5, Y(5.4)],
          [x + 24, Y(5.9)],
          [x + 29.5, Y(5.4)],
        ],
        'rgba(255,246,214,.55)',
        0.45,
      );
      shape(
        [
          [x + 29.2, Y(5.0)],
          [x + 31.4, Y(5.6)],
          [x + 31.8, Y(8.4)],
          [x + 30.4, Y(7.6)],
          [x + 30.0, Y(6.2)],
        ],
        '#c9a15b',
        '#6f5226',
        0.55,
      );
      shape(
        [
          [x + 28.9, Y(5.0)],
          [x + 30.7, Y(5.2)],
          [x + 30.8, Y(6.4)],
          [x + 29.1, Y(6.2)],
        ],
        '#e6c47d',
        '#6f5226',
        0.5,
      );
    } else {
      const drawCap = () => {
        c.beginPath();
        c.moveTo(x + 17.7, Y(7.2));
        c.bezierCurveTo(x + 16.9, Y(3.8), x + 19.0, Y(1.3), x + 22.6, Y(1.0));
        c.bezierCurveTo(x + 27.2, Y(0.5), x + 31.0, Y(3.4), x + 30.3, Y(7.2));
        c.bezierCurveTo(x + 28.8, Y(5.0), x + 26.8, Y(4.4), x + 24.0, Y(4.9));
        c.bezierCurveTo(x + 21.2, Y(4.4), x + 19.2, Y(5.0), x + 17.7, Y(7.2));
        c.closePath();
        c.fillStyle = grad(x + 18, Y(1), x + 30, Y(7), [
          [0, hairLight],
          [0.3, hair],
          [0.75, hairMid],
          [1, hairDark],
        ]);
        c.fill();
        c.strokeStyle = hairDark;
        c.lineWidth = 0.7;
        c.stroke();
        c.strokeStyle = hairLight;
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(x + 19.6, Y(4.1));
        c.quadraticCurveTo(x + 22.4, Y(2.2), x + 25.6, Y(2.7));
        c.stroke();
        c.strokeStyle = hairShine;
        c.lineWidth = 0.5;
        c.beginPath();
        c.moveTo(x + 20.6, Y(3.5));
        c.quadraticCurveTo(x + 22.8, Y(2.1), x + 24.9, Y(2.3));
        c.stroke();
      };
      const sideburn = (side) => {
        shape(
          [
            [x + 24 + side * 5.75, Y(6.0)],
            [x + 24 + side * 5.65, Y(9.2)],
            [x + 24 + side * 4.75, Y(7.6)],
            [x + 24 + side * 4.9, Y(5.6)],
          ],
          hair,
          hairDark,
          0.5,
        );
      };
      if (style === 'short') {
        drawCap();
        sideburn(-1);
        sideburn(1);
        shape(
          [
            [x + 21.8, Y(2.1)],
            [x + 26.4, Y(1.8)],
            [x + 29.4, Y(4.6)],
            [x + 27.2, Y(5.2)],
            [x + 24.0, Y(4.65)],
          ],
          hair,
          hairDark,
          0.55,
        );
        shape(
          [
            [x + 19.4, Y(3.2)],
            [x + 22.6, Y(1.9)],
            [x + 24.4, Y(4.7)],
            [x + 21.2, Y(5.2)],
            [x + 18.9, Y(5.4)],
          ],
          hair,
          hairDark,
          0.55,
        );
        line(
          [
            [x + 22.2, Y(3.0)],
            [x + 26.0, Y(2.6)],
            [x + 28.2, Y(4.2)],
          ],
          hairLight,
          0.6,
        );
        line(
          [
            [x + 20.2, Y(3.8)],
            [x + 22.4, Y(2.8)],
            [x + 23.6, Y(4.2)],
          ],
          hairMid,
          0.55,
        );
      } else if (style === 'long') {
        drawCap();
        sideburn(-1);
        sideburn(1);
        for (const s2 of [-1, 1]) {
          shape(
            [
              [x + 24 + s2 * 5.9, Y(5.6)],
              [x + 24 + s2 * 6.6, Y(9.8)],
              [x + 24 + s2 * 6.3, Y(17.4)],
              [x + 24 + s2 * 5.4, Y(21.6)],
              [x + 24 + s2 * 4.6, Y(19.2)],
              [x + 24 + s2 * 5.0, Y(11.4)],
              [x + 24 + s2 * 4.9, Y(7.2)],
            ],
            grad(x + 24 + s2 * 4.6, Y(5.6), x + 24 + s2 * 6.6, Y(21.6), [
              [0, hairMid],
              [0.4, hair],
              [1, hairDark],
            ]),
            hairDark,
            0.6,
          );
          line(
            [
              [x + 24 + s2 * 5.8, Y(7.4)],
              [x + 24 + s2 * 6.0, Y(13)],
              [x + 24 + s2 * 5.6, Y(19.6)],
            ],
            hairLight,
            0.55,
          );
          line(
            [
              [x + 24 + s2 * 5.2, Y(8.6)],
              [x + 24 + s2 * 5.4, Y(15)],
              [x + 24 + s2 * 5.0, Y(20.2)],
            ],
            hairDark,
            0.55,
          );
        }
        shape(
          [
            [x + 20.6, Y(2.4)],
            [x + 26.2, Y(1.9)],
            [x + 29.0, Y(4.8)],
            [x + 26.4, Y(5.1)],
            [x + 22.6, Y(4.6)],
          ],
          hair,
          hairDark,
          0.55,
        );
        line(
          [
            [x + 21.6, Y(3.3)],
            [x + 25.2, Y(2.6)],
            [x + 27.8, Y(4.3)],
          ],
          hairLight,
          0.55,
        );
      } else if (style === 'ponytail') {
        drawCap();
        sideburn(-1);
        sideburn(1);
        shape(
          [
            [x + 21.4, Y(2.2)],
            [x + 25.8, Y(1.8)],
            [x + 29.2, Y(4.4)],
            [x + 28.0, Y(5.4)],
            [x + 24.0, Y(4.7)],
            [x + 21.0, Y(4.8)],
          ],
          hair,
          hairDark,
          0.55,
        );
        line(
          [
            [x + 22.0, Y(3.1)],
            [x + 25.4, Y(2.6)],
            [x + 27.8, Y(3.9)],
          ],
          hairLight,
          0.6,
        );
        ellipse(c, x + 29.6, Y(5.8), 1.9, 1.7, hairDark);
        ellipse(c, x + 29.5, Y(5.7), 1.45, 1.25, hairMid);
        shape(
          [
            [x + 29.0, Y(5.3)],
            [x + 31.6, Y(5.5)],
            [x + 31.6, Y(7.1)],
            [x + 29.0, Y(6.9)],
          ],
          look.trim,
          look.trimDark,
          0.55,
        );
        line(
          [
            [x + 29.3, Y(5.75)],
            [x + 31.3, Y(5.9)],
          ],
          'rgba(255,246,214,.55)',
          0.4,
        );
      } else if (style === 'bun') {
        drawCap();
        sideburn(-1);
        sideburn(1);
        ellipse(c, x + 24, Y(0.7), 3.5, 2.8, hairDark);
        ellipse(c, x + 24, Y(0.6), 3.1, 2.35, hair);
        ellipse(c, x + 23.2, Y(-0.1), 1.6, 1.0, hairMid);
        c.strokeStyle = hairDark;
        c.lineWidth = 0.6;
        c.beginPath();
        c.moveTo(x + 21.6, Y(0.5));
        c.quadraticCurveTo(x + 24, Y(-1.4), x + 26.6, Y(0.8));
        c.moveTo(x + 22.2, Y(1.4));
        c.quadraticCurveTo(x + 24.6, Y(0.4), x + 26.2, Y(1.9));
        c.stroke();
        c.strokeStyle = hairLight;
        c.lineWidth = 0.6;
        c.beginPath();
        c.moveTo(x + 22.0, Y(-0.3));
        c.quadraticCurveTo(x + 24, Y(-1.6), x + 26.0, Y(-0.5));
        c.stroke();
        shape(
          [
            [x + 21.6, Y(2.2)],
            [x + 26.4, Y(2.2)],
            [x + 26.2, Y(3.3)],
            [x + 21.8, Y(3.3)],
          ],
          look.trim,
          look.trimDark,
          0.5,
        );
      } else if (style === 'spiky') {
        drawCap();
        sideburn(-1);
        sideburn(1);
        const spikes = [
          [
            [x + 18.4, Y(5.4)],
            [x + 17.6, Y(1.2)],
            [x + 20.4, Y(3.8)],
            [x + 21.2, Y(5.7)],
          ],
          [
            [x + 20.0, Y(4.0)],
            [x + 21.2, Y(-1.0)],
            [x + 23.2, Y(2.4)],
            [x + 24.2, Y(4.7)],
          ],
          [
            [x + 23.0, Y(2.7)],
            [x + 24.7, Y(-2.6)],
            [x + 26.0, Y(2.0)],
            [x + 26.6, Y(4.7)],
          ],
          [
            [x + 25.5, Y(2.3)],
            [x + 28.3, Y(-1.0)],
            [x + 28.4, Y(2.7)],
            [x + 28.8, Y(5.2)],
          ],
          [
            [x + 27.6, Y(3.5)],
            [x + 31.0, Y(1.6)],
            [x + 30.2, Y(5.4)],
            [x + 29.0, Y(6.5)],
          ],
        ];
        for (const [i, sp] of spikes.entries()) {
          shape(
            sp,
            grad(x + 20 + i, Y(-2), x + 26 + i, Y(6), [
              [0, hairLight],
              [0.45, hair],
              [1, hairDark],
            ]),
            hairDark,
            0.6,
          );
          line(
            [
              [sp[0][0] + 0.5, sp[0][1] - 0.6],
              [sp[1][0] + (sp[1][0] > sp[0][0] ? -0.6 : 0.6), sp[1][1] + 0.8],
            ],
            hairLight,
            0.5,
          );
        }
      } else if (style === 'bob') {
        drawCap();
        sideburn(-1);
        sideburn(1);
        for (const s2 of [-1, 1]) {
          shape(
            [
              [x + 24 + s2 * 5.9, Y(5.4)],
              [x + 24 + s2 * 6.8, Y(9.6)],
              [x + 24 + s2 * 6.5, Y(12.8)],
              [x + 24 + s2 * 5.2, Y(13.8)],
              [x + 24 + s2 * 4.9, Y(12.4)],
              [x + 24 + s2 * 5.2, Y(8.6)],
              [x + 24 + s2 * 4.9, Y(6.6)],
            ],
            grad(x + 24 + s2 * 4.9, Y(5.4), x + 24 + s2 * 6.8, Y(13.8), [
              [0, hairMid],
              [0.4, hair],
              [1, hairDark],
            ]),
            hairDark,
            0.6,
          );
          line(
            [
              [x + 24 + s2 * 5.9, Y(7.6)],
              [x + 24 + s2 * 6.1, Y(11)],
              [x + 24 + s2 * 5.6, Y(12.8)],
            ],
            hairLight,
            0.55,
          );
        }
        shape(
          [
            [x + 18.5, Y(5.9)],
            [x + 19.4, Y(3.4)],
            [x + 24.2, Y(2.2)],
            [x + 28.8, Y(3.6)],
            [x + 29.5, Y(6.2)],
            [x + 26.6, Y(5.2)],
            [x + 23.8, Y(5.8)],
            [x + 21.6, Y(5.1)],
          ],
          hair,
          hairDark,
          0.55,
        );
        line(
          [
            [x + 20.2, Y(4.2)],
            [x + 24.2, Y(3.0)],
            [x + 27.8, Y(4.4)],
          ],
          hairLight,
          0.6,
        );
      } else if (style === 'braids') {
        drawCap();
        sideburn(-1);
        sideburn(1);
        shape(
          [
            [x + 20.2, Y(2.5)],
            [x + 27.8, Y(2.5)],
            [x + 28.4, Y(4.9)],
            [x + 24, Y(5.4)],
            [x + 19.6, Y(4.9)],
          ],
          hair,
          hairDark,
          0.55,
        );
        line(
          [
            [x + 24, Y(2.2)],
            [x + 24, Y(4.9)],
          ],
          hairDark,
          0.65,
        );
        line(
          [
            [x + 21.0, Y(3.4)],
            [x + 23.2, Y(2.9)],
            [x + 24, Y(3.4)],
          ],
          hairLight,
          0.55,
        );
        line(
          [
            [x + 27.0, Y(3.4)],
            [x + 24.8, Y(2.9)],
            [x + 24, Y(3.4)],
          ],
          hairLight,
          0.5,
        );
        for (const s2 of [-1, 1]) {
          const bx = x + 24 + s2 * 6.1;
          for (let i = 0; i < 7; i++) {
            const by = Y(7.2 + i * 2.85),
              w = 1.95 - i * 0.1,
              off = s2 * (i % 2 ? 0.55 : -0.45);
            shape(
              [
                [bx + off - w, by],
                [bx + off, by + 1.0],
                [bx + off + w, by + 0.4],
                [bx + off + w * 0.85, by + 2.0],
                [bx + off - w * 0.15, by + 2.6],
                [bx + off - w, by + 2.2],
              ],
              i % 2 ? hair : hairMid,
              hairDark,
              0.55,
            );
            line(
              [
                [bx + off - w * 0.4, by + 0.9],
                [bx + off + w * 0.35, by + 0.75],
              ],
              hairLight,
              0.5,
            );
            line(
              [
                [bx + off - w * 0.35, by + 1.8],
                [bx + off + w * 0.3, by + 1.65],
              ],
              'rgba(0,0,0,.2)',
              0.45,
            );
          }
          const tieY = Y(27.4);
          shape(
            [
              [bx - 1.9, tieY],
              [bx + 1.9, tieY],
              [bx + 1.7, tieY + 1.7],
              [bx - 1.7, tieY + 1.7],
            ],
            look.trim,
            look.trimDark,
            0.5,
          );
          shape(
            [
              [bx - 1.4, tieY + 1.7],
              [bx + 1.4, tieY + 1.7],
              [bx + 0.8, tieY + 4.2],
              [bx - 0.7, tieY + 4.2],
            ],
            hair,
            hairDark,
            0.55,
          );
        }
      } else if (style === 'mohawk') {
        // Shaved sides with faint stubble.
        c.save();
        c.globalAlpha = 0.14;
        c.fillStyle = hairDark;
        c.beginPath();
        c.moveTo(x + 18.3, Y(6.6));
        c.quadraticCurveTo(x + 19.6, Y(4.4), x + 21.4, Y(4.0));
        c.lineTo(x + 21.4, Y(6.4));
        c.quadraticCurveTo(x + 19.6, Y(6.8), x + 18.6, Y(8.6));
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(x + 29.7, Y(6.6));
        c.quadraticCurveTo(x + 28.4, Y(4.4), x + 26.6, Y(4.0));
        c.lineTo(x + 26.6, Y(6.4));
        c.quadraticCurveTo(x + 28.4, Y(6.8), x + 29.4, Y(8.6));
        c.closePath();
        c.fill();
        c.restore();
        const fin = [
          [x + 20.9, Y(6.2)],
          [x + 21.1, Y(2.4)],
          [x + 22.5, Y(3.0)],
          [x + 23.3, Y(-1.6)],
          [x + 24.6, Y(1.5)],
          [x + 25.5, Y(-2.6)],
          [x + 26.3, Y(1.6)],
          [x + 27.3, Y(2.4)],
          [x + 27.1, Y(6.2)],
          [x + 24.0, Y(5.4)],
        ];
        shape(
          fin,
          grad(x + 21, Y(-2), x + 27, Y(6), [
            [0, hairShine],
            [0.25, hairLight],
            [0.6, hair],
            [1, hairDark],
          ]),
          hairDark,
          0.65,
        );
        shape(
          [
            [x + 24.2, Y(-0.6)],
            [x + 25.2, Y(-2.2)],
            [x + 26.0, Y(1.4)],
            [x + 26.8, Y(2.2)],
            [x + 26.6, Y(5.4)],
            [x + 24.4, Y(5.0)],
          ],
          'rgba(0,0,0,.22)',
        );
        line(
          [
            [x + 22.4, Y(2.6)],
            [x + 23.4, Y(-1.0)],
            [x + 24.2, Y(1.6)],
          ],
          hairShine,
          0.55,
        );
        line(
          [
            [x + 25.0, Y(1.6)],
            [x + 25.6, Y(-0.6)],
          ],
          hairLight,
          0.45,
        );
        for (const [mx, my] of [
          [20.4, 5.6],
          [21.2, 6.2],
          [20.8, 7.0],
          [27.6, 5.8],
          [26.8, 6.4],
          [27.2, 7.2],
        ])
          ellipse(c, x + mx, Y(my), 0.35, 0.3, 'rgba(40,30,22,.25)');
      } else if (style === 'afro') {
        // Front puffs along the hairline.
        for (const [ox, oy, r] of [
          [18.4, 6.4, 2.5],
          [20.6, 4.9, 2.7],
          [23.2, 4.1, 2.8],
          [25.8, 4.2, 2.8],
          [28.2, 5.2, 2.6],
          [30.0, 7.0, 2.3],
          [29.4, 9.0, 1.9],
          [18.6, 9.0, 1.9],
        ]) {
          ellipse(c, x + ox, Y(oy), r, r, hairDark);
          ellipse(c, x + ox, Y(oy - 0.25), r - 0.55, r - 0.55, hair);
          ellipse(c, x + ox - 0.5, Y(oy - 0.85), r * 0.45, r * 0.35, hairMid);
        }
        c.strokeStyle = hairDark;
        c.lineWidth = 0.55;
        for (const [cx2, cy2, cr] of [
          [20.0, 5.4, 1.3],
          [22.6, 4.4, 1.4],
          [25.4, 4.4, 1.4],
          [28.0, 5.6, 1.3],
          [29.6, 7.6, 1.1],
          [19.0, 7.6, 1.1],
        ]) {
          c.beginPath();
          c.arc(x + cx2, Y(cy2), cr, Math.PI * 1.1, Math.PI * 1.9);
          c.stroke();
        }
        c.strokeStyle = hairLight;
        c.lineWidth = 0.5;
        for (const [cx2, cy2, cr] of [
          [21.2, 4.6, 0.9],
          [24.0, 3.8, 1.0],
          [26.8, 4.2, 0.9],
          [29.0, 6.2, 0.8],
        ]) {
          c.beginPath();
          c.arc(x + cx2, Y(cy2), cr, Math.PI * 1.15, Math.PI * 1.8);
          c.stroke();
        }
      } else if (style === 'twintails') {
        // Long tails drape in front of the shoulders so they stay visible.
        for (const s2 of [-1, 1]) {
          const tx = x + 24 + s2 * 7.4;
          shape(
            [
              [tx - s2 * 1.8, Y(5.8)],
              [tx + s2 * 2.0, Y(7.4)],
              [tx + s2 * 3.2, Y(13)],
              [tx + s2 * 2.8, Y(19)],
              [tx + s2 * 1.8, Y(24.6)],
              [tx + s2 * 0.2, Y(25.4)],
              [tx - s2 * 0.6, Y(20)],
              [tx - s2 * 0.5, Y(12.6)],
              [tx - s2 * 0.8, Y(7.6)],
            ],
            grad(tx - s2 * 2, Y(5.8), tx + s2 * 3, Y(25), [
              [0, hairMid],
              [0.4, hair],
              [1, hairDark],
            ]),
            hairDark,
            0.65,
          );
          line(
            [
              [tx + s2 * 1.2, Y(9.4)],
              [tx + s2 * 1.9, Y(15)],
              [tx + s2 * 1.3, Y(22)],
            ],
            hairLight,
            0.55,
          );
          line(
            [
              [tx - s2 * 0.2, Y(10.4)],
              [tx + s2 * 0.3, Y(17)],
              [tx + s2 * 0.4, Y(23.4)],
            ],
            hairDark,
            0.55,
          );
        }
        drawCap();
        sideburn(-1);
        sideburn(1);
        for (const s2 of [-1, 1]) {
          shape(
            [
              [x + 24 + s2 * 5.6, Y(5.6)],
              [x + 24 + s2 * 6.7, Y(8.0)],
              [x + 24 + s2 * 6.3, Y(10.8)],
              [x + 24 + s2 * 5.4, Y(11.6)],
              [x + 24 + s2 * 5.1, Y(9.0)],
            ],
            hair,
            hairDark,
            0.55,
          );
          line(
            [
              [x + 24 + s2 * 6.0, Y(6.8)],
              [x + 24 + s2 * 6.35, Y(9.6)],
            ],
            hairLight,
            0.5,
          );
          ellipse(c, x + 24 + s2 * 6.5, Y(6.2), 1.2, 1.15, hairDark);
          shape(
            [
              [x + 24 + s2 * 5.5, Y(5.5)],
              [x + 24 + s2 * 7.5, Y(5.5)],
              [x + 24 + s2 * 7.4, Y(7.1)],
              [x + 24 + s2 * 5.6, Y(7.1)],
            ],
            look.trim,
            look.trimDark,
            0.5,
          );
        }
        shape(
          [
            [x + 20.2, Y(2.5)],
            [x + 27.8, Y(2.5)],
            [x + 28.4, Y(4.9)],
            [x + 24, Y(5.4)],
            [x + 19.6, Y(4.9)],
          ],
          hair,
          hairDark,
          0.55,
        );
        line(
          [
            [x + 24, Y(2.2)],
            [x + 24, Y(4.9)],
          ],
          hairDark,
          0.6,
        );
        line(
          [
            [x + 20.8, Y(3.5)],
            [x + 23.4, Y(2.9)],
            [x + 24, Y(3.4)],
          ],
          hairLight,
          0.55,
        );
      }
    }
    // Beard styles share the hair color.
    const beards = ['none', 'stubble', 'mustache', 'goatee', 'full', 'long', 'mutton', 'wizard'];
    const beard = beards.includes(pose.beardStyle) ? pose.beardStyle : 'none';
    if (!trader && beard !== 'none') {
      const beardFill = (y0, y1) =>
        grad(x + 18, Y(y0), x + 30, Y(y1), [
          [0, shadeColor(hair, 24)],
          [0.4, hair],
          [1, hairDark],
        ]);
      const mustache = () => {
        shape(
          [
            [x + 24, Y(11.9)],
            [x + 22.6, Y(11.65)],
            [x + 20.8, Y(12.0)],
            [x + 19.85, Y(12.7)],
            [x + 21.4, Y(12.68)],
            [x + 23.0, Y(12.45)],
            [x + 24, Y(12.3)],
            [x + 25.0, Y(12.45)],
            [x + 26.6, Y(12.68)],
            [x + 28.15, Y(12.7)],
            [x + 27.2, Y(12.0)],
            [x + 25.4, Y(11.65)],
          ],
          grad(x + 20, Y(11.6), x + 28, Y(12.8), [
            [0, shadeColor(hair, 14)],
            [0.5, hairMid],
            [1, hairDark],
          ]),
          hairDark,
          0.55,
        );
        line(
          [
            [x + 21.0, Y(12.18)],
            [x + 22.2, Y(11.98)],
            [x + 23.2, Y(12.18)],
          ],
          hairLight,
          0.5,
        );
        line(
          [
            [x + 27.0, Y(12.18)],
            [x + 25.8, Y(11.98)],
            [x + 24.8, Y(12.18)],
          ],
          hairLight,
          0.5,
        );
      };
      if (beard === 'stubble') {
        c.save();
        c.globalAlpha = 0.32;
        shape(
          [
            [x + 18.5, Y(8.6)],
            [x + 29.5, Y(8.6)],
            [x + 29.2, Y(11.4)],
            [x + 28.2, Y(13.2)],
            [x + 26.2, Y(14.5)],
            [x + 24, Y(14.9)],
            [x + 21.8, Y(14.5)],
            [x + 19.8, Y(13.2)],
            [x + 18.8, Y(11.4)],
          ],
          hairDark,
        );
        c.restore();
        for (const [dx2, dy2] of [
          [20.4, 12.0],
          [21.6, 12.9],
          [22.6, 13.6],
          [24.2, 13.9],
          [25.6, 13.5],
          [26.8, 12.8],
          [28.0, 11.9],
          [21.0, 11.2],
          [27.0, 11.2],
          [23.4, 10.9],
          [24.8, 10.9],
        ])
          ellipse(c, x + dx2, Y(dy2), 0.3, 0.26, 'rgba(30,20,14,.45)');
        mustache();
      } else if (beard === 'mustache') {
        mustache();
      } else if (beard === 'goatee') {
        mustache();
        shape(
          [
            [x + 22.4, Y(13.1)],
            [x + 25.6, Y(13.1)],
            [x + 25.2, Y(15.4)],
            [x + 24, Y(16.8)],
            [x + 22.8, Y(15.4)],
          ],
          beardFill(13, 16.8),
          hairDark,
          0.6,
        );
        line(
          [
            [x + 23.2, Y(13.6)],
            [x + 23.3, Y(15.2)],
            [x + 24, Y(16.0)],
          ],
          hairLight,
          0.5,
        );
        line(
          [
            [x + 24.8, Y(13.8)],
            [x + 24.6, Y(15.4)],
          ],
          'rgba(0,0,0,.2)',
          0.5,
        );
      } else if (beard === 'full' || beard === 'long') {
        const inner = [
          [x + 29.8, Y(7.4)],
          [x + 28.6, Y(9.2)],
          [x + 27.5, Y(11.0)],
          [x + 26.2, Y(12.0)],
          [x + 24, Y(12.35)],
          [x + 21.8, Y(12.0)],
          [x + 20.5, Y(11.0)],
          [x + 19.4, Y(9.2)],
        ];
        if (beard === 'long') {
          const outerL = [
            [x + 18.2, Y(7.4)],
            [x + 17.5, Y(11.2)],
            [x + 18.2, Y(15.2)],
            [x + 19.6, Y(18.2)],
            [x + 21.2, Y(20.6)],
            [x + 22.3, Y(23.0)],
            [x + 23.3, Y(25.2)],
            [x + 24.0, Y(27.4)],
            [x + 24.7, Y(25.2)],
            [x + 25.7, Y(23.0)],
            [x + 26.8, Y(20.6)],
            [x + 28.4, Y(18.2)],
            [x + 29.8, Y(15.2)],
            [x + 30.5, Y(11.2)],
            [x + 29.8, Y(7.4)],
          ];
          shape(outerL.concat(inner), beardFill(7, 27.4), hairDark, 0.7);
          shape(
            [
              [x + 21.0, Y(13.6)],
              [x + 27.0, Y(13.6)],
              [x + 26.2, Y(19.6)],
              [x + 24, Y(26.2)],
              [x + 21.8, Y(19.6)],
            ],
            'rgba(255,255,255,.12)',
          );
          for (const [sx2, sy2, len] of [
            [20.6, 15.4, 6.2],
            [22.2, 16.6, 8.4],
            [24.0, 17.4, 9.0],
            [25.8, 16.6, 8.4],
            [27.4, 15.4, 6.2],
          ]) {
            c.strokeStyle = hairDark;
            c.lineWidth = 0.55;
            c.beginPath();
            c.moveTo(x + sx2, Y(sy2));
            c.quadraticCurveTo(
              x + sx2 + (sx2 - 24) * 0.25,
              Y(sy2 + len * 0.6),
              x + sx2 + (sx2 - 24) * 0.4,
              Y(sy2 + len),
            );
            c.stroke();
          }
          for (const [sx2, sy2, len] of [
            [21.6, 15.8, 5.6],
            [23.4, 16.8, 7.6],
            [25.0, 16.4, 6.4],
          ]) {
            c.strokeStyle = hairLight;
            c.lineWidth = 0.5;
            c.beginPath();
            c.moveTo(x + sx2, Y(sy2));
            c.quadraticCurveTo(
              x + sx2 + (sx2 - 24) * 0.2,
              Y(sy2 + len * 0.55),
              x + sx2 + (sx2 - 24) * 0.3,
              Y(sy2 + len),
            );
            c.stroke();
          }
          shape(
            [
              [x + 22.4, Y(23.7)],
              [x + 25.6, Y(23.7)],
              [x + 25.3, Y(25.1)],
              [x + 22.7, Y(25.1)],
            ],
            look.trim,
            look.trimDark,
            0.5,
          );
        } else {
          const outerF = [
            [x + 18.2, Y(7.4)],
            [x + 17.8, Y(10.2)],
            [x + 18.5, Y(12.6)],
            [x + 19.8, Y(14.6)],
            [x + 21.6, Y(16.0)],
            [x + 24.0, Y(16.7)],
            [x + 26.4, Y(16.0)],
            [x + 28.2, Y(14.6)],
            [x + 29.5, Y(12.6)],
            [x + 30.2, Y(10.2)],
            [x + 29.8, Y(7.4)],
          ];
          shape(outerF.concat(inner), beardFill(7, 16.7), hairDark, 0.7);
          c.strokeStyle = 'rgba(0,0,0,.25)';
          c.lineWidth = 0.5;
          c.beginPath();
          for (const [sx2, sy2] of [
            [20.2, 12.6],
            [21.8, 13.6],
            [23.8, 14.2],
            [25.8, 13.8],
            [27.6, 12.8],
            [22.8, 15.2],
            [24.8, 15.6],
          ]) {
            c.moveTo(x + sx2, Y(sy2));
            c.lineTo(x + sx2 + (sx2 > 24 ? 0.4 : -0.4), Y(sy2 + 1.3));
          }
          c.stroke();
          c.strokeStyle = hairLight;
          c.lineWidth = 0.45;
          c.beginPath();
          for (const [sx2, sy2] of [
            [20.8, 12.0],
            [22.8, 13.0],
            [25.2, 13.0],
            [27.2, 12.0],
            [24.0, 14.0],
          ]) {
            c.moveTo(x + sx2, Y(sy2));
            c.lineTo(x + sx2 + (sx2 > 24 ? 0.3 : -0.3), Y(sy2 + 0.9));
          }
          c.stroke();
        }
        mustache();
      } else if (beard === 'mutton') {
        for (const s2 of [-1, 1]) {
          shape(
            [
              [x + 24 + s2 * 5.9, Y(7.2)],
              [x + 24 + s2 * 6.6, Y(9.0)],
              [x + 24 + s2 * 6.5, Y(11.6)],
              [x + 24 + s2 * 5.7, Y(13.6)],
              [x + 24 + s2 * 4.3, Y(14.6)],
              [x + 24 + s2 * 3.2, Y(14.0)],
              [x + 24 + s2 * 3.7, Y(12.3)],
              [x + 24 + s2 * 4.4, Y(10.6)],
              [x + 24 + s2 * 4.6, Y(8.9)],
            ],
            grad(x + 24 + s2 * 3.2, Y(7.2), x + 24 + s2 * 6.6, Y(14.6), [
              [0, shadeColor(hair, 18)],
              [0.5, hair],
              [1, hairDark],
            ]),
            hairDark,
            0.6,
          );
          line(
            [
              [x + 24 + s2 * 5.8, Y(9.0)],
              [x + 24 + s2 * 5.8, Y(12.6)],
              [x + 24 + s2 * 4.8, Y(13.9)],
            ],
            hairLight,
            0.5,
          );
          line(
            [
              [x + 24 + s2 * 4.9, Y(9.6)],
              [x + 24 + s2 * 4.4, Y(11.8)],
            ],
            'rgba(0,0,0,.22)',
            0.5,
          );
        }
        mustache();
      } else if (beard === 'wizard') {
        shape(
          [
            [x + 18.4, Y(10.6)],
            [x + 17.5, Y(14.2)],
            [x + 18.3, Y(18.6)],
            [x + 19.8, Y(22.4)],
            [x + 21.2, Y(26.4)],
            [x + 23.0, Y(30.6)],
            [x + 24.0, Y(33.0)],
            [x + 25.0, Y(30.6)],
            [x + 26.8, Y(26.4)],
            [x + 28.2, Y(22.4)],
            [x + 29.7, Y(18.6)],
            [x + 30.5, Y(14.2)],
            [x + 29.6, Y(10.6)],
            [x + 28.0, Y(10.0)],
            [x + 26.4, Y(11.6)],
            [x + 24, Y(12.2)],
            [x + 21.6, Y(11.6)],
            [x + 20.0, Y(10.0)],
          ],
          grad(x + 18, Y(10), x + 30, Y(33), [
            [0, hairLight],
            [0.3, hair],
            [0.7, hairMid],
            [1, hairDark],
          ]),
          hairDark,
          0.75,
        );
        shape(
          [
            [x + 21.4, Y(13.4)],
            [x + 26.6, Y(13.4)],
            [x + 26.0, Y(20.0)],
            [x + 24.0, Y(30.2)],
            [x + 22.0, Y(20.0)],
          ],
          'rgba(255,255,255,.14)',
        );
        for (const [sx2, sy2, ex2, ey2] of [
          [19.4, 15.4, 20.6, 24.0],
          [21.6, 15.0, 22.4, 27.0],
          [24.0, 15.6, 24.0, 30.4],
          [26.4, 15.0, 25.6, 27.0],
          [28.6, 15.4, 27.4, 24.0],
        ]) {
          c.strokeStyle = hairDark;
          c.lineWidth = 0.6;
          c.beginPath();
          c.moveTo(x + sx2, Y(sy2));
          c.quadraticCurveTo(x + sx2 + (sx2 - 24) * 0.5, Y((sy2 + ey2) / 2), x + ex2, Y(ey2));
          c.stroke();
        }
        for (const [sx2, sy2, ex2, ey2] of [
          [20.6, 16.2, 21.6, 23.0],
          [22.6, 15.4, 23.2, 25.4],
          [24.8, 16.0, 24.9, 26.6],
          [26.8, 15.8, 26.2, 23.6],
        ]) {
          c.strokeStyle = hairLight;
          c.lineWidth = 0.5;
          c.beginPath();
          c.moveTo(x + sx2, Y(sy2));
          c.quadraticCurveTo(x + sx2 + (sx2 - 24) * 0.35, Y((sy2 + ey2) / 2), x + ex2, Y(ey2));
          c.stroke();
        }
        for (const s2 of [-1, 1]) {
          shape(
            [
              [x + 24 + s2 * 6.3, Y(11.4)],
              [x + 24 + s2 * 7.3, Y(16.0)],
              [x + 24 + s2 * 6.1, Y(21.0)],
              [x + 24 + s2 * 5.0, Y(19.4)],
              [x + 24 + s2 * 5.5, Y(15.2)],
              [x + 24 + s2 * 5.2, Y(12.2)],
            ],
            hairMid,
            hairDark,
            0.55,
          );
        }
        mustache();
      }
    }
    // Sword or tool in the right hand.
    if (!trader) {
      c.save();
      c.translate(x + 35.0 + swing * 0.55, y + 34.9 + bob);
      c.rotate(active ? (kind === 'fish' ? -0.4 + actionP * 0.9 : -1.1 + actionP * 2.2) : 0.35);
      c.scale(active ? 1 : 0.7, active ? 1 : 0.7);
      Art.handTool(c, kind, pose.weapon);
      c.restore();
    }
    c.restore();
  }
  Art.person = detailedHero;
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
