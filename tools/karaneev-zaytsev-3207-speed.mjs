import {makeWorld,strike,strikeAtSpeed,step} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {DEFAULT_POCKET_PROFILE,pocketProfileParams} from '../pocket-profiles.js';
import {MATCH_TABLE_PROFILE_50} from '../match-table-profile.js';
const B=[[1927233,397.18,352.4],[1927267,438.35,328.08],[1927300,478.57,303.79],[1927333,498.43,292.04],[1927367,538.2,268.4],[1927400,577.63,245.24],[1927433,596.93,233.9],[1927467,635.05,211.1],[1927500,672.55,188.57],[1927533,691.36,177.67],[1927567,728.51,155.85],[1927600,764.34,134.23],[1927633,782.55,123.49]];
const A=[[1927233,375.88,362.81],[1927267,374.45,356.39],[1927300,372.83,350.3],[1927333,371.78,347.4],[1927367,369.54,341.9],[1927400,366.88,336.95],[1927433,365.41,334.55],[1927467,362.07,330.25],[1927500,358.51,326.45],[1927533,356.55,324.91],[1927567,352.46,321.56],[1927600,347.84,318.86],[1927633,345.41,317.55]];
const corners=[[160.169,107.313],[799.668,107.916],[801.415,429.392],[157.794,427.710]];
const [tl,tr,br,bl]=corners.map(([x,y])=>({x,y})),dx=tr.x-br.x,dy=tr.y-br.y,ex=bl.x-br.x,ey=bl.y-br.y,sx=tl.x-tr.x+br.x-bl.x,sy=tl.y-tr.y+br.y-bl.y,det=dx*ey-ex*dy,g=(sx*ey-ex*sy)/det,h=(dx*sy-sx*dy)/det;
const xy=(x,y)=>{const a=tr.x-tl.x+g*(tr.x-x),b=bl.x-tl.x+h*(bl.x-x),c=tr.y-tl.y+g*(tr.y-y),d=bl.y-tl.y+h*(bl.y-y),u=x-tl.x,v=y-tl.y,k=a*d-b*c;return [3.5*(u*d-b*v)/k,1.75*(a*v-u*c)/k];};
const windows=[['object',B.slice(0,6)],['object',B.slice(5)],['cue',A.slice(0,7)],['cue',A.slice(6)]];
const angle=-37.6663*Math.PI/180,anchor=1927224;
const layout=[{id:'cue',x:1.01209363,y:1.54107491},{id:'object',x:1.24725536,y:1.36863120}];
const base={...equipmentPhysics(),...pocketProfileParams(DEFAULT_POCKET_PROFILE),railCueAssist:true,railPowerLimit:true,squirtDegrees:1.8,swerveElevation:3.2};
function fit(rows){const n=rows.length,mt=rows.reduce((s,p)=>s+p[0],0)/n,den=rows.reduce((s,p)=>s+(p[0]-mt)**2,0),slope=k=>rows.reduce((s,p)=>s+(p[0]-mt)*p[k],0)/den;const vx=slope(1)*1000,vy=slope(2)*1000;return {n,speed:Math.hypot(vx,vy),heading:Math.atan2(vy,vx)*180/Math.PI};}
function sim(speed,match=false){
 const world=makeWorld(layout,match?{...base,...MATCH_TABLE_PROFILE_50}:base),input=speed?strikeAtSpeed(world,'cue',angle,speed):strike(world,'cue',angle,4.5);
 const frames=[];let hit;
 while(world.running&&world.time<2){step(world);hit??=world.events.find(e=>e.kind==='ball');if(hit)frames.push([world.time-hit.time, ...world.balls.map(ball=>({...ball}))]);}
 if(!hit)throw Error('No contact');
 const results=windows.map(([id,w])=>fit(w.map(([t])=>{const frame=frames.find(p=>p[0]+1e-9>=(t-anchor)/1000),b=frame?.find(el=>el.id===id);return [t,b?.x,b?.y];})));
 return {speed,match,input,pre:Math.hypot(hit.before.cue.vx,hit.before.cue.vy),results,events:world.events.filter(e=>['jaw','rail','pocket'].includes(e.kind)).map(e=>({kind:e.kind,id:e.id,pocket:e.pocket})).slice(0,8),potted:world.potted};
}
const output={video:windows.map(([id,w])=>fit(w.map(([t,x,y])=>[t,...xy(x,y)]))),base:sim(0),diagnostic:sim(6.85),profileMatch:sim(0,true)};
console.log(JSON.stringify(output,null,2));
