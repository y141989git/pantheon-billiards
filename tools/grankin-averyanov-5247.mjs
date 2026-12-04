import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeWorld,step} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
const d=JSON.parse(readFileSync(new URL('./fixtures/grankin-averyanov-5247.json',import.meta.url)));
const [x0,y0,x1,y1]=d.fieldPx,[w,h]=d.tableM;
const project=([x,y])=>[(x-x0)*w/(x1-x0),(y-y0)*h/(y1-y0)];
const fit=pts=>fitLinear(pts.map(([t,...xy])=>[t,...project(xy)]));
const zero=d.bPre.at(-1)[0];
export function compareChainRailPot(){
 const observed={wide:fit(d.bPre),late:fit(d.bPre.slice(1)),bAfter:fit(d.bOut),cAfter:fit(d.cAfter),
  contact:d.jointContactPts,actualPocket:d.actualPocket,cIsolatedIncoming:d.incomingCBetweenImpacts};
 const cases=['wide','late'].flatMap(window=>[0,.5,1].flatMap(roll=>[-.15,0,.15].map(side=>{
  const [x,y]=project(d.bPre.at(-1).slice(1)),[x2,y2]=project(d.cRest),v=observed[window].speed,ang=observed[window].direction*Math.PI/180;
  const world=makeWorld([{id:'B',x,y},{id:'C',x:x2,y:y2}],equipmentPhysics()),b=world.balls[0],c=world.balls[1];
  Object.assign(b,{vx:v*Math.cos(ang),vy:v*Math.sin(ang),rx:roll*v*Math.cos(ang),ry:roll*v*Math.sin(ang),wz:side*v});
  world.running=true;
  const traceC=[[0,c.x,c.y]];
  while(world.running&&world.time<.85){step(world);traceC.push([world.time,c.x,c.y]);}
  const first=world.events.find(e=>e.kind==='ball'),rail=world.events.find(e=>e.kind==='rail'&&e.ids.includes('C'));
  const scored=world.events.find(e=>e.kind==='pocket'&&e.ids.includes('B'));
  const next=world.events.find(e=>e.ids.includes('C')&&e.time>(rail?.time??Infinity));
  const cPost=rail?fitSamePhase(traceC,d.cAfter.map(([t])=>t-d.cNearRail[2][0]),rail.time,next?.time??Infinity):null;
  return {window,roll,side,contact:first?zero+first.time:null,cRail:rail?zero+rail.time:null,cPost,potted:scored?.pocket??null};
 })));
 return {observed,cases};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(compareChainRailPot(),null,2));
