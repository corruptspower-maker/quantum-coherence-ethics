// Beneath the Branches: all art is drawn by code into canvases. No image files.
(function (root) {
  'use strict';
  const T = 16;

  // Seeded random so the world looks the same every time.
  function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; }; }

  // ---------- characters, as pixel rows ----------
  const HEAD_DOWN = [
    '................',
    '.....kkkkkk.....',
    '....khhhhhhk....',
    '...kHhhhhhhHk...',
    '..kkkkkkkkkkkk..',
    '....kssssssk....',
    '....ksekkesk....',
    '....kssssssk....',
    '.....kSSSSk.....',
  ];
  const HEAD_UP = [
    '................',
    '.....kkkkkk.....',
    '....khhhhhhk....',
    '...kHhhhhhhHk...',
    '..kkkkkkkkkkkk..',
    '....kcccccck....',
    '....kcccccck....',
    '....kcccccck....',
    '.....kSSSSk.....',
  ];
  const HEAD_SIDE = [
    '................',
    '.....kkkkkk.....',
    '....khhhhhhk....',
    '...kHhhhhhhHkk..',
    '..kkkkkkkkkkkkk.',
    '.....kcsssssk...',
    '.....kcsssesk...',
    '.....kcssssssk..',
    '......kSSSSk....',
  ];
  const BODY = [
    '....kggggggk....',
    '...kgggggggGk...',
    '...ksgggggGsk...',
    '....kGGGGGGk....',
  ];
  const BODY_SIDE = [
    '.....kgggggk....',
    '.....kggggGk....',
    '.....kgsggGk....',
    '.....kGGGGGk....',
  ];
  const LEGS = [
    ['....kbbkkbbk....', '....kbbkkbbk....', '....kkk..kkk....'],
    ['....kbbkkbbk....', '...kbbk..kbbk...', '...kkk....kkk...'],
  ];
  const LEGS_SIDE = [
    ['.....kbbbbk.....', '.....kbbbbk.....', '.....kkkkkk.....'],
    ['.....kbbkbbk....', '....kbbk.kbbk...', '....kkk...kkk...'],
  ];

  const ROBE = [
    '................',
    '......kkkk......',
    '.....kccccck....',
    '....kccccccck...',
    '....kcssssck....',
    '....ksekkesk....',
    '....kssssssk....',
    '.....kSSSSk.....',
    '....krrrrrrk....',
    '...krrrrrrrRk...',
    '...ksrrrrrrsk...',
    '...krrrrrrrRk...',
    '...krrrrrrrRk...',
    '..krrrrrrrrRRk..',
    '..kRRRRRRRRRRk..',
    '...kkkkkkkkkk...',
  ];

  const WISP = [
    ['................',
     '......kkkk......',
     '....kkwwwwkk....',
     '...kwwwwwwwwk...',
     '..kwwWwwwwWwwk..',
     '..kwweewweewwk..',
     '..kwweewweewwk..',
     '..kwwwwwwwwwwk..',
     '..kwwwwkkwwwwk..',
     '..kwwwwwwwwwwk..',
     '..kWwwwwwwwwWk..',
     '..kWWwwwwwwWWk..',
     '...kWkWwwWkWk...',
     '...k.kWkkWk.k...',
     '......k..k......',
     '................'],
    ['................',
     '................',
     '......kkkk......',
     '....kkwwwwkk....',
     '...kwwwwwwwwk...',
     '..kwwWwwwwWwwk..',
     '..kwweewweewwk..',
     '..kwweewweewwk..',
     '..kwwwwwwwwwwk..',
     '..kwwwwkkwwwwk..',
     '..kWwwwwwwwwWk..',
     '..kWWwwwwwwWWk..',
     '..kWkWwwwwWkWk..',
     '...k.kWkkWk.k...',
     '.....k....k.....',
     '................'],
  ];

  function fixRows(rows) { return rows.map(r => (r + '................').slice(0, 16)); }

  function drawRows(ctx, rows, pal, ox, oy, flip) {
    rows = fixRows(rows);
    for (let y = 0; y < rows.length; y++) {
      for (let x = 0; x < 16; x++) {
        const ch = rows[y][flip ? 15 - x : x];
        const col = pal[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }

  const PLAYER_PAL = { k: '#2b2133', h: '#e0b04c', H: '#a8722a', s: '#f1c7a0', S: '#c98f6b', e: '#2b2133', c: '#7a4b2a', g: '#4f8a4b', G: '#2f5e33', b: '#6b4a32' };
  const NPCS = {
    archivist: { k: '#241c2e', c: '#c9c3cf', s: '#eac2a0', S: '#bf8d6c', e: '#241c2e', r: '#33508a', R: '#1f3361' },
    hazel:     { k: '#22201a', c: '#8a5a2b', s: '#e8bf98', S: '#b98762', e: '#22201a', r: '#7d8f3a', R: '#4f5e22' },
    saint:     { k: '#26221f', c: '#d8cfa8', s: '#e9c4a2', S: '#b98c6a', e: '#26221f', r: '#8b7d6b', R: '#5e5346' },
    remy:      { k: '#1d1626', c: '#1d1626', s: '#f0c9a6', S: '#c4936e', e: '#c0392b', r: '#c99a2e', R: '#7c5a12' },
  };

  function characterSheet(pal) {
    // 6 frames, 16x16 each: down0 down1 up0 up1 side0 side1
    const c = document.createElement('canvas'); c.width = 96; c.height = 16;
    const ctx = c.getContext('2d');
    const frames = [
      [HEAD_DOWN, BODY, LEGS[0]], [HEAD_DOWN, BODY, LEGS[1]],
      [HEAD_UP, BODY, LEGS[0]], [HEAD_UP, BODY, LEGS[1]],
      [HEAD_SIDE, BODY_SIDE, LEGS_SIDE[0]], [HEAD_SIDE, BODY_SIDE, LEGS_SIDE[1]],
    ];
    frames.forEach((f, i) => drawRows(ctx, [].concat(f[0], f[1], f[2]), pal, i * 16, 0, false));
    return c;
  }

  function robeSprite(pal, halo) {
    const c = document.createElement('canvas'); c.width = 16; c.height = 18;
    const ctx = c.getContext('2d');
    if (halo) { ctx.fillStyle = '#f5d76e'; ctx.fillRect(5, 0, 6, 1); ctx.fillRect(4, 1, 1, 1); ctx.fillRect(11, 1, 1, 1); }
    drawRows(ctx, ROBE, pal, 0, 2, false);
    if (pal === NPCS.saint) { ctx.fillStyle = '#b5543c'; ctx.fillRect(5, 11, 2, 2); ctx.fillStyle = '#4c7a9c'; ctx.fillRect(10, 13, 2, 2); }
    if (pal === NPCS.remy) { ctx.fillStyle = '#f7e08a'; ctx.fillRect(7, 10, 2, 1); ctx.fillRect(7, 12, 2, 1); ctx.fillRect(7, 14, 2, 1); }
    return c;
  }

  function wispSheet(light, dark, eye) {
    const c = document.createElement('canvas'); c.width = 32; c.height = 16;
    const ctx = c.getContext('2d');
    const pal = { k: '#1b1824', w: light, W: dark, e: eye };
    WISP.forEach((rows, i) => drawRows(ctx, rows, pal, i * 16, 0, false));
    return c;
  }

  // ---------- tiles, drawn procedurally ----------
  function speckle(ctx, ox, oy, r, base, dots) {
    ctx.fillStyle = base; ctx.fillRect(ox, oy, T, T);
    for (const [col, n] of dots) { ctx.fillStyle = col; for (let i = 0; i < n; i++) ctx.fillRect(ox + Math.floor(r() * T), oy + Math.floor(r() * T), 1, 1); }
  }

  const TILE = {
    grass(ctx, x, y, r) { speckle(ctx, x, y, r, '#5f9e4f', [['#6fb05a', 14], ['#4d8a41', 10], ['#7cc066', 3]]); },
    flowers(ctx, x, y, r) {
      TILE.grass(ctx, x, y, r);
      const cols = ['#f2d16b', '#e88aa8', '#f4f1e6', '#b48ce0'];
      for (let i = 0; i < 4; i++) { const px = x + 2 + Math.floor(r() * 12), py = y + 2 + Math.floor(r() * 12); ctx.fillStyle = cols[Math.floor(r() * cols.length)]; ctx.fillRect(px, py, 2, 2); ctx.fillStyle = '#3e7a35'; ctx.fillRect(px, py + 2, 1, 1); }
    },
    path(ctx, x, y, r) { speckle(ctx, x, y, r, '#cfae74', [['#b8955c', 14], ['#e0c48d', 8], ['#9c7d4c', 3]]); },
    hedge(ctx, x, y, r) {
      ctx.fillStyle = '#244d2a'; ctx.fillRect(x, y, T, T);
      for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#2f6636' : '#3b7a40'; const cx = x + 1 + Math.floor(r() * 12), cy = y + 1 + Math.floor(r() * 11); ctx.fillRect(cx, cy, 4, 3); }
      ctx.fillStyle = '#4f9452'; for (let i = 0; i < 6; i++) ctx.fillRect(x + Math.floor(r() * 15), y + Math.floor(r() * 8), 1, 1);
      ctx.fillStyle = '#17331c'; ctx.fillRect(x, y + 14, T, 2);
    },
    tree(ctx, x, y, r) {
      ground(ctx, x, y, r);
      ctx.fillStyle = '#2a4a24'; ctx.beginPath(); ctx.ellipse(x + 8, y + 14, 6, 2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#6b4526'; ctx.fillRect(x + 7, y + 10, 3, 5);
      ctx.fillStyle = '#2f6b33'; ctx.beginPath(); ctx.arc(x + 8, y + 7, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#3f8a3f'; ctx.beginPath(); ctx.arc(x + 7, y + 6, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#5aa64f'; ctx.fillRect(x + 5, y + 3, 2, 2); ctx.fillRect(x + 9, y + 5, 1, 1);
    },
    water(ctx, x, y, r) {
      ctx.fillStyle = '#3a76b8'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#5b97d4'; for (let i = 0; i < 3; i++) { const wy = y + 3 + i * 5, wx = x + Math.floor(r() * 8); ctx.fillRect(wx, wy, 5, 1); }
      ctx.fillStyle = '#2d5f98'; ctx.fillRect(x + Math.floor(r() * 12), y + Math.floor(r() * 14), 3, 1);
    },
    roof(ctx, x, y, r) {
      ctx.fillStyle = '#8c3b2e'; ctx.fillRect(x, y, T, T);
      for (let row = 0; row < 4; row++) { ctx.fillStyle = '#6e2b22'; ctx.fillRect(x, y + row * 4 + 3, T, 1); ctx.fillStyle = '#a5503f'; for (let c = (row % 2) * 3; c < T; c += 6) ctx.fillRect(x + c, y + row * 4, 1, 3); }
    },
    wall(ctx, x, y) {
      ctx.fillStyle = '#e8d9b5'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#cdb98f'; for (let i = 0; i < 4; i++) ctx.fillRect(x, y + i * 4 + 3, T, 1);
      ctx.fillStyle = '#7b5a3a'; ctx.fillRect(x, y, 1, T); ctx.fillRect(x + 15, y, 1, T);
    },
    window(ctx, x, y) { TILE.wall(ctx, x, y); ctx.fillStyle = '#5a3d27'; ctx.fillRect(x + 3, y + 3, 10, 9); ctx.fillStyle = '#f2d98a'; ctx.fillRect(x + 4, y + 4, 8, 7); ctx.fillStyle = '#5a3d27'; ctx.fillRect(x + 7, y + 4, 2, 7); ctx.fillRect(x + 4, y + 7, 8, 1); },
    door(ctx, x, y) { TILE.wall(ctx, x, y); ctx.fillStyle = '#4a2f1d'; ctx.fillRect(x + 3, y + 2, 10, 14); ctx.fillStyle = '#7a4e2e'; ctx.fillRect(x + 4, y + 3, 8, 13); ctx.fillStyle = '#e0b04c'; ctx.fillRect(x + 10, y + 9, 1, 2); },
    pillar(ctx, x, y, r) {
      TILE.grass(ctx, x, y, r);
      ctx.fillStyle = '#6d6a7a'; ctx.fillRect(x + 3, y, 10, T); ctx.fillStyle = '#8f8c9e'; ctx.fillRect(x + 4, y, 3, T); ctx.fillStyle = '#4a4757'; ctx.fillRect(x + 3, y + 14, 10, 2);
      ctx.fillStyle = '#c25bff'; ctx.fillRect(x + 9, y + 4, 2, 1); ctx.fillStyle = '#4ff0d0'; ctx.fillRect(x + 6, y + 9, 3, 1);
    },
    gate(ctx, x, y, r) {
      TILE.path(ctx, x, y, r);
      ctx.fillStyle = '#2b2838'; ctx.fillRect(x, y, T, T);
      for (let i = 0; i < 14; i++) { ctx.fillStyle = ['#c25bff', '#4ff0d0', '#ff5b8a', '#ffffff'][i % 4]; ctx.fillRect(x + Math.floor(r() * 15), y + Math.floor(r() * 15), 1 + Math.floor(r() * 3), 1); }
      ctx.fillStyle = '#6d6a7a'; ctx.fillRect(x, y, T, 2);
    },
    bench(ctx, x, y, r) { ground(ctx, x, y, r); ctx.fillStyle = '#5a3d27'; ctx.fillRect(x + 1, y + 6, 14, 5); ctx.fillStyle = '#8a5f3c'; ctx.fillRect(x + 1, y + 6, 14, 2); ctx.fillStyle = '#3e2a1b'; ctx.fillRect(x + 2, y + 11, 2, 3); ctx.fillRect(x + 12, y + 11, 2, 3); },
    bed(ctx, x, y, r) { ctx.fillStyle = '#6b4a32'; ctx.fillRect(x, y, T, T); ctx.fillStyle = '#56392452'; for (let i = 0; i < 4; i++) { ctx.fillStyle = '#5a3c27'; ctx.fillRect(x, y + i * 4 + 1, T, 2); } ctx.fillStyle = '#7d5a3f'; for (let i = 0; i < 6; i++) ctx.fillRect(x + Math.floor(r() * 15), y + Math.floor(r() * 15), 1, 1); },
    sprouts(ctx, x, y, r) { TILE.bed(ctx, x, y, r); for (let i = 0; i < 4; i++) { const px = x + 2 + i * 4, py = y + 3 + (i % 2) * 6; ctx.fillStyle = '#5fbf4f'; ctx.fillRect(px, py, 1, 3); ctx.fillRect(px - 1, py, 1, 1); ctx.fillRect(px + 1, py + 1, 1, 1); ctx.fillStyle = '#f2d16b'; if (i % 2) ctx.fillRect(px, py - 1, 1, 1); } },
    stone(ctx, x, y, r) { ground(ctx, x, y, r); ctx.fillStyle = '#2a3020'; ctx.fillRect(x + 2, y + 14, 12, 2); ctx.fillStyle = '#5c5a66'; ctx.fillRect(x + 3, y + 3, 10, 12); ctx.fillRect(x + 2, y + 5, 12, 9); ctx.fillStyle = '#8a8896'; ctx.fillRect(x + 4, y + 4, 6, 2); ctx.fillRect(x + 3, y + 6, 2, 4); ctx.fillStyle = '#3e3c48'; ctx.fillRect(x + 12, y + 6, 1, 8); ctx.fillRect(x + 4, y + 14, 8, 1); ctx.fillStyle = '#e0b04c'; ctx.fillRect(x + 5, y + 7, 2, 2); ctx.fillRect(x + 7, y + 9, 2, 2); ctx.fillRect(x + 9, y + 11, 2, 2); },
    marsh(ctx, x, y, r) { speckle(ctx, x, y, r, '#4e5e3a', [['#5d6e45', 14], ['#3f4c2e', 12], ['#6c7f4f', 3]]); if (r() < 0.35) { ctx.fillStyle = '#3d5a5e'; ctx.fillRect(x + 3 + Math.floor(r() * 6), y + 4 + Math.floor(r() * 8), 5, 2); } },
    reeds(ctx, x, y, r) { TILE.marsh(ctx, x, y, r); for (let i = 0; i < 5; i++) { const px = x + 2 + i * 3; ctx.fillStyle = '#8c9a4c'; ctx.fillRect(px, y + 5 + (i % 2) * 2, 1, 9); ctx.fillStyle = '#6b4a32'; ctx.fillRect(px, y + 3 + (i % 2) * 2, 1, 3); } },
    pool(ctx, x, y, r) { TILE.marsh(ctx, x, y, r); ctx.fillStyle = '#2f4b4f'; ctx.fillRect(x + 1, y + 2, 14, 12); ctx.fillStyle = '#466a6e'; ctx.fillRect(x + 3, y + 5, 5, 1); ctx.fillRect(x + 8, y + 9, 4, 1); },
    shrine(ctx, x, y, r) { TILE.marsh(ctx, x, y, r); ctx.fillStyle = '#6d6a7a'; ctx.fillRect(x + 4, y + 5, 8, 10); ctx.fillStyle = '#8f8c9e'; ctx.fillRect(x + 5, y + 6, 6, 2); ctx.fillStyle = '#7cf0a0'; ctx.fillRect(x + 7, y + 9, 2, 3); ctx.fillRect(x + 6, y + 10, 4, 1); },
    sign(ctx, x, y, r) { ground(ctx, x, y, r); ctx.fillStyle = '#5a3d27'; ctx.fillRect(x + 7, y + 8, 2, 7); ctx.fillStyle = '#8a5f3c'; ctx.fillRect(x + 2, y + 3, 12, 6); ctx.fillStyle = '#3e2a1b'; ctx.fillRect(x + 4, y + 5, 8, 1); ctx.fillRect(x + 4, y + 7, 5, 1); },
  };

  let BASE = 'grass';
  function ground(ctx, x, y, r) { TILE[BASE](ctx, x, y, r); }
  // base: the ground under trees, stones, benches and signs ('grass' or 'marsh').
  function drawTile(ctx, name, tx, ty, base) {
    BASE = base === 'marsh' ? 'marsh' : 'grass';
    const fn = TILE[name] || TILE.grass;
    fn(ctx, tx * T, ty * T, rng(tx * 7919 + ty * 104729 + 13));
  }

  const api = { T, rng, characterSheet, robeSprite, wispSheet, drawTile, PLAYER_PAL, NPCS, TILE_NAMES: Object.keys(TILE), _rows: { HEAD_DOWN, HEAD_UP, HEAD_SIDE, BODY, BODY_SIDE, LEGS, LEGS_SIDE, ROBE, WISP } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ART = api;
})(typeof window !== 'undefined' ? window : globalThis);
