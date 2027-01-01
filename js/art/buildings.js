/*
 * Embervale building artwork, Old School RuneScape style.
 * Blocky stone-and-timber village houses with flat shading and pitched roofs.
 * Load after core.js. Attaches building draw functions to EmberArt.
 */
(function (Art, Core) {
  'use strict';
  const INK = '#211d1a';

  function outline(c, pts, lw = 2) {
    c.strokeStyle = INK;
    c.lineWidth = lw;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
    c.stroke();
  }
  function paint(c, pts, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
    c.fill();
  }
  function box(c, x, y, w, h, fill, lw = 1.4) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
    c.strokeStyle = INK;
    c.lineWidth = lw;
    c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }

  function roof(c, x, y, cfg, apex = -18, eave = 30) {
    const roofPts = [
      [x - 4, y + eave],
      [x + 48, y + apex],
      [x + 100, y + eave],
    ];
    // Eave shadow and roof face.
    c.fillStyle = 'rgba(14,16,14,.35)';
    c.beginPath();
    c.moveTo(x - 4, y + eave);
    c.lineTo(x + 100, y + eave);
    c.lineTo(x + 94, y + eave + 8);
    c.lineTo(x + 2, y + eave + 8);
    c.closePath();
    c.fill();
    paint(c, roofPts, cfg.roof);
    // Flat shingle rows clipped to the roof triangle.
    c.save();
    c.beginPath();
    c.moveTo(roofPts[0][0], roofPts[0][1]);
    c.lineTo(roofPts[1][0], roofPts[1][1]);
    c.lineTo(roofPts[2][0], roofPts[2][1]);
    c.closePath();
    c.clip();
    for (let row = 0; row < 9; row++) {
      const yy = y + apex + 6 + row * 6;
      c.fillStyle = row % 2 ? cfg.roofDark + '88' : cfg.roofLight + '66';
      c.fillRect(x - 6, yy, 108, 2);
      c.fillStyle = cfg.roofLight + '44';
      for (let i = 0; i < 8; i++) {
        const xx = x - 2 + i * 14 + (row % 2 ? 7 : 0);
        c.fillRect(xx, yy, 1.5, 6);
      }
    }
    // Lit left slope.
    paint(c, [[x - 2, y + eave - 2], [x + 48, y + apex + 4], [x + 48, y + eave - 2]], cfg.roofLight + '55');
    c.restore();
    outline(c, roofPts, 2.2);
    // Ridge beam and dark eave lip.
    c.strokeStyle = cfg.roofDark;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x - 5, y + eave);
    c.lineTo(x + 101, y + eave);
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x - 5, y + eave);
    c.lineTo(x + 101, y + eave);
    c.moveTo(x + 48, y + apex);
    c.lineTo(x + 48, y + eave);
    c.stroke();
  }

  function facade(c, x, y, cfg) {
    // Stone plinth.
    box(c, x + 4, y + 88, 88, 14, cfg.plinth, 1.8);
    for (let i = 0; i < 5; i++) {
      c.strokeStyle = cfg.plinthShade;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(x + 4 + i * 22, y + 88);
      c.lineTo(x + 4 + i * 22, y + 102);
      c.stroke();
    }
    c.strokeStyle = cfg.plinthShade;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(x + 4, y + 95);
    c.lineTo(x + 92, y + 95);
    c.stroke();
    // Wall.
    box(c, x + 4, y + 26, 88, 62, cfg.wall, 1.8);
    if (cfg.style === 'stone') {
      for (let row = 0; row < 7; row++) {
        const yy = y + 31 + row * 8;
        c.fillStyle = cfg.wallShade;
        c.fillRect(x + 5, yy + 6, 86, 1.5);
        for (let i = 0; i < 6; i++) {
          const xx = x + 5 + i * 16 + (row % 2 ? 8 : 0);
          c.fillRect(xx, yy, 1.5, 7);
        }
        if (row % 2 === 0) box(c, x + 8 + (row % 3) * 4, yy + 1, 10, 4, cfg.wallLight, 0);
      }
    } else {
      // Plaster panels with dark timber framing.
      c.fillStyle = cfg.wallShade;
      c.fillRect(x + 5, y + 27, 86, 4);
      c.fillStyle = cfg.wallLight;
      c.fillRect(x + 5, y + 31, 86, 2);
      for (const tx of [x + 5, x + 44, x + 85]) {
        c.fillStyle = cfg.timber;
        c.fillRect(tx, y + 27, 6, 61);
        c.fillStyle = cfg.timberLight;
        c.fillRect(tx, y + 27, 2, 61);
      }
      // Diagonal timber braces in the outer panels.
      c.strokeStyle = cfg.timber;
      c.lineWidth = 4;
      for (const s of [0, 1]) {
        const bx = s ? x + 57 : x + 11;
        c.beginPath();
        c.moveTo(bx, y + 62);
        c.lineTo(bx + 18, y + 38);
        c.stroke();
      }
      c.fillStyle = cfg.timber;
      c.fillRect(x + 4, y + 70, 88, 5);
      c.fillStyle = cfg.timberLight;
      c.fillRect(x + 4, y + 70, 88, 1.5);
    }
  }

  function doorAndWindows(c, x, y, cfg) {
    // Windows: dark frames, flat panes, warm glint.
    for (const wx of [x + 13, x + 67]) {
      box(c, wx - 2, y + 45, 20, 20, cfg.timber, 1.5);
      box(c, wx, y + 47, 16, 16, '#3e4b52', 1.2);
      c.fillStyle = cfg.glassGlow;
      c.fillRect(wx + 1, y + 48, 6, 14);
      c.fillStyle = cfg.glassGlow;
      c.globalAlpha = 0.45;
      c.fillRect(wx + 9, y + 48, 6, 14);
      c.globalAlpha = 1;
      c.strokeStyle = cfg.timber;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(wx + 8, y + 47);
      c.lineTo(wx + 8, y + 63);
      c.moveTo(wx, y + 55);
      c.lineTo(wx + 16, y + 55);
      c.stroke();
      // Stone sill.
      box(c, wx - 3, y + 65, 22, 4, cfg.plinth, 1.2);
    }
    // Plank door.
    box(c, x + 36, y + 60, 24, 42, cfg.timber, 1.8);
    box(c, x + 39, y + 63, 18, 39, cfg.door, 1.2);
    for (let i = 0; i < 3; i++) {
      c.fillStyle = cfg.doorDark;
      c.fillRect(x + 43 + i * 6, y + 64, 1.5, 37);
    }
    c.fillStyle = cfg.doorLight;
    c.fillRect(x + 40, y + 64, 3, 37);
    // Iron hinge straps and handle.
    box(c, x + 39, y + 72, 12, 3, '#2d3236', 0);
    box(c, x + 39, y + 90, 12, 3, '#2d3236', 0);
    box(c, x + 52, y + 82, 3, 4, '#d9b45e', 0);
    box(c, x + 33, y + 101, 30, 3, cfg.plinthShade, 1.2);
  }

  function sign(c, x, y, cfg) {
    const label = cfg.sign;
    c.font = 'bold 8px Georgia';
    const w = Math.max(52, Math.round(c.measureText(label).width) + 28),
      sy = y + 30;
    box(c, x + 48 - w / 2, sy, w, 17, cfg.signBg, 1.8);
    c.strokeStyle = cfg.signTrim;
    c.lineWidth = 1.2;
    c.strokeRect(x + 48 - w / 2 + 2.5, sy + 2.5, w - 5, 12);
    c.fillStyle = cfg.signText;
    c.textAlign = 'center';
    c.fillText(label, x + 48, sy + 12.5);
    c.textAlign = 'start';
    // Small emblem on the left of the sign.
    const ex = x + 48 - w / 2 + 10,
      ey = sy + 8.5;
    if (cfg.emblem === 'shield') {
      paint(c, [[ex, ey - 5], [ex + 5, ey - 3], [ex + 4, ey + 2], [ex, ey + 5], [ex - 4, ey + 2], [ex - 5, ey - 3]], '#c7d7e4');
      outline(c, [[ex, ey - 5], [ex + 5, ey - 3], [ex + 4, ey + 2], [ex, ey + 5], [ex - 4, ey + 2], [ex - 5, ey - 3]], 1);
    } else if (cfg.emblem === 'loaf') {
      box(c, ex - 5, ey - 3, 10, 7, '#d99a4e', 1);
      c.fillStyle = '#8c5b37';
      c.fillRect(ex - 3, ey - 2, 1.5, 5);
      c.fillRect(ex + 1, ey - 2, 1.5, 5);
    } else if (cfg.emblem === 'scissors') {
      c.strokeStyle = '#e8e2d2';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(ex - 4, ey - 4);
      c.lineTo(ex + 4, ey + 4);
      c.moveTo(ex + 4, ey - 4);
      c.lineTo(ex - 4, ey + 4);
      c.stroke();
      c.beginPath();
      c.arc(ex - 4, ey + 4, 1.8, 0, 7);
      c.arc(ex + 4, ey + 4, 1.8, 0, 7);
      c.stroke();
    } else if (cfg.emblem === 'fish') {
      c.fillStyle = '#b9dfe8';
      c.beginPath();
      c.ellipse(ex, ey, 4.6, 2.7, 0, 0, Math.PI * 2);
      c.fill();
      paint(c, [[ex - 4, ey], [ex - 7.5, ey - 3.2], [ex - 7.5, ey + 3.2]], '#8cc4d4');
      c.fillStyle = '#173a4a';
      c.beginPath();
      c.arc(ex + 2.2, ey - 0.4, 1, 0, Math.PI * 2);
      c.fill();
    } else if (cfg.emblem === 'tools') {
      c.strokeStyle = '#e8d9b0';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(ex - 4, ey + 4);
      c.lineTo(ex + 4, ey - 4);
      c.moveTo(ex + 4, ey + 4);
      c.lineTo(ex - 4, ey - 4);
      c.stroke();
      box(c, ex - 4, ey - 3, 3, 3, '#c9d6df', 0.8);
      box(c, ex + 1, ey - 3, 3, 3, '#c9d6df', 0.8);
    } else {
      c.fillStyle = '#dcb45e';
      c.beginPath();
      c.arc(ex, ey, 4.5, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#7d5d22';
      c.lineWidth = 1.2;
      c.stroke();
      c.beginPath();
      c.arc(ex, ey, 2.2, 0, Math.PI * 2);
      c.stroke();
    }
  }

  function chimney(c, x, y, cfg) {
    box(c, x + 69, y - 8, 14, 24, cfg.plinth, 1.8);
    c.fillStyle = cfg.plinthShade;
    c.fillRect(x + 70, y - 1, 12, 1.5);
    c.fillRect(x + 70, y + 6, 12, 1.5);
    c.fillStyle = cfg.wallLight;
    c.fillRect(x + 71, y - 6, 4, 18);
    box(c, x + 66, y - 12, 20, 6, cfg.plinthShade, 1.8);
    box(c, x + 69, y - 11, 14, 3, '#2c2823', 0);
  }

  function build(c, x, y, cfg) {
    // Flat hard shadow.
    c.fillStyle = 'rgba(14,24,16,.36)';
    c.beginPath();
    c.moveTo(x + 2, y + 100);
    c.lineTo(x + 94, y + 100);
    c.lineTo(x + 102, y + 110);
    c.lineTo(x - 6, y + 110);
    c.closePath();
    c.fill();
    facade(c, x, y, cfg);
    doorAndWindows(c, x, y, cfg);
    roof(c, x, y, cfg);
    chimney(c, x, y, cfg);
    sign(c, x, y, cfg);
    // Stone doorstep corners.
    box(c, x + 4, y + 101, 88, 4, cfg.plinth, 1.6);
    if (cfg.pole) {
      // Barber pole on the right corner, blocky stripes.
      box(c, x + 88, y + 56, 8, 32, '#e8dec6', 1.5);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? '#c0463f' : '#3d6d9c';
        c.beginPath();
        c.moveTo(x + 88.5, y + 57 + i * 4);
        c.lineTo(x + 95.5, y + 55 + i * 4);
        c.lineTo(x + 95.5, y + 58 + i * 4);
        c.lineTo(x + 88.5, y + 60 + i * 4);
        c.closePath();
        c.fill();
      }
      box(c, x + 86, y + 52, 12, 5, '#c9a55a', 1.4);
      box(c, x + 86, y + 87, 12, 5, '#c9a55a', 1.4);
    } else {
      // Small barrel by the door.
      box(c, x + 76, y + 86, 13, 15, '#7a5634', 1.4);
      c.fillStyle = '#4f3822';
      c.fillRect(x + 77, y + 90, 11, 2);
      c.fillRect(x + 77, y + 95, 11, 2);
      c.fillStyle = '#9a7044';
      c.fillRect(x + 78, y + 87, 3, 13);
    }
  }

  const SELL = {
    style: 'plaster',
    wall: '#d8c8a8',
    wallShade: '#b9a583',
    wallLight: '#eee1c4',
    timber: '#4b3a30',
    timberLight: '#6b5443',
    plinth: '#787266',
    plinthShade: '#5a554c',
    roof: '#594760',
    roofDark: '#33293a',
    roofLight: '#7d6887',
    door: '#7a5534',
    doorDark: '#553a22',
    doorLight: '#996f45',
    glassGlow: '#d8b56c',
    sign: 'SELL',
    signBg: '#3b3242',
    signTrim: '#c9b07a',
    signText: '#f2e0b4',
    emblem: 'coin',
  };
  const ARMOR = {
    style: 'stone',
    wall: '#9aa4a8',
    wallShade: '#7a858a',
    wallLight: '#b9c3c6',
    timber: '#3c464d',
    timberLight: '#596770',
    plinth: '#646d70',
    plinthShade: '#4a5255',
    roof: '#48586c',
    roofDark: '#2a343f',
    roofLight: '#6f8299',
    door: '#4a5f6a',
    doorDark: '#32444d',
    doorLight: '#6b818c',
    glassGlow: '#d8b56c',
    sign: 'FORGE',
    signBg: '#2b3944',
    signTrim: '#c9b07a',
    signText: '#f2e0b4',
    emblem: 'shield',
  };
  const BARBER = {
    style: 'plaster',
    wall: '#d8d2bf',
    wallShade: '#b7b09a',
    wallLight: '#ece7d6',
    timber: '#3f4f52',
    timberLight: '#5d7275',
    plinth: '#77776c',
    plinthShade: '#595950',
    roof: '#406c72',
    roofDark: '#233d42',
    roofLight: '#63979d',
    door: '#3f6f79',
    doorDark: '#2c515a',
    doorLight: '#5f919b',
    glassGlow: '#d8b56c',
    sign: 'BARBER',
    signBg: '#294449',
    signTrim: '#c9b07a',
    signText: '#f2e0b4',
    emblem: 'scissors',
    pole: true,
  };
  const FOOD = {
    style: 'plaster',
    wall: '#e0cda6',
    wallShade: '#bda681',
    wallLight: '#f2e3c1',
    timber: '#5a3d29',
    timberLight: '#7d5a3e',
    plinth: '#7c7465',
    plinthShade: '#5d574c',
    roof: '#6c4a30',
    roofDark: '#3f2b1d',
    roofLight: '#946943',
    door: '#7d512f',
    doorDark: '#58371d',
    doorLight: '#a06e43',
    glassGlow: '#e0bd74',
    sign: 'FOOD',
    signBg: '#473629',
    signTrim: '#c9b07a',
    signText: '#f2e0b4',
    emblem: 'loaf',
  };

  const TOOLS = {
    style: 'stone',
    wall: '#b9b3a2',
    wallShade: '#948d7c',
    wallLight: '#d6d0be',
    timber: '#4a3a2a',
    timberLight: '#6b5640',
    plinth: '#6f6a5f',
    plinthShade: '#524e45',
    roof: '#6c5632',
    roofDark: '#3c2f1a',
    roofLight: '#937746',
    door: '#5c4630',
    doorDark: '#3e2e1e',
    doorLight: '#7e6244',
    glassGlow: '#d8b56c',
    sign: 'TOOLS',
    signBg: '#3b3424',
    signTrim: '#c9b07a',
    signText: '#f2e0b4',
    emblem: 'tools',
  };

  const FISHING = {
    style: 'plaster',
    wall: '#d6d2bd',
    wallShade: '#b0ab95',
    wallLight: '#ece8d4',
    timber: '#33474f',
    timberLight: '#536a73',
    plinth: '#72766f',
    plinthShade: '#555952',
    roof: '#3d6373',
    roofDark: '#213b46',
    roofLight: '#6a95a6',
    door: '#3f6a78',
    doorDark: '#2c4b56',
    doorLight: '#5f8a98',
    glassGlow: '#d8b56c',
    sign: 'FISHING',
    signBg: '#213c47',
    signTrim: '#c9b07a',
    signText: '#f2e0b4',
    emblem: 'fish',
  };

  // Unused by the map today; kept for the shared trader building look.
  function house(c, x, y) {
    build(c, x, y, { ...SELL, sign: 'TRADING POST', signBg: '#31473b' });
  }
  function barberShop(c, x, y) {
    build(c, x, y, BARBER);
  }
  function armorShop(c, x, y) {
    build(c, x, y, ARMOR);
  }
  function foodShop(c, x, y) {
    build(c, x, y, FOOD);
  }
  function sellShop(c, x, y) {
    build(c, x, y, SELL);
  }
  function toolShop(c, x, y) {
    build(c, x, y, TOOLS);
  }
  function fishingShop(c, x, y) {
    build(c, x, y, FISHING);
  }

  Object.assign(Art, { house, barberShop, armorShop, foodShop, sellShop, toolShop, fishingShop });
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
