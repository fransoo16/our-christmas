/* letters.js — Section 5: four interactive envelopes.
   Letter text comes from js/letters-content.js (editable placeholders). */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});
  var LETTERS = window.ALINA_LETTERS || [];
  var TITLES = ['A Little Reminder', 'A Christmas Wish', 'Something Special', 'One More Thing'];

  var row = document.getElementById('env-row');
  var reader = document.getElementById('letter-reader');
  var titleEl = document.getElementById('reader-title');
  var bodyEl = document.getElementById('reader-body');
  var btnClose = document.getElementById('reader-close');
  var btnSkip = document.getElementById('reader-skip');
  var stageEl = document.getElementById('stage-4');

  var state = A.store.get('letters', { opened: [] });
  if (!Array.isArray(state.opened)) state.opened = [];
  var envs = [], active = -1, ctl = null, closing = false;

  function build() {
    TITLES.forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'envelope env-' + i + (state.opened.indexOf(i) !== -1 ? ' read' : '');
      b.setAttribute('aria-label', 'Open the letter: ' + t);
      b.innerHTML =
        '<span class="env-art" aria-hidden="true">' +
          '<span class="env-back"></span>' +
          '<span class="env-paper"></span>' +
          '<span class="env-front"></span>' +
          '<span class="env-flap"></span>' +
          '<span class="env-seal">✦</span>' +
        '</span>' +
        '<span class="env-title"></span>' +
        '<span class="env-read" aria-hidden="true">✓</span>';
      b.querySelector('.env-title').textContent = t;
      b.addEventListener('click', function () { openLetter(i); });
      row.appendChild(b);
      envs.push(b);
    });
  }

  function paragraphsOf(body) {
    return String(body).split(/\n{2,}/).map(function (s) { return s.replace(/\n/g, ' ').trim(); }).filter(Boolean);
  }

  function openLetter(i) {
    if (active !== -1 || closing) return;
    active = i;
    var env = envs[i];
    A.audio.playSfx('letter');
    env.classList.add('opening');
    setTimeout(function () {
      var L = LETTERS[i] || { title: TITLES[i], body: '' };
      titleEl.textContent = TITLES[i];
      reader.classList.add('show');
      reader.setAttribute('aria-hidden', 'false');
      btnSkip.hidden = false;
      ctl = A.ui.revealParagraphs(bodyEl, paragraphsOf(L.body), {
        scroller: bodyEl, wordsPerSecond: 11,
        onDone: function () { btnSkip.hidden = true; }
      });
      setTimeout(function () { try { btnClose.focus({ preventScroll: true }); } catch (e) {} }, 400);
      if (state.opened.indexOf(i) === -1) {
        state.opened.push(i);
        A.store.set('letters', state);
        env.classList.add('read');
        if (state.opened.length >= TITLES.length) A.progress.set('letters');
      }
    }, A.ui.reduce ? 80 : 1050);
  }

  function closeLetter() {
    if (active === -1 || closing) return;
    closing = true;
    if (ctl) ctl.stop();
    A.audio.playSfx('ui');
    reader.classList.remove('show');
    reader.setAttribute('aria-hidden', 'true');
    var env = envs[active];
    setTimeout(function () {
      env.classList.remove('opening');
      try { env.focus({ preventScroll: true }); } catch (e) {}
      active = -1; closing = false;
    }, A.ui.reduce ? 40 : 450);
  }

  btnClose.addEventListener('click', closeLetter);
  btnSkip.addEventListener('click', function () { if (ctl) ctl.skip(); });
  reader.addEventListener('pointerdown', function (e) { if (e.target === reader) closeLetter(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && active !== -1) closeLetter(); });
  /* leaving the stage while a letter is open closes it cleanly */
  A.nav.onExit('letters', function () {
    if (active !== -1) { if (ctl) ctl.stop(); reader.classList.remove('show'); reader.setAttribute('aria-hidden', 'true'); envs[active].classList.remove('opening'); active = -1; closing = false; }
  });

  A.letters = { count: TITLES.length, titles: TITLES, openedCount: function () { return state.opened.length; } };
  build();
})();
