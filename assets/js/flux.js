/* Flux Lines: glowing lines that trace a moving field; the pointer bends them.
   Plain JavaScript port of React Bits "Flux Lines" (https://reactbits.dev/backgrounds/flux-lines)
   by David Haz, MIT + Commons Clause. */
const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `#version 300 es
precision highp float;precision highp int;
uniform vec2 uRes;uniform float uTime,uSpeed,uScale,uRim,uMaxHalf,uLine,uReveal,uInk;uniform vec3 uA,uB;uniform vec4 uMag,uSwirl;out vec4 o;
float hash(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+33.33);return fract((q.x+q.y)*q.z);}
float smn(float a,float b,float k){return -k*log2(exp2(-a/k)+exp2(-b/k));}
float sl(float a,float b,float w){return mix(a,b,(sin(w*3.14159265-1.5707963)+1.)/2.);}
float vn(vec2 p,float s,float d){vec2 c=floor(p/s),r=mod(p,s)/s;
 return sl(sl(hash(vec3(c,d)),hash(vec3(c.x+1.,c.y,d)),r.x),sl(hash(vec3(c.x,c.y+1.,d)),hash(vec3(c+1.,d)),r.x),r.y);}
float dbn(vec2 p,float s,float d){float h=s/2.;return(2.*vn(p,s,d)+1.5*vn(p+vec2(h),s,d+.1)+1.25*vn(p+vec2(-h,h),s,d+.2)+1.125*vn(p+vec2(h,-h),s,d+.3)+vn(p-vec2(h),s,d+.4))/7.;}
vec2 turn(vec2 f,vec2 c,float a){float k=cos(a),s=sin(a);return c+mat2(k,s,-s,k)*(f-c);}
void main(){
 vec2 f=gl_FragCoord.xy,m=(f-uMag.xy)/uRes.y;float pull=uMag.z*exp(-dot(m,m)/(uMag.w*uMag.w));
 f=turn(f,uMag.xy,pull*.55);
 if(uSwirl.w>0.){vec2 d=f-uSwirl.xy;f=turn(f,uSwirl.xy,uSwirl.w*exp(-dot(d,d)/(uSwirl.z*uSwirl.z)));}
 vec2 p=f/uRes.y*(700./uScale),dir=vec2(1.,0.),pe=vec2(0.,1.);float k=uTime*200.*uSpeed;
 float a=dbn(p+vn(p+pe*k,60.,10.)*50.+dir*k*.5,40.,1.),b=dbn(p+vn(p-pe*k,120.,15.)*100.-dir*k*.5,40.,0.);
 float fi=smn(a,b,.1),sp=length(vec2(dFdx(fi),dFdy(fi))),gap=abs(fi-.4),px=gap/max(sp,1e-6);
 float band=5.*uRim*(1.-max(gap/(uRim*.5),px/uMaxHalf)),rev=smoothstep(.2,.85,pull);
 float lit=clamp(band-vn(p+dir*k*.5,60.,12.)*1.5*(1.-rev*.75),0.,1.),gl=pow(lit,2.5)*2.*(1.+rev*.25);
 float core=smoothstep(uLine+.75,uLine-.75,px)*max(smoothstep(.08,.6,gl),rev),sh=clamp(gl,0.,1.);
 float e=max(sh*sh,core*.85)*uReveal;e=mix(e,min(1.,e*1.7),uInk);vec3 c=mix(uA,uB,smoothstep(.35,.75,clamp(.5+(a-b)*.8,0.,1.)))*e;
 o=vec4(c,mix(max(c.r,max(c.g,c.b)),e,uInk));}`;

export function flux(box, { a = [1, .29, .11], b = [.93, .92, .9], speed = .22, scale = 1.25, still = false } = {}) {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); }
  gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('flux', gl.getProgramInfoLog(pr)); return; }
  box.append(cv); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = new Proxy({}, { get: (o, k) => o[k] ??= gl.getUniformLocation(pr, k) });
  /* on paper (light mode) the pale lines become ink */
  const tone = () => { const l = document.documentElement.classList.contains('light'); gl.uniform3fv(U.uA, a); gl.uniform3fv(U.uB, l ? [.04, .04, .045] : b); gl.uniform1f(U.uInk, l ? 1 : 0); };
  tone(); addEventListener('vk-mode', () => { tone(); draw(); });
  gl.uniform1f(U.uSpeed, speed); gl.uniform1f(U.uScale, scale); gl.uniform1f(U.uRim, .15);
  const ptr = { x: 0, y: 0, on: false }, mg = { x: 0, y: 0, k: 0 }, sw = { x: 0, y: 0, age: 9 };
  let time = 3, rev = still ? 1 : 0, dpr = 1, raf = 0, last = 0, seen = true;
  const draw = () => {
    gl.uniform1f(U.uTime, time); gl.uniform4f(U.uMag, mg.x, mg.y, mg.k, .35); gl.uniform1f(U.uReveal, rev * rev * (3 - 2 * rev));
    const tw = 1.9 * Math.min(1, sw.age / .23) * Math.exp(-Math.max(0, sw.age - .23) * 1.1);
    gl.uniform4f(U.uSwirl, sw.x, sw.y, cv.height * .22 * (1 + sw.age * .5), sw.age < 6 ? tw : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const frame = now => {
    raf = 0; if (!seen || document.hidden) return;
    const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60; last = now;
    time += dt; sw.age += dt; rev = Math.min(1, rev + dt / 1.8);
    const f = 1 - Math.exp(-dt / .15); if (ptr.on) { mg.x += (ptr.x - mg.x) * f; mg.y += (ptr.y - mg.y) * f; }
    mg.k += ((ptr.on ? 1 : 0) - mg.k) * (1 - Math.exp(-dt / .3));
    draw(); raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!still && !raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  new ResizeObserver(() => {
    dpr = Math.min(devicePixelRatio || 1, 1.25);
    cv.width = Math.max(1, Math.round(box.clientWidth * dpr)); cv.height = Math.max(1, Math.round(box.clientHeight * dpr));
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uMaxHalf, 18 * dpr); gl.uniform1f(U.uLine, dpr * .5);
    draw(); wake();
  }).observe(box);
  if (still) return;
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; wake(); }).observe(box);
  document.addEventListener('visibilitychange', wake);
  const at = e => {
    const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, was = ptr.on;
    ptr.on = x >= 0 && y >= 0 && x <= r.width && y <= r.height; ptr.x = x * dpr; ptr.y = (r.height - y) * dpr;
    if (ptr.on && !was && mg.k < .05) { mg.x = ptr.x; mg.y = ptr.y; }
  };
  addEventListener('pointermove', at, { passive: true });
  addEventListener('pointerdown', e => { at(e); if (ptr.on) { sw.x = ptr.x; sw.y = ptr.y; sw.age = 0; } }, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') ptr.on = false; });
  document.documentElement.addEventListener('pointerleave', () => { ptr.on = false; });
}
