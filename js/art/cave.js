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

  Object.assign(Art, { caveEntrance, caveExit });
})((window.EmberArt = window.EmberArt || {}), window.EmberArtCore);
