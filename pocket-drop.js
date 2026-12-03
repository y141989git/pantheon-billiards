const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
export function makePocketDrop(event,p,coords,rate=1,now=0,radius=.034){
 const timeScale=clamp(1/Math.max(.1,rate),1,5),from=coords(event),d=(event.x-p.x)*p.nx+(event.y-p.y)*p.ny,t=(event.x-p.x)*p.tx+(event.y-p.y)*p.ty;
 // Iron capture has already occurred at the simulated back wall: recoil is display only.
 const iron=!!event.iron,back=Math.max(.012,p.depth-radius),depth=clamp(d,.012,back);
 const speed=Number.isFinite(event.entrySpeed)?Math.max(0,event.entrySpeed):0;
 const recoilDepth=iron?Math.max(.012,depth-clamp(.002+speed*.0015,.004,.008)):Math.min(back,depth+.003);
 const lateral=iron?clamp(t*.8,-.012,.012):clamp(t*.65,-.007,.007);
 const settle=coords({x:p.x+p.nx*recoilDepth+p.tx*lateral,y:p.y+p.ny*recoilDepth+p.ty*lateral});
 const travel=0,hold=(iron?36:0)*timeScale,fall=(iron?105:145+Math.min(45,speed*18))*timeScale;
 return {start:now,duration:travel+hold+fall,travel,hold,fall,from,wall:from,settle,pocket:p.id,iron};
}
export function pocketDropFrame(d,now){
 const elapsed=Math.max(0,now-d.start);if(elapsed>=d.duration)return null;
 if(d.travel>0&&elapsed<d.travel){const u=elapsed/d.travel;return {point:mix(d.from,d.wall,1-(1-u)**2),scale:1,shade:0,opacity:1,clip:false};}
 if(elapsed<d.travel+d.hold){const u=(elapsed-d.travel)/Math.max(1,d.hold);return {point:mix(d.wall,d.settle,d.iron?.44*(1-(1-u)**2):0),scale:1,shade:.05,opacity:1,clip:d.iron};}
 const u=clamp((elapsed-d.travel-d.hold)/d.fall,0,1),z=u*u;
 return {point:mix(d.wall,d.settle,d.iron?.44+.56*(1-(1-u)**2):1-(1-u)**2),scale:1-.76*z,shade:.08+.72*z,opacity:1-.98*Math.pow(u,2.8),clip:true};
}
