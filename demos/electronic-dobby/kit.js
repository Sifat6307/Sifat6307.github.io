// materials and casting helpers: weathered iron, enamel, steel, wood
import * as T from 'three';
import {toCreasedNormals,mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const PI=Math.PI;
const GL=`
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.55+ns(p*2.13+7.)*.29+ns(p*4.7+3.)*.16;}
vec3 bmp(vec3 vp,vec3 n,float h){vec3 dx=dFdx(vp),dy=dFdy(vp);vec3 r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}
`;
// o: color, metal, rough, grime 0..1, rust 0..1, chip 0..1, bump, scale, stretch [x,y,z]
export function wm(o){
  const m=new T.MeshStandardMaterial({color:o.color,metalness:o.metal??.8,roughness:o.rough??.5,side:o.side??T.FrontSide,vertexColors:!!o.vc,transparent:!!o.op,opacity:o.op??1});
  const f=x=>Number(x).toFixed(4),s=o.stretch||[1,1,1],c=new T.Color(o.chipColor??0x8a8680);
  m.onBeforeCompile=q=>{
    q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;\n#ifdef USE_INSTANCING\nvOP+=instanceMatrix[3].xyz*1.7;\n#endif');
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;float wG,wC,wH;'+GL)
     .replace('#include <color_fragment>',`#include <color_fragment>
      {vec3 p=vOP*vec3(${s.map(f).join(',')})*${f(o.scale??1)};float a=fb(p*.55+11.),b=fb(p*2.6),c=ns(p*9.);
       diffuseColor.rgb*=mix(${f(1-(o.vary??.35))},${f(1+(o.vary??.35)*.55)},b);
       wG=smoothstep(.42,.78,a+(b-.5)*.35)*${f(o.grime??.5)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.014,.010),wG);
       float r=smoothstep(.56,.8,fb(p*1.1+31.)+(c-.5)*.25)*${f(o.rust??0)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.062,.022),r);
       wC=smoothstep(.69,.72,fb(p*4.2+53.)+(c-.5)*.16)*${f(o.chip??0)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${f(c.r)},${f(c.g)},${f(c.b)})*.55,wC);
       wH=(b*.6+c*.4)*${f(o.bump??.02)}-wC*.012;}`)
     .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(fb(vOP*${f((o.scale??1)*3.1)})-.5)*${f(o.rv??.3)}+wG*.12-wC*.1,.08,1.);`)
     .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.9,wC);metalnessFactor*=1.-wG*.6;')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=bmp(-vViewPosition,normal,wH);');
  };
  m.customProgramCacheKey=()=>JSON.stringify(o);return m}
export const M={
  green:wm({color:0x3a5745,metal:.05,rough:.46,grime:.5,rust:.12,chip:.45,bump:.022,scale:.55,vary:.22,chipColor:0x9a958c}),
  iron:wm({color:0xa39d92,metal:.8,rough:.46,grime:.4,rust:.2,bump:.02,scale:1.1}),
  web:wm({color:0x7a756c,metal:.6,rough:.56,grime:.5,rust:.28,bump:.03,scale:1.2}),
  tooth:wm({color:0xd6d1c6,metal:.9,rough:.34,grime:.22,rust:.05,bump:.01,scale:1.4}),
  steel:wm({color:0xdedbd4,metal:.95,rough:.27,grime:.18,rust:.05,bump:.005,scale:.9}),
  dark:wm({color:0x86817a,metal:.75,rough:.48,grime:.42,rust:.2,bump:.015,scale:1}),
  brass:wm({color:0xcfa659,metal:1,rough:.32,grime:.3,bump:.01,scale:1.5}),
  red:wm({color:0x7d2a20,metal:.08,rough:.5,grime:.45,rust:.1,chip:.6,bump:.02,scale:1.7,vary:.25,chipColor:0x9a958c}),
  wood:wm({color:0x9a6d42,metal:0,rough:.5,grime:.4,bump:.015,scale:.9,vary:.6,stretch:[3,3,.12]}),
  sand:wm({color:0x84705a,metal:0,rough:.95,grime:.2,bump:.05,scale:4,vary:.5}),
  leather:wm({color:0x5e3a24,metal:0,rough:.75,grime:.35,bump:.02,scale:1.5}),
  chalk:new T.MeshStandardMaterial({color:0xf4f1e6,roughness:1})
};
const fin=(g,a=.6)=>toCreasedNormals(g,a);
export const mk=(g,m,p,par)=>{const o=new T.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=o.receiveShadow=true;par&&par.add(o);return o};
// extruded casting with rounded edges, centred on z
export function cast(sh,d,b=.06,cs=14){const g=new T.ExtrudeGeometry(sh,{depth:Math.max(.01,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:3,curveSegments:cs});g.translate(0,0,-(d/2-b));return g}
export const casting=(sh,d,b,cs)=>fin(cast(sh,d,b,cs));
// turned part: profile [[radius,z],...] revolved about z
export function turn(prof,seg=48){const g=new T.LatheGeometry(prof.map(([r,z])=>new T.Vector2(r,z)),seg);g.rotateX(PI/2);const h=g.index?g.toNonIndexed():g;return fin(h,.5)}
export const rod=(r,z0,z1,c=.05)=>turn([[0,z0],[r-c,z0],[r,z0+c],[r,z1-c],[r-c,z1],[0,z1]],Math.max(20,Math.min(56,Math.round(r*30))));
// flat bar whose centre line runs through pts with half-widths w
export function limb(pts,w,n=40){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],0))),L=[],R=[];const W=t=>{const x=t*(w.length-1),i=Math.min(w.length-2,Math.floor(x));return w[i]+(w[i+1]-w[i])*(x-i)};
  for(let i=0;i<=n;i++){const t=i/n,p=c.getPoint(t),d=c.getTangent(t),k=W(t);L.push([p.x-d.y*k,p.y+d.x*k]);R.push([p.x+d.y*k,p.y-d.x*k])}
  const s=new T.Shape();L.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const cap=(a,b)=>{const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,r=Math.hypot(a[0]-b[0],a[1]-b[1])/2,q=Math.atan2(a[1]-y,a[0]-x);for(let i=1;i<10;i++){const e=q-PI*i/10;s.lineTo(x+r*Math.cos(e),y+r*Math.sin(e))}};
  cap(L[n],R[n]);for(let i=n;i>=0;i--)s.lineTo(...R[i]);cap(R[0],L[0]);s.closePath();return s}
export function rrect(s,x0,y0,x1,y1,r){s.moveTo(x0+r,y0);s.lineTo(x1-r,y0);s.absarc(x1-r,y0+r,r,-PI/2,0,false);s.lineTo(x1,y1-r);s.absarc(x1-r,y1-r,r,0,PI/2,false);s.lineTo(x0+r,y1);s.absarc(x0+r,y1-r,r,PI/2,PI,false);s.lineTo(x0,y0+r);s.absarc(x0+r,y0+r,r,PI,PI*1.5,false);return s}
export const rbox=(w,h,d,r=.12)=>casting(rrect(new T.Shape(),-w/2,-h/2,w/2,h/2,Math.min(r,w/2.01,h/2.01)),d,Math.min(r,d/2.1)*.8,6);
// hexagon nut with washer and stud end, facing +z
const nutG=(()=>{const s=new T.Shape();for(let i=0;i<6;i++){const a=i*PI/3;i?s.lineTo(Math.cos(a),Math.sin(a)):s.moveTo(1,0)}s.closePath();const a=cast(s,.8,.12);a.translate(0,0,.55);const w=turn([[0,0],[1.35,0],[1.35,.14],[0,.14]],28),b=turn([[0,.9],[.52,.9],[.52,1.35],[.42,1.45],[0,1.45]],18);[a,w,b].forEach(g=>{for(const k of Object.keys(g.attributes))if(k!='position')g.deleteAttribute(k)});return fin(mergeGeometries([a.index?a.toNonIndexed():a,w.index?w.toNonIndexed():w,b.index?b.toNonIndexed():b]))})();
export const nut=(r,p,par,m=M.dark)=>{const o=mk(nutG,m,p,par);o.scale.setScalar(r);o.rotation.z=(p[0]*7+p[1]*3)%1;return o};
const pol=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
// cast spur gear: toothed rim, web or arms, hub with key and set screw
export function gear(N,m,w,o={}){const G=new T.Group(),ra=(N/2+1)*m,rp=N/2*m,rd=(N/2-1.2)*m,q=PI/(2*N)*.94,s=new T.Shape(),bore=o.bore||.3,hub=Math.min(o.hub||bore*2.1,rd-.12),rim=rd-Math.max(.22,m*2.2);
  for(let i=0;i<N;i++){const a=i*2*PI/N;[[rd,-q*1.5],[rd+(rp-rd)*.5,-q*1.22],[rp,-q],[rp+(ra-rp)*.6,-q*.72],[ra,-q*.46],[ra,q*.46],[rp+(ra-rp)*.6,q*.72],[rp,q],[rd+(rp-rd)*.5,q*1.22],[rd,q*1.5]].forEach(([r,t],j)=>{const p=pol(r,a+t);i+j?s.lineTo(...p):s.moveTo(...p)})}s.closePath();
  const big=rim-hub>.75,h=new T.Path();h.absarc(0,0,big?rim:bore*.9,0,2*PI,true);s.holes.push(h);
  mk(fin(cast(s,w,Math.min(.035,m*.3),big?40:20),.55),[o.web||M.web,M.tooth],null,G);
  const hw=w/2+.14;mk(turn([[bore*.9,-hw],[hub-.06,-hw],[hub,-hw+.06],[hub,hw-.06],[hub-.06,hw],[bore*.9,hw]],40),o.web||M.web,null,G);
  if(big){mk(turn([[rim+.02,-w*.36],[rim-.12,-w*.3],[rim-.12,w*.3],[rim+.02,w*.36]],72),o.web||M.web,null,G);
    const n=rim>3?6:rim>2?5:4;for(let i=0;i<n;i++){const a=i*2*PI/n+.3,L=rim-hub+.16,k=Math.min(.42,rim*.12)+.08,sh=new T.Shape();sh.moveTo(hub-.08,-k);sh.quadraticCurveTo(hub+L*.5,-k*.62,rim-.04,-k*.8);sh.lineTo(rim-.04,k*.8);sh.quadraticCurveTo(hub+L*.5,k*.62,hub-.08,k);sh.closePath();const g=casting(sh,w*.5,.09,10);mk(g,o.web||M.web,null,G).rotation.z=a}}
  if(o.key!==0){mk(rbox(.16,.16,hw*2+.06,.02),M.steel,[0,bore+.02,0],G)}
  // chalk mark so the slow turning can be seen
  const c=new T.Shape(),r0=big?rim+.02:hub+.05,r1=rd-.03,da=Math.max(.05/r1,.09/Math.max(r1,.5));c.absarc(0,0,r1,-da,da,false);c.absarc(0,0,r0,da,-da,true);c.closePath();const cg=new T.ShapeGeometry(c);mk(cg,M.chalk,[0,0,w/2+.012],G).castShadow=false;
  return G}
// ratchet turning clockwise; steep face at local angle 0 looks counter-clockwise
export const rprof=(a,N,r0,r1)=>{const p=2*PI/N,t=(((a%p)+p)%p)/p;return r0+(r1-r0)*Math.min(1,t/.97)};
export function ratchet(N,r0,r1,w,bore){const G=new T.Group(),s=new T.Shape(),p=2*PI/N;for(let i=0;i<N;i++){const a=i*p;const A=pol(r1,a-.012),B=pol(r0,a);i?s.lineTo(...A):s.moveTo(...A);s.lineTo(...B);for(let j=1;j<4;j++)s.lineTo(...pol(r0+(r1-r0)*j/4,a+p*j/4*.97))}s.closePath();mk(fin(cast(s,w,.03),.5),[M.iron,M.tooth],null,G);
  mk(turn([[bore,-w/2-.1],[bore*2,-w/2-.1],[bore*2,w/2+.16],[bore,w/2+.16]],36),M.web,null,G);const c=new T.Shape();c.absarc(0,0,r0-.06,-.045,.045,false);c.absarc(0,0,bore*2.1,.09,-.09,true);c.closePath();mk(new T.ShapeGeometry(c),M.chalk,[0,0,w/2+.012],G);return G}
// weaving-shed surroundings, used for background and reflections
export function shed(){const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d');let g=x.createLinearGradient(0,0,0,1024);g.addColorStop(0,'#8b8f88');g.addColorStop(.28,'#5d5f58');g.addColorStop(.5,'#3b3a34');g.addColorStop(.52,'#2a2620');g.addColorStop(1,'#1a1713');x.fillStyle=g;x.fillRect(0,0,2048,1024);
  x.filter='blur(7px)';for(let i=0;i<9;i++){const u=i*228+40;x.fillStyle='#e9eee9';x.fillRect(u,60,130,150);x.fillStyle='#4a4b45';for(let j=1;j<4;j++)x.fillRect(u+j*32,60,5,150);x.fillRect(u,130,130,5)}
  for(let i=0;i<7;i++){const u=i*293+90;x.fillStyle='#c9d3cf';x.fillRect(u,300,96,150);x.fillStyle='#37362f';x.fillRect(u+45,300,6,150);x.fillRect(u,350,96,5);x.fillRect(u,400,96,5)}
  x.fillStyle='#2b2a25';for(let i=0;i<12;i++)x.fillRect(i*171+20,210,16,310);x.filter='blur(10px)';for(let i=0;i<16;i++){const u=i*128;x.fillStyle=i%2?'#1f2c23':'#26231d';x.fillRect(u,455,100,75);x.fillStyle='#5b4a33';x.fillRect(u,470,104,8);x.fillStyle='#8d8877';x.fillRect(u+16,484,70,16)}
  const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;return t}
export function clothTex(bgc='#8f8672'){const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),k=n/16;x.fillStyle=bgc;x.fillRect(0,0,n,n);for(let i=0;i<16;i++)for(let j=0;j<16;j++){const v=212+Math.random()*26;x.fillStyle=`rgb(${v},${v-8},${v-28})`;(i+j)%2?x.fillRect(i*k+2,j*k-3,k-4,k+6):0}
  for(let i=0;i<16;i++)for(let j=0;j<16;j++)if((i+j)%2==0){const v=222+Math.random()*24;x.fillStyle=`rgb(${v},${v-7},${v-25})`;x.fillRect(i*k-3,j*k+2,k+6,k-4)}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t}

// bright modern weaving hall
export function hall(){const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,1024);g.addColorStop(0,'#9ba2a5');g.addColorStop(.4,'#c3c9ca');g.addColorStop(.5,'#aab1b3');g.addColorStop(.52,'#7b8284');g.addColorStop(1,'#5d6365');x.fillStyle=g;x.fillRect(0,0,2048,1024);x.filter='blur(5px)';x.fillStyle='#fff';for(let i=0;i<8;i++){x.fillRect(i*256+60,40,46,300);x.fillRect(i*256+160,150,24,210)}x.filter='blur(9px)';for(let i=0;i<14;i++){const u=i*146;x.fillStyle='#dfe4e4';x.fillRect(u,452,118,84);x.fillStyle='#38424a';x.fillRect(u+12,470,60,26);x.fillStyle='#2d5f86';x.fillRect(u,520,118,10)}const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;return t}
export const N={
  body:wm({color:0xb9bfbd,metal:.05,rough:.42,grime:.14,bump:.004,scale:.25,vary:.06}),
  blue:wm({color:0x24506f,metal:.1,rough:.42,grime:.15,bump:.004,scale:.3,vary:.08}),
  grey:wm({color:0x59626a,metal:.3,rough:.5,grime:.2,bump:.006,scale:.6,vary:.12}),
  alu:wm({color:0xcfd3d5,metal:.95,rough:.36,grime:.1,bump:.004,scale:1.2,vary:.1,stretch:[.15,3,3]}),
  chrome:wm({color:0xe6e8ea,metal:1,rough:.14,grime:.06,bump:.001,scale:1,vary:.05,rv:.1}),
  black:wm({color:0x1b1e21,metal:.05,rough:.5,grime:.05,bump:.006,scale:2,vary:.2}),
  rubber:wm({color:0x2a2c2e,metal:0,rough:.85,grime:.1,bump:.03,scale:4,vary:.2}),
  cer:wm({color:0xf3f2ec,metal:0,rough:.25,grime:.05,bump:0,scale:1,vary:.04})
};
