/* 图形系统：全站只有线性图标，24x24，线宽 1.5，无填充无渐变 */
(function () {
  var P = {
    home: '<path d="M4 10.6 12 4l8 6.6V19a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19z"/>',
    user: '<circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20.2c0-4.1 3.3-6.2 7.2-6.2s7.2 2.1 7.2 6.2"/>',
    bookmark: '<path d="M7 4.2h10a.8.8 0 0 1 .8.8v15l-5.8-3.9L6.2 20V5a.8.8 0 0 1 .8-.8z"/>',
    chevron: '<path d="M10 5.5 16.5 12 10 18.5"/>',
    back: '<path d="M14 5.5 7.5 12 14 18.5"/>',
    plus: '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
    close: '<path d="M6.4 6.4l11.2 11.2M17.6 6.4 6.4 17.6"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20 20"/>',
    trash: '<path d="M4.8 7h14.4M9.4 7V4.6h5.2V7M7 7l.9 12.4h8.2L17 7"/>',
    copy: '<rect x="9" y="9" width="10" height="10" rx="1.2"/><path d="M5 14.6V5.2A1.2 1.2 0 0 1 6.2 4h9.4"/>',
    download: '<path d="M12 4v10.6M8 11l4 4 4-4M4.8 19.2h14.4"/>',
    upload: '<path d="M12 19.2V8.6M8 12.6l4-4 4 4M4.8 4.8h14.4"/>',
    free: '<rect x="3.4" y="7" width="9" height="10" rx="1" transform="rotate(-8 7.9 12)"/><rect x="9" y="5" width="9" height="10" rx="1" transform="rotate(6 13.5 10)"/>',
    single: '<rect x="8.4" y="3.6" width="7.2" height="16.8" rx="1"/>',
    triple: '<path d="M5.2 5.4h4.6v13.2H5.2zM9.8 4h4.4v16H9.8zM14.2 5.4h4.6v13.2h-4.6z"/>',
    triad: '<circle cx="12" cy="5" r="2"/><circle cx="5.6" cy="18" r="2"/><circle cx="18.4" cy="18" r="2"/><path d="M10.4 6.6 7 16.2M13.6 6.6 17 16.2M7.6 18h8.8"/>',
    fork: '<path d="M12 20.2v-7.4M12 12.8 6.6 5M12 12.8 17.4 5"/>',
    grid: '<rect x="4" y="4" width="6.4" height="6.4" rx="1"/><rect x="13.6" y="4" width="6.4" height="6.4" rx="1"/><rect x="4" y="13.6" width="6.4" height="6.4" rx="1"/><rect x="13.6" y="13.6" width="6.4" height="6.4" rx="1"/>',
    book: '<path d="M5 5.4A1.4 1.4 0 0 1 6.4 4H19v16H6.4A1.4 1.4 0 0 0 5 21.4z"/><path d="M5 18.6V5.4"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 4v2.2M12 17.8V20M4 12h2.2M17.8 12H20M6.4 6.4l1.6 1.6M16 16l1.6 1.6M17.6 6.4 16 8M8 16l-1.6 1.6"/>',
    moon: '<path d="M15.8 4.2a8.6 8.6 0 1 0 0 15.6 7 7 0 0 1 0-15.6z"/>',
    refresh: '<path d="M19.4 12a7.4 7.4 0 1 1-2.2-5.2M19.4 4.4v4.2h-4.2"/>',
    check: '<path d="M5 12.6 9.4 17 19 7.2"/>',
    star: '<path d="M12 4.4l2.1 5.1 5.5.4-4.2 3.6 1.3 5.4L12 16l-4.7 2.9 1.3-5.4L4.4 9.9l5.5-.4z"/>',
    sparkle: '<path d="M12 4.5v4M12 15.5v4M4.5 12h4M15.5 12h4M7.2 7.2l2.3 2.3M14.5 14.5l2.3 2.3M16.8 7.2l-2.3 2.3M9.5 14.5l-2.3 2.3"/>',
    edit: '<path d="M5 19h3.6L19 8.6 15.4 5 5 15.4z"/><path d="M13.6 6.8 17.2 10.4"/>',
    hand: '<path d="M9 11V5.6a1.4 1.4 0 0 1 2.8 0V11m0 0V4.4a1.4 1.4 0 0 1 2.8 0V11m0 0V6a1.4 1.4 0 0 1 2.8 0v7.4c0 3.6-2.2 7-6 7-3.4 0-5.4-2-6.4-4.4L4.4 13a1.4 1.4 0 0 1 2.4-1.4L9 14.6"/>',
    clock: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.4V12l3.4 2.2"/>',
    moonstar: '<path d="M14.8 5.2a7.8 7.8 0 1 0 0 13.6 6.4 6.4 0 0 1 0-13.6z"/><path d="M18.4 4.4v3M16.9 5.9h3M19.6 11.4v2.4M18.4 12.6h2.4"/>',
    layer: '<path d="M12 4 20.4 8.6 12 13.2 3.6 8.6z"/><path d="M4.6 12.6 12 16.8l7.4-4.2M4.6 16.4 12 20.6l7.4-4.2"/>',
    cards: '<rect x="3.6" y="5.6" width="8.2" height="12.8" rx="1.2" transform="rotate(-8 7.7 12)"/><rect x="12.2" y="5.6" width="8.2" height="12.8" rx="1.2" transform="rotate(8 16.3 12)"/>',
    eye: '<path d="M2.6 12S6 5.8 12 5.8 21.4 12 21.4 12 18 18.2 12 18.2 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.8"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.4 6.1A9.9 9.9 0 0 1 12 5.8c6 0 9.4 6.2 9.4 6.2a17 17 0 0 1-2.6 3.3M6.3 8.7A16.6 16.6 0 0 0 2.6 12s3.4 6.2 9.4 6.2a9.6 9.6 0 0 0 3.6-.7"/><path d="M9.9 9.9a2.9 2.9 0 0 0 4.2 4.2"/>'
  };

  function svg(name, size) {
    var d = P[name];
    if (!d) return '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
      'stroke-linecap="round" stroke-linejoin="round"' +
      (size ? ' width="' + size + '" height="' + size + '"' : '') + '>' + d + '</svg>';
  }

  window.ICON = P;
  window.icon = svg;
})();
