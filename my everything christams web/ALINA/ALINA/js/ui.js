/* ui.js — small shared UI helpers: toast, modal, sparkles, gradual text reveal. */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(text, ms) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, ms || 2600);
  }

  /* ---------- modal ---------- */
  var activeModal = null;
  function openModal(opts) {
    closeModal(true);
    var root = document.getElementById('modal-root');
    var back = document.createElement('div');
    back.className = 'modal-backdrop';
    var box = document.createElement('div');
    box.className = 'modal ' + (opts.className || '');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    if (opts.label) box.setAttribute('aria-label', opts.label);
    box.tabIndex = -1;
    var x = document.createElement('button');
    x.type = 'button'; x.className = 'modal-close'; x.setAttribute('aria-label', 'Close'); x.textContent = '×';
    box.appendChild(x);
    box.appendChild(opts.content);
    back.appendChild(box);
    root.appendChild(back);
    var prevFocus = document.activeElement;
    requestAnimationFrame(function () { back.classList.add('show'); });

    var api = {
      el: box,
      close: function (instant) {
        if (activeModal !== api) return;
        activeModal = null;
        document.removeEventListener('keydown', onKey, true);
        back.classList.remove('show');
        setTimeout(function () { if (back.parentNode) back.parentNode.removeChild(back); }, instant || reduce ? 0 : 320);
        if (prevFocus && prevFocus.focus) { try { prevFocus.focus({ preventScroll: true }); } catch (e) {} }
        if (opts.onClose) opts.onClose();
      }
    };
    function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); api.close(); } }
    document.addEventListener('keydown', onKey, true);
    x.addEventListener('click', function () { api.close(); });
    back.addEventListener('pointerdown', function (e) { if (e.target === back) api.close(); });
    activeModal = api;
    var focusTarget = box.querySelector('[data-autofocus]') || box;
    setTimeout(function () { try { focusTarget.focus({ preventScroll: true }); } catch (e) {} }, 60);
    return api;
  }
  function closeModal(instant) { if (activeModal) activeModal.close(instant); }

  /* ---------- sparkles (tiny gold stars that burst from a point) ---------- */
  function sparkle(x, y, n) {
    if (reduce) return;
    n = n || 10;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i');
      s.className = 'spark';
      var ang = Math.random() * Math.PI * 2, dist = 26 + Math.random() * 56;
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      s.style.setProperty('--s', (0.5 + Math.random() * 0.9).toFixed(2));
      document.body.appendChild(s);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 900); })(s);
    }
  }

  /* ---------- gradual text reveal ----------
     Wraps every word in a <span class="w"> WITHOUT changing the text itself
     (whitespace is kept as plain text nodes), then fades the words in one by one. */
  function splitWords(el, text) {
    el.textContent = '';
    var frag = document.createDocumentFragment(), words = [];
    text.split(/(\s+)/).forEach(function (tok) {
      if (!tok) return;
      if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); }
      else { var s = document.createElement('span'); s.className = 'w'; s.textContent = tok; frag.appendChild(s); words.push(s); }
    });
    el.appendChild(frag);
    return words;
  }
  /* paragraphs: array of strings. Returns controller { skip, restart, words, done } */
  function revealParagraphs(container, paragraphs, opts) {
    opts = opts || {};
    container.textContent = '';
    var all = [];
    paragraphs.forEach(function (t) {
      var p = document.createElement('p');
      all = all.concat(splitWords(p, t));
      container.appendChild(p);
    });
    var wps = opts.wordsPerSecond || 14;
    var scroller = opts.scroller || container;
    var follow = true, idx = 0, raf = 0, last = 0, acc = 0, finished = false, stopped = false;
    function stopFollow() { follow = false; }
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { scroller.addEventListener(ev, stopFollow, { passive: true }); });

    function finish() {
      if (finished) return;
      finished = true; cancelAnimationFrame(raf);
      all.forEach(function (w) { w.classList.add('on'); });
      if (opts.onDone) opts.onDone();
    }
    function tick(t) {
      if (stopped || finished) return;
      if (!last) last = t;
      acc += (t - last) / 1000 * wps; last = t;
      while (acc >= 1 && idx < all.length) { all[idx++].classList.add('on'); acc -= 1; }
      if (follow && idx > 0) {
        var r = all[idx - 1].getBoundingClientRect(), b = scroller.getBoundingClientRect();
        if (r.bottom > b.bottom - 36) scroller.scrollTop += r.bottom - (b.bottom - 56);
      }
      if (idx >= all.length) { finish(); return; }
      raf = requestAnimationFrame(tick);
    }
    if (reduce) { finish(); } else { raf = requestAnimationFrame(tick); }
    return {
      words: all,
      skip: finish,
      stop: function () { stopped = true; cancelAnimationFrame(raf); },
      isDone: function () { return finished; }
    };
  }

  A.ui = { toast: toast, modal: { open: openModal, close: closeModal }, sparkle: sparkle, splitWords: splitWords, revealParagraphs: revealParagraphs, reduce: reduce };
})();
