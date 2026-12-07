/* 抽牌引擎：78 张真实牌堆 → 选中 → 飞入牌位 → 手动翻面（不自动翻开） */
(function () {
  var audioCtx = null;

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

  var state = null;

  /* ---------- 牌位 ---------- */
  function renderStage() {
    var st = state;
    st.stage.innerHTML = st.slots.map(function (p, i) {
      return '<div class="slot' + (st.draggable ? ' is-draggable' : '') + '" data-i="' + i + '" style="left:' + p.x + '%;top:' + p.y + '%;width:' + (p.w * 100) + '%">' +
        '<div class="slot__box" data-box="' + i + '"></div>' +
        (p.label ? '<div class="slot__label">' + p.label + '</div>' : '') +
        (p.meaning ? '<div class="slot__mean">' + p.meaning + '</div>' : '') +
        '</div>';
    }).join('');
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

  function slotBox(i) { return state.stage.querySelector('.slot[data-i="' + i + '"] .slot__box'); }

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
    anim.onfinish = function () {
      ghost.remove();
      done();
    };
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
            (rev ? '<span class="flip__no">逆位</span>' : '') +
            '</div>' +
          '</div>' +
        '</div>';
      bindSlot(i, card, rev);
      st.busy = false;
      afterPlace(card, rev);
    });
  }

  /* ---------- 牌位交互：点按翻面，无牌阵可拖动 ---------- */
  function bindSlot(i, card, rev) {
    var st = state;
    var slotEl = st.stage.querySelector('.slot[data-i="' + i + '"]');
    var box = slotBox(i);

    slotEl.addEventListener('click', function () {
      if (slotEl.dataset.skipClick) return;
      if (st.busy) return;
      var flip = box.querySelector('.flip');
      if (!flip || flip.classList.contains('is-up')) return;
      flip.classList.add('is-up');
      st.flipped++;
      tone(660, 0.16, 'sine', 0.03);
      buzz(12);
      if (st.flipped >= st.slots.length) {
        st.hint.textContent = '全部翻开 · 解读已备好';
        st.btn.hidden = false;
        st.btn.textContent = '查看解读';
        tone(784, 0.2, 'sine', 0.03);
      } else {
        st.hint.textContent = '已翻 ' + st.flipped + ' / ' + st.slots.length + ' · 继续点牌面';
      }
    });

    if (!st.draggable) return;

    /* 无牌阵：按住拖动，重新摆放位置 */
    var dragging = false, moved = false, sx = 0, sy = 0;
    slotEl.addEventListener('pointerdown', function (e) {
      if (st.busy) return;
      dragging = true; moved = false;
      sx = e.clientX; sy = e.clientY;
      try { slotEl.setPointerCapture(e.pointerId); } catch (err) {}
    });
    slotEl.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      if (Math.abs(e.clientX - sx) > 6 || Math.abs(e.clientY - sy) > 6) moved = true;
      if (!moved) return;
      var r = st.stage.getBoundingClientRect();
      var p = st.slots[i];
      p.x = Math.max(8, Math.min(92, ((e.clientX - r.left) / r.width) * 100));
      p.y = Math.max(12, Math.min(86, ((e.clientY - r.top) / r.height) * 100));
      p.x = Math.round(p.x * 10) / 10;
      p.y = Math.round(p.y * 10) / 10;
      slotEl.style.left = p.x + '%';
      slotEl.style.top = p.y + '%';
    });
    function end() {
      if (!dragging) return;
      dragging = false;
      if (moved) {
        moved = false;
        /* 拖动过就抑制这次 click 翻面 */
        slotEl.dataset.skipClick = '1';
        setTimeout(function () { delete slotEl.dataset.skipClick; }, 80);
        tone(300, 0.08, 'sine', 0.02);
        buzz(8);
      }
    }
    slotEl.addEventListener('pointerup', end);
    slotEl.addEventListener('pointercancel', end);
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

  window.Draw = {
    start: function (opts) {
      if (state) {
        state.wrap.removeEventListener('click', onDeckTap);
        state.btn.removeEventListener('click', onBtnTap);
      }
      state = {
        stage: opts.stage,
        wrap: opts.wrap,
        strip: opts.strip,
        hint: opts.hint,
        btn: opts.btn,
        spread: opts.spread,
        slots: opts.slots,
        question: opts.question || '',
        deck: shuffle(window.CARDS),
        filled: [],
        flipped: 0,
        selected: -1,
        busy: false,
        draggable: !!opts.draggable,
        onDone: opts.onDone
      };
      renderStage();
      renderDeck();
      state.hint.textContent = '0 / ' + state.slots.length + ' · 从牌堆里点选一张';
      state.btn.hidden = true;
      state.wrap.classList.remove('is-picking');

      state.wrap.addEventListener('click', onDeckTap);
      state.btn.addEventListener('click', onBtnTap);
    },
    reset: function () {
      if (!state) return;
      var keep = {
        stage: state.stage, wrap: state.wrap, strip: state.strip,
        hint: state.hint, btn: state.btn,
        spread: state.spread, slots: state.slots, question: state.question,
        draggable: state.draggable, onDone: state.onDone
      };
      window.Draw.start(keep);
    }
  };
})();
