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
import {automaticObjectStroke} from './cue-equipment.js?v=full-tip';
import {makeWorld,strike,step,pocketAim,tipOffset,accessibleTip} from './physics-russian.js?v=184';
const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const add=(a,b,s=1)=>[a[0]+s*b[0],a[1]+s*b[1]];
const pick=(a,r)=>a[Math.min(a.length-1,Math.floor(r()*a.length))];
const range=(random,a,b)=>a+(b-a)*random();
const isMiddle=p=>p.id==='TM'||p.id==='BM';
const roundPower=p=>Math.round(p*100)/100;
export const PRACTICE_MEMORY_LIMIT=4096;
const RECENT_SIMILARITY_LIMIT=96;
export function practiceSignature(balls){
 return balls.map(b=>[b.x,b.y].map(v=>v.toFixed(3)).join(',')).join('/');
}
function splitSignature(signature){
 if(typeof signature!=='string')return [];
 return signature.split(/[\/,]/).map(Number);
}
export function normalizePracticeHistory(input){
 return Array.isArray(input)?input.filter(item=>{
  if(!item||typeof item.pocket!=='string'||typeof item.signature!=='string'||item.signature.length>80)return false;
  const xy=splitSignature(item.signature);
  return xy.length===4&&xy.every(Number.isFinite);
 }).slice(-PRACTICE_MEMORY_LIMIT):[];
}
export function rememberPracticePosition(history,position){
 const {signature,pocket}=position;
 return [...history,{signature,pocket}].slice(-PRACTICE_MEMORY_LIMIT);
}
function novelPosition(signature,history,seen){
 if(seen.has(signature))return false;
 const a=splitSignature(signature);
 // Avoid changing a few pixels and calling it a new exercise. Two short
 // distances in metres compare the actual setup rather than the shot name.
 for(const b of history){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.095&&Math.hypot(a[2]-b[2],a[3]-b[3])<.075)return false;
 }
 return true;
}
export function trainingPositionValid(balls,c,pockets){const m=c.radius+.008;return balls.length===2&&balls.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)&&b.x>=m&&b.x<=c.width-m&&b.y>=m&&b.y<=c.height-m&&pockets.every(p=>Math.hypot(b.x-p.x,b.y-p.y)>=2.5*c.radius))&&Math.hypot(balls[0].x-balls[1].x,balls[0].y-balls[1].y)>=2*c.radius+.012;}
const asBalls=(a,b)=>[{id:'cue',x:a[0],y:a[1]},{id:'one',x:b[0],y:b[1]}];
function routeFamily(kind,p,measure){
 if(kind==='self')return (measure>.66?'Дальний свояк':measure<.31?'Короткий свояк':'Свояк')+(isMiddle(p)?' в середину':' в угол');
 return (measure>1.17?'Дальний чужой':measure<.46?'Короткий чужой':'Чужой')+(isMiddle(p)?' в середину':' в угол');
}
export function candidatePracticePosition(kind,c,pockets,random=Math.random){
 if(!['object','self'].includes(kind)||!pockets.length)throw Error('Неизвестный тип расстановки.');
 const p=pick(pockets,random),sign=random()<.5?-1:1,center=[p.x,p.y];
 const inward=rot([-p.nx,-p.ny],range(random,isMiddle(p)?-.64:-.37,isMiddle(p)?.64:.37));
 const distance=kind==='object'?range(random,.17,Math.min(c.width*.59,1.92)):range(random,.16,.48);
 if(kind==='object'){
  const b=add(center,inward,distance),ghost=add(b,inward,2*c.radius);
  const approach=rot(inward,sign*range(random,.22,.85));
  const approachDistance=range(random,.13,Math.min(c.width*.66,2.24));
  const a=add(ghost,approach,approachDistance),balls=asBalls(a,b);
  const suggestedPower=roundPower(Math.min(3.55,Math.max(.7,
   .69+distance*.88+approachDistance*.45+range(random,-.095,.095))));
  return {balls,pocket:p.id,kind,angle:Math.atan2(-approach[1],-approach[0]),suggestedPower,family:routeFamily(kind,p,distance)};
 }
 const ghost=add(center,inward,distance),exit=[-inward[0],-inward[1]],approach=rot(exit,sign*(.85+random()*.42)),normal=rot(exit,sign*Math.PI/2),a=add(ghost,approach,-(.12+random()*.30)),b=add(ghost,normal,2*c.radius),balls=asBalls(a,b);return {balls,pocket:p.id,kind,angle:Math.atan2(approach[1],approach[0]),family:routeFamily(kind,p,distance)};
}
// Build an in-off backwards from the measured cue exit in the same engine.
// Rotation/translation preserve open-cloth motion; a second run checks jaws/rails.
function followCandidate(c,pockets,random){
 const p=pick(pockets,random),sign=random()<.5?-1:1,cut=sign*range(random,.33,.92);
 const power=roundPower(range(random,.83,2.85)),vertical=tipOffset(0,.0125/c.radius)[1];
 const cue=[c.width*.16,c.height*.52],approachDistance=range(random,.11,Math.min(c.width*.35,1.19));
 const ghost=add(cue,[1,0],approachDistance);
 const object=add(ghost,[Math.cos(cut),Math.sin(cut)],2*c.radius);
 const w=makeWorld(asBalls(cue,object),{...c,maxTime:3.4,recordTrails:false});strike(w,'cue',0,power,vertical,0);
 const b=w.balls[0],distance=range(random,.17,Math.min(.95,.28+.24*power));
 while(w.running){
  step(w);
  if(w.events.some(e=>(e.kind==='rail'||e.kind==='jaw'||e.kind==='pocket')&&e.ids.includes('cue')))return null;
  if(!w.contacts)continue;
  const dx=b.x-ghost[0],dy=b.y-ghost[1];
  if(Math.hypot(dx,dy)<distance)continue;
  const outward=Math.atan2(p.ny,p.nx)+range(random,isMiddle(p)?-.44:-.24,isMiddle(p)?.44:.24);
  const heading=Math.atan2(Math.sin(outward-Math.atan2(dy,dx)),Math.cos(outward-Math.atan2(dy,dx)));
  const move=x=>add([p.x,p.y],rot([x[0]-b.x,x[1]-b.y],heading));
  const balls=asBalls(move(cue),move(object));
  return {balls,pocket:p.id,kind:'self',angle:heading,seedPreset:{heading,power,vertical,side:0},family:routeFamily('self',p,distance)};
 }
 return null;
}
function pots(candidate,c,preset){
 const {balls,kind,pocket}=candidate,id=kind==='object'?'one':'cue';
 const {heading,power,vertical,side}=preset;
 if(accessibleTip(balls[0],heading,side,vertical,c).limited)return false;
 const w=makeWorld(balls,{...c,maxTime:5.25,recordTrails:false});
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
function potPreset(candidate,c,validate){
 const check=p=>!accessibleTip(candidate.balls[0],p.heading,p.side,p.vertical,c).limited
  &&validate(candidate,p);
 if(candidate.seedPreset)return check(candidate.seedPreset)?candidate.seedPreset:null;
 const {balls,angle,suggestedPower}=candidate,map=Object.fromEntries(balls.map(b=>[b.id,[b.x,b.y]]));
 const base=pocketAim(map,'cue','one',candidate.center,c.radius).angle??angle;
 if(candidate.kind==='object'){
  const preferred=automaticObjectStroke(c.radius,c.cueTipDiameter);
  for(const shift of [0,-.002,.002,-.004,.004,-.006,.006,-.009,.009]){
   const h=base+shift,preset={heading:Math.atan2(Math.sin(h),Math.cos(h)),...preferred};
   if(check(preset))return preset;
  }
 }
 for(const shift of [0,-.004,.004,-.009,.009])for(const power of [suggestedPower,
   roundPower(Math.max(.68,suggestedPower-.29)),roundPower(Math.min(3.8,suggestedPower+.35))]){
  const h=base+shift,preset={heading:Math.atan2(Math.sin(h),Math.cos(h)),power,vertical:0,side:0};
  if(check(preset))return preset;
 }
 return null;
}
export function targetedPracticeLayout(kind,c,pockets,random=Math.random,{verify=true,exclude='',history=[],
 requireVerified=false,accept=()=>true,validate=(scene,preset)=>pots(scene,c,preset)}={}){
 const previous=normalizePracticeHistory(history),seen=new Set(previous.map(p=>p.signature));
 if(exclude)seen.add(exclude);
 const compare=previous.slice(-RECENT_SIMILARITY_LIMIT).map(p=>splitSignature(p.signature));
 const traffic=new Map(pockets.map(p=>[p.id,0]));
 for(const p of previous.slice(-12))traffic.set(p.pocket,(traffic.get(p.pocket)??0)+1);
 const latest=previous.at(-1)?.pocket;
 // Fairly cover all six pockets. If no candidate fits one area (for example
 // on an additive table), the remainder of the search still tries each side.
 const ordered=pockets.map(p=>({p,weight:(p.id===latest?4:0)+traffic.get(p.id)+random()}))
  .sort((a,b)=>a.weight-b.weight).map(({p})=>p);
 let fallback=null,legal=false,attempted=0;
 for(let i=0;i<120;i++){
  const available=ordered.length&&i<72?[ordered[Math.floor(i/12)%ordered.length]]:pockets;
  const q=verify&&kind==='self'?followCandidate(c,available,random):candidatePracticePosition(kind,c,available,random);
  if(!q||!trainingPositionValid(q.balls,c,pockets)||!accept(q))continue;
  legal=true;
  const signature=practiceSignature(q.balls);
  if(!novelPosition(signature,compare,seen))continue;
  q.signature=signature;seen.add(signature);
  const p=pockets.find(p=>p.id===q.pocket);q.center=[p.x,p.y];
  fallback??=q;if(!verify)return {...q,verified:false};
  const preset=potPreset(q,c,validate);if(preset)return {...q,preset,verified:true};
  if(++attempted>=36)break;
 }
 if(requireVerified)return {error:legal?'unverified':'space'};
 if(fallback)return {...fallback,verified:false};
 throw Error('Не удалось создать корректную тренировочную позицию. Попробуйте ещё раз.');
}
