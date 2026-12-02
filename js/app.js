(function () {
  const { DAYS, SECTIONS, SYM, TIMELINE } = window.STORY;
  const { treeSVG, ornamentSVG, mysterySVG, ICONS, sfx } = window.ART;
  const $ = id => document.getElementById(id);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- state ----------
  const KEY = 'christmas-story-v1';
  const state = Object.assign({ done: {}, readHere: true, talk: true, recap: true, peek: false, sound: true }, load());
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ } }
  const doneSet = () => new Set(Object.keys(state.done).map(Number));
  window.ART.setSound(state.sound);

  // ---------- dates ----------
  function seasonYear(now) { return now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear(); }
  function unlocked(day) {
    if (state.peek) return true;
    const now = new Date();
    return now >= new Date(seasonYear(now), 11, day);
  }
  function nextDay() {
    const done = doneSet();
    for (let d = 1; d <= 25; d++) if (!done.has(d)) return d;
    return null;
  }
  function sleepsUntilChristmas() {
    const now = new Date();
    const xmas = new Date(now.getFullYear(), 11, 25);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((xmas - today) / 86400000);
  }

  // ---------- icons ----------
  document.querySelectorAll('[data-icon]').forEach(b => { b.innerHTML = ICONS[b.dataset.icon]; });
  function paintSound() {
    document.querySelectorAll('.sound-btn').forEach(b => {
      b.innerHTML = state.sound ? ICONS.soundOn : ICONS.soundOff;
      b.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
    });
  }
  document.querySelectorAll('.sound-btn').forEach(b => b.addEventListener('click', () => {
    state.sound = !state.sound; save(); window.ART.setSound(state.sound); paintSound();
    if (state.sound) sfx.tap();
  }));
  paintSound();

  // ---------- home ----------
  function renderHome() {
    const done = doneSet();
    const nd = nextDay();
    const open = nd && unlocked(nd);
    $('treeWrap').innerHTML = treeSVG(done, open ? nd : null, done.has(24), done.has(25));
    $('treeWrap').querySelectorAll('.spot.hung').forEach(el => {
      const day = +el.dataset.day;
      el.addEventListener('click', () => showOrn(day));
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showOrn(day); } });
    });

    const btn = $('openBtn');
    const sleeps = sleepsUntilChristmas();
    $('sleeps').textContent = sleeps > 1 ? `${sleeps} sleeps until Christmas` : sleeps === 1 ? '1 more sleep until Christmas' : sleeps === 0 ? 'It’s Christmas!' : '';

    if (open) {
      const d = DAYS[nd];
      $('tonightDay').textContent = d.bonus ? 'Christmas Day bonus' : `Night ${nd} of 24`;
      $('tonightTitle').textContent = d.title;
      let behind = 0;
      for (let k = 1; k <= 24; k++) if (!done.has(k) && unlocked(k)) behind++;
      $('tonightNote').textContent = behind > 1 ? `${behind} stories are waiting. They go in order, so start with this one.` : '';
      btn.hidden = false;
      btn.textContent = d.bonus ? 'Open the Christmas story' : 'Open tonight’s story';
    } else if (!nd) {
      $('tonightDay').textContent = 'Merry Christmas!';
      $('tonightTitle').textContent = 'Happy birthday, Jesus';
      $('tonightNote').textContent = 'Tap any ornament to hear its story again.';
      btn.hidden = true;
    } else if (done.size === 0) {
      $('tonightDay').textContent = 'Night 1 of 24';
      $('tonightTitle').textContent = 'The first story opens on December 1';
      $('tonightNote').textContent = '';
      btn.hidden = true;
    } else if (nd === 25) {
      $('tonightDay').textContent = 'The tree is finished';
      $('tonightTitle').textContent = 'See you on Christmas morning';
      $('tonightNote').textContent = 'There’s one more surprise under the tree on December 25.';
      btn.hidden = true;
    } else {
      $('tonightDay').textContent = 'Tonight’s ornament is on the tree';
      $('tonightTitle').textContent = 'See you tomorrow night';
      $('tonightNote').textContent = `Next story: ${DAYS[nd].title}`;
      btn.hidden = true;
    }
    $('timelineBtn').hidden = !done.has(24);
    renderRoad(done, open ? nd : null);
  }

  const ROAD_ICON = { promise: 'angel', life: 'boat', kept: 'crossPlain', born: 'manger' };
  function renderRoad(done, next) {
    const road = $('road');
    road.innerHTML = SECTIONS.map(s => {
      let dots = '';
      for (let d = s.days[0]; d <= s.days[1]; d++) {
        const cls = done.has(d) ? 'done' : d === next ? 'next' : '';
        dots += `<button class="dot ${cls}" data-day="${d}" ${done.has(d) ? '' : 'tabindex="-1" aria-disabled="true"'} aria-label="Night ${d}: ${DAYS[d].title}${done.has(d) ? '' : ', not yet'}"></button>`;
      }
      const icon = `<svg class="seg-icon" viewBox="0 0 100 100" aria-hidden="true"><g class="sym">${SYM[ROAD_ICON[s.id]]}</g></svg>`;
      return `<div class="seg seg-${s.id}">
        <div class="seg-head">${icon}<span>${s.name}</span></div>
        <div class="dots">${dots}</div></div>`;
    }).join('');
    road.querySelectorAll('.dot.done').forEach(b => b.addEventListener('click', () => showOrn(+b.dataset.day)));
  }

  $('openBtn').addEventListener('click', () => {
    const nd = nextDay();
    if (!nd || !unlocked(nd)) return;
    sfx.tap();
    if (nd === 23) bridge(() => openStory(nd, false));
    else if (nd === 1 && !state.welcomed) welcome(() => openStory(1, false));
    else openStory(nd, false);
  });

  // ---------- Welcome: three short screens before Night 1 ----------
  function welcomeArt(i) {
    const { bauble, starShape } = window.ART;
    if (i === 0) {
      // an open Bible with 24 little lights
      const lights = Array.from({ length: 24 }, (_, k) => {
        const a = Math.PI + (k / 23) * Math.PI, x = 260 + Math.cos(a) * 230, y = 175 + Math.sin(a) * 140;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#F4C75A" opacity="${0.45 + (k % 3) * 0.2}"/>`;
      }).join('');
      return `<svg viewBox="0 0 520 240">${lights}<circle cx="260" cy="150" r="90" fill="url(#g-glow)" opacity=".7"/>
        <path d="M260 200 C220 184 170 184 130 196 V96 C170 84 220 84 260 100Z" fill="#F5EDDD"/><path d="M260 200 C300 184 350 184 390 196 V96 C350 84 300 84 260 100Z" fill="#FFF8E7"/>
        <path d="M150 116 C180 108 215 108 245 118 M150 136 C180 128 215 128 245 138 M150 156 C180 148 215 148 245 158 M275 118 C305 108 340 108 370 116 M275 138 C305 128 340 128 370 136 M275 158 C305 148 340 148 370 156" stroke="#C9B6A0" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M260 100 V200" stroke="#B8445A" stroke-width="4"/></svg>`;
    }
    if (i === 1) {
      return `<svg viewBox="0 0 520 240"><path d="M260 20 L350 150 H170Z M260 80 L380 220 H140Z" fill="#2E6A4E"/>
        <g transform="translate(205 160)"><circle r="16" fill="url(#g-rose)"/></g><g transform="translate(300 120)"><circle r="14" fill="url(#g-sky)"/></g>
        <g transform="translate(250 196)"><circle r="14" fill="url(#g-leaf)"/></g>
        ${window.ART.mysterySVG(1).replace('<svg class="mystery"', '<svg x="370" y="40" width="120" height="124" class="mystery"')}
        <path d="M372 120 Q330 140 312 126" stroke="#F4C75A" stroke-width="3" stroke-dasharray="4 6" fill="none"/>
        <g transform="translate(260 22)">${starShape(18, 'star-empty')}</g></svg>`;
    }
    // the story road, ending at the manger with the star above it
    const segs = [[20, 3, 'angel'], [110, 15, 'boat'], [330, 4, 'crossPlain'], [430, 2, 'manger']];
    const { SYM } = window.STORY;
    return `<svg viewBox="0 0 520 240">` + segs.map(([x, n, ic], si) => {
      const w = si === 1 ? 210 : si === 3 ? 70 : si === 0 ? 80 : 90;
      const dots = Array.from({ length: n }, (_, k) => `<circle cx="${x + (w / (n + 1)) * (k + 1)}" cy="180" r="${n > 10 ? 5 : 7}" fill="none" stroke="#F5EDDD" stroke-opacity=".6" stroke-width="2"/>`).join('');
      return `<rect x="${x}" y="164" width="${w}" height="32" rx="16" fill="${si === 3 ? 'rgba(244,199,90,.3)' : 'rgba(245,237,221,.1)'}"/>${dots}
        <g transform="translate(${x + w / 2 - 22} 104) scale(.44)" class="sym" style="--dk:#1D2547">${SYM[ic]}</g>`;
    }).join('') + `<circle cx="465" cy="70" r="46" fill="url(#g-glow)"/><g transform="translate(465 70)">${starShape(22, 'star-lit')}</g>
      <path d="M40 222 H480" stroke="#F4C75A" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/><path d="M472 216 L484 222 L472 228" stroke="#F4C75A" stroke-width="2" fill="none"/></svg>`;
  }
  const WELCOME = [
    'Every night until Christmas, we’ll read one story about Jesus from the Bible.',
    'After the story, you’ll play a little part of it. Then a new ornament goes on our tree.',
    'We’ll learn about Jesus’s whole life. Then on Christmas Eve, we’ll go back to the night He was born, and the star goes on top.',
  ];
  function welcome(then) {
    let i = 0;
    const show = () => {
      const art = $('welcomeArt');
      art.innerHTML = welcomeArt(i);
      art.classList.remove('swap'); void art.offsetWidth; art.classList.add('swap');
      $('welcomeText').textContent = WELCOME[i];
      $('welcomeDots').innerHTML = WELCOME.map((_, k) => `<span class="${k === i ? 'on' : ''}"></span>`).join('');
      $('welcomeNext').textContent = i === WELCOME.length - 1 ? (then ? 'Start Night 1' : 'Done') : 'Next';
      $('welcomeSkip').hidden = i === WELCOME.length - 1;
    };
    const finish = () => {
      $('welcome').hidden = true;
      state.welcomed = true; save();
      if (then) then();
    };
    $('welcomeNext').onclick = () => { sfx.chime(i + 2); if (i < WELCOME.length - 1) { i++; show(); } else finish(); };
    $('welcomeSkip').onclick = finish;
    $('welcome').hidden = false;
    show();
    $('welcomeNext').focus();
  }

  // ---------- Night 23 bridge: rewind the tree, then go back to Bethlehem ----------
  function bridge(go) {
    const spots = [...$('treeWrap').querySelectorAll('.spot.hung')]
      .filter(el => +el.dataset.day <= 22)
      .sort((a, b) => b.dataset.day - a.dataset.day);
    const step = reduced ? 0 : 110;
    spots.forEach((el, i) => setTimeout(() => {
      el.classList.add('glint');
      if (i % 3 === 0) sfx.chime(7 - Math.min(7, Math.floor(i / 3)));
    }, i * step));
    setTimeout(() => {
      $('bridge').hidden = false;
      $('bridgeGo').focus();
    }, spots.length * step + 500);
    $('bridgeGo').onclick = () => {
      $('bridge').hidden = true;
      spots.forEach(el => el.classList.remove('glint'));
      go();
    };
  }

  // ---------- story stage ----------
  let cur = null; // { day, replay }
  let stopScene = null;
  const STEPS = ['stepIntro', 'stepRead', 'stepBible', 'stepRecap', 'stepPlay'];
  function showStep(id) {
    STEPS.forEach(s => { $(s).hidden = s !== id; });
    if (id !== 'stepPlay' && stopScene) { stopScene(); stopScene = null; }
  }

  function openStory(day, replay, startAt) {
    const d = DAYS[day];
    cur = { day, replay };
    $('stage').hidden = false;
    $('home').setAttribute('aria-hidden', 'true');
    $('stageWhere').textContent = d.bonus ? `Christmas Day: ${d.title}` : `Night ${day}: ${d.title}`;
    $('stageTitle').textContent = d.title;
    $('introDay').textContent = d.bonus ? 'Christmas Day bonus' : `Night ${day} of 24`;
    $('introHint').textContent = d.hint;
    $('introOrn').innerHTML = replay ? ornamentSVG(day) : mysterySVG(day);
    // primary button follows the grown-up setting
    const here = $('readHere'), bib = $('readBible');
    here.className = 'btn big ' + (state.readHere ? 'btn-gold' : 'btn-quiet');
    bib.className = 'btn big ' + (state.readHere ? 'btn-quiet' : 'btn-gold');
    here.parentNode.insertBefore(state.readHere ? here : bib, here.parentNode.firstChild);
    if (startAt === 'play') startPlay();
    else showStep('stepIntro');
    setTimeout(() => (state.readHere ? here : bib).focus(), 50);
  }

  function closeStage() {
    showStep('stepIntro');
    $('stage').hidden = true;
    $('home').removeAttribute('aria-hidden');
    $('verseCard').hidden = true;
    cur = null;
  }
  $('stageBack').addEventListener('click', () => { closeStage(); renderHome(); });

  $('readHere').addEventListener('click', () => { sfx.tap(); showReading(); });
  $('readBible').addEventListener('click', () => { sfx.tap(); showBible(); });
  $('bibleSwitch').addEventListener('click', showReading);
  $('readDone').addEventListener('click', () => { sfx.tap(); afterReading(); });
  $('bibleDone').addEventListener('click', () => { sfx.tap(); afterReading(); });
  $('recapDone').addEventListener('click', () => { sfx.tap(); startPlay(); });

  function afterReading() {
    const rc = window.RECAPS[cur.day];
    if (!state.recap || !rc) return startPlay();
    $('recapText').textContent = rc.text;
    $('recapBig').textContent = rc.big;
    showStep('stepRecap');
    $('stepRecap').scrollTop = 0;
    $('recapDone').focus({ preventScroll: true });
  }

  function showReading() {
    const day = cur.day, d = DAYS[day], text = window.SCRIPTURE[day];
    let html = `<header class="read-head"><h2>${d.title}</h2><p class="read-ref">${d.refText}</p></header>`;
    text.parts.forEach((part, pi) => {
      if (pi > 0) html += `<p class="read-skip" aria-label="Skipping ahead to verse ${part.from}">Verses ${text.parts[pi - 1].to + 1}–${part.from - 1} are skipped</p>`;
      part.blocks.forEach(b => {
        if (b.p) html += '<p>' + b.p.map(seg).join(' ') + '</p>';
        else html += '<div class="poem">' + b.poem.map(line => '<p>' + line.map(seg).join(' ') + '</p>').join('') + '</div>';
      });
    });
    html += `<p class="read-credit">World English Bible</p>`;
    const el = $('reading');
    el.innerHTML = html;
    showStep('stepRead');
    el.scrollTop = 0;
    el.focus({ preventScroll: true });
  }
  function seg([v, t]) {
    return (v ? `<sup>${v}</sup>` : '') + escapeHTML(t);
  }
  function escapeHTML(s) { return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  function showBible() {
    const d = DAYS[cur.day];
    $('bibleRef').textContent = d.refText;
    $('bibleFind').textContent = d.findText;
    $('bibleHint').textContent = d.hint;
    showStep('stepBible');
    $('bibleDone').focus();
  }

  function startPlay() {
    showStep('stepPlay');
    $('verseCard').hidden = true;
    const day = cur.day, d = DAYS[day];
    if (stopScene) stopScene();
    stopScene = window.SCENES.run(d.scene, $('scene'), day, {
      sfx, reduced,
      hint: t => { $('playHint').textContent = t; },
      meter: (n, total) => {
        $('meter').innerHTML = Array.from({ length: total }, (_, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('');
      },
      done: () => {
        $('meter').innerHTML = '';
        $('verseText').textContent = d.key.text;
        $('verseRef').textContent = d.key.ref;
        $('toHang').textContent = cur.replay ? 'Back to the tree' : (d.topper ? 'Put the star on top' : d.bonus ? 'Put it under the tree' : 'Hang it on the tree');
        $('verseCard').hidden = false;
        $('toHang').focus();
      },
    });
  }

  $('toHang').addEventListener('click', () => {
    const { day, replay } = cur;
    closeStage();
    renderHome();
    if (replay) return;
    hang(day);
  });

  // ---------- hang the ornament ----------
  function hang(day) {
    const d = DAYS[day];
    const overlay = $('hang'), orn = $('hangOrn');
    orn.innerHTML = ornamentSVG(day);
    orn.style.transform = '';
    orn.style.transition = '';
    $('hangHint').textContent = d.topper ? 'Tap to put the star on top' : d.bonus ? 'Tap to put it under the tree' : 'Tap to hang it';
    overlay.hidden = false;
    overlay.classList.remove('flying');
    orn.focus();
    orn.onclick = () => {
      orn.onclick = null;
      const target = $('treeWrap').querySelector(`.spot.empty[data-day="${day}"]`);
      const from = orn.getBoundingClientRect();
      let dx = 0, dy = 0, sc = 0.3;
      if (target) {
        const to = target.getBoundingClientRect();
        dx = (to.left + to.width / 2) - (from.left + from.width / 2);
        dy = (to.top + to.height / 2) - (from.top + from.height / 2);
        sc = Math.max(0.12, (d.topper ? to.width * 1.3 : d.bonus ? to.width : to.width * 1.25) / from.width);
      }
      overlay.classList.add('flying');
      sfx.whoosh();
      orn.style.transition = reduced ? 'none' : 'transform .9s cubic-bezier(.5,-0.2,.3,1)';
      orn.style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`;
      setTimeout(() => {
        overlay.hidden = true;
        state.done[day] = Date.now();
        save();
        renderHome();
        const spot = $('treeWrap').querySelector(`.spot.hung[data-day="${day}"]`);
        if (spot) { spot.classList.add('just-hung'); }
        if (d.topper) sfx.star(); else sfx.hang();
        setTimeout(() => {
          const toTimeline = day === 24;
          if (state.talk) {
            $('talkQ').textContent = d.talk;
            $('talkDone').textContent = toTimeline ? 'See the whole story' : 'Goodnight';
            $('talkDone').dataset.next = toTimeline ? 'timeline' : '';
            $('talk').hidden = false;
            $('talkDone').focus();
          } else if (toTimeline) {
            setTimeout(openTimeline, 800);
          }
        }, d.topper ? 1800 : 900);
      }, reduced ? 50 : 950);
    };
  }
  $('talkDone').addEventListener('click', () => {
    $('talk').hidden = true; sfx.soft();
    if ($('talkDone').dataset.next === 'timeline') { $('talkDone').dataset.next = ''; openTimeline(); }
  });

  // ---------- ornament replay card ----------
  function showOrn(day) {
    const d = DAYS[day];
    sfx.chime(3);
    $('ornBig').innerHTML = ornamentSVG(day);
    $('ornDay').textContent = d.bonus ? 'Christmas Day' : `Night ${day}`;
    $('ornTitle').textContent = d.title;
    $('ornVerse').innerHTML = `“${escapeHTML(d.key.text)}” <span>${d.key.ref}</span>`;
    $('ornInfo').hidden = false;
    $('ornPlay').onclick = () => { $('ornInfo').hidden = true; closeTimeline(); openStory(day, true, 'play'); };
    $('ornRead').onclick = () => { $('ornInfo').hidden = true; closeTimeline(); openStory(day, true); };
    $('ornPlay').focus();
  }
  $('ornClose').addEventListener('click', () => { $('ornInfo').hidden = true; });

  // ---------- timeline: the whole story in the order it happened ----------
  function openTimeline() {
    const done = doneSet();
    let i = 0;
    $('tlTrack').innerHTML = TIMELINE.map(ch => `<li class="tl-chapter"><h3>${ch.name}</h3><ol class="tl-stops">` +
      ch.days.map(day => {
        const d = DAYS[day], has = done.has(day) || state.peek;
        return `<li><button class="tl-stop${has ? '' : ' later'}" data-day="${day}" style="--i:${i++}" ${has ? '' : 'aria-disabled="true"'}>
          <span class="tl-orn">${has ? ornamentSVG(day) : mysterySVG(day)}</span>
          <span class="tl-night">${d.bonus ? 'Christmas Day' : 'Night ' + day}</span>
          <span class="tl-name">${d.title}</span>
          <span class="tl-ref">${d.refText}</span></button></li>`;
      }).join('') + '</ol></li>').join('');
    $('tlTrack').querySelectorAll('.tl-stop:not(.later)').forEach(b => b.addEventListener('click', () => showOrn(+b.dataset.day)));
    const tl = $('timeline');
    tl.hidden = false;
    tl.classList.remove('reveal'); void tl.offsetWidth; tl.classList.add('reveal');
    $('tlScroll').scrollLeft = 0;
    $('home').setAttribute('aria-hidden', 'true');
    sfx.glory();
    $('tlBack').focus();
  }
  function closeTimeline() {
    $('timeline').hidden = true;
    $('home').removeAttribute('aria-hidden');
  }
  $('timelineBtn').addEventListener('click', () => { sfx.tap(); openTimeline(); });
  $('tlBack').addEventListener('click', closeTimeline);
  $('tlPrev').addEventListener('click', () => $('tlScroll').scrollBy({ left: -$('tlScroll').clientWidth * 0.7, behavior: reduced ? 'auto' : 'smooth' }));
  $('tlNext').addEventListener('click', () => $('tlScroll').scrollBy({ left: $('tlScroll').clientWidth * 0.7, behavior: reduced ? 'auto' : 'smooth' }));

  // ---------- grown-up gate + settings ----------
  let gateAnswer = 0, gateInput = '';
  $('grownupBtn').addEventListener('click', () => {
    const a = 6 + Math.floor(Math.random() * 7), b = 5 + Math.floor(Math.random() * 8);
    gateAnswer = a + b; gateInput = '';
    $('gateQ').textContent = `${a} + ${b}`;
    $('gateDisplay').textContent = '';
    $('gateStep').hidden = false;
    $('settingsStep').hidden = true;
    $('grownup').hidden = false;
  });
  $('keypad').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'clear', 0, 'del'].map(k =>
    `<button data-k="${k}" aria-label="${k === 'del' ? 'Delete' : k === 'clear' ? 'Clear' : k}">${k === 'del' ? '⌫' : k === 'clear' ? 'C' : k}</button>`).join('');
  $('keypad').addEventListener('click', e => {
    const k = e.target.closest('button')?.dataset.k; if (k == null) return;
    if (k === 'del') gateInput = gateInput.slice(0, -1);
    else if (k === 'clear') gateInput = '';
    else if (gateInput.length < 3) gateInput += k;
    $('gateDisplay').textContent = gateInput;
    if (+gateInput === gateAnswer) openSettings();
    else if (gateInput.length >= String(gateAnswer).length && +gateInput !== gateAnswer) {
      setTimeout(() => { gateInput = ''; $('gateDisplay').textContent = ''; }, 400);
    }
  });
  function openSettings() {
    $('gateStep').hidden = true;
    $('settingsStep').hidden = false;
    $('readToggle').checked = state.readHere;
    $('talkToggle').checked = state.talk;
    $('recapToggle').checked = state.recap;
    $('peekToggle').checked = state.peek;
    $('soundToggle').checked = state.sound;
  }
  $('readToggle').addEventListener('change', e => { state.readHere = e.target.checked; save(); });
  $('talkToggle').addEventListener('change', e => { state.talk = e.target.checked; save(); });
  $('recapToggle').addEventListener('change', e => { state.recap = e.target.checked; save(); });
  $('peekToggle').addEventListener('change', e => { state.peek = e.target.checked; save(); renderHome(); });
  $('soundToggle').addEventListener('change', e => { state.sound = e.target.checked; save(); window.ART.setSound(state.sound); paintSound(); });
  $('resetAll').addEventListener('click', () => {
    if (!$('resetAll').dataset.armed) {
      $('resetAll').dataset.armed = '1';
      $('resetAll').textContent = 'Tap again to take them all off';
      setTimeout(() => { delete $('resetAll').dataset.armed; $('resetAll').textContent = 'Take every ornament off the tree'; }, 4000);
      return;
    }
    delete $('resetAll').dataset.armed;
    $('resetAll').textContent = 'Take every ornament off the tree';
    state.done = {}; save(); renderHome(); toast('The tree is empty again');
  });
  $('grownupClose').addEventListener('click', () => { $('grownup').hidden = true; });
  $('replayWelcome').addEventListener('click', () => { $('grownup').hidden = true; welcome(null); });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    ['grownup', 'ornInfo', 'talk'].forEach(id => { $(id).hidden = true; });
  });

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- night sky ----------
  (function sky() {
    const c = $('sky'), g = c.getContext('2d');
    let stars = [];
    function size() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = innerWidth * dpr; c.height = innerHeight * dpr;
      c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px';
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(innerWidth * innerHeight / 9000);
      stars = Array.from({ length: n }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight * 0.85, r: Math.random() * 1.3 + 0.3, p: Math.random() * 6.28, s: 0.5 + Math.random() }));
      draw(0);
    }
    function draw(t) {
      g.clearRect(0, 0, innerWidth, innerHeight);
      for (const s of stars) {
        const a = reduced ? 0.6 : 0.35 + 0.35 * Math.sin(s.p + t / 1000 * s.s);
        g.globalAlpha = a; g.fillStyle = '#FFF6DE';
        g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.283); g.fill();
      }
      g.globalAlpha = 1;
    }
    function loop(t) { if (!document.hidden && $('stage').hidden) draw(t); requestAnimationFrame(loop); }
    addEventListener('resize', size);
    size();
    if (!reduced) requestAnimationFrame(loop);
  })();

  // Refresh at midnight so a new night opens without a reload.
  setInterval(() => { if ($('stage').hidden && $('hang').hidden) renderHome(); }, 60000);

  renderHome();
})();
