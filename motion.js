import {speedForPower,referenceDistance,MAX_POWER} from './physics.js?v=153';
import {stancePose} from './player.js?v=058';
import {ballRadius,scale,cueLength} from './table.js?v=153';
export const unit=(x,y)=>{const d=Math.hypot(x,y);if(d<1e-9)throw Error('Нулевой вектор');return [x/d,y/d]};
export function impactCenter(object,target,radius=ballRadius){const [x,y]=unit(target[0]-object[0],target[1]-object[1]);return [object[0]-2*radius*x,object[1]-2*radius*y]}
export function collision(incoming,cue,object){const n=unit(object[0]-cue[0],object[1]-cue[1]),d=incoming[0]*n[0]+incoming[1]*n[1];if(d<=0)throw Error('Шары не сближаются');return {normal:n,object:[d*n[0],d*n[1]],cue:[incoming[0]-d*n[0],incoming[1]-d*n[1]]}}
export function quadratic(a,b,c,p){const q=1-p;return [q*q*a[0]+2*q*p*c[0]+p*p*b[0],q*q*a[1]+2*q*p*c[1]+p*p*b[1]]}
// Playback only: preserve the original scenario and stretch preparation to >=3.2 s.
export const MIN_PREP=3.2, BRIDGE=300*scale, NEAR=8*scale, FOLLOW=5*ballRadius, FOLLOW_TIME=.42, HOLD_TIME=1;
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const lerp=(a,b,p)=>a+(b-a)*clamp(p);
// Stance presets; scripted path timing uses the shared calibrated speed scale.
export const POWER_PROFILES=Object.freeze([
 Object.freeze({level:1,label:'Тихий',backswing:90,forwardTime:.66,travelFactor:1.55,followTime:.64}),
 Object.freeze({level:2,label:'Умеренный',backswing:150,forwardTime:.46,travelFactor:1.2,followTime:.48}),
 Object.freeze({level:3,label:'Плотный',backswing:220,forwardTime:.30,travelFactor:.86,followTime:.36}),
 Object.freeze({level:4,label:'Сильный',backswing:300,forwardTime:.20,travelFactor:.65,followTime:.28})
]);
const LEGACY=Object.freeze({level:null,label:'Сила не задана',backswing:300,forwardTime:.64,travelFactor:1,followTime:FOLLOW_TIME});
export function powerProfile(power){if(!Number.isFinite(power))return LEGACY;const profile=POWER_PROFILES[Math.min(3,Math.max(0,Math.ceil(power-.5)-1))],speed=speedForPower(Math.max(.5,power));return {...profile,speed,referenceDistance:referenceDistance(power),travelFactor:1.2*speedForPower(2)/speed};}
export function shotPower(e,s){return s?.power??(e.technique?.power?(e.technique.power[0]+e.technique.power[1])/2:2.5);}
export function shotProfile(e,s){return powerProfile(shotPower(e,s));}
export function shotIndicator(e,t){const shots=e.shots??[];if(!shots.length)return {index:-1,power:shotPower(e,null),progress:1,phase:'Без сценария удара'};let i=0;for(let j=0;j<shots.length;j++)if(t>=shots[j].start)i=j;const s=shots[i],u=clamp((t-s.start)/(s.hit-s.start));return {index:i,power:shotPower(e,s),progress:smooth(u),phase:t<s.start?'Подготовка':t<s.hit?'Подготовка к удару':'Удар выполнен',ball:s.ball,point:s.tipPoint??null,label:s.tipPointLabel??'Точка не задана',tentative:!!s.tipPointTentative};}

// Add one second of stillness after the balls settle, before changing stance.
export function playbackTimeline(e){
  const shots=e.shots??[];if(!shots.length)return e;
  // Retiming only: preserve every authored coordinate and collision, scale motion after cue contact.
  const segments=shots.flatMap((s,i)=>{const end=shots[i+1]?.start??e.frames.at(-1).t,p=shotProfile(e,s);return [{start:s.start,end:s.hit,extra:Math.max(0,MIN_PREP-(s.hit-s.start))},{start:s.hit,end,extra:(end-s.hit)*(p.travelFactor-1)}];}).filter(s=>s.end>s.start);
  const stops=shots.map((s,i)=>shots[i+1]?.start??e.frames.at(-1).t);
  const map=(t,after=true)=>t+segments.reduce((sum,s)=>sum+s.extra*clamp((t-s.start)/(s.end-s.start)),0)+stops.filter(x=>x<t||(after&&x===t)).length*HOLD_TIME;
  const frames=e.frames.flatMap(f=>{if(!stops.includes(f.t))return [{...f,t:map(f.t)}];const before={...f,t:map(f.t,false),label:'Фиксация стойки'};delete before.curves;return [before,{...f,t:map(f.t)}];});
  return {...e,frames,shots:shots.map(s=>({...s,start:map(s.start),hit:map(s.hit)}))};
}
export function guideSegmentsAt(e,t){if(!e.shots?.length&&e.layoutGuides)return e.layoutGuides;const s=e.shots?.find(s=>t>=s.start&&t<s.hit);if(s?.guides)return s.guides;const p=guideAt(e,t);return p.length>1?[{points:p,color:'default'}]:[];}
export function guideAt(e,t){
  const shots=e.shots??[];
  if(!shots.length)return e.guide??[];
  const i=shots.findIndex(s=>t<s.hit);
  if(i<0)return [];
  const s=shots[i];
  if(i===0)return t<s.hit?(s.guide??e.guide??[]):[];
  if(t<s.start)return [];
  const p=e.frames.find(f=>Math.abs(f.t-s.hit)<1e-7)?.balls[s.ball];
  return s.guide??(p?[[p[0],p[1]],s.aim]:[]);
}
// Face of the active striking ball: x right, y up, in fractions of radius.
export function contactAt(e,t){
 const i=(e.shots??[]).findIndex(s=>t>=s.start&&t<s.hit);if(i<0)return null;
 const s=e.shots[i];return {number:i+1,ball:s.ball,point:s.tipPoint??null,tentative:!!s.tipPointTentative,label:s.tipPointLabel??'Точка не задана'};
}
export function strokePhase(u,followElapsed=null,profile=LEGACY,prep=MIN_PREP,radius=ballRadius){
 const back=profile.backswing*scale,workStart=1-Math.min(.45,profile.forwardTime/prep),pauseEnd=.48;
 if(followElapsed!==null){const p=clamp(followElapsed/profile.followTime);return {gap:-5*radius*(1-Math.pow(1-p,2)),phase:p<1?'Сопровождение · прокол 2,5 диаметра':'Фиксация стойки'};}
 u=clamp(u);if(u<.28)return {gap:lerp(back,NEAR,smooth(u/.28)),phase:'Подготовительный мах'};
 if(u<pauseEnd)return {gap:NEAR,phase:'Остановка у битка'};
 if(u<workStart)return {gap:lerp(NEAR,back,smooth((u-pauseEnd)/(workStart-pauseEnd))),phase:'Плавный отвод'};
 return {gap:back*(1-Math.pow(clamp((u-workStart)/(1-workStart)),1.6)),phase:'Рабочий удар'};
}
export function shotAt(e,t,radius=ballRadius){const s=e.shots?.find((s,i)=>t>=s.start&&t<(e.shots[i+1]?.start??Infinity)&&t<=e.frames.at(-1).t);if(!s)return null;const p=e.frames.find(f=>Math.abs(f.t-s.hit)<1e-7)?.balls[s.ball];if(!p||p[2]===false)return null;const n=unit(s.aim[0]-p[0],s.aim[1]-p[1]),angle=Math.atan2(n[1],n[0])*180/Math.PI,ox=p[0]-n[0]*radius,oy=p[1]-n[1]*radius;const profile=shotProfile(e,s),prep=s.hit-s.start,v=t>s.hit?strokePhase(1,t-s.hit,profile,prep,radius):strokePhase((t-s.start)/prep,null,profile,prep,radius);return {x:ox-n[0]*v.gap,y:oy-n[1]*v.gap,ox,oy,angle,gap:v.gap,ball:s.ball,holding:t>=s.hit+profile.followTime,phase:v.phase+' · '+s.label};}
// Fixed framing for the full exercise; account for figure and cue outside the rails.
export function playerViewBox(e,radius=ballRadius){let minX=0,minY=0,maxX=788,maxY=448;const include=(x,y,pad=12)=>{minX=Math.min(minX,x-pad);maxX=Math.max(maxX,x+pad);minY=Math.min(minY,y-pad);maxY=Math.max(maxY,y+pad);};for(const s of e.shots??[]){const p=e.frames.find(f=>Math.abs(f.t-s.hit)<1e-7)?.balls[s.ball];if(!p)continue;const n=unit(s.aim[0]-p[0],s.aim[1]-p[1]),ox=p[0]-n[0]*radius,oy=p[1]-n[1]*radius,angle=Math.atan2(n[1],n[0])*180/Math.PI,pose=stancePose({ox,oy,angle,gap:BRIDGE},scale);for(const x of [-Math.max(cueLength+BRIDGE,1450*scale),5*radius])for(const y of [-520*scale,145*scale])include(ox+n[0]*x-n[1]*y,oy+n[1]*x+n[0]*y);for(const q of [pose.leftWorld,pose.rightWorld])include(q[0],q[1],32);}return [minX,minY,maxX-minX,maxY-minY].map(v=>Math.round(v*100)/100).join(' ');}
export function validateMotion(e,keys){if(e.shots!==undefined){if(!Array.isArray(e.shots))throw Error('shots должен быть массивом');let prev=-1;for(const s of e.shots){if(!keys.includes(s.ball)||!Number.isFinite(s.start)||!Number.isFinite(s.hit)||s.start<0||s.start<prev||s.hit<=s.start||s.hit>e.frames.at(-1).t||!Array.isArray(s.aim)||s.aim.length!==2||!s.aim.every(Number.isFinite)||typeof s.label!=='string')throw Error('Некорректное событие удара');const f=e.frames.find(f=>Math.abs(f.t-s.hit)<1e-7),first=e.frames.find(f=>Math.abs(f.t-s.start)<1e-7);if(!f||!first||!f.balls[s.ball]||!first.balls[s.ball]||f.balls[s.ball][2]===false||first.balls[s.ball][2]===false||Math.hypot(f.balls[s.ball][0]-s.aim[0],f.balls[s.ball][1]-s.aim[1])<1e-6)throw Error('Удар требует начального кадра, кадра контакта с кием и направления');if(s.targetBall!==undefined&&(!keys.includes(s.targetBall)||s.targetBall===s.ball||!f.balls[s.targetBall]||f.balls[s.targetBall][2]===false))throw Error('Выберите другой шар на столе для прицела');if(s.power!==undefined&&(!Number.isFinite(s.power)||s.power<.5||s.power>MAX_POWER))throw Error('Сила удара от 0,5 до 4,5');if(s.tipPoint!==undefined&&(!Array.isArray(s.tipPoint)||s.tipPoint.length!==2||!s.tipPoint.every(Number.isFinite)||Math.hypot(...s.tipPoint)>1))throw Error('Точка удара должна лежать на поверхности схемы шара');if(s.guides!==undefined&&(!Array.isArray(s.guides)||s.guides.some(g=>!g||!['yellow','white','default'].includes(g.color)||!Array.isArray(g.points)||g.points.length<2||!g.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))))throw Error('Некорректные стрелки');if(s.guide!==undefined&&(!Array.isArray(s.guide)||!s.guide.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))))throw Error('Некорректная стрелка удара');if(Math.hypot(first.balls[s.ball][0]-f.balls[s.ball][0],first.balls[s.ball][1]-f.balls[s.ball][1])>1e-6)throw Error('Шар должен стоять до удара');prev=s.hit;}}for(const f of e.frames){if(f.curves===undefined)continue;if(!f.curves||typeof f.curves!=='object'||Array.isArray(f.curves))throw Error('Некорректные кривые');for(const [k,p] of Object.entries(f.curves)){if(!keys.includes(k)||!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||p[0]<42||p[0]>746||p[1]<43||p[1]>405)throw Error('Некорректная контрольная точка кривой');}}return e}
