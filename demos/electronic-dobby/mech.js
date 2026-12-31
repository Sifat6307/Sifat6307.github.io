// kinematics of one rotary-dobby blade and of the modulator (no drawing here). 1 unit = 40 px of US 6938647 Fig. 1
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const DW=.045,STOP=150; // dwell share each side; loom angle at the middle of the stop
export const f=u=>{const x=cl((u-DW)/(1-2*DW));return x-Math.sin(2*PI*x)/(2*PI)};
export const cc=(a,r1,b,r2,s)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),x=(d*d+r1*r1-r2*r2)/(2*d),h=Math.sqrt(Math.max(0,r1*r1-x*x));return[a[0]+(x*dx-s*h*dy)/d,a[1]+(x*dy+s*h*dx)/d]};
// connecting rod and swinging arm
// jack lever: shape from the lab photos, overall proportion from the full part on the lab sheet
export const E=.75,PIN=[10.8,.8],A5=[13.61,-3.21],TOP=[18.169,9.680],LR=Math.hypot(PIN[0]-E,PIN[1]),RA=Math.hypot(PIN[0]-A5[0],PIN[1]-A5[1]);
const a0=Math.atan2(PIN[1]-A5[1],PIN[0]-A5[0]);
const SD=Math.hypot(...cc(A5,RA,[E,0],LR,1).map((v,i)=>v-PIN[i]))<.01?1:-1;
export function arm(a){const e=[E*Math.cos(a),E*Math.sin(a)],p=cc(A5,RA,e,LR,SD),r=Math.atan2(p[1]-A5[1],p[0]-A5[0])-a0,c=Math.cos(r),s=Math.sin(r),x=TOP[0]-A5[0],y=TOP[1]-A5[1];return{e,p,rot:r,top:[A5[0]+x*c-y*s,A5[1]+x*s+y*c],rod:Math.atan2(p[1]-e[1],p[0]-e[0])}}
// modulator, US 5107901 Fig. 5 : cage frame, pin 33 straight up
export const MO={P:[0,7.9],L:4.02,web:3.4,b0:59*PI/180,rod:5.55,rr:2.6};
const c0=cc(MO.P,MO.L,[MO.web*Math.cos(MO.b0),MO.web*Math.sin(MO.b0)],MO.rod,-1),q0=Math.atan2(c0[1]-MO.P[1],c0[0]-MO.P[0]),dq=Math.atan2(5.55-7.9,3.35)-Math.atan2(5.55-7.9,-3.15);
export function sup(d){const b=MO.b0+d,w=[MO.web*Math.cos(b),MO.web*Math.sin(b)],c=cc(MO.P,MO.L,w,MO.rod,-1),q=Math.atan2(c[1]-MO.P[1],c[0]-MO.P[0]);return{w,c1:c,c2:[MO.P[0]+MO.L*Math.cos(q+dq+(dq<0?2*PI:0)),MO.P[1]+MO.L*Math.sin(q+dq+(dq<0?2*PI:0))],rot:q-q0}}
export const DQ=dq,Q0=q0,C0=c0;
export const delta=u=>PI*(f(u)-u);
// profile of the fixed cam: inner envelope of the roller as the cage goes round once (two picks)
export function cam(k,n=360){const c=[];for(let i=0;i<n;i++){const u=i/n*2,h=Math.floor(u),v=u-h,s=sup(delta(v)),p=k?s.c2:s.c1,a=PI*u,x=Math.cos(a),y=Math.sin(a);c.push([p[0]*x-p[1]*y,p[0]*y+p[1]*x])}
  return c.map((p,i)=>{const a=c[(i+n-1)%n],b=c[(i+1)%n],tx=b[0]-a[0],ty=b[1]-a[1],L=Math.hypot(tx,ty);return[p[0]-ty/L*MO.rr,p[1]+tx/L*MO.rr]})}
