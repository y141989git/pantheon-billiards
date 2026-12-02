// Restricted near-normal fit: two episodes tune parameters; four disjoint episodes check them.
// The short and long tracks are two encodings of the same match, not independent footage.
import {readFileSync} from 'node:fs';
import {MODEL,cushionResponse,makeWorld,step} from '../physics.js';
import {MATCH_TABLE_PROFILE,MATCH_TABLE_PROFILE_50} from '../match-table-profile.js';
const read=name=>JSON.parse(readFileSync(new URL('../docs/match-analysis/'+name,import.meta.url),'utf8'));
const {data}=read('recheck-rails.json');
const {rail_calibration:long}=read('annotations.json');
const {clips}=read('trajectories.json');
const training=new Set(['lag:top','right_rail_holdout:ball']);

function motionRMSE(profile,velocity,nx,pairs) {
  const [vx,vy]=velocity;
  const w=makeWorld([{id:'ball',x:nx>0?MODEL.radius:MODEL.width-MODEL.radius,y:.5}],profile);
  const b=w.balls[0],r=cushionResponse({vx,vy,rx:vx,ry:vy,wz:0},nx,0,w.c);
  if(!r||pairs.length<3)throw Error('Insufficient cushion data');
  for(const k of ['vx','vy','rx','ry','wz','slideOverride'])b[k]=r[k];
  w.running=true;
  // Align the first measured centre in each window. Fit travel, not absolute camera offset.
  let first=null,sse=0;
  for(const [t,x] of pairs){
    while(w.running&&w.time+w.c.dt/2<t)step(w);
    first??=b.x-x;
    sse+=(b.x-x-first)**2;
  }
  return Math.sqrt(sse/pairs.length);
}
function compare(profile) {
  return data.map(c=>{
    const anchor=(c.official_contact_s[0]+c.official_contact_s[1])/2;
    const velocity=c.observations[0].vx_vy_m_s;
    const short=c.points.map(([t,x])=>[t-anchor,x]).filter(([t])=>t>=.025&&t<=.35);
    const l=long.find(a=>a.clip===c.case&&a.ball===c.ball);
    const d=clips[c.case][c.ball];
    const roam=d.track.filter(p=>p[0]>=l.impactS+.045&&p[0]<=l.endS).map(([t,,,x])=>[Math.round(t*50)/50-l.impactS,x]);
    return {id:c.case+':'+c.ball,short:motionRMSE(profile,velocity,-Math.sign(velocity[0]),short),
      long:motionRMSE(profile,d.fits.incoming.velocity_m_s,l.nx,roam)};
  });
}
const baseline=compare(MATCH_TABLE_PROFILE);
const evaluate=profile=>{
  const results=compare(profile);
  const score=results.reduce((s,x,i)=>s+(training.has(x.id)?(x.short/baseline[i].short)**2+.5*(x.long/baseline[i].long)**2:0),0);
  return {profile,results,trainingScore:score};
};
const fixed=evaluate(MATCH_TABLE_PROFILE_50);
if(process.argv.includes('--fit')){
  let best;
  for(let n=0;n<=6;n++)for(let r=48;r<=56;r++)for(let s=17;s<=23;s++){
    const c=evaluate({roll:.0078,railRestitutionBias:n/200,railRollRetention:r/100,railTransientSlide:s/100});
    if(!best||c.trainingScore<best.trainingScore)best=c;
  }
  if(best.trainingScore<fixed.trainingScore-1e-10)throw Error('Stored model no longer wins the training grid');
}
const comparison=fixed.results.map((v,i)=>({id:v.id,split:training.has(v.id)?'train':'check',
  short_before_m:baseline[i].short,short_after_m:v.short,long_before_m:baseline[i].long,long_after_m:v.long}));
const checks=comparison.filter(x=>x.split==='check');
const aggregate=key=>Math.sqrt(checks.reduce((a,x)=>a+x[key]**2,0)/checks.length);
const eligible=checks.every(x=>x.short_after_m<x.short_before_m&&x.long_after_m<=x.long_before_m+.003);
console.log(JSON.stringify({model:fixed.profile,training_score:fixed.trainingScore,eligible,comparison,
  checked_rmse_m:Object.fromEntries(['short_before_m','short_after_m','long_before_m','long_after_m'].map(k=>[k,aggregate(k)]))},null,2));
if(!eligible)process.exitCode=1;
