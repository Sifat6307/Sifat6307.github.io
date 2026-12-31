/* Two flat drawings: the cut view of the wound section, and the direct / sectional comparison. */
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};
const INK='#14211f',TEAL='#0f6b5c',BR='#b23a2a',F="'Hind Siliguri','Noto Sans Bengali',sans-serif";
const txt=(g,s,x,y,z=15,w=600,c=INK,a='left')=>{g.font=`${w} ${z}px ${F}`;g.fillStyle=c;g.textAlign=a;g.textBaseline='alphabetic';g.fillText(s,x,y)};
const fit=(g,s,x,y,mw,z,w,c,a)=>{g.font=`${w} ${z}px ${F}`;const m=g.measureText(s).width;txt(g,s,x,y,m>mw?Math.max(12,z*mw/m):z,w,c,a)};
const line=(g,p,c=INK,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
const poly=(g,p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()};
function ball(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r*.94,0,7);g.fill();g.strokeStyle='rgba(20,33,31,.65)';g.lineWidth=Math.max(.7,r*.13);g.stroke()}
const metal='#aab3b0';

export function drawCut(g,a,q,{COL}){
 const lay=8,nE=9,hh=a.h/2,cs=[COL.i,COL.w,COL.b];
 const r=Math.min(a.w/(2*(nE*2+lay+9)),(hh-74)/(lay*1.75+3.2)),d=2*r,ly=r*1.74;
 /* top: no side support */
 let y0=a.y+hh-26,x0=a.x+a.w/2-nE*r;
 fit(g,'Flat drum: no side support',a.x,a.y+4,a.w,18,700,BR);
 g.fillStyle=metal;g.fillRect(a.x,y0,a.w,18);
 const grow=ss(.02,.24,q)*lay,fall=ss(.26,.42,q);
 const slip={};let nl=0,nr=0;
 for(let L=0;L<lay;L++){if(L>grow)break;for(let i=0;i<nE;i++){let x=x0+(i+.5)*d,y=y0-r-L*ly;
  const k=Math.ceil(L*.55);const left=i<k,right=i>=nE-k;
  if((left||right)&&L>1&&fall>0){const dir=left?-1:1,n=left?nl++:nr++,row=n%8,lv=n>>3,tx=(left?x0:x0+nE*d)+dir*(row+.7+lv*.5)*d,ty=y0-r-lv*ly,f=cl(fall*1.6-(lay-L)*.07);x=x+(tx-x)*Math.sqrt(f);y=y+(ty-y)*f*f}
  ball(g,x,y,r,cs[L%3])}}
 if(fall>.6)fit(g,'Edge yarns slip: unequal length and tension',a.x+a.w/2,a.y+30,a.w,15,600,INK,'center');
 /* bottom: tapered drum */
 y0=a.y+a.h-30;const tl=(lay+1.2)*r*1.0,tk=(lay+1.6)*ly,sx=r*1.0,bx=a.x+a.w/2-nE*d+tl*.55,sl=sx/ly;
 fit(g,'Tapered drum: every layer is supported',a.x,a.y+hh+22,a.w,18,700,TEAL);
 poly(g,[[a.x,y0+18],[a.x,y0-tk],[bx-tk*sl-r*.2,y0-tk],[bx-r*.2,y0],[a.x+a.w,y0],[a.x+a.w,y0+18]],metal);
 const g1=ss(.46,.66,q)*lay,g2=ss(.7,.9,q)*lay;
 for(let s=0;s<2;s++)for(let L=0;L<lay;L++){if(L>=(s?g2:g1))break;for(let i=0;i<nE;i++)ball(g,bx+(i+.5+s*nE)*d-L*sx,y0-r-L*ly,r,s?[COL.w,COL.b,COL.i][L%3]:cs[L%3])}
 if(g1>1){const L=Math.min(lay,g1),hx=bx+nE*d+r*.6-(g2>0?0:0),top=y0-L*ly;
  if(g2<=0){line(g,[[hx+8,y0],[hx+8,top]],BR,2.5);txt(g,'h',hx+16,(y0+top)/2+6,20,700,BR);line(g,[[hx-L*sx,top-8],[hx,top-8]],BR,2.5);txt(g,'x',hx-L*sx/2-5,top-14,20,700,BR)}
  const ty=y0-tk;txt(g,'Taper',a.x+8,ty+24,14,700)}
 if(g1>=lay*.98)fit(g,'x = h / tan α',a.x+a.w,a.y+hh+48,a.w*.5,20,700,BR,'right');
 if(g2>3){txt(g,'Section 1',bx+nE*r-3*sx,y0+15,14,700,INK,'center');txt(g,'Section 2',bx+nE*r*3-3*sx,y0+15,14,700,INK,'center')}
}

export function drawWhy(g,a,q,{COL,PAT}){
 const hh=a.h/2,nR=2,E=PAT.length*nR,c=e=>COL[PAT[e%PAT.length]];
 const strip=(x,y,w,h,list,al=1)=>{const k=w/list.length;list.forEach((v,i)=>{g.globalAlpha=al;g.fillStyle=v;g.fillRect(x+i*k,y,k+.4,h)});g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=1.5;g.strokeRect(x,y,w,h)};
 const lw=Math.min(84,a.w*.23),x=a.x+lw,w=a.w-lw,bh=Math.max(11,Math.min(24,(hh-84)/7.4)),gp=bh*.42;
 fit(g,'Direct: the repeat is split over 4 beams',a.x,a.y+4,a.w,18,700,BR);
 let y=a.y+20;const ys=[];for(let b=0;b<4;b++){const f=ss(.03+b*.05,.1+b*.05,q);ys.push(y);if(f>0){txt(g,'Beam '+(b+1),a.x,y+bh*.78,14,600);g.save();g.beginPath();g.rect(x,y-2,w*f+2,bh+4);g.clip();strip(x,y,w,bh,Array.from({length:E/4},(_,i)=>c(i*4+b)));g.restore()}y+=bh+gp}
 const my=y+bh*1.15,m=ss(.3,.52,q);
 if(m>0){for(let e=0;e<E;e++){if(e/E>m)break;const b=e%4,i=e>>2,x1=x+(i+.5)*w/(E/4),x2=x+(e+.5)*w/E;g.strokeStyle=c(e)===COL.w?'#9a9483':c(e);g.lineWidth=1.2;g.beginPath();g.moveTo(x1,ys[b]+bh);g.lineTo(x2,my);g.stroke()}
  txt(g,'Sizing',a.x,my+bh*.78,14,600);g.save();g.beginPath();g.rect(x,my-2,w*m+2,bh+4);g.clip();strip(x,my,w,bh,Array.from({length:E},(_,e)=>c(e)));g.restore()}
 if(m>.95)fit(g,'Each end from each beam must return to its own place',a.x,my+bh+20,a.w,15,600,INK);
 y=a.y+hh+30;fit(g,'Sectional: every section holds full repeats',a.x,y,a.w,18,700,TEAL);y+=16;
 const n=6,sw=w/n,full=Array.from({length:PAT.length*1},(_,e)=>c(e));
 txt(g,'Drum',a.x,y+bh,14,600);for(let i=0;i<n;i++){const f=ss(.56+i*.035,.6+i*.035,q);if(f>0){strip(x+i*sw,y-(1-f)*14,sw,bh*1.5,full,f);txt(g,String(i+1),x+(i+.5)*sw,y+bh*1.5+16,14,700,INK,'center')}}
 const by=y+bh*1.5+34,f=ss(.82,.92,q);if(f>0){txt(g,'Beam',a.x,by+bh,14,600);g.save();g.beginPath();g.rect(x,by-2,w*f+2,bh*1.5+4);g.clip();const all=[];for(let i=0;i<n;i++)all.push(...full);const k=w/all.length;all.forEach((v,i)=>{g.fillStyle=v;g.fillRect(x+i*k,by,k+.4,bh*1.5)});g.strokeStyle=INK;g.lineWidth=1.5;g.strokeRect(x,by,w,bh*1.5);g.restore();
  if(f>.95)fit(g,'All sections move together, the order never changes',a.x,by+bh*1.5+20,a.w,15,600,INK)}
}
