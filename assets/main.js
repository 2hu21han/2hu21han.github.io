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

  // 底部大字换名用「矢量变形」：把新旧名字的字形轮廓逐条配对，
  // 每条轮廓重采样成同样多的点，逐点插值，笔画始终是清晰的矢量边缘。
  const VMORPH = {
    duration: 700,
    samples: 72,         // 每条轮廓的采样点数
    wave: .35,           // 从左到右依次开始变形，占总时长的比例
    ease: function (t) { return (1 - Math.cos(Math.PI * t)) / 2; },
    // 变形途中改指另一张图：每个点带着当前的速度和方向，平滑地拐向新名字，
    // 不会先刹停再起步（三次 Hermite 曲线，起点速度等于转向前的速度，终点停稳）。
    retarget: { duration: 550, wave: 0, ease: function (t) { return t * t * (3 - 2 * t); } }
  };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const glyphRingCache = {};
  let vmorph = null;

  // 把字形路径（M/L/H/V/Q/Z，字体单位）展平成折线轮廓。
  function glyphRings(character) {
    if (glyphRingCache[character]) return glyphRingCache[character];
    const data = window.FOOTER_GLYPHS;
    const source = data && data.glyphs[character];
    if (source === undefined) return null;
    const tokens = source.match(/[MLHVQZ]|-?\d*\.?\d+/g) || [];
    const rings = [];
    let ring = null;
    let x = 0;
    let y = 0;
    let command = '';
    let index = 0;
    function number() { return parseFloat(tokens[index++]); }
    while (index < tokens.length) {
      if (/[MLHVQZ]/.test(tokens[index])) command = tokens[index++];
      if (command === 'M') {
        x = number(); y = number();
        ring = [[x, y]];
        rings.push(ring);
        command = 'L';
      } else if (command === 'L') {
        x = number(); y = number();
        ring.push([x, y]);
      } else if (command === 'H') {
        x = number();
        ring.push([x, y]);
      } else if (command === 'V') {
        y = number();
        ring.push([x, y]);
      } else if (command === 'Q') {
        const cx = number();
        const cy = number();
        const ex = number();
        const ey = number();
        for (let step = 1; step <= 6; step += 1) {
          const t = step / 6;
          const u = 1 - t;
          ring.push([u * u * x + 2 * u * t * cx + t * t * ex, u * u * y + 2 * u * t * cy + t * t * ey]);
        }
        x = ex; y = ey;
      } else if (command === 'Z') {
        command = '';
      } else {
        index += 1;
      }
    }
    glyphRingCache[character] = rings.filter(function (points) { return points.length > 2; });
    return glyphRingCache[character];
  }

  function ringArea(points) {
    let area = 0;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) area += points[j][0] * points[i][1] - points[i][0] * points[j][1];
    return area / 2;
  }

  // 按弧长把轮廓重采样成固定点数，方便两条轮廓逐点对应。
  function resample(points, count) {
    const lengths = [0];
    for (let i = 1; i <= points.length; i += 1) {
      const a = points[i - 1];
      const b = points[i % points.length];
      lengths.push(lengths[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    const total = lengths[points.length] || 1;
    const result = [];
    let segment = 0;
    for (let k = 0; k < count; k += 1) {
      const target = total * k / count;
      while (segment < points.length - 1 && lengths[segment + 1] < target) segment += 1;
      const a = points[segment];
      const b = points[(segment + 1) % points.length];
      const span = lengths[segment + 1] - lengths[segment] || 1;
      const t = (target - lengths[segment]) / span;
      result.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    return result;
  }

  function ringInfo(points, count) {
    const sampled = resample(points, count);
    let cx = 0;
    let cy = 0;
    sampled.forEach(function (point) { cx += point[0]; cy += point[1]; });
    return { points: sampled, cx: cx / count, cy: cy / count, area: ringArea(points) };
  }

  // 每个名字的轮廓只量一次：在一份看不见的大字副本里排版，把每个字母换算成
  // 相对文字轨道的像素坐标后存起来；换名时只需加上轨道当前的位移，不再临时测量。
  let shapeCache = {};
  let pairCache = {};
  let shapeSize = '';
  let measureBox = null;
  let warmTitles = [];
  let warmQueued = false;

  function fontsReady() { return !document.fonts || document.fonts.status === 'loaded'; }

  function footerShape(name, text) {
    const data = window.FOOTER_GLYPHS;
    const available = name.clientWidth;
    const fontSize = window.getComputedStyle(name).fontSize;
    const sizeKey = fontSize + '|' + available;
    if (sizeKey !== shapeSize) {
      // 窗口尺寸变了，旧的坐标全部作废，空闲时重新预算。
      shapeCache = {};
      pairCache = {};
      shapeSize = sizeKey;
      queueWarm();
    }
    if (shapeCache[text]) return shapeCache[text];
    if (!measureBox || measureBox.parentNode !== name.parentNode) {
      if (measureBox) measureBox.remove();
      measureBox = name.cloneNode(true);
      measureBox.querySelectorAll('svg').forEach(function (node) { node.remove(); });
      if (!measureBox.querySelector('.footer-copy')) {
        const extra = element('span', 'footer-word footer-copy');
        measureBox.querySelector('.footer-track').appendChild(extra);
      }
      name.parentNode.appendChild(measureBox);
    }
    measureBox.className = name.className;
    measureBox.classList.remove('marquee', 'marquee-hold', 'vmorphing');
    measureBox.classList.add('footer-measure');
    measureBox.style.cssText = name.style.cssText;
    measureBox.style.width = available + 'px';
    const word = measureBox.querySelector('.footer-word');
    const copy = measureBox.querySelector('.footer-copy');
    word.textContent = text;
    copy.textContent = text;
    const scrolling = available > 0 && word.getBoundingClientRect().width > available;
    measureBox.classList.toggle('marquee', scrolling);
    const origin = measureBox.querySelector('.footer-track').getBoundingClientRect();
    const size = parseFloat(fontSize) || 100;
    const scale = size / data.upm;
    const ascent = data.ascent / data.upm * size;
    const rings = [];
    const range = document.createRange();
    const parts = scrolling ? [word, copy] : [word];
    for (const part of parts) {
      const node = part.firstChild;
      if (!node || node.nodeType !== 3) continue;
      let offset = 0;
      for (const character of Array.from(node.data)) {
        const length = character.length;
        if (!/\s/.test(character)) {
          const shapes = glyphRings(character);
          if (!shapes) return null;
          range.setStart(node, offset);
          range.setEnd(node, offset + length);
          const rect = range.getBoundingClientRect();
          const originX = rect.left - origin.left;
          const baseline = rect.top - origin.top + ascent;
          shapes.forEach(function (shape) {
            rings.push(shape.map(function (point) { return [originX + point[0] * scale, baseline - point[1] * scale]; }));
          });
        }
        offset += length;
      }
    }
    const shape = rings.map(function (points) { return ringInfo(points, VMORPH.samples); });
    if (fontsReady()) shapeCache[text] = shape;
    return shape;
  }

  // 文字轨道相对大字容器的位移（滚动中的名字会随时间变化）。
  function trackOffset(name) {
    const box = name.getBoundingClientRect();
    const track = name.querySelector('.footer-track').getBoundingClientRect();
    return [track.left - box.left, track.top - box.top];
  }

  function cachedPairs(name, fromText, toText) {
    const key = fromText + '\n' + toText;
    if (pairCache[key]) return pairCache[key];
    const from = footerShape(name, fromText);
    const to = footerShape(name, toText);
    if (!from || !to || !from.length || !to.length) return null;
    const pairs = pairRings(from, to);
    if (fontsReady()) pairCache[key] = pairs;
    return pairs;
  }

  // 首页载入后趁浏览器空闲，把每个作品名和「Zihan Zhu」之间的变形都提前算好，
  // 指向图片时只需查表，不会在图片开始过渡的那一帧卡一下。
  function queueWarm() {
    if (warmQueued || !warmTitles.length) return;
    warmQueued = true;
    const idle = window.requestIdleCallback || function (callback) { return window.setTimeout(callback, 50); };
    const begin = function () {
      const name = document.querySelector('.footer-name');
      if (!name) return;
      const jobs = [];
      warmTitles.forEach(function (title) {
        jobs.push(function () { cachedPairs(name, 'Zihan Zhu', title); });
        jobs.push(function () { cachedPairs(name, title, 'Zihan Zhu'); });
      });
      function run(deadline) {
        do {
          jobs.shift()();
        } while (jobs.length && deadline && deadline.timeRemaining && deadline.timeRemaining() > 6);
        if (jobs.length) idle(run);
        else warmQueued = false;
      }
      idle(run);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(begin);
    else begin();
  }

  function warmFooterMorph(titles) {
    if (!window.FOOTER_GLYPHS || phone.matches || reducedMotion.matches) return;
    warmTitles = titles.filter(function (title, index) { return title && titles.indexOf(title) === index && title !== 'Zihan Zhu'; });
    queueWarm();
  }

  // 外轮廓配外轮廓、字腔配字腔，各自按横向顺序一一对应（每条轮廓只出现一次，
  // 否则重叠的轮廓会把字腔填实）。多出来的轮廓从最近一对的位置缩成一点消失或从一点长出。
  function pairRings(from, to) {
    let biggest = null;
    from.concat(to).forEach(function (ring) { if (!biggest || Math.abs(ring.area) > Math.abs(biggest.area)) biggest = ring; });
    const sign = biggest ? Math.sign(biggest.area) : 1;
    // 变形中途的轮廓可能自交、面积正负不可靠，所以沿用它出发时记下的「外轮廓 / 字腔」身份。
    const isOuter = function (ring) { return typeof ring.outer === 'boolean' ? ring.outer : Math.sign(ring.area) === sign; };
    const extent = function (list) {
      let min = Infinity;
      let max = -Infinity;
      list.forEach(function (ring) { min = Math.min(min, ring.cx); max = Math.max(max, ring.cx); });
      return { min: min, span: Math.max(max - min, 1) };
    };
    const fromExtent = extent(from);
    const toExtent = extent(to);
    const nx = function (ring, e) { return Math.min(1, Math.max(0, (ring.cx - e.min) / e.span)); };
    const byX = function (a, b) { return a.cx - b.cx; };
    const pairs = [];
    [true, false].forEach(function (outer) {
      const a = from.filter(function (ring) { return isOuter(ring) === outer; }).sort(byX);
      const b = to.filter(function (ring) { return isOuter(ring) === outer; }).sort(byX);
      const flip = a.length > b.length;
      const small = flip ? b : a;
      const large = flip ? a : b;
      if (!small.length) {
        large.forEach(function (ring) { pairs.push(flip ? [ring, collapse(ring, ring), outer] : [collapse(ring, ring), ring, outer]); });
        return;
      }
      // 少的一边按比例散布到多的一边，保持左右顺序。
      const partner = new Array(large.length).fill(null);
      small.forEach(function (ring, i) {
        const j = small.length === 1 ? Math.round((large.length - 1) / 2) : Math.round(i * (large.length - 1) / (small.length - 1));
        partner[j] = ring;
        pairs.push(flip ? [large[j], ring, outer] : [ring, large[j], outer]);
      });
      large.forEach(function (ring, j) {
        if (partner[j]) return;
        let k = 1;
        while (!partner[j - k] && !partner[j + k]) k += 1;
        const near = partner[j - k] || partner[j + k];
        pairs.push(flip ? [ring, collapse(ring, near), outer] : [collapse(ring, near), ring, outer]);
      });
    });
    return pairs.map(function (pair) {
      const start = pair[0];
      const end = align(start, pair[1]);
      const position = (nx(start, fromExtent) + nx(pair[1], toExtent)) / 2;
      return { from: start.points, vel: start.vel || null, to: end, position: position, outer: pair[2] };
    });
  }

  // 一条轮廓的「零尺寸」版本：所有点收在 at 的重心上。
  function collapse(ring, at) {
    return {
      points: ring.points.map(function () { return [at.cx, at.cy]; }),
      cx: at.cx, cy: at.cy, area: ring.area, outer: ring.outer
    };
  }

  // 旋转目标轮廓的起点，让两条轮廓（各自以重心为原点）逐点距离最小，避免变形时扭成一团。
  // 比较前先把两条轮廓各自缩放到同样大小，大小悬殊的字母也能找到相似的起点。
  // 先隔几个点粗找，再在最好的位置附近逐点细找，比逐个起点全量比较快得多。
  function align(from, to) {
    const count = from.points.length;
    const normalize = function (ring) {
      let sum = 0;
      ring.points.forEach(function (p) { sum += (p[0] - ring.cx) * (p[0] - ring.cx) + (p[1] - ring.cy) * (p[1] - ring.cy); });
      const radius = Math.sqrt(sum / count) || 1;
      const flat = new Float64Array(count * 2);
      ring.points.forEach(function (p, i) { flat[i * 2] = (p[0] - ring.cx) / radius; flat[i * 2 + 1] = (p[1] - ring.cy) / radius; });
      return flat;
    };
    const a = normalize(from);
    const b = normalize(to);
    function cost(shift, step, limit) {
      let total = 0;
      for (let i = 0; i < count && total < limit; i += step) {
        const j = ((i + shift) % count) * 2;
        const dx = a[i * 2] - b[j];
        const dy = a[i * 2 + 1] - b[j + 1];
        total += dx * dx + dy * dy;
      }
      return total;
    }
    let coarse = 0;
    let bestCost = Infinity;
    for (let shift = 0; shift < count; shift += 3) {
      const value = cost(shift, 4, bestCost);
      if (value < bestCost) { bestCost = value; coarse = shift; }
    }
    let bestShift = coarse;
    bestCost = Infinity;
    for (let delta = -2; delta <= 2; delta += 1) {
      const shift = (coarse + delta + count) % count;
      const value = cost(shift, 1, bestCost);
      if (value < bestCost) { bestCost = value; bestShift = shift; }
    }
    const result = [];
    for (let i = 0; i < count; i += 1) result.push(to.points[(i + bestShift) % count]);
    return result;
  }

  function pairLocal(state, pair, t) {
    const motion = state.motion;
    return Math.min(1, Math.max(0, (t - motion.wave * pair.position) / (1 - motion.wave)));
  }

  // 位置 = 起点 + (终点 − 起点)·缓动 + 起始速度·时长·h10；h10 让起点速度与转向前一致、终点速度归零。
  function pointAt(state, pair, t) {
    const s = pairLocal(state, pair, t);
    const move = state.motion.ease(s);
    const carry = pair.vel ? (s * s * s - 2 * s * s + s) * state.motion.duration * (1 - state.motion.wave) : 0;
    return { move: move, carry: carry };
  }

  // 第 t（0–1）时刻的全部轮廓（大字容器坐标）；每对轮廓按各自的起始延迟走自己的进度。
  function morphRings(state, t) {
    const fo = state.fromOffset;
    const to = state.toOffset;
    return state.pairs.map(function (pair) {
      const k = pointAt(state, pair, t);
      return pair.from.map(function (p, i) {
        const q = pair.to[i];
        const v = pair.vel ? pair.vel[i] : null;
        const x = p[0] + fo[0];
        const y = p[1] + fo[1];
        return [x + (q[0] + to[0] - x) * k.move + (v ? v[0] * k.carry : 0), y + (q[1] + to[1] - y) * k.move + (v ? v[1] * k.carry : 0)];
      });
    });
  }

  // 每帧直接拼路径字符串，不生成中间数组。
  function morphPath(state, t) {
    const fo = state.fromOffset;
    const to = state.toOffset;
    const parts = [];
    state.pairs.forEach(function (pair) {
      const k = pointAt(state, pair, t);
      const from = pair.from;
      const target = pair.to;
      const vel = pair.vel;
      for (let i = 0; i < from.length; i += 1) {
        const x = from[i][0] + fo[0];
        const y = from[i][1] + fo[1];
        let nx = x + (target[i][0] + to[0] - x) * k.move;
        let ny = y + (target[i][1] + to[1] - y) * k.move;
        if (vel) { nx += vel[i][0] * k.carry; ny += vel[i][1] * k.carry; }
        parts.push((i ? 'L' : 'M') + nx.toFixed(1) + ' ' + ny.toFixed(1));
      }
      parts.push('Z');
    });
    return parts.join('');
  }

  // 打断时的起点：此刻每个点的位置，以及用前后相隔半帧的两个位置算出的速度（像素/毫秒）。
  // 点的顺序原样保留（不重新采样），速度才能逐点对上。
  function liveRings(state) {
    const t = Math.min(1, Math.max(0, (performance.now() - state.begin) / state.motion.duration));
    const h = 8 / state.motion.duration;
    const now = morphRings(state, t);
    const before = morphRings(state, Math.max(0, t - h));
    const span = (t - Math.max(0, t - h)) * state.motion.duration || 1;
    return now.map(function (points, r) {
      let cx = 0;
      let cy = 0;
      points.forEach(function (p) { cx += p[0]; cy += p[1]; });
      return {
        points: points,
        vel: points.map(function (p, i) { return [(p[0] - before[r][i][0]) / span, (p[1] - before[r][i][1]) / span]; }),
        cx: cx / points.length,
        cy: cy / points.length,
        area: ringArea(points),
        outer: state.pairs[r].outer
      };
    });
  }

  function endMorph(name) {
    if (!vmorph) return;
    window.cancelAnimationFrame(vmorph.frame);
    vmorph.svg.remove();
    name.classList.remove('vmorphing', 'marquee-hold');
    vmorph = null;
  }

  // 同一字号换名；重复文字仅用于无缝滚动，整块大字对读屏隐藏。
  function setFooterTitle(text, animate) {
    const name = document.querySelector('.footer-name');
    if (!name) return;
    const track = name.querySelector('.footer-track');
    const word = name.querySelector('.footer-word');
    let copy = name.querySelector('.footer-copy');
    if (!copy) {
      copy = element('span', 'footer-word footer-copy');
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
    }
    function swap() {
      footerTitle = text;
      word.textContent = text;
      copy.textContent = text;
      fitFooter();
    }
    const motion = animate && !phone.matches && !reducedMotion.matches && window.FOOTER_GLYPHS;
    if (!motion) {
      endMorph(name);
      swap();
      return;
    }
    if (text === footerTitle) return;

    // 起点：正在变形就从当前这一帧的形状接着变（只这种情况需要现算配对），
    // 否则直接用预先算好的「旧名字 → 新名字」配对。
    const fromText = vmorph ? null : footerTitle;
    let liveFrom = null;
    let fromOffset = [0, 0];
    if (vmorph) {
      window.cancelAnimationFrame(vmorph.frame);
      liveFrom = liveRings(vmorph);
    } else {
      fromOffset = trackOffset(name);
    }
    swap();
    name.classList.toggle('marquee-hold', name.classList.contains('marquee'));
    const toOffset = trackOffset(name);
    let pairs = null;
    if (fromText !== null) {
      pairs = cachedPairs(name, fromText, text);
    } else {
      const to = footerShape(name, text);
      if (to && to.length && liveFrom.length) pairs = pairRings(liveFrom, to);
    }
    if (!pairs) {
      endMorph(name);
      return;
    }

    let svg = vmorph && vmorph.svg;
    if (!svg) {
      const ns = 'http://www.w3.org/2000/svg';
      svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('class', 'footer-morph');
      svg.setAttribute('aria-hidden', 'true');
      svg.appendChild(document.createElementNS(ns, 'path'));
      name.appendChild(svg);
    }
    const path = svg.firstChild;
    const pace = fromText === null ? VMORPH.retarget : VMORPH;
    const begin = performance.now();
    const state = { svg: svg, pairs: pairs, fromOffset: fromOffset, toOffset: toOffset, motion: pace, begin: begin, t: 0, frame: 0 };
    vmorph = state;
    name.classList.add('vmorphing');
    path.setAttribute('d', morphPath(state, 0));
    function step(now) {
      if (vmorph !== state) return;
      state.t = Math.min(1, Math.max(0, (now - begin) / pace.duration));
      path.setAttribute('d', morphPath(state, state.t));
      if (state.t < 1) {
        state.frame = window.requestAnimationFrame(step);
        return;
      }
      endMorph(name);
    }
    state.frame = window.requestAnimationFrame(step);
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

  // 图片直接放进格子，首帧就在 DOM 里，页面过渡能拿到它；加载失败才换成占位。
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
    if (typeof path !== 'string' || !path.trim()) {
      fallback();
      return box;
    }
    const image = document.createElement('img');
    image.alt = alt;
    image.decoding = 'async';
    image.addEventListener('error', fallback, { once: true });
    image.src = path;
    box.appendChild(image);
    return box;
  }

  // 首页图标和详情页主图共用一个过渡名，浏览器在两页之间把它放大或缩回。
  const HERO = 'project-hero';
  function projectIdFrom(url) {
    try {
      const parsed = new URL(url, window.location.href);
      return /work\.html$/.test(parsed.pathname) ? parsed.searchParams.get('id') : null;
    } catch (error) { return null; }
  }
  function nameHomeTile(id) {
    document.querySelectorAll('.project-link img').forEach(function (image) { image.style.removeProperty('view-transition-name'); });
    if (!id) return;
    const link = document.querySelector('.project-link[data-project-id="' + CSS.escape(id) + '"]');
    const image = link && link.querySelector('img');
    if (image && link.getBoundingClientRect().bottom > 0 && link.getBoundingClientRect().top < window.innerHeight) image.style.viewTransitionName = HERO;
  }
  function setupHeroTransition() {
    // 地址栏跳转等情况浏览器会跳过过渡，并让这些 promise 失败；接住它们，免得控制台报错。
    const quiet = function (event) {
      const transition = event.viewTransition;
      if (!transition) return;
      [transition.ready, transition.finished, transition.updateCallbackDone].forEach(function (promise) {
        if (promise) promise.catch(function () {});
      });
    };
    window.addEventListener('pageswap', quiet);
    window.addEventListener('pagereveal', quiet);
    if (page === 'home') {
      // 离开首页：只给要去的那个作品命名；回到首页：给刚看过的作品命名。
      window.addEventListener('pageswap', function (event) {
        const target = event.activation && event.activation.entry ? projectIdFrom(event.activation.entry.url) : null;
        nameHomeTile(target);
      });
      window.addEventListener('pagereveal', function (event) {
        const from = window.navigation && window.navigation.activation && window.navigation.activation.from;
        nameHomeTile(event.viewTransition && from ? projectIdFrom(from.url) : null);
        if (event.viewTransition) {
          const clear = function () { nameHomeTile(null); };
          event.viewTransition.finished.then(clear, clear);
        }
      });
    }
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
    let restTimer = 0;
    // 指向作品立即换名；离开后稍等再回到名字，相邻作品之间移动时不会先闪回。
    function updateFooter(instant) {
      const active = hover.matches && (hovered || focused);
      window.clearTimeout(restTimer);
      if (active || instant) {
        setFooterTitle(active ? active.dataset.hover : 'Zihan Zhu', !instant);
        return;
      }
      restTimer = window.setTimeout(function () { setFooterTitle('Zihan Zhu', true); }, 160);
    }
    if (hover.addEventListener) hover.addEventListener('change', function () {
      hovered = null;
      focused = null;
      updateFooter(true);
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
      if (project.icon) link.classList.add('is-icon');
      figure.appendChild(media(project.icon || project.cover, label, home.tone, project.title + ' · ' + project.category + ' 封面'));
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
    const hero = element('section', 'work-hero module-grid' + (project.icon ? ' is-icon' : ''));
    hero.setAttribute('aria-label', '作品主图');
    const heroFigure = element('figure', 'work-hero-figure');
    const heroImage = document.createElement('img');
    heroImage.alt = project.title + ' · ' + project.category;
    heroImage.src = project.icon || project.cover;
    heroImage.style.viewTransitionName = HERO;
    heroFigure.appendChild(heroImage);
    hero.appendChild(heroFigure);
    main.appendChild(hero);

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
    // 有 gallery 的作品按图片原比例手排，整图显示；手机上整宽依次排列。
    const curated = Array.isArray(project.gallery) && project.gallery.length;
    let mobileNext = 1;
    (curated ? project.gallery : Array.isArray(project.images) ? project.images : []).forEach(function (item, imageIndex) {
      const path = curated ? item.src : item;
      let desktop = placements[imageIndex] || { col: imageIndex % 2 ? 8 : 2, row: 14 + (imageIndex - 3) * 7, w: 8, h: 6 };
      let mobile = { col: imageIndex % 3 === 2 ? 2 : 1, row: imageIndex * 4 + 1, w: imageIndex % 3 === 0 ? 4 : 3, h: 3 };
      if (curated) {
        desktop = { col: item.col, row: item.row, w: item.w, h: item.h };
        mobile = { col: 1, row: mobileNext, w: 4, h: Math.max(2, Math.round(4 * item.h / item.w)) };
        mobileNext += mobile.h + 1;
      }
      const figure = element('figure', 'work-image' + (curated ? ' is-whole' : ''));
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
    const titleRow = 1;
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
  setupHeroTransition();
  setFooterTitle(footerTitle);
  updateLayout();
  if (page === 'home') warmFooterMorph(Array.from(document.querySelectorAll('.project-link')).map(function (link) { return link.dataset.hover; }));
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
