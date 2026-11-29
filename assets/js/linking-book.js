/* linking-book.js — the window on the last page of Primal Elements.

   Touch the window and the game fills the screen; "Back to the book" closes it.
   The game keeps its own place in this browser's localStorage (btb-save-story,
   btb-save-action). This page only reads those to say where you left off.
   Nothing is sent anywhere. */
(function () {
  'use strict';

  var GAME_URL = 'games/beneath-the-branches/index.html';
  // Drop the built Android app at this path and the download link appears by itself.
  var APK_URL = 'games/beneath-the-branches/beneath-the-branches.apk';

  var win = document.getElementById('lb-window');
  if (!win) return;
  var veil = document.getElementById('lb-veil');
  var back = document.getElementById('lb-back');
  var place = document.getElementById('lb-place');
  var frame = null;

  function store() { try { return window.localStorage; } catch (e) { return null; } }

  function readSave(mode) {
    var s = store();
    if (!s) return null;
    try { var raw = s.getItem('btb-save-' + mode); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // Where you left off, read from the game's own save.
  function showPlace() {
    if (!place) return;
    place.textContent = '';
    if (!store()) {
      place.appendChild(el('li', 'lb-aim', 'This browser won’t keep your place, so it lasts until you close the page.'));
      return;
    }
    var names = { story: 'Wanderer', action: 'Warden' };
    var any = false;
    ['story', 'action'].forEach(function (mode) {
      var s = readSave(mode);
      if (!s) return;
      any = true;
      var li = el('li');
      li.appendChild(el('b', null, names[mode]));
      var knots = (s.tree && s.tree.nodes) ? s.tree.nodes.length : 1;
      var where = s.flags && s.flags.atFen ? 'in the Fen' : 'in the Garden';
      li.appendChild(document.createTextNode(': ' + where + ', ' + knots + (knots === 1 ? ' knot' : ' knots') + ' on your tree.'));
      if (s.flags && s.flags.goal) {
        li.appendChild(document.createElement('br'));
        li.appendChild(el('span', 'lb-aim', s.flags.goal));
      }
      place.appendChild(li);
    });
    if (!any) place.appendChild(el('li', 'lb-aim', 'Nothing yet. Once you go in, the book keeps your place.'));
  }

  function load() {
    if (frame) return frame;
    frame = document.getElementById('lb-frame');
    if (frame && !frame.getAttribute('src')) frame.setAttribute('src', GAME_URL);
    return frame;
  }

  // Ask the game, same origin, to write down where it is before we close it.
  function keepPlace() {
    try {
      var w = frame && frame.contentWindow;
      if (w && w.BTB && w.__btb && w.__btb.state) w.BTB.save(w.localStorage, w.__btb.state);
    } catch (e) { /* the game saves at its own milestones anyway */ }
  }

  // Quiet the game while it is only a picture in the book; wake it on the way back in.
  function sound(on) {
    try {
      var a = frame && frame.contentWindow && frame.contentWindow.BTB_AUDIO;
      if (a) { if (on) a.resume(); else a.suspend(); }
    } catch (e) { /* sound is optional */ }
  }

  function wantsFullscreen() {
    return window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  }

  function link() {
    load();
    win.classList.add('linked');
    document.body.classList.add('lb-open');
    sound(true);
    if (wantsFullscreen() && win.requestFullscreen) {
      win.requestFullscreen().catch(function () { /* fixed layer is enough */ });
    }
    try { frame.focus(); if (frame.contentWindow) frame.contentWindow.focus(); } catch (e) { /* fine */ }
  }

  function unlink() {
    keepPlace();
    sound(false);
    win.classList.remove('linked');
    document.body.classList.remove('lb-open');
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    showPlace();
    veil.focus();
  }

  veil.addEventListener('click', link);
  back.addEventListener('click', unlink);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && win.classList.contains('linked')) unlink();
  });
  // Leaving fullscreen with the phone's own back gesture closes the book too.
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && win.classList.contains('linked') && wantsFullscreen()) unlink();
  });
  window.addEventListener('pagehide', keepPlace);
  window.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('btb-save-') === 0) showPlace(); });

  // Load the game when the last page comes into view, not before.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (x) { return x.isIntersecting; })) { load(); io.disconnect(); }
    }, { rootMargin: '400px 0px' });
    io.observe(win);
  } else {
    load();
  }

  // The phone edition: shown only once the file is really there.
  var apk = document.getElementById('lb-apk');
  var apkWait = document.getElementById('lb-apk-wait');
  if (apk && window.fetch) {
    fetch(APK_URL, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
      if (r.ok) { apk.href = APK_URL; apk.hidden = false; if (apkWait) apkWait.hidden = true; }
    }).catch(function () { /* stays hidden */ });
  }

  showPlace();
})();
