import fs from 'node:fs';
import {makeWorld,step,strikeAtSpeed} from '../physics.js';
import {MATCH_TABLE_PROFILE} from '../match-table-profile.js';
const {clips}=JSON.parse(fs.readFileSync('docs/match-analysis/trajectories.json'));
const {shot_comparison:cases}=JSON.parse(fs.readFileSync('docs/match-analysis/annotations.json'));
const offsets=[-.006,-.004,-.002,0,.002,.004,.006];
const output=[];
for(const c of cases.filter(c=>c.pocket==='BR')){
 const v=clips[c.clip],fit=v.striker.fits[c.fit],from=fit.position_m,target=v.object.track[0].slice(3),
   [vx,vy]=fit.velocity_m_s,angle=Math.atan2(vy,vx),speed=Math.hypot(vx,vy);
 for(const spin of [0,.4]) {
  const rows=[];let overlap=0;
  for(const dy1 of offsets)for(const dy2 of offsets){
    const w=makeWorld([{id:'s',x:from[0],y:from[1]+dy1},{id:'o',x:target[0],y:target[1]+dy2}],MATCH_TABLE_PROFILE);
    const legal=w.balls.every(b=>w.railsGeometry.every(g=>{
      const [x,y,X,Y]=g.s,dx=X-x,dy=Y-y,u=Math.max(0,Math.min(1,((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy)));
      return Math.hypot(b.x-x-u*dx,b.y-y-u*dy)>=w.c.radius-.00001;
    }));
    if(!legal){overlap++; continue;}
    strikeAtSpeed(w,'s',angle,speed,spin,0);
    const key=c.potted_ball==='striker'?'s':'o';
    const p=w.pockets.find(p=>p.id==='BR');let max=-Infinity;
    while(w.running&&w.time<2.5){
     step(w);const b=w.balls.find(b=>b.id===key);
     if(b.x>3.36&&b.y>1.60)max=Math.max(max,(b.x-p.x)*p.nx+(b.y-p.y)*p.ny);
    }
    const capture=w.events.find(e=>e.kind==='pocket'&&e.pocket==='BR'&&e.ids.includes(key));
    if(capture)rows.push({dy1,dy2,depth:capture.captureDepth,speed:capture.entrySpeed,iron:capture.iron,jaws:w.events.filter(e=>e.kind==='jaw'&&e.ids.includes(key)&&e.time<=capture.time).length,max});
  }
  output.push({clip:c.clip,spin,overlap,legal:offsets.length**2-overlap,captures:rows.length,deep_captures:rows.filter(x=>x.iron).length,rows});
 }
}
console.log(JSON.stringify(output,null,2));
