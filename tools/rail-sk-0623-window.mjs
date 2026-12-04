import {makeWorld,step} from '../physics-russian.js';
import {MATCH_TABLE_PROFILE_50} from '../match-table-profile.js';
import {readFileSync} from 'node:fs';
const {measurements:obs,event}=JSON.parse(readFileSync(new URL('../docs/match-analysis/reference-observations/storozhenko-kryzhanovsky-short-rail-001.json', import.meta.url), 'utf8'));
const [low,high]=event.contact_bracket_s;
const ct=(low+high)/2;
function fit(rows) {
  const t=rows.reduce((a,r)=>a+r[0],0)/rows.length,d=rows.reduce((a,r)=>a+(r[0]-t)**2,0);
  const [vx,vy]=[1,2].map(i=>rows.reduce((a,r)=>a+(r[0]-t)*r[i],0)/d);
  return {vx,vy,speed:Math.hypot(vx,vy),angle:Math.atan2(Math.abs(vy),Math.abs(vx))*180/Math.PI};
}
const last=obs.incoming.track.at(-1);
const sim={};
for (const [profile,cfg] of Object.entries({base:{},reference:MATCH_TABLE_PROFILE_50})) {
sim[profile]={};
for (const angularRadPerSecond of Array.from({length:401},(_,i)=>-100+i*.5)) {
const w=makeWorld([{id:'white',x:last[3],y:last[4]}],cfg),b=w.balls[0],[vx,vy]=obs.incoming.fit;
// Physics uses R*omega in m/s; the sweep is expressed in rad/s at initialization.
Object.assign(b,{vx,vy,rx:vx,ry:vy,wz:angularRadPerSecond*w.c.radius});w.running=true;
let evt;const trace=[];
while(w.running&&w.time<.6) {
step(w);evt??=w.events.find(e=>e.kind==='rail');
if(evt)trace.push([w.time-evt.time,b.x,b.y]);
}
if(!evt)throw Error("no rail event");
sim[profile][angularRadPerSecond]=[ct,low,high].map(t0=>fit(obs.outgoing.track.map(row=>trace.reduce((a,b)=>Math.abs(a[0]-row[0]+t0)<Math.abs(b[0]-row[0]+t0)?a:b))));
}
}
console.log(JSON.stringify({observed:{incoming:obs.incoming.fit,outgoing:obs.outgoing.fit},contactWindows:[ct,low,high],assumedInitialSideSpinUnits:'rad/s',simulatedByAssumedSideSpin:sim},null,2));
