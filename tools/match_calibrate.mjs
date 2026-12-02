// Fit the match-table profile from annotated real-time footage and evaluate held-out rails.
import {readFileSync, writeFileSync} from 'node:fs';
import {MODEL, cushionResponse, makeWorld, step} from '../physics.js';

function compareRail(record, data, params) {
  const {nx, impactS, endS} = record;
  const incoming = data.fits.incoming.velocity_m_s;
  const initial = {vx:incoming[0],vy:incoming[1],rx:incoming[0],ry:incoming[1],wz:0};
  const w = makeWorld([{id:'ball', x:nx===1?MODEL.radius:MODEL.width-MODEL.radius,
    y:data.fits.incoming.position_m[1]}], params);
  const b = w.balls[0];
  const response = cushionResponse(initial, nx, 0, w.c);
  if (!response) throw new Error(`Invalid incoming rail state for ${record.clip}`);
  Object.assign(b, Object.fromEntries(['vx','vy','rx','ry','wz'].map(key=>[key,response[key]])));
  w.running = true;
  const relevant = data.track.filter(p=>p[0]>=impactS+.045&&p[0]<=endS);
  let baseModel,baseVideo;
  const differences = relevant.map(([pts,,,x])=>{
    const elapsed = Math.round(pts*50)/50 - impactS;
    while (w.running&&w.time+MODEL.dt/2<elapsed) step(w);
    baseModel ??= b.x;
    baseVideo ??= x;
    return b.x-baseModel-(x-baseVideo);
  });
  return {sampleFrames:relevant.length, outgoingSpeed:Math.hypot(response.vx,response.vy),
    rmseM:Math.sqrt(differences.reduce((total,v)=>total+v*v,0)/differences.length), finalErrorM:differences.at(-1)};
}

const [source, annotations, output, profilePath] = process.argv.slice(2);
if (!source || !annotations) {
  throw new Error('Usage: node tools/match_calibrate.mjs TRACKS_JSON ANNOTATIONS_JSON [REPORT_JSON] [PROFILE_JS]');
}
const {clips} = JSON.parse(readFileSync(source,'utf8'));
const review = JSON.parse(readFileSync(annotations,'utf8'));
const cases = review.rail_calibration;
for (const c of cases) {
  if (review.clips.find(clip=>clip.id===c.clip)?.playback!=='live') {
    throw new Error(`Calibration requires reviewed real-time footage: ${c.clip}`);
  }
}
const find = c=>clips[c.clip][c.ball];
const training = cases.filter(c=>c.role==='train');
const holdoutCount=cases.filter(c=>c.role==='holdout').length;
if (!training.length||holdoutCount<3) throw new Error('At least one training and three held-out tracks are required');
const deceleration = training.map(c=>{
  const {velocity_m_s:v,acceleration_m_s2:a}=find(c).fits.settled_roll;
  return -(a[0]*v[0]+a[1]*v[1])/Math.hypot(...v);
});
const roll = Number((deceleration.reduce((a,b)=>a+b,0)/(training.length*MODEL.gravity)).toFixed(4));
if (!(roll>=.005&&roll<=.04)) throw new Error('Estimated roll is outside the simulator calibration range');
const options = Array.from({length:41},(_,i)=>i/40).map(railRollRetention=>({roll,railRollRetention}));
const ranked = options.map(profile=>({profile,error:training.reduce((total,c)=>
  total+compareRail(c,find(c),profile).rmseM,0)}));
ranked.sort((a,b)=>a.error-b.error);
const {profile} = ranked[0];
const results = cases.map(c=>({ ...c, baseline:compareRail(c,find(c),{}),
  clothOnly:compareRail(c,find(c),{roll}), calibrated:compareRail(c,find(c),profile) }));
const holdout = results.filter(c=>c.role==='holdout');
const eligible = holdout.every(c=>c.calibrated.rmseM<c.baseline.rmseM);
const report = {profile,eligible,results};
const json = JSON.stringify(report,null,2)+'\n';
if (output) writeFileSync(output,json);
else process.stdout.write(json);
if (profilePath) {
  if (!eligible) throw new Error('Holdout errors must all improve before emitting a profile');
  writeFileSync(profilePath,'// Calibrated by tools/match_calibrate.mjs; see docs/match-analysis/.\n'+
    `export const MATCH_TABLE_PROFILE=Object.freeze(${JSON.stringify(profile)});\n`);
}
