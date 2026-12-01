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
  function verseBubble(svg, x, y, text, w) {
    w = w || 300;
    const g = add(svg, `<g class="bubble" opacity="0"><rect x="${x - w / 2}" y="${y - 34}" width="${w}" height="56" rx="28" fill="#FFF8E7"/><path d="M${x - 10} ${y + 20} L${x + 4} ${y + 40} L${x + 14} ${y + 20}Z" fill="#FFF8E7"/><text x="${x}" y="${y + 2}" text-anchor="middle" class="bubble-text">${text}</text></g>`);
    return g.firstChild;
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
      const g = add(svg, `<g class="tap-star${i === 0 ? ' pulse' : ''}" transform="translate(${x} ${y})"><circle r="44" fill="transparent"/><circle r="26" fill="url(#g-glow)" opacity=".7"/>${starShape(20, 'star-lit')}</g>`).firstChild;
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

  window.SCENES = { run, has: id => !!SCENES[id], helpers: { ornInline, makeSVG, add, tween, later, tapOn, nightSky, verseBubble, burst, ease, easeInOut } };
})();
