import * as T from 'three';
import {PI,D,cl,lerp,sm,mod,cc,Yarns,cnv} from './util.js';
import {M,wm,mk,casting,turn,rod,limb,rrect,rbox,nut,gear,rprof,ratchet,clothTex} from './kit.js';
const DEF={A:24,B:36,C:60,D:24,E:89,F:15,G:90,R:15.05};
export default function(api){
  const g=new T.Group(),v={...DEF,...(api.saved.takeup||{})},L=1.05,W=.75,m=.1,FL=-24,ZF=-1.6,ZB=-49.5;
  const Z={A:3*L+.1,B:2*L,C:2*L,D:L,E:L,F:0,G:0},zi=-3.2,zo=-47.9; // cloth between zi and zo
  // ---------- side frames ----------
  const s=new T.Shape();s.moveTo(-7,FL);s.lineTo(-1,FL);s.quadraticCurveTo(-.2,FL+2.6,2.4,FL+2.8);s.lineTo(31,FL+2.8);s.quadraticCurveTo(34,FL+2.6,34.6,FL);s.lineTo(42,FL);s.lineTo(42,FL+1.4);s.quadraticCurveTo(40,-10,39.4,2);s.quadraticCurveTo(39.4,5,36,5);s.lineTo(28.4,5);s.quadraticCurveTo(27.8,6.4,24.9,6.4);s.quadraticCurveTo(22,6.4,21.4,5);s.lineTo(12,5.4);s.quadraticCurveTo(4,5.8,1,7.2);s.lineTo(-5.4,7.8);s.quadraticCurveTo(-6,-2,-6,-10);s.quadraticCurveTo(-6.4,-18,-7,FL+1.4);s.closePath();
  const win=(x0,y0,x1,y1,r)=>{const p=new T.Path();rrect(p,x0,y0,x1,y1,r);s.holes.push(p);return[x0,y0,x1,y1,r]};
  const WN=[win(-2.6,-18.6,12.6,-11.2,2.6),win(15.4,-17.2,34,-10,2.6),win(3.4,-8,13,3.2,2),win(16,-7,35.4,-.6,2.2)];
  const fr=casting(s,1.1,.16,20);
  for(const z of[ZF,ZB]){mk(fr,M.green,[0,0,z],g);
    // raised rib round each opening, as on a real casting
    for(const w of WN){const o=new T.Shape(),h=new T.Path();rrect(o,w[0]-.75,w[1]-.75,w[2]+.75,w[3]+.75,w[4]+.75);rrect(h,w[0]-.02,w[1]-.02,w[2]+.02,w[3]+.02,w[4]);o.holes.push(h);mk(casting(o,1.75,.14,12),M.green,[0,0,z],g)}}
  const out=z=>z==ZF?1:-1;
  for(const z of[ZF,ZB])for(const p of[[-4.6,-20.5],[37.6,-20.5],[13.9,-19.6],[36.6,3.2]]){const n=nut(.42,[p[0],p[1],z+out(z)*.56],g);if(z==ZB)n.rotation.y=PI}
  // cross rails and stretchers
  const zc=(ZF+ZB)/2,zl=ZF-ZB;for(const[x,y,w,h]of[[-3.4,-20.6,1.2,3],[37.4,-19.6,1.2,3],[36.8,2.6,1.2,2.2]])mk(rbox(w,h,zl,.2),M.green,[x,y,zc],g);
  // ---------- breast beam, rollers ----------
  const Bc=[-3.5,9],rb=.85;const bb=new T.Group();g.add(bb);mk(rod(rb,ZB+.6,ZF-.6),M.steel,[Bc[0],Bc[1],0],g);for(const z of[ZF,ZB]){mk(casting(limb([[-3.6,6.6],[-3.5,9]],[1.5,1.25],12),1.2,.14),M.green,[0,0,z],g);nut(.42,[-3.5,9,z+.6],g)}
  let roll,clothR,strip,geo={},gears={},pos={},arrows={};const dyn=new T.Group();g.add(dyn);
  const tex=clothTex(),cm=new T.MeshStandardMaterial({color:0xe2dac6,map:tex,bumpMap:tex,bumpScale:.6,roughness:.95,side:T.DoubleSide});
  // chalk line drawn on the cloth once per inch
  let clen={value:0};cm.onBeforeCompile=q=>{q.uniforms.uL=clen;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float len;varying float vLen;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLen=len;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform float uL;varying float vLen;').replace('#include <color_fragment>','#include <color_fragment>\n{float d=abs(fract(vLen-uL)-.5);float k=smoothstep(.5-.045,.5-.03,d);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.035,.02),k*.88);}')};
  const fellX=12.6,cy=9.85;
  function path(R){const pt=[],a=(c,r,p,q)=>{const n=Math.ceil(Math.abs(q-p)/.07);for(let i=0;i<=n;i++){const t=p+(q-p)*i/n;pt.push([c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)])}};
    for(let i=0;i<=26;i++)pt.push([lerp(fellX,Bc[0]+.02,i/26),cy]);const d=Math.hypot(Bc[0],Bc[1]),de=Math.atan2(-Bc[1],-Bc[0])+2*PI,ph=de-Math.acos(-(R-rb)/d);a(Bc,rb,PI/2,ph);
    const e=pt[pt.length-1],b=[R*Math.cos(ph),R*Math.sin(ph)];for(let i=1;i<14;i++)pt.push([lerp(e[0],b[0],i/14),lerp(e[1],b[1],i/14)]);
    const nip=318*D;a([0,0],R,ph,nip);const rc=2.1,k=[(R+rc)*Math.cos(nip),(R+rc)*Math.sin(nip)];a(k,rc,nip-PI,nip-PI-2*PI*.985);geo.k=k;geo.rc=rc;return pt.filter((p,i)=>!i||Math.hypot(p[0]-pt[i-1][0],p[1]-pt[i-1][1])>1e-4)}
  // ---------- sley ----------
  const pv=[17,-19],LS=29.6,hP=22,cr=1.95,cl_=9;const sw=new T.Group();sw.position.set(pv[0],pv[1],0);g.add(sw);
  for(const z of[-5,-46]){mk(casting(limb([[0,-1.2],[0,8],[0,LS-3]],[1.25,.85,1.2],20),1,.14),M.green,[0,0,z],sw);mk(turn([[.7,-.75],[1.7,-.75],[1.7,.75],[.7,.75]]),M.green,[0,0,z],sw);mk(turn([[0,-.9],[.95,-.9],[.95,.9],[0,.9]]),M.green,[0,hP,z],sw)}
  const zl2=[13,-64];mk(rbox(3.4,1.7,zl2[0]-zl2[1],.25),M.wood,[-1.15,LS-1.9,(zl2[0]+zl2[1])/2],sw); // race board
  mk(rbox(.9,1,46.5,.3),M.wood,[.55,LS+3.6,-25.5],sw);mk(rbox(.5,.35,46.5,.1),M.dark,[.55,LS-.9,-25.5],sw);
  {const n=330,im=new T.InstancedMesh(new T.BoxGeometry(.13,4.4,.028),M.steel,n),o=new T.Object3D();for(let i=0;i<n;i++){o.position.set(.45,LS+1.2,zi+.5-i*.138);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.castShadow=true;sw.add(im)}
  for(const[z,q]of[[5.5,1],[-56.5,-1]]){mk(rbox(.45,2.6,13.6,.12),M.wood,[.7,LS+.1,z],sw);mk(rbox(.35,1.7,13.6,.12),M.wood,[-2.5,LS-.3,z],sw);mk(rbox(3.4,.3,13.8,.1),M.dark,[-1.1,LS-2.9,z],sw);for(const d of[-5,0,5])nut(.24,[-1.2,LS-1.05,z+d],sw).rotation.x=-PI/2;mk(rod(.28,-7.4,7.4),M.steel,[-1.6,LS+2.3,z],sw);mk(rbox(1.3,1.7,.9,.2),M.leather,[-.9,LS-.2,z+q*5.6],sw)}
  mk(rod(.75,ZB-1.5,ZF+1.5),M.steel,[pv[0],pv[1],0],g);for(const z of[ZF,ZB])mk(turn([[.76,-.9],[1.7,-.9],[1.7,.9],[.76,.9]]),M.green,[pv[0],pv[1],z],g);
  const pin=mk(rod(.27,-5.4,5.05),M.steel,null,sw),pboss=mk(turn([[.28,-.6],[.7,-.6],[.7,.6],[.28,.6]]),M.dark,null,sw);
  // ---------- crankshaft ----------
  const frontPin=Math.atan2(17-13.2,28.7),pinF=[pv[0]-hP*Math.sin(frontPin),pv[1]+hP*Math.cos(frontPin)],cc0=[pinF[0]+Math.sqrt((cr+cl_)**2-(3-pinF[1])**2),3];
  const ck=new T.Group();ck.position.set(cc0[0],cc0[1],0);g.add(ck);const seg=(a,b,p)=>mk(rod(.72,a,b),M.steel,p,ck);seg(-3.9,6,[0,0,0]);seg(-44.8,-6.2,[0,0,0]);seg(-56,-47.2,[0,0,0]);
  for(const z of[-5,-46]){seg(z-1.1,z+1.1,[-cr,0,0]);for(const d of[-1.15,1.15])mk(casting(limb([[0,0],[-cr,0]],[1.05,1.05],6),.75,.1),M.dark,[0,0,z+d],ck)}
  for(const z of[ZF,ZB]){mk(rbox(3.4,2.4,1.9,.35),M.green,[cc0[0],3.2,z],g);mk(turn([[.73,-1.1],[1.25,-1.1],[1.25,1.1],[.73,1.1]]),M.brass,[cc0[0],3,z],g);for(const d of[-1.25,1.25]){const n=nut(.3,[cc0[0]+d,4.4,z],g);n.rotation.x=-PI/2}}
  // hand wheel on the gear side, driving gears on the far side
  {const w=new T.Group();w.position.z=4.6;ck.add(w);mk(turn([[6.1,-.6],[6.9,-.7],[7.2,-.4],[7.2,.4],[6.9,.7],[6.1,.6],[6.1,-.6]],80),M.dark,null,w);mk(turn([[.72,-1],[1.7,-1],[1.7,1],[.72,1]]),M.dark,null,w);for(let i=0;i<5;i++)mk(casting(limb([[1.4,0],[3.6,.55],[6.3,0]],[.62,.42,.5],14),.6,.14),M.dark,null,w).rotation.z=i*2*PI/5}
  const far=gear(36,.2,1.4,{bore:.72,hub:1.6});far.position.z=-52;ck.add(far);const bs=new T.Group();bs.position.set(cc0[0]-1,3-10.75,0);g.add(bs);mk(rod(.8,-54,ZF-1),M.steel,null,bs);const fb=gear(72,.2,1.4,{bore:.8,hub:1.8});fb.position.z=-52;bs.add(fb);
  const arms=[-5,-46].map(z=>{const o=mk(casting(limb([[0,0],[cl_*.5,0],[cl_,0]],[.95,.6,.95],20),.95,.16),M.wood,null,g);o.userData.z=z;for(const x of[0,cl_])mk(turn([[.4,-.62],[.98,-.62],[.98,.62],[.4,.62]]),M.dark,[x,0,0],o);return o});
  // ---------- healds, crown, warp ----------
  const HX=[20,21.5];const hf=HX.map((x,i)=>{const q=new T.Group();q.position.x=x;g.add(q);for(const y of[5.6,-5.6])mk(rbox(.55,1.3,42,.14),M.wood,[0,y,-25.5],q);for(const y of[4.75,-4.75])mk(rod(.09,-46,-5),M.steel,[.05,y,0],q);const n=105,im=new T.InstancedMesh(new T.CylinderGeometry(.022,.022,9.5,5),M.steel,n),ey=new T.InstancedMesh(new T.TorusGeometry(.13,.03,6,12),M.steel,n),o=new T.Object3D();for(let j=0;j<n;j++){const z=ez(j*2+i);o.position.set(0,0,z);o.rotation.set(0,0,0);o.updateMatrix();im.setMatrixAt(j,o.matrix);o.rotation.y=PI/2;o.updateMatrix();ey.setMatrixAt(j,o.matrix)}q.add(im,ey);return q});
  function ez(i){return zi-.3-i*(zi-zo-.6)/209}
  const top=33;for(const z of[ZF,ZB]){mk(casting(limb([[23.4,4],[25,14],[24.4,25],[20.8,top+1.5]],[2,1.1,.95,1.3],30),1.05,.15),M.green,[0,0,z],g);for(const p of[[23,4.6],[24.4,5.4]])nut(.36,[p[0],p[1],z+out(z)*.55],g)}
  mk(rbox(1.6,2.6,zl,.25),M.green,[22.6,top-3,zc],g);const tr_=[];for(const z of[-12,-39]){const w=mk(turn([[0,-1.2],[1.5,-1.2],[1.5,-.9],[1.2,-.8],[1.2,.8],[1.5,.9],[1.5,1.2],[0,1.2]]),M.wood,[20.75,top,z],g);tr_.push(w)}mk(rod(.45,ZB,ZF),M.steel,[20.75,top,0],g);
  const straps=[0,1].flatMap(i=>[-12,-39].map(z=>{const o=mk(new T.BoxGeometry(.09,1,1.1),M.leather,[HX[i],0,z],g);o.userData={i};return o}));
  const Br=[41.5,9.9];mk(rod(1.4,ZB+1,ZF-1),M.steel,[Br[0],Br[1]-1.4,0],g);for(const z of[ZF,ZB]){mk(casting(limb([[37.4,2],[39.6,5],[41.5,8.5]],[1.5,1,1.5],16),1,.14),M.green,[0,0,z],g)}
  const beam=new T.Group();beam.position.set(41,-8,0);g.add(beam);mk(turn([[0,-45.6],[5.2,-45.6],[5.2,-5.4],[0,-5.4]],72),wm({color:0xd8cfb9,metal:0,rough:.95,grime:.08,bump:.03,scale:3,vary:.12,stretch:[.3,.3,9]}),null,beam);for(const z of[-4.9,-46.1])mk(turn([[0,-.35],[8.4,-.35],[8.6,-.2],[8.6,.2],[8.4,.35],[0,.35]],72),M.dark,[0,0,z],beam);mk(rod(.9,ZB-1,ZF+1),M.steel,null,beam);for(const z of[ZF,ZB])mk(casting(limb([[38.2,-9],[41,-8]],[2.2,1.7],8),1,.14),M.green,[0,0,z],g);
  const wy=new Yarns(210,8,.032,0xded5bf,g,{sides:5}),wf=new Yarns(1,2,.035,0xe9e1cc,g);
  const sh=new T.Group();g.add(sh);{const sg=new T.SphereGeometry(1,28,16);sg.scale(.62,.55,6.2);mk(sg,M.wood,null,sh);for(const z of[-6,6]){const c=mk(new T.ConeGeometry(.2,1.1,16),M.steel,[0,0,z],sh);c.rotation.x=z>0?PI/2:-PI/2}mk(rbox(.6,.1,4,.05),M.dark,[0,.5,0],sh)}
  // ---------- floor ----------
  const fl=mk(new T.PlaneGeometry(400,400),wm({color:0x6b5a45,metal:0,rough:.8,grime:.85,bump:.05,scale:.12,vary:.5,stretch:[1,7,1]}),[20,FL,-25],g);fl.rotation.x=-PI/2;fl.castShadow=false;
  {const im=new T.InstancedMesh(new T.BoxGeometry(.09,.02,400),new T.MeshStandardMaterial({color:0x14100c,roughness:1}),60),o=new T.Object3D();for(let i=0;i<60;i++){o.position.set(-150+i*5.5,FL+.011,-25);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.frustumCulled=false;g.add(im)}
  // ---------- take-up levers ----------
  const Fc=[14.5,-6.4],TA=4.05,TB=6.6;const mt=new T.Group();mt.position.set(Fc[0],Fc[1],Z.A+1.05);g.add(mt);
  mk(casting(limb([[-.15,TA],[.55,2.2],[.05,0],[-.75,-3.2],[0,-TB]],[.5,.42,.78,.46,.56],44),.55,.13),M.red,null,mt); // monkey tail
  mk(turn([[.42,-.45],[.95,-.45],[.95,.45],[.42,.45]]),M.red,null,mt);for(const p of[[-.15,TA],[0,-TB]])mk(turn([[.2,-.38],[.55,-.38],[.55,.38],[.2,.38]]),M.red,[p[0],p[1],0],mt);
  const ful=mk(rod(.42,-2.6,Z.A+1.6),M.steel,[Fc[0],Fc[1],0],g);nut(.5,[Fc[0],Fc[1],Z.A+1.5],g);
  const link=mk(casting(limb([[0,0],[.5,0],[1,0]],[.3,.3,.3],4),.34,.08),M.steel,null,g);let LKL=1;
  const lp=3.35;
  // hook drawn with its tooth at local (lp,0)
  const hook=(l,tail)=>{const k=new T.Shape();k.moveTo(-.4,.1);k.absarc(0,0,.42,PI*.95,PI*.25,true);k.lineTo(l-1.5,-.16);k.lineTo(l-.72,-.5);k.lineTo(l-.17,-.46);k.lineTo(l,0);k.quadraticCurveTo(l+.4,-.3,l+.3,-.66);k.quadraticCurveTo(l+.1,-1,l-.7,-.96);k.lineTo(l-1.7,-.72);k.lineTo(.3,-.32);k.absarc(0,0,.42,-PI*.25,-PI*.95,true);k.closePath();const q=new T.Group();mk(casting(k,.5,.06,10),M.steel,null,q);nut(.24,[0,0,.26],q);if(tail){mk(casting(limb([[0,0],[-1.6,.1]],[.3,.26],6),.4,.07),M.steel,null,q);mk(turn([[0,-.42],[.62,-.42],[.62,.42],[0,.42]]),M.dark,[-1.75,.1,0],q)}g.add(q);return q};
  const pull=hook(lp,false),lh=2.3,hold=hook(lh,true),hst=mk(rod(.22,-2.6,Z.A),M.steel,null,g);
  const lkp=[0,1].map(()=>mk(rod(.2,-.35,.62),M.steel,null,g));
  const r0=1.36,r1=1.66;let h,Lk,tB,tF,Ph,tH,aF,aB,brk;
  const crankA=t=>{const q=[cc0[0]-cr*Math.cos(t*D),cc0[1]+cr*Math.sin(t*D)],p=cc(pv,hP,q,cl_,1);return{q,p,a:Math.atan2(pv[0]-p[0],p[1]-pv[1])}};aF=crankA(0).a;aB=crankA(180).a;
  const swp=a=>[pv[0]-h*Math.sin(a),pv[1]+h*Math.cos(a)];
  const mtA=a=>{const q=cc(Fc,TB,swp(a),Lk,-1);return Math.atan2(q[0]-Fc[0],-(q[1]-Fc[1]))}; // lever tilt
  const topP=t=>[Fc[0]-.15*Math.cos(t)-TA*Math.sin(t),Fc[1]-.15*Math.sin(t)+TA*Math.cos(t)];
  const tipA=(P,l,r,side)=>{const q=cc(pos.A,r,P,l,side);return Math.atan2(q[1]-pos.A[1],q[0]-pos.A[0])};
  const hi={};
  function build(){
    dyn.traverse(o=>o.geometry&&o.geometry.dispose());dyn.clear();arrows={};const r=k=>v[k]*m/2;
    pos.G=[0,0];const de=r('F')+r('G'),ea=-42*D;pos.E=[de*Math.cos(ea),de*Math.sin(ea)];const x1=r('D')+r('E'),x2=r('B')+r('C');let d=cl(7,Math.max(Math.abs(x1-x2)+.4,r('E')+.7),x1+x2-.25);
    pos.A=[pos.E[0]+d*Math.cos(-5*D),pos.E[1]+d*Math.sin(-5*D)];pos.C=cc(pos.E,x1,pos.A,x2,1);pos.B=pos.A;pos.D=pos.C;pos.F=pos.E;
    'ABCDEFG'.split('').forEach(k=>{const q=k=='A'?ratchet(v.A,r0,r1,.55,.36):gear(v[k],m,k=='F'?W+.3:W,{bore:k=='G'?.55:.34,web:k=='C'?M.red:undefined});q.position.set(pos[k][0],pos[k][1],Z[k]);dyn.add(q);gears[k]=q});
    const st=(k,a,b,rr=.34)=>mk(rod(rr,a,b),M.steel,[pos[k][0],pos[k][1],0],dyn);
    st('A',-2.6,Z.A+.75);nut(.36,[...pos.A,Z.A+.36],dyn);st('E',-2.6,Z.E+1.05);nut(.4,[...pos.E,Z.E+.82],dyn);st('C',Z.D-.6,Z.C+.85);nut(.4,[...pos.C,Z.C+.52],dyn);nut(.5,[0,0,Z.G+.55],dyn);
    // cast bracket carrying the studs, bolted to the side frame
    const by=ZF+.95,cs=[[pos.G,pos.E],[pos.E,pos.A],[pos.A,Fc],[pos.E,[2.2,-9.4]],[Fc,[14.2,-9.8]]];cs.forEach(([a,b],i)=>mk(casting(limb([a,b],[1.05,1.05],6),.8-.02*i,.12),M.green,[0,0,by],dyn));for(const p of[pos.E,pos.A,Fc])mk(turn([[.36,0],[1,0],[.85,1.1],[.36,1.1]]),M.green,[p[0],p[1],by+.35],dyn);for(const p of[[2.2,-9.4],[14.2,-9.8]])nut(.42,[p[0],p[1],by+.4],dyn);
    // swing bracket, slotted about the compound stud
    mk(casting(limb([pos.E,pos.C],[.85,.7],8),.24,.05),M.dark,[0,0,Z.E+.56],dyn);
    const R=v.R/(2*PI);roll=new T.Group();dyn.add(roll);mk(turn([[0,zo-.4],[R-.02,zo-.4],[R-.02,zi+.4],[0,zi+.4]],72),M.sand,null,roll);for(const z of[zo-.6,zi+.6])mk(turn([[0,-.2],[R+.12,-.2],[R+.12,.2],[0,.2]],64),M.iron,[0,0,z],roll);mk(rod(.55,ZB-1,Z.G+.62),M.steel,null,roll);mk(turn([[.56,-.8],[1.5,-.8],[1.5,.8],[.56,.8]]),M.green,[0,0,ZF],dyn);
    const pt=path(R);clothR=new T.Group();clothR.position.set(geo.k[0],geo.k[1],0);dyn.add(clothR);mk(turn([[0,zo],[geo.rc-.03,zo],[geo.rc-.03,zi],[0,zi]],64),new T.MeshStandardMaterial({color:0xcfc6b0,roughness:1}),null,clothR);{const sp=new T.Shape();for(let i=0;i<=400;i++){const a=i*.16,rr=.55+(geo.rc-.6)*i/400;}mk(rod(.55,ZB+.8,ZF-.7),M.steel,null,clothR);for(let i=1;i<9;i++){const t=mk(new T.TorusGeometry(.55+(geo.rc-.6)*i/9,.022,5,48),wm({color:0x9a917c,metal:0,rough:1,grime:.1}),[0,0,zi+.005],clothR);t.castShadow=false}mk(rbox(.12,geo.rc*.8,.03,.02),M.chalk,[0,geo.rc*.5,zi+.03],clothR)}
    const P=[],U=[],I=[],Q=[];let ss=0;const nz=2;pt.forEach((p,i)=>{if(i)ss+=Math.hypot(p[0]-pt[i-1][0],p[1]-pt[i-1][1]);P.push(p[0],p[1],zi,p[0],p[1],zo);U.push(0,ss*4,(zi-zo)*4,ss*4);Q.push(ss,ss);if(i){const a=i*2;I.push(a-2,a-1,a,a-1,a+1,a)}});const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(P,3));bg.setAttribute('uv',new T.Float32BufferAttribute(U,2));bg.setAttribute('len',new T.Float32BufferAttribute(Q,1));bg.setIndex(I);bg.computeVertexNormals();strip=mk(bg,cm,null,dyn);
    // find where the link must sit on the sword for one tooth plus 2.5 degrees
    const tooth=2*PI/v.A,want=tooth+2.5*D,bot=[Fc[0],Fc[1]-TB];let lo=1,hi2=12;const tipE=a=>tipA(topP(mtA(a)),lp,r0,1);const mid=(aF+aB)/2;
    for(let i=0;i<44;i++){h=(lo+hi2)/2;const b=swp(mid);Lk=Math.hypot(b[0]-bot[0],b[1]-bot[1]);tipE(aB)-tipE(aF)>want?hi2=h:lo=h}
    tB=tipE(aB);tF=tipE(aF);pin.position.set(0,h,0);pboss.position.set(0,h,-5);link.scale.x=1;link.geometry.dispose();link.geometry=casting(limb([[0,0],[Lk/2,0],[Lk,0]],[.42,.27,.42],14),.34,.08);
    // holding pawl on the front side of the ratchet, set to a tooth face at rest
    const f=tF,n0=Math.round((290*D-f)/tooth);tH=f+n0*tooth;const tp=[pos.A[0]+r0*Math.cos(tH),pos.A[1]+r0*Math.sin(tH)],c=[-Math.sin(tH),Math.cos(tH)],o=[Math.cos(tH),Math.sin(tH)];Ph=[tp[0]+lh*(-.945*c[0]+.326*o[0]),tp[1]+lh*(-.945*c[1]+.326*o[1])];hst.position.set(Ph[0],Ph[1],0);mk(casting(limb([pos.A,Ph],[.7,.62],6),.7,.12),M.green,[0,0,ZF+.97],dyn);
    // direction arrows
    const am=new T.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:.92,depthTest:false});for(const[k,dir]of[['A',-1],['C',1],['E',-1],['G',1]]){const rr=k=='A'?1.05:v[k]*m/2*.66,G=new T.Group();const t=new T.Mesh(new T.TorusGeometry(rr,.05,8,40,PI*.55),am);const c=new T.Mesh(new T.ConeGeometry(.17,.42,14),am);const e=dir>0?PI*.55:0;c.position.set(rr*Math.cos(e),rr*Math.sin(e),0);c.rotation.z=e+(dir>0?0:PI);G.add(t,c);G.rotation.z=PI*.2;G.position.set(pos[k][0],pos[k][1],Z[k]+.75);G.renderOrder=5;G.traverse(o=>o.renderOrder=5);dyn.add(G);arrows[k]=G}
  }
  const ppi=()=>v.A*(v.C/v.B)*(v.E/v.D)*(v.G/v.F)/v.R;
  const mesh2=(k,l,ph)=>{const a=Math.atan2(pos[l][1]-pos[k][1],pos[l][0]-pos[k][0]);return a+PI+(PI-(ph-a)*v[k])/v[l]};
  function setP(o,P,l,aA,side,off){let r=r0,t=0;const tooth=2*PI/v.A;for(let i=0;i<16;i++){t=tipA(P,l,r,side);r=lerp(r,rprof(t-aA-.004,v.A,r0,r1),.6)}if(mod(aA-t+.03,tooth)<.045){r=r0;t=tipA(P,l,r0,side)}const q=[pos.A[0]+r*Math.cos(t),pos.A[1]+r*Math.sin(t)];o.position.set(P[0],P[1],Z.A);o.rotation.set(0,0,Math.atan2(q[1]-P[1],q[0]-P[0]));return t}
  let turn_={adv:0,len:0};
  function up(th,clk,fast){
    // fast time-lapse: gears follow the true pick count, the sley is shown at a speed the eye can follow
    const ts=fast?th*fast:th,k=Math.floor(ts/360),t=ts-k*360,kk=Math.floor(th/360),{q,p,a}=crankA(t);sw.rotation.z=a;ck.rotation.z=-t*D;bs.rotation.z=t*D/2+(k%2)*PI;
    arms.forEach(o=>{o.position.set(p[0],p[1],o.userData.z);o.rotation.z=Math.atan2(q[1]-p[1],q[0]-p[0])});
    const tl=mtA(a);mt.rotation.z=tl;const P=topP(tl),tooth=2*PI/v.A,te=tipA(P,lp,r0,1);
    let adv=t>=180?cl(tF+tooth-te,0,tooth):0,tot=k*tooth+adv,aA=tF+tooth-tot;
    const real=fast?th/360*tooth:tot;const aS=fast?tF+tooth-real:aA;gears.A.rotation.z=gears.B.rotation.z=aS;
    const c=mesh2('B','C',aS);gears.C.rotation.z=gears.D.rotation.z=c;const e=mesh2('D','E',c);gears.E.rotation.z=gears.F.rotation.z=e;const G=mesh2('F','G',e);gears.G.rotation.z=roll.rotation.z=G;
    const len=real/tooth/ppi();clen.value=len;tex.offset.y=-(len*4%1);clothR.rotation.z=-len/geo.rc;
    const sp=swp(a),bt=[Fc[0]+TB*Math.sin(tl),Fc[1]-TB*Math.cos(tl)];link.position.set(bt[0],bt[1],Z.A+1.55);link.rotation.z=Math.atan2(sp[1]-bt[1],sp[0]-bt[0]);lkp[0].position.set(bt[0],bt[1],Z.A+1.25);lkp[1].position.set(P[0],P[1],Z.A+.7);
    setP(pull,P,lp,fast?tF+tooth-tot:aA,1);setP(hold,Ph,lh,fast?tF+tooth-tot:aA,1);
    // warp, healds, shuttle
    const par=mod(k,2)?-1:1,Lf=(1-2*sm((t-270)/120))*par,am=2.1,y0=10.1;hf[0].position.y=y0+Lf*am;hf[1].position.y=y0-Lf*am;tr_.forEach(w=>w.rotation.z=Lf*1.4);straps.forEach(o=>{const y=hf[o.userData.i].position.y+6.2;o.scale.y=top-y;o.position.y=(top+y)/2;o.position.x=HX[o.userData.i]});
    for(let i=0;i<210;i++){const z=ez(i),j=i%2,ey=y0+(j?-Lf:Lf)*am;wy.set(i,[[fellX-.3,cy+.03,z],[fellX,cy+.03,z],[HX[j]-.1,ey,z],[HX[j]+.1,ey,z],[31,lerp(ey,9.95,.55),z],[Br[0],Br[1]+.04,z],[Br[0]+1.45,Br[1]-1.4,z],[46.2,-7.6,z]])}wy.done();
    const u=(t-105)/140,dir=mod(k,2)?-1:1,zs=lerp(6.5,-57.5,dir>0?cl(u):1-cl(u)),rx=pv[0]-(LS-.6)*Math.sin(a),ry=pv[1]+(LS-.6)*Math.cos(a);sh.position.set(rx-1.15,ry+.5,zs);sh.rotation.z=a;
    if(u>0&&u<1){const z0=dir>0?zi:zo;wf.set(0,[[lerp(fellX,rx-1.1,.5),cy,z0],[rx-1.1,ry+.5,zs]])}else wf.set(0,[[fellX,cy,zi],[fellX,cy,zi+.01]]);wf.done();
    turn_={adv:real/tooth,len};live()}
  // ---------- panel ----------
  let E={};const rev=()=>({A:turn_.adv/v.A,C:turn_.adv/v.A*v.B/v.C,E:turn_.adv/v.A*v.B/v.C*v.D/v.E,G:turn_.adv/v.A*v.B/v.C*v.D/v.E*v.F/v.G});
  function live(){if(!E.tot||!E.tot.isConnected)return;const r=rev();E.tot.textContent=Math.floor(turn_.adv);E.len.textContent=turn_.len.toFixed(2)+' in';for(const k of'ACEG')E['r'+k].textContent=r[k].toFixed(k=='A'?1:k=='G'?3:2)}
  function panel(p,tr){p.innerHTML=`<label for="cw">${tr('Change wheel (C) বদলাও','Change the change wheel (C)')}: <b id="cwv"></b> T</label><input type="range" id="cw" min="24" max="100" step="1">
   <div class="two"><div><span class="sm">${tr('Loom-এ PPI','PPI on loom')}</span><div class="big" id="pp"></div></div><div><span class="sm">${tr('Loom থেকে নামার পর','Off the loom')}</span><div class="big" id="pp2"></div></div></div>
   <div class="calc" id="calc"></div>
   <table><tbody><tr><td>${tr('Pick হয়েছে','Picks made')}</td><td id="tot"></td></tr><tr><td>${tr('কাপড় টানা হয়েছে','Cloth drawn')}</td><td id="len"></td></tr><tr><td>A Ratchet, ${tr('ঘুরেছে','turns')}</td><td id="rA"></td></tr><tr><td>C Change wheel</td><td id="rC"></td></tr><tr><td>E Compound wheel</td><td id="rE"></td></tr><tr><td>G + Take-up roller</td><td id="rG"></td></tr></tbody></table>
   <details><summary>${tr('নিজের lab loom-এর দাঁত সংখ্যা','Lab loom’s wheels')}</summary><div class="gin">${['A','B','D','E','F','G','R'].map(k=>`<label for="w${k}">${k=='R'?'Roller (in)':k}<input id="w${k}" type="number" step="${k=='R'?.01:1}" min="8" max="140"></label>`).join('')}</div><button id="rst" style="margin-top:8px">${tr('আগের মান','Reset')}</button></details>`;
    const $=i=>p.querySelector('#'+i);E={tot:$('tot'),len:$('len'),rA:$('rA'),rC:$('rC'),rE:$('rE'),rG:$('rG')};
    const show=()=>{const x=ppi();$('cw').value=v.C;$('cwv').textContent=v.C;$('pp').textContent=x.toFixed(1);$('pp2').textContent=(x*1.015).toFixed(1);$('calc').innerHTML=`PPI = ${v.A} × <b>${v.C}</b>/${v.B} × ${v.E}/${v.D} × ${v.G}/${v.F} ÷ ${v.R} = <b>${x.toFixed(2)}</b>`;'ABDEFGR'.split('').forEach(k=>{const i=$('w'+k);if(document.activeElement!=i)i.value=v[k]})};
    const ch=()=>{build();api.redraw();show();api.save('takeup',v)};$('cw').oninput=e=>{v.C=+e.target.value;ch()};'ABDEFGR'.split('').forEach(k=>$('w'+k).onchange=e=>{const n=+e.target.value;if(n>=8&&n<=140){v[k]=k=='R'?n:Math.round(n);ch()}else show()});$('rst').onclick=()=>{Object.assign(v,DEF);ch()};E.show=show;show();live()}
  build();
  const lb=(k,t,dx=0,dy=0)=>({t:()=>`${k}  ${t}, ${v[k]}T`,p:()=>[pos[k][0]+dx,pos[k][1]+dy,Z[k]+.45]});
  const labels={A:lb('A','Ratchet wheel',.9,-.7),B:lb('B','Standard wheel',-1.2,-1.2),C:{t:()=>`C  Change wheel, ${v.C}T`,p:()=>[pos.C[0]+v.C*m*.32,pos.C[1]+v.C*m*.32,Z.C+.4]},D:lb('D','Swing pinion',-.6,-.6),E:lb('E','Compound wheel',-1.5,-3.4),F:lb('F','Compound pinion',-.3,.4),G:lb('G','Take-up wheel',-2.6,2.8),R:{t:'Take-up roller',p:()=>[-2.2,.6,-9]},K:{t:'Cloth roller',p:()=>[geo.k[0]-1.6,geo.k[1]-1.2,-22]},MT:{t:'Monkey tail',p:()=>[Fc[0]+.5,Fc[1]+1.9,Z.A+1.4]},FU:{t:'Fulcrum',p:()=>[Fc[0],Fc[1],Z.A+2]},P:{t:'Pulling pawl',p:()=>[pull.position.x+1.5*Math.cos(pull.rotation.z),pull.position.y+1.5*Math.sin(pull.rotation.z),Z.A+.35]},H:{t:'Holding pawl',p:()=>[Ph[0],Ph[1],Z.A+.4]},LK:{t:'Connecting rod',p:()=>[link.position.x+Lk*.5*Math.cos(link.rotation.z),link.position.y+Lk*.5*Math.sin(link.rotation.z),Z.A+1.8]},SW:{t:'Sley sword',p:()=>[pv[0]-(h+2.6)*Math.sin(sw.rotation.z),pv[1]+h+2.6,-4.4]},SL:{t:'Sley',p:()=>[14.5,8.5,6]},BR:{t:'Breast beam',p:()=>[Bc[0]-.6,Bc[1]+.5,-3]},CS:{t:'Crankshaft',p:()=>[cc0[0],3,5.6]},WB:{t:'Warp beam',p:()=>[41,-1,-8]},HF:{t:'Healds',p:()=>[20,14,-6]},SB:{t:'Swing bracket',p:()=>[(pos.E[0]*.45+pos.C[0]*.55),(pos.E[1]*.45+pos.C[1]*.55),Z.E+.7]}};
  return{group:g,up,panel,labels,refresh:()=>E.show&&E.show(),events:[[0,'Beat-up'],[180,'Sley back']],enter:s=>{const f=s.cut?(zo+17)/(zo-zi):1;for(const o of[strip,clothR]){o.scale.z=f;o.position.z=zo*(1-f)}Object.entries(arrows).forEach(([k,o])=>o.visible=(s.ar||'').includes(k));api.arrows=s.ar||''},postBuild:()=>{},arrows:()=>arrows,hud:f=>[`${Math.floor(turn_.adv)} picks`,f?'Time-lapse, 24 picks per second':''],
   sources:(tr,A)=>[[`${tr('Monkey tail: মাঝে fulcrum, নিচের মাথায় sley sword, উপরের মাথায় pulling pawl','Monkey tail: fulcrum at the centre, sley sword at the bottom end, pulling pawl at the top end')}: ${A('https://patents.google.com/patent/WO2016120794A1/en','WO 2016/120794, seven-wheel take-up')}`,`${tr('Sley sword → connecting rod → monkey tail → pawl → ratchet → gear train','Sley sword → connecting rod → monkey tail → pawl → ratchet → gear train')}: ${A('https://textilelearner.net/7-wheel-take-up-mechanism/','Textile Learner, 7-wheel take-up')}`,`${tr('Wheel 24, 36, CW, 24, 89, 15, 90 আর roller 15.05 inch','Wheels 24, 36, CW, 24, 89, 15, 90 and a 15.05 inch roller')}: ${A('https://ahlidesaintekstil.blogspot.com/2018/12/calculation-of-7-wheel-take-up-mechanism.html','Calculation of 7-wheel take-up')}`,`${tr('Change wheel driven, loom থেকে নামলে 1.5% contraction','Change wheel is driven, 1.5% contraction off the loom')}: ${A('https://www.slideshare.net/slideshow/secondary-motions/69540946','Take-up motions, ch. 11')}`,`${tr('Loom-এর চেহারা দেখা হয়েছে','Look of the loom studied from')}: ${A('https://collection.sciencemuseumgroup.org.uk/objects/co8407435/lancashire-loom','Lancashire loom, Science Museum Group')}`],
    [tr('Frame, bracket আর monkey tail-এর বাঁক আঁকা; কোনো নির্দিষ্ট company-র loom-এর মাপ না।','The frame, bracket and the curve of the monkey tail are drawn; they are not measured from one maker’s loom.'),tr('Source ভেদে pawl বসানোর নিয়ম আলাদা। কোথাও holding pawl উপরে, monkey tail-এর সাথে; এখানে সেটা নিচে, frame-এ, একটা weight দিয়ে চেপে রাখা।','Sources differ on the pawls. Some place the holding pawl above, with the monkey tail; here it is below, on the frame, pressed up by a weight.'),tr('Time-lapse-এ gear আর কাপড় আসল অনুপাতে চলে, কিন্তু sley ধীরে দেখানো হয়, নইলে চোখে ধরা পড়ে না।','In time-lapse the gears and cloth keep their true ratio, but the sley is shown slower so the eye can follow it.')]],
   steps:[
    {t:['পুরো loom-এ take-up কোথায়','Where the take-up sits on the loom'],x:['সামনের দিকে, side frame-এর বাইরে gear train। Sley সামনে-পেছনে দোলে, আর সেই দোলা থেকেই take-up চলে।','The gear train sits outside the side frame, at the front of the loom. It is driven by the swing of the sley.'],cam:[[-30,20,64],[13,-3,-8]],l:['BR','SL','G','C','MT','CS'],sp:2},
    {t:['Sley sword থেকে monkey tail','From sley sword to monkey tail'],x:['Sley sword-এর নিচের দিকের pin connecting rod টানে। তাতে monkey tail তার fulcrum-এর ওপর দোলে: নিচের মাথা সামনে গেলে উপরের মাথা পেছনে যায়।','A pin low on the sley sword moves the connecting rod. The monkey tail rocks on its fulcrum: when its bottom end goes forward, its top end goes back.'],cam:[[24,-8,27],[14.8,-9.2,1]],l:['SW','LK','MT','FU','P'],sp:1,ar:'A'},
    {t:['Pulling pawl ও holding pawl','Pulling pawl and holding pawl'],x:['Sley সামনে এলে pulling pawl ratchet-এর এক দাঁত টানে। Sley পেছনে গেলে pawl পিছলে পরের দাঁতে বসে, আর holding pawl ratchet-কে ফিরতে দেয় না।','As the sley comes forward the pulling pawl draws one ratchet tooth. As it goes back the pawl slides over and drops behind the next tooth, while the holding pawl stops any turning back.'],cam:[[12.8,-1.4,15.5],[11.5,-4,3]],l:['A','P','H','MT'],sp:.5,ar:''},
    {t:['Gear train: গতি কমার ধাপ','Gear train: slowing down in steps'],x:['ছোট wheel বড় wheel-কে চালায়, তাই প্রতি ধাপে গতি কমে। Time-lapse-এ সাদা chalk দাগ দেখে বোঝো কে কত জোরে ঘুরছে।','Small wheels drive large ones, so the speed drops at each step. In time-lapse, follow the white chalk marks to compare the speeds.'],cam:[[4,2,27],[5.4,-1.6,1]],l:['A','B','C','D','E','F','G'],fast:1,ar:'ACEG'},
    {t:['Roller কাপড় টানছে','The roller draws the cloth'],x:['Take-up roller-এর খসখসে গা কাপড় টেনে cloth roller-এ দেয়। লাল দাগ = ১ ইঞ্চি কাপড়। (Roller দেখাতে এপাশের কাপড় কেটে রাখা।)','The rough surface of the take-up roller draws the cloth and passes it to the cloth roller. Red line = 1 inch of cloth. (The near side of the cloth is cut away to show the roller.)'],cam:[[-27,1,17],[-.6,1.6,-11]],l:['BR','R','K','G'],fast:1,ar:'',cut:1},
    {t:['Change wheel আর PPI','Change wheel and PPI'],x:['C-তে দাঁত বেশি হলে roller ধীরে ঘোরে, তাই ১ ইঞ্চিতে বেশি pick বসে। Slider টানো: swing bracket D-কে E-র সাথে লাগিয়ে রাখে।','More teeth on C makes the roller slower, so more picks fit in an inch. Drag the slider: the swing bracket keeps D in mesh with E.'],cam:[[10,4,23],[7.6,-.8,1.5]],l:['B','C','D','E','SB'],fast:1,ar:'CE'}]};
}
