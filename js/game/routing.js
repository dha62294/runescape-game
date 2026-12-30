/*
 * Embervale tile helpers and pathfinding.
 * Browser global: EmberGameRouting.
 * All functions are pure; the caller supplies the blocked-tile predicate to route().
 */
window.EmberGameRouting = (() => {
  'use strict';
  const T = 48;

  const at = (x, y, c) => ({ x: Math.floor((x + c.x) / T), y: Math.floor((y + c.y) / T) });
  const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

  function route(start, end, range = 0, blocked) {
    const q = [start],
      seen = new Set([`${start.x},${start.y}`]),
      prev = new Map();
    let found = null;
    for (let i = 0; i < q.length; i++) {
      const p = q[i];
      if (distance(p, end) <= range) {
        found = p;
        break;
      }
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        let n = { x: p.x + dx, y: p.y + dy },
          k = `${n.x},${n.y}`;
        if (!seen.has(k) && !blocked(n.x, n.y)) {
          seen.add(k);
          prev.set(k, p);
          q.push(n);
        }
      }
    }
    if (!found) return [];
    const out = [];
    while (found.x !== start.x || found.y !== start.y) {
      out.unshift(found);
      found = prev.get(`${found.x},${found.y}`);
    }
    return out;
  }

  return { at, distance, route };
})();
