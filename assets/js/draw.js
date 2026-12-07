/* 抽牌引擎：洗牌 → 选中 → 飞入牌位 → 翻面 */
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
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(vol || 0.03, c.currentTime + 0.01);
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

  function renderStage() {
    var st = state;
    st.stage.innerHTML = st.slots.map(function (p, i) {
      return '<div class="slot" data-i="' + i + '" style="left:' + p.x + '%;top:' + p.y + '%;width:' + (p.w * 100) + '%">' +
        '<div class="slot__box" data-box="' + i + '"></div>' +
        (p.label ? '<div class="slot__label">' + p.label + '</div>' : '') +
        (p.meaning ? '<div class="slot__mean">' + p.meaning + '</div>' : '') +
        '</div>';
    }).join('');
  }

  function renderFan() {
    var n = Math.max(0, 7 - (state.filled ? state.filled.length : 0));
    var html = '';
    for (var i = 0; i < n; i++) {
      var d = i - (n - 1) / 2;
      var a = d * 4.2;
      var x = d * 26;
      var y = Math.abs(d) * Math.abs(d) * 1.5;
      html += '<div class="fan__card" data-i="' + i + '" style="transform:translate(' + x + 'px,' + (-y) + 'px) rotate(' + a + 'deg)">' +
        '<div class="fan__inner">' + Face.back(14) + '</div></div>';
    }
    state.fan.innerHTML = html;
    state.fan.classList.add('is-ready');
  }

  function slotEl(i) { return state.stage.querySelector('.slot[data-i="' + i + '"] .slot__box'); }

  function fly(fromEl, toEl, done) {
    var a = fromEl.getBoundingClientRect();
    var b = toEl.getBoundingClientRect();
    var ghost = fromEl.cloneNode(true);
    var gi = ghost.querySelector('.fan__inner');
    if (gi) gi.style.transform = 'none';
    ghost.style.cssText = 'position:fixed;left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width +
      'px;height:' + a.height + 'px;margin:0;z-index:999;pointer-events:none;transform:none;';
    document.body.appendChild(ghost);

    var dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    var dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    var sx = b.width / a.width;
    var sy = b.height / a.height;

    var anim = ghost.animate(
      [{ transform: 'translate(0,0) scale(1)' },
       { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')' }],
      { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }
    );
    anim.onfinish = function () {
      ghost.remove();
      done();
    };
  }

  function place(index) {
    var st = state;
    if (st.busy) return;
    var el = st.fan.querySelector('.fan__card[data-i="' + index + '"]');
    if (!el) return;
    st.busy = true;

    var card = st.deck.pop();
    var rev = Store.settings().allowReverse ? Math.random() < 0.5 : false;
    var target = slotEl(st.filled.length);

    tone(520, 0.12, 'triangle', 0.025);
    buzz([0, 10, 30, 10]);

    fly(el, target, function () {
      target.classList.add('is-filled');
      target.innerHTML = Face.flip(card, {
        cw: st.slots[st.filled.length].w * 100,
        reversed: rev,
        skin: Store.settings().skin
      });
      var flip = target.querySelector('.flip');
      requestAnimationFrame(function () {
        setTimeout(function () {
          flip.classList.add('is-up');
          tone(660, 0.16, 'sine', 0.03);
          buzz(12);
          st.busy = false;
          afterPlace(card, rev);
        }, 60);
      });
    });
  }

  function afterPlace(card, rev) {
    var st = state;
    st.filled.push({ cardId: card.id, reversed: rev });
    st.selected = -1;
    st.fan.classList.remove('is-picking');
    /* 剩下的牌重新居中排布，避免抽走一张后牌堆歪到一边 */
    renderFan();

    if (st.filled.length >= st.slots.length) {
      st.hint.textContent = '全部就位';
      st.btn.hidden = false;
      st.btn.textContent = '查看解读';
      tone(784, 0.2, 'sine', 0.03);
    } else {
      st.hint.textContent = (st.filled.length) + ' / ' + st.slots.length + ' · 再选一张';
    }
  }

  function onFanTap(e) {
    var st = state;
    if (st.busy) return;
    if (st.filled.length >= st.slots.length) return;
    var el = e.target.closest('.fan__card');
    if (!el || el.classList.contains('is-used')) return;
    var i = +el.dataset.i;

    if (st.selected === i) {
      place(i);
      return;
    }
    st.selected = i;
    st.fan.classList.add('is-picking');
    st.fan.querySelectorAll('.fan__card').forEach(function (c) {
      c.classList.toggle('is-sel', c === el);
    });
    st.hint.textContent = '再点一次，放入「' + (st.slots[st.filled.length].label || '牌位') + '」';
    tone(880, 0.06, 'sine', 0.02);
    buzz(8);
  }

  function onBtnTap() {
    if (!state) return;
    if (state.filled.length < state.slots.length) return;
    state.onDone(state.filled.slice());
  }

  window.Draw = {
    start: function (opts) {
      if (state) {
        state.fan.removeEventListener('click', onFanTap);
        state.btn.removeEventListener('click', onBtnTap);
      }
      state = {
        stage: opts.stage,
        fan: opts.fan,
        hint: opts.hint,
        btn: opts.btn,
        spread: opts.spread,
        slots: opts.slots,
        question: opts.question || '',
        deck: shuffle(window.CARDS),
        filled: [],
        selected: -1,
        busy: false,
        onDone: opts.onDone
      };
      renderStage();
      renderFan();
      state.hint.textContent = '0 / ' + state.slots.length + ' · 点选一张牌';
      state.btn.hidden = true;
      state.fan.classList.remove('is-picking');

      state.fan.addEventListener('click', onFanTap);
      state.btn.addEventListener('click', onBtnTap);
    },
    reset: function () {
      if (!state) return;
      var keep = {
        stage: state.stage, fan: state.fan, hint: state.hint, btn: state.btn,
        spread: state.spread, slots: state.slots, question: state.question, onDone: state.onDone
      };
      window.Draw.start(keep);
    }
  };
})();
