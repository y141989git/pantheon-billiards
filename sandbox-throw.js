// Input adapter for the same ball/cloth, collision, cushion and pocket model.
// With a nearly rolling forward component, transverse cloth slip generated
// by a tilted spin axis bends the path, then decays; no path is scripted.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const MAX_HAND_SPEED=5.25;
export function launchFromHand(world,id,x,y,curve=0,gestureSpin=0){
 const b=world.balls.find(ball=>ball.id===id&&!ball.potted);
 if(!b||![x,y,curve,gestureSpin].every(Number.isFinite))return 0;
 const measured=Math.hypot(x,y);
 if(!Number.isFinite(measured))return 0;
 const spin=clamp(gestureSpin,-1,1);
 const speed=measured>=.16?Math.min(MAX_HAND_SPEED,measured):0;
 if(!speed&&!spin)return 0;
 const dx=speed?x/measured:0,dy=speed?y/measured:0;
 const side=clamp(curve,-1,1),lateral=speed*side*.83;
 b.vx=dx*speed;b.vy=dy*speed;
 b.rx=(b.vx*.78)-dy*lateral;b.ry=(b.vy*.78)+dx*lateral;
 // A clockwise screen-space circle rotates the visible ball clockwise.
 // Old archived throws omit this input and retain their original curve spin.
 b.wz=spin?spin*Math.max(.78,speed*.65):-side*speed*.65;b.slideOverride=null;
 if(world.c.recordSpeed)world.speedTrace={id,launch:{time:world.time,speed},points:[{time:world.time,speed,kind:'launch'}],sampleAt:world.time,eventAt:world.events.length};
 world.running=true;
 return speed;
}

const motionKeys=['vx','vy','rx','ry','wz'];
export function arrestSandboxBall(ball){
 if(!ball||ball.potted)return;
 for(const k of motionKeys)ball[k]=0;
 ball.slideOverride=null;
}
export function sandboxMotion(balls,except){
 return Object.fromEntries(balls.filter(b=>!b.potted&&b.id!==except&&
  motionKeys.some(k=>Math.abs(b[k])>.0001)).map(b=>[b.id,motionKeys.map(k=>b[k])]));
}
export function launchSandboxAction(world,id,h){
 const speed=launchFromHand(world,id,h.vx,h.vy,h.curve,h.spin);
 for(const b of world.balls){
  const motion=h.motion?.[b.id];
  if(b.id===id||!Array.isArray(motion)||motion.length!==motionKeys.length||!motion.every(Number.isFinite))continue;
  motionKeys.forEach((k,i)=>b[k]=motion[i]);
  world.running ||= motion.some(v=>Math.abs(v)>.002);
 }
 return speed;
}
export function sandboxScatterAction(balls,rand=Math.random){
 if(!balls.length)return null;
 const direction=rand()*Math.PI*2;
 const values=balls.map((b,i)=>{
  const angle=direction+i*2.399963+(rand()-.5)*.8,speed=.55+rand()*.65;
  const vx=Math.cos(angle)*speed,vy=Math.sin(angle)*speed;
  return {id:b.id,vx,vy};
 });
 const [{id,vx,vy},...rest]=values;
 return {id,h:{vx,vy,curve:0,spin:0,kind:'scatter',motion:Object.fromEntries(rest.map(b=>
  [b.id,[b.vx,b.vy,b.vx*.78,b.vy*.78,0]]))}};
}

// Signed turn in a table coordinate system with y pointing down. Reject a
// plain swipe, a zigzag and abrupt reversals; only coherent circular motion
// charges rotation. A completed loop with no final swipe rotates in place.
export function gestureRotation(samples,now,scale){
 const none={spin:0,inPlace:false};
 if(!Number.isFinite(now)||!Number.isFinite(scale)||scale<=0||samples.length<5)return none;
 const last=samples.at(-1);
 if(last.t>now+1||now-last.t>120)return none;
 const points=[];
 for(const point of samples){
  if(![point.x,point.y,point.t].every(Number.isFinite)||point.t<last.t-860)continue;
  const previous=points.at(-1);
  if(!previous||Math.hypot(point.x-previous.x,point.y-previous.y)>=scale*.0075)points.push(point);
 }
 if(points.length<5)return none;
 let length=0,change=0,absolute=0,count=0,previous=null;
 for(let i=1;i<points.length;i++){
  const delta=[points[i].x-points[i-1].x,points[i].y-points[i-1].y];
  length+=Math.hypot(...delta);
  if(previous){
   const turn=Math.atan2(previous[0]*delta[1]-previous[1]*delta[0],previous[0]*delta[0]+previous[1]*delta[1]);
   if(Math.abs(turn)>1.65)return none;
   if(Math.abs(turn)>=.13){change+=turn;absolute+=Math.abs(turn);count++;}
  }
  previous=delta;
 }
 const magnitude=Math.abs(change);
 if(count<3||length<scale*.045||magnitude<1.6||magnitude/absolute<.72)return none;
 const first=points[0],end=points.at(-1);
 const closing=Math.hypot(end.x-first.x,end.y-first.y);
 return {spin:Math.sign(change)*clamp((magnitude-.9)/4,.20,1),inPlace:magnitude>4&&closing<length*.22};
}
export function gestureVelocity(samples,now,scale){
 if(!Number.isFinite(now)||!Number.isFinite(scale)||scale<=0||samples.length<2)return null;
 const points=[];
 // Repeated coordinates on pointer-up must not turn a pause into a fresh move.
 for(const p of samples){
  if(![p.x,p.y,p.t].every(Number.isFinite)||p.t>now+1)continue;
  const previous=points.at(-1);
  if(!previous||p.t>=previous.t&&Math.hypot(p.x-previous.x,p.y-previous.y)>=scale*.002)points.push(p);
 }
 const last=points.at(-1);
 if(points.length<2||now-last.t>95)return null;
 const recent=points.slice(0,-1).filter(p=>last.t-p.t>=8&&last.t-p.t<=138&&
  Math.hypot(last.x-p.x,last.y-p.y)>=scale*.008);
 // Preserve the established long-swipe feel. When only a short flick is
 // available, use its latest qualifying pair and a conservative time floor.
 const long=recent.find(p=>last.t-p.t>=22),from=long??recent.at(-1);
 if(!from)return null;
 const factor=650/(Math.max(long?22:14,last.t-from.t)*scale);
 const vx=(last.x-from.x)*factor,vy=(last.y-from.y)*factor,speed=Math.hypot(vx,vy);
 if(!Number.isFinite(speed)||speed<.16)return null;
 const cap=Math.min(1,MAX_HAND_SPEED/speed);
 return [vx*cap,vy*cap];
}

// dx/dy are pointer displacement from the held ball in SVG/table units.
// In elastic mode release sends the ball in the opposite direction.
export function elasticLaunch(dx,dy,scale){
 if(![dx,dy,scale].every(Number.isFinite)||scale<=0)return null;
 const distance=Math.hypot(dx,dy),pull=distance/scale;
 if(!Number.isFinite(pull)||pull<.012)return null;
 const speed=Math.min(MAX_HAND_SPEED,.16+(pull-.012)*10.5);
 return [-dx/distance*speed,-dy/distance*speed];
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
