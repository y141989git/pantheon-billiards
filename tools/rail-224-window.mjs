import {readFileSync} from 'node:fs';
import {makeWorld,step} from '../physics-russian.js';
import {MATCH_TABLE_PROFILE_50} from '../match-table-profile.js';

const file=new URL('../docs/match-analysis/reference-observations/pocket-mouth-and-rail-224.json',import.meta.url);
const {oblique_rail:r}=JSON.parse(readFileSync(file,'utf8'));
function fitted(rows){
  const center=rows.reduce((a,row)=>a+row[0],0)/rows.length;
  const sumTT=rows.reduce((a,row)=>a+(row[0]-center)**2,0);
  const [vx,vy]=[1,2].map(i=>rows.reduce((a,row)=>a+(row[0]-center)*row[i],0)/sumTT);
  return {speed:Math.hypot(vx,vy),angle:Math.atan2(Math.abs(vy),Math.abs(vx))*180/Math.PI,vx,vy};
}
const incoming=r.track.filter(row=>row[1]>=r.fits[0].window_ms[0]&&row[1]<=r.fits[0].window_ms[1]);
const outgoing=r.track.filter(row=>row[1]>=r.fits[1].window_ms[0]&&row[1]<=r.fits[1].window_ms[1]);
const observed=rows=>fitted(rows.map(row=>[row[1]/1000,row[4],row[5]]));
const before=observed(incoming),after=observed(outgoing),last=incoming.at(-1);
const centerContactMs=(r.contact_bracket_ms[0]+r.contact_bracket_ms[1])/2;

function run(config){
  const world=makeWorld([{id:'white',x:last[4],y:last[5]}],config),b=world.balls[0];
  // A comparison scenario, not an inferred spin state: pure rolling and no sidespin.
  Object.assign(b,{vx:before.vx,vy:before.vy,rx:before.vx,ry:before.vy,wz:0});
  world.running=true;
  let rebound=null;
  const trail=[];
  while(world.running&&world.time<.50){
    step(world);
    rebound??=world.events.find(e=>e.kind==='rail');
    if(rebound)trail.push([world.time-rebound.time,b.x,b.y]);
  }
  if(!rebound)throw new Error('Scenario no longer reaches the short cushion');
  return [centerContactMs,r.contact_bracket_ms[0],r.contact_bracket_ms[1]].map(contact=>
    fitted(outgoing.map(row=>trail[Math.round((row[1]-contact)/world.c.dt/1000)])));
}

console.log(JSON.stringify({observed:{before,after},referenceContactMidpointMs:centerContactMs,
  simulatedPureRollNoSidespin:[{profile:'base',fits:run({})},{profile:'first-match-50',fits:run(MATCH_TABLE_PROFILE_50)}]},null,2));
