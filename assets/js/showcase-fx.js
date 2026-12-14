/* ==========================================================
   全站作品广告级动效引擎 · showcase-fx.js
   滚动入场 + 鼠标聚光灯 + 3D 视差倾斜 + 数字滚动计数
   ========================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hoverFine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. 滚动入场 */
  var reveals = document.querySelectorAll('.fx-reveal');
  if (reveals.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* 2. 数字滚动计数 (.fx-count[data-to]) */
  var counters = document.querySelectorAll('.fx-count[data-to]');
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-to') || '0');
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var decimals = (el.getAttribute('data-to') || '').indexOf('.') >= 0 ? 1 : 0;
    if (reduce) {
      el.textContent = prefix + target.toFixed(decimals) + suffix;
      return;
    }
    var dur = 950;
    var t0 = performance.now();
    function tick(now) {
      var p = Math.min(1, (now - t0) / dur);
      var k = 1 - Math.pow(1 - p, 3);
      var v = target * k;
      el.textContent = prefix + (decimals ? v.toFixed(decimals) : Math.round(v)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if (counters.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      counters.forEach(animateCount);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            animateCount(en.target);
            cio.unobserve(en.target);
          }
        });
      }, { threshold: 0.25 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* 3. 鼠标聚光灯 (.fx-spot) */
  if (hoverFine && !reduce) {
    document.querySelectorAll('.fx-spot').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    /* 4. 3D 视差舞台 (.fx-tilt) */
    document.querySelectorAll('.fx-tilt').forEach(function (el) {
      var maxTilt = parseFloat(el.getAttribute('data-tilt') || '7');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        var ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        el.style.transform = 'rotateX(' + (-ny * maxTilt).toFixed(2) + 'deg) rotateY(' + (nx * maxTilt).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    });
  }
})();

/* ==========================================================
   5. 点击放大灯箱（自动接管所有卡片图、SVG 示意图、预览图与导览图）
   ========================================================== */
(function () {
  'use strict';

  var targets = document.querySelectorAll('.spot-visual, .cmp-visual, .preview-frame, .tour-media');
  if (!targets.length) return;

  var lb = document.createElement('div');
  lb.className = 'fx-lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', '查看大图');
  lb.innerHTML = ''
    + '<button class="fx-lb-close" type="button" aria-label="关闭大图">×</button>'
    + '<div class="fx-lb-stage"></div>'
    + '<p class="fx-lb-caption"></p>';
  document.body.appendChild(lb);

  var stage = lb.querySelector('.fx-lb-stage');
  var caption = lb.querySelector('.fx-lb-caption');
  var closeBtn = lb.querySelector('.fx-lb-close');

  function closeLb() {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function openLb(el) {
    stage.innerHTML = '';
    var img = el.querySelector('img');
    var svg = el.querySelector('svg');
    var titleText = '';
    var card = el.closest('article, .hero-window, .tour-stage');
    if (card) {
      var h = card.querySelector('h3, h2, .win-title');
      if (h) titleText = h.textContent.trim();
    }
    if (img) {
      var bigImg = document.createElement('img');
      bigImg.src = img.currentSrc || img.src;
      bigImg.alt = img.alt || titleText || '高清大图';
      stage.appendChild(bigImg);
      caption.textContent = (img.alt || titleText || '点击空白处或按 Esc 关闭') + ' · 按 Esc 关闭';
    } else if (svg) {
      var clone = svg.cloneNode(true);
      clone.removeAttribute('width');
      clone.removeAttribute('height');
      stage.appendChild(clone);
      caption.textContent = (titleText ? titleText + ' · ' : '') + '矢量高清放大视图 · 按 Esc 关闭';
    } else {
      return;
    }
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  targets.forEach(function (el) {
    el.classList.add('fx-zoomable');
    el.setAttribute('tabindex', '0');
    el.setAttribute('title', '点击放大查看');
    el.addEventListener('click', function () { openLb(el); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLb(el);
      }
    });
  });

  closeBtn.addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) {
    if (e.target === lb) closeLb();
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lb.classList.contains('is-open')) closeLb();
  });
})();
