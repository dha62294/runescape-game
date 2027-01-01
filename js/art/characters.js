/*
 * Embervale character artwork.
 * Draws the player and trader characters, tools, weapons, armor, hair, and beards.
 * Load after core.js. Attaches EmberArt.person.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse, poly } = Core;
  function handTool(c, kind, weapon = 'training') {
    c.lineCap = 'round';
    if (kind === 'tree') {
      c.strokeStyle = '#9a7349';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(0, 1);
      c.lineTo(0, -17);
      c.stroke();
      poly(
        c,
        [
          [-2, -18],
          [7, -22],
          [10, -17],
          [2, -13],
        ],
        '#aebfc0',
      );
      c.strokeStyle = '#edf2de';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(7, -22);
      c.lineTo(10, -17);
      c.stroke();
    } else if (kind === 'rock') {
      c.strokeStyle = '#a27b4f';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(0, 2);
      c.lineTo(0, -18);
      c.stroke();
      c.strokeStyle = '#c3d1cb';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-11, -18);
      c.quadraticCurveTo(0, -23, 11, -17);
      c.stroke();
      c.strokeStyle = '#e8eee2';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-11, -18);
      c.lineTo(-7, -20);
      c.stroke();
    } else if (kind === 'fish') {
      c.strokeStyle = '#b78e60';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, 3);
      c.lineTo(2, -27);
      c.stroke();
      c.strokeStyle = '#dce9d8';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(2, -27);
      c.quadraticCurveTo(13, -24, 14, -10);
      c.stroke();
      ellipse(c, 14, -9, 2, 2, '#e6d47a');
    } else if (kind === 'magic') {
      c.strokeStyle = '#7b5b3a';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(0, 4);
      c.lineTo(0, -19);
      c.stroke();
      const glow = c.createRadialGradient(0, -23, 1, 0, -23, 8);
      glow.addColorStop(0, '#fff8dc');
      glow.addColorStop(0.45, '#9de6ff');
      glow.addColorStop(1, '#9de6ff00');
      ellipse(c, 0, -23, 8, 8, glow);
      ellipse(c, 0, -23, 3, 3, '#e9fbff');
    } else {
      const blade =
        weapon === 'steel' ? '#eef6f8' : weapon === 'iron' ? '#dce9e9' : weapon === 'bronze' ? '#ca9570' : '#c1a276';
      // Leather grip with wrap and steel pommel.
      c.strokeStyle = '#6d4a30';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(0, 5.4);
      c.lineTo(0, -4.4);
      c.stroke();
      c.strokeStyle = '#3f2a1b';
      c.lineWidth = 1.6;
      c.beginPath();
      for (const y0 of [3.4, 0.8, -1.8]) {
        c.moveTo(-1.6, y0);
        c.lineTo(1.6, y0 - 1.1);
      }
      c.stroke();
      ellipse(c, 0, 6.2, 2.4, 2.0, '#d8bb80');
      ellipse(c, -0.6, 5.6, 0.9, 0.7, '#fff0c2');
      // Curved crossguard.
      poly(
        c,
        [
          [-6, -4.6],
          [-5, -6.2],
          [0, -5.6],
          [5, -6.2],
          [6, -4.6],
          [5, -3.6],
          [0, -4.4],
          [-5, -3.6],
        ],
        '#d8bb80',
      );
      c.strokeStyle = '#8f6f3e';
      c.lineWidth = 0.7;
      c.stroke();
      // Tapered blade with center fuller and bright edge.
      const bladeGrad = c.createLinearGradient(-3, -15, 3, -15);
      bladeGrad.addColorStop(0, shadeColor(blade, 34));
      bladeGrad.addColorStop(0.45, blade);
      bladeGrad.addColorStop(1, shadeColor(blade, -42));
      poly(
        c,
        [
          [-3, -6.2],
          [-3.2, -22.8],
          [-2.4, -26.2],
          [0, -29.4],
          [2.4, -26.2],
          [3.2, -22.8],
          [3, -6.2],
        ],
        bladeGrad,
      );
      c.strokeStyle = '#5d5147cc';
      c.lineWidth = 0.65;
      c.beginPath();
      c.moveTo(-3, -6.2);
      c.lineTo(-3.2, -22.8);
      c.lineTo(0, -29.4);
      c.lineTo(3.2, -22.8);
      c.lineTo(3, -6.2);
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.65)';
      c.lineWidth = 0.85;
      c.beginPath();
      c.moveTo(-1.7, -8.4);
      c.lineTo(-1.9, -22.6);
      c.stroke();
      c.strokeStyle = 'rgba(60,52,44,.28)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(0.3, -9.2);
      c.lineTo(0.3, -24.4);
      c.stroke();
    }
  }
  const ARMOR_LOOKS = {
    cloth: {
      tunic: '#2c738b',
      tunicLight: '#4695ad',
      shade: '#1b4d60',
      trim: '#e6c47d',
      sleeve: '#286780',
      pants: '#3f3a32',
      boot: '#4d3727',
      bootLight: '#6b4c35',
      metal: false,
    },
    leather: {
      tunic: '#8a5a35',
      tunicLight: '#b07a48',
      shade: '#5d3a22',
      trim: '#e0b97c',
      sleeve: '#79502f',
      pants: '#403a33',
      boot: '#4b3223',
      bootLight: '#6a4932',
      metal: false,
    },
    iron: {
      tunic: '#9fb0b5',
      tunicLight: '#d7e2e3',
      shade: '#5f7078',
      trim: '#e0bc6e',
      sleeve: '#75868d',
      pants: '#363e45',
      boot: '#4a555c',
      bootLight: '#849297',
      metal: true,
    },
    steel: {
      tunic: '#b9c9d8',
      tunicLight: '#eef5fb',
      shade: '#53687d',
      trim: '#d8bd76',
      sleeve: '#7d91a6',
      pants: '#333f4f',
      boot: '#46566a',
      bootLight: '#95a9bd',
      metal: true,
    },
    antidragon: {
      tunic: '#8a2f29',
      tunicLight: '#c9583f',
      shade: '#42191f',
      trim: '#edbd68',
      sleeve: '#5d2428',
      pants: '#2c2328',
      boot: '#3e2c2b',
      bootLight: '#866249',
      metal: true,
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
  function classicHero(c, x, y, trader, now, pose = {}) {
    const walking = pose.moving && !trader;
    const bob = trader ? 0 : walking ? Math.abs(Math.sin(now / 105)) * 1.5 : Math.sin(now / 620) * 0.35;
    const step = walking ? Math.sin(now / 105) * 3 : 0;
    const swing = walking ? Math.sin(now / 105) * 2.6 : 0;
    const skin = '#d9a273',
      skinShade = '#b37b50',
      skinLight = '#ebb98b';
    const hairKey = pose.hairColor || '#6a4229';
    const hair = /^#[0-9a-f]{3,6}$/i.test(hairKey) ? hairKey : '#6a4229';
    const hairDark = shadeColor(hair, -46),
      hairMid = shadeColor(hair, -14),
      hairLight = shadeColor(hair, 38);
    const styles = ['short', 'long', 'ponytail', 'bun', 'spiky', 'bob', 'braids', 'mohawk', 'afro', 'twintails'];
    const style = styles.includes(pose.hairStyle) ? pose.hairStyle : 'short';
    const look = trader
      ? {
          tunic: '#7a6247',
          tunicLight: '#987c5c',
          shade: '#4f3e2d',
          trim: '#d6b87a',
          sleeve: '#6c563f',
          pants: '#3b332b',
          boot: '#3c2c22',
          bootLight: '#5e4734',
          metal: false,
        }
      : ARMOR_LOOKS[pose.armor] || ARMOR_LOOKS.cloth;
    const armor = trader ? 'cloth' : ARMOR_LOOKS[pose.armor] ? pose.armor : 'cloth';
    const isPlate = !trader && (armor === 'iron' || armor === 'steel' || armor === 'antidragon');
    const active =
      !trader &&
      pose.action &&
      ['tree', 'rock', 'fish', 'combat', 'magic'].includes(pose.action.kind) &&
      now - pose.action.at >= 0 &&
      now - pose.action.at < 450;
    const fishing = !trader && pose.fishing && !walking;
    const kind = active ? pose.action.kind : fishing ? 'fish' : 'combat';
    const actionP = active ? (now - pose.action.at) / 450 : 0;
    const blink = !trader && !pose.preview && now % 4800 < 100;
    const m =
      armor === 'steel'
        ? { base: '#b8c9d8', light: '#e4eef6', dark: '#5a6f83', trim: '#d3b66d', accent: '#4d79a8' }
        : armor === 'antidragon'
          ? { base: '#7f2b27', light: '#a94637', dark: '#3d171d', trim: '#e3b35f', accent: '#f08b36' }
          : { base: '#99a6ab', light: '#c2ced1', dark: '#56666e', trim: '#d8b46a', accent: '#e9f1f1' };
    const outline = '#231b16cc';
    const strokePoly = (pts, color, w = 0.9) => {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
      c.closePath();
      c.stroke();
    };
    const grad = (x0, y0, x1, y1, stops) => {
      const g2 = c.createLinearGradient(x0, y0, x1, y1);
      for (const [p, col] of stops) g2.addColorStop(p, col);
      return g2;
    };

    // Flat shadow.
    ellipse(c, x + 24, y + 45, 12.5, 3.7, '#0c1f1988');
    ellipse(c, x + 24, y + 44.6, 9, 2.5, '#07151066');

    // Hair behind the body.
    if (!trader) {
      if (style === 'long') {
        poly(
          c,
          [
            [x + 16.2, y + 6 + bob],
            [x + 31.8, y + 6 + bob],
            [x + 32, y + 26 + bob],
            [x + 28, y + 27 + bob],
            [x + 27.4, y + 11 + bob],
            [x + 20.6, y + 11 + bob],
            [x + 20, y + 27 + bob],
            [x + 16, y + 26 + bob],
          ],
          hairDark,
        );
        poly(
          c,
          [
            [x + 21, y + 8 + bob],
            [x + 27, y + 8 + bob],
            [x + 27.2, y + 24 + bob],
            [x + 20.8, y + 24 + bob],
          ],
          hairMid,
        );
      } else if (style === 'bob') {
        poly(
          c,
          [
            [x + 16.8, y + 7 + bob],
            [x + 31.2, y + 7 + bob],
            [x + 31.8, y + 15 + bob],
            [x + 29, y + 17 + bob],
            [x + 19, y + 17 + bob],
            [x + 16.2, y + 15 + bob],
          ],
          hairDark,
        );
      } else if (style === 'afro') {
        ellipse(c, x + 24, y + 8 + bob, 10.2, 8.6, hairDark);
        ellipse(c, x + 24, y + 6.5 + bob, 9, 6.6, hairMid);
      } else if (style === 'twintails') {
        poly(
          c,
          [
            [x + 14.5, y + 8 + bob],
            [x + 18.5, y + 8 + bob],
            [x + 17.4, y + 25 + bob],
            [x + 13, y + 27 + bob],
            [x + 11.8, y + 24 + bob],
          ],
          hairDark,
        );
        poly(
          c,
          [
            [x + 29.5, y + 8 + bob],
            [x + 33.5, y + 8 + bob],
            [x + 36.2, y + 24 + bob],
            [x + 35, y + 27 + bob],
            [x + 30.6, y + 25 + bob],
          ],
          hairDark,
        );
        poly(
          c,
          [
            [x + 14.8, y + 10 + bob],
            [x + 16.8, y + 10 + bob],
            [x + 16, y + 23 + bob],
            [x + 13.8, y + 24.5 + bob],
          ],
          hairMid,
        );
        poly(
          c,
          [
            [x + 31.2, y + 10 + bob],
            [x + 33.2, y + 10 + bob],
            [x + 34.4, y + 24.5 + bob],
            [x + 32, y + 23 + bob],
          ],
          hairMid,
        );
      } else if (style === 'ponytail') {
        poly(
          c,
          [
            [x + 29.5, y + 5.5 + bob],
            [x + 33, y + 5.5 + bob],
            [x + 36.8, y + 12 + bob],
            [x + 35.6, y + 23 + bob],
            [x + 32.2, y + 21 + bob],
            [x + 31.3, y + 11 + bob],
          ],
          hairDark,
        );
        poly(
          c,
          [
            [x + 31.8, y + 8 + bob],
            [x + 33.6, y + 8 + bob],
            [x + 35.1, y + 13 + bob],
            [x + 34.4, y + 20 + bob],
            [x + 32.8, y + 18 + bob],
          ],
          hairMid,
        );
      }
    }

    // Tapered legs with shaded cloth and folded leather boots.
    const drawLeg = (lx, st, side) => {
      const ly = y + 28.4 + bob * 0.15;
      const kneeX = lx + st * 0.3,
        footX = lx + st * 0.45;
      const leg = [
        [lx - 3.3, ly],
        [lx + 3.3, ly],
        [kneeX + 3.05, ly + 6.8],
        [footX + 2.7, ly + 13.4],
        [footX - 2.7, ly + 13.4],
        [kneeX - 3.05, ly + 6.8],
      ];
      poly(
        c,
        leg,
        grad(lx - 3.3, ly, lx + 3.3, ly + 13, [
          [0, shadeColor(look.pants, 20)],
          [0.5, look.pants],
          [1, shadeColor(look.pants, -28)],
        ]),
      );
      strokePoly(leg, outline, 0.75);
      c.strokeStyle = 'rgba(0,0,0,.24)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(kneeX + (side < 0 ? 1.6 : -1.8), ly + 4.4);
      c.quadraticCurveTo(kneeX, ly + 5.2, kneeX + (side < 0 ? -1.8 : 1.6), ly + 4.9);
      c.moveTo(kneeX, ly + 6.6);
      c.quadraticCurveTo(kneeX - side * 0.6, ly + 8.4, footX, ly + 10.4);
      c.stroke();
      if (isPlate) {
        const g =
          armor === 'steel'
            ? { c: '#8fa4b8', l: '#dbe7f1', d: '#54677a' }
            : armor === 'antidragon'
              ? { c: '#5b2326', l: '#c98a4f', d: '#35141a' }
              : { c: '#7f8d93', l: '#c2ced1', d: '#57646b' };
        const greave = [
          [kneeX - 2.9, ly + 6.4],
          [kneeX + 2.9, ly + 6.4],
          [footX + 2.5, ly + 12.9],
          [footX - 2.5, ly + 12.9],
        ];
        poly(c, greave, g.c);
        poly(
          c,
          [
            [kneeX - 2.9, ly + 6.4],
            [kneeX - 0.5, ly + 6.4],
            [footX - 0.6, ly + 12.9],
            [footX - 2.5, ly + 12.9],
          ],
          g.l,
        );
        strokePoly(greave, g.d, 0.75);
        ellipse(c, kneeX, ly + 6.3, 2.5, 1.85, g.d);
        ellipse(c, kneeX, ly + 6.25, 2.05, 1.45, g.c);
        ellipse(c, kneeX - 0.7, ly + 5.8, 0.85, 0.55, g.l);
        c.strokeStyle = armor === 'antidragon' ? '#e3b35f' : '#d3b66d';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(kneeX - 2.5, ly + 8.3);
        c.lineTo(kneeX + 2.5, ly + 8.3);
        c.stroke();
      }
      const bx = footX + side * 0.55;
      const boot = [
        [bx - 3.5, ly + 12.4],
        [bx + 3.5, ly + 12.4],
        [bx + 4.2 + side * 0.9, ly + 14.5],
        [bx + 4.7 + side * 1.1, ly + 16.1],
        [bx + 4.3 + side * 1.1, ly + 16.7],
        [bx - 4.0 + side * 0.4, ly + 16.7],
        [bx - 3.9 + side * 0.4, ly + 15.2],
      ];
      poly(
        c,
        boot,
        grad(bx - 3.5, ly + 12.4, bx + 3.5, ly + 16.7, [
          [0, look.bootLight],
          [0.45, look.boot],
          [1, shadeColor(look.boot, -26)],
        ]),
      );
      strokePoly(boot, '#1d1511cc', 0.75);
      poly(
        c,
        [
          [bx - 3.45, ly + 12.45],
          [bx + 3.45, ly + 12.45],
          [bx + 3.25, ly + 13.7],
          [bx - 3.25, ly + 13.7],
        ],
        look.bootLight,
      );
      c.strokeStyle = 'rgba(20,12,8,.4)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(bx - 3.3, ly + 13.75);
      c.lineTo(bx + 3.3, ly + 13.75);
      c.stroke();
      c.strokeStyle = '#1b1310';
      c.lineWidth = 1.1;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(bx - 3.9 + side * 0.4, ly + 16.45);
      c.lineTo(bx + 4.3 + side * 1.1, ly + 16.45);
      c.stroke();
      ellipse(c, bx + side * 1.0, ly + 14.5, 1.9, 0.85, isPlate ? '#eaf3f5bb' : '#ffffff26');
    };
    drawLeg(x + 18.5, step, -1);
    drawLeg(x + 29.5, -step, 1);

    // Shaped torso with soft shading and cloth folds.
    const torso = [
      [x + 14.5, y + 16.9 + bob],
      [x + 19.2, y + 15.5 + bob],
      [x + 24, y + 15.1 + bob],
      [x + 28.8, y + 15.5 + bob],
      [x + 33.5, y + 16.9 + bob],
      [x + 33.8, y + 20 + bob],
      [x + 32.4, y + 23.8 + bob],
      [x + 31.2, y + 28.2 + bob],
      [x + 31.4, y + 30.9 + bob],
      [x + 24, y + 31.9 + bob],
      [x + 16.6, y + 30.9 + bob],
      [x + 16.8, y + 28.2 + bob],
      [x + 15.6, y + 23.8 + bob],
      [x + 14.2, y + 20 + bob],
    ];
    poly(
      c,
      torso,
      grad(x + 14, y + 15 + bob, x + 34, y + 32 + bob, [
        [0, look.tunicLight],
        [0.45, look.tunic],
        [1, look.shade],
      ]),
    );
    strokePoly(torso, outline, 0.85);
    poly(
      c,
      [
        [x + 29.2, y + 16.2 + bob],
        [x + 33.3, y + 17.3 + bob],
        [x + 33.2, y + 20 + bob],
        [x + 31.2, y + 28.4 + bob],
        [x + 29.0, y + 29.2 + bob],
        [x + 28.6, y + 21 + bob],
      ],
      'rgba(8,12,16,.16)',
    );
    c.strokeStyle = 'rgba(255,255,255,.18)';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(x + 15.7, y + 18.2 + bob);
    c.quadraticCurveTo(x + 15.3, y + 22 + bob, x + 17.3, y + 27.4 + bob);
    c.stroke();

    if (isPlate) {
      const chest = [
        [x + 16.6, y + 18.2 + bob],
        [x + 24, y + 16.6 + bob],
        [x + 31.4, y + 18.2 + bob],
        [x + 30.4, y + 24 + bob],
        [x + 30, y + 28.7 + bob],
        [x + 24, y + 29.9 + bob],
        [x + 18, y + 28.7 + bob],
        [x + 17.6, y + 24 + bob],
      ];
      poly(
        c,
        chest,
        grad(x + 16, y + 17 + bob, x + 31, y + 30 + bob, [
          [0, m.light],
          [0.45, m.base],
          [1, m.dark],
        ]),
      );
      poly(
        c,
        [
          [x + 17, y + 18.9 + bob],
          [x + 22.6, y + 17.5 + bob],
          [x + 23.6, y + 27.2 + bob],
          [x + 18.4, y + 28.2 + bob],
        ],
        'rgba(255,255,255,.28)',
      );
      strokePoly(chest, m.dark, 0.95);
      // Bevelled neckline.
      c.strokeStyle = m.trim;
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(x + 18.2, y + 17.6 + bob);
      c.quadraticCurveTo(x + 24, y + 20.4 + bob, x + 29.8, y + 17.6 + bob);
      c.stroke();
      // Center ridge and articulation plates.
      c.strokeStyle = m.accent;
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(x + 24, y + 18.8 + bob);
      c.lineTo(x + 24, y + 29.2 + bob);
      c.stroke();
      c.lineWidth = 0.75;
      c.beginPath();
      for (const dy of [23.2, 26.2]) {
        c.moveTo(x + 18.2, y + dy + bob);
        c.quadraticCurveTo(x + 24, y + dy + 1.3 + bob, x + 29.8, y + dy + bob);
      }
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.4)';
      c.lineWidth = 0.6;
      c.beginPath();
      for (const dy of [23.5, 26.5]) {
        c.moveTo(x + 18.4, y + dy + bob);
        c.quadraticCurveTo(x + 24, y + dy + 1.25 + bob, x + 29.6, y + dy + bob);
      }
      c.stroke();
      // Waist trim and rivets.
      c.strokeStyle = m.trim;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(x + 17.8, y + 28.5 + bob);
      c.quadraticCurveTo(x + 24, y + 29.3 + bob, x + 30.2, y + 28.5 + bob);
      c.stroke();
      for (const rx of [18.9, 29.1]) {
        ellipse(c, x + rx, y + 20.2 + bob, 0.95, 0.95, m.dark);
        ellipse(c, x + rx, y + 20.2 + bob, 0.6, 0.6, m.accent);
      }
      if (armor === 'steel') {
        poly(
          c,
          [
            [x + 24, y + 19.8 + bob],
            [x + 27.2, y + 23 + bob],
            [x + 24, y + 27.4 + bob],
            [x + 20.8, y + 23 + bob],
          ],
          '#3f6a9a',
        );
        poly(
          c,
          [
            [x + 24, y + 20.7 + bob],
            [x + 26.3, y + 23 + bob],
            [x + 24, y + 26.2 + bob],
            [x + 21.7, y + 23 + bob],
          ],
          '#5b8fc4',
        );
        ellipse(c, x + 23.2, y + 22 + bob, 0.9, 1.2, 'rgba(255,255,255,.55)');
      } else if (armor === 'antidragon') {
        c.strokeStyle = '#dda05b';
        c.lineWidth = 0.9;
        for (const [dy, hh] of [
          [21.4, 3.8],
          [24.4, 4.4],
          [27.1, 4.8],
        ]) {
          c.beginPath();
          c.moveTo(x + 24 - hh, y + dy + bob);
          c.lineTo(x + 24, y + dy + 1.6 + bob);
          c.lineTo(x + 24 + hh, y + dy + bob);
          c.stroke();
        }
        poly(
          c,
          [
            [x + 24, y + 19.6 + bob],
            [x + 27.2, y + 22.6 + bob],
            [x + 24, y + 27.8 + bob],
            [x + 20.8, y + 22.6 + bob],
          ],
          '#e3b35f',
        );
        poly(
          c,
          [
            [x + 24, y + 21.3 + bob],
            [x + 25.7, y + 23 + bob],
            [x + 24, y + 25.9 + bob],
            [x + 22.3, y + 23 + bob],
          ],
          '#f08b36',
        );
        ellipse(c, x + 23.3, y + 22.3 + bob, 0.75, 1, 'rgba(255,240,200,.7)');
      }
    } else if (!trader && armor === 'leather') {
      const vest = [
        [x + 16.8, y + 18 + bob],
        [x + 24, y + 16.8 + bob],
        [x + 31.3, y + 18 + bob],
        [x + 30.2, y + 28.8 + bob],
        [x + 24, y + 30 + bob],
        [x + 17.8, y + 28.8 + bob],
      ];
      poly(
        c,
        vest,
        grad(x + 16, y + 17 + bob, x + 31, y + 30 + bob, [
          [0, '#b07a48'],
          [0.5, '#8f5b34'],
          [1, '#6a4427'],
        ]),
      );
      poly(
        c,
        [
          [x + 24, y + 16.8 + bob],
          [x + 31.3, y + 18 + bob],
          [x + 30.2, y + 28.8 + bob],
          [x + 24, y + 30 + bob],
        ],
        'rgba(60,32,14,.22)',
      );
      strokePoly(vest, '#55341d', 0.8);
      c.strokeStyle = '#55341d';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(x + 18, y + 18.8 + bob);
      c.quadraticCurveTo(x + 23.4, y + 23 + bob, x + 29.8, y + 27.4 + bob);
      c.stroke();
      c.strokeStyle = '#e3c186';
      c.lineWidth = 0.9;
      c.setLineDash([1.8, 1.9]);
      c.beginPath();
      c.moveTo(x + 18.5, y + 20.8 + bob);
      c.quadraticCurveTo(x + 18.2, y + 24.6 + bob, x + 18.7, y + 28 + bob);
      c.moveTo(x + 29.4, y + 20.8 + bob);
      c.quadraticCurveTo(x + 29.7, y + 24.6 + bob, x + 29.2, y + 28 + bob);
      c.stroke();
      c.setLineDash([]);
      for (const [stitchX, stitchY] of [
        [21.2, 21],
        [27.2, 21],
        [21.4, 26.4],
        [27, 26.4],
      ]) {
        ellipse(c, x + stitchX, y + stitchY + bob, 0.8, 0.8, '#e0bd7c');
        ellipse(c, x + stitchX - 0.2, y + stitchY - 0.2 + bob, 0.35, 0.35, '#fff1c9');
      }
      c.strokeStyle = look.trim;
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(x + 17.7, y + 28.4 + bob);
      c.quadraticCurveTo(x + 24, y + 29.4 + bob, x + 30.3, y + 28.4 + bob);
      c.stroke();
    } else {
      // Soft V-neck collar with linen undershirt and lacing.
      poly(
        c,
        [
          [x + 20.2, y + 15.4 + bob],
          [x + 27.8, y + 15.4 + bob],
          [x + 24, y + 21.2 + bob],
        ],
        look.trim,
      );
      poly(
        c,
        [
          [x + 20.9, y + 15.7 + bob],
          [x + 27.1, y + 15.7 + bob],
          [x + 24, y + 19.8 + bob],
        ],
        '#e6dbc4',
      );
      poly(
        c,
        [
          [x + 22.6, y + 15.7 + bob],
          [x + 27.1, y + 15.7 + bob],
          [x + 24, y + 19.8 + bob],
        ],
        '#cdbfa4',
      );
      c.strokeStyle = look.shade;
      c.lineWidth = 0.85;
      c.beginPath();
      c.moveTo(x + 24, y + 20 + bob);
      c.lineTo(x + 24, y + 28.4 + bob);
      c.stroke();
      c.strokeStyle = look.tunicLight;
      c.lineWidth = 0.7;
      for (const dy of [22.2, 24.4, 26.6]) {
        c.beginPath();
        c.moveTo(x + 22.6, y + dy + bob);
        c.lineTo(x + 25.4, y + dy + bob);
        c.stroke();
      }
      c.strokeStyle = 'rgba(0,0,0,.14)';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(x + 19.2, y + 22 + bob);
      c.quadraticCurveTo(x + 18.8, y + 25 + bob, x + 19.8, y + 27.6 + bob);
      c.moveTo(x + 28.8, y + 22 + bob);
      c.quadraticCurveTo(x + 29.2, y + 25 + bob, x + 28.2, y + 27.6 + bob);
      c.stroke();
    }

    // Buckle belt on light outfits.
    if (!isPlate) {
      c.fillStyle = '#42301f';
      c.beginPath();
      c.moveTo(x + 16.4, y + 28.3 + bob);
      c.lineTo(x + 31.6, y + 28.3 + bob);
      c.lineTo(x + 31.4, y + 31.2 + bob);
      c.quadraticCurveTo(x + 24, y + 32.2 + bob, x + 16.6, y + 31.2 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#2a1d13';
      c.lineWidth = 0.6;
      c.stroke();
      c.strokeStyle = '#6a4c33';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(x + 17.4, y + 29.2 + bob);
      c.quadraticCurveTo(x + 24, y + 29.9 + bob, x + 30.6, y + 29.2 + bob);
      c.stroke();
      const bk = [
        [x + 22.2, y + 27.7 + bob],
        [x + 25.8, y + 27.7 + bob],
        [x + 26, y + 32 + bob],
        [x + 22, y + 32 + bob],
      ];
      poly(c, bk, look.trim);
      strokePoly(bk, '#3a2818', 0.6);
      poly(
        c,
        [
          [x + 23.1, y + 28.7 + bob],
          [x + 24.9, y + 28.7 + bob],
          [x + 25, y + 31 + bob],
          [x + 23, y + 31 + bob],
        ],
        '#3b2a1b',
      );
      c.fillStyle = '#f1dea6';
      c.fillRect(x + 23.6, y + 28.4 + bob, 0.8, 1.0);
    }

    // Tapered arms with elbow folds, wrist guards, and shaped hands.
    for (const side of [-1, 1]) {
      const sw = side * swing;
      const shoulderX = x + 24 + side * 10.4 + sw * 0.45;
      const top = y + 17.2 + bob;
      const elbowX = shoulderX + side * 0.4 + sw * 0.2;
      const wristX = shoulderX + side * 0.3 + sw * 0.5;
      const sleeve = [
        [shoulderX - 2.7, top],
        [shoulderX + 2.7, top],
        [elbowX + 2.9, top + 8.2],
        [wristX + 2.4, top + 15.4],
        [wristX - 2.5, top + 15.4],
        [elbowX - 2.8, top + 8.2],
      ];
      poly(
        c,
        sleeve,
        grad(shoulderX - 2.7, top, shoulderX + 2.7, top + 15.4, [
          [0, shadeColor(look.sleeve, 22)],
          [0.45, look.sleeve],
          [1, shadeColor(look.sleeve, -26)],
        ]),
      );
      strokePoly(sleeve, outline, 0.8);
      c.strokeStyle = 'rgba(0,0,0,.2)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(elbowX - side * 1.5, top + 7.9);
      c.quadraticCurveTo(elbowX + side * 0.2, top + 8.8, elbowX + side * 2.2, top + 7.5);
      c.stroke();
      if (isPlate) {
        const vg =
          armor === 'steel'
            ? { c: '#8fa4b8', l: '#e4eef6', d: '#54677a', tr: '#d3b66d' }
            : armor === 'antidragon'
              ? { c: '#5b2326', l: '#a94637', d: '#35141a', tr: '#e3b35f' }
              : { c: '#7f8d93', l: '#c2ced1', d: '#57646b', tr: '#cdb783' };
        const guard = [
          [elbowX - 2.9, top + 10.6],
          [elbowX + 2.9, top + 10.6],
          [wristX + 2.7, top + 15.4],
          [wristX - 2.8, top + 15.4],
        ];
        poly(
          c,
          guard,
          grad(elbowX - 2.9, top + 10.6, elbowX + 2.9, top + 15.4, [
            [0, vg.l],
            [0.5, vg.c],
            [1, vg.d],
          ]),
        );
        strokePoly(guard, vg.d, 0.7);
        c.strokeStyle = vg.tr;
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(wristX - 2.6, top + 14.7);
        c.lineTo(wristX + 2.5, top + 14.7);
        c.stroke();
      } else if (!trader && armor === 'leather') {
        const bracer = [
          [elbowX - 2.9, top + 11.6],
          [elbowX + 2.9, top + 11.6],
          [wristX + 2.6, top + 15.4],
          [wristX - 2.7, top + 15.4],
        ];
        poly(c, bracer, '#6a4429');
        strokePoly(bracer, '#452b18', 0.7);
        c.strokeStyle = '#d9b77b';
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(elbowX - 2.6, top + 13.1);
        c.lineTo(wristX + 2.3, top + 13.1);
        c.moveTo(elbowX - 2.8, top + 14.4);
        c.lineTo(wristX + 2.5, top + 14.4);
        c.stroke();
        ellipse(c, (elbowX + wristX) / 2, top + 13.75, 0.7, 0.7, '#e0bd7c');
      } else if (!trader) {
        c.strokeStyle = look.trim;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(wristX - 2.5, top + 14.6);
        c.lineTo(wristX + 2.4, top + 14.6);
        c.stroke();
      }
      // Rounded hand with thumb, finger lines, and soft highlight.
      const hx2 = wristX + side * 0.45 + sw * 0.1,
        hy2 = top + 15.6;
      c.fillStyle = grad(hx2 - 2.7, hy2, hx2 + 2.5, hy2 + 6, [
        [0, skinLight],
        [0.45, skin],
        [1, skinShade],
      ]);
      c.beginPath();
      c.moveTo(hx2 - 2.6, hy2 + 0.5);
      c.quadraticCurveTo(hx2, hy2 - 0.6, hx2 + 2.6, hy2 + 0.5);
      c.lineTo(hx2 + 2.85, hy2 + 3.3);
      c.quadraticCurveTo(hx2 + 2.3, hy2 + 5.8, hx2 + 0.2, hy2 + 6.1);
      c.quadraticCurveTo(hx2 - 2.4, hy2 + 5.7, hx2 - 2.75, hy2 + 3.1);
      c.closePath();
      c.fill();
      c.strokeStyle = '#3c2c22aa';
      c.lineWidth = 0.75;
      c.stroke();
      // Thumb sits on the inner side of the hand.
      ellipse(c, hx2 - side * 2.45, hy2 + 2.4, 1.25, 1.85, skinShade);
      ellipse(c, hx2 - side * 2.35, hy2 + 2.2, 0.85, 1.4, skin);
      c.strokeStyle = 'rgba(120,78,52,.75)';
      c.lineWidth = 0.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(hx2 - side * 0.55, hy2 + 3.5);
      c.lineTo(hx2 - side * 0.5, hy2 + 5.5);
      c.moveTo(hx2 + side * 0.85, hy2 + 3.3);
      c.lineTo(hx2 + side * 0.85, hy2 + 5.2);
      c.stroke();
      ellipse(c, hx2 + (side < 0 ? -0.9 : 0.9), hy2 + 1.5, 1.15, 1.45, 'rgba(255,240,220,.35)');
    }

    // Curved kite shield in the off-hand.
    if (!trader && armor !== 'cloth') {
      const sh =
        armor === 'steel'
          ? { outer: '#4f6377', face: '#b8c9d8', light: '#eaf2f9', edge: '#d3b66d', boss: '#4d79a8' }
          : armor === 'antidragon'
            ? { outer: '#35141a', face: '#8a2f29', light: '#c9583f', edge: '#e3b35f', boss: '#f08b36' }
            : armor === 'iron'
              ? { outer: '#4d5c64', face: '#99a6ab', light: '#d7e2e3', edge: '#cdb783', boss: '#e4eded' }
              : { outer: '#4f301b', face: '#8a5732', light: '#b07a48', edge: '#d3b176', boss: '#e0bd7c' };
      const bx = x + 10.1,
        by = y + 27.1 + bob;
      const outer = [
        [bx - 4.4, by - 5.6],
        [bx, by - 7],
        [bx + 4.4, by - 5.6],
        [bx + 4.7, by + 0.9],
        [bx + 2.7, by + 5.8],
        [bx, by + 9.5],
        [bx - 2.7, by + 5.8],
        [bx - 4.7, by + 0.9],
      ];
      const inner = [
        [bx - 3.5, by - 4.9],
        [bx, by - 6],
        [bx + 3.5, by - 4.9],
        [bx + 3.8, by + 0.8],
        [bx + 2.1, by + 5.2],
        [bx, by + 8.1],
        [bx - 2.1, by + 5.2],
        [bx - 3.8, by + 0.8],
      ];
      poly(c, outer, sh.outer);
      poly(
        c,
        inner,
        grad(bx - 3.5, by - 6, bx + 3.5, by + 7, [
          [0, sh.light],
          [0.45, sh.face],
          [1, sh.outer],
        ]),
      );
      strokePoly(inner, sh.edge, 1.05);
      // Soft diagonal sheen across the face.
      poly(
        c,
        [
          [bx - 3.2, by - 4.2],
          [bx - 0.6, by - 5.4],
          [bx + 0.5, by + 1.2],
          [bx - 2.2, by + 2.4],
        ],
        'rgba(255,255,255,.2)',
      );
      // Raised boss with highlight.
      ellipse(c, bx, by + 0.4, 1.85, 2.2, sh.outer);
      ellipse(c, bx, by + 0.3, 1.4, 1.75, sh.boss);
      ellipse(c, bx - 0.45, by - 0.35, 0.55, 0.75, 'rgba(255,255,255,.7)');
      // Center and cross bands.
      c.strokeStyle = sh.edge;
      c.lineWidth = 0.75;
      c.beginPath();
      c.moveTo(bx, by - 5.6);
      c.lineTo(bx, by - 2.2);
      c.moveTo(bx, by + 2.8);
      c.lineTo(bx, by + 7.4);
      c.moveTo(bx - 3.1, by + 0.5);
      c.lineTo(bx - 1.9, by + 0.5);
      c.moveTo(bx + 1.9, by + 0.5);
      c.lineTo(bx + 3.1, by + 0.5);
      c.stroke();
      // Rim rivets.
      for (const [rx, ry] of [
        [-3.1, -4.3],
        [3.1, -4.3],
        [-3.3, 0.9],
        [3.3, 0.9],
      ]) {
        ellipse(c, bx + rx, by + ry, 0.55, 0.55, sh.edge);
      }
      // Curved top rim highlight.
      c.strokeStyle = 'rgba(255,255,255,.5)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(bx - 3.9, by - 4.8);
      c.quadraticCurveTo(bx, by - 7.6, bx + 3.9, by - 4.8);
      c.stroke();
    }

    // Layered, rounded shoulder guards.
    for (const sx of [14, 34]) {
      const side = sx < 24 ? -1 : 1;
      if (isPlate) {
        if (armor === 'antidragon') {
          poly(
            c,
            [
              [x + sx + side * 2.2, y + 17.4 + bob],
              [x + sx + side * 6.4, y + 11.6 + bob],
              [x + sx + side * 4.6, y + 18 + bob],
            ],
            '#e3b35f',
          );
          c.strokeStyle = '#a9772f';
          c.lineWidth = 0.6;
          c.beginPath();
          c.moveTo(x + sx + side * 2.6, y + 17 + bob);
          c.lineTo(x + sx + side * 5.6, y + 13 + bob);
          c.stroke();
        }
        const pad =
          armor === 'antidragon'
            ? { light: '#c9583f', base: '#8a2f29', dark: '#42191f', edge: '#e3b35f', dot: '#f08b36' }
            : armor === 'steel'
              ? { light: '#e4eef6', base: '#b8c9d8', dark: '#53687d', edge: '#d3b66d', dot: '#4d79a8' }
              : { light: '#c2ced1', base: '#99a6ab', dark: '#56666e', edge: '#d8b46a', dot: '#e9f1f1' };
        const outerPad = [
          [x + sx - 4.4, y + 19 + bob],
          [x + sx - 3.4, y + 16.5 + bob],
          [x + sx - 0.6, y + 15.5 + bob],
          [x + sx + 2.8, y + 15.9 + bob],
          [x + sx + 4.4, y + 18 + bob],
          [x + sx + 4.2, y + 21.6 + bob],
          [x + sx - 3.9, y + 21.6 + bob],
        ];
        poly(
          c,
          outerPad,
          grad(x + sx - 4.4, y + 15.5 + bob, x + sx + 4.4, y + 21.6 + bob, [
            [0, pad.light],
            [0.5, pad.base],
            [1, pad.dark],
          ]),
        );
        strokePoly(outerPad, pad.dark, 0.8);
        // Raised top plate catches the light.
        poly(
          c,
          [
            [x + sx - 3.3, y + 17 + bob],
            [x + sx - 0.5, y + 16.2 + bob],
            [x + sx + 2.8, y + 16.5 + bob],
            [x + sx + 3.6, y + 18.2 + bob],
            [x + sx - 0.2, y + 17.8 + bob],
            [x + sx - 3.4, y + 18.6 + bob],
          ],
          'rgba(255,255,255,.32)',
        );
        c.strokeStyle = pad.edge;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x + sx - 3.9, y + 21.2 + bob);
        c.quadraticCurveTo(x + sx, y + 22.1 + bob, x + sx + 3.9, y + 21.2 + bob);
        c.stroke();
        ellipse(c, x + sx, y + 19.6 + bob, 0.85, 0.85, pad.dark);
        ellipse(c, x + sx, y + 19.6 + bob, 0.55, 0.55, pad.dot);
      } else if (!trader && armor === 'leather') {
        const pad = [
          [x + sx - 4, y + 18.8 + bob],
          [x + sx - 2.6, y + 16.6 + bob],
          [x + sx + 0.4, y + 15.9 + bob],
          [x + sx + 3.4, y + 16.8 + bob],
          [x + sx + 4, y + 19 + bob],
          [x + sx + 3.4, y + 21.5 + bob],
          [x + sx - 3.4, y + 21.5 + bob],
        ];
        poly(
          c,
          pad,
          grad(x + sx - 4, y + 16 + bob, x + sx + 4, y + 21.5 + bob, [
            [0, '#a06c3e'],
            [0.5, '#7a4b2b'],
            [1, '#5a361d'],
          ]),
        );
        strokePoly(pad, outline, 0.8);
        c.strokeStyle = '#e0bd7c';
        c.lineWidth = 0.7;
        c.setLineDash([1.4, 1.4]);
        c.beginPath();
        c.moveTo(x + sx - 3, y + 20.4 + bob);
        c.quadraticCurveTo(x + sx, y + 21.2 + bob, x + sx + 3.2, y + 20.4 + bob);
        c.stroke();
        c.setLineDash([]);
        ellipse(c, x + sx, y + 18.6 + bob, 0.8, 0.8, '#e0bd7c');
      } else if (!trader) {
        // Rolled shoulder seam on cloth tunics.
        c.strokeStyle = look.shade;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x + sx - 2.8, y + 17.6 + bob);
        c.quadraticCurveTo(x + sx, y + 19 + bob, x + sx + 2.8, y + 17.6 + bob);
        c.stroke();
      }
    }

    // Neck, ears, and a rounded head with soft skin gradients.
    poly(
      c,
      [
        [x + 21.2, y + 13 + bob],
        [x + 26.8, y + 13 + bob],
        [x + 27.2, y + 16.9 + bob],
        [x + 24, y + 18 + bob],
        [x + 20.8, y + 16.9 + bob],
      ],
      grad(x + 21, y + 13 + bob, x + 27, y + 18 + bob, [
        [0, '#a8744c'],
        [1, '#8f5f3c'],
      ]),
    );
    for (const earX of [x + 17.4, x + 30.6]) {
      ellipse(c, earX, y + 10.8 + bob, 1.35, 2.1, skinShade);
      ellipse(c, earX, y + 10.7 + bob, 0.85, 1.45, skin);
      c.strokeStyle = '#9c6a46';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(earX + (earX < x + 24 ? 0.2 : -0.2), y + 9.7 + bob);
      c.quadraticCurveTo(earX + (earX < x + 24 ? -0.2 : 0.2), y + 10.8 + bob, earX, y + 11.8 + bob);
      c.stroke();
    }
    const head = [
      [x + 20.2, y + 3.4 + bob],
      [x + 24, y + 2.9 + bob],
      [x + 27.8, y + 3.4 + bob],
      [x + 29.7, y + 5.3 + bob],
      [x + 30.2, y + 8.8 + bob],
      [x + 29.8, y + 11.8 + bob],
      [x + 28.5, y + 14.1 + bob],
      [x + 26.4, y + 15.7 + bob],
      [x + 24, y + 16.2 + bob],
      [x + 21.6, y + 15.7 + bob],
      [x + 19.5, y + 14.1 + bob],
      [x + 18.2, y + 11.8 + bob],
      [x + 17.8, y + 8.8 + bob],
      [x + 18.3, y + 5.3 + bob],
    ];
    poly(
      c,
      head,
      grad(x + 18, y + 3 + bob, x + 30, y + 16 + bob, [
        [0, skinLight],
        [0.42, skin],
        [1, '#c08a5d'],
      ]),
    );
    // Cheek core shadow and soft jaw light.
    poly(
      c,
      [
        [x + 28.2, y + 5.6 + bob],
        [x + 29.4, y + 5.8 + bob],
        [x + 29.8, y + 8.8 + bob],
        [x + 29.4, y + 11.6 + bob],
        [x + 28.2, y + 13.8 + bob],
        [x + 26.6, y + 15.2 + bob],
        [x + 26.4, y + 12.4 + bob],
        [x + 27.4, y + 10.2 + bob],
        [x + 27.6, y + 7.4 + bob],
      ],
      'rgba(160,100,62,.34)',
    );
    poly(
      c,
      [
        [x + 20.4, y + 13.6 + bob],
        [x + 27.6, y + 13.6 + bob],
        [x + 26.8, y + 15.4 + bob],
        [x + 24, y + 16 + bob],
        [x + 21.2, y + 15.4 + bob],
      ],
      'rgba(246,205,166,.45)',
    );
    strokePoly(head, '#4a342552', 0.85);
    // Soft hairline shadow under the cap.
    c.save();
    c.globalAlpha = 0.16;
    c.fillStyle = '#3a2517';
    c.beginPath();
    c.moveTo(x + 18.4, y + 8.4 + bob);
    c.quadraticCurveTo(x + 24, y + 6.4 + bob, x + 29.6, y + 8.4 + bob);
    c.lineTo(x + 29.2, y + 9.6 + bob);
    c.quadraticCurveTo(x + 24, y + 7.8 + bob, x + 18.8, y + 9.6 + bob);
    c.closePath();
    c.fill();
    c.restore();

    // Refined face: almond eyes, natural brows, shaded nose, and soft lips.
    for (const dx of [-2.5, 2.5]) {
      const ex = x + 24 + dx,
        ey = y + 10.15 + bob,
        s = dx < 0 ? -1 : 1;
      ellipse(c, ex, ey + 0.1, 2.05, 1.55, 'rgba(132,86,56,.3)');
      if (blink) {
        c.strokeStyle = '#34271f';
        c.lineWidth = 1.05;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(ex - 1.45, ey - 0.1);
        c.quadraticCurveTo(ex, ey + 0.75, ex + 1.45, ey - 0.1);
        c.stroke();
      } else {
        c.fillStyle = '#f4ecdf';
        c.beginPath();
        c.ellipse(ex, ey, 1.5, 1.05, 0, 0, Math.PI * 2);
        c.fill();
        ellipse(c, ex + 0.05, ey + 0.05, 0.88, 1.0, '#5a4030');
        ellipse(c, ex + 0.05, ey + 0.15, 0.46, 0.52, '#1f1712');
        ellipse(c, ex - 0.35, ey - 0.38, 0.32, 0.32, '#ffffff');
        c.strokeStyle = '#2e231c';
        c.lineWidth = 0.85;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(ex - 1.55, ey - 0.25);
        c.quadraticCurveTo(ex, ey - 1.35, ex + 1.55, ey - 0.25);
        c.stroke();
      }
      c.strokeStyle = hairDark;
      c.lineWidth = 1.1;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(ex - s * 1.8, ey - 1.8);
      c.quadraticCurveTo(ex + s * 0.1, ey - 2.65, ex + s * 2.0, ey - 1.85);
      c.stroke();
    }
    // Nose.
    ellipse(c, x + 24, y + 12.4 + bob, 1.1, 2.1, 'rgba(255,232,206,.2)');
    c.strokeStyle = 'rgba(146,92,60,.55)';
    c.lineWidth = 0.8;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x + 23.25, y + 9.7 + bob);
    c.quadraticCurveTo(x + 22.95, y + 11.5 + bob, x + 22.8, y + 12.9 + bob);
    c.stroke();
    c.strokeStyle = skinShade;
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(x + 22.9, y + 13.5 + bob);
    c.quadraticCurveTo(x + 24, y + 14.2 + bob, x + 25.1, y + 13.5 + bob);
    c.stroke();
    ellipse(c, x + 24.2, y + 12.5 + bob, 0.85, 1.0, 'rgba(255,238,214,.5)');
    // Mouth.
    c.strokeStyle = '#8b5445';
    c.lineWidth = 1;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x + 21.9, y + 14.95 + bob);
    c.quadraticCurveTo(x + 24, y + 15.45 + bob, x + 26.1, y + 14.95 + bob);
    c.stroke();
    c.strokeStyle = '#b17660';
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(x + 22.7, y + 15.55 + bob);
    c.quadraticCurveTo(x + 24, y + 16 + bob, x + 25.3, y + 15.55 + bob);
    c.stroke();
    ellipse(c, x + 24, y + 16.05 + bob, 1.4, 0.4, 'rgba(255,232,208,.25)');

    // Low-poly hair shapes.
    if (trader) {
      poly(
        c,
        [
          [x + 18.2, y + 6.4 + bob],
          [x + 29.8, y + 6.4 + bob],
          [x + 28.4, y + 2 + bob],
          [x + 19.6, y + 2 + bob],
        ],
        '#463930',
      );
      c.fillStyle = '#e2bd6d';
      c.fillRect(x + 19.5, y + 6 + bob, 9, 1.5);
    } else {
      const drawCap = () => {
        c.fillStyle = hair;
        c.beginPath();
        c.moveTo(x + 17.7, y + 9.1 + bob);
        c.quadraticCurveTo(x + 17.1, y + 5.2 + bob, x + 20.4, y + 3 + bob);
        c.quadraticCurveTo(x + 24, y + 1.9 + bob, x + 27.6, y + 3 + bob);
        c.quadraticCurveTo(x + 30.9, y + 5.2 + bob, x + 30.3, y + 9.1 + bob);
        c.quadraticCurveTo(x + 28.6, y + 6.5 + bob, x + 24, y + 7 + bob);
        c.quadraticCurveTo(x + 19.4, y + 6.5 + bob, x + 17.7, y + 9.1 + bob);
        c.closePath();
        c.fill();
        c.strokeStyle = hairDark;
        c.lineWidth = 0.8;
        c.stroke();
        // Soft highlight sweep across the crown.
        c.strokeStyle = hairMid;
        c.lineWidth = 1.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x + 19.6, y + 5.4 + bob);
        c.quadraticCurveTo(x + 22.4, y + 3.5 + bob, x + 25, y + 4.2 + bob);
        c.stroke();
      };
      const sideburn = (side) =>
        poly(
          c,
          [
            [x + 24 + side * 6.5, y + 8.6 + bob],
            [x + 24 + side * 6.3, y + 12 + bob],
            [x + 24 + side * 5.3, y + 10.8 + bob],
            [x + 24 + side * 5.4, y + 8 + bob],
          ],
          hair,
        );
      if (style === 'short') {
        drawCap();
        sideburn(-1);
        sideburn(1);
        c.strokeStyle = hairMid;
        c.lineWidth = 1.1;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x + 19.4, y + 5.6 + bob);
        c.quadraticCurveTo(x + 21, y + 4.2 + bob, x + 22.6, y + 4.5 + bob);
        c.moveTo(x + 24.4, y + 4.1 + bob);
        c.quadraticCurveTo(x + 25.8, y + 3.8 + bob, x + 27.1, y + 4.6 + bob);
        c.stroke();
      } else if (style === 'long') {
        drawCap();
        poly(
          c,
          [
            [x + 17.5, y + 8 + bob],
            [x + 16.8, y + 21 + bob],
            [x + 19.2, y + 22.4 + bob],
            [x + 20.1, y + 9.4 + bob],
          ],
          hair,
        );
        poly(
          c,
          [
            [x + 30.5, y + 8 + bob],
            [x + 31.2, y + 21 + bob],
            [x + 28.8, y + 22.4 + bob],
            [x + 27.9, y + 9.4 + bob],
          ],
          hair,
        );
        c.fillStyle = hairMid;
        c.fillRect(x + 17.7, y + 12 + bob, 1.2, 8);
        c.fillRect(x + 29.1, y + 12 + bob, 1.2, 8);
      } else if (style === 'ponytail') {
        drawCap();
        sideburn(-1);
        c.fillStyle = look.trim;
        c.fillRect(x + 29.4, y + 6.8 + bob, 3.2, 1.8);
      } else if (style === 'bun') {
        drawCap();
        const bun = [
          [x + 20.4, y + 3 + bob],
          [x + 21.6, y + 0.4 + bob],
          [x + 26.4, y + 0.4 + bob],
          [x + 27.6, y + 3 + bob],
          [x + 26.4, y + 5.4 + bob],
          [x + 21.6, y + 5.4 + bob],
        ];
        poly(c, bun, hair);
        strokePoly(bun, hairDark, 0.8);
        c.fillStyle = hairDark;
        c.fillRect(x + 24, y + 0.6 + bob, 1.4, 4.6);
      } else if (style === 'spiky') {
        drawCap();
        for (const [px, py, tx, ty] of [
          [18.6, 6.4, 19.8, -1],
          [21, 4.8, 23, -3],
          [24, 4.4, 26, -2.4],
          [27, 4.8, 29, -0.6],
          [29.4, 6.4, 30.2, 0.8],
        ])
          poly(
            c,
            [
              [x + px - 1.5, y + py + bob],
              [x + tx, y + ty + bob],
              [x + px + 1.5, y + py + bob],
            ],
            hair,
          );
        c.fillStyle = hairMid;
        c.fillRect(x + 21.2, y + 4.4 + bob, 1.4, 1.6);
        c.fillRect(x + 25.4, y + 4.2 + bob, 1.4, 1.6);
      } else if (style === 'bob') {
        drawCap();
        poly(
          c,
          [
            [x + 17.2, y + 8 + bob],
            [x + 16.4, y + 15.4 + bob],
            [x + 19.4, y + 16.4 + bob],
            [x + 19.8, y + 9 + bob],
          ],
          hair,
        );
        poly(
          c,
          [
            [x + 30.8, y + 8 + bob],
            [x + 31.6, y + 15.4 + bob],
            [x + 28.6, y + 16.4 + bob],
            [x + 28.2, y + 9 + bob],
          ],
          hair,
        );
        poly(
          c,
          [
            [x + 19.2, y + 6.8 + bob],
            [x + 24, y + 9.2 + bob],
            [x + 28.8, y + 6.8 + bob],
            [x + 28.4, y + 5.2 + bob],
            [x + 19.6, y + 5.2 + bob],
          ],
          hair,
        );
        c.fillStyle = hairMid;
        c.fillRect(x + 17.8, y + 11 + bob, 1.2, 3.4);
        c.fillRect(x + 29, y + 11 + bob, 1.2, 3.4);
      } else if (style === 'braids') {
        drawCap();
        for (const side of [-1, 1]) {
          const bx = x + 24 + side * 8.6;
          for (let i = 0; i < 5; i++) {
            const ox = side * (i % 2 ? 0.7 : -0.5);
            c.fillStyle = i % 2 ? hairMid : hair;
            c.fillRect(bx + ox - 1.5, y + 10.6 + i * 3 + bob, 3, 2.6);
            c.fillStyle = hairDark;
            c.fillRect(bx + ox - 1.5, y + 12.5 + i * 3 + bob, 3, 0.6);
          }
          c.fillStyle = look.trim;
          c.fillRect(bx - 1.8, y + 25.6 + bob, 3.6, 1.8);
          c.fillStyle = hairDark;
          c.fillRect(bx - 1.4, y + 27.4 + bob, 2.8, 2.4);
        }
        poly(
          c,
          [
            [x + 19.2, y + 6.8 + bob],
            [x + 24, y + 9.2 + bob],
            [x + 28.8, y + 6.8 + bob],
            [x + 28.4, y + 5.2 + bob],
            [x + 19.6, y + 5.2 + bob],
          ],
          hair,
        );
      } else if (style === 'mohawk') {
        c.fillStyle = hairDark;
        c.globalAlpha = 0.14;
        c.beginPath();
        c.moveTo(x + 18, y + 8.4 + bob);
        c.lineTo(x + 19, y + 4.8 + bob);
        c.lineTo(x + 24, y + 3.8 + bob);
        c.lineTo(x + 29, y + 4.8 + bob);
        c.lineTo(x + 30, y + 8.4 + bob);
        c.lineTo(x + 27, y + 6.7 + bob);
        c.lineTo(x + 24, y + 7.1 + bob);
        c.lineTo(x + 21, y + 6.7 + bob);
        c.closePath();
        c.fill();
        c.globalAlpha = 1;
        const fin = [
          [x + 21.5, y + 7.9 + bob],
          [x + 21.3, y + 2.6 + bob],
          [x + 22.8, y + 3.6 + bob],
          [x + 24, y - 3.2 + bob],
          [x + 25.2, y + 3.6 + bob],
          [x + 26.7, y + 2.6 + bob],
          [x + 26.5, y + 7.9 + bob],
        ];
        poly(c, fin, hair);
        strokePoly(fin, hairDark, 0.9);
        poly(
          c,
          [
            [x + 24, y - 2 + bob],
            [x + 25.2, y + 3.6 + bob],
            [x + 26.7, y + 2.6 + bob],
            [x + 26.4, y + 7.2 + bob],
            [x + 24.4, y + 7.3 + bob],
            [x + 24.4, y + 3 + bob],
          ],
          hairDark,
        );
      } else if (style === 'afro') {
        for (const [ox, oy, r] of [
          [17.4, 5.8, 4],
          [21, 3.2, 4.2],
          [25, 2.8, 4.3],
          [28.8, 4.4, 4],
          [31, 7, 3.4],
        ])
          ellipse(c, x + ox, y + oy + bob, r, r, hair);
        poly(
          c,
          [
            [x + 18.2, y + 8.4 + bob],
            [x + 19.4, y + 5.8 + bob],
            [x + 24, y + 5.4 + bob],
            [x + 28.6, y + 5.8 + bob],
            [x + 29.8, y + 8.4 + bob],
            [x + 27.4, y + 6.9 + bob],
            [x + 24, y + 7 + bob],
            [x + 20.6, y + 6.9 + bob],
          ],
          hair,
        );
        c.fillStyle = hairMid;
        c.fillRect(x + 19.6, y + 4.6 + bob, 2.2, 1.5);
        c.fillRect(x + 24.4, y + 3.4 + bob, 2.8, 1.5);
        c.fillRect(x + 28.4, y + 5 + bob, 1.4, 1.5);
      } else if (style === 'twintails') {
        drawCap();
        for (const side of [-1, 1]) {
          const bx = x + 24 + side * 9.2;
          c.fillStyle = hair;
          c.fillRect(bx - 1.5, y + 8 + bob, 3, 2.6);
          c.fillStyle = look.trim;
          c.fillRect(bx - 1.7, y + 10.2 + bob, 3.4, 1.6);
        }
        poly(
          c,
          [
            [x + 19.2, y + 6.8 + bob],
            [x + 24, y + 9.2 + bob],
            [x + 28.8, y + 6.8 + bob],
            [x + 28.4, y + 5.2 + bob],
            [x + 19.6, y + 5.2 + bob],
          ],
          hair,
        );
      }
    }

    // Beard styles share the hair color.
    const beards = ['none', 'stubble', 'mustache', 'goatee', 'full', 'long', 'mutton', 'wizard'];
    const beard = beards.includes(pose.beardStyle) ? pose.beardStyle : 'none';
    if (!trader && beard !== 'none') {
      const bStroke = (pts, color, w = 0.7) => strokePoly(pts, color, w);
      if (beard === 'stubble') {
        c.save();
        c.globalAlpha = 0.32;
        c.fillStyle = hairDark;
        c.beginPath();
        c.moveTo(x + 18.8, y + 11.8 + bob);
        c.lineTo(x + 29.2, y + 11.8 + bob);
        c.lineTo(x + 28.8, y + 14.5 + bob);
        c.quadraticCurveTo(x + 26, y + 17.4 + bob, x + 24, y + 17.6 + bob);
        c.quadraticCurveTo(x + 22, y + 17.4 + bob, x + 19.2, y + 14.5 + bob);
        c.closePath();
        c.fill();
        c.restore();
      } else if (beard === 'mustache') {
        poly(
          c,
          [
            [x + 24, y + 14.3 + bob],
            [x + 21.8, y + 13.7 + bob],
            [x + 19.7, y + 14.5 + bob],
            [x + 21.4, y + 15.1 + bob],
            [x + 24, y + 14.9 + bob],
          ],
          hair,
        );
        poly(
          c,
          [
            [x + 24, y + 14.3 + bob],
            [x + 26.2, y + 13.7 + bob],
            [x + 28.3, y + 14.5 + bob],
            [x + 26.6, y + 15.1 + bob],
            [x + 24, y + 14.9 + bob],
          ],
          hair,
        );
        bStroke(
          [
            [x + 24, y + 14.3 + bob],
            [x + 21.8, y + 13.7 + bob],
            [x + 19.7, y + 14.5 + bob],
          ],
          hairDark,
          0.6,
        );
        bStroke(
          [
            [x + 24, y + 14.3 + bob],
            [x + 26.2, y + 13.7 + bob],
            [x + 28.3, y + 14.5 + bob],
          ],
          hairDark,
          0.6,
        );
      } else if (beard === 'goatee') {
        poly(
          c,
          [
            [x + 24, y + 14.3 + bob],
            [x + 21.8, y + 13.7 + bob],
            [x + 19.9, y + 14.4 + bob],
            [x + 21.6, y + 15 + bob],
            [x + 24, y + 14.8 + bob],
          ],
          hair,
        );
        poly(
          c,
          [
            [x + 24, y + 14.3 + bob],
            [x + 26.2, y + 13.7 + bob],
            [x + 28.1, y + 14.4 + bob],
            [x + 26.4, y + 15 + bob],
            [x + 24, y + 14.8 + bob],
          ],
          hair,
        );
        const g = [
          [x + 22.4, y + 15.4 + bob],
          [x + 25.6, y + 15.4 + bob],
          [x + 25.2, y + 17.7 + bob],
          [x + 24, y + 18.6 + bob],
          [x + 22.8, y + 17.7 + bob],
        ];
        poly(c, g, hair);
        bStroke(g, hairDark, 0.7);
        c.fillStyle = hairMid;
        c.fillRect(x + 23.4, y + 16.2 + bob, 1.2, 2);
      } else if (beard === 'full' || beard === 'long') {
        const jaw =
          beard === 'long'
            ? [
                [x + 18.4, y + 11.4 + bob],
                [x + 29.6, y + 11.4 + bob],
                [x + 29.2, y + 15.4 + bob],
                [x + 27.6, y + 18 + bob],
                [x + 27, y + 23 + bob],
                [x + 24, y + 27.2 + bob],
                [x + 21, y + 23 + bob],
                [x + 20.4, y + 18 + bob],
                [x + 18.8, y + 15.4 + bob],
              ]
            : [
                [x + 18.6, y + 11.6 + bob],
                [x + 29.4, y + 11.6 + bob],
                [x + 29, y + 14.8 + bob],
                [x + 27.2, y + 16.8 + bob],
                [x + 24, y + 18.3 + bob],
                [x + 20.8, y + 16.8 + bob],
                [x + 19, y + 14.8 + bob],
              ];
        poly(c, jaw, hair);
        bStroke(jaw, hairDark, 0.8);
        c.fillStyle = hairMid;
        if (beard === 'long') {
          c.fillRect(x + 21.2, y + 16.6 + bob, 1.3, 8);
          c.fillRect(x + 23.3, y + 17.2 + bob, 1.2, 9);
          c.fillRect(x + 25.6, y + 16.6 + bob, 1.3, 8);
          c.fillStyle = hairDark;
          c.fillRect(x + 22.4, y + 18 + bob, 0.8, 8);
          c.fillRect(x + 24.8, y + 18.4 + bob, 0.8, 7.6);
        } else {
          c.fillRect(x + 20.6, y + 14 + bob, 1.2, 2.4);
          c.fillRect(x + 22.4, y + 16 + bob, 1.2, 1.6);
          c.fillRect(x + 25.6, y + 16 + bob, 1.2, 1.6);
          c.fillRect(x + 27, y + 14 + bob, 1.2, 2.4);
        }
        poly(
          c,
          [
            [x + 24, y + 14.1 + bob],
            [x + 21.8, y + 13.5 + bob],
            [x + 20.1, y + 14.3 + bob],
            [x + 21.8, y + 15 + bob],
            [x + 24, y + 14.8 + bob],
          ],
          hairMid,
        );
        poly(
          c,
          [
            [x + 24, y + 14.1 + bob],
            [x + 26.2, y + 13.5 + bob],
            [x + 27.9, y + 14.3 + bob],
            [x + 26.2, y + 15 + bob],
            [x + 24, y + 14.8 + bob],
          ],
          hairMid,
        );
        c.fillStyle = '#7a4034';
        c.fillRect(x + 23, y + 15.3 + bob, 2, 0.7);
      } else if (beard === 'mutton') {
        const left = [
          [x + 18.3, y + 10.2 + bob],
          [x + 20.8, y + 11.2 + bob],
          [x + 21.2, y + 14.4 + bob],
          [x + 23.2, y + 15.8 + bob],
          [x + 23.4, y + 17.4 + bob],
          [x + 20.4, y + 16.8 + bob],
          [x + 18.7, y + 14.2 + bob],
        ];
        const right = left.map(([px, py]) => [x * 2 + 48 - px, py]);
        poly(c, left, hair);
        bStroke(left, hairDark, 0.7);
        poly(c, right, hair);
        bStroke(right, hairDark, 0.7);
        c.fillStyle = hairMid;
        c.fillRect(x + 19.4, y + 12.4 + bob, 1.2, 3.2);
        c.fillRect(x + 27.4, y + 12.4 + bob, 1.2, 3.2);
      } else if (beard === 'wizard') {
        const outer = [
          [x + 18.2, y + 11 + bob],
          [x + 29.8, y + 11 + bob],
          [x + 29.6, y + 17 + bob],
          [x + 28.2, y + 23 + bob],
          [x + 26, y + 28 + bob],
          [x + 24, y + 32.5 + bob],
          [x + 22, y + 28 + bob],
          [x + 19.8, y + 23 + bob],
          [x + 18.4, y + 17 + bob],
        ];
        poly(c, outer, hair);
        bStroke(outer, hairDark, 0.8);
        poly(
          c,
          [
            [x + 20.4, y + 13 + bob],
            [x + 25, y + 13.4 + bob],
            [x + 26, y + 21 + bob],
            [x + 24, y + 29 + bob],
            [x + 22.4, y + 22 + bob],
          ],
          hairMid,
        );
        c.fillStyle = hairDark;
        c.fillRect(x + 21.4, y + 16 + bob, 0.9, 9);
        c.fillRect(x + 24.2, y + 18 + bob, 0.9, 8);
        c.fillRect(x + 26.2, y + 15 + bob, 0.9, 8);
        c.fillStyle = hairLight;
        c.fillRect(x + 22.4, y + 15 + bob, 0.8, 10);
        c.fillRect(x + 25.1, y + 16 + bob, 0.8, 8);
        poly(
          c,
          [
            [x + 24, y + 13.8 + bob],
            [x + 21.6, y + 13.2 + bob],
            [x + 19.7, y + 14.1 + bob],
            [x + 21.6, y + 14.8 + bob],
            [x + 24, y + 14.6 + bob],
          ],
          hairMid,
        );
        poly(
          c,
          [
            [x + 24, y + 13.8 + bob],
            [x + 26.4, y + 13.2 + bob],
            [x + 28.3, y + 14.1 + bob],
            [x + 26.4, y + 14.8 + bob],
            [x + 24, y + 14.6 + bob],
          ],
          hairMid,
        );
      }
    }

    // Sword or tool in the right hand.
    if (!trader) {
      c.save();
      c.translate(x + 35.6 + swing * 0.55, y + 35.6 + bob);
      c.rotate(
        active
          ? kind === 'fish'
            ? -0.4 + actionP * 0.9
            : -1.1 + actionP * 2.2
          : fishing
            ? 0.16 + Math.sin(now / 650) * 0.035
            : 0.35,
      );
      const toolScale = active ? 1 : fishing ? 0.8 : 0.7;
      c.scale(toolScale, toolScale);
      handTool(c, kind, pose.weapon);
      c.restore();
    }
  }

  Object.assign(Art, { person: classicHero, handTool });
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
