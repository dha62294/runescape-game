/*
 * Embervale big-head hero artwork.
 * Load after characters.js. Replaces EmberArt.person with the rounder, bigger-head
 * model and supports every hair style, beard style, and armor set.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse, poly } = Core;
  const { handTool } = Art;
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

  function bigHeadHero(c, x, y, trader, now, pose = {}) {
    const walking = pose.moving && !trader;
    const bob = trader ? Math.sin(now / 850) * 0.35 : walking ? Math.abs(Math.sin(now / 95)) * 2.1 : Math.sin(now / 560) * 0.7;
    const step = walking ? Math.sin(now / 95) * 2.8 : 0;
    const skin = '#edc093',
      skinShade = '#c88f64',
      skinLight = '#fbe0bc';
    const hairKey = pose.hairColor || '#6a4229';
    const hair = /^#[0-9a-f]{3,6}$/i.test(hairKey) ? hairKey : '#6a4229';
    const hairDark = shadeColor(hair, -46),
      hairMid = shadeColor(hair, -18),
      hairLight = shadeColor(hair, 44);
    const requestedStyle = pose.hairStyle || 'short';
    const style = ['short', 'long', 'ponytail', 'bun', 'spiky', 'bob', 'braids', 'mohawk', 'afro', 'twintails'].includes(requestedStyle)
      ? requestedStyle
      : 'short';
    const look = trader
      ? {
          tunic: '#8a5f42',
          tunicLight: '#a67a56',
          shade: '#60402d',
          trim: '#e8c987',
          sleeve: '#7d543a',
          pants: '#3c332b',
          boot: '#433026',
          bootLight: '#614737',
          metal: false,
        }
      : ARMOR_LOOKS[pose.armor] || ARMOR_LOOKS.cloth;
    const armor = trader ? 'cloth' : ARMOR_LOOKS[pose.armor] ? pose.armor : 'cloth';
    const active =
      !trader &&
      pose.action &&
      ['tree', 'rock', 'fish', 'combat', 'magic'].includes(pose.action.kind) &&
      now - pose.action.at >= 0 &&
      now - pose.action.at < 450;
    const fishing = !trader && pose.fishing && !walking;
    const kind = active ? pose.action.kind : fishing ? 'fish' : 'combat';
    const actionP = active ? (now - pose.action.at) / 450 : 0;
    const blink = !trader && !pose.preview && now % 4600 < 110;

    // Soft layered ground shadow.
    ellipse(c, x + 24, y + 42.5, 16.5, 5.4, '#0b1e1888');
    ellipse(c, x + 24, y + 42, 11, 3.6, '#07151066');

    // Hair volume behind the body.
    if (!trader) {
      if (style === 'long') {
        c.fillStyle = hairDark;
        c.beginPath();
        c.ellipse(x + 24, y + 20 + bob, 12.6, 15.5, 0, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.ellipse(x + 24, y + 31 + bob, 11, 7.2, 0, 0, Math.PI * 2);
        c.fill();
        ellipse(c, x + 14, y + 25 + bob, 3.8, 10.5, hairDark);
        ellipse(c, x + 34, y + 25 + bob, 3.8, 10.5, hairDark);
        ellipse(c, x + 22, y + 19 + bob, 8, 10, hairMid);
      } else if (style === 'bob') {
        c.fillStyle = hairDark;
        c.beginPath();
        c.ellipse(x + 24, y + 15 + bob, 13.4, 12.5, 0, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.ellipse(x + 24, y + 23 + bob, 13, 8.6, 0, 0, Math.PI * 2);
        c.fill();
        ellipse(c, x + 14.5, y + 18 + bob, 4, 8, hairDark);
        ellipse(c, x + 33.5, y + 18 + bob, 4, 8, hairDark);
      } else if (style === 'afro') {
        ellipse(c, x + 24, y + 9 + bob, 13.5, 11.5, hairDark);
        for (const [ox, oy, r] of [
          [24, 0, 6.8],
          [14, 4, 7],
          [34, 4, 7],
          [8, 12, 6],
          [40, 12, 6],
          [11, 19, 5],
          [37, 19, 5],
        ])
          ellipse(c, x + ox, y + oy + bob, r, r, ox < 20 ? hairMid : hair);
        c.globalAlpha = 0.55;
        for (const [ox, oy, r] of [
          [19, 2, 3.2],
          [29, 2, 3.2],
          [10, 10, 2.6],
          [38, 10, 2.6],
        ])
          ellipse(c, x + ox, y + oy + bob, r, r, hairLight);
        c.globalAlpha = 1;
      } else if (style === 'twintails') {
        for (const side of [-1, 1]) {
          const tx = x + 24 + side * 15.5;
          c.fillStyle = hairDark;
          c.beginPath();
          c.ellipse(tx, y + 22 + bob, 5.6, 12.5, side * 0.24, 0, Math.PI * 2);
          c.fill();
          ellipse(c, tx + side * 1.6, y + 33 + bob, 4.4, 5.2, hairDark);
          c.strokeStyle = hairLight;
          c.globalAlpha = 0.45;
          c.lineWidth = 1.4;
          c.beginPath();
          c.moveTo(tx + side * 1.6, y + 16 + bob);
          c.quadraticCurveTo(tx + side * 4, y + 25 + bob, tx + side * 2, y + 32 + bob);
          c.stroke();
          c.globalAlpha = 1;
        }
      } else if (style === 'ponytail') {
        c.fillStyle = hairDark;
        c.beginPath();
        c.moveTo(x + 33, y + 8 + bob);
        c.quadraticCurveTo(x + 45, y + 12 + bob, x + 41, y + 30 + bob);
        c.quadraticCurveTo(x + 37, y + 24 + bob, x + 35, y + 16 + bob);
        c.closePath();
        c.fill();
        ellipse(c, x + 41, y + 32 + bob, 3.8, 4.8, hairDark);
        c.strokeStyle = hairLight;
        c.globalAlpha = 0.45;
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(x + 37, y + 14 + bob);
        c.quadraticCurveTo(x + 40, y + 20 + bob, x + 39, y + 27 + bob);
        c.stroke();
        c.globalAlpha = 1;
      } else if (style === 'bun') {
        ellipse(c, x + 24, y + 2.5 + bob, 6.4, 5.4, hairDark);
        ellipse(c, x + 24, y + 2 + bob, 4.8, 4, hair);
        ellipse(c, x + 22.8, y + 1 + bob, 1.8, 1, hairLight);
      }
    }

    // Legs, trousers, and boots.
    const legBob = trader ? 0 : bob * 0.22;
    for (const [lx, st] of [
      [19, step],
      [29, -step],
    ]) {
      c.fillStyle = look.pants;
      c.beginPath();
      c.ellipse(x + lx + st, y + 35 - legBob, 4.3, 7.4, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(0,0,0,.14)';
      c.beginPath();
      c.ellipse(x + lx + st + (lx < 24 ? 1.2 : -1.2), y + 35 - legBob, 2, 6.2, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = look.boot;
      c.beginPath();
      c.ellipse(x + lx - 0.5 + st, y + 40.2, 5.3, 3.4, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = look.bootLight;
      c.fillRect(x + lx - 4.5 + st, y + 37.4, 7.6, 1.7);
      c.fillStyle = '#281e18';
      c.fillRect(x + lx - 5 + st, y + 41.4, 8.8, 1.1);
      if (look.metal) ellipse(c, x + lx - 1 + st, y + 39.5, 2.2, 1.1, '#d6e2e4aa');
    }

    // Torso base with ink outline.
    c.fillStyle = look.shade;
    c.beginPath();
    c.moveTo(x + 14, y + 20 + bob);
    c.quadraticCurveTo(x + 24, y + 15.5 + bob, x + 34, y + 20 + bob);
    c.quadraticCurveTo(x + 36, y + 26 + bob, x + 34.5, y + 33 + bob);
    c.quadraticCurveTo(x + 24, y + 37 + bob, x + 13.5, y + 33 + bob);
    c.quadraticCurveTo(x + 12, y + 26 + bob, x + 14, y + 20 + bob);
    c.closePath();
    c.fill();
    c.fillStyle = look.tunic;
    c.beginPath();
    c.moveTo(x + 15.5, y + 20 + bob);
    c.quadraticCurveTo(x + 24, y + 17 + bob, x + 32.5, y + 20 + bob);
    c.quadraticCurveTo(x + 34.5, y + 26 + bob, x + 33.2, y + 32 + bob);
    c.quadraticCurveTo(x + 24, y + 35.4 + bob, x + 14.8, y + 32 + bob);
    c.quadraticCurveTo(x + 13.5, y + 26 + bob, x + 15.5, y + 20 + bob);
    c.closePath();
    c.fill();
    c.strokeStyle = '#2a2621aa';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x + 14, y + 20 + bob);
    c.quadraticCurveTo(x + 24, y + 15.5 + bob, x + 34, y + 20 + bob);
    c.quadraticCurveTo(x + 36, y + 26 + bob, x + 34.5, y + 33 + bob);
    c.quadraticCurveTo(x + 24, y + 37 + bob, x + 13.5, y + 33 + bob);
    c.quadraticCurveTo(x + 12, y + 26 + bob, x + 14, y + 20 + bob);
    c.closePath();
    c.stroke();

    // Armor details.
    if (!trader && armor === 'leather') {
      poly(
        c,
        [
          [x + 16, y + 21 + bob],
          [x + 24, y + 23 + bob],
          [x + 31.5, y + 21 + bob],
          [x + 32, y + 30 + bob],
          [x + 16, y + 30 + bob],
        ],
        '#a06a3f',
      );
      poly(
        c,
        [
          [x + 24, y + 23 + bob],
          [x + 31.5, y + 21 + bob],
          [x + 32, y + 30 + bob],
          [x + 24, y + 30 + bob],
        ],
        '#8c5a36',
      );
      c.strokeStyle = '#5a3820';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(x + 17, y + 21 + bob);
      c.lineTo(x + 31, y + 29 + bob);
      c.stroke();
      c.strokeStyle = '#e2bf85aa';
      c.lineWidth = 1;
      c.setLineDash([2, 2]);
      c.beginPath();
      c.moveTo(x + 18, y + 23 + bob);
      c.lineTo(x + 18, y + 29 + bob);
      c.moveTo(x + 30, y + 23 + bob);
      c.lineTo(x + 30, y + 29 + bob);
      c.stroke();
      c.setLineDash([]);
      ellipse(c, x + 27, y + 24 + bob, 1.8, 1.8, '#e8c987');
      ellipse(c, x + 22, y + 24 + bob, 1.6, 1.6, '#e8c987');
    } else if (!trader && armor === 'iron') {
      const plate = c.createLinearGradient(x + 14, y + 19 + bob, x + 34, y + 33 + bob);
      plate.addColorStop(0, '#f2f8f9');
      plate.addColorStop(0.42, '#b6c6ca');
      plate.addColorStop(1, '#6e828a');
      c.fillStyle = plate;
      c.beginPath();
      c.moveTo(x + 15.5, y + 20 + bob);
      c.quadraticCurveTo(x + 24, y + 18 + bob, x + 32.5, y + 20 + bob);
      c.lineTo(x + 33.5, y + 31 + bob);
      c.quadraticCurveTo(x + 24, y + 34 + bob, x + 14.5, y + 31 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#ffffff99';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(x + 24, y + 21 + bob);
      c.lineTo(x + 24, y + 32 + bob);
      c.stroke();
      c.strokeStyle = look.trim;
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(x + 15, y + 30 + bob);
      c.quadraticCurveTo(x + 24, y + 33.5 + bob, x + 33, y + 30 + bob);
      c.stroke();
      for (const rx of [18, 30]) ellipse(c, rx, y + 23 + bob, 1.1, 1.1, '#f3faf9');
      poly(
        c,
        [
          [x + 14.5, y + 32 + bob],
          [x + 21, y + 33.5 + bob],
          [x + 20, y + 37 + bob],
          [x + 13, y + 35 + bob],
        ],
        '#7e9199',
      );
      poly(
        c,
        [
          [x + 33.5, y + 32 + bob],
          [x + 27, y + 33.5 + bob],
          [x + 28, y + 37 + bob],
          [x + 35, y + 35 + bob],
        ],
        '#7e9199',
      );
      c.strokeStyle = '#d5e2e4';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 14, y + 34 + bob);
      c.lineTo(x + 20, y + 35.5 + bob);
      c.moveTo(x + 34, y + 34 + bob);
      c.lineTo(x + 28, y + 35.5 + bob);
      c.stroke();
    } else if (!trader && armor === 'steel') {
      const plate = c.createLinearGradient(x + 14, y + 19 + bob, x + 34, y + 33 + bob);
      plate.addColorStop(0, '#f8fcff');
      plate.addColorStop(0.4, '#c3d4e2');
      plate.addColorStop(1, '#62788d');
      c.fillStyle = plate;
      c.beginPath();
      c.moveTo(x + 15.5, y + 20 + bob);
      c.quadraticCurveTo(x + 24, y + 18 + bob, x + 32.5, y + 20 + bob);
      c.lineTo(x + 33.5, y + 31 + bob);
      c.quadraticCurveTo(x + 24, y + 34 + bob, x + 14.5, y + 31 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#eef6fbcc';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(x + 18, y + 22 + bob);
      c.quadraticCurveTo(x + 24, y + 24 + bob, x + 30, y + 22 + bob);
      c.moveTo(x + 16.5, y + 27 + bob);
      c.quadraticCurveTo(x + 24, y + 29 + bob, x + 31.5, y + 27 + bob);
      c.stroke();
      c.strokeStyle = '#d6b96e';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(x + 15, y + 30 + bob);
      c.quadraticCurveTo(x + 24, y + 33.5 + bob, x + 33, y + 30 + bob);
      c.stroke();
      poly(
        c,
        [
          [x + 22.5, y + 20.5 + bob],
          [x + 25.5, y + 20.5 + bob],
          [x + 26.5, y + 26 + bob],
          [x + 24, y + 27.5 + bob],
          [x + 21.5, y + 26 + bob],
        ],
        '#4f7fb5',
      );
      ellipse(c, x + 24, y + 23.8 + bob, 1.4, 1.7, '#a9d6ff');
      for (const rx of [18, 30]) ellipse(c, rx, y + 23 + bob, 1.1, 1.1, '#ffffff');
      poly(
        c,
        [
          [x + 14.5, y + 32 + bob],
          [x + 21, y + 33.5 + bob],
          [x + 20, y + 37 + bob],
          [x + 13, y + 35 + bob],
        ],
        '#72889b',
      );
      poly(
        c,
        [
          [x + 33.5, y + 32 + bob],
          [x + 27, y + 33.5 + bob],
          [x + 28, y + 37 + bob],
          [x + 35, y + 35 + bob],
        ],
        '#72889b',
      );
      c.strokeStyle = '#c9dbe8';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 14, y + 34 + bob);
      c.lineTo(x + 20, y + 35.5 + bob);
      c.moveTo(x + 34, y + 34 + bob);
      c.lineTo(x + 28, y + 35.5 + bob);
      c.stroke();
    } else if (!trader && armor === 'antidragon') {
      const plate = c.createLinearGradient(x + 14, y + 19 + bob, x + 34, y + 33 + bob);
      plate.addColorStop(0, '#c9583f');
      plate.addColorStop(0.46, '#8a2f29');
      plate.addColorStop(1, '#44191f');
      c.fillStyle = plate;
      c.beginPath();
      c.moveTo(x + 15.5, y + 20 + bob);
      c.quadraticCurveTo(x + 24, y + 18 + bob, x + 32.5, y + 20 + bob);
      c.lineTo(x + 33.5, y + 31 + bob);
      c.quadraticCurveTo(x + 24, y + 34 + bob, x + 14.5, y + 31 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#e7a85bcc';
      c.lineWidth = 1.2;
      for (const [dy, hh] of [
        [22, 4.4],
        [26, 5.6],
        [29.5, 6.2],
      ]) {
        c.beginPath();
        c.moveTo(x + 24 - hh, y + dy + bob);
        c.quadraticCurveTo(x + 24, y + dy + 2.2 + bob, x + 24 + hh, y + dy + bob);
        c.stroke();
      }
      c.strokeStyle = '#f0c36e';
      c.lineWidth = 1.7;
      c.beginPath();
      c.moveTo(x + 15, y + 20.5 + bob);
      c.quadraticCurveTo(x + 24, y + 18 + bob, x + 33, y + 20.5 + bob);
      c.stroke();
      poly(
        c,
        [
          [x + 14.5, y + 31 + bob],
          [x + 21, y + 33 + bob],
          [x + 20, y + 37 + bob],
          [x + 13, y + 35 + bob],
        ],
        '#5a2326',
      );
      poly(
        c,
        [
          [x + 33.5, y + 31 + bob],
          [x + 27, y + 33 + bob],
          [x + 28, y + 37 + bob],
          [x + 35, y + 35 + bob],
        ],
        '#5a2326',
      );
      c.fillStyle = '#f1c56d';
      c.beginPath();
      c.moveTo(x + 24, y + 21 + bob);
      c.lineTo(x + 27.3, y + 24.2 + bob);
      c.lineTo(x + 24, y + 29 + bob);
      c.lineTo(x + 20.7, y + 24.2 + bob);
      c.closePath();
      c.fill();
      ellipse(c, x + 24, y + 24.6 + bob, 1.5, 2.2, '#ff8b3d');
      c.strokeStyle = '#f1c56d';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(x + 20.7, y + 24.2 + bob);
      c.lineTo(x + 18.5, y + 22.8 + bob);
      c.moveTo(x + 27.3, y + 24.2 + bob);
      c.lineTo(x + 29.5, y + 22.8 + bob);
      c.stroke();
    } else {
      c.fillStyle = look.trim;
      c.beginPath();
      c.moveTo(x + 19, y + 19.5 + bob);
      c.lineTo(x + 24, y + 25 + bob);
      c.lineTo(x + 29, y + 19.5 + bob);
      c.lineTo(x + 27, y + 19 + bob);
      c.lineTo(x + 24, y + 22.5 + bob);
      c.lineTo(x + 21, y + 19 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = look.shade;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(x + 24, y + 24 + bob);
      c.lineTo(x + 24, y + 30 + bob);
      c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.12)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 18, y + 25 + bob);
      c.quadraticCurveTo(x + 17, y + 28 + bob, x + 18, y + 31 + bob);
      c.moveTo(x + 30, y + 25 + bob);
      c.quadraticCurveTo(x + 31, y + 28 + bob, x + 30, y + 31 + bob);
      c.stroke();
    }

    // Belt and buckle.
    c.fillStyle = trader ? '#4d3625' : '#463020';
    c.fillRect(x + 13.5, y + 29 + bob, 21, 3.6);
    c.fillStyle = look.trim;
    c.fillRect(x + 22, y + 28.5 + bob, 4, 4.6);
    ellipse(c, x + 24, y + 30.6 + bob, 1.2, 1.2, look.shade);

    // Trader apron.
    if (trader) {
      poly(
        c,
        [
          [x + 18, y + 20 + bob],
          [x + 30, y + 20 + bob],
          [x + 32, y + 36 + bob],
          [x + 16, y + 36 + bob],
        ],
        '#d8bc88',
      );
      c.strokeStyle = '#b39261';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 24, y + 22 + bob);
      c.lineTo(x + 24, y + 34 + bob);
      c.stroke();
    }

    // Arms, sleeves, cuffs, and hands.
    const swing = walking ? step * 0.7 : 0;
    for (const side of [-1, 1]) {
      const ax = x + 24 + side * 12.5,
        sx = ax + side * swing;
      c.fillStyle = look.sleeve;
      c.beginPath();
      c.ellipse(sx, y + 26 + bob, 4.7, 8.2, side * 0.14, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#2a262155';
      c.lineWidth = 0.8;
      c.beginPath();
      c.ellipse(sx, y + 26 + bob, 4.7, 8.2, side * 0.14, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = look.tunicLight;
      c.beginPath();
      c.ellipse(ax + side * swing * 0.6, y + 22.2 + bob, 4.5, 4.5, side * 0.14, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = look.sleeve;
      c.fillRect(sx - 3.4, y + 29 + bob, 6.8, 2.1);
      ellipse(c, x + 24 + side * 13.5 + side * swing, y + 34.2 + bob, 3.1, 3.1, skin);
      ellipse(c, x + 24 + side * 13.5 + side * swing - side * 0.8, y + 33.3 + bob, 1, 1.7, skinLight);
    }
    if (!trader && armor === 'iron') {
      for (const side of [-1, 1]) {
        const gx = x + 24 + side * 13 + side * swing;
        ellipse(c, gx, y + 31 + bob, 4.4, 3.7, '#aebfc4');
        ellipse(c, gx, y + 31 + bob, 4.4, 3.7, '#d7e3e5aa');
        ellipse(c, gx - 1, y + 29.8 + bob, 1.5, 1.4, '#f3faf9');
      }
    } else if (!trader && armor === 'steel') {
      for (const side of [-1, 1]) {
        const gx = x + 24 + side * 13 + side * swing;
        const g = c.createLinearGradient(gx - 4, y + 27 + bob, gx + 4, y + 34 + bob);
        g.addColorStop(0, '#e9f2f8');
        g.addColorStop(1, '#6e8498');
        ellipse(c, gx, y + 31 + bob, 4.5, 3.8, g);
        c.strokeStyle = '#3e5061aa';
        c.lineWidth = 0.8;
        c.beginPath();
        c.ellipse(gx, y + 31 + bob, 4.5, 3.8, 0, 0, Math.PI * 2);
        c.stroke();
        ellipse(c, gx - 1, y + 29.8 + bob, 1.5, 1.4, '#ffffff');
      }
    } else if (!trader && armor === 'antidragon') {
      for (const side of [-1, 1]) {
        const gx = x + 24 + side * 13 + side * swing;
        ellipse(c, gx, y + 31 + bob, 4.6, 3.9, '#5f2428');
        ellipse(c, gx, y + 30 + bob, 4.2, 3.3, '#8d332c');
        ellipse(c, gx, y + 31.8 + bob, 4.6, 1.2, '#e5ae59');
        ellipse(c, gx - 1, y + 29.8 + bob, 1.4, 1.3, '#ffd58a');
      }
    } else if (!trader && armor === 'leather') {
      for (const side of [-1, 1]) {
        const gx = x + 24 + side * 13 + side * swing;
        c.strokeStyle = '#5d3a22';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(gx - 2.6, y + 31 + bob);
        c.lineTo(gx + 2.6, y + 31 + bob);
        c.stroke();
      }
    }

    // Curved kite shield in the off-hand.
    if (!trader && armor !== 'cloth') {
      c.save();
      const sh =
        armor === 'steel'
          ? { outer: '#4f6377', face: '#b8c9d8', light: '#eaf2f9', edge: '#d3b66d', boss: '#4d79a8' }
          : armor === 'antidragon'
            ? { outer: '#35141a', face: '#8a2f29', light: '#c9583f', edge: '#e3b35f', boss: '#f08b36' }
            : armor === 'iron'
              ? { outer: '#4d5c64', face: '#99a6ab', light: '#d7e2e3', edge: '#cdb783', boss: '#e4eded' }
              : { outer: '#4f301b', face: '#8a5732', light: '#b07a48', edge: '#d3b176', boss: '#e0bd7c' };
      const bx = x + 9.4,
        by = y + 27.6 + bob,
        s = 1.12;
      const mapPts = (pts) => pts.map(([px, py]) => [bx + px * s, by + py * s]);
      const outer = mapPts([
        [-4.4, -5.6],
        [0, -7],
        [4.4, -5.6],
        [4.7, 0.9],
        [2.7, 5.8],
        [0, 9.5],
        [-2.7, 5.8],
        [-4.7, 0.9],
      ]);
      const inner = mapPts([
        [-3.5, -4.9],
        [0, -6],
        [3.5, -4.9],
        [3.8, 0.8],
        [2.1, 5.2],
        [0, 8.1],
        [-2.1, 5.2],
        [-3.8, 0.8],
      ]);
      poly(c, outer, sh.outer);
      const g = c.createLinearGradient(bx - 3.5 * s, by - 6 * s, bx + 3.5 * s, by + 7 * s);
      g.addColorStop(0, sh.light);
      g.addColorStop(0.45, sh.face);
      g.addColorStop(1, sh.outer);
      poly(c, inner, g);
      c.strokeStyle = sh.edge;
      c.lineWidth = 1.15;
      c.lineJoin = 'round';
      c.beginPath();
      inner.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
      c.closePath();
      c.stroke();
      // Soft diagonal sheen across the face.
      poly(
        c,
        mapPts([
          [-3.2, -4.2],
          [-0.6, -5.4],
          [0.5, 1.2],
          [-2.2, 2.4],
        ]),
        'rgba(255,255,255,.2)',
      );
      // Raised boss with highlight.
      ellipse(c, bx, by + 0.4 * s, 1.85 * s, 2.2 * s, sh.outer);
      ellipse(c, bx, by + 0.3 * s, 1.4 * s, 1.75 * s, sh.boss);
      ellipse(c, bx - 0.45 * s, by - 0.35 * s, 0.55 * s, 0.75 * s, 'rgba(255,255,255,.7)');
      // Center and cross bands.
      c.strokeStyle = sh.edge;
      c.lineWidth = 0.85;
      c.beginPath();
      c.moveTo(bx, by - 5.6 * s);
      c.lineTo(bx, by - 2.2 * s);
      c.moveTo(bx, by + 2.8 * s);
      c.lineTo(bx, by + 7.4 * s);
      c.moveTo(bx - 3.1 * s, by + 0.5 * s);
      c.lineTo(bx - 1.9 * s, by + 0.5 * s);
      c.moveTo(bx + 1.9 * s, by + 0.5 * s);
      c.lineTo(bx + 3.1 * s, by + 0.5 * s);
      c.stroke();
      // Rim rivets and curved top highlight.
      for (const [rx, ry] of [
        [-3.1, -4.3],
        [3.1, -4.3],
        [-3.3, 0.9],
        [3.3, 0.9],
      ])
        ellipse(c, bx + rx * s, by + ry * s, 0.6 * s, 0.6 * s, sh.edge);
      c.strokeStyle = 'rgba(255,255,255,.5)';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(bx - 3.9 * s, by - 4.8 * s);
      c.quadraticCurveTo(bx, by - 7.6 * s, bx + 3.9 * s, by - 4.8 * s);
      c.stroke();
      c.restore();
    }

    // Shoulder armor and collar.
    if (!trader && armor === 'iron') {
      for (const sx of [13.5, 34.5]) {
        const pg = c.createLinearGradient(x + sx - 4, y + 17 + bob, x + sx + 4, y + 26 + bob);
        pg.addColorStop(0, '#edf5f6');
        pg.addColorStop(1, '#7e9299');
        ellipse(c, x + sx, y + 21.5 + bob, 5.7, 4.7, pg);
        c.strokeStyle = '#4d5f66aa';
        c.lineWidth = 0.8;
        c.beginPath();
        c.ellipse(x + sx, y + 21.5 + bob, 5.7, 4.7, 0, 0, Math.PI * 2);
        c.stroke();
        ellipse(c, x + sx - 1, y + 20.2 + bob, 2.4, 1.4, '#ffffff77');
        ellipse(c, x + sx, y + 23.2 + bob, 1, 1, '#f2faf9');
      }
    } else if (!trader && armor === 'steel') {
      for (const sx of [13.5, 34.5]) {
        const pg = c.createLinearGradient(x + sx - 4, y + 17 + bob, x + sx + 4, y + 26 + bob);
        pg.addColorStop(0, '#f6fbfe');
        pg.addColorStop(0.5, '#b8cadb');
        pg.addColorStop(1, '#687e92');
        ellipse(c, x + sx, y + 21.5 + bob, 6, 5, pg);
        c.strokeStyle = '#d8b970';
        c.lineWidth = 1.1;
        c.beginPath();
        c.ellipse(x + sx, y + 21.5 + bob, 6, 5, 0, 0, Math.PI * 2);
        c.stroke();
        ellipse(c, x + sx - 1, y + 20.2 + bob, 2.4, 1.4, '#ffffff99');
        ellipse(c, x + sx, y + 23.2 + bob, 1.1, 1.1, '#4f7fb5');
      }
    } else if (!trader && armor === 'antidragon') {
      for (const sx of [13.5, 34.5]) {
        const side = sx < 24 ? -1 : 1;
        poly(
          c,
          [
            [x + sx + side * 1.5, y + 19 + bob],
            [x + sx + side * 6.5, y + 14 + bob],
            [x + sx + side * 4.8, y + 21 + bob],
          ],
          '#e7b45c',
        );
        const pg = c.createLinearGradient(x + sx - 4, y + 17 + bob, x + sx + 4, y + 26 + bob);
        pg.addColorStop(0, '#b34736');
        pg.addColorStop(1, '#4b1d22');
        ellipse(c, x + sx, y + 21.8 + bob, 6, 4.9, pg);
        c.strokeStyle = '#f0c36e';
        c.lineWidth = 1.1;
        c.beginPath();
        c.ellipse(x + sx, y + 21.8 + bob, 6, 4.9, 0, 0, Math.PI * 2);
        c.stroke();
        ellipse(c, x + sx - 1, y + 20.4 + bob, 2.2, 1.3, '#ffb18788');
        ellipse(c, x + sx, y + 23.2 + bob, 1.1, 1.1, '#ff983f');
      }
    } else if (!trader && armor === 'leather') {
      for (const sx of [14, 34]) {
        ellipse(c, x + sx, y + 21.5 + bob, 5.1, 4.3, '#7f5130');
        ellipse(c, x + sx - 1, y + 20.4 + bob, 2.4, 1.2, '#c08a58aa');
        ellipse(c, x + sx, y + 23 + bob, 0.9, 0.9, '#e8c987');
      }
    } else if (!trader) {
      for (const sx of [13.5, 34.5]) {
        ellipse(c, x + sx, y + 21.5 + bob, 4.7, 3.9, look.tunicLight);
        ellipse(c, x + sx - 0.8, y + 20.5 + bob, 1.8, 1, '#ffffff33');
      }
    }

    // Neck, ears, and the bigger round head.
    c.fillStyle = skinShade;
    c.fillRect(x + 21, y + 18.5 + bob, 6, 5.5);
    for (const ear of [14, 34]) {
      ellipse(c, x + ear, y + 14.5 + bob, 2.6, 3.2, skin);
      ellipse(c, x + ear + (ear < 24 ? 0.5 : -0.5), y + 14.8 + bob, 1.1, 1.7, skinShade);
      ellipse(c, x + ear + (ear < 24 ? -0.5 : 0.5), y + 13.4 + bob, 0.8, 0.7, skinLight);
    }
    const face = c.createRadialGradient(x + 20, y + 9 + bob, 2, x + 24, y + 14 + bob, 13);
    face.addColorStop(0, skinLight);
    face.addColorStop(0.68, skin);
    face.addColorStop(1, '#d49b6d');
    ellipse(c, x + 24, y + 14 + bob, 10, 10.4, face);
    c.strokeStyle = '#4a342566';
    c.lineWidth = 0.9;
    c.beginPath();
    c.ellipse(x + 24, y + 14 + bob, 10, 10.4, 0, 0, Math.PI * 2);
    c.stroke();
    ellipse(c, x + 24, y + 22 + bob, 6.2, 2.4, '#c58f6588');

    // Face features.
    ellipse(c, x + 17.7, y + 18.1 + bob, 2.5, 1.4, '#e58f7f55');
    ellipse(c, x + 30.3, y + 18.1 + bob, 2.5, 1.4, '#e58f7f55');
    for (const dx of [-4.4, 4.4]) {
      if (blink) {
        c.strokeStyle = '#3a2a22';
        c.lineWidth = 1.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x + 24 + dx - 1.8, y + 14.8 + bob);
        c.quadraticCurveTo(x + 24 + dx, y + 15.8 + bob, x + 24 + dx + 1.8, y + 14.8 + bob);
        c.stroke();
      } else {
        ellipse(c, x + 24 + dx, y + 14.4 + bob, 2.35, 2.65, '#fffaf0');
        ellipse(c, x + 24 + dx, y + 14.8 + bob, 1.55, 1.95, '#3d6a60');
        ellipse(c, x + 24 + dx, y + 14.9 + bob, 0.85, 1.3, '#1c2420');
        ellipse(c, x + 24 + dx - 0.55, y + 14 + bob, 0.6, 0.65, '#ffffff');
        c.strokeStyle = '#4a342588';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(x + 24 + dx - 2.2, y + 13.2 + bob);
        c.quadraticCurveTo(x + 24 + dx, y + 12.2 + bob, x + 24 + dx + 2.2, y + 13.2 + bob);
        c.stroke();
      }
    }
    c.strokeStyle = trader ? '#b9b0a0' : hairDark;
    c.lineWidth = 1.2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x + 17.5, y + 10.8 + bob);
    c.quadraticCurveTo(x + 19.5, y + 9.6 + bob, x + 21.5, y + 10.6 + bob);
    c.moveTo(x + 26.5, y + 10.6 + bob);
    c.quadraticCurveTo(x + 28.5, y + 9.6 + bob, x + 30.5, y + 10.8 + bob);
    c.stroke();
    c.strokeStyle = skinShade;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x + 24, y + 15.5 + bob);
    c.lineTo(x + 23.4, y + 18 + bob);
    c.lineTo(x + 24.4, y + 18.4 + bob);
    c.stroke();
    c.strokeStyle = '#9a5545';
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(x + 21.2, y + 21 + bob);
    c.quadraticCurveTo(x + 24, y + 22.8 + bob, x + 26.8, y + 21 + bob);
    c.stroke();
    ellipse(c, x + 24, y + 22.4 + bob, 1.8, 0.6, '#d58f78aa');

    // Hair for players, hat and beard for the trader.
    if (trader) {
      ellipse(c, x + 24, y + 22.5 + bob, 6.4, 4.8, '#d4cbb8');
      ellipse(c, x + 24, y + 21 + bob, 3, 1.6, '#bdb39f');
      poly(
        c,
        [
          [x + 11, y + 11 + bob],
          [x + 37, y + 11 + bob],
          [x + 32, y + 1 + bob],
          [x + 16, y + 1 + bob],
        ],
        '#463930',
      );
      c.fillStyle = '#463930';
      c.beginPath();
      c.ellipse(x + 24, y + 11 + bob, 13.5, 3.2, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e2bd6d';
      c.fillRect(x + 16, y + 9 + bob, 16, 2.2);
    } else {
      const drawCap = () => {
        c.fillStyle = hair;
        c.beginPath();
        c.moveTo(x + 13.6, y + 15 + bob);
        c.quadraticCurveTo(x + 12.2, y + 2 + bob, x + 24, y + 2 + bob);
        c.quadraticCurveTo(x + 35.8, y + 2 + bob, x + 34.4, y + 15 + bob);
        c.quadraticCurveTo(x + 32, y + 10 + bob, x + 24, y + 10 + bob);
        c.quadraticCurveTo(x + 16, y + 10 + bob, x + 13.6, y + 15 + bob);
        c.closePath();
        c.fill();
        c.strokeStyle = hairDark;
        c.lineWidth = 0.8;
        c.stroke();
      };
      const sideburn = (side) =>
        poly(
          c,
          [
            [x + 24 + side * 9.8, y + 12 + bob],
            [x + 24 + side * 9.4, y + 18 + bob],
            [x + 24 + side * 7.5, y + 16 + bob],
            [x + 24 + side * 7.8, y + 11 + bob],
          ],
          hair,
        );
      if (style === 'short') {
        drawCap();
        c.fillStyle = hair;
        c.beginPath();
        c.moveTo(x + 17, y + 9 + bob);
        c.quadraticCurveTo(x + 22, y + 10 + bob, x + 24, y + 13 + bob);
        c.quadraticCurveTo(x + 28, y + 9 + bob, x + 31, y + 10.5 + bob);
        c.lineTo(x + 31, y + 8 + bob);
        c.lineTo(x + 17, y + 8 + bob);
        c.closePath();
        c.fill();
        sideburn(-1);
        sideburn(1);
        c.strokeStyle = hairLight;
        c.globalAlpha = 0.45;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(x + 17, y + 6 + bob);
        c.quadraticCurveTo(x + 23, y + 2.8 + bob, x + 29, y + 5.8 + bob);
        c.stroke();
        c.globalAlpha = 1;
      } else if (style === 'long') {
        drawCap();
        c.fillStyle = hair;
        c.beginPath();
        c.moveTo(x + 14, y + 10 + bob);
        c.quadraticCurveTo(x + 12.6, y + 24 + bob, x + 14.8, y + 32 + bob);
        c.quadraticCurveTo(x + 18.2, y + 33 + bob, x + 19.2, y + 29 + bob);
        c.quadraticCurveTo(x + 18.2, y + 18 + bob, x + 18.6, y + 9 + bob);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(x + 34, y + 10 + bob);
        c.quadraticCurveTo(x + 35.4, y + 24 + bob, x + 33.2, y + 32 + bob);
        c.quadraticCurveTo(x + 29.8, y + 33 + bob, x + 28.8, y + 29 + bob);
        c.quadraticCurveTo(x + 29.8, y + 18 + bob, x + 29.4, y + 9 + bob);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(x + 16.5, y + 10 + bob);
        c.quadraticCurveTo(x + 22, y + 11 + bob, x + 24, y + 14 + bob);
        c.quadraticCurveTo(x + 27, y + 9.5 + bob, x + 31.5, y + 10.5 + bob);
        c.lineTo(x + 30, y + 7 + bob);
        c.lineTo(x + 17, y + 7 + bob);
        c.closePath();
        c.fill();
        c.strokeStyle = hairLight;
        c.globalAlpha = 0.4;
        c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(x + 15.4, y + 15 + bob);
        c.quadraticCurveTo(x + 14.8, y + 24 + bob, x + 16, y + 29 + bob);
        c.moveTo(x + 32.6, y + 15 + bob);
        c.quadraticCurveTo(x + 33.2, y + 24 + bob, x + 32, y + 29 + bob);
        c.stroke();
        c.globalAlpha = 1;
      } else if (style === 'ponytail') {
        drawCap();
        c.fillStyle = hair;
        c.beginPath();
        c.moveTo(x + 28, y + 5 + bob);
        c.quadraticCurveTo(x + 35, y + 4 + bob, x + 36, y + 9 + bob);
        c.quadraticCurveTo(x + 31, y + 8 + bob, x + 27, y + 8 + bob);
        c.closePath();
        c.fill();
        sideburn(-1);
        sideburn(1);
        ellipse(c, x + 33, y + 9 + bob, 2.2, 2.2, look.trim);
      } else if (style === 'bun') {
        drawCap();
        c.fillStyle = hair;
        c.beginPath();
        c.moveTo(x + 17, y + 8 + bob);
        c.quadraticCurveTo(x + 24, y + 3.5 + bob, x + 31, y + 8 + bob);
        c.quadraticCurveTo(x + 24, y + 9.5 + bob, x + 17, y + 8 + bob);
        c.closePath();
        c.fill();
        sideburn(-1);
        sideburn(1);
        ellipse(c, x + 24, y + 3 + bob, 4.2, 2.2, hairLight);
      } else if (style === 'spiky') {
        c.fillStyle = hair;
        drawCap();
        poly(
          c,
          [
            [x + 14, y + 10 + bob],
            [x + 10, y + 0.5 + bob],
            [x + 19.5, y + 4.5 + bob],
          ],
          hair,
        );
        poly(
          c,
          [
            [x + 18, y + 6.5 + bob],
            [x + 18.5, y - 4 + bob],
            [x + 24, y + 3 + bob],
          ],
          hair,
        );
        poly(
          c,
          [
            [x + 22.5, y + 3 + bob],
            [x + 27, y - 5 + bob],
            [x + 29.5, y + 4 + bob],
          ],
          hair,
        );
        poly(
          c,
          [
            [x + 28, y + 4 + bob],
            [x + 37.5, y + 0.5 + bob],
            [x + 34, y + 11 + bob],
          ],
          hair,
        );
        c.strokeStyle = hairLight;
        c.globalAlpha = 0.5;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(x + 17, y + 6.5 + bob);
        c.quadraticCurveTo(x + 23, y + 3.2 + bob, x + 29, y + 6 + bob);
        c.stroke();
        c.globalAlpha = 1;
      } else if (style === 'bob') {
        drawCap();
        c.fillStyle = hair;
        c.beginPath();
        c.moveTo(x + 24, y + 3 + bob);
        c.quadraticCurveTo(x + 35, y + 3 + bob, x + 35.2, y + 22 + bob);
        c.quadraticCurveTo(x + 33.5, y + 25 + bob, x + 29.5, y + 23.5 + bob);
        c.quadraticCurveTo(x + 30.5, y + 14 + bob, x + 27, y + 11 + bob);
        c.quadraticCurveTo(x + 22, y + 9.8 + bob, x + 17, y + 12 + bob);
        c.quadraticCurveTo(x + 17.5, y + 16 + bob, x + 18.5, y + 23.5 + bob);
        c.quadraticCurveTo(x + 14.5, y + 25 + bob, x + 12.8, y + 22 + bob);
        c.quadraticCurveTo(x + 13, y + 3 + bob, x + 24, y + 3 + bob);
        c.closePath();
        c.fill();
        c.strokeStyle = hairLight;
        c.globalAlpha = 0.4;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(x + 17, y + 7 + bob);
        c.quadraticCurveTo(x + 24, y + 4 + bob, x + 31, y + 7 + bob);
        c.stroke();
        c.globalAlpha = 1;
      } else if (style === 'braids') {
        drawCap();
        c.fillStyle = hair;
        c.beginPath();
        c.moveTo(x + 17, y + 8 + bob);
        c.quadraticCurveTo(x + 24, y + 3.2 + bob, x + 31, y + 8 + bob);
        c.quadraticCurveTo(x + 24, y + 9.5 + bob, x + 17, y + 8 + bob);
        c.closePath();
        c.fill();
        for (const side of [-1, 1]) {
          const bx = x + 24 + side * 9.2;
          for (let i = 0; i < 4; i++) {
            const ox = side * (i % 2 ? 1.1 : -0.6);
            ellipse(c, bx + ox, y + 15 + i * 4.5 + bob, 3.1 - i * 0.22, 3.4, hair);
            ellipse(c, bx + ox - 0.7, y + 14.8 + i * 4.5 + bob, 1.1, 0.9, hairLight);
          }
          c.fillStyle = look.trim;
          c.fillRect(bx - 2.2, y + 30.5 + bob, 4.4, 2);
          ellipse(c, bx, y + 34 + bob, 2.3, 2.7, hairDark);
        }
      } else if (style === 'mohawk') {
        c.fillStyle = 'rgba(30,22,18,.18)';
        c.beginPath();
        c.ellipse(x + 24, y + 11 + bob, 9.8, 5.8, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = hair;
        c.beginPath();
        c.moveTo(x + 20, y + 11.5 + bob);
        c.lineTo(x + 18.5, y + 2.5 + bob);
        c.lineTo(x + 22, y + 4.5 + bob);
        c.lineTo(x + 24, y - 3.5 + bob);
        c.lineTo(x + 26, y + 4.5 + bob);
        c.lineTo(x + 29.5, y + 2.5 + bob);
        c.lineTo(x + 28, y + 11.5 + bob);
        c.quadraticCurveTo(x + 24, y + 9 + bob, x + 20, y + 11.5 + bob);
        c.closePath();
        c.fill();
        c.strokeStyle = hairLight;
        c.globalAlpha = 0.6;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(x + 23, y + 2 + bob);
        c.quadraticCurveTo(x + 24, y + 6 + bob, x + 24, y + 10 + bob);
        c.stroke();
        c.globalAlpha = 1;
        c.fillStyle = hairDark;
        for (const [dx, dy] of [
          [-8, 7],
          [-6.5, 10],
          [8, 7],
          [6.5, 10],
        ])
          ellipse(c, x + 24 + dx, y + dy + bob, 0.9, 0.7, hairDark);
      } else if (style === 'afro') {
        c.fillStyle = hair;
        for (const [ox, oy, r] of [
          [16, 7, 4.3],
          [20, 4.5, 4.6],
          [24, 3.6, 4.8],
          [28, 4.5, 4.6],
          [32, 7, 4.3],
        ])
          ellipse(c, x + ox, y + oy + bob, r, r, hair);
        c.beginPath();
        c.moveTo(x + 14.5, y + 15 + bob);
        c.quadraticCurveTo(x + 15, y + 8 + bob, x + 24, y + 7.5 + bob);
        c.quadraticCurveTo(x + 33, y + 8 + bob, x + 33.5, y + 15 + bob);
        c.quadraticCurveTo(x + 29, y + 10.5 + bob, x + 24, y + 10.5 + bob);
        c.quadraticCurveTo(x + 19, y + 10.5 + bob, x + 14.5, y + 15 + bob);
        c.closePath();
        c.fill();
        c.strokeStyle = hairLight;
        c.globalAlpha = 0.4;
        c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(x + 17, y + 5.5 + bob);
        c.quadraticCurveTo(x + 24, y + 1.5 + bob, x + 31, y + 5.5 + bob);
        c.stroke();
        c.globalAlpha = 1;
      } else if (style === 'twintails') {
        drawCap();
        c.fillStyle = hair;
        c.beginPath();
        c.moveTo(x + 17, y + 8 + bob);
        c.quadraticCurveTo(x + 24, y + 3.5 + bob, x + 31, y + 8 + bob);
        c.quadraticCurveTo(x + 24, y + 9.5 + bob, x + 17, y + 8 + bob);
        c.closePath();
        c.fill();
        for (const side of [-1, 1]) {
          const bx = x + 24 + side * 14.5;
          ellipse(c, bx, y + 13 + bob, 2.2, 2.6, look.trim);
          ellipse(c, bx - side * 1.5, y + 12.4 + bob, 1.2, 1.6, look.trim);
        }
      }
      if (style !== 'mohawk' && style !== 'afro' && style !== 'braids') {
        c.globalAlpha = 0.45;
        c.strokeStyle = hairLight;
        c.lineWidth = 1.4;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x + 17.5, y + 6.4 + bob);
        c.quadraticCurveTo(x + 23, y + 3.4 + bob, x + 29, y + 6 + bob);
        c.stroke();
        c.globalAlpha = 1;
      }
    }

    // Beards share the hair color. The bigger head gives them more room.
    const beards = ['none', 'stubble', 'mustache', 'goatee', 'full', 'long', 'mutton', 'wizard'];
    const beard = beards.includes(pose.beardStyle) ? pose.beardStyle : 'none';
    if (!trader && beard !== 'none') {
      c.save();
      const B = bob;
      const mustache = (color, alpha = 1) => {
        c.save();
        c.globalAlpha = alpha;
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(x + 24, y + 20.1 + B);
        c.quadraticCurveTo(x + 20.6, y + 19.2 + B, x + 17.8, y + 20.7 + B);
        c.quadraticCurveTo(x + 19.4, y + 22.4 + B, x + 24, y + 21.6 + B);
        c.quadraticCurveTo(x + 28.6, y + 22.4 + B, x + 30.2, y + 20.7 + B);
        c.quadraticCurveTo(x + 27.4, y + 19.2 + B, x + 24, y + 20.1 + B);
        c.closePath();
        c.fill();
        c.strokeStyle = hairDark;
        c.lineWidth = 0.7;
        c.stroke();
        c.restore();
      };
      const mouthLine = () => {
        c.strokeStyle = '#6f3a30';
        c.lineWidth = 1.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x + 21.6, y + 21.8 + B);
        c.quadraticCurveTo(x + 24, y + 22.8 + B, x + 26.4, y + 21.8 + B);
        c.stroke();
      };
      const fillStroke = (color) => {
        c.fillStyle = color;
        c.fill();
        c.strokeStyle = hairDark;
        c.lineWidth = 0.8;
        c.stroke();
      };
      if (beard === 'stubble') {
        c.save();
        c.globalAlpha = 0.3;
        c.fillStyle = hairDark;
        c.beginPath();
        c.moveTo(x + 15.3, y + 16.8 + B);
        c.quadraticCurveTo(x + 15.8, y + 23 + B, x + 20.8, y + 24.9 + B);
        c.quadraticCurveTo(x + 24, y + 25.6 + B, x + 27.2, y + 24.9 + B);
        c.quadraticCurveTo(x + 32.2, y + 23 + B, x + 32.7, y + 16.8 + B);
        c.quadraticCurveTo(x + 31, y + 20 + B, x + 24, y + 20.8 + B);
        c.quadraticCurveTo(x + 17, y + 20 + B, x + 15.3, y + 16.8 + B);
        c.closePath();
        c.fill();
        c.restore();
        mustache(hairDark, 0.24);
      } else if (beard === 'mustache') {
        mustache(hair);
      } else if (beard === 'goatee') {
        mustache(hair);
        c.beginPath();
        c.moveTo(x + 20.8, y + 22.7 + B);
        c.quadraticCurveTo(x + 24, y + 23.7 + B, x + 27.2, y + 22.7 + B);
        c.quadraticCurveTo(x + 27.8, y + 25.6 + B, x + 24, y + 28.6 + B);
        c.quadraticCurveTo(x + 20.2, y + 25.6 + B, x + 20.8, y + 22.7 + B);
        c.closePath();
        fillStroke(hair);
        c.fillStyle = hairMid;
        c.beginPath();
        c.moveTo(x + 22.6, y + 24 + B);
        c.quadraticCurveTo(x + 24, y + 26.6 + B, x + 25.4, y + 24 + B);
        c.quadraticCurveTo(x + 24.6, y + 25.8 + B, x + 24, y + 27 + B);
        c.quadraticCurveTo(x + 23.4, y + 25.8 + B, x + 22.6, y + 24 + B);
        c.closePath();
        c.fill();
      } else if (beard === 'full' || beard === 'long') {
        const isLong = beard === 'long';
        c.beginPath();
        c.moveTo(x + 15.2, y + 16.4 + B);
        if (isLong) {
          c.quadraticCurveTo(x + 14.6, y + 23 + B, x + 18.4, y + 27.4 + B);
          c.quadraticCurveTo(x + 19.6, y + 31.4 + B, x + 22.2, y + 32.8 + B);
          c.quadraticCurveTo(x + 24, y + 34.8 + B, x + 25.8, y + 32.8 + B);
          c.quadraticCurveTo(x + 28.4, y + 31.4 + B, x + 29.6, y + 27.4 + B);
          c.quadraticCurveTo(x + 33.4, y + 23 + B, x + 32.8, y + 16.4 + B);
        } else {
          c.quadraticCurveTo(x + 14.8, y + 22.4 + B, x + 19.6, y + 24.9 + B);
          c.quadraticCurveTo(x + 24, y + 27.2 + B, x + 28.4, y + 24.9 + B);
          c.quadraticCurveTo(x + 33.2, y + 22.4 + B, x + 32.8, y + 16.4 + B);
        }
        c.quadraticCurveTo(x + 31.6, y + 19.6 + B, x + 28.4, y + 20.5 + B);
        c.quadraticCurveTo(x + 26.2, y + 21.1 + B, x + 24, y + 21.1 + B);
        c.quadraticCurveTo(x + 21.8, y + 21.1 + B, x + 19.6, y + 20.5 + B);
        c.quadraticCurveTo(x + 16.4, y + 19.6 + B, x + 15.2, y + 16.4 + B);
        c.closePath();
        fillStroke(hair);
        c.save();
        c.globalAlpha = 0.25;
        c.fillStyle = hairDark;
        c.beginPath();
        if (isLong) {
          c.moveTo(x + 20.4, y + 29.8 + B);
          c.quadraticCurveTo(x + 24, y + 32.4 + B, x + 27.6, y + 29.8 + B);
          c.quadraticCurveTo(x + 24, y + 34.2 + B, x + 20.4, y + 29.8 + B);
        } else {
          c.moveTo(x + 19.6, y + 23.8 + B);
          c.quadraticCurveTo(x + 24, y + 26.6 + B, x + 28.4, y + 23.8 + B);
          c.quadraticCurveTo(x + 24, y + 26.8 + B, x + 19.6, y + 23.8 + B);
        }
        c.closePath();
        c.fill();
        c.restore();
        c.fillStyle = hairMid;
        c.beginPath();
        c.moveTo(x + 20.4, y + 22 + B);
        c.quadraticCurveTo(x + 20.8, y + 24 + B, x + 22.4, y + 24.8 + B);
        c.quadraticCurveTo(x + 21.9, y + 23 + B, x + 21.9, y + 21.4 + B);
        c.closePath();
        c.fill();
        c.fillRect(x + 24.2, y + 21.4 + B, 1, isLong ? 8.4 : 3.2);
        c.fillRect(x + 26.2, y + 21.8 + B, 0.9, isLong ? 7 : 2.8);
        c.fillStyle = hairLight;
        c.globalAlpha = 0.32;
        c.fillRect(x + 22.8, y + 22.2 + B, 0.8, isLong ? 7.4 : 2.6);
        c.globalAlpha = 1;
        mouthLine();
      } else if (beard === 'mutton') {
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(x + 24 + side * 9.8, y + 12.6 + B);
          c.lineTo(x + 24 + side * 8.8, y + 18.8 + B);
          c.quadraticCurveTo(x + 24 + side * 7.2, y + 23.6 + B, x + 24 + side * 4.2, y + 26.2 + B);
          c.quadraticCurveTo(x + 24 + side * 3, y + 23.6 + B, x + 24 + side * 5.2, y + 21.2 + B);
          c.quadraticCurveTo(x + 24 + side * 7.2, y + 18.4 + B, x + 24 + side * 7.2, y + 12.4 + B);
          c.closePath();
          fillStroke(hair);
          c.strokeStyle = hairMid;
          c.lineWidth = 1.1;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(x + 24 + side * 8.2, y + 14.6 + B);
          c.quadraticCurveTo(x + 24 + side * 7.4, y + 19 + B, x + 24 + side * 5.4, y + 23 + B);
          c.stroke();
        }
      } else if (beard === 'wizard') {
        c.beginPath();
        c.moveTo(x + 15.4, y + 16.4 + B);
        c.quadraticCurveTo(x + 15, y + 22.4 + B, x + 17.2, y + 27.6 + B);
        c.quadraticCurveTo(x + 19.4, y + 32.4 + B, x + 24, y + 37.4 + B);
        c.quadraticCurveTo(x + 28.6, y + 32.4 + B, x + 30.8, y + 27.6 + B);
        c.quadraticCurveTo(x + 33, y + 22.4 + B, x + 32.6, y + 16.4 + B);
        c.quadraticCurveTo(x + 31.6, y + 19.6 + B, x + 28.4, y + 20.5 + B);
        c.quadraticCurveTo(x + 24, y + 21.6 + B, x + 19.6, y + 20.5 + B);
        c.quadraticCurveTo(x + 16.4, y + 19.6 + B, x + 15.4, y + 16.4 + B);
        c.closePath();
        fillStroke(hair);
        c.fillStyle = hairMid;
        c.beginPath();
        c.moveTo(x + 21.2, y + 21.6 + B);
        c.quadraticCurveTo(x + 21.6, y + 28 + B, x + 24, y + 34 + B);
        c.quadraticCurveTo(x + 25.6, y + 28 + B, x + 26.8, y + 21.4 + B);
        c.quadraticCurveTo(x + 24, y + 22.6 + B, x + 21.2, y + 21.6 + B);
        c.closePath();
        c.fill();
        c.strokeStyle = hairDark;
        c.lineWidth = 0.9;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x + 19.2, y + 23.4 + B);
        c.quadraticCurveTo(x + 20.4, y + 28 + B, x + 22.8, y + 31.4 + B);
        c.moveTo(x + 28.8, y + 23.4 + B);
        c.quadraticCurveTo(x + 27.6, y + 28 + B, x + 25.2, y + 31.4 + B);
        c.stroke();
        c.strokeStyle = hairLight;
        c.globalAlpha = 0.34;
        c.beginPath();
        c.moveTo(x + 22, y + 23.4 + B);
        c.quadraticCurveTo(x + 22.4, y + 28.4 + B, x + 23.6, y + 32 + B);
        c.moveTo(x + 26, y + 23 + B);
        c.quadraticCurveTo(x + 25.8, y + 27.4 + B, x + 24.8, y + 30.4 + B);
        c.stroke();
        c.globalAlpha = 1;
        mouthLine();
        mustache(hairMid);
      }
      c.restore();
    }

    // Tool or weapon in the right hand.
    if (!trader) {
      c.save();
      c.translate(x + 37, y + 28.5 + bob);
      c.rotate(
        active
          ? kind === 'fish'
            ? -0.4 + actionP * 0.9
            : -1.1 + actionP * 2.2
          : fishing
            ? 0.18 + Math.sin(now / 650) * 0.035
            : 0.5,
      );
      const toolScale = active ? 1 : fishing ? 0.8 : 0.68;
      c.scale(toolScale, toolScale);
      handTool(c, kind, pose.weapon);
      c.restore();
    }
  }

  Art.person = bigHeadHero;
})((window.EmberArt = window.EmberArt || {}), window.EmberArtCore);
