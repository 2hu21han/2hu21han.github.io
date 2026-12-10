(function () {
  'use strict';

  const projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
  const phone = window.matchMedia('(max-width: 768px)');
  const hover = window.matchMedia('(hover: hover)');
  const page = document.body.dataset.page;
  let footerTitle = 'Zihan Zhu';

  // 开场各阶段的时长（毫秒）；首屏脚本另有 3 秒接管兜底。
  var INTRO_TIMING = {
    black: 1500,
    nameFade: 500,
    nameHold: 1000,
    paper: 1000,
    navWait: 500,
    navStagger: 150,
    navFade: 300,
    afterNav: 1000,
    maskFade: 500,
    exit: 700,
    mobileHold: 2000
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function workURL(project) {
    return 'work.html?id=' + encodeURIComponent(project.id);
  }

  function projectName(project) {
    const english = typeof project.titleEn === 'string' ? project.titleEn.trim() : '';
    return english && english.charAt(0) !== '[' ? english : project.title;
  }

  // 同一字号即时换名；重复文字仅用于无缝滚动，不进入读屏名称。
  function setFooterTitle(text) {
    const name = document.querySelector('.footer-name');
    if (!name) return;
    footerTitle = text;
    const track = name.querySelector('.footer-track');
    const word = name.querySelector('.footer-word');
    let copy = name.querySelector('.footer-copy');
    if (!copy) {
      copy = element('span', 'footer-word footer-copy');
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
    }
    word.textContent = text;
    copy.textContent = text;
    fitFooter();
  }

  function gridCell(node) {
    const cols = parseFloat(window.getComputedStyle(node).getPropertyValue('--cols')) || (phone.matches ? 4 : 16);
    return node.clientWidth / cols;
  }

  function normalizePortrait(home) {
    const fallback = { col: 13, row: 2, w: 1, h: 1 };
    if (!home || !['col', 'row', 'w', 'h'].every(function (key) { return Number.isInteger(home[key]); }) ||
      home.col < 1 || home.col > 16 || home.row < 2 || home.w < 1 || home.w > 8 || home.h < 1 || home.h > 8 || home.col + home.w > 17) return fallback;
    return { col: home.col, row: home.row, w: home.w, h: home.h };
  }

  function setPlacement(node, desktop, mobile) {
    ['col', 'row', 'w', 'h'].forEach(function (key) {
      node.style.setProperty('--' + key, desktop[key]);
      node.style.setProperty('--m-' + key, mobile[key]);
    });
  }

  // 根据占位灰度选择对比度更高的文字色。
  function tileInk(tone) {
    const hex = /^#[0-9a-f]{6}$/i.test(tone) ? tone.slice(1) : 'DFDFD8';
    const rgb = [0, 2, 4].map(function (offset) {
      const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
      return value <= .04045 ? value / 12.92 : Math.pow((value + .055) / 1.055, 2.4);
    });
    const luminance = rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
    return luminance < .18 ? '#D8D8D3' : '#141414';
  }

  function media(path, label, tone, alt) {
    const box = element('div', 'media-tile');
    box.style.setProperty('--tone', tone || '#DFDFD8');
    box.style.setProperty('--tile-ink', tileInk(tone || '#DFDFD8'));
    function fallback() {
      box.replaceChildren(element('span', 'placeholder-label', label));
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', alt + '（图片占位）');
      box.dataset.fallback = 'true';
    }
    fallback();
    if (typeof path === 'string' && path.trim()) {
      const image = document.createElement('img');
      image.alt = alt;
      image.decoding = 'async';
      image.addEventListener('load', function () {
        box.replaceChildren(image);
        box.removeAttribute('role');
        box.removeAttribute('aria-label');
        delete box.dataset.fallback;
      }, { once: true });
      image.addEventListener('error', fallback, { once: true });
      image.src = path;
    }
    return box;
  }

  function renderHome() {
    const grid = document.querySelector('.gallery-grid');
    if (!grid) return;
    let row = 3;
    let col = 1;
    let rowHeight = 0;
    const portrait = normalizePortrait(window.HOME_PORTRAIT);
    let desktopEnd = Math.max(8, portrait.row + portrait.h);
    const intro = grid.querySelector('.home-intro');
    let hovered = null;
    let focused = null;
    function updateFooter() {
      const active = hover.matches && (hovered || focused);
      setFooterTitle(active ? active.dataset.hover : 'Zihan Zhu');
    }
    if (hover.addEventListener) hover.addEventListener('change', function () {
      hovered = null;
      focused = null;
      updateFooter();
    });

    projects.forEach(function (project, index) {
      const home = project.home;
      if (!home) return;
      const wide = home.w >= 2 && home.h <= 2;
      const mobile = { col: 1, row: row, w: wide ? 4 : 2, h: wide ? 3 : (home.h >= 3 ? 3 : 2) };
      if (wide && col !== 1) {
        row += rowHeight + 1;
        col = 1;
        rowHeight = 0;
      }
      mobile.row = row;
      mobile.col = col;
      if (wide) {
        row += mobile.h + 1;
      } else {
        rowHeight = Math.max(rowHeight, mobile.h);
        col += 2;
        if (col > 4) {
          row += rowHeight + 1;
          col = 1;
          rowHeight = 0;
        }
      }
      desktopEnd = Math.max(desktopEnd, home.row + home.h);
      const link = element('a', 'project-link' + (home.w < 2 ? ' is-small' : ''));
      link.href = workURL(project);
      link.dataset.projectId = project.id;
      link.dataset.hover = projectName(project);
      link.addEventListener('mouseenter', function () {
        if (!hover.matches) return;
        hovered = link;
        updateFooter();
      });
      link.addEventListener('mouseleave', function () {
        if (hovered === link) hovered = null;
        updateFooter();
      });
      link.addEventListener('focusin', function () {
        if (!hover.matches) return;
        focused = link;
        updateFooter();
      });
      link.addEventListener('focusout', function (event) {
        if (event.relatedTarget && link.contains(event.relatedTarget)) return;
        if (focused === link) focused = null;
        updateFooter();
      });
      link.setAttribute('aria-label', project.category + ' · ' + project.title + '，查看作品');
      setPlacement(link, home, mobile);
      const figure = element('figure');
      const label = index === 0 ? '[代表产品渲染]' : '[' + project.category + ' · 封面]';
      figure.appendChild(media(project.cover, label, home.tone, project.title + ' · ' + project.category + ' 封面'));
      const caption = element('figcaption', 'project-caption');
      const category = element('span', 'caption-category', project.category);
      category.lang = 'en';
      caption.append(category, element('span', '', project.title));
      figure.appendChild(caption);
      link.appendChild(figure);
      grid.insertBefore(link, intro);
    });

    // 半行留给照片；完整行之后再起一行，保持作品数量变化时的顺序。
    const portraitRow = col === 3 ? row + Math.max(0, rowHeight - 2) : row;
    const portraitCol = col === 3 ? 3 : 1;
    setPlacement(grid.querySelector('.home-portrait'), portrait, { col: portraitCol, row: portraitRow, w: 2, h: 2 });
    const introMobileRow = Math.max(row + rowHeight, portraitRow + 2) + 2;
    const introRow = Math.max(9, desktopEnd + 1);
    grid.style.setProperty('--portrait-mobile-row', portraitRow);
    grid.style.setProperty('--portrait-mobile-col', portraitCol);
    grid.style.setProperty('--intro-mobile-row', introMobileRow);
    grid.style.setProperty('--mobile-home-rows', introMobileRow + 3);
    grid.style.setProperty('--intro-row', introRow);
    grid.style.setProperty('--home-rows', introRow + 2);
    intro.dataset.desktopRow = introRow;
    intro.dataset.mobileRow = introMobileRow;
  }

  function renderWork() {
    const main = document.querySelector('.work-main');
    const id = new URLSearchParams(window.location.search).get('id');
    const index = projects.findIndex(function (project) { return project.id === id; });
    if (index < 0) {
      const message = element('section', 'not-found');
      const panel = element('div', 'text-panel');
      panel.appendChild(element('h1', '', '未找到该作品'));
      const back = element('a', 'text-link', '· 返回首页 →');
      back.href = 'index.html';
      panel.appendChild(back);
      message.appendChild(panel);
      main.appendChild(message);
      document.title = '未找到该作品 · 朱子涵';
      return;
    }
    const project = projects[index];
    footerTitle = projectName(project);
    document.title = project.title + ' · ' + project.category + ' · 朱子涵';
    document.querySelector('meta[name="description"]').content = project.summary + ' — ' + project.category + '，朱子涵 Zihan Zhu。';
    const intro = element('section', 'work-intro module-grid');
    intro.setAttribute('aria-label', '作品介绍');
    const heading = element('div', 'work-heading text-panel');
    const titleEn = element('p', 'title-english', project.titleEn);
    titleEn.lang = 'en';
    heading.append(element('h1', '', project.title), titleEn);
    const metadata = element('dl', 'work-meta text-panel');
    const values = [['YEAR', project.year], ['CATEGORY', project.category], ['ROLE', project.role], ['AWARD', project.award], ['TOOLS', (project.tools || []).join(' / ')]];
    values.filter(function (entry) { return entry[1]; }).forEach(function (entry) {
      const pair = element('div');
      const label = element('dt', '', entry[0]);
      label.lang = 'en';
      pair.append(label, element('dd', '', entry[1]));
      metadata.appendChild(pair);
    });
    const copy = element('div', 'work-copy text-panel');
    copy.append(element('p', '', project.summary), element('p', '', project.description));
    intro.append(heading, metadata, copy);
    main.appendChild(intro);

    const gallery = element('section', 'work-gallery module-grid');
    gallery.setAttribute('aria-label', '作品图集');
    const placements = [
      { col: 2, row: 1, w: 9, h: 6 },
      { col: 3, row: 8, w: 4, h: 4 },
      { col: 9, row: 9, w: 4, h: 4 },
      { col: 5, row: 14, w: 8, h: 6 }
    ];
    let desktopRows = 0;
    let mobileRows = 0;
    (Array.isArray(project.images) ? project.images : []).forEach(function (path, imageIndex) {
      const desktop = placements[imageIndex] || { col: imageIndex % 2 ? 8 : 2, row: 14 + (imageIndex - 3) * 7, w: 8, h: 6 };
      const mobile = { col: imageIndex % 3 === 2 ? 2 : 1, row: imageIndex * 4 + 1, w: imageIndex % 3 === 0 ? 4 : 3, h: 3 };
      const figure = element('figure', 'work-image');
      setPlacement(figure, desktop, mobile);
      figure.appendChild(media(path, '[' + project.title.replace(/^\[|\]$/g, '') + ' · 图 ' + String(imageIndex + 1).padStart(2, '0') + ']', project.home && project.home.tone, project.title + ' · 作品图 ' + (imageIndex + 1)));
      gallery.appendChild(figure);
      desktopRows = Math.max(desktopRows, desktop.row + desktop.h);
      mobileRows = Math.max(mobileRows, mobile.row + mobile.h);
    });
    gallery.style.setProperty('--gallery-rows', desktopRows);
    gallery.style.setProperty('--mobile-gallery-rows', mobileRows);
    main.appendChild(gallery);

    const pagination = element('nav', 'project-pagination module-grid');
    pagination.setAttribute('aria-label', '浏览相邻作品');
    [[(index - 1 + projects.length) % projects.length, '· 上一个作品 ←'], [(index + 1) % projects.length, '· 下一个作品 →']].forEach(function (entry) {
      const target = projects[entry[0]];
      const link = element('a', '', entry[1]);
      link.href = workURL(target);
      link.appendChild(element('span', '', target.category + ' / ' + target.title));
      pagination.appendChild(link);
    });
    main.appendChild(pagination);
  }

  function fitFooter() {
    const name = document.querySelector('.footer-name');
    if (!name) return;
    const word = name.querySelector('.footer-word');
    const available = name.clientWidth;
    name.classList.remove('marquee');
    name.style.removeProperty('font-size');
    // 手机始终以 Zihan Zhu 撑满可用宽度，换作品名也保持这个字号。
    if (phone.matches && available > 0) {
      word.textContent = 'Zihan Zhu';
      let size = available * .36;
      name.style.fontSize = size + 'px';
      const measured = word.getBoundingClientRect().width;
      if (measured > 0) size *= (available - 2) / measured;
      name.style.fontSize = size + 'px';
      word.textContent = footerTitle;
    }
    const width = word.getBoundingClientRect().width;
    if (available > 0 && width > available) {
      // 两份等宽文字移动半个轨道；按字宽计时，约每秒 120px。
      name.classList.add('marquee');
      const gap = parseFloat(window.getComputedStyle(word).paddingRight) || 0;
      name.style.setProperty('--marquee-duration', (width + gap) / 120 + 's');
    } else {
      name.style.removeProperty('--marquee-duration');
    }
    const aboutName = document.querySelector('.about-heading h1');
    if (aboutName) {
      aboutName.style.removeProperty('font-size');
      const parent = aboutName.parentElement;
      const padding = parseFloat(window.getComputedStyle(parent).paddingRight) || 0;
      const width = parent.clientWidth - padding;
      const actual = aboutName.getBoundingClientRect().width;
      if (actual > width) {
        const fontSize = parseFloat(window.getComputedStyle(aboutName).fontSize);
        aboutName.style.fontSize = fontSize * width / actual + 'px';
      }
    }
  }

  function playIntro() {
    var root = document.documentElement;
    var boot = window.__introBoot;
    if (!root.classList.contains('intro-pending')) return;
    var body = document.body;
    var canvas = document.querySelector('.site-canvas');
    var frame = document.querySelector('.page-frame');
    var header = document.querySelector('.site-header');
    var navigation = ['brand', 'work', 'about', 'contact'].map(function (key) {
      return document.querySelector('.nav-' + key);
    });
    var navDurations = navigation.map(function (node) { return node && node.style.transitionDuration; });
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var mobile = phone.matches;
    var timing = INTRO_TIMING;
    var timers = [];
    var ended = false;
    var fading = false;
    var shown = false;
    var mask;
    var dots;
    var title;
    var name;
    var original = {
      rootOverflow: root.style.overflow,
      bodyOverflow: body.style.overflow,
      paddingRight: body.style.paddingRight,
      zIndex: header && header.style.zIndex
    };

    function clearTimers() {
      timers.forEach(function (timer) { window.clearTimeout(timer); });
      timers = [];
    }

    // 所有退出路径共用清理；计时器和字体回调都不能重新打开遮罩。
    function finish() {
      if (ended) return;
      ended = true;
      clearTimers();
      document.removeEventListener('click', skip, true);
      document.removeEventListener('keydown', skip, true);
      document.removeEventListener('touchmove', blockScroll, true);
      window.removeEventListener('resize', resize);
      window.removeEventListener('error', finish);
      window.removeEventListener('pagehide', finish);
      window.removeEventListener('pageshow', restorePage);
      if (reduced.removeEventListener) reduced.removeEventListener('change', motionChange);
      if (mask && mask.parentElement) mask.parentElement.removeChild(mask);
      root.classList.remove('intro-active');
      root.classList.remove('intro-fading');
      root.classList.remove('intro-revealed');
      root.style.overflow = original.rootOverflow;
      body.style.overflow = original.bodyOverflow;
      body.style.paddingRight = original.paddingRight;
      if (header) {
        header.classList.remove('intro-header');
        header.style.zIndex = original.zIndex;
      }
      navigation.forEach(function (node, index) {
        if (!node) return;
        node.classList.remove('intro-nav-visible');
        node.style.transitionDuration = navDurations[index];
      });
      if (boot) boot.release();
      delete window.__introBoot;
    }

    function later(callback, delay) {
      timers.push(window.setTimeout(function () {
        if (ended) return;
        try { callback(); } catch (error) { finish(); }
      }, delay));
    }

    function fadeOut() {
      if (ended || fading) return;
      fading = true;
      clearTimers();
      root.classList.add('intro-fading');
      later(finish, timing.maskFade);
    }

    // 桌面正常结束：大字留在终点，底色和网点淡出后交给真实页脚。
    function exit() {
      if (ended || fading) return;
      fading = true;
      clearTimers();
      root.classList.add('intro-revealed');
      mask.classList.add('intro-exit');
      later(finish, timing.exit);
    }

    function skip(event) {
      event.preventDefault();
      event.stopPropagation();
      fadeOut();
    }

    function blockScroll(event) { event.preventDefault(); }
    function motionChange() { if (reduced.matches) finish(); }
    function restorePage(event) { if (event.persisted) finish(); }

    function geometry() {
      // 页面隐藏时仍参与布局；先完成真实页脚适配，再测量动画终点。
      updateLayout();
      var bounds = canvas.getBoundingClientRect();
      var available = frame.getBoundingClientRect();
      var height = window.innerHeight;
      mask.style.left = -bounds.left + 'px';
      mask.style.top = -bounds.top + 'px';
      mask.style.width = root.clientWidth + 'px';
      mask.style.height = height + 'px';
      title.style.width = available.width + 'px';
      // offsetWidth 不受父级 translate / scale 影响，纸色阶段 resize 也能重算。
      var size = available.width * .36;
      name.style.fontSize = size + 'px';
      var measured = name.offsetWidth;
      if (measured > 0) size *= (available.width - 2) / measured;
      name.style.fontSize = size + 'px';
      var footer = document.querySelector('.footer-word');
      var target = footer.getBoundingClientRect();
      var targetSize = parseFloat(window.getComputedStyle(footer).fontSize);
      mask.style.setProperty('--intro-start-x', available.left + 'px');
      mask.style.setProperty('--intro-start-y', (height - size * .86) / 2 + 'px');
      mask.style.setProperty('--intro-target-x', target.left + 'px');
      mask.style.setProperty('--intro-target-y', target.top + 'px');
      mask.style.setProperty('--intro-target-scale', targetSize / size);
      if (dots) {
        var background = window.getComputedStyle(canvas);
        var cell = gridCell(canvas);
        dots.style.left = bounds.left + 'px';
        dots.style.top = bounds.top + 'px';
        dots.style.width = bounds.width + 'px';
        dots.style.height = bounds.height + 'px';
        dots.style.backgroundImage = background.backgroundImage;
        dots.style.backgroundPosition = background.backgroundPosition;
        dots.style.backgroundSize = cell + 'px ' + cell + 'px';
        dots.style.setProperty('--intro-cell', cell + 'px');
      }
    }

    function resize() {
      if (ended) return;
      try { geometry(); } catch (error) { finish(); }
    }

    function showName() {
      if (ended || fading || shown) return;
      shown = true;
      geometry();
      mask.classList.add('intro-name-visible');
      if (mobile) {
        later(fadeOut, timing.nameFade + timing.mobileHold);
        return;
      }
      later(function () {
        mask.classList.add('intro-paper');
        later(function () {
          header.classList.add('intro-header');
          header.style.zIndex = '101';
          navigation.forEach(function (node, index) {
            if (index === 0) node.classList.add('intro-nav-visible');
            else later(function () { node.classList.add('intro-nav-visible'); }, index * timing.navStagger);
          });
          later(exit, (navigation.length - 1) * timing.navStagger + timing.navFade + timing.afterNav);
        }, timing.paper + timing.navWait);
      }, timing.nameFade + timing.nameHold);
    }

    try {
      if (reduced.matches || !canvas || !frame || !header || navigation.some(function (node) { return !node; })) {
        finish();
        return;
      }
      // 补回滚动条所占宽度，锁定前后的画布和网点保持同一尺寸。
      window.scrollTo(0, 0);
      var gutter = Math.max(0, window.innerWidth - root.clientWidth);
      var padding = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = padding + gutter + 'px';
      root.style.overflow = 'hidden';
      // 由根元素锁滚动；body 不成为额外滚动容器，否则 sticky 终点会落到文档底部。
      body.style.overflow = 'visible';
      mask = element('div', 'intro-overlay');
      mask.setAttribute('aria-hidden', 'true');
      mask.style.setProperty('--intro-name-fade', timing.nameFade + 'ms');
      mask.style.setProperty('--intro-paper-time', timing.paper + 'ms');
      mask.style.setProperty('--intro-mask-fade', timing.maskFade + 'ms');
      mask.style.setProperty('--intro-exit-time', timing.exit + 'ms');
      if (!mobile) {
        dots = element('div', 'intro-grid');
        mask.appendChild(dots);
      }
      title = element('div', 'intro-title');
      name = element('span', 'intro-name', 'Zihan Zhu');
      name.lang = 'en';
      title.appendChild(name);
      mask.appendChild(title);
      canvas.appendChild(mask);
      root.classList.add('intro-active');
      navigation.forEach(function (node) { node.style.transitionDuration = timing.navFade + 'ms'; });
      geometry();
      // 先提交遮罩初始状态，再放开首页，防止首帧闪现。
      mask.getBoundingClientRect();
      document.addEventListener('click', skip, true);
      document.addEventListener('keydown', skip, true);
      document.addEventListener('touchmove', blockScroll, { capture: true, passive: false });
      window.addEventListener('resize', resize);
      window.addEventListener('error', finish);
      window.addEventListener('pagehide', finish);
      window.addEventListener('pageshow', restorePage);
      if (reduced.addEventListener) reduced.addEventListener('change', motionChange);
      if (boot) boot.release();

      later(showName, timing.black);
      var duration = timing.black + timing.nameFade + (mobile ? timing.mobileHold :
        timing.nameHold + timing.paper + timing.navWait + (navigation.length - 1) * timing.navStagger + timing.navFade + timing.afterNav);
      later(finish, duration + Math.max(timing.maskFade, timing.exit) * 2);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          if (ended) return;
          try {
            geometry();
            if (mobile && !fading) showName();
          } catch (error) { finish(); }
        }, function () { /* 超时或失败时继续使用备用字体。 */ });
      } else if (mobile) {
        later(showName, 0);
      }
    } catch (error) { finish(); }
  }

  function layoutWorkIntro() {
    const intro = document.querySelector('.work-intro');
    if (!intro) return;
    const heading = intro.querySelector('.work-heading');
    const metadata = intro.querySelector('.work-meta');
    const copy = intro.querySelector('.work-copy');
    const cell = gridCell(intro);
    if (!cell) return;
    function rows(node) { return Math.max(1, Math.ceil(node.getBoundingClientRect().height / cell)); }
    const titleRow = phone.matches ? 3 : 2;
    const titleRows = rows(heading);
    const metaRow = phone.matches ? titleRow + titleRows + 1 : titleRow;
    const metaRows = rows(metadata);
    const copyRow = Math.max(titleRow + titleRows, metaRow + metaRows) + (phone.matches ? 1 : 0);
    const copyRows = rows(copy);
    heading.style.gridRow = titleRow + ' / span ' + titleRows;
    metadata.style.gridRow = metaRow + ' / span ' + metaRows;
    copy.style.gridRow = copyRow + ' / span ' + copyRows;
    intro.style.setProperty('--intro-rows', copyRow + copyRows);
  }

  function layoutHomeIntro() {
    const grid = document.querySelector('.gallery-grid');
    if (!grid) return;
    const intro = grid.querySelector('.home-intro');
    const cell = gridCell(grid);
    if (!cell) return;
    // 窄桌面字体换行较多时增高画廊，简介起点和下方一格留白不变。
    const rows = Math.max(phone.matches ? 3 : 2, Math.ceil(intro.getBoundingClientRect().height / cell));
    const start = Number(phone.matches ? intro.dataset.mobileRow : intro.dataset.desktopRow);
    intro.style.gridRowEnd = 'span ' + rows;
    grid.style.setProperty(phone.matches ? '--mobile-home-rows' : '--home-rows', start + rows);
  }

  function layoutAbout() {
    const grid = document.querySelector('.about-grid');
    if (!grid) return;
    const groups = [
      ['.about-heading', '.about-portrait'],
      ['.about-intro'],
      ['.about-education', '.about-skills', '.about-traits'],
      ['.about-software', '.about-languages', '.about-contact']
    ];
    grid.style.removeProperty('--about-rows');
    groups.forEach(function (selectors) {
      selectors.forEach(function (selector) { grid.querySelector(selector).style.removeProperty('grid-row'); });
    });
    if (phone.matches) return;
    const cell = gridCell(grid);
    if (!cell) return;
    let row = 2;
    // 每组至少保留原定行数；窄桌面换行变多时，后续各栏一起下移。
    groups.forEach(function (selectors, index) {
      const nodes = selectors.map(function (selector) { return grid.querySelector(selector); });
      const rows = Math.max(index === 2 ? 4 : 3, ...nodes.map(function (node) {
        return Math.ceil(node.getBoundingClientRect().height / cell);
      }));
      nodes.forEach(function (node) { node.style.gridRow = row + ' / span ' + rows; });
      row += rows;
    });
    grid.style.setProperty('--about-rows', row);
  }

  function updateNavigation() {
    document.body.classList.toggle('is-scrolled', window.scrollY > 12);
    if (page !== 'about') return;
    const contactActive = window.location.hash === '#contact';
    ['about', 'contact'].forEach(function (item) {
      const link = document.querySelector('.nav-' + item);
      const active = item === (contactActive ? 'contact' : 'about');
      link.classList.toggle('is-current', active);
      if (active) link.setAttribute('aria-current', contactActive ? 'location' : 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function updateLayout() {
    layoutHomeIntro();
    fitFooter();
    layoutWorkIntro();
    layoutAbout();
  }

  if (page === 'home') {
    renderHome();
  }
  if (page === 'work') renderWork();
  setFooterTitle(footerTitle);
  updateLayout();
  if (page === 'home') playIntro();
  updateNavigation();
  let resizeFrame;
  window.addEventListener('resize', function () {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(updateLayout);
  });
  window.addEventListener('scroll', updateNavigation, { passive: true });
  window.addEventListener('hashchange', updateNavigation);
  // 离开任一页面时留个记号，之后回到首页时跳过开场动画（刷新首页除外）。
  window.addEventListener('pagehide', function () {
    try { window.sessionStorage.setItem('zihan-intro-skip', '1'); } catch (error) {}
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateLayout, function () { /* 字体失败时保留备用字体布局。 */ });
}());
