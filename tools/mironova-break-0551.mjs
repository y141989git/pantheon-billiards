import {readFileSync} from 'node:fs';
import {makeWorld,step} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
const d=JSON.parse(readFileSync(new URL('./fixtures/mironova-break-0551.json',import.meta.url)));
const read=(id,frames)=>fitLinear(frames.map(n=>[d.frameZeroPts+n/d.fps,...d[id][n]]));
const early=[[12,15],[15,18],[18,21],[21,24]].map(w=>read('cue',w));
const outerBeforeRail=read('outer',[28,31]),outerAfterRail=read('outer',[33,34,36,37]);
function railModel(roll) {
 const [x,y]=d.outer[28],heading=outerBeforeRail.direction*Math.PI/180;
 const world=makeWorld([{id:'outer',x,y}],equipmentPhysics()),b=world.balls[0];
 b.vx=outerBeforeRail.speed*Math.cos(heading);b.vy=outerBeforeRail.speed*Math.sin(heading);
 b.rx=b.vx*roll;b.ry=b.vy*roll;world.running=true;
 const trace=[[0,x,y]];let rail;
 while(world.running&&world.time<.45){
  step(world);trace.push([world.time,b.x,b.y]);
  rail??=world.events.find(e=>e.kind==='rail');
 }
 if(rail?.nx<.999||!rail)return {status:'left-cushion-not-reached'};
 const end=world.events.find(e=>e!==rail&&e.time>rail.time)?.time??Infinity;
 return {roll,window:fitSamePhase(trace,[33,34,36,37].map(n=>(n-32)/d.fps),rail.time,end),before:rail.speedBefore,after:rail.speedAfter};
}
console.log(JSON.stringify({early,cueAfter:[read('cue',[25,28]),read('cue',[30,33,36])],
 outerAfter:read('outer',[25,27,28]),outerBeforeRail,outerAfterRail,
 cueAfterCorner:read('cue',[40,43,46]),isolatedRail:[0,.5,1].map(railModel)},null,2));
