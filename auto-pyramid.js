import {MODEL,MAX_POWER,pocketGeometry,pocketAim,firstAimContact,
 cutAim,compensateCueHeading,makeWorld,strike,step} from './physics-russian.js?v=224';
import {tightRailPower} from './rail-bridge.js?v=224';

export const AUTO_PYRAMID_GOAL=15;
export const AUTO_PYRAMID_DRY_LIMIT=20;
export function autoPyramidBreak(balls){
 const cue=balls.find(b=>b.id==='cue'),on=balls.find(b=>b.id!=='cue');
 return cue&&on?{striker:'cue',target:on.id,angle:Math.atan2(on.y-cue.y,on.x-cue.x),power:4.25,vertical:0,side:0,kind:'break'}:null;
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
  let cursor=0,contact=false;
  while(w.running){
   step(w);
   for(;cursor<w.events.length;cursor++){
    const e=w.events[cursor];
    if(e.kind==='ball'&&e.ids.includes(plan.striker)&&!contact){
     contact=true;
     if(e.ids.every(id=>id!==plan.target))return null;
    }
    if(!contact&&e.kind==='pocket'&&e.ids.includes(plan.striker))return null;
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
   candidates.push({a,b,p,geom,score:geom.distance+.65*dest+2.2*geom.cutAngle*Math.PI/180});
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
