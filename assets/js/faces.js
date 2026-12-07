/* 卡面生成
   · 符号皮肤：每张牌自带牌名，大阿卡纳用罗马数字 + 抽象符号，小阿卡纳用花色 + 点数
   · 韦特皮肤：读取 assets/img/waite/<id>.jpg，缺图时回落为纯文字面 */
(function () {
  var S = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';

  /* 大阿卡纳 22 个符号，画布 100×150 */
  var MAJOR = {
    0:  '<path d="M28 108Q50 44 72 108" ' + S + '/><circle cx="50" cy="66" r="10" ' + S + '/><path d="M50 34v-8M45 31l5-5 5 5" ' + S + '/>',
    1:  '<circle cx="50" cy="26" r="7" ' + S + '/><path d="M50 36v70M30 108h40" ' + S + '/><circle cx="42" cy="78" r="8" ' + S + '/><circle cx="58" cy="78" r="8" ' + S + '/>',
    2:  '<path d="M30 38v72M70 38v72M38 34h24" ' + S + '/><path d="M50 56a16 16 0 1 0 0 32 12 12 0 1 1 0-32z" ' + S + '/>',
    3:  '<circle cx="50" cy="62" r="18" ' + S + '/><path d="M26 98q12 9 24 0t24 0M50 34v8" ' + S + '/>',
    4:  '<rect x="30" y="54" width="40" height="48" rx="2" ' + S + '/><path d="M30 54l8-14 12 8 12-8 8 14" ' + S + '/>',
    5:  '<path d="M50 44 72 88H28z" ' + S + '/><path d="M50 96v14M43 103h14" ' + S + '/>',
    6:  '<circle cx="41" cy="74" r="17" ' + S + '/><circle cx="59" cy="74" r="17" ' + S + '/><path d="M50 38v8M45 44l5-6 5 6" ' + S + '/>',
    7:  '<rect x="34" y="52" width="32" height="34" rx="2" ' + S + '/><circle cx="36" cy="100" r="9" ' + S + '/><circle cx="64" cy="100" r="9" ' + S + '/><path d="M50 52V40" ' + S + '/>',
    8:  '<path d="M30 62q20-24 40 0M30 94q20 24 40 0" ' + S + '/><circle cx="50" cy="78" r="9" ' + S + '/>',
    9:  '<path d="M50 40l15 13v25l-15 13-15-13V53z" ' + S + '/><circle cx="50" cy="65" r="6" ' + S + '/><path d="M50 30v10" ' + S + '/>',
    10: '<circle cx="50" cy="74" r="26" ' + S + '/><circle cx="50" cy="74" r="32" ' + S + '/><path d="M50 48v52M24 74h52M32 56l36 36M68 56 32 92" ' + S + '/>',
    11: '<path d="M50 40v58M26 54h48" ' + S + '/><path d="M26 54l-8 14h16zM74 54l-8 14h16z" ' + S + '/><path d="M40 98h20" ' + S + '/>',
    12: '<path d="M50 34v34M34 78h32L50 108z" ' + S + '/>',
    13: '<path d="M62 46a20 20 0 1 0 0 44 15 15 0 1 1 0-44z" ' + S + '/><path d="M30 106h40" ' + S + '/>',
    14: '<path d="M50 36 68 68H32zM50 108 32 76h36z" ' + S + '/><path d="M50 24v8M50 114v8" ' + S + '/>',
    15: '<path d="M50 102 65 52 25 82h50L35 52z" ' + S + '/>',
    16: '<path d="M34 46h32v50H34z" ' + S + '/><path d="M34 46l-7-11M66 46l7-11" ' + S + '/><path d="M56 54l-9 18h11l-9 18" ' + S + '/>',
    17: '<path d="M50 38 56 66 82 74 56 82 50 110 44 82 18 74 44 66z" ' + S + '/><circle cx="72" cy="44" r="2" ' + S + '/><circle cx="28" cy="48" r="1.6" ' + S + '/>',
    18: '<path d="M42 44a24 24 0 1 0 0 48 18 18 0 1 1 0-48z" ' + S + '/><circle cx="70" cy="56" r="3" ' + S + '/><circle cx="77" cy="74" r="2" ' + S + '/>',
    19: '<circle cx="50" cy="74" r="18" ' + S + '/><path d="M50 44V34M50 104v10M20 74H10M90 74H80M29 53l-7-7M71 53l7-7M29 95l-7 7M71 95l7 7" ' + S + '/>',
    20: '<path d="M50 100V44M39 55l11-11 11 11" ' + S + '/><path d="M28 108q11-7 22 0t22 0" ' + S + '/>',
    21: '<ellipse cx="50" cy="74" rx="20" ry="30" ' + S + '/><circle cx="50" cy="74" r="6" ' + S + '/><path d="M50 30v-6M50 118v6" ' + S + '/>'
  };

  var SUIT = {
    w: '<path d="M-3.5 12 3.5-11" ' + S + '/><circle cx="4.4" cy="-13" r="2.4" ' + S + '/>',
    c: '<path d="M-8-5a8 8 0 0 0 16 0z" ' + S + '/><path d="M0 3v8M-5 11h10" ' + S + '/>',
    s: '<path d="M0-14V8M-7 3h14" ' + S + '/><circle cx="0" cy="11" r="1.8" ' + S + '/>',
    p: '<circle r="10" ' + S + '/><path d="M0-8 4.8 5.8-7.8-2.4H7.8L-4.8 5.8z" ' + S + '/>'
  };

  var PIPS = {
    1:  [[50, 74]],
    2:  [[50, 44], [50, 104]],
    3:  [[50, 36], [50, 74], [50, 112]],
    4:  [[32, 44], [68, 44], [32, 104], [68, 104]],
    5:  [[30, 40], [70, 40], [50, 74], [30, 108], [70, 108]],
    6:  [[32, 38], [68, 38], [32, 74], [68, 74], [32, 110], [68, 110]],
    7:  [[32, 34], [68, 34], [50, 54], [32, 74], [68, 74], [32, 114], [68, 114]],
    8:  [[32, 34], [68, 34], [50, 54], [32, 74], [68, 74], [50, 94], [32, 114], [68, 114]],
    9:  [[30, 32], [50, 32], [70, 32], [30, 74], [50, 74], [70, 74], [30, 116], [50, 116], [70, 116]],
    10: [[30, 30], [70, 30], [50, 43], [30, 56], [70, 56], [30, 92], [70, 92], [50, 105], [30, 118], [70, 118]]
  };

  function pips(n, suit) {
    var pos = PIPS[Math.min(n, 10)] || PIPS[1];
    var k = n === 1 ? 1.15 : (n <= 3 ? 0.84 : 0.66);
    var out = '';
    pos.forEach(function (p) {
      out += '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(' + k + ')">' + SUIT[suit] + '</g>';
    });
    return out;
  }

  /* 宫廷牌：上方一个身份符号（侍 / 骑 / 后 / 王），下方放大花色 */
  var COURT = {
    11: '<path d="M40 42v-7a10 10 0 0 1 20 0v7" ' + S + '/><path d="M34 42h32" ' + S + '/>',
    12: '<path d="M34 44 50 28l16 16" ' + S + '/><path d="M34 44h32" ' + S + '/>',
    13: '<path d="M58 28a13 13 0 1 0 0 24 10 10 0 1 1 0-24z" ' + S + '/><path d="M34 52h32" ' + S + '/>',
    14: '<path d="M50 26l14 20H36z" ' + S + '/><path d="M36 54h28" ' + S + '/>'
  };

  function court(rank, suit) {
    return (COURT[rank] || '') + '<g transform="translate(50,92) scale(1.7)">' + SUIT[suit] + '</g>';
  }

  function artOf(card) {
    if (card.arcana === 'major') return '<svg viewBox="0 0 100 150">' + (MAJOR[card.num] || '') + '</svg>';
    if (card.rank > 10) return '<svg viewBox="0 0 100 150">' + court(card.rank, card.suit) + '</svg>';
    return '<svg viewBox="0 0 100 150">' + pips(card.rank, card.suit) + '</svg>';
  }

  var SB = 'fill="none" stroke="currentColor" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round"';

  /* 华丽浅紫牌背：白色卡底 + 薰衣草描金框 + 放射线 + 中央菱形四角星 + 四角叶饰 */
  var LB = '#A394DD';
  var LL = '#C9BDEF';
  var LF = '#F1ECFB';
  var SPRIG = '<g transform="translate(13.5,27) rotate(45)" fill="none" stroke="' + LB + '" stroke-width="1" stroke-linecap="round">' +
    '<path d="M0 0q7-1 11.5-6.5"/><path d="M4.2-.4q4.4-.8 7.6-4"/><path d="M2.6 1.8 5 4.4" opacity=".75"/>' +
    '<path d="M7.6 3.8 9.6 6.4" opacity=".75"/><circle cx="12.6" cy="-7.4" r="1.1" fill="' + LL + '" stroke="none"/></g>';
  var BACK = '<svg viewBox="0 0 100 172" preserveAspectRatio="xMidYMid meet">' +
    '<rect x="0" y="0" width="100" height="172" fill="#FFFFFF"/>' +
    '<rect x="6" y="6" width="88" height="160" rx="8" fill="' + LF + '" opacity=".5"/>' +
    '<rect x="6" y="6" width="88" height="160" rx="8" fill="none" stroke="' + LB + '" stroke-width="1.5"/>' +
    '<rect x="11.5" y="11.5" width="77" height="149" rx="4.5" fill="none" stroke="' + LL + '" stroke-width=".9"/>' +
    '<g stroke="' + LL + '" stroke-width=".7">' +
      '<path d="M14.5 14.5 85.5 157.5M85.5 14.5 14.5 157.5" opacity=".8"/>' +
      '<path d="M50 14.5V157.5M14.5 86h71" opacity=".45"/>' +
    '</g>' +
    '<path d="M50 50 75 86 50 122 25 86z" fill="#FFFFFF" stroke="' + LB + '" stroke-width="1.2"/>' +
    '<path d="M50 58.5 69.5 86 50 113.5 30.5 86z" fill="none" stroke="' + LL + '" stroke-width=".8"/>' +
    '<path d="M50 71.5 53.4 82.6 64.5 86 53.4 89.4 50 100.5 46.6 89.4 35.5 86 46.6 82.6z" fill="' + LB + '"/>' +
    '<circle cx="50" cy="86" r="2.5" fill="#FFFFFF" stroke="' + LB + '" stroke-width="1.1"/>' +
    '<path d="M50 19.5 51.7 24.9 57 26.5 51.7 28.1 50 33.5 48.3 28.1 43 26.5 48.3 24.9z" fill="' + LL + '"/>' +
    '<path d="M50 138.5 51.7 143.9 57 145.5 51.7 147.1 50 152.5 48.3 147.1 43 145.5 48.3 143.9z" fill="' + LL + '"/>' +
    SPRIG +
    '<g transform="translate(86.5,27) rotate(135)" fill="none" stroke="' + LB + '" stroke-width="1" stroke-linecap="round">' +
      '<path d="M0 0q7-1 11.5-6.5"/><path d="M4.2-.4q4.4-.8 7.6-4"/><path d="M2.6 1.8 5 4.4" opacity=".75"/>' +
      '<path d="M7.6 3.8 9.6 6.4" opacity=".75"/><circle cx="12.6" cy="-7.4" r="1.1" fill="' + LL + '" stroke="none"/></g>' +
    '<g transform="translate(13.5,145) rotate(-45)" fill="none" stroke="' + LB + '" stroke-width="1" stroke-linecap="round">' +
      '<path d="M0 0q7-1 11.5-6.5"/><path d="M4.2-.4q4.4-.8 7.6-4"/><path d="M2.6 1.8 5 4.4" opacity=".75"/>' +
      '<path d="M7.6 3.8 9.6 6.4" opacity=".75"/><circle cx="12.6" cy="-7.4" r="1.1" fill="' + LL + '" stroke="none"/></g>' +
    '<g transform="translate(86.5,145) rotate(-135)" fill="none" stroke="' + LB + '" stroke-width="1" stroke-linecap="round">' +
      '<path d="M0 0q7-1 11.5-6.5"/><path d="M4.2-.4q4.4-.8 7.6-4"/><path d="M2.6 1.8 5 4.4" opacity=".75"/>' +
      '<path d="M7.6 3.8 9.6 6.4" opacity=".75"/><circle cx="12.6" cy="-7.4" r="1.1" fill="' + LL + '" stroke="none"/></g>' +
    '</svg>';

  /* 缩略卡：只留番号 + 一个花色符号，避免点数在 26px 宽里糊成一片 */
  function miniHTML(card) {
    var art = (card.arcana === 'major')
      ? '<svg viewBox="0 0 100 150">' + (MAJOR[card.num] || '') + '</svg>'
      : '<svg viewBox="0 0 100 150"><g transform="translate(50,80) scale(' + (card.rank > 10 ? 1.9 : 2.2) + ')">' + SUIT[card.suit] + '</g></svg>';
    return '<div class="tarot tarot--mini" style="--cw:6">' +
      '<div class="tarot__mark">' + card.mark + '</div>' +
      '<div class="tarot__art">' + art + '</div></div>';
  }

  function backHTML(cw) {
    return '<div class="tarot tarot--back" style="--cw:' + (cw || 28) + '">' + BACK + '</div>';
  }

  function symbolHTML(card, cw) {
    return '<div class="tarot" style="--cw:' + (cw || 28) + '">' +
      '<div class="tarot__mark">' + card.mark + '</div>' +
      '<div class="tarot__art">' + artOf(card) + '</div>' +
      '<div class="tarot__name">' + card.name + '</div>' +
      '</div>';
  }

  /* 图片型卡面：韦特原版图包 / 用户自定义图共用同一套结构 */
  function imgHTML(src, card, cw, reversed) {
    return '<div class="tarot tarot--waite' + (reversed ? ' is-rev' : '') + '" style="--cw:' + (cw || 28) + '">' +
      '<img src="' + src + '" alt="' + card.name + '" loading="lazy" ' +
      'onerror="this.parentNode.classList.add(\'no-img\');this.remove()">' +
      '<div class="tarot__name">' + card.name + '</div>' +
      '</div>';
  }

  function waiteHTML(card, cw, reversed) {
    return imgHTML('assets/img/waite/' + card.id + '.jpg', card, cw, reversed);
  }

  /* 优先级：本机自定义图 > 韦特图包 > 极简符号
     opts: {cw, reversed, skin} */
  function front(card, opts) {
    opts = opts || {};
    var custom = window.CustomFace && CustomFace.url(card.id);
    if (custom) return imgHTML(custom, card, opts.cw, opts.reversed);
    return (opts.skin === 'waite') ? waiteHTML(card, opts.cw, opts.reversed) : symbolHTML(card, opts.cw, opts.reversed);
  }

  /* 一张可翻面的牌；opts.up 为真时直接显示正面 */
  function flippable(card, opts) {
    opts = opts || {};
    return '<div class="flip' + (opts.up ? ' is-up' : '') + '" data-id="' + card.id +
      '" style="--cw:' + (opts.cw || 28) + '">' +
      '<div class="flip__inner">' +
      '<div class="flip__side flip__back">' + backHTML(opts.cw) + '</div>' +
      '<div class="flip__side flip__front">' + front(card, opts) +
      (opts.reversed ? '<span class="flip__no">逆位</span>' : '') +
      '</div></div></div>';
  }

  window.Face = {
    back: backHTML,
    mini: miniHTML,
    front: front,
    flip: flippable,
    art: artOf
  };
})();
