import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {CH} from './steps.js';
import {drawCut, drawWhy} from './flat.js';

/* ---------- machine data (metres). X = drum axis, Z = creel(-) to beam(+), Y = up ---------- */
const N=80, REP=20, SEC=6, W=.32, X0=-.9, R0=.5, H=.12, A=11*Math.PI/180, TAN=Math.tan(A), DY=.9;
const cen=(i,h)=>X0+(i+.5)*W-h/TAN;
const COL={i:'#1d2f6f',w:'#f1ede2',b:'#b5402f'};
const PAT='iiiiiwwwbbbbwwwiiiii';
const colOf=e=>COL[PAT[e%REP]];
const Z={gate:-4.95,rod1:-2.44,rod2:-2.28,lease:-2.05,vee:-1.66,roll:-1.12,defl:-.8,board:-4.75};
const SM=.205, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const $=i=>document.getElementById(i);
const HERO={side:1,c:1,t:3}; HERO.e=40+HERO.c*4+HERO.t;
const colZ=c=>-5.2-c*.36, tierY=t=>.55+t*.36;

/* ---------- renderer ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.95;
$('stage').append(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color('#c9d0cd');S.fog=new THREE.Fog('#c9d0cd',11,26);
const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(36,1,.02,60);
const sun=new THREE.DirectionalLight('#fff6e6',2.1);sun.position.set(3,7,-4);sun.target.position.set(0,.4,-2);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:18});sun.shadow.bias=-.0004;sun.shadow.normalBias=.015;
S.add(sun,sun.target,new THREE.HemisphereLight('#eef4f2','#70706a',.5));

const M=(c,r=.5,m=0,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMapIntensity:.8,...o});
const teal=M('#0f6b5c',.42,.15),dark=M('#23292b',.55,.3),grey=M('#b9bfbd',.45,.2),steel=M('#dde1e2',.26,.6),alu=M('#d3d8d8',.42,.3),
 rub=M('#3a3f41',.85),yel=M('#e0a915',.5),cer=M('#f7f4ea',.18),brass=M('#b9903e',.3,.9),red=M('#b02a20',.5),kraft=M('#b89468',.85);

function put(m,x,y,z,p=S,sh=true){m.position.set(x,y,z);m.castShadow=m.receiveShadow=sh;p.add(m);return m}
const box=(w,h,d,mt,x,y,z,p,r=.012)=>put(new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)),mt),x,y,z,p);
function cyl(r,l,ax,mt,x,y,z,p,seg=28,r2=r){const g=new THREE.CylinderGeometry(r2,r,l,seg);if(ax==='x')g.rotateZ(-Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);return put(new THREE.Mesh(g,mt),x,y,z,p)}
function inst(g,mt,n,f,p=S,sh=true){const m=new THREE.InstancedMesh(g,mt,n),o=new THREE.Object3D();for(let i=0;i<n;i++){o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);f(o,i,m);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.castShadow=m.receiveShadow=sh;m.frustumCulled=false;p.add(m);return m}
function rod(mt,r=.006,p=S){const m=cyl(1,1,'y',mt,0,0,0,p,10);m.userData.r=r;return m}
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_u=new THREE.Vector3(0,1,0);
function span(m,a,b){_a.set(...a);_b.set(...b);m.position.copy(_a).add(_b).multiplyScalar(.5);const l=_b.sub(_a).length();m.scale.set(m.userData.r,l,m.userData.r);m.quaternion.setFromUnitVectors(_u,_b.normalize())}
function canvasTex(w,h,f,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=R.capabilities.getMaxAnisotropy();return t}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---------- mill hall ---------- */
{const ft=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#9ba39f';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=140+rnd()*40|0;g.fillStyle=`rgba(${v},${v+5},${v},.25)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3)}g.strokeStyle='rgba(60,70,66,.35)';g.lineWidth=2;g.strokeRect(0,0,w,h)});ft.repeat.set(12,12);
const f=new THREE.Mesh(new THREE.PlaneGeometry(40,40),M('#ffffff',.42,.05,{map:ft}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;S.add(f);
const wall=M('#dfe3df',.9);for(const[w,x,z,ry]of[[18,0,8,Math.PI],[18,0,-14,0],[22,-9,-3,Math.PI/2],[22,9,-3,-Math.PI/2]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,5),wall);p.position.set(x,2.5,z);p.rotation.y=ry;p.receiveShadow=true;S.add(p)}
const lamp=new THREE.MeshBasicMaterial({color:'#ffffff'});
for(const x of[-8.6])for(const z of[-11,-6.5,-2,2.5])box(.34,5,.34,M('#c4cac6',.85),x,2.5,z);
for(const x of[-2.6,2.6])for(let z=-12;z<7;z+=2.6){const l=box(.16,.06,1.8,lamp,x,4.6,z);l.castShadow=false}
for(const x of[-2.35,2.35]){const l=new THREE.Mesh(new THREE.PlaneGeometry(.07,13),M('#e0a915',.7));l.rotation.x=-Math.PI/2;l.position.set(x,.004,-3.6);l.receiveShadow=true;S.add(l)}}

/* ---------- yarn renderer: camera-facing strands with visible, moving twist ---------- */
const yU={travel:{value:0},res:{value:1},px:{value:.7}};
class Yarns{
 constructor(n,p,rad,colf,reveal,parent=S){this.n=n;this.p=p;const v=n*p*2,g=this.g=new THREE.BufferGeometry();
  const at=(k,s,dyn)=>{const a=new THREE.BufferAttribute(new Float32Array(v*s),s);if(dyn)a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a.array};
  this.pos=at('position',3,1);this.tan=at('tan',3,1);this.arc=at('arc',1,1);this.st=at('st',1,1);this.wd=at('wd',1,1);const idn=at('idn',1);this.w=new Float32Array(n*p).fill(1);const sd=at('sd',1),c=at('col',3),ph=at('ph',1),idx=[],q=new THREE.Color();
  for(let i=0;i<n;i++){q.set(colf(i));const f=rnd();for(let j=0;j<p;j++){const o=(i*p+j)*2;for(let k=0;k<2;k++){sd[o+k]=k?1:-1;ph[o+k]=f;idn[o+k]=i;c[(o+k)*3]=q.r;c[(o+k)*3+1]=q.g;c[(o+k)*3+2]=q.b}if(j<p-1)idx.push(o,o+1,o+2,o+1,o+3,o+2)}}
  g.setIndex(idx);this.P=new Float32Array(n*p*3);this.T=new Float32Array(n*p);
  this.mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...yU,rad:{value:rad},reveal:{value:reveal},hl:{value:-1}},
  vertexShader:`attribute vec3 tan;attribute vec3 col;attribute float arc,st,sd,ph,wd,idn;varying float vI;uniform float rad,res,px,hl;varying float vS,vA,vT,vP;varying vec3 vC;varying float vUp;
  void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 d=normalize(mat3(modelViewMatrix)*tan);vec3 s=normalize(cross(d,normalize(-m.xyz)));
  float w=max(rad*wd,px*(-m.z)/(projectionMatrix[1][1]*res))*((hl>-.5&&abs(idn-hl)<.5)?2.4:1.);m.xyz+=s*sd*w;vS=sd;vA=arc;vT=st;vI=idn;vC=col;vP=ph;vUp=(viewMatrix*vec4(0.,1.,0.,0.)).x*s.x+(viewMatrix*vec4(0.,1.,0.,0.)).y*s.y;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float travel,reveal,hl;varying float vI;varying float vS,vA,vT,vP,vUp;varying vec3 vC;
  void main(){if(vT>reveal)discard;float a=vA-travel;float f=a*900.+vS*2.2;float k=1.-smoothstep(.6,2.4,fwidth(f));
  float n=sqrt(max(0.,1.-vS*vS));float l=.42+.62*n+.22*vS*vUp;l*=1.-k*.22*(.5+.5*sin(f));
  float g=fract(a*2.6+vP);l*=1.-.28*smoothstep(.0,.02,g)*(1.-smoothstep(.05,.08,g));
  vec3 cc=vC;if(hl>-.5&&abs(vI-hl)>.5)cc=vec3(.50,.53,.51);else if(hl>-.5)cc=vec3(1.,.13,.01);gl_FragColor=vec4(cc*l*1.02,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
  this.mesh=new THREE.Mesh(g,this.mat);this.mesh.frustumCulled=false;parent.add(this.mesh)}
 set(i,j,x,y,z,s,w=1){const o=i*this.p+j;this.w[o]=w;this.P[o*3]=x;this.P[o*3+1]=y;this.P[o*3+2]=z;this.T[o]=s}
 done(){const{P,p,n}=this;for(let i=0;i<n;i++){let L=0;for(let j=0;j<p;j++){const o=i*p+j,a=(j?o-1:o)*3,b=(j<p-1?o+1:o)*3,q=o*3;let tx=P[b]-P[a],ty=P[b+1]-P[a+1],tz=P[b+2]-P[a+2];const m=Math.hypot(tx,ty,tz)||1;
   if(j)L+=Math.hypot(P[q]-P[q-3],P[q+1]-P[q-2],P[q+2]-P[q-1]);
   for(let k=0;k<2;k++){const v=o*2+k;this.pos[v*3]=P[q];this.pos[v*3+1]=P[q+1];this.pos[v*3+2]=P[q+2];this.tan[v*3]=tx/m;this.tan[v*3+1]=ty/m;this.tan[v*3+2]=tz/m;this.arc[v]=L;this.st[v]=this.T[o];this.wd[v]=this.w[o]}}}
  for(const k of['position','tan','arc','st','wd'])this.g.attributes[k].needsUpdate=true}
}
/* common tangent of two circles in the Z-Y side view; s=+1 anticlockwise, -1 clockwise */
function tangent(a,b){const du=b[0]-a[0],dv=b[1]-a[1],D=Math.hypot(du,dv),k=b[3]*b[2]-a[3]*a[2],th=Math.atan2(dv,du)-Math.asin(clamp(k/D,-1,1)),nx=-Math.sin(th),ny=Math.cos(th);
 return[[a[0]-a[3]*a[2]*nx,a[1]-a[3]*a[2]*ny],[b[0]-b[3]*b[2]*nx,b[1]-b[3]*b[2]*ny]]}
function arcPts(c,p,q,n){let a=Math.atan2(p[1]-c[1],p[0]-c[0]),b=Math.atan2(q[1]-c[1],q[0]-c[0]);if(c[3]>0){while(b<a)b+=Math.PI*2}else while(b>a)b-=Math.PI*2;
 return Array.from({length:n},(_,i)=>{const t=lerp(a,b,i/(n-1));return[c[0]+c[2]*Math.cos(t),c[1]+c[2]*Math.sin(t)]})}

/* ---------- creel ---------- */
const creel=new THREE.Group();S.add(creel);
let wires,eyes,lens;
{const fr=M('#dfe4e1',.4,.25);
for(const s of[-1,1]){for(let c=0;c<=10;c++)box(.035,1.95,.035,fr,s*.7,.98,colZ(c)+.18,creel,.004);
 for(let t=0;t<4;t++)box(.03,.03,3.64,fr,s*.7,tierY(t)-.0,colZ(4.5),creel,.004);
 for(let c=0;c<10;c++)box(.03,1.75,.045,alu,s*1.2,.98,colZ(c)-.075,creel,.004);
 box(.06,.06,3.7,teal,s*1.2,.09,colZ(4.5),creel);box(.06,.05,3.7,teal,s*1.2,1.88,colZ(4.5),creel);box(.09,.07,3.7,teal,s*.7,.05,colZ(4.5),creel);box(.06,.05,3.7,teal,s*.7,1.95,colZ(4.5),creel);
 for(let c=0;c<=10;c+=5)box(.5,.04,.04,teal,s*.95,1.92,colZ(c)+.18,creel);
 box(.05,1.75,.05,teal,s*1.24,.95,Z.board,creel);box(.05,1.75,.05,teal,s*1.52,.95,Z.board,creel);
 for(let t=0;t<4;t++)box(.27,.045,.012,grey,s*1.38,tierY(t)+.05,Z.board,creel,.003);box(.33,.05,.1,teal,s*1.38,.06,Z.board,creel)}
box(1.46,.05,.05,teal,0,1.95,colZ(0)+.18,creel);box(1.46,.05,.05,teal,0,1.95,colZ(9)-.18,creel);
const each=(i)=>({s:i<40?-1:1,c:(i%40)>>2,t:i%4}),end=o=>o.s<0?(9-o.c)*4+o.t:40+o.c*4+o.t;
const wt=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(const d of[1,-1]){g.strokeStyle=d>0?'rgba(0,0,0,.2)':'rgba(255,255,255,.55)';g.lineWidth=1.4;for(let y=-h;y<h*2;y+=8){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+d*64);g.stroke()}}});wt.repeat.set(2,1);
const prof=[[.028,0],[.082,.002],[.086,.012],[.066,.158],[.06,.166],[.024,.168]].map(p=>new THREE.Vector2(...p));
const pk=inst(new THREE.LatheGeometry(prof,36),new THREE.MeshStandardMaterial({map:wt,bumpMap:wt,bumpScale:.6,roughness:.95,envMapIntensity:.5}),80,(o,i,m)=>{const q=each(i);o.position.set(q.s*.755,tierY(q.t),colZ(q.c));o.rotation.z=-q.s*Math.PI/2;m.setColorAt(i,new THREE.Color(colOf(end(q))))},creel);
inst(new THREE.CylinderGeometry(.019,.03,.2,20),kraft,80,(o,i)=>{const q=each(i);o.position.set(q.s*.845,tierY(q.t),colZ(q.c));o.rotation.z=-q.s*Math.PI/2},creel);
inst(new THREE.CylinderGeometry(.007,.007,.12,10),steel,80,(o,i)=>{const q=each(i);o.position.set(q.s*.74,tierY(q.t),colZ(q.c));o.rotation.z=Math.PI/2},creel);
/* tensioner unit: base plate, post, two discs, weight, eyelets, drop wire, lamp */
const at=(o,i,dx,dy,dz)=>{const q=each(i);o.position.set(q.s*(1.2+dx),tierY(q.t)+dy,colZ(q.c)+dz)};
inst(new RoundedBoxGeometry(.17,.012,.075,2,.004),dark,80,(o,i)=>at(o,i,0,-.022,-.008),creel);
inst(new RoundedBoxGeometry(.05,.05,.03,2,.005),dark,80,(o,i)=>at(o,i,0,-.04,-.045),creel);
inst(new THREE.CylinderGeometry(.0055,.0055,.05,16),steel,80,(o,i)=>at(o,i,0,.002,0),creel);
const dg=new THREE.LatheGeometry([[.006,0],[.026,0],[.0305,.0018],[.032,.0036],[.0305,.0036],[.025,.0018],[.006,.0018]].map(p=>new THREE.Vector2(...p)),36);
inst(dg,steel,80,(o,i)=>{at(o,i,0,-.0016,0);o.rotation.x=Math.PI},creel);
inst(dg,steel,80,(o,i)=>at(o,i,0,.0016,0),creel);
inst(new THREE.CylinderGeometry(.017,.017,.009,6),brass,80,(o,i)=>at(o,i,0,.008,0),creel);
const ey=new THREE.TorusGeometry(.0065,.0028,10,20);ey.rotateY(Math.PI/2);
inst(ey,cer,160,(o,i)=>at(o,i%80,i<80?-.075:.055,0,.007),creel);
inst(new THREE.BoxGeometry(.004,.018,.006),dark,160,(o,i)=>at(o,i%80,i<80?-.075:.055,-.014,.007),creel);
/* stop motion at the creel gate: each end passes the eye of its own drop wire, above a metal contact bar */
const gy=t=>tierY(t)+.05,gx=(s,c)=>s*(1.283+c*.021);
for(const s of[-1,1]){for(let t=0;t<4;t++){box(.27,.014,.012,brass,s*1.38,gy(t)-.036,Z.gate,creel,.002);box(.27,.018,.014,dark,s*1.38,gy(t)-.014,Z.gate-.062,creel,.003);
  for(const x of[1.24,1.52]){box(.012,.075,.3,grey,s*x,gy(t)-.024,Z.gate+.075,creel,.003);cyl(.006,.02,'x',dark,s*x,gy(t)-.036,Z.gate,creel,12)}}
 box(.07,.09,.05,dark,s*1.52,1.93,Z.board,creel,.008);box(.04,.18,.03,teal,s*1.52,1.84,Z.board,creel,.004)}
const wg=new THREE.CylinderGeometry(.0011,.0011,.0625,8);wg.rotateX(Math.PI/2-.15);wg.translate(0,.0046,.0305);const eg=new THREE.TorusGeometry(.0048,.0013,8,20);eg.translate(0,.014,.062);
const wp=(o,i,d=0)=>{const q=each(i);o.position.set(gx(q.s,q.c),gy(q.t)-.014,Z.gate-.062);o.rotation.set(d,0,0)};
wires=inst(wg,steel,80,(o,i)=>wp(o,i),creel);eyes=inst(eg,cer,80,(o,i)=>wp(o,i),creel);
wires.userData.drop=d=>{const o=new THREE.Object3D(),i=40+HERO.c*4+HERO.t;wp(o,i,d);o.updateMatrix();for(const m of[wires,eyes]){m.setMatrixAt(i,o.matrix);m.instanceMatrix.needsUpdate=true}};
lens=[-1,1].map(s=>{const m=cyl(.024,.03,'z',new THREE.MeshStandardMaterial({color:'#6d1510',roughness:.25,emissive:'#ff1c0c',emissiveIntensity:0}),s*1.52,1.935,Z.board+.035,creel,28);return m});
/* eyelet board at the creel mouth */
const ez=new THREE.TorusGeometry(.0055,.0025,8,18);inst(ez,cer,80,(o,i)=>{const q=each(i);o.position.set(q.s*(1.283+q.c*.021),tierY(q.t)+.05,Z.board+.007)},creel);const hg=new THREE.CircleGeometry(.0045,16),hm=new THREE.MeshBasicMaterial({color:'#15191a',side:THREE.DoubleSide});inst(hg,hm,160,(o,i)=>{const q=each(i%80);o.position.set(gx(q.s,q.c),gy(q.t),Z.board+(i<80?.0064:-.0064))},creel,false);inst(ez,cer,80,(o,i)=>{const q=each(i);o.position.set(gx(q.s,q.c),gy(q.t),Z.board-.007)},creel);
creel.userData.of=e=>{const s=e<40?-1:1,k=e<40?e:e-40,c=s<0?9-(k>>2):k>>2;return{s,c,t:k%4}}}

/* ---------- drum ---------- */
const drum=new THREE.Group();drum.position.set(0,DY,0);S.add(drum);
const brush=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#aab1ae';g.fillRect(0,0,w,h);for(let i=0;i<1600;i++){const v=130+rnd()*90|0;g.fillStyle=`rgba(${v},${v},${v},.14)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,40+rnd()*220)}g.fillStyle='rgba(30,36,36,.55)';for(let i=0;i<4;i++)g.fillRect(0,i*128,w,2)});
{const skin=M('#ffffff',.36,.25,{map:brush});
cyl(R0,2.1,'x',skin,X0+1.05,0,0,drum,96);
{const g=new THREE.CylinderGeometry(R0,R0+TAN,1,96,1);g.rotateZ(-Math.PI/2);const ct=brush.clone();ct.needsUpdate=true;put(new THREE.Mesh(g,M('#dfeae6',.34,.25,{map:ct})),X0-.5,0,0,drum)}
cyl(R0+TAN+.012,.035,'x',teal,X0-1.015,0,0,drum,96);cyl(R0+TAN-.1,.04,'x',dark,X0-1.03,0,0,drum,64);
cyl(R0-.02,.02,'x',teal,X0+2.11,0,0,drum,96);cyl(.09,4.1,'x',steel,-.32,0,0,drum,32);
for(let k=0;k<8;k++){const a=k/8*Math.PI*2;for(const x of[X0-1.055,X0+2.128]){const r=x<0?.36:.28;const m=box(.03,r*1.5,.07,dark,x,Math.cos(a)*r*.75+Math.cos(a)*.1,Math.sin(a)*r*.75+Math.sin(a)*.1,drum,.006);m.rotation.x=a}}
cyl(.3,.022,'x',steel,1.31,0,0,drum,64);
}
/* knot holes: a round bore with a narrow slot. The knot goes in at the bore and locks under the slot */
const knot=new THREE.Group();S.add(knot);let aBore=0;
function holes(a){aBore=a;const sh=new THREE.Shape();sh.absellipse(0,-.012,.03,.05,0,Math.PI*2);const h=new THREE.Path();h.absarc(0,.007,.0185,-1.27,Math.PI+1.27,false);h.lineTo(-.0055,-.042);h.absarc(0,-.042,.0055,Math.PI,Math.PI*2,false);h.lineTo(.0055,-.042);h.closePath();sh.holes.push(h);
 const pg=new THREE.ExtrudeGeometry(sh,{depth:.0022,bevelEnabled:true,bevelSize:.0012,bevelThickness:.0012,bevelSegments:2,curveSegments:28}),dk=new THREE.CircleGeometry(1,32);dk.scale(.0285,.0475,1);
 const n=SEC+1,f=(rad,dy)=>(o,i)=>{const t=a-dy;o.position.set(X0+(i+.5)*W,Math.sin(t)*(R0+rad),Math.cos(t)*(R0+rad));o.rotation.set(-t,0,Math.PI);o.scale.set(.85,.85,1)};
 inst(pg,alu,n-1,f(.0012,0),drum);inst(dk,new THREE.MeshBasicMaterial({color:'#0b0e0e'}),n-1,f(.0009,-.024),drum);
}
/* place of the knot. lift: held above the bore; slide: 0 at the bore, 1 locked at the end of the slot; pitch: 0 lying, 1 pointing into the hole */
const knotAt=s=>({a:aBore-.012+.066*s.slide-(s.roll||0),r:R0+.004+.1*s.lift,p:s.pitch*Math.PI/2});
/* tape that holds the cut end of a finished section on its own surface */
const tapes=Array.from({length:SEC},(_,i)=>{const g=new THREE.CylinderGeometry(R0+H+.0012,R0+H+.0012,W-.006,10,1,true,0,.1);g.rotateZ(-Math.PI/2);const m=put(new THREE.Mesh(g,M('#d9c79a',.7,0,{side:THREE.DoubleSide})),cen(i,H),0,0,drum);m.rotation.x=-.85;m.castShadow=false;return m});

/* wound sections: a ring whose cut is a parallelogram that leans on the taper */
const pxE=16;
function stripeTex(n,wd){return canvasTex(n*wd,256,(g,w,h)=>{for(let e=0;e<n;e++){g.fillStyle=colOf(e);g.fillRect(e*wd,0,wd,h);const q=g.createLinearGradient(e*wd,0,(e+1)*wd,0);q.addColorStop(0,'rgba(0,0,0,.34)');q.addColorStop(.35,'rgba(255,255,255,.2)');q.addColorStop(.6,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.34)');g.fillStyle=q;g.fillRect(e*wd,0,wd,h)}
 for(let i=0;i<n*14;i++){g.fillStyle=rnd()>.5?'rgba(255,255,255,.12)':'rgba(0,0,0,.16)';g.fillRect((rnd()*n|0)*wd+2,rnd()*h,wd-4,2+rnd()*12)}})}
const stripe=stripeTex(N,pxE);
const layT=canvasTex(64,256,(g,w,h)=>{for(let y=0;y<h;y+=8){const q=g.createLinearGradient(0,y,0,y+8);q.addColorStop(0,'#101a45');q.addColorStop(.4,'#4a60b4');q.addColorStop(1,'#182657');g.fillStyle=q;g.fillRect(0,y,w,8)}for(let i=0;i<260;i++){g.fillStyle='rgba(255,255,255,.12)';g.fillRect(rnd()*w,rnd()*h,3+rnd()*8,1)}});
const yarnM=new THREE.MeshStandardMaterial({map:stripe,roughness:.92,envMapIntensity:.25,emissive:'#fff',emissiveMap:stripe,emissiveIntensity:.16}),layM=new THREE.MeshStandardMaterial({map:layT,emissive:'#fff',emissiveMap:layT,emissiveIntensity:.14,roughness:.95,envMapIntensity:.4,side:THREE.DoubleSide});
const NT=96;
class Section{constructor(i){this.a=X0+i*W;const g=this.g=new THREE.BufferGeometry(),v=(NT+1)*6;this.po=new Float32Array(v*3);this.no=new Float32Array(v*3);const uv=new Float32Array(v*2),ix=[];
 for(let k=0;k<3;k++){const b=ix.length;for(let j=0;j<=NT;j++){const o=((NT+1)*2*k+j*2);uv.set(k?[j/NT*6,0,j/NT*6,1]:[0,j/NT,1,j/NT],o*2);if(j<NT)k===1?ix.push(o,o+1,o+2,o+1,o+3,o+2):ix.push(o,o+2,o+1,o+1,o+2,o+3)}g.addGroup(b,ix.length-b,k?1:0)}
 g.setIndex(ix);g.setAttribute('position',new THREE.BufferAttribute(this.po,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('normal',new THREE.BufferAttribute(this.no,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 const m1=yarnM.clone();m1.side=THREE.DoubleSide;this.m=new THREE.Mesh(g,[m1,layM]);this.m.castShadow=this.m.receiveShadow=true;this.m.frustumCulled=false;drum.add(this.m);this.h=-1}
 set(h){if(Math.abs(h-this.h)<1e-6)return;this.h=h;this.m.visible=h>.0004;if(!this.m.visible)return;const x=h/TAN,a=this.a,r=R0+h,rb=R0+.0005,l=Math.hypot(h,x),P=this.po,Q=this.no;
 for(let j=0;j<=NT;j++){const t=j/NT*Math.PI*2,c=Math.cos(t),s=Math.sin(t),w=(k,q,X,rr,nx,nr)=>{const o=((NT+1)*2*k+j*2+q)*3;P[o]=X;P[o+1]=rr*c;P[o+2]=rr*s;Q[o]=nx;Q[o+1]=nr*c;Q[o+2]=nr*s};
  w(0,0,a-x,r,0,1);w(0,1,a+W-x,r,0,1);w(1,0,a+W,rb,h/l,x/l);w(1,1,a+W-x,r,h/l,x/l);w(2,0,a,rb,-h/l,-x/l);w(2,1,a-x,r,-h/l,-x/l)}
 this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true}}
const secs=Array.from({length:SEC},(_,i)=>new Section(i));

/* ---------- drum frame, drive, brake, console ---------- */
const screen=document.createElement('canvas');screen.width=512;screen.height=320;const sg=screen.getContext('2d'),scT=new THREE.CanvasTexture(screen);scT.colorSpace=THREE.SRGBColorSpace;
{const base=dark;
box(.36,1.12,1.15,teal,-2.32,.56,0,S,.05);box(.3,1.12,.85,teal,1.62,.56,0,S,.05);box(.38,.14,1.0,grey,-2.32,1.16,0,S,.05);box(.32,.14,.7,grey,1.62,1.16,0,S,.05);
box(3.9,.16,.22,base,-.35,.1,.42);box(3.9,.16,.22,base,-.35,.1,-.42);
for(const x of[-2.12,1.45])cyl(.13,.06,'x',steel,x,DY,0,S,40);
box(.42,.5,.62,grey,-2.7,.3,.25,S,.04);cyl(.13,.42,'x',dark,-2.72,.72,.25,S,32);for(let i=0;i<7;i++)cyl(.142,.012,'x',grey,-2.88+i*.05,.72,.25,S,32);
box(.05,.2,.13,red,1.31,DY+.29,0,S,.01);box(.12,.1,.1,dark,1.38,DY+.34,0,S,.01);
box(.09,1.0,.09,grey,2.08,.5,-.95);box(.3,.04,.3,dark,2.08,.02,-.95);
const c=new THREE.Group();c.position.set(2.08,1.18,-.95);c.rotation.y=.95+Math.PI/2;S.add(c);box(.54,.4,.12,grey,0,0,0,c,.02);const s=new THREE.Mesh(new THREE.PlaneGeometry(.4,.25),new THREE.MeshBasicMaterial({map:scT}));s.position.set(-.03,.04,.062);c.add(s);
cyl(.022,.02,'z',red,.215,.1,.07,c);cyl(.014,.02,'z',M('#2f9a5a',.4),.215,.03,.07,c);cyl(.014,.02,'z',yel,.215,-.03,.07,c);
cyl(.012,.5,'y',grey,-2.32,1.48,-.4);[['#c22',.0],['#e0a915',.06],['#2f9a5a',.12]].forEach(([k,d])=>cyl(.026,.055,'y',M(k,.35),-2.32,1.86-d,-.4))}

/* ---------- section carriage: lease rods, lease reed, V-reed, rollers ---------- */
const rail=M('#a3abaa',.35,.35);for(const z of[-2.2,-.95])box(3.7,.05,.06,rail,-.3,.05,z,S,.006);
cyl(.016,3.6,'x',steel,-.3,.16,-1.58,S,16);
const car=new THREE.Group();S.add(car);
box(.66,.1,1.55,teal,0,.17,-1.6,car,.02);box(.16,.42,.95,teal,0,.42,-1.62,car,.02);box(.62,.05,1.42,grey,0,.64,-1.81,car,.01);box(1.3,.05,.36,grey,0,.638,-2.36,car,.01);
for(const s of[-1,1])for(const z of[-2.2,-.95])cyl(.045,.05,'z',steel,s*.24,.115,z,car,24);
for(const s of[-1,1]){box(.05,.4,.26,dark,s*.6,.84,-2.36,car,.008);box(.04,.36,.07,dark,s*.3,.8,Z.roll,car,.005);box(.035,.06,.5,dark,s*.3,.72,-.98,car,.005);box(.035,.2,.05,dark,s*.3,.78,Z.defl,car,.005)}
/* two rigid steel lease rods, full width, fixed on the table (as in NPTEL Fig. 3.9) */
const rodM=M('#8d9496',.24,.75);for(const z of[Z.rod1,Z.rod2]){cyl(.021,1.27,'x',rodM,0,1,z,car,36);for(const s of[-1,1])cyl(.031,.03,'x',dark,s*.64,1,z,car,28)}
/* lease reed: every second dent is soldered, leaving only a short window */
const lease=new THREE.Group();car.add(lease);lease.position.set(0,1,Z.lease);
{const p=.006;box(.54,.022,.02,alu,0,.2,0,lease,.004);box(.54,.022,.02,alu,0,-.2,0,lease,.004);for(const s of[-1,1])box(.02,.42,.02,alu,s*.26,0,0,lease,.004);
inst(new THREE.BoxGeometry(.0011,.39,.007),steel,83,(o,i)=>o.position.set((i-41)*p,0,0),lease);
inst(new THREE.BoxGeometry(.0052,.012,.009),brass,80,(o,i)=>o.position.set(((i>>1)*2+1-39.5)*p,i%2?.012:-.012,0),lease)}
for(const s of[-1,1]){cyl(.011,.75,'y',steel,s*.285,1.0,Z.lease,car,14)}
/* V-reed */
const vee=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(0,1,Z.vee);car.add(g);const L=.25;
 box(L,.016,.018,dark,s*L/2,.13,0,g,.003);box(L,.016,.018,dark,s*L/2,-.13,0,g,.003);box(.012,.27,.018,dark,s*L,0,0,g,.003);
 inst(new THREE.BoxGeometry(.0011,.255,.008),steel,48,(o,i)=>o.position.set(s*(i)*SM/40,0,0),g);return g});
cyl(.011,.32,'y',steel,0,1,Z.vee-.012,car,16);
const link=[rod(steel,.006,car),rod(steel,.006,car)],nut=box(.06,.03,.04,brass,0,.8,0,car,.004);cyl(.009,.42,'z',steel,0,.8,-1.5,car,14);box(.05,.17,.03,dark,0,.73,Z.vee-.04,car,.004);
const wheel=new THREE.Group();wheel.position.set(0,.8,-1.72);car.add(wheel);{const t=new THREE.Mesh(new THREE.TorusGeometry(.055,.007,10,32),dark);wheel.add(t);for(let i=0;i<3;i++){const b=box(.105,.008,.008,dark,0,0,0,wheel,.002);b.rotation.z=i*Math.PI/3}cyl(.008,.04,'z',red,.045,.0,-.025,wheel,12)}
const mr=new THREE.Group();mr.position.set(0,.94,Z.roll);car.add(mr);cyl(.06,.52,'x',steel,0,0,0,mr,40);cyl(.063,.006,'x',rub,.262,0,0,mr,40);for(let i=0;i<4;i++){const a=i*Math.PI/2;box(.012,.07,.012,yel,.268,Math.cos(a)*.03,Math.sin(a)*.03,mr,.002).rotation.x=a}
box(.07,.1,.12,yel,.36,.94,Z.roll,car,.01);
const dr=new THREE.Group();dr.position.set(0,.78,Z.defl);car.add(dr);cyl(.05,.52,'x',alu,0,0,0,dr,40);cyl(.018,.6,'x',dark,0,0,0,dr,16);
const evr=new THREE.Group();car.add(evr);cyl(.04,.36,'x',rub,0,0,0,evr,36);cyl(.012,.56,'x',steel,0,0,0,evr,12);
const arms=[rod(dark,.013,car),rod(dark,.013,car)];for(const s of[-1,1])box(.035,.5,.05,dark,s*.3,1.12,Z.roll+.02,car,.005);


/* ---------- beaming unit ---------- */
const rA=[1.02,1.32,.055,-1],rB=[1.36,.98,.055,1],BZ=1.98,BY=.62;
const ra=cyl(rA[2],3.1,'x',steel,-.32,rA[1],rA[0]),rb=cyl(rB[2],3.1,'x',alu,-.32,rB[1],rB[0]);
for(const x of[-1.98,1.34]){box(.12,1.42,.16,teal,x,.71,1.05,S,.02);box(.09,.14,.55,teal,x,.98,1.25,S,.02)}
for(const z of[1.72,2.24])box(3.9,.05,.06,rail,-.25,.05,z,S,.006);
const bu=new THREE.Group();S.add(bu);const BW=W*SEC;
box(BW+.75,.09,.74,dark,0,.14,BZ,bu,.02);
for(const s of[-1,1]){box(.2,.62,.6,teal,s*(BW/2+.26),.42,BZ,bu,.03);box(.16,.22,.2,grey,s*(BW/2+.25),.75,BZ,bu,.02);cyl(.07,.1,'x',steel,s*(BW/2+.12),BY,BZ,bu,28)}
box(.34,.3,.36,grey,BW/2+.5,.42,BZ,bu,.03);cyl(.1,.3,'x',dark,BW/2+.56,.67,BZ,bu,28);
box(BW+.4,.035,.035,yel,0,.98,BZ+.36,bu,.01);for(const s of[-1,1])box(.035,.34,.035,yel,s*(BW/2+.2),.83,BZ+.36,bu,.01);
const beam=new THREE.Group();beam.position.set(0,BY,BZ);bu.add(beam);
cyl(.09,BW+.2,'x',M('#c69a6a',.6),0,0,0,beam,48);
for(const s of[-1,1]){cyl(.43,.022,'x',alu,s*(BW/2+.012),0,0,beam,80);cyl(.44,.012,'x',steel,s*(BW/2+.02),0,0,beam,80);cyl(.14,.05,'x',alu,s*(BW/2+.04),0,0,beam,48);for(let i=0;i<8;i++){const a=i*Math.PI/4;const m=box(.022,.27,.03,alu,s*(BW/2+.032),Math.cos(a)*.27,Math.sin(a)*.27,beam,.004);m.rotation.x=a}}
const bt=stripe.clone();bt.needsUpdate=true;bt.repeat.set(SEC,1);const bwG=new THREE.CylinderGeometry(1,1,BW,96,1,true);bwG.rotateZ(-Math.PI/2);{const u=bwG.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i),u.getX(i))}
const bw=put(new THREE.Mesh(bwG,new THREE.MeshStandardMaterial({map:bt,roughness:.92,envMapIntensity:.25,emissive:'#fff',emissiveMap:bt,emissiveIntensity:.16})),0,0,0,beam);
const beamR=h=>Math.sqrt(.0081+Math.max(0,(R0+H)**2-(R0+h)**2));

/* ---------- yarn paths ---------- */
const NP=90,WY=new Yarns(N,NP,.0017,colOf,9),NB=30,BYN=new Yarns(N*SEC,NB,.0014,i=>colOf(i%N),0);
let mid=[];
/* positions of the 80 ends inside the round bundle, ordered so that neighbours stay neighbours */
const RB=.0046,YK=.00046,OFF=Array.from({length:N},(_,i)=>{const q=RB*Math.sqrt((i+.5)/N),t=i*2.39996;return[q*Math.sin(t),q*Math.cos(t)]}).sort((a,b)=>b[1]-a[1]);
const KNP=84,KN=new Yarns(N,KNP,YK,colOf,2,knot),tailL=Array.from({length:N},()=>.62+.38*rnd());let kU=0;
/* a real overhand knot: every end follows the same open trefoil curve, at its own place in the bundle */
function tieKnot(U){if(Math.abs(U-kU)<1e-5)return;kU=U;const v=[],q=t=>new THREE.Vector3((Math.sin(t)+2*Math.sin(2*t)+4.1)*U,(Math.cos(t)-2*Math.cos(2*t)+2.47)*U,-Math.sin(3*t)*1.12*U);
 v.push(new THREE.Vector3(0,0,0),new THREE.Vector3(1.6*U,-.1*U,.35*U),new THREE.Vector3(3.4*U,-.1*U,.8*U));for(let i=0;i<=26;i++)v.push(q(Math.PI+.35+i/26*(2*Math.PI-.7)));
 const e=v.at(-1);for(const d of[1.8,3.6])v.push(new THREE.Vector3(e.x+d*U,e.y-.1*U,e.z-.1*U));const f=v.at(-1);for(const d of[.012,.026,.042])v.push(new THREE.Vector3(f.x+d,f.y-d*d*5,f.z));
 const c=new THREE.CatmullRomCurve3(v,false,'centripetal'),p=c.getSpacedPoints(KNP-1),n=new THREE.Vector3(0,1,0),b=new THREE.Vector3(),t=new THREE.Vector3(),L=c.getLength(),tl=.042/L;
 for(let j=0;j<KNP;j++){t.copy(p[Math.min(KNP-1,j+1)]).sub(p[Math.max(0,j-1)]).normalize();n.addScaledVector(t,-n.dot(t)).normalize();b.crossVectors(t,n);const u=j/(KNP-1),fr=clamp((u-1+tl)/tl),sp=1+fr*fr*2.6;
  for(let e=0;e<N;e++){const o=OFF[e],h=Math.sin(e*7.3)*fr*fr*.004;KN.set(e,j,p[j].x+(n.x*o[0]+b.x*o[1])*sp,p[j].y+(n.y*o[0]+b.y*o[1])*sp+h,p[j].z+(n.z*o[0]+b.z*o[1])*sp,fr>tailL[e]?9:u,1)}}
 KN.done()}
const _x=new THREE.Vector3(),_y=new THREE.Vector3(),_z=new THREE.Vector3(-1,0,0),_m=new THREE.Matrix4();
function warpPath(st){const{cx,h,th,dy,trav,broken}=st,ct=Math.cos(th),sn=Math.sin(th);
 const c1=[Z.vee,1,0,1],c2=[Z.roll,.94,.06,-1],c3=[Z.defl,.78,.05,1],c4=[0,DY,R0+h+.0012+(st.roll>.1?.0015:0),-1];
 const t2=tangent(c1,c2),t3=tangent(c2,c3),t4=tangent(c3,c4),a2=arcPts(c2,t2[1],t3[0],5),a3=arcPts(c3,t3[1],t4[0],5),lay=[t4[1][0],t4[1][1]],a0=Math.atan2(lay[1]-DY,lay[0]);
 for(let e=0;e<N;e++){const q=creel.userData.of(e),s=q.s,y=tierY(q.t),z=colZ(q.c)+.007,k=e-39.5,sg=Math.sign(k),sp=Math.abs(k)*SM/40;let j=0;const P=(x,yy,zz,t)=>WY.set(e,j++,x,yy,zz,t);
  const an=-trav*9+e*1.7,br=broken&&e===HERO.e;
  P(s*.83,y+Math.cos(an)*.077,z-.007+Math.sin(an)*.077,0);P(s*.915,y+Math.cos(an-.5)*.062,z-.007+Math.sin(an-.5)*.062,.1);P(s*.99,y+Math.cos(an-.9)*.026,z-.007+Math.sin(an-.9)*.026,.3);P(s*1.125,y,z,.6);
  P(s*1.17,y,z,.8);P(s*1.2,y,z,1);P(s*1.255,y,z,1.2);const u=br?50:0;P(s*1.258,y,z,1.21+u);P(s*1.283,y,z+.004,1.35+u);
  const rx=s*(1.283+q.c*.021);P(lerp(s*1.283,rx,.6),y+.008,z+.03,1.5+u);P(rx,y+.02,z+.09,1.7+u);
  const eyb=y+.05;P(rx,eyb,Z.gate,2.6+u);P(rx,eyb,Z.board,3+u);
  const lx=cx+k*.006,odd=e%2,ly=1+(odd?dy:0);
  const up=odd?.0228:-.0228;for(const f of[.33,.66])P(lerp(rx,lx,f*.92),lerp(eyb,1+up,f),lerp(Z.board,Z.rod1,f),3+f*.7+u);
  P(lerp(rx,lx,.92),1+up,Z.rod1,3.8+u);P(lerp(rx,lx,.96),1-up,Z.rod2,3.9+u);P(lx,ly,Z.lease,4+u);
  const vx=cx+sg*sp*ct,vz=Z.vee+sp*sn,fr=(vz-Z.lease)/(t2[1][0]-Z.lease),yl=f=>lerp(ly,t2[1][1],f);
  P(vx,yl(fr),vz,5+u);const f2=(1+fr)/2;P(vx,yl(f2),lerp(Z.lease,t2[1][0],f2),5.5+u);
  a2.forEach((p,i)=>P(vx,p[1],p[0],6+i*.05+u));a3.forEach((p,i)=>P(vx,p[1],p[0],7+i*.05+u));
  const NA=60;
  if(!st.knot)for(let i=0;i<NA;i++){const a=a0-i/(NA-1)*.75;P(vx,DY+c4[2]*Math.sin(a),c4[2]*Math.cos(a),8+i/(NA-1)*.8+u)}
  else{const kn=knotAt(st),G=st.gather,kr=Math.max(kn.r,c4[2]+1e-4),aT=Math.min(a0,kn.a+Math.acos(c4[2]/kr)),K=[Math.sin(kn.a)*kr,Math.cos(kn.a)*kr],Q=[Math.sin(aT)*c4[2],Math.cos(aT)*c4[2]],LL=Math.hypot(K[0]-Q[0],K[1]-Q[1]),cp=Math.cos(kn.p),sp2=Math.sin(kn.p),Yy=cp*Math.sin(kn.a)-sp2*Math.cos(kn.a),Yz=cp*Math.cos(kn.a)+sp2*Math.sin(kn.a),o=OFF[e];
   const tot=Math.min(.46,(a0-aT)*c4[2]+LL),put1=(y,z,left,i)=>{const g=clamp(1-left/tot)*G;P(lerp(vx,cx-o[1],g),DY+y+g*o[0]*Yy,z+g*o[0]*Yz,8+i/(NA-1)*.8+u);WY.w[e*NP+j-1]=lerp(1,YK/.0017,g)};
   for(let i=0;i<44;i++){const a=lerp(a0,aT,i/43);put1(Math.sin(a)*c4[2],Math.cos(a)*c4[2],(a-aT)*c4[2]+LL,i)}
   for(let i=1;i<=16;i++){const f=1-(1-i/16)**1.6;put1(lerp(Q[0],K[0],f),lerp(Q[1],K[1],f),LL*(1-f),43+i)}}
 }
 warpPath.end=a0-.75;
 WY.done();mid=[];const o=40*NP;for(let j=0;j<NP;j++)mid.push([WY.T[o+j],WY.P[(o+j)*3+1],WY.P[(o+j)*3+2]]);
 const er=R0+h+.042+.2*(st.up||0),ea=a0-.42+.2*(st.up||0);evr.position.set(0,DY+er*Math.sin(ea),er*Math.cos(ea));arms.forEach((m,i)=>span(m,[i?.27:-.27,1.33,Z.roll+.02],[i?.27:-.27,evr.position.y,evr.position.z]))}
/* point on the running sheet: L metres after the lease reed, n = height above the sheet */
let mL=[];function sheetLen(){mL=mid.filter(m=>m[0]>=4&&m[0]<40).map(m=>[0,m[1],m[2]]);for(let i=1;i<mL.length;i++)mL[i][0]=mL[i-1][0]+Math.hypot(mL[i][1]-mL[i-1][1],mL[i][2]-mL[i-1][2])}
function onSheet(L,n){let j=1;while(j<mL.length-1&&mL[j][0]<L)j++;const a=mL[j-1],b=mL[j],l=b[0]-a[0]||1,f=clamp((L-a[0])/l),dy=(b[1]-a[1])/l,dz=(b[2]-a[2])/l;return[lerp(a[1],b[1],f)+dz*n,lerp(a[2],b[2],f)-dy*n]}
/* one soft lease cord: through the first shed, folded back through the second shed, then its two ends are tied */
const CDP=90,CRD=new Yarns(3,CDP,.0011,()=>'#e2b23a',2);let cordAt=[0,0,0];
function cordPath(s){const c=s.cord;CRD.mesh.visible=!!c&&c.r>0;if(!CRD.mesh.visible)return;sheetLen();const L1=.75+c.go,L2=.62+c.go,lm=(L1+L2)/2,X=.172,T=c.tie,sh=(L,d)=>d*Math.max(0,1-L/.93)*.5,y1=sh(L1,Math.max(0,s.dy)),y2=sh(L2,Math.min(0,s.dy)),h=(v,t)=>lerp(v,t,T);
 const v=[];/* [x, L, n, y shift] */
 v.push([X+h(.05,.05),h(L1,lm+.028),.004,h(-.34,-.012)],[X+h(.046,.032),h(L1,lm+.012),.004,h(-.2,-.004)],[X+h(.036,.018),h(L1,lm+.002),h(.003,.005),h(-.07,0)],[X+h(.012,.013),h(L1,L1-.025),.002,h(-.004+y1,0)]);
 for(let i=0;i<=8;i++)v.push([lerp(X-.004,-X+.004,i/8),L1+Math.sin(i*1.9)*.0035,.0006,y1]);
 v.push([-X-.012,L1-.02,.002,y1*.6],[-X-.02,lm,.002,(y1+y2)*.5],[-X-.012,L2+.02,.002,y2*.6]);
 for(let i=0;i<=8;i++)v.push([lerp(-X+.004,X-.004,i/8),L2+Math.sin(i*2.3+1)*.0035,.0006,y2]);
 v.push([X+h(.012,.013),h(L2,L2+.025),.002,h(y2-.004,0)],[X+h(.034,.018),h(L2,lm-.002),h(.003,.005),h(-.05,0)],[X+h(.042,.03),h(L2,lm-.014),.004,h(-.12,-.004)],[X+h(.045,.046),h(L2,lm-.03),.004,h(-.19,-.014)]);
 const p=new THREE.CatmullRomCurve3(v.map(([x,L,n,y])=>{const q=onSheet(L,n);return new THREE.Vector3(s.cx+x,q[0]+y,q[1])}),false,'centripetal').getPoints(CDP-1);
 for(let j=0;j<CDP;j++)for(let k=0;k<3;k++){const a=j*1.15+k*2.094;CRD.set(k,j,p[j].x+Math.cos(a)*.0004,p[j].y+Math.sin(a)*.0011,p[j].z+Math.cos(a)*.0011,j/(CDP-1))}
 CRD.done();CRD.mat.uniforms.reveal.value=c.r;const q=onSheet(lm,.004);cordAt=[s.cx+X*.6,q[0],q[1]]}
function beamPath(h){const c0=[0,DY,R0+h+.0012,1],c3=[BZ,BY,beamR(h)+.0012,-1],a=tangent(c0,rA),b=tangent(rA,rB),c=tangent(rB,c3),p0=Math.atan2(a[0][1]-DY,a[0][0]),pts=[];
 for(let i=0;i<7;i++){const t=p0-(6-i)*.08;pts.push([c0[2]*Math.cos(t),DY+c0[2]*Math.sin(t)])}
 pts.push(...arcPts(rA,a[1],b[0],7),...arcPts(rB,b[1],c[0],7));const q0=Math.atan2(c[1][1]-BY,c[1][0]-BZ);for(let i=0;i<9;i++){const t=q0-i*.08;pts.push([BZ+c3[2]*Math.cos(t),BY+c3[2]*Math.sin(t)])}
 const sh=h/TAN;for(let e=0;e<N*SEC;e++){const x=X0+(e+.5)*W/N-sh;for(let j=0;j<NB;j++)BYN.set(e,j,x,pts[j][1],pts[j][0],j/(NB-1))}BYN.done()}

/* ---------- state as a pure function of time ---------- */
const D=CH.map(c=>c.dur),T0=D.map((_,i)=>D.slice(0,i).reduce((a,b)=>a+b,0)),TOT=D.reduce((a,b)=>a+b,0);
const id=Object.fromEntries(CH.map((c,i)=>[c.id,i]));
const thOf=w=>Math.acos(w/(2*SM));
/* drum turns made inside a step */
const turn={over:p=>p*.3,stop:p=>{const d=D[id.stop];return .3*(clamp(p,d*.25,d*.52)-d*.25)+.3*Math.max(0,p-d*.88)},lease:p=>.4*ss(.82,1,p/D[id.lease]),wind:p=>p/D[id.wind]*7.6,next:p=>4*clamp((p/D[id.next]-.45)/.35),rest:p=>{const v=Math.min(3.9999,p/D[id.rest]*4),j=v|0;return p>=D[id.rest]?16:j*4+4*clamp((v-j-.16)/.84)},beam:p=>-Math.max(0,p-D[id.beam]*.16)*.42};
const tBase=[];{let a=0;CH.forEach((c,i)=>{tBase[i]=a;a+=turn[c.id]?turn[c.id](c.dur):0})}
{const o=tBase[id.lease];tBase.forEach((_,i)=>tBase[i]-=o)}
function state(T){let i=CH.length-1;while(i&&T<T0[i])i--;const c=CH[i],p=T-T0[i],q=clamp(p/c.dur),k=c.id,n=i;
 const s={i,p,q,k,hs:[0,0,0,0,0,0],cx:cen(0,0),h:0,th:thOf(W),dy:0,rev:9,brev:-1,broken:false,drop:0,hl:-1,cord:null,bh:H,sec:1};
 const a=tBase[i]+(turn[k]?turn[k](p):0);s.ang=a*Math.PI*2;s.trav=a*Math.PI*2*.55;s.knot=k==='hook'||k==='knot'||k==='lease';const fresh=k==='hook';s.gather=fresh?0:1;s.lift=0;s.slide=fresh?0:1;s.pitch=fresh?0:1;s.tie=fresh?0:1;s.kU=.0046;s.roll=k==='lease'?s.ang:0;s.up=s.knot?1:k==='wind'?1-ss(.01,.08,q):k==='next'?ss(.08,.2,q)-ss(.46,.53,q):0;s.roll=0;
 if(k==='over'){s.h=.012+q*.02;s.hs[0]=s.h}
 if(k==='creel'){s.rev=.02+ss(.55,.95,q)*.45}
 if(k==='tens')s.rev=.47+ss(.12,.5,q)*.72;
 if(k==='lanes'){s.rev=1.2+ss(0,.16,q)*2.6;const c=(q-.18)/.05|0;if(q>.18&&c<10)s.hl=40+c*4+3;else if(q>.16&&q<=.18)s.hl=43}
 if(k==='stop'){s.rev=3.5;s.broken=q>.52&&q<.86;s.drop=ss(.5,.525,q)*(1-ss(.84,.87,q))}
 if(k==='rods')s.rev=3.5+ss(0,.3,q)*.6;
 if(k==='vee'){s.rev=4.1+ss(0,.22,q)*1.4;s.th=thOf(lerp(.4,W,ss(.42,.62,q)))}
 if(k==='hook')s.rev=5.5+ss(.05,.85,q)*2.7;
 if(k==='knot'){const g=ss(.05,.17,q);s.rev=8.2+ss(0,.06,q)*.8;s.gather=g;s.lift=g*(1-ss(.6,.7,q));s.tie=ss(.18,.4,q);s.kU=lerp(.0115,.0046,ss(.4,.5,q));s.pitch=ss(.53,.61,q);s.slide=ss(.74,.84,q)}
 if(k==='lease'){s.dy=.11*(ss(.04,.12,q)-ss(.33,.40,q))-.11*(ss(.40,.47,q)-ss(.66,.74,q));s.cord={r:.02+ss(.14,.3,q)*.5+ss(.49,.64,q)*.5,tie:ss(.75,.81,q),go:s.ang*R0};if(q<.13)s.cord=null}
 if(n>=id.wind&&k!=='over'){s.h=k==='wind'?H*clamp((q-.079)/.921):H;if(k==='wind'&&q<.079){s.knot=true;s.gather=1;s.roll=s.ang;s.cord={r:2,tie:1,go:s.ang*R0}}s.hs[0]=s.h;s.cx=cen(0,s.h)}
 if(k==='next'){s.sec=2;const m=ss(.12,.3,q),h2=H*clamp((q-.5375)/.2625);if(q>.12&&q<.5375){s.knot=true;s.gather=1;s.pitch=1;s.tie=1;s.lift=1-ss(.38,.42,q);s.slide=ss(.42,.44,q);s.roll=q>.45?(q-.45)/.35*4*Math.PI*2:0};s.rev=q<.12?lerp(9,5.6,ss(0,.1,q)):lerp(5.6,9,ss(.32,.44,q));s.h=q<.12?H:h2;s.hs[1]=h2;s.cx=q<.12?cen(0,H):q<.45?lerp(cen(0,H),cen(1,0),m):cen(1,h2)}
 if(n>id.next)s.hs[1]=H;
 if(k==='rest'){const v=Math.min(3.9999,q*4),j=v|0,f=v-j,h=H*clamp((f-.16)/.84);s.sec=3+j;for(let m=0;m<j;m++)s.hs[2+m]=H;s.hs[2+j]=h;s.h=h;s.cx=f<.16?lerp(cen(1+j,H),cen(2+j,0),ss(0,.14,f)):cen(2+j,h);s.rev=f<.15?5.6:9}
 if(n>id.rest){s.sec=6;s.rev=5.6;s.h=H;s.cx=cen(5,0)+.35;let h=H;if(k==='beam'){s.brev=ss(.02,.14,q)*1.01;h=H*(1-clamp((q-.16)/.84))}else{h=0}s.bh=h;s.hs.fill(h);if(k!=='beam')s.brev=-1}
 return s}

function apply(s){
 car.position.x=s.cx;lease.position.y=1+s.dy;drum.rotation.x=s.ang;
 s.hs.forEach((h,i)=>secs[i].set(h));
 vee[0].rotation.y=s.th;vee[1].rotation.y=-s.th;const ax=.15*Math.cos(s.th),az=Z.vee+.15*Math.sin(s.th),nz=az-Math.sqrt(Math.max(.0001,.16**2-ax**2))+.12;nut.position.set(0,.8,nz);link.forEach((m,i)=>span(m,[0,.82,nz],[(i?1:-1)*ax,.87,az]));wheel.rotation.z=-s.th*14;
 mr.rotation.x=s.trav/.06;dr.rotation.x=-s.trav/.05;evr.rotation.x=-s.trav/.04;{const c=knotAt(s);knot.visible=s.knot&&s.tie>.001&&s.rev>8.75&&s.k!=='over';if(knot.visible){tieKnot(s.kU);KN.mat.uniforms.reveal.value=s.tie>=1?1.01:s.tie*.99;const F=[-Math.cos(c.a),Math.sin(c.a)],U=[Math.sin(c.a),Math.cos(c.a)],a=Math.cos(c.p),b=Math.sin(c.p);_x.set(0,a*F[0]-b*U[0],a*F[1]-b*U[1]);_y.set(0,a*U[0]+b*F[0],a*U[1]+b*F[1]);knot.quaternion.setFromRotationMatrix(_m.makeBasis(_x,_y,_z));knot.position.set(s.cx,DY+Math.sin(c.a)*c.r,Math.cos(c.a)*c.r)}}
 tapes.forEach((m,i)=>m.visible=s.hs[i]>=H-1e-6&&(i<s.sec-1&&(s.k!=='next'||s.q>.08)||s.k==='beam'&&s.q<.02));
 wires.userData.drop(s.drop*.33);lens[1].material.emissiveIntensity=s.broken?2.2:0;WY.mat.uniforms.hl.value=s.hl;
 yU.travel.value=s.trav;warpPath(s);WY.mat.uniforms.reveal.value=s.rev;cordPath(s);
BYN.mesh.visible=s.k==='beam';
 bu.position.x=X0+BW/2-s.bh/TAN;const r=beamR(s.bh);bw.visible=s.bh<H-1e-5;bw.scale.set(1,r,r);
 const bA=(s.k==='beam')?-(s.ang-tBase[id.beam]*Math.PI*2)*.56/Math.max(.09,r):0;beam.rotation.x=bA;ra.rotation.x=-s.ang*8;
 if(s.k==='beam'){yU.travel.value=-(s.ang-tBase[id.beam]*Math.PI*2)*.56;beamPath(s.bh);BYN.mat.uniforms.reveal.value=s.brev}
 hmi(s)}
let hk='';
function hmi(s){const k=s.k==='beam'||s.i>id.beam,l=k?['BEAMING','Ends  480',`Drum Ø  ${Math.round((R0+s.bh)*2000)} mm`,`Beam Ø  ${Math.round(beamR(s.bh)*2000)} mm`]:['WARPING',`Section  ${s.sec} / 6`,`Height h  ${Math.round(s.h*1000)} mm`,`Traverse x  ${Math.round(s.h/TAN*1000)} mm`],key=l.join()+s.broken;if(key===hk)return;hk=key;
 sg.fillStyle=s.broken?'#8c1f16':'#0d3b35';sg.fillRect(0,0,512,320);sg.fillStyle='#fff';sg.font='700 44px Arial';sg.fillText(s.broken?'STOP: END BREAK':l[0],26,62);sg.font='34px Arial';l.slice(1).forEach((t,i)=>sg.fillText(t,26,130+i*62));scT.needsUpdate=true}

/* ---------- camera, labels, captions ---------- */
let lang='en',orb={y:0,p:0,z:1},vw=1,vh=1,sh=1,small=false;
const V=new THREE.Vector3(),CP=new THREE.Vector3(),CT=new THREE.Vector3();
function camera(s){const k=CH[s.i].cam;let a=k[0],b=k.at(-1);for(let j=0;j<k.length-1;j++)if(s.q>=k[j][0]&&s.q<=k[j+1][0]){a=k[j];b=k[j+1]}const f=b[0]>a[0]?ss(a[0],b[0],s.q):1;
 let pa=a.slice(1),pb=b.slice(1),v=pa.map((x,i)=>lerp(x,pb[i],f));const fx=lerp(a[7]?1:0,b[7]?1:0,f)*(s.cx-cen(0,0));
 CP.set(v[0]+fx,v[1],v[2]);CT.set(v[3]+fx,v[4],v[5]);V.copy(CP).sub(CT);const asp=vw/sh;let d=V.length()*orb.z*(s.k==='vee'?small?1.15:1.4:1)*(asp<1.25?Math.pow(1.25/asp,/over|lease|beam|done|rest/.test(s.k)?1:.62):1);
 const sp=new THREE.Spherical().setFromVector3(V);sp.theta+=orb.y;sp.phi=clamp(sp.phi+orb.p,.12,1.68);sp.radius=d;S.fog.near=9+d;S.fog.far=22+d*1.6;V.setFromSpherical(sp);cam.position.copy(CT).add(V);cam.position.y=Math.max(.06,cam.position.y);cam.lookAt(CT);
 if(small)cam.setViewOffset(vw,sh,0,($('cap').offsetHeight+12-(s.k==='vee'?$('calc').offsetHeight+50:0))/2,vw,sh);else cam.setViewOffset(vw,sh,s.k==='vee'?0:-Math.min(170,vw*.12),0,vw,sh);cam.updateMatrixWorld()}
let lbs=[];
function buildLabels(i){document.querySelectorAll('.lb').forEach(n=>n.remove());$('lines').innerHTML='';lbs=(CH[i].lab||[]).map(l=>{const n=document.createElement('div');n.className='lb';n.textContent=l.t;$('labels').append(n);const ln=document.createElementNS('http://www.w3.org/2000/svg','path');ln.setAttribute('fill','none');ln.setAttribute('stroke','#14211f');ln.setAttribute('stroke-width','2');const dot=document.createElementNS(ln.namespaceURI,'circle');dot.setAttribute('r',4);dot.setAttribute('fill','#b23a2a');dot.setAttribute('stroke','#fff');$('lines').append(ln,dot);return{l,n,ln,dot,w:n.offsetWidth,h:n.offsetHeight}})}
function placeLabels(s){const used=[],bot=sh-(small?$('cap').offsetHeight+16:8),cr=small?null:$('cap').getBoundingClientRect(),br=$('by').getBoundingClientRect();if(cr)used.push([cr.left,cr.top,cr.right,cr.bottom]);used.push([br.left,br.top,br.right,br.bottom]);
 for(const o of lbs){const{l}=o,on=s.q>=(l.a??0)&&s.q<=(l.b??1);let p=l.p.slice();if(l.car)p[0]+=s.cx;if(l.bu)p[0]+=bu.position.x;if(l.lz)p[1]+=s.dy;if(l.cd)p=cordAt.slice();if(l.top){p[0]+=-s.h/TAN*(l.top>0?1:0);}
  V.set(...p).project(cam);const x=(V.x+1)/2*vw,y=(1-V.y)/2*sh,vis=on&&V.z<1&&x>0&&x<vw&&y>0&&y<bot;o.n.style.display=o.ln.style.display=o.dot.style.display=vis?'':'none';if(!vis)continue;
  let bx=clamp(x+(l.dx??0)*(small?.6:1)-o.w/2,6,vw-o.w-6),by=clamp(y+(l.dy??-46),6,bot-o.h);for(let g=0;g<14;g++){const c=used.find(u=>bx<u[2]+4&&bx+o.w>u[0]-4&&by<u[3]+3&&by+o.h>u[1]-3);if(!c)break;by=(l.dy??-46)<0&&c[1]-o.h-5>4?c[1]-o.h-5:c[3]+5}
  used.push([bx,by,bx+o.w,by+o.h]);o.n.style.transform=`translate(${bx}px,${by}px)`;const ty=by+o.h/2<y?by+o.h:by;o.ln.setAttribute('d',`M${bx+o.w/2} ${ty}L${x} ${y}`);o.dot.setAttribute('cx',x);o.dot.setAttribute('cy',y)}}
let last=-1;
function live(s){const L=lang==='bn',mm=v=>Math.round(v*1000)+' mm';
 if(s.k==='vee')return `θ = ${Math.round(s.th*57.3)}°  ·  section width = ${mm(2*SM*Math.cos(s.th))}`;
 if(s.k==='wind')return `h = ${mm(s.h)}  ·  x = h / tan 11° = ${mm(s.h/TAN)}`;
 if(s.k==='next'||s.k==='rest')return `Section ${s.sec} / 6  ·  h = ${mm(s.h)}`;
 if(s.k==='beam')return `Drum Ø ${mm((R0+s.bh)*2)}  ·  Beam Ø ${mm(beamR(s.bh)*2)}`;
 if(s.k==='stop'&&s.broken)return L?'End break: machine stop':'End break: machine stopped';return''}
function caption(s){$('calc').hidden=s.k!=='vee';if(last!==s.i){last=s.i;const c=CH[s.i];$('h').textContent=c[lang][0];$('t').textContent=c[lang][1];$('chap').value=s.i;buildLabels(s.i);orb={y:0,p:0,z:1};$('cam').hidden=true}
 const v=live(s);if($('live').textContent!==v)$('live').textContent=v}

/* ---------- player ---------- */
const flat=$('flat'),fg=flat.getContext('2d');let T=0,play=!matchMedia('(prefers-reduced-motion:reduce)').matches,spd=1,hold=false,dirty=true;
function size(){vw=innerWidth;vh=innerHeight;small=vw<=760||vw<=vh;const d=Math.min(devicePixelRatio||1,2);R.setPixelRatio(d);sh=vh-$('bar').offsetHeight;$('stage').style.bottom=vh-sh+'px';R.setSize(vw,sh,false);cam.aspect=vw/sh;cam.updateProjectionMatrix();yU.res.value=sh;yU.px.value=.75;flat.width=vw*d;flat.height=vh*d;flat.style.width=vw+'px';flat.style.height=vh+'px';fg.setTransform(d,0,0,d,0,0);lbs.forEach(o=>{o.w=o.n.offsetWidth;o.h=o.n.offsetHeight});dirty=true}
function area(){const b=vh-$('bar').offsetHeight;return small?{x:12,y:78,w:vw-24,h:b-$('cap').offsetHeight-96}:{x:$('cap').offsetWidth+52,y:70,w:vw-$('cap').offsetWidth-84,h:b-96}}
function frame(){const s=state(Math.min(T,TOT-.001));caption(s);const f=CH[s.i].flat;flat.style.opacity=f?1:0;
 if(f){lbs.forEach(o=>o.n.style.display='none');fg.clearRect(0,0,vw,vh);(f==='cut'?drawCut:drawWhy)(fg,area(),s.q,{COL,PAT,small})}
 else{apply(s);camera(s);R.render(S,cam);placeLabels(s)}
 if(!hold)$('seek').value=T/TOT*1000}
let pt=0;
function loop(t){const dt=Math.min(.1,(t-pt)/1000);pt=t;if(play&&!hold){T+=dt*spd;if(T>=TOT){T=TOT-.001;setPlay(false)}dirty=true}if(dirty){dirty=false;frame()}requestAnimationFrame(loop)}
function setPlay(v){play=v;$('play').textContent=v?'Pause':'Play'}
function go(i){T=T0[clamp(i,0,CH.length-1)]+.001;dirty=true}
$('play').onclick=()=>{if(!play&&T>TOT-.1)T=0;setPlay(!play)};
$('next').onclick=()=>go(last+1);$('prev').onclick=()=>go(T-T0[last]>2.5?last:last-1);
$('chap').onchange=e=>go(+e.target.value);
$('seek').oninput=e=>{hold=true;T=e.target.value/1000*TOT;dirty=true};$('seek').onchange=()=>{hold=false};
$('spd').onclick=()=>{spd=spd===1?2:spd===2?.5:1;$('spd').textContent=spd+'×'};
function setLang(l){lang=l;document.documentElement.lang=l;$('lang').textContent=l==='bn'?'EN':'বাংলা';$('cam').textContent=l==='bn'?'Camera ফেরত':'Reset camera';$('chap').innerHTML=CH.map((c,i)=>`<option value="${i}">${i+1}. ${c[l][0]}</option>`).join('');last=-1;dirty=true}
$('lang').onclick=()=>setLang(lang==='bn'?'en':'bn');$('src').onclick=()=>$('dlg').showModal();$('cls').onclick=()=>$('dlg').close();
$('cam').onclick=()=>{orb={y:0,p:0,z:1};$('cam').hidden=true;dirty=true};
$('ticks').innerHTML=T0.slice(1).map(t=>`<i style="left:${t/TOT*100}%"></i>`).join('');
const pts=new Map();let pd=0;const st=$('stage'),moved=()=>{$('cam').hidden=false;dirty=true};
st.onpointerdown=e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);st.setPointerCapture(e.pointerId);pd=0};
st.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;if(pts.size===1){orb.y-=(e.clientX-o[0])*.006;orb.p-=(e.clientY-o[1])*.005}pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)orb.z=clamp(orb.z*pd/d,.35,2.5);pd=d}moved()};
st.onpointerup=st.onpointercancel=e=>{pts.delete(e.pointerId);pd=0};
st.addEventListener('wheel',e=>{e.preventDefault();orb.z=clamp(orb.z*Math.exp(e.deltaY*.001),.35,2.5);moved()},{passive:false});
addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;if(e.key===' '){e.preventDefault();$('play').click()}if(e.key==='ArrowRight')$('next').click();if(e.key==='ArrowLeft')$('prev').click()});
addEventListener('resize',size);
window.claude?.hot?.snapshot?.(()=>({T,lang}));const sv=window.claude?.hot?.data;if(sv?.T)T=sv.T;
warpPath({cx:cen(0,0),h:0,th:thOf(W),dy:0,trav:0});holes(warpPath.end);
setLang(sv?.lang||'en');setPlay(play);size();
window.__go=(t)=>{setPlay(false);T=t;frame()};window.__at=(k,q)=>window.__go(T0[id[k]]+D[id[k]]*q);
document.fonts?.ready.then(size);$('load').remove();requestAnimationFrame(loop);
