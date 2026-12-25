/* christmas-tree.js — Section 4: the magical interactive tree.
   18 ornaments: exactly 9 carry a supplied message (js/messages.js), the other 9
   are purely visual/audible. Finding all 9 lights the whole tree. */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});
  var MSGS = window.ALINA_MESSAGES.tree;
  var NS = 'http://www.w3.org/2000/svg';

  var root = document.getElementById('tree-root');
  var card = document.getElementById('tree-card');
  var text = document.getElementById('tree-text');
  var countEl = document.getElementById('tree-count');

  /* x, y in the 400x520 tree space; msg = index into MSGS (null = decorative only) */
  var ORNAMENTS = [
    { x: 192, y: 132, c: 'gold',     msg: 0 },
    { x: 222, y: 158, c: 'burgundy', msg: null },
    { x: 165, y: 200, c: 'snow',     msg: 1 },
    { x: 205, y: 222, c: 'gold',     msg: null },
    { x: 243, y: 248, c: 'burgundy', msg: 2 },
    { x: 130, y: 262, c: 'blue',     msg: null },
    { x: 175, y: 285, c: 'gold',     msg: 3 },
    { x: 222, y: 300, c: 'snow',     msg: null },
    { x: 265, y: 322, c: 'burgundy', msg: 4 },
    { x: 110, y: 332, c: 'gold',     msg: null },
    { x: 160, y: 355, c: 'blue',     msg: 5 },
    { x: 205, y: 345, c: 'burgundy', msg: null },
    { x: 250, y: 375, c: 'gold',     msg: 6 },
    { x: 95,  y: 420, c: 'snow',     msg: null },
    { x: 145, y: 435, c: 'burgundy', msg: 7 },
    { x: 200, y: 415, c: 'blue',     msg: null },
    { x: 255, y: 445, c: 'gold',     msg: 8 },
    { x: 305, y: 455, c: 'snow',     msg: null }
  ];
  var COLORS = {
    gold:     ['#fff0bd', '#e9b95a', '#a97a1f'],
    burgundy: ['#ff9bb0', '#b01e45', '#5e0b22'],
    snow:     ['#ffffff', '#cfdcf2', '#8ea2c7'],
    blue:     ['#a9c4ff', '#3e5bd0', '#1a2a7a']
  };

  var state = A.store.get('tree', { found: [] });
  if (!Array.isArray(state.found)) state.found = [];
  var lit = state.found.length >= MSGS.length;
  var svg, ornEls = [];

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function build() {
    svg = el('svg', { viewBox: '0 0 400 520', role: 'group', 'aria-label': 'Christmas tree with ornaments', class: 'tree-svg' });
    var defs = el('defs', {}, svg);
    var g1 = el('linearGradient', { id: 'tgGreen', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
    el('stop', { offset: '0', 'stop-color': '#2f8a5f' }, g1); el('stop', { offset: '1', 'stop-color': '#0f4a35' }, g1);
    var g2 = el('radialGradient', { id: 'tgGlow' }, defs);
    el('stop', { offset: '0', 'stop-color': '#ffe9a8', 'stop-opacity': '.75' }, g2); el('stop', { offset: '1', 'stop-color': '#ffe9a8', 'stop-opacity': '0' }, g2);
    Object.keys(COLORS).forEach(function (k) {
      var rg = el('radialGradient', { id: 'og-' + k, cx: '35%', cy: '30%', r: '75%' }, defs);
      el('stop', { offset: '0', 'stop-color': COLORS[k][0] }, rg);
      el('stop', { offset: '.5', 'stop-color': COLORS[k][1] }, rg);
      el('stop', { offset: '1', 'stop-color': COLORS[k][2] }, rg);
    });

    el('ellipse', { class: 'tree-aura', cx: 200, cy: 280, rx: 230, ry: 260, fill: 'url(#tgGlow)' }, svg);
    el('ellipse', { cx: 200, cy: 505, rx: 175, ry: 15, fill: '#e9f1ff', opacity: '.9' }, svg);
    el('rect', { x: 184, y: 480, width: 32, height: 30, rx: 3, fill: '#5a3a22' }, svg);

    /* four tiers */
    [[200, 70, 180, 70], [200, 120, 280, 105], [200, 190, 390, 140], [200, 260, 490, 175]].forEach(function (t) {
      var ax = t[0], ay = t[1], by = t[2], hw = t[3];
      el('path', { d: 'M' + ax + ' ' + ay + ' L' + (ax + hw) + ' ' + by + ' Q' + ax + ' ' + (by + 14) + ' ' + (ax - hw) + ' ' + by + ' Z', fill: 'url(#tgGreen)', stroke: '#0a3325', 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
      /* snow along the bottom edge */
      for (var i = -3; i <= 3; i++) {
        el('ellipse', { cx: ax + i * hw / 3.4, cy: by - Math.abs(i) * 1.5 + 4, rx: hw / 6.2, ry: 5.5, fill: '#f4f8ff', opacity: '.95' }, svg);
      }
    });

    /* golden light garland (zig-zag) */
    var garland = el('g', { class: 'tree-lights' }, svg);
    var pts = [[160, 150], [235, 175], [140, 235], [262, 262], [115, 320], [288, 350], [90, 395], [315, 430], [75, 470], [330, 482]];
    pts.forEach(function (p, i) {
      el('circle', { class: 'bulb b' + (i % 3), cx: p[0] + (i % 2 ? -4 : 4), cy: p[1], r: 3.2, fill: i % 4 === 1 ? '#ff7d95' : '#ffe08a' }, garland);
    });

    /* star */
    var star = el('g', { class: 'tree-star', transform: 'translate(200 58)' }, svg);
    el('circle', { r: 30, fill: 'url(#tgGlow)' }, star);
    el('path', { d: 'M0 -20 L5.8 -6.8 L20 -6.2 L9 3.4 L12.4 17 L0 9.6 L-12.4 17 L-9 3.4 L-20 -6.2 L-5.8 -6.8 Z', fill: '#ffd86b', stroke: '#c8932a', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, star);

    /* ornaments */
    ORNAMENTS.forEach(function (o, i) {
      var g = el('g', {
        class: 'orn' + (o.msg !== null ? ' has-msg' : ''),
        tabindex: 0, role: 'button',
        'aria-label': 'Ornament ' + (i + 1),
        transform: 'translate(' + o.x + ' ' + o.y + ')'
      }, svg);
      var sw = el('g', { class: 'orn-swing' }, g);
      el('line', { x1: 0, y1: -16, x2: 0, y2: -9, stroke: '#e9b95a', 'stroke-width': 1.2 }, sw);
      el('rect', { x: -3, y: -11, width: 6, height: 4, rx: 1, fill: '#e9b95a' }, sw);
      el('circle', { class: 'orn-halo', r: 17, fill: 'url(#tgGlow)' }, sw);
      el('circle', { class: 'orn-ball', r: 9, fill: 'url(#og-' + o.c + ')', stroke: 'rgba(0,0,0,.25)', 'stroke-width': .8 }, sw);
      el('ellipse', { cx: -3, cy: -3, rx: 2.6, ry: 1.8, fill: '#fff', opacity: '.7' }, sw);
      el('circle', { r: 20, fill: 'transparent', class: 'orn-hit' }, g);           // bigger tap target
      g.addEventListener('click', function (e) { onOrnament(i, e); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOrnament(i, e); } });
      ornEls.push(g);
      if (o.msg !== null && state.found.indexOf(o.msg) !== -1) g.classList.add('found');
    });
    root.appendChild(svg);
    countEl.textContent = state.found.length;
    if (lit) svg.classList.add('lit');
  }

  function showMessage(idx) {
    text.textContent = MSGS[idx];                    // exact text
    card.classList.remove('show'); void card.offsetWidth; card.classList.add('show');
  }
  function save() { A.store.set('tree', state); }

  function onOrnament(i, ev) {
    var o = ORNAMENTS[i], g = ornEls[i];
    A.audio.playSfx('ornament');
    g.classList.remove('swing'); void g.getBoundingClientRect(); g.classList.add('swing');
    var r = g.getBoundingClientRect();
    A.ui.sparkle(r.left + r.width / 2, r.top + r.height / 2, o.msg !== null ? 12 : 6);
    if (o.msg === null) return;                       // decorative ornament: no message at all
    showMessage(o.msg);
    if (state.found.indexOf(o.msg) === -1) {
      state.found.push(o.msg);
      g.classList.add('found');
      countEl.textContent = state.found.length;
      save();
      if (state.found.length === MSGS.length) setTimeout(complete, 1200);
    }
  }

  function complete() {
    if (svg.classList.contains('lit')) return;
    lit = true;
    svg.classList.add('lit', 'lighting');
    A.audio.playComplete();                           // one completion sound; other effects are blocked briefly
    A.snow.burst(90);
    A.progress.set('tree');
    setTimeout(function () { svg.classList.remove('lighting'); }, 4200);
  }

  A.tree = { total: MSGS.length, ornaments: ORNAMENTS, found: function () { return state.found.slice(); }, isLit: function () { return lit; } };
  build();
  if (lit) A.progress.set('tree');
})();
