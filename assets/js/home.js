/* =====================================================================
   VIVEK KUMAR — v4 Home
   flux lines + pressure headline · work on an arc · big service names with a 3D clip inside each line
   (shared engines live in core.js)
   ===================================================================== */
import { RM, A, $, $$, cover, asset, projects, projectUrl, esc, chrome, boot, hoverVideo } from './core.js';
import { flux } from './flux.js';
import { pressure } from './pressure.js';
import { gallery } from './gallery.js';

/* Same order as Works, but the gallery is a loop: The Draft Room goes last, so a brand project (not a second UI/UX one) sits left of the first card. */
const LAST = 'draft-room', all = projects(), P = [...all.filter(p => p.id !== LAST), ...all.filter(p => p.id === LAST)], STILL = RM || !window.gsap;
chrome('home');
$('#rg-n').textContent = P.length;
$('#gg').innerHTML = P.map(p => `<a class="gc" href="${projectUrl(p.id)}" draggable="false"><span class="gc-m"><img src="${cover(p.id)}" alt="" width="${p.w}" height="${p.h}" draggable="false" loading="lazy">${p.loop ? `<video src="${asset(p.loop)}" muted loop playsinline preload="none"></video>` : ''}</span><span class="gc-x"><b>${esc(p.title)}</b><span>${esc(p.kind)}</span></span></a>`).join('');

const first = document.documentElement.classList.contains('first');
const { lenis, arrived } = boot();

/* headline: three full-width rows on wide screens, four on narrow ones */
const ROWS = all => all ? ['IDESIGNBRANDS,APPSANDMOTION.'] : innerWidth / innerHeight > 1 ? ['I DESIGN', 'BRANDS, APPS', 'AND MOTION.'] : ['I DESIGN', 'BRANDS,', 'APPS AND', 'MOTION.'];
const headline = pressure($('#tp'), ROWS, { still: STILL });

const g = gallery($('#gg'), { still: STILL });
$$('[data-g]').forEach(b => b.addEventListener('click', () => g.next(+b.dataset.g)));
$$('.gc').forEach(c => hoverVideo(c, $('video', c)));
whatIDo();

if (STILL) { $('.loader')?.remove(); flux($('#flux'), { still: true }); }
else home();
reel();

/* ---------------------------------------------------------------- what I do
   Four big lines with a small 3D clip inside each.
   With a mouse (.hov): every line is closed and opens only while it is pointed at or focused.
   On phones and touch screens: the clips open by themselves as the lines scroll in, the first line is selected and a tap selects another.
   Layout idea: David Haz's services (picked by Vivek); the 3D objects are ours (portfolio/3d/service-objects). */
function whatIDo() {
  const wd = $('#wd'), list = $('.wd-l'), bs = $$('.wd-t'), ds = $$('.wd-d > div'), vs = $$('.wd-p video');
  const mouse = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 601px)'); let cur = -2, seen = false;
  // only the open line's clip moves: one thing to look at, and four clips at once would slow the page down
  const run = () => vs.forEach((v, i) => { if (seen && i === cur && !STILL) v.play().catch(() => {}); else v.pause(); });
  const set = k => { if (k === cur) return; cur = k; bs.forEach((b, i) => { b.setAttribute('aria-expanded', i === k); ds[i].classList.toggle('on', i === k); }); run(); };
  const rest = () => set(mouse.matches ? -1 : 0);
  const mode = () => { wd.classList.toggle('hov', mouse.matches); rest(); };
  mode(); mouse.addEventListener('change', mode);
  let gone = 0;   // a short wait, so going straight from one line to the next does not close and reopen
  bs.forEach((b, k) => {
    // real pointer movement only: a line scrolling in under a resting mouse must stay closed
    b.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) { clearTimeout(gone); set(k); } });
    b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && mouse.matches) { clearTimeout(gone); gone = setTimeout(rest, 90); } });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) set(k); });
    b.addEventListener('click', () => set(k));
  });
  list.addEventListener('focusout', e => { if (mouse.matches && !list.contains(e.relatedTarget) && !list.matches(':hover')) rest(); });
  if (STILL) return;
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; run(); }, { rootMargin: '10% 0px' }).observe($('.wd-l'));
}

/* ---------------------------------------------------------------- showreel: loads only on press */
function reel() {
  const f = $('#reel .f');
  if (!f) return;
  const play = () => {
    if ($('video', f)) return;
    const v = document.createElement('video');
    v.src = A + 'video/' + (innerWidth < 900 ? 'showreel-720' : 'showreel') + '.mp4';
    v.controls = true; v.autoplay = true; v.playsInline = true; v.title = f.dataset.t;
    f.replaceChildren(v); v.focus({ preventScroll: true });
  };
  $('.play', f).addEventListener('click', play);
  $('[data-reel]')?.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();   // core.js would otherwise scroll to the section top instead
    // land with the film centred, and measure again on arrival in case the layout above moved
    const at = () => f.getBoundingClientRect().top + scrollY - Math.max(0, (innerHeight - f.offsetHeight) / 2);
    if (lenis) lenis.scrollTo(at(), { duration: 1.2, onComplete: () => { if (Math.abs(at() - scrollY) > 4) lenis.scrollTo(at(), { duration: .5 }); } });
    else f.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
    play();
  });
}

/* ---------------------------------------------------------------- home */
function home() {
  if (first) lenis.stop();

  /* first visit of the session: loader → intro. Later visits: shutters → intro */
  gsap.set('#tp', { autoAlpha: 0 });
  gsap.set('.h-r > *', { autoAlpha: 0, y: 20 });
  const reveal = () => headline.then(() => {
    flux($('#flux'));
    gsap.timeline()
      .set('#tp', { autoAlpha: 1 })
      .from('.tp-r', { y: 100, autoAlpha: 0, duration: 1, ease: 'power2.inOut', stagger: .1 }, 0)
      .to('.h-r > *', { autoAlpha: 1, y: 0, duration: 1, ease: 'out', stagger: .1 }, .7);
  });
  if (!first) { $('.loader')?.remove(); sessionStorage.setItem('vk-seen', '1'); arrived.then(reveal); }
  else {
    gsap.set('.top', { autoAlpha: 0 });
    /* intro: "Vivek Kumar" and "Portfolio" are drawn letter by letter with trim paths (CSS, see .ld); then the second line is
       wiped away the same way while the name travels into the top bar and becomes the logo.
       Way of drawing picked by Vivek from Form&Fun Studio (formandfun.co). */
    const ld = $('.loader'), svg = $('.ld', ld), word = $('.ld-m', svg), last = $$('.ld-b path', svg).at(-1);
    const drawn = new Promise(r => { last.addEventListener('animationend', r, { once: true }); setTimeout(r, 4500); });
    Promise.all([document.fonts.ready, headline, drawn]).then(() => {
      sessionStorage.setItem('vk-seen', '1');
      const a = word.getBoundingClientRect(), o = svg.getBoundingClientRect(), b = $('.lg-t').getBoundingClientRect(), k = b.width / a.width;
      gsap.timeline({ delay: .35, onStart: () => ld.classList.add('out'), onComplete: () => { document.documentElement.classList.remove('first'); lenis.start(); ScrollTrigger.refresh(); } })
        .to(svg, { x: b.left - o.left - (a.left - o.left) * k, y: b.top + b.height / 2 - o.top - (a.top - o.top + a.height / 2) * k, scale: k, transformOrigin: '0 0', duration: 1.05, ease: 'ease' }, .18)
        .to(ld, { backgroundColor: document.documentElement.classList.contains('light') ? 'rgba(255,255,255,0)' : 'rgba(10,10,11,0)', duration: .6, ease: 'power2.inOut' }, .58)
        .add(reveal, .63)
        .set('.top', { autoAlpha: 1 }).set(ld, { display: 'none' }, '<')
        .from('.status, .top-r > *', { autoAlpha: 0, duration: .5 }, '<');
    });
  }

  /* hero leaves: the headline moves slower than the page */
  gsap.to('#tp', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.from('#gg', { y: 120, autoAlpha: 0, duration: 1.4, ease: 'out', scrollTrigger: { trigger: '.gal-sec', start: 'top 75%' } });
  /* What I do: the lines rise in one by one; on touch screens the 3D clip then opens between the two words */
  $$('.wd-t').forEach(b => {
    const [l, r] = $$('span', b), p = $('.wd-p', b); p.classList.add('shut');
    gsap.timeline({ scrollTrigger: { trigger: b, start: 'top 88%' } }).from([l, r], { y: 70, autoAlpha: 0, duration: .9, ease: 'out', stagger: .07 }, 0).add(() => p.classList.remove('shut'), .2);
  });
}
