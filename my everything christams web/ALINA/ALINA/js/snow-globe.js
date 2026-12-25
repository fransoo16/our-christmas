/* snow-globe.js — Section 6: the interactive snow globe.
   Click / tap the globe => a snow shower swirls inside it.
   Five discoverable elements each reveal ONE supplied message (js/messages.js).
   Finding all five makes the village glow and triggers a magical snow moment. */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});
  var MSGS = window.ALINA_MESSAGES.globe;

  var wrap = document.getElementById('globe-wrap');
  var card = document.getElementById('globe-card');
  var text = document.getElementById('globe-text');
  var countEl = document.getElementById('globe-count');

  /* hotspots in the 400x480 globe space: [x, y, label]  — message i = MSGS[i] */
  var HOT = [
    { x: 216,   y: 312,   label: 'a tiny gift under the pine' },
    { x: 200,   y: 146,   label: 'the star on the big pine' },
    { x: 153.5, y: 276.5, label: 'a glowing window' },
    { x: 234,   y: 269,   label: 'the street lantern' },
    { x: 300,   y: 105,   label: 'the moon' }
  ];

  var state = A.store.get('globe', { found: [] });
  if (!Array.isArray(state.found)) state.found = [];
  var complete = state.found.length >= MSGS.length;

  function pine(x, base, h, w, shade) {
    var out = '', i;
    for (i = 0; i < 3; i++) {
      var apex = base - h + i * h * 0.27, bot = apex + h * 0.44, half = w / 2 * (0.55 + 0.225 * i);
      out += '<path d="M' + x + ' ' + apex + ' L' + (x + half) + ' ' + bot + ' L' + (x - half) + ' ' + bot + ' Z" fill="' + shade + '"/>';
      out += '<path d="M' + x + ' ' + apex + ' L' + (x + half * 0.62) + ' ' + (apex + (bot - apex) * 0.5) + ' Q' + x + ' ' + (apex + (bot - apex) * 0.62) + ' ' + (x - half * 0.62) + ' ' + (apex + (bot - apex) * 0.5) + ' Z" fill="#f4f8ff" opacity=".95"/>';
    }
    out += '<rect x="' + (x - 3.5) + '" y="' + (base - h * 0.1) + '" width="7" height="' + (h * 0.1) + '" fill="#4a2c18"/>';
    return out;
  }
  function stars() {
    var s = '', pts = [[80,120],[120,70],[160,90],[245,64],[275,150],[330,170],[62,190],[110,160],[330,100],[190,52],[225,118],[96,232],[300,226],[262,96]];
    pts.forEach(function (p, i) { s += '<circle class="gstar" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? 1.1 : 1.7) + '" fill="#fff" style="animation-delay:' + (i * 0.37).toFixed(2) + 's"/>'; });
    return s;
  }

  function markup() {
    var hot = HOT.map(function (h, i) {
      return '<g class="hot" data-i="' + i + '" tabindex="0" role="button" aria-label="' + h.label + '" transform="translate(' + h.x + ' ' + h.y + ')">' +
        '<circle class="finder" r="11" fill="none" stroke="#ffe9a8" stroke-width="1.6"/>' +
        '<circle class="finder f2" r="11" fill="none" stroke="#ffe9a8" stroke-width="1.2"/>' +
        '<circle class="hit" r="20" fill="transparent"/></g>';
    }).join('');
    return '' +
    '<svg viewBox="0 0 400 480" class="globe-svg" role="group" aria-label="A snow globe holding a tiny Christmas village">' +
      '<defs>' +
        '<clipPath id="gClip"><circle cx="200" cy="200" r="163"/></clipPath>' +
        '<linearGradient id="gvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1236"/><stop offset=".6" stop-color="#17306b"/><stop offset="1" stop-color="#1c5a55"/></linearGradient>' +
        '<radialGradient id="gvGlass" cx="34%" cy="26%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".35" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="gvBase" x1="0" x2="1"><stop offset="0" stop-color="#5a0f26"/><stop offset=".5" stop-color="#a02746"/><stop offset="1" stop-color="#4a0b1e"/></linearGradient>' +
        '<radialGradient id="gvWarm"><stop offset="0" stop-color="#ffdf8a" stop-opacity=".95"/><stop offset="1" stop-color="#ffdf8a" stop-opacity="0"/></radialGradient>' +
        '<mask id="moonMask"><rect x="270" y="75" width="60" height="60" fill="#fff"/><circle cx="307" cy="99" r="13" fill="#000"/></mask>' +
      '</defs>' +
      '<path d="M104 350 Q200 376 296 350 L322 438 Q200 470 78 438 Z" fill="url(#gvBase)" stroke="#e9b95a" stroke-width="2.5"/>' +
      '<path d="M96 392 Q200 420 304 392" fill="none" stroke="#e9b95a" stroke-width="3" opacity=".8"/>' +
      '<g class="globe-inside" clip-path="url(#gClip)">' +
        '<circle cx="200" cy="200" r="165" fill="url(#gvSky)"/>' + stars() +
        '<circle class="moon" cx="300" cy="105" r="16" fill="#fff1c4" mask="url(#moonMask)"/>' +
        '<ellipse cx="120" cy="302" rx="130" ry="38" fill="#c9d9f2" opacity=".5"/>' +
        '<ellipse cx="292" cy="306" rx="120" ry="34" fill="#d6e3f7" opacity=".55"/>' +
        '<ellipse cx="200" cy="352" rx="210" ry="58" fill="#f1f6ff"/>' +
        pine(84, 318, 70, 34, '#14543a') + pine(306, 318, 88, 40, '#14543a') +
        /* big house */
        '<rect x="146" y="222" width="10" height="26" fill="#4a1d22"/><rect x="144" y="219" width="14" height="5" fill="#f6faff"/>' +
        '<circle class="halo" cx="113" cy="276" r="22" fill="url(#gvWarm)"/><circle class="halo" cx="153.5" cy="276.5" r="22" fill="url(#gvWarm)"/>' +
        '<rect x="96" y="252" width="74" height="66" fill="#6b2c33"/>' +
        '<path d="M88 254 L133 212 L178 254 Z" fill="#4b1420"/>' +
        '<path d="M92 253 L133 216 L174 253 Q153 246 133 250 Q113 246 92 253 Z" fill="#f6faff"/>' +
        '<rect class="win" x="106" y="268" width="15" height="17" rx="2" fill="#ffd978"/><rect class="win" x="146" y="268" width="15" height="17" rx="2" fill="#ffd978"/>' +
        '<rect x="125" y="290" width="18" height="28" rx="2" fill="#3b1d12"/><circle cx="139" cy="305" r="1.4" fill="#e9b95a"/>' +
        /* small house */
        '<circle class="halo" cx="262" cy="291" r="18" fill="url(#gvWarm)"/><circle class="halo" cx="282" cy="291" r="18" fill="url(#gvWarm)"/>' +
        '<rect x="246" y="270" width="52" height="48" fill="#8a5a2b"/>' +
        '<path d="M238 272 L272 238 L306 272 Z" fill="#2c5a46"/>' +
        '<path d="M242 271 L272 242 L302 271 Q287 266 272 269 Q257 266 242 271 Z" fill="#f6faff"/>' +
        '<rect class="win" x="256" y="284" width="13" height="14" rx="2" fill="#ffd978"/><rect class="win" x="276" y="284" width="13" height="14" rx="2" fill="#ffd978"/>' +
        '<rect x="266" y="300" width="14" height="18" rx="2" fill="#3b1d12"/>' +
        /* tall pine, lamp, gift */
        pine(200, 318, 172, 58, '#1d6b4a') +
        '<path class="pine-star" d="M200 134 L203.2 142 L212 142.6 L205.2 148 L207.4 156.4 L200 151.8 L192.6 156.4 L194.8 148 L188 142.6 L196.8 142 Z" fill="#ffd86b"/>' +
        '<line x1="234" y1="318" x2="234" y2="274" stroke="#2a2a3a" stroke-width="3"/>' +
        '<circle class="halo" cx="234" cy="269" r="17" fill="url(#gvWarm)"/><rect class="win" x="228" y="262" width="12" height="14" rx="3" fill="#ffd978"/>' +
        '<rect x="209" y="307" width="14" height="11" fill="#b01e45"/><rect x="215" y="307" width="2" height="11" fill="#e9b95a"/><rect x="209" y="311" width="14" height="2" fill="#e9b95a"/>' +
        '<ellipse cx="200" cy="322" rx="140" ry="9" fill="#fff" opacity=".7"/>' +
      '</g>' +
      '<circle class="glass-rim" cx="200" cy="200" r="165" fill="url(#gvGlass)" stroke="rgba(255,255,255,.55)" stroke-width="3"/>' +
      '<g class="hots">' + hot + '</g>' +
    '</svg>' +
    '<canvas class="globe-snow" aria-hidden="true"></canvas>';
  }

  /* ---------------- snow inside the globe ---------------- */
  var canvas, ctx, W = 0, H = 0, S = 1, flakes = [], raf = 0, last = 0, drizzle = null;
  var CX = 200, CY = 200, CR = 163, GROUND = 312;

  function size() {
    var r = wrap.getBoundingClientRect();
    if (!r.width) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; S = W / 400;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);          // draw in 400x480 svg units
    canvas.style.clipPath = 'circle(' + (CR * S) + 'px at ' + (CX * S) + 'px ' + (CY * S) + 'px)';
  }
  function spawn(n, gold) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * CR * 0.9;
      flakes.push({
        x: CX + Math.cos(a) * d, y: CY + Math.sin(a) * d * 0.9 - 20,
        vx: (Math.random() - 0.5) * 120, vy: -(30 + Math.random() * 90),
        r: 0.9 + Math.random() * 2.1, ph: Math.random() * 6.283, sw: 1.5 + Math.random() * 2.5,
        fall: 28 + Math.random() * 34, life: 0, rest: 0, gold: !!gold && Math.random() < 0.45
      });
    }
    if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
  }
  function loop(t) {
    if (!last) last = t;
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    ctx.clearRect(0, 0, 400, 480);
    for (var i = flakes.length - 1; i >= 0; i--) {
      var f = flakes[i];
      f.life += dt; f.ph += f.sw * dt;
      if (f.y < GROUND + (f.x % 7)) {
        f.vy += (f.fall - f.vy) * Math.min(1, dt * 1.6);
        f.vx += (Math.sin(f.ph) * 36 - f.vx) * Math.min(1, dt * 2.2);
        f.x += f.vx * dt; f.y += f.vy * dt;
      } else { f.rest += dt; }
      var alpha = f.rest > 0 ? Math.max(0, 1 - f.rest / 1.4) : Math.min(1, f.life * 3);
      if (alpha <= 0 || f.life > 14) { flakes.splice(i, 1); continue; }
      ctx.globalAlpha = alpha * 0.95;
      ctx.fillStyle = f.gold ? '#ffe9a8' : '#ffffff';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (flakes.length) raf = requestAnimationFrame(loop); else { raf = 0; ctx.clearRect(0, 0, 400, 480); }
  }
  function shake() {
    wrap.classList.remove('shaking'); void wrap.offsetWidth; wrap.classList.add('shaking');
    spawn(A.ui.reduce ? 40 : 130, complete);
  }

  /* ---------------- messages ---------------- */
  function save() { A.store.set('globe', state); }
  function showMessage(i) {
    text.textContent = MSGS[i];                    // exact text
    card.classList.remove('show'); void card.offsetWidth; card.classList.add('show');
  }
  function onHot(i, ev) {
    ev.stopPropagation();
    A.audio.playSfx('globe');
    var g = wrap.querySelector('.hot[data-i="' + i + '"]');
    var r = g.getBoundingClientRect();
    A.ui.sparkle(r.left + r.width / 2, r.top + r.height / 2, 10);
    spawn(26, false);
    showMessage(i);
    if (state.found.indexOf(i) === -1) {
      state.found.push(i); g.classList.add('found');
      countEl.textContent = state.found.length; save();
      if (state.found.length === MSGS.length) setTimeout(finish, 1300);
    }
  }
  function finish() {
    if (complete) return;
    complete = true;
    wrap.classList.add('complete');
    A.audio.playComplete();
    A.progress.set('globe');
    spawn(A.ui.reduce ? 60 : 260, true);
    var n = 0;
    clearInterval(drizzle);
    drizzle = setInterval(function () { spawn(14, true); if (++n >= 22) clearInterval(drizzle); }, 280);
    A.snow.burst(80);
  }

  function build() {
    wrap.innerHTML = markup();
    canvas = wrap.querySelector('canvas'); ctx = canvas.getContext('2d');
    countEl.textContent = state.found.length;
    state.found.forEach(function (i) { var g = wrap.querySelector('.hot[data-i="' + i + '"]'); if (g) g.classList.add('found'); });
    if (complete) { wrap.classList.add('complete'); A.progress.set('globe'); }
    wrap.querySelectorAll('.hot').forEach(function (g) {
      var i = Number(g.dataset.i);
      g.addEventListener('click', function (e) { onHot(i, e); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onHot(i, e); } });
    });
    wrap.addEventListener('click', function () { A.audio.playSfx('globe'); shake(); });
    size();
    window.addEventListener('resize', size);
    A.nav.onEnter('globe', function () { size(); });
  }

  A.globe = { total: MSGS.length, found: function () { return state.found.slice(); }, isComplete: function () { return complete; } };
  build();
})();
