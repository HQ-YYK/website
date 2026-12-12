/* ==========================================================
   magpie-plugin-today · Dual-Site Console & Protocol Simulator
   ========================================================== */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  /* ---------- 复制工具 ---------- */
  function copyText(text, btn, idleLabel) {
    const done = () => {
      btn.textContent = '已复制';
      setTimeout(() => { btn.textContent = idleLabel; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
      done();
    }
  }

  $$('[data-copy]').forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener('click', () => copyText(btn.getAttribute('data-copy') || '', btn, label));
  });

  /* ---------- 首屏：双端供应商切换 ---------- */
  const SITES = {
    cn: {
      badge: 'PROVIDER · TODAY',
      name: 'Today AI 国内站',
      site: 'todayai.cn',
      api: 'api.todayai.cn · auth.todayai.cn',
      auth: '浏览器一键登录 / 手机短信 OTP / Cookie',
      model: 'today/<live-model>',
      cmd: 'magpie plugin login today',
      global: false
    },
    global: {
      badge: 'PROVIDER · TODAY-GLOBAL',
      name: 'Today AI 国际站',
      site: 'today.ai',
      api: 'api.today.ai · auth.today.ai',
      auth: '浏览器一键登录 (Google / Apple) / 邮箱 OTP / Cookie',
      model: 'today-global/<live-model>',
      cmd: 'magpie plugin login today-global',
      global: true
    }
  };

  const siteTabs = $$('.site-tab');
  const siteBanner = $('#siteBanner');
  const siteBadge = $('#siteBadge');
  const siteName = $('#siteName');
  const kvSite = $('#kvSite');
  const kvApi = $('#kvApi');
  const kvAuth = $('#kvAuth');
  const kvModel = $('#kvModel');
  const siteLoginCmd = $('#siteLoginCmd');
  const siteCmdCopy = $('#siteCmdCopy');
  let activeSite = 'cn';

  function renderSite(key) {
    activeSite = key;
    const d = SITES[key];
    if (!d) return;
    siteBanner.classList.toggle('is-global', d.global);
    siteBadge.textContent = d.badge;
    siteName.textContent = d.name;
    kvSite.textContent = d.site;
    kvApi.textContent = d.api;
    kvAuth.textContent = d.auth;
    kvModel.textContent = d.model;
    siteLoginCmd.textContent = d.cmd;
    siteTabs.forEach((btn) => {
      const on = btn.getAttribute('data-site') === key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  siteTabs.forEach((btn) => {
    btn.addEventListener('click', () => renderSite(btn.getAttribute('data-site')));
  });
  siteCmdCopy.addEventListener('click', () => copyText(SITES[activeSite].cmd, siteCmdCopy, '复制'));

  /* ---------- 演练台模式切换 ---------- */
  const simTabs = $$('.sim-tab');
  const paneWs = $('#paneWs');
  const paneCdp = $('#paneCdp');
  const wsActions = $('#wsActions');
  const cdpActions = $('#cdpActions');

  simTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-mode');
      simTabs.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      paneWs.hidden = mode !== 'ws';
      paneCdp.hidden = mode !== 'cdp';
      wsActions.hidden = mode !== 'ws';
      cdpActions.hidden = mode !== 'cdp';
    });
  });

  /* ---------- 模式 A：WS 工具调用 & 断线降级 ---------- */
  const btnRunWs = $('#btnRunWs');
  const btnRunFallback = $('#btnRunFallback');
  const btnResetSim = $('#btnResetSim');
  const wsState = $('#wsState');
  const wsTraceList = $('#wsTraceList');
  const payloadTitle = $('#payloadTitle');
  const payloadView = $('#payloadView');
  const wire3Label = $('#wire3Label');
  const hopNodes = $$('.hop-node');
  const hopWires = $$('.hop-wire');

  let wsTimers = [];
  const DEFAULT_PAYLOAD = payloadView.textContent;

  function clearWsTimers() {
    wsTimers.forEach((id) => clearTimeout(id));
    wsTimers = [];
  }

  function later(list, ms, fn) {
    const id = setTimeout(fn, ms);
    list.push(id);
  }

  function setWsState(text, cls) {
    wsState.textContent = text;
    wsState.className = 'mono-state' + (cls ? ' ' + cls : '');
  }

  function highlightHop(name, cls) {
    hopNodes.forEach((el) => {
      if (el.getAttribute('data-hop') === name) {
        el.classList.remove('is-active', 'is-done', 'is-warn');
        if (cls) el.classList.add(cls);
      }
    });
  }

  function highlightWire(num, cls) {
    const w = $('.hop-wire[data-wire="' + num + '"]');
    if (!w) return;
    w.classList.remove('is-active', 'is-fallback');
    if (cls) w.classList.add(cls);
  }

  function appendTrace(text, cls) {
    if ($('.t-idle', wsTraceList)) wsTraceList.innerHTML = '';
    const li = document.createElement('li');
    li.className = cls || '';
    li.textContent = text;
    wsTraceList.appendChild(li);
    wsTraceList.scrollTop = wsTraceList.scrollHeight;
  }

  function resetWs() {
    clearWsTimers();
    btnRunWs.disabled = false;
    btnRunFallback.disabled = false;
    setWsState('READY', '');
    wire3Label.textContent = 'WS + Device Tools';
    hopNodes.forEach((el) => el.classList.remove('is-active', 'is-done', 'is-warn'));
    hopWires.forEach((el) => el.classList.remove('is-active', 'is-fallback'));
    wsTraceList.innerHTML = '<li class="t-idle">点击上方「模拟 tool_calls 闭环」或「模拟 WS 断线降级」开始演练。</li>';
    payloadTitle.textContent = 'schema preview';
    payloadView.textContent = DEFAULT_PAYLOAD;
  }

  function runWsToolLoop() {
    resetWs();
    btnRunWs.disabled = true;
    btnRunFallback.disabled = true;
    setWsState('STREAMING', 'is-live');

    highlightHop('agent', 'is-active');
    highlightWire(1, 'is-active');
    appendTrace('1. Agent 发送 POST /v1/chat/completions（携带 tools[]）', 'is-sky');
    payloadTitle.textContent = '1 · request (OpenAI tools[])';
    payloadView.textContent = JSON.stringify({
      model: activeSite === 'global' ? 'today-global/pro' : 'today/pro',
      stream: true,
      tools: [{ type: 'function', function: { name: 'read_file', parameters: { path: 'string' } } }]
    }, null, 2);

    later(wsTimers, 700, () => {
      highlightHop('agent', 'is-done');
      highlightHop('gateway', 'is-done');
      highlightWire(2, 'is-active');
      highlightHop('plugin', 'is-active');
      appendTrace('2. 插件按 (site, account) 复用 connector 设备并上报工具目录', 'is-sky');
      payloadTitle.textContent = '2 · PUT /registry/devices/{id}/tools';
      payloadView.textContent = JSON.stringify({
        device_id: 'magpie-conn-' + activeSite + '-01',
        isolation: 'task',
        tools_registered: ['read_file']
      }, null, 2);
    });

    later(wsTimers, 1500, () => {
      highlightWire(3, 'is-active');
      highlightHop('today', 'is-active');
      appendTrace('3. Today WS 推送 invocation.request → 挂起当前 run，返回标准 tool_calls', 'is-warn');
      setWsState('SUSPENDED', 'is-warn');
      payloadTitle.textContent = '3 · WS invocation.request → tool_calls';
      payloadView.textContent = JSON.stringify({
        event: 'invocation.request',
        mapped_delta: {
          tool_calls: [{
            id: 'call_9f2a',
            type: 'function',
            function: { name: 'read_file', arguments: '{"path":"package.json"}' }
          }]
        }
      }, null, 2);
    });

    later(wsTimers, 2400, () => {
      highlightHop('agent', 'is-active');
      appendTrace('4. Agent 执行本地工具并回传 role: "tool" → 插件沿同一 WS 发送 invocation.result 续跑', 'is-sky');
      setWsState('RESUMED', 'is-live');
      payloadTitle.textContent = '4 · WS invocation.result (resume)';
      payloadView.textContent = JSON.stringify({
        event: 'invocation.result',
        call_id: 'call_9f2a',
        role: 'tool',
        content: '{"name":"magpie-plugin-today","version":"0.4.1"}'
      }, null, 2);
    });

    later(wsTimers, 3300, () => {
      highlightHop('agent', 'is-done');
      highlightHop('plugin', 'is-done');
      highlightHop('today', 'is-done');
      setWsState('COMPLETED', 'is-ok');
      appendTrace('5. 实时透传 reasoning_content 与最终回复，任务会话保持隔离完成！', 'is-ok');
      payloadTitle.textContent = '5 · final stream chunk';
      payloadView.textContent = JSON.stringify({
        choices: [{
          delta: {
            reasoning_content: '已读取 package.json，版本为 0.4.1 且零运行时依赖。',
            content: '当前插件版本为 v0.4.1，纯 Node ESM 零依赖。'
          },
          finish_reason: 'stop'
        }]
      }, null, 2);
      btnRunWs.disabled = false;
      btnRunFallback.disabled = false;
    });
  }

  function runFallbackDemo() {
    resetWs();
    btnRunWs.disabled = true;
    btnRunFallback.disabled = true;
    setWsState('WS DROPPED', 'is-warn');

    highlightHop('plugin', 'is-warn');
    highlightWire(3, 'is-fallback');
    wire3Label.textContent = 'HTTP Polling Fallback';
    appendTrace('1. 检测到代理阻断或 WebSocket 意外断线 (code 1006)', 'is-warn');
    payloadTitle.textContent = 'fallback · transport switch';
    payloadView.textContent = JSON.stringify({
      event: 'ws.disconnect',
      action: 'fallback_to_http_polling',
      account_lock: 'preserved'
    }, null, 2);

    later(wsTimers, 950, () => {
      highlightHop('today', 'is-active');
      appendTrace('2. 自动切换 HTTP 轮询补齐剩余增量，不丢 token、不重复计费', 'is-sky');
    });

    later(wsTimers, 1850, () => {
      highlightHop('plugin', 'is-done');
      highlightHop('today', 'is-done');
      setWsState('RECOVERED', 'is-ok');
      appendTrace('3. 完整响应已无缝回传给 Agent（对上层客户端完全透明）。', 'is-ok');
      btnRunWs.disabled = false;
      btnRunFallback.disabled = false;
    });
  }

  btnRunWs.addEventListener('click', runWsToolLoop);
  btnRunFallback.addEventListener('click', runFallbackDemo);
  btnResetSim.addEventListener('click', resetWs);

  /* ---------- 模式 B：CDP 隔离登录演练 ---------- */
  const btnRunCdp = $('#btnRunCdp');
  const btnResetCdp = $('#btnResetCdp');
  const cdpSteps = $$('.cdp-step');
  let cdpTimers = [];

  function resetCdp() {
    cdpTimers.forEach((id) => clearTimeout(id));
    cdpTimers = [];
    btnRunCdp.disabled = false;
    cdpSteps.forEach((el) => {
      el.classList.remove('is-running', 'is-done');
      const b = $('.cdp-badge', el);
      if (b) b.textContent = 'IDLE';
    });
  }

  function runCdpDemo() {
    resetCdp();
    btnRunCdp.disabled = true;
    const labels = [
      'TEMP DIR CREATED',
      '127.0.0.1 BOUND',
      'COOKIE VERIFIED',
      'CLEANED & CLOSED'
    ];
    cdpSteps.forEach((el, idx) => {
      later(cdpTimers, idx * 650, () => {
        el.classList.add('is-running');
        const b = $('.cdp-badge', el);
        if (b) b.textContent = 'RUNNING';
      });
      later(cdpTimers, idx * 650 + 520, () => {
        el.classList.remove('is-running');
        el.classList.add('is-done');
        const b = $('.cdp-badge', el);
        if (b) b.textContent = labels[idx];
        if (idx === cdpSteps.length - 1) btnRunCdp.disabled = false;
      });
    });
  }

  btnRunCdp.addEventListener('click', runCdpDemo);
  btnResetCdp.addEventListener('click', resetCdp);

  renderSite('cn');
})();
