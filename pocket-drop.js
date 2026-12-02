const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
export function makePocketDrop(event,p,coords,rate=1,now=0){
 const timeScale=clamp(1/Math.max(.1,rate),1,5),from=coords(event),d=(event.x-p.x)*p.nx+(event.y-p.y)*p.ny,t=(event.x-p.x)*p.tx+(event.y-p.y)*p.ty;
 // Iron capture already occurred at the simulated back wall. Do not rewind the ball.
 const iron=!!event.iron,depth=iron?d:Math.max(d,Math.min(p.depth-.034,.034+Math.min(.006,(event.entrySpeed??0)*.003)));
 const wall=coords({x:p.x+p.nx*depth+p.tx*clamp(t,-.009,.009),y:p.y+p.ny*depth+p.ty*clamp(t,-.009,.009)});
 const settle=coords({x:p.x+p.nx*(iron?Math.max(.020,depth-.009):depth+.003)+p.tx*clamp(t*.65,-.007,.007),y:p.y+p.ny*(iron?Math.max(.020,depth-.009):depth+.003)+p.ty*clamp(t*.65,-.007,.007)});
 const travel=(iron?0:70)*timeScale,hold=(iron?48:15)*timeScale,fall=245*timeScale;return {start:now,duration:travel+hold+fall,travel,hold,fall,from,wall:iron?from:wall,settle,pocket:p.id,iron};
}
export function pocketDropFrame(d,now){
 const elapsed=Math.max(0,now-d.start);if(elapsed>=d.duration)return null;
 if(d.travel>0&&elapsed<d.travel){const u=elapsed/d.travel;return {point:mix(d.from,d.wall,1-(1-u)**2),scale:1,shade:0,opacity:1,clip:false};}
 if(elapsed<d.travel+d.hold){const u=(elapsed-d.travel)/Math.max(1,d.hold);return {point:mix(d.wall,d.settle,d.iron?.16*u:0),scale:1,shade:.05,opacity:1,clip:false};}
 const u=clamp((elapsed-d.travel-d.hold)/d.fall,0,1),z=u*u;
 return {point:mix(d.wall,d.settle,1-(1-u)**2),scale:1-.76*z,shade:.08+.72*z,opacity:1-.98*Math.pow(u,2.8),clip:true};
}
