import {makeWorld, strike, step, pyramidLayout, MODEL} from '../physics-russian.js';

const layout = pyramidLayout(['cue', ...Array.from({length: 15}, (_, i) => 'b'+(i+1))]);
let seed = 20;
function permute(source) {
  const copy = [...source];
  for (let i=copy.length-1;i>0;i--) {
    seed = (Math.imul(seed,1664525)+1013904223)|0;
    const j = (seed>>>0)%(i+1);
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
function simulate(source) {
  const w = makeWorld(source);
  const initialSpeed = strike(w,'cue',0,4);
  let snapshot = null, ticks = 0;
  while (w.running && ticks++ < 26000) {
    step(w);
    if (!snapshot) {
      const first=w.events.find(e=>e.kind==='ball');
      if (first && w.time>=first.time+.025)
        snapshot=w.balls.map(b=>[b.id,b.vx,b.vy]);
    }
  }
  if (w.running) throw Error('Break did not finish');
  const distances=w.balls.filter(b=>b.id!=='cue').map(b=>b.distance).sort((a,b)=>a-b);
  return {initialSpeed,total:distances.reduce((x,y)=>x+y,0), median:distances[7],
    under10cm:distances.filter(x=>x<.1).length,end:Object.fromEntries(w.balls.map(b=>[b.id,[b.x,b.y]])),
    early:Object.fromEntries((snapshot??[]).map(([id,...v])=>[id,v]))};
}
const baseline=simulate(layout);
const presets=[['default',layout],['reverse',[...layout].reverse()],
  ...Array.from({length:8},(_,i)=>[`shuffle ${i+1}`,permute(layout)])];
const round=(x)=>Math.round(x*1000)/1000;
const report=presets.map(([label,balls])=>{
  const r=simulate(balls),delta=(field)=>Math.max(0,...Object.entries(r[field]).map(([k,p])=>{
    const ref=baseline[field][k];return ref?Math.hypot(p[0]-ref[0],p[1]-ref[1]):0;
  }));
  return {label,launchMps:round(r.initialSpeed),totalTravelM:round(r.total),medianTravelM:round(r.median),
    under10cm:r.under10cm,maxEarlyVelocityDeltaMps:round(delta('early')),maxEndpointDeltaM:round(delta('end'))};
});
const flip=p=>({...p,y:MODEL.height-p.y});
const mirror=simulate(layout.map(flip));
const mirrorDelta=Math.max(...Object.entries(mirror.end).map(([id,[x,y]])=>{
  const [bx,by]=baseline.end[id];return Math.hypot(x-bx,MODEL.height-y-by);
}));
if(process.argv.includes('--json'))console.log(JSON.stringify({report,maxMirroredEndpointDeltaM:round(mirrorDelta)},null,2));
else {console.table(report);console.log('Maximum flipped endpoint delta:',round(mirrorDelta),'m');}
