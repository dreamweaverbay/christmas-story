// Drawing helpers: ornaments, the tree, peg-doll people, icons, and sounds.
(function () {
  const { DAYS, SYM, GLASS } = window.STORY;

  // Shared gradients, injected once.
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defs.setAttribute('width', '0'); defs.setAttribute('height', '0');
  defs.setAttribute('aria-hidden', 'true');
  defs.style.position = 'absolute';
  defs.innerHTML = '<defs>' + Object.entries(GLASS).map(([k, [lt, dk]]) =>
    `<radialGradient id="g-${k}" cx="36%" cy="32%" r="75%"><stop offset="0" stop-color="${lt}"/><stop offset=".55" stop-color="${dk}"/><stop offset="1" stop-color="${shade(dk, -0.35)}"/></radialGradient>`).join('') +
    `<radialGradient id="g-star" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#FFF6CF"/><stop offset=".5" stop-color="#F4C75A"/><stop offset="1" stop-color="#C9901F"/></radialGradient>
     <radialGradient id="g-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset=".4" stop-color="#F4C75A" stop-opacity=".45"/><stop offset="1" stop-color="#F4C75A" stop-opacity="0"/></radialGradient>
     <linearGradient id="g-tree" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C8A62"/><stop offset="1" stop-color="#245C42"/></linearGradient>
     <linearGradient id="g-tree2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F7553"/><stop offset="1" stop-color="#1D4D37"/></linearGradient>
    </defs>`;
  document.body.prepend(defs);

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round((f - r) * p + r); g = Math.round((f - g) * p + g); b = Math.round((f - b) * p + b);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // A glass bauble with the day's symbol, centered at 0,0, radius r. Includes cap and loop.
  function bauble(day, r) {
    const d = DAYS[day];
    const dk = GLASS[d.glass][1];
    const s = (r * 1.2) / 100; // symbol scale
    return `<g class="bauble" style="--dk:${dk}">
      <circle r="${r}" fill="url(#g-${d.glass})"/>
      <g class="sym" transform="translate(${-50 * s} ${-50 * s}) scale(${s})">${SYM[d.sym]}</g>
      <ellipse cx="${-r * 0.35}" cy="${-r * 0.45}" rx="${r * 0.28}" ry="${r * 0.16}" fill="#fff" opacity=".45" transform="rotate(-30 ${-r * 0.35} ${-r * 0.45})"/>
      <rect x="${-r * 0.24}" y="${-r - r * 0.2}" width="${r * 0.48}" height="${r * 0.26}" rx="${r * 0.06}" fill="#E7C46B" stroke="#A9822C" stroke-width="${r * 0.04}"/>
      <circle cy="${-r - r * 0.32}" r="${r * 0.13}" fill="none" stroke="#E7C46B" stroke-width="${r * 0.06}"/>
    </g>`;
  }

  function starShape(r, cls) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      pts.push((Math.cos(a) * rr).toFixed(1) + ',' + (Math.sin(a) * rr).toFixed(1));
    }
    return `<polygon class="${cls || ''}" points="${pts.join(' ')}"/>`;
  }

  // Tonight's ornament before it's revealed.
  function mysterySVG(day) {
    const d = DAYS[day];
    if (d.topper) return `<svg class="mystery" viewBox="-60 -60 120 120" aria-hidden="true">${starShape(44, 'star-empty')}<text class="mystery-q" text-anchor="middle" y="20">?</text></svg>`;
    return `<svg class="mystery" viewBox="-60 -64 120 124" aria-hidden="true"><circle r="48" fill="#2E3A6B" stroke="#F4C75A" stroke-width="3"/><rect x="-11.5" y="-57.6" width="23" height="12.5" rx="3" fill="#E7C46B"/><circle cy="-63.4" r="6" fill="none" stroke="#E7C46B" stroke-width="3"/><text class="mystery-q" text-anchor="middle" y="20">?</text></svg>`;
  }

  // Standalone ornament for big displays (svg string).
  function ornamentSVG(day, cls) {
    const d = DAYS[day];
    if (d.topper) {
      return `<svg class="${cls || ''}" viewBox="-60 -60 120 120" aria-hidden="true"><circle r="58" fill="url(#g-glow)"/>${starShape(44, 'star-lit')}</svg>`;
    }
    if (d.bonus) {
      return `<svg class="${cls || ''}" viewBox="0 0 100 100" aria-hidden="true"><g class="gift-art">${giftArt()}</g></svg>`;
    }
    return `<svg class="${cls || ''}" viewBox="-60 -64 120 124" aria-hidden="true">${bauble(day, 48)}</svg>`;
  }

  function giftArt() {
    return '<rect x="14" y="38" width="72" height="50" rx="4" fill="#B8445A"/><rect x="10" y="28" width="80" height="16" rx="3" fill="#D45A70"/><rect x="45" y="28" width="10" height="60" fill="#F4C75A"/><path fill="none" stroke="#F4C75A" stroke-width="5" d="M50 28 C38 8 20 16 30 26 C36 29 46 28 50 28 C54 28 64 29 70 26 C80 16 62 8 50 28Z"/>';
  }

  // Positions for days 1–23 on a 400x540 tree.
  const SPOTS = [[200, 118], [150, 192], [200, 198], [250, 192], [140, 250], [200, 258], [260, 250], [110, 300], [170, 308], [230, 308], [290, 300], [82, 326], [318, 326], [130, 375], [185, 385], [240, 380], [290, 372], [70, 436], [122, 446], [176, 440], [228, 446], [280, 440], [332, 434]];
  const DAY_SPOT = [null, 0, 9, 17, 3, 13, 21, 7, 19, 12, 1, 15, 22, 4, 18, 10, 8, 20, 11, 6, 16, 2, 5, 14];

  function tier(apexY, baseY, hw, fill) {
    // scalloped bottom edge
    const n = Math.max(4, Math.round(hw / 26)), step = (hw * 2) / n;
    let p = `M200 ${apexY} L${200 + hw} ${baseY}`;
    for (let i = 0; i < n; i++) {
      const x1 = 200 + hw - step * i, x2 = x1 - step;
      p += ` Q${(x1 + x2) / 2} ${baseY + 16} ${x2} ${baseY}`;
    }
    return `<path d="${p} Z" fill="${fill}"/>`;
  }

  // done: Set of completed days. next: the day whose spot should glow. lit: tree lights on.
  function treeSVG(done, next, lit, gift) {
    let s = `<svg class="tree" viewBox="0 0 400 560" role="img" aria-label="Christmas tree with ${countHung(done)} of 24 ornaments">`;
    s += `<ellipse cx="200" cy="532" rx="150" ry="14" fill="#141B36" opacity=".55"/>`;
    s += `<rect x="184" y="452" width="32" height="56" rx="4" fill="#6E4A2E"/>`;
    s += `<path d="M150 500 H250 L242 534 H158Z" fill="#8A5E3A"/><path d="M150 500 H250 V508 H150Z" fill="#A87448"/><path d="M168 512 V530 M184 512 V530 M200 512 V530 M216 512 V530 M232 512 V530" stroke="#6E4A2E" stroke-width="2"/>`;
    s += tier(250, 460, 172, 'url(#g-tree2)');
    s += tier(142, 336, 138, 'url(#g-tree)');
    s += tier(62, 204, 94, 'url(#g-tree)');
    // garlands
    s += `<g class="garland" fill="none" stroke="#E7C46B" stroke-width="2.5" stroke-dasharray="1 7" stroke-linecap="round">
      <path d="M140 160 Q200 186 262 152"/><path d="M96 276 Q200 318 306 266"/><path d="M60 404 Q200 446 340 394"/></g>`;
    // lights (shown when lit)
    if (lit) {
      const L = [[120, 170], [280, 168], [90, 290], [200, 296], [312, 284], [60, 412], [150, 424], [250, 424], [346, 404], [170, 230], [236, 228], [100, 352], [300, 350]];
      const cols = ['#FFE08A', '#F09AAE', '#8FB4F0', '#9ED6A6'];
      s += '<g class="lights">' + L.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="${cols[i % 4]}" style="animation-delay:${(i * 0.37) % 2}s"/>`).join('') + '</g>';
    }
    // spots
    for (let day = 1; day <= 23; day++) {
      const [x, y] = SPOTS[DAY_SPOT[day]];
      if (done.has(day)) {
        s += `<g class="spot hung" data-day="${day}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="Night ${day}: ${DAYS[day].title}">
          <path d="M0 -30 V-38" stroke="#E7C46B" stroke-width="1.5"/>${bauble(day, 21)}<circle r="28" fill="transparent"/></g>`;
      } else {
        s += `<g class="spot empty${day === next ? ' next' : ''}" data-day="${day}" transform="translate(${x} ${y})" aria-hidden="true">
          <circle r="${day === next ? 22 : 14}" class="ring"/></g>`;
      }
    }
    // star topper
    if (done.has(24)) {
      s += `<g class="spot hung topper" data-day="24" transform="translate(200 46)" tabindex="0" role="button" aria-label="Night 24: ${DAYS[24].title}"><circle r="56" fill="url(#g-glow)" class="topper-glow"/>${starShape(36, 'star-lit')}</g>`;
    } else {
      s += `<g class="spot empty topper-empty${next === 24 ? ' next' : ''}" data-day="24" transform="translate(200 46)" aria-hidden="true">${starShape(32, 'star-empty')}</g>`;
    }
    if (!gift && next === 25) {
      s += `<g class="spot empty gift-empty" data-day="25" transform="translate(262 470) scale(.62)" aria-hidden="true"><rect x="10" y="28" width="80" height="60" fill="transparent"/></g>`;
    }
    if (gift) {
      s += `<g class="spot hung gift-spot" data-day="25" transform="translate(262 470) scale(.62)" tabindex="0" role="button" aria-label="Christmas Day: ${DAYS[25].title}">${giftArt()}</g>`;
    }
    s += `</svg>`;
    return s;
  }
  function countHung(done) { let n = 0; for (let d = 1; d <= 24; d++) if (done.has(d)) n++; return n; }

  // Peg-doll person. x,y = feet center. h = height.
  function peg(o) {
    const { x, y, h = 120, robe = '#4C7BD9', cloth = null, skin = '#B9825A', sash = null, flip = false, cls = '' } = o;
    const w = h * 0.42, top = y - h, headR = h * 0.15, neck = top + headR * 2.1;
    const body = `M${x - w * 0.32} ${neck} C${x - w * 0.5} ${neck + h * 0.2} ${x - w * 0.62} ${y - h * 0.2} ${x - w * 0.62} ${y} L${x + w * 0.62} ${y} C${x + w * 0.62} ${y - h * 0.2} ${x + w * 0.5} ${neck + h * 0.2} ${x + w * 0.32} ${neck} Q${x} ${neck - h * 0.05} ${x - w * 0.32} ${neck}Z`;
    let s = `<g class="peg ${cls}"${flip ? ` transform="translate(${2 * x} 0) scale(-1 1)"` : ''}>`;
    if (cloth) s += `<path d="M${x - headR * 1.25} ${top + headR} Q${x} ${top - headR * 0.6} ${x + headR * 1.25} ${top + headR} L${x + headR * 1.5} ${neck + h * 0.22} L${x - headR * 1.5} ${neck + h * 0.22}Z" fill="${cloth}"/>`;
    s += `<path d="${body}" fill="${robe}"/>`;
    if (sash) s += `<path d="M${x - w * 0.42} ${neck + h * 0.28} Q${x} ${neck + h * 0.34} ${x + w * 0.42} ${neck + h * 0.28} L${x + w * 0.44} ${neck + h * 0.34} Q${x} ${neck + h * 0.4} ${x - w * 0.44} ${neck + h * 0.34}Z" fill="${sash}"/>`;
    s += `<circle cx="${x}" cy="${top + headR}" r="${headR}" fill="${skin}"/>`;
    if (cloth) s += `<path d="M${x - headR * 1.12} ${top + headR * 1.2} Q${x - headR * 1.1} ${top - headR * 0.25} ${x} ${top - headR * 0.18} Q${x + headR * 1.1} ${top - headR * 0.25} ${x + headR * 1.12} ${top + headR * 1.2} Q${x + headR * 0.7} ${top + headR * 0.2} ${x} ${top + headR * 0.15} Q${x - headR * 0.7} ${top + headR * 0.2} ${x - headR * 1.12} ${top + headR * 1.2}Z" fill="${cloth}"/>`;
    s += `</g>`;
    return s;
  }

  function angel(x, y, h, cls) {
    const wing = h * 0.55;
    const top = y - h;
    let s = `<g class="angel ${cls || ''}">`;
    s += `<path d="M${x - 6} ${top + h * 0.38} C${x - wing} ${top + h * 0.1} ${x - wing * 1.15} ${top + h * 0.5} ${x - wing * 0.75} ${top + h * 0.75} C${x - wing * 0.4} ${top + h * 0.62} ${x - 10} ${top + h * 0.55} ${x - 6} ${top + h * 0.38}Z" fill="#FFF6E0" opacity=".92"/>`;
    s += `<path d="M${x + 6} ${top + h * 0.38} C${x + wing} ${top + h * 0.1} ${x + wing * 1.15} ${top + h * 0.5} ${x + wing * 0.75} ${top + h * 0.75} C${x + wing * 0.4} ${top + h * 0.62} ${x + 10} ${top + h * 0.55} ${x + 6} ${top + h * 0.38}Z" fill="#FFF6E0" opacity=".92"/>`;
    s += peg({ x, y, h, robe: '#FFFBF0', skin: '#E8C39E', sash: '#F4C75A' });
    s += `<ellipse cx="${x}" cy="${top - h * 0.02}" rx="${h * 0.13}" ry="${h * 0.035}" fill="none" stroke="#F4C75A" stroke-width="${h * 0.025}"/>`;
    s += `</g>`;
    return s;
  }

  const ICONS = {
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.2 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5ZM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" transform="translate(-1 0)"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M15 5l-7 7 7 7"/></svg>',
    soundOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16.5 9.5l5 5M21.5 9.5l-5 5"/></svg>',
  };

  // ---------- Sound (no voices) ----------
  let ctx = null, soundOn = true;
  function ac() {
    if (!soundOn) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { return null; }
    return ctx;
  }
  function tone(freq, t0, dur, vol, type) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    const t = c.currentTime + (t0 || 0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol || 0.15, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function bell(freq, t0, vol) {
    tone(freq, t0, 1.6, vol || 0.12);
    tone(freq * 2.01, t0, 0.9, (vol || 0.12) * 0.4);
    tone(freq * 3.02, t0, 0.5, (vol || 0.12) * 0.15);
  }
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  const sfx = {
    chime(i) { bell(PENTA[Math.min(i, PENTA.length - 1)], 0, 0.12); },
    sparkle() { [0, 0.07, 0.14, 0.21].forEach((t, i) => tone(PENTA[4 + (i % 4)] * 1.5, t, 0.35, 0.05, 'triangle')); },
    hang() { bell(783.99, 0, 0.14); bell(1174.66, 0.12, 0.08); },
    tap() { tone(660, 0, 0.12, 0.06, 'triangle'); },
    soft() { tone(392, 0, 0.3, 0.06, 'sine'); },
    whoosh() {
      const c = ac(); if (!c) return;
      const len = c.sampleRate * 0.5, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len) * 0.4;
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = 'bandpass'; f.frequency.value = 900; g.gain.value = 0.25;
      src.buffer = buf; src.connect(f).connect(g).connect(c.destination); src.start();
    },
    glory() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(f, i * 0.09, 0.1)); },
    star() { [783.99, 987.77, 1174.66, 1567.98, 1975.53].forEach((f, i) => bell(f, i * 0.11, 0.09)); },
  };

  window.ART = {
    bauble, ornamentSVG, mysterySVG, treeSVG, peg, angel, starShape, giftArt, ICONS, sfx,
    SPOTS, DAY_SPOT,
    setSound(on) { soundOn = on; },
  };
})();
