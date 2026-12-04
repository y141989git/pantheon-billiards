import {makeWorld,step} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
const source={b:[[408.100,508,205.3],[408.133,505.5,231.3],[408.200,501.3,269.9],[408.233,498.1,294.8],[408.267,497,306.9]],c:[[408.300,492.2,342.9],[408.333,488.8,365.6],[408.400,483.9,398.7],[408.433,480.8,420.2]],c0:[493.6,332.4],event:[408.267,408.300]};
const xy=([x,y])=>[(x-159)*3.5/641,(y-107)*1.75/322];
const fit=rows=>fitLinear(rows.map(([t,x,y])=>[t,...xy([x,y])]));
const inB=fit(source.b),outC=fit(source.c),origin=source.b[0][0],anchor=(source.event[0]+source.event[1])/2;
const [x,y]=xy(source.b[0].slice(1)),[cx,cy]=xy(source.c0),a=inB.direction*Math.PI/180;
function trial(roll){
 const w=makeWorld([{id:'B',x,y},{id:'C',x:cx,y:cy}],equipmentPhysics()),b=w.balls[0];
 b.vx=inB.speed*Math.cos(a);b.vy=inB.speed*Math.sin(a);b.rx=b.vx*roll;b.ry=b.vy*roll;w.running=true;
 const points=[[0,cx,cy]];
 while(w.running&&w.time<3){step(w);const c=w.balls[1];if(!c.potted)points.push([w.time,c.x,c.y]);}
 const hit=w.events.find(e=>e.kind==='ball'&&e.ids.includes('C')),next=hit&&w.events.find(e=>e.ids.includes('C')&&e.time>hit.time);
 return {roll,contact:hit?origin+hit.time:null,after:hit&&fitSamePhase(points,source.c.map(t=>t[0]-anchor),hit.time,next?.time??Infinity),potted:w.events.filter(e=>e.kind==='pocket').map(e=>[...e.ids,e.pocket])};
}
console.log(JSON.stringify({observed:{inB,outC,contact:source.event},trials:[0,.35,.7,1].map(trial)},null,2));
