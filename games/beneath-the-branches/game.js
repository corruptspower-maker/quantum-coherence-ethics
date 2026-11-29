// Beneath the Branches: world, scripts and screens.
(function () {
  'use strict';
  const L = window.BTB, A = window.ART, T = A.T;
  const W = 44, H = 26;
  const $ = id => document.getElementById(id);
  const STORE = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const store = STORE || { getItem() { return null; }, setItem() {}, removeItem() {} };
  // Sound (audio/btb-audio.js). Silent stand-in if it didn't load, so the game always runs.
  const SND = window.BTB_AUDIO || { unlock() {}, preload() { return Promise.resolve(); }, play() {}, music() {}, duck() {}, toggleMute() { return true; }, muted: true };
  const sfx = (n, o) => { try { SND.play(n, o); } catch (e) { /* sound is optional */ } };
  const tune = (n, f) => { try { SND.music(n, f); } catch (e) { /* sound is optional */ } };
  const duck = on => { try { SND.duck(on); } catch (e) { /* sound is optional */ } };
  const grow = (...a) => { sfx('branch_grow'); return L.grow(...a); };
  const learn = (...a) => { sfx('skill_learn'); return L.learn(...a); };
  // How to walk on a phone: 'hold' (hold the screen) or 'pad' (arrow pad). Saved.
  let CTL = (() => { try { return store.getItem('btb-controls') === 'pad' ? 'pad' : 'hold'; } catch (e) { return 'hold'; } })();
  let ring = null;
  function showRing(x, y) {
    if (!ring) { ring = document.createElement('div'); ring.className = 'hold-ring'; ring.hidden = true; document.body.appendChild(ring); }
    if (x == null) { ring.hidden = true; return; }
    const c = document.querySelector('#world canvas'), r = c ? c.getBoundingClientRect() : { left: 0, top: 0, width: 1 };
    const k = c && c.width ? r.width / c.width : 1;
    ring.style.left = (r.left + x * k) + 'px'; ring.style.top = (r.top + y * k) + 'px'; ring.hidden = false;
  }
  function setCtl(m) {
    CTL = m === 'pad' ? 'pad' : 'hold';
    try { store.setItem('btb-controls', CTL); } catch (e) { /* no storage */ }
    document.body.dataset.ctl = CTL;
    $('ctl-hold').setAttribute('aria-pressed', String(CTL === 'hold')); $('ctl-pad').setAttribute('aria-pressed', String(CTL === 'pad'));
  }
  let bossMusic = false; // the boss theme holds until the fight ends

  let S = null;          // game state (logic.js)
  let game = null;       // Phaser game
  let world = null;      // the World scene
  let busy = false;      // a dialogue or screen is open
  const keys = { up: false, down: false, left: false, right: false };

  // ---------------- map ----------------
  const SOLID = new Set(['hedge', 'tree', 'water', 'roof', 'wall', 'window', 'door', 'pillar', 'gate', 'bench', 'stone', 'pool', 'shrine', 'sign']);

  function buildMap(mode) {
    const m = [];
    for (let y = 0; y < H; y++) { m.push([]); for (let x = 0; x < W; x++) m[y].push(x < 26 ? 'grass' : 'marsh'); }
    const set = (x, y, t) => { if (x >= 0 && y >= 0 && x < W && y < H) m[y][x] = t; };
    const rect = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, t); };
    const r = A.rng(42);
    // garden flowers
    for (let i = 0; i < 70; i++) set(1 + Math.floor(r() * 24), 1 + Math.floor(r() * 24), 'flowers');
    // fen reeds and pools
    for (let i = 0; i < 60; i++) set(27 + Math.floor(r() * 16), 1 + Math.floor(r() * 24), 'reeds');
    [[30, 4], [34, 9], [32, 21], [37, 18], [40, 6], [29, 15], [41, 20]].forEach(([x, y]) => { set(x, y, 'pool'); set(x + 1, y, 'pool'); });
    // borders
    for (let x = 0; x < W; x++) { set(x, 0, 'tree'); set(x, H - 1, 'tree'); }
    for (let y = 0; y < H; y++) { set(0, y, 'tree'); set(W - 1, y, 'tree'); set(26, y, 'hedge'); }
    [[2, 10], [3, 22], [9, 22], [22, 3], [23, 7], [21, 22], [18, 8], [2, 14], [24, 18], [16, 4], [31, 12 - 4], [36, 14], [33, 3], [40, 16], [28, 22]].forEach(([x, y]) => set(x, y, 'tree'));
    // house
    rect(3, 3, 8, 4, 'roof'); rect(3, 5, 8, 6, 'wall'); set(4, 5, 'window'); set(7, 5, 'window'); set(5, 6, 'door');
    // paths
    rect(5, 7, 5, 12, 'path'); rect(5, 12, 25, 12, 'path'); rect(13, 3, 13, 12, 'path'); rect(6, 13, 6, 15, 'path');
    // monastery gate
    set(12, 1, 'pillar'); set(14, 1, 'pillar'); set(12, 2, 'pillar'); set(14, 2, 'pillar'); set(13, 1, 'gate'); set(13, 2, 'gate');
    // pond
    rect(16, 15, 21, 19, 'water'); set(16, 15, 'grass'); set(21, 19, 'grass');
    // beds
    rect(3, 17, 9, 19, 'bed');
    // bench
    set(10, 9, 'bench'); set(11, 9, 'bench');
    if (mode === 'action') {
      rect(26, 12, 31, 12, 'path'); set(24, 10, 'stone');
      set(29, 19, 'shrine');
      rect(37, 10, 41, 14, 'marsh');
    } else {
      set(25, 12, 'sign');
    }
    return m;
  }

  // ---------------- people and things ----------------
  function people(mode) {
    const list = [
      { id: 'archivist', name: 'The Archivist', x: 6, y: 16, pal: 'archivist' },
      { id: 'hazel', name: 'Hazel', x: 11, y: 3, pal: 'hazel' },
      { id: 'saint', name: 'The Broke Saint', x: 11, y: 10, pal: 'saint', halo: true },
    ];
    list.push(mode === 'action' ? { id: 'remy', name: 'Remy', x: 23, y: 10, pal: 'remy' } : { id: 'remy', name: 'Remy', x: 22, y: 14, pal: 'remy' });
    return list;
  }

  // ---------------- DOM screens ----------------
  function show(el, on) { el.hidden = !on; }

  function typeInto(el, text) {
    el.textContent = text;
  }

  function say(who, text) {
    return new Promise(res => {
      busy = true;
      const box = $('dialog');
      $('dlg-who').textContent = who || '';
      typeInto($('dlg-text'), text);
      const ch = $('dlg-choices'); ch.innerHTML = '';
      const b = document.createElement('button'); b.className = 'choice next'; b.textContent = 'Next';
      ch.appendChild(b);
      show(box, true); setControls(false); duck(true);
      const done = () => { window.removeEventListener('keydown', onKey); show(box, false); duck(false); busy = false; setControls(true); res(); };
      const onKey = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); } };
      b.addEventListener('click', done, { once: true });
      setTimeout(() => window.addEventListener('keydown', onKey), 150);
    });
  }

  function choose(who, text, options) {
    return new Promise(res => {
      busy = true;
      $('dlg-who').textContent = who || '';
      typeInto($('dlg-text'), text);
      const ch = $('dlg-choices'); ch.innerHTML = '';
      options.forEach((o, i) => {
        const b = document.createElement('button'); b.className = 'choice'; b.textContent = (i + 1) + '. ' + o;
        b.addEventListener('click', () => { sfx('ui_select'); window.removeEventListener('keydown', onKey); show($('dialog'), false); duck(false); busy = false; setControls(true); res(i); }, { once: true });
        b.addEventListener('pointerenter', () => sfx('ui_move'));
        ch.appendChild(b);
      });
      const onKey = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= options.length) { e.preventDefault(); ch.children[n - 1].click(); } };
      setTimeout(() => window.addEventListener('keydown', onKey), 150);
      show($('dialog'), true); setControls(false); duck(true);
    });
  }

  async function talk(lines) { for (const [who, text] of lines) await say(who, text); }

  function banner(text) { const b = $('banner'); b.textContent = text || ''; show(b, !!text); }

  let toastTimer = 0;
  function toast(text) { const t = $('toast'); t.textContent = text; show(t, true); clearTimeout(toastTimer); toastTimer = setTimeout(() => show(t, false), 3200); }

  function goal(text) { S.flags.goal = text; hud(); toast('Goal: ' + text); }

  // Two panels side by side. You live each side in turn.
  function split(title, sides) {
    return new Promise(res => {
      busy = true; setControls(false);
      const el = $('split'); $('split-title').textContent = title;
      const wrap = $('split-sides'); wrap.innerHTML = '';
      let lived = 0;
      sides.forEach((s, i) => {
        const p = document.createElement('div'); p.className = 'side';
        const h = document.createElement('h3'); h.textContent = s.label;
        const t = document.createElement('p'); t.textContent = s.before || '';
        const b = document.createElement('button'); b.className = 'choice'; b.textContent = 'Live this side';
        b.disabled = i !== 0;
        b.addEventListener('click', () => {
          sfx('branch_grow');
          t.textContent = s.after; b.remove(); p.classList.add('lived'); lived++;
          if (s.onLive) s.onLive(i);
          const nextBtn = wrap.querySelectorAll('button')[0];
          if (nextBtn) nextBtn.disabled = false;
          if (lived === sides.length) {
            const go = document.createElement('button'); go.className = 'choice next'; go.textContent = 'Go on';
            go.addEventListener('click', () => { sfx('ui_select'); show(el, false); duck(false); busy = false; setControls(true); res(); }, { once: true });
            $('split-foot').textContent = 'Both were you. Neither was half.';
            $('split-go').innerHTML = ''; $('split-go').appendChild(go);
          }
        });
        p.append(h, t, b); wrap.appendChild(p);
      });
      $('split-foot').textContent = 'The world does not choose. It does both.';
      $('split-go').innerHTML = '';
      show(el, true); duck(true); sfx('bones_roll');
    });
  }

  function hud() {
    if (!S) return;
    $('stats').innerHTML = '';
    const add = (label, v) => { const s = document.createElement('span'); s.className = 'stat'; s.textContent = label + ' ' + v; $('stats').appendChild(s); };
    add('Roots', S.stats.roots); add('Reach', S.stats.reach); add('Light', S.stats.light);
    $('hud-chip').setAttribute('aria-label', 'Roots ' + S.stats.roots + ', Reach ' + S.stats.reach + ', Light ' + S.stats.light + '. Tap to ' + ($('hud').classList.contains('open') ? 'hide' : 'show') + ' your goal.');
    const sapEl = $('sap'); sapEl.innerHTML = '';
    if (S.mode === 'action') {
      for (let i = 0; i < L.maxSap(S); i++) { const l = document.createElement('i'); l.className = 'leaf' + (i < S.sap ? '' : ' empty'); sapEl.appendChild(l); }
      show(sapEl, true);
    } else show(sapEl, false);
    $('goal').textContent = S.flags.goal || '';
  }

  function setControls(on) { $('controls').classList.toggle('off', !on); }

  // ---------------- the tree screen ----------------
  const SVGNS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  function openTree() {
    busy = true; setControls(false); sfx('tree_open'); duck(true);
    const lay = L.layout(S);
    const pad = 36, rowH = 62;
    const Wd = Math.max(320, lay.width * 92 + pad * 2), Ht = (lay.depth + 1) * rowH + 120;
    const host = $('tree-svg'); host.innerHTML = '';
    const s = svg('svg', { viewBox: `0 0 ${Wd} ${Ht}`, width: Wd, height: Ht, role: 'img', 'aria-label': 'Your Soul Tree' }, host);
    const P = {};
    for (const id in lay.pos) {
      const p = lay.pos[id];
      P[id] = { x: pad + (p.x + 0.5) * (Wd - pad * 2) / lay.width, y: Ht - 92 - p.d * rowH };
    }
    // pot
    const bx = P.n0.x;
    svg('path', { d: `M${bx - 46} ${Ht - 74} L${bx + 46} ${Ht - 74} L${bx + 34} ${Ht - 30} L${bx - 34} ${Ht - 30} Z`, class: 'pot' }, s);
    svg('rect', { x: bx - 52, y: Ht - 82, width: 104, height: 10, rx: 3, class: 'pot-rim' }, s);
    svg('line', { x1: bx, y1: Ht - 74, x2: P.n0.x, y2: P.n0.y, class: 'limb', 'stroke-width': 14 }, s);
    // limbs
    for (const n of S.tree.nodes) {
      if (!n.parent) continue;
      const a = P[n.parent], b = P[n.id], d = lay.pos[n.id].d;
      const w = Math.max(3, 13 - d * 1.5);
      const my = (a.y + b.y) / 2;
      svg('path', { d: `M${a.x} ${a.y} C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`, class: 'limb' + (n.kind === 'withered' ? ' dead' : ''), 'stroke-width': w }, s);
    }
    // nodes
    for (const n of S.tree.nodes) {
      const p = P[n.id];
      const tip = !L.children(S, n.id).length;
      const g = svg('g', { class: 'knot ' + n.kind + (tip ? ' tip' : '') + (n.id === S.trunk ? ' here' : ''), tabindex: 0, role: 'button', 'aria-label': n.label }, s);
      if (tip && n.kind !== 'withered') {
        svg('ellipse', { cx: p.x - 9, cy: p.y - 6, rx: 11, ry: 7, class: 'leafy' }, g);
        svg('ellipse', { cx: p.x + 9, cy: p.y - 8, rx: 10, ry: 7, class: 'leafy' }, g);
      }
      svg('circle', { cx: p.x, cy: p.y, r: tip ? 9 : 6 }, g);
      if (tip || n.kind === 'fork') {
        const t = svg('text', { x: p.x, y: p.y + 24, 'text-anchor': 'middle' }, g);
        t.textContent = n.label.length > 22 ? n.label.slice(0, 21) + '…' : n.label;
      }
      const pick = () => showKnot(n);
      g.addEventListener('click', pick);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    }
    $('tree-stats').textContent = `Roots ${S.stats.roots} · Reach ${S.stats.reach} · Light ${S.stats.light}` + (S.mode === 'action' ? ` · Strike ${S.strike}` : '');
    $('tree-skills').textContent = S.skills.length ? 'Skills: ' + S.skills.join(', ') : 'No skills yet.';
    $('knot').textContent = 'Touch any part of the tree.';
    show($('tree'), true);
    const sc = $('tree-svg'); sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2; sc.scrollTop = sc.scrollHeight;
  }

  function showKnot(n) {
    const k = $('knot'); k.innerHTML = '';
    const h = document.createElement('strong'); h.textContent = n.label; k.appendChild(h);
    if (n.note) { const p = document.createElement('p'); p.textContent = n.note; k.appendChild(p); }
    const q = document.createElement('p'); q.className = 'inherit';
    if (n.inherit) q.textContent = S.skills.includes('Listen') ? 'Listen: ' + n.inherit : 'Learn Listen to hear what this version of you inherited.';
    if (q.textContent) k.appendChild(q);
  }

  function closeTree() { show($('tree'), false); sfx('tree_close'); duck(false); busy = false; setControls(true); }

  // ---------------- saving ----------------
  function persist() { if (S) L.save(store, S); }

  // ---------------- Phaser world ----------------
  class World extends Phaser.Scene {
    constructor() { super('world'); }

    create() {
      world = this;
      this.mapGrid = buildMap(S.mode);
      if (S.flags.planted) this.plantBeds(false);
      this.mapCanvas = document.createElement('canvas'); this.mapCanvas.width = W * T; this.mapCanvas.height = H * T;
      this.drawMap();
      this.textures.addCanvas('map', this.mapCanvas);
      this.add.image(0, 0, 'map').setOrigin(0, 0).setDepth(-10);

      const sheet = this.textures.addCanvas('player', A.characterSheet(A.PLAYER_PAL));
      for (let i = 0; i < 6; i++) sheet.add(i, 0, i * 16, 0, 16, 16);
      const ws = this.textures.addCanvas('wisp', A.wispSheet('#d9dbe8', '#9a9cb5', '#2b2133'));
      for (let i = 0; i < 2; i++) ws.add(i, 0, i * 16, 0, 16, 16);
      const bs = this.textures.addCanvas('bigwisp', A.wispSheet('#7f7aa6', '#4c4870', '#f2d16b'));
      for (let i = 0; i < 2; i++) bs.add(i, 0, i * 16, 0, 16, 16);
      const g = document.createElement('canvas'); g.width = 16; g.height = 16; const gc = g.getContext('2d');
      gc.fillStyle = '#fff6c9'; gc.fillRect(7, 3, 2, 10); gc.fillRect(3, 7, 10, 2); gc.fillStyle = '#f2d16b'; gc.fillRect(6, 6, 4, 4);
      this.textures.addCanvas('glint', g);

      this.npcs = people(S.mode).map(p => {
        this.textures.addCanvas('npc-' + p.id, A.robeSprite(A.NPCS[p.pal], p.halo));
        const spr = this.add.image(p.x * T + 8, p.y * T + 8, 'npc-' + p.id).setOrigin(0.5, 0.62);
        spr.setDepth(spr.y);
        return Object.assign({ spr }, p);
      });

      this.player = this.add.sprite(S.pos.x * T + 8, S.pos.y * T + 8, 'player', 0).setOrigin(0.5, 0.6);
      this.facing = 'down'; this.walkT = 0; this.frameI = 0;

      if (S.mode === 'story' && !S.flags.purse) {
        this.glint = this.add.image(15 * T + 8, 17 * T + 8, 'glint').setDepth(17 * T);
        this.tweens.add({ targets: this.glint, alpha: 0.25, duration: 700, yoyo: true, repeat: -1 });
      }

      this.slash = this.add.graphics().setDepth(5000);
      this.enemies = [];
      if (S.mode === 'action') this.spawnEnemies();
      this.invuln = 0; this.strikeCd = 0;

      const cam = this.cameras.main;
      cam.setBounds(0, 0, W * T, H * T);
      cam.startFollow(this.player, true, 0.2, 0.2);
      this.fitZoom();
      this.scale.on('resize', () => this.fitZoom());
      // Hold-to-walk: keep a finger (or the mouse) down and you walk toward it.
      this.hold = null;
      this.input.addPointer(1);
      this.input.on('pointerdown', p => { if (CTL === 'hold' && !busy) this.holdStart(p); });
      this.input.on('pointermove', p => { if (this.hold && this.hold.p === p) showRing(p.x, p.y); });
      const end = p => { if (this.hold && this.hold.p === p) this.holdEnd(); };
      this.input.on('pointerup', end); this.input.on('pointerupoutside', end); this.input.on('gameout', () => this.holdEnd());
      hud();
      if (window.__onWorldReady) window.__onWorldReady();
    }

    fitZoom() {
      const w = this.scale.width, h = this.scale.height;
      const z = Math.max(2, Math.floor(Math.min(w / 224, h / 200)));
      this.cameras.main.setZoom(z);
    }

    drawMap() {
      const ctx = this.mapCanvas.getContext('2d');
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) A.drawTile(ctx, this.mapGrid[y][x], x, y, x > 26 ? 'marsh' : 'grass');
    }

    plantBeds(redraw) {
      for (let y = 17; y <= 19; y++) for (let x = 3; x <= 9; x++) this.mapGrid[y][x] = 'sprouts';
      if (redraw) { this.drawMap(); this.textures.get('map').refresh(); }
    }

    tileAt(px, py) { const x = Math.floor(px / T), y = Math.floor(py / T); if (x < 0 || y < 0 || x >= W || y >= H) return 'tree'; return this.mapGrid[y][x]; }

    blocked(px, py) {
      // feet box, 10 by 6
      const pts = [[px - 5, py + 2], [px + 5, py + 2], [px - 5, py + 7], [px + 5, py + 7]];
      for (const [x, y] of pts) if (SOLID.has(this.tileAt(x, y))) return true;
      for (const n of this.npcs) if (Math.abs(n.spr.x - px) < 10 && Math.abs(n.spr.y + 2 - (py + 4)) < 8) return true;
      return false;
    }

    spawnEnemies() {
      for (const e of this.enemies) e.spr.destroy();
      this.enemies = [];
      [[31, 7], [33, 16], [36, 6], [35, 20]].forEach(([x, y]) => this.enemies.push(this.makeEnemy('wisp', x, y, 2, 34)));
      const b = this.makeEnemy('bigwisp', 39, 12, 8, 26); b.boss = true; b.spr.setScale(2.2); this.enemies.push(b);
      this.bossSpoke = false;
    }

    makeEnemy(tex, x, y, hp, speed) {
      const spr = this.add.sprite(x * T + 8, y * T + 8, tex, 0);
      return { spr, hp, speed, home: { x: spr.x, y: spr.y }, t: Math.random() * 1000, hurt: 0, charge: 0 };
    }

    face() {
      const d = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[this.facing];
      return d;
    }

    // Who or what is in front of you.
    inFront() {
      const [dx, dy] = this.face();
      const fx = this.player.x + dx * 14, fy = this.player.y + 4 + dy * 14;
      let best = null, bd = 22;
      for (const n of this.npcs) { const d = Math.hypot(n.spr.x - fx, n.spr.y - fy); if (d < bd) { bd = d; best = { kind: 'npc', id: n.id }; } }
      if (best) return best;
      if (this.glint && this.glint.visible && Math.hypot(this.glint.x - fx, this.glint.y - fy) < 20) return { kind: 'thing', id: 'purse' };
      const t = this.tileAt(fx, fy);
      if (['door', 'gate', 'sign', 'stone', 'shrine'].includes(t)) return { kind: 'thing', id: t };
      return null;
    }

    holdStart(p) { this.hold = { p }; showRing(p.x, p.y); }
    holdEnd() { this.hold = null; showRing(null); }
    // Direction toward the held point, or null. Point is in world pixels.
    holdDir() {
      if (!this.hold) return null;
      const p = this.hold.p;
      if (p.isDown === false) { this.holdEnd(); return null; }
      const wp = this.cameras.main.getWorldPoint(p.x, p.y);
      const dx = wp.x - this.player.x, dy = wp.y - this.player.y, d = Math.hypot(dx, dy);
      if (d < 6) return { x: 0, y: 0 };
      return { x: dx / d, y: dy / d };
    }

    teleport(tx, ty) { this.player.x = tx * T + 8; this.player.y = ty * T + 8; }

    update(time, delta) {
      if (!S) return;
      const dt = Math.min(delta, 50) / 1000;
      if (this.invuln > 0) { this.invuln -= dt; this.player.alpha = Math.floor(this.invuln * 12) % 2 ? 0.35 : 1; } else this.player.alpha = 1;
      if (this.strikeCd > 0) this.strikeCd -= dt;
      if (busy) { if (this.hold) this.holdEnd(); this.updateFrame(false); return; }

      let vx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), vy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
      const hd = this.holdDir();
      if (hd && !vx && !vy) { vx = hd.x; vy = hd.y; }
      const moving = vx || vy;
      if (moving) {
        if (Math.abs(vx) > Math.abs(vy)) this.facing = vx > 0 ? 'right' : 'left'; else if (vy) this.facing = vy > 0 ? 'down' : 'up';
        const len = Math.hypot(vx, vy), sp = 72;
        const nx = this.player.x + vx / len * sp * dt, ny = this.player.y + vy / len * sp * dt;
        if (!this.blocked(nx, this.player.y)) this.player.x = nx;
        if (!this.blocked(this.player.x, ny)) this.player.y = ny;
      }
      this.updateFrame(moving, delta);
      this.player.setDepth(this.player.y);
      if (moving) { this.stepT = (this.stepT || 0) + dt; if (this.stepT > 0.32) { this.stepT = 0; sfx(this.player.x < 26 * T ? 'step_grass' : 'step_marsh'); } } else this.stepT = 0.25;

      if (S.mode === 'action') this.updateEnemies(dt);
      onStep(this);
    }

    updateFrame(moving, delta) {
      if (moving) { this.walkT += delta || 0; if (this.walkT > 160) { this.walkT = 0; this.frameI ^= 1; } } else this.frameI = 0;
      const base = this.facing === 'down' ? 0 : this.facing === 'up' ? 2 : 4;
      this.player.setFrame(base + this.frameI);
      this.player.setFlipX(this.facing === 'left');
    }

    strike() {
      if (this.strikeCd > 0) return;
      this.strikeCd = 0.35;
      sfx('sword_swing');
      const [dx, dy] = this.face();
      const cx = this.player.x + dx * 13, cy = this.player.y + 2 + dy * 13;
      const g = this.slash; g.clear(); g.lineStyle(2, 0xfff6c9, 1);
      const ang = Math.atan2(dy, dx);
      g.beginPath(); g.arc(this.player.x, this.player.y + 2, 13, ang - 1, ang + 1); g.strokePath();
      this.time.delayedCall(110, () => g.clear());
      for (const e of this.enemies) {
        if (e.dead) continue;
        const reach = e.boss ? 22 : 14;
        if (Math.hypot(e.spr.x - cx, e.spr.y - cy) < reach) {
          e.hp -= S.strike; e.hurt = 0.25;
          sfx(e.boss ? 'boss_hit' : 'wisp_hurt'); sfx('sword_hit', { volume: 0.6 });
          const k = Math.hypot(e.spr.x - this.player.x, e.spr.y - this.player.y) || 1;
          e.spr.x += (e.spr.x - this.player.x) / k * (e.boss ? 6 : 14); e.spr.y += (e.spr.y - this.player.y) / k * (e.boss ? 6 : 14);
          if (e.hp <= 0) { e.dead = true; if (!e.boss) sfx('wisp_fade'); this.tweens.add({ targets: e.spr, alpha: 0, scale: e.spr.scale * 1.6, duration: 300, onComplete: () => e.spr.setVisible(false) }); if (e.boss) bossBeaten(); }
        }
      }
    }

    updateEnemies(dt) {
      const p = this.player;
      for (const e of this.enemies) {
        if (e.dead) continue;
        e.t += dt * 1000;
        e.spr.setFrame(Math.floor(e.t / 300) % 2);
        e.spr.alpha = e.hurt > 0 ? (Math.floor(e.hurt * 20) % 2 ? 0.3 : 1) : 0.92;
        if (e.hurt > 0) { e.hurt -= dt; continue; }
        const d = Math.hypot(p.x - e.spr.x, p.y - e.spr.y);
        if (!e.boss && d < 120) { this.whisperT = (this.whisperT || 0) - dt; if (this.whisperT <= 0) { this.whisperT = 4 + Math.random() * 3; sfx('wisp_whisper', { volume: 0.5 }); } }
        if (e.boss && d < 120 && !this.bossSpoke) { this.bossSpoke = true; bossTalk(); return; }
        let sp = e.speed;
        if (e.boss) { e.charge -= dt; if (e.charge < -2.4) e.charge = 0.6; if (e.charge > 0) sp = 95; }
        if (d < (e.boss ? 150 : 84) && d > 2) {
          const nx = e.spr.x + (p.x - e.spr.x) / d * sp * dt, ny = e.spr.y + (p.y - e.spr.y) / d * sp * dt;
          if (!SOLID.has(this.tileAt(nx, ny + 4)) || e.boss) { e.spr.x = nx; e.spr.y = ny; }
        } else {
          e.spr.x = e.home.x + Math.sin(e.t / 900) * 10; e.spr.y = e.home.y + Math.cos(e.t / 1100) * 6;
        }
        e.spr.setDepth(e.spr.y);
        if (d < (e.boss ? 20 : 11) && this.invuln <= 0) hurtPlayer(e);
      }
    }
  }

  // ---------------- events in the world ----------------
  function onStep(w) {
    const zone = w.player.x > 26 * T ? 'fen' : 'garden';
    if (!bossMusic && zone !== w.zone) { w.zone = zone; tune(zone); }
    if (S.mode === 'action' && !S.flags.atFen && w.player.x > 23 * T) {
      S.flags.atFen = true; S.pos = { x: 23, y: 12 }; persist();
      toast('Remy waits by the Gambler\'s Stone. The Fen is through the hedge.');
    }
  }

  function interact() {
    if (busy || !world) return;
    const f = world.inFront();
    if (!f) { if (S.mode === 'action') world.strike(); return; }
    const fn = (S.mode === 'story' ? STORY : ACTION)[f.id] || COMMON[f.id];
    if (fn) fn();
  }

  function hurtPlayer(e) {
    sfx('player_hurt');
    S.sap -= 1; world.invuln = 1.1; hud();
    const p = world.player, d = Math.hypot(p.x - e.spr.x, p.y - e.spr.y) || 1;
    const nx = p.x + (p.x - e.spr.x) / d * 16, ny = p.y + (p.y - e.spr.y) / d * 16;
    if (!world.blocked(nx, ny)) { p.x = nx; p.y = ny; }
    if (S.sap <= 0) fallen();
  }

  // ---------------- common lines ----------------
  const COMMON = {
    door: async () => {
      await say('', 'Your desk. A clay pot, and in it a bonsai everyone says is dead. It is your tree.');
      openTree();
    },
    gate: () => say('', 'The Glitch Monastery. Its gate hums and flickers. It does not open yet.'),
    sign: () => say('Sign', 'The Fen, east of the Garden. The path is grown over. (The Warden\'s story goes this way.)'),
  };

  // ---------------- the Box: prologue for both modes ----------------
  async function prologue() {
    await say('', 'A desk. A dead bonsai in a clay pot. A box with its lid shut, and something alive inside, or not.');
    await say('', 'You open the box.');
    L.openFork(S, 'The Box', [
      { label: 'The cat lives', note: 'The first thing you remember.', inherit: 'You laughed out loud in the lamplight. That laugh is in you still.' },
      { label: 'The cat is gone', note: 'The first thing you remember.', inherit: 'You sat with it a long time. The grief was whole, not half.' },
    ]);
    await split('The Box', [
      { label: 'The cat lives', before: 'One stream.', after: 'The cat stretches into the lamplight and blinks at you. You laugh out loud.', onLive: () => { L.enterBranch(S, 0); L.finishBranch(S); } },
      { label: 'The cat is gone', before: 'The other stream.', after: 'The cat is still. You sit with it a long time. Nothing about this grief is half.', onLive: () => { L.enterBranch(S, 1); L.finishBranch(S); } },
    ]);
    L.closeFork(S, {});
    await say('', 'Both were you, fully. From here the game walks with you along what your branches share. Your tree keeps every one.');
    await say('', 'You wake in the Garden.');
  }

  // ---------------- Wanderer: the story RPG ----------------
  const STORY = {
    saint: async () => {
      if (S.flags.caseDone) return say('The Broke Saint', 'Whatever you did, you\'re the one who carries it. Funny how that works in every branch.');
      await talk([
        ['The Broke Saint', 'Spare a minute? I\'m broke, not blind.'],
        ['The Broke Saint', 'The Archivist dropped her seed purse by the pond this morning. A whole spring\'s planting in it.'],
        ['The Broke Saint', 'Nobody saw. Nobody\'s looking. Do with that what you like.'],
      ]);
      S.flags.heard = true; goal('Look by the pond, on its west side.'); persist();
    },
    purse: async () => {
      const c = await choose('', 'A small leather purse, heavy with seed. Nobody is around.', ['Take it back to the Archivist', 'Keep it', 'Sell it to Remy']);
      const labels = ['Returned the purse', 'Kept the purse', 'Sold the purse to Remy'];
      const notes = ['You gave back what was not yours, unseen or not.', 'You kept what was not yours.', 'You traded what was not yours for light.'];
      const shared = [{ roots: 1 }, { light: 1, roots: -1 }, { light: 2, reach: -1 }][c];
      S.flags.purse = ['returned', 'kept', 'sold'][c];
      world.glint.setVisible(false);
      grow(S, labels[c], notes[c]);
      L.applyStats(S, shared); hud();
      await say('', 'A wind moves through the Garden. Somewhere a gate creaks. You don\'t get to know which way the wind went. It went both ways.');
      const sides = caseSides(c);
      L.openFork(S, 'The wind', sides.map(s => ({ label: s.label, note: s.note, inherit: s.inherit })));
      await split('The betrayal nobody catches', sides.map((s, i) => ({ label: s.label, before: i ? 'The other stream.' : 'One stream.', after: s.after, onLive: () => { L.enterBranch(S, i); L.applyStats(S, s.delta); L.finishBranch(S); } })));
      L.closeFork(S, {});
      if (c === 0) { S.flags.planted = true; world.plantBeds(true); await say('The Archivist', 'The seed is in. Look at the beds. Whoever it was, the whole Garden got it.'); }
      else await say('The Archivist', 'The beds stay bare this spring. I keep thinking I\'ll find it.');
      learn(S, 'Listen');
      S.flags.caseDone = true; hud();
      await say('', 'You learned Listen. Open your tree and touch any branch to hear what that version of you inherited.');
      goal('Open your tree (the desk, or the Tree button). Then find Hazel at the monastery gate.');
      persist();
    },
    archivist: async () => {
      if (S.flags.caseDone) return say('The Archivist', S.flags.purse === 'returned' ? 'Everything I keep is a record of what came back.' : 'Records keep what is missing, too.');
      await say('The Archivist', 'I archive what grows here. Lately I archive what doesn\'t.');
      if (S.flags.heard) await say('The Archivist', 'Have you seen a small leather purse? No? Well.');
    },
    hazel: async () => {
      if (!S.flags.caseDone) return talk([['Hazel', 'I guard the lost threads. Everything anyone ever let go of comes through this gate.'], ['Hazel', 'Go and live a little. Then come back.']]);
      await talk([
        ['Hazel', S.flags.purse === 'returned' ? 'In one of your branches I watched you carry it back. In the other nobody did. You did it in both.' : 'In one of your branches I saw. In the other nobody did. You carry it in both.'],
        ['Hazel', 'That is the whole lesson of this Garden, and it never gets smaller: no branch is the one that doesn\'t count.'],
        ['Hazel', 'The Monastery opens when the Garden has grown. Not today.'],
      ]);
      grow(S, 'Spoke with Hazel', 'The end of the first slice.');
      persist();
      endCard('You reached the end of the first slice of the Wanderer story.');
    },
    remy: async () => {
      if (S.flags.purse === 'sold') return say('Remy', 'Pleasure doing business. I always get my end. Always.');
      await say('Remy', 'I\'m Remy. I trade. Anything for anything. Come see me if you find something worth more than it looks.');
    },
  };

  function caseSides(c) {
    if (c === 0) return [
      { label: 'Hazel saw', note: 'Someone saw you carry it back.', inherit: 'Hazel trusts you. Being seen doing right made it easier the next time.', after: 'Hazel watched from the gate as you carried the purse back. She nods once. Now somebody knows what you are like.', delta: { reach: 1 } },
      { label: 'No one saw', note: 'Nobody ever knew it was you.', inherit: 'No one thanked you. The seeds went in anyway, and you know why they did.', after: 'Nobody saw. The Archivist finds the purse on her bench and never learns who left it. The seeds go in all the same.', delta: { roots: 1 } },
    ];
    if (c === 1) return [
      { label: 'Hazel saw', note: 'You were caught.', inherit: 'Hazel saw. She never says a word, and she doesn\'t have to. In this branch you live as the one who got caught, fully.', after: 'Hazel saw you pocket it. She says nothing. She doesn\'t have to. In this branch, you are the one who got caught, all of you.', delta: { reach: -1 } },
      { label: 'No one saw', note: 'You got away with it.', inherit: 'You got away with it. You are also the only one who knows, and the beds stay bare where you can see them.', after: 'Nobody saw. Nothing happens. The beds stay bare all spring, and you walk past them every day.', delta: { light: 1 } },
    ];
    return [
      { label: 'Hazel saw', note: 'You were seen trading it.', inherit: 'Hazel saw the trade. Remy got his end. You got light, and a reputation.', after: 'Hazel saw you hand it to Remy. Remy smiles the way gods do when they\'ve been paid.', delta: { reach: -1 } },
      { label: 'No one saw', note: 'The trade went unseen.', inherit: 'Nobody saw. Remy still knows. Remy always knows his end.', after: 'Nobody saw the trade. Remy did, of course. Remy keeps an account of everyone.', delta: { light: 1 } },
    ];
  }

  // ---------------- Warden: the action RPG ----------------
  const ACTION = {
    saint: () => talk([['The Broke Saint', 'The Fen is full of Netters. Little things that add you up and tell you the sum.'], ['The Broke Saint', 'Don\'t let them. And mend at the green shrine if you\'re running low.']]),
    archivist: () => say('The Archivist', 'Something big sits in the middle of the Fen. It keeps a ledger of every branch and claims they cancel out.'),
    hazel: async () => {
      if (!S.skills.includes('Listen')) {
        await say('Hazel', 'Going to the Fen? Take this. Listen. Touch any branch of your tree and you\'ll hear what that version of you inherited.');
        learn(S, 'Listen'); hud(); persist(); toast('You learned Listen.');
      } else await say('Hazel', 'Whatever happens in the Fen happens to someone real. Every time.');
    },
    remy: rollTheBones,
    stone: rollTheBones,
    shrine: async () => { S.sap = L.maxSap(S); hud(); await say('', 'The shrine mends you. It does not add anything up.'); },
  };

  // Branch-specific changes in the Warden's split.
  const BONES = [
    { label: 'The bones fell your way', banner: 'Branch 1 of 2: the bones fell your way. Your strike is doubled.', note: 'You won the roll.', inherit: 'You won. It felt like being chosen. It wasn\'t.', apply: () => { S.strike = 2; } },
    { label: 'The bones went against you', banner: 'Branch 2 of 2: the bones went against you. Your roots thinned.', note: 'You lost the roll.', inherit: 'You lost, and went into the Fen anyway, thinner.', apply: () => { L.applyStats(S, { roots: -1 }); S.sap = L.maxSap(S); } },
  ];

  async function rollTheBones() {
    if (S.fork || S.flags.rolled) return say('Remy', 'You already rolled. Both ways. I keep the account.');
    const c = await choose('Remy', 'Roll the bones with me. Win, and your strike doubles. Lose, and your roots thin. You don\'t pick which.', ['Roll the bones', 'Walk on']);
    if (c === 1) return say('Remy', 'Suit yourself. The offer stands. Offers always do.');
    S.flags.rolled = true; S.pos = { x: 23, y: 12 };
    sfx('bones_roll');
    L.openFork(S, 'Rolled with Remy', BONES.map(b => ({ label: b.label, note: b.note, inherit: b.inherit })));
    await say('', 'The bones fall both ways. You will live each side in turn, from this same spot. Both stay on your tree.');
    beginSide(0);
  }

  function beginSide(i) {
    L.enterBranch(S, i);
    BONES[i].apply();
    world.teleport(S.pos.x, S.pos.y);
    world.spawnEnemies();
    banner(BONES[i].banner); hud(); persist();
  }

  async function bossTalk() {
    sfx('boss_appear'); bossMusic = true; tune('boss', 0.8);
    await talk([
      ['The Great Netter', 'Let me do your sums. One branch wins, one branch loses. Add them. It comes to nothing.'],
      ['The Great Netter', 'Nothing you do matters on balance. So why tend anything?'],
    ]);
  }

  async function bossBeaten() {
    busy = true;
    bossMusic = false; tune(null, 1); sfx('boss_defeated'); if (world) world.zone = null;
    grow(S, 'Faced the Great Netter', 'You stood whole in the Fen.');
    await say('The Great Netter', 'No... no sum... each branch... whole...');
    busy = false;
    if (S.fork) {
      const next = L.finishBranch(S);
      if (next >= 0) {
        await say('', 'This side is lived. Now the other side of the roll, from the same spot.');
        beginSide(next);
        return;
      }
      L.closeFork(S, {});
      banner('');
    }
    await winWarden();
  }

  async function winWarden() {
    S.flags.wardenDone = true;
    learn(S, 'Stand Whole'); S.sap = L.maxSap(S); hud(); persist();
    await say('', 'You learned Stand Whole. One more leaf of sap, in every branch from here.');
    endCard('You reached the end of the first slice of the Warden story.');
  }

  async function fallen() {
    busy = true;
    bossMusic = false; tune(null, 0.8); sfx('fall_death'); if (world) world.zone = null;
    const r = L.fall(S, 'the Fen', 'In this branch you do not come home. Hazel keeps the gate. The Archivist\'s beds wait for someone.');
    await say('', 'This branch ends here, in the Fen. It stays on your tree, withered. Nothing about it is undone.');
    if (r.resume === 'next-side') {
      await say('', 'The tree goes on from the last fork. Now the other side of the roll.');
      busy = false;
      BONES[r.side].apply();
      world.teleport(S.pos.x, S.pos.y); world.spawnEnemies(); banner(BONES[r.side].banner);
    } else {
      await say('', 'The tree goes on from the last fork, by the Gambler\'s Stone.');
      busy = false;
      banner('');
      S.pos = { x: 23, y: 12 };
      world.teleport(23, 12); world.spawnEnemies();
    }
    S.sap = Math.max(S.sap, L.maxSap(S)); world.invuln = 1.5;
    hud(); persist();
  }

  // ---------------- end card and title ----------------
  function endCard(text) {
    busy = true; setControls(false);
    bossMusic = false; sfx('win_motif'); tune('garden', 2); if (world) world.zone = 'garden';
    $('end-text').textContent = text;
    show($('end'), true);
  }

  function startGame(mode, fresh) {
    try { SND.unlock(); SND.preload(); } catch (e) { /* sound is optional */ }
    bossMusic = false; tune('garden');
    show($('title'), false);
    if (fresh) { L.clearSave(store, mode); S = L.newState(mode); S.flags.goal = mode === 'story' ? 'Talk to the people of the Garden.' : 'Find the way into the Fen, east of the Garden.'; }
    else S = L.load(store, mode) || L.newState(mode);
    if (fresh) S.pos = { x: 5, y: 8 };
    document.body.dataset.mode = mode;
    $('btn-strike').hidden = mode !== 'action';
    const boot = () => {
      if (game) { game.destroy(true); game = null; }
      game = new Phaser.Game({
        type: Phaser.AUTO, parent: 'world', backgroundColor: '#1d2b1a', pixelArt: true,
        scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
        scene: [World],
      });
      show($('hud'), true); show($('controls'), true); setControls(true);
      if (S.fork && S.fork.current != null && S.mode === 'action') banner(BONES[S.fork.current].banner);
    };
    if (fresh) prelude().then(prologue).then(() => { persist(); boot(); });
    else boot();
  }

  // The prelude: before the branching, before the bang (prelude.js). Plays before a new game.
  function prelude() {
    const P = window.BTB_PRELUDE;
    if (!P) return Promise.resolve();
    busy = true;
    let sound = false; try { sound = !!window.BTB_AUDIO && !SND.muted; } catch (e) { /* sound is optional */ }
    if (sound) tune(null);
    return P.play({ sound }).catch(() => {}).then(() => { busy = false; if (sound) tune('garden'); });
  }

  function toTitle() {
    persist(); bossMusic = false; tune(null);
    if (game) { game.destroy(true); game = null; world = null; }
    S = null; busy = false; banner('');
    ['hud', 'controls', 'end', 'tree', 'dialog', 'split'].forEach(id => show($(id), false));
    renderTitle();
    show($('title'), true);
  }

  function renderTitle() {
    for (const mode of ['story', 'action']) {
      const has = !!L.load(store, mode);
      $('cont-' + mode).hidden = !has;
      $('new-' + mode).textContent = has ? 'Start over' : 'Play';
    }
  }

  // ---------------- input ----------------
  const KEYMAP = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
  window.addEventListener('keydown', e => {
    if (KEYMAP[e.key]) { keys[KEYMAP[e.key]] = true; e.preventDefault(); return; }
    if (!S || busy) return;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'e' || e.key === 'E') { e.preventDefault(); interact(); }
    else if ((e.key === 'j' || e.key === 'J' || e.key === 'x' || e.key === 'X') && S.mode === 'action' && world) world.strike();
    else if (e.key === 't' || e.key === 'T') openTree();
  });
  window.addEventListener('keyup', e => { if (KEYMAP[e.key]) keys[KEYMAP[e.key]] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  function holdButton(el, dir) {
    const on = e => { e.preventDefault(); keys[dir] = true; el.classList.add('down'); try { el.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } };
    const off = () => { keys[dir] = false; el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => el.addEventListener(ev, off));
    el.addEventListener('contextmenu', e => e.preventDefault());
  }

  function wire() {
    ['up', 'down', 'left', 'right'].forEach(d => holdButton($('pad-' + d), d));
    $('btn-talk').addEventListener('click', e => { e.preventDefault(); interact(); });
    $('btn-strike').addEventListener('click', e => { e.preventDefault(); if (!busy && world) world.strike(); });
    $('btn-tree').addEventListener('click', () => { if (!busy) openTree(); });
    $('btn-menu').addEventListener('click', () => { if (!busy) toTitle(); });
    const snd = $('btn-sound');
    const showSnd = () => { snd.textContent = '♪'; snd.style.opacity = SND.muted ? '0.45' : '1'; snd.style.textDecoration = SND.muted ? 'line-through' : 'none'; snd.setAttribute('aria-label', SND.muted ? 'Sound off' : 'Sound on'); snd.setAttribute('aria-pressed', String(!SND.muted)); };
    if (window.BTB_AUDIO) { showSnd(); snd.addEventListener('click', () => { try { SND.unlock(); SND.toggleMute(); } catch (e) { /* optional */ } showSnd(); }); } else snd.hidden = true;
    $('tree-close').addEventListener('click', closeTree);
    $('end-walk').addEventListener('click', () => { sfx('ui_back'); show($('end'), false); busy = false; setControls(true); });
    $('end-title').addEventListener('click', toTitle);
    for (const mode of ['story', 'action']) {
      $('new-' + mode).addEventListener('click', () => startGame(mode, true));
      $('cont-' + mode).addEventListener('click', () => startGame(mode, false));
    }
    $('ctl-hold').addEventListener('click', () => setCtl('hold'));
    $('ctl-pad').addEventListener('click', () => setCtl('pad'));
    setCtl(CTL);
    $('hud-chip').addEventListener('click', () => { const o = $('hud').classList.toggle('open'); $('hud-chip').setAttribute('aria-expanded', String(o)); hud(); });
    renderTitle();
    if (!STORE) $('title-note').textContent = 'This browser won\'t keep a save here, so progress lasts until you close the page.';
  }

  // Test hooks: read-only view of state for automated checks.
  window.__btb = { get state() { return S; }, get busy() { return busy; }, keys, interact, get world() { return world; } };

  wire();
})();
