/* 抽牌引擎
   · 78 张真实牌堆 → 选中 → 飞入牌位 → 手动翻面（不自动翻开）
   · 无牌阵：整块画布自由摆放，拖动跟手（transform + rAF），单张可调大小，间距可整体调节
   · 所有牌位按舞台真实宽高自适应，绝不出界 */
(function () {
  var audioCtx = null;
  var ASPECT = 1.72; /* 卡面高 / 宽 = 8.6 / 5 */

  function ctx() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    return audioCtx;
  }

  function tone(freq, dur, type, vol) {
    var s = Store.settings();
    if (!s.sound) return;
    var c = ctx();
    if (!c) return;
    if (c.state === 'suspended') c.resume();
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, c.currentTime + 0.01);
    g.gain.linearRampToValueAtTime(vol || 0.03, c.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur + 0.02);
  }

  function buzz(pattern) {
    if (!Store.settings().haptic) return;
    if (navigator.vibrate) navigator.vibrate(pattern);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function round1(v) { return Math.round(v * 10) / 10; }
  function round3(v) { return Math.round(v * 1000) / 1000; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var state = null;

  function stageRect() { return state.stage.getBoundingClientRect(); }

  /* 这张牌在当前位置最大能有多宽（相对舞台宽度），保证不出界、标签不挤 */
  function boundW(p, r) {
    var labelPx = (p.label || p.meaning) ? 30 : 8;
    var byX = 2 * Math.min(p.x, 100 - p.x) / 100;
    var byY = (2 * Math.min(p.y, 100 - p.y) / 100 * r.height - labelPx) / (ASPECT * r.width);
    return Math.max(0.09, Math.min(byX, byY));
  }

  /* 无牌阵统一尺寸时，保证任意两张牌不互相压住 */
  function noOverlapW(r) {
    var s = state.slots;
    var lim = 0.72;
    for (var i = 0; i < s.length; i++) {
      for (var j = i + 1; j < s.length; j++) {
        var dx = Math.abs(s[i].x - s[j].x) / 100;
        var dy = Math.abs(s[i].y - s[j].y) / 100;
        var allow = Math.max(dx, dy * r.height / (ASPECT * r.width));
        lim = Math.min(lim, allow);
      }
    }
    return Math.max(0.09, lim);
  }

  /* 编辑模式保留每个牌位的独立尺寸；抽牌模式维持自由画布统一尺寸 */
  function fitAll() {
    var r = stageRect();
    if (!r.width || !r.height) return false;
    if (state.editing) {
      state.slots.forEach(function (p) {
        p.w = round3(clamp(p.w || 0.22, 0.09, boundW(p, r)));
      });
    } else if (state.draggable) {
      var lim = noOverlapW(r);
      state.slots.forEach(function (p) { lim = Math.min(lim, boundW(p, r)); });
      var target = round3(clamp(state.slots[0] ? state.slots[0].w : 0.26, 0.09, lim));
      state.slots.forEach(function (p) { p.w = target; });
    } else {
      state.slots.forEach(function (p) {
        p.w = round3(clamp(p.w, 0.09, boundW(p, r)));
      });
    }
    return true;
  }

  /* ---------- 牌位 ---------- */
  function renderStage() {
    var st = state;
    fitAll();
    st.stage.innerHTML = st.slots.map(function (p, i) {
      var editorBox = st.editing ? ' is-filled is-editor' : '';
      return '<div class="slot' + (st.draggable ? ' is-draggable' : '') + '" data-i="' + i + '" ' +
        'style="left:' + p.x + '%;top:' + p.y + '%;width:' + (p.w * 100) + '%">' +
        '<div class="slot__box' + editorBox + '" data-box="' + i + '">' +
          (st.editing ? Face.back(p.w * 100) : '') + '</div>' +
        (st.draggable ? '<span class="slot__grip" data-grip="' + i + '" aria-hidden="true"></span>' : '') +
        (p.label ? '<div class="slot__label">' + esc(p.label) + '</div>' : '') +
        (p.meaning ? '<div class="slot__mean">' + esc(p.meaning) + '</div>' : '') +
        '</div>';
    }).join('');
    if (st.draggable) bindDrag();
  }

  function syncSizes() {
    state.stage.querySelectorAll('.slot').forEach(function (el) {
      var p = state.slots[+el.dataset.i];
      el.style.width = (p.w * 100) + '%';
    });
  }

  /* ---------- 78 张真实牌堆 ---------- */
  function renderDeck() {
    var st = state;
    var keepScroll = st.wrap.scrollLeft;
    var n = st.deck.length;
    var html = '';
    for (var i = 0; i < n; i++) {
      var mid = (n - 1) / 2;
      var d = i - mid;
      var tilt = (Math.sin(i * 1.71) * 2.8 + d * 0.14).toFixed(2);
      var dy = (Math.abs(Math.sin(i * 2.3)) * 3.2).toFixed(1);
      html += '<button class="deck-card" data-i="' + i + '" style="--tilt:' + tilt + 'deg;--dy:' + dy + 'px" aria-label="第' + (i + 1) + '张牌">' +
        Face.back(11) + '</button>';
    }
    st.strip.innerHTML = html;
    st.wrap.classList.add('is-ready');
    if (keepScroll) st.wrap.scrollLeft = keepScroll;
  }

  function slotEl(i) { return state.stage.querySelector('.slot[data-i="' + i + '"]'); }
  function slotBox(i) { return state.stage.querySelector('.slot[data-i="' + i + '"] .slot__box'); }

  function suppressClick(el) {
    el.dataset.skipClick = '1';
    setTimeout(function () { delete el.dataset.skipClick; }, 140);
  }

  /* ---------- 飞牌动画：带弧线 ---------- */
  function fly(fromEl, toEl, done) {
    var a = fromEl.getBoundingClientRect();
    var b = toEl.getBoundingClientRect();
    var ghost = fromEl.cloneNode(true);
    ghost.style.cssText = 'position:fixed;left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width +
      'px;height:' + a.height + 'px;margin:0;z-index:999;pointer-events:none;transform:none;';
    document.body.appendChild(ghost);

    var dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    var dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    var sx = b.width / a.width;
    var sy = b.height / a.height;

    var anim = ghost.animate(
      [{ transform: 'translate(0,0) scale(1) rotate(0deg)' },
       { transform: 'translate(' + (dx * 0.5) + 'px,' + (dy * 0.5 - 46) + 'px) scale(1.18) rotate(5deg)', offset: 0.5 },
       { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ') rotate(0deg)' }],
      { duration: 440, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }
    );
    anim.onfinish = function () { ghost.remove(); done(); };
    anim.oncancel = function () { ghost.remove(); };
  }

  /* ---------- 放入牌位：只摆位置，不翻面 ---------- */
  function place(index) {
    var st = state;
    if (st.busy) return;
    var el = st.strip.querySelector('.deck-card[data-i="' + index + '"]');
    if (!el) return;
    st.busy = true;

    var card = st.deck.splice(index, 1)[0];
    var rev = Store.settings().allowReverse ? Math.random() < 0.5 : false;
    var i = st.filled.length;
    var target = slotBox(i);

    tone(520, 0.12, 'triangle', 0.025);
    buzz([0, 10, 30, 10]);

    fly(el, target, function () {
      target.classList.add('is-filled');
      /* 牌背朝上放着，等用户手动翻 */
      target.innerHTML =
        '<div class="flip" data-slot="' + i + '">' +
          '<div class="flip__inner">' +
            '<div class="flip__side flip__back">' + Face.back(st.slots[i].w * 100) + '</div>' +
            '<div class="flip__side flip__front">' + Face.front(card, { cw: st.slots[i].w * 100, reversed: rev, skin: Store.settings().skin }) +
            Face.tag(rev) +
            '</div>' +
          '</div>' +
        '</div>';
      bindFlip(i);
      st.busy = false;
      afterPlace(card, rev);
    });
  }

  /* ---------- 点按翻面 ---------- */
  function bindFlip(i) {
    var st = state;
    var el = slotEl(i);
    var box = slotBox(i);
    el.addEventListener('click', function () {
      if (el.dataset.skipClick) return;
      if (st.busy) return;
      var flip = box.querySelector('.flip');
      if (!flip || flip.classList.contains('is-up')) return;
      flip.classList.add('is-up');
      box.classList.add('is-open');
      st.flipped++;
      tone(660, 0.16, 'sine', 0.03);
      buzz(12);
      if (st.flipped >= st.slots.length) {
        /* 全部翻开后只留居中的「查看解牌」，不再显示提示文字 */
        st.hint.hidden = true;
        st.btn.hidden = false;
        st.btn.classList.add('is-visible');
        tone(784, 0.2, 'sine', 0.03);
      } else {
        st.hint.hidden = false;
        st.hint.textContent = '已翻 ' + st.flipped + ' / ' + st.slots.length + ' · 继续点牌面';
      }
    });
  }

  /* ---------- 无牌阵：拖动摆位（跟手） ---------- */
  function bindDrag() {
    state.stage.querySelectorAll('.slot').forEach(function (el) {
      var i = +el.dataset.i;
      var grip = el.querySelector('.slot__grip');
      if (grip) bindGrip(grip, el, i);
      bindMove(el, i);
    });
  }

  function bindMove(el, i) {
    var d = null;

    el.addEventListener('pointerdown', function (e) {
      if (state.busy) return;
      if (e.target.closest('.slot__grip')) return;
      if (e.button != null && e.button !== 0) return;
      var box = el.getBoundingClientRect();
      var r = stageRect();
      d = {
        id: e.pointerId,
        sx: e.clientX, sy: e.clientY,
        cx: box.left + box.width / 2 - r.left,
        cy: box.top + box.height / 2 - r.top,
        offX: e.clientX - (box.left + box.width / 2),
        offY: e.clientY - (box.top + box.height / 2),
        moved: false, raf: 0, px: 0, py: 0, tilt: 0, lastX: e.clientX
      };
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
    });

    el.addEventListener('pointermove', function (e) {
      if (!d || e.pointerId !== d.id) return;
      var dx = e.clientX - d.sx, dy = e.clientY - d.sy;
      if (!d.moved) {
        if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
        d.moved = true;
        el.classList.add('is-drag');
        state.stage.classList.add('is-dragging');
        buzz(6);
      }
      e.preventDefault();
      var r = stageRect();
      var hw = el.offsetWidth / 2, hh = el.offsetHeight / 2;
      d.px = clamp(e.clientX - d.offX - r.left, hw, Math.max(hw, r.width - hw));
      d.py = clamp(e.clientY - d.offY - r.top, hh, Math.max(hh, r.height - hh));
      var vx = e.clientX - d.lastX;
      d.lastX = e.clientX;
      d.tilt = clamp(vx * 0.85, -9, 9);
      if (!d.raf) {
        d.raf = requestAnimationFrame(function () {
          if (!d) return;
          d.raf = 0;
          el.style.transform = 'translate(calc(-50% + ' + (d.px - d.cx).toFixed(1) + 'px),' +
            'calc(-50% + ' + (d.py - d.cy).toFixed(1) + 'px)) rotate(' + d.tilt.toFixed(1) + 'deg) scale(1.06)';
        });
      }
    });

    function end(e) {
      if (!d) return;
      if (e && e.pointerId != null && e.pointerId !== d.id) return;
      if (d.raf) { cancelAnimationFrame(d.raf); d.raf = 0; }
      var cur = d;
      d = null;
      if (!cur.moved) return;
      var r = stageRect();
      var p = state.slots[i];
      p.x = round1(cur.px / r.width * 100);
      p.y = round1(cur.py / r.height * 100);
      el.classList.remove('is-drag');
      state.stage.classList.remove('is-dragging');
      el.style.left = p.x + '%';
      el.style.top = p.y + '%';
      el.style.transform = '';
      el.style.zIndex = '6'; /* 拖过的牌压在最上面 */
      el.classList.add('is-drop');
      setTimeout(function () { el.classList.remove('is-drop'); }, 280);
      suppressClick(el);
      tone(300, 0.08, 'sine', 0.02);
      buzz(8);
      if (state.onLayout) state.onLayout();
    }

    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);

    if (state.editing) {
      el.addEventListener('click', function (e) {
        if (el.dataset.skipClick || e.target.closest('.slot__grip')) return;
        if (state.onSlotTap) state.onSlotTap(i);
      });
    }
  }

  /* ---------- 无牌阵：单张调大小（右下角把手） ---------- */
  function bindGrip(grip, el, i) {
    var g = null;

    grip.addEventListener('pointerdown', function (e) {
      if (state.busy) return;
      e.stopPropagation();
      e.preventDefault();
      var r = stageRect();
      g = { id: e.pointerId, sx: e.clientX, w0: el.offsetWidth, r: r, raf: 0 };
      try { grip.setPointerCapture(e.pointerId); } catch (err) {}
      el.classList.add('is-resizing');
      buzz(6);
    });

    grip.addEventListener('pointermove', function (e) {
      if (!g || e.pointerId !== g.id) return;
      e.preventDefault();
      var p = state.slots[i];
      var want = clamp(g.w0 + (e.clientX - g.sx) * 2, g.r.width * 0.1, g.r.width * 0.72);
      var lim = boundW(p, g.r) * g.r.width;
      var w = Math.min(want, lim);
      if (!g.raf) {
        g.raf = requestAnimationFrame(function () {
          if (!g) return;
          g.raf = 0;
          el.style.width = (w / g.r.width * 100).toFixed(2) + '%';
        });
      }
      g.w = w;
    });

    function end(e) {
      if (!g) return;
      if (e && e.pointerId != null && e.pointerId !== g.id) return;
      if (g.raf) { cancelAnimationFrame(g.raf); g.raf = 0; }
      var p = state.slots[i];
      p.w = round3(clamp((g.w || g.w0) / g.r.width, 0.09, 0.72));
      el.style.width = (p.w * 100) + '%';
      el.style.zIndex = '6'; /* 调过大小的牌压在最上面 */
      el.classList.remove('is-resizing');
      g = null;
      suppressClick(el);
      tone(360, 0.07, 'sine', 0.02);
      buzz(8);
      if (state.onLayout) state.onLayout();
    }

    grip.addEventListener('pointerup', end);
    grip.addEventListener('pointercancel', end);
    grip.addEventListener('lostpointercapture', end);
  }

  /* ---------- 无牌阵：间距整体重排 ---------- */
  function gridPositions(n, gap) {
    if (window.Spreads && Spreads.grid) return Spreads.grid(n, gap);
    var cols = n <= 3 ? n : (n <= 8 ? 3 : 4);
    var rows = Math.ceil(n / cols);
    var gx = 14 + 24 * gap;
    var gy = 16 + 20 * gap;
    var out = [];
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / cols);
      var c = i % cols;
      var inRow = Math.min(cols, n - r * cols);
      out.push({
        x: inRow === 1 ? 50 : round1(clamp(50 - gx + 2 * gx * (c / (inRow - 1)), 12, 88)),
        y: rows === 1 ? 50 : round1(clamp(50 - gy + 2 * gy * (r / (rows - 1)), 14, 86))
      });
    }
    return out;
  }

  function setGap(gap) {
    if (!state || !state.draggable) return;
    state.gap = clamp(gap, 0, 1);
    var pos = gridPositions(state.slots.length, state.gap);
    state.slots.forEach(function (p, i) { p.x = pos[i].x; p.y = pos[i].y; });
    var r = stageRect();
    var lim = noOverlapW(r);
    state.slots.forEach(function (p) { lim = Math.min(lim, boundW(p, r)); });
    state.slots.forEach(function (p) { p.w = round3(clamp(p.w, 0.09, lim)); });
    state.stage.querySelectorAll('.slot').forEach(function (el) {
      var p = state.slots[+el.dataset.i];
      el.style.transition = 'left .26s var(--ease),top .26s var(--ease),width .26s var(--ease)';
      el.style.left = p.x + '%';
      el.style.top = p.y + '%';
      el.style.width = (p.w * 100) + '%';
      setTimeout(function () { el.style.transition = ''; }, 300);
    });
    if (state.onLayout) state.onLayout();
  }

  function setSize(w) {
    if (!state) return;
    var r = stageRect();
    /* 整体大小：所有牌取同一个尺寸，受边界与「互不压住」限制 */
    var lim = noOverlapW(r);
    state.slots.forEach(function (p) { lim = Math.min(lim, boundW(p, r)); });
    var target = round3(clamp(w, 0.09, lim));
    state.slots.forEach(function (p, i) {
      p.w = target;
      var el = slotEl(i);
      if (el) {
        el.style.transition = 'width .2s var(--ease)';
        el.style.width = (p.w * 100) + '%';
        setTimeout(function () { el.style.transition = ''; }, 240);
      }
    });
    if (state.onLayout) state.onLayout();
  }

  function afterPlace(card, rev) {
    var st = state;
    st.filled.push({ cardId: card.id, reversed: rev });
    st.selected = -1;
    st.wrap.classList.remove('is-picking');
    renderDeck();

    if (st.filled.length >= st.slots.length) {
      st.hint.textContent = st.draggable
        ? '全部就位 · 点牌面翻开，按住可拖动'
        : '全部就位 · 点击牌面逐张翻开';
    } else {
      st.hint.textContent = (st.filled.length) + ' / ' + st.slots.length + ' · 从牌堆里再选一张';
    }
  }

  /* ---------- 牌堆点选 ---------- */
  function onDeckTap(e) {
    var st = state;
    if (st.busy) return;
    if (st.filled.length >= st.slots.length) return;
    var el = e.target.closest('.deck-card');
    if (!el || el.classList.contains('is-used')) return;
    var i = +el.dataset.i;

    if (st.selected === i) {
      place(i);
      return;
    }
    st.selected = i;
    st.wrap.classList.add('is-picking');
    st.strip.querySelectorAll('.deck-card').forEach(function (c) {
      c.classList.toggle('is-sel', c === el);
    });
    st.hint.textContent = '再点一次，放入「' + (st.slots[st.filled.length].label || '牌位') + '」';
    tone(880, 0.06, 'sine', 0.02);
    buzz(8);
  }

  function onBtnTap() {
    if (!state) return;
    if (state.filled.length < state.slots.length) return;
    if (state.flipped < state.slots.length) {
      state.hint.textContent = '还有 ' + (state.slots.length - state.flipped) + ' 张没翻开，先点牌面';
      return;
    }
    state.onDone(state.filled.slice());
  }

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (!state) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (!state || !state.stage.isConnected) return;
      if (fitAll()) syncSizes();
    }, 120);
  });

  window.Draw = {
    start: function (opts) {
      if (state) {
        if (state.wrap) state.wrap.removeEventListener('click', onDeckTap);
        if (state.btn) state.btn.removeEventListener('click', onBtnTap);
      }
      state = {
        stage: opts.stage,
        wrap: opts.wrap || null,
        strip: opts.strip || null,
        hint: opts.hint || null,
        btn: opts.btn || null,
        spread: opts.spread || null,
        slots: opts.slots,
        question: opts.question || '',
        deck: shuffle(window.CARDS),
        filled: [],
        flipped: 0,
        selected: -1,
        busy: false,
        editing: opts.mode === 'edit',
        draggable: !!opts.draggable,
        gap: opts.gap == null ? 0.5 : opts.gap,
        size: opts.size || null,
        onDone: opts.onDone || null,
        onLayout: opts.onLayout || null,
        onSlotTap: opts.onSlotTap || null
      };
      renderStage();
      if (state.editing) return;

      renderDeck();
      state.hint.hidden = false;
      state.hint.textContent = '0 / ' + state.slots.length + ' · 从牌堆里点选一张';
      state.btn.hidden = true;
      state.btn.classList.remove('is-visible');
      state.wrap.classList.remove('is-picking');

      state.wrap.addEventListener('click', onDeckTap);
      state.btn.addEventListener('click', onBtnTap);
    },
    refresh: function () {
      if (!state) return;
      renderStage();
    },
    reset: function () {
      if (!state) return;
      var keep = {
        stage: state.stage, wrap: state.wrap, strip: state.strip,
        hint: state.hint, btn: state.btn,
        spread: state.spread, slots: state.slots, question: state.question,
        draggable: state.draggable, gap: state.gap, size: state.size,
        onDone: state.onDone, onLayout: state.onLayout,
        mode: state.editing ? 'edit' : 'draw', onSlotTap: state.onSlotTap
      };
      window.Draw.start(keep);
    },
    setGap: function (v) { setGap(v); },
    setSize: function (v) { setSize(v); },
    /* 供每日一签等非抽牌流程复用的提示音与震动 */
    sfx: function (kind) {
      if (kind === 'shake') { tone(300, 0.08, 'sine', 0.02); buzz([0, 14, 30, 14]); }
      else if (kind === 'drop') { tone(240, 0.14, 'triangle', 0.03); buzz(18); }
      else if (kind === 'flip') { tone(660, 0.16, 'sine', 0.03); buzz(12); }
    },
    info: function () {
      if (!state) return null;
      return {
        gap: state.gap,
        size: state.slots.length ? state.slots[0].w : 0.26,
        count: state.slots.length
      };
    }
  };
})();
