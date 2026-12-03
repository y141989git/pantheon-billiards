import {makeWorld,step,strike,speedForPower,MODEL} from './physics-russian.js?v=155';

export const STOP_SHOT=Object.freeze({
 source:'Володин — Миронова',episode:6,chapter:'1:25:09',pocket:'BM',
 observedLaunch:Math.hypot(.96734,3.14012),observedIn:2.5,observedOut:.09
});
const start=Object.freeze({cue:[1.26325,.20239],ball6:[1.72757,1.69187]});
export function stopShotSetup(c=MODEL){
 const balls=Object.entries(start).map(([id,[x,y]])=>({id,x:x*c.width/MODEL.width,y:y*c.height/MODEL.height}));
 const [a,b]=balls;
 return {family:'Клапштос в среднюю · эпизод 06',balls,target:b.id,pocket:STOP_SHOT.pocket,
  preset:{heading:Math.atan2(b.y-a.y,b.x-a.x)+.0017,side:0,vertical:-.29,power:c.ballSet==='premier-68'?3.34:3.05}};
}
export function isStopShotPosition(balls,c=MODEL){
 return balls.length===2&&stopShotSetup(c).balls.every(p=>balls.some(q=>q.id===p.id&&Math.hypot(q.x-p.x,q.y-p.y)<.001));
}
export function stopShotEquivalentPower(c=MODEL){
 let lo=0,hi=4.5;
 for(let i=0;i<24;i++){
  const mid=(lo+hi)/2;
  if(speedForPower(mid,1,c)<STOP_SHOT.observedLaunch)lo=mid;else hi=mid;
 }
 return (lo+hi)/2;
}
export function stopShotProbe(scene,c){
 const w=makeWorld(scene.balls,c),{heading,vertical,side,power}=scene.preset;
 const launch=strike(w,'cue',heading,power,vertical,side);
 while(w.running&&w.time<4)step(w);
 const contact=w.events.find(e=>e.kind==='ball'&&e.ids.includes('cue'));
 const pocket=w.events.find(e=>e.kind==='pocket'&&e.ids.includes(scene.target))?.pocket??null;
 const cue=w.balls.find(b=>b.id==='cue'),init=contact?.centers?.cue;
 return {launch,contact,pocket,rest:init?Math.hypot(cue.x-init[0],cue.y-init[1]):null,events:w.events,termination:w.termination};
}
// rx and ry are planar rolling rim velocities, not spin around the vertical.
export function stopShotSpin(ball,heading,radius){
 const spin=(ball.rx*Math.cos(heading)+ball.ry*Math.sin(heading))/radius*60/(2*Math.PI);
 return {spin,speed:Math.hypot(ball.vx,ball.vy)};
}
