/* ==========================================================
   全站共享组件 · 导航栏 + 宇宙风背景（唯一来源）
   ──────────────────────────────────────────────────────────
   全站的顶栏导航和宇宙风背景只在这里定义，不再每个页面各写一份。
   用法（新页面照抄这两行就行）：
     ① 在 <head> 里加：
        <script src="/assets/js/site-chrome.js?v=20261125-3" defer></script>
     ② 在页面宽度容器（.wrap / .container）里放占位元素：
        <div id="site-topbar" data-route="主页"></div>
   data-route：主页 / 博客 / 工具 / 站点管理 / 教程 / 作品详情
     （顶栏品牌显示 HQYYK · 路由名；当前页的链接自动高亮。
      教程归工具、作品详情归主页，就近高亮。）
   data-bg="off"：只注入顶栏，不注入背景
     （01 暗房详情页专用，那页背景保持暗房橙色不动）。
   data-extra="logout"：顶栏末尾追加一个「退出」pill
     （管理后台专用，退出登录的口子不能丢）。
   背景层（星空 Canvas + 3 团星云 + 3 颗尘 + 行星）与主页 v3
   原来的一模一样，星空 JS 也是主页原版照搬。
   注意：改了这个文件，记得把各页引用里的 ?v= 往后改
   （服务器给 JS 发 90 天缓存，不带版本号浏览器拿不到新的）。
   ========================================================== */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- 1. 背景层：星空 Canvas + 星云 + 尘 + 行星 ---------- */
  function injectBackground() {
    if (document.getElementById('stars')) { return; } /* 已注入过，不重复 */
    var html = ''
      + '<canvas id="stars" aria-hidden="true"></canvas>'
      + '<div class="nebula n1"></div><div class="nebula n2"></div><div class="nebula n3"></div>'
      + '<div class="mote m1"></div><div class="mote m2"></div><div class="mote m3"></div>'
      + '<div class="planet" aria-hidden="true"><div class="ball"></div><div class="ring"></div></div>';
    document.body.insertAdjacentHTML('afterbegin', html);
  }

  /* ---------- 2. 星空 Canvas：闪烁星星 + 偶发流星（主页原版照搬） ---------- */
  function initStars() {
    var canvas = document.getElementById('stars');
    if (!canvas || !canvas.getContext) { return; }
    var ctx = canvas.getContext('2d');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var stars = [];
    var meteors = [];
    var W, H;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      var n = Math.min(220, Math.floor(W * H / 9000));
      stars = [];
      for (var i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.3 + 0.3,
          base: Math.random() * 0.5 + 0.25,
          speed: Math.random() * 0.9 + 0.3,
          phase: Math.random() * Math.PI * 2
        });
      }
      draw(0);
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var a = s.base + Math.sin(t / 1000 * s.speed + s.phase) * 0.3;
        ctx.globalAlpha = Math.max(0.05, Math.min(1, a));
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (var j = meteors.length - 1; j >= 0; j--) {
        var m = meteors[j];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 1;
        if (m.life <= 0) { meteors.splice(j, 1); continue; }
        var grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 12, m.y - m.vy * 12);
        grad.addColorStop(0, 'rgba(255,255,255,' + (0.9 * m.life / 40) + ')');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 12, m.y - m.vy * 12);
        ctx.stroke();
      }
    }

    function loop(t) {
      draw(t);
      if (!reduce && Math.random() < 0.004 && meteors.length < 2) {
        meteors.push({
          x: Math.random() * W * 0.7 + W * 0.15,
          y: Math.random() * H * 0.25,
          vx: 7 + Math.random() * 4,
          vy: 3 + Math.random() * 2,
          life: 40
        });
      }
      requestAnimationFrame(loop);
    }

    window.addEventListener('resize', resize);
    resize();
    if (!reduce) requestAnimationFrame(loop);
  }

  /* ---------- 3. 顶栏导航：品牌 HQYYK · 路由名 + 五个链接 ---------- */
  function injectTopbar(slot) {
    if (!slot || slot.querySelector('.topbar')) { return; } /* 没有占位或已注入过，不重复 */
    var route = slot.getAttribute('data-route') || '主页';
    /* 教程归工具、作品详情归主页：顶栏里没有这两项，高亮就近的归属 */
    var activeMap = { '教程': '工具', '作品详情': '主页' };
    var active = activeMap[route] || route;
    var links = [
      { route: '主页', href: '/', label: '主页' },
      { route: '博客', href: '/blog/', label: '博客' },
      { route: '工具', href: '/tools/', label: '工具' },
      { route: '', href: 'https://github.com/HQ-YYK', label: 'GitHub ↗', cls: 'pill', blank: true }
    ];
    var nav = '';
    links.forEach(function (l) {
      var cls = [];
      if (l.cls) { cls.push(l.cls); }
      if (l.route && l.route === active) { cls.push('active'); }
      /* 三个普通链接窄屏隐藏（只留品牌 + 两个 pill），见 site.css 的媒体查询 */
      if (!l.cls) { cls.push('hide-mobile'); }
      var attrs = ' href="' + l.href + '"'
        + (cls.length ? ' class="' + cls.join(' ') + '"' : '')
        + (l.blank ? ' target="_blank" rel="noopener noreferrer"' : '');
      nav += '<a' + attrs + '>' + l.label + '</a>';
    });
    if (slot.getAttribute('data-extra') === 'logout') {
      nav += '<a class="pill" href="/admin/logout.php">退出</a>';
    }
    slot.innerHTML = '<header class="topbar">'
      + '<a class="brand" href="/">HQYYK<span>·</span> ' + esc(route) + '</a>'
      + '<nav class="topnav">' + nav + '</nav>'
      + '</header>';
  }

  /* ---------- 入口 ---------- */
  var slot = document.getElementById('site-topbar');
  var bgOff = slot && slot.getAttribute('data-bg') === 'off';
  if (!bgOff) {
    injectBackground();
    initStars();
  }
  injectTopbar(slot);
})();
