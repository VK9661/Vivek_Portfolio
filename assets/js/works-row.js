/* Works: every project in one row. Scrolling moves the row along, and a drag or swipe moves it by hand.
   The cards size themselves to the room left between the page title and the project text, so the whole
   thing fits one screen on any phone, tablet or laptop.
   Look from Motionin "Formation", row layout (https://motionin.design/gallery/formation); code written for this site. */
import { film } from './core.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function row(box, { still = false, onFront } = {}) {
  const stage = box.querySelector('.wr-s'), head = box.querySelector('.wr-h'), info = box.querySelector('.wr-i');
  const C = [...box.querySelectorAll('.fm-c')].map((el, i) => ({ el, i, slot: i, vis: 1, v: el.querySelector('video') }));
  const st = { n: C.length, user: 0 };
  let order = C.map(c => c.i), W = 0, H = 0, cw = 0, cy = 0, scroll = 0, down = false, lx = 0, moved = 0, vel = 0, idle = 1, front = -1, seen = false, last = -1;
  const go = (t, v, o = {}) => still ? gsap.set(t, v) : gsap.to(t, { duration: 1, ease: 'power3.inOut', overwrite: 'auto', ...v, ...o });
  const size = () => {
    W = stage.clientWidth; H = stage.clientHeight;
    const top = head.offsetTop + head.offsetHeight, room = H - top - info.offsetHeight - parseFloat(getComputedStyle(info).bottom), ch = Math.min(room - Math.min(56, room * .14), W * (W < 760 ? .78 : W < H ? .66 : .46) / 1.28);
    cw = Math.max(120, ch * 1.28); cy = top + room / 2; stage.style.setProperty('--cw', cw.toFixed(1) + 'px');
  };
  /* scroll runs from the first project to the last, never past it */
  const measure = () => { const b = box.getBoundingClientRect(), len = b.height - H; scroll = len > 4 ? clamp(-b.top / len, 0, 1) : 0; };
  const total = () => scroll * (st.n - 1) + st.user;
  const wrap = d => { const n = Math.max(1, st.n); return ((d + n / 2) % n + n) % n - n / 2; };
  const render = () => {
    const pos = total(); let best = order[0], bd = 1e9;
    C.forEach(c => {
      const d = wrap(c.slot - pos), a = Math.abs(d), e = clamp(d, -1, 1), x = Math.sign(d) * (Math.min(a, 1) * cw * .92 + Math.max(a - 1, 0) * cw * .46), o = clamp(st.n / 2 - a + .2, 0, 1) * c.vis, s = c.el.style;
      if (o < .01 || Math.abs(x) > W / 2 + cw) s.visibility = 'hidden';
      else {
        s.visibility = 'visible'; s.opacity = o.toFixed(3); s.zIndex = Math.round(100 - a * 6); s.setProperty('--dim', clamp(a * .22, 0, .62).toFixed(3));
        s.transform = `translate3d(${(x - cw / 2).toFixed(1)}px,${(cy - cw / 2.56).toFixed(1)}px,${(-Math.min(a, 1) * 240).toFixed(1)}px) rotateY(${(-e * 42).toFixed(2)}deg) scale(${(.6 + .4 * c.vis).toFixed(3)})`;
      }
      if (c.vis > .5 && a < bd) { bd = a; best = c.i; }
    });
    if (best !== front) { front = best; C.forEach(c => { const on = c.i === best; c.el.classList.toggle('on', on); on ? c.el.setAttribute('data-cursor', 'View') : c.el.removeAttribute('data-cursor'); }); onFront?.(best, order.indexOf(best) + 1, order.length); films(); }
  };
  /* the front card shows its cover first; when the row has rested a moment its film wipes in, plays once, and the cover returns */
  let wait = 0;
  const films = () => {
    clearTimeout(wait); C.forEach(c => { if (c.i !== front || !seen) film(c.v, false); });
    const f = C[front]; if (f?.v && seen && !still) wait = setTimeout(() => { if (idle > .3 && !down) film(f.v, true); else films(); }, 1100);
  };
  C.forEach(c => c.v?.addEventListener('ended', () => { film(c.v, false); if (c.i === front) wait = setTimeout(films, 2600); }));
  const turn = i => { const d = wrap(C[i].slot - total()); vel = 0; idle = 0; go(st, { user: st.user + d }, { duration: .8, ease: 'power3.out', onUpdate: () => { idle = 0; } }); if (still) render(); };

  size(); measure(); render();
  const fit = () => { size(); measure(); render(); };
  new ResizeObserver(fit).observe(stage); new ResizeObserver(fit).observe(head); document.fonts.ready.then(fit);
  stage.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button,.btn')) return; down = true; moved = 0; lx = e.clientX; vel = 0; gsap.killTweensOf(st, 'user'); });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx); const k = 1 / (cw * .92); st.user -= dx * k; vel = -dx * k; idle = 0; if (moved > 6) stage.classList.add('drag'); if (still) render(); });
  const up = () => { if (!down) return; down = false; stage.classList.remove('drag'); if (still) { st.user += Math.round(total()) - total(); render(); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  C.forEach(c => {
    c.el.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); return; } if (c.i !== front) { e.preventDefault(); e.stopPropagation(); turn(c.i); } });
    c.el.addEventListener('focus', () => { if (c.el.matches(':focus-visible') && c.i !== front) turn(c.i); });
  });
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; films(); }).observe(stage);

  const api = {
    next: d => { const k = order.indexOf(front); turn(order[(k + d + order.length) % order.length]); },
    /* filter: hidden cards shrink away, the rest close the gap and the first one comes to the front */
    show(ids) {
      order = ids; const n = Math.max(1, order.length);
      C.forEach(c => { const k = order.indexOf(c.i); go(c, { vis: k < 0 ? 0 : 1, ...(k < 0 ? {} : { slot: k }) }, { delay: Math.max(0, k) * .02 }); });
      go(st, { n, user: -scroll * (n - 1) }, { onUpdate: () => { idle = 0; } });
      if (still) render(); if (front > -1) onFront?.(front, order.indexOf(front) + 1, order.length);
    }
  };
  if (still) { addEventListener('scroll', () => { measure(); render(); }, { passive: true }); return api; }
  gsap.ticker.add((t, ms) => {
    if (!seen) return;
    const dt = Math.min(ms / 1000, .05), s0 = scroll; measure();
    if (Math.abs(scroll - s0) > .00002) idle = 0; else idle += dt;
    if (!down && Math.abs(vel) > .0004) { st.user += vel; vel *= Math.exp(-dt / .2); idle = 0; }
    if (!down && idle > .14) { const r = Math.round(total()) - total(); if (Math.abs(r) > .0005) st.user += r * (1 - Math.exp(-dt / .16)); }
    render();
  });
  return api;
}

/* Gooey Nav: the light pill stretches to the chosen filter and throws off drops that melt back into it.
   Idea from React Bits "Gooey Nav" (https://reactbits.dev/components/gooey-nav), written new with an SVG filter. */
export function gooey(nav, { still = false } = {}) {
  nav.insertAdjacentHTML('afterbegin', '<span class="goo" aria-hidden="true"><i class="goo-p"></i></span>');
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="goo" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b"/><feColorMatrix in="b" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9"/></filter></svg>');
  const goo = nav.querySelector('.goo'), pill = nav.querySelector('.goo-p'), e = { l: 0, r: 0 };
  let cur = null;
  const draw = () => { pill.style.transform = `translateX(${e.l}px)`; pill.style.width = e.r - e.l + 'px'; };
  const to = (b, anim) => {
    const l = b.offsetLeft, r = l + b.offsetWidth, dir = l > e.l ? 1 : -1, x0 = (e.l + e.r) / 2, x1 = (l + r) / 2; cur = b;
    gsap.killTweensOf(e);
    if (!anim || still) { e.l = l; e.r = r; draw(); return; }
    gsap.to(e, { [dir > 0 ? 'r' : 'l']: dir > 0 ? r : l, duration: .45, ease: 'power3.out', onUpdate: draw });
    gsap.to(e, { [dir > 0 ? 'l' : 'r']: dir > 0 ? l : r, duration: .7, ease: 'power3.inOut', onUpdate: draw });
    for (let i = 0; i < 9; i++) {
      const d = document.createElement('i'); d.className = 'goo-d'; goo.append(d);
      const a = Math.random() * 6.283, far = 26 + Math.random() * 26;
      gsap.timeline({ onComplete: () => d.remove() })
        .set(d, { x: x0, y: 0, scale: .5 + Math.random() * .6 })
        .to(d, { x: x1 + Math.cos(a) * far * 1.5, y: Math.sin(a) * far * .62, duration: .42 + Math.random() * .16, ease: 'power2.out', delay: i * .012 })
        .to(d, { x: x1, y: 0, scale: 0, duration: .5, ease: 'power2.in' });
    }
  };
  new ResizeObserver(() => cur && to(cur, false)).observe(nav);
  document.fonts.ready.then(() => cur && to(cur, false));
  return to;
}
