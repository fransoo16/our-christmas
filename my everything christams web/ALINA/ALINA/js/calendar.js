/* calendar.js — Section 3: the Christmas calendar (exactly 28 doors).
   - 10 doors hold the supplied messages (js/messages.js) and open with a simple click.
   - The other 18 show "?" and need an unlock code: door n -> its alphabet position
     (1=A … 26=Z, 27=AA, 28=AB). They open to their own message.
   - Opened doors are saved in localStorage. */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});
  var MSG = window.ALINA_MESSAGES.calendar;
  var TOTAL = 28;
  var HEIGHTS = [112, 128, 104, 122, 110, 132, 100];
  var SECRET = window.ALINA_MESSAGES.calendarSecret;

  var grid = document.getElementById('cal-grid');
  var countEl = document.getElementById('cal-count');
  var state = A.store.get('calendar', { opened: [] });
  if (!Array.isArray(state.opened)) state.opened = [];
  var doors = {};

  function hasMessage(n) { return Object.prototype.hasOwnProperty.call(MSG, n); }
  function isOpen(n) { return state.opened.indexOf(n) !== -1; }
  /* Door number -> unlock code. 1..26 = A..Z, 27 = AA, 28 = AB */
  function codeFor(n) { return n <= 26 ? String.fromCharCode(64 + n) : 'A' + String.fromCharCode(64 + n - 26); }
  function save() { A.store.set('calendar', state); }

  function label(n) {
    return 'Door ' + n + (isOpen(n) ? ', opened' : hasMessage(n) ? ', closed' : ', locked, needs a code');
  }
  function paint(n) {
    var d = doors[n]; if (!d) return;
    d.classList.toggle('open', isOpen(n));
    d.setAttribute('aria-label', label(n));
    var prize = d.querySelector('.door-prize');
    prize.textContent = '💌';
  }
  function updateCount() {
    countEl.textContent = state.opened.length;
    if (state.opened.length >= TOTAL) A.progress.set('calendar');
  }

  function build() {
    for (var n = 1; n <= TOTAL; n++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'door tone-' + (n % 4) + (hasMessage(n) ? '' : ' is-q');
      b.dataset.n = n;
      b.style.setProperty('--h', HEIGHTS[n % HEIGHTS.length] + 'px');
      b.style.setProperty('--delay', ((n * 0.37) % 4).toFixed(2) + 's');
      b.style.setProperty('--tilt', (n % 2 ? 1 : -1) * (0.8 + (n % 3) * 0.5) + 'deg');
      b.innerHTML = '<span class="door-cord"></span>' +
        '<span class="door-body">' +
          '<span class="door-inside"><span class="door-prize"></span></span>' +
          '<span class="door-leaf"><span class="door-num">' + n + '</span>' +
          (hasMessage(n) ? '' : '<span class="door-q" aria-hidden="true">?</span>') + '</span>' +
        '</span>';
      b.addEventListener('click', onDoor.bind(null, n));
      grid.appendChild(b);
      doors[n] = b;
      paint(n);
    }
    updateCount();
  }

  function openDoor(n) {
    if (isOpen(n)) return;
    state.opened.push(n);
    save(); paint(n); updateCount();
    var r = doors[n].getBoundingClientRect();
    A.ui.sparkle(r.left + r.width / 2, r.top + r.height / 2, 12);
    if (state.opened.length === TOTAL) {
      setTimeout(function () { A.snow.burst(140); A.ui.toast('All 28 doors are open ✦', 3600); }, 1400);
    }
  }

  function showContent(n) {
    var card = document.createElement('div');
    card.className = 'door-card';
    var star = document.createElement('div'); star.className = 'card-star'; star.setAttribute('aria-hidden', 'true'); star.textContent = '✦';
    var num = document.createElement('p'); num.className = 'card-kicker'; num.textContent = 'Door ' + n;
    card.appendChild(star); card.appendChild(num);
    var p = document.createElement('p');
    p.className = 'door-message';
    p.textContent = hasMessage(n) ? MSG[n] : SECRET[n];   // exact text, no processing
    card.appendChild(p);
    A.ui.modal.open({ content: card, className: 'modal-door', label: 'Door ' + n });
  }

  function askCode(n) {
    var f = document.createElement('form');
    f.className = 'code-form'; f.autocomplete = 'off'; f.noValidate = true;
    f.innerHTML =
      '<p class="card-kicker">Door ' + n + '</p>' +
      '<p class="code-title">A special unlock code</p>' +
      '<input class="code-input" data-autofocus type="text" maxlength="3" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Unlock code for door ' + n + '">' +
      '<button type="submit" class="btn btn-gold">Unlock</button>' +
      '<p class="code-err" role="alert"></p>';
    var input = f.querySelector('input'), err = f.querySelector('.code-err');
    var modal = A.ui.modal.open({ content: f, className: 'modal-code', label: 'Unlock door ' + n });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.replace(/\s+/g, '').toUpperCase();
      if (v === codeFor(n)) {
        modal.close();
        A.audio.playSfx('door', { force: true });
        openDoor(n);
        setTimeout(function () { showContent(n); }, 850);
      } else {
        err.textContent = 'That code does not fit this door.';
        input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake');
        A.audio.playSfx('ui', { gain: 0.6 });
        input.select();
      }
    });
  }

  function onDoor(n) {
    if (isOpen(n)) { A.audio.playSfx('door'); showContent(n); return; }
    if (hasMessage(n)) {
      A.audio.playSfx('door');
      openDoor(n);
      setTimeout(function () { showContent(n); }, 800);
    } else {
      A.audio.playSfx('door');
      askCode(n);
    }
  }

  A.calendar = { TOTAL: TOTAL, codeFor: codeFor, hasMessage: hasMessage, isOpen: isOpen, openedCount: function () { return state.opened.length; } };
  build();
})();
