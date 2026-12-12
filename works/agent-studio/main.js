/* ==========================================================
   Agent-Studio · Interactive Workbench & Code Tabs
   ========================================================== */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  /* ---------- 复制按钮 ---------- */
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

  /* ---------- 节点元数据 ---------- */
  const NODES = {
    brief: {
      type: 'INPUT NODE',
      title: 'brief.md',
      desc: '携带 client_data: true 标记的原始需求文档。该标记会沿所有下游连线自动传播，用于隐私防线校验。',
      meta: 'file: inputs/brief.md\nclient_data: true'
    },
    writer: {
      type: 'CLAUDE NODE',
      title: 'writer',
      desc: '通过本机 magpie 网关调用 Claude，根据需求起草方案，并在收到 checker 或人工打回意见时自动迭代重写。',
      meta: 'type: claude\nendpoint: magpie\nmodel: group/claude[1m]\ncan_see_client_data: true'
    },
    checker: {
      type: 'OPENAI-COMPAT NODE',
      title: 'checker',
      desc: '审查上游方案是否覆盖每一条需求；不合格时沿 review 连线打回 writer，超过 max_rejects 自动转交人工。',
      meta: 'type: openai\nendpoint: magpie\nmodel: group/claude-review\nedge: review (max_rejects: 2)',
      metaLeak: 'type: openai\nendpoint: external-api\nmodel: external/untrusted-model  # 不在隐私白名单!'
    },
    human: {
      type: 'HUMAN GATE',
      title: 'human_gate',
      desc: '流程在此暂停落盘，等待你在网页或 CLI 中批准、带意见打回或终止。关机后再续跑也不会重做已完成节点。',
      meta: 'edge: human\nactions: approve | reject --feedback | abort'
    },
    summarizer: {
      type: 'GEMINI NODE',
      title: 'summarizer',
      desc: '通过 agy 命令行节点将人工批准后的终版方案整理为交付要点，写入允许的目录并完成归档。',
      meta: 'type: gemini\npermissions:\n  dirs: [../deliverables]\n  write_files: true'
    }
  };

  /* ---------- 互动编排台状态 ---------- */
  const leakToggle = $('#wbLeakToggle');
  const runBtn = $('#wbRunBtn');
  const resetBtn = $('#wbResetBtn');
  const banner = $('#wbBanner');
  const checkerSub = $('#checkerSub');
  const roRunId = $('#roRunId');
  const roStatus = $('#roStatus');
  const roRejects = $('#roRejects');
  const roCost = $('#roCost');
  const gateBox = $('#wbGateBox');
  const gatePreview = $('#wbGatePreview');
  const feedbackInput = $('#wbFeedback');
  const approveBtn = $('#wbApproveBtn');
  const rejectBtn = $('#wbRejectBtn');
  const logList = $('#wbLogList');
  const logCount = $('#logCount');
  const icType = $('#icType');
  const icTitle = $('#icTitle');
  const icDesc = $('#icDesc');
  const icMeta = $('#icMeta');
  const steps = $$('.wb-steps .step');
  const nodeEls = $$('.dag-node');

  const state = {
    running: false,
    waiting: false,
    rejects: 0,
    cost: 0,
    selected: 'brief',
    logs: [],
    timers: []
  };

  function clearTimers() {
    state.timers.forEach((id) => clearTimeout(id));
    state.timers = [];
  }

  function later(ms, fn) {
    const id = setTimeout(fn, ms);
    state.timers.push(id);
    return id;
  }

  function pushLog(msg, tone) {
    const now = new Date();
    const ts = [now.getHours(), now.getMinutes(), now.getSeconds()]
      .map((n) => String(n).padStart(2, '0')).join(':');
    state.logs.push({ ts, msg, tone: tone || '' });
    logCount.textContent = state.logs.length + ' events';
    logList.innerHTML = state.logs.map((item) =>
      '<li class="' + item.tone + '">[' + item.ts + '] ' + item.msg + '</li>'
    ).join('');
    logList.scrollTop = logList.scrollHeight;
  }

  function setStep(n, warn) {
    steps.forEach((el) => {
      const k = Number(el.getAttribute('data-step'));
      el.classList.toggle('is-on', k <= n && !(warn && k === n));
      el.classList.toggle('is-warn', !!warn && k === n);
    });
  }

  function setNodeState(key, cls, label) {
    const el = $('.dag-node[data-node="' + key + '"]');
    if (!el) return;
    el.classList.remove('st-running', 'st-done', 'st-waiting', 'st-error');
    if (cls) el.classList.add(cls);
    const badge = $('.dn-state', el);
    if (badge) badge.textContent = label;
  }

  function setEdgeState(id, cls) {
    const p = $('#edge-' + id);
    if (!p) return;
    p.classList.remove('is-active', 'is-reject', 'is-leak');
    if (cls) p.classList.add(cls);
    const pill = $('.edge-pill[data-edge="' + id + '"]');
    if (pill) pill.classList.toggle('is-leak', cls === 'is-leak');
  }

  function selectNode(key) {
    state.selected = key;
    nodeEls.forEach((el) => el.classList.toggle('is-selected', el.getAttribute('data-node') === key));
    const info = NODES[key];
    if (!info) return;
    icType.textContent = info.type;
    icTitle.textContent = info.title;
    icDesc.textContent = info.desc;
    icMeta.textContent = (key === 'checker' && leakToggle.checked) ? info.metaLeak : info.meta;
  }

  nodeEls.forEach((el) => {
    el.addEventListener('click', () => selectNode(el.getAttribute('data-node')));
  });

  function updateLeakPreview() {
    const leak = leakToggle.checked;
    checkerSub.textContent = leak ? 'external · untrusted' : 'magpie · claude-review';
    if (!state.running && !state.waiting) {
      if (leak) {
        setEdgeState('brief-writer', 'is-leak');
        setEdgeState('writer-checker', 'is-leak');
        setNodeState('checker', 'st-error', 'BLOCKED');
        banner.hidden = false;
        banner.textContent = 'PRIVACY VIOLATION: client_data 经 brief → writer → checker 流入非白名单模型，保存与运行已拒绝。';
      } else {
        ['brief-writer', 'writer-checker'].forEach((id) => setEdgeState(id, ''));
        setNodeState('checker', '', 'IDLE');
        banner.hidden = true;
      }
    }
    if (state.selected === 'checker') selectNode('checker');
  }

  leakToggle.addEventListener('change', () => {
    resetWorkbench(true);
    updateLeakPreview();
  });

  function resetWorkbench(keepToggle) {
    clearTimers();
    state.running = false;
    state.waiting = false;
    state.rejects = 0;
    state.cost = 0;
    state.logs = [];
    if (!keepToggle) leakToggle.checked = false;

    runBtn.disabled = false;
    gateBox.hidden = true;
    banner.hidden = true;
    feedbackInput.value = '';
    roRunId.textContent = '—';
    roStatus.textContent = 'IDLE';
    roRejects.textContent = '0 / 2';
    roCost.textContent = '$0.000';
    logCount.textContent = '0 events';
    logList.innerHTML = '<li class="log-empty">点击上方「运行流程」观察节点流转与断点记录。</li>';
    setStep(0);

    setNodeState('brief', '', 'READY');
    setNodeState('writer', '', 'IDLE');
    setNodeState('checker', '', 'IDLE');
    setNodeState('human', '', 'IDLE');
    setNodeState('summarizer', '', 'IDLE');

    ['brief-writer', 'writer-checker', 'checker-reject', 'checker-human', 'human-sum']
      .forEach((id) => setEdgeState(id, ''));

    checkerSub.textContent = leakToggle.checked ? 'external · untrusted' : 'magpie · claude-review';
  }

  function runWorkflow() {
    if (state.running || state.waiting) return;
    resetWorkbench(true);

    const runId = '20261213-' + Math.random().toString(16).slice(2, 8);
    roRunId.textContent = runId;

    if (leakToggle.checked) {
      updateLeakPreview();
      roStatus.textContent = 'REJECTED';
      pushLog('validate: 检测到 client_data 污点流入非白名单端点 external-api', 'is-err');
      pushLog('引擎拒绝启动 (exit code 2)，已标红越权连线。', 'is-err');
      return;
    }

    state.running = true;
    runBtn.disabled = true;
    setStep(1);
    roStatus.textContent = 'RUNNING';
    pushLog('run ' + runId + ' 启动 · 隐私白名单校验通过', 'is-ok');

    setNodeState('brief', 'st-done', 'LOADED');
    setEdgeState('brief-writer', 'is-active');
    setNodeState('writer', 'st-running', 'WRITING');
    selectNode('writer');

    later(750, () => {
      state.cost += 0.008;
      roCost.textContent = '$' + state.cost.toFixed(3);
      setNodeState('writer', 'st-done', 'DRAFT v1');
      pushLog('writer 完成初稿 v1 (Claude · $0.008)');
      setEdgeState('writer-checker', 'is-active');
      setNodeState('checker', 'st-running', 'REVIEWING');
      selectNode('checker');
    });

    later(1550, () => {
      state.rejects = 1;
      roRejects.textContent = state.rejects + ' / 2';
      setStep(2, true);
      setEdgeState('checker-reject', 'is-reject');
      setNodeState('checker', 'st-waiting', 'REJECT #1');
      pushLog('checker 打回 v1：缺少回滚方案与成本估算 (1/2)', 'is-warn');
      setNodeState('writer', 'st-running', 'REVISING');
    });

    later(2450, () => {
      state.cost += 0.009;
      roCost.textContent = '$' + state.cost.toFixed(3);
      setEdgeState('checker-reject', '');
      setNodeState('writer', 'st-done', 'DRAFT v2');
      pushLog('writer 携带审查意见重写完成 v2 ($0.009)');
      setNodeState('checker', 'st-running', 'RE-CHECK');
    });

    later(3200, () => {
      state.cost += 0.002;
      roCost.textContent = '$' + state.cost.toFixed(3);
      setNodeState('checker', 'st-done', 'PASSED');
      pushLog('checker 复审通过，移交人工关卡', 'is-ok');
      setEdgeState('checker-human', 'is-active');
      setNodeState('human', 'st-waiting', 'WAITING');
      selectNode('human');
      setStep(3, true);
      roStatus.textContent = 'WAITING';
      state.running = false;
      state.waiting = true;
      gatePreview.textContent = 'writer 已按 checker 意见修订第 2 版方案并复审通过。点「批准放行」继续，或输入意见打回重写。';
      gateBox.hidden = false;
      pushLog('human_gate 暂停等待审批 · SQLite 已落盘断点', 'is-warn');
    });
  }

  approveBtn.addEventListener('click', () => {
    if (!state.waiting) return;
    state.waiting = false;
    state.running = true;
    gateBox.hidden = true;
    setNodeState('human', 'st-done', 'APPROVED');
    setEdgeState('human-sum', 'is-active');
    setNodeState('summarizer', 'st-running', 'RUNNING');
    selectNode('summarizer');
    roStatus.textContent = 'RESUMED';
    pushLog('human_gate 已批准 · 复用前序缓存继续执行', 'is-ok');

    later(900, () => {
      state.cost += 0.003;
      roCost.textContent = '$' + state.cost.toFixed(3);
      setNodeState('summarizer', 'st-done', 'DONE');
      setStep(4);
      roStatus.textContent = 'DONE';
      state.running = false;
      runBtn.disabled = false;
      pushLog('summarizer 写入交付要点完成 · 流程全部绿灯 (exit 0)', 'is-ok');
    });
  });

  rejectBtn.addEventListener('click', () => {
    if (!state.waiting) return;
    const fb = feedbackInput.value.trim() || '请补充边界条件与风险评估';
    state.waiting = false;
    state.running = true;
    gateBox.hidden = true;
    state.rejects = Math.min(2, state.rejects + 1);
    roRejects.textContent = state.rejects + ' / 2';
    setNodeState('human', 'st-waiting', 'REJECTED');
    setNodeState('writer', 'st-running', 'REVISING');
    roStatus.textContent = 'REVISING';
    pushLog('人工打回：「' + fb + '」→ writer 带着意见重写', 'is-warn');

    later(950, () => {
      state.cost += 0.007;
      roCost.textContent = '$' + state.cost.toFixed(3);
      setNodeState('writer', 'st-done', 'DRAFT v3');
      setNodeState('human', 'st-waiting', 'WAITING');
      roStatus.textContent = 'WAITING';
      state.running = false;
      state.waiting = true;
      gatePreview.textContent = 'writer 已按你的意见「' + fb + '」产出 v3 方案。再次等待你的批准。';
      feedbackInput.value = '';
      gateBox.hidden = false;
      pushLog('v3 重写完成，再次停在 human_gate 等待批准', 'is-ok');
    });
  });

  runBtn.addEventListener('click', runWorkflow);
  resetBtn.addEventListener('click', () => resetWorkbench(false));

  /* ---------- 代码切换 ---------- */
  const SNIPPETS = {
    yaml: `name: proposal-flow
inputs:
  brief: { file: inputs/brief.md, client_data: true }

nodes:
  writer:
    type: claude
    endpoint: magpie
    model: group/claude[1m]
    can_see_client_data: true
    prompt: 根据需求写一页完整方案。

  checker:
    type: openai
    endpoint: magpie
    model: group/deepseek-v4-pro[1m]
    prompt: 检查方案是否覆盖需求里的每一条。

edges:
  - { type: pipeline, from: brief, to: writer }
  - { type: review,   from: writer, to: checker, max_rejects: 2 }`,

    cli: `# 1. 校验格式、连线、隐私规则与定时表达式
uv run agent-studio validate examples/demo.yaml

# 2. 启动工作流（停在人工关卡时输出下一步命令）
uv run agent-studio run examples/demo.yaml

# 3. 人工批准或带意见打回，再断点续跑
uv run agent-studio approve <run_id> <key>
uv run agent-studio approve <run_id> <key> --reject --feedback "补充边界条件"
uv run agent-studio resume <run_id>

# 4. 多模型同题对比评测
uv run agent-studio compare examples/compare/decisions.yaml --think --out report.md`,

    privacy: `# 节点文件与命令权限边界
permissions:
  dirs: [../deliverables]
  write_files: true
  run_commands: true
  commands: ["uv run pytest"]

# 工作日早上 9:00 自动触发（默认防重叠跳过）
schedule:
  - { cron: "0 9 * * 1-5", overlap: skip }

# agent-studio.privacy.yaml（隐私白名单）
allow:
  - endpoint: magpie
    models: ["group/claude*"]`
  };

  const codeDisplay = $('#codeDisplay');
  const codeCopyBtn = $('#codeCopyBtn');
  const codeTabs = $$('.c-tab');
  let activeTab = 'yaml';

  function renderTab(key) {
    activeTab = key;
    codeDisplay.textContent = SNIPPETS[key] || '';
    codeTabs.forEach((btn) => {
      const on = btn.getAttribute('data-tab') === key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  codeTabs.forEach((btn) => {
    btn.addEventListener('click', () => renderTab(btn.getAttribute('data-tab')));
  });
  codeCopyBtn.addEventListener('click', () => copyText(SNIPPETS[activeTab] || '', codeCopyBtn, '复制代码'));

  renderTab('yaml');
  selectNode('brief');
})();
