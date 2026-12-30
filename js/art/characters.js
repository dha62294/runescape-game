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
      const blade = weapon === 'iron' ? '#dce9e9' : weapon === 'bronze' ? '#ca9570' : '#c1a276';
      c.strokeStyle = '#795337';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(0, 4);
      c.lineTo(0, -5);
      c.stroke();
      c.strokeStyle = '#d8bb80';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-5, -5);
      c.lineTo(5, -5);
      c.stroke();
      poly(
        c,
        [
          [-3, -6],
          [-3, -25],
          [0, -29],
          [3, -25],
          [3, -6],
        ],
        blade,
      );
      c.strokeStyle = '#ffffff88';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-1, -9);
      c.lineTo(-1, -25);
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
    const kind = active ? pose.action.kind : 'combat';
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

    // Long, straight blocky legs with angular boots.
    const drawLeg = (lx, st, side) => {
      const ly = y + 28.5 + bob * 0.15;
      const leg = [
        [lx - 3, ly],
        [lx + 3, ly],
        [lx + 2.8 + st * 0.2, ly + 14],
        [lx - 2.8 + st * 0.2, ly + 14],
      ];
      poly(c, leg, look.pants);
      strokePoly(leg, outline, 0.8);
      c.fillStyle = 'rgba(0,0,0,.14)';
      c.fillRect(lx + (side < 0 ? 1.2 : -2.5) + st * 0.3, ly + 1, 1.5, 12);
      if (isPlate) {
        const g =
          armor === 'steel'
            ? { c: '#8fa4b8', l: '#d5e2ee' }
            : armor === 'antidragon'
              ? { c: '#5b2326', l: '#d9a654' }
              : { c: '#7f8d93', l: '#b8c4c7' };
        c.fillStyle = g.c;
        c.fillRect(lx - 2.6 + st * 0.4, ly + 6, 5.2, 7);
        c.fillStyle = g.l;
        c.fillRect(lx + (side < 0 ? -2.2 : 1) + st * 0.4, ly + 6.2, 1.3, 6.4);
        if (armor === 'antidragon') {
          c.fillStyle = '#e3b35f';
          c.fillRect(lx - 2.6 + st * 0.4, ly + 12.2, 5.2, 1);
        }
      }
      const foot = [
        [lx - 3.6 + st * 0.3 + side * 0.5, ly + 12.7],
        [lx + 3.6 + st * 0.3 + side * 0.5, ly + 12.7],
        [lx + 4.6 + st * 0.3 + side * 1.3, ly + 15],
        [lx + 4.3 + st * 0.3 + side * 1.5, ly + 16.5],
        [lx - 4 + st * 0.3 + side * 0.5, ly + 16.5],
        [lx - 3.8 + st * 0.3 + side * 0.5, ly + 14.3],
      ];
      poly(c, foot, look.boot);
      strokePoly(foot, '#1d1511cc', 0.8);
      c.fillStyle = look.bootLight;
      c.fillRect(lx - 2.8 + st * 0.3 + side * 0.5, ly + 12.9, 6, 1.4);
      c.fillStyle = '#211815';
      c.fillRect(lx - 3.9 + st * 0.3 + side * 0.5, ly + 15.6, 8, 1);
      if (isPlate) ellipse(c, lx + side * 0.5 + st * 0.3, ly + 14.2, 1.6, 0.8, '#e8f1f3aa');
    };
    drawLeg(x + 18.5, step, -1);
    drawLeg(x + 29.5, -step, 1);

    // Straight broad torso, tapered at the waist.
    c.fillStyle = look.shade;
    const torso = [
      [x + 13.5, y + 16.4 + bob],
      [x + 24, y + 15.2 + bob],
      [x + 34.5, y + 16.4 + bob],
      [x + 31.8, y + 30.4 + bob],
      [x + 24, y + 31.6 + bob],
      [x + 16.2, y + 30.4 + bob],
    ];
    poly(c, torso, look.shade);
    poly(
      c,
      [
        [x + 15, y + 16.8 + bob],
        [x + 24, y + 15.8 + bob],
        [x + 33, y + 16.8 + bob],
        [x + 30.8, y + 29.6 + bob],
        [x + 24, y + 30.8 + bob],
        [x + 17.2, y + 29.6 + bob],
      ],
      look.tunic,
    );
    strokePoly(torso, outline, 0.9);

    if (isPlate) {
      const chest = [
        [x + 16, y + 18 + bob],
        [x + 24, y + 16.8 + bob],
        [x + 32, y + 18 + bob],
        [x + 30.6, y + 28.8 + bob],
        [x + 24, y + 30.2 + bob],
        [x + 17.4, y + 28.8 + bob],
      ];
      poly(c, chest, m.base);
      poly(
        c,
        [
          [x + 16.4, y + 18.3 + bob],
          [x + 24, y + 17.2 + bob],
          [x + 24, y + 29.4 + bob],
          [x + 17.8, y + 28.2 + bob],
        ],
        m.light,
      );
      strokePoly(chest, m.dark, 1);
      c.strokeStyle = m.accent;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 24, y + 17.6 + bob);
      c.lineTo(x + 24, y + 29.5 + bob);
      c.stroke();
      c.strokeStyle = m.dark;
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(x + 18, y + 23 + bob);
      c.lineTo(x + 30, y + 23 + bob);
      c.moveTo(x + 18.3, y + 26.2 + bob);
      c.lineTo(x + 29.7, y + 26.2 + bob);
      c.stroke();
      c.strokeStyle = m.trim;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(x + 17.2, y + 28.4 + bob);
      c.lineTo(x + 30.8, y + 28.4 + bob);
      c.stroke();
      for (const rx of [18.6, 29.4]) ((c.fillStyle = m.accent), c.fillRect(rx - 0.6, y + 19.9 + bob, 1.2, 1.2));
      if (armor === 'steel') {
        poly(
          c,
          [
            [x + 24, y + 19.4 + bob],
            [x + 27, y + 22.4 + bob],
            [x + 24, y + 26.6 + bob],
            [x + 21, y + 22.4 + bob],
          ],
          '#4d79a8',
        );
        c.fillStyle = '#a7d2f2';
        c.fillRect(x + 23.4, y + 21.6 + bob, 1.2, 1.8);
      } else if (armor === 'antidragon') {
        c.strokeStyle = '#dda05b';
        c.lineWidth = 0.9;
        for (const [dy, hh] of [
          [21, 4],
          [24.2, 4.6],
          [27, 5],
        ]) {
          c.beginPath();
          c.moveTo(x + 24 - hh, y + dy + bob);
          c.lineTo(x + 24, y + dy + 1.7 + bob);
          c.lineTo(x + 24 + hh, y + dy + bob);
          c.stroke();
        }
        poly(
          c,
          [
            [x + 24, y + 19.3 + bob],
            [x + 27, y + 22.2 + bob],
            [x + 24, y + 27.2 + bob],
            [x + 21, y + 22.2 + bob],
          ],
          '#e3b35f',
        );
        poly(
          c,
          [
            [x + 24, y + 21 + bob],
            [x + 25.6, y + 22.6 + bob],
            [x + 24, y + 25.4 + bob],
            [x + 22.4, y + 22.6 + bob],
          ],
          '#f08b36',
        );
      }
    } else if (!trader && armor === 'leather') {
      poly(
        c,
        [
          [x + 16.8, y + 18 + bob],
          [x + 24, y + 17 + bob],
          [x + 31.4, y + 18 + bob],
          [x + 30.4, y + 28.8 + bob],
          [x + 24, y + 30 + bob],
          [x + 17.8, y + 28.8 + bob],
        ],
        '#8f5b34',
      );
      c.fillStyle = '#7c4d2b';
      c.beginPath();
      c.moveTo(x + 24, y + 17 + bob);
      c.lineTo(x + 31.4, y + 18 + bob);
      c.lineTo(x + 30.4, y + 28.8 + bob);
      c.lineTo(x + 24, y + 30 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#55341d';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(x + 17.8, y + 18.8 + bob);
      c.lineTo(x + 30, y + 27.6 + bob);
      c.stroke();
      c.strokeStyle = '#d9b77b';
      c.lineWidth = 0.9;
      c.setLineDash([1.8, 1.8]);
      c.beginPath();
      c.moveTo(x + 18.4, y + 21 + bob);
      c.lineTo(x + 18.4, y + 28 + bob);
      c.moveTo(x + 29.4, y + 21 + bob);
      c.lineTo(x + 29.4, y + 28 + bob);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#e0bd7c';
      c.fillRect(x + 21.2, y + 20.8 + bob, 1.5, 1.5);
      c.fillRect(x + 27.3, y + 20.8 + bob, 1.5, 1.5);
      c.strokeStyle = look.trim;
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(x + 17.6, y + 28.2 + bob);
      c.lineTo(x + 30.6, y + 28.2 + bob);
      c.stroke();
    } else {
      poly(
        c,
        [
          [x + 20, y + 16.5 + bob],
          [x + 28, y + 16.5 + bob],
          [x + 24, y + 21.8 + bob],
        ],
        look.trim,
      );
      poly(
        c,
        [
          [x + 24, y + 19.6 + bob],
          [x + 22, y + 17 + bob],
          [x + 24, y + 17.8 + bob],
          [x + 26, y + 17 + bob],
        ],
        look.tunicLight,
      );
      c.strokeStyle = look.shade;
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(x + 24, y + 21.4 + bob);
      c.lineTo(x + 24, y + 28.8 + bob);
      c.stroke();
    }

    // Buckle belt on light outfits.
    if (!isPlate) {
      c.fillStyle = '#4a3323';
      c.fillRect(x + 16, y + 28.4 + bob, 16, 3.2);
      c.fillStyle = look.trim;
      c.fillRect(x + 22.6, y + 28 + bob, 3, 4);
    }

    // Long straight arms with large square hands.
    for (const side of [-1, 1]) {
      const sw = side * swing;
      const sx = x + 24 + side * 11.5 + sw * 0.55,
        top = y + 17 + bob;
      const arm = [
        [sx - 3, top],
        [sx + 3, top],
        [sx + 3.2 + sw * 0.15, top + 17],
        [sx - 2.8 + sw * 0.15, top + 17],
      ];
      poly(c, arm, look.sleeve);
      strokePoly(arm, outline, 0.85);
      c.fillStyle = 'rgba(0,0,0,.1)';
      c.fillRect(sx + (side < 0 ? 1.2 : -2.6) + sw * 0.1, top + 1, 1.4, 14.8);
      if (isPlate) {
        if (armor === 'steel') {
          c.fillStyle = '#8fa4b8';
          c.fillRect(sx - 3.1, top + 11.4, 6.2, 5.2);
          c.fillStyle = '#e4eef6';
          c.fillRect(sx + (side < 0 ? -2.5 : 1.2), top + 11.6, 1.4, 4.8);
          c.fillStyle = '#d3b66d';
          c.fillRect(sx - 3.1, top + 16, 6.2, 0.9);
        } else if (armor === 'antidragon') {
          c.fillStyle = '#5b2326';
          c.fillRect(sx - 3.1, top + 11.4, 6.2, 5.2);
          c.fillStyle = '#a94637';
          c.fillRect(sx - 2.7, top + 11.6, 5.4, 3.6);
          c.fillStyle = '#e3b35f';
          c.fillRect(sx - 3.1, top + 15.7, 6.2, 1.1);
        } else {
          c.fillStyle = '#7f8d93';
          c.fillRect(sx - 3.1, top + 11.4, 6.2, 5.2);
          c.fillStyle = '#b8c4c7';
          c.fillRect(sx + (side < 0 ? -2.5 : 1.2), top + 11.6, 1.4, 4.8);
        }
      } else if (!trader && armor === 'leather') {
        c.fillStyle = '#5d3a22';
        c.fillRect(sx - 3, top + 12.4, 6, 1.4);
      }
      const hx2 = sx + side * 0.55 + sw * 0.15,
        hy2 = top + 17.1;
      const hand = [
        [hx2 - 3.1, hy2],
        [hx2 + 3.1, hy2],
        [hx2 + 3.1, hy2 + 5.8],
        [hx2 - 3.1, hy2 + 5.8],
      ];
      poly(c, hand, skin);
      strokePoly(hand, '#3c2c22aa', 0.85);
      c.fillStyle = skinShade;
      c.fillRect(hx2 + side * 1.2, hy2 + 0.4, 1.4, 5);
      c.fillStyle = skinLight;
      c.fillRect(hx2 + (side < 0 ? -2.5 : 1.2), hy2 + 0.4, 1.3, 2.2);
    }

    // Classic kite shield in the off-hand.
    if (!trader && armor !== 'cloth') {
      const sh =
        armor === 'steel'
          ? { outer: '#5a6f83', face: '#b8c9d8', edge: '#d3b66d', boss: '#4d79a8' }
          : armor === 'antidragon'
            ? { outer: '#3d171d', face: '#7f2b27', edge: '#e3b35f', boss: '#f08b36' }
            : armor === 'iron'
              ? { outer: '#56666e', face: '#99a6ab', edge: '#cdb783', boss: '#e4eded' }
              : { outer: '#55341d', face: '#84532f', edge: '#d3b176', boss: '#e0bd7c' };
      const bx = x + 10.4,
        by = y + 27 + bob;
      const outer = [
        [bx - 4.6, by - 6],
        [bx + 3.4, by - 6],
        [bx + 4, by + 2],
        [bx - 0.4, by + 9],
        [bx - 5, by + 2],
      ];
      const inner = [
        [bx - 3.7, by - 5.2],
        [bx + 2.6, by - 5.2],
        [bx + 3.1, by + 1.7],
        [bx - 0.4, by + 7.5],
        [bx - 4.1, by + 1.7],
      ];
      poly(c, outer, sh.outer);
      poly(c, inner, sh.face);
      strokePoly(inner, sh.edge, 1);
      c.fillStyle = sh.boss;
      c.fillRect(bx - 1.4, by - 0.7, 2.2, 2.4);
      c.strokeStyle = sh.edge;
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(bx - 0.4, by - 4.8);
      c.lineTo(bx - 0.4, by + 6.4);
      c.moveTo(bx - 3.4, by + 0.2);
      c.lineTo(bx + 2.4, by + 0.2);
      c.stroke();
    }

    // Flat blocky shoulder pads.
    for (const sx of [13, 35]) {
      const side = sx < 24 ? -1 : 1;
      if (isPlate) {
        if (armor === 'antidragon') {
          poly(
            c,
            [
              [x + sx + side * 2, y + 17.6 + bob],
              [x + sx + side * 7, y + 12 + bob],
              [x + sx + side * 5.2, y + 18.6 + bob],
            ],
            '#e3b35f',
          );
          const pad = [
            [x + sx - 5.2, y + 16.8 + bob],
            [x + sx + 5.2, y + 16.8 + bob],
            [x + sx + 4.2, y + 22 + bob],
            [x + sx - 4.2, y + 22 + bob],
          ];
          poly(c, pad, '#5b2326');
          strokePoly(pad, '#e3b35f', 1);
          poly(
            c,
            [
              [x + sx - 4.4, y + 17.3 + bob],
              [x + sx + 4.4, y + 17.3 + bob],
              [x + sx + 3.4, y + 20 + bob],
              [x + sx - 3.4, y + 20 + bob],
            ],
            '#a94637',
          );
          c.fillStyle = '#f08b36';
          c.fillRect(x + sx - 0.8, y + 20 + bob, 1.6, 1.6);
        } else {
          const pad = [
            [x + sx - 5.4, y + 16.8 + bob],
            [x + sx + 5.4, y + 16.8 + bob],
            [x + sx + 4.3, y + 22.2 + bob],
            [x + sx - 4.3, y + 22.2 + bob],
          ];
          poly(c, pad, armor === 'steel' ? '#5a6f83' : '#56666e');
          strokePoly(pad, outline, 0.8);
          poly(
            c,
            [
              [x + sx - 4.7, y + 17.2 + bob],
              [x + sx + 4.7, y + 17.2 + bob],
              [x + sx + 3.7, y + 21.6 + bob],
              [x + sx - 3.7, y + 21.6 + bob],
            ],
            armor === 'steel' ? '#b8c9d8' : '#99a6ab',
          );
          poly(
            c,
            [
              [x + sx - 4, y + 17.5 + bob],
              [x + sx + 4, y + 17.5 + bob],
              [x + sx + 3, y + 19.6 + bob],
              [x + sx - 3, y + 19.6 + bob],
            ],
            armor === 'steel' ? '#e4eef6' : '#c2ced1',
          );
          c.strokeStyle = m.trim;
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(x + sx - 3.8, y + 21.6 + bob);
          c.lineTo(x + sx + 3.8, y + 21.6 + bob);
          c.stroke();
          c.fillStyle = m.accent;
          c.fillRect(x + sx - 0.6, y + 20 + bob, 1.2, 1.2);
        }
      } else if (!trader && armor === 'leather') {
        const pad = [
          [x + sx - 4.4, y + 16.8 + bob],
          [x + sx + 4.4, y + 16.8 + bob],
          [x + sx + 3.8, y + 21.4 + bob],
          [x + sx - 3.8, y + 21.4 + bob],
        ];
        poly(c, pad, '#7a4b2b');
        strokePoly(pad, outline, 0.8);
        c.fillStyle = '#b07b49';
        c.fillRect(x + sx - 3.2, y + 17.3 + bob, 6.4, 1.5);
        c.fillStyle = '#e0bd7c';
        c.fillRect(x + sx - 0.6, y + 19.8 + bob, 1.2, 1.2);
      }
    }

    // Neck, small blocky ears, and classic low-poly head.
    c.fillStyle = skinShade;
    c.fillRect(x + 21.4, y + 13.4 + bob, 5.2, 4);
    c.fillStyle = skin;
    c.fillRect(x + 16.7, y + 9.8 + bob, 1.9, 2.8);
    c.fillRect(x + 29.4, y + 9.8 + bob, 1.9, 2.8);
    c.strokeStyle = '#4a342566';
    c.lineWidth = 0.8;
    c.strokeRect(x + 16.7, y + 9.8 + bob, 1.9, 2.8);
    c.strokeRect(x + 29.4, y + 9.8 + bob, 1.9, 2.8);
    const head = [
      [x + 19, y + 3.6 + bob],
      [x + 29, y + 3.6 + bob],
      [x + 30.2, y + 5 + bob],
      [x + 30.4, y + 10.4 + bob],
      [x + 29.4, y + 13.3 + bob],
      [x + 27.4, y + 15.4 + bob],
      [x + 24, y + 16.2 + bob],
      [x + 20.6, y + 15.4 + bob],
      [x + 18.6, y + 13.3 + bob],
      [x + 17.6, y + 10.4 + bob],
      [x + 17.8, y + 5 + bob],
    ];
    poly(c, head, skin);
    poly(
      c,
      [
        [x + 28.3, y + 4.9 + bob],
        [x + 29.6, y + 5.3 + bob],
        [x + 29.8, y + 10.3 + bob],
        [x + 29, y + 13.1 + bob],
        [x + 27.3, y + 15.1 + bob],
        [x + 26.8, y + 12.6 + bob],
        [x + 27.9, y + 10 + bob],
      ],
      '#c68f63',
    );
    poly(
      c,
      [
        [x + 20, y + 13.8 + bob],
        [x + 28, y + 13.8 + bob],
        [x + 27, y + 15.4 + bob],
        [x + 24, y + 16 + bob],
        [x + 21, y + 15.4 + bob],
      ],
      skinLight,
    );
    strokePoly(head, '#4a342566', 0.9);

    // Simple OSRS face: small dark eyes, strong angular nose, flat mouth.
    for (const dx of [-2.4, 2.4]) {
      if (blink) {
        c.fillStyle = '#34271f';
        c.fillRect(x + 24 + dx - 1.1, y + 10.1 + bob, 2.2, 0.8);
      } else {
        c.fillStyle = '#2b2520';
        c.fillRect(x + 24 + dx - 0.7, y + 9.2 + bob, 1.4, 2.4);
        c.fillStyle = '#4b4036';
        c.fillRect(x + 24 + dx - 0.2, y + 9.6 + bob, 0.7, 0.7);
      }
      c.fillStyle = '#4a352b';
      c.fillRect(x + 24 + dx - 1.6, y + 8.1 + bob, 3.2, 0.8);
    }
    poly(
      c,
      [
        [x + 23.5, y + 9.5 + bob],
        [x + 24.9, y + 9.5 + bob],
        [x + 25.5, y + 13.2 + bob],
        [x + 24.2, y + 14.1 + bob],
        [x + 22.9, y + 13.4 + bob],
      ],
      skin,
    );
    c.strokeStyle = skinShade;
    c.lineWidth = 0.95;
    c.beginPath();
    c.moveTo(x + 24.8, y + 9.9 + bob);
    c.lineTo(x + 25.4, y + 13.1 + bob);
    c.lineTo(x + 24.2, y + 13.9 + bob);
    c.stroke();
    c.fillStyle = '#8d5342';
    c.fillRect(x + 22.2, y + 15 + bob, 3.6, 0.9);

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
        const cap = [
          [x + 17.6, y + 8.7 + bob],
          [x + 18.2, y + 5 + bob],
          [x + 20.7, y + 3.2 + bob],
          [x + 24, y + 2.8 + bob],
          [x + 27.3, y + 3.2 + bob],
          [x + 29.8, y + 5 + bob],
          [x + 30.4, y + 8.7 + bob],
          [x + 28.4, y + 6.7 + bob],
          [x + 24, y + 7.1 + bob],
          [x + 19.6, y + 6.7 + bob],
        ];
        poly(c, cap, hair);
        strokePoly(cap, hairDark, 0.8);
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
        c.fillStyle = hairMid;
        c.fillRect(x + 18.8, y + 4.6 + bob, 2.2, 1.2);
        c.fillRect(x + 23.4, y + 3.6 + bob, 3, 1.1);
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
      c.rotate(active ? (kind === 'fish' ? -0.4 + actionP * 0.9 : -1.1 + actionP * 2.2) : 0.35);
      c.scale(active ? 1 : 0.7, active ? 1 : 0.7);
      handTool(c, kind, pose.weapon);
      c.restore();
    }
  }

  Object.assign(Art, { person: classicHero });
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
