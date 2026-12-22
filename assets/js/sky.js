/* =====================================================================
   VIVEK KUMAR: dark and light mode, and the soft forms behind the page
   One design, two modes: switching changes the page colour and the text colour, nothing else. The moving lines in the
   Home hero and every form below are the same in both.
   The forms are soft blobs made only of gradient, in three quiet steps. They have no edge: the site's orange
   is strongest inside and fades out into the page. Each one moves with the scroll at its own speed and its gradient turns on the way.
   Drawn by one small shader that rests when no form is on screen.
   ===================================================================== */
const root = document.documentElement, KEY = 'vk-mode', MAX = 6;
export const isLight = () => root.classList.contains('light');

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform vec2 uRes;uniform vec4 uA[${MAX}],uB[${MAX}];uniform float uDark;   /* A: centre x, y, size, kind. B: turn, breathing, gradient turn, strength */
float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
/* how deep a point lies inside a blob: 1 in its middle, 0 at the far end of its fade.
   The outline is a circle bent by three slow waves; k picks the blob's own shape, w lets it breathe as the page moves. */
float deep(vec2 p,float k,float w){
 float t=atan(p.y,p.x),r=1.+.2*sin(2.*t+k*1.7+w)+.12*sin(3.*t+k*2.9-w*.7)+.06*sin(5.*t+k*.8+w*1.3);
 return 1.-length(p)/(1.25*r);}
void main(){
 vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);vec3 c=mix(vec3(1.),vec3(.0392,.0392,.0431),uDark);float n=hash(gl_FragCoord.xy)-.5;
 for(int i=0;i<${MAX};i++){vec4 A=uA[i],B=uB[i];if(A.z<1.)continue;
  vec2 d=(f-A.xy)/A.z;if(dot(d,d)>1.9)continue;
  float a=clamp(deep(rot(B.x)*d,A.w,B.y),0.,1.);if(a<=0.)continue;
  a=a*a*(3.-2.*a);                                                             /* a soft start and a soft end: no edge anywhere */
  vec2 g=rot(B.z)*d;a*=mix(1.,.35,smoothstep(-.9,.9,g.y));                     /* one side glows, the other melts away first */
  /* three quiet steps: the gradient rises in terraces, and each terrace edge is itself soft */
  float s3=a*3.,q=floor(s3);a=(q+smoothstep(.0,.55,s3-q))/3.;
  vec3 col=mix(mix(vec3(1.,.76,.5),vec3(1.,.4,.16),a),vec3(1.,.29,.11),uDark);
  c=mix(c,col,clamp(a*B.w*mix(1.,.55,uDark),0.,1.));
 }
 gl_FragColor=vec4(c+n/255.,1.);                /* a one-step dither, too small to see: it only stops the gradient from banding */}`;

/* Where the shapes live, page by page. Each one belongs to a section and is placed by hand in an empty part of it, away from small text.
   [section, kind, x (0 left to 1 right), y (0 top to 1 bottom of the section), size (of the screen height), gradient turn, speed, turn, upright screens [x, y, size]]
   kind: which blob (each number gives its own outline). Speed 1 moves with the page, less is farther away, more is nearer. */
const UP = -Math.PI / 2, END = ['.contact', 0, .78, .3, .43, .9, 1.08, 0, [.9, .2, .30]];
const PAGES = {
  home: [
    ['.statement', 0, 0, .62, .36, -.5, 1.12, 0, [.02, .97, .18]],
    ['.gal-sec', 0, .92, .13, .41, 2.5, 1.1, 0, [.96, .1, .26]],
    ['.wd', 3, .96, .7, .37, .3, 1.12, 1.95, [.94, .93, .25]], END],
  works: [['.ws', 0, .97, .05, .4, .8, .9, 0, [1, .03, .22]], ['.ws', 2, .02, .36, .34, .4, 1.06, 0, [0, .36, .2]], ['.ws', 3, .98, .66, .36, .3, 1.1, 1.95, [1, .68, .22]], END],
  services: [['.pr-pin', 0, .93, .05, .36, .7, .9, 0, [.95, .06, .2]], ['#faq', 1, .05, -.1, .32, 0, .9, UP, [.88, -.1, .17]], END],
  about: [['.ab-split', 0, 0, .72, .36, -.5, 1.1, 0, [1, .1, .18]], ['.cv-sec', 0, .97, .92, .41, .9, .9, 0, [.95, .5, .22]], END],
  contact: [['.ct-grid', 0, .97, .1, .41, .8, .9, 0, [.95, .5, .24]], END],
  project: [['.facts + .sec-grid', 0, 0, .9, .34, -.5, 1.1, 0, [1, -.06, .14]], ['.wu', 2, .97, .5, .3, 2.2, .9, 0, [1, .5, .15]], ['.oc', 0, .97, -.3, .34, 1, .9, 0, [.97, -.06, .15]], ['.gal', 0, .03, .5, .41, -.5, .9, 0, [0, .5, .2]], END]
};

let wake = null;
function sky() {
  const cv = document.createElement('canvas'); cv.className = 'sky'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return () => {};                       // no WebGL: a plain page
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('sky', gl.getProgramInfoLog(pr)); return () => {}; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), uR = U('uRes'), uA = U('uA'), uB = U('uB'), uDark = U('uDark'), still = root.classList.contains('rm');
  document.body.prepend(cv);

  let W = 1, H = 1, D = 1, list = [], raf = 0, time = 0, last = 0;
  const A = new Float32Array(MAX * 4), B = new Float32Array(MAX * 4);
  const lay = () => {
    const tall = W / H < 1, set = PAGES[document.body.dataset.page || 'home'] || [];
    list = set.map(([at, kind, x, y, r, g, v, turn, m]) => {
      const b = document.querySelector(at)?.getBoundingClientRect(); if (!b) return 0; if (tall) [x, y, r] = m;
      return { kind, x: x * W, y: b.top + scrollY + b.height * y, r: r * H, g, v, turn };
    }).filter(Boolean);
  };
  const paint = now => {
    raf = 0; if (document.hidden) return;
    time += last ? Math.min((now - last) / 1000, .05) : 0; last = now;
    A.fill(0); B.fill(0); let n = 0;
    for (const s of list) {
      const mid = s.y - scrollY - H / 2, y = H / 2 + mid * (still ? 1 : s.v); if (y < -s.r * 1.4 || y > H + s.r * 1.4 || n === MAX) continue;
      const q = still ? 0 : mid / H, sway = still ? 0 : Math.sin(time * .35 + s.y) * .22;      // q: how far the shape is from the middle of the screen
      A.set([s.x * D, y * D, s.r * D, s.kind], n * 4);
      B.set([s.turn + q * .3, q * 1.6 + sway, s.g + q * 1.1 + sway, .62], n * 4); n++;
    }
    gl.uniform1f(uDark, isLight() ? 0 : 1); gl.uniform4fv(uA, A); gl.uniform4fv(uB, B); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (n && !still) ask(); else last = 0;
  };
  const ask = () => { raf ||= requestAnimationFrame(paint); };
  const size = () => {
    if (!cv.clientHeight) return; W = cv.clientWidth; H = cv.clientHeight; D = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * D); cv.height = Math.round(H * D); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height); lay(); ask();
  };
  new ResizeObserver(size).observe(cv); new ResizeObserver(() => { lay(); ask(); }).observe(document.body);
  addEventListener('scroll', ask, { passive: true }); document.addEventListener('visibilitychange', ask);
  return () => { lay(); ask(); };
}

const apply = light => {
  root.classList.toggle('light', light);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#FFFFFF' : '#0A0A0B');
  const b = document.querySelector('.mode');
  if (b) { b.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode'); b.title = light ? 'Dark mode' : 'Light mode'; }
  (wake ??= sky())();
  dispatchEvent(new CustomEvent('vk-mode', { detail: light }));
};

/* Soft light: the new mode spreads from the switch with a wide soft edge (styles in v4.css, .dn-on).
   Everything else on the page rests meanwhile, so the movement stays smooth. */
let turning = false;
function turn(light) {
  if (turning || !document.startViewTransition || root.classList.contains('rm')) { apply(light); return; }
  turning = true;
  const b = document.querySelector('.mode').getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + Math.max(innerWidth, innerHeight) * .36;
  root.style.setProperty('--dn-x', x + 'px'); root.style.setProperty('--dn-y', y + 'px'); root.classList.add('dn-on');
  let run; const vt = document.startViewTransition(() => { apply(light); window.gsap?.ticker.sleep(); });
  vt.ready.then(() => { run = root.animate([{ '--dn-r': '0px' }, { '--dn-r': far + 'px' }], { duration: 1150, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'both', pseudoElement: '::view-transition-new(root)' }); }).catch(() => {});
  vt.finished.finally(() => { run?.cancel(); root.classList.remove('dn-on'); turning = false; window.gsap?.ticker.wake(); }).catch(() => {});
}

/* the button in the top bar (markup in core.js); the choice is kept for the next visit. Dark stays the default. */
export function mode() {
  apply(isLight());
  document.querySelector('.mode')?.addEventListener('click', () => {
    const light = !isLight(); try { localStorage.setItem(KEY, light ? 'light' : 'dark'); } catch {}
    turn(light);
  });
}
