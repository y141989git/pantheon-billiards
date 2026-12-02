import {readFileSync} from 'node:fs';
import {checkMatchShot,matchError} from '../match-diagnostics.js';
const [trackPath='docs/match-analysis/trajectories.json',annotationPath='docs/match-analysis/annotations.json']=process.argv.slice(2);
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const {clips}=read(trackPath);
const {shot_comparison:cases}=read(annotationPath);
const results=cases.flatMap(o=>['match','baseline'].flatMap(profile=>['center','rolling'].map(hypothesis=>{
  const r=checkMatchShot(o,clips[o.clip],profile,hypothesis);
  return {clip:o.clip,profile,hypothesis,contact:r.contact,pot:r.pot,earlyRail:r.railBeforeOcclusion,
    before:matchError(r,'striker',o.t_s,o.ball_contact_s[0]),
    after:matchError(r,o.potted_ball,o.ball_contact_s[1],o.first_occlusion_s[0])};
})));
process.stdout.write(JSON.stringify(results,null,2)+'\n');
