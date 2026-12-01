/* BLIP Moto · motion layer
   GSAP + ScrollTrigger + Lenis. Everything here is progressive:
   if the libraries don't load, or the visitor prefers reduced motion,
   the page still shows all content without animation.
   In WordPress: enqueue these three scripts + this file in the theme. */

(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const isMobile = () => window.matchMedia('(max-width: 760px)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);

  /* ---------------- Hero riding reel ----------------
     Two stacked <video>s crossfade through a playlist. Phones get the vertical
     jump clip first; desktop gets landscape clips only. Files: media/reel-<name>.mp4 + .jpg */
  const REELS = {
    desktop: ['roost', 'dirt', 'track', 'wheelie', 'sunset'],
    mobile:  ['jump-portrait', 'roost', 'dirt', 'sunset'],
  };
  const NAMES = { 'jump-portrait': 'Send it', roost: 'Roost', dirt: 'Full throttle', track: 'Track day', wheelie: 'Wheelie', sunset: 'Golden hour' };
  const FADE = 0.9; // seconds of crossfade
  // Phones and portrait tablets get the vertical-first playlist
  const tallScreen = window.matchMedia('(max-width: 760px), (orientation: portrait) and (max-width: 1100px)');
  const vids = $$('[data-hero-video]');
  const toggle = $('[data-video-toggle]');
  const bars = $('[data-reel-bars]');
  const reel = { list: [], i: 0, a: 0, paused: reduce, switching: false, onScreen: true, raf: 0 };
  const pad = n => String(n).padStart(2, '0');
  const src = n => `media/reel-${n}.mp4`;

  const setBtn = paused => {
    toggle.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
  };
  function label() {
    $('[data-reel-count]').textContent = `${pad(reel.i + 1)} / ${pad(reel.list.length)}`;
    $('[data-reel-name]').textContent = NAMES[reel.list[reel.i]];
    $$('i', bars).forEach((b, k) => { b.classList.toggle('is-done', k < reel.i); b.classList.toggle('is-on', k === reel.i); if (k !== reel.i) b.style.setProperty('--p', k < reel.i ? 1 : 0); });
  }
  function tick() {
    const v = vids[reel.a];
    if (v.duration) {
      const bar = $$('i', bars)[reel.i];
      if (bar) bar.style.setProperty('--p', Math.min(1, v.currentTime / v.duration));
      if (!reel.switching && v.currentTime > v.duration - FADE) go(reel.i + 1);
    }
    reel.raf = requestAnimationFrame(tick);
  }
  function play() {
    if (reel.paused || !reel.onScreen) return;
    vids[reel.a].play().catch(() => { reel.paused = true; setBtn(true); });
    cancelAnimationFrame(reel.raf); reel.raf = requestAnimationFrame(tick);
  }
  function stop() { vids.forEach(v => v.pause()); cancelAnimationFrame(reel.raf); }
  function go(to) {
    const n = reel.list.length;
    to = ((to % n) + n) % n;
    const cur = vids[reel.a], nxt = vids[1 - reel.a];
    reel.switching = true;
    const next = reel.list[to];
    if (!nxt.src.endsWith(src(next))) { nxt.src = src(next); nxt.poster = `media/reel-${next}.jpg`; }
    nxt.currentTime = 0;
    nxt.classList.add('is-active'); cur.classList.remove('is-active');
    if (!reel.paused) nxt.play().catch(() => {});
    reel.a = 1 - reel.a; reel.i = to; label();
    setTimeout(() => {
      cur.pause();
      const after = reel.list[(reel.i + 1) % n];      // preload the clip after this one
      cur.src = src(after); cur.poster = `media/reel-${after}.jpg`; cur.load();
      reel.switching = false;
    }, FADE * 1000);
  }
  function build() {
    reel.list = tallScreen.matches ? REELS.mobile : REELS.desktop;
    reel.i = 0; reel.a = 0;
    bars.innerHTML = reel.list.map((n, k) => `<button type="button" aria-label="Play clip ${k + 1}: ${NAMES[n]}"><i></i></button>`).join('');
    vids[0].src = src(reel.list[0]); vids[0].poster = `media/reel-${reel.list[0]}.jpg`;
    vids[1].src = src(reel.list[1]); vids[1].poster = `media/reel-${reel.list[1]}.jpg`; vids[1].load();
    vids[0].classList.add('is-active'); vids[1].classList.remove('is-active');
    label(); play();
  }
  if (vids.length === 2) {
    build();
    if (reduce) setBtn(true);
    bars.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; go([...bars.children].indexOf(b)); play(); });
    toggle.addEventListener('click', () => {
      reel.paused = !reel.paused; setBtn(reel.paused);
      reel.paused ? stop() : play();
    });
    // Save data/battery: pause when the hero is off screen
    new IntersectionObserver(([e]) => { reel.onScreen = e.isIntersecting; reel.onScreen ? play() : stop(); }).observe($('[data-hero]'));
    // Switch playlist when crossing the phone breakpoint
    tallScreen.addEventListener('change', () => { stop(); build(); });
  }

  const intro = $('[data-intro]');
  let seenIntro = false;
  try { seenIntro = sessionStorage.getItem('blip-intro') === '1'; sessionStorage.setItem('blip-intro', '1'); } catch (e) {}

  if (!hasGsap || reduce) {
    // No animation library (or reduced motion): CSS hides the intro on its own.
    if (intro && (reduce || seenIntro)) intro.classList.add('is-done');
    else if (intro) setTimeout(() => intro.classList.add('is-done'), 3100);
    return;
  }

  document.documentElement.classList.add('motion');
  gsap.registerPlugin(ScrollTrigger);
  // Always start at the hero so the entrance plays (unless a #section link was opened)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);

  /* ---------------- Smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    window.blipLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Anchor links glide instead of jumping
  document.addEventListener('click', e => {
    if (e.defaultPrevented) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: id === '#top' ? 0 : -72, duration: 1.4 });
    else target.scrollIntoView({ behavior: 'smooth' });
  });

  window.addEventListener('blip:layout', () => requestAnimationFrame(() => ScrollTrigger.refresh()));

  /* ---------------- Text splitting ---------------- */
  function split(el) {
    if (el.dataset.splitDone) return $$('.split-char', el);
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    const nodes = [...el.childNodes];
    el.textContent = '';
    nodes.forEach(node => {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { el.append(' '); return; }
          const word = document.createElement('span');
          word.style.cssText = 'display:inline-block;white-space:nowrap';
          word.setAttribute('aria-hidden', 'true');
          [...part].forEach(ch => {
            const m = document.createElement('span'); m.className = 'split-mask';
            const c = document.createElement('span'); c.className = 'split-char'; c.textContent = ch;
            m.append(c); word.append(m);
          });
          el.append(word);
        });
      } else el.append(node);
    });
    el.dataset.splitDone = '1';
    return $$('.split-char', el);
  }

  /* ---------------- Intro → hero entrance ---------------- */
  const heroTitle = $('.hero__title');
  const heroChars = split(heroTitle);
  const heroItems = $$('[data-hero-item]');
  const heroMedia = $('[data-hero-media]');
  gsap.set(heroChars, { yPercent: 115, rotate: 6 });
  gsap.set(heroItems, { y: 30, opacity: 0 });
  gsap.set('.header__inner', { y: -40, opacity: 0 });

  const heroIn = () => gsap.timeline()
    .fromTo(heroMedia, { scale: 1.3 }, { scale: 1.06, duration: 2.6, ease: 'expo.out' }, 0)
    .to('.header__inner', { y: 0, opacity: 1, duration: 1, ease: 'expo.out' }, .15)
    .to(heroChars, { yPercent: 0, rotate: 0, duration: 1.1, stagger: .045, ease: 'expo.out' }, .2)
    .to(heroItems, { y: 0, opacity: 1, duration: .9, stagger: .1, ease: 'power3.out' }, .55)
    .from('.hero__cue, .hero__sound', { opacity: 0, duration: .8 }, 1);

  if (intro && !seenIntro) {
    gsap.timeline({ onComplete: () => { intro.classList.add('is-done'); } })
      .from('.intro__word', { xPercent: -40, opacity: 0, duration: .7, ease: 'expo.out' })
      .from('.intro__lines i', { scaleX: 0, transformOrigin: 'right', duration: .5, stagger: .07, ease: 'power3.out' }, '<.1')
      .to('[data-intro-bar]', { scaleX: 1, duration: 1, ease: 'power2.inOut' }, 0)
      .to('.intro__badge', { x: 60, opacity: 0, duration: .45, ease: 'power2.in' }, '+=.1')
      .to('.intro__bar', { opacity: 0, duration: .3 }, '<')
      .to(intro, { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut' }, '-=.1')
      .add(heroIn(), '-=.55');
  } else {
    if (intro) intro.classList.add('is-done');
    heroIn();
  }

  /* ---------------- Hero parallax on scroll ---------------- */
  gsap.timeline({ scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true } })
    .to('[data-hero-video]', { yPercent: 18, scale: 1.12, ease: 'none' }, 0)
    .to('[data-hero-content]', { y: -140, opacity: 0, ease: 'none' }, 0)
    .to('.hero__wordmark', { xPercent: -25, ease: 'none' }, 0);

  /* ---------------- Speed strip: reacts to scroll speed & direction ---------------- */
  const track = $('[data-marquee]');
  const loop = gsap.to(track, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 });
  gsap.set(track, { skewX: 0 });
  let dir = 1;
  const onVelocity = v => {
    if (v) dir = v > 0 ? 1 : -1;
    const speed = gsap.utils.clamp(1, 7, 1 + Math.abs(v) * .25);
    gsap.to(loop, { timeScale: speed * dir, duration: .3, overwrite: true });
    gsap.to(loop, { timeScale: dir, duration: 1.2, delay: .3, ease: 'power2.out' });
  };
  if (lenis) lenis.on('scroll', ({ velocity }) => onVelocity(velocity));
  else ScrollTrigger.create({ onUpdate: s => onVelocity(s.getVelocity() / 300) });

  /* ---------------- Section headings ---------------- */
  $$('.section-head').forEach(head => {
    const chars = split($('h2', head));
    gsap.timeline({ scrollTrigger: { trigger: head, start: 'top 85%' } })
      .from($('.label', head), { y: 20, opacity: 0, duration: .6, ease: 'power3.out' })
      .from(chars, { yPercent: 115, rotate: 5, duration: .9, stagger: .022, ease: 'expo.out' }, '<.1')
      .from($$('.link, .filter-note', head), { x: -20, opacity: 0, duration: .6 }, '<.3');
  });

  /* ---------------- Grids ---------------- */
  // Speed entrance: tiles come in slanted with a short motion blur, like the wordmark
  const stagger = (sel, extra = {}) => $$(sel).forEach(grid => {
    gsap.from(grid.children, {
      x: -90, skewX: -14, transformOrigin: '0% 0%', opacity: 0, filter: 'blur(10px)', duration: 1.1, stagger: .07, ease: 'expo.out',
      clearProps: 'transform,opacity,filter',
      scrollTrigger: { trigger: grid, start: 'top 88%' }, ...extra
    });
  });
  stagger('#colourways .grid');
  stagger('#new-drop .grid');
  stagger('#social .grid');

  /* ---------------- Product filter: cards glide to their new spots ---------------- */
  if (window.Flip) {
    gsap.registerPlugin(Flip);
    window.blipFlip = mutate => {
      const state = Flip.getState('.card');
      mutate();
      Flip.from(state, {
        duration: .8, ease: 'expo.inOut', stagger: .035, absolute: true, scale: true,
        onEnter: els => gsap.fromTo(els, { opacity: 0, scale: .8, skewX: -10 }, { opacity: 1, scale: 1, skewX: 0, duration: .7, delay: .25, ease: 'expo.out', clearProps: 'transform' }),
        onLeave: els => gsap.to(els, { opacity: 0, scale: .8, duration: .4, ease: 'power2.in' }),
        onComplete: () => ScrollTrigger.refresh()
      });
    };
  }

  /* ---------------- Throttle-blip rule under each section title ---------------- */
  const BLIP = 'M2 14H120L130 3L139 21L147 11H178';
  $$('.section-head > div:first-child').forEach(head => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'blip-rule'); svg.setAttribute('viewBox', '0 0 180 24'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<path d="${BLIP}"/>`;
    head.append(svg);
    const path = svg.firstChild; const len = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
      strokeDashoffset: 0, duration: 1.3, ease: 'power3.inOut', scrollTrigger: { trigger: head, start: 'top 85%' }
    });
  });

  /* ---------------- Fluid lean: images skew slightly with scroll speed ---------------- */
  if (!isMobile()) {
    const leaners = $$('.card__img, .gear-tile .photo, .social-tile');
    const skewTo = leaners.map(el => gsap.quickTo(el, 'skewY', { duration: .6, ease: 'power3' }));
    const lean = v => { const s = gsap.utils.clamp(-4, 4, v * -.12); skewTo.forEach(fn => fn(s)); };
    if (lenis) lenis.on('scroll', ({ velocity }) => lean(velocity));
  }

  // Gear tiles wipe up, photo settles
  $$('#gear .gear-tile').forEach((tile, i) => {
    gsap.timeline({ scrollTrigger: { trigger: '#gear .grid', start: 'top 85%' } })
      .from(tile, { clipPath: 'inset(100% 0 0 0)', duration: 1.2, ease: 'expo.inOut', delay: i * .1 })
      .from($('.photo', tile), { scale: 1.35, duration: 1.6, ease: 'expo.out' }, '<.2')
      .from($('.gear-tile__name', tile), { y: 30, opacity: 0, duration: .6 }, '-=1')
      .from($('.round-arrow', tile), { scale: 0, rotate: -90, duration: .7, ease: 'back.out(2)', clearProps: 'transform' }, '<.1');
  });

  /* ---------------- Story ---------------- */
  const story = $('#story');
  if (story) {
    const photo = $('.story__photo', story);
    gsap.from(photo, { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: story, start: 'top 75%' } });
    gsap.fromTo(photo, { backgroundPosition: '50% 0%' }, { backgroundPosition: '50% 100%', ease: 'none', scrollTrigger: { trigger: story, scrub: true } });
    const titleChars = split($('.story__title', story));
    gsap.timeline({ scrollTrigger: { trigger: '.story__text', start: 'top 80%' } })
      .from($('.label', story), { y: 20, opacity: 0, duration: .5 })
      .from(titleChars, { yPercent: 115, rotate: 5, duration: 1, stagger: .03, ease: 'expo.out' }, '<.1')
      .from($$('.lead, .story__tag, .btn, .signature', story), { y: 30, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out' }, '-=.6')
      .fromTo('.signature svg path', { strokeDasharray: 400, strokeDashoffset: 400 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, '-=.4');
  }

  /* ---------------- Waitlist ---------------- */
  const wl = $('#waitlist');
  if (wl) {
    const chars = split($('h2', wl));
    gsap.timeline({ scrollTrigger: { trigger: wl, start: 'top 75%' } })
      .from(chars, { yPercent: 115, duration: .9, stagger: .02, ease: 'expo.out' })
      .from($$('.label, .lead, .waitlist__form, .small', wl), { y: 24, opacity: 0, duration: .7, stagger: .08, ease: 'power3.out' }, '-=.6');
  }

  /* ---------------- Footer ---------------- */
  gsap.from('.footer__cols > *', { y: 50, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 90%' } });
  gsap.from('.footer .badge', { rotate: -10, scale: .8, duration: 1.2, ease: 'elastic.out(1, .5)', scrollTrigger: { trigger: '.footer', start: 'top 90%' } });

  /* ---------------- Scroll progress ---------------- */
  gsap.to('[data-progress]', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

  /* ---------------- Header hide / show ---------------- */
  const header = $('.header');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      const y = self.scroll();
      if (y < 300) header.classList.remove('is-hidden');
      else header.classList.toggle('is-hidden', self.direction === 1);
    }
  });

  /* ---------------- Pointer effects (mouse / trackpad only) ---------------- */
  if (finePointer) {
    // Custom cursor: a ring that grows into a label over things you can act on
    const cursor = document.createElement('div');
    cursor.className = 'cursor'; cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<div class="cursor__ring"><span class="cursor__label"></span></div>';
    document.body.append(cursor);
    const label = $('.cursor__label', cursor);
    const cx = gsap.quickTo(cursor, 'x', { duration: .35, ease: 'power3' });
    const cy = gsap.quickTo(cursor, 'y', { duration: .35, ease: 'power3' });
    gsap.set(cursor, { x: -100, y: -100 });
    window.addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); });
    document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
    document.addEventListener('pointerenter', () => cursor.classList.remove('is-hidden'));
    const labelFor = el => {
      if (el.closest('.cw-tile')) return 'Shop';
      if (el.closest('.card__img')) return 'View';
      if (el.closest('.gear-tile')) return 'Shop';
      if (el.closest('.social-tile')) return 'Follow';
      return '';
    };
    document.addEventListener('pointerover', e => {
      const l = labelFor(e.target);
      cursor.classList.toggle('is-label', !!l);
      if (l) label.textContent = l;
      const overText = e.target.closest('input, textarea');
      cursor.classList.toggle('is-hidden', !!overText);
    });

    // Hero follows the pointer a little (depth)
    const hero = $('[data-hero]');
    const tx = gsap.quickTo('.hero__title', 'x', { duration: 1, ease: 'power3' });
    const ty = gsap.quickTo('.hero__title', 'y', { duration: 1, ease: 'power3' });
    const vx = gsap.quickTo('.hero__video', 'x', { duration: 1.4, ease: 'power3' });
    hero.addEventListener('pointermove', e => {
      const px = e.clientX / innerWidth - .5, py = e.clientY / innerHeight - .5;
      tx(px * -24); ty(py * -14); vx(px * 30);
    });
    hero.addEventListener('pointerleave', () => { tx(0); ty(0); vx(0); });

    // 3D tilt with glare
    $$('.cw-tile, .gear-tile').forEach(card => {
      if (card.classList.contains('cw-tile')) { const g = document.createElement('span'); g.className = 'tilt-glare'; card.append(g); }
      const rx = gsap.quickTo(card, 'rotationX', { duration: .5, ease: 'power3' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: .5, ease: 'power3' });
      gsap.set(card, { transformPerspective: 900 });
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        rx((.5 - py) * 14); ry((px - .5) * 14);
        card.style.setProperty('--gx', px * 100 + '%'); card.style.setProperty('--gy', py * 100 + '%');
      });
      card.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });

    // Magnetic buttons
    $$('[data-magnetic], .waitlist__form .btn').forEach(el => {
      const mx = gsap.quickTo(el, 'x', { duration: .4, ease: 'power3' });
      const my = gsap.quickTo(el, 'y', { duration: .4, ease: 'power3' });
      const host = el;
      host.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * .3);
        my((e.clientY - (r.top + r.height / 2)) * .3);
      });
      host.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1, .4)' });
      });
    });
  }

  // Product image hover zoom follows the dots (subtle pop when colourway changes)
  document.addEventListener('click', e => {
    const dot = e.target.closest('.card__dots button');
    if (dot && dot.closest('.card')) gsap.fromTo($('.photo', dot.closest('.card')), { scale: 1.12 }, { scale: 1, duration: .8, ease: 'expo.out' });
  });

  // Fonts/video change layout: recalc trigger positions once everything is in
  window.addEventListener('load', () => {
    if (!location.hash) { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
    ScrollTrigger.refresh();
  });
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
