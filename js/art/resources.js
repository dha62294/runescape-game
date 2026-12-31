/*
 * Embervale resource artwork.
 * Draws trees, stumps, rocks, ore rocks, depleted resources, and fishing spots.
 * Load after core.js. Attaches resource draw functions to EmberArt.
 */
(function (Art, Core) {
  'use strict';
  const { ellipse, poly, rand } = Core;
  function tree(c, x, y, seed, now) {
    const sway = Math.sin(now / 1700 + seed) * 1.3;
    ellipse(c, x + 25, y + 43, 23, 7, '#162b25aa');
    poly(
      c,
      [
        [x + 20, y + 25],
        [x + 28, y + 23],
        [x + 30, y + 42],
        [x + 19, y + 42],
      ],
      '#684b32',
    );
    poly(
      c,
      [
        [x + 26, y + 26],
        [x + 30, y + 24],
        [x + 30, y + 42],
        [x + 25, y + 42],
      ],
      '#9a6942',
    );
    const crowns = [
      [23, 12, 15],
      [10, 20, 12],
      [37, 19, 12],
      [22, 26, 15],
      [33, 8, 11],
    ];
    for (let i = 0; i < crowns.length; i++) {
      const [ox, oy, r] = crowns[i],
        cx = x + ox + sway,
        cy = y + oy;
      ellipse(c, cx + 2, cy + 4, r + 1, r * 0.84, '#204d39');
      const grad = c.createRadialGradient(cx - 5, cy - 7, 2, cx, cy, r + 3);
      grad.addColorStop(0, i % 2 ? '#80ad68' : '#71a55f');
      grad.addColorStop(0.55, i % 2 ? '#4e8755' : '#4a8150');
      grad.addColorStop(1, '#285c43');
      ellipse(c, cx, cy, r, r * 0.84, grad);
      ellipse(c, cx - r * 0.3, cy - r * 0.28, r * 0.27, r * 0.13, '#a8c78055');
    }
    for (let i = 0; i < 7; i++) {
      let xx = x + 8 + rand(seed * 11 + i, 1) * 33,
        yy = y + 6 + rand(seed, 13 + i) * 23;
      ellipse(c, xx + sway, yy, 1.5, 1, '#c3d78c88');
    }
  }
  function stump(c, x, y) {
    ellipse(c, x + 24, y + 42, 17, 5, '#172d2399');
    poly(
      c,
      [
        [x + 16, y + 37],
        [x + 18, y + 28],
        [x + 31, y + 28],
        [x + 33, y + 38],
      ],
      '#694731',
    );
    ellipse(c, x + 24.5, y + 28, 7.5, 3.5, '#b88a59');
    ellipse(c, x + 24.5, y + 28, 4.5, 2, '#d9b77c');
    c.strokeStyle = '#855e3f';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(x + 24.5, y + 28, 6, 2.8, 0, 0, Math.PI * 2);
    c.stroke();
    ellipse(c, x + 12, y + 38, 4, 2, '#55794c');
    ellipse(c, x + 37, y + 39, 4, 2, '#55794c');
  }
  function rock(c, x, y) {
    ellipse(c, x + 24, y + 42, 22, 6, '#1c302b99');
    poly(
      c,
      [
        [x + 3, y + 35],
        [x + 10, y + 17],
        [x + 25, y + 10],
        [x + 40, y + 21],
        [x + 44, y + 35],
        [x + 36, y + 41],
        [x + 9, y + 40],
      ],
      '#455c5e',
    );
    poly(
      c,
      [
        [x + 3, y + 35],
        [x + 10, y + 17],
        [x + 25, y + 10],
        [x + 23, y + 30],
        [x + 13, y + 40],
      ],
      '#a0b2aa',
    );
    poly(
      c,
      [
        [x + 25, y + 10],
        [x + 40, y + 21],
        [x + 44, y + 35],
        [x + 23, y + 30],
      ],
      '#718681',
    );
    poly(
      c,
      [
        [x + 23, y + 30],
        [x + 44, y + 35],
        [x + 36, y + 41],
        [x + 13, y + 40],
      ],
      '#526b67',
    );
    poly(
      c,
      [
        [x + 10, y + 17],
        [x + 25, y + 10],
        [x + 20, y + 17],
      ],
      '#d2d8be',
    );
    ellipse(c, x + 31, y + 28, 5, 2, '#d2af71');
    ellipse(c, x + 35, y + 33, 3, 1.5, '#f0cb84');
  }
  function depletedRock(c, x, y, now) {
    ellipse(c, x + 24, y + 41, 22, 5, '#1c302b77');
    poly(
      c,
      [
        [x + 6, y + 38],
        [x + 11, y + 29],
        [x + 21, y + 32],
        [x + 24, y + 39],
      ],
      '#667a74',
    );
    poly(
      c,
      [
        [x + 22, y + 40],
        [x + 28, y + 30],
        [x + 39, y + 32],
        [x + 43, y + 39],
      ],
      '#84938b',
    );
    poly(
      c,
      [
        [x + 17, y + 38],
        [x + 21, y + 34],
        [x + 28, y + 36],
        [x + 31, y + 41],
      ],
      '#a3afa0',
    );
    for (let i = 0; i < 3; i++) {
      const xx = x + 11 + i * 12,
        yy = y + 29 + (i % 2) * 4;
      ellipse(c, xx, yy, 2, 1, '#c2ac78');
    }
    const glow = 0.3 + Math.sin(now / 460 + x) * 0.15;
    ellipse(c, x + 25, y + 29, 3, 2, `rgba(234,206,143,${glow})`);
  }
  const ORE_LOOK = {
    coal: { body: ['#2b3235', '#5d676b', '#3f484c', '#7d898c'], glint: '#aab8ba', dark: '#14191b' },
    silver: { body: ['#3a4852', '#9babb1', '#5d6e77', '#cdd9dc'], glint: '#f1fbfb', dark: '#96aab1' },
    gold: { body: ['#4b4333', '#91805a', '#655838', '#bea971'], glint: '#ffd65a', dark: '#e5ad3c' },
    gem: { body: ['#35344f', '#716e9b', '#49486c', '#9592c0'], glint: '#7be9e0', dark: '#e39bf0' },
  };
  function oreRock(c, x, y, kind) {
    const look = ORE_LOOK[kind] || ORE_LOOK.coal;
    ellipse(c, x + 24, y + 42, 22, 6, '#10161999');
    poly(
      c,
      [
        [x + 3, y + 35],
        [x + 10, y + 17],
        [x + 25, y + 10],
        [x + 40, y + 21],
        [x + 44, y + 35],
        [x + 36, y + 41],
        [x + 9, y + 40],
      ],
      look.body[0],
    );
    poly(
      c,
      [
        [x + 3, y + 35],
        [x + 10, y + 17],
        [x + 25, y + 10],
        [x + 23, y + 30],
        [x + 13, y + 40],
      ],
      look.body[1],
    );
    poly(
      c,
      [
        [x + 25, y + 10],
        [x + 40, y + 21],
        [x + 44, y + 35],
        [x + 23, y + 30],
      ],
      look.body[2],
    );
    poly(
      c,
      [
        [x + 23, y + 30],
        [x + 44, y + 35],
        [x + 36, y + 41],
        [x + 13, y + 40],
      ],
      look.body[3],
    );
    poly(
      c,
      [
        [x + 10, y + 17],
        [x + 25, y + 10],
        [x + 20, y + 17],
      ],
      '#e9efdf44',
    );
    if (kind === 'gem') {
      for (const [gx, gy, s] of [
        [x + 17, y + 25, 4],
        [x + 30, y + 22, 5],
        [x + 27, y + 34, 3],
      ]) {
        poly(
          c,
          [
            [gx, gy - s],
            [gx + s, gy],
            [gx, gy + s],
            [gx - s, gy],
          ],
          look.glint,
        );
        poly(
          c,
          [
            [gx, gy - s],
            [gx + s, gy],
            [gx, gy],
          ],
          look.dark,
        );
        ellipse(c, gx, gy, s * 1.8, s * 1.8, 'rgba(140,230,225,.12)');
      }
    } else {
      for (const [gx, gy] of [
        [x + 16, y + 27],
        [x + 28, y + 21],
        [x + 33, y + 34],
        [x + 22, y + 36],
      ]) {
        ellipse(c, gx, gy, 3.2, 2.2, look.dark);
        ellipse(c, gx + 2, gy + 1, 1.8, 1.2, look.glint);
      }
    }
  }
  function depletedOre(c, x, y, kind, now) {
    const look = ORE_LOOK[kind] || ORE_LOOK.coal;
    ellipse(c, x + 24, y + 41, 20, 5, '#10161977');
    poly(
      c,
      [
        [x + 7, y + 38],
        [x + 12, y + 30],
        [x + 23, y + 33],
        [x + 27, y + 40],
      ],
      '#4b5659',
    );
    poly(
      c,
      [
        [x + 24, y + 40],
        [x + 30, y + 31],
        [x + 40, y + 34],
        [x + 42, y + 39],
      ],
      '#687477',
    );
    poly(
      c,
      [
        [x + 17, y + 38],
        [x + 21, y + 34],
        [x + 29, y + 36],
        [x + 31, y + 41],
      ],
      '#899497',
    );
    const glow = 0.34 + Math.sin(now / 480 + x) * 0.16;
    for (let i = 0; i < 3; i++) {
      const xx = x + 12 + i * 11,
        yy = y + 30 + (i % 2) * 4;
      ellipse(c, xx, yy, 2, 1.3, look.dark);
      ellipse(c, xx, yy, 4, 3, `rgba(140,220,220,${glow * 0.25})`);
    }
  }
  function fish(c, x, y, now) {
    const bob = Math.sin(now / 450 + x) * 2;
    ellipse(c, x + 24, y + 39, 8, 3, '#245c6b99');
    c.strokeStyle = '#517a53';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x + 24, y + 39);
    c.lineTo(x + 23, y + 17);
    c.stroke();
    ellipse(c, x + 23, y + 16 + bob, 4, 3, '#d7bf76');
    ellipse(c, x + 27, y + 22 + bob, 3, 2, '#b2cf89');
    c.strokeStyle = '#a9ded1aa';
    c.beginPath();
    c.arc(x + 25, y + 30, 10 + Math.sin(now / 450) * 3, 0.2, 2.2);
    c.stroke();
  }

  // Village furnace: stone chimney, glowing mouth, and rising smoke.
  function furnace(c, x, y, now) {
    const flick = 0.78 + Math.sin(now / 130 + x) * 0.16;
    ellipse(c, x + 24, y + 42, 20, 5.5, '#162b25aa');
    for (let i = 0; i < 3; i++) {
      const t = (now / 1400 + i * 0.33) % 1;
      ellipse(
        c,
        x + 24 + Math.sin(now / 500 + i * 2) * 4 + t * 5,
        y + 4 - t * 16,
        3 + t * 4,
        2.4 + t * 3,
        `rgba(190,196,190,${0.34 * (1 - t)})`,
      );
    }
    poly(
      c,
      [
        [x + 18, y + 8],
        [x + 30, y + 8],
        [x + 31, y + 20],
        [x + 17, y + 20],
      ],
      '#77736a',
    );
    poly(
      c,
      [
        [x + 18, y + 8],
        [x + 24, y + 8],
        [x + 24, y + 20],
        [x + 17, y + 20],
      ],
      '#98948a',
    );
    poly(
      c,
      [
        [x + 16, y + 6],
        [x + 32, y + 6],
        [x + 31, y + 10],
        [x + 17, y + 10],
      ],
      '#5a574f',
    );
    ellipse(c, x + 24, y + 7, 8, 2.2, '#3a3732');
    poly(
      c,
      [
        [x + 7, y + 41],
        [x + 10, y + 21],
        [x + 38, y + 21],
        [x + 41, y + 41],
        [x + 36, y + 43],
        [x + 12, y + 43],
      ],
      '#63605a',
    );
    poly(
      c,
      [
        [x + 10, y + 21],
        [x + 16, y + 18],
        [x + 32, y + 18],
        [x + 38, y + 21],
      ],
      '#8a867c',
    );
    poly(
      c,
      [
        [x + 7, y + 41],
        [x + 10, y + 21],
        [x + 16, y + 21],
        [x + 14, y + 42],
      ],
      '#4b4944',
    );
    c.strokeStyle = 'rgba(30,28,25,.45)';
    c.lineWidth = 0.9;
    for (const yy of [26, 31, 36]) {
      c.beginPath();
      c.moveTo(x + 9 + (yy - 21) * 0.12, y + yy);
      c.lineTo(x + 39 - (yy - 21) * 0.12, y + yy);
      c.stroke();
    }
    for (const [bx, yy] of [
      [14, 23.5],
      [22, 23.5],
      [30, 23.5],
      [12, 28.5],
      [20, 28.5],
      [28, 28.5],
      [35, 28.5],
      [13, 33.5],
      [34, 33.5],
    ]) {
      c.beginPath();
      c.moveTo(x + bx, y + yy - 2.2);
      c.lineTo(x + bx, y + yy + 2.2);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(x + 15, y + 42);
    c.lineTo(x + 15, y + 32);
    c.quadraticCurveTo(x + 16, y + 25, x + 24, y + 25);
    c.quadraticCurveTo(x + 32, y + 25, x + 33, y + 32);
    c.lineTo(x + 33, y + 42);
    c.closePath();
    c.fillStyle = '#1d1310';
    c.fill();
    c.strokeStyle = '#3c3833';
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(x + 14.5, y + 42);
    c.lineTo(x + 14.5, y + 32);
    c.quadraticCurveTo(x + 15.5, y + 24.5, x + 24, y + 24.5);
    c.quadraticCurveTo(x + 32.5, y + 24.5, x + 33.5, y + 32);
    c.lineTo(x + 33.5, y + 42);
    c.stroke();
    const glow = c.createRadialGradient(x + 24, y + 39, 1, x + 24, y + 36, 12);
    glow.addColorStop(0, `rgba(255,214,120,${0.95 * flick})`);
    glow.addColorStop(0.45, `rgba(240,132,52,${0.8 * flick})`);
    glow.addColorStop(1, 'rgba(120,40,16,0)');
    ellipse(c, x + 24, y + 38, 8.2, 6.2, glow);
    ellipse(c, x + 24 + Math.sin(now / 160) * 0.8, y + 39.5, 3.4, 2.2, `rgba(255,236,170,${0.9 * flick})`);
  }
  // Anvil on an oak stump.
  function anvil(c, x, y) {
    ellipse(c, x + 24, y + 42, 19, 5.5, '#162b25aa');
    poly(
      c,
      [
        [x + 15, y + 42],
        [x + 17, y + 30],
        [x + 31, y + 30],
        [x + 33, y + 42],
      ],
      '#5d422e',
    );
    poly(
      c,
      [
        [x + 17, y + 30],
        [x + 31, y + 30],
        [x + 33, y + 42],
        [x + 28, y + 42],
        [x + 26, y + 30],
      ],
      '#80593a',
    );
    ellipse(c, x + 24, y + 30, 8, 3, '#a3774d');
    c.beginPath();
    c.moveTo(x + 11, y + 17);
    c.lineTo(x + 36, y + 17);
    c.lineTo(x + 37, y + 21);
    c.lineTo(x + 31, y + 22);
    c.lineTo(x + 29, y + 26);
    c.lineTo(x + 34, y + 29);
    c.lineTo(x + 14, y + 29);
    c.lineTo(x + 19, y + 26);
    c.lineTo(x + 17, y + 22);
    c.lineTo(x + 11, y + 21);
    c.closePath();
    c.fillStyle = '#3f464b';
    c.fill();
    c.strokeStyle = '#20262a';
    c.lineWidth = 1.1;
    c.stroke();
    poly(
      c,
      [
        [x + 11, y + 17],
        [x + 4, y + 20],
        [x + 11, y + 21],
      ],
      '#4c545a',
    );
    poly(
      c,
      [
        [x + 12, y + 17],
        [x + 36, y + 17],
        [x + 34, y + 19.5],
        [x + 12, y + 19.5],
      ],
      '#8d989e',
    );
    poly(
      c,
      [
        [x + 14, y + 22],
        [x + 17, y + 21],
        [x + 19, y + 26],
        [x + 16, y + 26.5],
      ],
      '#5d676d',
    );
  }
  // Village cooking range: stone hearth, iron pot, and steam.
  function cookingRange(c, x, y, now) {
    const flick = 0.78 + Math.sin(now / 140 + x) * 0.16;
    ellipse(c, x + 24, y + 42, 20, 5.5, '#162b25aa');
    poly(
      c,
      [
        [x + 6, y + 42],
        [x + 8, y + 24],
        [x + 40, y + 24],
        [x + 42, y + 42],
        [x + 36, y + 44],
        [x + 12, y + 44],
      ],
      '#7b756b',
    );
    poly(
      c,
      [
        [x + 8, y + 24],
        [x + 14, y + 20],
        [x + 34, y + 20],
        [x + 40, y + 24],
      ],
      '#9d9689',
    );
    poly(
      c,
      [
        [x + 6, y + 42],
        [x + 8, y + 24],
        [x + 14, y + 24],
        [x + 12, y + 43],
      ],
      '#5b564e',
    );
    c.strokeStyle = 'rgba(35,30,25,.4)';
    c.lineWidth = 0.9;
    for (const yy of [29, 34, 39]) {
      c.beginPath();
      c.moveTo(x + 7, y + yy);
      c.lineTo(x + 41, y + yy);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(x + 16, y + 41);
    c.lineTo(x + 16, y + 34);
    c.quadraticCurveTo(x + 24, y + 30, x + 32, y + 34);
    c.lineTo(x + 32, y + 41);
    c.closePath();
    c.fillStyle = '#1d1310';
    c.fill();
    const glow = c.createRadialGradient(x + 24, y + 39, 1, x + 24, y + 37, 11);
    glow.addColorStop(0, `rgba(255,214,120,${0.95 * flick})`);
    glow.addColorStop(0.45, `rgba(240,132,52,${0.8 * flick})`);
    glow.addColorStop(1, 'rgba(120,40,16,0)');
    ellipse(c, x + 24, y + 38.5, 7.6, 5.2, glow);
    ellipse(c, x + 24, y + 23, 11, 3.6, '#2a2f33');
    c.beginPath();
    c.moveTo(x + 13, y + 22);
    c.quadraticCurveTo(x + 13, y + 12, x + 24, y + 12);
    c.quadraticCurveTo(x + 35, y + 12, x + 35, y + 22);
    c.closePath();
    c.fillStyle = '#3d454b';
    c.fill();
    c.strokeStyle = '#1f2428';
    c.lineWidth = 1.1;
    c.stroke();
    ellipse(c, x + 24, y + 12.5, 11.2, 3.2, '#575f66');
    ellipse(c, x + 24, y + 13, 8.6, 2.1, '#9a5f2c');
    ellipse(c, x + 21, y + 12.4, 3.4, 0.8, 'rgba(255,220,170,.35)');
    for (let i = 0; i < 3; i++) {
      const t = (now / 1700 + i * 0.33) % 1;
      ellipse(
        c,
        x + 20 + i * 4 + Math.sin(now / 600 + i) * 2,
        y + 9 - t * 15,
        2.6 + t * 3,
        2 + t * 2.5,
        `rgba(235,238,230,${0.28 * (1 - t)})`,
      );
    }
  }

  Object.assign(Art, { tree, stump, rock, depletedRock, oreRock, depletedOre, fish, furnace, anvil, cookingRange });
})(window.EmberArt = window.EmberArt || {}, window.EmberArtCore);
