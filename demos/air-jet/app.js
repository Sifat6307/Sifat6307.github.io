import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {shed,hall} from './kit.js';
const $=i=>document.getElementById(i),KEY=document.body.dataset.view;
let saved={};try{saved=JSON.parse(localStorage.getItem('loom-'+KEY)||'{}')}catch{}
const hot=window.claude?.hot;if(hot?.data?.saved)saved=hot.data.saved;
const S={view:KEY,step:0,th:0,clk:0,play:false,end:null,sp:1,lang:saved.lang||'en',lab:true};
const keep=()=>{try{localStorage.setItem('loom-'+KEY,JSON.stringify(saved))}catch{}hot?.snapshot?.(()=>({saved}))};
const tr=(b,e)=>S.lang=='bn'?b:e;
const R=new T.WebGLRenderer({canvas:$('gl'),antialias:true,alpha:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=/air-jet|dobby/.test(KEY)?.72:1.25;
const sc=new T.Scene();const MOD=/air-jet|dobby/.test(KEY),env=MOD?hall():shed();sc.background=env;sc.backgroundBlurriness=.12;sc.backgroundIntensity=MOD?.8:.7;sc.environmentIntensity=1;sc.environment=new T.PMREMGenerator(R).fromEquirectangular(env).texture;sc.fog=new T.Fog(MOD?0x8b9395:0x2c2a25,90,260);
const cam=new T.PerspectiveCamera(36,1,.05,300),ct=new OrbitControls(cam,$('gl'));ct.enableDamping=true;ct.dampingFactor=.12;
sc.add(new T.HemisphereLight(0xe8f0ee,0x4a3f32,MOD?.5:1.5));const sun=new T.DirectionalLight(0xfff3df,3);sun.position.set(-34,58,52);sun.target.position.set(12,-6,-12);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:10,far:170});sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;sun.shadow.radius=5;const fill=new T.DirectionalLight(0xcfe0ec,1.5);fill.position.set(40,20,40);sc.add(sun,sun.target,fill);if(KEY=='dobby'){sun.position.set(-26,62,66);sun.target.position.set(17,2,-4);const b=new T.DirectionalLight(0xdfe9f0,1.6);b.position.set(-20,30,-60);sc.add(b)}
const make=(await import('./lesson.js')).default;const V={};let dirty=true,tw=null;
const api={redraw:()=>{dirty=true;cur()&&cur().enter(cur().steps[S.step])},saved,th:()=>S.th,clk:()=>S.clk,lang:()=>S.lang,panelLive:true,save:(k,v)=>{saved[k]=JSON.parse(JSON.stringify(v));keep()},dirty:()=>dirty=true,seek:a=>{S.th=Math.floor(S.th/360)*360+a;S.end=null;pause();dirty=true}};
const cur=()=>V[S.view];
function mode(){$('tlap').setAttribute('aria-pressed',!!S.fast);$('tlap').textContent=S.fast?'Time-lapse: on':'Time-lapse'}
function pause(){S.play=false;pb()}
function pb(){$('play').textContent=S.play?'Pause':'Play'}
function goCam(c,now){let[p,t]=c;const a=cam.aspect,k=Math.max(1,1.45/a);p=new T.Vector3(...p);t=new T.Vector3(...t);p.sub(t).multiplyScalar(k).add(t);const still=matchMedia('(prefers-reduced-motion:reduce)').matches;if(now||still){cam.position.copy(p);ct.target.copy(t);tw=null}else tw={p0:cam.position.clone(),t0:ct.target.clone(),p,t,u:0}}
ct.addEventListener('start',()=>tw=null);
function setStep(i,now){const s=cur().steps[i];S.step=i;S.sp=s.fast?1:(s.sp||1);S.fast=s.fast?1:0;$('sp').value=S.sp;mode();cur().enter?.(s);const K=S.view=='air-jet'?(s.ks?1:0):0;if(s.r){S.th=K*360+s.r[0];S.end=K*360+s.r[1]}else{S.end=null;if(now||S.view!='take-up')S.th=0}
  S.play=!matchMedia('(prefers-reduced-motion:reduce)').matches;pb();goCam(s.cam,now);text();mkLabels(s.l);dirty=true}
function text(){const s=cur().steps[S.step];$('ttl').textContent=s.t[S.lang=='bn'?0:1];$('txt').textContent=s.x[S.lang=='bn'?0:1];$('dots').innerHTML=cur().steps.map((q,i)=>`<button data-i="${i}" ${i==S.step?'aria-current="step"':''} aria-label="Step ${i+1}">${i+1}</button>`).join('');$('dots').querySelectorAll('button').forEach(b=>b.onclick=()=>setStep(+b.dataset.i))}
function setView(k){V[k]=make(api);sc.add(V[k].group);
  size();$('ev').innerHTML=cur().events.filter(e=>innerWidth>600||e[0]!=0||KEY!='air-jet').map(([a,t],i)=>`<span style="left:${a/3.6}%;${a==0?'transform:none':a>290?'transform:translateX(-50%)':''}">${t}</span>`).join('');cur().up(0,0);cur().panel($('panel'),tr);setStep(0,true);$('side').scrollTop=0}
let L=[];function mkLabels(ks){$('labels').innerHTML='';$('lines').innerHTML='';L=[...(ks||[])].map(k=>{const d=cur().labels[k],e=document.createElement('div');e.className='lb';if(d.c)e.style.setProperty('--c',d.c);$('labels').append(e);const l=document.createElementNS('http://www.w3.org/2000/svg','line');l.setAttribute('stroke','#ffffff');l.setAttribute('stroke-width','1.5');const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',3.5);c.setAttribute('fill',d.c||'#ffffff');$('lines').append(l,c);return{d,e,l,c,ox:0,oy:0}})}
const q=new T.Vector3();
function drawLabels(){const w=$('stage').clientWidth,h=$('stage').clientHeight,show=S.lab;$('labels').style.display=$('lines').style.display=show?'':'none';if(!show)return;const pl=[];
  for(const o of L){const t=typeof o.d.t=='function'?o.d.t():o.d.t;if(o.tx!==t){o.e.textContent=o.tx=t;o.w=o.e.offsetWidth;o.h=o.e.offsetHeight}q.set(...o.d.p()).project(cam);o.x=(q.x+1)/2*w;o.y=(1-q.y)/2*h;o.on=q.z<1&&o.x>-20&&o.x<w+20&&o.y>-20&&o.y<h+20;o.e.style.display=o.l.style.display=o.c.style.display=o.on?'':'none';if(o.on)pl.push(o)}
  pl.sort((a,b)=>a.y-b.y);const done=[{X:0,Y:0,w:150,h:58}];for(const o of pl){const side=o.x>w/2?1:-1;let best=null;for(const[dx,dy]of[[18,-34],[-18,-34],[18,22],[-18,22],[30,-62],[-30,-62],[30,52],[-30,52],[44,-92],[-44,-92],[44,84],[-44,84],[60,-122],[-60,-122],[60,114],[-60,114]]){let X=dx>0?o.x+dx:o.x+dx-o.w,Y=o.y+dy-(dy<0?o.h/2:0);X=Math.max(4,Math.min(w-o.w-4,X));Y=Math.max(4,Math.min(h-o.h-4,Y));let bad=0;for(const p of done)if(X<p.X+p.w+5&&X+o.w+5>p.X&&Y<p.Y+p.h+4&&Y+o.h+4>p.Y)bad+=100;for(const p of pl)if(p.x>X-5&&p.x<X+o.w+5&&p.y>Y-5&&p.y<Y+o.h+5)bad+=20;bad+=(Math.abs(dy)+Math.abs(dx))*.12;if(o.k==dx+'/'+dy)bad-=14;if(!best||bad<best.b)best={b:bad,X,Y,k:dx+'/'+dy}}
    o.k=best.k;o.cx=o.cx===undefined?best.X-o.x:o.cx+(best.X-o.x-o.cx)*.2;o.cy=o.cy===undefined?best.Y-o.y:o.cy+(best.Y-o.y-o.cy)*.2;const X=o.x+o.cx,Y=o.y+o.cy;done.push({X:best.X,Y:best.Y,w:o.w,h:o.h});o.e.style.transform=`translate(${X}px,${Y}px)`;const lx=Math.max(X,Math.min(X+o.w,o.x)),ly=o.y<Y?Y:o.y>Y+o.h?Y+o.h:Y+o.h/2;o.l.setAttribute('x1',o.x);o.l.setAttribute('y1',o.y);o.l.setAttribute('x2',lx);o.l.setAttribute('y2',ly);o.c.setAttribute('cx',o.x);o.c.setAttribute('cy',o.y)}}
const phone=matchMedia('(max-width:860px)').matches;const comp=new EffectComposer(R,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(sc,cam));const ao=new GTAOPass(sc,cam,4,4);ao.updateGtaoMaterial({radius:1.6,distanceExponent:1.4,thickness:2,scale:1.25,samples:12});ao.blendIntensity=.9;ao.enabled=!phone;comp.addPass(ao);comp.addPass(new OutputPass());
let pr=Math.min(phone?1.5:2,devicePixelRatio||1),ft=0,fn=0,lvl=0;function draw(){const t=performance.now();if(last2){ft+=t-last2;if(++fn==50){const a=ft/fn;ft=fn=0;if(a>45&&lvl<3&&!window.__hq){lvl++;if(lvl==1&&pr>1)pr=1;else if(lvl==2)ao.enabled=false;else{pr=Math.min(pr,.8);R.shadowMap.autoUpdate=true}size()}}}last2=t;comp.render()}let last2=0;
function size(){const w=$('stage').clientWidth,h=$('stage').clientHeight;if(!w||!h)return;R.setPixelRatio(pr);R.setSize(w,h,false);comp.setPixelRatio(R.getPixelRatio());comp.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true}
new ResizeObserver(()=>{size();cur()&&(goCam(cur().steps[S.step].cam,true),cur().refresh?.())}).observe($('stage'));
let last=0,first=1;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(S.play){const d=(S.fast?360*24:(cur().rate||120))*S.sp*dt;S.th+=d;S.clk+=dt*Math.min(1,S.sp)*.8;if(S.end!=null&&S.th>=S.end){S.th=S.end;S.end=null;pause()}dirty=true}
  if(tw){tw.u=Math.min(1,tw.u+dt/1.1);const e=tw.u*tw.u*(3-2*tw.u);cam.position.lerpVectors(tw.p0,tw.p,e);ct.target.lerpVectors(tw.t0,tw.t,e);if(tw.u>=1)tw=null}
  const c=cur();if(c){ct.update();if(dirty){c.up(S.th,S.clk,S.fast?1/14:0);if(document.activeElement!=$('tl')||S.play)$('tl').value=S.fast?(S.th/14)%360:S.th%360;const h=c.hud(S.fast);$('hud').innerHTML=h[0]+(h[1]?`<small>${h[1]}</small>`:'');dirty=false}draw();drawLabels();if(first){first=0;$('load').remove()}}
  requestAnimationFrame(frame)}
const SP=[.25,.5,1,2,4];$('sp').innerHTML=SP.map(s=>`<option value="${s}">${s}×</option>`).join('');$('sp').onchange=e=>S.sp=+e.target.value;
$('play').onclick=()=>{S.play=!S.play;pb()};const nud=d=>{S.end=null;S.th=Math.max(0,S.th+d);pause();dirty=true};$('m10').onclick=()=>nud(-10);$('p10').onclick=()=>nud(10);
$('prev').onclick=()=>setStep(Math.max(0,S.step-1));$('next').onclick=()=>setStep(Math.min(cur().steps.length-1,S.step+1));
$('tl').oninput=e=>{const k=Math.floor(S.th/360);S.th=k*360+Math.min(359.9,+e.target.value);S.end=null;pause();dirty=true};
$('lab').onclick=()=>{S.lab=!S.lab;$('lab').setAttribute('aria-pressed',S.lab);$('lab').style.opacity=S.lab?1:.55};
$('tlap').onclick=()=>{S.fast=S.fast?0:1;S.sp=1;$('sp').value=1;S.play=true;pb();mode();dirty=true};if(KEY!='take-up')$('tlap').style.display='none';$('full').onclick=()=>{document.body.classList.toggle('wide');const w=document.body.classList.contains('wide');$('full').textContent=w?'Show panel':'Large view';size()};
$('lang').onclick=()=>{S.lang=S.lang=='bn'?'en':'bn';saved.lang=S.lang;keep();lng()};
function lng(){document.documentElement.lang=S.lang;$('lang').textContent=S.lang=='bn'?'English':'বাংলা';text();cur().panel($('panel'),tr);dirty=true}
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)||$('dlg').open)return;if(e.key==' '){e.preventDefault();$('play').click()}if(e.key=='ArrowRight')$('next').click();if(e.key=='ArrowLeft')$('prev').click()});
const A=(u,t)=>`<a href="${u}">${t}</a>`;
$('src').onclick=()=>{const d=$('dlg'),q=cur().sources(tr,A),ul=x=>'<ul>'+x.map(i=>`<li>${i}</li>`).join('')+'</ul>';d.innerHTML=`<h3 style="margin-top:0">${tr('Source থেকে নেওয়া','Taken from sources')}</h3>${ul(q[0])}<h3>${tr('বোঝানোর জন্য সহজ করা','Simplified for teaching')}</h3>${ul(q[1])}<button id="cx" style="margin-top:14px">${tr('বন্ধ','Close')}</button>`;d.showModal();$('cx').onclick=()=>d.close()};
window.__S=S;window.__sc=sc;window.__R=R;window.__cam=cam;window.__ct=ct;window.__set=(th,k)=>{S.th=th;S.play=false;S.end=null;S.clk=th/60;tw=null;goCam(cur().steps[S.step].cam,true);dirty=true};window.__step=setStep;
setView(KEY);lng();requestAnimationFrame(frame);
