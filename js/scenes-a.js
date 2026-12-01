// Nights 2–12.
(function () {
  const K = window.SCENEKIT, R = window.SCENES.register;
  const { add, makeSVG, sky, ground, sequence, anyOrder, dragTo, slide, fadeIn, fadeOut, hearts, say, burst, tween, later, ease } = K;

  // 2. Mary visits Elizabeth: walk Mary to the door, and the baby leaps for joy.
  R('leap', (root, api) => {
    const svg = makeSVG(root, '#9CC8EA');
    sky(svg, '#7DB4E6', '#E3F1F8');
    add(svg, '<circle cx="680" cy="80" r="40" fill="#FFE9A8"/>');
    ground(svg, 360, '#A8C686', 40);
    add(svg, '<path d="M60 470 C220 430 380 470 600 440" stroke="#D9C49A" stroke-width="34" fill="none" stroke-linecap="round"/>');
    add(svg, K.clayHouse(560, 450, 200, 150, { lit: true }));
    const eliz = add(svg, `<g opacity="0">${K.peg({ x: 660, y: 452, h: 118, robe: '#7A4E8A', cloth: '#E7D7C9', skin: '#B07A50' })}</g>`).firstChild;
    const m = add(svg, K.mary(110, 470, 120)).firstChild.parentNode;
    api.hint('Help Mary walk to Elizabeth’s house');
    dragTo(svg, api, m, 590, 400, () => {
      api.hint('');
      fadeIn(eliz, 500, api);
      later(500, () => {
        api.sfx.glory();
        hearts(svg, 650, 330, api, 5);
        burst(svg, 660, 360, api.timers, '#F09AAE');
      }, api.timers);
      say(svg, api, 520, 120, 'Blessed are you among women!', 420, 1100);
      later(3200, api.done, api.timers);
    }, { radius: 110 });
    api.meter(0, 1);
  });

  // 3. Baby John is born: tap J-O-H-N onto the writing tablet.
  R('tablet', (root, api) => {
    const svg = makeSVG(root, '#E9D3B0');
    add(svg, '<rect x="-1600" y="-1600" width="4000" height="1990" fill="#E9D3B0"/><rect x="-1600" y="390" width="4000" height="2000" fill="#B88A5E"/><rect x="60" y="80" width="90" height="80" rx="6" fill="#8FB4F0" opacity=".6"/>');
    add(svg, K.lampArt(120, 380, true));
    add(svg, K.peg({ x: 200, y: 440, h: 140, robe: '#5D7B9D', cloth: '#EDE6D8', skin: '#B9825A' }));
    add(svg, K.peg({ x: 300, y: 440, h: 124, robe: '#7A4E8A', cloth: '#E7D7C9', skin: '#B07A50' }));
    add(svg, K.babyArt(300, 360, 0.9));
    add(svg, '<rect x="430" y="90" width="300" height="190" rx="14" fill="#8A5E3A"/><rect x="446" y="106" width="268" height="158" rx="8" fill="#D9B26A"/>');
    const letters = ['J', 'O', 'H', 'N'];
    const tiles = letters.map((L, i) => {
      const x = 440 + i * 80 + (i % 2 ? 10 : -10), y = 420 + (i % 2 ? -18 : 12);
      const g = add(svg, `<g><circle cx="${x}" cy="${y}" r="34" fill="#FFF6E0" stroke="#C9901F" stroke-width="4"/><text x="${x}" y="${y + 16}" text-anchor="middle" class="tile-letter">${L}</text></g>`).firstChild;
      g.dataset.x = x; g.dataset.y = y;
      return g;
    });
    api.hint('Tap the letters to write his name');
    sequence(api, tiles, (k, g) => {
      const x = +g.dataset.x, y = +g.dataset.y, tx = 500 + k * 54, ty = 185;
      slide(g, [0, 0, 1], [tx - x, ty - y, 1], 500, api, null, 40);
      return 500;
    }, () => {
      api.hint('');
      add(svg, '<text x="580" y="250" text-anchor="middle" class="tablet-name">His name is John</text>');
      api.sfx.glory();
      say(svg, api, 230, 150, 'Blessed be the Lord!', 300, 600);
      later(2800, api.done, api.timers);
    });
  });

  // 4. Boy Jesus at the temple: look behind the pillars to find Him.
  R('temple', (root, api) => {
    const svg = makeSVG(root, '#EADFC6');
    sky(svg, '#BFD8EE', '#F3E9D2');
    add(svg, '<rect x="-1600" y="140" width="4000" height="40" fill="#D8C8A6"/><path d="M60 140 L400 70 L740 140Z" fill="#E6D6B4"/><rect x="-1600" y="420" width="4000" height="2000" fill="#CDBB96"/>');
    const spots = [200, 400, 600];
    // Jesus is always behind the last pillar the kids check.
    const kid = add(svg, `${K.jesus(0, 430, 96)}${K.peg({ x: 54, y: 430, h: 120, robe: '#6B5B95', cloth: '#EDE6D8', skin: '#A8724C' })}<rect x="-30" y="366" width="34" height="20" rx="8" fill="#F5EDDD"/>`);
    kid.setAttribute('opacity', 0);
    const pillars = spots.map(x => add(svg, `<rect x="${x - 50}" y="170" width="100" height="270" fill="#F4ECDA"/><rect x="${x - 60}" y="160" width="120" height="18" fill="#E2D3B1"/><rect x="${x - 60}" y="430" width="120" height="16" fill="#E2D3B1"/><path d="M${x - 25} 190 V420 M${x} 190 V420 M${x + 25} 190 V420" stroke="#E2D3B1" stroke-width="4"/>`));
    add(svg, K.mary(80, 470, 120) + K.joseph(740, 470, 130));
    api.hint('Where is Jesus? Tap a pillar to look');
    anyOrder(api, pillars, (k, el, idx) => {
      slide(el, [0, 0], [0, -320], 700, api);
      fadeOut(el, 700, api);
      if (idx < 2) {
        const bird = add(svg, '<path d="M-14 0 c10 -14 26 -14 36 0 l14 -4 l-10 10 c-6 10 -26 14 -40 4Z" fill="#FBF6EC"/>');
        slide(bird, [spots[k], 320], [spots[k] + 160, -60], 1500, api);
        api.sfx.soft();
        return 0;
      }
      kid.setAttribute('transform', `translate(${spots[k]} 0)`);
      fadeIn(kid, 500, api);
      return 700;
    }, () => {
      api.hint('');
      api.sfx.glory();
      say(svg, api, 400, 90, 'I must be in my Father\u2019s house.', 420, 300);
      later(2800, api.done, api.timers);
    });
  });

  // 5. Jesus is baptized: splash the river, then the dove comes down.
  R('dove', (root, api) => {
    const svg = makeSVG(root, '#9CC8EA');
    sky(svg, '#86BDEB', '#E5F2F7');
    ground(svg, 300, '#B7C98E', 30);
    add(svg, '<path d="M-1600 360 L2400 360 V2000 H-1600Z" fill="#C9B98A"/>');
    add(svg, K.peg({ x: 300, y: 430, h: 140, robe: '#8A6A3A', skin: '#9A6440' }) + K.jesus(470, 430, 140));
    const water = add(svg, '<path d="M-1600 380 Q0 370 200 384 T600 380 T1000 384 L2400 380 V2000 H-1600Z" fill="#4E9AD1" opacity=".92"/>').firstChild;
    void water;
    const spots = [[230, 420], [400, 440], [570, 420]].map(([x, y]) => add(svg, `<g><ellipse cx="${x}" cy="${y}" rx="60" ry="22" fill="#7FC0EA" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="70" ry="40" fill="transparent"/></g>`).firstChild);
    api.hint('Tap the water');
    sequence(api, spots, (k, el) => {
      const x = [230, 400, 570][k], y = [420, 440, 420][k];
      for (let i = 0; i < 3; i++) {
        const r = add(svg, `<ellipse cx="${x}" cy="${y}" rx="10" ry="4" fill="none" stroke="#fff" stroke-width="3"/>`).firstChild;
        later(i * 160, () => tween(900, t => { r.setAttribute('rx', 10 + 70 * t); r.setAttribute('ry', 4 + 22 * t); r.setAttribute('opacity', 1 - t); }, () => r.remove(), api.timers), api.timers);
      }
      api.sfx.whoosh();
      return 200;
    }, () => {
      api.hint('');
      const beam = add(svg, '<path d="M420 -400 L520 -400 L560 330 L380 330Z" fill="#FFF3C4" opacity="0"/>').firstChild;
      tween(800, t => beam.setAttribute('opacity', 0.55 * t), null, api.timers);
      const dove = add(svg, '<g transform="translate(470 -60)"><path d="M-30 4 C-18 2 -8 -8 4 -8 C12 -8 18 -4 22 0 L36 -4 L28 6 C22 18 6 24 -10 20 L-22 28 L-18 16 C-24 14 -28 10 -30 4Z" fill="#fff"/><path d="M-4 -4 C-6 -18 2 -28 16 -30 C14 -18 10 -10 4 -4Z" fill="#F4F0E6"/></g>').firstChild;
      slide(dove, [470, -60], [470, 230], 1600, api);
      api.sfx.glory();
      say(svg, api, 400, 80, 'You are my beloved Son.', 380, 1500);
      later(3600, api.done, api.timers);
    });
  });

  // 6. The net full of fish: drop the net, then haul it up.
  R('fish', (root, api) => {
    const svg = makeSVG(root, '#F2C79A');
    sky(svg, '#7E8FCB', '#F6C89A');
    add(svg, '<circle cx="640" cy="250" r="50" fill="#FFE2A0"/>');
    add(svg, '<path d="M-1600 250 L2400 250 V2000 H-1600Z" fill="#3E7FB0"/><path d="M-1600 250 L2400 250 L2400 262 L-1600 262Z" fill="#6FA9D2"/>');
    const boat = add(svg, `<g>${K.peg({ x: 330, y: 238, h: 100, robe: '#8A5A44', skin: '#A8724C' })}${K.jesus(250, 238, 100)}<path d="M150 230 H470 L430 280 H190Z" fill="#8A5E3A"/><path d="M150 230 H470 L466 240 H154Z" fill="#A87448"/></g>`).firstChild;
    const net = add(svg, '<g><path d="M440 222 C470 210 500 224 490 240 C480 256 446 252 440 240Z" fill="#E8DCC2"/><path d="M446 228 L486 240 M450 244 L484 226" stroke="#B9A58C" stroke-width="2"/><rect x="420" y="190" width="90" height="80" fill="transparent"/></g>').firstChild;
    const netWater = add(svg, '<g opacity="0"><path d="M470 262 Q520 400 640 262" fill="rgba(232,220,194,.18)" stroke="#E8DCC2" stroke-width="3"/><path d="M490 262 L560 360 M520 262 L580 350 M560 262 L600 330 M600 262 L560 360 M480 300 H620 M500 330 H600" stroke="#E8DCC2" stroke-width="2" fill="none"/></g>').firstChild;
    const fishCols = ['#F4A259', '#5BC0EB', '#9BC53D', '#E55934', '#FDE74C', '#F09AAE', '#C7A3EC', '#FFB27A'];
    let fishes = [];
    api.hint('Tap the net to drop it in');
    api.meter(0, 4);
    K.target(net, () => {
      api.sfx.whoosh(); api.meter(1, 4);
      fadeOut(net, 300, api);
      fadeIn(netWater, 500, api);
      api.hint('');
      // fish swim in
      fishCols.forEach((c, i) => {
        const g = add(svg, K.fishArt(0, 0, 0.9, c, i % 2));
        const sx = i % 2 ? 900 : -100, sy = 300 + (i * 23) % 120;
        const tx = 520 + (i % 4) * 26, ty = 290 + Math.floor(i / 4) * 30 + (i % 3) * 6;
        slide(g, [sx, sy], [tx, ty], 1400 + i * 120, api);
        fishes.push(g);
      });
      later(2400, () => {
        api.hint('Pull up the net!');
        const haul = add(svg, '<rect x="460" y="250" width="200" height="140" fill="transparent"/>').firstChild;
        let pulls = 0;
        const onPull = () => {
          if (pulls >= 3) return;
          pulls++; api.meter(1 + pulls, 4); api.sfx.chime(pulls + 2);
          const dy = -30 * pulls;
          netWater.setAttribute('transform', `translate(0 ${dy})`);
          fishes.forEach(f => { const m = f.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/); if (m) f.setAttribute('transform', `translate(${+m[1]} ${+m[2] - 30})`); });
          boat.setAttribute('transform', `translate(0 ${pulls * 6}) rotate(${pulls * 1.5} 310 250)`);
          if (pulls === 3) {
            haul.remove(); api.hint('');
            api.sfx.glory();
            say(svg, api, 300, 80, 'So many fish!', 260, 300);
            later(2600, api.done, api.timers);
          }
        };
        haul.classList.add('tgt', 'tgt-glow'); haul.style.cursor = 'pointer';
        netWater.classList.add('tgt-glow');
        haul.addEventListener('pointerdown', e => { e.preventDefault(); onPull(); if (pulls >= 3) { haul.classList.remove('tgt'); netWater.classList.remove('tgt-glow'); } });
      }, api.timers);
    });
  });

  // 7. Through the roof: open the roof, lower the mat, and he stands up.
  R('roof', (root, api) => {
    const svg = makeSVG(root, '#9CC8EA');
    sky(svg, '#86BDEB', '#E5F2F7');
    ground(svg, 450, '#B7A27E', 0);
    add(svg, '<rect x="180" y="200" width="440" height="250" fill="#C9A27A"/><rect x="200" y="216" width="400" height="234" fill="#EAD7B5"/>');
    add(svg, K.jesus(470, 450, 140) + K.person(1, 560, 450, 120) + K.person(2, 260, 450, 120));
    const tiles = [0, 1, 2, 3].map(i => add(svg, `<g><rect x="${300 + i * 50}" y="186" width="48" height="22" fill="#A7835C" stroke="#8A6A48" stroke-width="2"/><rect x="${296 + i * 50}" y="160" width="56" height="60" fill="transparent"/></g>`).firstChild);
    add(svg, '<rect x="170" y="186" width="130" height="22" fill="#A7835C"/><rect x="500" y="186" width="130" height="22" fill="#A7835C"/>');
    add(svg, K.person(3, 220, 186, 90) + K.person(4, 270, 186, 90) + K.person(5, 540, 186, 90) + K.person(6, 590, 186, 90));
    const mat = add(svg, `<g><path d="M330 140 L330 100 M470 140 L470 100" stroke="#8A6A48" stroke-width="3"/><rect x="320" y="140" width="160" height="26" rx="6" fill="#D9C49A"/>${K.peg({ x: 400, y: 154, h: 70, robe: '#5D7B9D', skin: '#B07A50' }).replace('class="peg ', 'transform="rotate(-90 400 140)" class="peg ')}</g>`).firstChild;
    api.hint('Tap the roof to open it');
    anyOrder(api, tiles, (k, el) => { slide(el, [0, 0], [k < 2 ? -120 : 120, -160], 600, api, null, 40); fadeOut(el, 600, api); return 300; }, () => {
      api.hint('Lower him down');
      dragTo(svg, api, mat, 400, 420, () => {
        api.hint('');
        mat.remove();
        const healed = add(svg, K.peg({ x: 400, y: 450, h: 120, robe: '#5D7B9D', skin: '#B07A50' })).firstChild;
        api.sfx.glory();
        burst(svg, 400, 360, api.timers);
        tween(1200, t => healed.setAttribute('transform', `translate(0 ${-Math.abs(Math.sin(t * Math.PI * 2)) * 30})`), null, api.timers);
        say(svg, api, 400, 70, 'He can walk!', 240, 600);
        later(2800, api.done, api.timers);
      }, { radius: 140 });
      api.meter(4, 5);
    }, { total: 5 });
  });

  // 8. The wise builder: build on the rock, then send the rain.
  R('build', (root, api) => {
    const svg = makeSVG(root, '#9CC8EA');
    sky(svg, '#86BDEB', '#E5F2F7');
    ground(svg, 420, '#B7C98E', 0);
    add(svg, '<path d="M80 430 C90 380 140 360 230 360 C320 360 360 380 370 430Z" fill="#8E8A94"/><path d="M110 400 l40 -10 M240 380 l50 10" stroke="#76727C" stroke-width="4"/>');
    add(svg, '<path d="M470 430 C500 400 560 392 640 392 C700 392 740 404 760 430Z" fill="#E6CF96"/>');
    const sandHouse = add(svg, '<g><rect x="560" y="300" width="110" height="92" fill="#D9B98A"/><path d="M548 304 L615 252 L682 304Z" fill="#B88A5E"/><rect x="603" y="342" width="24" height="50" fill="#8A6A48"/></g>').firstChild;
    const ghost = add(svg, '<g opacity=".35"><rect x="170" y="268" width="120" height="92" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/><path d="M158 272 L230 214 L302 272Z" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/></g>').firstChild;
    const walls = add(svg, '<g><rect x="330" y="430" width="120" height="46" fill="#C9A27A"/><rect x="330" y="430" width="120" height="46" fill="none" stroke="#A7835C" stroke-width="2"/><rect x="380" y="440" width="22" height="36" fill="#5A3E2A"/></g>').firstChild;
    const walls2 = add(svg, '<g><rect x="470" y="430" width="120" height="46" fill="#C9A27A"/><rect x="530" y="438" width="26" height="22" fill="#F4C75A"/></g>').firstChild;
    const roof = add(svg, '<g><path d="M610 476 L682 418 L754 476Z" fill="#A7835C"/></g>').firstChild;
    api.hint('Build the house on the rock');
    api.meter(0, 4);
    const pieces = [[walls, 230, 337], [walls2, 230, 291], [roof, 230, 243]];
    (function next(i) {
      if (i === pieces.length) return rain();
      const [el, x, y] = pieces[i];
      dragTo(svg, api, el, x, y, () => { api.sfx.chime(i + 1); api.meter(i + 1, 4); next(i + 1); }, { radius: 70 });
    })(0);
    function rain() {
      fadeOut(ghost, 300, api);
      api.hint('Tap the cloud');
      const cloud = add(svg, K.cloudArt(440, 90, 1.1, '#7C8494')).firstChild;
      K.target(cloud, () => {
        api.meter(4, 4); api.hint(''); api.sfx.whoosh();
        const drops = add(svg, Array.from({ length: 40 }, (_, i) => `<line x1="${(i * 41) % 800}" y1="${(i * 67) % 400}" x2="${(i * 41) % 800 - 8}" y2="${(i * 67) % 400 + 22}" stroke="#BFDDF5" stroke-width="3" stroke-linecap="round"/>`).join(''));
        tween(2200, t => drops.setAttribute('transform', `translate(${-20 * t} ${(t * 1200) % 120})`), () => drops.remove(), api.timers);
        const flood = add(svg, '<path d="M-1600 500 L2400 500 V2000 H-1600Z" fill="#5A9BD0" opacity=".85"/>').firstChild;
        tween(1600, t => flood.setAttribute('transform', `translate(0 ${-80 * ease(t)})`), () => {
          tween(900, t => sandHouse.setAttribute('transform', `translate(${t * 80} ${t * 120}) rotate(${t * 30} 615 392)`), null, api.timers);
          fadeOut(sandHouse, 900, api);
          later(1200, () => tween(1200, t => flood.setAttribute('transform', `translate(0 ${-80 * (1 - t)})`), null, api.timers), api.timers);
        }, api.timers);
        later(3000, () => { api.sfx.glory(); say(svg, api, 230, 150, 'It stood strong!', 270); }, api.timers);
        later(5200, api.done, api.timers);
      });
    }
  });

  // 9. Jesus calms the storm: tap away the storm clouds.
  R('storm', (root, api) => {
    const svg = makeSVG(root, '#2A3355');
    const skyG = sky(svg, '#1A1F3A', '#4A5A7A');
    const moon = add(svg, '<g opacity="0"><circle cx="640" cy="90" r="34" fill="#FFF3C4"/></g>').firstChild;
    const stars = add(svg, '<g opacity="0">' + Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 131) % 800}" cy="${(i * 53) % 200}" r="1.4" fill="#fff"/>`).join('') + '</g>').firstChild;
    const sea = add(svg, '<path fill="#2E5C8A"/>').firstChild;
    const boatG = add(svg, `<g>${K.person(0, 360, 300, 80)}${K.person(3, 440, 300, 80)}${K.jesus(300, 300, 90)}<path d="M240 292 H500 L466 334 H274Z" fill="#8A5E3A"/><path d="M370 292 V200" stroke="#6E4A2E" stroke-width="5"/></g>`).firstChild;
    const front = add(svg, '<path fill="#24507E"/>').firstChild;
    let amp = 34, t0 = performance.now();
    const waves = now => {
      const t = (now - t0) / 1000;
      const mk = (base, a, ph) => {
        let d = `M-1600 ${base} L-40 ${base}`;
        for (let x = -40; x <= 840; x += 40) d += ` L${x} ${base + Math.sin(x / 70 + t * 2 + ph) * a}`;
        return d + ` L2400 ${base} V2000 H-1600Z`;
      };
      sea.setAttribute('d', mk(300, amp, 0));
      front.setAttribute('d', mk(340, amp * 0.8, 2));
      boatG.setAttribute('transform', `translate(0 ${Math.sin(t * 2.2) * amp * 0.4}) rotate(${Math.sin(t * 1.7) * amp * 0.18} 370 300)`);
      api.timers.raf.add(requestAnimationFrame(waves));
    };
    api.timers.raf.add(requestAnimationFrame(waves));
    const flash = add(svg, '<rect x="-1600" y="-1600" width="4000" height="3700" fill="#fff" opacity="0"/>').firstChild;
    let stormy = true;
    (function lightning() {
      if (!stormy) return;
      if (!api.reduced) tween(250, t => flash.setAttribute('opacity', Math.sin(Math.PI * t) * 0.35), null, api.timers);
      later(2200 + Math.random() * 1800, lightning, api.timers);
    })();
    const clouds = [[120, 80], [300, 50], [480, 90], [650, 60], [760, 130]].map(([x, y]) => add(svg, K.cloudArt(x, y, 0.9, '#3C435C')).firstChild);
    api.hint('Tap the storm clouds away');
    anyOrder(api, clouds, (k, el) => {
      api.sfx.whoosh();
      slide(el, [[120, 300, 480, 650, 760][k], [80, 50, 90, 60, 130][k], 0.9], [[120, 300, 480, 650, 760][k] + (k % 2 ? 300 : -300), -80, 0.5], 900, api);
      fadeOut(el, 900, api);
      amp = Math.max(4, amp - 7);
      return 0;
    }, () => {
      stormy = false; api.hint('');
      tween(1500, t => { amp = 6 * (1 - t) + 3; moon.setAttribute('opacity', t); stars.setAttribute('opacity', t); }, null, api.timers);
      void skyG;
      api.sfx.glory();
      say(svg, api, 400, 150, 'Even the wind and waves obey Him!', 460, 900);
      later(3400, api.done, api.timers);
    });
  });

  // 10. Loaves and fish: feed everyone, then count twelve baskets.
  R('loaves', (root, api) => {
    const svg = makeSVG(root, '#9CC8EA');
    sky(svg, '#86BDEB', '#E5F2F7');
    ground(svg, 230, '#9CC27A', 50);
    add(svg, K.jesus(110, 440, 140));
    add(svg, '<g><path d="M150 430 H230 L222 470 H158Z" fill="#B88A5E"/><ellipse cx="172" cy="424" rx="16" ry="10" fill="#E6B873"/><ellipse cx="204" cy="422" rx="16" ry="10" fill="#E6B873"/></g>');
    const seats = [[320, 300], [420, 290], [520, 300], [620, 290], [720, 300], [360, 410], [480, 400], [600, 410], [720, 400]];
    const people = seats.map(([x, y], i) => add(svg, `<g>${K.person(i, x, y, 84)}<rect x="${x - 34}" y="${y - 96}" width="68" height="100" fill="transparent"/></g>`).firstChild);
    api.hint('Tap each person to share the food');
    anyOrder(api, people, (k, el, idx) => {
      const [x, y] = seats[k];
      const food = add(svg, idx % 2 ? K.fishArt(0, 0, 0.6, '#C9A06A') : '<ellipse rx="14" ry="9" fill="#E6B873"/>');
      slide(food, [190, 420], [x + 26, y - 30], 600, api, null, 90);
      return 0;
    }, () => {
      api.hint('');
      for (let i = 0; i < 12; i++) {
        const b = add(svg, `<g opacity="0"><path d="M${60 + i * 58} 470 h44 l-5 24 h-34Z" fill="#B88A5E"/><ellipse cx="${82 + i * 58}" cy="468" rx="18" ry="6" fill="#E6B873"/><text x="${82 + i * 58}" y="458" text-anchor="middle" class="count-num">${i + 1}</text></g>`).firstChild;
        later(i * 180, () => { fadeIn(b, 250, api); api.sfx.chime(i % 8); }, api.timers);
      }
      say(svg, api, 400, 80, 'Everyone ate, and 12 baskets were left!', 520, 2400);
      later(4800, api.done, api.timers);
    });
  });

  // 11. The Good Samaritan: two walk past, then the Samaritan helps.
  R('samaritan', (root, api) => {
    const svg = makeSVG(root, '#F2C79A');
    sky(svg, '#8EA6D8', '#F6D2A6');
    ground(svg, 330, '#B7A27E', 20);
    add(svg, '<path d="M-1600 400 L2400 400 L2400 450 L-1600 450Z" fill="#D9C49A"/>');
    add(svg, K.clayHouse(640, 400, 140, 110, { lit: true }));
    add(svg, '<path d="M610 280 h40 v-20 h-40Z" fill="#8A5E3A"/><text x="630" y="276" text-anchor="middle" class="sign-text">Inn</text>');
    const hurt = add(svg, `<g>${K.peg({ x: 240, y: 440, h: 80, robe: '#9C8A7A', skin: '#B07A50' })}</g>`).firstChild;
    const p1 = add(svg, K.peg({ x: -60, y: 400, h: 110, robe: '#E8DCC2', cloth: '#C9B6E4', skin: '#A8724C' })).firstChild.parentNode;
    const p2 = add(svg, K.peg({ x: -60, y: 400, h: 110, robe: '#6B5B95', cloth: '#E8DCC2', skin: '#B9825A' })).firstChild.parentNode;
    slide(p1, [0, 0], [900, 0], 3000, api);
    later(1400, () => slide(p2, [0, 0], [900, 0], 3000, api), api.timers);
    const sam = add(svg, `<g transform="translate(-300 0)">${K.donkeyArt(60, 410, 0.8)}${K.peg({ x: 150, y: 450, h: 124, robe: '#3F6E8C', cloth: '#E8DCC2', skin: '#9A6440' })}</g>`).firstChild;
    api.hint('');
    later(3600, () => slide(sam, [-300, 0], [0, 0], 1400, api, start), api.timers);
    function start() {
      api.hint('Help the hurt man');
      const jar = add(svg, '<g><path d="M300 340 c-14 0 -18 30 0 34 c18 -4 14 -34 0 -34Z" fill="#B8784A"/><rect x="294" y="330" width="12" height="10" fill="#8A5E3A"/><rect x="270" y="320" width="60" height="70" fill="transparent"/></g>').firstChild;
      const band = add(svg, '<g><rect x="340" y="350" width="50" height="16" rx="8" fill="#FFF6E0"/><rect x="330" y="330" width="70" height="56" fill="transparent"/></g>').firstChild;
      const ride = add(svg, '<g><rect x="20" y="340" width="120" height="110" fill="transparent"/></g>').firstChild;
      sequence(api, [jar, band, ride], (k, el) => {
        if (k === 0) { slide(el, [0, 0], [-50, 40], 500, api); burst(svg, 240, 400, api.timers, '#FFE9A8'); }
        if (k === 1) { slide(el, [0, 0], [-120, 40], 500, api); later(500, () => { el.remove(); add(svg, '<rect x="222" y="380" width="36" height="10" rx="5" fill="#FFF6E0"/>'); }, api.timers); }
        if (k === 2) {
          hurt.remove(); svg.querySelectorAll('rect[width="36"][height="10"]').forEach(r => r.remove());
          sam.innerHTML += K.peg({ x: 60, y: 392, h: 74, robe: '#9C8A7A', skin: '#B07A50' }) + '<rect x="44" y="350" width="30" height="9" rx="4" fill="#FFF6E0"/>';
          later(400, () => slide(sam, [0, 0], [480, -20], 2200, api), api.timers);
          return 2400;
        }
        return 400;
      }, () => {
        api.hint('');
        hearts(svg, 620, 300, api, 3);
        api.sfx.glory();
        say(svg, api, 400, 110, 'He was a good neighbor.', 340, 300);
        later(2800, api.done, api.timers);
      });
    }
  });

  // 12. Jesus teaches us to pray: light a lamp for each line of the prayer.
  R('pray', (root, api) => {
    const svg = makeSVG(root, '#2A3355');
    sky(svg, '#1E2650', '#5A5A8E', true);
    ground(svg, 300, '#2E3A62', 30);
    add(svg, K.jesus(400, 300, 120) + K.person(0, 300, 310, 90) + K.person(3, 500, 310, 90) + K.person(5, 240, 320, 80) + K.person(1, 560, 320, 80));
    const lines = ['Our Father in heaven, may your name be kept holy.', 'May your Kingdom come.', 'May your will be done on earth, as it is in heaven.', 'Give us day by day our daily bread.', 'Forgive us our sins, for we ourselves also forgive everyone who is indebted to us.', 'Bring us not into temptation, but deliver us from the evil one.'];
    const xs = [120, 230, 340, 460, 570, 680];
    const lamps = xs.map((x, i) => add(svg, `<g>${K.lampArt(x, 380 + (i % 2) * 14, false)}<rect x="${x - 40}" y="${330 + (i % 2) * 14}" width="90" height="80" fill="transparent"/></g>`).firstChild);
    const banner = add(svg, '<g opacity="0"><rect x="40" y="430" width="720" height="58" rx="18" fill="#FFF8E7"/><text x="400" y="467" text-anchor="middle" class="prayer-text"></text></g>').firstChild;
    const txt = banner.querySelector('text');
    api.hint('Tap a lamp to light it');
    sequence(api, lamps, (k, el) => {
      el.innerHTML = K.lampArt(xs[k], 380 + (k % 2) * 14, true);
      txt.textContent = lines[k];
      txt.style.fontSize = lines[k].length > 60 ? '19px' : '24px';
      banner.setAttribute('opacity', 1);
      if (k === 0) api.hint('');
      return 1600;
    }, () => {
      api.sfx.glory();
      txt.textContent = 'Amen.'; txt.style.fontSize = '28px';
      later(1800, api.done, api.timers);
    });
  });
})();
