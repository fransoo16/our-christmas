/* snow-fx.js — continuous gentle snowfall + floating golden lights on ONE canvas.
   Pauses automatically when the tab is hidden. Fewer particles for reduced-motion. */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});
  var canvas = document.getElementById('snow-canvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var w = 0, h = 0, dpr = 1;
  var flakes = [], sparks = [], extra = [];
  var multiplier = 1, running = true, last = 0, raf = 0;

  function makeFlake(initial) {
    return {
      x: Math.random() * w, y: initial ? Math.random() * h : -12,
      r: Math.random() * 2.3 + 0.7,
      vy: Math.random() * 26 + 16, vx: Math.random() * 14 - 7,
      ph: Math.random() * 6.283, sw: Math.random() * 0.9 + 0.3,
      a: Math.random() * 0.5 + 0.4
    };
  }
  function populate() {
    var n = Math.round(Math.min(170, (w * h) / 9500) * (reduce ? 0.3 : 1));
    flakes = []; for (var i = 0; i < n; i++) flakes.push(makeFlake(true));
    sparks = [];
    var m = reduce ? 6 : Math.round(Math.min(34, (w * h) / 40000));
    for (var j = 0; j < m; j++) sparks.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.6 + 0.6, ph: Math.random() * 6.283, sp: Math.random() * 1.2 + 0.5, vy: -(Math.random() * 6 + 2) });
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    populate();
  }

  function frame(t) {
    if (!running) return;
    if (!last) last = t;
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    var i, f;
    var all = flakes;
    for (i = 0; i < all.length; i++) {
      f = all[i];
      f.ph += f.sw * dt;
      f.y += f.vy * dt * multiplier;
      f.x += (f.vx + Math.sin(f.ph) * 14) * dt;
      if (f.y > h + 10) { f.y = -10; f.x = Math.random() * w; }
      if (f.x > w + 10) f.x = -10; else if (f.x < -10) f.x = w + 10;
      ctx.globalAlpha = f.a;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    for (i = extra.length - 1; i >= 0; i--) {
      f = extra[i];
      f.ph += f.sw * dt; f.y += f.vy * dt; f.x += (f.vx + Math.sin(f.ph) * 22) * dt;
      if (f.y > h + 10) { extra.splice(i, 1); continue; }
      ctx.globalAlpha = f.a; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    ctx.fillStyle = '#f6dca2';
    for (i = 0; i < sparks.length; i++) {
      var s = sparks[i];
      s.ph += s.sp * dt; s.y += s.vy * dt;
      if (s.y < -10) { s.y = h + 10; s.x = Math.random() * w; }
      ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(s.ph));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  function start() { if (running && raf) return; running = true; last = 0; raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); raf = 0; }

  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 150); });

  /* A.snow.burst(n): a short heavy snow shower across the whole screen */
  A.snow = {
    setMultiplier: function (m) { multiplier = m; },
    burst: function (n) {
      if (reduce) return;
      n = Math.min(n || 120, 260);
      for (var i = 0; i < n; i++) { var f = makeFlake(false); f.y = -Math.random() * h * 0.6; f.vy += 40; f.r += 0.4; extra.push(f); }
    }
  };
  resize(); start();
})();
