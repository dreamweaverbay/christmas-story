// One small interactive scene per night. Each scene draws into an 800x500 SVG
// and calls api.done() when the kids finish it.
(function () {
  const { peg, angel, starShape, bauble, giftArt } = window.ART;
  const { DAYS } = window.STORY;
  const NS = 'http://www.w3.org/2000/svg';

  // ---------- helpers ----------
  function makeSVG(root, bg) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 800 500');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.classList.add('scene-svg');
    root.style.setProperty('--scene-bg', bg || '#1D2547');
    root.appendChild(svg);
    return svg;
  }
  function add(parent, html) {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = html;
    parent.appendChild(g);
    return g;
  }
  const ease = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function tween(ms, fn, then, timers) {
    const t0 = performance.now();
    let id;
    const step = now => {
      const t = Math.min(1, (now - t0) / ms);
      fn(t);
      if (t < 1) { id = requestAnimationFrame(step); timers.raf.add(id); }
      else if (then) then();
    };
    id = requestAnimationFrame(step); timers.raf.add(id);
  }
  function later(ms, fn, timers) { const id = setTimeout(fn, ms); timers.to.add(id); }
  function tapOn(el, fn) {
    el.style.cursor = 'pointer';
    el.addEventListener('pointerdown', e => { e.preventDefault(); fn(e); });
  }
  function nightSky(svg, top, bottom) {
    add(svg, `<defs><linearGradient id="skyG" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="500"><stop offset="0" stop-color="${top || '#18204A'}"/><stop offset="1" stop-color="${bottom || '#3A4A86'}"/></linearGradient></defs><rect x="-1600" y="-1600" width="4000" height="3700" fill="url(#skyG)"/>` +
      Array.from({ length: 70 }, (_, i) => {
        const x = (i * 197) % 1600 - 400, y = (i * 83) % 260, r = (i % 3) * 0.5 + 0.7;
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.25 + (i % 4) * 0.12}"/>`;
      }).join(''));
  }
  // The night's ornament drawn inline at x,y.
  function ornInline(day, x, y, r) {
    const d = DAYS[day];
    if (d.topper) return `<g transform="translate(${x} ${y})"><circle r="${r * 1.3}" fill="url(#g-glow)"/>${starShape(r, 'star-lit')}</g>`;
    if (d.bonus) return `<g transform="translate(${x - r} ${y - r}) scale(${r / 50})">${giftArt()}</g>`;
    return `<g transform="translate(${x} ${y})">${bauble(day, r)}</g>`;
  }
  // Breaks text into lines no wider than maxW (measured with the real font). Returns the widest line.
  function wrapText(textEl, text, maxW, x, lineH) {
    const words = text.split(' ');
    textEl.textContent = '';
    const probe = document.createElementNS(NS, 'tspan');
    textEl.appendChild(probe);
    const width = str => { probe.textContent = str; return probe.getComputedTextLength(); };
    const breakAt = limit => {
      const out = []; let c = '';
      words.forEach(w => {
        const next = c ? c + ' ' + w : w;
        if (c && width(next) > limit) { out.push(c); c = w; } else c = next;
      });
      if (c) out.push(c);
      return out;
    };
    let lines = breakAt(maxW);
    // Even out the lines so the last one isn't a single stray word.
    if (lines.length > 1) {
      let lo = maxW / lines.length, hi = maxW;
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2;
        if (breakAt(mid).length > lines.length) lo = mid; else hi = mid;
      }
      lines = breakAt(hi);
    }
    let widest = 0;
    lines.forEach(l => { widest = Math.max(widest, width(l)); });
    probe.remove();
    lines.forEach((l, i) => {
      const t = document.createElementNS(NS, 'tspan');
      t.setAttribute('x', x);
      if (i) t.setAttribute('dy', lineH);
      t.textContent = l;
      textEl.appendChild(t);
    });
    return { lines: lines.length, width: widest };
  }
  // Speech bubble whose bottom edge sits at y+22, with its tail pointing at x. It grows to fit the text.
  function verseBubble(svg, x, y, text, w) {
    const maxW = Math.min(Math.max(w || 300, 460), 720);
    const g = add(svg, `<g class="bubble" opacity="0"><rect fill="#FFF8E7" rx="28"/><path fill="#FFF8E7"/><text text-anchor="middle" class="bubble-text"></text></g>`).firstChild;
    const rect = g.querySelector('rect'), tail = g.querySelector('path'), t = g.querySelector('text');
    let bx = x;
    const fit = wrapText(t, text, maxW - 48, bx, 30);
    const bw = Math.min(760, Math.max(140, fit.width + 56)), H = 26 + 30 * fit.lines;
    bx = Math.min(Math.max(x, 20 + bw / 2), 780 - bw / 2);
    t.querySelectorAll('tspan').forEach(sp => sp.setAttribute('x', bx));
    const top = y + 22 - H;
    t.setAttribute('y', top + 36);
    rect.setAttribute('x', bx - bw / 2); rect.setAttribute('y', top); rect.setAttribute('width', bw); rect.setAttribute('height', H);
    rect.setAttribute('rx', Math.min(28, H / 2));
    const tx = Math.min(Math.max(x, bx - bw / 2 + 30), bx + bw / 2 - 30);
    tail.setAttribute('d', `M${tx - 10} ${y + 20} L${tx + 4} ${y + 40} L${tx + 14} ${y + 20}Z`);
    return g;
  }
  // A rounded label that fits its text, centered on x with its bottom at y.
  function label(svg, x, y, text, maxW, cls) {
    const g = add(svg, `<g opacity="0"><rect fill="#FFF8E7"/><text text-anchor="middle" class="${cls || 'sign-text'}"></text></g>`).firstChild;
    const rect = g.querySelector('rect'), t = g.querySelector('text');
    const fs = parseFloat(getComputedStyle(t).fontSize) || 20, lh = Math.round(fs * 1.25);
    const fit = wrapText(t, text, (maxW || 700) - 40, x, lh);
    const bw = fit.width + 40, H = lh * fit.lines + fs * 0.9;
    const top = y - H;
    t.setAttribute('y', top + fs * 0.45 + fs * 0.8);
    rect.setAttribute('x', x - bw / 2); rect.setAttribute('y', top); rect.setAttribute('width', bw); rect.setAttribute('height', H);
    rect.setAttribute('rx', Math.min(18, H / 2));
    return g;
  }
  function burst(svg, x, y, timers, color) {
    const g = add(svg, Array.from({ length: 12 }, (_, i) => {
      const a = i / 12 * Math.PI * 2;
      return `<line x1="${x}" y1="${y}" x2="${x + Math.cos(a) * 10}" y2="${y + Math.sin(a) * 10}" stroke="${color || '#FFE9A8'}" stroke-width="4" stroke-linecap="round" data-a="${a}"/>`;
    }).join(''));
    const lines = [...g.querySelectorAll('line')];
    tween(600, t => {
      const e = ease(t);
      lines.forEach(l => {
        const a = +l.dataset.a;
        l.setAttribute('x1', x + Math.cos(a) * (20 + e * 50)); l.setAttribute('y1', y + Math.sin(a) * (20 + e * 50));
        l.setAttribute('x2', x + Math.cos(a) * (34 + e * 80)); l.setAttribute('y2', y + Math.sin(a) * (34 + e * 80));
      });
      g.setAttribute('opacity', 1 - t);
    }, () => g.remove(), timers);
  }

  // ---------- Night 1: An angel visits Mary ----------
  // Tap five stars. Each one flies toward a growing light until Gabriel appears.
  function angelScene(root, api) {
    const T = api.timers;
    const svg = makeSVG(root, '#18204A');
    nightSky(svg);
    // hills + Nazareth house
    add(svg, `
      <path d="M-1600 350 L0 360 Q180 300 380 350 T800 330 L2400 330 V2000 H-1600Z" fill="#2A3366"/>
      <path d="M-1600 420 L0 420 Q240 380 480 410 T800 400 L2400 400 V2000 H-1600Z" fill="#232B57"/>
      <g class="house">
        <rect x="90" y="250" width="260" height="190" fill="#C9A27A"/>
        <rect x="80" y="238" width="280" height="18" rx="3" fill="#A7835C"/>
        <rect x="100" y="226" width="40" height="14" fill="#A7835C"/>
        <path d="M188 440 V340 Q218 312 248 340 V440Z" fill="#4A3424"/>
        <rect x="270" y="300" width="50" height="46" rx="4" fill="#F4C75A" class="window-glow"/>
        <path d="M295 300 V346 M270 323 H320" stroke="#A7835C" stroke-width="4"/>
        <rect x="114" y="300" width="44" height="40" rx="4" fill="#F4C75A" opacity=".85"/>
      </g>
      <g class="olive"><rect x="404" y="360" width="10" height="70" fill="#5A3E2A"/><ellipse cx="410" cy="350" rx="40" ry="28" fill="#3E6B52"/><ellipse cx="392" cy="336" rx="22" ry="16" fill="#4C7D60"/></g>
    `);
    add(svg, peg({ x: 218, y: 446, h: 120, robe: '#4C7BD9', cloth: '#DCE6F7', skin: '#B9825A' }));

    // gathering light
    const GX = 600, GY = 270;
    const glow = add(svg, `<circle cx="${GX}" cy="${GY}" r="0" fill="url(#g-glow)"/>`).firstChild;
    const angelG = add(svg, `<g opacity="0">${angel(GX, 440, 190)}</g>`).firstChild;
    const bubble = verseBubble(svg, 560, 70, 'Don’t be afraid, Mary!', 330);

    const STARS = [[100, 90], [250, 160], [410, 110], [530, 190], [720, 96]];
    let found = 0;
    api.meter(0, STARS.length);
    STARS.forEach(([x, y], i) => {
      const g = add(svg, `<g class="tgt tap-star${i === 0 ? ' pulse' : ''}" transform="translate(${x} ${y})"><circle r="44" fill="transparent"/><circle r="26" fill="url(#g-glow)" opacity=".7"/>${starShape(20, 'star-lit')}</g>`).firstChild;
      let used = false;
      tapOn(g, () => {
        if (used) return; used = true;
        g.classList.remove('pulse');
        api.sfx.chime(found);
        const n = ++found;
        api.meter(n, STARS.length);
        const nextStar = svg.querySelectorAll('.tap-star:not(.used)');
        g.classList.add('used');
        const pending = [...nextStar].find(s => s !== g);
        if (pending) pending.classList.add('pulse');
        tween(api.reduced ? 1 : 700, t => {
          const e = easeInOut(t);
          const cx = x + (GX - x) * e, cy = y + (GY - y) * e - Math.sin(Math.PI * t) * 60;
          g.setAttribute('transform', `translate(${cx} ${cy}) scale(${1 - 0.6 * e})`);
        }, () => {
          g.remove();
          const r0 = +glow.getAttribute('r'), r1 = 34 * n;
          tween(400, t => glow.setAttribute('r', r0 + (r1 - r0) * ease(t)), null, T);
          if (n === STARS.length) reveal();
        }, T);
      });
    });

    function reveal() {
      api.hint('');
      api.sfx.glory();
      const flash = add(svg, '<rect x="-1600" y="-1600" width="4000" height="3700" fill="#FFF8E0" opacity="0"/>').firstChild;
      tween(api.reduced ? 1 : 900, t => flash.setAttribute('opacity', Math.sin(Math.PI * t) * 0.85), () => flash.remove(), T);
      later(300, () => {
        tween(api.reduced ? 1 : 900, t => {
          const e = ease(t);
          angelG.setAttribute('opacity', e);
          angelG.setAttribute('transform', `translate(${GX * (1 - (0.7 + 0.3 * e))} ${440 * (1 - (0.7 + 0.3 * e))}) scale(${0.7 + 0.3 * e})`);
        }, null, T);
      }, T);
      later(1300, () => { tween(400, t => bubble.setAttribute('opacity', t), null, T); api.sfx.sparkle(); }, T);
      later(3000, () => api.done(), T);
    }
    api.hint('Tap the stars');
  }

  // ---------- Fallback: unwrap the ornament ----------
  function giftScene(root, api) {
    const T = api.timers;
    const svg = makeSVG(root, '#18204A');
    nightSky(svg);
    add(svg, '<path d="M-1600 400 L0 400 Q400 360 800 400 L2400 400 V2000 H-1600Z" fill="#232B57"/>');
    const glow = add(svg, '<circle cx="400" cy="290" r="0" fill="url(#g-glow)"/>').firstChild;
    const orn = add(svg, `<g opacity="0">${ornInline(api.day, 400, 270, 60)}</g>`).firstChild;
    const box = add(svg, `<g class="gift-box pulse-soft">
      <rect x="310" y="290" width="180" height="130" rx="8" fill="#B8445A"/>
      <rect x="390" y="290" width="20" height="130" fill="#F4C75A"/>
      <g class="lid"><rect x="296" y="262" width="208" height="36" rx="6" fill="#D45A70"/><rect x="390" y="262" width="20" height="36" fill="#F4C75A"/>
      <path d="M400 262 C376 222 340 236 360 256 C372 262 392 262 400 262 C408 262 428 262 440 256 C460 236 424 222 400 262Z" fill="none" stroke="#F4C75A" stroke-width="8"/></g>
      <rect x="280" y="210" width="240" height="230" fill="transparent"/></g>`).firstChild;
    const lid = box.querySelector('.lid');
    let taps = 0;
    api.meter(0, 3);
    tapOn(box, () => {
      if (taps >= 3) return;
      taps++;
      api.meter(taps, 3);
      api.sfx.chime(taps + 1);
      box.classList.remove('pulse-soft');
      box.classList.remove('wobble'); void box.getBoundingClientRect(); box.classList.add('wobble');
      if (taps === 3) {
        api.hint('');
        tween(api.reduced ? 1 : 700, t => {
          const e = ease(t);
          lid.setAttribute('transform', `translate(${e * 160} ${-e * 220}) rotate(${e * 40} 400 280)`);
          lid.setAttribute('opacity', 1 - t);
        }, null, T);
        later(250, () => {
          api.sfx.sparkle();
          tween(api.reduced ? 1 : 900, t => {
            const e = ease(t);
            glow.setAttribute('r', e * 170);
            orn.setAttribute('opacity', e);
            orn.setAttribute('transform', `translate(0 ${-60 * e})`);
          }, null, T);
        }, T);
        later(2000, () => api.done(), T);
      }
    });
    api.hint('Tap the gift');
  }

  const SCENES = { angel: angelScene, gift: giftScene };

  // ---------- shared building blocks for the other nights ----------
  function sky(svg, top, bottom, stars) {
    const id = 'sk' + Math.random().toString(36).slice(2, 7);
    let h = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="430"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect x="-1600" y="-1600" width="4000" height="3700" fill="url(#${id})"/>`;
    if (stars) h += Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 197) % 1600 - 400}" cy="${(i * 83) % 260}" r="${(i % 3) * 0.5 + 0.7}" fill="#fff" opacity="${0.25 + (i % 4) * 0.12}"/>`).join('');
    return add(svg, h);
  }
  function ground(svg, y, color, bump) {
    const b = bump == null ? 30 : bump;
    return add(svg, `<path d="M-1600 ${y} L0 ${y} Q200 ${y - b} 400 ${y} T800 ${y} L2400 ${y} V2000 H-1600Z" fill="${color}"/>`);
  }
  // Arms a tappable element once. Returns a disarm function.
  function target(el, fn, glow) {
    el.classList.add('tgt');
    if (glow !== false) el.classList.add('tgt-glow');
    el.style.cursor = 'pointer';
    let used = false;
    const h = e => {
      e.preventDefault();
      if (used) return; used = true;
      el.classList.remove('tgt', 'tgt-glow');
      el.classList.add('done-t');
      el.style.cursor = '';
      fn(e);
    };
    el.addEventListener('pointerdown', h);
    return () => { used = true; el.classList.remove('tgt', 'tgt-glow'); };
  }
  // Tap targets one after another. onTap may return a delay (ms) before the next one arms.
  function sequence(api, els, onTap, onAll, o) {
    o = o || {};
    const base = o.base || 0, total = o.total || els.length;
    api.meter(base, total);
    (function arm(k) {
      target(els[k], () => {
        api.sfx.chime(base + k);
        api.meter(base + k + 1, total);
        const wait = onTap(k, els[k]) || 0;
        later(wait, () => { if (k + 1 < els.length) arm(k + 1); else onAll(); }, api.timers);
      }, o.glow);
    })(0);
  }
  // Tap targets in any order.
  function anyOrder(api, els, onTap, onAll, o) {
    o = o || {};
    const base = o.base || 0, total = o.total || els.length;
    let n = 0;
    api.meter(base, total);
    els.forEach((el, k) => target(el, () => {
      api.sfx.chime(base + n);
      const idx = n++;
      api.meter(base + n, total);
      const wait = onTap(k, el, idx) || 0;
      if (n === els.length) later(wait, onAll, api.timers);
    }, o.glow));
  }
  function svgPoint(svg, e) {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  // Drag el to (tx, ty). A plain tap also works: it glides there by itself.
  function dragTo(svg, api, el, tx, ty, onDrop, o) {
    o = o || {};
    const bb = el.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
    let dx = 0, dy = 0, start = null, done = false;
    el.classList.add('tgt', 'tgt-glow');
    el.style.cursor = 'grab';
    const set = () => el.setAttribute('transform', `translate(${dx} ${dy})`);
    const finish = () => {
      done = true; el.classList.remove('tgt', 'tgt-glow'); el.classList.add('done-t'); el.style.cursor = '';
      const fx = dx, fy = dy, ex = tx - cx, ey = ty - cy;
      tween(api.reduced ? 1 : 380, t => { const e = ease(t); dx = fx + (ex - fx) * e; dy = fy + (ey - fy) * e; set(); }, onDrop, api.timers);
    };
    el.addEventListener('pointerdown', e => {
      if (done) return;
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
      const p = svgPoint(svg, e); start = { x: p.x, y: p.y, dx, dy, moved: 0 };
      el.classList.remove('tgt-glow');
    });
    el.addEventListener('pointermove', e => {
      if (!start || done) return;
      const p = svgPoint(svg, e);
      dx = start.dx + p.x - start.x; dy = start.dy + p.y - start.y;
      if (o.axis === 'x') dy = 0;
      start.moved = Math.max(start.moved, Math.hypot(p.x - start.x, p.y - start.y));
      set();
    });
    const up = () => {
      if (!start || done) return;
      const moved = start.moved; start = null;
      const dist = Math.hypot(cx + dx - tx, cy + dy - ty);
      if (moved < 12 || dist < (o.radius || 90)) finish();
      else { el.classList.add('tgt-glow'); const fx = dx, fy = dy; tween(250, t => { dx = fx * (1 - t); dy = fy * (1 - t); set(); }, null, api.timers); }
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
  // Move a group by an offset over time.
  function slide(el, from, to, ms, api, then, arc) {
    tween(api.reduced ? 1 : ms, t => {
      const e = easeInOut(t);
      const x = from[0] + (to[0] - from[0]) * e, y = from[1] + (to[1] - from[1]) * e - (arc ? Math.sin(Math.PI * t) * arc : 0);
      const s = from[2] == null ? 1 : from[2] + ((to[2] == null ? 1 : to[2]) - from[2]) * e;
      el.setAttribute('transform', `translate(${x} ${y})` + (s !== 1 ? ` scale(${s})` : ''));
    }, then, api.timers);
  }
  function fadeIn(el, ms, api, then) { tween(api.reduced ? 1 : (ms || 500), t => el.setAttribute('opacity', t), then, api.timers); }
  function fadeOut(el, ms, api, then) { tween(api.reduced ? 1 : (ms || 500), t => el.setAttribute('opacity', 1 - t), then, api.timers); }
  function hearts(svg, x, y, api, n) {
    for (let i = 0; i < (n || 3); i++) {
      const g = add(svg, `<path d="M0 8 C-12 0 -12 -10 -6 -12 C-2 -13 0 -10 0 -8 C0 -10 2 -13 6 -12 C12 -10 12 0 0 8Z" fill="#F09AAE" transform="translate(${x} ${y})"/>`).firstChild;
      const ox = (i - ((n || 3) - 1) / 2) * 26;
      later(i * 150, () => tween(api.reduced ? 1 : 1300, t => {
        g.setAttribute('transform', `translate(${x + ox * t} ${y - 90 * t}) scale(${1 + t})`); g.setAttribute('opacity', 1 - t * t);
      }, () => g.remove(), api.timers), api.timers);
    }
  }
  function say(svg, api, x, y, text, w, wait) {
    const b = verseBubble(svg, x, y, text, w);
    later(wait || 0, () => { fadeIn(b, 400, api); api.sfx.sparkle(); }, api.timers);
    return b;
  }

  const ROBES = ['#8A5A44', '#4E7A64', '#C08B3E', '#6B5B95', '#A0522D', '#5D7B9D', '#9C6644', '#3F6E8C'];
  const CLOTHS = ['#E8DCC2', '#D9C2A3', '#C9A27A', '#E7D7C9', '#B9A58C'];
  const SKINS = ['#B9825A', '#A8724C', '#C68B59', '#9A6440', '#B07A50'];
  const jesus = (x, y, h, cls) => peg({ x, y, h, robe: '#F3EBDD', sash: '#B8445A', skin: '#A8724C', cls });
  const mary = (x, y, h) => peg({ x, y, h, robe: '#4C7BD9', cloth: '#DCE6F7', skin: '#B9825A' });
  const joseph = (x, y, h) => peg({ x, y, h, robe: '#8A5A44', cloth: '#C9A27A', skin: '#A8724C' });
  const person = (i, x, y, h, o) => peg(Object.assign({ x, y, h, robe: ROBES[i % ROBES.length], cloth: i % 2 ? CLOTHS[i % CLOTHS.length] : null, skin: SKINS[i % SKINS.length] }, o || {}));
  function clayHouse(x, y, w, h, o) {
    o = o || {};
    const wall = o.wall || '#C9A27A', roof = o.roof || '#A7835C';
    return `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${wall}"/><rect x="${x - 8}" y="${y - h - 12}" width="${w + 16}" height="14" rx="3" fill="${roof}"/>` +
      (o.door !== false ? `<path d="M${x + w / 2 - 20} ${y} V${y - 58} Q${x + w / 2} ${y - 78} ${x + w / 2 + 20} ${y - 58} V${y}Z" fill="${o.doorColor || '#4A3424'}"/>` : '') +
      (o.window !== false ? `<rect x="${x + w - 52}" y="${y - h + 26}" width="34" height="30" rx="3" fill="${o.lit ? '#F4C75A' : '#5A4632'}"/>` : '');
  }
  function sheepArt(x, y, s, flip) {
    return `<g transform="translate(${x} ${y}) scale(${(flip ? -1 : 1) * (s || 1)} ${s || 1})"><path d="M-6 6 v14 M10 6 v14" stroke="#3A3040" stroke-width="5" stroke-linecap="round"/><ellipse cx="2" cy="0" rx="26" ry="18" fill="#FBF6EC"/><circle cx="-14" cy="-8" r="10" fill="#FBF6EC"/><circle cx="12" cy="-10" r="11" fill="#FBF6EC"/><ellipse cx="-28" cy="-2" rx="9" ry="11" fill="#3A3040"/></g>`;
  }
  function donkeyArt(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s || 1})"><path d="M-30 0 v34 M-14 4 v30 M20 4 v30 M34 0 v34" stroke="#6E6470" stroke-width="7" stroke-linecap="round"/><ellipse cx="2" cy="0" rx="42" ry="22" fill="#8E8590"/><path d="M34 -6 L52 -34 L66 -30 L50 4Z" fill="#8E8590"/><ellipse cx="62" cy="-34" rx="14" ry="10" fill="#8E8590"/><path d="M54 -42 l-4 -20 l8 16Z M62 -42 l2 -20 l4 18Z" fill="#6E6470"/><circle cx="66" cy="-36" r="2" fill="#2A2430"/></g>`;
  }
  function fishArt(x, y, s, color, flip) {
    return `<g transform="translate(${x} ${y}) scale(${(flip ? -1 : 1) * (s || 1)} ${s || 1})"><path d="M-20 0 C-10 -12 12 -12 20 0 C12 12 -10 12 -20 0Z" fill="${color}"/><path d="M18 0 L32 -10 L30 0 L32 10Z" fill="${color}"/><circle cx="-11" cy="-2" r="2.4" fill="#1D2547"/></g>`;
  }
  function cloudArt(x, y, s, c) {
    return `<g transform="translate(${x} ${y}) scale(${s || 1})" fill="${c || '#fff'}"><ellipse cx="0" cy="0" rx="46" ry="24"/><ellipse cx="-34" cy="8" rx="28" ry="18"/><ellipse cx="36" cy="8" rx="30" ry="18"/><ellipse cx="10" cy="-16" rx="26" ry="20"/></g>`;
  }
  function lampArt(x, y, lit) {
    return `<g transform="translate(${x} ${y})"><path d="M-22 0 C-22 -10 22 -10 22 0 C22 8 8 10 0 10 C-8 10 -22 8 -22 0Z" fill="#B8784A"/><path d="M18 -4 L30 -8 L26 2Z" fill="#B8784A"/>${lit ? '<circle cx="29" cy="-18" r="18" fill="url(#g-glow)"/><path d="M29 -8 C22 -14 26 -22 29 -28 C32 -22 36 -14 29 -8Z" fill="#FFD36B"/>' : ''}</g>`;
  }
  function babyArt(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s || 1})"><circle r="34" fill="url(#g-glow)"/><ellipse cx="4" cy="2" rx="22" ry="11" fill="#FBF6EC"/><path d="M-6 -6 Q6 -2 20 -8 M-4 8 Q8 4 22 8" stroke="#E6DCCB" stroke-width="2" fill="none"/><circle cx="-18" cy="-1" r="9" fill="#B9825A"/></g>`;
  }
  function mangerArt(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s || 1})"><path d="M-40 34 L-18 0 M40 34 L18 0 M-18 34 L-40 0 M18 34 L40 0" stroke="#8A5E3A" stroke-width="7" stroke-linecap="round"/><path d="M-46 -4 H46 L36 16 H-36Z" fill="#A87448"/><path d="M-36 -4 C-30 -14 -22 -8 -16 -16 C-10 -8 -2 -18 4 -10 C10 -18 18 -8 24 -16 C28 -8 34 -12 36 -4Z" fill="#E7C46B"/></g>`;
  }
  function camelArt(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s || 1})"><path d="M-30 0 v40 M-16 4 v36 M18 4 v36 M32 0 v40" stroke="#B58A5A" stroke-width="7" stroke-linecap="round"/><path d="M-44 4 C-44 -14 -26 -20 -16 -34 C-6 -20 4 -20 12 -34 C22 -20 40 -16 42 2 C42 12 -44 14 -44 4Z" fill="#C9A06A"/><path d="M38 -2 C52 -10 54 -36 58 -46 L72 -46 C72 -38 66 -40 62 -30 C58 -14 54 4 40 8Z" fill="#C9A06A"/><circle cx="66" cy="-44" r="2" fill="#3A2A1A"/></g>`;
  }

  window.SCENEKIT = { add, makeSVG, wrapText, label, sky, ground, target, sequence, anyOrder, dragTo, slide, fadeIn, fadeOut, hearts, say, burst, tween, later, tapOn, ease, easeInOut, verseBubble, ornInline,
    peg, angel, starShape, jesus, mary, joseph, person, clayHouse, sheepArt, donkeyArt, fishArt, cloudArt, lampArt, babyArt, mangerArt, camelArt, ROBES };
  function register(id, fn) { SCENES[id] = fn; }

  // Starts a scene. Returns a stop function.
  function run(id, root, day, opts) {
    root.innerHTML = '';
    const timers = { raf: new Set(), to: new Set() };
    let finished = false;
    const api = {
      day, timers, sfx: opts.sfx, reduced: opts.reduced,
      hint: opts.hint, meter: opts.meter,
      done() { if (!finished) { finished = true; opts.done(); } },
    };
    (SCENES[id] || giftScene)(root, api);
    return function stop() {
      timers.raf.forEach(cancelAnimationFrame);
      timers.to.forEach(clearTimeout);
      root.innerHTML = '';
    };
  }

  window.SCENES = { run, register, has: id => !!SCENES[id], helpers: { ornInline, makeSVG, add, tween, later, tapOn, nightSky, verseBubble, burst, ease, easeInOut } };
})();
