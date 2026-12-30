/*
 * Embervale building artwork.
 * Draws the trading post and the barber, armor, food, and sell shops.
 * Load after core.js. Attaches building draw functions to EmberArt.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse, poly } = Core;
  function house(c, x, y) {
    ellipse(c, x + 50, y + 100, 66, 13, '#24392788');
    c.fillStyle = '#4b3a2b';
    c.fillRect(x + 3, y + 20, 91, 78);
    c.fillStyle = '#91704f';
    c.fillRect(x + 8, y + 25, 81, 72);
    for (let i = 0; i < 5; i++) {
      c.strokeStyle = '#674c36aa';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + 8, y + 35 + i * 13);
      c.lineTo(x + 90, y + 35 + i * 13);
      c.stroke();
    }
    poly(
      c,
      [
        [x - 11, y + 27],
        [x + 47, y - 27],
        [x + 106, y + 27],
      ],
      '#4d302f',
    );
    poly(
      c,
      [
        [x - 6, y + 22],
        [x + 47, y - 22],
        [x + 101, y + 22],
      ],
      '#925543',
    );
    for (let i = 0; i < 5; i++) {
      c.strokeStyle = '#b7735455';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + 3 + i * 17, y + 13 - i * 6);
      c.lineTo(x + 21 + i * 17, y + 17 - i * 6);
      c.stroke();
    }
    c.fillStyle = '#332a29';
    c.fillRect(x + 36, y + 63, 23, 34);
    c.fillStyle = '#c5a36a';
    c.fillRect(x + 38, y + 64, 19, 33);
    c.fillStyle = '#8a5c3d';
    c.fillRect(x + 40, y + 67, 15, 30);
    ellipse(c, x + 52, y + 83, 2, 2, '#e4d49d');
    for (const wx of [15, 72]) {
      c.fillStyle = '#4b352e';
      c.fillRect(x + wx - 2, y + 42, 18, 20);
      c.fillStyle = `rgba(255,218,126,${0.76 + Math.sin(Date.now() / 440 + wx) * 0.12})`;
      c.fillRect(x + wx, y + 44, 14, 15);
      c.strokeStyle = '#71543c';
      c.lineWidth = 2;
      c.strokeRect(x + wx, y + 44, 14, 15);
      c.beginPath();
      c.moveTo(x + wx + 7, y + 44);
      c.lineTo(x + wx + 7, y + 59);
      c.stroke();
    }
    c.fillStyle = '#332f26';
    c.fillRect(x + 4, y + 91, 88, 7);
    c.fillStyle = '#e3c183';
    c.fillRect(x + 2, y + 91, 91, 3);
    c.font = 'bold 8px Georgia';
    c.textAlign = 'center';
    const signLabel = 'TRADING POST',
      signW = Math.min(88, c.measureText(signLabel).width + 12);
    c.fillStyle = '#31473b';
    c.fillRect(x + 47 - signW / 2, y + 105, signW, 17);
    c.strokeStyle = '#c0a76e';
    c.lineWidth = 1;
    c.strokeRect(x + 47 - signW / 2 + 0.5, y + 105.5, signW - 1, 17);
    c.fillStyle = '#f2ddb0';
    c.fillText(signLabel, x + 47, y + 117);
    c.textAlign = 'start';
  }
  function barberShop(c, x, y) {
    ellipse(c, x + 48, y + 105, 57, 12, '#1c2f2688');
    // Warm plaster wall and dark timber frame.
    c.fillStyle = '#332d29';
    c.fillRect(x + 4, y + 29, 88, 76);
    c.fillStyle = '#e3cda6';
    c.fillRect(x + 7, y + 32, 82, 70);
    c.fillStyle = '#ccb086';
    c.fillRect(x + 7, y + 32, 82, 5);
    c.fillStyle = '#82563a';
    c.fillRect(x + 7, y + 87, 82, 15);
    c.fillStyle = '#a26d49';
    c.fillRect(x + 7, y + 87, 82, 4);
    for (let i = 0; i < 5; i++) {
      c.strokeStyle = '#603e2b88';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 11 + i * 18, y + 88);
      c.lineTo(x + 11 + i * 18, y + 101);
      c.stroke();
    }
    // Teal shingled roof with deep eaves.
    poly(
      c,
      [
        [x - 9, y + 34],
        [x + 48, y - 22],
        [x + 105, y + 34],
      ],
      '#382a29',
    );
    poly(
      c,
      [
        [x - 4, y + 29],
        [x + 48, y - 17],
        [x + 100, y + 29],
      ],
      '#42707a',
    );
    for (let r = 0; r < 3; r++) {
      c.strokeStyle = '#7fb0b755';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(x + 15 + r * 3, y + 15 + r * 6);
      c.lineTo(x + 81 - r * 3, y + 15 + r * 6);
      c.stroke();
    }
    poly(
      c,
      [
        [x - 3, y + 28],
        [x + 48, y - 16],
        [x + 55, y - 8],
        [x + 14, y + 28],
      ],
      '#6fa3ab66',
    );
    // Striped barber awning.
    for (let i = 0; i < 10; i++) {
      const ax = x + 1 + i * 9.5;
      c.fillStyle = i % 2 ? '#f4e5c6' : '#c6665f';
      c.fillRect(ax, y + 29, 9.5, 12);
      c.beginPath();
      c.arc(ax + 4.75, y + 41, 4.75, 0, Math.PI);
      c.fill();
    }
    c.strokeStyle = '#3a2a2799';
    c.lineWidth = 1;
    c.strokeRect(x + 1, y + 29, 95, 12);
    // Sign board.
    c.fillStyle = '#293b3d';
    c.fillRect(x + 23, y + 47, 50, 15);
    c.strokeStyle = '#d8bc7d';
    c.lineWidth = 1;
    c.strokeRect(x + 23.5, y + 47.5, 49, 14);
    c.fillStyle = '#f5e2b4';
    c.font = 'bold 8px Georgia';
    c.textAlign = 'center';
    c.fillText('BARBER', x + 48, y + 58);
    c.textAlign = 'start';
    // Door with mirror shine and scissors mark.
    c.fillStyle = '#3b2c26';
    c.fillRect(x + 33, y + 63, 30, 39);
    c.fillStyle = '#3d6f7b';
    c.fillRect(x + 35, y + 65, 26, 37);
    c.fillStyle = '#2c535e';
    c.fillRect(x + 38, y + 68, 20, 14);
    c.fillStyle = 'rgba(255,232,174,.58)';
    c.fillRect(x + 39, y + 69, 18, 12);
    c.fillStyle = '#ecd193';
    c.beginPath();
    c.arc(x + 56, y + 85, 1.8, 0, 7);
    c.fill();
    c.strokeStyle = '#fff3cf';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x + 44, y + 71);
    c.lineTo(x + 52, y + 78);
    c.moveTo(x + 52, y + 71);
    c.lineTo(x + 44, y + 78);
    c.stroke();
    c.beginPath();
    c.arc(x + 43, y + 79, 1.4, 0, 7);
    c.arc(x + 53, y + 79, 1.4, 0, 7);
    c.stroke();
    // Side windows with warm glow.
    for (const wx of [x + 11, x + 68]) {
      c.fillStyle = '#4a352d';
      c.fillRect(wx - 2, y + 64, 20, 22);
      c.fillStyle = '#f4d48b';
      c.fillRect(wx, y + 66, 16, 18);
      c.fillStyle = 'rgba(255,248,220,.35)';
      c.fillRect(wx + 2, y + 68, 5, 14);
      c.strokeStyle = '#76533d';
      c.lineWidth = 1.4;
      c.strokeRect(wx, y + 66, 16, 18);
      c.beginPath();
      c.moveTo(wx + 8, y + 66);
      c.lineTo(wx + 8, y + 84);
      c.moveTo(wx, y + 75);
      c.lineTo(wx + 16, y + 75);
      c.stroke();
    }
    // Barber pole on the right corner.
    c.fillStyle = '#e8dec6';
    c.fillRect(x + 91, y + 60, 8, 27);
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 2 ? '#c85a5a' : '#4a86a0';
      c.beginPath();
      c.moveTo(x + 91, y + 60 + i * 4);
      c.lineTo(x + 99, y + 58 + i * 4);
      c.lineTo(x + 99, y + 62 + i * 4);
      c.lineTo(x + 91, y + 64 + i * 4);
      c.closePath();
      c.fill();
    }
    c.strokeStyle = '#6a533f';
    c.lineWidth = 1;
    c.strokeRect(x + 91, y + 60, 8, 27);
    c.fillStyle = '#d9b45e';
    c.fillRect(x + 89, y + 57, 12, 4);
    c.fillRect(x + 89, y + 86, 12, 4);
    c.beginPath();
    c.arc(x + 95, y + 91, 3.2, 0, 7);
    c.fill();
    // Flower pot by the door.
    ellipse(c, x + 20, y + 98, 7, 3, '#35523a');
    poly(
      c,
      [
        [x + 16, y + 92],
        [x + 24, y + 92],
        [x + 22, y + 99],
        [x + 18, y + 99],
      ],
      '#a36545',
    );
    ellipse(c, x + 20, y + 89, 4, 4, '#5d8a4a');
    ellipse(c, x + 17, y + 91, 3, 3, '#4a7540');
    ellipse(c, x + 23, y + 91, 3, 3, '#6b9a55');
    ellipse(c, x + 20, y + 88, 2.2, 2.2, '#e5b0b0');
  }
  function shopBuilding(c, x, y, cfg) {
    ellipse(c, x + 48, y + 105, 57, 12, '#1c2f2688');
    c.fillStyle = '#332d29';
    c.fillRect(x + 4, y + 29, 88, 76);
    c.fillStyle = cfg.wall;
    c.fillRect(x + 7, y + 32, 82, 70);
    c.fillStyle = cfg.wallShade;
    c.fillRect(x + 7, y + 32, 82, 5);
    c.fillStyle = cfg.timber;
    c.fillRect(x + 7, y + 87, 82, 15);
    c.fillStyle = cfg.timberLight;
    c.fillRect(x + 7, y + 87, 82, 4);
    for (let i = 0; i < 5; i++) {
      c.strokeStyle = cfg.timber + '88';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 11 + i * 18, y + 88);
      c.lineTo(x + 11 + i * 18, y + 101);
      c.stroke();
    }
    // Roof, shingles, and eaves.
    poly(
      c,
      [
        [x - 9, y + 34],
        [x + 48, y - 22],
        [x + 105, y + 34],
      ],
      '#382a29',
    );
    poly(
      c,
      [
        [x - 4, y + 29],
        [x + 48, y - 17],
        [x + 100, y + 29],
      ],
      cfg.roof,
    );
    for (let r = 0; r < 3; r++) {
      c.strokeStyle = cfg.roofLight + '66';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(x + 15 + r * 3, y + 15 + r * 6);
      c.lineTo(x + 81 - r * 3, y + 15 + r * 6);
      c.stroke();
    }
    poly(
      c,
      [
        [x - 3, y + 28],
        [x + 48, y - 16],
        [x + 55, y - 8],
        [x + 14, y + 28],
      ],
      cfg.roofLight + '55',
    );
    // Striped awning.
    for (let i = 0; i < 10; i++) {
      const ax = x + 1 + i * 9.5;
      c.fillStyle = i % 2 ? cfg.awning[0] : cfg.awning[1];
      c.fillRect(ax, y + 29, 9.5, 12);
      c.beginPath();
      c.arc(ax + 4.75, y + 41, 4.75, 0, Math.PI);
      c.fill();
    }
    c.strokeStyle = '#3a2a2799';
    c.lineWidth = 1;
    c.strokeRect(x + 1, y + 29, 95, 12);
    // Sign board.
    c.fillStyle = '#293b3d';
    c.fillRect(x + 21, y + 47, 54, 15);
    c.strokeStyle = '#d8bc7d';
    c.lineWidth = 1;
    c.strokeRect(x + 21.5, y + 47.5, 53, 14);
    c.fillStyle = '#f5e2b4';
    c.font = 'bold 8px Georgia';
    c.textAlign = 'center';
    c.fillText(cfg.sign, x + 48, y + 58);
    c.textAlign = 'start';
    // Emblem beside the sign.
    if (cfg.emblem === 'shield') {
      poly(
        c,
        [
          [x + 14, y + 49],
          [x + 20, y + 51],
          [x + 19, y + 57],
          [x + 14, y + 60],
          [x + 9, y + 57],
          [x + 8, y + 51],
        ],
        '#c7d7e4',
      );
      c.strokeStyle = '#d9b56c';
      c.lineWidth = 1;
      c.stroke();
    } else if (cfg.emblem === 'loaf') {
      ellipse(c, x + 14, y + 55, 6, 4, '#d99a4e');
      c.strokeStyle = '#8c5b37';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 10, y + 54);
      c.lineTo(x + 13, y + 52);
      c.moveTo(x + 13, y + 56);
      c.lineTo(x + 17, y + 54);
      c.stroke();
    } else {
      ellipse(c, x + 14, y + 55, 5.5, 5.5, '#dcb45e');
      c.strokeStyle = '#8a6428';
      c.lineWidth = 1;
      c.beginPath();
      c.arc(x + 14, y + 55, 3.2, 0, 7);
      c.stroke();
    }
    // Door and windows.
    c.fillStyle = '#3b2c26';
    c.fillRect(x + 33, y + 63, 30, 39);
    c.fillStyle = cfg.door;
    c.fillRect(x + 35, y + 65, 26, 37);
    c.fillStyle = '#2d4a5a';
    c.fillRect(x + 38, y + 68, 20, 14);
    c.fillStyle = 'rgba(255,232,174,.58)';
    c.fillRect(x + 39, y + 69, 18, 12);
    c.fillStyle = '#ecd193';
    c.beginPath();
    c.arc(x + 56, y + 85, 1.8, 0, 7);
    c.fill();
    for (const wx of [x + 11, x + 68]) {
      c.fillStyle = '#4a352d';
      c.fillRect(wx - 2, y + 64, 20, 22);
      c.fillStyle = '#f4d48b';
      c.fillRect(wx, y + 66, 16, 18);
      c.fillStyle = 'rgba(255,248,220,.35)';
      c.fillRect(wx + 2, y + 68, 5, 14);
      c.strokeStyle = '#76533d';
      c.lineWidth = 1.4;
      c.strokeRect(wx, y + 66, 16, 18);
      c.beginPath();
      c.moveTo(wx + 8, y + 66);
      c.lineTo(wx + 8, y + 84);
      c.moveTo(wx, y + 75);
      c.lineTo(wx + 16, y + 75);
      c.stroke();
    }
    // Small display item by the door.
    if (cfg.emblem === 'shield') {
      poly(
        c,
        [
          [x + 20, y + 90],
          [x + 25, y + 92],
          [x + 24, y + 97],
          [x + 20, y + 99],
          [x + 16, y + 97],
          [x + 15, y + 92],
        ],
        cfg.awning[1],
      );
      c.strokeStyle = '#e2cf96';
      c.lineWidth = 1;
      c.stroke();
    } else if (cfg.emblem === 'loaf') {
      ellipse(c, x + 20, y + 96, 7, 3, '#35523a');
      poly(
        c,
        [
          [x + 16, y + 89],
          [x + 24, y + 89],
          [x + 22, y + 97],
          [x + 18, y + 97],
        ],
        '#b0723f',
      );
    } else {
      poly(
        c,
        [
          [x + 15, y + 90],
          [x + 27, y + 90],
          [x + 27, y + 99],
          [x + 15, y + 99],
        ],
        '#8f6b47',
      );
      c.strokeStyle = '#d9b56c';
      c.lineWidth = 1;
      c.stroke();
      c.beginPath();
      c.moveTo(x + 15, y + 94);
      c.lineTo(x + 27, y + 94);
      c.stroke();
    }
  }
  function armorShop(c, x, y) {
    shopBuilding(c, x, y, {
      roof: '#44556b',
      roofLight: '#7890a8',
      wall: '#d7dfe6',
      wallShade: '#b6c3ce',
      timber: '#343f4b',
      timberLight: '#586b80',
      awning: ['#e7edf2', '#456383'],
      sign: 'ARMOR',
      emblem: 'shield',
      door: '#3d6076',
    });
  }
  function foodShop(c, x, y) {
    shopBuilding(c, x, y, {
      roof: '#6b4a2d',
      roofLight: '#a06e42',
      wall: '#f0dfbd',
      wallShade: '#d9bf95',
      timber: '#5a3a24',
      timberLight: '#8c5b37',
      awning: ['#fff0cf', '#d5803f'],
      sign: 'FOOD',
      emblem: 'loaf',
      door: '#7a4d32',
    });
  }
  function sellShop(c, x, y) {
    shopBuilding(c, x, y, {
      roof: '#4a3a5e',
      roofLight: '#7b6396',
      wall: '#e5d6cd',
      wallShade: '#c8b3a6',
      timber: '#3f2f39',
      timberLight: '#725468',
      awning: ['#f3e3d1', '#8c5d8f'],
      sign: 'SELL',
      emblem: 'coin',
      door: '#5b3f63',
    });
  }

  Object.assign(Art, { house, barberShop, armorShop, foodShop, sellShop });
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
