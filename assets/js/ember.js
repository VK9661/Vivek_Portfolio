/* The footer's glow: one slow fold of the site's orange rising from the foot of the page behind the closing headline.
   Drawn by a small shader at half size (it is soft, so nobody sees the difference) and only while the footer is on screen.
   Idea of a big closing line over a glow: Make Believe (https://make-b.studio), seen on footer.design; drawing, shape and code are our own. */
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;uniform vec2 r;uniform float t,dark;
float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec2 u=gl_FragCoord.xy/r;float tall=step(r.x,r.y);vec2 p=vec2((u.x-.5)*mix(r.x/r.y,1.1,tall),u.y);
 /* the cloth: a plane bent twice by slow waves */
 vec2 q=p;q.x+=.22*sin(2.3*p.y+t*.5)+.1*sin(4.1*p.y-t*.37);q.y+=.12*sin(2.1*q.x+t*.42)+.06*sin(4.7*q.x-t*.31);
 float crest=.3+.56*exp(-pow((q.x-.2)/.44,2.))+.26*exp(-pow((q.x+.66)/.34,2.));   /* a high fold right of the middle, a low one on the left */
 float m=pow(smoothstep(crest,crest-.5,q.y),1.35);
 float f=.5+.5*sin(5.2*q.x+3.4*q.y+1.6*sin(2.6*q.y+t*.33));f=mix(.2,1.,f*f);
 vec3 o=vec3(1.,.29,.11);vec3 c=mix(mix(vec3(1.,.78,.56),o,f),o*mix(.34,.86,f),dark);float a=m*mix(mix(.4,.92,f),1.,dark);
 a=clamp(a+(hash(gl_FragCoord.xy)-.5)/200.,0.,1.);gl_FragColor=vec4(c*a,a);}`;
export function ember(cv, { still = false } = {}) {
  const gl = cv?.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;                                   // no WebGL: the plain gradient in v4.css stays
  const pr = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('ember', gl.getProgramInfoLog(pr)); return; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const [r, t, dark] = ['r', 't', 'dark'].map(n => gl.getUniformLocation(pr, n));
  let on = false, raf = 0, time = 3, last = 0;
  const paint = now => { raf = 0; time += last ? Math.min((now - last) / 1000, .05) : 0; last = now;
    gl.uniform2f(r, cv.width, cv.height); gl.uniform1f(t, time); gl.uniform1f(dark, document.documentElement.classList.contains('light') ? 0 : 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (on && !still && !document.hidden) ask(); else last = 0; };
  const ask = () => { raf ||= requestAnimationFrame(paint); };
  new ResizeObserver(() => { if (!cv.clientHeight) return; cv.width = Math.ceil(cv.clientWidth / 2); cv.height = Math.ceil(cv.clientHeight / 2); gl.viewport(0, 0, cv.width, cv.height); ask(); }).observe(cv);
  new IntersectionObserver(e => { on = e.at(-1).isIntersecting; if (on) ask(); }).observe(cv);
  document.addEventListener('visibilitychange', () => on && ask()); addEventListener('vk-mode', ask);
  cv.classList.add('on');
}
