/*
 * Embervale shared-world network client.
 * Owns the WebSocket connection, peer list, reconnecting, chat, and action callbacks.
 * Browser global: EmberWorld. The game falls back to Solo mode when no server is configured.
 */
window.EmberWorld = (() => {
  const peers = new Map();
  let socket = null,
    selfId = null,
    position = () => ({ x: 9, y: 13 }),
    getWeapon = () => 'training',
    getAppearance = () => ({ hairStyle: 'short', hairColor: 'brown', beardStyle: 'none', armor: 'cloth' }),
    notify = () => {},
    onWorld = () => {},
    onProgress = () => {},
    onMana = () => {},
    onNode = () => {},
    onFish = () => {},
    onEnemy = () => {},
    onCast = () => {},
    onAction = () => {},
    onCook = () => {},
    onChat = () => {},
    onBark = () => {},
    onReject = () => {},
    onSessionEnd = () => {},
    status = 'Solo',
    endpoint = '',
    retryTimer = null,
    retryDelay = 2000,
    shouldReconnect = false,
    clockOffset = 0;
  const nameKey = 'embervale.playerName',
    urlKey = 'embervale.worldUrl';
  function playerName() {
    return localStorage.getItem(nameKey) || 'Traveler';
  }
  function serverUrl(raw) {
    if (!raw?.trim()) throw Error('Enter a world server URL.');
    const u = new URL(raw, location.href);
    if (u.protocol === 'https:') u.protocol = 'wss:';
    else if (u.protocol === 'http:') u.protocol = 'ws:';
    if (!['ws:', 'wss:'].includes(u.protocol)) throw Error('Enter an HTTP or WebSocket address.');
    if (location.protocol === 'https:' && u.protocol !== 'wss:') throw Error('This page needs a secure HTTPS server.');
    u.pathname = '/world';
    u.search = '';
    u.hash = '';
    return u.toString();
  }
  function changed(value) {
    status = value;
    notify({ status, count: peers.size + Number(status === 'Online'), endpoint });
  }
  // ── Connection lifecycle ─────────────────────────────────────────────────────
  function connect(raw, remember = true) {
    let url;
    try {
      url = serverUrl(raw);
    } catch (e) {
      changed(e.message);
      return false;
    }
    clearTimeout(retryTimer);
    shouldReconnect = true;
    if (socket) {
      socket.onclose = null;
      socket.close();
    }
    peers.clear();
    selfId = null;
    endpoint = url;
    if (remember) localStorage.setItem(urlKey, raw);
    changed('Connecting');
    const ws = new WebSocket(url);
    socket = ws;
    let sessionEnded = false;
    const endSession = (m) => {
      if (sessionEnded) return;
      sessionEnded = true;
      shouldReconnect = false;
      if (socket === ws) {
        socket = null;
        selfId = null;
        peers.clear();
        changed('Solo');
      }
      onSessionEnd(m);
      try {
        ws.close();
      } catch {}
    };
    ws.onopen = () => {
      retryDelay = 2000;
      ws.send(JSON.stringify({ type: 'hello', name: playerName(), weapon: getWeapon(), ...getAppearance() }));
      ws.send(JSON.stringify({ type: 'move', ...position() }));
      changed('Online');
    };
    ws.onmessage = (event) => {
      let m;
      try {
        m = JSON.parse(event.data);
      } catch {
        return;
      }
      if (Number.isFinite(m.t)) clockOffset = m.t - Date.now();
      if (m.type === 'session_end') {
        endSession(m);
        return;
      }
      if (m.type === 'welcome') {
        selfId = m.id;
        peers.clear();
        for (const p of m.players || []) if (p.id !== selfId) peers.set(p.id, { ...p, visualX: p.x, visualY: p.y });
        onWorld(m);
        changed('Online');
      }
      if (m.type === 'progress') onProgress(m);
      if (m.type === 'mana') onMana(m);
      if ((m.type === 'join' || m.type === 'move') && m.player?.id !== selfId) {
        const old = peers.get(m.player.id);
        peers.set(m.player.id, {
          ...m.player,
          visualX: old?.visualX ?? m.player.x,
          visualY: old?.visualY ?? m.player.y,
        });
        changed('Online');
      }
      if (m.type === 'leave') {
        peers.delete(m.id);
        changed('Online');
      }
      if (m.type === 'node') onNode(m);
      if (m.type === 'fish') onFish(m);
      if (m.type === 'enemy') onEnemy(m);
      if (m.type === 'cast') onCast(m);
      if (m.type === 'action') onAction(m);
      if (m.type === 'cook') onCook(m);
      if (m.type === 'chat') onChat(m);
      if (m.type === 'bark') onBark(m);
      if (m.type === 'reject') onReject(m);
    };
    ws.onclose = (event) => {
      if (sessionEnded) return;
      if (socket === ws) {
        socket = null;
        selfId = null;
        peers.clear();
        if (event?.code === 4001) {
          sessionEnded = true;
          shouldReconnect = false;
          changed('Solo');
          onSessionEnd({ message: 'This account was signed in on another device.' });
          return;
        }
        changed(shouldReconnect ? 'Reconnecting' : 'Solo');
        if (shouldReconnect) {
          retryTimer = setTimeout(() => connect(raw, false), retryDelay);
          retryDelay = Math.min(retryDelay * 2, 30000);
        }
      }
    };
    ws.onerror = () => changed('Connection error');
    return true;
  }
  function send(value) {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(value));
  }
  // ── Setup and public API ──────────────────────────────────────────────────────
  function init(options) {
    position = options.position;
    getWeapon = options.getWeapon || getWeapon;
    getAppearance = options.getAppearance || getAppearance;
    notify = options.onStatus;
    onWorld = options.onWorld || onWorld;
    onProgress = options.onProgress || onProgress;
    onMana = options.onMana || onMana;
    onNode = options.onNode || onNode;
    onFish = options.onFish || onFish;
    onEnemy = options.onEnemy || onEnemy;
    onCast = options.onCast || onCast;
    onAction = options.onAction || onAction;
    onCook = options.onCook || onCook;
    onChat = options.onChat || onChat;
    onBark = options.onBark || onBark;
    onReject = options.onReject || onReject;
    onSessionEnd = options.onSessionEnd || onSessionEnd;
    const saved = new URLSearchParams(location.search).get('world') || localStorage.getItem(urlKey);
    if (saved) connect(saved);
    else if (location.protocol !== 'file:' && !location.hostname.endsWith('github.io')) connect(location.origin, false);
    else changed('Solo');
  }
  function disconnect() {
    shouldReconnect = false;
    clearTimeout(retryTimer);
    localStorage.removeItem(urlKey);
    if (socket) {
      socket.onclose = null;
      socket.close();
      socket = null;
    }
    selfId = null;
    peers.clear();
    endpoint = '';
    changed('Solo');
  }
  return {
    init,
    connect,
    disconnect,
    reconnect: () => {
      if (endpoint) return connect(endpoint, false);
      return false;
    },
    use: (item) => send({ type: 'use', item }),
    shop: (action, id) => send({ type: 'shop', action, id }),
    craft: (station, recipe, count) => send({ type: 'craft', station, recipe, count }),
    claim: (id) => send({ type: 'claim', id }),
    loadout: (spell, armed) => send({ type: 'loadout', spell, armed }),
    resetProgress: () => send({ type: 'reset' }),
    move: (x, y, area) => send({ type: 'move', x, y, area }),
    gather: (id) => send({ type: 'gather', id }),
    fishStop: () => send({ type: 'fishstop' }),
    attack: (id, damage) => send({ type: 'attack', id, damage }),
    cast: (spell, target, level) => send({ type: 'cast', spell, target, level }),
    action: (kind, label) => send({ type: 'action', kind, label }),
    weapon: (id) => send({ type: 'weapon', weapon: id }),
    tool: (kind, id) => send({ type: 'tool', kind, id }),
    appearance: (hairStyle, hairColor, beardStyle, armor) =>
      send({ type: 'appearance', hairStyle, hairColor, beardStyle, armor }),
    chat: (text) => send({ type: 'chat', text }),
    bark: (id) => send({ type: 'bark', id }),
    list: () => [...peers.values()],
    serverNow: () => Date.now() + clockOffset,
    get name() {
      return playerName();
    },
    set name(v) {
      localStorage.setItem(
        nameKey,
        String(v)
          .replace(/[^a-zA-Z0-9 _-]/g, '')
          .trim()
          .slice(0, 18) || 'Traveler',
      );
      send({ type: 'hello', name: playerName(), weapon: getWeapon(), ...getAppearance() });
    },
    get endpoint() {
      return endpoint;
    },
    get status() {
      return status;
    },
    get connected() {
      return status === 'Online' && Boolean(selfId) && socket?.readyState === WebSocket.OPEN;
    },
    get selfId() {
      return selfId;
    },
  };
})();
