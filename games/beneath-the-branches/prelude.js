// Beneath the Branches: the prelude. Before the branching, before the bang.
// The no-dimensional stage: you are a black circle at the centre of a starfield,
// seen only when you pass in front of a star or a cloud of light.
// Whispers are quoted word for word from QCE v2, The Ground Beneath the Ought
// (62 pp., Nov 2026 build), and from the poets as v2 quotes them.
// Plays before the prologue of a new game. Skip ends it at once.
(function () {
  'use strict';

  // ---- the whispers (exact wording from v2; poem line breaks follow v2) ----
  const WHISPERS = [
    { text: 'Giordano Bruno was burned alive in Rome in 1600 for arguing, among other things, that the universe contains infinite worlds.',
      who: 'The Ground Beneath the Ought, Chapter 2' },
    { text: '. . . a sense sublime\nOf something far more deeply interfused,\nWhose dwelling is the light of setting suns,\nAnd the round ocean and the living air,\nAnd the blue sky, and in the mind of man:\nA motion and a spirit, that impels\nAll thinking things, all objects of all thought,\nAnd rolls through all things.',
      who: 'William Wordsworth, Tintern Abbey', poem: true },
    { text: 'And what if all of animated nature\nBe but organic Harps diversely framed,\nThat tremble into thought, as o’er them sweeps\nPlastic and vast, one intellectual breeze,\nAt once the Soul of each, and God of all?',
      who: 'S. T. Coleridge, The Eolian Harp', poem: true },
    // v2 cites this to The Marriage of Heaven and Hell, Plate 14. The texts checked on
    // 2026-11-29 place it in There Is No Natural Religion, series [b], IV. Left to Power;
    // only the poet is named here until he decides.
    { text: 'The bounded is loathed by its possessor. The same dull round, even of a universe, would soon become a mill with complicated wheels.',
      who: 'William Blake' },
    { text: 'in uncertainties, Mysteries, doubts, without any irritable reaching after fact and reason',
      who: 'John Keats, on negative capability' },
    { text: 'Previous ethical systems were Newtonian: built for a single trajectory through a single world, where the future self is speculative and trust between temporal selves is a gamble.',
      who: 'The Ground Beneath the Ought, Principle 8' },
    { text: 'The terror that has animated Newtonian ethics — that the end of the branch-self is the end of everything — is a misidentification of the branch-self with the being.',
      who: 'The Ground Beneath the Ought, Chapter 7' },
    { text: 'QCE is the ethics native to the physics.',
      who: 'The Ground Beneath the Ought, Principle 8' },
    { text: 'The ethical question is not which branch to choose. It is what to leave for those who follow.',
      who: 'The Ground Beneath the Ought, Chapter 3' },
  ];

  const reduced = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

  // ---- a starfield drawn in code: endless, the same stars every time you pass ----
  function hash(x, y, s) {
    let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const CELL = 240;
  const LAYERS = [
    { depth: 0.25, per: 26, size: [0.4, 1.0], bright: [0.25, 0.6], seed: 11 },
    { depth: 0.55, per: 12, size: [0.7, 1.5], bright: [0.45, 0.85], seed: 23 },
    { depth: 1.0, per: 5, size: [1.1, 2.4], bright: [0.7, 1.0], seed: 37 },
  ];
  const TINTS = ['#ffffff', '#fff4e0', '#ffe9c4', '#dfe8ff', '#cfdcff', '#ffd9b8'];
  const cellCache = new Map();
  function cellStars(L, cx, cy) {
    const key = L.seed + ':' + cx + ':' + cy;
    let c = cellCache.get(key);
    if (c) return c;
    const r = rng(Math.floor(hash(cx, cy, L.seed) * 4294967295));
    c = { stars: [], cloud: null };
    const n = L.per + Math.floor(r() * L.per * 0.6);
    for (let i = 0; i < n; i++) {
      c.stars.push({
        x: (cx + r()) * CELL, y: (cy + r()) * CELL,
        s: L.size[0] + r() * (L.size[1] - L.size[0]),
        b: L.bright[0] + r() * (L.bright[1] - L.bright[0]),
        tint: TINTS[Math.floor(r() * TINTS.length)],
        ph: r() * Math.PI * 2, sp: 0.6 + r() * 1.8,
      });
    }
    // now and then a cloud of light (a nebula cluster) on the far layer
    if (L.depth < 0.3 && r() < 0.3) {
      const hue = [205, 265, 320, 185, 30][Math.floor(r() * 5)];
      const blobs = [];
      const bx = (cx + 0.5) * CELL, by = (cy + 0.5) * CELL;
      for (let i = 0; i < 6; i++) blobs.push({ x: bx + (r() - 0.5) * CELL * 0.9, y: by + (r() - 0.5) * CELL * 0.9, rad: CELL * (0.25 + r() * 0.45), hue: hue + (r() - 0.5) * 40, a: 0.08 + r() * 0.1 });
      c.cloud = blobs;
      // a cluster of stars inside the cloud
      for (let i = 0; i < 40; i++) {
        const ang = r() * Math.PI * 2, d = Math.pow(r(), 1.7) * CELL * 0.45;
        c.stars.push({ x: bx + Math.cos(ang) * d, y: by + Math.sin(ang) * d, s: 0.5 + r() * 1.1, b: 0.5 + r() * 0.5, tint: TINTS[Math.floor(r() * 4)], ph: r() * 6.28, sp: 1 + r() * 2 });
      }
    }
    if (cellCache.size > 1500) cellCache.clear();
    cellCache.set(key, c);
    return c;
  }

  // ---- the wind harp: a soft drone made here, no files (silent when sound is off) ----
  function makeHarp() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    let ctx;
    try { ctx = new AC(); } catch (e) { return null; }
    const out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
    const now = ctx.currentTime;
    const notes = [98, 146.83, 196, 293.66, 392];   // G, D, G, D, G: open fifths
    const voices = notes.map((f, i) => {
      const o = ctx.createOscillator(); o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f;
      o.detune.value = (i - 2) * 3;
      const g = ctx.createGain(); g.gain.value = 0.0;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05 + i * 0.031;
      const lg = ctx.createGain(); lg.gain.value = 0.05 / (1 + i * 0.6);
      lfo.connect(lg); lg.connect(g.gain);
      g.gain.setValueAtTime(0.06 / (1 + i * 0.6), now);
      o.connect(g); g.connect(out); o.start(); lfo.start();
      return [o, lfo];
    });
    // wind: filtered noise that rises and falls
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.9;
    const ng = ctx.createGain(); ng.gain.value = 0.035;
    const wl = ctx.createOscillator(); wl.frequency.value = 0.07; const wg = ctx.createGain(); wg.gain.value = 260;
    wl.connect(wg); wg.connect(bp.frequency);
    noise.connect(bp); bp.connect(ng); ng.connect(out); noise.start(); wl.start();
    try { ctx.resume(); } catch (e) { /* fine */ }
    out.gain.linearRampToValueAtTime(0.9, now + 4);
    return {
      swell() { const t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(1.6, t + 1.2); out.gain.linearRampToValueAtTime(0, t + 3.2); },
      stop(fade) {
        const t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t);
        out.gain.linearRampToValueAtTime(0, t + (fade || 0.4));
        setTimeout(() => { try { voices.forEach(v => v.forEach(n => n.stop())); noise.stop(); wl.stop(); ctx.close(); } catch (e) { /* fine */ } }, ((fade || 0.4) + 0.2) * 1000);
      },
    };
  }

  // ---- the stage ----
  function play(opts) {
    opts = opts || {};
    return new Promise(resolve => {
      const root = document.getElementById('prelude');
      if (!root) { resolve('none'); return; }
      const canvas = root.querySelector('canvas');
      const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
      const textEl = document.getElementById('prelude-text');
      const whoEl = document.getElementById('prelude-who');
      const hintEl = document.getElementById('prelude-hint');
      const skipBtn = document.getElementById('prelude-skip');
      root.hidden = false;
      root.classList.remove('bang', 'gone');

      let W = 0, H = 0, dpr = 1, R = 30;
      function size() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = root.clientWidth || window.innerWidth; H = root.clientHeight || window.innerHeight;
        if (canvas) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; }
        R = Math.max(22, Math.min(W, H) * 0.07);
      }
      size();
      window.addEventListener('resize', size);

      const harp = opts.sound ? makeHarp() : null;

      // a cloud of light behind where you begin, so the first thing you see of yourself is what you block
      const home = (() => {
        const r = rng(1201), bx = W / 2, by = H / 2, m = Math.min(W, H), blobs = [], stars = [];
        for (let i = 0; i < 7; i++) blobs.push({ x: bx + (r() - 0.5) * m * 0.35, y: by + (r() - 0.5) * m * 0.3, rad: m * (0.18 + r() * 0.22), hue: 250 + (r() - 0.5) * 60, a: 0.12 + r() * 0.1 });
        for (let i = 0; i < 90; i++) { const ang = r() * 6.2832, d = Math.pow(r(), 1.5) * m * 0.32; stars.push({ x: bx + Math.cos(ang) * d, y: by + Math.sin(ang) * d, s: 0.6 + r() * 1.2, b: 0.55 + r() * 0.45, tint: TINTS[Math.floor(r() * 4)], ph: r() * 6.28, sp: 1 + r() * 2 }); }
        return { cloud: blobs, stars };
      })();

      // where the point is in the no-space, and where it drifts
      const cam = { x: 0, y: 0 };
      const drift = { x: 22, y: 7 };       // slow, steady drift (pixels a second)
      const steer = { x: 0, y: 0 };
      const keys = {};
      let hold = null, holdT = 0, holdMoved = false;

      // whisper timing
      let wi = -1, wStart = 0, phase = 'open';   // open -> whisper -> line -> bang -> done
      let t0 = performance.now(), last = t0, lineT = 0, done = false, raf = 0;
      const readTime = w => Math.min(16000, 3200 + w.text.length * 55);

      function showWhisper(i) {
        wi = i; wStart = performance.now();
        const w = WHISPERS[i];
        textEl.classList.remove('in'); whoEl.classList.remove('in');
        textEl.classList.toggle('poem', !!w.poem);
        // let the fade out finish, then the next words fade in
        setTimeout(() => {
          if (done || wi !== i) return;
          textEl.textContent = w.text; whoEl.textContent = w.who;
          void textEl.offsetWidth;
          textEl.classList.add('in'); whoEl.classList.add('in');
        }, i === 0 ? 50 : 650);
      }
      function caption(text) {
        textEl.classList.remove('poem'); textEl.textContent = text; whoEl.textContent = '';
        void textEl.offsetWidth; textEl.classList.add('in');
      }
      function next() {
        if (done) return;
        if (phase === 'open') { phase = 'whisper'; showWhisper(0); return; }
        if (phase === 'whisper') {
          if (wi < WHISPERS.length - 1) showWhisper(wi + 1);
          else startLine();
        }
      }
      function startLine() {
        phase = 'line'; lineT = performance.now();
        textEl.classList.remove('in'); whoEl.classList.remove('in');
        hintEl.classList.add('gone');
      }
      function bang() {
        if (phase === 'bang' || done) return;
        phase = 'bang';
        if (harp) harp.swell();
        root.classList.add('bang');
        setTimeout(finish, reduced ? 900 : 1700);
      }
      function finish(how) {
        if (done) return;
        done = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', size);
        window.removeEventListener('keydown', onKey, true);
        window.removeEventListener('keyup', onKeyUp, true);
        root.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        skipBtn.removeEventListener('click', onSkip);
        if (harp) harp.stop(how === 'skip' ? 0.3 : 1.5);
        try { if (root.contains(document.activeElement)) document.activeElement.blur(); } catch (e) { /* fine */ }
        root.classList.add('gone');
        setTimeout(() => { root.hidden = true; root.classList.remove('bang', 'gone'); textEl.textContent = ''; whoEl.textContent = ''; hintEl.classList.remove('gone'); }, 450);
        resolve(how === 'skip' ? 'skipped' : 'done');
      }

      // ---- input: hold to drift, tap for the next whisper, keys too ----
      function onDown(e) {
        if (e.target === skipBtn) return;
        hold = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; holdT = performance.now(); holdMoved = false;
      }
      function onMove(e) {
        if (!hold) return;
        hold.x = e.clientX; hold.y = e.clientY;
        if (Math.hypot(hold.x - hold.x0, hold.y - hold.y0) > 12) holdMoved = true;
      }
      function onUp() {
        if (!hold) return;
        const quick = performance.now() - holdT < 260 && !holdMoved;
        hold = null;
        if (quick) next();
      }
      const KEYS = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
      function onKey(e) {
        if (KEYS[e.key]) { keys[KEYS[e.key]] = true; e.preventDefault(); e.stopPropagation(); return; }
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); next(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish('skip'); }
      }
      function onKeyUp(e) { if (KEYS[e.key]) { keys[KEYS[e.key]] = false; e.stopPropagation(); } }
      function onSkip(e) { e.preventDefault(); e.stopPropagation(); finish('skip'); }
      root.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      window.addEventListener('keydown', onKey, true);
      window.addEventListener('keyup', onKeyUp, true);
      skipBtn.addEventListener('click', onSkip);

      const touch = (() => { try { return window.matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();
      hintEl.textContent = touch ? 'Hold the screen to drift. Tap for the next whisper.' : 'Hold the mouse, or use the arrows, to drift. Space for the next whisper.';
      caption('Before the branching.');

      // no canvas (an old browser or a test): the words still play, the stars don't
      if (!ctx) {
        if (opts.instant) finish('done');
        return;
      }

      // ---- one frame ----
      function frame(now) {
        if (done) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        const t = (now - t0) / 1000;

        // steering
        let sx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), sy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
        if (hold && (holdMoved || now - holdT > 260)) {
          const dx = hold.x - W / 2, dy = hold.y - H / 2, m = Math.hypot(dx, dy) || 1;
          sx = dx / m; sy = dy / m;
        }
        const speed = reduced ? 70 : 140;
        steer.x += (sx * speed - steer.x) * Math.min(1, dt * 2.5);
        steer.y += (sy * speed - steer.y) * Math.min(1, dt * 2.5);
        const slow = phase === 'line' || phase === 'bang' ? 0.2 : 1;
        cam.x += (drift.x + steer.x) * dt * slow; cam.y += (drift.y + steer.y) * dt * slow;

        // auto-advance the whispers
        if (phase === 'open' && now - t0 > 3600) next();
        else if (phase === 'whisper' && now - wStart > readTime(WHISPERS[wi])) next();
        else if (phase === 'line' && now - lineT > (reduced ? 1400 : 2600)) bang();

        // draw
        const c = ctx;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
        for (const L of LAYERS) {
          const ox = cam.x * L.depth, oy = cam.y * L.depth;
          const x0 = Math.floor((ox - 40) / CELL), x1 = Math.floor((ox + W + 40) / CELL);
          const y0 = Math.floor((oy - 40) / CELL), y1 = Math.floor((oy + H + 40) / CELL);
          const cells = [];
          for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) cells.push(cellStars(L, cx, cy));
          if (L === LAYERS[0]) cells.push(home);
          for (const cell of cells) {
            if (cell.cloud) {
              c.globalCompositeOperation = 'lighter';
              for (const b of cell.cloud) {
                const px = b.x - ox, py = b.y - oy;
                const g = c.createRadialGradient(px, py, 0, px, py, b.rad);
                g.addColorStop(0, 'hsla(' + b.hue + ',70%,62%,' + b.a + ')');
                g.addColorStop(0.5, 'hsla(' + (b.hue + 20) + ',60%,45%,' + (b.a * 0.45) + ')');
                g.addColorStop(1, 'hsla(' + b.hue + ',60%,30%,0)');
                c.fillStyle = g; c.fillRect(px - b.rad, py - b.rad, b.rad * 2, b.rad * 2);
              }
              c.globalCompositeOperation = 'source-over';
            }
            for (const s of cell.stars) {
              const px = s.x - ox, py = s.y - oy;
              if (px < -6 || py < -6 || px > W + 6 || py > H + 6) continue;
              const tw = reduced ? 1 : 0.75 + 0.25 * Math.sin(t * s.sp + s.ph);
              c.globalAlpha = s.b * tw;
              c.fillStyle = s.tint;
              if (s.s > 1.7) {
                c.beginPath(); c.arc(px, py, s.s, 0, 6.2832); c.fill();
                c.globalAlpha = s.b * tw * 0.18; c.beginPath(); c.arc(px, py, s.s * 3, 0, 6.2832); c.fill();
              } else c.fillRect(px - s.s / 2, py - s.s / 2, s.s, s.s);
            }
          }
        }
        c.globalAlpha = 1;

        // you: a black circle. No outline, no glow. You are only what you block.
        const cx = W / 2, cy = H / 2;
        c.fillStyle = '#000';
        c.beginPath(); c.arc(cx, cy, R, 0, 6.2832); c.fill();

        // the first dimension: a line opens out of the point
        if (phase === 'line' || phase === 'bang') {
          const k = Math.min(1, (now - lineT) / (reduced ? 1200 : 2400));
          const e = 1 - Math.pow(1 - k, 3);
          const half = e * (W / 2 + 20);
          const g = c.createLinearGradient(cx - half, 0, cx + half, 0);
          g.addColorStop(0, 'rgba(255,246,220,0)'); g.addColorStop(0.5, 'rgba(255,246,220,' + (0.9 * e) + ')'); g.addColorStop(1, 'rgba(255,246,220,0)');
          c.fillStyle = g; c.fillRect(cx - half, cy - 0.75, half * 2, 1.5);
        }

        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
    });
  }

  window.BTB_PRELUDE = { play, WHISPERS };
})();
