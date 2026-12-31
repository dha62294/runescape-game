/*
 * Embervale turquoise green cheek conure artwork.
 * Draws Rio, the village conure. Load after core.js. Attaches EmberArt.conure.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse } = Core;
  function conure(c, x, y, now, screeching) {
    const angry = !!screeching;
    const shake = angry ? Math.sin(now / 22) * 1.4 : 0;
    const bob = Math.sin(now / 420) * 0.9;
    const hop = angry ? -Math.abs(Math.sin((now / 420) * Math.PI)) * 3.5 : 0;
    const bx = x + 24 + shake,
      by = y + 41 + bob + hop;
    ellipse(c, x + 24, y + 42.5, 8.5, 2.7, '#162b2566');

    // Maroon tail feathers.
    c.fillStyle = '#7a2c37';
    c.beginPath();
    c.moveTo(bx + 5, by - 13);
    c.quadraticCurveTo(bx + 18, by - 9, bx + 26, by + 1);
    c.lineTo(bx + 23, by + 3.5);
    c.quadraticCurveTo(bx + 13, by - 2.5, bx + 4, by - 5);
    c.closePath();
    c.fill();
    c.strokeStyle = '#5c1f29';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(bx + 8, by - 7);
    c.quadraticCurveTo(bx + 17, by - 4, bx + 23, by + 1.5);
    c.stroke();

    // Feet.
    c.strokeStyle = '#6b5f57';
    c.lineWidth = 1.7;
    c.lineCap = 'round';
    for (const s of [-1, 1]) {
      const fx = bx + s * 2.4;
      c.beginPath();
      c.moveTo(fx, by - 3.5);
      c.lineTo(fx, by - 0.5);
      c.moveTo(fx, by - 0.5);
      c.lineTo(fx - 2, by + 1);
      c.moveTo(fx, by - 0.5);
      c.lineTo(fx + 2, by + 1);
      c.stroke();
    }

    // Turquoise body.
    ellipse(c, bx, by - 12.5, 9.2, 10.5, '#2ea6a0');

    // Pale turquoise scalloped chest.
    c.fillStyle = '#8ad4cc';
    for (const [sx, sy, r] of [
      [-5.2, -13.5, 2.4],
      [-1.4, -14.4, 2.4],
      [2.4, -13.2, 2.2],
      [-3.4, -11, 2.1],
      [0.6, -10.6, 2.0],
    ]) {
      c.beginPath();
      c.arc(bx + sx, by + sy, r, 0, 7);
      c.fill();
    }

    // Maroon belly patch.
    ellipse(c, bx - 1.4, by - 8.2, 5.6, 6.2, '#8e3440');
    ellipse(c, bx - 0.6, by - 4.4, 6.2, 3.2, '#2ea6a0');

    // Folded wing that lifts and flaps while screeching.
    c.save();
    c.translate(bx + 4.5, by - 17.5);
    c.rotate(angry ? -1.15 + Math.sin(now / 38) * 0.55 : 0.12);
    c.fillStyle = '#238e89';
    c.beginPath();
    c.moveTo(-1.5, -1);
    c.quadraticCurveTo(7, 0.5, 8.5, 8);
    c.quadraticCurveTo(8.2, 11.5, 6.2, 12.5);
    c.quadraticCurveTo(1.5, 8, -1.8, 2.5);
    c.closePath();
    c.fill();
    c.fillStyle = '#3468ad';
    c.beginPath();
    c.moveTo(6.6, 8.6);
    c.quadraticCurveTo(8.2, 11.5, 6.2, 12.5);
    c.quadraticCurveTo(3.2, 9.6, 1.8, 6.4);
    c.closePath();
    c.fill();
    c.strokeStyle = '#1a6a67';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(0.4, 1.2);
    c.quadraticCurveTo(4.6, 5.4, 5.6, 10.4);
    c.stroke();
    c.restore();

    // Turquoise neck ruff and dark slate head.
    ellipse(c, bx - 2.2, by - 20.2, 7.2, 5.2, '#2ea6a0');
    ellipse(c, bx - 2.6, by - 24, 6.6, 6.3, '#4c5255');
    c.fillStyle = '#353a3d';
    c.beginPath();
    c.ellipse(bx - 2.4, by - 27.9, 5.4, 2.8, 0, Math.PI, Math.PI * 2);
    c.fill();

    // Pale turquoise ear patch.
    ellipse(c, bx + 0.4, by - 22.6, 2.4, 2.0, '#63c2ba');

    // White eye ring with dark pupil.
    c.fillStyle = '#f2efe4';
    c.beginPath();
    c.arc(bx - 5.6, by - 25.2, 2.45, 0, 7);
    c.fill();
    c.fillStyle = '#17140f';
    c.beginPath();
    c.arc(bx - 6.0, by - 25.2, 1.55, 0, 7);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(bx - 6.5, by - 25.7, 0.5, 0, 7);
    c.fill();

    // Dark hooked beak, open wide when screeching.
    const open = angry ? 0.55 + Math.abs(Math.sin(now / 40)) * 0.3 : 0;
    c.fillStyle = '#3b3634';
    c.beginPath();
    c.moveTo(bx - 8.3, by - 24.2);
    c.quadraticCurveTo(bx - 12.4, by - 23, bx - 11.2, by - 20.4);
    c.quadraticCurveTo(bx - 10.2, by - 21.8, bx - 8.6, by - 21.2);
    c.closePath();
    c.fill();
    if (open) {
      c.fillStyle = '#a8505a';
      c.beginPath();
      c.moveTo(bx - 8.6, by - 21.2);
      c.lineTo(bx - 11, by - 20.4);
      c.lineTo(bx - 8.2, by - 18.6);
      c.closePath();
      c.fill();
      c.fillStyle = '#3b3634';
      c.save();
      c.translate(bx - 8.2, by - 21.4);
      c.rotate(open);
      c.beginPath();
      c.moveTo(0, 0.2);
      c.quadraticCurveTo(-2.6, 1.4, -2.2, 3.0);
      c.quadraticCurveTo(-0.4, 2.2, 0.8, 1.4);
      c.closePath();
      c.fill();
      c.restore();
    } else {
      c.fillStyle = '#2c2725';
      c.beginPath();
      c.moveTo(bx - 8.8, by - 21);
      c.quadraticCurveTo(bx - 9.8, by - 19.4, bx - 8.2, by - 19);
      c.quadraticCurveTo(bx - 7.6, by - 20, bx - 8, by - 21);
      c.closePath();
      c.fill();
    }
    c.strokeStyle = '#7a716b';
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(bx - 9, by - 23.8);
    c.quadraticCurveTo(bx - 10.8, by - 23, bx - 10.8, by - 21.8);
    c.stroke();
  }

  Object.assign(Art, { conure });
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
