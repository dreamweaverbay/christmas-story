// Nights 13–24 and the Christmas Day bonus.
(function () {
  const K = window.SCENEKIT, R = window.SCENES.register;
  const { add, makeSVG, sky, ground, sequence, anyOrder, dragTo, slide, fadeIn, fadeOut, hearts, say, burst, tween, later, ease } = K;

  // 13. The birds and the lilies: tap the buds; each flower brings a bird.
  R('birds', (root, api) => {
    const svg = makeSVG(root, '#9CC8EA');
    sky(svg, '#86BDEB', '#E5F2F7');
    add(svg, '<circle cx="110" cy="90" r="40" fill="#FFE9A8"/>');
    ground(svg, 330, '#9CC27A', 30);
    const xs = [150, 270, 390, 510, 630];
    const buds = xs.map((x, i) => add(svg, `<path d="M${x} 440 V${360 - (i % 2) * 20}" stroke="#4E8A4E" stroke-width="5"/><path d="M${x} 410 c-20 -4 -26 -18 -24 -26 c10 2 22 10 24 26Z" fill="#5DA05D"/><ellipse class="bud" cx="${x}" cy="${350 - (i % 2) * 20}" rx="12" ry="18" fill="#9ED6A6"/><rect x="${x - 40}" y="${300 - (i % 2) * 20}" width="80" height="150" fill="transparent"/>`));
    api.hint('Tap the buds');
    anyOrder(api, buds, (k, el) => {
      const x = xs[k], y = 350 - (k % 2) * 20;
      el.querySelector('.bud').remove();
      const fl = add(svg, `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-16" rx="10" ry="18" fill="${['#FBF6EC', '#F7C6D3', '#FFE08A', '#C7A3EC', '#FBF6EC'][k]}" transform="rotate(${a})"/>`).join('')}<circle r="7" fill="#F4C75A"/></g>`);
      tween(api.reduced ? 1 : 500, t => fl.setAttribute('transform', `translate(${x} ${y}) scale(${Math.max(0.01, ease(t))}) translate(${-x} ${-y})`), null, api.timers);
      const bird = add(svg, `<g><path d="M-18 0 C-18 -14 -6 -20 6 -18 C14 -26 24 -24 28 -18 L36 -16 L28 -12 C28 4 16 12 2 12 L-12 18 L-8 8 C-14 6 -18 4 -18 0Z" fill="${['#6B4E3A', '#3F6E8C', '#B8445A', '#C08B3E', '#4E7A64'][k]}"/><circle cx="22" cy="-16" r="2" fill="#fff"/></g>`);
      slide(bird, [k % 2 ? 900 : -100, 60], [x + 34, 440], 1200, api, null, -60);
      return 0;
    }, () => {
      api.hint('');
      api.sfx.glory();
      say(svg, api, 400, 120, 'God takes care of them, and of you!', 470, 1200);
      later(3400, api.done, api.timers);
    });
  });

  // 14. The tiny mustard seed: plant it, then help it grow into a big tree.
  R('seed', (root, api) => {
    const svg = makeSVG(root, '#9CC8EA');
    sky(svg, '#86BDEB', '#E5F2F7');
    ground(svg, 400, '#9CC27A', 0);
    add(svg, '<ellipse cx="400" cy="420" rx="120" ry="22" fill="#8A6A48"/>');
    add(svg, K.person(4, 150, 450, 130));
    const seed = add(svg, '<circle cx="190" cy="360" r="10" fill="#C08B3E"/><circle cx="190" cy="360" r="40" fill="transparent"/>');
    const tree = add(svg, '<g></g>');
    const stages = [
      '<path d="M400 418 v-24" stroke="#4E8A4E" stroke-width="5"/><ellipse cx="392" cy="392" rx="9" ry="5" fill="#5DA05D"/><ellipse cx="408" cy="390" rx="9" ry="5" fill="#5DA05D"/>',
      '<path d="M400 418 v-70" stroke="#6E4A2E" stroke-width="7"/><circle cx="400" cy="340" r="26" fill="#5DA05D"/>',
      '<path d="M400 418 v-120" stroke="#6E4A2E" stroke-width="12"/><circle cx="400" cy="280" r="50" fill="#5DA05D"/><circle cx="366" cy="300" r="30" fill="#4E8A4E"/><circle cx="436" cy="300" r="30" fill="#4E8A4E"/>',
      '<path d="M400 418 v-170 M400 330 l-50 -40 M400 300 l50 -44" stroke="#6E4A2E" stroke-width="18" stroke-linecap="round"/><circle cx="400" cy="210" r="72" fill="#5DA05D"/><circle cx="330" cy="250" r="50" fill="#4E8A4E"/><circle cx="470" cy="250" r="50" fill="#4E8A4E"/>',
      '<path d="M400 418 v-210 M400 340 l-80 -60 M400 300 l84 -66" stroke="#6E4A2E" stroke-width="26" stroke-linecap="round"/><circle cx="400" cy="160" r="100" fill="#5DA05D"/><circle cx="300" cy="220" r="72" fill="#4E8A4E"/><circle cx="500" cy="220" r="72" fill="#4E8A4E"/><circle cx="400" cy="250" r="60" fill="#4E8A4E"/>',
    ];
    api.hint('Tap the seed to plant it');
    api.meter(0, 5);
    K.target(seed, () => {
      api.sfx.chime(0); api.meter(1, 5);
      slide(seed, [0, 0], [210, 58], 600, api, null, 60);
      later(700, () => { seed.remove(); grow(0); }, api.timers);
    });
    const hit = add(svg, '<rect x="250" y="40" width="300" height="400" fill="transparent"/>');
    function grow(i) {
      tree.innerHTML = stages[i];
      tree.setAttribute('opacity', 0); fadeIn(tree, 300, api);
      if (i === stages.length - 1) return finish();
      api.hint('Tap to help it grow');
      K.target(hit, () => { api.sfx.chime(i + 1); api.meter(i + 2, 5); grow(i + 1); }, false);
      tree.classList.add('tgt-glow');
    }
    function finish() {
      api.hint(''); tree.classList.remove('tgt-glow');
      [[330, 180], [460, 140], [380, 110]].forEach(([x, y], i) => {
        const b = add(svg, '<path d="M-14 0 C-14 -12 -4 -16 6 -14 C12 -20 20 -18 22 -14 L28 -12 L22 -9 C22 3 12 10 2 10 L-10 14 L-6 6 C-10 4 -14 3 -14 0Z" fill="#3F6E8C"/>');
        later(i * 300, () => slide(b, [i % 2 ? 900 : -100, 40], [x, y], 1300, api, null, -40), api.timers);
      });
      api.sfx.glory();
      say(svg, api, 620, 90, 'From a tiny seed!', 250, 1400);
      later(3600, api.done, api.timers);
    }
  });

  // 15. The lost sheep and the lost coin.
  R('sheep', (root, api) => {
    const svg = makeSVG(root, '#9CC8EA');
    const scene1 = add(svg, '');
    sky(scene1, '#86BDEB', '#E5F2F7');
    ground(scene1, 300, '#9CC27A', 50);
    add(scene1, '<path d="M40 470 V390 H300 V470" fill="none" stroke="#8A6A48" stroke-width="6"/><path d="M40 420 H300" stroke="#8A6A48" stroke-width="5"/>');
    add(scene1, [0, 1, 2, 3, 4, 5].map(i => K.sheepArt(80 + (i % 3) * 80, 420 + Math.floor(i / 3) * 34, 0.75, i % 2)).join(''));
    add(scene1, K.peg({ x: 350, y: 470, h: 130, robe: '#8A5A44', cloth: '#E8DCC2', skin: '#A8724C' }) + '<path d="M378 470 V340 q0 -20 18 -20" stroke="#6E4A2E" stroke-width="5" fill="none"/>');
    const bx = [480, 610, 730];
    const lost = add(scene1, K.sheepArt(0, 0, 0.8));
    lost.setAttribute('opacity', 0);
    const bushes = bx.map((x, i) => add(scene1, `<g><circle cx="${x - 30}" cy="${330 + i * 30}" r="34" fill="#4E8A4E"/><circle cx="${x + 20}" cy="${325 + i * 30}" r="40" fill="#5DA05D"/><circle cx="${x}" cy="${305 + i * 30}" r="34" fill="#4E8A4E"/></g>`));
    api.hint('Find the lost sheep');
    anyOrder(api, bushes, (k, el, idx) => {
      slide(el, [0, 0], [0, 40], 300, api);
      if (idx < 2) { api.sfx.soft(); fadeOut(el, 500, api); return 0; }
      lost.setAttribute('transform', `translate(${bx[k]} ${340 + k * 30}) scale(.8)`);
      fadeIn(lost, 300, api);
      fadeOut(el, 500, api);
      hearts(scene1, bx[k], 300 + k * 30, api, 3);
      later(800, () => slide(lost, [bx[k], 340 + k * 30, 0.8], [200, 400, 0.8], 1400, api, null, 60), api.timers);
      return 2600;
    }, coinPart, { total: 6 });

    function coinPart() {
      fadeOut(scene1, 500, api, () => scene1.remove());
      const s2 = add(svg, '');
      svg.insertBefore(s2, svg.firstChild);
      add(s2, '<rect x="-1600" y="-1600" width="4000" height="2000" fill="#E9D3B0"/><rect x="-1600" y="400" width="4000" height="2000" fill="#B88A5E"/>');
      add(s2, K.lampArt(110, 300, true) + K.peg({ x: 160, y: 460, h: 130, robe: '#A0522D', cloth: '#E7D7C9', skin: '#B9825A' }));
      add(s2, '<rect x="80" y="250" width="70" height="10" fill="#8A5E3A"/>');
      const hides = [
        `<path d="M320 420 c-30 0 -36 -70 0 -76 c36 6 30 76 0 76Z" fill="#B8784A"/><rect x="306" y="334" width="28" height="14" fill="#8A5E3A"/>`,
        `<rect x="430" y="380" width="140" height="44" rx="6" fill="#B8445A"/><path d="M430 392 H570 M430 412 H570" stroke="#F4C75A" stroke-width="3"/>`,
        `<rect x="630" y="330" width="90" height="94" fill="#8A5E3A"/><rect x="640" y="340" width="70" height="34" fill="#A87448"/><rect x="640" y="380" width="70" height="34" fill="#A87448"/>`,
      ].map(h => add(s2, h));
      const cx = [320, 500, 675];
      api.hint('Find the lost coin');
      anyOrder(api, hides, (k, el, idx) => {
        slide(el, [0, 0], [k === 1 ? 60 : 30, k === 1 ? 10 : -10], 300, api);
        if (idx < 2) { api.sfx.soft(); return 0; }
        const coin = add(s2, `<g><circle cx="${cx[k]}" cy="440" r="14" fill="#F4C75A" stroke="#C9901F" stroke-width="3"/></g>`);
        burst(s2, cx[k], 440, api.timers);
        later(300, () => slide(coin, [0, 0], [160 - cx[k], -120], 900, api, null, 60), api.timers);
        return 1000;
      }, () => {
        api.hint('');
        api.sfx.glory();
        say(svg, api, 400, 110, 'Rejoice with me! I found it!', 380, 200);
        later(2800, api.done, api.timers);
      }, { base: 3, total: 6 });
    }
  });

  // 16. Ten healed, one says thank you. A picture subtraction: 10 − 9 = 1.
  R('ten', (root, api) => {
    const svg = makeSVG(root, '#F2C79A');
    sky(svg, '#8EA6D8', '#F6D2A6');
    ground(svg, 360, '#C9B98A', 10);
    add(svg, K.jesus(90, 450, 140));
    const pos = Array.from({ length: 10 }, (_, i) => [260 + (i % 5) * 110, i < 5 ? 330 : 460]);
    const men = pos.map(([x, y], i) => add(svg, `<g class="man">${K.peg({ x, y, h: 100, robe: '#A39A90', cloth: '#C8C2BA', skin: '#9A8E82' })}</g><rect x="${x - 34}" y="${y - 108}" width="68" height="112" fill="transparent"/>`));
    const num = add(svg, '<text x="400" y="100" text-anchor="middle" class="big-num"></text>').firstChild;
    api.hint('Tap each man to heal him');
    anyOrder(api, men, (k, el, idx) => {
      const [x, y] = pos[k];
      el.querySelector('.man').innerHTML = K.peg({ x, y, h: 100, robe: K.ROBES[k % 8], cloth: '#E8DCC2', skin: '#B07A50' });
      burst(svg, x, y - 60, api.timers);
      num.textContent = idx + 1;
      return 0;
    }, () => {
      api.hint('');
      const back = 6; // this one comes back
      later(700, () => {
        num.textContent = '';
        pos.forEach(([x, y], i) => {
          if (i === back) return;
          add(svg, `<g opacity=".55">${K.peg({ x, y, h: 100, robe: '#CFC8BE', skin: '#CFC8BE' })}<path d="M${x - 26} ${y - 92} L${x + 26} ${y - 4} M${x + 26} ${y - 92} L${x - 26} ${y - 4}" stroke="#B8445A" stroke-width="5" stroke-linecap="round"/></g>`);
          const g = men[i].querySelector('.man');
          slide(g, [0, 0], [600, 0], 1800 + i * 60, api);
          fadeOut(g, 1800, api);
        });
        api.sfx.whoosh();
      }, api.timers);
      later(2600, () => {
        num.textContent = '10 − 9 = 1';
        api.sfx.chime(5);
        const one = men[back].querySelector('.man');
        slide(one, [0, 0], [180 - pos[back][0], 0], 1600, api, () => {
          hearts(svg, 160, 330, api, 3);
          api.sfx.glory();
        });
      }, api.timers);
      later(4600, () => say(svg, api, 300, 190, 'Thank you, Jesus!', 260), api.timers);
      later(6600, api.done, api.timers);
    });
  });

  // 17. Let the children come: send each child running to Jesus.
  R('children', (root, api) => {
    const svg = makeSVG(root, '#9CC8EA');
    sky(svg, '#86BDEB', '#E5F2F7');
    ground(svg, 320, '#9CC27A', 30);
    add(svg, '<rect x="640" y="410" width="90" height="40" rx="8" fill="#9C8A7A"/>');
    add(svg, K.jesus(680, 420, 130));
    const d1 = add(svg, K.person(5, 430, 400, 120) + '<path d="M400 330 l-36 14" stroke="#5D7B9D" stroke-width="8" stroke-linecap="round"/>');
    const d2 = add(svg, K.person(0, 470, 470, 120) + '<path d="M440 400 l-36 14" stroke="#8A5A44" stroke-width="8" stroke-linecap="round"/>');
    const kids = [[90, 400], [170, 440], [250, 410], [120, 480], [220, 488]];
    const spots = [[600, 470], [620, 400], [760, 410], [570, 420], [770, 480]];
    const els = kids.map(([x, y], i) => add(svg, `${K.person(i + 2, x, y, 70)}<rect x="${x - 30}" y="${y - 76}" width="60" height="80" fill="transparent"/>`));
    api.hint('Tap a child to go to Jesus');
    let moved = false;
    anyOrder(api, els, (k, el, idx) => {
      if (!moved) { moved = true; slide(d1, [0, 0], [-150, -10], 800, api); slide(d2, [0, 0], [-170, 10], 800, api); }
      slide(el, [0, 0], [spots[idx][0] - kids[k][0], spots[idx][1] - kids[k][1]], 900, api, () => hearts(svg, spots[idx][0], spots[idx][1] - 80, api, 2), 30);
      return 0;
    }, () => {
      api.hint('');
      api.sfx.glory();
      say(svg, api, 520, 100, 'Let the children come to me!', 380, 900);
      later(3200, api.done, api.timers);
    });
  });

  // 18. Zacchaeus: climb the tree, then come down when Jesus calls.
  R('zacchaeus', (root, api) => {
    const svg = makeSVG(root, '#9CC8EA');
    sky(svg, '#86BDEB', '#E5F2F7');
    ground(svg, 420, '#D9C49A', 0);
    add(svg, K.clayHouse(20, 430, 170, 140, { lit: false }));
    add(svg, '<path d="M590 450 V140" stroke="#6E4A2E" stroke-width="34"/><path d="M590 360 L500 330 M590 280 L680 250 M590 200 L510 170" stroke="#6E4A2E" stroke-width="16" stroke-linecap="round"/><circle cx="590" cy="120" r="90" fill="#5DA05D"/><circle cx="500" cy="170" r="60" fill="#4E8A4E"/><circle cx="690" cy="190" r="64" fill="#4E8A4E"/>');
    const steps = [[510, 330], [670, 250], [520, 170]];
    const branches = steps.map(([x, y]) => add(svg, `<circle cx="${x}" cy="${y}" r="38" fill="transparent"/><circle cx="${x}" cy="${y}" r="10" fill="#FFE9A8" opacity=".8"/>`));
    const zac = add(svg, K.peg({ x: 420, y: 460, h: 74, robe: '#6B5B95', cloth: '#E8DCC2', skin: '#B9825A' }));
    add(svg, [0, 1, 2, 3].map(i => K.person(i, 280 + i * 70, 470, 130)).join(''));
    api.hint('Help Zacchaeus climb the tree');
    let zx = 0, zy = 0;
    sequence(api, branches, (k, el) => {
      el.remove();
      const [x, y] = steps[k];
      const nx = x - 420, ny = y - 460;
      slide(zac, [zx, zy], [nx, ny], 600, api, null, 40);
      zx = nx; zy = ny;
      return 600;
    }, () => {
      api.hint('');
      const j = add(svg, K.jesus(0, 470, 140));
      slide(j, [-100, 0], [430, 0], 1800, api, () => {
        say(svg, api, 330, 80, 'Zacchaeus, hurry and come down!', 440);
        later(900, () => {
          api.hint('Tap Zacchaeus');
          K.target(zac, () => {
            api.hint(''); api.sfx.chime(5);
            slide(zac, [zx, zy], [140, 0], 900, api, () => { hearts(svg, 560, 380, api, 4); api.sfx.glory(); }, 80);
            later(2600, api.done, api.timers);
          });
        }, api.timers);
      });
    }, { total: 4 });
  });

  // 19. Palm branches: lay down palms so the donkey can walk to the city gate.
  R('palms', (root, api) => {
    const svg = makeSVG(root, '#9CC8EA');
    sky(svg, '#86BDEB', '#E5F2F7');
    ground(svg, 330, '#C9B98A', 0);
    add(svg, '<rect x="640" y="140" width="200" height="200" fill="#E2D3B1"/><path d="M690 340 V250 Q740 200 790 250 V340Z" fill="#8A6A48"/><path d="M640 140 h20 v-20 h20 v20 h20 v-20 h20 v20 h20 v-20 h20 v20 h20 v-20 h20 v20 h20" fill="none" stroke="#E2D3B1" stroke-width="20"/>');
    add(svg, '<path d="M-1600 380 L2400 380 L2400 450 L-1600 450Z" fill="#D9C49A"/>');
    const rider = add(svg, `${K.donkeyArt(60, 400, 0.9)}${K.jesus(60, 384, 90)}`);
    const xs = [170, 260, 350, 440, 530, 620];
    const crowd = xs.map((x, i) => add(svg, `${K.person(i, x, 330, 100)}<path d="M${x + 16} 270 q14 -30 30 -40" stroke="#4E8A4E" stroke-width="5" fill="none"/><path d="M${x + 40} 236 l12 -4 l-8 10 l14 -2 l-10 10 l14 0 l-12 8Z" fill="#5DA05D"/><rect x="${x - 34}" y="200" width="90" height="136" fill="transparent"/>`));
    api.hint('Tap the people to wave their palms');
    let step = 0;
    anyOrder(api, crowd, (k, el) => {
      const palm = add(svg, `<g><path d="M-30 0 Q0 -10 30 0" stroke="#4E8A4E" stroke-width="5" fill="none"/>${[-22, -10, 2, 14].map(x => `<path d="M${x} -4 l8 -14 l4 14Z M${x} 2 l8 14 l4 -14Z" fill="#5DA05D"/>`).join('')}</g>`);
      const tx = 150 + step * 90;
      slide(palm, [xs[k] + 40, 240], [tx, 420], 600, api, null, 40);
      step++;
      later(500, () => slide(rider, [(step - 1) * 90, 0], [step * 90, 0], 600, api), api.timers);
      return 600;
    }, () => {
      api.hint('');
      api.sfx.glory();
      say(svg, api, 400, 90, 'Blessed is the King!', 300, 200);
      later(2600, api.done, api.timers);
    });
  });

  // 20. The Last Supper: break the bread and share the cup.
  R('supper', (root, api) => {
    const svg = makeSVG(root, '#3A2E3E');
    add(svg, '<rect x="-1600" y="-1600" width="4000" height="2000" fill="#5A4048"/><rect x="-1600" y="400" width="4000" height="2000" fill="#3E2C2A"/><rect x="330" y="90" width="140" height="110" rx="70" fill="#22284A"/><circle cx="430" cy="120" r="3" fill="#fff"/><circle cx="370" cy="140" r="2" fill="#fff"/>');
    const seats = [170, 260, 330, 470, 540, 630];
    add(svg, seats.map((x, i) => K.person(i, x, 330, 120)).join('') + K.jesus(400, 330, 130));
    add(svg, '<rect x="120" y="320" width="560" height="26" rx="6" fill="#8A5E3A"/><rect x="140" y="346" width="20" height="80" fill="#6E4A2E"/><rect x="640" y="346" width="20" height="80" fill="#6E4A2E"/>');
    add(svg, K.lampArt(190, 316, true) + K.lampArt(600, 316, true));
    const bread = add(svg, '<ellipse cx="360" cy="312" rx="34" ry="16" fill="#E6B873"/><path d="M340 306 l6 8 M356 302 l6 8 M372 304 l6 8" stroke="#C08B3E" stroke-width="3"/><rect x="310" y="270" width="100" height="60" fill="transparent"/>');
    const cup = add(svg, '<path d="M430 286 H462 C462 304 454 310 448 312 V318 H456 V322 H436 V318 H444 V312 C438 310 430 304 430 286Z" fill="#C9A06A"/><rect x="410" y="260" width="70" height="70" fill="transparent"/>');
    api.hint('Tap the bread to share it');
    sequence(api, [bread, cup], k => {
      if (k === 0) {
        fadeOut(bread, 400, api);
        seats.forEach((x, i) => { const p = add(svg, '<ellipse rx="10" ry="6" fill="#E6B873"/>'); slide(p, [360, 312], [x, 314], 700 + i * 60, api, null, 30); });
        api.hint('Tap the cup');
        return 900;
      }
      api.hint('');
      const glow = add(svg, '<circle cx="446" cy="300" r="10" fill="url(#g-glow)"/>').firstChild;
      tween(1200, t => glow.setAttribute('r', 10 + 300 * ease(t)), null, api.timers);
      return 900;
    }, () => {
      api.sfx.glory();
      say(svg, api, 400, 60, 'Do this in memory of me.', 340, 200);
      later(2800, api.done, api.timers);
    });
  });

  // 21. The cross: lay flowers at the foot of the cross as the sun goes down.
  R('cross', (root, api) => {
    const svg = makeSVG(root, '#4A3A5E');
    const dusk = sky(svg, '#4A3A6E', '#E89A72');
    const night = add(svg, '<rect x="-1600" y="-1600" width="4000" height="3700" fill="#1D2547" opacity="0"/>').firstChild;
    const stars = add(svg, '<g opacity="0">' + Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 131) % 800}" cy="${(i * 47) % 200}" r="1.5" fill="#fff"/>`).join('') + '</g>').firstChild;
    add(svg, '<circle cx="560" cy="300" r="60" fill="#FFC27A" opacity=".8"/>');
    ground(svg, 330, '#3E3050', 60);
    add(svg, '<rect x="390" y="120" width="20" height="230" fill="#2A2238"/><rect x="340" y="170" width="120" height="18" fill="#2A2238"/>');
    const spots = [[300, 380], [350, 400], [400, 410], [450, 400], [500, 380]];
    const cols = ['#F7C6D3', '#FBF6EC', '#C7A3EC', '#FFE08A', '#F7C6D3'];
    const els = spots.map(([x, y]) => add(svg, `<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="#FFE9A8" stroke-width="2" stroke-dasharray="3 4"/><circle cx="${x}" cy="${y}" r="34" fill="transparent"/>`));
    api.hint('Tap to lay a flower');
    anyOrder(api, els, (k, el) => {
      const [x, y] = spots[k];
      el.innerHTML = `<path d="M${x} ${y + 10} v14" stroke="#4E8A4E" stroke-width="3"/>` + [0, 72, 144, 216, 288].map(a => `<ellipse cx="${x}" cy="${y - 8}" rx="6" ry="10" fill="${cols[k]}" transform="rotate(${a} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="5" fill="#F4C75A"/>`;
      api.sfx.soft();
      return 0;
    }, () => {
      api.hint('');
      void dusk;
      tween(2000, t => { night.setAttribute('opacity', 0.75 * t); stars.setAttribute('opacity', t); }, null, api.timers);
      later(1600, () => say(svg, api, 400, 70, 'Father, forgive them.', 300), api.timers);
      later(4000, api.done, api.timers);
    });
  });

  // 22. The empty tomb: roll the stone away. He is risen!
  R('tomb', (root, api) => {
    const svg = makeSVG(root, '#6E7FC0');
    const skyEl = sky(svg, '#5A6AAE', '#F6C89A');
    const sunrise = add(svg, '<g opacity="0"><rect x="-1600" y="-1600" width="4000" height="3700" fill="#FFE2A0" opacity=".55"/><circle cx="120" cy="300" r="70" fill="#FFF0B8"/></g>').firstChild;
    ground(svg, 380, '#7FA266', 20);
    add(svg, '<path d="M380 400 C380 200 480 150 600 150 C720 150 800 220 820 400Z" fill="#9A8E86"/><path d="M500 400 V320 C500 280 530 260 560 260 C590 260 620 280 620 320 V400Z" fill="#2A2238"/>');
    const inside = add(svg, '<g opacity="0"><path d="M500 400 V320 C500 280 530 260 560 260 C590 260 620 280 620 320 V400Z" fill="url(#g-glow)"/><rect x="530" y="370" width="60" height="16" rx="6" fill="#FBF6EC"/></g>').firstChild;
    add(svg, K.peg({ x: 120, y: 470, h: 120, robe: '#7A4E8A', cloth: '#E7D7C9', skin: '#B9825A' }) + K.peg({ x: 200, y: 470, h: 116, robe: '#4E7A64', cloth: '#E8DCC2', skin: '#A8724C' }) + K.peg({ x: 280, y: 470, h: 118, robe: '#C08B3E', cloth: '#E7D7C9', skin: '#9A6440' }));
    const stone = add(svg, '<g><circle cx="560" cy="340" r="72" fill="#7A706A"/><circle cx="560" cy="340" r="72" fill="none" stroke="#635A55" stroke-width="6"/><path d="M512 316 l16 10 l12 -6 M590 300 l-6 16 l10 10 M560 384 l-10 -14 l12 -8" stroke="#635A55" stroke-width="4" fill="none" stroke-linecap="round"/></g>');
    api.hint('Push the stone');
    let pushes = 0;
    api.meter(0, 3);
    const push = () => {
      pushes++;
      api.sfx.chime(pushes); api.meter(pushes, 3);
      const from = (pushes - 1) * 60, to = pushes * 60;
      tween(api.reduced ? 1 : 500, t => {
        const x = from + (to - from) * ease(t);
        stone.setAttribute('transform', `translate(${x} 0) rotate(${x * 0.8} 560 340)`);
      }, null, api.timers);
      if (pushes === 3) {
        stone.classList.remove('tgt', 'tgt-glow'); stone.style.cursor = '';
        api.hint('');
        later(400, () => {
          fadeIn(inside, 800, api);
          fadeIn(sunrise, 1600, api);
          void skyEl;
          add(svg, `<g opacity="0" class="angels">${K.angel(470, 420, 110)}${K.angel(660, 420, 110)}</g>`);
          fadeIn(svg.querySelector('.angels'), 900, api);
          api.sfx.glory();
          say(svg, api, 400, 90, 'He isn’t here, but is risen!', 400, 900);
          later(3400, api.done, api.timers);
        }, api.timers);
      }
    };
    stone.classList.add('tgt', 'tgt-glow'); stone.style.cursor = 'pointer';
    stone.addEventListener('pointerdown', e => { e.preventDefault(); if (pushes < 3) push(); });
  });

  // 23. The journey to Bethlehem: knock on doors until you find the stable.
  R('manger', (root, api) => {
    const svg = makeSVG(root, '#18204A');
    sky(svg, '#141B3D', '#34407A', true);
    ground(svg, 430, '#2A2F55', 0);
    add(svg, K.clayHouse(150, 430, 150, 160, { lit: true, door: false }) + K.clayHouse(330, 430, 150, 180, { lit: true, door: false }));
    add(svg, '<path d="M520 430 V280 L620 220 L720 280 V430Z" fill="#6E4A2E"/><path d="M510 284 L620 214 L730 284" stroke="#8A5E3A" stroke-width="14" fill="none" stroke-linecap="round"/>');
    const stableIn = add(svg, `<g opacity="0"><rect x="550" y="300" width="140" height="130" fill="#F4C75A" opacity=".35"/>${K.mangerArt(620, 392, 0.8)}${K.babyArt(620, 384, 0.7)}</g>`).firstChild;
    const doors = [
      add(svg, '<rect x="205" y="350" width="40" height="80" fill="#4A3424"/>'),
      add(svg, '<rect x="385" y="350" width="40" height="80" fill="#4A3424"/>'),
      add(svg, '<path d="M560 430 V310 H680 V430Z" fill="#4A3424"/>'),
    ];
    const travelers = add(svg, `${K.donkeyArt(0, 440, 0.7)}${K.mary(0, 426, 84)}${K.joseph(70, 470, 120)}`);
    travelers.setAttribute('transform', 'translate(60 0)');
    const xs = [225, 405, 620];
    let tx = 60;
    api.hint('Knock on a door');
    sequence(api, doors, (k, el) => {
      slide(travelers, [tx, 0], [xs[k] - 120, 0], 700, api); tx = xs[k] - 120;
      if (k < 2) {
        const no = add(svg, `<g opacity="0"><rect x="${xs[k] - 54}" y="300" width="108" height="36" rx="18" fill="#FFF8E7"/><text x="${xs[k]}" y="324" text-anchor="middle" class="sign-text">No room</text></g>`).firstChild;
        later(500, () => { fadeIn(no, 300, api); api.sfx.soft(); }, api.timers);
        later(1700, () => fadeOut(no, 300, api), api.timers);
        return 1500;
      }
      fadeOut(el, 600, api);
      fadeIn(stableIn, 900, api);
      return 600;
    }, () => {
      api.hint('');
      slide(travelers, [tx, 0], [tx + 30, 0], 500, api);
      const star = add(svg, `<g opacity="0"><circle cx="620" cy="110" r="70" fill="url(#g-glow)"/>${K.starShape(26, 'star-lit').replace('<polygon', '<polygon transform="translate(620 110)"')}</g>`).firstChild;
      fadeIn(star, 900, api);
      api.sfx.glory();
      say(svg, api, 330, 110, 'Jesus is born!', 240, 1200);
      later(3600, api.done, api.timers);
    });
  });

  // 24. Shepherds and angels: fill the sky with angels.
  R('shepherds', (root, api) => {
    const svg = makeSVG(root, '#141B3D');
    sky(svg, '#101634', '#2E3A6B', true);
    ground(svg, 360, '#1F2A4A', 30);
    add(svg, '<path d="M560 360 v-30 h20 v-14 h24 v14 h20 v-24 h30 v24 h18 v30Z" fill="#141B3D"/>');
    add(svg, [0, 1, 2, 3, 4].map(i => K.sheepArt(100 + i * 70, 430 + (i % 2) * 20, 0.6, i % 2)).join(''));
    add(svg, '<g><path d="M400 450 l-14 -18 l14 6 l14 -6Z" fill="#F4A259"/><circle cx="400" cy="444" r="22" fill="url(#g-glow)"/></g>');
    add(svg, K.peg({ x: 320, y: 470, h: 120, robe: '#8A5A44', cloth: '#E8DCC2', skin: '#A8724C' }) + K.peg({ x: 470, y: 470, h: 110, robe: '#4E7A64', cloth: '#D9C2A3', skin: '#9A6440' }) + K.peg({ x: 520, y: 480, h: 84, robe: '#C08B3E', skin: '#B9825A' }));
    const spots = [[150, 120], [290, 70], [430, 120], [560, 60], [680, 130]];
    const els = spots.map(([x, y]) => add(svg, `<circle cx="${x}" cy="${y}" r="10" fill="#FFF3C4"/><circle cx="${x}" cy="${y}" r="24" fill="url(#g-glow)"/><circle cx="${x}" cy="${y}" r="50" fill="transparent"/>`));
    const glory = add(svg, '<ellipse cx="420" cy="110" rx="520" ry="280" fill="url(#g-glow)" opacity="0"/>').firstChild;
    api.hint('Tap the lights in the sky');
    anyOrder(api, els, (k, el, idx) => {
      const [x, y] = spots[k];
      el.innerHTML = `<circle cx="${x}" cy="${y + 40}" r="60" fill="url(#g-glow)"/>` + K.angel(x, y + 90, 90);
      el.setAttribute('opacity', 0); fadeIn(el, 500, api);
      glory.setAttribute('opacity', 0.12 * (idx + 1));
      return 0;
    }, () => {
      api.hint('');
      api.sfx.star();
      tween(1000, t => glory.setAttribute('opacity', 0.6 + 0.4 * Math.sin(Math.PI * t / 2)), null, api.timers);
      say(svg, api, 400, 250, 'Glory to God in the highest!', 400, 600);
      const star = add(svg, `<g opacity="0"><circle cx="620" cy="260" r="40" fill="url(#g-glow)"/>${K.starShape(14, 'star-lit').replace('<polygon', '<polygon transform="translate(620 260)"')}</g>`).firstChild;
      later(1800, () => fadeIn(star, 900, api), api.timers);
      later(4000, api.done, api.timers);
    });
  });

  // Christmas Day: the wise men follow the star and bring their gifts.
  R('magi', (root, api) => {
    const svg = makeSVG(root, '#18204A');
    sky(svg, '#141B3D', '#3A4A86', true);
    ground(svg, 400, '#5A4A6A', 30);
    add(svg, K.clayHouse(600, 440, 170, 140, { lit: true, door: false }) + '<rect x="660" y="370" width="50" height="70" fill="#F4C75A" opacity=".85"/>');
    add(svg, K.mary(690, 440, 100) + K.jesus(650, 440, 60));
    const caravan = add(svg, [0, 1, 2].map(i => K.camelArt(80 + i * 110, 410, 0.7) + K.peg({ x: 70 + i * 110, y: 388, h: 60, robe: ['#6A44A8', '#B8445A', '#237C86'][i], skin: ['#9A6440', '#B07A50', '#A8724C'][i], sash: '#F4C75A' })).join(''));
    const star = add(svg, `<circle cx="120" cy="90" r="50" fill="url(#g-glow)"/>${K.starShape(24, 'star-lit').replace('<polygon', '<polygon transform="translate(120 90)"')}`);
    api.hint('Move the star to show the way');
    api.meter(0, 4);
    dragTo(svg, api, star, 685, 110, () => {
      api.meter(1, 4); api.sfx.chime(1);
      slide(caravan, [0, 0], [240, 0], 2200, api, gifts);
    }, { radius: 120 });
    function gifts() {
      api.hint('Give Jesus the gifts');
      const g = [['#F4C75A', 'Gold'], ['#E8DCC2', 'Frankincense'], ['#B8784A', 'Myrrh']].map(([c], i) => add(svg, `<rect x="${330 + i * 90}" y="444" width="44" height="34" rx="4" fill="${c}"/><rect x="${348 + i * 90}" y="444" width="8" height="34" fill="#B8445A"/><rect x="${320 + i * 90}" y="420" width="64" height="70" fill="transparent"/>`));
      anyOrder(api, g, (k, el, idx) => {
        slide(el, [0, 0], [560 - (330 + k * 90) + idx * 30, -30], 900, api, null, 60);
        return 0;
      }, () => {
        api.hint('');
        hearts(svg, 670, 360, api, 4);
        api.sfx.star();
        say(svg, api, 400, 220, 'They rejoiced with great joy!', 380, 800);
        later(3400, api.done, api.timers);
      }, { base: 1, total: 4 });
    }
  });
})();
