/* The Home showreel. A press on Play sends a small drop's rings out around the button, as if the poster lay under water; the film then grows from its place
   to the full window and starts. The button in its corner takes it back to the page, where it plays on with the same controls.
   The video loads only on press. Without WebGL there are no rings; with reduced motion it opens at once. */
const FS = `precision highp float;varying vec2 v;uniform sampler2D s;uniform vec2 z,q;uniform float t,m;
float wave(float d){float R=m*1.1*(1.-pow(1.-t,1.8)),b=R-d,L=m*.23;return sin(b/L*6.2832)*smoothstep(-L*.25,L*.35,b)*exp(-b/(L*1.7));}
void main(){vec2 p=v*z,o=p-q;float d=length(o);vec2 n=o/max(d,.001);float k=pow(1.-t,.9)*smoothstep(0.,.06,t)*smoothstep(m,m*.62,d),h=wave(d),g=(wave(d+m*.012)-wave(d-m*.012))*.5;   /* m: how far the rings reach; they are gone before its edge */
 vec2 f=n*h*m*.045*k;vec4 c=texture2D(s,clamp((p+f*.86)/z,0.,1.));c.r=texture2D(s,clamp((p+f)/z,0.,1.)).r;   /* red bends a little more: the coloured fringe of glass */
 float l=g*dot(n,normalize(vec2(-.5,-.85)));c.rgb+=k*(max(l,0.)*2.4-max(-l,0.)*1.1)+k*max(h,0.)*.05;gl_FragColor=vec4(c.rgb,1.);}`;
function water(f, pic) {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false }); if (!gl) return null;
  const r = Math.min(devicePixelRatio || 1, 1.5), w = f.clientWidth, h = f.clientHeight; cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.className = 'pond';
  const pr = gl.createProgram();
  for (const [k, c] of [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*vec2(.5,-.5)+.5;gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(k); gl.shaderSource(x, c); gl.compileShader(x); gl.attachShader(pr, x); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.viewport(0, 0, cv.width, cv.height); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const U = n => gl.getUniformLocation(pr, n), T = U('t'), q = U('q'); gl.uniform2f(U('z'), w, h); gl.uniform1f(U('m'), Math.max(74, Math.min(w * .13, 190)));
  return { cv, draw: (t, x, y) => { gl.uniform1f(T, t); gl.uniform2f(q, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); }, end: () => { cv.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
const ICON = { in: 'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6', out: 'M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6' };
export function reelPlayer(f, { src, lenis = null, still = false }) {
  const root = document.documentElement, box = f.parentElement, pic = f.querySelector('img'), btn = f.querySelector('.play'), anim = !still && window.gsap;
  let v = null, x = null, full = false, busy = false, idle = 0;

  /* from its place in the page to the whole window, or back. The box is laid out at its final size first and only transform and clip move. */
  const place = () => { const c = box.getBoundingClientRect(); return { left: c.left, top: c.top, width: c.width, height: c.width * 9 / 16 }; };
  const seat = () => { const r = place(), W = f.clientWidth, H = f.clientHeight, w = Math.min(W, H * 16 / 9), h = w * 9 / 16, s = r.width / w;
    return { x: r.left + r.width / 2 - W / 2, y: r.top + r.height / 2 - H / 2, scale: s, clipPath: `inset(${(H - h) / 2}px ${(W - w) / 2}px round ${12 / s}px)` }; };
  const OPEN = { x: 0, y: 0, scale: 1, clipPath: 'inset(0px 0px round 0px)' };
  const label = () => { const t = full ? 'Exit full screen' : 'Full screen'; x.setAttribute('aria-label', t); x.title = t; x.querySelector('path').setAttribute('d', full ? ICON.in : ICON.out); };
  const awake = () => { f.classList.remove('idle'); clearTimeout(idle); if (full) idle = setTimeout(() => f.classList.add('idle'), 2600); };
  const grow = async () => {
    if (busy || full) return; busy = true; lenis?.stop(); box.classList.add('hold'); f.classList.add('full');
    if (anim) await gsap.fromTo(f, seat(), { ...OPEN, duration: .95, ease: 'power3.inOut' });
    gsap?.set(f, { clearProps: 'transform,clipPath' }); root.classList.add('film-on'); full = true; busy = false; label(); awake();
  };
  const shrink = async () => {
    if (busy || !full) return; busy = true; root.classList.remove('film-on'); f.classList.remove('idle'); clearTimeout(idle);
    if (anim) await gsap.fromTo(f, OPEN, { ...seat(), duration: .8, ease: 'power3.inOut' });
    gsap?.set(f, { clearProps: 'transform,clipPath' }); f.classList.remove('full'); box.classList.remove('hold'); full = false; busy = false; lenis?.start(); label();
  };
  const reset = async () => { await shrink(); v.remove(); x.remove(); v = x = null; f.classList.remove('live', 'open'); if (anim) gsap.set(btn.firstElementChild, { clearProps: 'all' }); btn.focus({ preventScroll: true }); };

  const open = async e => {
    if (v) return;
    const b = f.getBoundingClientRect(), at = e?.clientX ? [e.clientX - b.left, e.clientY - b.top] : [b.width / 2, b.height / 2];
    v = document.createElement('video'); v.src = src(); v.playsInline = true; v.preload = 'auto'; v.title = f.dataset.t;
    v.play().catch(() => {}); v.pause();                 // inside the press: phones then allow sound a moment later
    x = document.createElement('button'); x.type = 'button'; x.className = 'fx'; x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg>'; label();
    x.addEventListener('click', () => full ? shrink() : grow());
    v.addEventListener('playing', () => f.classList.add('live'), { once: true }); v.addEventListener('ended', reset);
    f.prepend(v); f.append(x); f.classList.add('open');
    const pond = anim && pic.complete && pic.naturalWidth ? water(f, pic) : null;
    if (anim) gsap.to(btn.firstElementChild, { scale: .3, autoAlpha: 0, duration: .38, ease: 'power3.in' });
    if (pond) {
      pond.draw(.0001, ...at); pic.after(pond.cv); const o = { t: 0 };
      gsap.to(o, { t: 1, duration: .95, ease: 'none', onUpdate: () => pond.draw(o.t, ...at), onComplete: pond.end });
      await new Promise(r => gsap.delayedCall(.6, r));   // the rings go out first, then the film comes forward
    }
    await grow(); if (!v) return; v.controls = true;
    v.focus({ preventScroll: true }); v.play().catch(() => f.classList.add('live'));   // if a browser still says no, its own play button is there
  };
  btn.addEventListener('click', open);
  addEventListener('keydown', e => { if (e.key === 'Escape' && full && !document.fullscreenElement) shrink(); });
  document.addEventListener('focusin', e => { if (full && !f.contains(e.target)) x.focus(); });
  for (const n of ['pointermove', 'pointerdown', 'keydown']) f.addEventListener(n, () => full && awake());
  return { open, get on() { return !!v; } };
}
