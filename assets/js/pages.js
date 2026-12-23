/* =====================================================================
   VIVEK KUMAR — v4 inner pages: works, project, about, services, contact
   Each page builds its DOM first, then boot() wires the shared motion.
   ===================================================================== */
import { RM, FINE, A, $, $$, cover, asset, projects, projectUrl, pad, esc, CATS, CONTACT, chrome, boot, film, share, stage } from './core.js';
import { gooey } from './works-row.js';

const page = document.body.dataset.page, P = projects();
const ANIM = () => !RM && window.gsap;
const lines = t => t.split(' ').map(w => `<span class="ln"><span>${esc(w)}</span></span>`).join(' ');

const build = { works: buildWorks, project: buildProject, about: buildAbout, services: buildServices, contact: buildContact }[page];
chrome(page === 'project' ? 'works' : page);
const after = build ? build() : null;
const ctx = boot();
if (after) after(ctx);

/* =====================================================================
   WORKS
   ===================================================================== */
/* A title, the filters and the covers in two columns. Each cover opens softly once as it scrolls into view; nothing is pinned. */
function buildWorks() {
  const list = $('.ws-l'), chips = $('#chips'), move = ANIM();
  const count = c => c === 'all' ? P.length : P.filter(p => p.cats.includes(c)).length;
  chips.innerHTML = [['all', 'All'], ...Object.entries(CATS)].map(([k, t]) => `<button type="button" class="chip" data-c="${k}" aria-pressed="${k === 'all'}">${t}<sup>${count(k)}</sup></button>`).join('');
  const card = (p, n) => `<a href="${projectUrl(p.id)}" data-cursor="View"><span class="ws-m"><span><img src="${cover(p.id)}" alt="" width="${p.w}" height="${p.h}" loading="${n < 4 ? 'eager' : 'lazy'}">${p.loop ? `<video src="${asset(p.loop)}" muted loop playsinline preload="none"></video>` : ''}</span></span><span class="ws-t"><h2>${esc(p.title)}</h2><span>${esc(p.kind)}</span></span></a>`;

  /* the picture opens from its lower edge upwards while it settles from slightly larger to its real size */
  const open = a => { gsap.timeline({ defaults: { ease: 'expo.out' } })
    .to($('.ws-m', a), { clipPath: 'inset(0% 0% 0% 0% round 0px)', y: 0, duration: 1.5, clearProps: 'clipPath,transform,willChange' }, 0)
    .to($('.ws-m>span', a), { scale: 1, duration: 1.8, clearProps: 'transform,willChange' }, 0)
    .to($('.ws-t', a), { y: 0, autoAlpha: 1, duration: 1.1, clearProps: 'transform,opacity,visibility' }, .25); };
  const eye = move && new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, n) => { eye.unobserve(e.target); const im = $('img', e.target); im.loading = 'eager';
    Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 1200))]).then(() => gsap.delayedCall(n * .12, open, [e.target])); }), { rootMargin: '0px 0px -8% 0px' });
  /* films: under the mouse on a laptop, in the middle of the screen on a phone */
  const mid = FINE || RM ? null : new IntersectionObserver(es => es.forEach(e => film($('video', e.target), e.isIntersecting)), { rootMargin: '-40% 0px -40% 0px' });
  const fill = c => {
    if (eye) eye.disconnect(); mid?.disconnect();
    list.innerHTML = P.filter(p => c === 'all' || p.cats.includes(c)).map(card).join('');
    $$('a', list).forEach(a => { const v = $('video', a);
      if (v) { if (FINE) { a.addEventListener('pointerenter', () => film(v, true)); a.addEventListener('pointerleave', () => film(v, false)); } else mid?.observe(a); }
      if (move) { gsap.set($('.ws-m', a), { clipPath: 'inset(100% 0% 0% 0% round 0px)', y: 60, willChange: 'transform,clip-path' }); gsap.set($('.ws-m>span', a), { scale: 1.18, willChange: 'transform' }); gsap.set($('.ws-t', a), { y: 24, autoAlpha: 0 }); } });
    window.ScrollTrigger?.refresh();
  };
  const watch = () => eye && $$('a', list).forEach(a => eye.observe(a));
  const q = new URLSearchParams(location.search).get('cat'), first = Object.keys(CATS).includes(q) ? q : 'all';
  fill(first);

  return ctx => {
    const goo = window.gsap ? gooey(chips, { still: RM }) : () => {};
    const mark = (c, anim) => {
      $$('.chip', chips).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c));
      const on = $(`.chip[data-c="${c}"]`, chips); goo(on, anim);
      if (chips.scrollWidth > chips.clientWidth) chips.scrollTo({ left: on.offsetLeft - (chips.clientWidth - on.offsetWidth) / 2, behavior: anim && !RM ? 'smooth' : 'auto' });
    };
    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
      const c = b.dataset.c, u = new URL(location); mark(c, true);
      c === 'all' ? u.searchParams.delete('cat') : u.searchParams.set('cat', c); history.replaceState(null, '', u);
      if (!move) return fill(c);
      gsap.to(list, { autoAlpha: 0, duration: .25, ease: 'power1.out', overwrite: true, onComplete: () => { fill(c); gsap.set(list, { autoAlpha: 1 }); watch(); } });
    });
    mark(first, false);
    if (!move) return;
    gsap.set('.ws-h h1 span', { yPercent: 105 }); gsap.set(chips, { autoAlpha: 0 });
    ctx.arrived.then(() => { gsap.to('.ws-h h1 span', { yPercent: 0, duration: 1.2, ease: 'expo.out' }); gsap.to(chips, { autoAlpha: 1, duration: .8, delay: .3 }); gsap.delayedCall(.25, watch); });
  };
}

/* =====================================================================
   PROJECT (project.html?id=…)
   ===================================================================== */
function buildProject() {
  const id = document.body.dataset.id || new URLSearchParams(location.search).get('id'), i = P.findIndex(p => p.id === id), p = P[i], root = $('#pj');
  if (!p) {
    document.title = 'Project not found | Vivek Kumar';
    root.innerHTML = `<section class="nf"><p class="mono label">Not found</p><h1 class="h-sec" style="margin:20px 0 34px">That project isn’t here.</h1><a class="btn" href="works.html"><span class="r" data-r="See all works">See all works</span><i class="arr">↗</i></a></section>`;
    return null;
  }
  document.title = `${p.title}: ${p.kind} | Vivek Kumar`;
  $('meta[name="description"]').content = p.seo || p.summary;
  const nx = P[(i + 1) % P.length];
  const num = s => `<span>${s}</span>`;
  const isV = it => it[2] > it[1];
  const st = stage(p.id);
  const vids = p.video ? p.video.items : [];

  root.innerHTML = `
  <header class="ph${st.em > 6.5 ? ' long' : ''}" style="--t:${st.t};--ink:${st.ink};--t2:${st.light ? '#FF8A66' : '#fff'};--i2:#0A0A0B;--em:${st.em};--ew:${st.ew};--ar:${(p.w / p.h).toFixed(3)}">
    <h1 class="pj-title pg-title">${lines(p.title)}</h1>
    <div class="pj-media"><img src="${cover(p.id)}" alt="${esc(p.title)} cover" width="${p.w}" height="${p.h}" fetchpriority="high">${p.loop && !RM ? `<video src="${asset(p.loop)}" muted loop playsinline preload="none"></video>` : ''}</div>
    <div class="ph-a"><a class="back" href="works.html"><i>←</i>All works</a><p class="ph-l">${esc(p.summary)}</p></div>
    <div class="ph-b">
      <p class="ph-k">${esc(p.kind)} · ${p.year}</p>
      <div class="cta-row">${vids.length ? `<a class="btn ghost" href="#film"><span class="r" data-r="Watch the ${esc(p.video.label)}">Watch the ${esc(p.video.label)}</span><i class="arr">▶</i></a>` : ''}${p.behance ? `<a class="btn" href="${p.behance}" target="_blank" rel="noopener"><span class="r" data-r="Full project">Full project</span><i class="arr">↗</i><span class="sr"> on Behance (opens in a new tab)</span></a>` : ''}</div>
    </div>
  </header>

  <section class="sec" aria-labelledby="f-h">
    <h2 id="f-h" class="sr">Project facts</h2>
    <dl class="facts" data-up=":scope > div">${p.facts.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="sec-grid" style="margin-top:14vh"><p class="mono label">About the project</p><p class="about-p" data-fill>${esc(p.about)}</p></div>
  </section>

  <section class="sec" style="padding-top:0" aria-label="Write-up">
    <div class="wu">${p.writeup.map((w, k) => `
      <div class="wu-i"><h3>${num(pad(k + 1))}${esc(w.h)}</h3><div class="wu-b" data-up=":scope > *">
        ${(w.p || []).map(t => `<p>${esc(t)}</p>`).join('')}
        ${w.list ? `<ul>${w.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        ${(w.quotes || []).map(t => `<blockquote>${esc(t)}</blockquote>`).join('')}
      </div></div>`).join('')}
    </div>
  </section>

  ${vids.length ? `<section class="sec" id="film" style="padding-top:0" aria-labelledby="v-h">
    <div class="sec-grid" style="margin-bottom:6vh"><p class="mono label">Watch</p><h2 id="v-h" class="h-sec split">The ${esc(p.video.label)}</h2></div>
    <div class="film${vids.some(isV) ? ' v' : ''}" style="margin:0">${vids.map(it => `
      <div class="f" style="--ar:${it[1]}/${it[2]}" data-host="${p.video.host || 'vimeo'}" data-id="${esc(it[0])}" data-t="${esc(it[3])}">
        <img src="${A}img/video/${esc(it[0])}.webp" alt="" loading="lazy">
        <button class="play" type="button" aria-label="Play ${esc(it[3])}" data-mag=".25"><span>Play</span></button>
        <p class="f-cap mono">${esc(it[3])}</p>
      </div>`).join('')}
    </div>
  </section>` : ''}

  <section class="sec" style="padding-top:${vids.length ? 0 : '0'}" aria-labelledby="r-h">
    <div class="sec-grid"><p class="mono label">My role</p><div><h2 id="r-h" class="sr">My role</h2><div class="roles" data-up=":scope > span">${p.role.map(r => `<span>${esc(r)}</span>`).join('')}</div></div></div>
    <div class="sec-grid" style="margin-top:14vh"><p class="mono label">Design process</p><h2 class="h-sec split">${p.process.length} steps from start to finish</h2></div>
    <div class="steps" id="steps"><i class="bar"></i>${p.process.map(([n, d], k) => `<div class="step"><span class="mono">${pad(k + 1)}</span><b>${esc(n)}</b><p>${esc(d)}</p></div>`).join('')}</div>
  </section>

  <section class="sec" aria-labelledby="o-h" style="background:var(--veil);border-block:1px solid var(--line)">
    <div class="sec-grid"><p class="mono label">Outcome</p><div><h2 id="o-h" class="h-sec split">What came out of it</h2><p class="oc-note">${esc(p.outcome.note)}</p></div></div>
    <div class="oc" data-up=":scope > div">
      <div><h3>What I delivered</h3><ul>${p.outcome.delivered.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
      <div><h3>How I’d measure success</h3><ul>${p.outcome.measure.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
      <div><h3>What it shows</h3><ul>${p.outcome.shows.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
    </div>
  </section>

  ${p.gallery && p.gallery.length ? `<section class="sec" id="gallery" aria-labelledby="g-h">
    <div class="sec-grid" style="margin-bottom:10vh"><p class="mono label">Gallery</p><h2 id="g-h" class="h-sec split">Key boards</h2></div>
    <div class="gal" style="padding:0">${p.gallery.map(([src, w, h, cap], k) => `<figure><div class="g-img" data-wipe><img src="${asset(src)}" alt="${esc(cap)}" width="${w}" height="${h}" loading="lazy"></div><figcaption><span class="mono">${pad(k + 1)} / ${pad(p.gallery.length)}</span><span class="mono" style="color:var(--fg)">${esc(cap)}</span></figcaption></figure>`).join('')}</div>
  </section>` : ''}

  <section class="sec" style="padding-top:${p.gallery && p.gallery.length ? '4vh' : '16vh'}" aria-labelledby="b-h">
    <div class="sec-grid"><p class="mono label">Full presentation</p><div>
      <h2 id="b-h" class="h-sec split">See every frame on Behance</h2>
      <div class="cta-row"><a class="btn" href="${p.behance}" target="_blank" rel="noopener"><span class="r" data-r="Open on Behance">Open on Behance</span><i class="arr">↗</i></a><a class="btn ghost" href="works.html"><span class="r" data-r="All works">All works</span><i class="arr">↗</i></a></div>
      ${p.credits ? `<p class="credits" style="margin-top:6vh">${esc(p.credits)}</p>` : ''}
    </div></div>
  </section>

  <nav class="pj-dock" aria-label="Project actions">
    <span class="mono pj-dock-t">${esc(p.title)}</span>
    ${p.behance ? `<a class="d-btn" href="${p.behance}" target="_blank" rel="noopener">View full project<i aria-hidden="true">↗</i></a>` : ''}
    <button type="button" class="d-btn ghost" data-share aria-haspopup="dialog" aria-expanded="false">Share<i aria-hidden="true">⤴</i></button>
  </nav>
  <a class="next" href="${projectUrl(nx.id)}" data-cursor="Next">
    <p class="mono"><span>Next project</span><span>${pad((i + 1) % P.length + 1)} / ${pad(P.length)}</span></p>
    <p class="next-t">${esc(nx.title)}<i>→</i></p>
    <p class="mono" style="margin-top:14px;justify-content:flex-start">${esc(nx.kind)} · ${nx.year}</p>
    <span class="next-img"><img src="${cover(nx.id)}" alt="" loading="lazy"></span>
  </a>`;

  /* action dock: rises once the cover is passed, steps aside for the next-project band */
  const dock = $('.pj-dock');
  $('[data-share]', dock).addEventListener('click', e => share(p, e.currentTarget));
  const dockState = () => {
    const cv = $('.ph').getBoundingClientRect(), nxr = $('.next').getBoundingClientRect();
    dock.classList.toggle('on', cv.bottom < innerHeight * .45 && nxr.top > innerHeight * .8);
  };
  addEventListener('scroll', dockState, { passive: true }); dockState();

  /* films load only on press */
  $$('.film .f').forEach(f => $('.play', f).addEventListener('click', () => {
    const host = f.dataset.host, vid = f.dataset.id;
    let el;
    if (host === 'file') { el = document.createElement('video'); el.src = A + 'video/' + vid + '.mp4'; el.controls = true; el.autoplay = true; el.playsInline = true; }
    else { el = document.createElement('iframe'); el.src = host === 'youtube' ? 'https://www.youtube-nocookie.com/embed/' + vid + '?autoplay=1&rel=0' : 'https://player.vimeo.com/video/' + vid + '?autoplay=1&dnt=1&title=0&byline=0&portrait=0'; el.allow = 'autoplay; fullscreen; picture-in-picture'; el.allowFullscreen = true; el.title = f.dataset.t; }
    f.replaceChildren(el);
  }));

  return () => {
    ctx.lenis?.on('scroll', dockState);
    if (!ANIM()) return;
    const cv = $('.pj-media');
    if ($('video', cv)) ScrollTrigger.create({ trigger: cv, start: 'top bottom', end: 'bottom top', onToggle: t => { clearTimeout(cv._w); if (t.isActive) cv._w = setTimeout(() => film($('video', cv), true), 2600); else film($('video', cv), false); } });
    const side = $$('.ph .back, .ph-l, .ph-k, .ph .cta-row');
    // opened from its picture (core.js, travel): the picture is already in its place, so only the words arrive
    const here = ctx.carried;
    gsap.set(side, { autoAlpha: 0 }); if (!here) gsap.set(cv, { y: () => innerHeight * .7 });
    ctx.arrived.then(() => (here ? gsap.timeline() : gsap.timeline()
      .to(cv, { y: 0, duration: 1.25, ease: 'out' }, .12)
      .fromTo($('img', cv), { scale: 1.18 }, { scale: 1, duration: 1.5, ease: 'out' }, .12))
      .fromTo(side, { y: 26 }, { y: 0, autoAlpha: 1, duration: .9, ease: 'out', stagger: .06 }, here ? .15 : .5)
      .add(() => gsap.to('.pj-title', { y: () => innerHeight * .16, ease: 'none', scrollTrigger: { trigger: '.ph', start: 'top top', end: 'bottom top', scrub: true } })));
    const steps = $$('.step'), bar = $('#steps .bar');
    ScrollTrigger.create({ trigger: '#steps', start: 'top 75%', end: 'bottom 45%', scrub: true,
      onUpdate: s => { gsap.set(bar, { scaleX: s.progress }); steps.forEach((st, k) => st.classList.toggle('lit', s.progress >= k / Math.max(1, steps.length - 1) - .01)); } });
    gsap.from(steps, { y: 30, autoAlpha: 0, duration: 1, ease: 'out', stagger: .08, scrollTrigger: { trigger: '#steps', start: 'top 85%' } });
    gsap.from('.film .f', { y: 60, autoAlpha: 0, duration: 1.2, ease: 'out', stagger: .08, scrollTrigger: { trigger: '.film', start: 'top 85%' } });
    gsap.from('.next-t', { yPercent: 40, autoAlpha: 0, duration: 1.3, ease: 'out', scrollTrigger: { trigger: '.next', start: 'top 85%' } });
  };
}

/* =====================================================================
   ABOUT
   ===================================================================== */
function buildAbout() {
  const fill = (el, items) => { const one = items.map(t => `<span>${t}</span><i></i>`).join(''); el.innerHTML = `<div aria-hidden="true" style="display:contents">${one.repeat(4)}</div>`; };
  const rows = $$('.tl-row');
  fill(rows[0], ['Figma', 'Canva', 'Photoshop', 'Illustrator', 'After Effects', 'Premiere Pro', 'CapCut']);
  fill(rows[1], ['Claude AI', 'ChatGPT', 'Gemini', 'NotebookLM', 'Google Flow', 'Midjourney', 'Stitch', 'Lovable']);
  return () => {
    if (!ANIM()) return;
    // a set on-screen speed: 8.66% of the screen width per second, whatever the font's width
    const pxS = innerWidth * .0866;
    rows.forEach(r => {
      const d = +r.dataset.dir;
      const loop = gsap.fromTo(r, { xPercent: d < 0 ? 0 : -50 }, { xPercent: d < 0 ? -50 : 0, duration: r.scrollWidth / 2 / pxS, ease: 'none', repeat: -1 });
      ScrollTrigger.create({ trigger: '.tools', start: 'top bottom', end: 'bottom top', onUpdate: s => { const v = Math.abs(s.getVelocity()); gsap.to(loop, { timeScale: 1 + Math.min(v / 300, 5), duration: .2, overwrite: true }); gsap.to(loop, { timeScale: 1, duration: 1.4, delay: .25 }); } });
    });
    /* the photo's sheet tilts toward the pointer while it is over the photo; on touch screens it sways slowly by itself */
    const me = $('.me'), sheet = $('.me-w'), ph = $('.me-p');
    gsap.set(sheet, { scale: 1.045 });
    if (FINE) {
      const rx = gsap.quickTo(sheet, 'rotationX', { duration: .9, ease: 'power3.out' }), ry = gsap.quickTo(sheet, 'rotationY', { duration: .9, ease: 'power3.out' }), up = gsap.quickTo(sheet, 'z', { duration: .9, ease: 'power3.out' }), flat = () => { rx(0); ry(0); up(0); };
      me.addEventListener('pointermove', e => { const m = me.getBoundingClientRect(), w = ph.offsetWidth, h = ph.offsetHeight, x = (e.clientX - (m.right - w)) / w, y = (e.clientY - (m.bottom - h)) / h; if (x < -.04) { flat(); return; } const a = gsap.utils.clamp(-.5, .5, x - .5), b = gsap.utils.clamp(-.5, .5, y - .5); ry(a * 14); rx(b * -9); up(Math.min(1, Math.abs(a) + Math.abs(b)) * 105); });   // it lifts as it tilts, so its edges never show
      me.addEventListener('pointerleave', flat);
    } else {
      const sway = gsap.timeline({ repeat: -1, yoyo: true, paused: true, defaults: { duration: 3.6, ease: 'sine.inOut' } }).fromTo(sheet, { rotationY: -3, rotationX: 1, z: 34 }, { rotationY: 3, rotationX: -1.6, z: 34 });
      ScrollTrigger.create({ trigger: me, start: 'top bottom', end: 'bottom top', onToggle: t => t.isActive ? sway.play() : sway.pause() });
    }
    gsap.set('.me-l, .me .cta-row', { autoAlpha: 0 });
    ctx.arrived.then(() => gsap.timeline().from('.me-p', { yPercent: 9, duration: 1.5, ease: 'out' }, 0).fromTo('.me-l, .me .cta-row', { y: 26 }, { y: 0, autoAlpha: 1, duration: 1, ease: 'out', stagger: .1 }, .5));
    gsap.from('.xp-h h3', { yPercent: 30, autoAlpha: 0, duration: 1.2, ease: 'out', scrollTrigger: { trigger: '.xp', start: 'top 85%' } });
  };
}

/* =====================================================================
   SERVICES
   ===================================================================== */
function buildServices() {
  const SV = [
    ['Website design', 'Landing pages and web products that are easy to read and act on, from the first sketch to a Figma file ready for handoff.', ['Wireframes and user flows', 'High-fidelity prototyping', 'Design systems', 'Usability testing'], 'ux'],
    ['Mobile app design', 'Mobile flows designed for one-thumb use, with research behind each screen.', ['User research and interviews', 'Information architecture', 'Interaction patterns', 'Interactive prototypes'], 'ux'],
    ['Brand identity', 'Logos and visual systems that stay consistent from a business card to a billboard.', ['Logo design', 'Brand systems', 'Typography and colour', 'Packaging and collateral'], 'brand'],
    ['Social media creatives', 'Campaign and content posts that look like the same brand on every platform.', ['Post and carousel design', 'Campaign systems', 'Typography and hierarchy'], 'graphic'],
    ['Posters and ads', 'Marketing posters and ads, each built around one clear message.', ['Poster design', 'Ad creatives', 'Editorial and print layouts'], 'graphic'],
    ['Motion and video', 'Animation that explains a product or brand, and video edits cut for pace.', ['Logo reveals and intros', 'Kinetic typography', 'UI animation', 'Short-form video editing'], 'motion']
  ];
  const PR = [['Research', 'Talk to users and study the market, so the problem is clear before any solution.'], ['Strategy', 'Agree on the goals, the scope and what success looks like.'], ['Wireframe', 'Sketch the flows and structure, and check the logic before any visual design.'], ['Design', 'Type, colour, hierarchy and the final polish.'], ['Prototype', 'Stitch the screens together so they click and swipe like the real thing.'], ['Iterate', 'Test with people, fix what doesn’t work, and keep improving after launch.']];
  const CP = [['Research', ['User research & interviews', 'Problem framing', 'Heuristic audits', 'Usability testing', 'User flows']], ['Design', ['Wireframes & prototypes', 'High-fidelity UI', 'Typography & hierarchy', 'Responsive design', 'Interaction design']], ['Systems', ['Design systems', 'Brand identity & logos', 'Poster & campaign design', 'Social media creatives', 'Engineering handoff']], ['Motion', ['After Effects animation', 'UI micro-interactions', 'Parallax & carousel', 'Logo reveals & intros', 'Video editing']]];
  const FQ = [['What kind of work do you take on?', 'Graphic design, UI/UX design, motion graphics and video editing: websites, mobile apps, brand identities, social media creatives, posters and ads, and motion pieces.'], ['Are you open to new roles or freelance work?', 'Yes, both: full-time design roles and freelance projects in graphic, UI/UX, motion and video. Email me.'], ['What tools do you design with?', 'Figma, Canva, Photoshop, Illustrator, After Effects, Premiere Pro and CapCut. For parts of the work I also use AI tools: Claude, ChatGPT, Gemini, NotebookLM, Google Flow, Midjourney, Stitch and Lovable.']];

  /* a hand of six coloured cards, each with its own 3D sticker: [sticker, project it links to, card colour, light text?, sticker size]
     Layout idea: Truus (picked by Vivek); the objects are ours (portfolio/3d/service-objects) */
  const CD = [['web', 'achilles', '#6FCBFB'], ['app', 'shopup', '#5B49D8', 1], ['brand', 'volt-47', '#FF5A2E'], ['social', 'bijli-bazaar', '#FF5FA2'], ['posters', 'octave', '#FFC21A'], ['motion', 'chashni', '#F8F4EA']];
  $('#svf').innerHTML = SV.map(([t, d, l], k) => { const [s, id, c, li] = CD[k], p = P.find(q => q.id === id), f = k - 2.5; return `<li class="sv-c" style="--k:${k};--f:${f};--a:${Math.abs(f) ** 2};--c:${c};--ink:${li ? '#F8F4EA' : '#0A0A0B'}"><article class="sv-k"><img class="sv-s" src="${A}img/3d/${s}.webp" alt="" width="440" height="440" draggable="false"><h2>${esc(t)}</h2><p>${esc(d)}</p><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul><a class="ul" href="${projectUrl(p.id)}">See ${esc(p.title.replace(/\.$/, ''))} →</a></article></li>`; }).join('');
  $('#prt').insertAdjacentHTML('beforeend', PR.map(([n, d], k) => `<div class="pr"><span class="pr-n">${pad(k + 1)}</span><b>${n}</b><p>${d}</p></div>`).join(''));
  $('#capg').innerHTML = CP.map(([h, l], k) => `<div><h3>${h}<span>${pad(k + 1)}</span></h3><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
  $('#faq').innerHTML = FQ.map(([q, a], k) => `<li class="cap"><button type="button" aria-expanded="false"><span class="mono">${pad(k + 1)}</span><span class="cap-t" style="font-size:clamp(24px,2.8vw,46px)">${esc(q)}</span><span class="pm" aria-hidden="true"></span></button><div class="cap-b"><p>${esc(a)}</p><p class="mono"></p></div></li>`).join('');

  return () => {
    if (!ANIM()) return;
    /* the hand is dealt from one pile; on phones the first card simply rises, the rest stack while scrolling */
    const cs = $$('.sv-c'), one = matchMedia('(max-width:600px)').matches, el = one ? cs.slice(0, 1) : cs;
    gsap.set(el, { autoAlpha: 0 });
    ctx.arrived.then(() => gsap.timeline()
      .fromTo(el, { x: (i, c) => one ? 0 : innerWidth / 2 - (c.getBoundingClientRect().left + c.offsetWidth / 2), y: () => innerHeight * .75 }, { x: 0, y: 0, autoAlpha: 1, duration: 1.25, ease: 'out', stagger: .055, clearProps: 'transform,opacity,visibility' }, .1)
      .from(el.map(c => $('.sv-s', c)), { scale: 0, rotation: -35, duration: .8, ease: 'back.out(1.8)', stagger: .07, clearProps: 'transform' }, .75));

    const track = $('#prt'), prs = $$('.pr', track), n = prs.length;
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.proc', start: 'top top', end: () => '+=' + (dist() + innerHeight * .6), pin: '.pr-pin', scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: s => { gsap.set('#prl', { scaleX: s.progress }); const a = Math.min(n - 1, Math.floor(s.progress * n * .999)); $('#prn').textContent = pad(a + 1); prs.forEach((p, k) => p.classList.toggle('lit', k <= a)); } } });
    gsap.from('.capg > div', { y: 50, autoAlpha: 0, duration: 1, ease: 'out', stagger: .08, scrollTrigger: { trigger: '.capg', start: 'top 85%' } });
  };
}

/* =====================================================================
   CONTACT
   ===================================================================== */
function buildContact() {
  $$('[data-chars]').forEach(s => { s.innerHTML = [...s.textContent].map(c => `<span class="ch">${c}</span>`).join('') + (s.hasAttribute('data-dot') ? '<span class="ch dot">.</span>' : ''); });
  const mail = CONTACT.email;
  $('#mail').href = 'mailto:' + mail; $('#mail').textContent = mail;
  $('#else').innerHTML = [['Behance', CONTACT.behance], ['Portfolio book', CONTACT.book], ['LinkedIn', CONTACT.linkedin], ['Instagram', CONTACT.instagram]].map(([t, h]) => `<a href="${h}" target="_blank" rel="noopener">${t}<i>↗</i></a>`).join('');

  const copy = $('#copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail); } catch (e) { const r = document.createRange(); r.selectNodeContents($('#mail')); getSelection().removeAllRanges(); getSelection().addRange(r); }
    copy.classList.add('done'); setTimeout(() => copy.classList.remove('done'), 1800);
  });

  const form = $('#form'), err = $('#err'), ok = $('#ok');
  $$('input,textarea', form).forEach(i => { i.setAttribute('aria-describedby', 'err'); i.addEventListener('input', () => { if (i.hasAttribute('aria-invalid')) { i.removeAttribute('aria-invalid'); err.textContent = ''; } }); });
  $$('.fld', form).forEach(f => { const i = $('input,textarea', f); i.addEventListener('input', () => f.classList.toggle('has', !!i.value)); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form), name = (d.get('name') || '').trim(), from = (d.get('email') || '').trim(), msg = (d.get('msg') || '').trim();
    const bad = !name ? ['name', 'Please add your name.'] : !from ? ['email', 'Please add your email, so I can reply.'] : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(from) ? ['email', 'That email doesn’t look right. Check it and try again.'] : !msg ? ['msg', 'Please write a short message.'] : null;
    $$('input,textarea', form).forEach(i => i.removeAttribute('aria-invalid'));
    ok.hidden = true;
    if (bad) { const f = form.elements[bad[0]]; f.setAttribute('aria-invalid', 'true'); err.textContent = bad[1]; f.focus(); return; }
    err.textContent = '';
    location.href = `mailto:${mail}?subject=${encodeURIComponent('Hello from ' + name)}&body=${encodeURIComponent(msg + '\n\n' + name + ' · ' + from)}`;
    ok.hidden = false; ok.focus();
  });

  return () => {
    if (!ANIM()) return;
    ctx.arrived.then(() => gsap.from('.pc', { y: 160, rotation: 9, autoAlpha: 0, duration: 1.4, ease: 'out', clearProps: 'transform,opacity,visibility' }));
    if (!FINE) return;
    $$('.hello .ch').forEach(c => c.addEventListener('pointerenter', () => gsap.fromTo(c, { yPercent: 0, rotation: 0 }, { keyframes: [{ yPercent: -14, rotation: gsap.utils.random(-8, 8), duration: .25, ease: 'power2.out' }, { yPercent: 0, rotation: 0, duration: .9, ease: 'elastic.out(1,.4)' }] })));
  };
}
