import {equipmentPhysics} from './equipment-profiles.js?v=133';
// Play measured or reconstructed starts through the current Russian pyramid engine.
import {MODEL,MAX_POWER,makeWorld,speedForPower,step,strikeAtSpeed,tipOffset} from './physics.js?v=153';
import {MATCH_TABLE_PROFILE_50} from './match-table-profile.js?v=100';

const DT=MODEL.dt;
const SAMPLE_EVERY=10;
const LABEL={TL:'верхняя левая',TM:'верхняя средняя',TR:'верхняя правая',BL:'нижняя левая',BM:'нижняя средняя',BR:'нижняя правая'};
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
export const MASTER_SPINS=Object.freeze([
  {vertical:0,side:0,label:'центр'},
  {vertical:.32,side:0,label:'выше центра'},
  {vertical:-.32,side:0,label:'ниже центра'},
  {vertical:0,side:-.34,label:'левый винт'},
  {vertical:0,side:.34,label:'правый винт'},
  {vertical:.30,side:-.30,label:'верхний левый'},
  {vertical:.30,side:.30,label:'верхний правый'},
  {vertical:-.30,side:-.30,label:'нижний левый'},
  {vertical:-.30,side:.30,label:'нижний правый'},
  {vertical:.4,side:0,label:'естественное качение'},
].map(Object.freeze));

export function equivalentPower(speed){
  const ceiling=speedForPower(MAX_POWER);
  if(!Number.isFinite(speed)||speed<0)throw new RangeError('Invalid reference speed');
  if(speed>ceiling+1e-8)return {powerPercent:100,beyondScale:true};
  let a=0,b=MAX_POWER;
  for(let i=0;i<34;i++){const mid=(a+b)/2;if(speedForPower(mid)<speed)a=mid;else b=mid;}
  return {powerPercent:Math.round(1000*(a+b)/(2*MAX_POWER))/10,beyondScale:false};
}
function geometryLayout(shot){
  const ids=new Set();
  if(!Array.isArray(shot.balls)||shot.balls.length<1||shot.balls.length>16)throw Error('Некорректная расстановка');
  const layout=shot.balls.map(({id,x,y})=>{
    if(typeof id!=='string'||ids.has(id)||![x,y].every(Number.isFinite)
      ||x<-.015||x>MODEL.width+.015||y<-.015||y>MODEL.height+.015)throw Error('Некорректные координаты шара');
    ids.add(id);
    return {id,x,y};
  });
  if(!ids.has(shot.striker))throw Error('Не указан движущийся шар');
  return layout;
}
export function runMasterShot(shot,options=shot.recommendedSpin??{}){
  const layout=geometryLayout(shot),[vx,vy]=shot.velocity;
  if(![vx,vy].every(Number.isFinite))throw Error('Нет измеренной скорости');
  const initialSpeed=Math.hypot(vx,vy);
  if(initialSpeed<=0||initialSpeed>9)throw Error('Недопустимая скорость');
  const [side,vertical]=tipOffset(Number(options.side)||0,Number(options.vertical)||0);
  // Only opt-in equipment affects recalculation. Direct pre-profile diagnostics
  // keep their historical 68 mm / 281 g model and frozen comparison outputs.
  const world=makeWorld(layout,options.ballSet?{...equipmentPhysics({ballSet:options.ballSet}),...MATCH_TABLE_PROFILE_50}:MATCH_TABLE_PROFILE_50);
  // The initial condition is the planar speed, not a guess at the original cue force.
  strikeAtSpeed(world,shot.striker,Math.atan2(vy,vx),initialSpeed,vertical,side);
  // A measured fragment can begin after contact, with more than one ball already in motion.
  // Initialize observed planar velocities without adding an invented second cue impulse or spin.
  for(const entry of shot.balls){
    if(entry.velocity===undefined)continue;
    if(shot.sampleKind!=='segment'||entry.id===shot.striker||!Array.isArray(entry.velocity)
      ||entry.velocity.length!==2||!entry.velocity.every(Number.isFinite)||Math.hypot(...entry.velocity)>9){
      throw Error('Некорректная скорость второго шара');
    }
    const ball=world.balls.find(b=>b.id===entry.id);
    [ball.vx,ball.vy]=entry.velocity;
  }
  const probes=Object.entries(shot.track??{}).flatMap(([id,rows])=>
    rows.filter(row=>row.length>=3&&row.every(Number.isFinite)&&row[0]>=0&&row[0]<=10)
      .map(([t,x,y])=>({id,n:Math.round(t/DT),x,y})));
  const lastTime=probes.reduce((max,p)=>Math.max(max,p.n*DT),0);
  const end=clamp(lastTime+.65,1.25,10.5);
  const due=new Map();
  for(const p of probes){if(!due.has(p.n))due.set(p.n,[]);due.get(p.n).push(p);}
  const frames=[];
  let sse=0,samples=0;
  const limit=Math.ceil(end/DT);
  for(let n=0;n<=limit;n++){
    if(n%SAMPLE_EVERY===0||n===limit)frames.push({
      t:n*DT,balls:world.balls.map(({id,x,y,potted})=>({id,x,y,potted}))
    });
    for(const p of due.get(n)??[]){
      const b=world.balls.find(q=>q.id===p.id);
      if(b&&!b.potted){
        sse+=(b.x-p.x)**2+(b.y-p.y)**2;samples++;
      }
    }
    if(n<limit&&world.running)step(world);
  }
  const events=world.events.map(e=>({kind:e.kind,t:e.time,ids:e.ids,pocket:e.pocket,iron:!!e.iron,...(['rail','jaw'].includes(e.kind)?{x:e.x,y:e.y}:{} )}));
  const speedChecks=(shot.speedChecks??[]).map(check=>{
    const ref=check.event;
    if(!ref||!['speedBefore','speedAfter','window'].includes(check.phase))return {id:check.id,label:check.label,model:null};
    const near=world.events.filter(e=>ref.kinds.includes(e.kind)&&e.ids.includes(ref.ball)
      &&Math.abs(e.time-ref.t)<=.8&&Math.hypot(e.x-ref.x,e.y-ref.y)<(ref.radiusM??.10))
      .sort((a,b)=>Math.hypot(a.x-ref.x,a.y-ref.y)-Math.hypot(b.x-ref.x,b.y-ref.y))[0];
    let value=near?.[check.phase];
    if(near&&check.phase==='window'&&Array.isArray(check.window)&&check.window.length===2){
      const samples=check.window.map(offset=>frames[Math.round((near.time+offset)/(DT*SAMPLE_EVERY))]);
      const [a,b]=samples, start=a?.balls.find(x=>x.id===ref.ball),end=b?.balls.find(x=>x.id===ref.ball);
      if(start&&!start.potted&&end&&!end.potted&&b.t>a.t)value=Math.hypot(end.x-start.x,end.y-start.y)/(b.t-a.t);
    }
    return {id:check.id,label:check.label,model:Number.isFinite(value)?value:null};
  });
  const pots=events.filter(e=>e.kind==='pocket');
  const relevant=shot.expected&&pots.find(e=>e.ids.includes(shot.expected.ball));
  const yes=relevant?.pocket===shot.expected?.pocket;
  const railCount=Number.isInteger(shot.expectedRails)?events.filter(e=>e.kind==='rail'&&e.ids.includes(shot.striker)&&e.t<=lastTime).length:null;
  const outcome=railCount!==null
    ? 'Борта на измеренном отрезке: '+railCount+' в модели, '+shot.expectedRails+' на видео.'
    :shot.expected
    ? yes?'Совпало забитие в нужную лузу.'
      :relevant?`Модель забила в другую лузу (${LABEL[relevant.pocket]??relevant.pocket}).`
      :'В модели ожидаемый шар не упал.'
    :pots.length?`В моделируемом отрезке забито: ${pots.length}.`:'В моделируемом отрезке забития нет.';
  return {frames,events,speedChecks,initialSpeed,...(options.ballSet?{ballSet:options.ballSet}:{}),...equivalentPower(initialSpeed),outcome,
    comparison:{rmsM:samples?Math.sqrt(sse/samples):null,samples,available:probes.length}};
}

export function suggestMasterSpin(shot){
  const candidates=MASTER_SPINS.map((spin,i)=>{
    const {comparison:c}=runMasterShot(shot,spin);
    const missing=c.available?(c.available-c.samples)/c.available:1;
    // Rank only on points, never add a bonus simply for getting a pot.
    const score=(c.rmsM??1)+.25*missing+.012*Math.hypot(spin.vertical,spin.side);
    return {spin,score,samples:c.samples,i};
  });
  const base=candidates[0], best=candidates.sort((a,b)=>a.score-b.score||a.i-b.i)[0];
  if(base.samples<4&&best.samples<4)return shot.sampleKind==='segment'?MASTER_SPINS.at(-1):base.spin;
  if(base.score-best.score<.004)return base.spin;
  return best.spin;
}
