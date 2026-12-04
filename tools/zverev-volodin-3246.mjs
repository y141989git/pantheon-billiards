import {readFileSync} from 'node:fs';
import {makeWorld,step} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear} from './contact-phase-fit.mjs';
const d=JSON.parse(readFileSync(new URL('./fixtures/zverev-volodin-3246.json',import.meta.url)));
const xy=([x,y])=>[(x-159)*3.5/641,(y-107)*1.75/322];
const t0=1967.067, [x,y]=xy(d.bPx[t0]),[cx,cy]=xy(d.cStartPx);
const measure=times=>fitLinear(times.map(t=>[t,...xy(d.bPx[t])]));
const early=measure([1966.967,1967.067,1967.167]),later=measure([1967.167,1967.267,1967.367]);
const theta=later.direction*Math.PI/180;
function run(spin){
 const w=makeWorld([{id:'B',x,y},{id:'C',x:cx,y:cy}],equipmentPhysics()),b=w.balls[0];
 b.vx=early.speed*Math.cos(theta);b.vy=early.speed*Math.sin(theta);b.rx=spin*b.vx;b.ry=spin*b.vy;w.running=true;
 while(w.running&&w.time<.6&&!w.events.length)step(w);
 const e=w.events[0];
 return {spin,kind:e?.kind,ids:e?.ids,time:e?t0+e.time:null,approach:e?.impact,
 before:e?.before?.B,afterB:e?.after?.B,afterC:e?.after?.C};
}
console.log(JSON.stringify({early,later,observedContact:d.contactS,variants:[0,.25,.5,.75,1].map(run)},null,2))
