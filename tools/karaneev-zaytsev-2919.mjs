import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeWorld,step,strikeAtSpeed,speedForPower} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';

const d=JSON.parse(readFileSync(new URL('./fixtures/karaneev-zaytsev-2919.json',import.meta.url)));
const [x0,y0,x1,y1]=d.fieldPx,[w,h]=d.tableM;
const project=([x,y])=>[(x-x0)*w/(x1-x0),(y-y0)*h/(y1-y0)];
const measured=nums=>fitLinear(nums.map(i=>[d.cuePx[i][0],...project(d.cuePx[i].slice(1))]));
const early=measured([2,3]),later=measured([3,4,5]),post=measured([8,9,10,11]),returning=measured([16,17,18,19]);
const oz=1759.000,delta=n=>d.cuePx[n][0]-oz;
const [cx,cy]=project(d.cuePx[2].slice(1));

function replay({tip,aimCorrection,ballSet,rackGeometry}){
 const c=equipmentPhysics({ballSet}),diam=2*c.radius;
 const [baseX,baseY]=project(d.columnsPx[0][2]);
 const rack=d.columnsPx.flatMap((row,i)=>row.map((pos,j)=>{
  const [x,y]=rackGeometry==='raw'?project(pos):[baseX+i*diam*Math.sqrt(3)/2,baseY+(j-(row.length-1)/2)*diam];
  return {id:'w-'+i+'-'+j,x,y};
 }));
 const world=makeWorld([{id:'A',x:cx,y:cy},...rack],c),a=world.balls[0];
 // Start on a measured free-flight frame, not at the hidden subframe of impact.
 // Only the first 100 ms before the rack determines the fitted seed speed.
 const speed=early.speed+.05*c.slide*9.81;
 strikeAtSpeed(world,'A',(early.direction+aimCorrection)*Math.PI/180,speed,tip,0);
 const track=[[0,a.x,a.y]];
 while(world.running&&world.time<1.1){step(world);track.push([world.time,a.x,a.y]);}
 const cueEvents=world.events.filter(e=>e.ids.includes('A'));
 const contact=cueEvents.find(e=>e.kind==='ball'),next=cueEvents.find(e=>e.time>(contact?.time??Infinity));
 const fit=contact?fitSamePhase(track,[8,9,10,11].map(n=>delta(n)-(d.firstContactPts[0]+d.firstContactPts[1])/2+oz),contact.time,next?.time??Infinity):null;
 return {tip,aimCorrection,ballSet,rackGeometry,speed,first:contact?.ids.find(id=>id!=='A')??null,
  time:contact?.time??null,post:fit,cueEvents:cueEvents.slice(0,8).map(({kind,time,pocket,ids})=>({kind,time,pocket,ids}))};
}
export function compareMeasuredBreak(){
 const cases=['super-pro-67','premier-68'].flatMap(ballSet=>['raw','tight'].flatMap(rackGeometry=>
  [-.25,0,.25].flatMap(aimCorrection=>[-.25,0,.25].map(tip=>replay({ballSet,rackGeometry,aimCorrection,tip})))));
 return {observed:{early,later,post,returning,contact:d.firstContactPts.map(t=>t-oz),likelyFirst:d.likelyFirst},
  stockTop:speedForPower(4.5,1,equipmentPhysics()),cases};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(compareMeasuredBreak(),null,2));
