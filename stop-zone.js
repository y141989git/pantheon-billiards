import {MODEL,makeWorld,strike,step,tipOffset} from './physics-russian.js?v=077';
// Sensitivity indicator, not a statistical confidence interval.
export function cueStopZone(layout,id,angle,power,vertical,side,params={},sample=true){
 if(!(power>0)||!layout.some(b=>b.id===id))return null;const c={...MODEL,...params};
 function trial(force,v,h,record=false){const w=makeWorld(layout,{...params,recordTrails:false}),b=w.balls.find(b=>b.id===id),points=[[b.x,b.y]];strike(w,id,angle,force,v,h);let i=0;while(w.running){step(w);if(record&&(++i%40===0||!w.running))points.push([b.x,b.y]);}return {point:[b.x,b.y],potted:b.potted,rest:w.termination==='rest',points,pockets:w.events.filter(e=>e.kind==='pocket').map(e=>({id:e.ids[0],pocket:e.pocket}))};}
 const nominal=trial(power,vertical,side,true);if(nominal.potted||!nominal.rest)return {point:null,potted:nominal.potted,points:nominal.points,pockets:nominal.pockets,samples:0};
 const cases=[];if(sample&&layout.length<=4){for(const [dp,dv] of [[-.05,0],[.05,0],[0,-.015],[0,.015]]){const [h,v]=tipOffset(side,vertical+dv);cases.push(trial(Math.max(.01,Math.min(4,power+dp)),v,h));}}
 const usable=cases.filter(x=>x.rest&&!x.potted),dx=Math.max(0,...usable.map(x=>Math.abs(x.point[0]-nominal.point[0]))),dy=Math.max(0,...usable.map(x=>Math.abs(x.point[1]-nominal.point[1]))),minimum=c.radius*1.4;
 return {point:nominal.point,rx:Math.max(minimum,dx+minimum*.5),ry:Math.max(minimum,dy+minimum*.5),points:nominal.points,pockets:nominal.pockets,samples:cases.length,pottedVariants:cases.filter(x=>x.potted).length,unfinished:cases.filter(x=>!x.rest).length};
}
