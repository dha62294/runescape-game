/*
 * Embervale cave entrance artwork.
 * Draws the overworld mine entrance and the cave exit arch.
 * Load after core.js. Attaches EmberArt.caveEntrance and EmberArt.caveExit.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse, poly } = Core;

  function drawArch(c, x, y, now, mode, hovered) {
    const inside = mode === 'exit';
    const pulse = 0.7 + Math.sin(now / 420) * 0.3;
    ellipse(c, x + 48, y + 120, 54, 13, '#0c1113aa');
    // Rock cliff face around the opening.
    poly(
      c,
      [
        [x - 4, y + 118],
        [x + 4, y + 66],
        [x + 22, y + 38],
        [x + 48, y + 18],
        [x + 76, y + 35],
        [x + 94, y + 62],
        [x + 102, y + 118],
      ],
      '#33393b',
    );
    poly(
      c,
      [
        [x + 2, y + 108],
        [x + 11, y + 68],
        [x + 26, y + 44],
        [x + 48, y + 27],
        [x + 69, y + 42],
        [x + 86, y + 65],
        [x + 94, y + 108],
      ],
      '#5a6466',
    );
    // Broken stones and highlights.
    ellipse(c, x + 20, y + 55, 9, 6, '#7d8786');
    ellipse(c, x + 76, y + 47, 10, 6, '#727d7d');
    ellipse(c, x + 87, y + 85, 7, 9, '#464f51');
    ellipse(c, x + 9, y + 91, 7, 10, '#454e50');
    poly(
      c,
      [
        [x + 24, y + 39],
        [x + 48, y + 20],
        [x + 64, y + 29],
        [x + 45, y + 31],
        [x + 28, y + 47],
      ],
      '#8f9997',
    );
    // Dark mouth with a rounded top.
    c.fillStyle = inside ? '#2c3a37' : '#080b0c';
    c.beginPath();
    c.moveTo(x + 22, y + 119);
    c.lineTo(x + 22, y + 82);
    c.quadraticCurveTo(x + 26, y + 53, x + 48, y + 45);
    c.quadraticCurveTo(x + 70, y + 53, x + 74, y + 82);
    c.lineTo(x + 74, y + 119);
    c.closePath();
    c.fill();
    c.strokeStyle = '#171d1e';
    c.lineWidth = 4;
    c.stroke();
    if (inside) {
      // Daylight spilling into the tunnel from the exit.
      const day = c.createLinearGradient(x + 22, y + 82, x + 74, y + 82);
      day.addColorStop(0, `rgba(244,225,164,${0.72 + pulse * 0.16})`);
      day.addColorStop(1, 'rgba(244,225,164,0)');
      c.fillStyle = day;
      c.beginPath();
      c.moveTo(x + 22, y + 118);
      c.lineTo(x + 22, y + 82);
      c.quadraticCurveTo(x + 26, y + 53, x + 48, y + 45);
      c.quadraticCurveTo(x + 70, y + 53, x + 74, y + 82);
      c.lineTo(x + 74, y + 118);
      c.closePath();
      c.fill();
      ellipse(c, x + 27, y + 105, 10, 18, 'rgba(246,235,198,.2)');
    } else {
      // Soft mine glow deep inside the entrance.
      const glow = c.createRadialGradient(x + 48, y + 86, 2, x + 48, y + 86, 34);
      glow.addColorStop(0, `rgba(107,231,224,${0.26 * pulse})`);
      glow.addColorStop(1, 'rgba(107,231,224,0)');
      c.fillStyle = glow;
      c.fillRect(x + 12, y + 42, 72, 80);
      // Track hints leading into the dark.
      c.strokeStyle = '#8b9694aa';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + 35, y + 118);
      c.lineTo(x + 42, y + 88);
      c.moveTo(x + 61, y + 118);
      c.lineTo(x + 54, y + 88);
      c.stroke();
      c.strokeStyle = '#33271daa';
      c.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        const ty = y + 102 - i * 8,
          tx = x + 48;
        c.beginPath();
        c.moveTo(tx - 10 + i * 2, ty);
        c.lineTo(tx + 10 - i * 2, ty);
        c.stroke();
      }
    }
    // Wooden sign above the arch. The entrance sign sits a little left so it fits at the map edge.
    const label = inside ? 'EXIT' : 'DEEP MINE',
      signCx = inside ? x + 48 : x + 40,
      signFont = inside ? 'bold 10px Georgia' : 'bold 9px Georgia';
    c.font = signFont;
    c.textAlign = 'center';
    const w = Math.max(inside ? 56 : 58, c.measureText(label).width + (inside ? 16 : 12));
    c.fillStyle = '#31473b';
    c.fillRect(signCx - w / 2, y + 4, w, 19);
    c.strokeStyle = hovered ? '#ffe3a0' : '#c0a76e';
    c.lineWidth = hovered ? 2 : 1;
    c.strokeRect(signCx - w / 2 + 0.5, y + 4.5, w - 1, 18);
    c.fillStyle = '#f2ddb0';
    c.fillText(label, signCx, y + 17);
    c.textAlign = 'start';
    if (hovered) {
      c.strokeStyle = '#ffe3a0';
      c.lineWidth = 2;
      c.setLineDash([5, 4]);
      c.strokeRect(x - 4, y + 1, inside ? 110 : 76, 126);
      c.setLineDash([]);
    }
  }

  function caveEntrance(c, x, y, now, hovered = false) {
    drawArch(c, x, y, now, 'entrance', hovered);
  }

  function caveExit(c, x, y, now, hovered = false) {
    drawArch(c, x, y, now, 'exit', hovered);
  }

  // Iron gate across two tiles at the mouth of the Deep Warden's chamber.
  function mineGate(c, x, y, open, now) {
    const w = 96,
      pulse = 0.6 + Math.sin(now / 380) * 0.25;
    ellipse(c, x + 48, y + 47, 46, 8, '#0a0f10aa');
    c.fillStyle = open ? '#12201f' : '#0b1112';
    c.fillRect(x + 10, y - 8, w - 20, 54);
    if (open) {
      const glow = c.createLinearGradient(x + 10, y + 4, x + 10, y + 46);
      glow.addColorStop(0, `rgba(255,176,96,${0.04 + pulse * 0.06})`);
      glow.addColorStop(1, `rgba(255,150,80,${0.2 + pulse * 0.1})`);
      c.fillStyle = glow;
      c.fillRect(x + 10, y - 8, w - 20, 54);
    }
    // Stone pillars and lintel.
    c.fillStyle = '#4b5558';
    c.fillRect(x - 4, y - 16, 14, 64);
    c.fillRect(x + w - 10, y - 16, 14, 64);
    c.fillStyle = '#687577';
    c.fillRect(x - 6, y - 22, w + 12, 16);
    c.fillStyle = '#7d8a89';
    c.fillRect(x - 2, y - 20, w + 4, 4);
    // Carved keystone lock sigil.
    c.fillStyle = '#8f8470';
    c.fillRect(x + 38, y - 24, 20, 18);
    c.fillStyle = open ? '#7fe6c8' : '#e2a15a';
    c.beginPath();
    c.arc(x + 48, y - 15, 4, 0, 7);
    c.fill();
    if (open) {
      // Raised portcullis teeth under the lintel.
      c.strokeStyle = '#2f3538';
      c.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const bx = x + 16 + i * 11;
        c.beginPath();
        c.moveTo(bx, y - 8);
        c.lineTo(bx, y + 1);
        c.stroke();
      }
      c.strokeStyle = '#454e52';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + 12, y + 1);
      c.lineTo(x + w - 12, y + 1);
      c.stroke();
      c.fillStyle = '#454e52';
      for (let i = 0; i < 7; i++) {
        const bx = x + 16 + i * 11;
        c.beginPath();
        c.moveTo(bx - 2.5, y + 1);
        c.lineTo(bx, y + 6);
        c.lineTo(bx + 2.5, y + 1);
        c.closePath();
        c.fill();
      }
    } else {
      // Lowered iron bars.
      for (let i = 0; i < 7; i++) {
        const bx = x + 16 + i * 11;
        c.strokeStyle = '#31383c';
        c.lineWidth = 3.4;
        c.beginPath();
        c.moveTo(bx, y - 8);
        c.lineTo(bx, y + 44);
        c.stroke();
        c.strokeStyle = '#4c565b';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(bx - 0.8, y - 7);
        c.lineTo(bx - 0.8, y + 43);
        c.stroke();
      }
      c.strokeStyle = '#3d454a';
      c.lineWidth = 3;
      for (const by of [y + 6, y + 22, y + 38]) {
        c.beginPath();
        c.moveTo(x + 11, by);
        c.lineTo(x + w - 11, by);
        c.stroke();
      }
      // Big brass padlock.
      c.strokeStyle = '#c9b077';
      c.lineWidth = 3.4;
      c.beginPath();
      c.arc(x + 48, y + 19, 7, Math.PI, 0);
      c.stroke();
      c.fillStyle = '#d9c184';
      c.fillRect(x + 38, y + 18, 20, 16);
      c.strokeStyle = 'rgba(10,14,16,.7)';
      c.lineWidth = 1.4;
      c.strokeRect(x + 38, y + 18, 20, 16);
      c.fillStyle = '#8a7444';
      c.fillRect(x + 46, y + 23, 4, 7);
    }
    // Small sign above the lintel.
    c.font = 'bold 9px Georgia';
    c.textAlign = 'center';
    const label = open ? 'WARDEN GATE' : 'SEALED',
      tw = Math.max(52, c.measureText(label).width + 14);
    c.fillStyle = '#2c3a35';
    c.fillRect(x + 48 - tw / 2, y - 44, tw, 17);
    c.strokeStyle = open ? '#8fe7cf' : '#c59c5c';
    c.lineWidth = 1;
    c.strokeRect(x + 48 - tw / 2 + 0.5, y - 43.5, tw - 1, 16);
    c.fillStyle = open ? '#bdf4e2' : '#f0d9a8';
    c.fillText(label, x + 48, y - 32);
    c.textAlign = 'start';
  }

  Object.assign(Art, { caveEntrance, caveExit, mineGate });
})((window.EmberArt = window.EmberArt || {}), window.EmberArtCore);
