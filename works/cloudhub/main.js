/* ==========================================================
   cloudhub 详情页 · main.js
   集中配置：外链（改这里就能换链接地址）
   ========================================================== */
var CONFIG = {
  links: {
    github: 'https://github.com/HQ-YYK',
    cloudhubDemo: 'https://cloudhub.hqyyk.loc.cc/',
    cloudhubRepo: 'https://github.com/HQ-YYK/cloudhub'
  }
};

(function () {
  'use strict';

  /* ---- 1. 外链配置：把 data-link 指向的地址填进 <a> 标签；
     地址留空时自动回退到 GitHub 主页 ---- */
  var els = document.querySelectorAll('[data-link]');
  for (var i = 0; i < els.length; i++) {
    var key = els[i].getAttribute('data-link');
    var url = CONFIG.links[key] || CONFIG.links.github;
    els[i].setAttribute('href', url);
  }

  /* ---- 2. 星空 Canvas：已删，改走全站共享组件（/assets/js/site-chrome.js）
     组件注入 #stars 并初始化；这里再跑一遍会和组件抢同一块画布。 ---- */

  /* ---- 3. 滚动入场：.reveal 元素进入视口时淡入上浮；
     不支持 IntersectionObserver 时直接全部显示 ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      for (var e = 0; e < entries.length; e++) {
        if (entries[e].isIntersecting) {
          entries[e].target.classList.add('is-in');
          io.unobserve(entries[e].target);
        }
      }
    }, { threshold: 0.12 });
    for (var r = 0; r < revealEls.length; r++) io.observe(revealEls[r]);
  } else {
    for (var r2 = 0; r2 < revealEls.length; r2++) revealEls[r2].classList.add('is-in');
  }
})();
