export function isNewBallKey(e){
 return e.code==='KeyN'||['n','т'].includes(e.key?.toLowerCase());
}
export function emptyBallSpot(field,radius,positions,origin){
 const {x,y,w,h}=field,center=origin??[x+w/2,y+h/2],step=radius*2.4;
 const balls=Object.values(positions);
 for(let ring=0;ring<15;ring++){
  const n=Math.max(1,ring*8);
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n,cx=center[0]+ring*step*Math.cos(a),cy=center[1]+ring*step*Math.sin(a);
   if(cx<x+radius||cy<y+radius||cx>x+w-radius||cy>y+h-radius)continue;
   if(!balls.some(([bx,by])=>Math.hypot(bx-cx,by-cy)<2*radius+.5))return {x:cx,y:cy};
  }
 }
 return null;
}
// Quick add spreads the balls across the cloth; point-and-place remains separate.
export function randomBallSpot(field,radius,positions,random=Math.random){
 const {x,y,w,h}=field,pad=radius*1.6;
 if(w<2*pad||h<2*pad)return emptyBallSpot(field,radius,positions);
 const balls=Object.values(positions),gap=2*radius+.5;
 let first;
 for(let attempt=0;attempt<32;attempt++){
  const cx=x+pad+random()*(w-2*pad),cy=y+pad+random()*(h-2*pad);
  first??=[cx,cy];
  if(!balls.some(([bx,by])=>Math.hypot(bx-cx,by-cy)<gap))return {x:cx,y:cy};
 }
 return emptyBallSpot(field,radius,positions,first);
}
// Cosmetic nap mark from a forceful launch, not a second trajectory or a heat model.
export function clothLaunchMark(field,point,heading,speed,unitsPerMetre){
 if(![...point,heading,speed,unitsPerMetre].every(Number.isFinite)||speed<3.25||unitsPerMetre<=0)return null;
 const [x,y]=point,u=Math.cos(heading),v=Math.sin(heading);
 const minX=field.x+2,maxX=field.x+field.w-2,minY=field.y+2,maxY=field.y+field.h-2;
 if(x<minX||x>maxX||y<minY||y>maxY)return null;
 const edge=(p,dir,min,max)=>Math.abs(dir)<1e-8?Infinity:((dir>0?max:min)-p)/dir;
 const length=Math.min((.049+Math.min(.026,(speed-3.25)*.022))*unitsPerMetre,edge(x,u,minX,maxX),edge(y,v,minY,maxY));
 if(length<.032*unitsPerMetre)return null;
 const from=.009*unitsPerMetre;
 return {a:[x+u*from,y+v*from],b:[x+u*length,y+v*length],opacity:.15+Math.min(.075,(speed-3.25)*.07)};
}
