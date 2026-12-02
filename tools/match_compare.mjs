// Replay three independently labeled shots with two fixed rotation hypotheses.
import {readFileSync} from 'node:fs';
import {makeWorld, step, strikeAtSpeed} from '../physics.js';
import {MATCH_TABLE_PROFILE} from '../match-table-profile.js';

const [source,annotations] = process.argv.slice(2);
if (!source||!annotations) throw new Error('Usage: node tools/match_compare.mjs TRACKS_JSON ANNOTATIONS_JSON');
const {clips}=JSON.parse(readFileSync(source,'utf8'));
const {shot_comparison:cases}=JSON.parse(readFileSync(annotations,'utf8'));
const profiles={baseline:{},match:MATCH_TABLE_PROFILE};
const spinHypotheses={center:0,rolling:.4};
const result=cases.map(observed=>{
  const clip=clips[observed.clip];
  const [[x,y],[xt,yt]]=[clip.striker.fits[observed.fit].position_m,clip.object.track[0].slice(3)];
  const [vx,vy]=clip.striker.fits[observed.fit].velocity_m_s;
  const speed=Math.hypot(vx,vy),angle=Math.atan2(vy,vx);
  const predictions=Object.entries(profiles).flatMap(([profile,params])=>
    Object.entries(spinHypotheses).map(([hypothesis,vertical])=>{
      const world=makeWorld([{id:'striker',x,y},{id:'object',x:xt,y:yt}],params);
      strikeAtSpeed(world,'striker',angle,speed,vertical,0);
      while(world.running&&world.time<4)step(world);
      return {profile,hypothesis,events:world.events.map(e=>({kind:e.kind,ids:e.ids,
        t_s:Number((observed.t_s+e.time).toFixed(3)),pocket:e.pocket,entry_speed_m_s:e.entrySpeed,
        normal_impact_speed_m_s:e.impact}))};
    }));
  return {observed,initial_plane_speed_m_s:speed,predictions};
});
process.stdout.write(JSON.stringify(result,null,2)+'\n');
