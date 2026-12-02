// RUSSIAN PYRAMID ONLY — SI units. Fixed 1 ms integration; no scripted ball paths.
// Equal-mass spheres: normal and bounded tangential impulse; slip/roll and axial spin.
export const MODEL=Object.freeze({width:3.5,height:1.75,radius:.034,mass:.281,corner:.072,middle:.082,gravity:9.81,slide:.20,roll:.018,restitution:.97,railRestitution:.82,ballFriction:.045,railFriction:.20,railSpinAngle:.025,railSpinCurve:.07,jawRestitution:.64,jawFriction:.22,jawDepth:.075,jawFlare:.018,spinDecay:.045,speedScale:1,dt:.001,maxTime:25});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const MAX_POWER=4;
export const CHARGE_MS=1800;
// One percent of the full scale per 18 ms; independent of keyboard repeat rate.
export function chargedPower(ms){return Number((MAX_POWER*clamp(Math.floor(ms/(CHARGE_MS/100)),0,100)/100).toFixed(2));}

// Trainer's reference: center strike from the near short cushion, along the table,
// one power unit = one center-to-center cushion traverse (3.432 m).
// Inverse calibration of the same integrator at 0.25-unit intervals; interpolate energy.
export const POWER_SPEEDS=Object.freeze([0,0.7394601,1.045623,1.2806746,1.4787531,1.7319407,1.9526238,2.1507215,2.3321166,2.5781524,2.8027542,3.0110749,3.2054476,3.4743648,3.7244368,3.9583502,4.1793749]);
export const referenceDistance=power=>clamp(power,0,MAX_POWER)*(MODEL.width-2*MODEL.radius);
export function speedForPower(p,factor=1){const u=clamp(p,0,MAX_POWER)*4,i=Math.floor(u),j=Math.min(i+1,POWER_SPEEDS.length-1),t=u-i;return Math.sqrt((1-t)*POWER_SPEEDS[i]**2+t*POWER_SPEEDS[j]**2)*factor;}
export function keyboardCut(v,sign,shift=false){return clamp(Math.round((v+sign*(shift?.1:.01))*100)/100,-.99,.99);}
export function snapCut(v){return clamp(Math.round(clamp(v,-.9,.9)*10)/10,-.9,.9);}
export function tipOffset(side,vertical){const d=Math.hypot(side,vertical),k=d>.65?.65/d:1;return [side*k,vertical*k];}
export function makeWorld(layout,params={}){const c={...MODEL,...params},balls=layout.map(({id,x,y,mass})=>{const m=Number.isFinite(mass)&&mass>0?mass:c.mass;return {id,x,y,mass:m,inertia:.4*m*c.radius*c.radius,vx:0,vy:0,rx:0,ry:0,wz:0,q:[1,0,0,0],potted:false,distance:0};});return {c,balls,pockets:pocketGeometry(c),railsGeometry:segments(c),time:0,contacts:0,rails:0,potted:[],events:[],running:false,termination:null,trails:params.recordTrails?Object.fromEntries(balls.map(b=>[b.id,[{leg:0,points:[[b.x,b.y]]}]])):null,trailSample:0};}
// Approximate clearance for the cue behind the ball; no 3D jump simulation.
export function accessibleTip(ball,angle,side,vertical,c=MODEL){const [h,v]=tipOffset(side,vertical),u=[-Math.cos(angle),-Math.sin(angle)];let d=Infinity;for(const [x,dir,max] of [[ball.x,u[0],c.width],[ball.y,u[1],c.height]])if(Math.abs(dir)>1e-8)d=Math.min(d,(dir>0?max-c.radius-x:c.radius-x)/dir);const minimum=-.65+1.07*clamp((.23-Math.max(0,d))/.16,0,1),y=Math.max(v,minimum),a=Math.sqrt(Math.max(0,.65**2-y*y)),x=clamp(h,-a,a);return {side:x,vertical:y,limited:y>v+1e-8||Math.abs(x-h)>1e-8};}
export function strike(w,id,angle,power,vertical=0,side=0){const b=w.balls.find(b=>b.id===id&&!b.potted);if(!b)throw Error('Выберите шар');if(!Number.isFinite(angle)||!Number.isFinite(power)||!Number.isFinite(vertical)||!Number.isFinite(side))throw Error('Некорректный удар');const s=speedForPower(power,w.c.speedScale),x=Math.cos(angle),y=Math.sin(angle),tip=w.c.railCueAssist?accessibleTip(b,angle,side,vertical,w.c):null,[h,v]=tip?[tip.side,tip.vertical]:tipOffset(side,vertical);const impulse=b.mass*s,k=b.mass*w.c.radius*w.c.radius/b.inertia;b.vx=impulse*x/b.mass;b.vy=impulse*y/b.mass;b.rx=b.vx*k*v;b.ry=b.vy*k*v;b.wz=-k*h*s;w.running=s>0;return s;}
// Surface orientation uses the angular velocity of the simulated sphere, not its screen displacement.
export function rotateSurface(q,v){const [w,x,y,z]=q,[a,b,c]=v,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return [a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];}
function advanceOrientation(b,c,dt){const wx=-b.ry/c.radius,wy=b.rx/c.radius,wz=b.wz/c.radius,[w,x,y,z]=b.q,d=.5*dt;const q=[w-d*(wx*x+wy*y+wz*z),x+d*(wx*w+wy*z-wz*y),y+d*(wy*w+wz*x-wx*z),z+d*(wz*w+wx*y-wy*x)],n=Math.hypot(...q);b.q=q.map(v=>v/n);}
// Signed offset in ball diameters; 0 full, +/-0.5 half, +/-1 grazing.
export function cutAim(from,to,r,offset){const dx=to[0]-from[0],dy=to[1]-from[1],d=Math.hypot(dx,dy);if(d<2*r-1e-8)throw Error('Шары перекрываются');const b=clamp(offset,-.995,.995),base=Math.atan2(dy,dx),delta=Math.asin(clamp(2*r*b/d,-1,1)),angle=base+delta,along=d*Math.cos(delta)-2*r*Math.sqrt(1-b*b);return {angle,overlap:1-Math.abs(b),ghost:[from[0]+Math.cos(angle)*along,from[1]+Math.sin(angle)*along],cutAngle:Math.asin(Math.abs(b))*180/Math.PI};}
function friction(b,c,dt){b.wz=Math.sign(b.wz)*Math.max(0,Math.abs(b.wz)-c.spinDecay*c.gravity*dt);const sx=b.vx-b.rx,sy=b.vy-b.ry,s=Math.hypot(sx,sy);if(s>1e-5){const k=b.mass*c.radius*c.radius/b.inertia,dv=Math.min(c.slide*c.gravity*dt,s/(1+k)),x=dv*sx/s,y=dv*sy/s;b.vx-=x;b.vy-=y;b.rx+=k*x;b.ry+=k*y;}else{const v=Math.hypot(b.vx,b.vy);if(v<=c.roll*c.gravity*dt){b.vx=b.vy=b.rx=b.ry=0;}else{const k=1-c.roll*c.gravity*dt/v;b.vx*=k;b.vy*=k;b.rx=b.vx;b.ry=b.vy;}}}
// SI impulse, plane-constrained translation and two-component tangential friction.
export function ballEnergy(b,c=MODEL){return .5*b.mass*(b.vx*b.vx+b.vy*b.vy)+.5*b.inertia*(b.rx*b.rx+b.ry*b.ry+b.wz*b.wz)/(c.radius*c.radius);}
export function slipState(b){return Math.hypot(b.vx-b.rx,b.vy-b.ry);}
function collide(a,b,w){const c=w.c,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),D=2*c.radius;if(d>=D)return;const nx=d>1e-10?dx/d:1,ny=d>1e-10?dy/d:0,ia=1/a.mass,ib=1/b.mass,inv=ia+ib,pen=(D-d+1e-8)/inv;a.x-=nx*pen*ia;a.y-=ny*pen*ia;b.x+=nx*pen*ib;b.y+=ny*pen*ib;const rel=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rel>=0)return;
const tx=-ny,ty=nx,preEnergy=ballEnergy(a,c)+ballEnergy(b,c),before=Object.fromEntries([a,b].map(q=>[q.id,{vx:q.vx,vy:q.vy,rx:q.rx,ry:q.ry,wz:q.wz}])),j=-(1+c.restitution)*rel/inv,ka=c.radius*c.radius/a.inertia,kb=c.radius*c.radius/b.inertia;
const slipT=(b.vx-a.vx)*tx+(b.vy-a.vy)*ty-a.wz-b.wz,slipZ=(a.rx+b.rx)*nx+(a.ry+b.ry)*ny;
let jt=-slipT/(inv+ka+kb),jz=-slipZ/(ka+kb);const limit=c.ballFriction*j,mag=Math.hypot(jt,jz);if(mag>limit&&mag>0){jt*=limit/mag;jz*=limit/mag;}
const ix=j*nx+jt*tx,iy=j*ny+jt*ty;a.vx-=ix*ia;a.vy-=iy*ia;b.vx+=ix*ib;b.vy+=iy*ib;a.wz-=ka*jt;b.wz-=kb*jt;a.rx+=ka*jz*nx;a.ry+=ka*jz*ny;b.rx+=kb*jz*nx;b.ry+=kb*jz*ny;
w.contacts++;if(w.trails)for(const q of [a,b])w.trails[q.id].at(-1).points.push([q.x,q.y]);if(w.events.length<500)w.events.push({kind:'ball',time:w.time,ids:[a.id,b.id],x:(a.x+b.x)/2,y:(a.y+b.y)/2,impact:-rel,impulse:j,normal:[nx,ny],centers:{[a.id]:[a.x,a.y],[b.id]:[b.x,b.y]},before,after:Object.fromEntries([a,b].map(q=>[q.id,{vx:q.vx,vy:q.vy,rx:q.rx,ry:q.ry,wz:q.wz}])),energyBefore:preEnergy,energyAfter:ballEnergy(a,c)+ballEnergy(b,c)});}
// Each pocket is a throat plane with two flared jaws and a capture plane.
// Units are meters. This is a planar approximation, not a 3D drop simulation.
export function pocketGeometry(c=MODEL){const W=c.width,H=c.height,a=c.corner/Math.SQRT2,k=Math.SQRT1_2;return [
{id:'TL',x:a/2,y:a/2,nx:-k,ny:-k,tx:k,ty:-k,m:c.corner/2},
{id:'TR',x:W-a/2,y:a/2,nx:k,ny:-k,tx:k,ty:k,m:c.corner/2},
{id:'BL',x:a/2,y:H-a/2,nx:-k,ny:k,tx:-k,ty:-k,m:c.corner/2},
{id:'BR',x:W-a/2,y:H-a/2,nx:k,ny:k,tx:-k,ty:k,m:c.corner/2},
{id:'TM',x:W/2,y:0,nx:0,ny:-1,tx:1,ty:0,m:c.middle/2},
{id:'BM',x:W/2,y:H,nx:0,ny:1,tx:-1,ty:0,m:c.middle/2}
].map(p=>({...p,depth:c.jawDepth,flare:c.jawFlare}));}
function segments(c){const W=c.width,H=c.height,a=c.corner/Math.SQRT2,m=c.middle/2,C=W/2,rails=[[a,0,C-m,0],[C+m,0,W-a,0],[a,H,C-m,H],[C+m,H,W-a,H],[0,a,0,H-a],[W,a,W,H-a]].map(s=>({s,kind:'rail'}));for(const p of pocketGeometry(c))for(const sign of [-1,1])rails.push({kind:'jaw',pocket:p.id,s:[p.x+sign*p.m*p.tx,p.y+sign*p.m*p.ty,p.x+p.depth*p.nx+sign*(p.m+p.flare)*p.tx,p.y+p.depth*p.ny+sign*(p.m+p.flare)*p.ty]});return rails;}
// Empirical planar cushion response. rx,ry are R*omega projected into rolling velocity.
// Angles are measured from the inward normal (0 = head-on). The longitudinal
// spin ratio is 1 for natural roll, 0 for stun, negative for draw.
// Calibrate coefficients on the physical table; no claim of full 3D Mathavan model.
export function cushionResponse(b,nx,ny,c=MODEL){const tx=-ny,ty=nx,vi=Math.hypot(b.vx,b.vy),vn=b.vx*nx+b.vy*ny,vt=b.vx*tx+b.vy*ty,e=c.railRestitution;
if(vn>=0||vi<1e-10)return null;
const spin=clamp((b.rx*b.vx+b.ry*b.vy)/(vi*vi),-1.6,1.6),theta=Math.atan2(Math.abs(vt),-vn),sideSign=Math.sign(vt),shape=Math.sin(2*theta);
// Symmetric mirror angle for stun, small relative correction for follow/draw.
const outTheta=clamp(theta*(1+c.railSpinAngle*spin*shape),0,Math.PI/2-.0001),speed=e*vi;
let an=speed*Math.cos(outTheta),at=sideSign*speed*Math.sin(outTheta);
// Tangential relative surface velocity at the cushion is vt - R*omega_z.
const j=-(1+e)*vn,contactSlip=vt-b.wz,sideImpulse=clamp(-contactSlip/3.5,-c.railFriction*j,c.railFriction*j),english=Math.abs(vt)<1e-8?'direct':b.wz*vt<0?'reverse':Math.abs(b.wz)>Math.abs(vt)+.015?'running':Math.abs(b.wz-vt)<.015?'gearing':'under-gearing';
at+=sideImpulse;
let wz=b.wz-2.5*sideImpulse;
const rn=b.rx*nx+b.ry*ny,rt=b.rx*tx+b.ry*ty;
let outRn=-e*rn,outRt=e*rt;
// Preserve the incoming rotation state and add small transverse slip;
// cloth friction then resolves it over time, creating the post-cushion curve.
const vOut=Math.hypot(an,at),curve=c.railSpinCurve*spin*shape*vOut;
if(vOut>1e-10&&sideSign){outRn-=curve*Math.abs(at)/vOut;outRt+=curve*sideSign*an/vOut;}
const kineticBefore=vi*vi+.4*(b.rx*b.rx+b.ry*b.ry+b.wz*b.wz),kineticAfter=an*an+at*at+.4*(outRn*outRn+outRt*outRt+wz*wz);
// Running spin may transfer stored rotational energy to translation.
const energyCap=Math.min(1,Math.sqrt(.98*kineticBefore/Math.max(1e-10,kineticAfter)));
an*=energyCap;at*=energyCap;outRn*=energyCap;outRt*=energyCap;wz*=energyCap;
const running=english==='running',maxSpeed=vi*(running?1.025:e),speedCap=Math.min(1,maxSpeed/Math.max(1e-10,Math.hypot(an,at)));
an*=speedCap;at*=speedCap;
// Prevent artificial post-impact acceleration from horizontal spin; side spin survives.
const rim=Math.hypot(outRn,outRt),outSpeed=Math.hypot(an,at);if(rim>outSpeed){const k=outSpeed/rim;outRn*=k;outRt*=k;}
return {vx:an*nx+at*tx,vy:an*ny+at*ty,rx:outRn*nx+outRt*tx,ry:outRn*ny+outRt*ty,wz,spin,english,contactSlip,sideImpulse,inAngle:theta*180/Math.PI,outAngle:Math.atan2(Math.abs(at),an)*180/Math.PI};}
function rail(b,w){const c=w.c,r=c.radius;for(const {s:[x,y,X,Y],kind,pocket} of w.railsGeometry){const dx=X-x,dy=Y-y,u=clamp(((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy),0,1),qx=x+u*dx,qy=y+u*dy,nx=b.x-qx,ny=b.y-qy,d=Math.hypot(nx,ny);if(d>=r||d<1e-10)continue;const a=nx/d,z=ny/d,v=b.vx*a+b.vy*z;b.x+=a*(r-d+1e-8);b.y+=z*(r-d+1e-8);if(v<0){const before=Math.hypot(b.vx,b.vy);let response=null;if(kind==='rail'){response=cushionResponse(b,a,z,c);if(response){for(const k of ['vx','vy','rx','ry','wz'])b[k]=response[k];}}else{const rest=c.jawRestitution,j=-(1+rest)*v,tx=-z,ty=a,slip=b.vx*tx+b.vy*ty-b.wz,jt=clamp(-slip/3.5,-c.jawFriction*j,c.jawFriction*j);b.vx+=j*a+jt*tx;b.vy+=j*z+jt*ty;const vn=b.rx*a+b.ry*z;b.rx-=(1+rest)*vn*a;b.ry-=(1+rest)*vn*z;b.wz-=2.5*jt;}w.rails++;if(w.trails){const list=w.trails[b.id],pt=[b.x,b.y];list.at(-1).points.push(pt);list.push({leg:list.length,points:[pt.slice()]});}if(w.events.length<500)w.events.push({kind,time:w.time,ids:[b.id],x:b.x,y:b.y,pocket,impact:-v,speedBefore:before,speedAfter:Math.hypot(b.vx,b.vy),sideAfter:b.wz,nx:a,ny:z,spin:response?.spin,english:response?.english,contactSlip:response?.contactSlip,inAngle:response?.inAngle,outAngle:response?.outAngle});}}}
function pocket(b,w){const c=w.c,W=c.width,H=c.height,r=c.radius;let corridor=false;for(const p of w.pockets){const dx=b.x-p.x,dy=b.y-p.y,d=dx*p.nx+dy*p.ny,t=dx*p.tx+dy*p.ty,width=p.m+p.flare*clamp(d/p.depth,0,1);if(d>=-r&&d<=p.depth+r&&Math.abs(t)<=width+r)corridor=true; // capture only after the entire sphere passes the throat plane
if(d>=r+.002&&d<=p.depth+r&&Math.abs(t)<=width-r+1e-5&&b.vx*p.nx+b.vy*p.ny>0){b.potted=true;b.vx=b.vy=b.rx=b.ry=b.wz=0;w.potted.push(b.id);if(w.events.length<500)w.events.push({kind:'pocket',pocket:p.id,time:w.time,ids:[b.id],x:b.x,y:b.y});return;}}
if(corridor)return; // Prevent numerical escape outside the modelled pocket corridors.
if(b.x<0||b.x>W){b.x=clamp(b.x,r,W-r);b.vx=b.x<=r?Math.abs(b.vx)*c.railRestitution:-Math.abs(b.vx)*c.railRestitution;}if(b.y<0||b.y>H){b.y=clamp(b.y,r,H-r);b.vy=b.y<=r?Math.abs(b.vy)*c.railRestitution:-Math.abs(b.vy)*c.railRestitution;}}
// Subdivide fast contacts to limit penetration to about 2 mm; preserve the external 1 ms clock.
export function step(w,dt=w.c.dt){if(!w.running)return;const vmax=Math.max(0,...w.balls.filter(b=>!b.potted).map(b=>Math.hypot(b.vx,b.vy)));const n=Math.max(1,Math.min(12,Math.ceil(vmax*dt/(w.c.radius/16))));for(let i=0;i<n&&w.running;i++)substep(w,dt/n);}
function substep(w,dt){if(!w.running)return;const c=w.c,balls=w.balls.filter(b=>!b.potted);for(const b of balls){friction(b,c,dt);advanceOrientation(b,c,dt);b.distance+=Math.hypot(b.vx,b.vy)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;rail(b,w);pocket(b,w);}for(let pass=0;pass<4;pass++)for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++)if(!balls[i].potted&&!balls[j].potted)collide(balls[i],balls[j],w);w.time+=dt;if(w.trails&&w.time-w.trailSample>=.039999){w.trailSample=w.time;recordTrail(w);}if(w.time>=c.maxTime||w.balls.every(b=>b.potted||Math.hypot(b.vx,b.vy,b.rx,b.ry,b.wz)<.002)){w.termination=w.time>=c.maxTime?'time-limit':'rest';w.running=false;if(w.trails)recordTrail(w);for(const b of w.balls)b.vx=b.vy=b.rx=b.ry=b.wz=0;}}
function recordTrail(w){for(const b of w.balls){const a=w.trails[b.id].at(-1).points,last=a.at(-1);if(Math.hypot(b.x-last[0],b.y-last[1])>1e-6)a.push([b.x,b.y]);}}
export function run(w){while(w.running)step(w);return w;}

export function predict(layout,id,angle,power,vertical=0,side=0,params={}){const w=makeWorld(layout,{...params,recordTrails:true}),speed=strike(w,id,angle,power,vertical,side),paths=Object.fromEntries(w.balls.map(b=>[b.id,[[b.x,b.y]]]));let i=0;while(w.running){step(w);if(++i%40===0||!w.running)for(const b of w.balls){const a=paths[b.id],last=a.at(-1);if(Math.hypot(b.x-last[0],b.y-last[1])>1e-5)a.push([b.x,b.y]);}}return {world:w,speed,paths};}

// First forward intersection of the moving ball's center ray with expanded target circles.
export function firstAimContact(layout,striker,angle,r){const p=layout[striker];if(!p)return null;const ux=Math.cos(angle),uy=Math.sin(angle);let best=null;for(const [id,q] of Object.entries(layout)){if(id===striker)continue;const dx=q[0]-p[0],dy=q[1]-p[1],along=dx*ux+dy*uy,off=ux*dy-uy*dx,D=2*r;if(along<=0||Math.abs(off)>=D)continue;const t=along-Math.sqrt(Math.max(0,D*D-off*off));if(t< -1e-8||best&&t>=best.distance)continue;const distance=Math.max(0,t),offset=-off/D;best={id,distance,offset,overlap:1-Math.abs(offset),angle,ghost:[p[0]+ux*distance,p[1]+uy*distance],cutAngle:Math.asin(Math.abs(offset))*180/Math.PI};}return best;}

// Ghost-ball solution for a direct pot. The normal points from ghost to object.
export function pocketAim(layout,striker,target,pocket,r){const a=layout[striker],b=layout[target];if(!a||!b||striker===target)return {error:'Выберите биток и прицельный шар.'};const dx=pocket[0]-b[0],dy=pocket[1]-b[1],d=Math.hypot(dx,dy);if(d<1e-8)return {error:'Шар уже у лузы.'};const nx=dx/d,ny=dy/d,ghost=[b[0]-2*r*nx,b[1]-2*r*ny],ux=ghost[0]-a[0],uy=ghost[1]-a[1],len=Math.hypot(ux,uy);if(len<1e-8||ux*nx+uy*ny<=1e-8)return {error:'Прямой удар в эту лузу геометрически невозможен.'};const angle=Math.atan2(uy,ux),contact=firstAimContact(layout,striker,angle,r);if(!contact||contact.id!==target||Math.hypot(contact.ghost[0]-ghost[0],contact.ghost[1]-ghost[1])>1e-5)return {error:'Прямой прицел перекрыт другим шаром или недоступен.'};const other={...layout};delete other[striker];const obstruction=firstAimContact(other,target,Math.atan2(ny,nx),r);if(obstruction&&obstruction.distance<d)return {error:'Путь прицельного шара к лузе перекрыт.'};return {...contact,ghost,normal:[nx,ny]};}
// Straight center ray to first cushion/jaw contact or capture plane (SI).
export function objectGuideEnd(origin,dir,c=MODEL){const n=Math.hypot(...dir);if(n<1e-10)return {point:origin,kind:'none'};const u=dir.map(x=>x/n),[x,y]=origin,r=c.radius;let best={distance:Infinity,kind:'none'};function offer(t,kind,id){if(t>=-1e-9&&t<best.distance)best={distance:Math.max(0,t),kind,id};}for(const {s:[a,b,A,B],kind,pocket} of segments(c)){const dx=A-a,dy=B-b,L=Math.hypot(dx,dy),tx=dx/L,ty=dy/L,nx=-ty,ny=tx,h=(x-a)*nx+(y-b)*ny,v=u[0]*nx+u[1]*ny;for(const sign of [-1,1]){if(sign*v>=-1e-10)continue;const t=(sign*r-h)/v,z=(x+u[0]*t-a)*tx+(y+u[1]*t-b)*ty;if(z>=0&&z<=L)offer(t,kind,pocket);}for(const [cx,cy] of [[a,b],[A,B]]){const dx=cx-x,dy=cy-y,along=dx*u[0]+dy*u[1],off=dx*u[1]-dy*u[0];if(along>0&&Math.abs(off)<r)offer(along-Math.sqrt(r*r-off*off),kind,pocket);}}for(const p of pocketGeometry(c)){const v=u[0]*p.nx+u[1]*p.ny;if(v<=1e-10)continue;const h=(x-p.x)*p.nx+(y-p.y)*p.ny,t=(r+.002-h)/v,side=(x+u[0]*t-p.x)*p.tx+(y+u[1]*t-p.y)*p.ty,width=p.m+p.flare*clamp((r+.002)/p.depth,0,1);if(Math.abs(side)<=width-r)offer(t,'pocket',p.id);}if(!Number.isFinite(best.distance)){for(const [pos,v,max] of [[x,u[0],c.width],[y,u[1],c.height]])if(Math.abs(v)>1e-9)offer(((v>0?max-r:r)-pos)/v,'rail');}return {...best,point:Number.isFinite(best.distance)?[x+u[0]*best.distance,y+u[1]*best.distance]:origin};}

// Verify candidate directions using the actual integrator, never force a pot.
export function solvePocket(layout,striker,target,pocketId,nominal,power,vertical=0,side=0,params={},allowPower=true){const map=Object.fromEntries(layout.map(b=>[b.id,[b.x,b.y]])),r=(params.radius??MODEL.radius),base=firstAimContact(map,striker,nominal,r);if(!base||base.id!==target)return null;const powers=[power];if(allowPower)for(const v of [2.5,3,3.5,4,2,1.5,1,.5])if(v>0&&!powers.includes(v))powers.push(v);const offsets=[0];for(let i=1;i<=16;i++)offsets.push(i*.005,-i*.005);let attempts=0;for(const force of powers){if(force<=0)continue;for(const delta of offsets){if(++attempts>160)return null;const a=cutAim(map[striker],map[target],r,base.offset+delta).angle,g=firstAimContact(map,striker,a,r);if(!g||g.id!==target)continue;const w=makeWorld(layout,params);strike(w,striker,a,force,vertical,side);while(w.running&&!w.potted.includes(target)){step(w);const b=w.balls.find(b=>b.id===target);if(w.contacts&&w.events.some(e=>e.kind==='ball'&&e.ids.includes(target))&&Math.hypot(b.vx,b.vy,b.rx,b.ry)<.002&&w.time>.2)break;}if(w.events.some(e=>e.kind==='pocket'&&e.pocket===pocketId&&e.ids.includes(target)))return {angle:a,power:force,offset:g.offset,attempts};}}return null;}

// Nearest pocket to the forward object guide's endpoint, within four ball diameters.
export function nearestGuidePocket(origin,dir,c=MODEL,maxDistance=8*c.radius){const end=objectGuideEnd(origin,dir,c);if(end.kind==='pocket')return end.id;let best=null,distance=maxDistance;for(const p of pocketGeometry(c)){const d=Math.hypot(end.point[0]-p.x,end.point[1]-p.y);if(d<=distance){best=p.id;distance=d;}}return best;}

// Predict the striker's exit from its first actual ball collision, until its next
// contact with a ball/cushion/pocket or rest. No invented curves or forced angles.
// Physical cue exit, including the continuous slip-to-roll transition.
export function exitGuide(layout,id,target,angle,power,vertical=0,side=0,params={}){if(power<=0)return null;const w=makeWorld(layout,params);strike(w,id,angle,power,vertical,side);let cursor=0,hit=null,points=[],lastSample=0,initialHeading=null,bendDistance=null,rollDistance=null,rollPoint=null,initialSpeed=0;const b=w.balls.find(b=>b.id===id);function result(event){return {points,normal:hit.ids[0]===id?hit.normal:hit.normal.map(x=>-x),contact:hit.centers[id],objectContact:hit.centers[target],objectVelocity:[hit.after[target].vx,hit.after[target].vy],objectSpin:hit.after[target].wz,throwAngle:Math.atan2(hit.after[target].vy,hit.after[target].vx),event,initialSpeed,initialHeading,bendDistance,rollDistance,rollPoint};}while(w.running){step(w);for(;cursor<w.events.length;cursor++){const ev=w.events[cursor];if(!ev.ids.includes(id))continue;if(!hit){if(ev.kind!=='ball'||!ev.ids.includes(target))return null;hit=ev;points.push(ev.centers[id]);lastSample=w.time;const v=ev.after[id];initialHeading=Math.atan2(v.vy,v.vx);initialSpeed=Math.hypot(v.vx,v.vy);}else{points.push([b.x,b.y]);return result(ev.kind);}}if(hit){const d=Math.hypot(b.x-hit.centers[id][0],b.y-hit.centers[id][1]);if(initialSpeed>.01&&bendDistance===null&&Math.hypot(b.vx,b.vy)>.01){const a=Math.atan2(b.vy,b.vx)-initialHeading;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>=5*Math.PI/180)bendDistance=d;}if(rollDistance===null&&slipState(b)<=1e-5){rollDistance=d;rollPoint=[b.x,b.y];points.push(rollPoint);}if(w.time-lastSample>=.004999){points.push([b.x,b.y]);lastSample=w.time;}}}if(!hit)return null;points.push([b.x,b.y]);return result('rest');}
// Ruler is anchored at the center of the pocket throat, not the decorative outer rim.
// A count of N means N ball diameters from the throat to the object center.
export function pocketRuler(pocket,position,layout={},id=null,c=MODEL){const dx=position[0]-pocket.x,dy=position[1]-pocket.y,D=2*c.radius,d=Math.hypot(dx,dy),u=d>1e-9?[dx/d,dy/d]:[-pocket.nx,-pocket.ny],count=d/D,n=Math.max(1,Math.round(count)),at=i=>[pocket.x+u[0]*i*D,pocket.y+u[1]*i*D],q=at(n),valid=v=>v[0]>=c.radius-1e-9&&v[0]<=c.width-c.radius+1e-9&&v[1]>=c.radius-1e-9&&v[1]<=c.height-c.radius+1e-9&&!Object.entries(layout).some(([k,p])=>k!==id&&Math.hypot(p[0]-v[0],p[1]-v[1])<D-1e-9);return {count,n,snap:valid(q)?q:null,ghosts:Array.from({length:Math.min(60,Math.max(0,Math.floor(count+1e-8)))},(_,i)=>at(i+1)).filter(v=>v[0]>=c.radius-1e-9&&v[0]<=c.width-c.radius+1e-9&&v[1]>=c.radius-1e-9&&v[1]<=c.height-c.radius+1e-9)};}
export const TIP_DIAMETER_MM=12.5;
export function tipMarkerRadius(ballScreenRadius,ballDiameter=68){return ballScreenRadius*TIP_DIAMETER_MM/ballDiameter;}

// Orthogonal ruler anchored at a spot (meters). Zero is the spot itself.
export function spotRuler(origin,position,layout={},id=null,c=MODEL){const D=2*c.radius,dx=position[0]-origin[0],dy=position[1]-origin[1],axis=Math.abs(dx)>=Math.abs(dy)?0:1,delta=axis===0?dx:dy,sign=Math.sign(delta)||1,count=Math.abs(delta)/D,n=Math.max(0,Math.round(count)),at=i=>origin.map((v,j)=>v+(j===axis?i*sign*D:0)),q=at(n),valid=v=>v[0]>=c.radius-1e-9&&v[0]<=c.width-c.radius+1e-9&&v[1]>=c.radius-1e-9&&v[1]<=c.height-c.radius+1e-9&&!Object.entries(layout).some(([k,p])=>k!==id&&Math.hypot(p[0]-v[0],p[1]-v[1])<D-1e-9);return {count,n,axis,sign,snap:valid(q)?q:null,ghosts:Array.from({length:Math.min(60,Math.floor(count+1e-8)+1)},(_,i)=>at(i)).filter(v=>v[0]>=c.radius&&v[0]<=c.width-c.radius&&v[1]>=c.radius&&v[1]<=c.height-c.radius)};}
export function spinMetrics(speed,side,vertical,c=MODEL){const [h,v]=tipOffset(side,vertical),k=2.5*speed/c.radius*60/(2*Math.PI);return {sideRPM:-h*k,verticalRPM:v*k,totalRPM:Math.hypot(h,v)*k};}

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
export function referenceShot({overlap=.5,power=2,vertical=.4,side=0,gap=.20,params={}}={}){const layout=[{id:'cue',x:1.45,y:.875},{id:'one',x:1.45+gap,y:.875}],a=cutAim([layout[0].x,layout[0].y],[layout[1].x,layout[1].y],MODEL.radius,1-overlap),w=makeWorld(layout,params);strike(w,'cue',a.angle,power,vertical,side);while(w.running&&!w.contacts)step(w);const ev=w.events.find(e=>e.kind==='ball');if(!ev)return null;const cb=w.balls[0],ob=w.balls[1],incoming=[Math.cos(a.angle),Math.sin(a.angle)],initial=angleBetween(incoming,[cb.vx,cb.vy]),separation=angleBetween([cb.vx,cb.vy],[ob.vx,ob.vy]);let i=0;while(w.running&&slipState(cb)>1e-5&&!w.rails&&w.contacts===1&&i++<5000)step(w);return {overlap,cutAngle:a.cutAngle,initial,initialSeparation:separation,rollingAngle:Math.hypot(cb.vx,cb.vy)>.001&&!w.rails&&w.contacts===1?angleBetween(incoming,[cb.vx,cb.vy]):null,energyRatio:ev.energyAfter/ev.energyBefore,throwAngle:angleBetween(ev.normal,[ev.after.one.vx,ev.after.one.vy]),spin:ev.after.one.wz};}

export function pyramidLayout(keys,c=MODEL){return [{id:'cue',x:c.width/4,y:c.height/2},...triangleTemplate(keys.filter(k=>k!=='cue').slice(0,15),[c.width*3/4,c.height/2],0,c)];}
export function exerciseAim(layout,reference,shot,r){const id=shot.ball??'cue',a=reference[id],b=layout[id];if(!a||!b||!shot.aim)return null;const angle=Math.atan2(shot.aim[1]-a[1],shot.aim[0]-a[0]),g=firstAimContact(reference,id,angle,r),target=shot.targetBall??g?.id;if(!target)return {id,angle,target:null};if(!layout[target])return null;try{const aim=cutAim(b,layout[target],r,g?.id===target?g.offset:0);return firstAimContact(layout,id,aim.angle,r)?.id===target?{id,angle:aim.angle,target}:null;}catch(_){return null;}}

// Guide only: limit the theoretical tangent to the initial near-straight travel and playable cloth.
export function tangentGuide(report,origin,direction,c=MODEL){if(!report?.points?.length||report.initialSpeed<=.01)return null;const length=report.points.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-report.points[i][0],q[1]-report.points[i][1]),0);const travel=Math.min(length,report.bendDistance??length);const [x,y]=origin,[dx,dy]=direction;let edge=Infinity;for(const [v,d,max] of [[x,dx,c.width],[y,dy,c.height]])if(Math.abs(d)>1e-10)edge=Math.min(edge,((d>0?max-c.radius:c.radius)-v)/d);const distance=Math.max(0,Math.min(travel,edge));return distance>.001?{distance,end:[x+dx*distance,y+dy*distance]}:null;}
