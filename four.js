/* ABDULLAH — four characters, one identity.
   01 choose your character (centre stage) · 02 the character's world (photo / video background + reels)
   · reel player · 03 the story, moved sideways. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const EASE = 'cubic-bezier(.16,1,.3,1)';

  /* Every asset belongs to exactly one place. Background photos carry their focal point (x y). */
  const R = 'media/reels4/';
  const REELS = { 'stylish-wedding': '1:47', 'bb-gym': '1:24', 'bb-eggs': '1:33', 'dc-mall': '1:07', 'dc-joke': '1:14' };
  const CH = {
    stylish: { n: '01', name: 'Stylish', quote: 'I dress to impress myself.',
      line: 'Discover Abdullah\u2019s elegance and sophisticated style like you\u2019ve never seen before.',
      cut: 'images/four/char/stylish.webp',
      bg: [['stylish-1', '48% 28%'], ['stylish-2', '38% 45%']], reels: ['stylish-wedding'] },
    bb: { n: '02', name: 'Body Builder', quote: 'I build in silence.',
      line: 'You might not see me posting gym sessions every day, but behind the scenes, I\u2019m constantly building myself.',
      cut: 'images/four/char/bodybuilder.webp', wide: true,
      bg: [['bb-1', '35% 40%'], ['bb-2', '50% 50%'], ['bb-3', '45% 62%'], ['bb-4', '50% 62%']], reels: ['bb-gym', 'bb-eggs'] },
    doc: { n: '03', name: 'Doctor', quote: 'Coming Soon.',
      line: 'No confirmed details yet about Abdullah\u2019s medical journey. Stay curious.',
      cut: 'images/four/char/doctor.webp', bg: [], soon: true, reels: [] },
    dc: { n: '04', name: 'Digital Creator', quote: 'Expect the unexpected.',
      line: 'Anything can appear on my page, but social anxiety challenges and unexpected social experiments are what made me stand out.',
      cut: 'images/four/char/creator.webp', bg: [],
      videos: ['joke', 'mall', 'street'], reels: ['dc-mall', 'dc-joke'] }
  };
  const ORDER = ['stylish', 'bb', 'doc', 'dc'];

  /* ---------------- 01 · choose your character ---------------- */
  const cs = $('[data-cs]');
  const center = $('[data-cs-center]'), sil = $('[data-cs-sil]');
  const desc = $('[data-cs-desc]'), hint = $('[data-cs-hint]'), word = $('[data-cs-word]');
  const heroes = {};
  let active = null;

  if (cs) {
    ORDER.forEach(k => {
      const im = new Image();
      im.className = 'cs__hero' + (CH[k].wide ? ' is-wide' : '');
      im.src = CH[k].cut; im.alt = `Abdullah — ${CH[k].name}`; im.decoding = 'async'; im.draggable = false;
      center.appendChild(im);
      heroes[k] = im;
    });
  }
  const centerShift = () => parseFloat((getComputedStyle(center).translate || '0').split(' ')[0]) || 0;

  function pick(key) {
    if (!cs || active === key) return;
    const prev = active ? heroes[active] : sil;
    const next = heroes[key];
    const from = $(`[data-cs-pick="${key}"] img`, cs).getBoundingClientRect();
    const shift0 = centerShift();
    [sil, word, ...Object.values(heroes)].forEach(el => el.getAnimations().forEach(a => a.cancel()));

    active = key;
    cs.dataset.theme = key;
    $$('.cs__pick', cs).forEach(li => li.classList.toggle('is-active', li.dataset.char === key));
    const c = CH[key];
    $('[data-cs-num]').textContent = `${c.n} / 04`;
    $('[data-cs-name]').textContent = c.name;
    $('[data-cs-quote]').textContent = `\u201C${c.quote}\u201D`;
    $('[data-cs-line]').textContent = c.line;
    word.textContent = c.name;
    hint.hidden = true; desc.hidden = false;
    Object.values(heroes).forEach(im => im.classList.toggle('is-on', im === next));

    if (!reduce) {
      // the old figure leaves where it stood (even if the centre just moved), softly, into the dark
      const dShift = shift0 - centerShift();
      prev.animate([
        { opacity: 1, transform: `translateX(${dShift}px)`, filter: 'blur(0px)' },
        { opacity: 0, transform: `translateX(${dShift}px) translateY(3%) scale(.92)`, filter: 'blur(12px)' }
      ], { duration: 650, easing: 'ease-in' });
      // the chosen one travels from its place into the centre and grows
      const to = next.getBoundingClientRect();
      const dx = (from.left + from.width / 2) - (to.left + to.width / 2), dy = from.bottom - to.bottom, s = from.height / to.height;
      next.style.transformOrigin = '50% 100%';
      next.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: .15, filter: 'brightness(1.8) blur(3px)', offset: 0 },
        { opacity: 1, offset: .35 },
        { transform: 'none', opacity: 1, filter: 'brightness(1) blur(0px)', offset: 1 }
      ], { duration: 1000, easing: EASE });
      word.animate([{ opacity: 0, letterSpacing: '.25em' }, { opacity: .5, letterSpacing: '0em' }], { duration: 1200, easing: EASE });
      $$('.cs__desc > *', cs).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 180 + i * 70, easing: EASE, fill: 'backwards' }));
    }
    if (!fine.matches) requestAnimationFrame(() => { // on a phone make sure the words are on screen
      const r = desc.getBoundingClientRect();
      if (r.bottom > innerHeight - 8) scrollBy({ top: r.bottom - innerHeight + 24, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  if (cs) {
    $$('[data-cs-pick]', cs).forEach(b => {
      const key = b.dataset.csPick;
      let wasActive = false, viaPointer = false;
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && fine.matches) pick(key); });
      b.addEventListener('pointerdown', e => { viaPointer = true; wasActive = active === key || (e.pointerType === 'mouse' && fine.matches); });
      b.addEventListener('focus', () => { if (!viaPointer) pick(key); });
      b.addEventListener('click', e => {
        // computer: hover chooses, click enters. phone: first tap chooses, second tap (or "Enter") enters.
        const go = viaPointer ? wasActive : (active === key || e.detail === 0);
        viaPointer = false;
        if (go) open(key, heroes[key]); else pick(key);
      });
    });
    $('[data-cs-enter]').addEventListener('click', () => active && open(active, heroes[active]));
  }

  /* ---------------- 02 · the world ---------------- */
  const cw = $('[data-cw]'), bgBox = $('[data-cw-bg]'), grid = $('[data-cw-grid]'), scroller = $('[data-cw-scroll]'), dotsBox = $('[data-cw-dots]');
  let shuffleT = 0, openKey = null;

  // a random order that never shows the same item twice in a row
  const bagger = n => {
    let bag = [], last = -1;
    return () => {
      if (!bag.length) {
        bag = [...Array(n).keys()];
        for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
        if (bag[0] === last && n > 1) bag.push(bag.shift());
      }
      return (last = bag.shift());
    };
  };
  const setDots = (n, i, dur) => {
    if (dotsBox.children.length !== n) { dotsBox.innerHTML = ''; if (n > 1) for (let k = 0; k < n; k++) dotsBox.appendChild(document.createElement('li')); }
    [...dotsBox.children].forEach((d, j) => { d.classList.remove('is-on'); if (j === i) { d.style.setProperty('--dur', dur + 'ms'); void d.offsetWidth; d.classList.add('is-on'); } });
  };

  function clearBg() {
    clearTimeout(shuffleT);
    $$('video', bgBox).forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
    bgBox.innerHTML = ''; dotsBox.innerHTML = '';
  }

  function photoShuffle(list) {
    const small = innerWidth < 760;
    const imgs = list.map(([k, focus]) => {
      const im = new Image();
      im.alt = ''; im.decoding = 'async';
      im.src = `images/four/bg/${k}-${small ? 720 : 1400}.webp`;
      const [fx, fy] = focus.split(' ');
      im.style.setProperty('--fx', fx); im.style.setProperty('--fy', fy);
      bgBox.appendChild(im);
      return im;
    });
    const nextI = bagger(imgs.length);
    const next = () => {
      const i = nextI();
      imgs.forEach((im, j) => {
        if (j === i) {
          im.style.setProperty('--kx', (Math.random() * 1.6 - .8).toFixed(2) + '%');
          im.style.setProperty('--ky', (Math.random() * 1.6 - .8).toFixed(2) + '%');
          im.classList.remove('is-on'); void im.offsetWidth; im.classList.add('is-on');
        } else im.classList.remove('is-on');
      });
      setDots(imgs.length, i, 6200);
      if (imgs.length > 1 && !reduce) shuffleT = setTimeout(next, 6200);
    };
    const first = imgs[0];
    (first.decode ? first.decode().catch(() => {}) : Promise.resolve()).then(() => { if (bgBox.contains(first)) next(); });
  }

  function videoShuffle(names) {
    // his own clips, first 10 seconds each, one after another in a random order
    const vids = names.map(n => {
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      v.poster = `media/dcbg/${n}.webp`; v.src = `media/dcbg/${n}.mp4`;
      bgBox.appendChild(v);
      return v;
    });
    const nextI = bagger(vids.length);
    let cur = null;
    const play = () => {
      const i = nextI(), v = vids[i];
      v.currentTime = 0;
      const p = v.play(); if (p) p.catch(() => {});
      vids.forEach(o => o.classList.toggle('is-on', o === v));
      if (cur && cur !== v) { const old = cur; setTimeout(() => old.pause(), 1400); }
      cur = v;
      setDots(vids.length, i, 8600);
      v.onended = null; v.ontimeupdate = () => { if (v.currentTime > 8.6) { v.ontimeupdate = null; if (!reduce) play(); } };
      if (reduce) v.loop = true;
    };
    play();
  }

  function soonBg() {
    const d = document.createElement('div');
    d.className = 'cw__soon';
    d.innerHTML = '<b>Coming</b><b>Soon</b>';
    bgBox.appendChild(d);
  }

  function reelCard(id, i) {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" class="rc" data-reel-open="${id}" aria-label="Play reel ${i + 1} (${REELS[id]})">
      <img src="${R}${id}.webp" alt="" loading="lazy" decoding="async">
      <video muted loop playsinline preload="none" aria-hidden="true"></video>
      <span class="rc__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>
      <span class="rc__meta"><span>Reel ${String(i + 1).padStart(2, '0')}</span><span>${REELS[id]}</span></span>
    </button>`;
    const b = li.firstElementChild, v = b.querySelector('video');
    const start = () => { if (!v.src) v.src = `${R}${id}-prev.mp4`; v.play().then(() => b.classList.add('is-preview')).catch(() => {}); };
    const stop = () => { b.classList.remove('is-preview'); v.pause(); };
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') start(); });
    b.addEventListener('pointerleave', stop);
    b.addEventListener('focus', start); b.addEventListener('blur', stop);
    return li;
  }

  function fill(key) {
    const c = CH[key];
    cw.dataset.theme = key; cw.dataset.char = key;
    $('[data-cw-num]').textContent = `${c.n} / 04`;
    $('[data-cw-title]').textContent = c.name;
    $('[data-cw-quote]').textContent = c.quote;
    $('[data-cw-line]').textContent = c.line;
    const cut = $('[data-cw-cut]');
    if (key === 'doc') { cut.src = c.cut; cut.alt = `Abdullah — ${c.name}`; } else { cut.removeAttribute('src'); cut.alt = ''; }
    grid.innerHTML = '';
    c.reels.forEach((id, i) => grid.appendChild(reelCard(id, i)));
    $('.cw__reels', cw).hidden = !c.reels.length;
    $('.cw__scrollcue', cw).hidden = !c.reels.length;
    const nav = $('[data-cw-nav]'); nav.innerHTML = '';
    ORDER.filter(k => k !== key).forEach(k => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = `${CH[k].n} ${CH[k].name} →`;
      b.addEventListener('click', () => switchTo(k));
      nav.appendChild(b);
    });
    clearBg();
    if (c.videos) videoShuffle(c.videos);
    else if (c.bg.length) photoShuffle(c.bg);
    if (c.soon) soonBg();
  }

  function rectInset(el) {
    const r = el.getBoundingClientRect();
    return `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 18px)`;
  }

  function open(key, fromEl) {
    if (!cw || openKey) return;
    openKey = key;
    fill(key);
    cw.hidden = false;
    scroller.scrollTop = 0;
    document.documentElement.classList.add('cw-open');
    history.pushState({ cw: key }, '', '#' + key);
    if (!reduce && fromEl) {
      cw.animate([{ clipPath: rectInset(fromEl) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 900, easing: 'cubic-bezier(.7,0,.2,1)' });
      $$('.cw__copy > *').forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 450 + i * 100, easing: EASE, fill: 'backwards' }));
    }
    cw.focus({ preventScroll: true });
  }

  function close(fromPop) {
    if (!openKey) return;
    if (!fromPop && history.state && history.state.cw) { history.back(); return; } // popstate comes back here
    const target = heroes[openKey];
    const done = () => {
      cw.hidden = true; openKey = null; clearBg();
      $$('video', grid).forEach(v => v.pause());
      document.documentElement.classList.remove('cw-open');
      const b = active && $(`[data-cs-pick="${active}"]`); if (b) b.focus({ preventScroll: true });
    };
    if (!reduce && target && target.getBoundingClientRect().height) {
      const a = cw.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: rectInset(target) }], { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
      a.onfinish = () => { done(); a.cancel(); };
    } else done();
  }

  function switchTo(key) {
    if (!openKey || key === openKey) return;
    openKey = key;
    history.replaceState({ cw: key }, '', '#' + key);
    pick(key);
    if (reduce) { fill(key); scroller.scrollTop = 0; return; }
    const a = cw.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
    a.onfinish = () => { fill(key); scroller.scrollTop = 0; a.cancel(); cw.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 }); };
  }

  if (cw) {
    $('[data-cw-back]').addEventListener('click', () => close(false));
    addEventListener('popstate', () => { if (openKey) close(true); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && openKey && rp.hidden) close(false); });
    let px = 0, py = 0, raf = 0;
    const apply = () => { raf = 0; bgBox.style.transform = `translate3d(${px}px, ${py + scroller.scrollTop * -0.1}px, 0)`; };
    cw.addEventListener('pointermove', e => {
      if (reduce || e.pointerType !== 'mouse') return;
      px = (e.clientX / innerWidth - .5) * -18; py = (e.clientY / innerHeight - .5) * -12;
      raf ||= requestAnimationFrame(apply);
    });
    scroller.addEventListener('scroll', () => { if (!reduce) raf ||= requestAnimationFrame(apply); }, { passive: true });
    if (location.hash && CH[location.hash.slice(1)]) history.replaceState(null, '', location.pathname);
  }

  /* ---------------- reel player ---------------- */
  const rp = $('[data-rp]'), rv = $('[data-rp-video]');
  let rpFrom = null;
  function playReel(src, poster, from) {
    rpFrom = from;
    rv.src = src; rv.poster = poster;
    rp.hidden = false;
    document.documentElement.classList.add('cw-open');
    rv.play().catch(() => {});
    $('[data-rp-close]').focus({ preventScroll: true });
  }
  function closeReel() {
    rv.pause(); rv.removeAttribute('src'); rv.load(); rp.hidden = true;
    if (!openKey) document.documentElement.classList.remove('cw-open');
    if (rpFrom) rpFrom.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-reel-open], [data-reel-src]');
    if (!b) return;
    e.preventDefault();
    if (b.dataset.reelSrc) playReel(b.dataset.reelSrc, b.dataset.reelPoster || '', b);
    else playReel(R + b.dataset.reelOpen + '.mp4', R + b.dataset.reelOpen + '.webp', b);
  });
  $('[data-rp-close]').addEventListener('click', closeReel);
  rp.addEventListener('click', e => { if (e.target === rp) closeReel(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !rp.hidden) { e.stopImmediatePropagation(); closeReel(); } }, true);

  /* ---------------- 03 · story: chapters move sideways ----------------
     phone: swipe left → next chapter, swipe right → previous. computer: drag, sideways wheel/trackpad,
     arrows, dots, ← → keys. Up-and-down scrolling is left alone so the page still scrolls past. */
  const st = $('[data-st]');
  if (st) {
    const view = $('[data-st-view]'), track = $('[data-st-track]');
    const chs = $$('.st__ch', track), ghosts = chs.map(c => $('.st__ghost', c));
    const prevB = $('[data-st-prev]'), nextB = $('[data-st-next]'), dotBs = $$('[data-st-go]', st);
    const N = chs.length;
    let idx = 0, x = 0, W = view.clientWidth, tween = 0;
    const counted = new Set();

    const render = () => {
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      chs.forEach((c, j) => { const off = j * W + x; ghosts[j].style.setProperty('--px', (-off * .45).toFixed(1) + 'px'); });
    };
    const tweenTo = (tx, dur = 900) => {
      cancelAnimationFrame(tween);
      if (reduce) { x = tx; return render(); }
      const x0 = x, t0 = performance.now();
      const step = t => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        x = x0 + (tx - x0) * e; render();
        if (k < 1) tween = requestAnimationFrame(step);
      };
      tween = requestAnimationFrame(step);
    };
    const inView = () => { const r = st.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; };
    const count = el => {
      const to = +el.dataset.stCount, suf = el.dataset.stSuffix || '', t0 = performance.now();
      const stepC = t => { const k = Math.min(1, (t - t0) / 1600); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US') + suf; if (k < 1) requestAnimationFrame(stepC); };
      requestAnimationFrame(stepC);
    };
    const media = () => { // only the chapter on screen plays, and only while the story is on screen
      const on = inView();
      chs.forEach((c, j) => {
        const v = $('video', c); if (!v) return;
        if (on && j === idx) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause();
      });
      const c = $('[data-st-count]', chs[idx]);
      if (c && on && !counted.has(c)) { counted.add(c); count(c); }
    };
    const go = (i, opts = {}) => {
      i = Math.max(0, Math.min(N - 1, i));
      const changed = i !== idx;
      idx = i;
      tweenTo(-i * W, opts.dur);
      prevB.disabled = i === 0; nextB.disabled = i === N - 1;
      dotBs.forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
      chs.forEach((c, j) => { c.setAttribute('aria-hidden', j === i ? 'false' : 'true'); c.inert = j !== i; });
      if (changed || opts.first) {
        chs.forEach(c => c.classList.remove('is-in'));
        void chs[i].offsetWidth; chs[i].classList.add('is-in');
        if (changed) st.classList.add('is-moved');
      }
      media();
    };

    prevB.addEventListener('click', () => go(idx - 1));
    nextB.addEventListener('click', () => go(idx + 1));
    dotBs.forEach(b => b.addEventListener('click', () => go(+b.dataset.stGo)));
    addEventListener('keydown', e => {
      if ((e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || openKey || !rp.hidden || !inView()) return;
      if (e.target.closest && e.target.closest('input, textarea, video')) return;
      e.preventDefault(); go(idx + (e.key === 'ArrowRight' ? 1 : -1));
    });

    // sideways wheel / trackpad only
    let acc = 0, lock = 0;
    view.addEventListener('wheel', e => {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      const dy = e.shiftKey ? 0 : e.deltaY;
      if (Math.abs(dx) <= Math.abs(dy)) return;
      e.preventDefault();
      if (performance.now() < lock) return;
      acc += dx;
      if (Math.abs(acc) > 40) {
        const t = idx + (acc > 0 ? 1 : -1); acc = 0;
        if (t >= 0 && t < N) { go(t); lock = performance.now() + 750; }
      }
    }, { passive: false });

    // drag (mouse) and swipe (finger): the chapter follows, then settles
    let p = null, moved = false;
    view.addEventListener('pointerdown', e => {
      moved = false;
      if (e.button !== 0 || e.target.closest('button, a')) return;
      p = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x0: x, lx: e.clientX, lt: performance.now(), v: 0, dir: null };
    });
    view.addEventListener('pointermove', e => {
      if (!p || e.pointerId !== p.id) return;
      const dx = e.clientX - p.sx, dy = e.clientY - p.sy;
      if (!p.dir) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        p.dir = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (p.dir === 'y') { p = null; return; }
        cancelAnimationFrame(tween);
        p.x0 = x;
        try { view.setPointerCapture(e.pointerId); } catch (_) {}
        view.classList.add('is-drag');
      }
      moved = true;
      const now = performance.now();
      p.v = (e.clientX - p.lx) / Math.max(1, now - p.lt); p.lx = e.clientX; p.lt = now;
      let nx = p.x0 + dx;
      const min = -(N - 1) * W;
      if (nx > 0) nx *= .35; else if (nx < min) nx = min + (nx - min) * .35; // resist past the ends
      x = nx; render();
    });
    const end = e => {
      if (!p || (e && e.pointerId !== p.id)) return;
      const dragged = p.dir === 'x';
      view.classList.remove('is-drag');
      const dx = x - p.x0, v = p.v;
      p = null;
      if (!dragged) return;
      if (dx < -W * .14 || v < -.45) go(idx + 1); // finger moved left → next chapter on the right
      else if (dx > W * .14 || v > .45) go(idx - 1); // finger moved right → previous chapter
      else go(idx, { dur: 500 });
    };
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
    view.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    view.addEventListener('dragstart', e => e.preventDefault());

    addEventListener('resize', () => { W = view.clientWidth; cancelAnimationFrame(tween); x = -idx * W; render(); });
    addEventListener('scroll', media, { passive: true });
    render(); go(0, { first: true });
  }
})();
