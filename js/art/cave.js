/*
 * Embervale cave artwork, Old School RuneScape style.
 * Flat-shaded blocky rock arches for the mine entrance and exit, plus the Warden gate.
 * Load after core.js. Attaches EmberArt.caveEntrance, EmberArt.caveExit, and EmberArt.mineGate.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse, poly } = Core;
  const INK = '#141b1c';

  function shape(c, pts, fill, lw = 1.8) {
    poly(c, pts, fill);
    c.strokeStyle = INK;
    c.lineWidth = lw;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
    c.stroke();
  }

  function drawArch(c, x, y, now, mode, hovered) {
    const inside = mode === 'exit';
    const pulse = 0.65 + Math.sin(now / 420) * 0.25;
    // Flat hard shadow at the base.
    c.fillStyle = 'rgba(8,14,15,.42)';
    c.beginPath();
    c.moveTo(x + 2, y + 114);
    c.lineTo(x + 98, y + 114);
    c.lineTo(x + 106, y + 126);
    c.lineTo(x - 6, y + 126);
    c.closePath();
    c.fill();
    // Chunky blocky cliff: stacked flat-faced rock blocks.
    shape(c, [[x - 2, y + 119], [x + 2, y + 74], [x + 14, y + 62], [x + 16, y + 40], [x + 34, y + 28], [x + 48, y + 8], [x + 66, y + 24], [x + 82, y + 34], [x + 92, y + 60], [x + 98, y + 78], [x + 101, y + 119]], '#4b5558', 2.2);
    // Left pillar face.
    shape(c, [[x + 4, y + 116], [x + 8, y + 78], [x + 24, y + 70], [x + 30, y + 116]], '#596568', 1.6);
    shape(c, [[x + 4, y + 116], [x + 8, y + 78], [x + 14, y + 76], [x + 12, y + 116]], '#6c787a', 0);
    // Right pillar face.
    shape(c, [[x + 70, y + 116], [x + 72, y + 68], [x + 90, y + 74], [x + 95, y + 116]], '#3f4a4d', 1.6);
    // Top craggy blocks and lit planes.
    shape(c, [[x + 16, y + 42], [x + 34, y + 28], [x + 48, y + 8], [x + 56, y + 18], [x + 40, y + 38], [x + 28, y + 44]], '#6f7c7d', 0);
    shape(c, [[x + 48, y + 8], [x + 66, y + 24], [x + 82, y + 34], [x + 74, y + 42], [x + 56, y + 24], [x + 46, y + 18]], '#586467', 0);
    shape(c, [[x + 28, y + 44], [x + 40, y + 38], [x + 74, y + 42], [x + 66, y + 52], [x + 36, y + 52]], '#4e5a5d', 1.6);
    // Small jagged crag stones.
    shape(c, [[x + 12, y + 78], [x + 22, y + 74], [x + 26, y + 86], [x + 16, y + 92]], '#7d8988', 1.2);
    shape(c, [[x + 80, y + 58], [x + 90, y + 56], [x + 94, y + 70], [x + 84, y + 74]], '#687475', 1.2);
    shape(c, [[x + 22, y + 94], [x + 34, y + 90], [x + 34, y + 112], [x + 22, y + 112]], '#3c4749', 0);
    // Angular cave mouth with stepped top.
    const mouth = [[x + 26, y + 114], [x + 26, y + 84], [x + 32, y + 70], [x + 38, y + 62], [x + 46, y + 54], [x + 56, y + 54], [x + 64, y + 62], [x + 70, y + 70], [x + 76, y + 84], [x + 76, y + 114]];
    shape(c, mouth, inside ? '#2b3835' : '#070a0b', 2.4);
    if (inside) {
      // Flat daylight spilling through the exit.
      poly(c, [[x + 28, y + 112], [x + 28, y + 84], [x + 34, y + 72], [x + 40, y + 64], [x + 40, y + 112]], `rgba(244,225,164,${0.62 + pulse * 0.18})`);
      poly(c, [[x + 40, y + 112], [x + 40, y + 64], [x + 46, y + 58], [x + 46, y + 112]], 'rgba(244,225,164,.24)');
      c.fillStyle = 'rgba(255,240,196,.24)';
      c.fillRect(x + 30, y + 94, 6, 18);
    } else {
      // Teal crystal glint deep inside and mine rails.
      const g = 0.28 + pulse * 0.2;
      poly(c, [[x + 48, y + 68], [x + 55, y + 80], [x + 48, y + 94], [x + 41, y + 80]], '#2f7f85');
      poly(c, [[x + 48, y + 72], [x + 52, y + 80], [x + 48, y + 88], [x + 44, y + 80]], `rgba(127,230,214,${0.5 + g})`);
      c.fillStyle = '#3a2b1e';
      for (let i = 0; i < 3; i++) {
        const ty = y + 104 + i * 5;
        c.fillRect(x + 40 - i, ty, 16 + i * 2, 3);
      }
      c.strokeStyle = '#7d8582';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + 39, y + 114);
      c.lineTo(x + 45, y + 92);
      c.moveTo(x + 63, y + 114);
      c.lineTo(x + 57, y + 92);
      c.stroke();
      c.fillStyle = '#b7bdb6';
      c.fillRect(x + 40, y + 114, 22, 2);
    }
    // Wooden signboard above the arch.
    const label = inside ? 'EXIT' : 'DEEP MINE',
      signCx = inside ? x + 48 : x + 40,
      signFont = inside ? 'bold 10px Georgia' : 'bold 9px Georgia';
    c.font = signFont;
    c.textAlign = 'center';
    const w = Math.max(inside ? 58 : 66, c.measureText(label).width + (inside ? 16 : 18));
    c.fillStyle = '#2f4134';
    c.fillRect(signCx - w / 2, y + 2, w, 21);
    c.strokeStyle = '#171f1a';
    c.lineWidth = 2;
    c.strokeRect(signCx - w / 2 + 1, y + 3, w - 2, 19);
    c.strokeStyle = hovered ? '#ffe3a0' : '#b39a66';
    c.lineWidth = 1.4;
    c.strokeRect(signCx - w / 2 + 3, y + 5, w - 6, 15);
    c.fillStyle = '#f0ddb0';
    c.fillText(label, signCx, y + 16.5);
    c.textAlign = 'start';
    // Plank nails.
    c.fillStyle = '#8b7a55';
    c.fillRect(signCx - w / 2 + 4, y + 6, 2, 2);
    c.fillRect(signCx + w / 2 - 6, y + 6, 2, 2);
    if (hovered) {
      c.strokeStyle = '#ffe3a0';
      c.lineWidth = 2;
      c.setLineDash([5, 4]);
      c.strokeRect(x - 4, y + 1, inside ? 108 : 96, 126);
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
    c.fillStyle = 'rgba(6,10,11,.45)';
    c.beginPath();
    c.moveTo(x, y + 42);
    c.lineTo(x + w, y + 42);
    c.lineTo(x + w + 8, y + 52);
    c.lineTo(x - 8, y + 52);
    c.closePath();
    c.fill();
    c.fillStyle = open ? '#14211f' : '#0b1112';
    c.fillRect(x + 10, y - 8, w - 20, 54);
    if (open) {
      // Flat warm light from the Warden's chamber.
      c.fillStyle = `rgba(255,166,88,${0.16 + pulse * 0.1})`;
      c.fillRect(x + 12, y + 12, w - 24, 34);
      c.fillStyle = `rgba(255,196,120,${0.14 + pulse * 0.08})`;
      c.fillRect(x + 22, y + 26, w - 44, 20);
    }
    // Blocky stone pillars and lintel with dark outlines.
    const block = (bx, by, bw, bh, fill) => {
      c.fillStyle = fill;
      c.fillRect(bx, by, bw, bh);
      c.strokeStyle = INK;
      c.lineWidth = 1.8;
      c.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      c.fillStyle = 'rgba(255,255,255,.10)';
      c.fillRect(bx + 1, by + 1, bw - 2, 3);
      c.fillStyle = 'rgba(0,0,0,.22)';
      c.fillRect(bx + 1, by + bh - 3, bw - 2, 2);
    };
    block(x - 4, y - 16, 14, 64, '#4e595c');
    block(x + w - 10, y - 16, 14, 64, '#414b4e');
    block(x - 6, y - 22, w + 12, 16, '#687577');
    block(x + 34, y - 24, 28, 18, '#8a7d64');
    // Lock sigil on the keystone.
    c.fillStyle = open ? '#4fb39f' : '#b87a3e';
    c.fillRect(x + 42, y - 18, 12, 8);
    c.fillStyle = open ? '#a4f2e2' : '#f0c17a';
    c.fillRect(x + 44, y - 16, 8, 4);
    if (open) {
      // Raised portcullis teeth tucked under the lintel.
      for (let i = 0; i < 7; i++) {
        const bx = x + 16 + i * 11;
        c.fillStyle = '#2c3235';
        c.fillRect(bx - 2, y - 9, 4, 10);
        c.fillStyle = '#4a5459';
        c.fillRect(bx - 1, y - 8, 1, 8);
      }
      c.fillStyle = '#40484c';
      c.fillRect(x + 12, y - 1, w - 24, 3);
      c.fillStyle = '#5a6469';
      c.fillRect(x + 12, y - 1, w - 24, 1);
    } else {
      // Lowered iron bars and crossbars.
      for (let i = 0; i < 7; i++) {
        const bx = x + 16 + i * 11;
        c.fillStyle = '#2a3034';
        c.fillRect(bx - 2, y - 8, 4, 52);
        c.fillStyle = '#4c565b';
        c.fillRect(bx - 1, y - 7, 1, 50);
      }
      c.fillStyle = '#3a4247';
      for (const by of [y + 6, y + 22, y + 38]) {
        c.fillRect(x + 10, by, w - 20, 3);
        c.fillStyle = '#4e595e';
        c.fillRect(x + 10, by, w - 20, 1);
        c.fillStyle = '#3a4247';
      }
      // Blocky brass padlock.
      c.strokeStyle = '#b89a5c';
      c.lineWidth = 3.4;
      c.beginPath();
      c.arc(x + 48, y + 19, 7, Math.PI, 0);
      c.stroke();
      c.fillStyle = '#d4b878';
      c.fillRect(x + 38, y + 18, 20, 16);
      c.strokeStyle = '#241c10';
      c.lineWidth = 1.6;
      c.strokeRect(x + 38.5, y + 18.5, 19, 15);
      c.fillStyle = '#f0d79c';
      c.fillRect(x + 40, y + 20, 6, 2);
      c.fillStyle = '#6f5a31';
      c.fillRect(x + 46, y + 23, 4, 7);
    }
    // Sign plate above the lintel.
    c.font = 'bold 9px Georgia';
    c.textAlign = 'center';
    const label = open ? 'WARDEN GATE' : 'SEALED',
      tw = Math.max(54, c.measureText(label).width + 16);
    c.fillStyle = '#29362f';
    c.fillRect(x + 48 - tw / 2, y - 44, tw, 17);
    c.strokeStyle = '#141c17';
    c.lineWidth = 1.8;
    c.strokeRect(x + 48 - tw / 2 + 0.5, y - 43.5, tw - 1, 16);
    c.strokeStyle = open ? '#6fc3b1' : '#b08e55';
    c.lineWidth = 1;
    c.strokeRect(x + 48 - tw / 2 + 2.5, y - 41.5, tw - 5, 12);
    c.fillStyle = open ? '#bdf4e2' : '#f0d9a8';
    c.fillText(label, x + 48, y - 32);
    c.textAlign = 'start';
  }

  Object.assign(Art, { caveEntrance, caveExit, mineGate });
})((window.EmberArt = window.EmberArt || {}), window.EmberArtCore);
