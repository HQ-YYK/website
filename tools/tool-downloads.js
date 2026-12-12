/* 教程页底部「下载」区块：按 data-tool-id 在 /data/tools.json 里找对应工具，
   把全部下载按钮渲染出来。无下载项或找不到工具时不显示区块。
   （按钮文案与 /tools/ 卡片上的快捷按钮同款逻辑：平台名缩短。） */
(function () {
  'use strict';
  var box = document.getElementById('tool-downloads');
  if (!box) { return; }
  var toolId = box.getAttribute('data-tool-id') || '';
  if (!toolId) { return; }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function shortPlatform(p) {
    if (p === 'macOS 通用') { return 'macOS'; }
    if (p.indexOf('macOS ') === 0) { return 'macOS · ' + p.slice(6); }
    return p;
  }

  fetch('/data/tools.json?v=' + Date.now(), { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.json(); })
    .then(function (data) {
      var app = null;
      (data.sections || []).forEach(function (sec) {
        (sec.apps || []).forEach(function (a) {
          if (a.id === toolId && a.visible !== false) { app = a; }
        });
      });
      if (!app) { return; }
      var buttons = '';
      (app.files || []).forEach(function (f) {
        buttons += '<a class="btn" href="/tools/files/' + esc(f.file) + '" download>' + esc(shortPlatform(f.platform)) + ' <small>' + esc(f.sizeLabel) + '</small></a>';
      });
      if (app.ios) {
        buttons += '<a class="btn ghost" href="' + esc(app.ios.url) + '" target="_blank" rel="noopener">' + esc(app.ios.label) + '<span class="tag">' + esc(app.ios.tag) + '</span></a>';
      }
      if (app.store) {
        buttons += '<a class="btn ghost" href="' + esc(app.store.url) + '" target="_blank" rel="noopener">' + esc(app.store.label) + '<span class="tag">' + esc(app.store.tag) + '</span></a>';
      }
      if (!buttons) { return; }
      var links = '';
      if (app.links && app.links.length) {
        links = '<div class="tool-links">' + app.links.map(function (l) {
          return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
        }).join('') + '</div>';
      }
      var ver = (app.files && app.files.length) ? 'v' + app.version : app.version;
      box.innerHTML = '<section class="tool-downloads">'
        + '<h2>下载 ' + esc(app.name) + ' <span class="ver">' + esc(ver) + '</span></h2>'
        + '<div class="tool-quick">' + buttons + '</div>'
        + links
        + '<p class="dl-note">文件均为官网原版。SHA256 校验码在<a href="/tools/">常用软件</a>页面对应卡片里。</p>'
        + '</section>';
    })
    .catch(function () { /* 取不到数据就不显示下载区块，教程本身不受影响 */ });
})();
