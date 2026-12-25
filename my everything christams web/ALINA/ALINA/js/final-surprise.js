/* final-surprise.js — Section 8: the gift box and the complete original message.
   The message text comes untouched from js/final-message.js; this file only
   animates how it appears (words fade in, the text itself is never modified). */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});
  var MESSAGE = window.ALINA_FINAL_MESSAGE;

  var gift = document.getElementById('gift');
  var hint = document.getElementById('gift-hint');
  var panel = document.getElementById('final-panel');
  var textEl = document.getElementById('final-text');
  var btnSkip = document.getElementById('final-skip');
  var btnAgain = document.getElementById('final-again');

  var state = A.store.get('final', { opened: false });
  var opened = false, ctl = null;

  function lines() { return MESSAGE.split('\n'); }        // paragraphs exactly as supplied

  function showMessage(instant) {
    panel.hidden = false;
    requestAnimationFrame(function () { panel.classList.add('show'); });
    btnAgain.hidden = true;
    btnSkip.hidden = false;
    if (ctl) ctl.stop();
    textEl.scrollTop = 0;
    ctl = A.ui.revealParagraphs(textEl, lines(), {
      scroller: textEl, wordsPerSecond: 15,
      onDone: function () { btnSkip.hidden = true; btnAgain.hidden = false; }
    });
    if (instant) ctl.skip();
  }

  function openGift() {
    if (opened) return;
    opened = true;
    gift.classList.add('opening');
    gift.setAttribute('aria-label', 'Gift opened');
    hint.style.opacity = '0';
    A.audio.playSfx('gift', { force: true });
    var r = gift.getBoundingClientRect();
    setTimeout(function () { gift.classList.add('lit'); A.ui.sparkle(r.left + r.width / 2, r.top + r.height * 0.4, 22); A.snow.burst(70); }, 650);
    setTimeout(function () {
      gift.classList.add('done');
      state.opened = true; A.store.set('final', state);
      A.progress.set('final');
      showMessage(false);
    }, A.ui.reduce ? 200 : 2600);
  }

  gift.addEventListener('click', openGift);
  gift.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGift(); } });
  btnSkip.addEventListener('click', function () { A.audio.playSfx('ui'); if (ctl) ctl.skip(); });
  btnAgain.addEventListener('click', function () { A.audio.playSfx('ui'); showMessage(false); });

  /* coming back after the gift was already opened: show the open box and the full message */
  if (state.opened) {
    opened = true;
    gift.classList.add('opening', 'lit', 'done');
    gift.setAttribute('aria-label', 'Gift opened');
    hint.style.opacity = '0';
    A.progress.set('final');
    A.nav.onEnter('final', function () { if (panel.hidden) showMessage(true); });
  }

  A.finalSurprise = { isOpen: function () { return opened; } };
})();
