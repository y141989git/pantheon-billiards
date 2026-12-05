import {MODEL,makeWorld,strike,step,cutAim,pocketAim,firstAimContact,pocketGeometry,compensateCueHeading,tipOffset} from './physics-russian.js?v=155';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function solveSelectedPocket(layout,striker,object,pocketId,mode,heading,power,vertical=0,side=0,params={},allowAdjust=false,{directOnly=false,maxHeadingDelta=Infinity}={}){
 const c={...MODEL,...params},map=Object.fromEntries(layout.map(b=>[b.id,[b.x,b.y]])),p=pocketGeometry(c).find(x=>x.id===pocketId),a=map[striker],b=map[object],ball=layout.find(x=>x.id===striker);
 if(!p||!a||!b||object===striker||!(power>0)||!['object','self'].includes(mode))return null;
 const self=mode==='self',potId=self?striker:object,base=pocketAim(map,striker,object,[p.x,p.y],c.radius),current=firstAimContact(map,striker,heading,c.radius),nominal=current?.id===object?current.offset:0,central=!base.error?base.offset:nominal;
 let attempts=0;const maxAttempts=self?520:180,seen=new Set();
 function trial(offset,force,v,h,exactAngle=null){
  if(attempts>=maxAttempts)return null;const aim=cutAim(a,b,c.radius,clamp(offset,-.994,.994)),g=firstAimContact(map,striker,aim.angle,c.radius);if(exactAngle===null&&(!g||g.id!==object))return null;
  const angle=exactAngle??compensateCueHeading(ball,aim.angle,g?.distance??0,force,v,h,c),key=[angle,force,v,h].map(x=>x.toFixed(7)).join('/');if(Math.abs(Math.atan2(Math.sin(angle-heading),Math.cos(angle-heading)))>maxHeadingDelta||seen.has(key))return null;seen.add(key);attempts++;
  const w=makeWorld(layout,{...params,recordTrails:false});strike(w,striker,angle,force,v,h);let checked=0,first=null;
  let cutAngle=null;
  while(w.running){
   step(w);
   for(;checked<w.events.length;checked++){
    const e=w.events[checked],hasStriker=e.ids.includes(striker),hasObject=e.ids.includes(object);
    if(directOnly){
     if(!first&&(hasStriker||hasObject)){
      if(e.kind!=='ball'||!hasStriker||!hasObject)return null;
      const v=e.before[striker],speed=Math.hypot(v.vx,v.vy);
      cutAngle=Math.asin(clamp(Math.abs(v.vx*e.normal[1]-v.vy*e.normal[0])/Math.max(1e-9,speed),0,1))*180/Math.PI;
     }else if(first&&hasObject){
      // A graze at the chosen jaws is still direct. Banks, kisses or
      // other pockets aren't the simple single-contact shot being ranked.
      if(e.kind==='ball'||e.kind==='rail'||e.kind==='jaw'&&e.pocket!==pocketId)return null;
     }
    }
    if(e.kind==='ball'&&hasStriker&&!first){
     first=e;if(!hasObject)return null;
    }
    if(e.kind==='pocket'&&e.ids.includes(potId)){
     if(first&&e.pocket===pocketId)return {
      angle,power:force,vertical:v,side:h,offset:clamp(offset,-.994,.994),object,potId,mode,attempts,
      entrySpeed:e.entrySpeed,...(cutAngle===null?{}:{cutAngle})
     };
     return null;
    }
   }
   if(!first&&w.time>0.15){
    const q=w.balls.find(x=>x.id===striker);
    if(q.potted||Math.hypot(q.vx,q.vy,q.rx,q.ry)<.001)return null;
   }
  }
  return null;
 }
 let found=trial(nominal,power,vertical,side,heading);if(found)return found;
 const offsets=[];function add(x){x=clamp(Math.round(x*100000)/100000,-.994,.994);if(!offsets.includes(x))offsets.push(x);}
 const origin=self?nominal:central;add(origin);
 for(const dx of [.0025,.005,.01,.02,.035,.05,.075,.1,.15,.2]){add(origin+dx);add(origin-dx);}
 if(self){for(let i=1;i<=50;i++){add(origin+i*.04);add(origin-i*.04);}}else if(base.error){return null;}
 for(const off of offsets){found=trial(off,power,vertical,side);if(found)return found;}
 if(!allowAdjust)return null;
 const powers=[power,2.5,3,3.5,2,1.5,4,1,.5].filter((x,i,a)=>x>0&&a.indexOf(x)===i);
 const spins=[[side,vertical]];if(self)for(const [h,v] of [[side,0],[side,.35],[side,-.35],[side,-.6],[0,vertical],[.3,vertical],[-.3,vertical],[.3,.35],[-.3,.35],[0,-.55]]){const z=tipOffset(h,v);if(!spins.some(x=>x[0]===z[0]&&x[1]===z[1]))spins.push(z);}
 const shortlist=self?offsets.filter((_,i)=>i<13||i%3===0):offsets;
 for(const [h,v] of spins)for(const force of powers)for(const off of shortlist){if(attempts>=maxAttempts)return null;found=trial(off,force,v,h);if(found)return found;}
 return null;
}

// Preserve tip and power. Only modest changes to the chosen direct object's aim
// are eligible; a bank or a changed destination is not a correction.
export function correctSelectedPocket(layout, striker, object, pocket, heading, power, vertical, side, params){
 return solveSelectedPocket(layout,striker,object,pocket,'object',heading,power,vertical,side,params,false,{directOnly:true,maxHeadingDelta:4*Math.PI/180});
}
