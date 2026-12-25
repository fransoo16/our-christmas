/* navigation.js — the Journey Navigation System.
   Stages: 0 entrance, 1 journey map, 2 calendar, 3 tree, 4 letters, 5 globe, 6 years counter, 7 final.
   A stage unlocks once the stage before it has been visited. You can always go back.
   Progress is saved, and moving between stages never touches the music. */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});

  var STAGES = [
    { id: 'entrance', title: 'The Secret Entrance',      short: 'Entrance' },
    { id: 'map',      title: 'The Christmas Journey',    short: 'Map' },
    { id: 'calendar', title: 'The Christmas Calendar',   short: 'Calendar' },
    { id: 'tree',     title: 'Our Christmas Tree',       short: 'Tree' },
    { id: 'letters',  title: 'Letters from the Heart',   short: 'Letters' },
    { id: 'globe',    title: 'A Little Christmas World', short: 'Snow Globe' },
    { id: 'counter',  title: 'Years Counter',            short: 'Years' },
    { id: 'final',    title: 'The Final Surprise',       short: 'Surprise' }
  ];
  var LAST = STAGES.length - 1;

  var els = STAGES.map(function (s, i) { return document.getElementById('stage-' + i); });
  var veil = document.getElementById('veil');
  var hud = document.getElementById('hud');
  var navEl = document.getElementById('journey-nav');
  var btnBack = document.getElementById('nav-back');
  var btnMap = document.getElementById('nav-map');
  var btnNext = document.getElementById('nav-next');
  var nextText = document.getElementById('nav-next-text');
  var progressEl = document.getElementById('progress');

  var saved = A.store.get('journey', { unlocked: 1, visited: [] });
  var unlocked = Math.min(LAST, Math.max(1, saved.unlocked || 1));
  var visited = Array.isArray(saved.visited) ? saved.visited.slice() : [];
  var current = 0, busy = false;
  var hooks = { enter: {}, exit: {} };

  function save() { A.store.set('journey', { unlocked: unlocked, visited: visited }); }
  function fire(kind, id) { (hooks[kind][id] || []).forEach(function (fn) { try { fn(); } catch (e) { if (window.console) console.error(e); } }); }

  /* ----- progress dots ----- */
  var dots = STAGES.map(function (s, i) {
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dot'; b.title = s.title; b.setAttribute('aria-label', s.title);
    b.addEventListener('click', function () { if (i > 0) { A.audio.playSfx('ui'); go(i); } });
    li.appendChild(b); progressEl.appendChild(li);
    return b;
  });

  function updateChrome() {
    dots.forEach(function (b, i) {
      b.classList.toggle('current', i === current);
      b.classList.toggle('visited', visited.indexOf(i) !== -1 && i !== current);
      b.classList.toggle('locked', i > unlocked);
      b.disabled = i === 0 || i > unlocked;
      if (i === current) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    progressEl.style.setProperty('--prog', (current / LAST * 100).toFixed(1) + '%');
    var inJourney = current >= 1;
    hud.hidden = !inJourney; navEl.hidden = !inJourney;
    btnBack.hidden = current <= 1;
    btnMap.hidden = current <= 1;
    btnNext.hidden = current >= LAST;
    if (current < LAST) nextText.textContent = current === 1 ? 'Begin' : STAGES[current + 1].short;
    document.body.className = document.body.className.replace(/\bat-\S+/g, '').replace(/\bin-entrance\b/, '').trim();
    document.body.classList.add('at-' + STAGES[current].id);
    if (current === 0) document.body.classList.add('in-entrance');
  }

  function swap(i) {
    var from = current;
    fire('exit', STAGES[from].id);
    els[from].classList.remove('active');
    els[i].classList.add('active');
    els[i].scrollTop = 0;
    current = i;
    if (visited.indexOf(i) === -1) visited.push(i);
    unlocked = Math.min(LAST, Math.max(unlocked, i + 1));
    save();
    updateChrome();
    document.dispatchEvent(new CustomEvent('alina:stage', { detail: { index: i, id: STAGES[i].id } }));
    fire('enter', STAGES[i].id);
  }

  function go(i, opts) {
    opts = opts || {};
    if (busy || i === current) return false;
    if (i < 0 || i > LAST) return false;
    if (i === 0 && current > 0) return false;           // the gate never closes again
    if (i > unlocked) { A.ui.toast('Reach the earlier stops first ✦'); return false; }
    busy = true;
    if (i >= 1 && !opts.auto) A.audio.startMusic();      // a clear user interaction starts the music (once)
    var quick = A.ui.reduce || opts.instant;
    veil.classList.add('on');
    setTimeout(function () {
      swap(i);
      veil.classList.remove('on');
      setTimeout(function () { busy = false; }, quick ? 80 : 650);
    }, quick ? 60 : 480);
    return true;
  }

  btnBack.addEventListener('click', function () { A.audio.playSfx('ui'); go(current - 1); });
  btnMap.addEventListener('click', function () { A.audio.playSfx('ui'); go(1); });
  btnNext.addEventListener('click', function () { A.audio.playSfx('ui'); go(current + 1); });

  A.nav = {
    STAGES: STAGES, LAST: LAST,
    go: go,
    next: function () { return go(current + 1); },
    prev: function () { return go(current - 1); },
    current: function () { return current; },
    unlocked: function () { return unlocked; },
    isBusy: function () { return busy; },
    indexOf: function (id) { for (var k = 0; k < STAGES.length; k++) if (STAGES[k].id === id) return k; return -1; },
    onEnter: function (id, fn) { (hooks.enter[id] = hooks.enter[id] || []).push(fn); },
    onExit: function (id, fn) { (hooks.exit[id] = hooks.exit[id] || []).push(fn); }
  };
  updateChrome();
})();
