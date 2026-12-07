/* 本地存储层：全部数据只在这台设备上，不上传 */
(function () {
  var K = 'yepai.v1.';
  var DEF = {
    allowReverse: true,
    sound: true,
    haptic: true,
    skin: 'waite'        // waite | symbol（韦特图已内置在 assets/img/waite/）
  };

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(K + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(K + key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  var Store = {
    settings: function () {
      var s = read('settings', {});
      return Object.assign({}, DEF, s);
    },
    setSetting: function (k, v) {
      var s = Store.settings();
      s[k] = v;
      write('settings', s);
      return s;
    },

    records: function () { return read('records', []); },
    addRecord: function (rec) {
      var list = Store.records();
      list.unshift(rec);
      if (list.length > 500) list.length = 500;
      write('records', list);
      return rec;
    },
    removeRecord: function (id) {
      write('records', Store.records().filter(function (r) { return r.id !== id; }));
    },
    updateRecord: function (id, patch) {
      var list = Store.records().map(function (r) {
        return r.id === id ? Object.assign({}, r, patch) : r;
      });
      write('records', list);
    },
    getRecord: function (id) {
      return Store.records().filter(function (r) { return r.id === id; })[0] || null;
    },

    customSpreads: function () { return read('spreads', []); },
    saveSpread: function (sp) {
      var list = Store.customSpreads();
      var i = -1;
      list.forEach(function (x, k) { if (x.id === sp.id) i = k; });
      if (i >= 0) list[i] = sp; else list.push(sp);
      write('spreads', list);
      return sp;
    },
    removeSpread: function (id) {
      write('spreads', Store.customSpreads().filter(function (x) { return x.id !== id; }));
    },

    daily: function () {
      var key = todayKey();
      var saved = read('daily', null);
      if (saved && saved.key === key) return saved;
      var seed = 0;
      for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
      var cards = window.CARDS;
      var pick = cards[seed % cards.length];
      var s = Store.settings();
      var rec = {
        key: key,
        cardId: pick.id,
        reversed: s.allowReverse ? ((seed >> 5) % 2 === 1) : false
      };
      write('daily', rec);
      return rec;
    },
    /* 今天是否已经摇过签：只影响每日一签的呈现（摇签仪式 or 直接看结果），牌不变 */
    dailyDrawn: function () { return read('dailyDrawn', null) === todayKey(); },
    markDailyDrawn: function () { write('dailyDrawn', todayKey()); },

    exportAll: function () {
      return {
        app: 'yepai',
        version: 1,
        exportedAt: new Date().toISOString(),
        settings: Store.settings(),
        records: Store.records(),
        spreads: Store.customSpreads()
      };
    },
    importAll: function (obj) {
      if (!obj || obj.app !== 'yepai') throw new Error('不是星叙的备份文件');
      if (obj.settings) write('settings', Object.assign({}, DEF, obj.settings));
      if (Array.isArray(obj.records)) write('records', obj.records);
      if (Array.isArray(obj.spreads)) write('spreads', obj.spreads);
      return true;
    },
    clearAll: function () {
      ['records', 'spreads', 'daily', 'dailyDrawn'].forEach(function (k) {
        try { localStorage.removeItem(K + k); } catch (e) {}
      });
    }
  };

  window.Store = Store;
})();
