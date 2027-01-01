/*
 * Embervale browser game client.
 * Owns UI state, input, movement, rendering, shops, barber, skills, progress saves, and account screens.
 * Depends on EmberWorldState, EmberWorld, EmberArt, and the EmberGame* modules.
 */
(() => {
  'use strict';
  const canvas = document.querySelector('#game'),
    ctx = canvas.getContext('2d');
  const $ = (s) => document.querySelector(s);
  const W = EmberWorldState.MAP_WIDTH,
    H = EmberWorldState.MAP_HEIGHT,
    T = 48,
    MINE_START_X = EmberWorldState.MINE_START_X;
  const {
    ENEMY_TYPES,
    SPELLS,
    SPELL_KEYS,
    maxHealthFor,
    maxManaFor,
    HAIR_STYLES,
    HAIR_COLORS,
    BEARD_STYLES,
    ARMORS,
    AXES,
    PICKAXES,
    RODS,
    COOK_TIME_MS,
    SMELT_TIME_MS,
    TOOL_SWING_MS,
    GATHER_WORK,
    FISHING_GROUNDS,
    FISHING_SPOT_MOVE_MS,
    fishCatchMs,
    AREA_OVERWORLD,
    AREA_MINE,
    CAVE_ENTRANCE,
    CAVE_ENTRY,
    CAVE_EXIT,
    OVERWORLD_EXIT,
    MINE_GATE,
    areaTileAllowed,
  } = EmberWorldState;
  const TOOL_TABLES = { axe: AXES, pickaxe: PICKAXES, rod: RODS };

  // ── Loaded game modules ──────────────────────────────────────────────────────
  const {
    MINE_ORES,
    itemInfo,
    foodInfo,
    sellPrices,
    BUILDINGS,
    buildingAtTile,
    buildingFronts,
    entranceAt,
    skillNames,
    skillIcons,
    weaponInfo,
    quests,
    initial,
    hydrateState,
  } = EmberGameData;
  const { barkSound, screechSound } = EmberGameAudio;
  const { level, xpForLevel, topXpSkill } = EmberGameXp;
  const { at, distance } = EmberGameRouting;

  // ── Local game state and persistence ─────────────────────────────────────────
  const playerKey = (() => {
    let k = localStorage.getItem('embervale.playerKey');
    if (!k) {
      k =
        typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
      localStorage.setItem('embervale.playerKey', k);
    }
    return k;
  })();
  let currentAccount = null;
  let authLocked = true;
  const localSaveKey = () => (currentAccount ? 'embervale.save.account.' + currentAccount.id : 'embervale.save');
  let state = initial();
  try {
    state = hydrateState(JSON.parse(localStorage.getItem(localSaveKey())));
  } catch {}
  let lastFrontKey = null,
    entryPrimed = false;
  let tab = 'inventory',
    target = null,
    path = [],
    actionTick = 0,
    lastCastAt = 0,
    toastTimer = 0,
    hover = null,
    hoverDog = null,
    hoverConure = false,
    hoverPeer = null,
    hoverDoor = null,
    followingPlayerId = null,
    followingPlayerName = '',
    keys = new Set(),
    last = 0,
    lastMana = Date.now(),
    lastSave = Date.now();
  const visual = { x: state.x, y: state.y };
  // Walk glide: the hero moves in a straight line from tile to tile at a steady speed.
  let glide = { fromX: state.x, fromY: state.y, toX: state.x, toY: state.y, start: 0, dur: 1 };
  function snapVisual() {
    visual.x = state.x;
    visual.y = state.y;
    glide = { fromX: state.x, fromY: state.y, toX: state.x, toY: state.y, start: 0, dur: 1 };
  }
  // Start a new glide from where the hero is drawn now, so the motion never jumps.
  function glideTo(now) {
    const dist = Math.max(1, Math.hypot(state.x - visual.x, state.y - visual.y));
    glide = { fromX: visual.x, fromY: visual.y, toX: state.x, toY: state.y, start: now, dur: MOVE_STEP_MS * dist };
  }
  function updateVisual(now) {
    if (reducedMotion.matches) {
      visual.x = state.x;
      visual.y = state.y;
      return;
    }
    const t = Math.min(1, Math.max(0, (now - glide.start) / glide.dur));
    if (t >= 1) {
      visual.x = glide.toX;
      visual.y = glide.toY;
    } else {
      visual.x = glide.fromX + (glide.toX - glide.fromX) * t;
      visual.y = glide.fromY + (glide.toY - glide.fromY) * t;
    }
  }
  const effects = [];
  const peerActions = new Map();
  const peerFish = new Map();
  const speechBubbles = new Map();
  let activeAction = null,
    previousFrame = Date.now();
  // Active gathering session on a tree, rock, or fishing spot.
  let gather = null;
  function endGather(notify = true) {
    if (gather?.fishing && notify && online()) EmberWorld.fishStop();
    gather = null;
  }
  // Active cooking or smelting batch. Each item finishes after its station time.
  let cookJob = null,
    cookPending = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isTouch = () => Boolean(window.matchMedia?.('(pointer: coarse)').matches || (window.innerWidth || 0) <= 560);
  const mapZoom = () => (isTouch() ? 0.62 : 1);
  // Time to walk one tile: a brisk pace, between OSRS walking and running.
  const MOVE_STEP_MS = 250;
  function burst(kind, x, y, label = '', showAction = true) {
    effects.push({ kind, x, y, label, at: Date.now(), life: kind === 'combat' ? 660 : 900 });
    if (effects.length > 45) effects.shift();
    const animKind = MINE_ORES.includes(kind) ? 'rock' : kind === 'deepfish' ? 'fish' : kind;
    if (showAction && ['tree', 'rock', 'fish', 'combat', 'magic'].includes(animKind))
      activeAction = { kind: animKind, at: Date.now() };
  }
  let lastHurtAt = 0;
  function showPlayerHealth() {
    lastHurtAt = Date.now();
  }
  const objects = [];
  const enemies = [];
  const rand = (x, y) => {
    let v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const road = (x, y) => Math.abs(y - 13) <= 1 || (Math.abs(x - 9) <= 1 && y >= 8 && y <= 20);
  const pond = (x, y) => (x - 5) ** 2 / 15 + (y - 21) ** 2 / 9 < 1;
  const deepPool = (x, y) => (x - 24) ** 2 / 11 + (y - 23) ** 2 / 2.6 < 1;
  const mountain = (x, y) => x > 27 && y < 12 && rand(x, y) > 0.19;
  const caveEntrance = { type: 'cave-entrance', x: CAVE_ENTRANCE.x, y: CAVE_ENTRANCE.y, area: AREA_OVERWORLD };
  const caveExit = { type: 'cave-exit', x: CAVE_EXIT.x, y: CAVE_EXIT.y, area: AREA_MINE };
  const doorAt = (x, y) => {
    if (state.area === AREA_OVERWORLD && x === caveEntrance.x && y === caveEntrance.y) return caveEntrance;
    if (state.area === AREA_MINE && x === caveExit.x && y === caveExit.y) return caveExit;
    return null;
  };
  // The old mine gate opens once the trader's quest The Sealed Deep is claimed.
  const gateOpen = () => state.claimed.includes(MINE_GATE.quest);
  const isGateTile = (x, y) =>
    state.area === AREA_MINE &&
    y === MINE_GATE.y &&
    (x === MINE_GATE.x || x === MINE_GATE.x + 1);
  const behindGate = () => state.area === AREA_MINE && state.y > MINE_GATE.y;
  const blocked = (x, y) => {
    if (!areaTileAllowed(state.area, x, y)) return true;
    if (state.area === AREA_OVERWORLD && (pond(x, y) || deepPool(x, y) || Boolean(buildingAtTile(x, y)))) return true;
    if (isGateTile(x, y) && !gateOpen()) return true;
    return objects.some(
      (o) => o.area === state.area && o.x === x && o.y === y && o.type !== 'fish' && o.type !== 'deepfish',
    );
  };
  const isObject = (o) => 'cool' in o;
  const isEnemy = (e) => 'deadUntil' in e;
  // Shared landmarks and resource clusters come from js/shared/world-state/ so client and server agree.
  const seedWorld = EmberWorldState.createWorld();
  for (const n of seedWorld.nodes.values())
    objects.push({
      type: n.type,
      x: n.x,
      y: n.y,
      area: n.area,
      id: n.id,
      cool: state.nodes?.[n.id] || 0,
      work: GATHER_WORK[n.type] || 0,
    });
  for (const st of EmberWorldState.STATIONS || [])
    objects.push({ type: st.type, x: st.x, y: st.y, area: st.area, id: `${st.type}:${st.x}:${st.y}`, cool: 0 });
  for (const e of seedWorld.enemies) enemies.push({ ...e });
  const dogs = EmberWorldState.DOGS.map((d) => ({ ...d, area: AREA_OVERWORLD }));
  const findDog = (id) => dogs.find((d) => d.id === id);
  // Rio the turquoise green cheek conure: hops by the road and screeches when you come close or click it.
  const conure = { ...EmberWorldState.CONURE, area: AREA_OVERWORLD, screechAt: 0, nextAt: Date.now() + 900 };
  function screechConure(self) {
    const now = Date.now();
    if (now - conure.screechAt < 450) return;
    conure.screechAt = now;
    conure.nextAt = now + 3800 + Math.random() * 2500;
    const list = EmberWorldState.CONURE_SCREECHES || ['SKREEE!'];
    const text = list[Math.floor(Math.random() * list.length)];
    speechBubbles.set('conure', { name: conure.name, text, at: now });
    effects.push({ kind: 'bark', x: conure.x, y: conure.y, label: '', at: now, life: 700 });
    screechSound();
    if (self && !isTouch()) toast(`${conure.name} the conure screeches: ${text}`);
  }
  // ── Sound, dogs, and shared action helpers ───────────────────────────────────
  // Sound effects come from EmberGameAudio.
  function showBark(dog, text, self) {
    speechBubbles.set('dog:' + dog.id, { name: dog.name, text, at: Date.now() });
    effects.push({ kind: 'bark', x: dog.x, y: dog.y, label: '', at: Date.now(), life: 700 });
    barkSound(dog.coat, dog.id);
    // On touch screens the speech bubble is the dialog; a toast would cover it.
    if (self && !isTouch()) toast(`${dog.name} barks: ${text}`);
  }
  function barkDog(dog) {
    if (target === dog) target = null;
    hoverDog = null;
    hover = null;
    if (online()) EmberWorld.bark(dog.id);
    else {
      const list = EmberWorldState.DOG_BARKS[dog.id] || ['Woof!'];
      showBark(dog, list[Math.floor(Math.random() * list.length)], true);
    }
  }
  const online = () => EmberWorld.connected;
  const gameNow = () => (online() ? EmberWorld.serverNow() : Date.now());
  function worldAction(kind, label = '') {
    if (online()) EmberWorld.action(kind, label);
    else burst(kind === 'reward' ? 'reward' : 'heal', state.x, state.y, label);
  }
  const findObject = (id) => objects.find((o) => o.id === id);
  const findEnemy = (id) => enemies.find((e) => e.id === id);
  const canvasPos = (ev) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) * canvas.width) / r.width,
      y: ((ev.clientY - r.top) * canvas.height) / r.height,
    };
  };
  let dpr = 1,
    cw = 0,
    ch = 0,
    lastSentX = state.x,
    lastSentY = state.y,
    lastSentAt = 0;
  function resize() {
    const r = canvas.getBoundingClientRect(),
      zoom = mapZoom();
    dpr = Math.min(devicePixelRatio || 1, 2);
    cw = r.width / zoom;
    ch = r.height / zoom;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, 0, 0);
  }
  new ResizeObserver(resize).observe(canvas);
  function camera() {
    const centerX = (visual.x + 0.5) * T - cw / 2;
    const minX = state.area === AREA_MINE ? MINE_START_X * T : 0;
    const maxX = state.area === AREA_MINE ? Math.max(minX, W * T - cw) : Math.max(0, MINE_START_X * T - cw);
    return {
      x: Math.max(minX, Math.min(maxX, centerX)),
      y: Math.max(0, Math.min(H * T - ch, (visual.y + 0.5) * T - ch / 2)),
    };
  }
  // Tile/camera helper and pathfinding wrapper, using the game blocked predicate.
  const route = (start, end, range = 0) => EmberGameRouting.route(start, end, range, blocked);
  function peerAtTile(x, y) {
    return EmberWorld.list().find(
      (p) => p.area === state.area && Math.round(p.visualX) === x && Math.round(p.visualY) === y,
    );
  }
  function stopFollowing(notify = false) {
    const name = followingPlayerName;
    followingPlayerId = null;
    followingPlayerName = '';
    path = [];
    if (notify && name) toast(`Stopped following ${name}.`);
  }
  function refreshFollowPath() {
    if (!followingPlayerId) return;
    const peer = online() && EmberWorld.list().find((p) => p.id === followingPlayerId && p.area === state.area);
    if (!peer) {
      stopFollowing(true);
      return;
    }
    const destinations = [
      [peer.x + 1, peer.y],
      [peer.x - 1, peer.y],
      [peer.x, peer.y + 1],
      [peer.x, peer.y - 1],
    ]
      .map(([x, y]) => ({ x, y }))
      .filter((p) => p.x >= 0 && p.y >= 0 && p.x < W && p.y < H && !blocked(p.x, p.y))
      .sort((a, b) => distance(state, a) - distance(state, b));
    const next = destinations[0];
    if (!next) {
      path = [];
      return;
    }
    const goal = path.at(-1) || state;
    if (goal.x !== next.x || goal.y !== next.y) path = route(state, next);
  }
  function toast(s) {
    const e = $('#toast');
    e.textContent = s;
    e.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => e.classList.remove('show'), 2600);
    $('#field-note').textContent = s;
  }
  let cloudReady = false,
    cloudAvailable = null,
    cloudTimer = 0,
    cloudSaving = false,
    cloudPending = false,
    serverProgress = false;
  const serverOwnsProgress = () => serverProgress && online();
  function setSaveStatus(text) {
    const el = $('#save-status');
    if (el) el.textContent = text;
  }
  function scheduleCloudSave(delay = 1500) {
    if (serverOwnsProgress() || !cloudReady || cloudAvailable === false || cloudTimer) return;
    cloudTimer = setTimeout(() => {
      cloudTimer = 0;
      pushProgress();
    }, delay);
  }
  function save() {
    state.savedAt = Date.now();
    localStorage.setItem(localSaveKey(), JSON.stringify(state));
    scheduleCloudSave();
  }
  async function pushProgress(beacon = false) {
    if (serverOwnsProgress() || !cloudReady || cloudAvailable === false) return;
    const payload = {
      key: playerKey,
      name: EmberWorld.name,
      state: { ...state, savedAt: state.savedAt || Date.now() },
    };
    if (beacon && navigator.sendBeacon) {
      navigator.sendBeacon('/api/progress', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
      return;
    }
    if (cloudSaving) {
      cloudPending = true;
      return;
    }
    cloudSaving = true;
    setSaveStatus('Saving progress…');
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 503) {
        cloudAvailable = false;
        setSaveStatus('Saved in this browser only');
        return;
      }
      if (!res.ok) throw Error('Cloud save failed.');
      cloudAvailable = true;
      setSaveStatus('Progress saved to Supabase');
    } catch {
      setSaveStatus('Saved in this browser only');
    } finally {
      cloudSaving = false;
      if (cloudPending) {
        cloudPending = false;
        scheduleCloudSave(500);
      }
    }
  }
  async function loadCloudProgress(preferRemote = false) {
    setSaveStatus('Checking cloud save…');
    try {
      const res = await fetch('/api/progress?key=' + encodeURIComponent(playerKey));
      if (res.status === 503) {
        cloudAvailable = false;
        cloudReady = true;
        setSaveStatus('Saved in this browser only');
        return;
      }
      if (!res.ok) throw Error('Cloud load failed.');
      const data = await res.json();
      cloudAvailable = true;
      if (serverOwnsProgress()) {
        cloudReady = true;
        setSaveStatus('Progress saved on server');
        return;
      }
      const remoteAt = Math.max(Number(data.save?.savedAt) || 0, Date.parse(data.updatedAt || '') || 0);
      const localAt = Number(state.savedAt) || 0;
      if (data.save && (preferRemote || remoteAt >= localAt)) {
        state = hydrateState(data.save);
        snapVisual();
        target = null;
        path = [];
        stopFollowing();
        entryPrimed = false;
        lastFrontKey = null;
        cloudReady = true;
        updateUI();
        if (online()) {
          EmberWorld.appearance(state.hairStyle, state.hairColor, state.beardStyle, state.armor);
          EmberWorld.weapon(state.weapon);
        }
        setSaveStatus('Progress loaded from Supabase');
      } else {
        cloudReady = true;
        if (!data.save || preferRemote || localAt > remoteAt) scheduleCloudSave(0);
        setSaveStatus('Progress saved to Supabase');
      }
    } catch {
      cloudReady = true;
      setSaveStatus('Saved in this browser only');
    }
  }
  function resetCloudState() {
    cloudReady = false;
    cloudAvailable = null;
    clearTimeout(cloudTimer);
    cloudTimer = 0;
    cloudPending = false;
    cloudSaving = false;
  }
  function updateAuthUI() {
    const btn = $('#account-button'),
      label = $('#account-name');
    if (!btn) return;
    label.textContent = currentAccount ? currentAccount.username : 'Sign in';
    btn.classList.toggle('online', Boolean(currentAccount));
    btn.title = currentAccount ? `Signed in as ${currentAccount.username}` : 'Sign in or create an account';
  }
  function sessionEnded(message) {
    if (!currentAccount) return;
    currentAccount = null;
    authLocked = true;
    serverProgress = false;
    resetCloudState();
    document.body.classList.add('auth-locked');
    setSaveStatus('Sign in to play');
    updateAuthUI();
    for (const dialog of document.querySelectorAll('dialog[open]')) if (dialog !== authDialog) dialog.close();
    if (authDialog.open) authDialog.close();
    showAuthDialog(message || 'This account was signed in on another device.');
  }
  async function accountChanged(account) {
    const firstTime = !localStorage.getItem('embervale.welcomed');
    currentAccount = account;
    authLocked = false;
    document.body.classList.remove('auth-locked');
    const cached = localStorage.getItem(localSaveKey());
    if (cached) {
      try {
        state = hydrateState(JSON.parse(cached));
        snapVisual();
        target = null;
        path = [];
        stopFollowing();
      } catch {}
    } else {
      state = initial();
      snapVisual();
      target = null;
      endGather(false);
      path = [];
      stopFollowing();
      effects.length = 0;
    }
    const username = account.username;
    localStorage.setItem('embervale.playerName', username);
    localStorage.setItem('embervale.welcomed', '1');
    EmberWorld.name = username;
    if (authDialog.open) authDialog.close();
    if (nameDialog.open) nameDialog.close();
    updateAuthUI();
    updateUI();
    if (firstTime)
      setTimeout(() => {
        if (!authDialog.open && !nameDialog.open) help.showModal();
      }, 350);
    resetCloudState();
    serverProgress = false;
    if (EmberWorld.endpoint) EmberWorld.reconnect();
    loadCloudProgress(true);
  }
  async function initAuth() {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          currentAccount = data.user;
          authLocked = false;
          document.body.classList.remove('auth-locked');
          const cached = localStorage.getItem(localSaveKey());
          if (cached) {
            try {
              state = hydrateState(JSON.parse(cached));
              snapVisual();
            } catch {}
          }
          localStorage.setItem('embervale.playerName', currentAccount.username);
          localStorage.setItem('embervale.welcomed', '1');
          EmberWorld.name = currentAccount.username;
          if (nameDialog.open) nameDialog.close();
        }
      }
    } catch {}
    updateAuthUI();
    if (currentAccount) {
      if (serverOwnsProgress()) {
        cloudReady = true;
        setSaveStatus('Progress saved on server');
        updateUI();
        return;
      }
      loadCloudProgress();
      return;
    }
    authLocked = true;
    document.body.classList.add('auth-locked');
    setSaveStatus('Sign in to play');
    showAuthDialog();
  }
  // ── Skills, XP tracker, and HUD updates ──────────────────────────────────────
  let xpSkill = 'woodcutting';
  function updateXpHud() {
    if (!skillNames[xpSkill]) xpSkill = 'woodcutting';
    const xp = Math.max(0, Number(state.xp?.[xpSkill]) || 0),
      l = level(xp),
      prev = xpForLevel(l),
      next = xpForLevel(l + 1),
      span = Math.max(1, next - prev);
    const set = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    set('xp-icon', skillIcons[xpSkill] || '✨');
    set('xp-skill', skillNames[xpSkill]);
    set('xp-level', `Lv. ${l}`);
    set('xp-progress', `${Math.floor(xp - prev)} / ${span} XP`);
    set('xp-next', `Next: Lv. ${l + 1}`);
    const bar = document.getElementById('xp-bar');
    if (bar) bar.style.width = `${Math.max(0, Math.min(100, ((xp - prev) / span) * 100))}%`;
  }
  function spawnXpDrop(skill, amount) {
    const box = document.getElementById('xp-drops');
    if (!box) return;
    const row = document.createElement('div');
    row.className = 'xp-drop';
    const icon = document.createElement('span');
    icon.textContent = skillIcons[skill] || '✨';
    const value = document.createElement('b');
    value.textContent = `+${Math.floor(amount).toLocaleString()} XP`;
    row.append(icon, value);
    box.append(row);
    while (box.childElementCount > 5) box.firstElementChild.remove();
    setTimeout(() => row.remove(), 2500);
  }
  function showXpGain(skill, amount) {
    const gain = Math.floor(Number(amount) || 0);
    if (gain <= 0 || !skillNames[skill]) return;
    xpSkill = skill;
    updateXpHud();
    spawnXpDrop(skill, gain);
    effects.push({
      kind: 'xp',
      x: state.x,
      y: state.y,
      label: `+${gain.toLocaleString()} XP`,
      skill,
      at: Date.now(),
      life: 1600,
    });
    if (effects.length > 45) effects.shift();
  }
  function exp(skill, n) {
    const before = level(state.xp[skill]);
    state.xp[skill] += n;
    showXpGain(skill, n);
    if (level(state.xp[skill]) > before) toast(`${skillNames[skill]} reached level ${level(state.xp[skill])}!`);
  }
  function updateManaUI() {
    const maxMp = maxManaFor(state.xp.magic);
    $('#mana-text').textContent = `${Math.floor(state.mp)} / ${maxMp}`;
    $('#mana-bar').style.width = (state.mp / maxMp) * 100 + '%';
  }
  function updateUI() {
    let lvl = level(Object.values(state.xp).reduce((a, b) => a + b, 0));
    $('#level').textContent = lvl;
    $('#coins').textContent = state.coins;
    const maxHp = maxHealthFor(state.xp.health);
    $('#health-text').textContent = `${state.hp} / ${maxHp}`;
    $('#health-bar').style.width = (state.hp / maxHp) * 100 + '%';
    updateManaUI();
    updateXpHud();
    $('#day').textContent = `Day ${1 + Math.floor((Date.now() - started) / 180000)}`;
    if (state.area === AREA_MINE) {
      $('#location').textContent = 'Deep Mine';
      if ($('#area-name')) $('#area-name').textContent = 'DEEP MINE';
    } else {
      $('#location').textContent =
        state.x > 27 && state.y < 13
          ? 'Iron Ridge'
          : state.y > 17 && state.x < 11
            ? 'Stillwater Pond'
            : state.x < 15
              ? 'Oakmeadow'
              : 'The Wildlands';
      if ($('#area-name')) $('#area-name').textContent = 'OAKMEADOW VILLAGE';
    }
    renderPanel();
    save();
  }
  function applyServerProgress(m) {
    const oldXp = { ...state.xp };
    if (m.initial || m.reset) {
      cookJob = null;
      cookPending = false;
    }
    const next = hydrateState({ ...m.state, nodes: { ...(state.nodes || {}) } });
    if (!(m.initial || m.teleport || m.reset)) {
      next.x = state.x;
      next.y = state.y;
      next.area = state.area;
    }
    state = next;
    serverProgress = true;
    cloudReady = true;
    cloudAvailable = true;
    if (m.initial || m.teleport || m.reset) {
      snapVisual();
      target = null;
      endGather(false);
      path = [];
      stopFollowing();
      entryPrimed = false;
      lastFrontKey = null;
    }
    const gains = [];
    for (const skill of Object.keys(skillNames)) {
      const beforeXp = Number(oldXp[skill]) || 0,
        afterXp = Number(state.xp[skill]) || 0;
      if (level(afterXp) > level(beforeXp)) toast(`${skillNames[skill]} reached level ${level(afterXp)}!`);
      if (!m.initial && !m.reset && afterXp > beforeXp) gains.push([skill, afterXp - beforeXp]);
    }
    if (m.initial || m.reset) xpSkill = topXpSkill(state.xp);
    for (const [skill, gain] of gains) showXpGain(skill, gain);
    if (gains.length) xpSkill = gains.reduce((best, gain) => (gain[1] > best[1] ? gain : best))[0];
    if (m.notice) toast(m.notice);
    setSaveStatus('Progress saved on server');
    updateUI();
    if (shopDialog.open && interiorType) renderInterior();
  }
  function applyServerMana(m) {
    if (!serverProgress || !Number.isFinite(m.mp)) return;
    state.mp = Math.max(0, Math.min(maxManaFor(state.xp.magic), m.mp));
    updateManaUI();
    if (tab === 'magic') renderPanel();
  }
  function syncLoadout() {
    if (serverOwnsProgress()) EmberWorld.loadout(state.spell, state.armed);
  }
  const started = Date.now();
  // ── Panels, shops, barber, gathering, and combat ────────────────────────────
  function drawHeroPreview() {
    const cv = document.querySelector('#hero-preview');
    if (!cv) return;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.save();
    c.setTransform(2.35, 0, 0, 2.35, 0, 9);
    EmberArt.person(c, 4, 3, false, Date.now(), {
      preview: true,
      hairStyle: state.hairStyle,
      hairColor: HAIR_COLORS[state.hairColor].hex,
      beardStyle: state.beardStyle,
      armor: state.armor,
    });
    c.restore();
  }
  function renderPanel() {
    const p = $('#panel-content');
    if (tab === 'inventory') {
      const usable = ['potion', ...Object.keys(foodInfo)].filter((id) => (state.inv[id] || 0) > 0);
      const slots =
        Object.entries(itemInfo)
          .map(
            ([id, [icon, name]]) =>
              `<div class="slot ${state.inv[id] ? '' : 'empty'}" title="${name}"><span class="slot-icon">${icon}</span><span class="slot-name">${name}</span>${state.inv[id] ? `<span class="slot-count">${state.inv[id]}</span>` : ''}</div>`,
          )
          .join('') +
        Array.from(
          { length: Math.max(0, 16 - Object.keys(itemInfo).length) },
          () => '<div class="slot empty"></div>',
        ).join('');
      p.innerHTML = `<div class="eyebrow">YOUR ADVENTURE</div><h2>Inventory</h2><p class="subtext">Everything you've collected on the road.</p><div class="inventory-grid">${slots}</div>${usable.length ? `<div class="provision-row">${usable.map((id) => `<button data-eat="${id}">Use ${itemInfo[id][1]} (+${id === 'potion' ? 40 : foodInfo[id].heal} HP)</button>`).join('')}</div>` : ''}<div class="divider"></div><div class="section-label">APPEARANCE</div><div class="hero-card"><canvas id="hero-preview" width="130" height="124" aria-label="Character preview"></canvas><div class="hero-card-info"><strong>${HAIR_STYLES[state.hairStyle]} hair · ${BEARD_STYLES[state.beardStyle]} · ${HAIR_COLORS[state.hairColor].name}</strong><span>${ARMORS[state.armor].icon} ${ARMORS[state.armor].name}</span><small>Changes show on your character right away.</small></div></div><p class="subtext">Step on either stone square in front of a shop door to enter. The barber changes hair, beard, and color; the forge makes armor and swords from ingots; the other shops sell food, rods, and buy your resources.</p><div class="divider"></div><div class="section-label">EQUIPMENT</div><p class="subtext">Weapon: ${weaponInfo[state.weapon].icon} ${weaponInfo[state.weapon].name} (+${weaponInfo[state.weapon].bonus} damage)<br>Armor: ${ARMORS[state.armor].icon} ${ARMORS[state.armor].name} (${ARMORS[state.armor].reduce ? `reduces damage by ${ARMORS[state.armor].reduce}` : 'no damage reduction'})</p>${state.weapons.map((id) => `<div class="shop"><span>${weaponInfo[id].icon} ${weaponInfo[id].name}<small>+${weaponInfo[id].bonus} combat damage</small></span><button data-equip="${id}" ${state.weapon === id ? 'disabled' : ''}>${state.weapon === id ? 'Equipped' : 'Equip'}</button></div>`).join('')}${state.armors.map((id) => `<div class="shop"><span>${ARMORS[id].icon} ${ARMORS[id].name}<small>${ARMORS[id].desc}</small></span><button data-equiparmor="${id}" ${state.armor === id ? 'disabled' : ''}>${state.armor === id ? 'Equipped' : 'Equip'}</button></div>`).join('')}<div class="divider"></div><div class="section-label">TOOLS & RODS</div><p class="subtext">Axe: ${(AXES[state.axe] || AXES.training).icon} ${(AXES[state.axe] || AXES.training).name} (power ${(AXES[state.axe] || AXES.training).power}) · Pickaxe: ${(PICKAXES[state.pickaxe] || PICKAXES.training).icon} ${(PICKAXES[state.pickaxe] || PICKAXES.training).name} (power ${(PICKAXES[state.pickaxe] || PICKAXES.training).power}) · Rod: ${(RODS[state.rod] || RODS.training).icon} ${(RODS[state.rod] || RODS.training).name} (power ${(RODS[state.rod] || RODS.training).power}). Better tools and rods need fewer swings.</p>${['axe', 'pickaxe', 'rod'].map((kind) => { const table = TOOL_TABLES[kind]; return state[kind + 's'].map((id) => { const t = table[id]; return `<div class="shop"><span>${t.icon} ${t.name}<small>Power ${t.power} · ${t.desc}</small></span><button data-equiptool="${kind}:${id}" ${state[kind] === id ? 'disabled' : ''}>${state[kind] === id ? 'Equipped' : 'Equip'}</button></div>`; }).join(''); }).join('')}<div class="divider"></div><div class="section-label">ADVENTURER</div><div class="stat-row"><span>🛡 Armor</span><b>${ARMORS[state.armor].name}</b></div><div class="stat-row"><span>⚔ Creatures defeated</span><b>${state.kills}</b></div><div class="stat-row"><span>✦ Quests completed</span><b>${state.claimed.length} / ${quests.length}</b></div><div class="stat-row"><span>◈ Gold coins</span><b>${state.coins}</b></div><div class="divider"></div><p class="subtext">Tip: click a resource or creature on the map to walk there and interact.</p>`;
      drawHeroPreview();
    } else if (tab === 'quests') {
      p.innerHTML =
        `<div class="eyebrow">FOLLOW THE TRAIL</div><h2>Quests</h2><p class="subtext">Small deeds make a great adventurer.</p>` +
        quests
          .map((q) => {
            let n = Math.min(q.need, state.progress[q.id] || 0),
              done = state.claimed.includes(q.id);
            return `<div class="quest"><div class="quest-head"><span class="quest-icon">${q.icon}</span><strong>${q.title}</strong></div><p>${q.desc}</p><div class="quest-progress"><div style="width:${(n / q.need) * 100}%"></div></div><div class="quest-foot"><span>${done ? 'Completed' : `${n} / ${q.need} · ◈ ${q.reward}`}</span><button data-claim="${q.id}" ${n < q.need || done ? 'disabled' : ''}>${done ? 'Done' : 'Claim'}</button></div></div>`;
          })
          .join('');
    } else if (tab === 'magic') {
      p.innerHTML =
        `<div class="eyebrow">ARCANE ARTS</div><h2>Magic</h2><p class="subtext">Mana recharges over time and grows with your Magic level. Cast Mend to heal yourself, or arm a damage spell and click a monster to strike from range.</p><div class="health-label mana-label"><span>✦ MANA</span><b>${Math.floor(state.mp)} / ${maxManaFor(state.xp.magic)}</b></div><div class="bar mana-bar"><div style="width:${(state.mp / maxManaFor(state.xp.magic)) * 100}%"></div></div><div class="divider"></div>` +
        SPELL_KEYS.map((id, i) => {
          const s = SPELLS[id],
            armed = state.armed && state.spell === id;
          return `<div class="spell ${state.spell === id ? 'selected' : ''}"><div class="spell-top"><span>${s.icon} ${s.name}</span><b>${s.mana} mana</b></div><p>${s.damage ? `Deals ${s.damage}+ damage · range ${s.range} tiles` : `Restores ${s.heal} health`}</p><div class="spell-actions">${s.heal ? '' : `<button data-arm="${id}" class="${armed ? 'active' : ''}">${armed ? 'Armed' : 'Arm'}</button>`}<button data-cast="${id}">Cast · ${i + 1}</button></div></div>`;
        }).join('') +
        `<div class="divider"></div><button class="primary spell-melee" data-melee="1">${state.armed ? 'Switch to sword & tools' : 'Sword & tool mode active'}</button>`;
    } else {
      p.innerHTML =
        `<div class="eyebrow">LEARN BY DOING</div><h2>Skills</h2><p class="subtext">Each action makes you a little stronger.</p>` +
        Object.entries(skillNames)
          .map(([id, name]) => {
            const xp = state.xp[id],
              l = level(xp),
              next = 45 * l * l,
              prev = 45 * (l - 1) * (l - 1);
            return `<div class="skill"><div class="skill-top"><span>${skillIcons[id]} ${name}</span><b>Lv. ${l}</b></div><div class="skill-track"><div style="width:${Math.max(0, ((xp - prev) / (next - prev)) * 100)}%"></div></div></div>`;
          })
          .join('') +
        `<div class="divider"></div><p class="subtext">Gather from the forest, ridge, pond, and deep pool. Trees and rocks need several swings, and better tools do more work per swing. Click a fishing spot once to cast; your line stays out and catches fish until the spot moves or you walk away. Spots move around the pond and deep pool every few seconds, and better rods catch fish faster. The deep pool needs a sturdy or steel rod and yields silver trout. Smelt ore into ingots at the furnace, then forge swords and armor at the forge. Mining copper and tin gives bronze ingots; iron ore and coal give iron or steel ingots; silver ore gives silver ingots. Choose how many to smelt at the furnace; each ingot takes 1.8 seconds, and smelting keeps going if you close the window. You cannot buy armor or swords. Cook fish and trout at the range using logs for fuel. At the range you can choose how many to cook; each item takes 1.8 seconds, and cooking keeps going if you close the window. Fight slimes, bats, goblins, and skeletons — taking damage trains Health, and each Health level raises your maximum health. Casting spells trains Magic, and each Magic level raises your maximum mana.</p>`;
    }
  }
  function toolForNode(o) {
    const kind = o.type === 'tree' ? 'axe' : o.type === 'fish' || o.type === 'deepfish' ? 'rod' : 'pickaxe';
    const table = TOOL_TABLES[kind];
    const id = state[kind];
    return { kind, id: table[id] ? id : 'training', tool: table[id] || table.training };
  }
  function isFishingNode(o) {
    return Boolean(o && (o.type === 'fish' || o.type === 'deepfish'));
  }
  function fishCatchMsFor(o) {
    return fishCatchMs(o.type, toolForNode(o).tool);
  }
  function fishMoveDelay(type) {
    const range = FISHING_SPOT_MOVE_MS[type] || FISHING_SPOT_MOVE_MS.fish;
    return range[0] + Math.random() * (range[1] - range[0]);
  }
  // One cast keeps the line out. Fish are caught over time without another throw.
  function startFishing(o) {
    const catchMs = fishCatchMsFor(o);
    gather = { id: o.id, fishing: true, catchMs, nextCatch: Date.now() + catchMs };
    activeAction = { kind: 'fish', at: Date.now() };
    if (online()) EmberWorld.gather(o.id);
  }
  function catchFishLocal(o) {
    const cfg = {
      fish: ['fish', 'fishing', 7, 'Caught a fresh fish.'],
      deepfish: ['trout', 'fishing', 14, 'Caught a silver trout.'],
    }[o.type];
    if (!cfg) return;
    state.inv[cfg[0]] = (state.inv[cfg[0]] || 0) + 1;
    exp(cfg[1], cfg[2]);
    if (state.progress[cfg[0]] !== undefined) state.progress[cfg[0]]++;
    burst(o.type, o.x, o.y, '+1 ' + itemInfo[cfg[0]][1], false);
    toast(cfg[3]);
    updateUI();
  }
  // Trees and rocks take several swings. A fishing spot catches fish until the line ends.
  function startGather(o) {
    if (o.type === 'deepfish' && !toolForNode(o).tool.deep) {
      endGather();
      target = null;
      toast('You need a stronger rod to fish in the deep pool.');
      return;
    }
    if (isFishingNode(o)) {
      startFishing(o);
      return;
    }
    const maxWork = GATHER_WORK[o.type] || 1;
    if (o.work === 0 && o.cool <= gameNow()) o.work = maxWork;
    gather = { id: o.id, nextSwing: Date.now() };
  }
  function updateGather(now) {
    if (!gather) return;
    const o = findObject(gather.id);
    const t = gameNow();
    if (!o || state.area !== o.area || distance(state, o) > 3 || o.cool > t || keys.size || path.length) {
      endGather();
      return;
    }
    if (o.type === 'deepfish' && !toolForNode(o).tool.deep) {
      endGather();
      toast('You need a stronger rod to fish in the deep pool.');
      return;
    }
    if (gather.fishing) {
      if (online()) {
        if (now >= gather.nextCatch) {
          gather.catchMs = fishCatchMsFor(o);
          gather.nextCatch = now + gather.catchMs;
        }
        return;
      }
      if (now < gather.nextCatch) return;
      gather.catchMs = fishCatchMsFor(o);
      gather.nextCatch = now + gather.catchMs;
      catchFishLocal(o);
      return;
    }
    if (now < gather.nextSwing) return;
    gather.nextSwing = now + TOOL_SWING_MS;
    const animKind = o.type === 'tree' ? 'tree' : 'rock';
    activeAction = { kind: animKind, at: Date.now() };
    if (online()) {
      EmberWorld.gather(o.id);
      return;
    }
    const maxWork = GATHER_WORK[o.type] || 1;
    if (o.work === 0 && o.cool <= t) o.work = maxWork;
    const { tool } = toolForNode(o);
    o.work = Math.max(0, o.work - tool.power);
    if (o.work === 0) {
      gather = null;
      gatherReward(o, t + EmberWorldState.REGROW[o.type]);
    }
  }
  function moveSpotLocal(o, now) {
    const ground = FISHING_GROUNDS[o.type];
    if (!ground || !ground.tiles.length) {
      o.moveAt = now + 5000;
      return;
    }
    const occupied = new Set(
      objects.filter((x) => x !== o && x.type === o.type).map((x) => `${x.x},${x.y}`),
    );
    const choices = ground.tiles.filter(
      ([x, y]) => (x !== o.x || y !== o.y) && !occupied.has(`${x},${y}`),
    );
    if (!choices.length) {
      o.moveAt = now + 5000;
      return;
    }
    const [x, y] = choices[Math.floor(Math.random() * choices.length)];
    if (gather?.fishing && gather.id === o.id) {
      endGather(false);
      toast('The fishing spot moved.');
    }
    if (target === o) {
      target = null;
      path = [];
    }
    if (hover === o) hover = null;
    o.x = x;
    o.y = y;
    o.moveAt = now + fishMoveDelay(o.type);
    effects.push({ kind: o.type, x, y, label: '', at: now, life: 700 });
  }
  // In solo play the browser moves fishing spots. Online, the server owns them.
  function updateFishingSpots(now) {
    if (online()) return;
    for (const o of objects) {
      if (!isFishingNode(o)) continue;
      if (!o.moveAt) {
        o.moveAt = now + fishMoveDelay(o.type);
        continue;
      }
      if (now >= o.moveAt) moveSpotLocal(o, now);
    }
  }
  function gatherReward(o, cool) {
    const cfg = {
      tree: ['wood', 'woodcutting', 8, 'Chopped an oak log.'],
      rock: ['ore', 'mining', 10, 'Mined iron ore.'],
      copper: ['copper', 'mining', 8, 'Mined copper ore.'],
      tin: ['tin', 'mining', 8, 'Mined tin ore.'],
      coal: ['coal', 'mining', 14, 'Mined coal.'],
      silver: ['silver', 'mining', 18, 'Mined silver ore.'],
      gold: ['gold', 'mining', 24, 'Mined gold ore.'],
      gem: ['gem', 'mining', 30, 'Mined a gem.'],
      fish: ['fish', 'fishing', 7, 'Caught a fresh fish.'],
      deepfish: ['trout', 'fishing', 14, 'Caught a silver trout.'],
    }[o.type];
    if (!cfg) return;
    state.inv[cfg[0]]++;
    exp(cfg[1], cfg[2]);
    if (state.progress[cfg[0]] !== undefined) state.progress[cfg[0]]++;
    o.cool = cool;
    o.work = 0;
    gather = null;
    state.nodes[o.id] = cool;
    burst(o.type, o.x, o.y, '+1 ' + itemInfo[cfg[0]][1]);
    toast(cfg[3]);
    target = null;
    updateUI();
  }
  function interact(o, now) {
    if (EmberWorldState.STATION_NAMES && EmberWorldState.STATION_NAMES[o.type]) {
      target = null;
      openInterior(o.type);
      return;
    }
    const t = gameNow();
    if (o.cool > t) {
      const seconds = Math.ceil((o.cool - t) / 1000);
      toast(
        o.type === 'tree'
          ? `This tree regrows in ${seconds}s.`
          : o.type === 'fish'
            ? `The fishing spot is available again in ${seconds}s.`
            : o.type === 'deepfish'
              ? `The deep pool is available again in ${seconds}s.`
              : `This ore regrows in ${seconds}s.`,
      );
      target = null;
      return;
    }
    if (GATHER_WORK[o.type]) {
      target = null;
      startGather(o);
      return;
    }
    if (online()) {
      target = null;
      EmberWorld.gather(o.id);
      return;
    }
    gatherReward(o, t + EmberWorldState.REGROW[o.type]);
  }
  function drawBarberPreview() {
    const cv = document.querySelector('#barber-preview');
    if (!cv) return;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.save();
    c.setTransform(3, 0, 0, 3, 6, 22);
    EmberArt.person(c, 4, 3, false, Date.now(), {
      preview: true,
      hairStyle: state.hairStyle,
      hairColor: HAIR_COLORS[state.hairColor].hex,
      beardStyle: state.beardStyle,
      armor: state.armor,
    });
    c.restore();
  }
  function renderBarberDialog() {
    const styles = document.querySelector('#barber-styles');
    if (!styles) return;
    styles.innerHTML = Object.entries(HAIR_STYLES)
      .map(
        ([id, name]) =>
          `<button class="${state.hairStyle === id ? 'active' : ''}" data-hairstyle="${id}">${name}</button>`,
      )
      .join('');
    document.querySelector('#barber-colors').innerHTML = Object.entries(HAIR_COLORS)
      .map(
        ([id, c]) =>
          `<button class="hair-swatch ${state.hairColor === id ? 'active' : ''}" data-haircolor="${id}" title="${c.name}" aria-label="${c.name}" style="--swatch:${c.hex}"></button>`,
      )
      .join('');
    const beards = document.querySelector('#barber-beards');
    if (beards)
      beards.innerHTML = Object.entries(BEARD_STYLES)
        .map(
          ([id, name]) =>
            `<button class="${state.beardStyle === id ? 'active' : ''}" data-beard="${id}">${name}</button>`,
        )
        .join('');
    document.querySelector('#barber-current').textContent =
      `${HAIR_STYLES[state.hairStyle]} · ${HAIR_COLORS[state.hairColor].name} · ${BEARD_STYLES[state.beardStyle]}`;
    drawBarberPreview();
  }
  function openBarber() {
    renderBarberDialog();
    const d = $('#barber-dialog');
    if (!d.open) d.showModal();
  }
  function useProvision(id) {
    if (serverOwnsProgress()) {
      EmberWorld.use(id);
      return;
    }
    if (id === 'potion') {
      if (!state.inv.potion) {
        toast('No potions left.');
        return;
      }
      const maxHp = maxHealthFor(state.xp.health);
      if (state.hp >= maxHp) {
        toast('Already at full health.');
        return;
      }
      state.inv.potion--;
      state.hp = Math.min(maxHp, state.hp + 40);
      worldAction('heal', '+40 HP');
      toast('Health restored.');
      updateUI();
      return;
    }
    const fi = foodInfo[id];
    if (!fi) return;
    if (!(state.inv[id] > 0)) {
      toast('None left.');
      return;
    }
    const maxHp = maxHealthFor(state.xp.health);
    if (state.hp >= maxHp) {
      toast('Already at full health.');
      return;
    }
    state.inv[id]--;
    state.hp = Math.min(maxHp, state.hp + fi.heal);
    worldAction('heal', `+${fi.heal} HP`);
    toast(`Ate ${itemInfo[id][1]}. +${fi.heal} HP`);
    updateUI();
  }
  function equipTool(kind, id) {
    const table = TOOL_TABLES[kind];
    const listKey = kind + 's';
    if (!table || !table[id] || !state[listKey].includes(id)) return false;
    state[kind] = id;
    if (online()) EmberWorld.tool(kind, id);
    toast(`Equipped ${table[id].name}.`);
    return true;
  }
  function buyShopTool(key) {
    const [kind, id] = String(key || '').split(':');
    if (serverOwnsProgress()) {
      EmberWorld.shop('buytool', `${kind}:${id}`);
      return;
    }
    const table = TOOL_TABLES[kind];
    const listKey = kind + 's';
    const t = table && table[id];
    if (!t || id === 'training') return;
    if (state[listKey].includes(id)) return;
    if (state.coins < t.price) {
      toast('Not enough coins.');
      return;
    }
    state.coins -= t.price;
    state[listKey].push(id);
    state[kind] = id;
    if (online()) EmberWorld.tool(kind, id);
    toast(`Bought and equipped ${t.name}.`);
    updateUI();
  }
  function buyFood(id) {
    if (serverOwnsProgress()) {
      EmberWorld.shop('buyfood', id);
      return;
    }
    if (id === 'potion') {
      if (state.coins < 25) {
        toast('Not enough coins.');
        return;
      }
      state.coins -= 25;
      state.inv.potion = (state.inv.potion || 0) + 1;
      toast('Bought a health potion.');
      updateUI();
      return;
    }
    const f = foodInfo[id];
    if (!f) return;
    if (state.coins < f.price) {
      toast('Not enough coins.');
      return;
    }
    state.coins -= f.price;
    state.inv[id] = (state.inv[id] || 0) + 1;
    toast(`Bought ${itemInfo[id][1]}.`);
    updateUI();
  }
  function sellResource(id) {
    if (serverOwnsProgress()) {
      EmberWorld.shop('sell', id);
      return;
    }
    if (!(state.inv[id] > 0)) {
      toast('You have none to sell.');
      return;
    }
    state.inv[id]--;
    state.coins += sellPrices[id];
    toast(`Sold ${itemInfo[id][1]} for ${sellPrices[id]} coins.`);
    updateUI();
  }
  function recipeById(station, id) {
    return ((EmberWorldState.RECIPES || {})[station] || []).find((r) => r.id === id);
  }
  function maxCraftable(recipe) {
    let max = Infinity;
    for (const [it, n] of Object.entries(recipe.need || {})) max = Math.min(max, Math.floor((state.inv[it] || 0) / n));
    return Number.isFinite(max) ? max : 1;
  }
  function missingMaterial(recipe) {
    return Object.entries(recipe.need || {}).find(([it, n]) => (state.inv[it] || 0) < n);
  }
  const isBatchStation = (station) => station === 'cooking' || station === 'furnace';
  const batchWord = (station) => (station === 'furnace' ? 'smelting' : 'cooking');
  const batchTitle = (station) => (station === 'furnace' ? 'Smelting' : 'Cooking');
  function stationJobTime(station, recipe) {
    return Number(recipe?.time) || (station === 'furnace' ? SMELT_TIME_MS : COOK_TIME_MS);
  }
  function startCookJob(station, id, amount) {
    if (cookJob) {
      toast(`You are already ${batchWord(cookJob.station)}.`);
      return;
    }
    const recipe = recipeById(station, id);
    if (!recipe) return;
    const missing = missingMaterial(recipe);
    if (missing) {
      toast(`You need more materials: ${itemInfo[missing[0]][1]}.`);
      return;
    }
    const want = Math.floor(Number(amount));
    if (!(want >= 1)) {
      toast(`Choose how many to ${batchWord(station)}.`);
      return;
    }
    const count = Math.min(want, maxCraftable(recipe), 999);
    const time = stationJobTime(station, recipe);
    cookJob = { station, recipe: id, remaining: count, total: count, time, nextAt: Date.now() + time };
    const word = batchWord(station);
    toast(count < want ? `You can only ${word} ${count} ${recipe.name}.` : `Started ${word} ${recipe.name} ×${count}.`);
    if (shopDialog.open && interiorType === station) renderInterior();
  }
  function updateCookProgressUI(now) {
    if (!cookJob || !shopDialog.open || interiorType !== cookJob.station) return;
    const time = cookJob.time || stationJobTime(cookJob.station, null);
    const left = Math.max(0, cookJob.nextAt - now);
    const pct = Math.max(0, Math.min(1, 1 - left / time));
    const fill = document.getElementById('cook-fill');
    if (fill) fill.style.width = `${(pct * 100).toFixed(1)}%`;
    const timer = document.getElementById('cook-timer');
    if (timer) timer.textContent = left > 0 ? `Next one in ${(left / 1000).toFixed(1)}s` : 'Finishing…';
    const count = document.getElementById('cook-count');
    if (count) count.textContent = `${cookJob.total - cookJob.remaining} / ${cookJob.total}`;
  }
  function updateCooking(now) {
    if (!cookJob) return;
    if (serverOwnsProgress()) {
      updateCookProgressUI(now);
      return;
    }
    let changedStation = null;
    while (cookJob && now >= cookJob.nextAt) {
      const station = cookJob.station || 'cooking';
      const recipe = recipeById(station, cookJob.recipe);
      if (!recipe || !recipe.out) {
        cookJob = null;
        changedStation = station;
        break;
      }
      changedStation = station;
      const missing = missingMaterial(recipe);
      if (missing) {
        toast(`${batchTitle(station)} stopped: you need more ${itemInfo[missing[0]][1]}.`);
        cookJob = null;
        break;
      }
      for (const [it, n] of Object.entries(recipe.need)) state.inv[it] -= n;
      state.inv[recipe.out] = (state.inv[recipe.out] || 0) + 1;
      exp(recipe.skill, recipe.xp);
      worldAction('reward', `+1 ${itemInfo[recipe.out][1]}`);
      cookJob.remaining--;
      if (cookJob.remaining > 0) {
        cookJob.nextAt += cookJob.time || stationJobTime(station, recipe);
        toast(`${recipe.verb} +1 ${itemInfo[recipe.out][1]}. ${cookJob.total - cookJob.remaining} / ${cookJob.total} done.`);
      } else {
        toast(`${recipe.verb} +1 ${itemInfo[recipe.out][1]}. ${batchTitle(station)} finished.`);
        cookJob = null;
      }
      updateUI();
    }
    if (changedStation && shopDialog.open && interiorType === changedStation) renderInterior();
    updateCookProgressUI(now);
  }
  function applyServerCook(m) {
    cookPending = false;
    const station = m?.station === 'furnace' ? 'furnace' : 'cooking';
    const recipe = m && m.active ? recipeById(station, m.recipe) : null;
    if (recipe) {
      const time = Number(m.time) || stationJobTime(station, recipe);
      cookJob = {
        station,
        recipe: m.recipe,
        remaining: Math.max(1, Math.floor(Number(m.remaining) || 1)),
        total: Math.max(1, Math.floor(Number(m.total) || 1)),
        time,
        nextAt: Date.now() + Math.max(0, Number(m.nextIn) || 0),
      };
    } else {
      cookJob = null;
    }
    if (shopDialog.open && isBatchStation(interiorType)) renderInterior();
  }
  function craftRecipe(station, id, count = 1) {
    const recipe = recipeById(station, id);
    if (!recipe) return;
    if (isBatchStation(station)) {
      if (serverOwnsProgress()) {
        if (cookJob || cookPending) {
          toast(cookJob ? `You are already ${batchWord(cookJob.station)}.` : 'You are already busy.');
          return;
        }
        const missing = missingMaterial(recipe);
        if (missing) {
          toast(`You need more materials: ${itemInfo[missing[0]][1]}.`);
          return;
        }
        let qty = Math.floor(Number(count) || 1);
        if (!(qty >= 1)) qty = 1;
        qty = Math.min(qty, maxCraftable(recipe), 999);
        cookPending = true;
        EmberWorld.craft(station, id, qty);
        if (shopDialog.open && interiorType === station) renderInterior();
        return;
      }
      startCookJob(station, id, count);
      return;
    }
    if (serverOwnsProgress()) {
      EmberWorld.craft(station, id);
      return;
    }
    if (recipe.weapon && state.weapons.includes(recipe.weapon)) {
      toast(`You already own the ${weaponInfo[recipe.weapon].name}.`);
      return;
    }
    if (recipe.armor && state.armors.includes(recipe.armor)) {
      toast(`You already own ${ARMORS[recipe.armor].name}.`);
      return;
    }
    for (const [it, n] of Object.entries(recipe.need)) {
      if ((state.inv[it] || 0) < n) {
        toast(`You need more materials: ${itemInfo[it][1]}.`);
        return;
      }
    }
    for (const [it, n] of Object.entries(recipe.need)) state.inv[it] -= n;
    if (recipe.out) state.inv[recipe.out] = (state.inv[recipe.out] || 0) + 1;
    if (recipe.weapon) {
      state.weapons.push(recipe.weapon);
      state.weapon = recipe.weapon;
      EmberWorld.weapon(recipe.weapon);
    }
    if (recipe.armor) {
      state.armors.push(recipe.armor);
      state.armor = recipe.armor;
      if (online()) EmberWorld.appearance(state.hairStyle, state.hairColor, state.beardStyle, state.armor);
    }
    exp(recipe.skill, recipe.xp);
    worldAction('reward', recipe.out ? `+1 ${itemInfo[recipe.out][1]}` : recipe.name);
    toast(recipe.verb + (recipe.out ? ` +1 ${itemInfo[recipe.out][1]}.` : ` Equipped ${recipe.name}.`));
    target = null;
    updateUI();
    if (shopDialog.open && interiorType) renderInterior();
  }
  function renderInterior() {
    const station = interiorType === 'armor' ? 'anvil' : interiorType;
    if (EmberWorldState.RECIPES && EmberWorldState.RECIPES[station]) {
      const list = EmberWorldState.RECIPES[station];
      const isBatch = isBatchStation(station);
      const info = {
        furnace: [
          'THE VILLAGE SMITHY',
          'Furnace',
          `Smelt ore into ingots. Copper and tin make bronze ingots. Iron ore and coal make iron or steel ingots. Silver ore makes silver ingots. Choose an amount and press Make. Each ingot takes ${(SMELT_TIME_MS / 1000).toFixed(1)} seconds to smelt.`,
        ],
        anvil: [
          'THE VILLAGE FORGE',
          'Forge',
          'Forge smelted ingots into swords and armor. Leather armor uses two oak logs. Forged gear equips right away.',
        ],
        cooking: [
          'THE VILLAGE HEARTH',
          'Cooking range',
          `Cook raw fish into filling meals. Each fish needs one oak log for the fire. Choose an amount and press Make. Each item takes ${(COOK_TIME_MS / 1000).toFixed(1)} seconds to cook.`,
        ],
      }[station];
      $('#shop-eyebrow').textContent = info[0];
      $('#shop-title').textContent = info[1];
      $('#shop-sub').textContent = info[2];
      const job = isBatch && cookJob && cookJob.station === station ? cookJob : null;
      const busy = Boolean(job) || (isBatch && cookPending);
      const jobRecipe = job ? list.find((r) => r.id === job.recipe) : null;
      const jobNow = Date.now();
      const jobTime = job ? job.time || stationJobTime(station, jobRecipe) : stationJobTime(station, null);
      const jobPct = job ? Math.max(0, Math.min(1, 1 - Math.max(0, job.nextAt - jobNow) / jobTime)) : 0;
      const status =
        job && jobRecipe
          ? `<div class="cook-job"><div class="cook-job-head"><span>🔥 ${batchTitle(station)} ${itemInfo[jobRecipe.out]?.[1] || jobRecipe.name}…</span><b id="cook-count">${job.total - job.remaining} / ${job.total}</b></div><div class="cook-bar"><div id="cook-fill" style="width:${(jobPct * 100).toFixed(1)}%"></div></div><div class="cook-timer" id="cook-timer">Next one in ${(Math.max(0, job.nextAt - jobNow) / 1000).toFixed(1)}s</div></div>`
          : isBatch && cookPending
            ? `<div class="cook-job"><div class="cook-job-head"><span>🔥 Starting ${batchWord(station)}…</span></div></div>`
            : '';
      const rows = list
        .map((r) => {
          const need = Object.entries(r.need)
            .map(([it, n]) => `${itemInfo[it][0]} ${n} ${itemInfo[it][1]} (${state.inv[it] || 0})`)
            .join(' + ');
          const owned =
            (r.weapon && state.weapons.includes(r.weapon)) || (r.armor && state.armors.includes(r.armor));
          const can = !owned && Object.entries(r.need).every(([it, n]) => (state.inv[it] || 0) >= n);
          const gain = r.out ? `+1 ${itemInfo[r.out][1]}` : r.name;
          const max = maxCraftable(r);
          let action;
          if (isBatch) {
            const label = job && job.recipe === r.id ? `${batchTitle(station)}…` : busy ? 'Busy' : 'Make';
            const inputVerb = station === 'furnace' ? 'smelt' : 'cook';
            action = `<div class="cook-controls"><input class="cook-qty" type="number" min="1" max="${Math.max(1, max)}" step="1" value="1" inputmode="numeric" data-cookqty="${r.id}" aria-label="Amount of ${r.name} to ${inputVerb}" ${busy || max < 1 ? 'disabled' : ''}><button data-craft="${station}:${r.id}" ${can && !busy ? '' : 'disabled'}>${label}</button></div>`;
          } else {
            action = `<button data-craft="${station}:${r.id}" ${can ? '' : 'disabled'}>${owned ? 'Owned' : 'Make'}</button>`;
          }
          return `<div class="shop"><span>${r.icon} ${r.name}<small>${need} · ${gain} · +${r.xp} ${skillNames[r.skill]} XP${owned ? ' · Owned' : ''}</small></span>${action}</div>`;
        })
        .join('');
      const ingots = ['bronze_bar', 'iron_bar', 'steel_bar', 'silver_bar']
        .map((id) => `${itemInfo[id][0]} ${state.inv[id] || 0} ${itemInfo[id][1].toLowerCase()}`)
        .join(' · ');
      const footer =
        station === 'cooking'
          ? `<p class="subtext">You have 🍽️ ${state.inv.cooked_fish || 0} cooked fish and 🥘 ${state.inv.cooked_trout || 0} cooked trout. Cooking keeps going if you close this window. Sell cooked food at the Sell shop.</p>`
          : station === 'furnace'
            ? `<p class="subtext">Your ingots: ${ingots}. Smelt ore into ingots here, then forge gear at the anvil. Smelting keeps going if you close this window. Sell extra ingots at the Sell shop.</p>`
            : `<p class="subtext">Your ingots: ${ingots}. Smelt ore into ingots at the furnace, then forge gear here. Sell extra ingots at the Sell shop.</p>`;
      $('#shop-body').innerHTML = `<div class="section-label">RECIPES</div>${status}${rows}<div class="divider"></div>${footer}`;
      return;
    }
    if (interiorType === 'tools') {
      $('#shop-eyebrow').textContent = 'INSIDE THE TOOL SHED';
      $('#shop-title').textContent = 'Oak & Ore Tools';
      $('#shop-sub').textContent =
        'Axes for woodcutting and pickaxes for mining. Better tools finish each resource in fewer swings. Buying a tool equips it right away.';
      const toolRows = (kind) => {
        const table = kind === 'axe' ? AXES : PICKAXES;
        const ownedList = kind === 'axe' ? state.axes : state.pickaxes;
        return Object.entries(table)
          .filter(([id]) => id !== 'training')
          .map(([id, t]) => {
            const owned = ownedList.includes(id);
            return `<div class="shop"><span>${t.icon} ${t.name}<small>Power ${t.power} · ${t.desc}${owned ? ' · Owned' : ''}</small></span><button data-buytool="${kind}:${id}" ${owned ? 'disabled' : ''}>${owned ? 'Owned' : `Buy · ◈ ${t.price}`}</button></div>`;
          })
          .join('');
      };
      $('#shop-body').innerHTML =
        `<div class="section-label">AXES · WOODCUTTING</div>${toolRows('axe')}<div class="divider"></div><div class="section-label">PICKAXES · MINING</div>${toolRows('pickaxe')}<div class="divider"></div><p class="subtext">You start with a worn axe and a worn pickaxe. Each tree and rock needs a set amount of work, and every swing adds your tool's power. Better tools mean fewer swings and faster XP. Fishing rods are sold at the fishing shop beside the pond.</p>`;
    } else if (interiorType === 'fishing') {
      $('#shop-eyebrow').textContent = 'INSIDE THE FISHING SHOP';
      $('#shop-title').textContent = 'Reed & River Tackle';
      $('#shop-sub').textContent =
        'Rods for the pond and the deep pool. A sturdy rod is needed to fish the deep pool, where silver trout bite. Buying a rod equips it right away.';
      const rodRows = Object.entries(RODS)
        .filter(([id]) => id !== 'training')
        .map(([id, t]) => {
          const owned = state.rods.includes(id);
          return `<div class="shop"><span>${t.icon} ${t.name}<small>Power ${t.power} · ${t.desc}${owned ? ' · Owned' : ''}</small></span><button data-buytool="rod:${id}" ${owned ? 'disabled' : ''}>${owned ? 'Owned' : `Buy · ◈ ${t.price}`}</button></div>`;
        })
        .join('');
      $('#shop-body').innerHTML =
        `<div class="section-label">FISHING RODS</div>${rodRows}<div class="divider"></div><p class="subtext">Your rod: ${(RODS[state.rod] || RODS.training).icon} ${(RODS[state.rod] || RODS.training).name} (power ${(RODS[state.rod] || RODS.training).power}). Click a spot once to cast; your line stays out and catches fish until the spot moves or you walk away. Spots move around the pond and deep pool every few seconds. Better rods catch fish faster. The deep pool lies south-east of the village and holds silver trout, worth more coins and XP than fresh fish.</p>`;
    } else if (interiorType === 'food') {
      $('#shop-eyebrow').textContent = 'INSIDE THE FOOD SHOP';
      $('#shop-title').textContent = 'Hearth & Harvest';
      $('#shop-sub').textContent = 'Hot food and potions. Eat here or use provisions from your Bag.';
      const buy = Object.entries(foodInfo)
        .filter(([, f]) => f.price > 0)
        .map(
          ([id, f]) =>
            `<div class="shop"><span>${itemInfo[id][0]} ${itemInfo[id][1]}<small>Restores ${f.heal} health · Owned: ${state.inv[id] || 0}</small></span><button data-buyfood="${id}">Buy · ◈ ${f.price}</button></div>`,
        )
        .join('');
      const eat = [['potion', 40], ...Object.entries(foodInfo).map(([id, f]) => [id, f.heal])]
        .filter(([id]) => (state.inv[id] || 0) > 0)
        .map(
          ([id, heal]) =>
            `<div class="shop"><span>${itemInfo[id][0]} ${itemInfo[id][1]}<small>Owned: ${state.inv[id]} · Restores ${heal} health</small></span><button data-eat="${id}">Use</button></div>`,
        )
        .join('');
      $('#shop-body').innerHTML =
        `<div class="section-label">FOR SALE</div>${buy}<div class="shop"><span>🧪 Health potion<small>Restores 40 health · Owned: ${state.inv.potion || 0}</small></span><button data-buyfood="potion">Buy · ◈ 25</button></div><div class="divider"></div><div class="section-label">YOUR PROVISIONS</div>${eat || '<p class="subtext">You have no food yet.</p>'}`;
    } else {
      $('#shop-eyebrow').textContent = 'INSIDE THE SELL SHOP';
      $('#shop-title').textContent = 'Oakmeadow Exchange';
      $('#shop-sub').textContent = 'Sell logs, ore, and fish for coins.';
      const goods = Object.entries(sellPrices)
        .map(([id, price]) => {
          const n = state.inv[id] || 0;
          return `<div class="shop"><span>${itemInfo[id][0]} ${itemInfo[id][1]}<small>Owned: ${n}</small></span><button data-sellitem="${id}" ${n ? '' : 'disabled'}>Sell · ◈ ${price}</button></div>`;
        })
        .join('');
      $('#shop-body').innerHTML =
        `<div class="section-label">RESOURCES</div>${goods}<div class="divider"></div><p class="subtext">Gather wood, ore, fish, and mine finds, then come back to sell them.</p>`;
    }
  }
  function openInterior(type) {
    interiorType = type;
    shopDialog.dataset.theme = type;
    renderInterior();
    if (!shopDialog.open) shopDialog.showModal();
  }
  function enterBuilding(b) {
    if (b.type === 'barber') openBarber();
    else openInterior(b.type);
  }
  function checkBuildingEntry() {
    if (state.area !== AREA_OVERWORLD) return;
    const b = entranceAt(state.x, state.y);
    if (!b) {
      lastFrontKey = null;
      entryPrimed = true;
      return;
    }
    const key = b.type + ':' + state.x + ':' + state.y;
    if (!entryPrimed) {
      entryPrimed = true;
      lastFrontKey = key;
      return;
    }
    if (lastFrontKey === key || path.length) return;
    if (Math.abs(visual.x - state.x) + Math.abs(visual.y - state.y) > 0.2) return;
    if (document.querySelector('dialog[open]')) return;
    lastFrontKey = key;
    enterBuilding(b);
  }
  function combatResult(e, damage, killed, spellId) {
    const cfg = ENEMY_TYPES[e.type] || ENEMY_TYPES.slime;
    burst(spellId ? 'magic' : 'combat', e.x, e.y, '−' + damage, !spellId);
    if (spellId) {
      exp('magic', 8);
      state.progress.magic = (state.progress.magic || 0) + 1;
    } else exp('combat', cfg.xp);
    if (killed) {
      state.kills++;
      state.progress[e.type] = (state.progress[e.type] || 0) + 1;
      state.coins += cfg.coins;
      toast(`${cfg.name} defeated! +${cfg.coins} coins`);
      target = null;
    } else {
      const hit = Math.max(1, cfg.hit - (ARMORS[state.armor]?.reduce || 0));
      state.hp = Math.max(0, state.hp - hit);
      exp('health', hit);
      showPlayerHealth();
      toast(`You strike the ${cfg.name.toLowerCase()}! −${hit} health`);
      if (state.hp === 0) {
        state.hp = maxHealthFor(state.xp.health);
        state.area = AREA_OVERWORLD;
        state.x = 9;
        state.y = 13;
        visual.x = 9;
        visual.y = 13;
        path = [];
        target = null;
        endGather();
        state.coins = Math.max(0, state.coins - 10);
        toast('You fainted and woke up in Oakmeadow.');
      }
    }
    updateUI();
  }
  function attack(e, now) {
    const t = gameNow();
    if (e.deadUntil > t) return;
    if (e.type === 'warden' && !behindGate()) {
      toast('The Deep Warden waits beyond the sealed gate.');
      return;
    }
    if (now - actionTick < 750) return;
    actionTick = now;
    const damage = 14 + level(state.xp.combat) * 2 + weaponInfo[state.weapon].bonus;
    if (online()) {
      EmberWorld.attack(e.id, damage);
      return;
    }
    e.hp = Math.max(0, e.hp - damage);
    const killed = e.hp <= 0;
    if (killed) e.deadUntil = t + (ENEMY_TYPES[e.type] || ENEMY_TYPES.slime).respawn;
    e.hitAt = t;
    combatResult(e, damage, killed);
  }
  const nearestEnemy = (range) => {
    const t = gameNow();
    let best = null,
      bd = Infinity;
    for (const e of enemies) {
      if (e.area !== state.area || e.deadUntil > t) continue;
      const d = distance(state, e);
      if (d <= range && d < bd) {
        bd = d;
        best = e;
      }
    }
    return best;
  };
  function showCast(m, self) {
    const spell = SPELLS[m.spell];
    if (!spell) return;
    effects.push({
      kind: 'cast',
      spell: m.spell,
      color: spell.color,
      x: m.x,
      y: m.y,
      tx: m.tx ?? m.x,
      ty: m.ty ?? m.y,
      at: Date.now(),
      life: 560,
      label: '',
    });
    if (self) activeAction = { kind: 'magic', spell: m.spell, at: Date.now() };
  }
  function castSpell(id, chosen = null) {
    const spell = SPELLS[id],
      now = Date.now(),
      t = gameNow();
    if (!spell || now - lastCastAt < 250) return;
    if (spell.heal && chosen) {
      target = null;
      path = [];
      toast(`${spell.name} can only heal you.`);
      return;
    }
    if (state.mp < spell.mana) {
      toast(`Need ${spell.mana} mana for ${spell.name}.`);
      return;
    }
    let e = spell.heal ? null : chosen && chosen.deadUntil <= t ? chosen : nearestEnemy(spell.range);
    if (!spell.heal && e && e.type === 'warden' && !behindGate()) {
      toast('The Deep Warden waits beyond the sealed gate.');
      return;
    }
    if (!spell.heal && (!e || distance(state, e) > spell.range)) {
      toast(`${spell.name} reaches ${spell.range} tiles — move closer or aim at a creature.`);
      return;
    }
    lastCastAt = now;
    activeAction = { kind: 'magic', spell: id, at: now };
    const lvl = level(state.xp.magic);
    if (serverOwnsProgress()) {
      EmberWorld.cast(id, e ? e.id : null, lvl);
      return;
    }
    state.mp = Math.max(0, state.mp - spell.mana);
    if (online()) {
      EmberWorld.cast(id, e ? e.id : null, lvl);
      updateUI();
      return;
    }
    showCast({ spell: id, x: state.x, y: state.y, tx: e ? e.x : state.x, ty: e ? e.y : state.y }, true);
    if (spell.heal) {
      state.hp = Math.min(maxHealthFor(state.xp.health), state.hp + spell.heal);
      exp('magic', 8);
      state.progress.magic = (state.progress.magic || 0) + 1;
      toast(`${spell.name} restored ${spell.heal} health.`);
      updateUI();
    } else {
      const dmg = spell.damage + (lvl - 1) * 2;
      e.hp = Math.max(0, e.hp - dmg);
      const killed = e.hp <= 0;
      if (killed) e.deadUntil = t + (ENEMY_TYPES[e.type] || ENEMY_TYPES.slime).respawn;
      e.hitAt = t;
      combatResult(e, dmg, killed, id);
    }
  }
  function spellReach(t) {
    return t && isEnemy(t) && state.armed ? SPELLS[state.spell].range || 5 : 1;
  }
  function setArea(area, x, y, message = '') {
    if (followingPlayerId) stopFollowing();
    state.area = area;
    state.x = x;
    state.y = y;
    visual.x = x;
    visual.y = y;
    path = [];
    target = null;
    endGather();
    keys.clear();
    hover = null;
    hoverDog = null;
    hoverPeer = null;
    hoverDoor = null;
    activeAction = null;
    entryPrimed = false;
    lastFrontKey = null;
    lastSentX = x;
    lastSentY = y;
    lastSentAt = Date.now();
    if (online()) EmberWorld.move(x, y, area);
    save();
    updateUI();
    if (message) toast(message);
  }
  function enterCave() {
    setArea(AREA_MINE, CAVE_ENTRY.x, CAVE_ENTRY.y, 'Entered the Deep Mine.');
  }
  function leaveCave() {
    setArea(AREA_OVERWORLD, OVERWORLD_EXIT.x, OVERWORLD_EXIT.y, 'Back in Oakmeadow.');
  }
  function clickWorld(ev) {
    if (authLocked) return;
    endGather();
    hover = null;
    hoverDog = null;
    hoverConure = false;
    hoverPeer = null;
    hoverDoor = null;
    const pos = canvasPos(ev),
      scale = dpr * mapZoom(),
      tile = at(pos.x / scale, pos.y / scale, camera());
    if (tile.x < 0 || tile.y < 0 || tile.x >= W || tile.y >= H) return;
    effects.push({ kind: 'click', x: tile.x, y: tile.y, label: '', at: Date.now(), life: 520 });
    if (effects.length > 45) effects.shift();
    const door = doorAt(tile.x, tile.y);
    if (door) {
      target = door;
      path = route(state, door, 1);
      if (!path.length) {
        if (distance(state, door) <= 1) doTarget(Date.now());
        else toast('That way is blocked.');
      }
      return;
    }
    if (state.area === AREA_MINE && isGateTile(tile.x, tile.y) && !gateOpen()) {
      target = null;
      path = route(state, { x: tile.x, y: MINE_GATE.y - 1 });
      toast('The old mine gate is sealed. Finish The Sealed Deep for the trader to open it.');
      return;
    }
    const peer = peerAtTile(tile.x, tile.y);
    if (peer) {
      if (followingPlayerId === peer.id) stopFollowing(true);
      else {
        followingPlayerId = peer.id;
        followingPlayerName = peer.name;
        target = null;
        path = [];
        toast(`Following ${peer.name}. Tap them or another map tile to stop.`);
      }
      return;
    }
    if (followingPlayerId) stopFollowing(true);
    const dog = state.area === AREA_OVERWORLD ? dogs.find((d) => d.x === tile.x && d.y === tile.y) : null;
    if (dog) {
      target = dog;
      path = route(state, dog, 1);
      if (!path.length) {
        if (distance(state, dog) <= 1) doTarget(Date.now());
        else toast('That way is blocked.');
      }
      return;
    }
    if (state.area === AREA_OVERWORLD && conure.x === tile.x && conure.y === tile.y) {
      target = null;
      if (distance(state, conure) <= 2.5) screechConure(true);
      else {
        path = route(state, conure, 2);
        if (!path.length) screechConure(true);
      }
      return;
    }
    const clickedEntrance = state.area === AREA_OVERWORLD ? entranceAt(tile.x, tile.y) : null,
      bld = state.area === AREA_OVERWORLD ? buildingAtTile(tile.x, tile.y) || clickedEntrance : null;
    if (bld) {
      target = null;
      if (clickedEntrance === bld && state.x === tile.x && state.y === tile.y) {
        enterBuilding(bld);
        return;
      }
      const dest =
        clickedEntrance && clickedEntrance === bld
          ? tile
          : buildingFronts(bld).sort((a, b) => distance(state, a) - distance(state, b))[0];
      path = route(state, dest);
      if (!path.length) {
        if (state.x === dest.x && state.y === dest.y) enterBuilding(bld);
        else toast('That way is blocked.');
      }
      return;
    }
    const obj = objects.find((o) => o.area === state.area && o.x === tile.x && o.y === tile.y),
      enemy = enemies.find((e) => e.area === state.area && e.x === tile.x && e.y === tile.y && e.deadUntil < gameNow());
    target = obj || enemy || null;
    if (target && isEnemy(target) && state.armed && SPELLS[state.spell].heal) {
      target = null;
      path = [];
      toast('Mend can only heal you.');
      return;
    }
    if (target && target.type === 'warden' && !gateOpen()) {
      target = null;
      path = route(state, { x: MINE_GATE.x, y: MINE_GATE.y - 1 });
      toast('The Deep Warden waits beyond the sealed gate. Finish The Sealed Deep to open it.');
      return;
    }
    const reach = spellReach(target);
    path = route(state, tile, target ? reach : 0);
    if (target && !path.length && distance(state, target) <= reach) doTarget(Date.now());
    else if (!path.length) toast('That way is blocked.');
  }
  function doTarget(now) {
    if (!target) return;
    if (target === caveEntrance) {
      enterCave();
      return;
    }
    if (target === caveExit) {
      leaveCave();
      return;
    }
    if (dogs.includes(target)) barkDog(target);
    else if (isObject(target)) interact(target, now);
    else if (state.armed) castSpell(state.spell, target);
    else attack(target, now);
  }
  canvas.addEventListener('click', clickWorld);
  canvas.addEventListener('pointermove', (ev) => {
    if (ev.pointerType && ev.pointerType !== 'mouse') {
      hover = null;
      hoverDog = null;
      hoverConure = false;
      hoverPeer = null;
      hoverDoor = null;
      return;
    }
    const pos = canvasPos(ev),
      scale = dpr * mapZoom(),
      tile = at(pos.x / scale, pos.y / scale, camera());
    hoverPeer = peerAtTile(tile.x, tile.y) || null;
    hoverDoor = null;
    if (hoverPeer) {
      hover = null;
      hoverDog = null;
      hoverConure = false;
      return;
    }
    hoverDoor = doorAt(tile.x, tile.y);
    if (hoverDoor) {
      hover = null;
      hoverDog = null;
      hoverConure = false;
      return;
    }
    hoverDog = state.area === AREA_OVERWORLD ? dogs.find((d) => d.x === tile.x && d.y === tile.y) || null : null;
    hoverConure = state.area === AREA_OVERWORLD && tile.x === conure.x && tile.y === conure.y;
    hover = hoverDog || hoverConure
      ? null
      : objects.find((o) => o.area === state.area && o.x === tile.x && o.y === tile.y) ||
        enemies.find((e) => e.area === state.area && e.x === tile.x && e.y === tile.y && e.deadUntil < gameNow()) ||
        null;
  });
  canvas.addEventListener('pointerleave', () => {
    hover = null;
    hoverDog = null;
    hoverConure = false;
    hoverPeer = null;
    hoverDoor = null;
  });
  window.addEventListener('keydown', (e) => {
    if (authLocked || e.target?.tagName === 'INPUT' || $('#name-dialog').open || $('#auth-dialog').open) return;
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
      e.preventDefault();
      keys.add(k);
      path = [];
      target = null;
      endGather();
    } else if (['1', '2', '3'].includes(k)) {
      const id = SPELL_KEYS[Number(k) - 1];
      castSpell(id, SPELLS[id].heal ? null : nearestEnemy(SPELLS[id].range || 6));
    } else if (k === 'q') {
      if (SPELLS[state.spell].heal) {
        state.armed = false;
        syncLoadout();
        toast(`${SPELLS[state.spell].name} can only be cast.`);
        renderPanel();
        save();
      } else {
        state.armed = !state.armed;
        syncLoadout();
        toast(state.armed ? `${SPELLS[state.spell].name} armed.` : 'Sword & tool mode.');
        renderPanel();
        save();
      }
    } else if (k === 'h') {
      if (serverOwnsProgress()) {
        EmberWorld.use('potion');
      } else if (state.inv.potion && state.hp < maxHealthFor(state.xp.health)) {
        state.inv.potion--;
        state.hp = Math.min(maxHealthFor(state.xp.health), state.hp + 40);
        worldAction('heal', '+40 HP');
        toast('Health restored.');
        updateUI();
      }
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  document.querySelectorAll('[data-move]').forEach((b) => {
    const k = { up: 'w', left: 'a', down: 's', right: 'd' }[b.dataset.move];
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      keys.add(k);
      path = [];
      target = null;
      endGather();
      hover = null;
      hoverDog = null;
      b.setPointerCapture(e.pointerId);
    });
    b.addEventListener('pointerup', () => keys.delete(k));
    b.addEventListener('pointercancel', () => keys.delete(k));
  });
  document.querySelectorAll('[data-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      tab = b.dataset.tab;
      document.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('active', x === b));
      renderPanel();
    }),
  );
  $('#panel-content').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (authLocked || !b) return;
    if (b.dataset.eat) {
      useProvision(b.dataset.eat);
      return;
    }
    if (b.dataset.claim) {
      if (serverOwnsProgress()) {
        EmberWorld.claim(b.dataset.claim);
        return;
      }
      const q = quests.find((q) => q.id === b.dataset.claim);
      if (q && !state.claimed.includes(q.id) && (state.progress[q.id] || 0) >= q.need) {
        state.claimed.push(q.id);
        state.coins += q.reward;
        worldAction('reward', `+${q.reward} coins`);
        toast(
          q.id === MINE_GATE.quest
            ? `Quest complete! The trader unlocks the old mine gate. +${q.reward} coins`
            : `Quest complete! +${q.reward} coins`,
        );
        updateUI();
      }
    } else if (b.dataset.arm) {
      const id = b.dataset.arm;
      if (!SPELLS[id] || SPELLS[id].heal) {
        if (SPELLS[id]) toast(`${SPELLS[id].name} can only be cast.`);
        return;
      }
      state.spell = id;
      state.armed = true;
      syncLoadout();
      toast(`${SPELLS[id].name} armed — click a monster to cast.`);
      renderPanel();
      save();
    } else if (b.dataset.cast) {
      const id = b.dataset.cast;
      castSpell(id, SPELLS[id].heal ? null : nearestEnemy(SPELLS[id].range || 6));
    } else if (b.dataset.melee) {
      state.armed = false;
      syncLoadout();
      toast('Sword & tool mode.');
      renderPanel();
      save();
    } else if (b.dataset.equip) {
      const id = b.dataset.equip;
      if (state.weapons.includes(id)) {
        state.weapon = id;
        EmberWorld.weapon(id);
        toast(`Equipped ${weaponInfo[id].name}.`);
        renderPanel();
        save();
      }
    } else if (b.dataset.equiptool) {
      const [kind, id] = b.dataset.equiptool.split(':');
      if (equipTool(kind, id)) {
        renderPanel();
        save();
      }
    } else if (b.dataset.equiparmor) {
      const id = b.dataset.equiparmor;
      if (state.armors.includes(id) && ARMORS[id]) {
        state.armor = id;
        if (online()) EmberWorld.appearance(state.hairStyle, state.hairColor, state.beardStyle, state.armor);
        toast(`Equipped ${ARMORS[id].name}.`);
        renderPanel();
        save();
      }
    } else if (b.dataset.hairstyle) {
      const id = b.dataset.hairstyle;
      if (HAIR_STYLES[id]) {
        state.hairStyle = id;
        if (online()) EmberWorld.appearance(state.hairStyle, state.hairColor, state.beardStyle, state.armor);
        toast(`${HAIR_STYLES[id]} hair selected.`);
        renderPanel();
        save();
      }
    } else if (b.dataset.haircolor) {
      const id = b.dataset.haircolor;
      if (HAIR_COLORS[id]) {
        state.hairColor = id;
        if (online()) EmberWorld.appearance(state.hairStyle, state.hairColor, state.beardStyle, state.armor);
        toast(`${HAIR_COLORS[id].name} hair selected.`);
        renderPanel();
        save();
      }
    }
    $('#coins').textContent = state.coins;
    const maxHp = maxHealthFor(state.xp.health);
    $('#health-text').textContent = `${state.hp} / ${maxHp}`;
    $('#health-bar').style.width = (state.hp / maxHp) * 100 + '%';
  });
  $('#reset-button').addEventListener('click', () => {
    if (confirm('Start a new adventure? This erases your saved progress.')) {
      if (serverOwnsProgress()) {
        EmberWorld.resetProgress();
        return;
      }
      state = initial();
      snapVisual();
      effects.length = 0;
      localStorage.removeItem(localSaveKey());
      updateUI();
      toast('A new adventure begins.');
    }
  });
  // ── Canvas rendering and effects ────────────────────────────────────────────
  const help = $('#help'),
    nameDialog = $('#name-dialog');
  $('#help-button').onclick = () => help.showModal();
  $('#close-help').onclick = () => help.close();
  $('#start-button').onclick = () => help.close();
  nameDialog.addEventListener('cancel', (e) => e.preventDefault());
  $('#name-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const clean = $('#name-entry')
      .value.replace(/[^a-zA-Z0-9 _-]/g, '')
      .trim()
      .slice(0, 18);
    if (!clean) {
      $('#name-error').textContent = 'Please type a name using letters, numbers, spaces, _ or -.';
      return;
    }
    $('#name-entry').value = clean;
    EmberWorld.name = clean;
    save();
    localStorage.setItem('embervale.welcomed', '1');
    nameDialog.close();
    help.showModal();
  });
  // Edge arrows show area exits. A name means the exit leads there; null means no road.
  const AREA_EXITS = { north: null, east: null, south: null, west: null };
  function drawAreaArrows(cam) {
    const arrows = [
      { dir: 'west', axis: 'x', pos: -cam.x, arrow: '←' },
      { dir: 'east', axis: 'x', pos: W * T - cam.x, arrow: '→' },
      { dir: 'north', axis: 'y', pos: -cam.y, arrow: '↑' },
      { dir: 'south', axis: 'y', pos: H * T - cam.y, arrow: '↓' },
    ];
    for (const a of arrows) {
      const to = AREA_EXITS[a.dir];
      let bx = cw / 2,
        by = ch / 2;
      if (a.axis === 'x') {
        if (a.pos < -40 || a.pos > cw + 40) continue;
        bx = Math.max(46, Math.min(cw - 46, a.dir === 'west' ? a.pos + 50 : a.pos - 50));
      } else {
        if (a.pos < -40 || a.pos > ch + 40) continue;
        by = Math.max(26, Math.min(ch - 26, a.dir === 'north' ? a.pos + 50 : a.pos - 50));
      }
      const label = `${a.arrow} ${to || 'No path'}`;
      ctx.save();
      ctx.font = 'bold 10px DM Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const w = Math.max(64, ctx.measureText(label).width + 20);
      ctx.fillStyle = '#14221ee8';
      ctx.fillRect(bx - w / 2, by - 11, w, 22);
      ctx.strokeStyle = to ? '#d9b56c' : '#65766a';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - w / 2, by - 11, w, 22);
      ctx.fillStyle = to ? '#f6dfa0' : '#9dad9c';
      ctx.fillText(label, bx, by + 1);
      ctx.restore();
    }
  }
  function drawFishingLine(px, py, spot, cam, now) {
    const tx = spot.x * T - cam.x,
      ty = spot.y * T - cam.y,
      sx = px + 37,
      sy = py + 25,
      ex = tx + 24,
      ey = ty + 34 + (reducedMotion.matches ? 0 : Math.sin(now / 330) * 1.5);
    ctx.save();
    ctx.strokeStyle = 'rgba(220,244,238,.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo((sx + ex) / 2, Math.min(sy, ey) - 16, ex, ey);
    ctx.stroke();
    ctx.fillStyle = '#f2d36b';
    ctx.beginPath();
    ctx.arc(ex, ey, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(127,217,230,.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(ex, ey + 3, 6, 2.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  function render(now) {
    if (!cw || !ch) return;
    const cam = camera(),
      worldNow = gameNow();
    if (state.area === AREA_MINE) {
      ctx.fillStyle = '#10171a';
      ctx.fillRect(0, 0, cw, ch);
    }
    EmberArt.ground(ctx, cam, cw, ch, reducedMotion.matches ? 0 : now);
    // Stone doorsteps: step onto either square to enter a shop.
    if (state.area === AREA_OVERWORLD)
      for (const b of BUILDINGS)
        for (const t of buildingFronts(b)) {
          const x = t.x * T - cam.x,
            y = t.y * T - cam.y;
          if (x < -T || x > cw || y < -T || y > ch) continue;
          ctx.fillStyle = '#e2d2ae26';
          ctx.fillRect(x + 4, y + 10, T - 8, T - 18);
          ctx.strokeStyle = '#f0d48988';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 4.5, y + 10.5, T - 9, T - 19);
          const pulse = 0.65 + Math.sin(now / 320 + t.x) * 0.25;
          ctx.fillStyle = `rgba(244,213,138,${pulse})`;
          ctx.beginPath();
          ctx.moveTo(x + 24, y + 18);
          ctx.lineTo(x + 32, y + 28);
          ctx.lineTo(x + 27, y + 28);
          ctx.lineTo(x + 27, y + 36);
          ctx.lineTo(x + 21, y + 36);
          ctx.lineTo(x + 21, y + 28);
          ctx.lineTo(x + 16, y + 28);
          ctx.closePath();
          ctx.fill();
        }
    if (state.area === AREA_OVERWORLD)
      for (const b of BUILDINGS) {
        const bx = b.x * T - cam.x,
          by = b.y * T - cam.y;
        if (bx < -140 || bx > cw + 70 || by < -130 || by > ch + 70) continue;
        if (b.type === 'barber') EmberArt.barberShop(ctx, bx, by);
        else if (b.type === 'armor') EmberArt.armorShop(ctx, bx, by);
        else if (b.type === 'food') EmberArt.foodShop(ctx, bx, by);
        else if (b.type === 'tools') EmberArt.toolShop(ctx, bx, by);
        else if (b.type === 'fishing') EmberArt.fishingShop(ctx, bx, by);
        else EmberArt.sellShop(ctx, bx, by);
      }
    if (state.area === AREA_OVERWORLD) {
      // Bouncing gold marker above the barber shop so it is easy to spot.
      const barberX = 13 * T - cam.x,
        barberY = 10 * T - cam.y - 12 + (reducedMotion.matches ? 0 : Math.sin(now / 300) * 3);
      if (barberX > -40 && barberX < cw + 40 && barberY > -30 && barberY < ch + 30) {
        ctx.fillStyle = '#f4d58a';
        ctx.beginPath();
        ctx.moveTo(barberX, barberY + 10);
        ctx.lineTo(barberX - 8, barberY - 3);
        ctx.lineTo(barberX + 8, barberY - 3);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#14221eaa';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      const ex = (CAVE_ENTRANCE.x - 0.5) * T - cam.x - 24,
        ey = (CAVE_ENTRANCE.y - 2) * T - cam.y;
      if (ex > -120 && ex < cw + 20 && ey > -160 && ey < ch + 20)
        EmberArt.caveEntrance(ctx, ex, ey, now, hoverDoor === caveEntrance);
    } else {
      const ex = (CAVE_EXIT.x - 0.5) * T - cam.x,
        ey = (CAVE_EXIT.y - 2) * T - cam.y;
      if (ex > -120 && ex < cw + 20 && ey > -160 && ey < ch + 20)
        EmberArt.caveExit(ctx, ex, ey, now, hoverDoor === caveExit);
      const gx = MINE_GATE.x * T - cam.x,
        gy = MINE_GATE.y * T - cam.y;
      if (gx > -2 * T && gx < cw + T && gy > -T && gy < ch + T)
        EmberArt.mineGate(ctx, gx, gy, gateOpen(), now);
    }
    for (const o of objects) {
      if (o.area !== state.area || o.type === 'trader') continue;
      const x = o.x * T - cam.x,
        y = o.y * T - cam.y;
      if (x < -T || x > cw || y < -T || y > ch) continue;
      if (o.type === 'tree') {
        if (o.cool > worldNow) {
          EmberArt.stump(ctx, x, y);
          const fall = (worldNow - (o.cool - EmberWorldState.REGROW.tree)) / 550;
          if (fall >= 0 && fall < 1 && !reducedMotion.matches) {
            ctx.save();
            ctx.globalAlpha = 1 - fall * 0.6;
            ctx.translate(x + 24, y + 42);
            ctx.rotate(-fall * 1.45);
            EmberArt.tree(ctx, -24, -42, o.x * 31 + o.y, now);
            ctx.restore();
          }
        } else EmberArt.tree(ctx, x, y, o.x * 31 + o.y, now);
      } else if (o.type === 'rock') {
        if (o.cool > worldNow) EmberArt.depletedRock(ctx, x, y, now);
        else EmberArt.rock(ctx, x, y);
      } else if (MINE_ORES.includes(o.type)) {
        if (o.cool > worldNow) EmberArt.depletedOre(ctx, x, y, o.type, now);
        else EmberArt.oreRock(ctx, x, y, o.type);
      } else if (o.type === 'fish') EmberArt.fish(ctx, x, y, now);
      else if (o.type === 'deepfish') EmberArt.deepFish(ctx, x, y, now);
      else if (o.type === 'furnace') EmberArt.furnace(ctx, x, y, now);
      else if (o.type === 'anvil') EmberArt.anvil(ctx, x, y);
      else if (o.type === 'cooking') EmberArt.cookingRange(ctx, x, y, now);
      if (gather && gather.id === o.id && o.cool <= worldNow) {
        const bx = x + 9,
          by = y - 6;
        let pct = -1,
          barColor = '#e6c06e';
        if (gather.fishing && isFishingNode(o)) {
          const total = gather.catchMs || fishCatchMsFor(o);
          const remaining = Math.max(0, gather.nextCatch - Date.now());
          pct = Math.max(0, Math.min(1, 1 - remaining / Math.max(1, total)));
          barColor = '#7fd9e6';
        } else if (GATHER_WORK[o.type]) {
          const maxWork = GATHER_WORK[o.type];
          const remaining = o.work > 0 ? o.work : maxWork;
          pct = Math.max(0, Math.min(1, 1 - remaining / maxWork));
        }
        if (pct >= 0) {
          ctx.fillStyle = 'rgba(12,18,14,.85)';
          ctx.fillRect(bx - 1, by - 1, 32, 6);
          ctx.fillStyle = barColor;
          ctx.fillRect(bx, by, 30 * pct, 4);
        }
      }
    }
    if (state.area === AREA_OVERWORLD)
      for (const d of dogs) {
        const x = d.x * T - cam.x,
          y = d.y * T - cam.y;
        if (x < -T || x > cw || y < -T || y > ch) continue;
        EmberArt.dog(ctx, x, y, d.coat, now);
        ctx.fillStyle = '#f2dfad';
        ctx.font = 'bold 9px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.name, x + 24, y + 48);
        ctx.textAlign = 'start';
      }
    if (state.area === AREA_OVERWORLD) {
      const bx = conure.x * T - cam.x,
        by = conure.y * T - cam.y;
      if (!(bx < -T || bx > cw || by < -T || by > ch)) {
        EmberArt.conure(ctx, bx, by, now, now - conure.screechAt < 950);
        ctx.fillStyle = '#f2dfad';
        ctx.font = 'bold 9px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(conure.name, bx + 24, by + 49);
        ctx.textAlign = 'start';
      }
    }
    for (const e of enemies) {
      if (e.area !== state.area || e.deadUntil > worldNow) continue;
      const x = e.x * T - cam.x,
        y = e.y * T - cam.y;
      if (x > -T && x < cw && y > -T && y < ch) {
        EmberArt.monster(ctx, x, y, e, worldNow);
        ctx.fillStyle = '#e9d9b0';
        ctx.font = 'bold 9px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText((ENEMY_TYPES[e.type] || ENEMY_TYPES.slime).name, x + 24, y + 50);
        ctx.textAlign = 'start';
      }
    }
    for (const peer of EmberWorld.list()) {
      peer.visualX += (peer.x - peer.visualX) * 0.2;
      peer.visualY += (peer.y - peer.visualY) * 0.2;
      if ((peer.area || AREA_OVERWORLD) !== state.area) continue;
      const px = peer.visualX * T - cam.x,
        py = peer.visualY * T - cam.y;
      if (px < -T || px > cw || py < -T || py > ch) continue;
      ctx.fillStyle = '#b8e3df';
      ctx.font = 'bold 11px DM Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(peer.name, px + 24, py - 17);
      ctx.textAlign = 'start';
      const act = peerActions.get(peer.id),
        action = act && now - act.at < 700 ? act : null;
      if (act && now - act.at >= 700) peerActions.delete(peer.id);
      const peerSpot = peerFish.has(peer.id) ? findObject(peerFish.get(peer.id).nodeId) : null;
      EmberArt.person(ctx, px, py, false, now, {
        remote: true,
        moving: Math.abs(peer.visualX - peer.x) + Math.abs(peer.visualY - peer.y) > 0.03,
        fishing: Boolean(peerSpot),
        action,
        weapon: peer.weapon,
        hairStyle: peer.hairStyle,
        hairColor: (HAIR_COLORS[peer.hairColor] || HAIR_COLORS.brown).hex,
        beardStyle: peer.beardStyle,
        armor: peer.armor,
      });
      if (peerSpot && peerSpot.area === state.area) drawFishingLine(px, py, peerSpot, cam, now);
    }
    if (state.area === AREA_MINE) {
      const px = visual.x * T - cam.x + 24,
        py = visual.y * T - cam.y + 24;
      const dark = ctx.createRadialGradient(px, py, 58, px, py, Math.max(cw, ch) * 0.74);
      dark.addColorStop(0, 'rgba(4,7,10,0)');
      dark.addColorStop(0.42, 'rgba(4,7,10,.38)');
      dark.addColorStop(1, 'rgba(2,4,7,.9)');
      ctx.fillStyle = dark;
      ctx.fillRect(0, 0, cw, ch);
      const halo = ctx.createRadialGradient(px, py, 4, px, py, 130);
      halo.addColorStop(0, 'rgba(255,221,147,.2)');
      halo.addColorStop(1, 'rgba(255,221,147,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, cw, ch);
    }
    EmberArt.person(ctx, visual.x * T - cam.x, visual.y * T - cam.y, false, now, {
      moving: Math.abs(visual.x - state.x) + Math.abs(visual.y - state.y) > 0.03,
      fishing: Boolean(gather?.fishing),
      action: activeAction,
      weapon: state.weapon,
      hairStyle: state.hairStyle,
      hairColor: HAIR_COLORS[state.hairColor].hex,
      beardStyle: state.beardStyle,
      armor: state.armor,
    });
    if (gather?.fishing) {
      const spot = findObject(gather.id);
      if (spot && spot.area === state.area)
        drawFishingLine(visual.x * T - cam.x, visual.y * T - cam.y, spot, cam, now);
    }
    if (state.area === AREA_OVERWORLD) drawAreaArrows(cam);
    // Health bar above the player model after damage; it fades away after 6 seconds without damage.
    if (state.hp < maxHealthFor(state.xp.health) && state.hp > 0 && Date.now() - lastHurtAt < 6000) {
      const px = visual.x * T - cam.x + 24,
        py = visual.y * T - cam.y;
      const pct = Math.max(0, Math.min(1, state.hp / maxHealthFor(state.xp.health))),
        bw = 54,
        bx = px - bw / 2,
        by = py - 34;
      ctx.save();
      ctx.fillStyle = '#14221ee8';
      ctx.fillRect(bx - 5, by - 4, bw + 10, 22);
      ctx.strokeStyle = Date.now() - lastHurtAt < 400 ? '#ff8178' : '#d98f85cc';
      ctx.lineWidth = Date.now() - lastHurtAt < 400 ? 2 : 1;
      ctx.strokeRect(bx - 4.5, by - 3.5, bw + 9, 21);
      ctx.fillStyle = '#f5a39b';
      ctx.font = 'bold 10px DM Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`♥ ${Math.ceil(state.hp)} / ${maxHealthFor(state.xp.health)}`, px, by + 4);
      ctx.fillStyle = '#3b2424';
      ctx.fillRect(bx, by + 10, bw, 4);
      ctx.fillStyle = state.hp <= 30 ? '#e25858' : '#e88a6d';
      ctx.fillRect(bx, by + 10, bw * pct, 4);
      ctx.restore();
    }
    drawEffects(now, cam);
    // Hover hints are mouse-only and yield to active speech bubbles.
    if (hoverDog && !isTouch() && !speechBubbles.has('dog:' + hoverDog.id)) {
      const x = hoverDog.x * T - cam.x,
        y = hoverDog.y * T - cam.y,
        label = `Pet ${hoverDog.name}`;
      ctx.strokeStyle = '#f1d88d';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, T - 4, T - 4);
      ctx.font = 'bold 12px DM Sans, sans-serif';
      const width = ctx.measureText(label).width + 16;
      ctx.fillStyle = '#14221eec';
      ctx.fillRect(x + 24 - width / 2, y - 23, width, 20);
      ctx.fillStyle = '#f6e6b7';
      ctx.fillText(label, x + 32 - width / 2, y - 9);
    }
    if (hoverConure && !isTouch() && !speechBubbles.has('conure')) {
      const x = conure.x * T - cam.x,
        y = conure.y * T - cam.y,
        label = `Scare ${conure.name}`;
      ctx.strokeStyle = '#8fd67a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, T - 4, T - 4);
      ctx.font = 'bold 12px DM Sans, sans-serif';
      const width = ctx.measureText(label).width + 16;
      ctx.fillStyle = '#14221eec';
      ctx.fillRect(x + 24 - width / 2, y - 23, width, 20);
      ctx.fillStyle = '#f6e6b7';
      ctx.fillText(label, x + 32 - width / 2, y - 9);
    }
    if (hoverPeer && !isTouch()) {
      const x = hoverPeer.visualX * T - cam.x,
        y = hoverPeer.visualY * T - cam.y;
      const label =
        followingPlayerId === hoverPeer.id ? `Stop following ${hoverPeer.name}` : `Follow ${hoverPeer.name}`;
      ctx.strokeStyle = '#b8e3df';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, T - 4, T - 4);
      ctx.font = 'bold 12px DM Sans, sans-serif';
      const width = ctx.measureText(label).width + 16;
      ctx.fillStyle = '#14221eec';
      ctx.fillRect(x + 24 - width / 2, y - 23, width, 20);
      ctx.fillStyle = '#f6e6b7';
      ctx.fillText(label, x + 32 - width / 2, y - 9);
    }
    if (hoverDoor && !isTouch()) {
      const x = hoverDoor.x * T - cam.x,
        y = hoverDoor.y * T - cam.y,
        label = hoverDoor === caveEntrance ? 'Enter Deep Mine' : 'Leave Deep Mine';
      ctx.strokeStyle = '#f1d88d';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, T - 4, T - 4);
      ctx.font = 'bold 12px DM Sans, sans-serif';
      const width = ctx.measureText(label).width + 16,
        lx = Math.max(70, Math.min(cw - 70, x + 24));
      ctx.fillStyle = '#14221eec';
      ctx.fillRect(lx - width / 2, y - 23, width, 20);
      ctx.fillStyle = '#f6e6b7';
      ctx.fillText(label, lx - width / 2 + 8, y - 9);
    }
    if (hover && !isTouch()) {
      const x = hover.x * T - cam.x,
        y = hover.y * T - cam.y;
      ctx.strokeStyle = '#f1d88d';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, T - 4, T - 4);
      const label = isObject(hover)
        ? hover.cool > worldNow
          ? `${hover.type === 'tree' ? 'Tree' : hover.type === 'fish' ? 'Fishing spot' : hover.type === 'deepfish' ? 'Deep pool' : MINE_ORES.includes(hover.type) ? hover.type[0].toUpperCase() + hover.type.slice(1) : 'Ore'} ${hover.type === 'fish' || hover.type === 'deepfish' ? 'is available again' : 'regrows'} in ${Math.ceil((hover.cool - worldNow) / 1000)}s`
          : {
              tree: 'Chop oak',
              rock: 'Mine iron',
              copper: 'Mine copper',
              tin: 'Mine tin',
              coal: 'Mine coal',
              silver: 'Mine silver',
              gold: 'Mine gold',
              gem: 'Mine gem',
              fish: 'Fish',
              deepfish: 'Fish deep pool',
              furnace: 'Smelt at furnace',
              anvil: 'Use forge',
              cooking: 'Cook fish',
              trader: 'Trade',
              barber: 'Visit barber',
            }[hover.type]
        : state.armed
          ? `Cast ${SPELLS[state.spell].name}`
          : `Fight ${(ENEMY_TYPES[hover.type] || ENEMY_TYPES.slime).name}`;
      ctx.font = 'bold 12px DM Sans, sans-serif';
      const width = ctx.measureText(label).width + 16;
      ctx.fillStyle = '#14221eec';
      ctx.fillRect(x + 24 - width / 2, y - 23, width, 20);
      ctx.fillStyle = '#f6e6b7';
      ctx.fillText(label, x + 32 - width / 2, y - 9);
    }
    if (target) {
      const pulse = reducedMotion.matches ? 0 : Math.sin(now / 170) * 2;
      ctx.strokeStyle = '#efcf79';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(target.x * T - cam.x + 24, target.y * T - cam.y + 24, 21 + pulse, 0, 7);
      ctx.stroke();
    }
    drawSpeech(now, cam);
  }
  function drawEffects(now, cam) {
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i],
        p = (now - e.at) / e.life;
      if (p >= 1) {
        effects.splice(i, 1);
        continue;
      }
      const x = e.x * T + 24 - cam.x,
        y = e.y * T + 22 - cam.y;
      ctx.save();
      if (e.kind === 'xp') {
        ctx.globalAlpha = Math.min(1, (1 - p) * 1.8);
        const rise = p * 34;
        ctx.font = 'bold 15px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#192116ee';
        ctx.strokeText(e.label, x, y - 18 - rise);
        ctx.fillStyle = '#ffe59a';
        ctx.fillText(e.label, x, y - 18 - rise);
        ctx.textAlign = 'start';
        ctx.restore();
        continue;
      }
      ctx.globalAlpha = 1 - p;
      if (e.kind === 'combat') {
        ctx.strokeStyle = '#fff3c2';
        ctx.lineWidth = 4 * (1 - p) + 1;
        ctx.beginPath();
        ctx.arc(x, y, 6 + p * 25, -1.2, 0.7);
        ctx.stroke();
      } else if (e.kind === 'cast') {
        const fx = x,
          fy = y - 2,
          tx = e.tx * T + 24 - cam.x,
          ty = e.ty * T + 22 - cam.y;
        if (e.spell === 'mend') {
          ctx.strokeStyle = e.color;
          ctx.lineWidth = 2.5 * (1 - p) + 0.5;
          ctx.beginPath();
          ctx.arc(fx, fy, 8 + p * 22, 0, Math.PI * 2);
          ctx.stroke();
          for (let j = 0; j < 6; j++) {
            const a = (j * Math.PI) / 3;
            ctx.fillStyle = e.color;
            ctx.beginPath();
            ctx.arc(
              fx + Math.cos(a) * (10 + p * 16),
              fy + Math.sin(a) * (10 + p * 16) - p * 8,
              2 * (1 - p) + 0.5,
              0,
              7,
            );
            ctx.fill();
          }
        } else {
          const t = Math.min(1, p * 1.15),
            tail = Math.max(0, (p - 0.2) * 1.15);
          const px = fx + (tx - fx) * t,
            py = fy + (ty - fy) * t - Math.sin(p * Math.PI) * 14;
          ctx.strokeStyle = e.color;
          ctx.globalAlpha = (1 - p) * 0.6;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(fx + (tx - fx) * tail, fy + (ty - fy) * tail - Math.sin(p * Math.PI) * 14);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.globalAlpha = 1 - p;
          ctx.fillStyle = e.color;
          ctx.beginPath();
          ctx.arc(px, py, 6 * (1 - p) + 2, 0, 7);
          ctx.fill();
          ctx.fillStyle = '#fff6d9';
          ctx.beginPath();
          ctx.arc(px, py, 2.5 * (1 - p) + 0.8, 0, 7);
          ctx.fill();
          if (p > 0.72) {
            ctx.strokeStyle = e.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(tx, ty, (p - 0.72) * 80, 0, 7);
            ctx.stroke();
          }
        }
      } else if (e.kind === 'click') {
        const radius = 7 + p * 3;
        ctx.lineCap = 'round';
        const drawClickCross = (color, width) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.beginPath();
          for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            ctx.moveTo(x + sx * radius, y + sy * radius);
            ctx.lineTo(x + sx * (radius - 5), y + sy * (radius - 5));
          }
          ctx.stroke();
        };
        drawClickCross('rgba(10,20,16,.85)', 4.6);
        drawClickCross('#ffe6a3', 2.2);
        ctx.fillStyle = '#fff6d8';
        ctx.beginPath();
        ctx.arc(x, y, 1.7 * (1 - p) + 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.kind === 'fish') {
        ctx.strokeStyle = '#c4f3e6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(x, y + 9, 4 + p * 25, 2 + p * 9, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (e.kind === 'bark') {
        ctx.strokeStyle = '#ffe1a2';
        ctx.lineWidth = 2.5 * (1 - p) + 0.5;
        for (let j = -1; j <= 1; j++) {
          const a = -Math.PI / 2 + j * 0.55;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a) * (10 + p * 9), y - 6 + Math.sin(a) * (10 + p * 9));
          ctx.lineTo(x + Math.cos(a) * (16 + p * 11), y - 6 + Math.sin(a) * (16 + p * 11));
          ctx.stroke();
        }
      } else if (e.kind === 'health') {
        ctx.fillStyle = '#f0847f';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('♥', x, y - 8 - p * 12);
        ctx.textAlign = 'start';
      } else {
        const colors =
          e.kind === 'tree'
            ? ['#b8d27e', '#ddc38a', '#78a663']
            : e.kind === 'coal'
              ? ['#647176', '#aab8ba', '#3d484c']
              : e.kind === 'silver'
                ? ['#e9f2f3', '#a9bdc4', '#7c929c']
                : e.kind === 'gold'
                  ? ['#ffd65a', '#fff2b5', '#e5ad3c']
                  : e.kind === 'gem'
                    ? ['#7be9e0', '#e39bf0', '#9ee8ff']
                    : e.kind === 'deepfish'
                      ? ['#9de6ff', '#e8f6ff', '#7fb0c4']
                      : e.kind === 'heal'
                        ? ['#9ce7c0', '#d8f7db', '#6fc29e']
                      : e.kind === 'reward'
                        ? ['#f6df8b', '#fff1b9', '#d5a95d']
                        : ['#e0c584', '#b6cfca', '#8bada9'];
        for (let j = 0; j < 8; j++) {
          const angle = (j * Math.PI) / 4,
            dist = 5 + p * (18 + (j % 3) * 4);
          ctx.fillStyle = colors[j % colors.length];
          ctx.beginPath();
          ctx.arc(x + Math.cos(angle) * dist, y + Math.sin(angle) * dist - p * 12, 2.5 * (1 - p) + 0.5, 0, 7);
          ctx.fill();
        }
      }
      if (e.label) {
        ctx.fillStyle =
          e.kind === 'combat' || e.kind === 'cast' ? '#ffe1a2' : e.kind === 'health' ? '#ff9b94' : '#fff3c6';
        ctx.font = 'bold 12px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(e.label, x, y - 27 - p * 19);
        ctx.textAlign = 'start';
      }
      ctx.restore();
    }
  }
  function drawSpeech(now, cam) {
    for (const [id, b] of speechBubbles) {
      if (now - b.at > 5500) {
        speechBubbles.delete(id);
        continue;
      }
      const isDog = id.startsWith('dog:');
      const isConure = id === 'conure';
      let gx, gy;
      if (isConure) {
        gx = conure.x;
        gy = conure.y;
      } else if (isDog) {
        const d = findDog(id.slice(4));
        if (!d) {
          speechBubbles.delete(id);
          continue;
        }
        gx = d.x;
        gy = d.y;
      } else {
        const peer = id === 'self' ? null : EmberWorld.list().find((p) => p.id === id);
        if (id !== 'self' && !peer) {
          speechBubbles.delete(id);
          continue;
        }
        gx = peer ? peer.visualX : visual.x;
        gy = peer ? peer.visualY : visual.y;
      }
      const px = gx * T - cam.x + 24,
        py = gy * T - cam.y - (isConure ? 8 : isDog ? 36 : 34);
      if (px < -180 || px > cw + 180 || py < -50 || py > ch + 50) continue;
      ctx.font = '12px DM Sans, sans-serif';
      const maxTextWidth = 260,
        lines = [];
      let line = '';
      for (const word of b.text.split(/\s+/)) {
        let part = '';
        for (const char of word) {
          if (ctx.measureText(part + char).width > maxTextWidth && part) {
            if (line) {
              lines.push(line);
              line = '';
            }
            lines.push(part);
            part = '';
          }
          part += char;
        }
        if (!part) continue;
        const next = line ? `${line} ${part}` : part;
        if (ctx.measureText(next).width > maxTextWidth) {
          if (line) lines.push(line);
          line = part;
        } else line = next;
      }
      if (line) lines.push(line);
      if (!lines.length) lines.push('');
      const lineHeight = 14,
        maxLineWidth = Math.max(...lines.map((text) => ctx.measureText(text).width));
      const width = Math.max(80, maxLineWidth + 18),
        height = 24 + lineHeight * lines.length;
      ctx.fillStyle = '#14221ef0';
      ctx.fillRect(px - width / 2, py - height, width, height);
      ctx.strokeStyle = '#d5ba7399';
      ctx.lineWidth = 1;
      ctx.strokeRect(px - width / 2 + 0.5, py - height + 0.5, width - 1, height - 1);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e7c987';
      ctx.font = 'bold 10px DM Sans, sans-serif';
      ctx.fillText(b.name, px, py - height + 13);
      ctx.fillStyle = '#f3efdd';
      ctx.font = '12px DM Sans, sans-serif';
      lines.forEach((text, i) => ctx.fillText(text, px, py - height + 29 + i * lineHeight));
      ctx.textAlign = 'start';
    }
  }
  function addChat(name, text, by) {
    const log = $('#chat-log'),
      line = document.createElement('div');
    line.className = 'chat-line';
    const b = document.createElement('b'),
      s = document.createElement('span');
    b.textContent = name;
    s.textContent = text;
    line.append(b, s);
    log.append(line);
    while (log.childElementCount > 30) log.firstElementChild.remove();
    log.scrollTop = log.scrollHeight;
    speechBubbles.set(by, { name, text, at: Date.now() });
  }
  $('#chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#chat-input'),
      text = input.value.trim().slice(0, 120);
    if (!text) return;
    input.value = '';
    if (online()) EmberWorld.chat(text);
    else addChat('You', text, 'self');
  });
  function frame() {
    const now = Date.now();
    if (authLocked) {
      render(now);
      requestAnimationFrame(frame);
      return;
    }
    updateCooking(now);
    updateFishingSpots(now);
    if (document.querySelector('#barber-dialog[open],#shop-dialog[open]')) {
      render(now);
      requestAnimationFrame(frame);
      return;
    }
    previousFrame = now;
    updateVisual(now);
    updateGather(now);
    refreshFollowPath();
    if (now - last >= MOVE_STEP_MS) {
      const k = (...v) => v.some((x) => keys.has(x));
      let dx = (k('d', 'arrowright') ? 1 : 0) - (k('a', 'arrowleft') ? 1 : 0),
        dy = (k('s', 'arrowdown') ? 1 : 0) - (k('w', 'arrowup') ? 1 : 0);
      if (dx || dy) {
        if (followingPlayerId) stopFollowing(true);
        const fromX = state.x,
          fromY = state.y;
        if (!blocked(state.x + dx, state.y + dy)) {
          state.x += dx;
          state.y += dy;
          save();
        } else if (dx && dy && !blocked(state.x + dx, state.y)) {
          state.x += dx;
        } else if (dx && dy && !blocked(state.x, state.y + dy)) {
          state.y += dy;
        }
        if (state.x !== fromX || state.y !== fromY) glideTo(now);
        last = now;
      } else if (path.length) {
        const next = path.shift();
        state.x = next.x;
        state.y = next.y;
        glideTo(now);
        last = now;
        save();
        if (!path.length && target) {
          if (!dogs.includes(target) || distance(visual, target) <= 1.05) doTarget(now);
        }
      } else if (target && isEnemy(target) && distance(state, target) <= spellReach(target)) {
        doTarget(now);
      } else if (target && dogs.includes(target) && distance(visual, target) <= 1.05) doTarget(now);
    }
    updateVisual(now);
    if (state.area === AREA_OVERWORLD && now > conure.nextAt && distance(state, conure) <= 3) screechConure(false);
    checkBuildingEntry();
    if ((state.x !== lastSentX || state.y !== lastSentY) && now - lastSentAt > 90) {
      lastSentAt = now;
      lastSentX = state.x;
      lastSentY = state.y;
      EmberWorld.move(state.x, state.y, state.area);
    }
    if (now - lastMana > 1100) {
      lastMana = now;
      if (!serverOwnsProgress() && state.mp < maxManaFor(state.xp.magic)) {
        state.mp = Math.min(maxManaFor(state.xp.magic), state.mp + 1);
        updateManaUI();
        if (tab === 'magic') renderPanel();
      }
    }
    if (now - lastSave > 4000) {
      lastSave = now;
      save();
    }
    render(now);
    requestAnimationFrame(frame);
  }
  // ── Shared-world event handlers ─────────────────────────────────────────────
  const worldDialog = $('#world-dialog');
  $('#world-button').addEventListener('click', () => {
    $('#player-name').value = EmberWorld.name;
    $('#world-url').value =
      localStorage.getItem('embervale.worldUrl') || (!location.hostname.endsWith('github.io') ? location.origin : '');
    $('#world-message').textContent = EmberWorld.status;
    worldDialog.showModal();
  });
  $('#close-world').addEventListener('click', () => worldDialog.close());
  $('#connect-world').addEventListener('click', () => {
    EmberWorld.name = $('#player-name').value;
    EmberWorld.connect($('#world-url').value.trim());
    $('#world-message').textContent = EmberWorld.status;
  });
  $('#disconnect-world').addEventListener('click', () => {
    EmberWorld.disconnect();
    $('#world-message').textContent = 'Playing solo.';
  });
  function applyWorldSnapshot(m) {
    peerFish.clear();
    for (const sp of m.spots || []) {
      const o = findObject(sp.id);
      if (!o) continue;
      if (o.x !== sp.x || o.y !== sp.y) {
        if (gather?.fishing && gather.id === o.id) endGather(false);
        if (target === o) {
          target = null;
          path = [];
        }
        if (hover === o) hover = null;
        o.x = sp.x;
        o.y = sp.y;
      }
    }
    const active = m.nodes || {};
    for (const o of objects) {
      if (o.type === 'trader' || o.type === 'barber') continue;
      if (active[o.id]) {
        o.cool = active[o.id];
        state.nodes[o.id] = active[o.id];
        o.work = 0;
      } else {
        o.cool = 0;
        delete state.nodes[o.id];
        if (GATHER_WORK[o.type]) o.work = GATHER_WORK[o.type];
      }
    }
    for (const se of m.enemies || []) {
      const e = findEnemy(se.id);
      if (e) {
        e.type = se.type || e.type;
        e.hp = se.hp;
        e.deadUntil = se.deadUntil || 0;
        e.hitAt = 0;
      }
    }
  }
  function applyNodeUpdate(m) {
    const o = findObject(m.id);
    if (!o) return;
    const self = m.by === EmberWorld.selfId;
    if (Number.isFinite(m.work)) o.work = m.work;
    if (m.cool) {
      o.cool = m.cool;
      state.nodes[m.id] = m.cool;
    }
    if (!m.done) {
      if (!self && o.area === state.area) {
        burst(o.type, o.x, o.y, '', false);
        peerActions.set(m.by, { kind: o.type, at: Date.now() });
      }
      return;
    }
    if (self) {
      gather = null;
      if (serverOwnsProgress()) {
        if (m.reward) {
          o.work = 0;
          burst(o.type, o.x, o.y, m.reward.label || '');
          toast(m.reward.text || 'Gathered a resource.');
          target = null;
        }
        return;
      }
      gatherReward(o, m.cool);
    } else if (o.area === state.area) {
      burst(o.type, o.x, o.y, '', false);
      peerActions.set(m.by, { kind: o.type, at: Date.now() });
    }
  }
  function applyFishUpdate(m) {
    if (m.action === 'move') {
      const o = findObject(m.id);
      if (!o) return;
      if (gather?.fishing && gather.id === o.id) endGather(false);
      if (target === o) {
        target = null;
        path = [];
      }
      if (hover === o) hover = null;
      o.x = m.x;
      o.y = m.y;
      effects.push({ kind: o.type, x: o.x, y: o.y, label: '', at: Date.now(), life: 700 });
      return;
    }
    if (m.action === 'cast') {
      if (m.by === EmberWorld.selfId) return;
      peerFish.set(m.by, { nodeId: m.id, at: Date.now() });
      peerActions.set(m.by, { kind: 'fish', at: Date.now() });
      return;
    }
    if (m.action === 'stop') {
      peerFish.delete(m.by);
      if (m.by === EmberWorld.selfId && gather?.fishing) gather = null;
      return;
    }
    if (m.action === 'catch') {
      const o = findObject(m.id);
      if (!o) return;
      const self = m.by === EmberWorld.selfId;
      if (self && gather?.fishing && gather.id === o.id) {
        gather.catchMs = fishCatchMsFor(o);
        gather.nextCatch = Date.now() + gather.catchMs;
      }
      burst(o.type, o.x, o.y, m.label || '', false);
    }
  }
  function applyEnemyUpdate(m) {
    const e = findEnemy(m.id);
    if (!e) return;
    e.hp = m.hp;
    e.deadUntil = m.deadUntil || 0;
    const self = m.by === EmberWorld.selfId,
      cfg = ENEMY_TYPES[e.type] || ENEMY_TYPES.slime;
    if (m.by) e.hitAt = m.t;
    if (m.spell) {
      if (self) {
        if (serverOwnsProgress()) {
          burst('magic', e.x, e.y, '−' + m.damage, false);
          if (m.killed) {
            toast(`${cfg.name} defeated! +${m.outcome?.coins ?? cfg.coins} coins`);
            target = null;
          }
        } else combatResult(e, m.damage, Boolean(m.killed), m.spell);
      } else burst('magic', e.x, e.y, '−' + m.damage, false);
      return;
    }
    if (m.by) {
      e.hitAt = m.t;
      if (self) {
        if (serverOwnsProgress()) {
          burst('combat', e.x, e.y, '−' + m.damage);
          if (m.killed) {
            toast(`${cfg.name} defeated! +${m.outcome?.coins ?? cfg.coins} coins`);
            target = null;
          } else {
            showPlayerHealth();
            toast(`You strike the ${cfg.name.toLowerCase()}! −${m.outcome?.hit ?? 0} health`);
            if (m.outcome?.fainted) toast('You fainted and woke up in Oakmeadow.');
          }
        } else combatResult(e, m.damage, Boolean(m.killed));
      } else if (e.area === state.area) {
        burst('combat', e.x, e.y, '', false);
        peerActions.set(m.by, { kind: 'combat', at: Date.now() });
      }
    }
  }
  function applyCast(m) {
    const self = m.by === EmberWorld.selfId;
    showCast(m, self);
    if (!self) peerActions.set(m.by, { kind: 'magic', spell: m.spell, at: Date.now() });
    if (self && m.spell === 'mend') {
      const spell = SPELLS.mend;
      if (serverOwnsProgress()) {
        toast(`${spell.name} restored ${spell.heal} health.`);
        return;
      }
      state.hp = Math.min(maxHealthFor(state.xp.health), state.hp + spell.heal);
      exp('magic', 8);
      state.progress.magic = (state.progress.magic || 0) + 1;
      toast(`${spell.name} restored ${spell.heal} health.`);
      updateUI();
    }
  }
  function applyAction(m) {
    const self = m.by === EmberWorld.selfId;
    if (m.kind === 'heal') burst('heal', m.x, m.y, m.label || '+40 HP', self);
    else if (m.kind === 'reward') burst('reward', m.x, m.y, m.label || '', self);
    if (!self && EmberWorldState.ACTIONS.includes(m.kind)) peerActions.set(m.by, { kind: m.kind, at: Date.now() });
  }
  const barberDialog = $('#barber-dialog'),
    shopDialog = $('#shop-dialog'),
    shopBody = $('#shop-body');
  let interiorType = null;
  function chooseBarberHair(style, color, beard) {
    if (style && HAIR_STYLES[style]) state.hairStyle = style;
    if (color && HAIR_COLORS[color]) state.hairColor = color;
    if (beard && BEARD_STYLES[beard]) state.beardStyle = beard;
    if (online()) EmberWorld.appearance(state.hairStyle, state.hairColor, state.beardStyle, state.armor);
    renderBarberDialog();
    if (tab === 'inventory') renderPanel();
    save();
  }
  barberDialog.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.hairstyle) chooseBarberHair(b.dataset.hairstyle, null, null);
    else if (b.dataset.haircolor) chooseBarberHair(null, b.dataset.haircolor, null);
    else if (b.dataset.beard) chooseBarberHair(null, null, b.dataset.beard);
  });
  $('#close-barber').addEventListener('click', () => barberDialog.close());
  $('#barber-done').addEventListener('click', () => barberDialog.close());
  shopBody.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.buytool) buyShopTool(b.dataset.buytool);
    else if (b.dataset.buyfood) buyFood(b.dataset.buyfood);
    else if (b.dataset.sellitem) sellResource(b.dataset.sellitem);
    else if (b.dataset.craft) {
      const [station, id] = b.dataset.craft.split(':');
      let count = 1;
      if (isBatchStation(station)) {
        const input = shopBody.querySelector(`[data-cookqty="${id}"]`);
        count = Math.floor(Number(input?.value));
        if (!(count >= 1)) count = 1;
      }
      craftRecipe(station, id, count);
    } else if (b.dataset.eat) useProvision(b.dataset.eat);
    else return;
    renderInterior();
  });
  $('#close-shop-dialog').addEventListener('click', () => shopDialog.close());
  $('#shop-done').addEventListener('click', () => shopDialog.close());
  EmberWorld.init({
    position: () => ({ x: state.x, y: state.y, area: state.area }),
    getWeapon: () => state.weapon,
    getAppearance: () => ({
      hairStyle: state.hairStyle,
      hairColor: state.hairColor,
      beardStyle: state.beardStyle,
      armor: state.armor,
    }),
    onStatus: ({ status, count }) => {
      $('#online-status').textContent = status === 'Online' ? `${count} ONLINE` : status.toUpperCase();
      $('#world-button').classList.toggle('online', status === 'Online');
      $('#world-message').textContent = status;
    },
    onWorld: applyWorldSnapshot,
    onProgress: applyServerProgress,
    onCook: applyServerCook,
    onMana: applyServerMana,
    onNode: applyNodeUpdate,
    onFish: applyFishUpdate,
    onEnemy: applyEnemyUpdate,
    onCast: applyCast,
    onAction: applyAction,
    onChat: (m) => addChat(m.name, m.text, m.by === EmberWorld.selfId ? 'self' : m.by),
    onBark: (m) => {
      const d = findDog(m.dog);
      if (d) showBark(d, m.text, m.by === EmberWorld.selfId);
    },
    onReject: (m) => {
      cookPending = false;
      if (gather?.fishing) endGather(false);
      toast(m.message || 'That action is not available.');
      if (shopDialog.open && isBatchStation(interiorType)) renderInterior();
      target = null;
    },
    onSessionEnd: (m) => sessionEnded(m.message),
  });
  updateUI();
  requestAnimationFrame(frame);
  // ── Account dialog and startup ──────────────────────────────────────────────
  const authDialog = $('#auth-dialog');
  let authMode = 'login';
  function updateAuthModeUI() {
    $('#auth-submit').textContent = authMode === 'login' ? 'Log in' : 'Create account';
    $('#auth-toggle').textContent =
      authMode === 'login' ? 'Need an account? Create one' : 'Already have an account? Log in';
    $('#auth-password').autocomplete = authMode === 'login' ? 'current-password' : 'new-password';
  }
  function showAuthDialog(message = '') {
    const loggedIn = Boolean(currentAccount);
    $('#close-auth').hidden = !loggedIn;
    $('#auth-signed-in').hidden = !loggedIn;
    $('#auth-form').hidden = loggedIn;
    $('#auth-title').textContent = loggedIn ? 'Your account' : 'Sign in to play';
    $('#auth-subtitle').textContent = loggedIn
      ? 'Your progress saves to this account.'
      : 'Create an account or log in to start your adventure. Progress saves to your account.';
    $('#auth-user').textContent = currentAccount?.username || '';
    $('#auth-error').textContent = message;
    $('#auth-username').value = '';
    $('#auth-password').value = '';
    updateAuthModeUI();
    if (!authDialog.open) authDialog.showModal();
  }
  authDialog.addEventListener('cancel', (e) => {
    if (!currentAccount) e.preventDefault();
  });
  $('#account-button').addEventListener('click', showAuthDialog);
  $('#close-auth').addEventListener('click', () => authDialog.close());
  $('#auth-toggle').addEventListener('click', () => {
    authMode = authMode === 'login' ? 'register' : 'login';
    $('#auth-error').textContent = '';
    updateAuthModeUI();
  });
  $('#auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = $('#auth-error'),
      btn = $('#auth-submit');
    errorEl.textContent = '';
    btn.disabled = true;
    try {
      const res = await fetch('/api/auth/' + authMode, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: $('#auth-username').value.trim(), password: $('#auth-password').value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Error(data.error || 'Could not sign in.');
      authDialog.close();
      await accountChanged(data.user);
      toast(
        authMode === 'register'
          ? `Account created — welcome, ${data.user.username}!`
          : `Welcome back, ${data.user.username}!`,
      );
    } catch (error) {
      errorEl.textContent = error.message;
    } finally {
      btn.disabled = false;
    }
  });
  $('#auth-logout').addEventListener('click', async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    currentAccount = null;
    authLocked = true;
    location.reload();
  });
  initAuth();
  window.addEventListener('pagehide', () => {
    if (cloudReady && cloudAvailable !== false) {
      state.savedAt = Date.now();
      save();
      pushProgress(true);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && cloudReady && cloudAvailable !== false) {
      state.savedAt = Date.now();
      save();
      pushProgress(true);
    }
  });
})();
