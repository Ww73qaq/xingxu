/* 解读文案库 · 合并层
   正式文案按花色拆在五个文件里（r-major / r-wands / r-cups / r-swords / r-pents），
   每个条目是 [正位, 逆位, 正位建议, 逆位建议]。
   替换或微调文案只改那五个文件，这里不用动。 */
(function () {
  var SRC = Object.assign({},
    window.R_MAJOR || {},
    window.R_WANDS || {},
    window.R_CUPS || {},
    window.R_SWORDS || {},
    window.R_PENTS || {}
  );

  var R = {};
  (window.CARDS || []).forEach(function (c) {
    var a = SRC[c.id];
    if (!a) {
      R[c.id] = {
        up: c.name + '的正位解读尚未补全。',
        rev: c.name + '的逆位解读尚未补全。',
        advUp: '', advRev: '', missing: true
      };
      return;
    }
    R[c.id] = { up: a[0], rev: a[1], advUp: a[2], advRev: a[3] };
  });

  window.READINGS = R;
})();
