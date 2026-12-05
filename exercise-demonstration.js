import {MODEL,makeWorld,strike,step,pocketAim,pocketGeometry,cutAim,resolveBallEquipment} from './physics-russian.js?v=224';
import {tightRailPower} from './rail-bridge.js?v=235';

const POCKET='TL';
const objectFor=index=>index===0?'one':'cue';
export function rollThroughDemoScored(world,index){
  const ball=objectFor(index);
  return world.potted.length===1&&world.events.some(e=>e.kind==='pocket'&&e.pocket===POCKET&&e.ids.includes(ball));
}
export function planRollThroughDemo(index,balls,options,insideZone){
  if(index!==0&&index!==1)return null;
  const config={...MODEL,...options,recordTrails:false,recordVisuals:false};
  const layout=Object.fromEntries(balls.map(b=>[b.id,[b.x,b.y]]));
  const radii=Object.fromEntries(balls.map(b=>[b.id,resolveBallEquipment(b,config).radius]));
  const striker=index===0?'cue':'two',target=objectFor(index),cue=balls.find(b=>b.id===striker);
  const pocket=pocketGeometry(config).find(p=>p.id===POCKET);
  const nominal=pocketAim(layout,striker,target,[pocket.x,pocket.y],config.radius,radii);
  if(nominal.error)return null;
  const powers=index===0?[1.2,1.35,1.5,1.05,1.65]:[1.3,1.5,1.75,2.1,2.5];
  const points=index===0?[.15,.22,.30,.40,.08]:[0];
  const offsets=index===0?[0,.008,-.008,.016,-.016]:[0,-.005,.005,-.01,.01,-.02,.02,-.03,.03];
  for(const delta of offsets)for(const vertical of points)for(const requested of powers){
    const offset=nominal.offset+delta;
    if(Math.abs(offset)>=.99)continue;
    const {angle}=cutAim(layout[striker],layout[target],radii[striker],offset,radii[target]);
    const power=config.railPowerLimit?Math.min(requested,tightRailPower(cue,angle,0,config,4.5)):requested;
    const world=makeWorld(balls,config);
    strike(world,striker,angle,power,vertical,0);
    for(let i=0;i<8000&&world.running&&world.time<8;i++)step(world);
    if(world.running||!rollThroughDemoScored(world,index))continue;
    const first=world.events.find(e=>e.kind==='ball');
    if(!first?.ids.includes(striker)||!first.ids.includes(target))continue;
    if(index===0){
      const stopped=world.balls.find(b=>b.id==='cue');
      if(!insideZone(stopped))continue;
      // Preserve the actual landing position and ensure the second shot exists
      // before selecting the first shot; never teleport back to animation frames.
      if(!planRollThroughDemo(1,world.balls.filter(b=>!b.potted),options))continue;
    }
    return {id:striker,target,angle,power,vertical,side:0};
  }
  return null;
}

// Advance only on a real stroke by the expected striker, not when a replay
// reproduces an old pot or when the correct ball falls in a different pocket.
export function manualRollThroughProgress(index,world,shot){
  if(index!==0&&index!==1)return index;
  const striker=index===0?'cue':'two',target=objectFor(index);
  if(shot?.striker!==striker||shot?.execution?.handThrow||world.events.some(e=>e.kind==='cueContact'))return index;
  const hit=world.events.find(e=>e.kind==='ball');
  return hit?.ids.includes(striker)&&hit.ids.includes(target)&&rollThroughDemoScored(world,index)?index+1:index;
}
