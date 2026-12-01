/* BLIP Moto · prototype behaviour
   In WordPress this becomes: WooCommerce products + a filter by the
   "Colourway" attribute, a newsletter form plugin, and the theme's menu. */

(() => {
  'use strict';

  // ---- Placeholder catalogue (replace with real Drop 01 products & prices)
  const COLOURWAYS = {
    stealth:     { label: 'Stealth',     dot: '#1C1C1E', tint: 'rgba(201,201,206,.10)' },
    volt:        { label: 'Volt',        dot: '#D4FF3A', tint: 'rgba(212,255,58,.22)' },
    classic:     { label: 'Classic',     dot: '#FFFFFF', tint: 'rgba(255,255,255,.16)' },
    rose:        { label: 'Rosé',        dot: '#F7B8D2', tint: 'rgba(247,184,210,.26)' },
    ultraviolet: { label: 'Ultraviolet', dot: '#5B2BB5', tint: 'rgba(91,43,181,.45)' },
    neon:        { label: 'Neon Split',  dot: 'linear-gradient(135deg,#FF4FA3 50%,#4B1FA8 50%)', tint: 'rgba(255,79,163,.30)' },
  };

  const PRODUCTS = [
    { name: 'Race Glove',   gear: 'gloves',      price: 549,  colours: ['volt', 'stealth', 'rose'],          img: 'media/product-1.jpg' },
    { name: 'Pro Jersey',   gear: 'jerseys',     price: 899,  colours: ['stealth', 'classic', 'ultraviolet'], img: 'media/product-2.jpg' },
    { name: 'Flex Pant',    gear: 'pants',       price: 1499, colours: ['rose', 'stealth', 'neon'],          img: 'media/product-3.jpg' },
    { name: 'Moto Jersey',  gear: 'jerseys',     price: 899,  colours: ['neon', 'ultraviolet'],              img: 'media/product-4.jpg' },
    { name: 'Trail Glove',  gear: 'gloves',      price: 449,  colours: ['classic', 'ultraviolet', 'neon'],   img: 'media/product-5.jpg' },
    { name: 'Race Pant',    gear: 'pants',       price: 1399, colours: ['volt', 'classic'],                  img: 'media/product-6.jpg' },
    { name: 'Race Goggles', gear: 'accessories', price: 699,  colours: ['volt', 'rose', 'classic'],          img: 'media/product-7.jpg' },
    { name: 'MX Helmet',    gear: 'accessories', price: 3999, colours: ['stealth', 'neon', 'rose'],          img: 'media/product-8.jpg' },
  ];
  // Free-licence stock gear photos (Pexels/Unsplash) stand in for BLIP product shots; the colourway tint sits on top
  const shot = (p, c) => `linear-gradient(135deg, ${COLOURWAYS[c].tint}, transparent 65%), url(${p.img}) center / cover no-repeat`;

  const GEAR_LABEL = { gloves: 'Gloves', jerseys: 'Jerseys', pants: 'Pants', accessories: 'Accessories' };
  const rand = n => 'R ' + n.toLocaleString('en-ZA').replace(/,/g, ' ');

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ---- Toast
  const toastEl = $('[data-toast]');
  let toastTimer;
  const toast = msg => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  };

  // ---- Product cards
  const grid = $('[data-products]');

  function cardHTML(p, i) {
    const cw = p.colours[0];
    const dots = p.colours.map((c, k) =>
      `<button type="button" style="background:${COLOURWAYS[c].dot}" aria-label="${COLOURWAYS[c].label}" aria-pressed="${k === 0}" data-colour="${c}"></button>`).join('');
    return `
      <article class="card" data-index="${i}" data-gear="${p.gear}" data-colours="${p.colours.join(' ')}">
        <div class="card__img">
          <span class="card__tag">New · Drop 01</span>
          <div class="photo has-media" role="img" aria-label="${COLOURWAYS[cw].label} ${p.name}"></div>
          <button type="button" class="btn btn--primary card__add" aria-label="Quick add ${COLOURWAYS[cw].label} ${p.name}">Quick add</button>
        </div>
        <h3 class="card__name">${COLOURWAYS[cw].label} ${p.name}</h3>
        <div class="card__meta">
          <div class="card__dots" role="group" aria-label="Colourway">${dots}</div>
          <span class="card__price">${rand(p.price)}</span>
        </div>
      </article>`;
  }

  grid.innerHTML = PRODUCTS.map(cardHTML).join('');

  function setColour(card, c) {
    const p = PRODUCTS[card.dataset.index];
    const label = COLOURWAYS[c].label;
    $('.card__name', card).textContent = `${label} ${p.name}`;
    $('.card__add', card).setAttribute('aria-label', `Quick add ${label} ${p.name}`);
    const photo = $('.photo', card);
    photo.setAttribute('aria-label', `${label} ${p.name}`);
    photo.style.background = shot(p, c);
    $$('.card__dots button', card).forEach(b => b.setAttribute('aria-pressed', b.dataset.colour === c));
    card.dataset.active = c;
  }
  $$('.card', grid).forEach(card => setColour(card, card.dataset.colours.split(' ')[0]));

  grid.addEventListener('click', e => {
    const dot = e.target.closest('.card__dots button');
    if (dot) { setColour(dot.closest('.card'), dot.dataset.colour); return; }
    const hit = e.target.closest('.card__add, .card__img, .card__name');
    if (hit) openQuickView(hit.closest('.card'), hit);
  });

  // ---- Layers (quick view + cart drawer)
  const backdrop = $('[data-backdrop]');
  let openLayer = null, lastFocus = null;
  function showLayer(el, from) {
    if (openLayer) hideLayer(true);
    lastFocus = from || document.activeElement;
    backdrop.hidden = false; el.hidden = false;
    requestAnimationFrame(() => { backdrop.classList.add('is-open'); el.classList.add('is-open'); });
    openLayer = el;
    document.body.style.overflow = 'hidden';
    if (window.blipLenis) window.blipLenis.stop();
    setTimeout(() => { const f = el.querySelector('[data-close]'); if (f) f.focus({ preventScroll: true }); }, 50);
  }
  function hideLayer(instant = false) {
    if (!openLayer) return;
    const el = openLayer; openLayer = null;
    el.classList.remove('is-open'); backdrop.classList.remove('is-open');
    const done = () => { el.hidden = true; if (!openLayer) backdrop.hidden = true; };
    instant || reduceMotionGlobal ? done() : setTimeout(done, 420);
    document.body.style.overflow = '';
    if (window.blipLenis) window.blipLenis.start();
    if (!instant && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  const reduceMotionGlobal = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  backdrop.addEventListener('click', () => hideLayer());
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideLayer(); });
  $$('[data-quickview] [data-close], [data-cart-drawer] [data-close]').forEach(b => b.addEventListener('click', () => hideLayer()));

  // ---- Quick view
  const SIZES = { gloves: ['S', 'M', 'L', 'XL', 'XXL'], jerseys: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], pants: ['28', '30', '32', '34', '36', '38'], accessories: ['One size'] };
  const qv = $('[data-quickview]');
  const qvState = { index: 0, colour: '', size: '' };

  function renderQV() {
    const p = PRODUCTS[qvState.index];
    const cw = COLOURWAYS[qvState.colour];
    $('[data-qv-name]', qv).textContent = `${cw.label} ${p.name}`;
    $('[data-qv-gear]', qv).textContent = GEAR_LABEL[p.gear];
    $('[data-qv-price]', qv).textContent = rand(p.price);
    $('[data-qv-colour]', qv).textContent = cw.label;
    const ph = $('[data-qv-photo]', qv);
    ph.classList.add('has-media');
    ph.style.background = shot(p, qvState.colour);
    $('[data-qv-swatches]', qv).innerHTML = p.colours.map(c =>
      `<button type="button" style="background:${COLOURWAYS[c].dot}" aria-label="${COLOURWAYS[c].label}" aria-pressed="${c === qvState.colour}" data-colour="${c}"></button>`).join('');
    const soldOut = p.gear === 'accessories' ? [] : [SIZES[p.gear][(qvState.index + 4) % SIZES[p.gear].length]];
    $('[data-qv-sizes]', qv).innerHTML = SIZES[p.gear].map(s =>
      `<button type="button" class="size" data-size="${s}" aria-pressed="${s === qvState.size}" ${soldOut.includes(s) ? 'disabled title="Sold out"' : ''}>${s}</button>`).join('');
    $('[data-qv-error]', qv).textContent = '';
  }

  function openQuickView(card, from) {
    const i = +card.dataset.index;
    qvState.index = i; qvState.colour = card.dataset.active;
    qvState.size = PRODUCTS[i].gear === 'accessories' ? 'One size' : '';
    renderQV();
    showLayer(qv, from);
  }

  qv.addEventListener('click', e => {
    const c = e.target.closest('[data-qv-swatches] button');
    if (c) { qvState.colour = c.dataset.colour; renderQV(); return; }
    const s = e.target.closest('.size');
    if (s && !s.disabled) { qvState.size = s.dataset.size; $$('.size', qv).forEach(b => b.setAttribute('aria-pressed', b === s)); $('[data-qv-error]', qv).textContent = ''; return; }
    if (e.target.closest('[data-size-guide]')) { toast('Size guide page comes with the WordPress build'); return; }
    if (e.target.closest('[data-qv-add]')) {
      if (!qvState.size) { $('[data-qv-error]', qv).textContent = 'Choose a size to add this to your cart.'; $('.sizes', qv).classList.add('shake'); setTimeout(() => $('.sizes', qv).classList.remove('shake'), 500); return; }
      const p = PRODUCTS[qvState.index];
      addToCart({ index: qvState.index, colour: qvState.colour, size: qvState.size, price: p.price });
      hideLayer(true);
      showLayer(drawer);
    }
  });

  // ---- Cart (prototype only: nothing is charged or saved)
  const FREE_DELIVERY = 1500;
  const cart = [];
  const drawer = $('[data-cart-drawer]');
  const countEl = $('[data-cart-count]');
  const itemName = it => `${COLOURWAYS[it.colour].label} ${PRODUCTS[it.index].name}`;

  function addToCart(item) {
    const key = `${item.index}-${item.colour}-${item.size}`;
    const found = cart.find(i => i.key === key);
    if (found) found.qty++; else cart.push({ ...item, key, qty: 1 });
    renderCart();
    countEl.classList.add('bump');
    setTimeout(() => countEl.classList.remove('bump'), 200);
    if (window.gsap) gsap.fromTo('.cart', { rotate: -18 }, { rotate: 0, duration: .8, ease: 'elastic.out(1, .35)' });
  }

  function renderCart() {
    const count = cart.reduce((n, i) => n + i.qty, 0);
    const subtotal = cart.reduce((n, i) => n + i.qty * i.price, 0);
    countEl.textContent = count;
    countEl.toggleAttribute('data-zero', count === 0);
    countEl.closest('button').setAttribute('aria-label', `Cart, ${count} item${count === 1 ? '' : 's'}`);
    $('[data-cart-total-count]').textContent = count ? `(${count})` : '';
    $('[data-cart-items]').innerHTML = cart.map(it => `
      <li class="line" data-key="${it.key}">
        <div class="photo line__img" style="background:${shot(PRODUCTS[it.index], it.colour)}"></div>
        <div class="line__info">
          <p class="line__name">${itemName(it)}</p>
          <p class="line__meta">Size ${it.size}</p>
          <div class="qty" role="group" aria-label="Quantity">
            <button type="button" data-qty="-1" aria-label="Remove one">−</button><span>${it.qty}</span><button type="button" data-qty="1" aria-label="Add one">+</button>
          </div>
        </div>
        <div class="line__end">
          <p class="line__price">${rand(it.qty * it.price)}</p>
          <button type="button" class="link-btn line__remove" data-remove>Remove</button>
        </div>
      </li>`).join('');
    $('[data-cart-subtotal]').textContent = rand(subtotal);
    $('[data-cart-empty]').hidden = count > 0;
    $('[data-cart-foot]').hidden = count === 0;
    const left = Math.max(0, FREE_DELIVERY - subtotal);
    $('[data-ship-msg]').innerHTML = left ? `Add <strong>${rand(left)}</strong> more for free delivery` : `<strong>You’ve got free delivery.</strong> Send it.`;
    $('[data-ship-bar]').style.transform = `scaleX(${Math.min(1, subtotal / FREE_DELIVERY)})`;
  }

  drawer.addEventListener('click', e => {
    const line = e.target.closest('.line');
    if (!line) {
      if (e.target.closest('[data-checkout]')) toast('Checkout comes with the WooCommerce build');
      return;
    }
    const it = cart.find(i => i.key === line.dataset.key);
    const q = e.target.closest('[data-qty]');
    if (q) { it.qty += +q.dataset.qty; if (it.qty < 1) cart.splice(cart.indexOf(it), 1); renderCart(); }
    if (e.target.closest('[data-remove]')) { cart.splice(cart.indexOf(it), 1); renderCart(); }
  });
  $('.header .cart').addEventListener('click', e => showLayer(drawer, e.currentTarget));
  renderCart();

  // ---- Filtering (colourway or gear)
  const note = $('[data-filter-note]');
  const noteName = $('[data-filter-name]');
  const empty = $('[data-empty]');

  function applyFilter({ colour = 'all', gear = null } = {}) {
    let shown = 0;
    $$('.card', grid).forEach(card => {
      const okColour = colour === 'all' || card.dataset.colours.split(' ').includes(colour);
      const okGear = !gear || card.dataset.gear === gear;
      card.hidden = !(okColour && okGear);
      if (!card.hidden) { shown++; if (colour !== 'all') setColour(card, colour); }
    });
    const active = colour !== 'all' ? COLOURWAYS[colour].label : gear ? GEAR_LABEL[gear] : null;
    note.hidden = !active;
    if (active) noteName.textContent = active;
    empty.hidden = shown > 0;
    $$('.cw-tile').forEach(t => t.classList.toggle('is-active', t.dataset.filter === colour));
  }

  const dropEl = document.getElementById('new-drop');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const goToDrop = done => {
    if (window.blipLenis) window.blipLenis.scrollTo(dropEl, { offset: -72, duration: 1.2, onComplete: done });
    else { dropEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); setTimeout(done, reduceMotion ? 0 : 650); }
  };
  const inDrop = () => { const r = dropEl.getBoundingClientRect(); return r.top < innerHeight * .5 && r.bottom > innerHeight * .4; };

  // Colourway takeover: the site's accent colour becomes the chosen colourway,
  // spreading out in a circle from where the visitor tapped.
  function setAccent(colour, x, y) {
    const root = document.documentElement;
    const next = colour === 'all' || colour === 'volt' ? '' : colour;
    if ((root.dataset.accent || '') === next) return Promise.resolve();
    const apply = () => { if (next) root.dataset.accent = next; else delete root.dataset.accent; };
    if (!document.startViewTransition || reduceMotion) { apply(); return Promise.resolve(); }
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = document.startViewTransition(apply);
    t.ready.then(() => root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 750, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
    )).catch(() => {});
    return t.finished.catch(() => {});
  }

  async function choose(opts, trigger, e) {
    closeMenu();
    let x = e.clientX, y = e.clientY;
    if (!x && !y) { const b = trigger.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2; }
    if (opts.colour) await setAccent(opts.colour, x, y);
    const run = () => {
      (window.blipFlip || (fn => fn()))(() => applyFilter(opts));
      window.dispatchEvent(new Event('blip:layout'));
    };
    if (inDrop()) run(); else goToDrop(run);
  }

  document.addEventListener('click', e => {
    const f = e.target.closest('[data-filter]');
    if (f) { e.preventDefault(); choose({ colour: f.dataset.filter }, f, e); return; }
    const g = e.target.closest('[data-gear]:not(.card)');
    if (g) { e.preventDefault(); choose({ gear: g.dataset.gear }, g, e); }
  });

  // ---- Mobile menu
  const menu = $('#mobile-menu');
  const openBtn = $('[data-menu-open]');
  function openMenu() {
    menu.hidden = false;
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (window.blipLenis) window.blipLenis.stop();
    if (window.gsap) gsap.from('.mmenu__links > a, .mmenu .chips, .mmenu__foot > *', { y: 40, opacity: 0, duration: .6, stagger: .05, ease: 'power3.out' });
    $('[data-menu-close]', menu).focus();
  }
  function closeMenu(returnFocus = false) {
    if (menu.hidden) return;
    menu.hidden = true;
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (window.blipLenis) window.blipLenis.start();
    if (returnFocus) openBtn.focus({ preventScroll: true });
  }
  openBtn.addEventListener('click', openMenu);
  $('[data-menu-close]', menu).addEventListener('click', () => closeMenu(true));
  $$('a', menu).forEach(a => a.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(true); });
  window.matchMedia('(min-width: 1101px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

  // ---- Waitlist form (prototype: no data is sent anywhere)
  const form = $('[data-waitlist]');
  const msg = $('[data-waitlist-msg]');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.email;
    const val = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
      input.setAttribute('aria-invalid', 'true');
      msg.textContent = 'Pop in a valid email address so we can reach you.';
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    form.hidden = true;
    msg.textContent = `You’re on the list. We’ll email ${val} before Drop 01 goes live.`;
    toast('You’re on the waitlist');
    if (window.confetti && !reduceMotion) {
      const css = getComputedStyle(document.documentElement);
      const b = msg.getBoundingClientRect();
      const origin = { x: (b.left + b.width / 2) / innerWidth, y: b.top / innerHeight };
      const colors = ['#111111', '#FFFFFF', css.getPropertyValue('--hot-pink').trim(), css.getPropertyValue('--ultraviolet').trim()];
      confetti({ particleCount: 90, spread: 75, startVelocity: 42, origin, colors, scalar: 1.1, ticks: 220 });
      setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: origin.y }, colors }), 150);
      setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: origin.y }, colors }), 300);
    }
  });
  form.email.addEventListener('input', () => form.email.removeAttribute('aria-invalid'));

  // ---- Tile video loops: load and play only while on screen (saves data on phones)
  const loops = $$('video[data-autoplay]');
  if (loops.length && !reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('is-playing'), { once: true }); }
        v.play().catch(() => {});
      } else v.pause();
    }), { rootMargin: '150px 0px' });
    loops.forEach(v => io.observe(v));
  }

  // Search / account are not in scope for the prototype
  $$('[aria-label="Search"], [aria-label="Account"]').forEach(b =>
    b.addEventListener('click', () => toast('Search & accounts come with the WordPress build')));
})();
