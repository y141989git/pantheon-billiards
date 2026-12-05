// RUSSIAN PYRAMID ONLY — SI units. Fixed 1 ms integration; no scripted ball paths.
// Per-ball spheres in the 2D contact model: normal and bounded tangential impulse; slip/roll and axial spin.

// Nominal Russian-pyramid cue, not a measured profile of a particular player.
// The mass range below is an experimental simulator range, not a rulebook.
export const CUE_DEFAULT=Object.freeze({massKg:.700,lengthMm:1550,tipDiameterMm:12.5});
export const CUE_MASS_MIN_KG=.600;
export const CUE_MASS_MAX_KG=.800;
export function normalizeCueMass(massKg){
 return Number.isFinite(massKg)
  ?Math.max(CUE_MASS_MIN_KG,Math.min(CUE_MASS_MAX_KG,massKg))
  :CUE_DEFAULT.massKg;
}
// Short 1D impact: J=(1+e)*mu*v, mu=M*m/(M+m), with cue mass M
// and struck-ball mass m. At equal cue speed and restitution the ratio of
// the two impulses is the ratio of reduced masses. This does not model grip,
// shaft flex, materials or how a player changes the cue speed with weight.
export function cueTransferRatio(cueMassKg,ballMassKg){
 const cue=normalizeCueMass(cueMassKg),ref=CUE_DEFAULT.massKg;
 if(cue===ref||!Number.isFinite(ballMassKg)||ballMassKg<=0)return 1;
 return (cue/(cue+ballMassKg))/(ref/(ref+ballMassKg));
}
export const MODEL=Object.freeze({width:3.5,height:1.75,radius:.034,mass:.281,corner:.072,middle:.082,gravity:9.81,slide:.20,reverseSlideBoost:.30,roll:.018,restitution:.97,railRestitution:.82,ballFriction:.045,railFriction:.20,railSpinAngle:.025,railSpinCurve:.07,jawRestitution:.64,jawFriction:.22,rubberCompression:0,jawDepth:.075,jawFlare:.018,spinDecay:.045,speedScale:1,dt:.001,maxTime:25});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

// Optional stationary cue in the planar billiards simulation. Distances are
// SI metres; times are the simulation clock, never wall time.
const finitePoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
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
function tableCueContact(ball,cue){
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
  const q=tableCueContact(b,cue);
  if(q.d>(b.radius??world.c.radius)+q.r+.00035)continue;
  if(b.id===cue.strikerId||Math.hypot(b.vx,b.vy)<.003||
     b.vx*q.nx+b.vy*q.ny>=0)cue.ignored.add(b.id);
 }
}

export function collideWithTableCue(world,ball,cue,time){
 if(ball.potted)return null;
 const q=tableCueContact(ball,cue),radius=(ball.radius??world.c.radius)+q.r;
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

export const MAX_POWER=4.5;
export const CHARGE_MS=1800;
// One percent of the full scale per 18 ms; independent of keyboard repeat rate.
export function chargedPower(ms){return Number((MAX_POWER*clamp(Math.floor(ms/(CHARGE_MS/100)),0,100)/100).toFixed(2));}

// Trainer's reference: center strike from the near short cushion, along the table,
// one power unit = one center-to-center cushion traverse (3.432 m).
// Inverse calibration of the same integrator at 0.25-unit intervals; interpolate energy.
export const POWER_SPEEDS=Object.freeze([0,0.7394601,1.045623,1.2806746,1.4787531,1.7319407,1.9526238,2.1507215,2.3321166,2.5781524,2.8027542,3.0110749,3.2054476,3.4743648,3.7244368,3.9583502,4.1793749,4.4875945,4.7763274]);
export const referenceDistance=(power,c=MODEL)=>clamp(power,0,MAX_POWER)*((c.width??MODEL.width)-2*(c.radius??MODEL.radius));
export function speedForPower(p,factor=1,c=MODEL){const u=clamp(p,0,MAX_POWER)*4,i=Math.floor(u),j=Math.min(i+1,POWER_SPEEDS.length-1),t=u-i,referenceSpeed=Math.sqrt((1-t)*POWER_SPEEDS[i]**2+t*POWER_SPEEDS[j]**2)*factor;
 // For named sets, equal nominal power means the same delivered cue impulse
 // as the calibrated legacy-scale stroke. Cue/ball transfer itself has not
 // been measured for both sets; this is an explicit comparison convention.
 const mass=c.mass??MODEL.mass;
 const previous=hasCueImpulseReference(c)?(MODEL.mass*referenceSpeed)/mass:referenceSpeed;
 // Only an explicitly non-nominal cue affects the calibrated scale. An
 // observed launch speed or delivered impulse uses its own entry point.
 const transfer=cueTransferRatio(c.cueMass,mass);
 return transfer===1?previous:previous*transfer;
}
const hasCueImpulseReference=c=>c.perBallImpulseReference===true||c.ballSet==='super-pro-67'||c.ballSet==='premier-68';
export function keyboardCut(v,sign,shift=false){return clamp(Math.round((v+sign*(shift?.1:.01))*100)/100,-.99,.99);}
export function snapCut(v){return clamp(Math.round(clamp(v,-.9,.9)*10)/10,-.9,.9);}
export function tipOffset(side,vertical){const d=Math.hypot(side,vertical),k=d>.65?.65/d:1;return [side*k,vertical*k];}
const SPHERE_INERTIA_FACTOR=2/5, SPHERE_ROTATIONAL_MASS_RATIO=1/SPHERE_INERTIA_FACTOR;
// Embedded to keep the deterministic/frozen engine standalone. Other named
// sets (such as training pool balls) come with explicit metres and kilograms.
const namedBallEquipment=Object.freeze({
 'super-pro-67':Object.freeze({radius:.0335,mass:.256}),
 'premier-68':Object.freeze({radius:.034,mass:.280}),
 'legacy-68':Object.freeze({radius:.034,mass:.281})
});
const positiveFinite=(value,fallback)=>Number.isFinite(value)&&value>0?value:fallback;
export function resolveBallEquipment(spec={},params=MODEL){
 const named=Object.hasOwn(namedBallEquipment,spec.ballSet)?namedBallEquipment[spec.ballSet]:null;
 const radius=positiveFinite(spec.radius,named?.radius??positiveFinite(params.radius,MODEL.radius));
 const mass=positiveFinite(spec.mass,named?.mass??positiveFinite(params.mass,MODEL.mass));
 const ballSet=typeof spec.ballSet==='string'?spec.ballSet:params.ballSet;
 return {radius,mass,inertia:SPHERE_INERTIA_FACTOR*mass*radius*radius,...(typeof ballSet==='string'?{ballSet}:{})};
}
export function makeWorld(layout,params={}){
 const c={...MODEL,...params},balls=layout.map(({id,x,y,...profile})=>({id,x,y,...resolveBallEquipment(profile,c),vx:0,vy:0,rx:0,ry:0,wz:0,q:[1,0,0,0],potted:false,distance:0}));
 const mixedBallGeometry=balls.some(b=>b.radius!==c.radius),mixedBallEquipment=mixedBallGeometry||balls.some(b=>b.mass!==c.mass||b.ballSet!==c.ballSet);
 const maxRadius=balls.reduce((max,b)=>Math.max(max,b.radius),c.radius);
 return {c,balls,mixedBallGeometry,mixedBallEquipment,pockets:pocketGeometry(c),railsGeometry:segments(c).map(g=>{
  const [x,y,X,Y]=g.s;return {...g,minX:Math.min(x,X)-maxRadius,maxX:Math.max(x,X)+maxRadius,minY:Math.min(y,Y)-maxRadius,maxY:Math.max(y,Y)+maxRadius};
 }),time:0,contacts:0,rails:0,potted:[],events:[],running:false,termination:null,trails:params.recordTrails?Object.fromEntries(balls.map(b=>[b.id,[{leg:0,points:[[b.x,b.y]]}]])):null,trailSample:0};
}
// Approximate clearance for the cue behind the ball; no 3D jump simulation.
export function accessibleTip(ball,angle,side,vertical,c=MODEL){c={...MODEL,...c};const [h,v]=tipOffset(side,vertical),u=[-Math.cos(angle),-Math.sin(angle)],r=ball.radius??c.radius;let d=Infinity;for(const [x,dir,max] of [[ball.x,u[0],c.width],[ball.y,u[1],c.height]])if(Math.abs(dir)>1e-8)d=Math.min(d,(dir>0?max-r-x:r-x)/dir);const lift=clamp(Number(c.cueElevation)||0,0,45)*Math.PI/180,minimum=-.65+1.07*clamp((.23-Math.max(0,d))/.16,0,1),clearance=Math.max(-.65,minimum-Math.sin(lift)*Math.min(1,Math.max(0,d)/.065)*1.25),y=Math.max(v,clearance),a=Math.sqrt(Math.max(0,.65**2-y*y)),x=clamp(h,-a,a);return {side:x,vertical:y,limited:y>v+1e-8||Math.abs(x-h)>1e-8};}
// Experimental shaft deflection: initial squirt opposite the applied spin; swerve from tilted rotation and cloth friction.
// Coefficient is max degrees at 0.65 radius. Zero preserves the legacy model. The implicit elevation is a calibration hypothesis.
export function cueDeflection(side,params={}){const max=clamp(Number(params.squirtDegrees)||0,0,5);return max===0||side===0?0:-clamp(side/.65,-1,1)*max*Math.PI/180;}
function strikeBall(w,id){
  const ball=w.balls.find(b=>b.id===id&&!b.potted);
  if(!ball)throw Error('Выберите шар');
  return ball;
}
// The four pair-relaxation passes below are sequential. A perfectly touching
// template rack therefore needs the same physical pair order regardless of
// the order the caller serialized the balls. Reconstruct the triangle's
// rows from its geometry; don't sort by id or specialize to a match layout.
// Hand-arranged racks and other shots retain their existing path.
function templateRackContactOrder(balls,striker,c){
  if(balls.length!==16||balls.some(b=>b.potted||b.radius!==c.radius))return null;
  const rack=balls.filter(b=>b!==striker);
  if(rack.length!==15)return null;
  const x=rack.reduce((sum,b)=>sum+b.x,0)/15,y=rack.reduce((sum,b)=>sum+b.y,0)/15;
  const radius=b=>Math.hypot(b.x-x,b.y-y),distance=b=>Math.hypot(b.x-striker.x,b.y-striker.y);
  const reach=Math.max(...rack.map(radius)),tol=1e-5;
  const vertices=rack.filter(b=>reach-radius(b)<=tol);
  if(vertices.length!==3)return null;
  vertices.sort((a,b)=>distance(a)-distance(b)||a.x-b.x||a.y-b.y);
  const apex=vertices[0],angle=Math.atan2(y-apex.y,x-apex.x);
  const slots=triangleTemplate(rack.map(b=>b.id),[apex.x,apex.y],angle,c);
  const available=new Set(rack),ordered=[striker];
  for(const slot of slots){
    const ball=rack.find(b=>available.has(b)&&Math.hypot(b.x-slot.x,b.y-slot.y)<=tol);
    if(!ball)return null;
    available.delete(ball);ordered.push(ball);
  }
  return ordered;
}
function applyStrike(w,b,angle,s,vertical,side,elevation){
  const x=Math.cos(angle),y=Math.sin(angle);
  w.templateRackContacts=templateRackContactOrder(w.balls,b,w.c);
  const tip=w.c.railCueAssist?accessibleTip(b,angle,side,vertical,w.c):null;
  const [h,v]=tip?[tip.side,tip.vertical]:tipOffset(side,vertical);
  const impulse=b.mass*s,k=b.mass*b.radius*b.radius/b.inertia;
  b.slideOverride=null;b.vx=impulse*x/b.mass;b.vy=impulse*y/b.mass;b.rx=b.vx*k*v;b.ry=b.vy*k*v;b.wz=-k*h*s;
  if(elevation>0){
    const lateral=k*h*s*Math.sin(elevation),forward=Math.cos(elevation);
    b.vx*=forward;b.vy*=forward;b.rx=b.rx*forward-y*lateral;b.ry=b.ry*forward+x*lateral;b.wz*=forward;
  }
  const delta=cueDeflection(h,w.c);
  if(delta!==0){
    const cs=Math.cos(delta),sn=Math.sin(delta),vx=b.vx,vy=b.vy;
    b.vx=vx*cs-vy*sn;b.vy=vx*sn+vy*cs;
    const implicit=Math.max(elevation,clamp(Number(w.c.swerveElevation??3.2),0,10)*Math.PI/180);
    const extra=k*h*s*(Math.sin(implicit)-Math.sin(elevation));
    b.rx-=y*extra;b.ry+=x*extra;
  }
  if(w.c.recordSpeed){
    const speed=Math.hypot(b.vx,b.vy);
    w.speedTrace={id:b.id,launch:{time:w.time,speed},points:[{time:w.time,speed,kind:'launch'}],sampleAt:w.time,eventAt:w.events.length};
  }
  w.running=s>0;
  return elevation>0?Math.hypot(b.vx,b.vy):s;
}
function cueElevation(c){return clamp(Number(c.cueElevation)||0,0,45)*Math.PI/180;}
export function strike(w,id,angle,power,vertical=0,side=0){
  const ball=strikeBall(w,id);
  if(![angle,power,vertical,side].every(Number.isFinite))throw Error('Некорректный удар');
  return applyStrike(w,ball,angle,speedForPower(power,w.c.speedScale,{...w.c,mass:ball.mass,ballSet:ball.ballSet,perBallImpulseReference:w.c.perBallImpulseReference===true||ball.radius!==w.c.radius||ball.mass!==w.c.mass}),vertical,side,cueElevation(w.c));
}
// Physical replay uses the measured initial ball speed in the table plane (m/s).
export function strikeAtSpeed(w,id,angle,speed,vertical=0,side=0){
  const ball=strikeBall(w,id),elevation=cueElevation(w.c);
  if(![angle,speed,vertical,side].every(Number.isFinite)||speed<0)throw Error('Некорректный удар');
  return applyStrike(w,ball,angle,speed/Math.cos(elevation),vertical,side,elevation);
}
// Measured cue-to-ball impulse in N·s before its projection onto the table.
// This is a separate input from calibrated power and speed; no cue mass or
// transfer efficiency is assumed. The return value is planar launch speed.
export function strikeAtImpulse(w,id,angle,impulse,vertical=0,side=0){
  const ball=strikeBall(w,id);
  if(![angle,impulse,vertical,side].every(Number.isFinite)||impulse<0)throw Error('Некорректный импульс');
  return applyStrike(w,ball,angle,impulse/ball.mass,vertical,side,cueElevation(w.c));
}
// Surface orientation uses the angular velocity of the simulated sphere, not its screen displacement.
export function rotateSurface(q,v){const [w,x,y,z]=q,[a,b,c]=v,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return [a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];}
function advanceOrientation(b,dt){if(b.rx===0&&b.ry===0&&b.wz===0)return;const wx=-b.ry/b.radius,wy=b.rx/b.radius,wz=b.wz/b.radius,[w,x,y,z]=b.q,d=.5*dt;const q=[w-d*(wx*x+wy*y+wz*z),x+d*(wx*w+wy*z-wz*y),y+d*(wy*w+wz*x-wx*z),z+d*(wz*w+wx*y-wy*x)],n=Math.hypot(...q);b.q=q.map(v=>v/n);}
// Signed offset in ball diameters; 0 full, +/-0.5 half, +/-1 grazing.
export function cutAim(from,to,r,offset,targetRadius=r){const dx=to[0]-from[0],dy=to[1]-from[1],d=Math.hypot(dx,dy),D=r+targetRadius;if(d<D-1e-8)throw Error('Шары перекрываются');
const b=clamp(offset,-.995,.995),base=Math.atan2(dy,dx),delta=Math.asin(clamp(D*b/d,-1,1)),angle=base+delta,along=d*Math.cos(delta)-D*Math.sqrt(1-b*b);return {angle,overlap:1-Math.abs(b),ghost:[from[0]+Math.cos(angle)*along,from[1]+Math.sin(angle)*along],cutAngle:Math.asin(Math.abs(b))*180/Math.PI};}
// rx, ry and wz are surface speeds R·omega. For solid spheres Coulomb
// contact acceleration and rim-speed decay do not need an extra size factor.
function friction(b,c,dt){b.wz=Math.sign(b.wz)*Math.max(0,Math.abs(b.wz)-c.spinDecay*c.gravity*dt);const sx=b.vx-b.rx,sy=b.vy-b.ry,s=Math.hypot(sx,sy);if(s>1e-5){const k=b.mass*b.radius*b.radius/b.inertia,reverseRatio=clamp(-(b.vx*b.rx+b.vy*b.ry)/(b.vx*b.vx+b.vy*b.vy+1e-12),0,1),mu=(b.slideOverride??c.slide)*(1+Math.max(0,Number(c.reverseSlideBoost)||0)*reverseRatio),dv=Math.min(mu*c.gravity*dt,s/(1+k)),x=dv*sx/s,y=dv*sy/s;b.vx-=x;b.vy-=y;b.rx+=k*x;b.ry+=k*y;}else{b.slideOverride=null;const v=Math.hypot(b.vx,b.vy);if(v<=c.roll*c.gravity*dt){b.vx=b.vy=b.rx=b.ry=0;}else{const k=1-c.roll*c.gravity*dt/v;b.vx*=k;b.vy*=k;b.rx=b.vx;b.ry=b.vy;}}}
// SI impulse, plane-constrained translation and two-component tangential friction.
export function ballEnergy(b,c=MODEL){const r=b.radius??c.radius;return .5*b.mass*(b.vx*b.vx+b.vy*b.vy)+.5*b.inertia*(b.rx*b.rx+b.ry*b.ry+b.wz*b.wz)/(r*r);}
export function slipState(b){return Math.hypot(b.vx-b.rx,b.vy-b.ry);}
function ballMotion({vx,vy,rx,ry,wz}){return {vx,vy,rx,ry,wz};}
function collide(a,b,w,D){const c=w.c,dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>=D||Math.abs(dy)>=D)return;const d=Math.hypot(dx,dy);if(d>=D)return;const nx=d>1e-10?dx/d:1,ny=d>1e-10?dy/d:0,ia=1/a.mass,ib=1/b.mass,inv=ia+ib,pen=(D-d+1e-8)/inv;a.x-=nx*pen*ia;a.y-=ny*pen*ia;b.x+=nx*pen*ib;b.y+=ny*pen*ib;const rel=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rel>=0)return;
const tx=-ny,ty=nx,preEnergy=ballEnergy(a,c)+ballEnergy(b,c),before=Object.fromEntries([a,b].map(q=>[q.id,ballMotion(q)])),j=-(1+c.restitution)*rel/inv,ka=a.radius*a.radius/a.inertia,kb=b.radius*b.radius/b.inertia;
const slipT=(b.vx-a.vx)*tx+(b.vy-a.vy)*ty-a.wz-b.wz,slipZ=(a.rx+b.rx)*nx+(a.ry+b.ry)*ny;
let jt=-slipT/(inv+ka+kb),jz=-slipZ/(ka+kb);const limit=c.ballFriction*j,mag=Math.hypot(jt,jz);if(mag>limit&&mag>0){jt*=limit/mag;jz*=limit/mag;}
const ix=j*nx+jt*tx,iy=j*ny+jt*ty;a.vx-=ix*ia;a.vy-=iy*ia;b.vx+=ix*ib;b.vy+=iy*ib;a.wz-=ka*jt;b.wz-=kb*jt;a.rx+=ka*jz*nx;a.ry+=ka*jz*ny;b.rx+=kb*jz*nx;b.ry+=kb*jz*ny;a.slideOverride=b.slideOverride=null;
w.contacts++;if(w.trails)for(const q of [a,b])w.trails[q.id].at(-1).points.push([q.x,q.y]);if(w.events.length<500)w.events.push({kind:'ball',time:w.time,ids:[a.id,b.id],x:(a.x+b.x)/2+nx*(a.radius-b.radius)*.5,y:(a.y+b.y)/2+ny*(a.radius-b.radius)*.5,impact:-rel,impulse:j,normal:[nx,ny],centers:{[a.id]:[a.x,a.y],[b.id]:[b.x,b.y]},before,after:Object.fromEntries([a,b].map(q=>[q.id,ballMotion(q)])),energyBefore:preEnergy,energyAfter:ballEnergy(a,c)+ballEnergy(b,c)});}
// Each pocket is a throat plane with two flared jaws and a capture plane.
// Units are meters. This is a planar approximation, not a 3D drop simulation.
// Embedded to keep the deterministic physics core standalone for frozen fixtures.
export const roundedPocketJaw=(()=>{
// Planar, worn-pocket fillet in SI metres. This is a geometric simulator
// preset, not a measurement of damage to a particular table.
const TAU=2*Math.PI;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const add=(q,v,n)=>[q[0]+v[0]*n,q[1]+v[1]*n];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const unit=(x,y)=>{const d=Math.hypot(x,y);return [x/d,y/d];};

// Points run from the field's straight cushion into the aperture. The
// transverse extremum is included explicitly, so the two actual convex lip
// noses (not their virtual sharp intersections) preserve the selected width.
return function roundedPocketJaw(p,sign,c){
 if(sign!==-1&&sign!==1)return null;
 const radius=Number(c.jawRound);
 if(!Number.isFinite(radius)||radius<=0)return null;
 const across=[sign*p.tx,sign*p.ty], nominal=add([p.x,p.y],across,p.m);
 const [x,y]=nominal,mid=p.id==='TM'||p.id==='BM';
 const rail=mid?across:Math.min(Math.abs(y),Math.abs(y-c.height))<1e-8?[x<c.width/2?1:-1,0]:[0,y<c.height/2?1:-1];
 const backVector=[p.depth*p.nx+p.flare*across[0],p.depth*p.ny+p.flare*across[1]],jaw=unit(...backVector);
 const half=Math.acos(Math.max(-1,Math.min(1,dot(rail,jaw))))/2;
 const bisector=unit(rail[0]+jaw[0],rail[1]+jaw[1]);
 const centerOffset=add([0,0],bisector,radius/Math.sin(half));
 const trim=radius/Math.tan(half);
 const shift=(radius-dot(centerOffset,across))/dot(rail,across);
 const apex=add(nominal,rail,shift),center=add(apex,centerOffset,1);
 const railTangent=add(apex,rail,trim),jawTangent=add(apex,jaw,trim);
 const rear=add(apex,backVector,1),tip=add(center,across,-radius);
 const a=Math.atan2(railTangent[1]-center[1],railTangent[0]-center[0]);
 const b=Math.atan2(jawTangent[1]-center[1],jawTangent[0]-center[0]);
 const turn=wrap(b-a),tipAngle=Math.atan2(-across[1],-across[0]);
 let tipFrac=wrap(tipAngle-a)/turn;
 if(tipFrac<0)tipFrac+=TAU/Math.abs(turn);
 const steps=Math.max(2,Math.ceil(Math.abs(turn)/(Math.PI/12)));
 const fractions=Array.from({length:steps-1},(_,i)=>(i+1)/steps).filter(t=>Math.abs(t-tipFrac)>1e-9);
 if(tipFrac>0&&tipFrac<1)fractions.push(tipFrac);
 const curve=fractions.sort((p,q)=>p-q).map(t=>t===tipFrac?tip:add(center,[Math.cos(a+t*turn),Math.sin(a+t*turn)],radius));
 const points=[railTangent,...curve,jawTangent,rear];
 return {nominal,tip,railTangent,jawTangent,rear,points,radius};
};
})();
const POCKET_SUPPORT_DEPTH=.012;
export function pocketGeometry(c=MODEL){const W=c.width,H=c.height,a=c.corner/Math.SQRT2,k=Math.SQRT1_2;return [
{id:'TL',x:a/2,y:a/2,nx:-k,ny:-k,tx:k,ty:-k,m:c.corner/2},
{id:'TR',x:W-a/2,y:a/2,nx:k,ny:-k,tx:k,ty:k,m:c.corner/2},
{id:'BL',x:a/2,y:H-a/2,nx:-k,ny:k,tx:-k,ty:-k,m:c.corner/2},
{id:'BR',x:W-a/2,y:H-a/2,nx:k,ny:k,tx:-k,ty:k,m:c.corner/2},
{id:'TM',x:W/2,y:0,nx:0,ny:-1,tx:1,ty:0,m:c.middle/2},
{id:'BM',x:W/2,y:H,nx:0,ny:1,tx:-1,ty:0,m:c.middle/2}
].map(p=>({...p,depth:c.jawDepth,flare:c.jawFlare,supportDepth:POCKET_SUPPORT_DEPTH}));}
function segments(c){const W=c.width,H=c.height,a=c.corner/Math.SQRT2,m=c.middle/2,C=W/2,rails=[[a,0,C-m,0],[C+m,0,W-a,0],[a,H,C-m,H],[C+m,H,W-a,H],[0,a,0,H-a],[W,a,W,H-a]].map(s=>({s,kind:'rail'}));if(c.pocketProfile==='worn'&&Number.isFinite(c.jawRound)&&c.jawRound>0){
 const jaws=[];
 for(const p of pocketGeometry(c))for(const sign of [-1,1]){
  const lip=roundedPocketJaw(p,sign,c),{nominal,railTangent,points}=lip;
  for(const rail of rails)for(const i of [0,2])if(Math.hypot(rail.s[i]-nominal[0],rail.s[i+1]-nominal[1])<1e-8){
   rail.s[i]=railTangent[0];rail.s[i+1]=railTangent[1];
  }
  for(let i=1;i<points.length;i++)jaws.push({kind:'jaw',pocket:p.id,s:[...points[i-1],...points[i]]});
 }
 return rails.concat(jaws);
}for(const p of pocketGeometry(c))for(const sign of [-1,1])rails.push({kind:'jaw',pocket:p.id,s:[p.x+sign*p.m*p.tx,p.y+sign*p.m*p.ty,p.x+p.depth*p.nx+sign*(p.m+p.flare)*p.tx,p.y+p.depth*p.ny+sign*(p.m+p.flare)*p.ty]});return rails;}
function cushionCalibrationWeight(speed,angle,relativeSlip){
  const headOn=clamp((14-angle*180/Math.PI)/5,0,1);
  const measuredSpeed=Math.min(clamp((speed-.35)/.25,0,1),clamp((1.65-speed)/.25,0,1));
  return headOn*measuredSpeed*clamp((.12-relativeSlip)/.06,0,1);
}
// Empirical planar cushion response. rx,ry are R*omega projected into rolling velocity.
// Angles are measured from the inward normal (0 = head-on). The longitudinal
// spin ratio is 1 for natural roll, 0 for stun, negative for draw.
// Calibrate coefficients on the physical table; no claim of full 3D Mathavan model.
export function cushionResponse(b,nx,ny,c=MODEL){const tx=-ny,ty=nx,vi=Math.hypot(b.vx,b.vy),vn=b.vx*nx+b.vy*ny,vt=b.vx*tx+b.vy*ty;
if(vn>=0||vi<1e-10)return null;
const spin=clamp((b.rx*b.vx+b.ry*b.vy)/(vi*vi),-1.6,1.6),theta=Math.atan2(Math.abs(vt),-vn),sideSign=Math.sign(vt),shape=Math.sin(2*theta);
// The match data covers nearly head-on, slowly rolling arrivals. Fade to the
// general cushion response as angle, speed or unobserved slip/english increase.
const retention=clamp(Number(c.railRollRetention)||0,0,1);
const observed=retention?cushionCalibrationWeight(vi,theta,(slipState(b)+Math.abs(b.wz))/vi):0;
const bias=clamp(Number(c.railRestitutionBias)||0,-.07,.08),e=clamp(c.railRestitution+bias*observed,.1,.95);
// Fit effective sliding only immediately after an eligible cushion contact.
// This does not change open-table friction or imply measured spin.
const transientSlide=Number(c.railTransientSlide);
const slideOverride=observed>0&&Number.isFinite(transientSlide)?c.slide+(clamp(transientSlide,.12,.30)-c.slide)*observed:null;
// Symmetric mirror angle for stun, small relative correction for follow/draw.
const outTheta=clamp(theta*(1+c.railSpinAngle*spin*shape),0,Math.PI/2-.0001),speed=e*vi;
let an=speed*Math.cos(outTheta),at=sideSign*speed*Math.sin(outTheta);
// Tangential relative surface velocity at the cushion is vt - R*omega_z.
const j=-(1+e)*vn,contactSlip=vt-b.wz,sideImpulse=clamp(-contactSlip/(1+SPHERE_ROTATIONAL_MASS_RATIO),-c.railFriction*j,c.railFriction*j),english=Math.abs(vt)<1e-8?'direct':b.wz*vt<0?'reverse':Math.abs(b.wz)>Math.abs(vt)+.015?'running':Math.abs(b.wz-vt)<.015?'gearing':'under-gearing';
at+=sideImpulse;
let wz=b.wz-SPHERE_ROTATIONAL_MASS_RATIO*sideImpulse;
const rn=b.rx*nx+b.ry*ny,rt=b.rx*tx+b.ry*ty;
let outRn=-e*rn,outRt=e*rt;
if(observed>0)outRn+=(rn-outRn)*retention*observed;
// Preserve the incoming rotation state and add small transverse slip;
// cloth friction then resolves it over time, creating the post-cushion curve.
const vOut=Math.hypot(an,at),curve=c.railSpinCurve*spin*shape*vOut;
if(vOut>1e-10&&sideSign){outRn-=curve*Math.abs(at)/vOut;outRt+=curve*sideSign*an/vOut;}
const kineticBefore=vi*vi+SPHERE_INERTIA_FACTOR*(b.rx*b.rx+b.ry*b.ry+b.wz*b.wz),kineticAfter=an*an+at*at+SPHERE_INERTIA_FACTOR*(outRn*outRn+outRt*outRt+wz*wz);
// Running spin may transfer stored rotational energy to translation.
const energyCap=Math.min(1,Math.sqrt(.98*kineticBefore/Math.max(1e-10,kineticAfter)));
an*=energyCap;at*=energyCap;outRn*=energyCap;outRt*=energyCap;wz*=energyCap;
// Preserve straight-shot reference while damping oblique and hard contacts.
const running=english==='running',obliqueLoss=.105*shape,hardLoss=.075*clamp((-vn-1.5)/2.5,0,1)*shape,maxSpeed=vi*clamp(e+(running?.035:0)-obliqueLoss-hardLoss,.1,.95),speedCap=Math.min(1,maxSpeed/Math.max(1e-10,Math.hypot(an,at)));
an*=speedCap;at*=speedCap;
// Prevent artificial post-impact acceleration from horizontal spin; side spin survives.
const rim=Math.hypot(outRn,outRt),outSpeed=Math.hypot(an,at);if(rim>outSpeed){const k=outSpeed/rim;outRn*=k;outRt*=k;}
return {vx:an*nx+at*tx,vy:an*ny+at*ty,rx:outRn*nx+outRt*tx,ry:outRn*ny+outRt*ty,wz,slideOverride,spin,english,contactSlip,sideImpulse,sideBefore:b.wz,tangentBefore:vt,tangentAfter:at,reversed:vt*at<0,inAngle:theta*180/Math.PI,outAngle:Math.atan2(Math.abs(at),an)*180/Math.PI};}
// Experimental effective contact surface: bounded penetration at incoming normal speed. Not a 3D rubber spring model.
export function rubberIndentation(normalSpeed,max=0){return clamp(Number.isFinite(max)?max:0,0,.003)*clamp(Math.max(0,normalSpeed)/2,0,1);}
// Pocket tips are rounded ends of the same rubber, not straight rail faces. Effective compliance is experimental.
export function jawIndentation(normalSpeed,max=0){const base=rubberIndentation(normalSpeed,max);return max>0?Math.min(.005,base+.003*clamp((normalSpeed-.35)/1.65,0,1)):0;}

export const POCKET_INTERIORS_EXPERIMENTAL='planar-interior-v1';
const hasPocketInteriors=c=>c.pocketInterior===POCKET_INTERIORS_EXPERIMENTAL;
const pocketDepth=(p,x,y)=>(x-p.x)*p.nx+(y-p.y)*p.ny;
const pocketSide=(p,x,y)=>(x-p.x)*p.tx+(y-p.y)*p.ty;
const pocketPoint=(p,depth,side)=>[p.x+p.nx*depth+p.tx*side,p.y+p.ny*depth+p.ty*side];
// A shallow shot that rattles between strict corner lips still has shelf
// support near the throat. This is a planar approximation, not a measured
// take/reject threshold. Clean entries continue to use the ordinary rule.
const strictCorner=(c,p)=>c.pocketProfile==='strict'&&p.id[1]!=='M';
const SOFT_POCKET_FORWARD=.55; // existing transition into speed-dependent overflight
function noteStrictJawPass(b,p,jawX,jawY){
 const side=pocketSide(p,jawX,jawY)<0?1:2,saved=b.strictJawPass;
 if(saved?.pocket===p.id){saved.sides|=side;return;}
 const forward=b.vx*p.nx+b.vy*p.ny,tangent=b.vx*p.tx+b.vy*p.ty;
 b.strictJawPass={pocket:p.id,sides:side,
  shallow:forward>0&&Math.abs(tangent)*p.depth>forward*p.m};
}
const strictRattle=(b,p)=>b.strictJawPass?.pocket===p.id&&b.strictJawPass.shallow&&b.strictJawPass.sides===3;
const pocketFallFloor=(b,p)=>strictRattle(b,p)?Math.min(p.depth-b.radius,p.supportDepth+b.radius/2):p.supportDepth;
export function pocketInteriorSurfaces(p){
 const k=p.flare/p.depth,L=Math.hypot(1,k);
 const side=sign=>({surface:sign<0?'inside-left':'inside-right',
  start:pocketPoint(p,p.supportDepth,sign*(p.m+k*p.supportDepth)),
  end:pocketPoint(p,p.depth,sign*(p.m+p.flare)),
  normal:[(p.nx*k-sign*p.tx)/L,(p.ny*k-sign*p.ty)/L]});
 return [side(-1),side(1),{surface:'back',start:pocketPoint(p,p.depth,-(p.m+p.flare)),
  end:pocketPoint(p,p.depth,p.m+p.flare),normal:[-p.nx,-p.ny]}];
}
const axialRPM=(wz,r)=>wz/r*60/(2*Math.PI);
// Passage telemetry belongs to the ball so a replay checkpoint can clone it.
// The experiment records the full passage. The ordinary model tracks its
// mouth speed silently and does not emit extra events.
function pocketPassage(b,p){
 if(b.pocketPassage?.pocket!==p.id)b.pocketPassage={pocket:p.id,contacts:[],contactCount:0,hadJawContact:false,hadBackContact:false};
 return b.pocketPassage;
}
function notePocketContact(b,p,e){
 const pass=pocketPassage(b,p);
 pass.contactCount++;
 if(e.kind==='jaw')pass.hadJawContact=true;
 if(e.kind==='pocket-wall'&&e.surface==='back')pass.hadBackContact=true;
 if(pass.contacts.length<24)pass.contacts.push({kind:e.kind,surface:e.surface,time:e.time});
}
function trackPocketOverflight(b,w,p,previous){
 const now=[b.x,b.y],depth=pocketDepth(p,...now),d0=pocketDepth(p,...previous);
 const pass=pocketPassage(b,p);
 if(depth < -1e-8){
  // If the disk crossed the opening already and then returns over it, do not
  // count the excursion as a successful passage on a later approach.
  if(pass.entry)delete b.pocketPassage;
  return;
 }
 if(!pass.entry&&d0<=0&&depth>d0&&b.vx*p.nx+b.vy*p.ny>0){
  const u=-d0/(depth-d0),x=previous[0]+u*(b.x-previous[0]),y=previous[1]+u*(b.y-previous[1]);
  const offset=pocketSide(p,x,y);
  if(Math.abs(offset)<=p.m){
   const speed=Math.hypot(b.vx,b.vy),angle=Math.atan2(b.vx*p.tx+b.vy*p.ty,b.vx*p.nx+b.vy*p.ny)*180/Math.PI;
   pass.entry={time:w.time,point:[x,y],speed};
   pass.at=pass.entry.point;pass.distanceM=0;
   // Position is linearly interpolated to the opening; time uses the
   // integrator's event clock (the beginning of that substep).
   if(w.events.length<500)w.events.push({kind:'pocket-entry',pocket:p.id,ids:[b.id],time:w.time,
    x,y,entryDepth:0,entryOffset:offset,entrySpeed:speed,entryAngle:angle,before:{[b.id]:ballMotion(b)}});
  }
 }
 if(!pass.entry)return;
 pass.distanceM+=Math.hypot(now[0]-pass.at[0],now[1]-pass.at[1]);pass.at=now;
}
function pocketOverflight(b,w,p,endSpeed){
 const pass=b.pocketPassage;
 // Do not guess the span for a replay or synthetic shot that starts inside
 // the opening and never actually crosses the mouth plane in this world.
 if(pass?.pocket!==p.id)return {};
 const {entry,at,distanceM,hadJawContact,hadBackContact,contacts,contactCount}=pass;
 delete b.pocketPassage;
 if(!entry)return {};
 return {overflight:{startTime:entry.time,endTime:w.time,duration:w.time-entry.time,
  distanceM,start:entry.point,end:at,startSpeed:entry.speed,endSpeed,hadJawContact,hadBackContact,contacts,contactCount}};
}
const isMouthCrossing=e=>e.kind==='pocket-entry';

function jawSurface(p,x,y){
 const side=pocketSide(p,x,y)<0?'left':'right';
 return (pocketDepth(p,x,y)>=p.supportDepth?'inside-':'jaw-')+side;
}
// The same plane-constrained impulse and dissipation used for the cushion
// tips. This is an equipment-profile approximation, not a measured bowl.
function applyJawImpulse(b,c,a,z,v,before){
 b.slideOverride=null;
 const energyBefore=ballEnergy(b,c),rest=c.jawRestitution*(1-.12*clamp((-v-1)/3,0,1)),j=-(1+rest)*v,tx=-z,ty=a,slip=b.vx*tx+b.vy*ty-b.wz,jt=clamp(-slip/(1+SPHERE_ROTATIONAL_MASS_RATIO),-c.jawFriction*j,c.jawFriction*j);
 b.vx+=j*a+jt*tx;b.vy+=j*z+jt*ty;b.wz-=SPHERE_ROTATIONAL_MASS_RATIO*jt;
 const vn=b.rx*a+b.ry*z;b.rx-=(1+rest)*vn*a;b.ry-=(1+rest)*vn*z;
 const cap=Math.min(1,Math.sqrt(.96*energyBefore/Math.max(1e-12,ballEnergy(b,c))),.90*before/Math.max(1e-12,Math.hypot(b.vx,b.vy)));
 for(const key of ['vx','vy','rx','ry','wz'])b[key]*=cap;
 const rim=Math.hypot(b.rx,b.ry),speed=Math.hypot(b.vx,b.vy);
 if(rim>speed){b.rx*=speed/rim;b.ry*=speed/rim;}
}
function wallTelemetry(p,x,y,b,before,after,a,z,surface=jawSurface(p,x,y)){
 const dx=after.vx-before.vx,dy=after.vy-before.vy;
 return {surface,contactPoint:[x,y],wallDepth:pocketDepth(p,x,y),wallOffset:pocketSide(p,x,y),
  ballRadius:b.radius,axialRPMBefore:axialRPM(before.wz,b.radius),axialRPMAfter:axialRPM(after.wz,b.radius),
  normalImpulseNs:b.mass*(dx*a+dy*z),tangentialImpulseNs:b.mass*(dy*a-dx*z)};
}
// In the cavity, resolve solid side planes explicitly using disk-to-plane
// distance. The adjacent visible jaws are still resolved by rail(). Both use
// the same flared surfaces, inward normals and per-ball collision radii.
function interiorSideWalls(b,w,p){
 const c=w.c,k=p.flare/p.depth,L=Math.hypot(1,k),r=b.radius;
 for(const sign of [-1,1]){
  const d=pocketDepth(p,b.x,b.y),t=pocketSide(p,b.x,b.y);
  const a=(p.nx*k-sign*p.tx)/L,z=(p.ny*k-sign*p.ty)/L;
  const h=(p.m+k*d-sign*t)/L,contactDepth=d-h*k/L;
  // Do not extend the two finite inner surfaces beyond the joining planes.
  if(contactDepth<p.supportDepth||contactDepth>p.depth||h<-r)continue;
  const v=b.vx*a+b.vy*z,compression=jawIndentation(-v,c.rubberCompression),cr=r-compression;
  if(h>=cr||c.rubberCompression>0&&v>=0&&Math.hypot(b.vx,b.vy)>.002)continue;
  b.x+=a*(cr-h+1e-8);b.y+=z*(cr-h+1e-8);
  if(v>=0)continue;
  const point=[b.x-a*cr,b.y-z*cr],before=ballMotion(b),speedBefore=Math.hypot(b.vx,b.vy),vt=b.vx*(-z)+b.vy*a;
  applyJawImpulse(b,c,a,z,v,speedBefore);w.rails++;
  const after=ballMotion(b),speedAfter=Math.hypot(b.vx,b.vy),tangentAfter=b.vx*(-z)+b.vy*a;
  if(w.trails){const list=w.trails[b.id],pt=[b.x,b.y];list.at(-1).points.push(pt);list.push({leg:list.length,points:[pt.slice()]});}
  const event={kind:'jaw',time:w.time,ids:[b.id],x:b.x,y:b.y,pocket:p.id,
   ...wallTelemetry(p,...point,b,before,after,a,z,sign<0?'inside-left':'inside-right'),
   impact:-v,nx:a,ny:z,speedBefore,speedAfter,before:{[b.id]:before},after:{[b.id]:after},
   sideBefore:before.wz,sideAfter:after.wz,tangentBefore:vt,tangentAfter,reversed:vt*tangentAfter<0,
   inAngle:Math.atan2(Math.abs(vt),-v)*180/Math.PI,outAngle:Math.atan2(Math.abs(tangentAfter),b.vx*a+b.vy*z)*180/Math.PI,
   compression,contactSlip:vt-before.wz};
  notePocketContact(b,p,event);if(w.events.length<500)w.events.push(event);
 }
}

function rail(b,w){const c=w.c,r=b.radius;for(const {s:[x,y,X,Y],kind:segmentKind,pocket:segmentPocket,minX,maxX,minY,maxY} of w.railsGeometry){if(b.x<minX||b.x>maxX||b.y<minY||b.y>maxY)continue;const dx=X-x,dy=Y-y,u=clamp(((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy),0,1),qx=x+u*dx,qy=y+u*dy,nx=b.x-qx,ny=b.y-qy,d=Math.hypot(nx,ny);if(d>=r||d<1e-10)continue;const tip=segmentKind==='rail'&&(u<=1e-8||u>=1-1e-8),kind=tip?'jaw':segmentKind,pocket=tip?w.pockets.reduce((best,p)=>Math.hypot(p.x-qx,p.y-qy)<Math.hypot(best.x-qx,best.y-qy)?p:best).id:segmentPocket,well=kind==='jaw'&&hasPocketInteriors(c)?w.pockets.find(p=>p.id===pocket):null;
 if(well&&segmentKind==='jaw'&&pocketDepth(well,b.x,b.y)>=well.supportDepth&&pocketDepth(well,qx,qy)>=well.supportDepth)continue;
const a=nx/d,z=ny/d,v=b.vx*a+b.vy*z,compression=kind==='jaw'?jawIndentation(-v,c.rubberCompression):rubberIndentation(-v,c.rubberCompression),contactRadius=r-compression;if(c.rubberCompression>0&&v>=0&&Math.hypot(b.vx,b.vy)>.002)continue;if(d>=contactRadius)continue;b.x+=a*(contactRadius-d+1e-8);b.y+=z*(contactRadius-d+1e-8);if(v<0){if(kind==='jaw'&&c.pocketProfile==='strict'){const p=well??w.pockets.find(p=>p.id===pocket);if(p&&strictCorner(c,p))noteStrictJawPass(b,p,qx,qy);}const beforeMotion=w.events.length<500?ballMotion(b):null;const before=Math.hypot(b.vx,b.vy),sideBefore=b.wz,vt=b.vx*(-z)+b.vy*a;let response=null;if(kind==='rail'){response=cushionResponse(b,a,z,c);if(response){for(const k of ['vx','vy','rx','ry','wz','slideOverride'])b[k]=response[k];}}else applyJawImpulse(b,c,a,z,v,before);w.rails++;if(w.trails){const list=w.trails[b.id],pt=[b.x,b.y];list.at(-1).points.push(pt);list.push({leg:list.length,points:[pt.slice()]});}if(w.events.length>=500&&well)notePocketContact(b,well,{kind,surface:jawSurface(well,qx,qy),time:w.time});if(w.events.length<500){const event={kind,time:w.time,ids:[b.id],x:b.x,y:b.y,pocket,...(well?wallTelemetry(well,qx,qy,b,beforeMotion,b,a,z):{}),impact:-v,speedBefore:before,speedAfter:Math.hypot(b.vx,b.vy),before:{[b.id]:beforeMotion},after:{[b.id]:ballMotion(b)},sideAfter:b.wz,nx:a,ny:z,spin:response?.spin,english:response?.english,sideBefore:response?.sideBefore??sideBefore,tangentBefore:response?.tangentBefore??vt,tangentAfter:response?.tangentAfter??(b.vx*(-z)+b.vy*a),reversed:response?.reversed??(vt*(b.vx*(-z)+b.vy*a)<0),inAngle:response?.inAngle??Math.atan2(Math.abs(vt),-v)*180/Math.PI,outAngle:response?.outAngle??Math.atan2(Math.abs(b.vx*(-z)+b.vy*a),b.vx*a+b.vy*z)*180/Math.PI,compression,contactSlip:response?.contactSlip??(vt-sideBefore)};if(well)notePocketContact(b,well,event);w.events.push(event);}}}}

function resolvePocketRearWall(b,w,p,t,forward,speedBefore,before=ballMotion(b)){
 const {x,y}=b,c=w.c,a=-p.nx,z=-p.ny,vt=b.vx*(-z)+b.vy*a;
 applyJawImpulse(b,c,a,z,-forward,speedBefore);
 const after=ballMotion(b),speedAfter=Math.hypot(b.vx,b.vy);
 const tangentAfter=b.vx*(-z)+b.vy*a,[wx,wy]=pocketPoint(p,p.depth,t);
 const wall={kind:'pocket-wall',time:w.time,ids:[b.id],x,y,pocket:p.id,
  ...wallTelemetry(p,wx,wy,b,before,after,a,z,'back'),
  impact:forward,nx:a,ny:z,speedBefore,speedAfter,
  before:{[b.id]:before},after:{[b.id]:after},
  sideBefore:before.wz,sideAfter:after.wz,tangentBefore:vt,tangentAfter,reversed:vt*tangentAfter<0,
  inAngle:Math.atan2(Math.abs(vt),forward)*180/Math.PI,outAngle:Math.atan2(Math.abs(tangentAfter),b.vx*a+b.vy*z)*180/Math.PI,
  compression:0,contactSlip:vt-before.wz};
 if(hasPocketInteriors(c))notePocketContact(b,p,wall);
 w.events.push(wall);
 if(w.trails)w.trails[b.id].at(-1).points.push([x,y]);
}
function holdStrictRattle(b,w,p,d,t,forward,speed){
 if(!strictRattle(b,p)||forward>=SOFT_POCKET_FORWARD)return false;
 const back=p.depth-b.radius;
 if(d>=back&&forward>0){
  [b.x,b.y]=pocketPoint(p,back-1e-8,t);
  resolvePocketRearWall(b,w,p,t,forward,speed);
 }
 return true;
}
function approachPocketInterior(b,w,p,previous){
 const c=w.c,r=b.radius,backDepth=p.depth-r,k=p.flare/p.depth,L=Math.hypot(1,k);
 interiorSideWalls(b,w,p);
 const d=pocketDepth(p,b.x,b.y),t=pocketSide(p,b.x,b.y);
 const width=p.m+p.flare*clamp(d/p.depth,0,1);
 const forward=b.vx*p.nx+b.vy*p.ny,tangent=b.vx*p.tx+b.vy*p.ty,entrySpeed=Math.hypot(b.vx,b.vy);
 const hard=forward>=1.45&&entrySpeed>=1.8;
 const fallDepth=hard?backDepth:Math.max(pocketFallFloor(b,p),p.supportDepth+(backDepth-p.supportDepth)*clamp((forward-SOFT_POCKET_FORWARD)/.90,0,.93));
 // The narrowed apparent gap is the distance-to-line of each sloping wall,
 // rather than subtracting the disk radius horizontally from the width.
 const clear=width-Math.abs(t)>=r*L-1e-7;
 if(d<p.supportDepth||d>p.depth+r||!clear||holdStrictRattle(b,w,p,d,t,forward,entrySpeed)||d<fallDepth||forward < -1e-8){
  trackPocketOverflight(b,w,p,previous);
  return false;
 }
 const iron=hard&&d>=backDepth;
 // Resolve the center on the first reached falling plane, not beyond it
 // because of the finite step. If a side hit lowered the threshold mid-step,
 // do not move the ball backward beyond its preceding position.
 const captureDepth=iron?backDepth:Math.min(d,backDepth,Math.max(fallDepth,pocketDepth(p,...previous)));
 const before=ballMotion(b),entryAngle=Math.atan2(tangent,forward)*180/Math.PI;
 [b.x,b.y]=pocketPoint(p,captureDepth,t);
 trackPocketOverflight(b,w,p,previous);
 if(iron)resolvePocketRearWall(b,w,p,t,forward,entrySpeed,before);
 const captureMotion=ballMotion(b);
 delete b.strictJawPass;b.potted=true;b.vx=b.vy=b.rx=b.ry=b.wz=0;w.potted.push(b.id);
 w.events.push({kind:'pocket',pocket:p.id,time:w.time,ids:[b.id],x:b.x,y:b.y,
  entrySpeed,entryAngle,entrySpin:before.wz,before:{[b.id]:captureMotion},entryOffset:t,iron,captureDepth,
  backWallDepth:iron?backDepth:null,...pocketOverflight(b,w,p,Math.hypot(captureMotion.vx,captureMotion.vy))});
 return true;
}
// Standard model: record an actual inward crossing before rail correction
// can push the center over the plane. Report it only if that passage drops.
function trackStandardMouth(b,p,d,x0,y0,x1,y1,vx,vy){
 if(d < -1e-8){if(b.standardMouth?.pocket===p.id)delete b.standardMouth;return;}
 if(b.standardMouth?.pocket===p.id)return;
 const start=pocketDepth(p,x0,y0),end=pocketDepth(p,x1,y1);
 if(start>0||end<0||end<=start||vx*p.nx+vy*p.ny<=0)return;
 const f=-start/(end-start),x=x0+f*(x1-x0),y=y0+f*(y1-y0);
 if(Math.abs(pocketSide(p,x,y))<=p.m)b.standardMouth={pocket:p.id,speed:Math.hypot(vx,vy)};
}
function pocket(b,w,previous,x0,y0,x1,y1,vx,vy){const c=w.c,W=c.width,H=c.height,r=b.radius;let corridor=false,mouthActive=false,strictPassActive=false;for(const p of w.pockets){const dx=b.x-p.x,dy=b.y-p.y,d=dx*p.nx+dy*p.ny,t=dx*p.tx+dy*p.ty,width=p.m+p.flare*clamp(d/p.depth,0,1);const near=d>=-r&&d<=p.depth+r&&Math.abs(t)<=width+r;
 if(near){corridor=true;strictPassActive||=b.strictJawPass?.pocket===p.id;} // corridor is not itself a capture condition
 if(previous){
  if(near){
   if(d>=p.supportDepth){if(approachPocketInterior(b,w,p,previous))return;}
   else if(d>=0||b.pocketPassage)trackPocketOverflight(b,w,p,previous);
  }
  continue;
 }
if(x0!==undefined&&near){trackStandardMouth(b,p,d,x0,y0,x1,y1,vx,vy);mouthActive ||= b.standardMouth?.pocket===p.id;}
// Speed-dependent unsupported travel: the center cannot pass the rear wall minus its radius.

const forward=b.vx*p.nx+b.vy*p.ny,entrySpeed=Math.hypot(b.vx,b.vy),clear=Math.abs(t)<=width-r+1e-5,backDepth=p.depth-r; if(d>=p.supportDepth&&d<=p.depth+r&&clear&&forward>=-1e-8){if(holdStrictRattle(b,w,p,d,t,forward,entrySpeed))continue;const hard=forward>=1.45&&entrySpeed>=1.8,fallDepth=hard?backDepth:Math.max(pocketFallFloor(b,p),p.supportDepth+(backDepth-p.supportDepth)*clamp((forward-SOFT_POCKET_FORWARD)/.90,0,.93));if(d<fallDepth)continue;const iron=hard&&d>=backDepth,depth=Math.min(d,backDepth);if(d>backDepth){b.x-=p.nx*(d-backDepth);b.y-=p.ny*(d-backDepth);}const entryAngle=Math.atan2(b.vx*p.tx+b.vy*p.ty,forward)*180/Math.PI,entrySpin=b.wz,before=ballMotion(b);const mouthSpeed=b.standardMouth?.pocket===p.id?b.standardMouth.speed:null;delete b.standardMouth;delete b.strictJawPass;b.potted=true;b.vx=b.vy=b.rx=b.ry=b.wz=0;w.potted.push(b.id);w.events.push({kind:'pocket',pocket:p.id,time:w.time,ids:[b.id],x:b.x,y:b.y,...(mouthSpeed===null?{}:{mouthSpeed}),entrySpeed,entryAngle,entrySpin,before:{[b.id]:before},entryOffset:t,iron,captureDepth:depth,backWallDepth:iron?backDepth:null});return;}}
if(previous&&b.pocketPassage&&!corridor)delete b.pocketPassage;
if(!mouthActive&&b.standardMouth)delete b.standardMouth;
if(!strictPassActive&&b.strictJawPass)delete b.strictJawPass;
if(corridor)return; // Prevent numerical escape outside the modelled pocket corridors.
if(b.x<0||b.x>W){b.x=clamp(b.x,r,W-r);b.vx=b.x<=r?Math.abs(b.vx)*c.railRestitution:-Math.abs(b.vx)*c.railRestitution;}if(b.y<0||b.y>H){b.y=clamp(b.y,r,H-r);b.vy=b.y<=r?Math.abs(b.vy)*c.railRestitution:-Math.abs(b.vy)*c.railRestitution;}}
// Subdivide fast contacts to limit penetration to about 2 mm; preserve the external 1 ms clock.
export function step(w,dt=w.c.dt){if(!w.running)return;let vmax=0,rMin=Infinity;for(const b of w.balls)if(!b.potted){vmax=Math.max(vmax,Math.hypot(b.vx,b.vy));rMin=Math.min(rMin,b.radius);}const n=Math.max(1,Math.min(12,Math.ceil(vmax*dt/(rMin/16))));for(let i=0;i<n&&w.running;i++)substep(w,dt/n);if(w.speedTrace)recordCueSpeed(w);}
function recordCueSpeed(w){
 const t=w.speedTrace;if(t.done)return;
 const {id,points}=t;
 for(;t.eventAt<w.events.length;t.eventAt++){
  const e=w.events[t.eventAt],before=e.before?.[id],after=e.after?.[id];
  if(!before)continue;
  points.push({time:e.time,speed:Math.hypot(before.vx,before.vy)});
  if(after||e.kind==='pocket')points.push({time:e.time,speed:after?Math.hypot(after.vx,after.vy):0,kind:e.kind});
  if(e.kind==='pocket'){t.done=true;return;}
 }
 if(w.running&&w.time-t.sampleAt<.019999)return;
 const b=w.balls.find(ball=>ball.id===id);
 points.push({time:w.time,speed:Math.hypot(b.vx,b.vy)});
 t.sampleAt=w.time;
 if(!w.running)t.done=true;
}
function substep(w,dt){if(!w.running)return;const c=w.c,balls=w.balls.filter(b=>!b.potted),cue=w.tableCue?tableCueActive(w,w.time+dt):null;if(cue)prepareTableCue(w,cue);for(const b of balls){friction(b,c,dt);if(c.recordVisuals!==false){advanceOrientation(b,dt);b.distance+=Math.hypot(b.vx,b.vy)*dt;}const x0=b.x,y0=b.y,vx=b.vx,vy=b.vy,previous=hasPocketInteriors(c)?[x0,y0]:null;const x1=b.x+=vx*dt,y1=b.y+=vy*dt;if(cue)collideWithTableCue(w,b,cue,w.time+dt);rail(b,w);pocket(b,w,previous,c.recordVisuals!==false?x0:undefined,y0,x1,y1,vx,vy);}const contactBalls=w.templateRackContacts??balls;for(let pass=0;pass<4;pass++){let overlap=false;for(let i=0;i<contactBalls.length;i++){const a=contactBalls[i];if(a.potted)continue;for(let j=i+1;j<contactBalls.length;j++){const b=contactBalls[j],D=a.radius+b.radius;if(b.potted||Math.abs(b.x-a.x)>=D||Math.abs(b.y-a.y)>=D)continue;overlap=true;collide(a,b,w,D);}}if(!overlap)break;}w.time+=dt;if(w.trails&&w.time-w.trailSample>=.039999){w.trailSample=w.time;recordTrail(w);}if(w.time>=c.maxTime||w.balls.every(b=>b.potted||Math.hypot(b.vx,b.vy,b.rx,b.ry,b.wz)<.002)){w.termination=w.time>=c.maxTime?'time-limit':'rest';w.running=false;if(w.trails)recordTrail(w);for(const b of w.balls)b.vx=b.vy=b.rx=b.ry=b.wz=0;}}
function recordTrail(w){for(const b of w.balls){const a=w.trails[b.id].at(-1).points,last=a.at(-1);if(Math.hypot(b.x-last[0],b.y-last[1])>1e-6)a.push([b.x,b.y]);}}
export function run(w){while(w.running)step(w);return w;}

export function predict(layout,id,angle,power,vertical=0,side=0,params={}){const w=makeWorld(layout,{...params,recordTrails:true}),speed=strike(w,id,angle,power,vertical,side),paths=Object.fromEntries(w.balls.map(b=>[b.id,[[b.x,b.y]]]));let i=0;while(w.running){step(w);if(++i%40===0||!w.running)for(const b of w.balls){const a=paths[b.id],last=a.at(-1);if(Math.hypot(b.x-last[0],b.y-last[1])>1e-5)a.push([b.x,b.y]);}}return {world:w,speed,paths};}

// First forward intersection of the moving ball's center ray with expanded target circles.
export function firstAimContact(layout,striker,angle,r,radii=null){const p=layout[striker],aRadius=radii?.[striker]??r;if(!p)return null;const ux=Math.cos(angle),uy=Math.sin(angle);let best=null;for(const [id,q] of Object.entries(layout)){if(id===striker)continue;const dx=q[0]-p[0],dy=q[1]-p[1],along=dx*ux+dy*uy,off=ux*dy-uy*dx,D=aRadius+(radii?.[id]??r);if(along<=0||Math.abs(off)>=D)continue;const t=along-Math.sqrt(Math.max(0,D*D-off*off));if(t< -1e-8||best&&t>=best.distance)continue;const distance=Math.max(0,t),offset=-off/D;best={id,distance,offset,overlap:1-Math.abs(offset),angle,ghost:[p[0]+ux*distance,p[1]+uy*distance],cutAngle:Math.asin(Math.abs(offset))*180/Math.PI};}return best;}

// Ghost-ball solution for a direct pot. The normal points from ghost to object.
export function pocketAim(layout,striker,target,pocket,r,radii=null){const a=layout[striker],b=layout[target];if(!a||!b||striker===target)return {error:'Выберите биток и прицельный шар.'};const dx=pocket[0]-b[0],dy=pocket[1]-b[1],d=Math.hypot(dx,dy);if(d<1e-8)return {error:'Шар уже у лузы.'};const nx=dx/d,ny=dy/d,D=(radii?.[striker]??r)+(radii?.[target]??r),ghost=[b[0]-D*nx,b[1]-D*ny],ux=ghost[0]-a[0],uy=ghost[1]-a[1],len=Math.hypot(ux,uy);if(len<1e-8||ux*nx+uy*ny<=1e-8)return {error:'Прямой удар в эту лузу геометрически невозможен.'};const angle=Math.atan2(uy,ux),contact=firstAimContact(layout,striker,angle,r,radii);if(!contact||contact.id!==target||Math.hypot(contact.ghost[0]-ghost[0],contact.ghost[1]-ghost[1])>1e-5)return {error:'Прямой прицел перекрыт другим шаром или недоступен.'};const other={...layout};delete other[striker];const obstruction=firstAimContact(other,target,Math.atan2(ny,nx),r,radii);if(obstruction&&obstruction.distance<d)return {error:'Путь прицельного шара к лузе перекрыт.'};return {...contact,ghost,normal:[nx,ny]};}
// Straight center ray to first cushion/jaw contact or capture plane (SI).
export function objectGuideEnd(origin,dir,c=MODEL){const n=Math.hypot(...dir);if(n<1e-10)return {point:origin,kind:'none'};const u=dir.map(x=>x/n),[x,y]=origin,r=c.radius;let best={distance:Infinity,kind:'none'};function offer(t,kind,id){if(t>=-1e-9&&t<best.distance)best={distance:Math.max(0,t),kind,id};}for(const {s:[a,b,A,B],kind,pocket} of segments(c)){const dx=A-a,dy=B-b,L=Math.hypot(dx,dy),tx=dx/L,ty=dy/L,nx=-ty,ny=tx,h=(x-a)*nx+(y-b)*ny,v=u[0]*nx+u[1]*ny;for(const sign of [-1,1]){if(sign*v>=-1e-10)continue;const t=(sign*r-h)/v,z=(x+u[0]*t-a)*tx+(y+u[1]*t-b)*ty;if(z>=0&&z<=L)offer(t,kind,pocket);}for(const [cx,cy] of [[a,b],[A,B]]){const dx=cx-x,dy=cy-y,along=dx*u[0]+dy*u[1],off=dx*u[1]-dy*u[0];if(along>0&&Math.abs(off)<r)offer(along-Math.sqrt(r*r-off*off),kind,pocket);}}for(const p of pocketGeometry(c)){const v=u[0]*p.nx+u[1]*p.ny;if(v<=1e-10)continue;const h=(x-p.x)*p.nx+(y-p.y)*p.ny,t=(r+.002-h)/v,side=(x+u[0]*t-p.x)*p.tx+(y+u[1]*t-p.y)*p.ty,width=p.m+p.flare*clamp((r+.002)/p.depth,0,1);if(Math.abs(side)<=width-r)offer(t,'pocket',p.id);}if(!Number.isFinite(best.distance)){for(const [pos,v,max] of [[x,u[0],c.width],[y,u[1],c.height]])if(Math.abs(v)>1e-9)offer(((v>0?max-r:r)-pos)/v,'rail');}return {...best,point:Number.isFinite(best.distance)?[x+u[0]*best.distance,y+u[1]*best.distance]:origin};}

// Verify candidate directions using the actual integrator, never force a pot.
export function solvePocket(layout,striker,target,pocketId,nominal,power,vertical=0,side=0,params={},allowPower=true){const map=Object.fromEntries(layout.map(b=>[b.id,[b.x,b.y]])),r=(params.radius??MODEL.radius),radii=Object.fromEntries(layout.map(b=>[b.id,resolveBallEquipment(b,params).radius])),curved=Number(params.squirtDegrees)>0&&Math.abs(side)>1e-8,pocket=curved?pocketGeometry({...MODEL,...params}).find(p=>p.id===pocketId):null,base=pocket?pocketAim(map,striker,target,[pocket.x,pocket.y],r,radii):firstAimContact(map,striker,nominal,r,radii);if(!base||base.error||base.id!==target)return null;const powers=[power];if(allowPower)for(const v of [2.5,3,3.5,4,2,1.5,1,.5])if(v>0&&!powers.includes(v))powers.push(v);const offsets=[0];for(let i=1;i<=16;i++)offsets.push(i*.005,-i*.005);let attempts=0;for(const force of powers){if(force<=0)continue;for(const delta of offsets){if(++attempts>160)return null;const goal=cutAim(map[striker],map[target],radii[striker],base.offset+delta,radii[target]),a=curved?compensateCueHeading(layout.find(b=>b.id===striker),goal.angle,Math.hypot(goal.ghost[0]-map[striker][0],goal.ghost[1]-map[striker][1]),force,vertical,side,params):goal.angle,g=firstAimContact(map,striker,goal.angle,r,radii);if(!g||g.id!==target)continue;const w=makeWorld(layout,params);strike(w,striker,a,force,vertical,side);while(w.running&&!w.potted.includes(target)){step(w);const b=w.balls.find(b=>b.id===target);if(w.contacts&&w.events.some(e=>e.kind==='ball'&&e.ids.includes(target))&&Math.hypot(b.vx,b.vy,b.rx,b.ry)<.002&&w.time>.2)break;}if(w.events.some(e=>e.kind==='pocket'&&e.pocket===pocketId&&e.ids.includes(target)))return {angle:a,power:force,offset:g.offset,attempts};}}return null;}

// Nearest pocket to the forward object guide's endpoint, within four ball diameters.
export function nearestGuidePocket(origin,dir,c=MODEL,maxDistance=8*c.radius){const end=objectGuideEnd(origin,dir,c);if(end.kind==='pocket')return end.id;let best=null,distance=maxDistance;for(const p of pocketGeometry(c)){const d=Math.hypot(end.point[0]-p.x,end.point[1]-p.y);if(d<=distance){best=p.id;distance=d;}}return best;}

// Predict the striker's exit from its first actual ball collision, until its next
// contact with a ball/cushion/pocket or rest. No invented curves or forced angles.
// Physical cue exit, including the continuous slip-to-roll transition.
export function exitGuide(layout,id,target,angle,power,vertical=0,side=0,params={},includeRebound=false){if(power<=0)return null;const w=makeWorld(layout,params),radius=w.balls.find(b=>b.id===id)?.radius;strike(w,id,angle,power,vertical,side);let cursor=0,hit=null,points=[],lastSample=0,initialHeading=null,bendDistance=null,rollDistance=null,rollPoint=null,initialSpeed=0,rebound=null,firstEnd=null,firstPocket=null,preRailHeading=null,drawBack=0,drawAngle=0,drawMaxAngle=0,drawStart=null,drawEnd=null;const ux=Math.cos(angle),uy=Math.sin(angle),b=w.balls.find(b=>b.id===id);function result(event){const vin=hit.before[id],vc=hit.after[id],vo=hit.after[target],headingIn=Math.atan2(vin.vy,vin.vx),headingCue=Math.atan2(vc.vy,vc.vx),headingObject=Math.atan2(vo.vy,vo.vx),angleBetween=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))*180/Math.PI;return {contactAngles:{incoming:headingIn,initialCue:Math.hypot(vc.vx,vc.vy)>.001?angleBetween(headingCue,headingIn):null,separation:Math.hypot(vc.vx,vc.vy)>.001&&Math.hypot(vo.vx,vo.vy)>.001?angleBetween(headingCue,headingObject):null,preRail:preRailHeading===null?null:angleBetween(preRailHeading,headingIn)},points,normal:hit.ids[0]===id?hit.normal:hit.normal.map(x=>-x),contact:hit.centers[id],objectContact:hit.centers[target],objectVelocity:[hit.after[target].vx,hit.after[target].vy],objectSpin:hit.after[target].wz,throwAngle:Math.atan2(hit.after[target].vy,hit.after[target].vx),event:firstEnd??event,initialSpeed,initialHeading,bendDistance,rollDistance,rollPoint,rebound,firstPocket,draw:{backwardDistance:drawBack,maxTurnAngle:drawMaxAngle,exitAngle:drawAngle,reversePoint:drawStart,farthestPoint:drawEnd,contactSpeed:Math.hypot(hit.before[id].vx,hit.before[id].vy),remainingSpeed:initialSpeed,contactLongitudinal:(hit.before[id].rx*vin.vx+hit.before[id].ry*vin.vy)/Math.max(1e-9,Math.hypot(vin.vx,vin.vy))/radius*60/(2*Math.PI),residualLongitudinal:(hit.after[id].rx*ux+hit.after[id].ry*uy)/radius*60/(2*Math.PI)}};}function track(x,y,vx,vy){if(!hit||firstEnd)return;const p=hit.centers[id],back=-(x-p[0])*ux-(y-p[1])*uy;if(back>drawBack){drawBack=back;drawEnd=[x,y];}const speed=Math.hypot(vx,vy);if(speed>.01){drawAngle=Math.acos(clamp((vx*ux+vy*uy)/speed,-1,1))*180/Math.PI;drawMaxAngle=Math.max(drawMaxAngle,drawAngle);if(!drawStart&&vx*ux+vy*uy<0){drawStart=[x,y];points.push(drawStart);}}}while(w.running){step(w);for(;cursor<w.events.length;cursor++){const ev=w.events[cursor];if(isMouthCrossing(ev))continue;if(!ev.ids.includes(id))continue;if(!hit){if(ev.kind!=='ball'||!ev.ids.includes(target))return null;hit=ev;points.push(ev.centers[id]);lastSample=w.time;const v=ev.after[id];initialHeading=Math.atan2(v.vy,v.vx);initialSpeed=Math.hypot(v.vx,v.vy);track(...hit.centers[id],v.vx,v.vy);}else if(rebound){rebound.points.push(ev.kind==='ball'?ev.centers[id]:[ev.x,ev.y]);rebound.end=ev.kind;if(ev.kind==='pocket')rebound.pocket=ev.pocket;return result(ev.kind);}else{const p=ev.kind==='ball'?ev.centers[id]:[ev.x,ev.y];points.push(p);const dx=p[0]-hit.centers[id][0],dy=p[1]-hit.centers[id][1],back=-(dx*ux+dy*uy);if(back>drawBack){drawBack=back;drawEnd=p.slice();}if(ev.kind==='pocket')firstPocket=ev.pocket;if((ev.kind==='rail'||ev.kind==='jaw')&&Number.isFinite(ev.tangentBefore)&&Number.isFinite(ev.impact)){preRailHeading=Math.atan2(-ev.impact*ev.ny+ev.tangentBefore*ev.nx,-ev.impact*ev.nx-ev.tangentBefore*ev.ny);}if(!includeRebound||(ev.kind!=='rail'&&ev.kind!=='jaw'))return result(ev.kind);firstEnd=ev.kind;rebound={points:[p.slice()],inAngle:ev.inAngle,outAngle:ev.outAngle,english:ev.english,reversed:ev.reversed,sideBefore:ev.sideBefore,sideAfter:ev.sideAfter,tangentBefore:ev.tangentBefore,tangentAfter:ev.tangentAfter,speedBefore:ev.speedBefore,speedAfter:ev.speedAfter,end:null};lastSample=w.time;}}if(rebound){if(w.time-lastSample>=.009999){rebound.points.push([b.x,b.y]);lastSample=w.time;}if(Math.hypot(b.vx,b.vy,b.rx,b.ry)<.002){rebound.points.push([b.x,b.y]);rebound.end='rest';return result('rest');}continue;}if(hit){track(b.x,b.y,b.vx,b.vy);const d=Math.hypot(b.x-hit.centers[id][0],b.y-hit.centers[id][1]);if(initialSpeed>.01&&bendDistance===null&&Math.hypot(b.vx,b.vy)>.01){const a=Math.atan2(b.vy,b.vx)-initialHeading;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>=5*Math.PI/180)bendDistance=d;}if(rollDistance===null&&slipState(b)<=1e-5){rollDistance=d;rollPoint=[b.x,b.y];points.push(rollPoint);}if(w.time-lastSample>=.004999){points.push([b.x,b.y]);lastSample=w.time;}}}if(!hit)return null;if(rebound){rebound.points.push([b.x,b.y]);rebound.end=w.termination??'rest';}else points.push([b.x,b.y]);return result('rest');}
// Ruler is anchored at the center of the pocket throat, not the decorative outer rim.
// A count of N means N ball diameters from the throat to the object center.
export function pocketRuler(pocket,position,layout={},id=null,c=MODEL){const dx=position[0]-pocket.x,dy=position[1]-pocket.y,D=2*c.radius,d=Math.hypot(dx,dy),u=d>1e-9?[dx/d,dy/d]:[-pocket.nx,-pocket.ny],inward=-(u[0]*pocket.nx+u[1]*pocket.ny),start=c.radius/3/Math.max(.25,inward),count=1+(d-start)/D,n=Math.max(1,Math.round(count)),at=i=>[pocket.x+u[0]*(start+(i-1)*D),pocket.y+u[1]*(start+(i-1)*D)],q=at(n);const inside=v=>v[0]>=c.radius-1e-9&&v[0]<=c.width-c.radius+1e-9&&v[1]>=c.radius-1e-9&&v[1]<=c.height-c.radius+1e-9;const fits=v=>segments(c).every(({s:[x,y,X,Y]})=>{const a=X-x,b=Y-y,t=clamp(((v[0]-x)*a+(v[1]-y)*b)/(a*a+b*b),0,1);return Math.hypot(v[0]-x-t*a,v[1]-y-t*b)>=c.radius-1e-7;});const legal=v=>inside(v)||inward>.25&&fits(v)&&Math.hypot(v[0]-pocket.x,v[1]-pocket.y)<D;return {count:Math.max(1,count),distance:d,n,snap:legal(q)&&!Object.entries(layout).some(([k,p])=>k!==id&&Math.hypot(p[0]-q[0],p[1]-q[1])<D-1e-9)?q:null,ghosts:Array.from({length:Math.min(60,Math.max(1,Math.floor(count+1e-8)))},(_,i)=>at(i+1)).filter(legal),start};}
export const TIP_DIAMETER_MM=12.5;
export function tipMarkerRadius(ballScreenRadius,ballDiameter=68){return ballScreenRadius*TIP_DIAMETER_MM/ballDiameter;}

// Orthogonal ruler anchored at a spot (meters). Zero is the spot itself.
export function spotRuler(origin,position,layout={},id=null,c=MODEL){const D=2*c.radius,dx=position[0]-origin[0],dy=position[1]-origin[1],axis=Math.abs(dx)>=Math.abs(dy)?0:1,delta=axis===0?dx:dy,sign=Math.sign(delta)||1,count=Math.abs(delta)/D,n=Math.max(0,Math.round(count)),at=i=>origin.map((v,j)=>v+(j===axis?i*sign*D:0)),q=at(n),valid=v=>v[0]>=c.radius-1e-9&&v[0]<=c.width-c.radius+1e-9&&v[1]>=c.radius-1e-9&&v[1]<=c.height-c.radius+1e-9&&!Object.entries(layout).some(([k,p])=>k!==id&&Math.hypot(p[0]-v[0],p[1]-v[1])<D-1e-9);return {count,n,axis,sign,snap:valid(q)?q:null,ghosts:Array.from({length:Math.min(60,Math.floor(count+1e-8)+1)},(_,i)=>at(i)).filter(v=>v[0]>=c.radius&&v[0]<=c.width-c.radius&&v[1]>=c.radius&&v[1]<=c.height-c.radius)};}
export function spinMetrics(speed,side,vertical,c=MODEL){const [h,v]=tipOffset(side,vertical),k=SPHERE_ROTATIONAL_MASS_RATIO*speed/c.radius*60/(2*Math.PI);return {sideRPM:-h*k,verticalRPM:v*k,totalRPM:Math.hypot(h,v)*k};}

export const TAP_MS=160;
export function releasePower(previous,elapsed){return elapsed<TAP_MS?clamp(Number(previous)||0,0,MAX_POWER):chargedPower(elapsed);}

// Mechanical bridge is a geometric accessibility aid, not a dynamic collider.
// Rear ray identifies the rail from which the player approaches the shot.
export const REST_LENGTH=1.45,REST_SUPPORT=.27;
export function restGeometry(ball,angle,c=MODEL){const ux=Math.cos(angle),uy=Math.sin(angle);function edge(dx,dy){return Math.min(...[[ball.x,dx,c.width],[ball.y,dy,c.height]].filter(([v,d])=>Math.abs(d)>1e-10).map(([v,d,max])=>((d>0?max:0)-v)/d));}const rear=edge(-ux,-uy),front=edge(ux,uy),chord=rear+front,needed=rear>=2*chord/3&&rear>=.90;return {needed,rear,front,chord,length:REST_LENGTH,head:[ball.x-ux*REST_SUPPORT,ball.y-uy*REST_SUPPORT]};}
export function nextWhiteBall(keys,layout){return keys.find(k=>k!=='cue'&&!Object.hasOwn(layout,k))??null;}

// Reference templates: reusable geometry and measured diagnostics, never forced trajectories.
export function fractionGeometry(overlap){const f=clamp(overlap,0,1),offset=1-f,angle=Math.asin(offset);return {overlap:f,offset,cutAngle:angle*180/Math.PI,idealTangent:90-angle*180/Math.PI};}
export function lineTemplate(ids,origin,angle,gap=0,c=MODEL){if(!Number.isFinite(gap)||gap<0)throw Error('Недопустимый зазор');return ids.map((id,i)=>({id,x:origin[0]+i*(2*c.radius+gap)*Math.cos(angle),y:origin[1]+i*(2*c.radius+gap)*Math.sin(angle)}));}
export function triangleTemplate(ids,apex,angle=0,c=MODEL){const result=[],D=2*c.radius,ux=Math.cos(angle),uy=Math.sin(angle);for(let row=0,i=0;i<ids.length;row++)for(let j=0;j<=row&&i<ids.length;j++,i++){const a=row*Math.sqrt(3)*D/2,b=(j-row/2)*D;result.push({id:ids[i],x:apex[0]+a*ux-b*uy,y:apex[1]+a*uy+b*ux});}return result;}
export function targetError(ball,target){const dx=ball.x-target.x,dy=ball.y-target.y;return {distance:Math.hypot(dx,dy),inside:target.radius!==undefined?Math.hypot(dx,dy)<=target.radius:Math.abs(dx)<=target.width/2&&Math.abs(dy)<=target.height/2};}
export function angleBetween(a,b){return Math.abs(Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1]))*180/Math.PI;}
export function referenceShot({overlap=.5,power=2,vertical=.4,side=0,gap=.20,params={}}={}){const layout=[{id:'cue',x:1.45,y:.875},{id:'one',x:1.45+gap,y:.875}],w=makeWorld(layout,params),a=cutAim([layout[0].x,layout[0].y],[layout[1].x,layout[1].y],w.c.radius,1-overlap);strike(w,'cue',a.angle,power,vertical,side);while(w.running&&!w.contacts)step(w);const ev=w.events.find(e=>e.kind==='ball');if(!ev)return null;const cb=w.balls[0],ob=w.balls[1],incoming=[Math.cos(a.angle),Math.sin(a.angle)],initial=angleBetween(incoming,[cb.vx,cb.vy]),separation=angleBetween([cb.vx,cb.vy],[ob.vx,ob.vy]);let i=0;while(w.running&&slipState(cb)>1e-5&&!w.rails&&w.contacts===1&&i++<5000)step(w);return {overlap,cutAngle:a.cutAngle,initial,initialSeparation:separation,rollingAngle:Math.hypot(cb.vx,cb.vy)>.001&&!w.rails&&w.contacts===1?angleBetween(incoming,[cb.vx,cb.vy]):null,energyRatio:ev.energyAfter/ev.energyBefore,throwAngle:angleBetween(ev.normal,[ev.after.one.vx,ev.after.one.vy]),spin:ev.after.one.wz};}

export function pyramidLayout(keys,c=MODEL){return [{id:'cue',x:c.width/4,y:c.height/2},...triangleTemplate(keys.filter(k=>k!=='cue').slice(0,15),[c.width*3/4,c.height/2],0,c)];}
export function exerciseAim(layout,reference,shot,r){const id=shot.ball??'cue',a=reference[id],b=layout[id];if(!a||!b||!shot.aim)return null;const angle=Math.atan2(shot.aim[1]-a[1],shot.aim[0]-a[0]),g=firstAimContact(reference,id,angle,r),target=shot.targetBall??g?.id;if(!target)return {id,angle,target:null};if(!layout[target])return null;try{const aim=cutAim(b,layout[target],r,g?.id===target?g.offset:0);return firstAimContact(layout,id,aim.angle,r)?.id===target?{id,angle:aim.angle,target}:null;}catch(_){return null;}}

// Guide only: limit the theoretical tangent to the initial near-straight travel and playable cloth.
export function tangentGuide(report,origin,direction,c=MODEL){if(!report?.points?.length||report.initialSpeed<=.01)return null;const length=report.points.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-report.points[i][0],q[1]-report.points[i][1]),0);const travel=Math.min(length,report.bendDistance??length);const [x,y]=origin,[dx,dy]=direction;let edge=Infinity;for(const [v,d,max] of [[x,dx,c.width],[y,dy,c.height]])if(Math.abs(d)>1e-10)edge=Math.min(edge,((d>0?max-c.radius:c.radius)-v)/d);const distance=Math.max(0,Math.min(travel,edge));return distance>.001?{distance,end:[x+dx*distance,y+dy*distance]}:null;}

// Keyboard aim is continuous: crossing the edge of a target does not clamp at 1%.
export function keyboardHeading(layout,id,angle,sign,shift=false,r=MODEL.radius){const g=firstAimContact(layout,id,angle,r),step=(shift?2.5:.25)*Math.PI/180;if(!g)return angle+sign*step;const p=layout[id],q=layout[g.id],next=Math.round((g.offset+sign*(shift?.1:.01))*100)/100;if(Math.abs(next)<1)return cutAim(p,q,r,next).angle;const dx=q[0]-p[0],dy=q[1]-p[1],edge=Math.asin(clamp(2*r/Math.hypot(dx,dy),0,1));return Math.atan2(dy,dx)+sign*(edge+Math.min(step,.05*Math.PI/180));}
// Limited rail-first preview. All balls are simulated, but only the striker and first target are drawn.
export function bankGuide(layout,id,angle,power,vertical=0,side=0,params={}){if(power<=0)return null;const w=makeWorld(layout,params),b=w.balls.find(b=>b.id===id);if(!b)return null;strike(w,id,angle,power,vertical,side);let cursor=0,last=0,rail=null,contact=null,end='rest',pocket=null,points=[],approach=[[b.x,b.y]],after=[],objectPoints=[],target=null,objectEnd=null;function result(){return rail?{rail,approach,points,contact,after,objectPoints,target,end,pocket}:null;}while(w.running){step(w);for(;cursor<w.events.length;cursor++){const ev=w.events[cursor];if(isMouthCrossing(ev))continue;if(target&&ev.ids.includes(target)&&!objectEnd&&ev.time>contact.time){objectPoints.push(ev.kind==='ball'?ev.centers[target]:[ev.x,ev.y]);objectEnd=ev.kind;}if(!ev.ids.includes(id))continue;const p=ev.kind==='ball'?ev.centers[id]:[ev.x,ev.y];if(!rail){if(ev.kind!=='rail'&&ev.kind!=='jaw')return null;rail=ev;approach.push(p);points.push(p);last=w.time;continue;}if(!contact&&ev.kind==='ball'){contact=ev;target=ev.ids.find(k=>k!==id);points.push(p);after.push(p);objectPoints.push(ev.centers[target]);last=w.time;continue;}const dest=contact?after:points;dest.push(p);end=ev.kind;if(ev.kind==='pocket')pocket=ev.pocket;return result();}if(w.time-last>=.019999){last=w.time;(rail?(contact?after:points):approach).push([b.x,b.y]);if(target&&!objectEnd){const o=w.balls.find(q=>q.id===target);if(o&&!o.potted)objectPoints.push([o.x,o.y]);}}if(rail&&Math.hypot(b.vx,b.vy,b.rx,b.ry)<.002){(contact?after:points).push([b.x,b.y]);return result();}}if(rail)(contact?after:points).push([b.x,b.y]);end=w.termination??'rest';return result();}

// Rank reachable direct shots by angular correction from the current cue axis, then distance.
export function choosePocketTarget(layout,striker,pocket,heading,r){return Object.keys(layout).filter(id=>id!==striker).map(id=>({id,aim:pocketAim(layout,striker,id,pocket,r)})).filter(v=>!v.aim.error).sort((a,b)=>Math.abs(Math.atan2(Math.sin(a.aim.angle-heading),Math.cos(a.aim.angle-heading)))-Math.abs(Math.atan2(Math.sin(b.aim.angle-heading),Math.cos(b.aim.angle-heading)))||a.aim.distance-b.aim.distance)[0]??null;}
export function masseGuide(layout,id,angle,power,vertical,side,params){const w=makeWorld(layout,params),b=w.balls.find(q=>q.id===id);if(!b||power<=0)return null;strike(w,id,angle,power,vertical,side);const points=[[b.x,b.y]];let i=0;while(w.running){step(w);if(w.events.some(e=>!isMouthCrossing(e)&&e.ids.includes(id))){points.push([b.x,b.y]);break;}if(++i%10===0)points.push([b.x,b.y]);}points.push([b.x,b.y]);const event=w.events.find(e=>!isMouthCrossing(e)&&e.ids.includes(id));return {masse:true,points,event:event?.kind,target:event?.kind==='ball'?event.ids.find(k=>k!==id):null};}

// Initial flight sampled by the actual integrator, including real first contact. The second pass supplies the usual post-contact guide.
function initialCueApproach(layout,id,angle,power,vertical,side,params,contactOnly){const w=makeWorld(layout,params),b=w.balls.find(q=>q.id===id);if(!b||power<=0)return null;strike(w,id,angle,power,vertical,side);const initialAngle=Math.atan2(b.vy,b.vx),squirt=Math.atan2(Math.sin(initialAngle-angle),Math.cos(initialAngle-angle)),start=[b.x,b.y],points=[start],ux=Math.cos(angle),uy=Math.sin(angle);let i=0,ev=null,maxAway=0,returnDistance=null;while(w.running){step(w);ev=w.events.find(e=>!isMouthCrossing(e)&&e.ids.includes(id));const dx=b.x-start[0],dy=b.y-start[1],lateral=-uy*dx+ux*dy,along=ux*dx+uy*dy;if(lateral*squirt>0&&Math.abs(lateral)>Math.abs(maxAway))maxAway=lateral;if(returnDistance===null&&Math.abs(maxAway)>.0001&&lateral*maxAway<=0&&along>0)returnDistance=along;if(ev){points.push(ev.kind==='ball'?ev.centers[id]:[ev.x,ev.y]);break;}if(!contactOnly&&++i%10===0)points.push([b.x,b.y]);}if(!ev)points.push([b.x,b.y]);const target=ev?.kind==='ball'?ev.ids.find(k=>k!==id):null;let contact=null,exit=null,bank=null;if(target){const q=ev.centers[target],g=ev.centers[id],v=ev.before[id],speed=Math.hypot(v.vx,v.vy),dx=q[0]-g[0],dy=q[1]-g[1],D=b.radius+w.balls.find(o=>o.id===target).radius,offset=speed>1e-9?clamp((v.vy*dx-v.vx*dy)/(speed*D),-1,1):0;contact={id:target,ghost:g,object:q,offset,overlap:1-Math.abs(offset),angle:Math.atan2(v.vy,v.vx),cutAngle:Math.asin(Math.abs(offset))*180/Math.PI};if(!contactOnly)exit=exitGuide(layout,id,target,angle,power,vertical,side,params,true);}else if(!contactOnly&&(ev?.kind==='rail'||ev?.kind==='jaw'))bank=bankGuide(layout,id,angle,power,vertical,side,params);return contactOnly?contact:{curved:true,approach:points,initialAngle,squirt,maxAway,returnDistance,event:ev?.kind??'rest',pocket:ev?.pocket,target,contact,exit,bank};}
export function cueApproachGuide(layout,id,angle,power,vertical=0,side=0,params={}){return initialCueApproach(layout,id,angle,power,vertical,side,params,false);}
export function cueApproachContact(layout,id,angle,power,vertical=0,side=0,params={}){return initialCueApproach(layout,id,angle,power,vertical,side,params,true);}

// Closed-form displacement during sliding, then rolling. Used only as a starting guess for the exact solver.
export function compensateCueHeading(ball,desired,distance,power,vertical,side,params={}){if(!(Number(params.squirtDegrees)>0)||Math.abs(side)<1e-8||distance<=0)return desired;let angle=desired;for(let i=0;i<3;i++){const w=makeWorld([ball],params),b=w.balls[0],speed=strike(w,b.id,angle,power,vertical,side);if(speed<=0)return desired;const sx=b.vx-b.rx,sy=b.vy-b.ry,slip=Math.hypot(sx,sy),k=b.mass*b.radius*b.radius/b.inertia,acc=w.c.slide*w.c.gravity,T=slip/((1+k)*acc||1),ax=slip>1e-9?-acc*sx/slip:0,ay=slip>1e-9?-acc*sy/slip:0,ux=Math.cos(angle),uy=Math.sin(angle),v=b.vx*ux+b.vy*uy,a=ax*ux+ay*uy,L=v*T+.5*a*T*T;let x,y;if(distance<=L&&T>0){const t=2*distance/Math.max(1e-9,v+Math.sqrt(Math.max(0,v*v+2*a*distance)));x=b.vx*t+.5*ax*t*t;y=b.vy*t+.5*ay*t*t;}else{const vx=b.vx+ax*T,vy=b.vy+ay*T,more=Math.max(0,distance-L)/Math.max(.001,vx*ux+vy*uy);x=b.vx*T+.5*ax*T*T+vx*more;y=b.vy*T+.5*ay*T*T+vy*more;}angle+=Math.atan2(Math.sin(desired-Math.atan2(y,x)),Math.cos(desired-Math.atan2(y,x)));}return angle;}

// Select previous object only if both balls survive; otherwise use first surviving contacted ball or sole remaining object.
export function nextAimTarget(layout,striker,previous,events=[]){if(!layout[striker])return null;const valid=k=>k&&k!==striker&&!!layout[k];if(valid(previous))return previous;for(const e of events)if(e.kind==='ball'&&e.ids.includes(striker)){const k=e.ids.find(valid);if(k)return k;}const others=Object.keys(layout).filter(valid);return others.length===1?others[0]:null;}
