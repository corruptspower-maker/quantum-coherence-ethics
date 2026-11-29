// Beneath the Branches: pure game state. No Phaser, no DOM, so it can be tested in node.
(function (root) {
  'use strict';

  const BASE_SAP = 3;

  function newState(mode) {
    return {
      v: 1,
      mode: mode,                 // 'story' | 'action'
      stats: { roots: 1, reach: 1, light: 2 },
      strike: 1,
      sap: BASE_SAP + 1,
      skills: [],
      flags: {},
      pos: { x: 6, y: 12 },
      tree: { nodes: [{ id: 'n0', parent: null, label: 'You', kind: 'trunk', note: 'The seed. Everything you do goes in here.' }], next: 1 },
      trunk: 'n0',                // the node play is currently growing from
      fork: null,                 // the most recent fork, for the fall rule
    };
  }

  function maxSap(s) { return BASE_SAP + s.stats.roots + (s.skills.includes('Stand Whole') ? 1 : 0); }

  function node(s, id) { return s.tree.nodes.find(n => n.id === id) || null; }

  function children(s, id) { return s.tree.nodes.filter(n => n.parent === id); }

  function addNode(s, parent, label, kind, note, inherit) {
    if (!node(s, parent)) throw new Error('no parent ' + parent);
    const id = 'n' + s.tree.next++;
    s.tree.nodes.push({ id, parent, label, kind: kind || 'branch', note: note || '', inherit: inherit || '' });
    return id;
  }

  // Grow the trunk by one choice. What you do goes in at the trunk.
  function grow(s, label, note, kind) {
    s.trunk = addNode(s, s.trunk, label, kind || 'trunk', note);
    return s.trunk;
  }

  function applyStats(s, delta) {
    for (const k of Object.keys(delta || {})) {
      if (!(k in s.stats)) continue;
      s.stats[k] = Math.max(0, s.stats[k] + delta[k]);
    }
    s.sap = Math.min(s.sap, maxSap(s));
  }

  function learn(s, skill) {
    if (!s.skills.includes(skill)) s.skills.push(skill);
    return s.skills;
  }

  // A split you don't choose. Each side becomes a branch off the trunk.
  // The snapshot lets each side be played from the same starting point.
  function openFork(s, label, sides) {
    const at = grow(s, label, 'A split you did not choose.', 'fork');
    const snap = snapshot(s);
    const branches = sides.map(side => addNode(s, at, side.label, 'branch', side.note || '', side.inherit || ''));
    s.fork = { at, snap, branches, played: [], current: null };
    return s.fork;
  }

  function enterBranch(s, i) {
    const f = s.fork;
    if (!f) throw new Error('no fork');
    restore(s, f.snap);
    f.current = i;
    s.trunk = f.branches[i];
    return s.trunk;
  }

  // Finish the side being played. Returns the index of the next unplayed side, or -1.
  function finishBranch(s) {
    const f = s.fork;
    if (!f || f.current == null) return -1;
    if (!f.played.includes(f.current)) f.played.push(f.current);
    for (let i = 0; i < f.branches.length; i++) if (!f.played.includes(i)) return i;
    return -1;
  }

  // After every side is played, play goes on along what the sides share: the fork itself.
  function closeFork(s, sharedDelta) {
    const f = s.fork;
    if (!f) return;
    restore(s, f.snap);
    s.trunk = f.at;
    applyStats(s, sharedDelta);
    s.fork = null;
  }

  // The fall rule. The branch ends and stays on the tree, withered.
  // Play goes back to the last fork; nothing about the fallen branch is undone.
  function fall(s, where, leftBehind) {
    const withered = addNode(s, s.trunk, 'Fell: ' + where, 'withered',
      'This branch ended here. It stays on your tree.', leftBehind || '');
    const f = s.fork;
    if (f && f.current != null) {
      if (!f.played.includes(f.current)) f.played.push(f.current);
      let nextSide = -1;
      for (let i = 0; i < f.branches.length; i++) if (!f.played.includes(i)) { nextSide = i; break; }
      if (nextSide >= 0) { enterBranch(s, nextSide); return { withered, resume: 'next-side', side: nextSide }; }
      closeFork(s, {});
      return { withered, resume: 'fork-closed' };
    }
    // No open fork: go back to the last trunk point with full sap. The withered twig remains.
    s.sap = maxSap(s);
    return { withered, resume: 'trunk' };
  }

  function snapshot(s) {
    return JSON.parse(JSON.stringify({ stats: s.stats, strike: s.strike, sap: s.sap, skills: s.skills, flags: s.flags, pos: s.pos }));
  }

  function restore(s, snap) {
    const c = JSON.parse(JSON.stringify(snap));
    s.stats = c.stats; s.strike = c.strike; s.sap = c.sap;
    // What you have learned stays learned: skills are kept across sides.
    s.skills = Array.from(new Set([].concat(s.skills || [], c.skills))); s.flags = c.flags; s.pos = c.pos;
  }

  // Tidy layout for drawing the tree: leaves get x slots in order, parents sit over their children.
  function layout(s) {
    const pos = {};
    let slot = 0;
    let maxDepth = 0;
    function walk(id, depth) {
      maxDepth = Math.max(maxDepth, depth);
      const kids = children(s, id);
      if (!kids.length) { pos[id] = { x: slot++, d: depth }; return pos[id].x; }
      const xs = kids.map(k => walk(k.id, depth + 1));
      pos[id] = { x: (Math.min(...xs) + Math.max(...xs)) / 2, d: depth };
      return pos[id].x;
    }
    walk('n0', 0);
    return { pos, width: Math.max(1, slot), depth: maxDepth };
  }

  function save(storage, s) {
    try { storage.setItem('btb-save-' + s.mode, JSON.stringify(s)); return true; } catch (e) { return false; }
  }

  function load(storage, mode) {
    try {
      const raw = storage.getItem('btb-save-' + mode);
      if (!raw) return null;
      const s = JSON.parse(raw);
      return s && s.v === 1 && s.mode === mode ? s : null;
    } catch (e) { return null; }
  }

  function clearSave(storage, mode) { try { storage.removeItem('btb-save-' + mode); } catch (e) { /* no storage */ } }

  const api = { newState, maxSap, node, children, addNode, grow, applyStats, learn, openFork, enterBranch, finishBranch, closeFork, fall, layout, save, load, clearSave };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BTB = api;
})(typeof window !== 'undefined' ? window : globalThis);
