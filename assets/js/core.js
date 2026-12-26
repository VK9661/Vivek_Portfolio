/* =====================================================================
   VIVEK KUMAR — v4 core: shared by every page
   chrome (top bar, menu, contact + footer), smooth scroll, cursor, logo,
   reveals, page transitions
   ===================================================================== */
import { mode } from './sky.js';
import { ember } from './ember.js';
export const RM = document.documentElement.classList.contains('rm');
export const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
export const S = '';
export const A = S + 'assets/';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const cover = id => A + 'img/covers/' + id + '.webp';
export const asset = p => S + p;
export const projects = () => (window.PROJECTS || []);
export const projectUrl = id => 'project-' + encodeURIComponent(id) + '.html';
export const pad = n => String(n).padStart(2, '0');
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* every project's colour stage: [colour, text on it (0 dark, 1 light), the name's width in em, its widest line in em when a phone sets it on two lines].
   The widths are measured in Clash Display 600, so the name can be sized in CSS alone, with no jump while loading.
   A new project without a line here gets the site's orange and a safe width. */
const STAGE = {
  'graphic-design': ['#F7A614', 0, 7.68, 4.06],
  fikr: ['#F2A43A', 0, 2.29, 2.23], 'volt-47': ['#C8F31D', 0, 4.35, 2.77], shady: ['#5B49D8', 1, 3.78, 3.72], octave: ['#B8EE1E', 0, 4.38, 4.32],
  truepost: ['#35B5A3', 0, 5.48, 5.42], 'draft-room': ['#2A3C86', 1, 7.91, 4.9], chashni: ['#9C4F12', 1, 4.61, 4.55], enough: ['#E5492E', 0, 4.61, 4.55],
  'bijli-bazaar': ['#FF2E86', 0, 7.04, 4.39], shopup: ['#5148E6', 1, 3.95, 3.89], bewakoof: ['#F7C11B', 0, 5, 4.94], achilles: ['#2D8CCB', 0, 3.86, 3.8]
};
export const stage = id => { const n = (projects().find(p => p.id === id) || { title: '' }).title, [t, l, em, ew] = STAGE[id] || ['#FF4A1C', 0, n.length * .78, Math.max(...n.split(' ').map(w => w.length)) * .78]; return { t, ink: l ? '#F8F4EA' : '#0A0A0B', light: !!l, em, ew }; };
export const CATS ={ ux: 'UI/UX', brand: 'Brand', graphic: 'Graphic', motion: 'Motion' };
const C = window.CONTACT || { email: 'vivekgupta9661@gmail.com', behance: 'https://www.behance.net/vivekgupta143', book: 'https://www.behance.net/gallery/257604137/Viveks-Portfolio-2026-Brand-UIUX-Motion', linkedin: 'https://www.linkedin.com/in/vivek-kumar-9641312a8', instagram: 'https://www.instagram.com/__vivid.vivek__' };
export const CONTACT = C;

const NAV = [['works', 'Works', 'works.html'], ['about', 'About', 'about.html'], ['services', 'Services', 'services.html'], ['contact', 'Contact', 'contact.html']];
const PAGES = { 'index.html': 'Home', 'works.html': 'Works', 'about.html': 'About', 'services.html': 'Services', 'contact.html': 'Contact', 'project.html': 'Project' };
const YEAR = new Date().getFullYear();
const roll = t => `<span class="r" data-r="${t}">${t}</span>`;

/* ---------------- chrome ---------------- */
export function chrome(page) {
  const top = $('.top');
  if (top) top.innerHTML = `
    <a class="logo" href="index.html"><span class="sr">Vivek Kumar, home</span><span class="lg-t" aria-hidden="true">Vivek Kumar</span></a>
    <p class="status mono"><i></i>Open to roles and freelance</p>
    <div class="top-r"><button class="mode" type="button" aria-label="Switch to light mode"><svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg><svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z"/></svg></button>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu"><span class="mb-t" aria-hidden="true"><span>Menu</span><span>Close</span></span><i class="mb-i" aria-hidden="true"></i></button></div>`;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="menu" id="menu" hidden>
      <div class="m-scrim"></div><i class="m-l"></i><i class="m-l"></i>
      <div class="m-p">
        <nav aria-label="Main">${[['home', 'Home', 'index.html'], ...NAV].map(([k, t, h], i) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''}><span class="m-t"><span>${t}</span></span><span class="m-n mono">${pad(i + 1)}</span></a>`).join('')}</nav>
        <div class="m-f"><p class="mono label">Elsewhere</p><p class="m-s">${[['Behance', C.behance], ['LinkedIn', C.linkedin], ['Instagram', C.instagram]].map(([t, h]) => `<a class="ul" href="${h}" target="_blank" rel="noopener">${t}</a>`).join('')}</p><a class="ul m-mail" href="mailto:${C.email}">${C.email}</a></div>
      </div>
    </div>
    <div class="pt" aria-hidden="true"><i class="pt-s"></i><i class="pt-a"></i><div class="pt-b"><div class="pt-i"><span class="pt-t"></span></div></div></div>`);

  const foot = $('[data-foot]');
  if (foot) foot.outerHTML = `
  <section class="contact" id="contact-block" aria-labelledby="ct">
    <canvas class="ft-g" aria-hidden="true"></canvas>
    <footer class="foot" role="contentinfo">
      <div class="ft-r"><p class="ft-s">${[['Behance', C.behance], ['Portfolio book', C.book], ['LinkedIn', C.linkedin], ['Instagram', C.instagram]].map(([t, h]) => `<a class="ul" href="${h}" target="_blank" rel="noopener">${t}</a>`).join('')}</p><a class="ul ft-m" href="mailto:${C.email}">${C.email}</a></div>
      <div class="ft-r"><p class="ft-w"><b>Vivek Kumar</b><span>Graphic, UI/UX and motion designer</span></p>
        <nav class="ft-n" aria-label="Footer">${[['home', 'Home', 'index.html'], ...NAV].map(([k, t, h]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
        <div class="ft-e"><p>Open to full-time roles and freelance projects</p><p>© ${YEAR}</p><a class="ul to-top" href="#top">Back to top ↑</a></div></div>
      <h2 id="ct" class="ft-h"><a href="${page === 'contact' ? 'mailto:' + C.email : 'contact.html'}" data-cursor="Write"><span class="l"><span>Let’s</span></span> <span class="l"><span>talk</span></span></a></h2>
    </footer>
  </section>`;

  ember($('.ft-g'), { still: RM });

  /* Staggered Menu, after React Bits (https://reactbits.dev/components/staggered-menu): two colour layers,
     then the panel slide in from the right and the page names roll up one by one */
  const btn = $('.menu-btn'), menu = $('#menu'), slides = $$('.m-l, .m-p', menu);
  let mtl;
  const toggle = open => {
    if ((btn.getAttribute('aria-expanded') === 'true') === open) return;
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    document.documentElement.classList.toggle('menu-open', open);
    $$('main, .contact').forEach(x => { x.inert = open; });
    open ? window.__lenis?.stop() : window.__lenis?.start();
    const anim = window.gsap && !RM; mtl?.kill();
    if (open) {
      menu.hidden = false;
      if (anim) mtl = gsap.timeline()
        .fromTo('.m-scrim', { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power2.out' }, 0)
        .fromTo(slides, { xPercent: 102 }, { xPercent: 0, duration: .7, ease: 'power4.out', stagger: .08 }, 0)
        .fromTo('.m-t > span', { yPercent: 140, rotation: 10 }, { yPercent: 0, rotation: 0, duration: 1, ease: 'power4.out', stagger: .08 }, .28)
        .fromTo('.m-n', { autoAlpha: 0 }, { autoAlpha: 1, duration: .5, stagger: .06 }, .6)
        .fromTo('.m-f > *', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, ease: 'power3.out', stagger: .07 }, .6);
      $('nav a', menu).focus({ preventScroll: true });
    } else {
      const done = () => { menu.hidden = true; };
      if (anim) mtl = gsap.timeline({ onComplete: done }).to([...slides].reverse(), { xPercent: 102, duration: .42, ease: 'power3.in', stagger: .04 }, 0).to('.m-scrim', { opacity: 0, duration: .4 }, 0);
      else done();
      btn.focus({ preventScroll: true });
    }
  };
  btn?.addEventListener('click', () => toggle(btn.getAttribute('aria-expanded') !== 'true'));
  $('.m-scrim', menu).addEventListener('click', () => toggle(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  mode();
}

/* the bubble's refraction: a small map says how far each point bends, and red, green and blue bend by
   slightly different amounts, which gives the coloured fringe. Chrome and Edge only; others get clear glass. */
function glass(cur) {
  if (!/Chrome\//.test(navigator.userAgent) || RM) return;
  const N = 120, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d'), im = c.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + .5) / N * 2 - 1, v = (y + .5) / N * 2 - 1, r = Math.hypot(u, v) || 1e-6, e = Math.max(0, Math.min(1, (r - .45) / .55));
    const m = -(.2 * Math.min(r, 1) + .8 * e * e * e), i = (y * N + x) * 4;      // gentle magnify, strong bend at the rim
    im.data[i] = 127.5 + 127.5 * m * u / r; im.data[i + 1] = 127.5 + 127.5 * m * v / r; im.data[i + 2] = 128; im.data[i + 3] = 255;
  }
  c.putImageData(im, 0, 0);
  const ch = (n, k, row) => `<feDisplacementMap in="SourceGraphic" in2="m" scale="${k}" xChannelSelector="R" yChannelSelector="G" result="d${n}"/><feColorMatrix in="d${n}" values="${row} 0 0 0 1 0" result="${n}"/>`;
  cur.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute"><filter id="glass" x="0" y="0" width="${N}" height="${N}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${cv.toDataURL()}" x="0" y="0" width="${N}" height="${N}" preserveAspectRatio="none" result="m"/>${ch('r', 38, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0')}${ch('g', 32, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0')}${ch('b', 26, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0')}<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/></filter></svg>`);
  cur.classList.add('bend');
}

/* ---------------- boot: engines shared by all pages ---------------- */
export function boot() {
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  const unveil = () => document.documentElement.classList.remove('pt-in');
  if (RM || !window.gsap) { unveil(); $('.pt')?.remove(); return { mouse, lenis: null, arrived: Promise.resolve() }; }

  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  if (window.Flip) gsap.registerPlugin(Flip);
  CustomEase.create('ease', '.65,.05,0,1');
  CustomEase.create('out', '.16,1,.3,1');

  /* smooth scroll; a new page always opens at its top */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) scrollTo(0, 0);
  const lenis = new Lenis({ lerp: 0.08 });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = id === '#top' ? 0 : $(id); if (t === null) return;
    e.preventDefault(); lenis.scrollTo(t, { duration: 1.8, easing: x => 1 - Math.pow(1 - x, 4) });
  });

  /* cursor: a glass bubble. It bends what lies under it, springs after the pointer and stretches with speed;
     it grows over big type, shrinks on buttons, and spins a label ring over anything with data-cursor.
     Look inspired by Bencho "Glass bubble" (https://bencho.dev/blocks/glass-bubble); the code here is our own. */
  if (FINE && $('.cursor')) {
    const cur = $('.cursor'), lens = $('.c-dot');
    cur.insertAdjacentHTML('beforeend', '<svg class="c-ring" viewBox="0 0 160 160"><defs><path id="c-path" d="M80,80 m-69,0 a69,69 0 1,1 138,0 a69,69 0 1,1 -138,0"/></defs><text><textPath href="#c-path" textLength="428" lengthAdjust="spacing"></textPath></text></svg>');
    glass(cur);
    const ring = $('.c-ring', cur), tp = $('textPath', ring);
    const WORDS = { View: 'View project', Next: 'Next project', Write: 'Write to me' };
    const BIG = 'h1,h2,.big-text,.about-p,.ab-lead,.tl-row';
    const ringText = w => { w = (WORDS[w] || w).toUpperCase() + ' · '; return w.repeat(Math.max(1, Math.round(42 / w.length))); };
    const s = { x: innerWidth / 2, y: innerHeight / 2, vx: 0, vy: 0, d: 44, ro: 0, a: 0 };
    let mx = s.x, my = s.y, td = 44, tro = 0, down = false, shown = false;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; s.x = mx; s.y = my; cur.classList.add('on'); }
    }, { passive: true });
    document.addEventListener('mouseout', e => { if (!e.relatedTarget) { shown = false; cur.classList.remove('on'); } });
    addEventListener('pointerdown', () => { down = true; });
    addEventListener('pointerup', () => { down = false; });
    document.addEventListener('pointerover', e => {
      const t = e.target, c = t.closest('[data-cursor]');
      tro = 0;
      if (c) { td = 112; tro = 1; const w = ringText(c.dataset.cursor); if (tp.textContent !== w) tp.textContent = w; }
      else if (t.closest('.btn,.menu-btn,.mode,[data-mag]')) td = 26;
      else if (t.closest('a,button,input,textarea,label,select')) td = 68;
      else if (t.closest(BIG)) td = 124;
      else td = 44;
    });
    gsap.ticker.add((time, ms) => {
      if (!shown) return;
      const dt = Math.min(ms / 1000, .05);
      s.vx += ((mx - s.x) * 300 - s.vx * 24) * dt; s.vy += ((my - s.y) * 300 - s.vy * 24) * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      const k = 1 - Math.pow(.002, dt), d = down ? td * .78 : td;
      s.d += (d - s.d) * k; s.ro += (tro - s.ro) * (1 - Math.pow(.001, dt));
      const st = RM ? 0 : Math.min(Math.hypot(s.vx, s.vy) / 2200, .5), ang = Math.atan2(s.vy, s.vx) * 57.2958, sc = s.d / 120;
      lens.style.setProperty('--k', (1 / sc).toFixed(3));
      lens.style.transform = `translate3d(${s.x}px,${s.y}px,0) rotate(${ang}deg) scale(${sc * (1 + st)},${sc * (1 - st * .55)})`;
      if (!RM) s.a += dt * 70;
      ring.style.opacity = s.ro;
      ring.style.transform = `translate3d(${s.x}px,${s.y}px,0) rotate(${s.a}deg) scale(${.7 + .3 * s.ro})`;
    });
  }

  /* logo: letters roll in a wave once after load, then on hover */
  (() => {
    const logo = $('.logo'), t = $('.lg-t'); if (!logo) return;
    t.innerHTML = [...t.textContent].map(ch => { ch = ch === ' ' ? '&nbsp;' : ch; return `<span class="lg-ch"><span class="in"><span>${ch}</span><span>${ch}</span></span></span>`; }).join('');
    const ins = $$('.lg-ch .in', t);
    const to = (y, d = .55) => gsap.to(ins, { yPercent: y, duration: d, ease: 'ease', stagger: .03, overwrite: true });
    let hover = false;
    logo.addEventListener('pointerenter', () => { hover = true; to(-50); });
    logo.addEventListener('pointerleave', () => { hover = false; to(0); });
    gsap.delayedCall(5, () => { if (!hover) { to(-50, .5); gsap.delayedCall(1.3, () => { if (!hover) to(0, .5); }); } });
  })();

  /* reveals: identical on every page */
  /* headings: words rise and fade in one after another (the Form&Fun Studio reveal Vivek picked) */
  $$('.split').forEach(h => {
    const s = SplitText.create(h, { type: 'words', wordsClass: 'sw-w' });
    gsap.from(s.words, { y: () => Math.min(100, parseFloat(getComputedStyle(h).fontSize) * 1.1), autoAlpha: 0, duration: .8, ease: 'power2.inOut', stagger: .06, scrollTrigger: { trigger: h, start: 'top 86%' } });
  });
  $$('.label, .sec-note').forEach(l => { if (l.closest('[data-in]')) return; gsap.from(l, { autoAlpha: 0, y: 14, duration: .9, ease: 'out', scrollTrigger: { trigger: l, start: 'top 92%' } }); });
  $$('[data-up]').forEach(el => gsap.from(el.dataset.up ? $$(el.dataset.up, el) : el, { y: 40, autoAlpha: 0, duration: 1, ease: 'out', stagger: .07, scrollTrigger: { trigger: el, start: 'top 88%' } }));
  $$('[data-fill]').forEach(el => {
    const s = SplitText.create(el, { type: 'words', wordsClass: 'w', aria: 'none' });
    gsap.to(s.words, { opacity: 1, duration: 6, stagger: .4, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 88%', end: 'bottom 55%', scrub: 1.2 } });
  });
  $$('[data-wipe]').forEach(el => {
    gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'ease', scrollTrigger: { trigger: el, start: 'top 85%' } });
    const img = $('img', el);
    if (img) gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('[data-par]').forEach(el => gsap.fromTo(el, { yPercent: -(+el.dataset.par || 8) }, { yPercent: +el.dataset.par || 8, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('[data-line]').forEach(el => gsap.from(el, { scaleX: 0, transformOrigin: '0 50%', duration: 1.4, ease: 'ease', scrollTrigger: { trigger: el, start: 'top 92%' } }));

  /* accordions (.cap) */
  $$('[data-acc]').forEach(list => {
    const items = $$('.cap', list), single = list.dataset.acc !== 'multi';
    const set = (c, open) => { c.classList.toggle('open', open); $('button', c).setAttribute('aria-expanded', open); gsap.to($('.cap-b', c), { height: open ? 'auto' : 0, duration: .8, ease: 'ease', onComplete: () => ScrollTrigger.refresh() }); };
    items.forEach((c, i) => {
      $('button', c).addEventListener('click', () => { const open = !c.classList.contains('open'); if (single) items.forEach(o => o !== c && o.classList.contains('open') && set(o, false)); set(c, open); });
      if (i === 0 && list.dataset.first !== 'closed') { c.classList.add('open'); $('button', c).setAttribute('aria-expanded', true); gsap.set($('.cap-b', c), { height: 'auto' }); }
    });
    gsap.from(items, { y: 40, autoAlpha: 0, duration: 1, ease: 'out', stagger: .07, scrollTrigger: { trigger: list, start: 'top 88%' } });
  });

  /* magnetic elements */
  if (FINE) $$('[data-mag]').forEach(el => {
    const s = +el.dataset.mag || .3, xt = gsap.quickTo(el, 'x', { duration: .6, ease: 'out' }), yt = gsap.quickTo(el, 'y', { duration: .6, ease: 'out' });
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); xt((e.clientX - r.left - r.width / 2) * s); yt((e.clientY - r.top - r.height / 2) * s); });
    el.addEventListener('pointerleave', () => { xt(0); yt(0); });
  });

  /* contact block + footer */
  /* the closing line rises once, word by word */
  if ($('.ft-h')) gsap.from('.ft-h .l > span', { yPercent: 112, duration: 1.4, ease: 'out', stagger: .1, scrollTrigger: { trigger: '.foot', start: 'top 45%' } });

  /* page transitions: a cover slides up over this page and slides on to open the next one (see .pt in v4.css).
     The picture inside drifts the other way, so it seems to stay still while the cover passes over it. */
  const pt = $('.pt'), [pS, pA, pB, pI] = ['.pt-s', '.pt-a', '.pt-b', '.pt-i'].map(s => $(s, pt)), ptT = $('.pt-t');
  const keyOf = h => { const f = (h.split('/').pop() || 'index.html').split(/[?#]/)[0] || 'index.html'; return /^project-/.test(f) ? 'project.html' : f; };
  const dress = (k, id) => {
    const pr = id && projects().find(p => p.id === id); pt.classList.toggle('p', !!pr); ptT.textContent = pr ? '' : (PAGES[k] || 'Vivek');
    pt.style.setProperty('--pt-c', pr ? stage(id).t : 'var(--acc)'); pt.style.setProperty('--pt-i', pr ? `url("${new URL(cover(id), location.href).href}")` : 'none');
  };
  const idOf = h => { const m = h.match(/[?&]id=([^&#]+)/) || h.match(/project-([^/?#]+)\.html/); return m ? decodeURIComponent(m[1]) : ''; };
  // the cover picture is fetched as soon as a link is pointed at or touched, so it is ready when the cover slides in
  const got = new Set();
  document.addEventListener('pointerover', e => { const a = e.target.closest('a[href]'), id = a && idOf(a.getAttribute('href')); if (id && !got.has(id)) { got.add(id); new Image().src = cover(id); } }, { passive: true });
  let arrive = Promise.resolve();
  const from = sessionStorage.getItem('vk-pt'), carried = !!from && !!from.split('|')[2];

  /* travel: a project opened from its own picture. The picture moves from the card to its place in the project page while the
     project's colour fills the screen; the next page paints both in the same place (pt-m in v4.css), so it reads as one move. */
  const seat = id => {   // where the picture will stand: measured on an unseen copy of the project hero, so v4.css stays the only source
    const p = projects().find(x => x.id === id), st = stage(id), b = document.createElement('div');
    b.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;width:' + document.documentElement.clientWidth + 'px';
    b.innerHTML = `<div class="ph${st.em > 6.5 ? ' long' : ''}" style="--em:${st.em};--ew:${st.ew};--ar:${(p.w / p.h).toFixed(3)}"><div class="pj-title pg-title">${p.title.split(' ').map(w => `<span class="ln"><span>${esc(w)}</span></span>`).join(' ')}</div><div class="pj-media"></div></div>`;
    document.body.append(b); const m = $('.pj-media', b), r = m.getBoundingClientRect(), o = [r.left, r.top, r.width, r.height, parseFloat(getComputedStyle(m).borderTopLeftRadius)]; b.remove(); return o.map(v => Math.round(v * 100) / 100);
  };
  const pictureOf = a => {   // the card's picture, if it is really there to be seen
    const m = $('.ws-m, .gc-m', a) || (FINE && a.matches('.next:hover') ? $('.next-img', a) : null), im = m && $('img', m); if (!im || !im.complete || !im.naturalWidth) return null;
    const r = m.getBoundingClientRect(); return r.width && r.bottom > 60 && r.top < innerHeight - 60 && r.right > 40 && r.left < innerWidth - 40 ? m : null;
  };
  const travel = (m, id, done) => {
    const [x, y, w, h, rad] = seat(id), r = m.getBoundingClientRect(), cw = m.offsetWidth, ch = m.offsetHeight;
    let t = new DOMMatrix(); for (let e = m; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e).transform; if (c !== 'none') t = new DOMMatrix(c).multiply(t); }
    const turn = Math.atan2(t.b, t.a) * 57.2958, k = Math.hypot(t.a, t.b), s = Math.max(cw / w, ch / h) * k, cx = (w - cw * k / s) / 2, cy = (h - ch * k / s) / 2, r0 = parseFloat(getComputedStyle(m).borderTopLeftRadius) || 0;
    const o = document.createElement('div'); o.className = 'pt-x'; o.setAttribute('aria-hidden', 'true'); o.style.setProperty('--pt-c', stage(id).t);
    o.innerHTML = `<i></i><div style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><img src="${cover(id)}" alt=""></div>`; document.body.append(o);
    const go = () => { m.style.opacity = 0; o._m = m; gsap.timeline({ onComplete: () => done([x, y, w, h, rad].join(',')) })
      .to($('i', o), { opacity: 1, duration: .5, ease: 'power2.inOut' }, 0)
      .fromTo($('div', o), { x: r.left + r.width / 2 - x - w / 2, y: r.top + r.height / 2 - y - h / 2, rotation: turn, scale: s, clipPath: `inset(${cy}px ${cx}px round ${r0 * k / s}px)` }, { x: 0, y: 0, rotation: 0, scale: 1, clipPath: `inset(0px 0px round ${rad}px)`, duration: .85, ease: 'power3.inOut' }, 0); };
    $('img', o).decode().catch(() => {}).then(go);
  };
  if (carried) {
    sessionStorage.removeItem('vk-pt'); gsap.set(pt, { autoAlpha: 0 }); const im = $('.pj-media img');
    arrive = Promise.race([im ? im.decode().catch(() => {}) : 0, new Promise(r => setTimeout(r, 1500))]).then(() => { unveil(); gsap.from('.top', { autoAlpha: 0, duration: .5 }); });
  } else if (from) {
    sessionStorage.removeItem('vk-pt'); dress(...from.split('|'));
    gsap.set(pt, { autoAlpha: 1 }); gsap.set(pS, { autoAlpha: 0 }); gsap.set([pA, pB, pI], { yPercent: 0 }); unveil();
    arrive = new Promise(r => gsap.timeline({ delay: .12, onComplete: () => gsap.set(pt, { autoAlpha: 0 }) })
      .to(pB, { yPercent: -100, duration: .95, ease: 'ease' }, 0).to(pI, { yPercent: 55, duration: .95, ease: 'ease' }, 0)
      .to(pA, { yPercent: -100, duration: .95, ease: 'ease' }, .1)
      .add(r, .38));
  } else { gsap.set(pt, { autoAlpha: 0 }); unveil(); }
  let leaving = false;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const h = a.getAttribute('href'); if (!h || h.startsWith('#') || /^(mailto|tel|https?):/.test(h) || !/\.html([?#]|$)/.test(h)) return;
    e.preventDefault(); if (leaving) return; leaving = true;
    const k = keyOf(h), id = idOf(h); dress(k, id); const pr = pt.classList.contains('p');
    sessionStorage.setItem('vk-pt', k + (pr ? '|' + id : '')); sessionStorage.setItem('vk-pt-l', ptT.textContent); sessionStorage.setItem('vk-pt-c', pr ? stage(id).t : '');
    const pic = pr && pictureOf(a);
    if (pic) { travel(pic, id, at => { sessionStorage.setItem('vk-pt', k + '|' + id + '|' + at); location.href = h; }); return; }
    if (document.documentElement.classList.contains('menu-open')) $('.menu-btn')?.click();
    gsap.killTweensOf([pS, pA, pB, pI]); gsap.set(pt, { autoAlpha: 1 });
    gsap.timeline({ onComplete: () => { location.href = h; } })
      .fromTo(pS, { autoAlpha: 0 }, { autoAlpha: .55, duration: .6, ease: 'power2.out' }, 0)
      .fromTo(pA, { yPercent: 100 }, { yPercent: 0, duration: .8, ease: 'ease' }, 0)
      .fromTo(pB, { yPercent: 100 }, { yPercent: 0, duration: .8, ease: 'ease' }, .1).fromTo(pI, { yPercent: -55 }, { yPercent: 0, duration: .8, ease: 'ease' }, .1)
      .to({}, { duration: pr ? .12 : .2 });
  });
  addEventListener('pageshow', ev => { if (ev.persisted) { leaving = false; gsap.set(pt, { autoAlpha: 0 }); $$('.pt-x').forEach(o => { if (o._m) o._m.style.opacity = ''; o.remove(); }); } });

  /* page intro: title lines and [data-in] items rise once the cover lifts */
  const intro = () => {
    const lines = $$('.pg-title .ln > span');
    gsap.timeline()
      .fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 1.3, ease: 'out', stagger: .08 })
      .fromTo($$('[data-in] > *'), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: 'out', stagger: .06 }, .25);
  };
  if ($('.pg-title')) { gsap.set($$('.pg-title .ln > span'), { yPercent: 110 }); gsap.set($$('[data-in] > *'), { autoAlpha: 0 }); arrive.then(intro); }

  /* page titles: every letter gets an orange twin and rolls in a wave, like the logo.
     Each letter keeps the width it had in the set word, so kerning stays intact. */
  const h1 = $('.pg-title:not(.hello)');
  if (h1) Promise.all([document.fonts.ready, arrive]).then(() => {
    const words = $$('.ln > span', h1); if (!words.length) return;
    if (!$('.sr', h1)) { const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = words.map(w => [...w.childNodes].map(n => n.textContent.trim()).filter(Boolean).join(' ')).join(' '); h1.prepend(sr); $$('.ln', h1).forEach(l => l.setAttribute('aria-hidden', 'true')); }
    words.forEach(w => {
      const fs = parseFloat(getComputedStyle(w).fontSize);
      [...w.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).forEach(n => {
        const t = n.textContent, r = document.createRange(), x = [];
        for (let i = 0; i < t.length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); x.push([b.left, b.width]); }
        const html = [...t].map((ch, i) => {
          const adv = i < t.length - 1 ? x[i + 1][0] - x[i][0] : x[i][1];
          return `<span class="tc" style="width:${(adv / fs).toFixed(4)}em"><span class="in"><span>${esc(ch)}</span><span>${esc(ch)}</span></span></span>`;
        }).join('');
        const tmp = document.createElement('span'); tmp.innerHTML = html; n.replaceWith(...tmp.childNodes);
      });
    });
    const ins = $$('.tc .in', h1);
    const to = (y, d = .6) => gsap.to(ins, { yPercent: y, duration: d, ease: 'ease', stagger: .028, overwrite: true });
    let over = false;
    gsap.delayedCall(1.1, () => { if (!over) { to(-50); gsap.delayedCall(1.4, () => { if (!over) to(0); }); } });
    if (FINE) { h1.addEventListener('pointerenter', () => { over = true; to(-50); }); h1.addEventListener('pointerleave', () => { over = false; to(0); }); }
  });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
  return { mouse, lenis, arrived: arrive, carried };
}

/* video helpers: films play on hover (desktop) or while in view (touch) */
/* a film never fades over its cover: it waits for its first real frame, then wipes up as a solid picture, and wipes away again */
export function film(v, on) {
  if (!v || !!v._on === on) return;
  v._on = on; clearTimeout(v._t);
  if (!on) { v.classList.remove('on'); v._t = setTimeout(() => v.pause(), 750); return; }
  v.preload = 'auto'; if (v.readyState) v.currentTime = 0;
  const show = () => { if (v._on) v.classList.add('on'); };
  if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(show); else v.addEventListener('timeupdate', show, { once: true });
  v.play().catch(() => { v._on = false; });
}
export function hoverVideo(scope, v) {
  if (!v) return;
  const play = () => film(v, true), stop = () => film(v, false);
  if (FINE) { scope.addEventListener('pointerenter', play); scope.addEventListener('pointerleave', stop); }
  else if (window.ScrollTrigger) ScrollTrigger.create({ trigger: scope, start: 'top 75%', end: 'bottom 25%', onToggle: s => (s.isActive ? play() : stop()) });
}

/* ---------------------------------------------------------------- share
   One small sheet for the whole site. Phones get the native share sheet;
   everywhere else a popover opens beside the button: copy link, LinkedIn, WhatsApp, X, email. */
const SITE = 'https://vivek-portfolio-beta-eight.vercel.app/';
export const shareUrl = p => SITE + projectUrl(p.id);
let sheet = null, opener = null;
function closeShare(back) {
  if (!sheet || sheet.hidden) return;
  sheet.hidden = true; opener?.setAttribute('aria-expanded', 'false');
  if (back) opener?.focus();
  opener = null;
}
export function share(p, btn) {
  const url = shareUrl(p), text = `${p.title}: ${p.kind}, by Vivek Kumar`;
  if (navigator.share && matchMedia('(hover:none)').matches) { navigator.share({ title: p.title, text, url }).catch(() => {}); return; }
  if (opener === btn && !sheet.hidden) { closeShare(true); return; }
  if (!sheet) {
    sheet = document.createElement('div'); sheet.className = 'share'; sheet.id = 'share'; sheet.setAttribute('role', 'dialog'); sheet.hidden = true;
    document.body.append(sheet);
    document.addEventListener('click', e => { if (sheet && !sheet.hidden && !sheet.contains(e.target) && !e.target.closest('[data-share]')) closeShare(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeShare(true); });
    const follow = () => { if (sheet && !sheet.hidden) placeShare(); };
    addEventListener('resize', follow);
    addEventListener('scroll', follow, { passive: true });
  }
  const u = encodeURIComponent(url), t = encodeURIComponent(text);
  sheet.setAttribute('aria-label', 'Share ' + p.title);
  sheet.innerHTML = `
    <p class="sh-h mono">Share · ${esc(p.title)}</p>
    <button type="button" class="sh-copy"><span>Copy link</span><i aria-hidden="true">⧉</i></button>
    <a href="https://www.linkedin.com/sharing/share-offsite/?url=${u}" target="_blank" rel="noopener"><span>LinkedIn</span><i aria-hidden="true">↗</i></a>
    <a href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener"><span>WhatsApp</span><i aria-hidden="true">↗</i></a>
    <a href="https://x.com/intent/post?text=${t}&url=${u}" target="_blank" rel="noopener"><span>X</span><i aria-hidden="true">↗</i></a>
    <a href="mailto:?subject=${encodeURIComponent(p.title + ' by Vivek Kumar')}&body=${t}%0A${u}"><span>Email</span><i aria-hidden="true">↗</i></a>`;
  const cp = $('.sh-copy', sheet);
  cp.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(url); } catch { const ta = document.createElement('textarea'); ta.value = url; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    cp.classList.add('ok'); $('span', cp).textContent = 'Link copied'; $('i', cp).textContent = '✓';
  });
  opener?.setAttribute('aria-expanded', 'false');
  opener = btn; btn.setAttribute('aria-expanded', 'true');
  sheet.hidden = false;
  placeShare();
  cp.focus();
}
// beside its button, kept on screen; opens upward when there is no room below; closes once the button leaves the screen
function placeShare() {
  const r = opener.getBoundingClientRect(), w = sheet.offsetWidth, h = sheet.offsetHeight;
  if (r.bottom < 0 || r.top > innerHeight) { closeShare(); return; }
  const x = Math.min(Math.max(12, r.right - w), innerWidth - w - 12);
  const below = r.bottom + 10 + h < innerHeight;
  sheet.style.left = x + 'px'; sheet.style.top = (below ? r.bottom + 10 : r.top - h - 10) + 'px';
  sheet.dataset.up = below ? '0' : '1';
}
