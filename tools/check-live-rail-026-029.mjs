import {readFileSync} from 'node:fs';
import {makeWorld,step} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {MATCH_TABLE_PROFILE_50} from '../match-table-profile.js';
const {episodes}=JSON.parse(readFileSync(new URL('../docs/match-analysis/reference-observations/volodin-mironova-live-long-rail-026-029.json',import.meta.url),'utf8'));
const {cases}=JSON.parse(readFileSync(new URL('../docs/match-analysis/reference-observations/volodin-mironova-long-rail-030-081.json',import.meta.url),'utf8'));
for(const e of cases)episodes.push({...e,rows:e.track,fits:e.fits.map(f=>({
  window:f.pts_ms,velocity_m_s:f.vxy_m_s,speed_m_s:Math.hypot(...f.vxy_m_s),angle_to_normal_deg:f.angle_deg
}))});
const profiles=process.argv.includes('--sweep')
  ? [.60,.65,.70,.75,.80,.82,.85,.90,.95].map(e=>[e,{...equipmentPhysics(),railRestitution:e}])
  : [['default67',equipmentPhysics()],['match50',{...equipmentPhysics(),...MATCH_TABLE_PROFILE_50}]];
function fit(rows){const mean=rows.reduce((a,r)=>a+r[0],0)/rows.length,q=rows.reduce((a,r)=>a+(r[0]-mean)**2,0);const [x,y]=[1,2].map(i=>rows.reduce((a,r)=>a+(r[0]-mean)*r[i],0)/q);return {speed:Math.hypot(x,y),angle:Math.atan2(Math.abs(x),Math.abs(y))*180/Math.PI,vx:x,vy:y};}
for(const e of episodes){
  const [before,after]=e.fits, start=e.rows.findLast(r=>r[1]<=before.window[1]);
  const post=e.rows.filter(r=>r[1]>=after.window[0]&&r[1]<=after.window[1]);
  for(const [profile,c] of profiles){
   const world=makeWorld([{id:'reference',x:start[4],y:start[5]}],c),ball=world.balls[0], [vx,vy]=before.velocity_m_s;
   Object.assign(ball,{vx,vy,rx:vx,ry:vy,wz:0});world.running=true;
   const trail=[];let impact;while(world.running&&world.time<.6){step(world);impact??=world.events.find(x=>x.kind==='rail');if(impact)trail.push([world.time-impact.time,ball.x,ball.y]);}
   if(!impact)throw new Error('No rail impact '+e.id);
   const sample=t=>{const j=trail.findIndex(r=>r[0]>=t),a=trail[Math.max(j-1,0)],b=trail[j];if(!b)throw new Error('No sample '+t);if(j<=0)return a.slice(1);const f=(t-a[0])/(b[0]-a[0]);return [a[1]+f*(b[1]-a[1]),a[2]+f*(b[2]-a[2])];};
   const at=value=>fit(post.map(r=>{const t=(r[1]-value)/1000;return [t,...sample(t)];}));
   const [lo,hi]=e.contact_bracket_ms;
   console.log(JSON.stringify({id:e.id,profile,observed:{speed:after.speed_m_s,angle:after.angle_to_normal_deg},model:[(lo+hi)/2,lo,hi].map(at)}));
  }
}
