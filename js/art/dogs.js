/*
 * Embervale dog artwork.
 * Draws the village shih tzus.
 * Load after core.js. Attaches EmberArt.dog.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse } = Core;
  function dog(c, x, y, coat, now) {
    const pal = {
      white: { body: '#f2eee2', shade: '#d8d1bf', ear: '#e5dcc8', face: '#fbf8ef', nose: '#332b2a' },
      lightBlack: { body: '#5a6067', shade: '#3d4248', ear: '#41464c', face: '#7b8188', nose: '#1d2024' },
      black: { body: '#262b31', shade: '#161a1f', ear: '#1c2025', face: '#3a4148', nose: '#111417' },
    }[coat];
    const wag = Math.sin(now / 260 + (coat === 'white' ? 0 : coat === 'lightBlack' ? 2 : 4)) * 4;
    ellipse(c, x + 23, y + 42, 15, 4, '#162b2566');
    c.strokeStyle = pal.body;
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x + 34, y + 31);
    c.quadraticCurveTo(x + 42 + wag, y + 24, x + 40 + wag, y + 15);
    c.stroke();
    ellipse(c, x + 23, y + 31, 13, 10, pal.shade);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ellipse(c, x + 23 + Math.cos(a) * 10, y + 31 + Math.sin(a) * 7, 6, 6, pal.body);
    }
    ellipse(c, x + 23, y + 31, 11, 8, pal.body);
    ellipse(c, x + 16, y + 40, 4, 3, pal.face);
    ellipse(c, x + 30, y + 40, 4, 3, pal.face);
    ellipse(c, x + 12, y + 20, 5, 8, pal.ear);
    ellipse(c, x + 36, y + 20, 5, 8, pal.ear);
    ellipse(c, x + 24, y + 19, 12, 10, pal.shade);
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI + (i * Math.PI) / 6;
      ellipse(c, x + 24 + Math.cos(a) * 10, y + 18 + Math.sin(a) * 7, 5, 5, pal.body);
    }
    ellipse(c, x + 24, y + 18, 11, 9, pal.body);
    ellipse(c, x + 24, y + 9, 6, 4, pal.body);
    ellipse(c, x + 24, y + 22, 6, 4, pal.face);
    ellipse(c, x + 24, y + 21, 2.2, 1.8, pal.nose);
    c.fillStyle = '#1b1d1c';
    c.beginPath();
    c.arc(x + 19, y + 17, 1.8, 0, 7);
    c.arc(x + 29, y + 17, 1.8, 0, 7);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(x + 19.5, y + 16.4, 0.6, 0, 7);
    c.arc(x + 29.5, y + 16.4, 0.6, 0, 7);
    c.fill();
    c.strokeStyle = '#c8695b';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(x + 24, y + 28, 8, 0.25, Math.PI - 0.25);
    c.stroke();
    ellipse(c, x + 24, y + 34, 1.6, 1.6, '#e7bd6c');
  }

  Object.assign(Art, { dog });
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
