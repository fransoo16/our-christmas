/* storage.js — safe localStorage wrapper (falls back to memory if storage is blocked).
   NOTE: the original Years Counter never reads or writes storage. */
(function () {
  'use strict';
  var A = (window.ALINA = window.ALINA || {});
  var NS = 'alina.xmas.v1.';
  var mem = {};

  function probe() {
    try {
      localStorage.setItem(NS + '_t', '1');
      localStorage.removeItem(NS + '_t');
      return true;
    } catch (e) { return false; }
  }
  var persistent = probe();

  A.store = {
    persistent: persistent,
    get: function (key, fallback) {
      try {
        var raw = persistent ? localStorage.getItem(NS + key) : mem[key];
        if (raw === null || raw === undefined) return fallback;
        return JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try {
        var raw = JSON.stringify(value);
        if (persistent) localStorage.setItem(NS + key, raw); else mem[key] = raw;
      } catch (e) { /* ignore quota / privacy-mode errors */ }
    },
    remove: function (key) {
      try { if (persistent) localStorage.removeItem(NS + key); else delete mem[key]; } catch (e) {}
    },
    clearAll: function () {
      try {
        if (persistent) {
          Object.keys(localStorage).forEach(function (k) { if (k.indexOf(NS) === 0) localStorage.removeItem(k); });
        } else { mem = {}; }
      } catch (e) {}
    }
  };

  /* Completion flags for each experience: calendar, tree, letters, globe, counter, final */
  A.progress = {
    get: function (id) { return !!A.store.get('done.' + id, false); },
    set: function (id) {
      if (A.progress.get(id)) return;
      A.store.set('done.' + id, true);
      document.dispatchEvent(new CustomEvent('alina:progress', { detail: { id: id } }));
    }
  };
})();
