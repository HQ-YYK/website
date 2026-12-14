/* ==========================================================
   糖糯蜜园工作台 · 详情页预览切换 & 7 步交互导览页
   ========================================================== */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  /* ---------- 1. 详情页首屏截图快切 ---------- */
  const previewImg = $('#previewImg');
  const previewTitle = $('#previewTitle');
  const pvTabs = $$('.pv-tab');

  if (previewImg && pvTabs.length) {
    pvTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-img');
        const title = btn.getAttribute('data-title');
        if (src) previewImg.src = src;
        if (title && previewTitle) previewTitle.textContent = title;
        pvTabs.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
      });
    });
  }

  /* ---------- 2. 导览页 (tour.html) 7 步交互 ---------- */
  const tourImg = $('#tourImg');
  const tourMediaWrap = $('#tourMediaWrap');
  const tourPetStage = $('#tourPetStage');
  const stepBtns = $$('.ts-btn');

  if (!stepBtns.length) return;

  const STEPS = [
    {
      win: 'STEP 01 / 07 — 园景造价工作台',
      badge: 'QUOTE ENGINE',
      img: 'images/01_workbench.png',
      heading: '01 · 园景造价工作台：实时算价与演示模式',
      summary: '支持一楼花园 / 屋顶花园模板或 AI 引导一键建单；修改数量或单价自动刷新分区小计、工程总造价与毛利率，点击右上角「演示模式」即可当面隐藏内部成本。',
      points: ['SQLite 本地实时保存', '定额速选 & 构造层展开', '三档方案 / 版本快照对比', 'Excel & PDF 自动命名导出']
    },
    {
      win: 'STEP 02 / 07 — 局域网手机扫码',
      badge: 'LAN QR SHARE',
      img: 'images/02_qr_modal.png',
      heading: '02 · 局域网手机扫码：同 Wi-Fi 一扫即开',
      summary: '点击右上角「手机扫码」自动检测本机局域网真实 IP 并跳过 VPN 虚拟网卡，生成直连二维码。无需上传云端，客户用微信或浏览器扫码即可实时查看方案报价。',
      points: ['自动跳过 VPN 虚拟网卡', '纯局域网传输零外泄', '支持微信与手机浏览器']
    },
    {
      win: 'STEP 03 / 07 — 客户确认页',
      badge: 'CLIENT VIEW',
      img: 'images/05_client_share.png',
      heading: '03 · 客户确认页：清爽呈现与在线增项勾选',
      summary: '专为客户手机阅读设计的确认视图：自动隐藏所有内部成本价与毛利率，突出单价、工程量与总价，客户可直接勾选增项并确认方案。',
      points: ['自动屏蔽内部成本与毛利', '移动端自适应排版', '支持在线增项勾选确认']
    },
    {
      win: 'STEP 04 / 07 — 定额库树状维护',
      badge: 'CATALOG DB',
      img: 'images/03_catalog.png',
      heading: '04 · 定额库维护：维护一次，全项目复用',
      summary: '按 A 基础工程 / B 水景工程 / C 硬景工程 / D 植物工程 / E 水电工程 / 增项树状管理，支持新增自定义大类与关键词速搜，沉淀团队自己的造价标准库。',
      points: ['A~E 五大工程分类树', '关键词即时筛选', '本地 SQLite 增量自动备份']
    },
    {
      win: 'STEP 05 / 07 — 构造层组合',
      badge: 'ASSEMBLIES',
      img: 'images/04_assemblies.png',
      heading: '05 · 构造层组合：按面积一键展开全套做法',
      summary: '把常见地面铺装、水池池体或屋顶防水找坡等成套工艺打包为构造层组合；做报价时只需填入面积，系统自动按规则展开所有关联子目并汇总造价。',
      points: ['输入面积自动拆分子目', '支持自定义做法与单价', '减少漏项与重复录入']
    },
    {
      win: 'STEP 06 / 07 — 园景 PPT 工作台',
      badge: 'PPT STUDIO',
      img: 'images/06_ppt_studio.png',
      heading: '06 · 园景 PPT 工作台：6 步自动排景观方案',
      summary: '拖入效果图与平面图即可自动识别封面与平面，按「导入 → 分区 → 目录 → 文案 → 风格预览 → 导出」流程一键生成多套风格、兼容 WPS 与 PowerPoint 的可编辑 PPTX。',
      points: ['多套视觉风格 SVG 预览', 'Win / Mac 双字体版 PPTX', '平面图自动锁定禁止裁切']
    },
    {
      win: 'STEP 07 / 07 — 双猫桌宠「汤圆 & 糯米」',
      badge: 'DESKTOP PETS',
      pet: true,
      heading: '07 · 双猫桌面伴侣：汤圆（银渐层）& 糯米（折耳）',
      summary: '工作台内置独立透明 Electron 双猫桌宠，启动预解码 17 套流畅动作零停顿，支持自由拖动、贴贴互舔、财神招财与定时追逐嬉闹彩蛋。',
      points: ['独立透明桌面悬浮窗', '17 套预解码流畅动作', '右键菜单点播与独立静音']
    }
  ];

  const tourWinTitle = $('#tourWinTitle');
  const tourBadge = $('#tourBadge');
  const tourHeading = $('#tourHeading');
  const tourSummary = $('#tourSummary');
  const tourPoints = $('#tourPoints');
  const tourCounter = $('#tourCounter');
  const tourProgressBar = $('#tourProgressBar');
  const btnPrev = $('#tourPrev');
  const btnNext = $('#tourNext');

  let cur = 0;

  function renderStep(idx) {
    cur = Math.max(0, Math.min(STEPS.length - 1, idx));
    const s = STEPS[cur];
    tourWinTitle.textContent = s.win;
    tourBadge.textContent = s.badge;
    tourHeading.textContent = s.heading;
    tourSummary.textContent = s.summary;
    tourPoints.innerHTML = s.points.map((p) => '<li>' + p + '</li>').join('');
    tourCounter.textContent = (cur + 1) + ' / ' + STEPS.length;
    tourProgressBar.style.width = (((cur + 1) / STEPS.length) * 100).toFixed(1) + '%';

    if (s.pet) {
      tourMediaWrap.hidden = true;
      tourPetStage.hidden = false;
    } else {
      tourPetStage.hidden = true;
      tourMediaWrap.hidden = false;
      tourImg.src = s.img;
      tourImg.alt = s.heading;
    }

    stepBtns.forEach((b, i) => b.classList.toggle('is-active', i === cur));
    btnPrev.disabled = cur === 0;
    btnNext.textContent = cur === STEPS.length - 1 ? '回到第 1 步 ↺' : '下一步 →';
  }

  stepBtns.forEach((b) => {
    b.addEventListener('click', () => renderStep(Number(b.getAttribute('data-idx'))));
  });
  btnPrev.addEventListener('click', () => renderStep(cur - 1));
  btnNext.addEventListener('click', () => renderStep(cur === STEPS.length - 1 ? 0 : cur + 1));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') renderStep(cur + 1);
    else if (e.key === 'ArrowLeft') renderStep(cur - 1);
  });

  /* 双猫桌宠互动点播 */
  const PET_ACTS = {
    caishen: {
      fx: '🧧 叮咚！财神驾到送发财',
      ty: '戴财神帽抱金元宝！',
      nm: '举起元宝招财喵~',
      desc: '左键点击小猫会随机触发「财神装扮送发财」，伴随清脆的元宝叮咚音效，给枯燥的算价排图加点好运。'
    },
    groom: {
      fx: '💕 呼噜呼噜 · 双向互舔中',
      ty: '凑近给糯米理毛中…',
      nm: '眯眼享受，换边回舔！',
      desc: '只要两只小猫散步走近或被鼠标拖到一起，立刻自动凑近双向互相舔毛，中途还会自动换边并播放轻柔呼噜声。'
    },
    roll: {
      fx: '🐾 翻肚皮打滚 + 伸懒腰',
      ty: '四脚朝天露肚皮打滚~',
      nm: '伸个大懒腰再蜷缩打盹',
      desc: '支持打滚、伸懒腰、蜷缩打瞌睡等多种待机与交互动作，右键菜单可随时调整小 / 中 / 大尺寸或一键收起。'
    },
    chase: {
      fx: '✨ 彩蛋触发 · 桌面追逐嬉闹',
      ty: '轻快追跑中，尾巴高高翘起~',
      nm: '灵巧闪身回眸，逗趣互动！',
      desc: '工作间隙停留片刻（或右键点播「追逐嬉闹」）会自动触发双猫互动彩蛋：两只小猫在屏幕边缘你追我赶、嬉戏打闹，给专注节奏加一点轻松烟火气。'
    }
  };

  const petBtns = $$('.pet-btn');
  const petCenterFx = $('#petCenterFx');
  const moodTY = $('#moodTY');
  const moodNM = $('#moodNM');
  const petDesc = $('#petDesc');
  const cardTY = $('#petTangyuan');
  const cardNM = $('#petNuomi');

  petBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const act = PET_ACTS[b.getAttribute('data-pet-act')];
      if (!act) return;
      petCenterFx.textContent = act.fx;
      moodTY.textContent = act.ty;
      moodNM.textContent = act.nm;
      petDesc.textContent = act.desc;
      petBtns.forEach((x) => x.classList.toggle('is-active', x === b));
      [cardTY, cardNM].forEach((c) => {
        c.classList.remove('is-excited');
        void c.offsetWidth;
        c.classList.add('is-excited');
      });
    });
  });

  renderStep(0);
})();
