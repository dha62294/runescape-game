/*
 * Embervale creature artwork.
 * Draws all monsters and their health bars.
 * Load after core.js. Attaches creature draw functions to EmberArt.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse, poly } = Core;
  function hpBar(c, x, y, e) {
    if (e.hp >= e.max) return;
    c.fillStyle = '#402c2a';
    c.fillRect(x + 7, y + 4, 34, 4);
    c.fillStyle = '#e58878';
    c.fillRect(x + 7, y + 4, (34 * Math.max(0, e.hp)) / e.max, 4);
  }
  function slime(c, x, y, e, now) {
    const bob = Math.sin(now / 240 + Number(String(e.id).split(':').pop())) * 2;
    ellipse(c, x + 24, y + 41, 19, 5, '#173d3788');
    const grad = c.createLinearGradient(x, y + 10, x, y + 39);
    grad.addColorStop(0, '#b9eed1');
    grad.addColorStop(0.35, '#6bc5a9');
    grad.addColorStop(1, '#348e87');
    c.fillStyle = grad;
    c.beginPath();
    c.moveTo(x + 7, y + 33);
    c.bezierCurveTo(x + 3, y + 20 + bob, x + 13, y + 11 + bob, x + 24, y + 11 + bob);
    c.bezierCurveTo(x + 35, y + 11 + bob, x + 45, y + 20 + bob, x + 41, y + 33);
    c.quadraticCurveTo(x + 24, y + 45, x + 7, y + 33);
    c.fill();
    ellipse(c, x + 16, y + 20 + bob, 6, 3, '#d5fff4a0');
    ellipse(c, x + 32, y + 31 + bob, 3, 2, '#b5e9c888');
    c.fillStyle = '#244c4a';
    c.fillRect(x + 17, y + 27 + bob, 3, 4);
    c.fillRect(x + 29, y + 27 + bob, 3, 4);
    hpBar(c, x, y, e);
  }
  function bat(c, x, y, e, now) {
    const flap = Math.sin(now / 150 + Number(String(e.id).split(':').pop())) * 7;
    ellipse(c, x + 24, y + 42, 13, 4, '#17202b88');
    poly(
      c,
      [
        [x + 24, y + 22],
        [x + 14, y + 14 + flap],
        [x + 3, y + 20 + flap],
        [x + 9, y + 30],
        [x + 19, y + 29],
      ],
      '#4c3a63',
    );
    poly(
      c,
      [
        [x + 24, y + 22],
        [x + 34, y + 14 + flap],
        [x + 45, y + 20 + flap],
        [x + 39, y + 30],
        [x + 29, y + 29],
      ],
      '#4c3a63',
    );
    poly(
      c,
      [
        [x + 24, y + 22],
        [x + 15, y + 18 + flap],
        [x + 9, y + 24],
        [x + 18, y + 28],
      ],
      '#6f538b',
    );
    poly(
      c,
      [
        [x + 24, y + 22],
        [x + 33, y + 18 + flap],
        [x + 39, y + 24],
        [x + 30, y + 28],
      ],
      '#6f538b',
    );
    ellipse(c, x + 24, y + 25, 8, 9, '#3e3052');
    poly(
      c,
      [
        [x + 18, y + 18],
        [x + 20, y + 11],
        [x + 23, y + 18],
      ],
      '#3e3052',
    );
    poly(
      c,
      [
        [x + 30, y + 18],
        [x + 28, y + 11],
        [x + 25, y + 18],
      ],
      '#3e3052',
    );
    ellipse(c, x + 19, y + 20, 1.8, 1.8, '#ff9b6d');
    ellipse(c, x + 29, y + 20, 1.8, 1.8, '#ff9b6d');
    poly(
      c,
      [
        [x + 21, y + 29],
        [x + 23, y + 33],
        [x + 25, y + 29],
      ],
      '#f2e9d2',
    );
    poly(
      c,
      [
        [x + 26, y + 29],
        [x + 28, y + 33],
        [x + 30, y + 29],
      ],
      '#f2e9d2',
    );
    hpBar(c, x, y, e);
  }
  function goblin(c, x, y, e, now) {
    const bob = Math.sin(now / 300 + Number(String(e.id).split(':').pop())) * 1.2;
    ellipse(c, x + 24, y + 42, 16, 5, '#1e312488');
    c.fillStyle = '#5a3e2d';
    c.fillRect(x + 16, y + 32 + bob, 6, 9);
    c.fillRect(x + 27, y + 32 + bob, 6, 9);
    poly(
      c,
      [
        [x + 14, y + 20 + bob],
        [x + 34, y + 20 + bob],
        [x + 36, y + 34 + bob],
        [x + 13, y + 34 + bob],
      ],
      '#7c4f38',
    );
    c.strokeStyle = '#a67c50';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x + 14, y + 27 + bob);
    c.lineTo(x + 35, y + 27 + bob);
    c.stroke();
    poly(
      c,
      [
        [x + 14, y + 19 + bob],
        [x + 4, y + 14 + bob],
        [x + 12, y + 26 + bob],
      ],
      '#79a858',
    );
    poly(
      c,
      [
        [x + 34, y + 19 + bob],
        [x + 44, y + 14 + bob],
        [x + 36, y + 26 + bob],
      ],
      '#79a858',
    );
    ellipse(c, x + 24, y + 17 + bob, 11, 10, '#89b965');
    ellipse(c, x + 24, y + 21 + bob, 7, 4, '#9bc979');
    ellipse(c, x + 20, y + 16 + bob, 2.2, 2, '#f4d97a');
    ellipse(c, x + 28, y + 16 + bob, 2.2, 2, '#f4d97a');
    c.fillStyle = '#243421';
    c.fillRect(x + 19.5, y + 16 + bob, 1.4, 2);
    c.fillRect(x + 27.5, y + 16 + bob, 1.4, 2);
    poly(
      c,
      [
        [x + 20, y + 24 + bob],
        [x + 22, y + 21 + bob],
        [x + 24, y + 24 + bob],
        [x + 26, y + 21 + bob],
        [x + 28, y + 24 + bob],
      ],
      '#f1ead2',
    );
    c.strokeStyle = '#6d4c31';
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x + 38, y + 33 + bob);
    c.lineTo(x + 42, y + 14 + bob);
    c.stroke();
    ellipse(c, x + 42, y + 13 + bob, 5, 4, '#7b6a5a');
    hpBar(c, x, y, e);
  }
  function skeleton(c, x, y, e, now) {
    const bob = Math.sin(now / 420 + Number(String(e.id).split(':').pop())) * 1;
    ellipse(c, x + 24, y + 42, 15, 5, '#1a2b2688');
    c.strokeStyle = '#d9d5c2';
    c.lineWidth = 3.5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x + 19, y + 31 + bob);
    c.lineTo(x + 18, y + 41);
    c.moveTo(x + 29, y + 31 + bob);
    c.lineTo(x + 30, y + 41);
    c.stroke();
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(x + 24, y + 18 + bob);
    c.lineTo(x + 24, y + 31 + bob);
    for (let i = 0; i < 3; i++) {
      const ry = y + 21 + bob + i * 4;
      c.beginPath();
      c.moveTo(x + 16, ry);
      c.quadraticCurveTo(x + 24, ry + 3, x + 32, ry);
      c.stroke();
    }
    c.strokeStyle = '#cbc7b4';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x + 15, y + 21 + bob);
    c.lineTo(x + 33, y + 21 + bob);
    c.stroke();
    ellipse(c, x + 24, y + 13 + bob, 9, 9, '#e6e2d0');
    c.fillStyle = '#252a29';
    c.beginPath();
    c.arc(x + 20, y + 12 + bob, 2.6, 0, 7);
    c.arc(x + 28, y + 12 + bob, 2.6, 0, 7);
    c.fill();
    ellipse(c, x + 20, y + 12 + bob, 1, 1, '#8ce3d4');
    ellipse(c, x + 28, y + 12 + bob, 1, 1, '#8ce3d4');
    poly(
      c,
      [
        [x + 24, y + 16 + bob],
        [x + 22, y + 20 + bob],
        [x + 26, y + 20 + bob],
      ],
      '#252a29',
    );
    c.fillStyle = '#252a29';
    for (let i = 0; i < 3; i++) c.fillRect(x + 21 + i * 2.5, y + 20 + bob, 1, 2);
    poly(
      c,
      [
        [x + 11, y + 11],
        [x + 38, y + 11],
        [x + 33, y + 1],
        [x + 17, y + 1],
      ],
      '#5c4c42',
    );
    c.strokeStyle = '#9fa9a4';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x + 36, y + 34 + bob);
    c.lineTo(x + 42, y + 12 + bob);
    c.stroke();
    c.strokeStyle = '#d8bb80';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x + 33, y + 24 + bob);
    c.lineTo(x + 41, y + 24 + bob);
    c.stroke();
    hpBar(c, x, y, e);
  }
  function spider(c, x, y, e, now) {
    const bob = Math.sin(now / 230 + Number(String(e.id).split(':').pop())) * 1.6;
    ellipse(c, x + 24, y + 42, 17, 5, '#10161999');
    c.strokeStyle = '#3b2d48';
    c.lineWidth = 2.2;
    c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const off = i * 7 - 10,
        sway = Math.sin(now / 190 + i) * 2;
      c.beginPath();
      c.moveTo(x + 19, y + 28 + bob);
      c.lineTo(x + 7 + i * 2, y + 32 + off * 0.35 + sway);
      c.lineTo(x + 2 + i * 3, y + 40 + off * 0.5);
      c.stroke();
      c.beginPath();
      c.moveTo(x + 29, y + 28 + bob);
      c.lineTo(x + 41 - i * 2, y + 32 + off * 0.35 - sway);
      c.lineTo(x + 46 - i * 3, y + 40 + off * 0.5);
      c.stroke();
    }
    ellipse(c, x + 24, y + 30 + bob, 11, 9, '#5a3a63');
    ellipse(c, x + 20, y + 27 + bob, 4, 3, '#8d68a0');
    poly(
      c,
      [
        [x + 19, y + 21 + bob],
        [x + 24, y + 17 + bob],
        [x + 29, y + 21 + bob],
      ],
      '#3b2845',
    );
    ellipse(c, x + 24, y + 23 + bob, 6, 5, '#3b2845');
    for (const ex of [-3, 3]) {
      ellipse(c, x + 24 + ex - 1, y + 22 + bob, 1.4, 1.4, '#ff8d73');
      ellipse(c, x + 24 + ex + 1.5, y + 23 + bob, 1.2, 1.2, '#ff8d73');
    }
    poly(
      c,
      [
        [x + 21, y + 27 + bob],
        [x + 23, y + 30 + bob],
        [x + 24, y + 27 + bob],
      ],
      '#e8dfc7',
    );
    poly(
      c,
      [
        [x + 24, y + 27 + bob],
        [x + 25, y + 30 + bob],
        [x + 27, y + 27 + bob],
      ],
      '#e8dfc7',
    );
    hpBar(c, x, y, e);
  }
  function beetle(c, x, y, e, now) {
    const bob = Math.sin(now / 310 + Number(String(e.id).split(':').pop())) * 1.2;
    ellipse(c, x + 24, y + 42, 19, 5, '#10161999');
    c.strokeStyle = '#3a3430';
    c.lineWidth = 2;
    c.lineCap = 'round';
    for (const lx of [14, 20, 28, 34]) {
      c.beginPath();
      c.moveTo(x + lx, y + 30 + bob);
      c.lineTo(x + lx - 4 + (lx - 24) * 0.3, y + 41);
      c.stroke();
    }
    const grad = c.createLinearGradient(x, y + 14 + bob, x, y + 39 + bob);
    grad.addColorStop(0, '#8b7a68');
    grad.addColorStop(0.55, '#5d5046');
    grad.addColorStop(1, '#322d2b');
    ellipse(c, x + 24, y + 27 + bob, 16, 12, grad);
    c.strokeStyle = '#2d2927cc';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x + 24, y + 16 + bob);
    c.lineTo(x + 24, y + 38 + bob);
    c.stroke();
    c.strokeStyle = '#f0a05ecc';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(x + 17, y + 22 + bob);
    c.lineTo(x + 21, y + 27 + bob);
    c.lineTo(x + 18, y + 32 + bob);
    c.moveTo(x + 31, y + 21 + bob);
    c.lineTo(x + 28, y + 27 + bob);
    c.lineTo(x + 32, y + 33 + bob);
    c.stroke();
    ellipse(c, x + 24, y + 19 + bob, 7, 5, '#453b35');
    ellipse(c, x + 20, y + 18 + bob, 1.5, 1.4, '#ffd58a');
    ellipse(c, x + 28, y + 18 + bob, 1.5, 1.4, '#ffd58a');
    c.strokeStyle = '#5d5046';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(x + 21, y + 15 + bob);
    c.lineTo(x + 16, y + 10 + bob);
    c.moveTo(x + 27, y + 15 + bob);
    c.lineTo(x + 32, y + 10 + bob);
    c.stroke();
    hpBar(c, x, y, e);
  }
  function ghost(c, x, y, e, now) {
    const float = Math.sin(now / 520 + Number(String(e.id).split(':').pop())) * 3;
    ellipse(c, x + 24, y + 42, 14, 4, '#0d131688');
    c.save();
    c.globalAlpha = 0.86;
    const grad = c.createLinearGradient(x, y + 6 + float, x, y + 42 + float);
    grad.addColorStop(0, '#d8f2ee');
    grad.addColorStop(0.55, '#8fc7c9');
    grad.addColorStop(1, '#4d7f8a');
    c.fillStyle = grad;
    c.beginPath();
    c.moveTo(x + 12, y + 26 + float);
    c.bezierCurveTo(x + 10, y + 10 + float, x + 18, y + 4 + float, x + 24, y + 4 + float);
    c.bezierCurveTo(x + 30, y + 4 + float, x + 38, y + 10 + float, x + 36, y + 26 + float);
    c.quadraticCurveTo(x + 35, y + 35 + float, x + 30, y + 39 + float);
    c.quadraticCurveTo(x + 27, y + 34 + float, x + 24, y + 39 + float);
    c.quadraticCurveTo(x + 21, y + 34 + float, x + 18, y + 39 + float);
    c.quadraticCurveTo(x + 13, y + 35 + float, x + 12, y + 26 + float);
    c.fill();
    ellipse(c, x + 19, y + 17 + float, 2.2, 2.8, '#23434c');
    ellipse(c, x + 29, y + 17 + float, 2.2, 2.8, '#23434c');
    ellipse(c, x + 19.5, y + 16.5 + float, 1, 1, '#c8fff4');
    ellipse(c, x + 29.5, y + 16.5 + float, 1, 1, '#c8fff4');
    c.strokeStyle = '#e7bf6a';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(x + 24, y + 10 + float, 10, Math.PI, 0);
    c.stroke();
    ellipse(c, x + 24, y + 9 + float, 4, 3, '#fff0a6');
    ellipse(c, x + 24, y + 9 + float, 8, 7, 'rgba(255,224,135,.2)');
    c.restore();
    hpBar(c, x, y, e);
  }
  function monster(c, x, y, e, now) {
    if (e.type === 'bat') bat(c, x, y, e, now);
    else if (e.type === 'goblin') goblin(c, x, y, e, now);
    else if (e.type === 'skeleton') skeleton(c, x, y, e, now);
    else if (e.type === 'spider') spider(c, x, y, e, now);
    else if (e.type === 'beetle') beetle(c, x, y, e, now);
    else if (e.type === 'ghost') ghost(c, x, y, e, now);
    else slime(c, x, y, e, now);
  }

  Object.assign(Art, { slime, bat, goblin, skeleton, spider, beetle, ghost, monster });
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
