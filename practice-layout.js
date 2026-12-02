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
import {makeWorld,strike,step,pocketAim} from './physics.js?v=100';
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
// Test the current engine privately; the witness angle, force and spin are never applied to the UI.
function canPot(candidate,c){
 const {balls,kind,pocket,angle}=candidate,id=kind==='object'?'one':'cue',map=Object.fromEntries(balls.map(b=>[b.id,[b.x,b.y]]));
 const p=(kind==='object'?[pocketAim(map,'cue','one',[...candidate.center],c.radius).angle??angle]:[angle]);
 const trials=kind==='object'?[[1.25,0],[2,0],[.8,.15]]:[[.8,0],[1.2,-.20],[1.5,-.35],[1.8,-.50],[1.25,.20],[2.3,-.35]];
 for(const heading of p)for(const [power,vertical] of trials)for(const shift of (kind==='object'?[0,-.004,.004]:[0,-.015,.015,-.035,.035])){
  const w=makeWorld(balls,{...c,maxTime:5,recordTrails:false});strike(w,'cue',heading+shift,power,vertical,0);let seen=0,contact=false;
  while(w.running){step(w);for(;seen<w.events.length;seen++){const ev=w.events[seen];if(ev.kind==='ball'&&ev.ids.includes('cue')&&ev.ids.includes('one'))contact=true;if(ev.kind==='pocket'&&ev.ids.includes(id)){if(contact&&ev.pocket===pocket)return true;break;}}if(w.potted.includes(id))break;}
 }
 return false;
}
export function targetedPracticeLayout(kind,c,pockets,random=Math.random,{verify=true,exclude=''}={}){
 let fallback=null,used=new Set();for(let i=0;i<80;i++){const q=candidatePracticePosition(kind,c,pockets,random);if(!trainingPositionValid(q.balls,c,pockets))continue;const signature=q.balls.map(b=>[b.x,b.y].map(v=>v.toFixed(3)).join(',')).join('/');if(signature===exclude||used.has(signature))continue;used.add(signature);q.signature=signature;q.center=[pockets.find(p=>p.id===q.pocket).x,pockets.find(p=>p.id===q.pocket).y];fallback??=q;if(!verify)return {...q,verified:false};if(canPot(q,c))return {...q,verified:true};if(used.size>=8)break;}
 if(fallback)return {...fallback,verified:false};
 throw Error('Не удалось создать корректную тренировочную позицию. Попробуйте ещё раз.');
}
