/* audio-manager.js — one place that controls ALL audio.
   - Background music (1 file) is independent from sound effects (4 files).
   - Music starts only after a user gesture, never restarts while navigating.
   - Sound effects never stack: a new one cuts the previous one, and rapid
     repeats are ignored. Completion sounds briefly block all other effects.
   - Missing / broken files never throw: the site simply stays silent. */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});

  var DIR = 'assets/audio/';
  var FILES = {
    music:  'gr0za-christmas-christmas-music-639246.mp3',
    click1: 'u_u4pf5h7zip-click-345983.mp3',
    click2: 'skyscraper_seven-click-buttons-ui-menu-sounds-effects-button-7-203601.mp3',
    click3: 'ksjsbwuil-digital-click-3-513897.mp3',
    click4: 'dragon-studio-clicking-433009.mp3'
  };
  /* Which effect(s) each kind of interaction may use (random pick, never the same twice in a row). */
  var ROLES = {
    ui:       ['click1', 'click3'],   // buttons, navigation
    map:      ['click1'],             // journey map stops
    gate:     ['click2'],             // entrance gate opening
    door:     ['click2', 'click4'],   // calendar doors
    ornament: ['click3', 'click1'],   // tree ornaments
    globe:    ['click4', 'click2'],   // snow globe
    letter:   ['click1', 'click4'],   // envelopes
    gift:     ['click2'],             // final gift box
    complete: ['click2']              // completion moments (played lower & slower)
  };
  var MIN_GAP = 70; // ms — ignore effects fired faster than this

  var saved = A.store ? A.store.get('settings', {}) : {};
  var settings = {
    muted: !!saved.muted,
    volume: typeof saved.volume === 'number' ? Math.min(1, Math.max(0, saved.volume)) : 0.5
  };

  var failed = {};            // file key -> true when it could not load
  var music = null;
  var sfx = {};
  var current = null;         // effect currently playing
  var lastKey = null;
  var lastStart = 0;
  var blockUntil = 0;
  var musicWanted = false;    // start requested by a user action
  var gestureRetry = false;

  function save() { if (A.store) A.store.set('settings', settings); }
  function sfxVolume() { return settings.volume === 0 ? 0 : Math.min(1, 0.35 + settings.volume * 0.65); }

  function makeAudio(key) {
    var a;
    try { a = new Audio(); } catch (e) { failed[key] = true; return null; }
    a.preload = 'auto';
    a.addEventListener('error', function () {
      if (!failed[key]) { failed[key] = true; if (window.console) console.warn('[ALINA audio] could not load ' + DIR + FILES[key]); updateUI(); }
    });
    a.src = DIR + FILES[key];
    return a;
  }

  function init() {
    music = makeAudio('music');
    if (music) { music.loop = true; music.volume = settings.volume; music.muted = settings.muted; }
    ['click1', 'click2', 'click3', 'click4'].forEach(function (k) { sfx[k] = makeAudio(k); });
    updateUI();
  }

  /* ---------- music ---------- */
  function startMusic() {
    musicWanted = true;
    if (!music || failed.music) return;
    if (!music.paused) return;                    // already playing: never restart
    var p;
    try { p = music.play(); } catch (e) { return; }
    if (p && p.catch) {
      p.then(updateUI).catch(function () {
        // Autoplay was blocked: retry on the very next user gesture.
        if (gestureRetry) return;
        gestureRetry = true;
        var retry = function () {
          document.removeEventListener('pointerdown', retry, true);
          document.removeEventListener('keydown', retry, true);
          gestureRetry = false;
          if (musicWanted && music && music.paused && !failed.music) { var q = music.play(); if (q && q.catch) q.catch(function () {}); }
        };
        document.addEventListener('pointerdown', retry, true);
        document.addEventListener('keydown', retry, true);
      });
    }
  }

  /* ---------- sound effects ---------- */
  function playSfx(role, opts) {
    opts = opts || {};
    if (settings.muted || settings.volume === 0) return false;
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    if (!opts.force && (now < blockUntil || now - lastStart < MIN_GAP)) return false;
    var pool = (ROLES[role] || ROLES.ui).filter(function (k) { return sfx[k] && !failed[k]; });
    if (!pool.length) return false;
    var key = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && key === lastKey) key = pool[(pool.indexOf(key) + 1) % pool.length];
    var a = sfx[key];
    try {
      if (current && current !== a) { current.pause(); }
      a.pause();
      a.currentTime = 0;
      a.playbackRate = opts.rate || 1;
      a.volume = sfxVolume() * (opts.gain || 1);
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) { return false; }
    current = a; lastKey = key; lastStart = now;
    if (opts.exclusive) blockUntil = now + opts.exclusive;
    return true;
  }
  function playComplete() { return playSfx('complete', { force: true, rate: 0.8, gain: 1, exclusive: 1100 }); }

  /* ---------- settings ---------- */
  function setMuted(m) {
    settings.muted = !!m;
    if (music) music.muted = settings.muted;       // keep playing silently => unmute is instant, no restart
    if (settings.muted && current) { try { current.pause(); } catch (e) {} }
    save(); updateUI();
  }
  function setVolume(v) {
    settings.volume = Math.min(1, Math.max(0, v));
    if (music) music.volume = settings.volume;
    save(); updateUI();
  }

  /* ---------- UI (mute button + slider live in the HUD) ---------- */
  function updateUI() {
    var btn = document.getElementById('btn-mute');
    var vol = document.getElementById('vol');
    var ctl = document.getElementById('audio-ctl');
    var silent = settings.muted || settings.volume === 0;
    if (btn) {
      btn.classList.toggle('is-muted', silent);
      btn.setAttribute('aria-pressed', silent ? 'true' : 'false');
      btn.setAttribute('aria-label', silent ? 'Unmute music' : 'Mute music');
    }
    if (vol) vol.value = Math.round(settings.volume * 100);
    if (ctl) ctl.classList.toggle('audio-missing', !!failed.music);
  }
  function bindUI() {
    var btn = document.getElementById('btn-mute');
    var vol = document.getElementById('vol');
    if (btn) btn.addEventListener('click', function () {
      if (settings.muted || settings.volume === 0) {
        if (settings.volume === 0) setVolume(0.5);
        setMuted(false);
      } else { setMuted(true); }
      if (!settings.muted) { startMusic(); playSfx('ui'); }
    });
    if (vol) vol.addEventListener('input', function () {
      var v = Number(vol.value) / 100;
      if (v > 0 && settings.muted) setMuted(false);
      setVolume(v);
    });
    updateUI();
  }

  A.audio = {
    FILES: FILES, ROLES: ROLES,
    init: init, bindUI: bindUI,
    startMusic: startMusic,
    playSfx: playSfx, playComplete: playComplete,
    setMuted: setMuted, setVolume: setVolume,
    state: function () {
      return {
        muted: settings.muted, volume: settings.volume,
        musicPlaying: !!(music && !music.paused),
        musicFailed: !!failed.music, failed: Object.keys(failed)
      };
    },
    _music: function () { return music; }
  };

  init();
})();
