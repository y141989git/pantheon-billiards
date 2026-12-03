// Reconstruct the on-screen four-ball position in metres. Pixel centres are
// hand-read, not match tracking. Do not treat this as new frozen evidence.
import {MODEL,makeWorld,strike,step} from '../physics-russian.js';
import {MATCH_TABLE_PROFILE_50} from '../match-table-profile.js';

export const screenToMetres=(x,y)=>[(x-137)/1318*3.5,(y-146)/657*1.75];
export const screenLayout=Object.fromEntries(Object.entries({cue:[471,469],two:[1126,471],one:[685,768],ball3:[544,790]}).map(([id,xy])=>[id,screenToMetres(...xy)]));
const angle=Math.atan2(8*1.75/657,629*3.5/1318),side=1.2/34,vertical=10.8/34;
const fmt=v=>Math.round(v*1000)/1000;

export function compareStrongCut(power,profile=MODEL,speedScale=1){
 const balls=Object.entries(screenLayout).map(([id,[x,y]])=>({id,x,y}));
 const w=makeWorld(balls,{...profile,speedScale,railCueAssist:true,squirtDegrees:1.8});
 const launch=strike(w,'cue',angle,power,vertical,side);
 while(w.running)step(w);
 const collision=w.events.find(e=>e.kind==='ball'&&e.ids.includes('cue'));
 if(!collision)throw new Error('В восстановленной расстановке нет контакта битка с шаром');
 const before=collision.before.cue,after=collision.after.cue;
 const rails=w.events.filter(e=>e.kind==='rail'&&e.ids.includes('cue')&&e.time>collision.time);
 return {power,speedScale,launch:fmt(launch),before:fmt(Math.hypot(before.vx,before.vy)),after:fmt(Math.hypot(after.vx,after.vy)),
  departureDeg:fmt((Math.atan2(after.vy,after.vx)-angle)*180/Math.PI),
  contactBall:collision.ids.find(id=>id!=='cue'),rails:rails.slice(0,2).map(e=>({side:Math.abs(e.nx)>Math.abs(e.ny)?'короткий':'длинный',x:fmt(e.x),y:fmt(e.y)}))};
}
if(process.argv[1]?.endsWith('strong-cut-129.mjs')){
 for(const power of [3,3.5,4])console.log('Базовый',compareStrongCut(power),'Матчевое сукно',compareStrongCut(power,{...MODEL,...MATCH_TABLE_PROFILE_50}));
 for(const k of [1.08,1.15,1.25,1.42,1.60])console.log('Чувствительность, не калибровка',compareStrongCut(4,MODEL,k));
}
