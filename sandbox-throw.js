// Input adapter for the same ball/cloth, collision, cushion and pocket model.
// With a nearly rolling forward component, transverse cloth slip generated
// by a tilted spin axis bends the path, then decays; no path is scripted.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const MAX_HAND_SPEED=5.25;
export function launchFromHand(world,id,x,y,curve=0){
 const b=world.balls.find(ball=>ball.id===id&&!ball.potted);
 if(!b||![x,y,curve].every(Number.isFinite))return 0;
 const measured=Math.hypot(x,y);
 if(!Number.isFinite(measured)||measured<.16)return 0;
 const speed=Math.min(MAX_HAND_SPEED,measured),dx=x/measured,dy=y/measured;
 const side=clamp(curve,-1,1),lateral=speed*side*.83;
 b.vx=dx*speed;b.vy=dy*speed;
 b.rx=(b.vx*.78)-dy*lateral;b.ry=(b.vy*.78)+dx*lateral;
 b.wz=-side*speed*.65;b.slideOverride=null;
 if(world.c.recordSpeed)world.speedTrace={id,launch:{time:world.time,speed},points:[{time:world.time,speed,kind:'launch'}],sampleAt:world.time,eventAt:world.events.length};
 if(world.c.recordSpeed)world.speedTrace={id,launch:{time:world.time,speed},points:[{time:world.time,speed,kind:'launch'}],sampleAt:world.time,eventAt:world.events.length};
 world.running=true;
 return speed;
}
export function gestureVelocity(samples,now,scale){
 if(!Number.isFinite(now)||!Number.isFinite(scale)||scale<=0||samples.length<2)return null;
 const last=samples.at(-1);
 if(last.t>now+1||now-last.t>95)return null;
 const viable=samples.filter(p=>p.t>=last.t-138&&last.t-p.t>=22);
 if(!viable.length)return null;
 const from=viable[0],factor=650/((last.t-from.t)*scale);
 const vx=(last.x-from.x)*factor,vy=(last.y-from.y)*factor,speed=Math.hypot(vx,vy);
 if(!Number.isFinite(speed)||speed<.16)return null;
 const cap=Math.min(1,MAX_HAND_SPEED/speed);
 return [vx*cap,vy*cap];
}
export function scatterForSandbox(ids,c,rand=Math.random){
 // Jitter and shuffle a 4×4 lattice. Cell gaps make overlaps impossible
 // for either supported ball set; margin also avoids the pocket throats.
 const pts=Array.from({length:16},(_,i)=>({
  x:c.width*(.12+.76*((i%4)+.5+(rand()-.5)*.66)/4),
  y:c.height*(.13+.74*(Math.floor(i/4)+.5+(rand()-.5)*.66)/4)
 }));
 for(let i=pts.length-1;i>0;i--){const j=Math.min(i,Math.floor(rand()*(i+1)));[pts[i],pts[j]]=[pts[j],pts[i]];}
 return ids.slice(0,16).map((id,i)=>({id,...pts[i]}));
}
