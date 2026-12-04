// Optional stationary cue in the planar billiards simulation. Distances are
// SI metres; times are the simulation clock, never wall time.
const finitePoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function setTableCue(world,{tip,rear,activeAt=world.time,removedAt=Infinity,
                                  strikerId=null,tipRadius=.00625,rearRadius=.014}={}){
 if(!finitePoint(tip)||!finitePoint(rear)||!Number.isFinite(activeAt)||activeAt<0||
    !(removedAt===Infinity||Number.isFinite(removedAt)&&removedAt>=0)||
    ![tipRadius,rearRadius].every(r=>Number.isFinite(r)&&r>.001&&r<=.05))return null;
 const dx=rear[0]-tip[0],dy=rear[1]-tip[1],length=Math.hypot(dx,dy);
 if(length<.04||Math.abs(rearRadius-tipRadius)>=length||!Number.isFinite(length))return null;
 const cue={tip:[...tip],rear:[...rear],activeAt,removedAt,strikerId,tipRadius,rearRadius,
            length,ux:dx/length,uy:dy/length,ignored:null};
 world.tableCue=cue;
 return cue;
}
export function removeTableCue(world,at=world.time){
 const cue=world.tableCue;
 if(!cue||!Number.isFinite(at)||at<0)return false;
 cue.removedAt=Math.min(cue.removedAt,at);
 return true;
}
export function tableCueActive(world,at=world.time){
 const cue=world.tableCue;
 return cue&&at>=cue.activeAt-1e-10&&at<cue.removedAt-1e-10?cue:null;
}
function contact(ball,cue){
 const x=ball.x-cue.tip[0],y=ball.y-cue.tip[1],along=x*cue.ux+y*cue.uy;
 const lateral=Math.abs(x*cue.uy-y*cue.ux),dr=(cue.rearRadius-cue.tipRadius)/cue.length;
 // Closest point to the surface of the tapered capsule, including the endcaps.
 const t=clamp(along+lateral*dr/Math.sqrt(1-dr*dr),0,cue.length);
 const cx=cue.tip[0]+cue.ux*t,cy=cue.tip[1]+cue.uy*t,r=cue.tipRadius+t*dr;
 const nx=ball.x-cx,ny=ball.y-cy,d=Math.hypot(nx,ny);
 if(d>1e-10)return {cx,cy,r,d,nx:nx/d,ny:ny/d,t};
 // Degenerate center-line contact: deterministic correction opposed to motion.
 const speed=Math.hypot(ball.vx,ball.vy);
 return {cx,cy,r,d,nx:speed? -ball.vx/speed:cue.uy,ny:speed? -ball.vy/speed:-cue.ux,t};
}

export function prepareTableCue(world,cue){
 if(cue.ignored)return;
 cue.ignored=new Set();
 // A cue may finish its stroke with its 2D projection already inside a ball.
 // Suppress that existing overlap, not subsequent approaches after it clears.
 for(const b of world.balls){
  if(b.potted)continue;
  const q=contact(b,cue);
  if(q.d>world.c.radius+q.r+.00035)continue;
  if(b.id===cue.strikerId||Math.hypot(b.vx,b.vy)<.003||
     b.vx*q.nx+b.vy*q.ny>=0)cue.ignored.add(b.id);
 }
}

export function collideWithTableCue(world,ball,cue,time){
 if(ball.potted)return null;
 const q=contact(ball,cue),radius=world.c.radius+q.r;
 if(cue.ignored?.has(ball.id)){
  if(q.d>radius+.0005)cue.ignored.delete(ball.id);
  return null;
 }
 if(q.d>=radius)return null;
 const {nx,ny}=q,vn=ball.vx*nx+ball.vy*ny,impact=-vn;
 // Robust against numerical penetration and repeated impulses while departing.
 ball.x+=nx*(radius-q.d+1e-8);
 ball.y+=ny*(radius-q.d+1e-8);
 if(impact<=.005)return null;
 const speedBefore=Math.hypot(ball.vx,ball.vy);
 const restitution=.63-.15*clamp((impact-.15)/3,0,1);
 const tangent=.91-.12*clamp(impact/4,0,1);
 const tx=ball.vx-vn*nx,ty=ball.vy-vn*ny;
 ball.vx=tangent*tx+restitution*impact*nx;
 ball.vy=tangent*ty+restitution*impact*ny;
 // All independent energy components contract. No manufactured spin or power.
 ball.rx*=.78;ball.ry*=.78;ball.wz*=.70;
 ball.slideOverride=null;
 const recoil=.001+Math.min(.007,impact*.0025);
 const event={kind:'cueContact',ids:[ball.id],time,x:ball.x,y:ball.y,
  contactX:q.cx+q.r*nx,contactY:q.cy+q.r*ny,
  part:q.t<=1e-8?'tip':q.t>=cue.length-1e-8?'rear':'shaft',
  impact,nx,ny,speedBefore,speedAfter:Math.hypot(ball.vx,ball.vy),
  recoil:{x:-nx*recoil,y:-ny*recoil,duration:.13}};
 if(world.events.length<500)world.events.push(event);
 return event;
}
