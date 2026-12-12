/* ==========================================================
   HQYYK / WORKS · main.js
   集中配置：所有外链与文案常量
   ========================================================== */
const CONFIG = {
  links: {
    github: 'https://github.com/HQ-YYK',
    // 仓库地址留空时，按钮自动回退至 GitHub 主页
    landscapeRepo: '',
    ragRepo: '',
    cloudhubDemo: 'https://cloudhub.hqyyk.loc.cc/',
    cloudhubRepo: 'https://github.com/HQ-YYK/cloudhub',
    pr90: 'https://github.com/Maoyangui/m-ui/pull/90',
    pr91: 'https://github.com/Maoyangui/m-ui/pull/91'
  },
  text: {
    prStatus: 'Open · 待合并',
    hintIdle: '在画面上涂抹以创建掩膜',
    hintMasked: '掩膜已就绪，点击执行重绘',
    hintEmpty: '请先涂抹掩膜区域',
    hintRendering: '局部重绘中…',
    hintDone: '羽化回贴完成 · 按住对比原图',
    hintDemo: '示范流程运行中…',
    hintCompare: '原图对比中',
    statusIdle: 'IDLE',
    statusMasked: 'MASKED',
    statusRendering: 'INPAINT',
    statusDone: 'COMPOSITED',
    statusCompare: 'ORIGINAL',
    feather: '18PX'
  },
  motion: {
    damping: 0.08,
    tiltX: 10,
    tiltY: 14,
    collapseMs: 700,
    base: { rx: 20, ry: -24, rz: 4 }
  }
};

(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);
  const flatMQ = window.matchMedia('(max-width: 768px), (hover: none), (prefers-reduced-motion: reduce)');
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  function onMQChange(mq, fn) {
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', fn);
    else if (typeof mq.addListener === 'function') mq.addListener(fn);
  }

  /* ---------- 外链与文案注入 ---------- */
  function applyConfig() {
    $$('[data-link]').forEach((el) => {
      const key = el.getAttribute('data-link');
      const url = CONFIG.links[key] || CONFIG.links.github;
      el.setAttribute('href', url);
      if (!CONFIG.links[key]) el.setAttribute('title', '仓库地址未配置，当前指向 GitHub 主页');
    });
    $$('[data-text]').forEach((el) => {
      const key = el.getAttribute('data-text');
      if (CONFIG.text[key]) el.textContent = CONFIG.text[key];
    });
  }

  /* ==========================================================
     程序化景观绘制（首屏与工作台共用）
     variant: 'base' 夏日原图 / 'alt' 秋暮重绘
     ========================================================== */
  function polygon(ctx, w, h, pts) {
    ctx.beginPath();
    pts.forEach((p, i) => {
      const x = p[0] * w;
      const y = p[1] * h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
  }

  function drawTree(ctx, w, h, x, baseY, size, color, trunk) {
    const cx = x * w;
    const by = baseY * h;
    const th = size * h;
    const tw = th * 0.42;
    ctx.fillStyle = trunk;
    ctx.fillRect(cx - tw * 0.06, by - th * 0.18, tw * 0.12, th * 0.18);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, by - th);
    ctx.lineTo(cx + tw / 2, by - th * 0.16);
    ctx.lineTo(cx - tw / 2, by - th * 0.16);
    ctx.closePath();
    ctx.fill();
  }

  function drawUpper(ctx, w, h, alt) {
    const HZ = h * 0.62;

    const sky = ctx.createLinearGradient(0, 0, 0, HZ);
    if (alt) {
      sky.addColorStop(0, '#24183A');
      sky.addColorStop(0.55, '#9A4468');
      sky.addColorStop(1, '#F2A766');
    } else {
      sky.addColorStop(0, '#1C3A66');
      sky.addColorStop(0.55, '#6A9FD4');
      sky.addColorStop(1, '#CFE0EC');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, HZ);

    const sx = w * 0.22;
    const sy = alt ? h * 0.40 : h * 0.20;
    const sr = w * 0.045;
    const glow = ctx.createRadialGradient(sx, sy, sr * 0.4, sx, sy, sr * 5);
    glow.addColorStop(0, alt ? 'rgba(255,190,120,0.55)' : 'rgba(255,248,214,0.55)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, HZ);
    ctx.fillStyle = alt ? '#FFC08A' : '#FFF6D2';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = alt ? '#5B3A5E' : '#4B6B8E';
    polygon(ctx, w, h, [[0, 0.46], [0.12, 0.34], [0.24, 0.42], [0.36, 0.28], [0.5, 0.40], [0.62, 0.31], [0.78, 0.43], [0.9, 0.33], [1, 0.40], [1, 0.62], [0, 0.62]]);

    ctx.fillStyle = alt ? '#5C3427' : '#2F4B3B';
    polygon(ctx, w, h, [[0, 0.52], [0.18, 0.45], [0.34, 0.53], [0.52, 0.47], [0.7, 0.55], [0.86, 0.48], [1, 0.53], [1, 0.62], [0, 0.62]]);

    ctx.fillStyle = alt ? '#6E4A24' : '#3E5B33';
    ctx.fillRect(0, h * 0.575, w, h * 0.045);

    if (alt) {
      ctx.fillStyle = '#1F2B3A';
      ctx.fillRect(w * 0.672, h * 0.30, w * 0.056, h * 0.30);
      ctx.fillStyle = '#2A3A4E';
      ctx.fillRect(w * 0.645, h * 0.48, w * 0.03, h * 0.12);
      ctx.fillRect(w * 0.725, h * 0.45, w * 0.032, h * 0.15);
      ctx.strokeStyle = '#3A4A5E';
      ctx.lineWidth = Math.max(1, w * 0.002);
      ctx.beginPath();
      ctx.moveTo(w * 0.70, h * 0.30);
      ctx.lineTo(w * 0.70, h * 0.25);
      ctx.stroke();
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 3; c++) {
          const lit = ((r * 7 + c * 3) % 5) !== 0;
          ctx.fillStyle = lit ? '#FFCF7A' : '#33435A';
          ctx.fillRect(w * (0.678 + c * 0.016), h * (0.315 + r * 0.03), w * 0.009, h * 0.014);
        }
      }
    } else {
      ctx.fillStyle = '#D8D3C6';
      ctx.fillRect(w * 0.645, h * 0.47, w * 0.11, h * 0.13);
      ctx.fillStyle = '#8A3B2E';
      ctx.beginPath();
      ctx.moveTo(w * 0.635, h * 0.47);
      ctx.lineTo(w * 0.70, h * 0.39);
      ctx.lineTo(w * 0.765, h * 0.47);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3A4A5A';
      ctx.fillRect(w * 0.658, h * 0.495, w * 0.022, h * 0.035);
      ctx.fillRect(w * 0.72, h * 0.495, w * 0.022, h * 0.035);
      ctx.fillStyle = '#5A4436';
      ctx.fillRect(w * 0.692, h * 0.535, w * 0.018, h * 0.065);
    }

    const leaf = alt ? ['#D9822B', '#B5481F', '#E8A040'] : ['#24543A', '#2F6A44', '#1D4630'];
    const trunk = alt ? '#3A2418' : '#2A2018';
    const trees = [
      [0.06, 0.12], [0.11, 0.09], [0.16, 0.11], [0.42, 0.08], [0.47, 0.11],
      [0.6, 0.10], [0.79, 0.11], [0.84, 0.08], [0.9, 0.12], [0.95, 0.09]
    ];
    trees.forEach((t, i) => drawTree(ctx, w, h, t[0], 0.605, t[1], leaf[i % 3], trunk));
  }

  function drawScene(ctx, w, h, variant) {
    const alt = variant === 'alt';
    const HZ = h * 0.62;
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    drawUpper(ctx, w, h, alt);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, HZ, w, h - HZ);
    ctx.clip();
    ctx.translate(0, 2 * HZ);
    ctx.scale(1, -1);
    drawUpper(ctx, w, h, alt);
    ctx.restore();

    const water = ctx.createLinearGradient(0, HZ, 0, h);
    if (alt) {
      water.addColorStop(0, 'rgba(46,18,40,0.42)');
      water.addColorStop(1, 'rgba(14,8,20,0.86)');
    } else {
      water.addColorStop(0, 'rgba(16,48,82,0.38)');
      water.addColorStop(1, 'rgba(6,18,32,0.86)');
    }
    ctx.fillStyle = water;
    ctx.fillRect(0, HZ, w, h - HZ);

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = Math.max(1, h * 0.002);
    for (let i = 0; i < 16; i++) {
      const y = HZ + (h - HZ) * Math.pow((i + 1) / 17, 1.5);
      const x = ((i * 137) % 100) / 100 * w * 0.8;
      const len = w * (0.08 + ((i * 53) % 10) / 60);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, HZ - 1, w, 2);
    ctx.restore();
  }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  /* ==========================================================
     区块 1：3D 空间图层解构台
     ========================================================== */
  function initHero() {
    const hero = $('#top');
    const stack = $('#layerStack');
    if (!hero || !stack) return;

    const baseCv = $('#heroBase');
    const compCv = $('#heroComposite');
    drawScene(baseCv.getContext('2d'), baseCv.width, baseCv.height, 'base');
    drawScene(compCv.getContext('2d'), compCv.width, compCv.height, 'alt');

    const layers = $$('.layer', stack);
    const btns = $$('.layer-btn');
    const tabs = $$('.m-tab');
    const toggle = $('#mergeToggle');

    const state = {
      pinned: null,
      hover: null,
      collapsed: false,
      enabled: false,
      visible: true,
      raf: 0,
      cur: { x: 0, y: 0 },
      target: { x: 0, y: 0 },
      base: { rx: CONFIG.motion.base.rx, ry: CONFIG.motion.base.ry, rz: CONFIG.motion.base.rz },
      tween: null
    };

    function applyFocus() {
      const idx = state.hover !== null ? state.hover : state.pinned;
      const focusOn = idx !== null && !state.collapsed;
      layers.forEach((l, i) => l.classList.toggle('is-active', focusOn && idx === i));
      stack.classList.toggle('has-focus', focusOn);
      btns.forEach((b, i) => {
        const on = state.pinned === i;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    function setView(i) {
      stack.setAttribute('data-view', String(i));
      tabs.forEach((t, k) => {
        const on = k === i;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }

    function startTween(to) {
      state.tween = {
        from: { rx: state.base.rx, ry: state.base.ry, rz: state.base.rz },
        to: to,
        start: performance.now(),
        dur: CONFIG.motion.collapseMs
      };
      ensureLoop();
    }

    function setCollapsed(v) {
      state.collapsed = v;
      stack.classList.toggle('is-collapsed', v);
      toggle.setAttribute('data-state', v ? 'merged' : 'exploded');
      toggle.setAttribute('aria-pressed', v ? 'true' : 'false');
      if (v) {
        state.hover = null;
        state.pinned = null;
        state.target.x = 0;
        state.target.y = 0;
      }
      applyFocus();
      if (state.enabled) {
        startTween(v ? { rx: 0, ry: 0, rz: 0 } : { rx: CONFIG.motion.base.rx, ry: CONFIG.motion.base.ry, rz: CONFIG.motion.base.rz });
      }
    }

    btns.forEach((b, i) => {
      b.addEventListener('click', () => {
        if (flatMQ.matches) {
          state.pinned = i;
          setView(i);
          applyFocus();
          return;
        }
        if (state.collapsed) setCollapsed(false);
        state.pinned = state.pinned === i ? null : i;
        applyFocus();
      });
      b.addEventListener('mouseenter', () => {
        if (flatMQ.matches || state.collapsed) return;
        state.hover = i;
        applyFocus();
      });
      b.addEventListener('mouseleave', () => {
        state.hover = null;
        applyFocus();
      });
    });

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => {
        state.pinned = i;
        setView(i);
        applyFocus();
      });
    });

    toggle.addEventListener('click', () => setCollapsed(!state.collapsed));

    function onMove(e) {
      if (state.collapsed) return;
      const r = hero.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      const cx = Math.max(-1, Math.min(1, nx));
      const cy = Math.max(-1, Math.min(1, ny));
      state.target.x = -cy * CONFIG.motion.tiltX;
      state.target.y = cx * CONFIG.motion.tiltY;
      ensureLoop();
    }

    function onLeave() {
      state.target.x = 0;
      state.target.y = 0;
      ensureLoop();
    }

    function frame(now) {
      state.raf = 0;
      if (!state.enabled) return;

      if (state.tween) {
        const tw = state.tween;
        const p = Math.min(1, (now - tw.start) / tw.dur);
        const k = easeOut(p);
        state.base.rx = tw.from.rx + (tw.to.rx - tw.from.rx) * k;
        state.base.ry = tw.from.ry + (tw.to.ry - tw.from.ry) * k;
        state.base.rz = tw.from.rz + (tw.to.rz - tw.from.rz) * k;
        if (p >= 1) state.tween = null;
      }

      const d = CONFIG.motion.damping;
      state.cur.x += (state.target.x - state.cur.x) * d;
      state.cur.y += (state.target.y - state.cur.y) * d;

      const rx = state.base.rx + state.cur.x;
      const ry = state.base.ry + state.cur.y;
      const rz = state.base.rz;
      stack.style.transform = 'rotateX(' + rx.toFixed(3) + 'deg) rotateY(' + ry.toFixed(3) + 'deg) rotateZ(' + rz.toFixed(3) + 'deg)';

      const settling = Math.abs(state.target.x - state.cur.x) > 0.01 || Math.abs(state.target.y - state.cur.y) > 0.01;
      if ((settling || state.tween) && state.visible) {
        state.raf = requestAnimationFrame(frame);
      }
    }

    function ensureLoop() {
      if (!state.enabled || !state.visible || state.raf) return;
      state.raf = requestAnimationFrame(frame);
    }

    function enable3D() {
      if (state.enabled) return;
      state.enabled = true;
      const b = state.collapsed ? { rx: 0, ry: 0, rz: 0 } : CONFIG.motion.base;
      state.base.rx = b.rx;
      state.base.ry = b.ry;
      state.base.rz = b.rz;
      state.cur.x = 0;
      state.cur.y = 0;
      state.target.x = 0;
      state.target.y = 0;
      hero.addEventListener('pointermove', onMove);
      hero.addEventListener('pointerleave', onLeave);
      ensureLoop();
    }

    function disable3D() {
      state.enabled = false;
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
      state.tween = null;
      stack.style.transform = '';
      state.hover = null;
      setView(state.pinned !== null ? state.pinned : 3);
      applyFocus();
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          state.visible = en.isIntersecting;
          if (state.visible) ensureLoop();
        });
      }, { threshold: 0 });
      io.observe(hero);
    }

    function syncMode() {
      if (flatMQ.matches) disable3D();
      else enable3D();
    }
    onMQChange(flatMQ, syncMode);
    setView(3);
    applyFocus();
    syncMode();
  }

  /* ==========================================================
     区块 2 · 作品 01：Canvas 局部重绘工作台
     ========================================================== */
  function initWorkbench() {
    const canvas = $('#wbCanvas');
    if (!canvas) return;
    const W = 1280;
    const H = 800;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const wrap = $('#wbWrap');
    const scan = $('#wbScan');
    const cursor = $('#wbCursor');
    const hint = $('#wbHint');
    const range = $('#wbBrushRange');
    const brushVal = $('#wbBrushVal');
    const btnRun = $('#wbRun');
    const btnCompare = $('#wbCompare');
    const btnDemo = $('#wbDemo');
    const btnReset = $('#wbReset');
    const roBrush = $('#roBrush');
    const roMask = $('#roMask');
    const roFeather = $('#roFeather');
    const roStatus = $('#roStatus');
    const steps = $$('.wb-steps .step');

    const base = makeCanvas(W, H);
    drawScene(base.getContext('2d'), W, H, 'base');
    const alt = makeCanvas(W, H);
    drawScene(alt.getContext('2d'), W, H, 'alt');

    const curBase = makeCanvas(W, H);
    const cbx = curBase.getContext('2d');
    cbx.drawImage(base, 0, 0);

    const mask = makeCanvas(W, H);
    const mctx = mask.getContext('2d');
    const tint = makeCanvas(W, H);
    const tctx = tint.getContext('2d');
    const patch = makeCanvas(W, H);
    const pctx = patch.getContext('2d');
    const feather = makeCanvas(W, H);
    const fctx = feather.getContext('2d');
    const fSmall = makeCanvas(Math.round(W / 12), Math.round(H / 12));
    const fMid = makeCanvas(Math.round(W / 4), Math.round(H / 4));
    const probe = makeCanvas(160, 100);
    const probeCtx = probe.getContext('2d', { willReadFrequently: true }) || probe.getContext('2d');

    const st = {
      brush: Number(range.value),
      drawing: false,
      last: null,
      pointerId: null,
      hasMask: false,
      coverage: 0,
      phase: 'idle',
      busy: false,
      comparing: false,
      queued: false,
      mix: null
    };

    roFeather.textContent = CONFIG.text.feather;

    function setHint(text, warn) {
      hint.textContent = text;
      hint.classList.toggle('is-warn', !!warn);
    }

    function setStatus(text, live) {
      roStatus.textContent = text;
      roStatus.classList.toggle('is-live', !!live);
    }

    function setSteps(n) {
      steps.forEach((s) => {
        const k = Number(s.getAttribute('data-step'));
        s.classList.toggle('is-on', k <= n);
      });
    }

    function setBusy(v) {
      st.busy = v;
      [btnRun, btnCompare, btnDemo, btnReset, range].forEach((el) => { el.disabled = v; });
    }

    function buildTint() {
      tctx.globalCompositeOperation = 'source-over';
      tctx.clearRect(0, 0, W, H);
      tctx.fillStyle = 'rgba(255,107,53,0.55)';
      tctx.fillRect(0, 0, W, H);
      tctx.globalCompositeOperation = 'destination-in';
      tctx.drawImage(mask, 0, 0);
      tctx.globalCompositeOperation = 'source-over';
    }

    function render() {
      st.queued = false;
      ctx.clearRect(0, 0, W, H);
      if (st.comparing) {
        ctx.drawImage(base, 0, 0);
        return;
      }
      ctx.drawImage(curBase, 0, 0);
      if (st.mix !== null) {
        ctx.globalAlpha = st.mix;
        ctx.drawImage(patch, 0, 0);
        ctx.globalAlpha = Math.max(0, 1 - st.mix);
        ctx.drawImage(tint, 0, 0);
        ctx.globalAlpha = 1;
        return;
      }
      if (st.hasMask) {
        buildTint();
        ctx.drawImage(tint, 0, 0);
      }
    }

    function requestRender() {
      if (st.queued) return;
      st.queued = true;
      requestAnimationFrame(render);
    }

    function measureCoverage() {
      probeCtx.clearRect(0, 0, 160, 100);
      probeCtx.drawImage(mask, 0, 0, 160, 100);
      const data = probeCtx.getImageData(0, 0, 160, 100).data;
      let n = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 20) n++;
      st.coverage = n / (160 * 100);
      st.hasMask = n > 0;
      roMask.textContent = (st.coverage * 100).toFixed(1) + '%';
    }

    function scaleFactor() {
      const r = canvas.getBoundingClientRect();
      return r.width > 0 ? W / r.width : 1;
    }

    function toLocal(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * W,
        y: ((e.clientY - r.top) / r.height) * H
      };
    }

    function strokeSeg(a, b, width) {
      mctx.strokeStyle = '#FFFFFF';
      mctx.fillStyle = '#FFFFFF';
      mctx.lineCap = 'round';
      mctx.lineJoin = 'round';
      mctx.lineWidth = width;
      mctx.beginPath();
      mctx.moveTo(a.x, a.y);
      mctx.lineTo(b.x, b.y);
      mctx.stroke();
    }

    function dot(p, width) {
      mctx.fillStyle = '#FFFFFF';
      mctx.beginPath();
      mctx.arc(p.x, p.y, width / 2, 0, Math.PI * 2);
      mctx.fill();
    }

    function beginNewMaskIfDone() {
      if (st.phase === 'done') {
        cbx.clearRect(0, 0, W, H);
        cbx.drawImage(canvas, 0, 0);
        mctx.clearRect(0, 0, W, H);
        st.hasMask = false;
        st.phase = 'idle';
        setSteps(0);
      }
    }

    function markMasked() {
      measureCoverage();
      if (st.hasMask) {
        st.phase = 'masked';
        setSteps(1);
        setHint(CONFIG.text.hintMasked);
        setStatus(CONFIG.text.statusMasked);
      }
    }

    function moveCursor(e) {
      if (e.pointerType !== 'mouse') return;
      const r = wrap.getBoundingClientRect();
      cursor.style.left = (e.clientX - r.left) + 'px';
      cursor.style.top = (e.clientY - r.top) + 'px';
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (st.busy || st.comparing) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      beginNewMaskIfDone();
      st.drawing = true;
      st.pointerId = e.pointerId;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 指针捕获不可用时继续绘制 */ }
      const p = toLocal(e);
      st.last = p;
      dot(p, st.brush * scaleFactor());
      st.hasMask = true;
      requestRender();
    });

    canvas.addEventListener('pointermove', (e) => {
      moveCursor(e);
      if (!st.drawing || e.pointerId !== st.pointerId) return;
      e.preventDefault();
      const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
      const width = st.brush * scaleFactor();
      (list.length ? list : [e]).forEach((ev) => {
        const p = toLocal(ev);
        strokeSeg(st.last, p, width);
        st.last = p;
      });
      requestRender();
    });

    function endStroke(e) {
      if (!st.drawing || (e && e.pointerId !== st.pointerId)) return;
      st.drawing = false;
      st.last = null;
      st.pointerId = null;
      markMasked();
      requestRender();
    }
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    canvas.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') cursor.classList.add('is-visible');
    });
    canvas.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));

    const blockTouch = (e) => { if (e.cancelable) e.preventDefault(); };
    canvas.addEventListener('touchstart', blockTouch, { passive: false });
    canvas.addEventListener('touchmove', blockTouch, { passive: false });

    function updateBrush() {
      st.brush = Number(range.value);
      brushVal.textContent = String(st.brush);
      roBrush.textContent = st.brush + 'PX';
      cursor.style.width = st.brush + 'px';
      cursor.style.height = st.brush + 'px';
    }
    range.addEventListener('input', updateBrush);
    updateBrush();

    function buildFeather() {
      const sctx = fSmall.getContext('2d');
      const mdx = fMid.getContext('2d');
      sctx.imageSmoothingEnabled = true;
      mdx.imageSmoothingEnabled = true;
      fctx.imageSmoothingEnabled = true;
      sctx.clearRect(0, 0, fSmall.width, fSmall.height);
      sctx.drawImage(mask, 0, 0, fSmall.width, fSmall.height);
      mdx.clearRect(0, 0, fMid.width, fMid.height);
      mdx.drawImage(fSmall, 0, 0, fMid.width, fMid.height);
      fctx.clearRect(0, 0, W, H);
      fctx.drawImage(fMid, 0, 0, W, H);
      fctx.globalCompositeOperation = 'source-over';
      fctx.globalAlpha = 0.6;
      fctx.drawImage(mask, 0, 0);
      fctx.globalAlpha = 1;
    }

    function buildPatch() {
      pctx.globalCompositeOperation = 'source-over';
      pctx.clearRect(0, 0, W, H);
      pctx.drawImage(alt, 0, 0);
      pctx.globalCompositeOperation = 'destination-in';
      pctx.drawImage(feather, 0, 0);
      pctx.globalCompositeOperation = 'source-over';
    }

    function playScan() {
      if (reduceMQ.matches) return;
      scan.classList.remove('is-scanning');
      void scan.offsetWidth;
      scan.classList.add('is-scanning');
    }

    function execute(fromDemo) {
      return new Promise((resolve) => {
        if (st.busy && !fromDemo) { resolve(false); return; }
        measureCoverage();
        if (!st.hasMask || st.phase === 'done') {
          setHint(CONFIG.text.hintEmpty, true);
          resolve(false);
          return;
        }
        setBusy(true);
        st.phase = 'rendering';
        setSteps(2);
        setHint(CONFIG.text.hintRendering);
        setStatus(CONFIG.text.statusRendering, true);
        buildTint();
        buildFeather();
        buildPatch();
        playScan();

        const dur = reduceMQ.matches ? 1 : 1000;
        const t0 = performance.now();
        st.mix = 0;
        function step(now) {
          const p = Math.min(1, (now - t0) / dur);
          st.mix = easeOut(p);
          render();
          if (p < 1) {
            requestAnimationFrame(step);
            return;
          }
          st.mix = null;
          cbx.drawImage(patch, 0, 0);
          mctx.clearRect(0, 0, W, H);
          st.hasMask = false;
          st.phase = 'done';
          render();
          setSteps(3);
          setHint(CONFIG.text.hintDone);
          setStatus(CONFIG.text.statusDone, true);
          roMask.textContent = (st.coverage * 100).toFixed(1) + '%';
          if (!fromDemo) setBusy(false);
          resolve(true);
        }
        requestAnimationFrame(step);
      });
    }

    function reset() {
      if (st.busy) return;
      cbx.clearRect(0, 0, W, H);
      cbx.drawImage(base, 0, 0);
      mctx.clearRect(0, 0, W, H);
      st.hasMask = false;
      st.coverage = 0;
      st.phase = 'idle';
      st.mix = null;
      st.comparing = false;
      roMask.textContent = '0.0%';
      setSteps(0);
      setHint(CONFIG.text.hintIdle);
      setStatus(CONFIG.text.statusIdle);
      render();
    }

    function demoPath() {
      const cx = W * 0.70;
      const cy = H * 0.52;
      const rx = W * 0.11;
      const ry = H * 0.19;
      const pts = [];
      const rows = 7;
      for (let r = 0; r < rows; r++) {
        const t = r / (rows - 1);
        const y = cy - ry + t * ry * 2;
        const span = Math.sqrt(Math.max(0, 1 - Math.pow((y - cy) / ry, 2))) * rx;
        const xa = cx - span;
        const xb = cx + span;
        if (r % 2 === 0) { pts.push({ x: xa, y: y }); pts.push({ x: xb, y: y }); }
        else { pts.push({ x: xb, y: y }); pts.push({ x: xa, y: y }); }
      }
      return pts;
    }

    function runDemo() {
      if (st.busy) return;
      reset();
      setBusy(true);
      setHint(CONFIG.text.hintDemo);
      setStatus(CONFIG.text.statusMasked, true);
      const pts = demoPath();
      const width = 64;
      const segs = [];
      let total = 0;
      for (let i = 1; i < pts.length; i++) {
        const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        segs.push({ a: pts[i - 1], b: pts[i], len: len });
        total += len;
      }
      const dur = reduceMQ.matches ? 1 : 1500;
      const t0 = performance.now();
      let drawn = 0;
      dot(pts[0], width);
      st.hasMask = true;

      function pointAt(dist) {
        let acc = 0;
        for (let i = 0; i < segs.length; i++) {
          const s = segs[i];
          if (acc + s.len >= dist) {
            const k = s.len ? (dist - acc) / s.len : 0;
            return { p: { x: s.a.x + (s.b.x - s.a.x) * k, y: s.a.y + (s.b.y - s.a.y) * k }, i: i };
          }
          acc += s.len;
        }
        return { p: pts[pts.length - 1], i: segs.length - 1 };
      }

      let lastPt = pts[0];
      function tick(now) {
        const p = Math.min(1, (now - t0) / dur);
        const target = total * easeOut(p);
        const stepLen = 12;
        while (drawn < target) {
          drawn = Math.min(target, drawn + stepLen);
          const q = pointAt(drawn).p;
          strokeSeg(lastPt, q, width);
          lastPt = q;
        }
        render();
        if (p < 1) {
          requestAnimationFrame(tick);
          return;
        }
        markMasked();
        render();
        setTimeout(() => {
          execute(true).then(() => setBusy(false));
        }, reduceMQ.matches ? 0 : 280);
      }
      requestAnimationFrame(tick);
    }

    btnRun.addEventListener('click', () => { execute(false); });
    btnReset.addEventListener('click', reset);
    btnDemo.addEventListener('click', runDemo);

    function compareOn(e) {
      if (st.busy) return;
      if (e && e.cancelable) e.preventDefault();
      st.comparing = true;
      btnCompare.classList.add('is-pressing');
      setHint(CONFIG.text.hintCompare);
      setStatus(CONFIG.text.statusCompare, true);
      render();
    }
    function compareOff() {
      if (!st.comparing) return;
      st.comparing = false;
      btnCompare.classList.remove('is-pressing');
      if (st.phase === 'done') { setHint(CONFIG.text.hintDone); setStatus(CONFIG.text.statusDone, true); }
      else if (st.phase === 'masked') { setHint(CONFIG.text.hintMasked); setStatus(CONFIG.text.statusMasked); }
      else { setHint(CONFIG.text.hintIdle); setStatus(CONFIG.text.statusIdle); }
      render();
    }
    btnCompare.addEventListener('pointerdown', compareOn);
    btnCompare.addEventListener('pointerup', compareOff);
    btnCompare.addEventListener('pointerleave', compareOff);
    btnCompare.addEventListener('pointercancel', compareOff);
    btnCompare.addEventListener('contextmenu', (e) => e.preventDefault());
    btnCompare.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) compareOn(e);
    });
    btnCompare.addEventListener('keyup', (e) => {
      if (e.key === ' ' || e.key === 'Enter') compareOff();
    });
    btnCompare.addEventListener('blur', compareOff);

    setSteps(0);
    setHint(CONFIG.text.hintIdle);
    setStatus(CONFIG.text.statusIdle);
    render();
  }

  /* ---------- 启动 ---------- */
  function boot() {
    applyConfig();
    initHero();
    initWorkbench();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();