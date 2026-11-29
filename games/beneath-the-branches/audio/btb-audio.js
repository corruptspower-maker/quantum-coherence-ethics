// Beneath the Branches: sound and music player (standalone, no Phaser needed).
// Include with:  <script src="audio/btb-audio.js" data-base="audio/"></script>
// Then call BTB_AUDIO.unlock() from the first tap/key (mobile browsers need a gesture),
// BTB_AUDIO.play('sword_hit'), BTB_AUDIO.music('garden'), BTB_AUDIO.music(null) to stop.
(function () {
  'use strict';
  const script = document.currentScript;
  const BASE = (script && script.dataset.base) || 'audio/';

  // Names with numbered variants: play('step_grass') picks one, never the same twice running.
  const VARIANTS = { step_grass: 3, step_marsh: 3, sword_swing: 2, wisp_whisper: 2 };
  // Slight pitch wobble so repeats don't sound mechanical.
  const WOBBLE = { step_grass: 0.06, step_marsh: 0.06, sword_swing: 0.05, sword_hit: 0.04, wisp_hurt: 0.05, text_blip: 0.08, ui_move: 0.03 };
  const LEVEL = { step_grass: 0.35, step_marsh: 0.4, text_blip: 0.25, ui_move: 0.5, wisp_whisper: 0.6 };
  const THEMES = { garden: 'garden_theme', fen: 'fen_theme', boss: 'boss_theme' };
  const SFX = ['step_grass_1', 'step_grass_2', 'step_grass_3', 'step_marsh_1', 'step_marsh_2', 'step_marsh_3',
    'ui_move', 'ui_select', 'ui_back', 'text_blip', 'tree_open', 'tree_close', 'branch_grow', 'branch_wither',
    'skill_learn', 'bones_roll', 'sword_swing_1', 'sword_swing_2', 'sword_hit', 'wisp_hurt', 'wisp_whisper_1',
    'wisp_whisper_2', 'wisp_fade', 'player_hurt', 'boss_appear', 'boss_hit', 'boss_defeated', 'fall_death', 'win_motif'];

  const probe = document.createElement('audio');
  const EXT = probe.canPlayType && probe.canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp4';

  const prefs = (() => { try { return JSON.parse(localStorage.getItem('btb-audio')) || {}; } catch (e) { return {}; } })();
  const state = { music: prefs.music != null ? prefs.music : 0.6, sfx: prefs.sfx != null ? prefs.sfx : 0.9, muted: !!prefs.muted };
  function savePrefs() { try { localStorage.setItem('btb-audio', JSON.stringify(state)); } catch (e) { /* no storage */ } }

  let ctx = null, master, sfxBus, musicBus, duckGain;
  const cache = {};
  const last = {};
  let current = null; // { name, src, gain }
  let wanted = null;  // theme asked for before unlock

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    duckGain = ctx.createGain(); duckGain.connect(master);
    musicBus = ctx.createGain(); musicBus.connect(duckGain);
    apply();
    return ctx;
  }
  function apply() {
    if (!ctx) return;
    master.gain.value = state.muted ? 0 : 1;
    sfxBus.gain.value = state.sfx;
    musicBus.gain.value = state.music;
  }

  function url(name) { return BASE + (name.endsWith('_theme') ? 'music/' : 'sfx/') + name + '.' + EXT; }

  function load(name) {
    if (!ensure()) return Promise.resolve(null);
    if (!cache[name]) {
      cache[name] = fetch(url(name))
        .then(r => { if (!r.ok) throw new Error(r.status + ' ' + name); return r.arrayBuffer(); })
        .then(b => new Promise((res, rej) => ctx.decodeAudioData(b, res, rej)))
        .catch(e => { console.warn('[audio]', e); delete cache[name]; return null; });
    }
    return cache[name];
  }

  function resolve(name) {
    const n = VARIANTS[name];
    if (!n) return name;
    let i;
    do { i = 1 + Math.floor(Math.random() * n); } while (n > 1 && i === last[name]);
    last[name] = i;
    return name + '_' + i;
  }

  const api = {
    ext: EXT,
    // Call from the first user gesture (tap / key). Safe to call often.
    unlock() {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
      if (wanted !== null) { const w = wanted; wanted = null; api.music(w); }
    },
    // Fetch and decode everything up front (about 2 MB). Optional; play() loads on demand.
    preload(list) { return Promise.all((list || SFX.concat(Object.values(THEMES))).map(load)); },
    play(name, opts) {
      opts = opts || {};
      if (!ensure() || state.muted) return;
      const base = name, file = resolve(name);
      load(file).then(buf => {
        if (!buf) return;
        const src = ctx.createBufferSource(); src.buffer = buf;
        const w = opts.wobble != null ? opts.wobble : (WOBBLE[base] || 0);
        src.playbackRate.value = (opts.rate || 1) * (1 + (Math.random() * 2 - 1) * w);
        const g = ctx.createGain(); g.gain.value = (opts.volume != null ? opts.volume : 1) * (LEVEL[base] || 1);
        src.connect(g); g.connect(sfxBus); src.start();
      });
    },
    // music('garden' | 'fen' | 'boss' | null). Crossfades over `fade` seconds.
    music(theme, fade) {
      fade = fade == null ? 1.5 : fade;
      const name = theme ? THEMES[theme] || theme : null;
      if (!ctx || ctx.state !== 'running') { wanted = theme; if (!ctx) return; }
      if (current && current.name === name) return;
      const now = ctx.currentTime;
      if (current && current.src) {
        const old = current;
        old.gain.gain.cancelScheduledValues(now);
        old.gain.gain.setValueAtTime(old.gain.gain.value, now);
        old.gain.gain.linearRampToValueAtTime(0, now + fade);
        old.src.stop(now + fade + 0.05);
      }
      current = null;
      if (!name) return;
      const mine = { name };
      current = mine;
      load(name).then(buf => {
        if (!buf || current !== mine) return;
        const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
        const g = ctx.createGain(); g.gain.value = 0;
        src.connect(g); g.connect(musicBus);
        const t = ctx.currentTime;
        g.gain.linearRampToValueAtTime(1, t + fade);
        src.start();
        mine.src = src; mine.gain = g;
      });
    },
    // Lower the music while a dialogue or the Soul Tree is open.
    duck(on) {
      if (!ctx) return;
      const t = ctx.currentTime;
      duckGain.gain.cancelScheduledValues(t);
      duckGain.gain.setValueAtTime(duckGain.gain.value, t);
      duckGain.gain.linearRampToValueAtTime(on ? 0.45 : 1, t + 0.4);
    },
    setVolume(kind, v) { state[kind] = Math.max(0, Math.min(1, v)); apply(); savePrefs(); },
    toggleMute() { state.muted = !state.muted; apply(); savePrefs(); return state.muted; },
    get muted() { return state.muted; },
    // Pause everything when the app goes to the background (phones).
    suspend() { if (ctx && ctx.state === 'running') ctx.suspend(); },
    resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); },
  };

  document.addEventListener('visibilitychange', () => { if (document.hidden) api.suspend(); else api.resume(); });
  window.BTB_AUDIO = api;
})();
