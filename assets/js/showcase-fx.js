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
