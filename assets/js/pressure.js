/* Text Pressure: letters swell near the pointer. Idea from React Bits "Text Pressure"
   (https://reactbits.dev/text-animations/text-pressure), written new here so that every row
   always fills exactly the same width: when one letter widens, the others give way.
   Font: Anybody (SIL OFL), variable width 50-150 and weight 100-900. */
const WD = [50, 75, 100, 125, 150], WG = [400, 900], GAP = .2;
const mix = (a, b, k) => a + (b - a) * k;

export async function pressure(el, rows, { still = false } = {}) {
  const FONT = 'Anybody';
  try { await document.fonts.load(`900 40px ${FONT}`); } catch {}
  if (!document.fonts.check(`900 40px ${FONT}`) || ![...document.fonts].some(f => f.family.replace(/"/g, '') === FONT && f.status === 'loaded')) { el.classList.add('plain'); el.innerHTML = rows().map(r => `<span class="tp-r">${r}</span>`).join(''); return; }

  /* one measurement of every letter at ten settings; everything after this is arithmetic */
  const T = {}, set = [...new Set(rows(true).join('').replace(/ /g, ''))], box = document.createElement('div');
  box.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:400 100px ${FONT}`;
  const jobs = [];
  set.forEach(c => WG.forEach((g, gi) => WD.forEach((w, wi) => { const s = document.createElement('span'); s.textContent = c; s.style.cssText = `display:inline-block;font-variation-settings:"wdth" ${w},"wght" ${g}`; box.append(s); jobs.push([c, gi, wi, s]); })));
  document.body.append(box);
  jobs.forEach(([c, g, w, s]) => { ((T[c] ??= [[], []])[g])[w] = s.getBoundingClientRect().width / 100; });
  box.remove();
  const adv = (c, w, g) => { const i = Math.min(3, Math.max(0, Math.floor((w - 50) / 25))), k = (w - WD[i]) / 25, t = T[c]; return mix(mix(t[0][i], t[0][i + 1], k), mix(t[1][i], t[1][i + 1], k), (g - 400) / 500); };

  let L = [], W = 0, fs = 0, key = '';
  const build = () => {
    const R = rows(); key = R.join('|');
    el.innerHTML = R.map(r => `<span class="tp-r">${[...r].map(c => c === ' ' ? '<i class="sp"></i>' : `<b${c === ',' ? ' class="cm"' : ''}>${c}</b>`).join('')}</span>`).join('');
    L = [...el.children].map((row, i) => ({ row, sp: (R[i].match(/ /g) || []).length, ch: [...row.querySelectorAll('b')].map(b => ({ b, c: b.textContent, p: 0, x: 0, v: '' })) }));
  };
  const size = () => {
    if (rows().join('|') !== key) build();
    const cs = getComputedStyle(el); W = el.clientWidth; const H = el.clientHeight, gap = parseFloat(cs.rowGap) || 0;
    fs = (H - gap * (L.length - 1)) / L.length / .76;
    /* never taller than the narrowest letters can fill */
    L.forEach(r => { fs = Math.min(fs, W / (r.ch.reduce((s, o) => s + adv(o.c, 58, 700), 0) + r.sp * GAP)); });
    el.style.setProperty('--fs', fs.toFixed(1) + 'px');
  };
  const ms = { x: -9999, y: -9999, tx: 0, ty: 0, on: 0, seen: false }; let clock = 0, seen = true;
  const set1 = () => {
    const r0 = el.getBoundingClientRect(), rad = Math.max(r0.width * .3, 160), rh = r0.height / L.length;
    L.forEach((r, i) => {
      const cy = r0.top + rh * (i + .5); let x = 0;
      r.ch.forEach(o => {
        const cx = r0.left + o.x, d = Math.hypot(ms.x - cx, (ms.y - cy) * 1.25), near = Math.max(0, 1 - d / rad);
        const c = .5 + .5 * Math.cos(6.2832 * (o.x / r0.width * .9 - clock / 5 + i * .22)), idle = still ? .35 : c * c * .8;
        o.p = mix(idle, near * near * (3 - 2 * near), ms.on);
      });
      const want = W / fs - r.sp * GAP, g = o => 560 + 340 * o.p, wd = (o, b) => Math.min(150, Math.max(50, b + o.p * 62));
      let lo = -20, hi = 150; for (let n = 0; n < 12; n++) { const b = (lo + hi) / 2; r.ch.reduce((s, o) => s + adv(o.c, wd(o, b), g(o)), 0) < want ? lo = b : hi = b; }
      r.ch.forEach(o => {
        const w = wd(o, lo), a = adv(o.c, w, g(o)) * fs; o.x = x + a / 2; x += a;
        const v = `"wdth" ${Math.round(w)},"wght" ${Math.round(g(o) / 20) * 20}`; if (v !== o.v) { o.v = v; o.b.style.fontVariationSettings = v; }
      });
    });
  };
  build(); size(); set1();
  new ResizeObserver(() => { size(); set1(); }).observe(el);
  if (still) return;
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }).observe(el);
  const at = e => { ms.tx = e.clientX; ms.ty = e.clientY; if (!ms.seen) { ms.x = ms.tx; ms.y = ms.ty; } ms.seen = true; };
  addEventListener('pointermove', at, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') ms.seen = false; });
  addEventListener('pointercancel', () => { ms.seen = false; });
  document.documentElement.addEventListener('pointerleave', () => { ms.seen = false; });
  let last = 0;
  const tick = now => {
    const dt = Math.min((now - last) / 1000, .05); last = now; requestAnimationFrame(tick);
    if (!seen) return;
    const r = el.getBoundingClientRect(), inside = ms.seen && ms.ty > r.top - 60 && ms.ty < r.bottom + 60;
    const f = 1 - Math.exp(-dt / .12); ms.x += (ms.tx - ms.x) * f; ms.y += (ms.ty - ms.y) * f;
    ms.on += ((inside ? 1 : 0) - ms.on) * (1 - Math.exp(-dt / .35)); clock += dt;
    set1();
  };
  requestAnimationFrame(tick);
}
