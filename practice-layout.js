// Random two-/three-ball practice layouts, in physical metres.
export function randomPracticeLayout(count,model,pockets=[],random=Math.random){
 if(count!==2&&count!==3)throw Error('Выберите два или три шара.');
 const {width,height,radius}=model,margin=radius+.006,minDistance=radius*2+.010,balls=[];
 const valid=(x,y)=>balls.every(b=>Math.hypot(x-b.x,y-b.y)>=minDistance)&&pockets.every(p=>Math.hypot(x-p.x,y-p.y)>=radius*2.5);
 for(const id of ['cue','one','two'].slice(0,count)){
  let found=false;for(let attempt=0;attempt<2000;attempt++){
   const x=margin+random()*(width-2*margin),y=margin+random()*(height-2*margin);
   if(!valid(x,y))continue;
   balls.push({id,x,y});found=true;break;
  }
  if(!found)throw Error('Не удалось сформировать расстановку.');
 }
 return balls;
}

// Targeted two-ball layouts. All coordinates in metres; only positions are returned to UI.
// Archive text categories are inspiration, not digitized coordinates.
import {makeWorld,strike,step,pocketAim,tipOffset,accessibleTip} from './physics.js?v=100';
const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const add=(a,b,s=1)=>[a[0]+s*b[0],a[1]+s*b[1]];
const pick=(a,r)=>a[Math.min(a.length-1,Math.floor(r()*a.length))];
export function trainingPositionValid(balls,c,pockets){const m=c.radius+.008;return balls.length===2&&balls.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)&&b.x>=m&&b.x<=c.width-m&&b.y>=m&&b.y<=c.height-m&&pockets.every(p=>Math.hypot(b.x-p.x,b.y-p.y)>=2.5*c.radius))&&Math.hypot(balls[0].x-balls[1].x,balls[0].y-balls[1].y)>=2*c.radius+.012;}
const asBalls=(a,b)=>[{id:'cue',x:a[0],y:a[1]},{id:'one',x:b[0],y:b[1]}];
export function candidatePracticePosition(kind,c,pockets,random=Math.random){
 if(!['object','self'].includes(kind)||!pockets.length)throw Error('Неизвестный тип расстановки.');
 const p=pick(pockets,random),sign=random()<.5?-1:1,center=[p.x,p.y],inward=rot([-p.nx,-p.ny],(random()-.5)*(p.id==='TM'||p.id==='BM'?.85:.48)),distance=kind==='object'?.18+random()*.57:.16+random()*.32;
 if(kind==='object'){const b=add(center,inward,distance),ghost=add(b,inward,2*c.radius),angle=sign*(random()<.25?.70+random()*.35:random()*.70),approach=rot(inward,angle),a=add(ghost,approach,.22+random()*1.12),balls=asBalls(a,b);return {balls,pocket:p.id,kind,angle:Math.atan2(-approach[1],-approach[0]),family:Math.abs(angle)>.7?'Резка':'Чужой возле лузы'};}
 const ghost=add(center,inward,distance),exit=[-inward[0],-inward[1]],approach=rot(exit,sign*(.85+random()*.42)),normal=rot(exit,sign*Math.PI/2),a=add(ghost,approach,-(.12+random()*.30)),b=add(ghost,normal,2*c.radius),balls=asBalls(a,b);return {balls,pocket:p.id,kind,angle:Math.atan2(approach[1],approach[0]),family:p.id==='TM'||p.id==='BM'?'Свояк в середину':'Свояк в угол'};
}
// Build an in-off backwards from the measured cue exit in the same engine.
// Rotation/translation preserve open-cloth motion; a second run checks jaws/rails.
function followCandidate(c,pockets,random){
 const p=pick(pockets,random),sign=random()<.5?-1:1,cut=sign*(.39+random()*.43);
 const power=pick([.85,1.15,1.45,1.8],random),vertical=tipOffset(0,.0125/c.radius)[1];
 const cue=[c.width*.42,c.height*.52],ghost=add(cue,[1,0],.10+random()*.24);
 const object=add(ghost,[Math.cos(cut),Math.sin(cut)],2*c.radius);
 const w=makeWorld(asBalls(cue,object),{...c,maxTime:2,recordTrails:false});strike(w,'cue',0,power,vertical,0);
 const b=w.balls[0],distance=.16+random()*.30;
 while(w.running){
  step(w);
  if(!w.contacts)continue;
  const dx=b.x-ghost[0],dy=b.y-ghost[1];
  if(Math.hypot(dx,dy)<distance)continue;
  const outward=Math.atan2(p.ny,p.nx)+(random()-.5)*(p.id==='TM'||p.id==='BM'?.62:.30);
  const heading=Math.atan2(Math.sin(outward-Math.atan2(dy,dx)),Math.cos(outward-Math.atan2(dy,dx)));
  const move=x=>add([p.x,p.y],rot([x[0]-b.x,x[1]-b.y],heading));
  const balls=asBalls(move(cue),move(object));
  return {balls,pocket:p.id,kind:'self',angle:heading,seedPreset:{heading,power,vertical,side:0},family:p.id==='TM'||p.id==='BM'?'Свояк в середину':'Свояк в угол'};
 }
 return null;
}
function pots(candidate,c,preset){
 const {balls,kind,pocket}=candidate,id=kind==='object'?'one':'cue';
 const {heading,power,vertical,side}=preset;
 if(accessibleTip(balls[0],heading,side,vertical,c).limited)return false;
 const w=makeWorld(balls,{...c,maxTime:5,recordTrails:false});
 strike(w,'cue',heading,power,vertical,side);let seen=0,contact=false;
 while(w.running){
  step(w);
  for(;seen<w.events.length;seen++){
   const ev=w.events[seen];
   if(ev.kind==='ball'&&ev.ids.includes('cue')&&ev.ids.includes('one'))contact=true;
   if(ev.kind==='rail'&&ev.ids.includes('cue')&&!contact)return false;
   if(ev.kind==='pocket')return contact&&ev.ids.includes(id)&&ev.pocket===pocket;
  }
 }
 return false;
}
function potPreset(candidate,c){
 if(candidate.seedPreset)return pots(candidate,c,candidate.seedPreset)?candidate.seedPreset:null;
 const {balls,angle}=candidate,map=Object.fromEntries(balls.map(b=>[b.id,[b.x,b.y]]));
 const base=pocketAim(map,'cue','one',candidate.center,c.radius).angle??angle;
 for(const shift of [0,-.004,.004])for(const power of [1.25,1.6,.95,2]){
  const h=base+shift,preset={heading:Math.atan2(Math.sin(h),Math.cos(h)),power,vertical:0,side:0};
  if(pots(candidate,c,preset))return preset;
 }
 return null;
}
export function targetedPracticeLayout(kind,c,pockets,random=Math.random,{verify=true,exclude=''}={}){
 let fallback=null;const used=new Set();
 for(let i=0;i<80;i++){
  const q=verify&&kind==='self'?followCandidate(c,pockets,random):candidatePracticePosition(kind,c,pockets,random);
  if(!q||!trainingPositionValid(q.balls,c,pockets))continue;
  const signature=q.balls.map(b=>[b.x,b.y].map(v=>v.toFixed(3)).join(',')).join('/');
  if(signature===exclude||used.has(signature))continue;
  q.signature=signature;used.add(signature);
  const p=pockets.find(p=>p.id===q.pocket);q.center=[p.x,p.y];
  fallback??=q;if(!verify)return {...q,verified:false};
  const preset=potPreset(q,c);if(preset)return {...q,preset,verified:true};
  if(used.size>=12)break;
 }
 if(fallback)return {...fallback,verified:false};
 throw Error('Не удалось создать корректную тренировочную позицию. Попробуйте ещё раз.');
}
