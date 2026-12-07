/* 牌阵：所有牌阵（预设与自定义）共用同一结构
   { id, name, sub, icon, kind, count, layout:[{label, meaning, x, y, w}] }
   x / y 为舞台百分比坐标，w 为相对舞台宽度的比例 */
(function () {
  function s(label, meaning, x, y, w) {
    return { label: label, meaning: meaning, x: x, y: y, w: w || 0.26 };
  }

  var PRESETS = [
    {
      id: 'free', name: '无牌阵', sub: '自由抽 1–10 张，不限位置', icon: 'free', kind: 'free', count: 3,
      layout: null
    },
    {
      id: 'single', name: '单张', sub: '一张牌，回答一个问题', icon: 'single', kind: 'fixed', count: 1,
      layout: [s('当下', '此刻的处境', 50, 52, 0.4)]
    },
    {
      id: 'three', name: '三张', sub: '过去 · 现在 · 未来', icon: 'triple', kind: 'fixed', count: 3,
      layout: [
        s('过去', '影响与起因', 20, 50, 0.26),
        s('现在', '现状与心境', 50, 50, 0.26),
        s('未来', '发展与可能', 80, 50, 0.26)
      ]
    },
    {
      id: 'mbs', name: '身心灵', sub: '身体 · 心绪 · 灵性', icon: 'triad', kind: 'fixed', count: 3,
      layout: [
        s('灵', '更高的指引', 50, 22, 0.26),
        s('身', '外在的处境', 26, 72, 0.26),
        s('心', '内在的状态', 74, 72, 0.26)
      ]
    },
    {
      id: 'choice', name: '二选一', sub: '现状 · 两条路与各自结果', icon: 'fork', kind: 'fixed', count: 5,
      layout: [
        s('现状', '你此刻的位置', 50, 16, 0.17),
        s('A 路径', '选择 A 怎么走', 25, 49, 0.17),
        s('A 结果', 'A 会到哪里', 25, 81, 0.17),
        s('B 路径', '选择 B 怎么走', 75, 49, 0.17),
        s('B 结果', 'B 会到哪里', 75, 81, 0.17)
      ]
    }
  ];

  /* 无牌阵初始摆放：gap 0~1 控制牌位间距，size 为单张宽度（相对舞台宽）
     与 draw.js 的间距重排共用同一套算法 */
  function gridPositions(n, gap) {
    var cols = n <= 3 ? n : (n <= 8 ? 3 : 4);
    var rows = Math.ceil(n / cols);
    var gx = 14 + 24 * gap;   /* 间距 0 → 14%，1 → 38% */
    var gy = 16 + 20 * gap;
    var out = [];
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / cols);
      var c = i % cols;
      var inRow = Math.min(cols, n - r * cols);
      var x = inRow === 1 ? 50 : 50 - gx + 2 * gx * (c / (inRow - 1));
      var y = rows === 1 ? 50 : 50 - gy + 2 * gy * (r / (rows - 1));
      out.push({
        x: Math.round(Math.max(12, Math.min(88, x)) * 10) / 10,
        y: Math.round(Math.max(14, Math.min(86, y)) * 10) / 10
      });
    }
    return out;
  }

  function freeLayout(n, gap, size) {
    n = Math.max(1, Math.min(10, n || 3));
    gap = gap == null ? 0.5 : gap;
    var cols = n <= 3 ? n : (n <= 8 ? 3 : 4);
    /* 初始宽度：按列数收窄，10 张时不至于互相压住；真实尺寸由 draw.js 按舞台再自适应 */
    var w = size || Math.min(0.4, 0.62 / cols);
    return gridPositions(n, gap).map(function (p) {
      return { label: '', meaning: '', x: p.x, y: p.y, w: w };
    });
  }

  var TPL = [
    [26, 50], [50, 50], [74, 50],
    [26, 24], [74, 24], [26, 74], [74, 74]
  ];

  window.Spreads = {
    presets: function () { return PRESETS.slice(); },
    grid: gridPositions,
    byId: function (id) {
      var hit = PRESETS.filter(function (p) { return p.id === id; })[0];
      if (hit) return hit;
      return (window.Store.customSpreads().filter(function (p) { return p.id === id; })[0]) || null;
    },
    all: function () {
      return PRESETS.concat(window.Store.customSpreads());
    },
    layout: function (spread, count, gap, size) {
      if (!spread) return [];
      if (spread.kind === 'free') return freeLayout(count || spread.count || 3, gap, size);
      if (spread.kind === 'custom') {
        return spread.layout.map(function (p) {
          return { label: p.label || '牌位', meaning: p.meaning || '', x: p.x, y: p.y, w: p.w || 0.22 };
        });
      }
      return spread.layout.map(function (p) { return p; });
    },
    newCustom: function () {
      var n = 3;
      return {
        id: 'c' + Date.now().toString(36),
        name: '我的牌阵',
        sub: '自定义',
        icon: 'grid',
        kind: 'custom',
        count: n,
        layout: TPL.slice(0, n).map(function (p, i) {
          return { label: '牌位 ' + (i + 1), meaning: '', x: p[0], y: p[1], w: 0.22 };
        })
      };
    }
  };
})();
