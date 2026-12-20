/* Circular Gallery: project cards on one big arc. Drag, scroll or use the arrows.
   Idea from React Bits "Circular Gallery" (https://reactbits.dev/components/circular-gallery);
   written new here with real links and pictures instead of a WebGL canvas. */
export function gallery(box, { still = false, onFront } = {}) {
  const cards = [...box.querySelectorAll('.gc')], n = cards.length;
  let step = 0, R = 1, pos = 0, vel = 0, target = null, down = false, lx = 0, moved = 0, hover = false, seen = true, ly = scrollY, front = -1, last = 0;
  const size = () => { const w = cards[0].offsetWidth; R = Math.max(innerWidth * 2.3, 1900); step = w + cards[0].offsetHeight * w / R * 1.15 + Math.min(26, innerWidth * .03); };
  const wrap = (d, t) => ((d + t / 2) % t + t) % t - t / 2;
  const place = () => {
    const T = step * n; let best = 0, bd = 1e9;
    cards.forEach((c, i) => {
      const d = wrap(i * step - pos, T), a = Math.max(-1.2, Math.min(1.2, d / R)), off = Math.abs(d) > innerWidth / 2 + step;
      c.style.visibility = off ? 'hidden' : 'visible';
      if (!off) c.style.transform = `translate3d(${(Math.sin(a) * R).toFixed(2)}px,${((1 - Math.cos(a)) * R).toFixed(2)}px,0) rotate(${(a * 57.2958).toFixed(3)}deg)`;
      if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
    });
    if (best !== front) { front = best; cards.forEach((c, i) => c.classList.toggle('on', i === best)); onFront?.(best); }
  };
  const go = i => { target = pos + wrap(i * step - pos, step * n); vel = 0; };
  size(); place(); addEventListener('resize', () => { const k = pos / step; size(); pos = k * step; place(); });
  box.addEventListener('pointerdown', e => { if (e.button) return; down = true; moved = 0; lx = e.clientX; vel = 0; target = null; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx); pos -= dx; vel = vel * .6 - dx * 60 * .4; if (moved > 6) box.classList.add('drag'); if (still) place(); });
  const up = () => { if (!down) return; down = false; box.classList.remove('drag'); if (still) { go(front); pos = target; target = null; place(); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  box.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  box.addEventListener('pointerover', e => { hover = !!e.target.closest('.gc'); }); box.addEventListener('pointerleave', () => { hover = false; });
  cards.forEach((c, i) => c.addEventListener('focus', () => { if (!c.matches(':focus-visible')) return; go(i); if (still) { pos = target; target = null; place(); } }));
  const api = { go: i => { go(((i % n) + n) % n); if (still) { pos = target; target = null; place(); } }, next: d => api.go(front + d) };
  if (still) return api;
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }).observe(box);
  const tick = now => {
    const dt = Math.min((now - last) / 1000, .05); last = now; requestAnimationFrame(tick);
    const dy = scrollY - ly; ly = scrollY; if (!seen) return;
    if (target !== null) { pos += (target - pos) * (1 - Math.exp(-dt / .16)); if (Math.abs(target - pos) < .3 && !hover) target = null; }
    else if (!down) { vel *= Math.exp(-dt / .45); pos += vel * dt + dy * .45 + (hover ? 0 : 26 * dt); }
    place();
  };
  requestAnimationFrame(tick);
  return api;
}
