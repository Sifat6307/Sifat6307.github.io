// The live cloth on the home page: denim on the loom and single jersey, in turn.
// Every woven crossing is read from weave.js: cloth, shed and point paper share it.
import { WEAVES } from './weave.js';

const root = document.querySelector('[data-loom]');
const canvas = root.querySelector('canvas');
const $ = (n) => root.querySelector(`[data-${n}]`);
const paper = $('paper'), count = $('count'), note = $('note'), playBtn = $('play'), stepBtn = $('step'), near = $('near');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 60.01rem)');
const PICK_MS = 2600;
const WRAP = 1000; // every repeat here divides 1000 or 20, so the pick number can wrap without a jump
const TURN_MS = 15000; // time on each cloth before the other comes
const JERSEY = { id: 'jersey', name: 'Single jersey', note: 'Weft-knitted cloth, face side. Each loop is drawn through the loop below it, so the face shows columns of V shapes.' };

const FRAG = `precision highp float;
uniform vec2 R,L;uniform float S,fell,P,down,joined,opn,tip,head,reed,wy,sweep,nA,nB,dim,wipe,kn;uniform sampler2D A,B;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float up(float e,float p){float a=texture2D(A,(mod(vec2(e,p),nA)+.5)/nA).r,b=texture2D(B,(mod(vec2(e,p),nB)+.5)/nB).r;return (P-p<sweep?a:b)*2.-1.;}
const float WW=.49;
vec4 wv(vec2 q){q+=vec2(ns(q*vec2(1.3,.55)+9.)-.5,ns(q*vec2(.5,1.3)+31.)-.5)*.16+(vec2(ns(q*7.),ns(q*7.+50.))-.5)*.055;
 float e=floor(q.x),p=floor(q.y),fy=q.y-p-.5,n=p+(fy>0.?1.:-1.),k=smoothstep(.1,.95,abs(fy));vec4 o=vec4(-1.,0.,0.,0.);
 for(int i=-1;i<2;i++){float g=e+float(i),c=mix(up(g,p),up(g,n),k),w=(.5+.115*c)*(.88+.24*ns(vec2(g*7.3,q.y*.33)));
  float d=(q.x-g-.5)/w;if(abs(d)<1.){float z=c*.34+sqrt(1.-d*d)*.46;if(z>o.x)o=vec4(z,1.,g,d);}}
 float fx=q.x-e-.5,cf=mix(-up(e,p),-up(e+(fx>0.?1.:-1.),p),smoothstep(.05,.85,abs(fx))),d=fy/(.31+.08*ns(vec2(q.x*.3,mod(p,97.)*5.1)));
 if(abs(d)<1.){float z=cf*.30+sqrt(1.-d*d)*.36-.05;if(z>o.x)o=vec4(z,0.,p,d);}return o;}
vec3 warpC(float e,float y,float v,float z){float sl=ns(vec2(e*3.7,y*.16)),t=h1(e+3.);
 vec3 c=mix(vec3(.013,.020,.050),vec3(.050,.078,.170),clamp(sl*.75+t*.45-.1,0.,1.));
 float ply=.5+.5*sin(6.283*(y*.95+v*.5+.35*ns(vec2(y*1.7,e*5.)))+t*6.);
 float fib=ns(vec2(y*4.+v*2.4,v*5.-y*2.+e*13.))*.5+ns(vec2(y*11.+v*5.,v*13.-y*5.+e*7.))*.5;
 c*=.55+.32*ply+.95*(fib-.32);return mix(c,vec3(.24,.29,.42),smoothstep(.50,.80,z)*smoothstep(.42,.9,fib)*.36);}
vec3 weftC(float p,float x,float v){float t=h1(mod(p,97.)+40.);vec3 c=mix(vec3(.135,.15,.19),vec3(.27,.275,.285),t*.5+.5*ns(vec2(x*.4,p)));
 float ply=.5+.5*sin(6.283*(x*1.1-v*.5)+t*6.);float fib=ns(vec2(x*9.+v*3.,v*9.+mod(p,97.)*5.))*.6+ns(vec2(x*21.,v*17.+p))*.4;return c*(.55+.25*ply+.75*(fib-.3));}
// Single jersey, face side: x in wales, y in courses. The foot of each loop lies over the head of the loop below.
vec4 kv(vec2 q){q+=vec2(ns(q*vec2(.9,.5)+4.)-.5,ns(q*vec2(.5,.9)+71.)-.5)*.17+(vec2(ns(q*8.),ns(q*8.+50.))-.5)*.05;
 float w=floor(q.x),fx=q.x-w-.5,sd=fx<0.?-1.:1.,ax=abs(fx),c0=floor(q.y);vec4 o=vec4(-1.,0.,0.,0.);
 for(int i=-1;i<2;i++){float c=c0+float(i),t=q.y-c;if(t<-.30||t>1.42)continue;
  float cx=.085+.205*smoothstep(-.35,.95,t),hw=(.205+.03*sin(3.14*clamp(t,0.,1.)))*(.9+.2*h2(vec2(w*2.+sd,c)));
  if(t>1.)cx-=(t-1.)*(t-1.)*.9;if(t<0.)hw*=sqrt(max(0.,1.-t*t*9.));float d=(ax-cx)/max(hw,.01);
  if(abs(d)<1.){float z=sqrt(1.-d*d)*.40+.24-.46*t*step(0.,t)-.2*step(t,0.)*t*t*4.;if(z>o.x)o=vec4(z,t,w*2.+sd+c*57.,d*sd);}}return o;}
vec3 knitC(vec4 h,vec2 q){float t=h1(mod(h.z,911.)),a=h.y,sd=h.w;vec2 m=vec2(a*3.+sd*1.6,sd*3.6-a*1.6)+t*40.;
 float f1=ns(m*vec2(1.6,2.2)),f2=ns(m*vec2(4.5,6.)+17.),f3=ns(m*vec2(11.,13.)+7.);
 vec3 c=mix(vec3(.040,.050,.085),vec3(.30,.32,.36),smoothstep(.38,.80,f1*.45+f2*.55));
 float ply=.5+.5*sin(6.283*(a*1.7-sd*.45)+t*6.);return c*(.60+.28*ply+.7*(f3-.35))*(.86+.28*ns(q*vec2(.5,.13)));}
vec3 steel(float v){return mix(vec3(.10,.115,.15),vec3(.62,.66,.74),pow(max(0.,1.-abs(v-.25)*1.5),2.));}
void main(){vec2 px=gl_FragCoord.xy;vec2 U=vec2(S,S*1.12);float x=px.x/U.x+.23,Y=(px.y-fell)/U.y;
 float top=joined>.5?1.-down:0.;vec2 q=vec2(x,Y+P+down*joined);float e=floor(x),fx=x-e-.5;
 vec3 l=vec3((L-px)/R.y,.36);float d2=dot(l.xy,l.xy);vec3 ln=normalize(l);float fall=1.15/(1.+d2*4.2);vec3 col;
 float edge=(1.-wipe)*1.03-.015+(ns(vec2(px.x/U.x*.6,3.))-.5)*.02;bool knit=px.y/R.y>edge&&wipe>0.;
 if(knit||Y<top){vec4 h;float hx,hy;vec2 kq=vec2(px.x/(S*1.75),px.y/(S*1.45)+kn);
  if(knit){h=kv(kq);hx=kv(kq+vec2(.05,0)).x;hy=kv(kq+vec2(0,.05)).x;}else{h=wv(q);hx=wv(q+vec2(.05,0)).x;hy=wv(q+vec2(0,.05)).x;}
  float z=h.x;vec3 n=normalize(vec3((z-hx)*.8,(z-hy)*.7,.055));vec2 g=px/R.y;
  float f=cos(g.x*3.6+g.y*1.9+1.1*sin(g.y*2.3+g.x))*.17+(ns(g*5.)-.5)*.16;n=normalize(n+vec3(f,f*.55,0.));
  bool w=h.y>.5;vec3 c=knit?knitC(h,kq):w?warpC(h.z,q.y,h.w,z):weftC(h.z,q.x,h.w);
  float df=max(dot(n,ln)*.82+.18,0.);float ao=knit?smoothstep(-.42,.52,z):smoothstep(-.30,.62,z);
  col=c*(.12+1.75*df*fall)*mix(.13,1.,ao);
  // Loose surface fibres
  vec2 hq=px/S;float hr=0.;for(int i=0;i<3;i++){float an=.7+float(i)*1.15;vec2 u=mat2(cos(an),sin(an),-sin(an),cos(an))*hq;u.y+=sin(u.x*.7+float(i)*2.)*.35;
   hr+=smoothstep(.055,0.,abs(fract(u.y*.8)-.5))*smoothstep(.70,.86,ns(vec2(u.x*.33,floor(u.y*.8)*7.)));}
  col+=hr*vec3(.045,.052,.068)*fall*(.35+.65*ao);
  if(!knit)col*=1.-.4*smoothstep(1.6,0.,top-Y)*(1.-joined);
  if(knit)col*=1.-.55*smoothstep(.02,0.,px.y/R.y-edge)*step(wipe,.999);
 }else{float a=Y-top;col=vec3(.012,.015,.027)*(1.+fall);float s=up(e,P);float lift=s*opn;
  float hw=mix(.49,.30,smoothstep(0.,2.6,a))*(1.+.13*lift);float v=fx/hw;bool on=abs(v)<1.;
  vec3 nn=vec3(v,0.,sqrt(max(0.,1.-v*v)));vec3 wc=warpC(e,Y+P,asin(clamp(v,-1.,1.)),.4)*(.12+1.7*max(dot(nn,ln),0.)*fall)*(1.+.5*lift)*mix(1.,.8,step(lift,-.2));
  if(on)col=wc;bool over=on&&lift>.12;
  if(joined<.5&&!over){float dy=(Y-wy-.5)/.46;
   if(abs(dy)<1.&&x<tip){vec3 m=vec3(0.,dy,sqrt(1.-dy*dy));col=weftC(P,x,asin(dy))*(.12+1.6*max(dot(m,ln),0.)*fall);if(on||abs(v)<1.35)col*=.82;}
   float ry=(Y-wy-1.05)/.34;if(abs(ry)<1.&&x<head-1.)col=steel(ry)*(.25+fall);
   float rh=(Y-wy-.9)/.62;if(abs(rh)<1.&&x<head&&x>head-3.4+.5*rh*rh)col=steel(rh)*(.3+1.1*fall);}
  float r=Y-reed;if(r>0.&&r<1.7&&abs(fx)>.455)col=vec3(.34,.37,.43)*(.25+fall)*(1.-.5*step(.485,abs(fx)));
  float rr=(r-2.05)/.42;if(abs(rr)<1.)col=steel(rr)*(.28+1.1*fall);}
 col*=mix(1.,smoothstep(.22,.74,px.x/R.x)*.84+.16,dim);col=col/(col+.62)*1.42;gl_FragColor=vec4(pow(max(col,0.),vec3(.4545)),1.);}`;

let gl, U = {}, weave = WEAVES[0], old = weave, sweep = 1e4, pick = 0, t = 0;
let playing = !calm.matches, stepping = false, visible = true, dpr = Math.min(1.5, devicePixelRatio || 1);
let jersey = false, wipe = 0, kn = 0, turn = 0, auto = !calm.matches, light = [0.7, 0.55], goal = [0.7, 0.55], slow = 0, raf = 0, last = 0;
const ease = (a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

function tex(unit, w) {
  const n = w.repeat, d = new Uint8Array(n * n);
  for (let p = 0; p < n; p++) for (let e = 0; e < n; e++) d[p * n + e] = w.up(e, p) ? 255 : 0;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, n, n, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, d);
  gl.uniform1f(U[unit ? 'nB' : 'nA'], n);
}
function start() {
  gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return false;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  for (const n of ['R', 'L', 'S', 'fell', 'P', 'down', 'joined', 'opn', 'tip', 'head', 'reed', 'wy', 'sweep', 'nA', 'nB', 'dim', 'wipe', 'kn', 'A', 'B']) U[n] = gl.getUniformLocation(pr, n);
  for (const i of [0, 1]) {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST);
    for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
  }
  gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); tex(0, weave); tex(1, weave);
  return true;
}
function size() {
  const r = canvas.getBoundingClientRect();
  const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
}
function draw() {
  if (!gl || !canvas.width) return;
  const W = canvas.width, H = canvas.height, S = near.value * dpr, f = Math.round(H * (wide.matches ? 0.66 : 0.6));
  const across = W / S, above = (H - f) / (S * 1.12);
  const beat = ease(0.68, 0.8), back = ease(0.85, 0.99), inn = ease(0.15, 0.44), out = ease(0.47, 0.67);
  const rest = Math.max(3, above * 0.38), reedAt = rest + (1 - rest) * (beat - back);
  const weftRest = rest * 0.42;
  gl.viewport(0, 0, W, H);
  gl.uniform2f(U.R, W, H); gl.uniform2f(U.L, light[0] * W, light[1] * H);
  const set = { S, fell: f, P: pick % WRAP + WRAP, down: ease(0.85, 1), joined: beat >= 1 ? 1 : 0, opn: ease(0, 0.18) - ease(0.8, 0.98),
    tip: inn > 0 ? -2 + (across + 5) * inn : -9, head: out > 0 ? across + 3 - (across + 9) * out : (inn > 0 ? 0.6 - 2 + (across + 5) * inn : -9),
    reed: reedAt, wy: Math.max(0, Math.min(weftRest, beat > 0 ? reedAt - 1 : weftRest)), sweep, dim: wide.matches ? 1 : 0, wipe, kn };
  for (const k in set) gl.uniform1f(U[k], set[k]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
const V = (x, y) => `<path d="M${x + 1.2} ${y}q3.4 3.4 4 9q-3-.6-4-4zM${x + 9.8} ${y}q-3.4 3.4-4 9q3-.6 4-4z" class="loop"/>`;
function drawPaper() {
  if (jersey) {
    let v = '';
    for (let c = 0; c < 5; c++) for (let w = 0; w < 4; w++) v += V(w * 11 - 2, c * 8 - 1);
    paper.setAttribute('viewBox', '-3 0 46 40');
    paper.setAttribute('aria-label', 'Face side of single jersey: columns of V shapes.');
    paper.innerHTML = v; count.textContent = 'Face side';
    return;
  }
  const n = weave.repeat, now = pick % n;
  let s = '';
  for (let p = 0; p < n; p++) for (let e = 0; e < n; e++) s += `<rect x="${e * 10 + 0.6}" y="${(n - 1 - p) * 10 + 0.6}" width="8.8" height="8.8" class="${weave.up(e, p) ? 'on' : 'off'}"/>`;
  s += `<path d="M-5 ${(n - 1 - now) * 10 + 2}l4 3l-4 3z" class="now"/>`;
  paper.setAttribute('viewBox', `-6 0 ${n * 10 + 6} ${n * 10}`);
  paper.setAttribute('aria-label', `Point paper of one repeat of ${weave.name}, ${n} ends by ${n} picks. Filled squares are warp up.`);
  paper.innerHTML = s;
  count.textContent = `Pick ${now + 1} of ${n}`;
}
function finish() { pick++; t = 0; if (!jersey) drawPaper(); }
function words() {
  note.textContent = jersey ? JERSEY.note : weave.note;
  stepBtn.textContent = jersey ? 'Knit one course' : 'Weave one pick';
  root.querySelectorAll('input[name=weave]').forEach((i) => { i.checked = i.value === (jersey ? JERSEY.id : weave.id); });
  label(); drawPaper();
}
function frame(now) {
  raf = 0;
  const dt = Math.min(60, now - (last || now)); last = now;
  // On a slow graphics chip, draw fewer pixels.
  if (dt > 34) { if (++slow > 25 && dpr > 0.8) { dpr = Math.max(0.75, dpr * 0.75); slow = 0; size(); } } else slow = Math.max(0, slow - 1);
  const to = jersey ? 1 : 0;
  if (wipe !== to) wipe = jersey ? Math.min(1, wipe + dt / 1500) : Math.max(0, wipe - dt / 1500);
  if (playing && auto) { turn += dt; if (turn > TURN_MS) { turn = 0; jersey = !jersey; words(); } }
  if (jersey && wipe === 1) {
    if (playing) kn = (kn + dt * 0.0005) % 5700;
    if (stepping) { const k = Math.min(1 - t, dt / 900); kn += k; t += k; if (t >= 0.999) { t = 0; stepping = false; } }
  } else if (playing || stepping) { t += dt / (playing ? PICK_MS : PICK_MS * 0.6); if (t >= 1) { finish(); stepping = false; } }
  if (sweep < 90) sweep += dt * 0.034;
  for (const i of [0, 1]) light[i] += (goal[i] - light[i]) * Math.min(1, dt * 0.005);
  draw(); run();
}
const moving = () => playing || wipe !== (jersey ? 1 : 0) || stepping || sweep < 90 || Math.abs(goal[0] - light[0]) + Math.abs(goal[1] - light[1]) > 0.002;
function run() { if (!raf && gl && visible && !document.hidden && moving()) raf = requestAnimationFrame(frame); if (!raf) last = 0; }
function label() { playBtn.textContent = playing ? 'Pause' : 'Play'; playBtn.hidden = calm.matches; }

root.querySelectorAll('input[name=weave]').forEach((i) => i.addEventListener('change', () => {
  auto = false; stepping = false;
  const was = jersey; jersey = i.value === JERSEY.id;
  if (jersey) { t = 0; if (calm.matches) wipe = 1; words(); draw(); run(); return; }
  old = weave; weave = WEAVES.find((w) => w.id === i.value);
  pick = 0; t = 0; if (was && calm.matches) wipe = 0; words();
  if (gl && was) { tex(1, weave); tex(0, weave); sweep = 1e4; draw(); run(); } else if (gl) { tex(1, old); tex(0, weave); sweep = calm.matches ? 1e4 : 0; draw(); run(); }
}));
near.addEventListener('input', () => { draw(); });
playBtn.addEventListener('click', () => { playing = !playing; stepping = false; label(); run(); });
stepBtn.addEventListener('click', () => {
  playing = false; label();
  if (calm.matches) { if (jersey) kn += 1; else finish(); draw(); return; }
  if (stepping && !jersey) finish();
  stepping = true; run();
});
root.addEventListener('pointermove', (e) => {
  if (calm.matches) return;
  const r = canvas.getBoundingClientRect();
  goal = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  if (wide.matches) goal[0] = 0.42 + goal[0] * 0.5;
  run();
});
root.addEventListener('pointerleave', () => { goal = [0.7, 0.55]; run(); });
calm.addEventListener('change', () => { playing = !calm.matches; stepping = false; t = 0; label(); draw(); run(); });
document.addEventListener('visibilitychange', run);
new IntersectionObserver(([x]) => { visible = x.isIntersecting; run(); }).observe(canvas);
new ResizeObserver(() => { size(); draw(); }).observe(canvas);

if (!wide.matches) near.value = 7; // finer cloth on small screens
const picked = root.querySelector('input[name=weave]:checked'); // browsers may restore a choice
weave = WEAVES.find((w) => w.id === picked?.value) || weave;
let ok = false;
try { ok = start(); } catch (err) { gl = null; console.warn('Showing a still picture of the cloth instead.', err.message); }
if (ok) { size(); draw(); root.classList.add('live'); } else root.classList.add('still');
words(); run();
