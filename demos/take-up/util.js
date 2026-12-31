import * as T from 'three';
export const PI=Math.PI,D=PI/180,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
export const sm=t=>{t=cl(t);return t*t*(3-2*t)};
export const mod=(a,n)=>((a%n)+n)%n;
export const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,metalness:.35,roughness:.45,...o});
export const C={steel:0xaab2c2,dark:0x4a5470,ind:0x34497f,ind2:0x6f86bf,mad:0xc93a2b,brass:0xc4a262,paint:0x8d9cc4,wood:0xb98d62,warp:0x5a70ab,cloth:0x3f568f,air:0x3aa0d8};
export function mesh(g,m,p,parent){const o=new T.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=o.receiveShadow=true;parent&&parent.add(o);return o}
export const box=(w,h,d,m,p,par)=>mesh(new T.BoxGeometry(w,h,d),m,p,par);
// cylinder along an axis ('x','y','z')
export function cyl(r,len,ax,m,p,par,seg=28){const g=new T.CylinderGeometry(r,r,len,seg);if(ax=='z')g.rotateX(PI/2);if(ax=='x')g.rotateZ(PI/2);return mesh(g,m,p,par)}
// flat bar from a to b (z constant)
export function bar(w,th,m,par){const o=mesh(new T.BoxGeometry(1,w,th),m,null,par);o.set=(a,b,z)=>{const dx=b[0]-a[0],dy=b[1]-a[1];o.scale.x=Math.hypot(dx,dy);o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,z);o.rotation.z=Math.atan2(dy,dx)};return o}
const pol=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
export function gearGeo(N,m,w){
  const s=new T.Shape(),ra=(N/2+.9)*m,rp=N/2*m,rd=(N/2-1.15)*m,q=PI/(2*N)*.93;
  for(let i=0;i<N;i++){const a=i*2*PI/N;[[rd,-q*1.45],[rp,-q],[ra,-q*.5],[ra,q*.5],[rp,q],[rd,q*1.45]].forEach(([r,o],j)=>{const p=pol(r,a+o);i+j?s.lineTo(...p):s.moveTo(...p)})}
  s.closePath();const hub=Math.min(.55,rd*.55),rim=rd-.38;
  if(rim-hub>.9){const n=5,g=.14;for(let i=0;i<n;i++){const a0=i*2*PI/n+.0,a1=(i+1)*2*PI/n,h=new T.Path(),dz=.28;const go=g/hub*1.4,gi=g/rim*1.4;
    h.absarc(0,0,hub+dz*.4,a0+go*.8,a1-go*.8,false);h.absarc(0,0,rim,a1-gi,a0+gi,true);h.closePath();s.holes.push(h)}}
  const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:10});g.translate(0,0,-w/2);return g}
// ratchet: turns CCW, steep face looks clockwise; tooth face at local angle 0
export const rat=(a,N,r0,r1)=>{const p=2*PI/N,t=mod(a,p)/p;return r1-(r1-r0)*Math.min(1,t/.96)}; // just CCW of a face = tip, falls going CCW
export function ratchetGeo(N,r0,r1,w){const s=new T.Shape();for(let i=0;i<N;i++){const a=i*2*PI/N,p=2*PI/N;const A=pol(r0,a),B=pol(r1,a);i?s.lineTo(...A):s.moveTo(...A);s.lineTo(...B);s.lineTo(...pol(r0+(r1-r0)*.5,a+p*.5))}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);return g}
// intersection of two circles; side=+1/-1
export function cc(a,r1,b,r2,side){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),x=(d*d+r1*r1-r2*r2)/(2*d),h=Math.sqrt(Math.max(0,r1*r1-x*x));return[a[0]+(x*dx-side*h*dy)/d,a[1]+(x*dy+side*h*dx)/d]}
// dynamic set of round yarns
export class Yarns{
  constructor(n,mp,r,cols,par,o={}){this.n=n;this.mp=mp;this.r=r;const S=this.S=o.sides||6,V=n*mp*S;
    this.P=new Float32Array(V*3);this.N=new Float32Array(V*3);const col=new Float32Array(V*3),ix=[],c=new T.Color();
    for(let l=0;l<n;l++){c.set(Array.isArray(cols)?cols[l%cols.length]:cols);for(let i=0;i<mp*S;i++)c.toArray(col,(l*mp*S+i)*3);
      for(let i=0;i<mp-1;i++)for(let j=0;j<S;j++){const a=(l*mp+i)*S+j,b=(l*mp+i)*S+(j+1)%S;ix.push(a,b,a+S,b,b+S,a+S)}}
    const g=this.g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(this.N,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(ix);
    this.m=new T.Mesh(g,mat(0xffffff,{vertexColors:true,metalness:0,roughness:.8,side:T.DoubleSide,...o.mat}));this.m.frustumCulled=false;this.m.castShadow=!o.noShadow;par.add(this.m)}
  color(l,c){const a=this.g.attributes.color,k=new T.Color(c);for(let i=0;i<this.mp*this.S;i++)k.toArray(a.array,(l*this.mp*this.S+i)*3);a.needsUpdate=true}
  set(l,p,r=this.r){const{mp,S,P,N}=this,n=p.length;for(let i=0;i<mp;i++){const k=Math.min(i,n-1),q=p[k],a=p[Math.max(0,k-1)],b=p[Math.min(n-1,k+1)];
      let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2],L=Math.hypot(tx,ty,tz)||1;tx/=L;ty/=L;tz/=L;
      let ux,uy,uz;if(Math.abs(ty)<.9){ux=-tz;uy=0;uz=tx}else{ux=ty;uy=-tx;uz=0}L=Math.hypot(ux,uy,uz)||1;ux/=L;uy/=L;uz/=L;
      const vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux,rr=i<n?r:0;
      for(let j=0;j<S;j++){const c=Math.cos(j*2*PI/S),s=Math.sin(j*2*PI/S),o=((l*mp+i)*S+j)*3,nx=ux*c+vx*s,ny=uy*c+vy*s,nz=uz*c+vz*s;N[o]=nx;N[o+1]=ny;N[o+2]=nz;P[o]=q[0]+nx*rr;P[o+1]=q[1]+ny*rr;P[o+2]=q[2]+nz*rr}}}
  done(){this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true}}
export const spline=(pts,n)=>new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'centripetal').getPoints(n).map(v=>[v.x,v.y,v.z]);
// air drawn as small streaks along a path f(u,i)->[x,y,z]
export class Air{constructor(n,f,par,o={}){this.n=n;this.f=f;this.sp=o.sp||1;this.w=o.w||.012;this.l=o.l||.05;const g=new T.BoxGeometry(1,1,1);this.m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:C.air,transparent:true,opacity:.75,depthWrite:false}),n);this.m.frustumCulled=false;par.add(this.m);this.o=new T.Object3D()}
  up(t,k,scale=1){this.m.visible=k>.01;if(k<=.01)return;const{o,n}=this;for(let i=0;i<n;i++){const u=mod(i*.618034+t*this.sp,1);const on=(i/n)<k;const a=this.f(u,i),b=this.f(Math.min(1,u+this.l),i);o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.lookAt(b[0],b[1],b[2]);const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const z=on?scale:0;o.scale.set(this.w*z,this.w*z,L*z+1e-6);o.updateMatrix();this.m.setMatrixAt(i,o.matrix)}this.m.instanceMatrix.needsUpdate=true}}
// slider-crank sley: 0 at front centre (beat-up) .. 1 at back centre
export const sley=(th,e)=>e<1e-4?(1-Math.cos(th*D))/2:((1-Math.cos(th*D))+(1-Math.sqrt(1-(e*Math.sin(th*D))**2))/e)/2;
export function cnv(c,h){const w=c.clientWidth||330,d=Math.min(2,devicePixelRatio||1);if(c.width!=Math.round(w*d)||c.height!=Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}c.style.height=h+'px';const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);return[x,w]}
