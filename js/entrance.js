/* entrance.js — Section 1: the secret Christmas entrance.
   The password lives only in this file (and is never shown on screen). */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});

  var PASSWORD = 'F&A4E';

  var form = document.getElementById('gate-form');
  var input = document.getElementById('gate-input');
  var msg = document.getElementById('gate-msg');
  var field = document.getElementById('gate-field');
  var svg = document.getElementById('gate-svg');
  var opening = false;

  /* fairy lights along the golden arch */
  (function lights() {
    var arch = document.getElementById('gate-arch'), g = document.getElementById('fairy-lights');
    if (!arch || !g || !arch.getTotalLength) return;
    var len = arch.getTotalLength(), n = 17, colors = ['#ffe9a8', '#ff8aa1', '#ffe9a8', '#9fe3ff'];
    for (var i = 0; i <= n; i++) {
      var p = arch.getPointAtLength(len * i / n);
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', (p.y + 7).toFixed(1)); c.setAttribute('r', '3.4');
      c.setAttribute('fill', colors[i % colors.length]); c.setAttribute('class', 'fairy');
      c.style.animationDelay = (i * 0.23).toFixed(2) + 's';
      g.appendChild(c);
    }
  })();

  function wrong() {
    msg.textContent = 'That is not the key… try again ✦';
    msg.className = 'gate-msg err';
    field.classList.remove('shake'); void field.offsetWidth; field.classList.add('shake');
    input.select();
  }

  function correct() {
    if (opening) return;
    opening = true;
    input.disabled = true;
    form.querySelector('button').disabled = true;
    msg.textContent = '';
    A.audio.playSfx('gate', { force: true });          // subtle sound effect
    svg.classList.add('open');                          // the gate swings open, light pours out
    document.body.classList.add('gate-opening');
    if (A.snow) A.snow.burst(70);
    setTimeout(function () {
      document.body.classList.remove('gate-opening');
      A.nav.go(1, { auto: true });                      // music waits for "Start Journey"
    }, A.ui.reduce ? 500 : 2600);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (opening) return;
    var v = input.value.trim();
    if (v === PASSWORD) correct(); else { A.audio.playSfx('ui', { force: true, gain: 0.6 }); wrong(); }
  });
  input.addEventListener('input', function () { if (msg.textContent) { msg.textContent = ''; msg.className = 'gate-msg'; } });
  field.addEventListener('animationend', function () { field.classList.remove('shake'); });
  setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 400);
})();
