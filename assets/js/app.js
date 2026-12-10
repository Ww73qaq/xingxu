/* 星叙 · 主程序 */
(function () {
  var app = document.getElementById('app');
  var scrim = document.getElementById('scrim');
  var sheet = document.getElementById('sheet');
  var sheetBody = document.getElementById('sheetBody');
  var toastEl = document.getElementById('toast');
  var depth = 0;

  /* ---------- 基础工具 ---------- */
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 1800);
  }
  function fmt(d) {
    var t = new Date(d);
    return t.getFullYear() + '年' + (t.getMonth() + 1) + '月' + t.getDate() + '日';
  }
  var WD = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  var dailyRun = 0;

  /* ---------- 梦幻装饰 ---------- */
  /* 四角星：用在书签、角标、分隔线上 */
  var STAR4 = '<svg class="star4" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 1.6 13.9 10.1 22.4 12 13.9 13.9 12 22.4 10.1 13.9 1.6 12 10.1 10.1z" fill="currentColor"/></svg>';

  /* 每日一签：从页顶垂下的祈福书签，月相、星芒、燕尾与流苏缺一不可 */
  var DAILY_STICK = '<svg viewBox="0 0 72 150" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="dailyRibbon" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#E7D9FA"/>' +
        '<stop offset="1" stop-color="#C9B2EA"/></linearGradient>' +
      '<linearGradient id="dailyFoil" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#FFF4D6"/><stop offset=".5" stop-color="#D9B673"/>' +
        '<stop offset="1" stop-color="#F4DFA9"/></linearGradient>' +
      '<linearGradient id="dailyTassel" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#F6E2AE"/><stop offset="1" stop-color="#C9A25E"/></linearGradient>' +
    '</defs>' +
    '<path d="M15 4h42v96L36 88 15 100z" fill="url(#dailyRibbon)" stroke="url(#dailyFoil)" stroke-width="1.5"/>' +
    '<path d="M20 5h32v87L36 82 20 92z" fill="none" stroke="#FFFFFF" stroke-width=".7" opacity=".9"/>' +
    '<path d="M23 7v70M49 7v70" stroke="#fff" stroke-width="2" opacity=".35"/>' +
    '<circle cx="36" cy="29" r="12.5" fill="#FFFFFF" fill-opacity=".6" stroke="url(#dailyFoil)" stroke-width=".9"/>' +
    '<path d="M39 19a11 11 0 1 0 0 20 9 9 0 0 1 0-20z" fill="#B79AD8"/>' +
    '<path d="M33 20l1.2 5.8L40 27l-5.8 1.2L33 34l-1.2-5.8L26 27l5.8-1.2z" fill="url(#dailyFoil)"/>' +
    '<path d="M27 52h18M30 56h12" stroke="url(#dailyFoil)" stroke-width=".8"/>' +
    '<text x="36" y="72" text-anchor="middle" fill="#7E5CA8" font-size="10" font-family="serif" letter-spacing="3">今日</text>' +
    '<circle cx="36" cy="8" r="2" fill="url(#dailyFoil)"/>' +
    '<g class="daily__tassel">' +
      '<path d="M36 88v13" stroke="url(#dailyFoil)" stroke-width="1.2" stroke-linecap="round"/>' +
      '<circle cx="36" cy="103" r="3.2" fill="url(#dailyFoil)"/>' +
      '<path d="M31.5 106h9l2 26h-13z" fill="url(#dailyTassel)"/>' +
      '<path d="M34 108v22M36 108v23M38 108v22" stroke="#FFF6DC" stroke-width=".6" opacity=".75"/>' +
    '</g>' +
    '</svg>';

  /* 签筒：七枚祈福书签插在描金签筒里，摇签时整筒晃动、书签互相磕碰 */
  var LOT_SVG = (function () {
    var defs = '<defs>' +
      '<linearGradient id="lotJar" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#F1E4C6"/><stop offset=".3" stop-color="#FFFDF4"/>' +
        '<stop offset=".68" stop-color="#F3E7CB"/><stop offset="1" stop-color="#D8BE8E"/></linearGradient>' +
      '<linearGradient id="lotBand" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#E4D7F6"/><stop offset=".5" stop-color="#C1A9E4"/><stop offset="1" stop-color="#9A79C4"/></linearGradient>' +
      '<linearGradient id="lotTag" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#EDE2FB"/><stop offset="1" stop-color="#D4C0F0"/></linearGradient>' +
      '<linearGradient id="lotFoil" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#FFF4D6"/><stop offset=".5" stop-color="#D9B673"/><stop offset="1" stop-color="#F4DFA9"/></linearGradient>' +
      '</defs>';
    var tags = '';
    [[62, 30, -15], [71, 18, -9], [81, 24, -4], [90, 12, 1], [99, 22, 6], [108, 16, 11], [118, 30, 16]].forEach(function (s, i) {
      var x = s[0], y = s[1], hh = 138 - s[1];
      tags += '<g class="lot__s" style="--a:' + s[2] + 'deg;--d:' + (i * 0.21).toFixed(2) + 's">' +
        '<path d="M' + x + ' ' + (y - 12) + 'v8" stroke="url(#lotFoil)" stroke-width="1.1" stroke-linecap="round"/>' +
        '<circle cx="' + x + '" cy="' + (y - 13) + '" r="2.1" fill="url(#lotFoil)"/>' +
        '<rect x="' + (x - 5.5) + '" y="' + y + '" width="11" height="' + hh + '" rx="5.5" fill="url(#lotTag)" stroke="url(#lotFoil)" stroke-width="1"/>' +
        '<circle cx="' + x + '" cy="' + (y + 7) + '" r="1.9" fill="#FFFDF6" stroke="url(#lotFoil)" stroke-width=".8"/>' +
        '<path d="M' + x + ' ' + (y + 20) + 'l1.1 3.4 3.4 1.1-3.4 1.1-1.1 3.4-1.1-3.4-3.4-1.1 3.4-1.1z" fill="#9A79C4"/>' +
        '<path d="M' + (x - 3) + ' ' + (y + 34) + 'h6M' + (x - 2) + ' ' + (y + 38) + 'h4" stroke="url(#lotFoil)" stroke-width=".8" stroke-linecap="round"/>' +
        '</g>';
    });
    return '<svg viewBox="0 0 180 200" aria-hidden="true">' + defs +
      '<ellipse cx="90" cy="186" rx="56" ry="8" fill="#5B3C78" opacity=".13"/>' +
      '<ellipse cx="90" cy="92" rx="46" ry="9" fill="#6A4A8C" opacity=".26"/>' +
      '<g class="lot__sticks">' + tags + '</g>' +
      '<g class="lot__jar">' +
        '<path d="M44 92A46 9 0 0 0 136 92L130 176Q90 192 50 176Z" fill="url(#lotJar)" stroke="url(#lotFoil)" stroke-width="1.2"/>' +
        '<path d="M44 92A46 9 0 0 0 136 92" fill="none" stroke="url(#lotFoil)" stroke-width="2.4"/>' +
        '<path d="M45.8 116A45 8.6 0 0 0 134.2 116L132.6 142A44 8.4 0 0 1 47.4 142Z" fill="url(#lotBand)"/>' +
        '<path d="M45.8 116A45 8.6 0 0 0 134.2 116M47.4 142A44 8.4 0 0 0 132.6 142" fill="none" stroke="url(#lotFoil)" stroke-width="1.1"/>' +
        '<path d="M62 128c4-5 10-5 13 0M105 128c3-5 9-5 13 0" fill="none" stroke="#FFF6DC" stroke-width=".9" stroke-linecap="round" opacity=".85"/>' +
        '<path d="M90 120l2.6 8.6 8.6 2.6-8.6 2.6-2.6 8.6-2.6-8.6-8.6-2.6 8.6-2.6z" fill="#FFF6DC"/>' +
        '<path d="M50 176Q90 192 130 176" fill="none" stroke="url(#lotFoil)" stroke-width="2"/>' +
        '<path d="M56 104 58 168" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".55"/>' +
      '</g></svg>';
  })();

  /* 被抽中的那一枚：摇完签后从筒口升起、倾倒、掉落在签筒前 */
  var LOT_PICK = '<svg viewBox="0 0 28 124" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="lotPick" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#EDE2FB"/><stop offset="1" stop-color="#D4C0F0"/></linearGradient>' +
      '<linearGradient id="lotPickFoil" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#FFF4D6"/><stop offset=".5" stop-color="#D9B673"/><stop offset="1" stop-color="#F4DFA9"/></linearGradient>' +
    '</defs>' +
    '<path d="M14 2v10" stroke="url(#lotPickFoil)" stroke-width="1.4" stroke-linecap="round"/>' +
    '<circle cx="14" cy="4" r="2.6" fill="url(#lotPickFoil)"/>' +
    '<rect x="2" y="10" width="24" height="112" rx="8" fill="url(#lotPick)" stroke="url(#lotPickFoil)" stroke-width="1.4"/>' +
    '<rect x="5" y="13" width="18" height="106" rx="6" fill="none" stroke="#FFFFFF" stroke-width=".7" opacity=".9"/>' +
    '<circle cx="14" cy="20" r="3" fill="#FFFDF6" stroke="url(#lotPickFoil)" stroke-width="1"/>' +
    '<path d="M16.5 32a9 9 0 1 0 0 18 7.4 7.4 0 0 1 0-18z" fill="#B79AD8"/>' +
    '<path d="M11 35l1.3 4.2 4.2 1.3-4.2 1.3L11 46l-1.3-4.2L5.5 40.5l4.2-1.3z" fill="url(#lotPickFoil)"/>' +
    '<path d="M8 62h12M9.5 66h9" stroke="url(#lotPickFoil)" stroke-width="1" stroke-linecap="round"/>' +
    '<path d="M9 100h10M10 104h8M11 108h6" stroke="#B79AD8" stroke-width=".9" stroke-linecap="round" opacity=".8"/>' +
    '</svg>';

  /* ---------- 复制 ---------- */
  function copyText(txt) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        ta.remove();
        toast(ok ? '已复制' : '当前浏览器不支持复制');
      } catch (e) { toast('当前浏览器不支持复制'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast('已复制'); }, fallback);
    } else fallback();
  }

  /* ---------- 确认弹窗 ---------- */
  var dialog = document.getElementById('dialog');
  var onDialogOk = null;
  function closeDialog() {
    if (dialog.hidden) return;
    dialog.classList.remove('is-on');
    setTimeout(function () { dialog.hidden = true; }, 220);
    onDialogOk = null;
  }
  function confirmDialog(o) {
    document.getElementById('dialogTitle').textContent = o.title || '';
    document.getElementById('dialogDesc').textContent = o.desc || '';
    document.getElementById('dialogOk').textContent = o.okText || '确定';
    onDialogOk = o.onOk || null;
    dialog.hidden = false;
    requestAnimationFrame(function () { dialog.classList.add('is-on'); });
    document.getElementById('dialogCancel').focus();
  }
  document.getElementById('dialogIcon').innerHTML = icon('trash');
  document.getElementById('dialogCancel').addEventListener('click', closeDialog);
  document.getElementById('dialogOk').addEventListener('click', function () {
    var f = onDialogOk;
    closeDialog();
    if (f) f();
  });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) closeDialog(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !dialog.hidden) closeDialog();
  });

  /* 梦幻背景层：星点 + 光晕 + 细星轨，纯装饰 */
  function dreamLayer(kind) {
    var s = '';
    var n = kind === 'home' ? 22 : 14;
    for (var i = 0; i < n; i++) {
      var x = (Math.random() * 100).toFixed(1);
      var y = (Math.random() * 100).toFixed(1);
      var sz = (1 + Math.random() * 2.4).toFixed(1);
      var dl = (Math.random() * 5).toFixed(2);
      var du = (3.2 + Math.random() * 3.4).toFixed(1);
      s += '<i class="dream__dot" style="left:' + x + '%;top:' + y + '%;width:' + sz + 'px;height:' + sz +
        'px;animation-delay:' + dl + 's;animation-duration:' + du + 's"></i>';
    }
    s += '<i class="dream__glow dream__glow--a"></i>';
    s += '<i class="dream__glow dream__glow--b"></i>';
    s += '<i class="dream__glow dream__glow--c"></i>';
    s += '<svg class="dream__arc" viewBox="0 0 400 400" aria-hidden="true">' +
      '<circle cx="200" cy="200" r="168" fill="none" stroke="currentColor" stroke-width=".6" stroke-dasharray="1 7"/>' +
      '<circle cx="200" cy="200" r="128" fill="none" stroke="currentColor" stroke-width=".5" stroke-dasharray="1 11"/>' +
      '</svg>';
    if (kind === 'home') {
      s += '<i class="dream__spark dream__spark--1">' + STAR4 + '</i>';
      s += '<i class="dream__spark dream__spark--2">' + STAR4 + '</i>';
      s += '<i class="dream__spark dream__spark--3">' + STAR4 + '</i>';
    }
    return s;
  }

  /* ---------- 抽屉 ---------- */
  function openSheet(html) {
    sheetBody.innerHTML = html;
    sheet.hidden = false;
    scrim.hidden = false;
    requestAnimationFrame(function () {
      sheet.classList.add('is-on');
      scrim.classList.add('is-on');
    });
  }
  function closeSheet() {
    sheet.classList.remove('is-on');
    scrim.classList.remove('is-on');
    setTimeout(function () { sheet.hidden = true; scrim.hidden = true; }, 460);
  }
  scrim.addEventListener('click', closeSheet);

  /* ---------- 路由 ---------- */
  function push(node) {
    var prev = app.lastElementChild;
    app.appendChild(node);
    if (prev) {
      node.style.transition = 'none';
      node.style.transform = 'translateX(100%)';
      node.getBoundingClientRect();
      node.style.transition = 'transform .3s var(--ease)';
      node.style.transform = 'translateX(0)';
      prev.style.transition = 'transform .3s var(--ease)';
      prev.style.transform = 'translateX(-22%)';
    }
    depth++;
    history.pushState({ depth: depth }, '');
  }
  function back() {
    if (depth > 0) history.back();
  }
  function replaceTop(node) {
    var top = app.lastElementChild;
    app.appendChild(node);
    if (!top) return;
    node.style.transition = 'none';
    node.style.transform = 'translateX(100%)';
    node.getBoundingClientRect();
    node.style.transition = 'transform .3s var(--ease)';
    node.style.transform = 'translateX(0)';
    top.style.transition = 'transform .25s var(--ease)';
    top.style.transform = 'translateX(-22%)';
    setTimeout(function () { if (top.parentNode) top.remove(); }, 280);
  }
  function root(node) {
    app.innerHTML = '';
    app.appendChild(node);
  }
  window.addEventListener('popstate', function () {
    if (depth <= 0 || app.children.length <= 1) return;
    depth--;
    var last = app.lastElementChild;
    var prev = app.children[app.children.length - 2];
    last.style.transition = 'transform .28s var(--ease)';
    last.style.transform = 'translateX(100%)';
    prev.style.transition = 'transform .28s var(--ease)';
    prev.style.transform = 'translateX(0)';
    setTimeout(function () { if (last.parentNode) last.remove(); }, 300);
  });

  function head(title, opts) {
    opts = opts || {};
    return '<div class="screen__head">' +
      '<button class="icon-btn" data-back aria-label="返回">' + icon('back') + '</button>' +
      (opts.lg ? '<div class="screen__title screen__title--lg">' + title + '</div>'
               : '<div class="screen__title">' + title + '</div>') +
      (opts.right || '') + '</div>';
  }

  function tabbar(active) {
    function item(key, ic, label) {
      return '<button class="tabbar__item ' + (active === key ? 'is-on' : '') + '" data-tab="' + key + '">' +
        icon(ic) + '<span>' + label + '</span></button>';
    }
    return '<nav class="tabbar">' +
      item('home', 'home', '首页') +
      item('rec', 'clock', '历史') +
      item('mine', 'user', '我的') +
      '</nav>';
  }

  function bindHead(node) {
    var b = node.querySelector('[data-back]');
    if (b) b.addEventListener('click', back);
  }

  /* ---------- 首页 ---------- */
  function screenHome() {
    var d = new Date();
    var node = h(
      '<div class="screen">' +
      '<div class="home">' +
        '<div class="dream">' + dreamLayer('home') + '</div>' +
        '<div class="home__top">' +
          '<div class="home__brand">' +
            '<img class="home__sigil" src="assets/icon.svg" alt="" width="48" height="48">' +
            '<div class="home__brandtext">' +
              '<div class="home__name">星叙</div>' +
              '<div class="home__en">XINGXU TAROT</div>' +
              '<div class="home__date">' + (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + WD[d.getDay()] + '</div>' +
            '</div>' +
          '</div>' +
          '<button class="daily" id="dailyBtn" aria-label="每日一签">' +
            '<span class="daily__halo"></span>' +
            '<span class="daily__orb"></span>' +
            '<span class="daily__stick">' + DAILY_STICK + '</span>' +
          '</button>' +
        '</div>' +
        '<div class="home__center">' +
          '<div class="home__deckwrap">' +
            '<button class="home__deck" id="deckBtn" aria-label="开始占卜">' + Face.back(60) + '</button>' +
          '</div>' +
          '<div class="home__label">点开牌堆 · 开始占卜</div>' +
        '</div>' +
      '</div>' +
      tabbar('home') +
      '</div>'
    );
    node.querySelector('#deckBtn').addEventListener('click', function () { push(screenSpreads()); });
    node.querySelector('#dailyBtn').addEventListener('click', function () {
      var b = node.querySelector('#dailyBtn');
      b.classList.add('is-pull');
      setTimeout(function () { b.classList.remove('is-pull'); openDaily(); }, 420);
    });
    bindTabs(node);
    return node;
  }

  function openDaily() {
    var d = Store.daily();
    var c = CARD_BY_ID[d.cardId];
    var r = READINGS[c.id];
    var txt = d.reversed ? r.rev : r.up;
    var drawn = Store.dailyDrawn();
    var runId = ++dailyRun;

    openSheet(
      '<div class="dream">' + dreamLayer('page') + '</div>' +
      '<div class="sheet__top">' +
        '<div class="sheet__title">' + d.key + ' · 每日一签</div>' +
        '<button class="icon-btn sheet__copy" id="dailyCopy" aria-label="复制今日一签"' + (drawn ? '' : ' hidden') + '>' +
          icon('copy') + '</button>' +
      '</div>' +
      '<div class="lot' + (drawn ? ' is-done' : '') + '" id="lot">' +
        '<div class="lot__stage">' +
          '<div class="lot__tube">' + LOT_SVG + '</div>' +
          '<div class="lot__pick">' + LOT_PICK + '</div>' +
          '<div class="lot__card">' +
            Face.flip(c, { cw: 40, reversed: d.reversed, skin: Store.settings().skin, up: drawn }) +
          '</div>' +
        '</div>' +
        '<button class="btn-solid lot__btn" id="lotBtn"' + (drawn ? ' hidden' : '') + '>摇签</button>' +
        '<div class="lot__hint"' + (drawn ? ' hidden' : '') + '>静心片刻 · 轻点摇签</div>' +
      '</div>' +
      '<div class="sheet__result"' + (drawn ? '' : ' hidden') + '>' +
        '<div class="sheet__name">' + c.name + ' · ' + (d.reversed ? '逆位' : '正位') + '</div>' +
        '<div class="sheet__kw">' + c.kw.map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div>' +
        '<div class="sheet__waite"><span class="wtag">韦特原版</span>' + esc(waiteLine(c)) + '</div>' +
        '<div class="orn"><i></i>' + STAR4 + '<i></i></div>' +
        '<div class="sheet__text">' + txt + '</div>' +
        '<div class="sheet__note">今日已抽，明日再来' +
          '<button class="btn-text" id="lotReplay">再看一次摇签</button></div>' +
      '</div>'
    );

    var lot = sheetBody.querySelector('#lot');
    var lotBtn = sheetBody.querySelector('#lotBtn');
    var lotHint = lot.querySelector('.lot__hint');
    var lotFlip = lot.querySelector('.flip');
    var result = sheetBody.querySelector('.sheet__result');
    var copyBtn = sheetBody.querySelector('#dailyCopy');

    /* 摇签 → 掉签 → 牌面翻出 → 解读文字浮现；牌由日期决定，重摇不会改变 */
    function shake() {
      var id = ++dailyRun;
      var alive = function () { return id === dailyRun; };
      lotBtn.disabled = false;
      lotBtn.textContent = '摇签';
      lotBtn.hidden = false;
      lotHint.hidden = false;
      result.hidden = true;
      copyBtn.hidden = true;
      lotFlip.classList.remove('is-up');
      lot.classList.remove('is-done', 'is-drawing', 'is-shaking');

      lotBtn.disabled = true;
      lotBtn.textContent = '正在摇签…';
      lot.classList.add('is-shaking');
      Draw.sfx('shake');
      setTimeout(function () { if (alive()) Draw.sfx('shake'); }, 430);
      setTimeout(function () { if (alive()) Draw.sfx('shake'); }, 860);

      setTimeout(function () {
        if (!alive()) return;
        lot.classList.remove('is-shaking');
        lot.classList.add('is-drawing');
        Draw.sfx('drop');
      }, 1300);

      setTimeout(function () {
        if (!alive()) return;
        lot.classList.add('is-done');
        lotBtn.hidden = true;
        lotHint.hidden = true;
        Store.markDailyDrawn();
      }, 2350);

      setTimeout(function () {
        if (!alive()) return;
        lotFlip.classList.add('is-up');
        Draw.sfx('flip');
      }, 2760);

      setTimeout(function () {
        if (!alive()) return;
        result.hidden = false;
        copyBtn.hidden = false;
      }, 3020);
    }

    lotBtn.addEventListener('click', shake);
    sheetBody.querySelector('#lotReplay').addEventListener('click', shake);
    copyBtn.addEventListener('click', function () {
      copyText([
        '星叙 · 每日一签 ' + d.key,
        c.name + ' · ' + (d.reversed ? '逆位' : '正位'),
        c.kw.join(' / '),
        '韦特原版：' + waiteLine(c),
        txt
      ].join('\n'));
    });
  }

  /* ---------- 牌阵库 ---------- */
  function spreadRow(sp) {
    return '<button class="list__row" data-spread="' + sp.id + '">' +
      '<span class="list__icon">' + icon(sp.icon || 'grid') + '</span>' +
      '<span class="list__main"><span class="list__title">' + sp.name + '</span>' +
      '<span class="list__sub">' + (sp.sub || '') + '</span></span>' +
      '<span class="list__meta">' + (sp.count || 0) + ' 张 ' + icon('chevron') + '</span>' +
      '</button>';
  }

  function screenSpreads() {
    var presets = Spreads.presets();
    var customs = Store.customSpreads();
    var node = h(
      '<div class="screen">' +
      head('选择牌阵') +
      '<div class="screen__body">' +
        '<div class="list__group">经典</div>' +
        '<div class="list">' + presets.map(spreadRow).join('') + '</div>' +
        '<div class="list__group">我的牌阵</div>' +
        '<div class="list">' +
          (customs.length ? customs.map(spreadRow).join('') : '<div class="hint-line">还没有自定义牌阵，可以自己摆位置。</div>') +
          '<button class="list__row" id="newSpread">' +
            '<span class="list__icon">' + icon('plus') + '</span>' +
            '<span class="list__main"><span class="list__title">新建牌阵</span>' +
            '<span class="list__sub">自己摆放牌位与含义</span></span>' +
          '</button>' +
        '</div>' +
        '<div class="spacer"></div>' +
      '</div></div>'
    );
    bindHead(node);
    node.querySelectorAll('[data-spread]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sp = Spreads.byId(b.dataset.spread);
        if (sp) push(screenDraw(sp));
      });
    });
    node.querySelector('#newSpread').addEventListener('click', function () {
      push(screenEditor(Spreads.newCustom()));
    });
    return node;
  }

  /* ---------- 抽牌 ---------- */
  function screenDraw(spread, question) {
    var isFree = spread.kind === 'free';
    var count = isFree ? (spread.count || 3) : 0;
    var gap = 0.5;
    var size = 0.26;
    var node = h(
      '<div class="screen">' +
      '<div class="draw-head">' +
        '<button class="icon-btn" data-back aria-label="返回">' + icon('back') + '</button>' +
        '<div class="draw-head__title" style="flex:1;text-align:center">' + spread.name + '</div>' +
        '<button class="icon-btn icon-btn--right" id="reset" aria-label="重来">' + icon('refresh') + '</button>' +
      '</div>' +
      '<div class="draw-q"><label class="field">' + icon('hand') +
        '<textarea id="q" rows="1" placeholder="心中所想的问题（可留空，不限字数）"></textarea></label></div>' +
      (isFree
        ? '<div class="stepper"><span>张数</span><button id="minus" aria-label="减少">−</button>' +
          '<span class="stepper__n" id="cnt">' + count + '</span><button id="plus" aria-label="增加">＋</button>' +
          '<span class="stepper__max">最多 10 张</span></div>' +
          '<div class="tuners">' +
            '<label class="tuner"><span>间距</span>' +
            '<input id="gap" type="range" min="0" max="100" value="50" aria-label="牌位间距"></label>' +
            '<label class="tuner"><span>大小</span>' +
            '<input id="size" type="range" min="12" max="60" value="26" aria-label="牌面大小"></label>' +
          '</div>'
        : '') +
      '<div class="stage" id="stage"></div>' +
      '<div class="deck-wrap" id="deckWrap"><div class="deck-strip" id="deckStrip"></div></div>' +
      '<div class="draw-foot"><span class="draw-foot__hint" id="hint"></span>' +
        '<button class="btn-oracle" id="toResult" aria-label="查看解牌" hidden>' +
          '<span class="btn-oracle__icon">' + icon('sparkle') + '</span><span>查看解牌</span>' +
          '<span class="btn-oracle__arrow">' + icon('chevron') + '</span></button></div>' +
      '</div>'
    );
    bindHead(node);

    var qInput = node.querySelector('#q');
    if (question) qInput.value = question;
    function growQuestion() {
      qInput.style.height = 'auto';
      qInput.style.height = Math.min(qInput.scrollHeight, 132) + 'px';
    }
    qInput.addEventListener('input', growQuestion);
    requestAnimationFrame(growQuestion);

    function boot(c) {
      var slots = Spreads.layout(spread, c, gap, size);
      Draw.start({
        stage: node.querySelector('#stage'),
        wrap: node.querySelector('#deckWrap'),
        strip: node.querySelector('#deckStrip'),
        hint: node.querySelector('#hint'),
        btn: node.querySelector('#toResult'),
        spread: spread,
        slots: slots,
        draggable: isFree,
        gap: gap,
        size: size,
        question: qInput.value.trim(),
        onLayout: function () {
          var inf = Draw.info();
          if (!inf) return;
          size = inf.size;
          var sEl = node.querySelector('#size');
          if (sEl) sEl.value = Math.round(inf.size * 100);
        },
        onDone: function (picked) {
          var rec = {
            id: 'r' + Date.now().toString(36),
            ts: Date.now(),
            question: qInput.value.trim(),
            spreadId: spread.id,
            spreadName: spread.name,
            slots: slots.map(function (p, i) {
              var s = {
                label: p.label, meaning: p.meaning,
                cardId: picked[i].cardId, reversed: picked[i].reversed
              };
              if (isFree) { s.x = p.x; s.y = p.y; s.w = p.w; }
              return s;
            })
          };
          Store.addRecord(rec);
          replaceTop(screenResult(rec));
        }
      });
      var info = Draw.info();
      if (info && isFree) {
        gap = info.gap;
        size = info.size;
        node.querySelector('#gap').value = Math.round(info.gap * 100);
        node.querySelector('#size').value = Math.round(info.size * 100);
      }
    }
    boot(count);

    if (isFree) {
      var n = count;
      var cntEl = node.querySelector('#cnt');
      node.querySelector('#plus').addEventListener('click', function () {
        if (n >= 10) { toast('最多 10 张'); return; }
        n = n + 1; cntEl.textContent = n; boot(n);
      });
      node.querySelector('#minus').addEventListener('click', function () {
        if (n <= 1) { toast('至少 1 张'); return; }
        n = n - 1; cntEl.textContent = n; boot(n);
      });
      node.querySelector('#gap').addEventListener('input', function (e) {
        gap = (+e.target.value) / 100;
        Draw.setGap(gap);
      });
      node.querySelector('#size').addEventListener('input', function (e) {
        size = (+e.target.value) / 100;
        Draw.setSize(size);
      });
    }

    node.querySelector('#reset').addEventListener('click', function () {
      Draw.reset();
    });

    return node;
  }

  /* ---------- 结果 ---------- */
  function synthesis(cards) {
    if (!cards.length) return '';
    var k = cards.map(function (c) { return c.kw[0]; });
    var head = '把这几张放在一起看，主线落在「' + k.slice(0, 3).join('」「') + '」上。';
    if (cards.length >= 3) {
      return head + '起手的牌说的是你从哪里来，中间那张是此刻真实的位置，收尾的牌指向事情自然会长成的方向。' +
        '三者之间没有冲突，说明你并不需要推翻现在的做法，只需要把注意力从「该不该」挪到「先做哪一步」。';
    }
    return head + '单张的读法更接近一句提醒，而不是一个结论。它描述的是当下的空气，接下来怎么走仍然在你手里。';
  }

  function screenResult(rec) {
    var skin = Store.settings().skin;
    var cw = 24;
    var cards = rec.slots.map(function (s) { return CARD_BY_ID[s.cardId]; });

    var body = rec.slots.map(function (s, i) {
      var c = CARD_BY_ID[s.cardId];
      var r = READINGS[c.id];
      var txt = s.reversed ? r.rev : r.up;
      var adv = s.reversed ? r.advRev : r.advUp;
      return '<article class="rcard">' +
        '<div class="rcard__head">' +
          '<span class="rcard__index">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span class="rcard__slot">' + esc(s.label || '自由牌位') + '</span>' +
          '<span class="rcard__star">' + STAR4 + '</span>' +
        '</div>' +
        '<div class="rcard__main">' +
          '<div class="rcard__card">' +
            Face.flip(c, { cw: cw, reversed: s.reversed, skin: skin, up: true, tag: false }) +
          '</div>' +
          '<div class="rcard__identity">' +
            '<div class="rcard__name">' + c.name +
              (s.reversed ? '<span class="rcard__rev">逆位</span>' : '<span class="rcard__upright">正位</span>') + '</div>' +
            '<div class="rcard__en">' + esc(c.en || '') + '</div>' +
            '<div class="rcard__kw">' + c.kw.map(function (k) { return '<span>' + esc(k) + '</span>'; }).join('') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="rcard__feed"><span class="wtag">韦特原版</span><span>' + esc(waiteLine(c)) + '</span></div>' +
        '<div class="rcard__reading">' +
          '<div class="rcard__caption">' + STAR4 + '<span>牌意</span></div>' +
          '<p>' + txt + '</p></div>' +
        '<div class="rcard__adv">' +
          '<button class="rcard__adv-toggle" type="button" aria-expanded="false">' +
            '<span class="rcard__adv-icon">' + icon('eyeOff') + '</span>' +
            '<span class="rcard__adv-label">给你的建议</span>' +
            '<span class="rcard__adv-state">点击查看</span>' +
          '</button>' +
          '<p class="rcard__adv-text" hidden>' + adv + '</p>' +
        '</div>' +
        '</article>';
    }).join('');

    var node = h(
      '<div class="screen">' +
      '<div class="dream">' + dreamLayer('page') + '</div>' +
      '<div class="screen__head">' +
        '<button class="icon-btn" data-back aria-label="返回">' + icon('back') + '</button>' +
        '<div class="screen__title">解读</div>' +
      '</div>' +
      '<div class="screen__body">' +
        '<div class="result__head">' +
          '<div class="result__spread">' + esc(rec.spreadName) + '</div>' +
          '<div class="result__q">' + (rec.question ? esc(rec.question) : '此刻的处境') + '</div>' +
          '<div class="result__meta">' + fmt(rec.ts) + ' · ' + rec.slots.length + ' 张</div>' +
          '<div class="result__orn">' + STAR4 + '</div>' +
        '</div>' +
        '<div class="result__list">' + body + '</div>' +
        (rec.slots.length > 1
          ? '<div class="section section--synthesis"><div class="orn"><i></i>' + STAR4 + '<i></i></div>' +
            '<div class="section__title">整体气韵</div>' +
            '<div class="section__body">' + synthesis(cards) + '</div>' +
            '<div class="quote">牌面只描述倾向，不替你决定。</div></div>'
          : '') +
        '<div class="spacer"></div>' +
      '</div>' +
      '<div class="result__foot">' +
        '<span class="result__foot-side"></span>' +
        '<button class="btn-solid" id="again">再抽一次</button>' +
        '<span class="result__foot-side result__foot-side--end">' +
          '<button class="icon-btn" id="copy" aria-label="复制解读文字">' + icon('copy') + '</button>' +
        '</span>' +
      '</div>' +
      '</div>'
    );
    bindHead(node);

    /* 建议默认收起，点眼睛图标展开 / 收起 */
    node.querySelectorAll('.rcard__adv-toggle').forEach(function (b) {
      b.addEventListener('click', function () {
        var box = b.parentNode;
        var open = box.classList.toggle('is-open');
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        box.querySelector('.rcard__adv-text').hidden = !open;
        box.querySelector('.rcard__adv-icon').innerHTML = icon(open ? 'eye' : 'eyeOff');
        box.querySelector('.rcard__adv-state').textContent = open ? '点击收起' : '点击查看';
      });
    });

    node.querySelector('#again').addEventListener('click', function () {
      var sp = Spreads.byId(rec.spreadId) || Spreads.presets()[2];
      push(screenDraw(sp, rec.question));
    });
    node.querySelector('#copy').addEventListener('click', function () {
      var t = new Date(rec.ts);
      var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
      var when = t.getFullYear() + '年' + (t.getMonth() + 1) + '月' + t.getDate() + '日 ' +
        p2(t.getHours()) + ':' + p2(t.getMinutes());
      var lines = [when + ' · ' + rec.spreadName + ' · ' + rec.slots.length + ' 张'];
      if (rec.question) lines.push(rec.question);
      lines.push('');
      rec.slots.forEach(function (s) {
        var c = CARD_BY_ID[s.cardId];
        lines.push((s.label ? s.label + '：' : '') + c.name + '（' + (s.reversed ? '逆位' : '正位') + '）' +
          '　' + c.kw.join(' / '));
      });
      copyText(lines.join('\n'));
    });
    return node;
  }

  /* ---------- 记录 ---------- */
  function recThumbs(rec) {
    var skin = Store.settings().skin;
    return rec.slots.slice(0, 3).map(function (s) {
      var c = CARD_BY_ID[s.cardId];
      return Face.mini(c, { skin: skin, reversed: s.reversed });
    }).join('');
  }

  function recRow(r) {
    var d = new Date(r.ts);
    return '<button class="rec" data-id="' + r.id + '">' +
      '<span class="rec__date"><span class="rec__d">' + d.getDate() + '</span>' +
      '<span class="rec__w">' + WD[d.getDay()] + '</span></span>' +
      '<span class="rec__main"><span class="rec__q">' + esc(r.question || '未填写问题') + '</span>' +
      '<span class="rec__s">' + esc(r.spreadName) + ' · ' + r.slots.length + ' 张</span></span>' +
      '<span class="rec__thumb">' + recThumbs(r) + '</span>' +
      '</button>';
  }

  function foldHTML(kind, title, count, inner, open) {
    return '<section class="fold fold--' + kind + (open ? ' is-open' : '') + '">' +
      '<button class="fold__head" type="button" aria-expanded="' + (open ? 'true' : 'false') + '">' +
        '<span class="fold__chev">' + icon('chevron') + '</span>' +
        '<span class="fold__title">' + title + '</span>' +
        '<span class="fold__count">' + count + ' 条</span>' +
      '</button>' +
      '<div class="fold__panel"><div class="fold__inner">' + inner + '</div></div>' +
      '</section>';
  }

  /* 记录层级：年 → 月 → 周（每月按 1–7、8–14… 分周）
     默认只展开最新的一组；搜索时全部展开 */
  function recordsTree(list, allOpen) {
    var years = [];
    list.slice().sort(function (a, b) { return b.ts - a.ts; }).forEach(function (r) {
      var d = new Date(r.ts);
      var y = d.getFullYear(), m = d.getMonth() + 1, w = Math.ceil(d.getDate() / 7);
      var Y = years.filter(function (x) { return x.y === y; })[0];
      if (!Y) { Y = { y: y, n: 0, months: [] }; years.push(Y); }
      Y.n++;
      var M = Y.months.filter(function (x) { return x.m === m; })[0];
      if (!M) { M = { m: m, n: 0, weeks: [] }; Y.months.push(M); }
      M.n++;
      var W = M.weeks.filter(function (x) { return x.w === w; })[0];
      if (!W) { W = { w: w, n: 0, rows: [] }; M.weeks.push(W); }
      W.n++;
      W.rows.push(r);
    });
    var latest = true;
    return years.map(function (Y) {
      var yOpen = allOpen || latest;
      var months = Y.months.map(function (M) {
        var mOpen = allOpen || latest;
        var last = new Date(Y.y, M.m, 0).getDate();
        var weeks = M.weeks.map(function (W) {
          var wOpen = allOpen || latest;
          var html = foldHTML('week', '第 ' + W.w + ' 周 · ' + ((W.w - 1) * 7 + 1) + '–' + Math.min(W.w * 7, last) + ' 日',
            W.n, W.rows.map(recRow).join(''), wOpen);
          latest = false;
          return html;
        }).join('');
        return foldHTML('month', M.m + ' 月', M.n, weeks, mOpen);
      }).join('');
      return foldHTML('year', Y.y + ' 年', Y.n, months, yOpen);
    }).join('');
  }

  function screenRecords(opts) {
    opts = opts || {};
    var node = h(
      '<div class="screen">' +
      '<div class="screen__head">' +
        (opts.tab ? '' : '<button class="icon-btn" data-back aria-label="返回">' + icon('back') + '</button>') +
        '<div class="screen__title screen__title--lg" id="rt">记录</div>' +
        '<button class="icon-btn icon-btn--right" id="find" aria-label="搜索">' + icon('search') + '</button>' +
      '</div>' +
      '<div class="screen__body">' +
        '<div id="searchWrap" hidden style="padding-bottom:12px">' +
          '<label class="search">' + icon('search') +
          '<input id="kw" type="text" placeholder="搜问题、牌名、牌阵"></label></div>' +
        '<div id="listWrap"></div>' +
        '<div class="spacer"></div>' +
      '</div>' +
      (opts.tab ? tabbar('rec') : '') +
      '</div>'
    );
    bindHead(node);

    var listWrap = node.querySelector('#listWrap');

    function render(kw) {
      var all = Store.records();
      if (kw) {
        var q = kw.toLowerCase();
        all = all.filter(function (r) {
          var s = [r.question || '', r.spreadName || '', fmt(r.ts)].join(' ');
          r.slots.forEach(function (x) {
            var c = CARD_BY_ID[x.cardId];
            if (c) s += ' ' + c.name + ' ' + c.en;
          });
          return s.toLowerCase().indexOf(q) >= 0;
        });
      }
      if (!all.length) {
        listWrap.innerHTML = '<div class="empty">' + icon('book') +
          '<p>' + (kw ? '没有找到相关记录' : '还没有记录，抽第一张牌') + '</p></div>';
        return;
      }
      var html = recordsTree(all, !!kw);
      listWrap.innerHTML = html;
    }

    /* 折叠 / 展开、点开记录都走事件委托，重绘后无需重新绑定 */
    var pressTimer = null;
    var pressed = null;
    function clearPress() {
      clearTimeout(pressTimer);
      pressTimer = null;
      if (pressed) { pressed.classList.remove('is-pressing'); pressed = null; }
    }
    listWrap.addEventListener('click', function (e) {
      var head = e.target.closest('.fold__head');
      if (head) {
        var fold = head.parentNode;
        var open = !fold.classList.contains('is-open');
        fold.classList.toggle('is-open', open);
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }
      var row = e.target.closest('.rec');
      if (!row) return;
      if (row.dataset.skipClick) { delete row.dataset.skipClick; return; }
      var rec = Store.getRecord(row.dataset.id);
      if (rec) push(screenResult(rec));
    });

    /* 长按删除：先给按压反馈，再弹出确认弹窗 */
    var pressStart = null;
    listWrap.addEventListener('pointerdown', function (e) {
      var row = e.target.closest('.rec');
      if (!row) return;
      clearPress();
      pressed = row;
      pressStart = { x: e.clientX, y: e.clientY };
      row.classList.add('is-pressing');
      pressTimer = setTimeout(function () {
        var r = row;
        clearPress();
        r.dataset.skipClick = '1';
        var rec = Store.getRecord(r.dataset.id);
        if (!rec) return;
        confirmDialog({
          title: '删除这条记录？',
          desc: (rec.question || '未填写问题') + '\n' + fmt(rec.ts) + ' · ' + rec.spreadName + ' · ' + rec.slots.length + ' 张',
          okText: '删除',
          onOk: function () {
            Store.removeRecord(rec.id);
            render(node.querySelector('#kw').value.trim());
            toast('已删除');
          }
        });
      }, 650);
    });
    listWrap.addEventListener('pointermove', function (e) {
      if (!pressStart) return;
      if (Math.abs(e.clientX - pressStart.x) > 10 || Math.abs(e.clientY - pressStart.y) > 10) clearPress();
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      listWrap.addEventListener(ev, clearPress);
    });
    listWrap.addEventListener('pointerout', function (e) {
      if (pressed && e.relatedTarget && !pressed.contains(e.relatedTarget)) clearPress();
    });
    listWrap.addEventListener('contextmenu', function (e) {
      if (e.target.closest('.rec')) e.preventDefault();
    });

    render('');
    node.querySelector('#find').addEventListener('click', function () {
      var w = node.querySelector('#searchWrap');
      w.hidden = !w.hidden;
      if (!w.hidden) node.querySelector('#kw').focus();
    });
    node.querySelector('#kw').addEventListener('input', function (e) {
      render(e.target.value.trim());
    });
    if (opts.tab) bindTabs(node);
    return node;
  }

  /* ---------- 我的 ---------- */
  function swRow(key, label) {
    var s = Store.settings();
    return '<label class="set"><span class="set__label">' + label + '</span>' +
      '<span class="switch"><input type="checkbox" data-set="' + key + '"' + (s[key] ? ' checked' : '') + '><i></i></span></label>';
  }

  function screenMine() {
    var s = Store.settings();
    var node = h(
      '<div class="screen">' +
      '<div class="screen__head"><div class="screen__title screen__title--lg">我的</div></div>' +
      '<div class="screen__body">' +
        '<div class="list__group">偏好</div>' +
        '<div class="list">' +
          swRow('allowReverse', '允许逆位') +
          swRow('sound', '音效') +
          swRow('haptic', '震动') +
          '<button class="set set--btn" id="skin"><span class="set__label">卡面皮肤</span>' +
            '<span class="set__val">' + (s.skin === 'waite' ? '韦特原版' : '极简符号') + icon('chevron') + '</span></button>' +
        '</div>' +
        '<div class="list__group">内容</div>' +
        '<div class="list">' +
          '<button class="list__row" id="dict"><span class="list__icon">' + icon('book') + '</span>' +
            '<span class="list__main"><span class="list__title">牌义词典</span>' +
            '<span class="list__sub">78 张牌的正逆位对照</span></span>' +
            '<span class="list__meta">' + icon('chevron') + '</span></button>' +
          '<button class="list__row" id="faces"><span class="list__icon">' + icon('hand') + '</span>' +
            '<span class="list__main"><span class="list__title">自定义卡面</span>' +
            '<span class="list__sub">' + (CustomFace.count() ? CustomFace.count() + ' 张已换图' : '为本机的牌单独换图') + '</span></span>' +
            '<span class="list__meta">' + icon('chevron') + '</span></button>' +
          '<button class="list__row" id="mysp"><span class="list__icon">' + icon('grid') + '</span>' +
            '<span class="list__main"><span class="list__title">自定义牌阵</span>' +
            '<span class="list__sub">' + Store.customSpreads().length + ' 个</span></span>' +
            '<span class="list__meta">' + icon('chevron') + '</span></button>' +
        '</div>' +
        '<div class="list__group">数据</div>' +
        '<div class="list">' +
          '<button class="list__row" id="exp"><span class="list__icon">' + icon('download') + '</span>' +
            '<span class="list__main"><span class="list__title">导出备份</span>' +
            '<span class="list__sub">存成一个 JSON 文件</span></span></button>' +
          '<button class="list__row" id="imp"><span class="list__icon">' + icon('upload') + '</span>' +
            '<span class="list__main"><span class="list__title">导入备份</span>' +
            '<span class="list__sub">从备份恢复记录与设置</span></span></button>' +
          '<button class="list__row" id="clr"><span class="list__icon">' + icon('trash') + '</span>' +
            '<span class="list__main"><span class="list__title">清空数据</span>' +
            '<span class="list__sub">只清本机的记录与牌阵</span></span></button>' +
        '</div>' +
        '<div class="list__group">关于</div>' +
        '<div class="list">' +
          '<div class="set"><span class="set__label">版本</span><span class="set__val">0.1.0</span></div>' +
          '<div class="set"><span class="set__label">数据</span><span class="set__val">仅存本机，不联网</span></div>' +
        '</div>' +
        '<div class="spacer"></div>' +
      '</div>' +
      tabbar('mine') +
      '</div>'
    );

    bindTabs(node);
    node.querySelectorAll('[data-set]').forEach(function (input) {
      input.addEventListener('change', function () {
        Store.setSetting(input.dataset.set, input.checked);
        if (input.dataset.set === 'allowReverse') toast(input.checked ? '已开启逆位' : '已关闭逆位，全部正位');
      });
    });
    function setSkin(next) {
      Store.setSetting('skin', next);
      node.querySelector('#skin .set__val').innerHTML =
        (next === 'waite' ? '韦特原版' : '极简符号') + icon('chevron');
    }
    node.querySelector('#skin').addEventListener('click', function () {
      var s2 = Store.settings();
      if (s2.skin === 'waite') { setSkin('symbol'); return; }
      CustomFace.probeWaite().then(function (ok) {
        if (ok) setSkin('waite');
        else toast('还没放图包：assets/img/waite/');
      });
    });
    node.querySelector('#dict').addEventListener('click', function () { push(screenDict()); });
    node.querySelector('#faces').addEventListener('click', function () { push(screenFaces()); });
    node.querySelector('#mysp').addEventListener('click', function () { push(screenMySpreads()); });
    node.querySelector('#exp').addEventListener('click', exportFile);
    node.querySelector('#imp').addEventListener('click', importFile);
    node.querySelector('#clr').addEventListener('click', function () {
      if (confirm('清空本机的记录与自定义牌阵？设置会保留。')) {
        Store.clearAll();
        toast('已清空');
      }
    });
    return node;
  }

  function exportFile() {
    var data = JSON.stringify(Store.exportAll(), null, 2);
    var blob = new Blob([data], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '星叙备份-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    toast('已导出');
  }

  function importFile() {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = function () {
      var f = input.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          Store.importAll(JSON.parse(fr.result));
          toast('已导入，请重新进入页面');
          setTimeout(function () { location.reload(); }, 900);
        } catch (e) {
          toast('导入失败：' + e.message);
        }
      };
      fr.readAsText(f);
    };
    input.click();
  }

  function screenMySpreads() {
    var list = Store.customSpreads();
    var node = h(
      '<div class="screen">' + head('自定义牌阵') +
      '<div class="screen__body">' +
        '<div class="list">' +
        (list.length ? list.map(spreadRow).join('') : '<div class="hint-line">还没有自定义牌阵。</div>') +
        '<button class="list__row" id="newSpread"><span class="list__icon">' + icon('plus') + '</span>' +
          '<span class="list__main"><span class="list__title">新建牌阵</span>' +
          '<span class="list__sub">在画布上摆放牌位</span></span></button>' +
        '</div><div class="spacer"></div></div></div>'
    );
    bindHead(node);
    node.querySelectorAll('[data-spread]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sp = Spreads.byId(b.dataset.spread);
        if (sp) push(screenEditor(JSON.parse(JSON.stringify(sp))));
      });
    });
    node.querySelector('#newSpread').addEventListener('click', function () {
      push(screenEditor(Spreads.newCustom()));
    });
    return node;
  }

  /* ---------- 词典 ---------- */
  /* ---------- 自定义卡面 ---------- */
  function faceRow(c) {
    var on = CustomFace.has(c.id);
    return '<div class="face__row' + (on ? ' is-on' : '') + '" data-face="' + c.id + '">' +
      '<span class="face__thumb">' + Face.front(c, { cw: 5, skin: 'symbol' }) + '</span>' +
      '<span class="list__main"><span class="list__title">' + c.name + '</span>' +
      '<span class="list__sub">' + (on ? '已换成自己的图' : waiteLine(c).split(' · ').slice(1).join(' · ')) + '</span></span>' +
      (on
        ? '<button class="face__del" data-del="' + c.id + '" aria-label="恢复默认">' + icon('close') + '</button>'
        : '<span class="list__meta">' + icon('plus') + '</span>') +
      '</div>';
  }

  function screenFaces() {
    var node = h(
      '<div class="screen">' +
      head('自定义卡面', { right: '<button class="icon-btn icon-btn--right" id="clrFaces" aria-label="全部恢复">' + icon('trash') + '</button>' }) +
      '<div class="screen__body">' +
        '<div class="quote">给自己喜欢的牌换一张图。图片只存在这台设备上，不会上传；不影响抽牌逻辑，正逆位照常。</div>' +
        '<div class="list">' + CARDS.map(faceRow).join('') + '</div>' +
        '<div class="spacer"></div>' +
      '</div></div>'
    );
    bindHead(node);

    function rerender() {
      var body = node.querySelector('.list');
      body.innerHTML = CARDS.map(faceRow).join('');
      bind();
    }

    function pick(id) {
      var input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.addEventListener('change', function () {
        var f = input.files && input.files[0];
        if (!f) return;
        CustomFace.put(id, f).then(function (ok) {
          if (ok) { toast('已换图'); rerender(); }
          else toast('这张没存上，换个图试试');
        });
      });
      input.click();
    }

    function bind() {
      node.querySelectorAll('[data-face]').forEach(function (row) {
        row.addEventListener('click', function (e) {
          if (e.target.closest('[data-del]')) return;
          pick(row.dataset.face);
        });
      });
      node.querySelectorAll('[data-del]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          CustomFace.del(b.dataset.del).then(function () { rerender(); toast('已恢复默认'); });
        });
      });
    }

    bind();
    node.querySelector('#clrFaces').addEventListener('click', function () {
      if (!CustomFace.count()) { toast('还没有换过图'); return; }
      if (confirm('把所有自定义卡面恢复成默认符号？')) {
        CustomFace.clear().then(function () { rerender(); toast('已全部恢复'); });
      }
    });
    return node;
  }

  function screenDict() {
    var groups = [
      ['大阿卡纳', CARDS.filter(function (c) { return c.arcana === 'major'; })],
      ['权杖 · 火', CARDS.filter(function (c) { return c.suit === 'w'; })],
      ['圣杯 · 水', CARDS.filter(function (c) { return c.suit === 'c'; })],
      ['宝剑 · 风', CARDS.filter(function (c) { return c.suit === 's'; })],
      ['星币 · 土', CARDS.filter(function (c) { return c.suit === 'p'; })]
    ];
    var node = h(
      '<div class="screen">' + head('牌义词典') +
      '<div class="screen__body">' +
        groups.map(function (g) {
          return '<div class="list__group">' + g[0] + '</div><div class="list">' +
            g[1].map(function (c) {
              return '<button class="dict__row" data-card="' + c.id + '">' +
                Face.mini(c) +
                '<span class="dict__name">' + c.name + '</span>' +
                '<span class="dict__num">' + c.mark + '</span></button>';
            }).join('') + '</div>';
        }).join('') +
        '<div class="spacer"></div></div></div>'
    );
    bindHead(node);
    node.querySelectorAll('[data-card]').forEach(function (b) {
      b.addEventListener('click', function () { push(screenCard(CARD_BY_ID[b.dataset.card])); });
    });
    return node;
  }

  function screenCard(c) {
    var r = READINGS[c.id];
    var node = h(
      '<div class="screen">' + head(c.name) +
      '<div class="screen__body">' +
        '<div class="dict__detail">' +
          '<div class="dict__big">' +
            Face.flip(c, { cw: 40, skin: Store.settings().skin, up: true, tag: false }) +
          '</div>' +
          '<div class="sheet__name">' + c.name + '</div>' +
          '<div class="sheet__kw">' + c.kw.map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div>' +
          '<div class="quote" style="text-align:center;border:0;margin-top:10px"><span class="wtag">韦特原版</span>' + esc(waiteLine(c)) + '</div>' +
          '<div class="dict__pair">' +
            '<div><h4>正位</h4><p>' + r.up + '</p></div>' +
            '<div><h4>逆位</h4><p>' + r.rev + '</p></div>' +
          '</div>' +
        '</div><div class="spacer"></div></div></div>'
    );
    bindHead(node);
    return node;
  }

  /* ---------- 牌阵编辑器：与无牌阵共用 Draw 画布 ---------- */
  function screenEditor(sp) {
    var layout = sp.layout.map(function (p) { return Object.assign({}, p); });
    var gap = typeof sp.gap === 'number' ? sp.gap : 0.5;
    var node = h(
      '<div class="screen">' +
      '<div class="screen__head">' +
        '<button class="icon-btn" data-back aria-label="返回">' + icon('back') + '</button>' +
        '<div class="screen__title">编辑牌阵</div>' +
        '<button class="icon-btn icon-btn--right" id="rename" aria-label="改名">' + icon('edit') + '</button>' +
      '</div>' +
      '<div class="editor-tip"><span class="editor-tip__star">' + STAR4 + '</span>' +
        '<span>按住拖动牌位 · 点牌修改含义 · 右下角把手单张缩放</span></div>' +
      '<div class="tuners">' +
        '<label class="tuner"><span>间距</span>' +
          '<input id="gap" type="range" min="0" max="100" value="' + Math.round(gap * 100) + '" aria-label="牌位间距"></label>' +
        '<label class="tuner"><span>大小</span>' +
          '<input id="size" type="range" min="12" max="60" value="22" aria-label="牌面大小"></label>' +
      '</div>' +
      '<div class="stage editor-stage" id="cv"></div>' +
      '<div class="editor-foot">' +
        '<button class="editor-add" id="add">' + icon('plus') + '<span>牌位</span>' +
          '<small id="editorCount">' + layout.length + ' / 12</small></button>' +
        '<button class="btn-solid" id="save">保存牌阵</button>' +
      '</div></div>'
    );
    bindHead(node);

    function syncUI() {
      var inf = Draw.info();
      if (!inf) return;
      node.querySelector('#size').value = Math.round(inf.size * 100);
      node.querySelector('#gap').value = Math.round(inf.gap * 100);
      node.querySelector('#editorCount').textContent = layout.length + ' / 12';
    }

    Draw.start({
      stage: node.querySelector('#cv'),
      mode: 'edit',
      draggable: true,
      slots: layout,
      gap: gap,
      onSlotTap: editSlot,
      onLayout: syncUI
    });
    syncUI();

    function editSlot(i) {
      var p = layout[i];
      openSheet(
        '<div class="sheet__title">牌位 ' + (i + 1) + '</div>' +
        '<div style="margin-top:14px"><label class="field"><input id="sl" type="text" maxlength="8" placeholder="名称，如 过去" value="' + esc(p.label || '') + '"></label></div>' +
        '<div style="margin-top:10px"><label class="field"><input id="sm" type="text" maxlength="16" placeholder="含义，如 影响与起因" value="' + esc(p.meaning || '') + '"></label></div>' +
        '<div style="margin-top:18px;display:flex;gap:12px">' +
          '<button class="btn-plain" id="del" style="flex:1">删除牌位</button>' +
          '<button class="btn-solid" id="ok" style="flex:1.4;height:44px">完成</button>' +
        '</div>'
      );
      sheetBody.querySelector('#ok').addEventListener('click', function () {
        p.label = sheetBody.querySelector('#sl').value.trim() || '牌位';
        p.meaning = sheetBody.querySelector('#sm').value.trim();
        closeSheet();
        Draw.refresh();
      });
      sheetBody.querySelector('#del').addEventListener('click', function () {
        if (layout.length <= 1) { toast('至少留一个牌位'); return; }
        layout.splice(i, 1);
        closeSheet();
        Draw.refresh();
        syncUI();
      });
    }

    node.querySelector('#add').addEventListener('click', function () {
      if (layout.length >= 12) { toast('最多 12 个牌位'); return; }
      var n = layout.length;
      var pos = Spreads.grid(n + 1, gap)[n];
      var inf = Draw.info();
      layout.push({
        label: '牌位 ' + (n + 1), meaning: '',
        x: pos.x, y: pos.y, w: inf ? inf.size : 0.22
      });
      Draw.refresh();
      syncUI();
    });

    node.querySelector('#gap').addEventListener('input', function (e) {
      gap = (+e.target.value) / 100;
      Draw.setGap(gap);
      syncUI();
    });
    node.querySelector('#size').addEventListener('input', function (e) {
      Draw.setSize((+e.target.value) / 100);
      syncUI();
    });

    node.querySelector('#rename').addEventListener('click', function () {
      openSheet(
        '<div class="sheet__title">牌阵名称</div>' +
        '<div style="margin-top:14px"><label class="field"><input id="sn" type="text" maxlength="12" value="' + esc(sp.name) + '"></label></div>' +
        '<div style="margin-top:18px"><button class="btn-solid" id="ok" style="height:44px">完成</button></div>'
      );
      sheetBody.querySelector('#ok').addEventListener('click', function () {
        sp.name = sheetBody.querySelector('#sn').value.trim() || '我的牌阵';
        closeSheet();
      });
    });

    node.querySelector('#save').addEventListener('click', function () {
      sp.layout = layout.map(function (p) {
        return { label: p.label, meaning: p.meaning, x: p.x, y: p.y, w: p.w };
      });
      sp.count = layout.length;
      sp.gap = gap;
      sp.sub = layout.length + ' 个牌位 · 自由画布';
      Store.saveSpread(sp);
      toast('位置与尺寸已保存');
      setTimeout(back, 400);
    });

    return node;
  }

  /* ---------- tab ---------- */
  function bindTabs(node) {
    node.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.dataset.tab;
        if (t === 'home') root(screenHome());
        else if (t === 'rec') root(screenRecords({ tab: true }));
        else root(screenMine());
      });
    });
  }

  /* ---------- 开屏动画页 ---------- */
  function splashPage() {
    var star = CARD_BY_ID['a17']; /* 星星：开屏翻出的第一张牌 */
    var node = h(
      '<div class="splash-page" id="splashPage">' +
        '<div class="dream dream--splash">' + dreamLayer('splash') + '</div>' +
        '<div class="splash__ring" aria-hidden="true">' +
          '<svg viewBox="0 0 240 240">' +
            '<circle cx="120" cy="120" r="112" fill="none" stroke="currentColor" stroke-width=".7" stroke-dasharray="2 8"/>' +
            '<circle cx="120" cy="120" r="96" fill="none" stroke="currentColor" stroke-width=".5" stroke-dasharray="1 6"/>' +
            '<path d="M120 8v10M120 222v10M8 120h10M222 120h10" stroke="currentColor" stroke-width=".8"/>' +
          '</svg>' +
        '</div>' +
        '<div class="splash__card">' +
          Face.flip(star, { cw: 36, skin: 'symbol', tag: false }) +
        '</div>' +
        '<div class="splash__name">星叙</div>' +
        '<div class="splash__orn">' + STAR4 + '</div>' +
        '<div class="splash__tag">星轨之间 · 一副随身的塔罗</div>' +
        '<button class="btn-solid splash__enter" id="splashEnter">进入星叙</button>' +
      '</div>'
    );
    setTimeout(function () {
      var f = node.querySelector('.flip');
      if (f) f.classList.add('is-up');
    }, 900);
    node.querySelector('#splashEnter').addEventListener('click', function () {
      node.classList.add('is-out');
      root(screenHome());
      setTimeout(function () { if (node.parentNode) node.remove(); }, 560);
    });
    return node;
  }

  /* ---------- 启动 ---------- */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    app.innerHTML = '';
    app.appendChild(splashPage());
  }
  CustomFace.load().then(boot, boot);
  setTimeout(boot, 1200);

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
