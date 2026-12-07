/* 自定义卡面：用户在本机为单张牌换图
   · 图片只存在这台设备的 IndexedDB 里（库 yepai-faces，表 faces，键是牌 id）
   · 启动时把图片读成 blob URL 放进内存映射，Face.front 命中就优先用图
   · 不写 localStorage（图片太大），也不上传任何地方 */
(function () {
  var DB = 'yepai-faces';
  var STORE = 'faces';
  var dbp = null;
  var map = {};          // id -> blob URL
  var urls = {};         // id -> blob URL（用于 revoke）

  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      if (!('indexedDB' in window)) { rej(new Error('no idb')); return; }
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () {
        if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE);
      };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }

  function tx(mode) {
    return open().then(function (db) {
      return db.transaction(STORE, mode).objectStore(STORE);
    });
  }

  function wrap(req) {
    return new Promise(function (res, rej) {
      req.onsuccess = function () { res(req.result); };
      req.onerror = function () { rej(req.error); };
    });
  }

  function setUrl(id, blob) {
    if (urls[id]) URL.revokeObjectURL(urls[id]);
    var u = URL.createObjectURL(blob);
    urls[id] = u;
    map[id] = u;
    return u;
  }

  var CustomFace = {
    map: map,

    /* 启动时载入，失败也不影响主流程 */
    load: function () {
      return tx('readonly')
        .then(function (st) { return wrap(st.getAllKeys()); })
        .then(function (keys) {
          return tx('readonly').then(function (st) {
            return Promise.all(keys.map(function (k) {
              return wrap(st.get(k)).then(function (blob) {
                if (blob) setUrl(k, blob);
              });
            }));
          });
        })
        .catch(function () { return null; });
    },

    url: function (id) { return map[id] || null; },
    has: function (id) { return !!map[id]; },
    count: function () { return Object.keys(map).length; },

    /* file: File / Blob */
    put: function (id, blob) {
      return tx('readwrite')
        .then(function (st) { return wrap(st.put(blob, id)); })
        .then(function () { setUrl(id, blob); return true; })
        .catch(function () { return false; });
    },

    del: function (id) {
      return tx('readwrite')
        .then(function (st) { return wrap(st.delete(id)); })
        .then(function () {
          if (urls[id]) URL.revokeObjectURL(urls[id]);
          delete urls[id]; delete map[id];
          return true;
        })
        .catch(function () { return false; });
    },

    clear: function () {
      return tx('readwrite')
        .then(function (st) { return wrap(st.clear()); })
        .then(function () {
          Object.keys(urls).forEach(function (k) { URL.revokeObjectURL(urls[k]); });
          Object.keys(map).forEach(function (k) { delete map[k]; });
          return true;
        })
        .catch(function () { return false; });
    },

    /* 韦特图包探测：试读 a00.jpg，成功说明用户已经放好图 */
    probeWaite: function () {
      return new Promise(function (res) {
        var img = new Image();
        img.onload = function () { res(true); };
        img.onerror = function () { res(false); };
        img.src = 'assets/img/waite/a00.jpg';
        setTimeout(function () { res(false); }, 2500);
      });
    }
  };

  window.CustomFace = CustomFace;
})();
