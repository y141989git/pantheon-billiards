const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const offset=(p,v,d)=>[p[0]+v[0]*d,p[1]+v[1]*d];

function drawnIronContact(from,p,event,radius,units,geometry){
 // Both table skins draw the same two quadratic rear-rim segments.
 // Read the canonical rim path, not the cavity or the jaw opening.
 const path=geometry?.rim?.match(/[MLQ]|-?(?:\d*\.)?\d+(?:e[+-]?\d+)?/gi);
 if(!path||path.length!==13||path[0]!=='M'||path[3]!=='Q'||path[8]!=='Q')return null;
 const {px,py,sx,sy}=geometry;
 const at=i=>[px+sx*Number(path[i]),py+sy*Number(path[i+1])];
 const segments=[[at(1),at(4),at(6)],[at(6),at(9),at(11)]];
 const normal=[p.nx,p.ny];
 const slope=clamp(Math.tan((event.entryAngle||0)*Math.PI/180),-.35,.35),norm=Math.hypot(1,slope);
 const direction=[(p.nx+slope*p.tx)/norm,(p.ny+slope*p.ty)/norm];
 const r=Math.max(0,radius*units-.35); // bracket has a narrow stroke on the cavity edge
 function hit(dir){
  let nearest=Infinity;
  for(const [a,b,c] of segments)for(let i=0;i<=64;i++){
   const t=i/64,pt=mix(mix(a,b,t),mix(b,c,t),t),x=pt[0]-from[0],y=pt[1]-from[1];
   // The two rim ends can be beside the ball, rather than behind it.
   if(x*normal[0]+y*normal[1]<r*.50)continue;
   const along=x*dir[0]+y*dir[1],across=x*dir[1]-y*dir[0];
   if(along<0||Math.abs(across)>r)continue;
   const first=Math.max(0,along-Math.sqrt(Math.max(0,r*r-across*across)));
   if(first<nearest)nearest=first;
  }
  return nearest<Infinity?{point:offset(from,dir,nearest),distance:nearest}:null;
 }
 return hit(direction)??hit(normal);
}

export function makePocketDrop(event,p,coords,rate=1,now=0,radius=.034,visualGeometry=null){
 const timeScale=clamp(1/Math.max(.1,rate),1,5),from=coords(event),d=(event.x-p.x)*p.nx+(event.y-p.y)*p.ny,t=(event.x-p.x)*p.tx+(event.y-p.y)*p.ty;
 const iron=!!event.iron,back=Math.max(.012,p.depth-radius),depth=clamp(d,.012,back);
 const speed=Number.isFinite(event.entrySpeed)?Math.max(0,event.entrySpeed):0;
 // Use the surface velocities at capture, before the physical world zeros
 // them. q stays untouched in the solver; only the falling mesh rotates.
 const v=event.before?.[event.ids?.[0]],safe=n=>Number.isFinite(n)?n:0;
 const spin={vector:[-safe(v?.ry)/radius,safe(v?.rx)/radius,safe(v?.wz??event.entrySpin)/radius],timeScale};

 const lateral=clamp(t*.65,-.007,.007);
 if(iron&&event.overflight?.contacts?.some(contact=>contact.kind==='pocket-wall'&&contact.surface==='back')){
  // The exact rear-wall collision has already occurred in the physical timeline.
  // Begin on that plane instead of flying forward to a second visual wall.
  const recoil=clamp(.004+speed*.0015,.005,.009);
  const settle=coords({x:event.x-p.nx*recoil,y:event.y-p.ny*recoil});
  const hold=42*timeScale,fall=145*timeScale;
  return {start:now,duration:hold+fall,travel:0,hold,fall,from,wall:from,settle,pocket:p.id,iron,spin};
 }
 if(iron){
  // The physical engine already crossed the throat and captured at its rear plane.
  // This remaining full-size motion reconciles that plane with the deeper artwork.
  const forward=coords({x:event.x+p.nx,y:event.y+p.ny}),units=Math.hypot(forward[0]-from[0],forward[1]-from[1]);
  const hit=drawnIronContact(from,p,event,radius,units,visualGeometry);
  const wall=hit?.point??from;
  const travel=hit?.distance>.15?clamp((hit.distance/units)/Math.max(1.45,speed)*1000,18,55)*timeScale:0;
  const recoil=clamp(.004+speed*.0015,.005,.009)*units;
  const settle=offset(wall,[p.nx,p.ny],-recoil);
  const hold=42*timeScale,fall=145*timeScale;
  return {start:now,duration:travel+hold+fall,travel,hold,fall,from,wall,settle,pocket:p.id,iron,spin};
 }
 // A disk with its center .265 radii over the lip has about 2/3 of
 // its area beyond the opening. This is purely visual: only a physics
 // pocket event can start a drop, including after a jaw rebound.
 const sinkAt=Math.max(d,Math.min(back,.265*radius));
 const towardBowl=(d,t)=>coords({x:p.x+p.nx*d+p.tx*t,y:p.y+p.ny*d+p.ty*t});
 const wall=sinkAt>d+1e-8?towardBowl(sinkAt,t):from;
 const travel=sinkAt>d+1e-8?clamp(1000*(sinkAt-d)/Math.max(.15,speed),14,65)*timeScale:0;
 const settledDepth=Math.max(sinkAt,Math.min(back,Math.max(depth+.012,radius*.92)));
 const settle=towardBowl(settledDepth,lateral);
 const fall=(210+35/(1+speed*3))*timeScale;
 return {start:now,duration:travel+fall,travel,hold:0,fall,from,wall,settle,pocket:p.id,iron,spin};
}

export function pocketDropFrame(d,now){
 const elapsed=Math.max(0,now-d.start);if(elapsed>=d.duration)return null;
 if(elapsed<d.travel){
  const u=elapsed/d.travel;
  return {point:mix(d.from,d.wall,u),scale:1,shade:0,opacity:1,clip:false,phase:'approach'};
 }
 if(elapsed<d.travel+d.hold){
  const u=(elapsed-d.travel)/d.hold;
  return {point:mix(d.wall,d.settle,.38*(1-(1-u)**2)),scale:1,shade:.045*u,opacity:1,clip:false,phase:'iron'};
 }
 const u=clamp((elapsed-d.travel-d.hold)/d.fall,0,1),z=u*u*(3-2*u),ease=1-(1-u)**2;
 return {point:mix(d.wall,d.settle,d.iron?.38+.62*ease:ease),scale:1-.86*z,shade:d.iron?.045+.765*z:.78*z,opacity:1-z,clip:false,phase:'sink'};
}

// Closed form makes both cameras sample the same orientation even when frames
// are skipped. The short damped tail is presentation, not new contact physics.
export function pocketDropOrientation(d,now,q){
 const v=d?.spin?.vector,len=v?Math.hypot(...v):0;
 if(!q||!Number.isFinite(len)||len<1e-8)return q;
 const seconds=Math.max(0,Math.min(now-d.start,d.duration))/d.spin.timeScale/1000;
 if(!seconds)return q;
 const before=d.iron?d.travel/d.spin.timeScale/1000:0;
 const approach=Math.min(seconds,before),after=Math.max(0,seconds-before),tau=d.iron?.047:.079;
 const motion=approach+tau*(-Math.expm1(-after/tau));
 const half=.5*Math.min(len,60)*motion,t=Math.sin(half)/len,c=Math.cos(half),[a,b,z]=v.map(x=>x*t),[w,x,y,k]=q;
 return [c*w-a*x-b*y-z*k,c*x+a*w+b*k-z*y,c*y+b*w+z*x-a*k,c*k+z*w+a*y-b*x];
}
