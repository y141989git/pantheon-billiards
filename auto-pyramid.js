import {MODEL,MAX_POWER,pocketGeometry,pocketAim,firstAimContact,
 cutAim,compensateCueHeading,makeWorld,strike,step} from './physics-russian.js?v=224';
import {tightRailPower} from './rail-bridge.js?v=224';
import {sampleExecution} from './risk-model.js?v=155';

export const AUTO_PYRAMID_GOAL=15;
export const AUTO_PYRAMID_DRY_LIMIT=20;
// A planned opening must send the striker itself into the right corner
// after the nominated first contact, without a lucky kick or other contact.
function directInOff(balls,plan,c){
 const w=makeWorld(balls,c),cue=w.balls.find(b=>b.id===plan.striker);
 strike(w,plan.striker,plan.angle,plan.power,plan.vertical,plan.side);
 let cursor=0,hit=false;
 while(w.running&&w.time<5){
  step(w);
  for(;cursor<w.events.length;cursor++){
   const e=w.events[cursor];
   if(!e.ids.includes(plan.striker))continue;
   if(e.kind==='ball'){
    if(hit||!e.ids.includes(plan.target))return false;
    hit=true;
   }
   if(e.kind==='rail')return false;
   if(e.kind==='pocket')return hit&&e.pocket===plan.pocket;
  }
  if(hit&&!Math.hypot(cue.vx,cue.vy,cue.rx,cue.ry))return false;
 }
 return false;
}
export function autoPyramidBreak(balls,options={},realistic=false,factors){
 const cue=balls.find(b=>b.id==='cue'),rack=balls.filter(b=>b.id!=='cue');
 if(!cue||rack.length!==AUTO_PYRAMID_GOAL)return null;
 const c={...MODEL,...options,recordVisuals:false,recordTrails:false,recordSpeed:false};
 const radii=Object.fromEntries(balls.map(b=>[b.id,b.radius??c.radius]));
 const seeds=[
  [.65,-.52,4.25,.45,-.25],[.65,-.52,4.25,.45,0],
  [.65,-.50,4.25,.45,-.25],[.65,-.54,4.25,.45,-.25],
  [.63,-.52,4.25,.45,-.25],[.67,-.52,4.25,.45,-.25],
  [.65,-.52,4.25,.52,-.25],[.65,-.52,4.25,.39,-.25],
  [.65,-.52,4.5,.45,-.25],[.65,-.52,3.8,.45,-.25],
  [.62,-.48,4.25,.45,-.25],[.68,-.56,4.25,.45,-.25],
 ];
 let best=null,highest=-1,checks=0,winners=0;
 for(const [y0,cut,power,vertical,spin] of seeds)for(const mirror of [1,-1]){
  const y=c.height*(mirror===1?y0/1.75:1-y0/1.75),side=spin*mirror;
  const start={...cue,y},position=balls.map(b=>b===cue?start:b);
  const map=Object.fromEntries(position.map(b=>[b.id,[b.x,b.y]]));
  if(rack.some(b=>Math.hypot(b.x-start.x,b.y-start.y)<radii[b.id]+radii.cue))continue;
  const pocket=mirror===1?'TR':'BR';
  for(const on of rack){
   const geom=cutAim(map.cue,map[on.id],radii.cue,cut*mirror,radii[on.id]);
   const contact=firstAimContact(map,'cue',geom.angle,c.radius,radii);
   if(contact?.id!==on.id)continue;
   const angle=compensateCueHeading(start,geom.angle,contact.distance,power,vertical,side,c);
   if(c.railPowerLimit&&tightRailPower(start,angle,side,c,MAX_POWER)+1e-8<power)continue;
   const plan={striker:'cue',target:on.id,angle,power,vertical,side,kind:'break-self',pocket,pot:'cue',cueStart:[start.x,start.y]};
   if(++checks>52)return best;
   if(!directInOff([start,on],plan,c)||!directInOff(position,plan,c))continue;
   if(!realistic)return plan;
   // These seeded perturbations only rank nominally verified routes. Actual
   // realistic play still draws its own sample and may miss.
   let passes=0;
   for(const seed of [2245,7133,30876,58261,90017]){
    const exec=sampleExecution(angle,power,vertical,side,c,seed,true,factors);
    if(directInOff(position,{...plan,...exec},exec.params))passes++;
   }
   if(passes>highest){best=plan;highest=passes;}
   if(passes===5||++winners>=5)return best;
  }
 }
 return best;
}
export function autoPyramidProgress(score,potted){
 return Math.max(0,Math.min(AUTO_PYRAMID_GOAL,score+new Set(potted).size));
}

export function planAutoPyramid([balls,options={},dry=0]){
 if(balls.length<2)return null;
 const c={...MODEL,...options,recordVisuals:false,recordTrails:false,recordSpeed:false};
 const pockets=pocketGeometry(c),map=Object.fromEntries(balls.map(b=>[b.id,[b.x,b.y]]));
 function angles(a,b,offset,power,vertical=0,side=0){
  const geom=cutAim(map[a.id],map[b.id],c.radius,offset),hit=firstAimContact(map,a.id,geom.angle,c.radius);
  if(hit?.id!==b.id)return null;
  let angle=compensateCueHeading(a,geom.angle,hit.distance,power,vertical,side,c);
  if(c.railPowerLimit){
   power=Math.min(power,Math.floor(tightRailPower(a,angle,side,c,MAX_POWER)*100+1e-8)/100);
   angle=compensateCueHeading(a,geom.angle,hit.distance,power,vertical,side,c);
  }
  return power>.09?{striker:a.id,target:b.id,angle,power,vertical,side}:null;
 }
 function simulate(plan,wanted=null,pocket=null){
  if(!plan)return null;
  const w=makeWorld(balls,c);
  strike(w,plan.striker,plan.angle,plan.power,plan.vertical,plan.side);
  let cursor=0,contact=false,firstContact=null;
  while(w.running){
   step(w);
   for(;cursor<w.events.length;cursor++){
    const e=w.events[cursor];
    if(e.kind==='ball'&&e.ids.includes(plan.striker)&&!contact){
     contact=true;firstContact=e;
     if(e.ids.every(id=>id!==plan.target))return null;
    }
    if(!contact&&e.kind==='pocket'&&e.ids.includes(plan.striker))return null;
    if(wanted&&e.ids.includes(wanted)&&(e.kind==='rail'||(e.kind==='ball'&&!(e.ids.includes(plan.striker)&&plan.target===wanted&&contact&&e===firstContact))))return null;
    if(contact&&wanted&&e.kind==='pocket'&&e.ids.includes(wanted)&&e.pocket===pocket)return plan;
   }
   if(!contact&&w.time>4.5)return null;
  }
  return !wanted&&contact?w:null;
 }
 const candidates=[];
 for(const a of balls)for(const b of balls){
  if(a===b)continue;
  for(const p of pockets){
   const geom=pocketAim(map,a.id,b.id,[p.x,p.y],c.radius);
   if(geom.error)continue;
   const dest=Math.hypot(p.x-b.x,p.y-b.y);
   // pocketAim already rejects intervening balls on both legs.
   candidates.push({a,b,p,geom,score:geom.distance+.85*dest+2.7*geom.cutAngle*Math.PI/180});
  }
 }
 candidates.sort((a,b)=>a.score-b.score);
 // Check several exact routes, across either ball role. The physics must
 // actually put the intended ball in the intended pocket in the nominal shot.
 for(const {a,b,p,geom} of candidates.slice(0,24)){
  const powers=dry%2?[1.85,2.4,1.35,3.2]:[1.45,2,2.65,3.35];
  for(const power of powers)for(const delta of [0,.007,-.007,.021,-.021,.053,-.053]){
   const off=geom.offset+delta;if(Math.abs(off)>=.994)continue;
   const plan=angles(a,b,off,power);
   if(simulate(plan,b.id,p.id))return {...plan,pocket:p.id,kind:'object'};
  }
 }

 // If pockets are blocked or the direct cut doesn't work, try natural
 // in-offs, banks and position changes. Bounded and varied after dry shots.
 const pairs=[];
 for(const a of balls)for(const b of balls){
  if(a===b)continue;
  const d=Math.hypot(a.x-b.x,a.y-b.y);
  if(d<2*c.radius-1e-7)continue;
  pairs.push({a,b,score:d+.3*Math.min(...pockets.map(p=>Math.hypot(p.x-b.x,p.y-b.y)))});
 }
 pairs.sort((a,b)=>a.score-b.score);
 const n=Math.min(9,pairs.length),start=pairs.length>n?Math.min(pairs.length-n,(dry%4)*4):0;
 let best=null,high=-Infinity;
 const offsets=dry%3===0?[0,.36,-.36,.74,-.74,.91,-.91]:dry%3===1?[.15,-.15,.49,-.49,.62,-.62,.955,-.955]:[0,.21,-.21,.57,-.57,.82,-.82];
 const powers=dry%3===0?[1.65,2.75,3.65]:dry%3===1?[1.1,2.25,4]:[1.35,2.45,3.45];
 for(const {a,b} of pairs.slice(start,start+n))for(const offset of offsets)for(const force of powers){
  const spinIndex=(dry+Math.abs(Math.round(offset*10)))%3;
  const plan=angles(a,b,offset,force,spinIndex===0?.37:spinIndex===1?-.3:0);
  const w=simulate(plan);if(!w)continue;
  if(w.potted.length){
   const event=w.events.find(e=>e.kind==='pocket'),pot=event.ids[0];
   return {...plan,pot,pocket:event.pocket,kind:pot===plan.striker?'self':'creative'};
  }
  const motion=w.balls.map(b=>Math.hypot(b.x-map[b.id][0],b.y-map[b.id][1]));
  const near=Math.min(...w.balls.flatMap(b=>pockets.map(p=>Math.hypot(p.x-b.x,p.y-b.y))));
  const score=Math.min(...motion.map((d,i)=>w.balls[i].id===plan.target?d:Infinity))+
     motion.filter(d=>d>.13).length*.30-near*.6+Math.min(w.contacts,8)*.04;
  if(score>high){high=score;best={...plan,kind:'safety'};}
 }
 return best;
}
