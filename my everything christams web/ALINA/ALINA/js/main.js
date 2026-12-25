/* main.js — glue: living background, journey map, audio controls, counter reveal.
   (The original Years Counter itself lives in js/years-counter/ and is not touched here.) */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- living background: stars + two layers of pine forest ---------- */
  (function world() {
    var stars = document.getElementById('world-stars');
    if (stars) {
      for (var i = 0; i < 70; i++) {
        var s = document.createElement('i');
        var sz = 1 + Math.random() * 2;
        s.style.left = (Math.random() * 100).toFixed(2) + '%';
        s.style.top = (Math.random() * 62).toFixed(2) + '%';
        s.style.width = s.style.height = sz.toFixed(1) + 'px';
        s.style.animationDelay = (Math.random() * 5).toFixed(2) + 's';
        s.style.animationDuration = (2.5 + Math.random() * 3.5).toFixed(2) + 's';
        stars.appendChild(s);
      }
    }
    function forest(id, count, minH, maxH) {
      var svg = document.getElementById(id); if (!svg) return;
      for (var k = 0; k < count; k++) {
        var h = minH + Math.random() * (maxH - minH), w = h * 0.6;
        var u = document.createElementNS(NS, 'use');
        u.setAttribute('href', '#pine');
        u.setAttribute('x', ((k / count) * 1700 - 60 + Math.random() * 40).toFixed(1));
        u.setAttribute('y', (322 - h + Math.random() * 12).toFixed(1));
        u.setAttribute('width', w.toFixed(1)); u.setAttribute('height', h.toFixed(1));
        svg.appendChild(u);
      }
    }
    forest('forest-far', 34, 120, 220);
    forest('forest-near', 22, 150, 290);
  })();

  /* ---------- audio controls ---------- */
  A.audio.bindUI();

  /* ---------- journey map ---------- */
  var nodes = Array.prototype.slice.call(document.querySelectorAll('.map-node'));
  var progressText = {
    calendar: function () { return A.calendar.openedCount() + ' / ' + A.calendar.TOTAL + ' doors'; },
    tree:     function () { return A.tree.found().length + ' / ' + A.tree.total + ' ornaments'; },
    letters:  function () { return A.letters.openedCount() + ' / ' + A.letters.count + ' letters'; },
    globe:    function () { return A.globe.found().length + ' / ' + A.globe.total + ' found'; },
    counter:  function () { return ''; },
    final:    function () { return A.finalSurprise.isOpen() ? 'opened' : ''; }
  };
  function renderMap() {
    var unlocked = A.nav.unlocked(), nextMarked = false;
    nodes.forEach(function (n) {
      var idx = Number(n.dataset.stage), id = n.dataset.id;
      var locked = idx > unlocked, done = A.progress.get(id);
      n.dataset.state = locked ? 'locked' : (done ? 'complete' : 'unlocked');
      var isNext = !locked && !done && !nextMarked;
      if (isNext) nextMarked = true;
      n.classList.toggle('next', isNext);
      var meta = n.querySelector('.node-meta');
      meta.textContent = locked ? 'sealed' : progressText[id]();
      n.setAttribute('aria-label', n.querySelector('.node-label').textContent + (locked ? ', locked' : done ? ', completed' : ', unlocked'));
    });
  }
  nodes.forEach(function (n) {
    n.addEventListener('click', function () {
      var idx = Number(n.dataset.stage);
      if (idx > A.nav.unlocked()) {
        n.classList.remove('nope'); void n.offsetWidth; n.classList.add('nope');
        A.audio.playSfx('ui', { gain: 0.6 });
        A.ui.toast('Reach the earlier stops first ✦');
        return;
      }
      A.audio.playSfx('map');
      A.nav.go(idx);
    });
  });
  document.getElementById('btn-start').addEventListener('click', function () {
    A.audio.startMusic();                 // user gesture: music begins here and then never restarts
    A.audio.playSfx('map');
    A.nav.go(2);
  });
  document.addEventListener('alina:progress', renderMap);
  document.addEventListener('alina:stage', renderMap);
  renderMap();

  /* ---------- Years Counter stage: only reveals the ORIGINAL markup (adds the original ".in" class) ---------- */
  var counterRoot = document.getElementById('years-counter-original');
  var revealEls = Array.prototype.slice.call(counterRoot.querySelectorAll('.reveal'));
  A.nav.onEnter('counter', function () {
    A.progress.set('counter');
    revealEls.forEach(function (el, i) { setTimeout(function () { el.classList.add('in'); }, A.ui.reduce ? 0 : 350 + i * 260); });
  });
  A.nav.onExit('counter', function () { revealEls.forEach(function (el) { el.classList.remove('in'); }); });

  /* ---------- tidy-up: pause heavy work when hidden ---------- */
  A.reset = function () { A.store.clearAll(); location.reload(); };   // dev helper: run ALINA.reset() in the console
})();
