import {detectChakChak} from './chak-chak.js';
import {pocketEntryPredictions,nearPocketPreviewMisses} from './pocket-entry.js?v=246';
import {MODEL,MAX_POWER,makeWorld,strike,step,tipOffset} from './physics-russian.js?v=155';
// Nominal full trajectories with samples at collisions; zones are sensitivity indicators, not confidence intervals.
export function cueStopZone(layout,id,angle,power,vertical,side,params={},sample=true,target=null){
 if(!(power>0)||!layout.some(b=>b.id===id))return null;const c={...MODEL,...params};
 function trial(force,v,h,record=false){const w=makeWorld(layout,{...params,recordTrails:false}),routes=Object.fromEntries(w.balls.map(b=>[b.id,[[b.x,b.y]]])),contacts={},railCounts={};let first=null,contact=null,firstContact=null,viaRail=false,seen=0,i=0;const put=b=>{const p=routes[b.id],q=p.at(-1);if(Math.hypot(b.x-q[0],b.y-q[1])>1e-6)p.push([b.x,b.y]);};strike(w,id,angle,force,v,h);
 while(w.running){step(w);let changed=false;for(;seen<w.events.length;seen++){const e=w.events[seen];if(e.kind==='ball'){for(const k of e.ids)contacts[k]=(contacts[k]??0)+1;if(!first&&e.ids.includes(id)){
 first=e.ids.find(k=>k!==id);contact=[w.balls.find(b=>b.id===id).x,w.balls.find(b=>b.id===id).y];
 const center=e.centers?.[id],objectCenter=e.centers?.[first],v=e.before?.[id];
 if(center&&objectCenter&&v)firstContact={id:first,center,objectCenter,incoming:[v.vx,v.vy],radii:[w.balls.find(b=>b.id===id)?.radius,w.balls.find(b=>b.id===first)?.radius],viaRail};
}}if(e.kind==='rail'||e.kind==='jaw'){
 if(!first&&e.ids.includes(id))viaRail=true;
 for(const k of e.ids)railCounts[k]=(railCounts[k]??0)+1;
}changed=true;}if(record&&(++i%12===0||changed||!w.running))for(const b of w.balls)put(b);}
 return {balls:Object.fromEntries(w.balls.map(b=>[b.id,{point:[b.x,b.y],potted:b.potted,distance:b.distance}])),rest:w.termination==='rest',routes,first,contact,firstContact,railCounts,contacts,chakChak:record?detectChakChak(w.events,id):null,events:w.events.filter(e=>['ball','rail','jaw','pocket'].includes(e.kind)).map(e=>({kind:e.kind,ids:e.ids,pocket:e.pocket??null})),pockets:pocketEntryPredictions(w.events,{pockets:w.pockets,balls:w.balls,layout}),nearPocketMisses:record?nearPocketPreviewMisses(w,id,routes):[]};}
 const nominal=trial(power,vertical,side,true),obj=nominal.first??target,ids=[id,...Object.keys(nominal.balls).filter(k=>k!==id&&(nominal.balls[k].distance>.001||k===obj))],cases=[];
 if(sample&&layout.length<=4){for(const [dp,dv] of [[-.05,0],[.05,0],[0,-.015],[0,.015]]){const [h,v]=tipOffset(side,vertical+dv);cases.push(trial(Math.max(.01,Math.min(MAX_POWER,power+dp)),v,h));}}
 function zone(k){const b=nominal.balls[k],minimum=c.radius*1.4;if(!b||b.potted||!nominal.rest||b.distance<.001)return null;const usable=cases.filter(x=>x.rest&&!x.balls[k]?.potted&&x.balls[k]);const dx=Math.max(0,...usable.map(x=>Math.abs(x.balls[k].point[0]-b.point[0]))),dy=Math.max(0,...usable.map(x=>Math.abs(x.balls[k].point[1]-b.point[1])));return {point:b.point,rx:Math.max(minimum,dx+minimum*.5),ry:Math.max(minimum,dy+minimum*.5),samples:cases.length,pottedVariants:cases.filter(x=>x.balls[k]?.potted).length,unfinished:cases.filter(x=>!x.rest).length};}
 const trajectories=ids.map(k=>{let points=nominal.routes[k];if(k===id&&nominal.contact){let index=0,best=Infinity;for(let j=0;j<points.length;j++){const dist=Math.hypot(points[j][0]-nominal.contact[0],points[j][1]-nominal.contact[1]);if(dist<best){best=dist;index=j;}}points=points.slice(index);}return {id:k,kind:k===id?'cue':'object',points,zone:zone(k),distance:nominal.balls[k].distance,potted:nominal.balls[k].potted,rails:nominal.railCounts[k]??0};});
 return {...(zone(id)??{point:null,samples:0}),potted:nominal.balls[id].potted,points:nominal.routes[id],pockets:nominal.pockets,nearPocketMisses:nominal.nearPocketMisses,trajectories,chakChak:nominal.chakChak,first:nominal.first,rest:nominal.rest,events:nominal.events,contact:nominal.contact,firstContact:nominal.firstContact};
}
