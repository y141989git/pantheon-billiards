import {MODEL,makeWorld,strike,step} from './physics-russian.js?v=153';
import {shotVariation} from './shot-variation.js?v=153';
// Bounded triangular distributions, uncalibrated engineering assumptions.
// Table coefficients are fixed within a realization, never redrawn on each collision.
export const RISK_RANGES=Object.freeze({slide:.10,roll:.12,reverseSlideBoost:.15,spinDecay:.15,restitution:.008,ballFriction:.15,railRestitution:.035,railFriction:.12,jawRestitution:.045,jawFriction:.15,rubberCompression:.20});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function sampleTable(params={},seed=0,enabled=true){
 if(!enabled)return {...params};const base={...MODEL,...params};let state=(seed^0x9e3779b9)>>>0;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;},z=()=>rand()+rand()-1;
 const result={...params};for(const [k,range] of Object.entries(RISK_RANGES)){const v=base[k],absolute=['restitution','railRestitution','jawRestitution'].includes(k),next=v+z()*range*(absolute?1:v);result[k]=clamp(next,0,absolute?1:k==='rubberCompression'?.003:Infinity);}return result;
}
export function sampleExecution(angle,power,vertical,side,params,seed,realistic=true,factors={execution:true,table:true}){
 const e=shotVariation(angle,power,vertical,side,mixSeed(seed^0x5a19c65b),realistic&&factors.execution!==false);
 return {...e,seed:realistic?seed>>>0:null,params:sampleTable(params,mixSeed(seed^0x8ce37b21),realistic&&factors.table!==false)};
}
function mixSeed(x){x=(x^(x>>>16))>>>0;x=Math.imul(x,0x7feb352d)>>>0;x=(x^(x>>>15))>>>0;x=Math.imul(x,0x846ca68b)>>>0;return (x^(x>>>16))>>>0;}
function wilson(k,n){if(!n)return null;const p=k/n,z=1.96,a=z*z/n,m=(p+a/2)/(1+a),d=z*Math.sqrt(p*(1-p)/n+a/(4*n))/(1+a);return [Math.max(0,m-d),Math.min(1,m+d)];}
export function analyzeShotRisk(layout,id,angle,power,vertical,side,params={},goal={},options={}){
 const n=Math.max(8,Math.min(256,Math.floor(Number(options.samples)||64))),seed=Number(options.seed??20261202)>>>0,factors={execution:options.execution!==false,table:options.table!==false};
 if(!layout.some(b=>b.id===id)||!(power>0))throw Error('Выберите биток и ненулевую силу.');
 const validPocket=x=>['TL','TR','BL','BR','TM','BM'].includes(x);
 function run(e){const w=makeWorld(layout,{...e.params,recordTrails:false});strike(w,id,e.angle,e.power,e.vertical,e.side);while(w.running)step(w);return w;}
 const nominal=run(sampleExecution(angle,power,vertical,side,params,seed,false)),first=nominal.events.find(e=>e.kind==='ball'&&e.ids.includes(id)),obj=goal.object||first?.ids.find(x=>x!==id)||null;
 if(!obj||!layout.some(b=>b.id===obj&&b.id!==id))throw Error('Для оценки чужого или свояка выберите прицельный шар.');
 const potId=goal.kind==='self'?id:obj,pocket=validPocket(goal.pocket)?goal.pocket:nominal.events.find(e=>e.kind==='pocket'&&e.ids.includes(potId))?.pocket??null;
 const counts={success:0,miss:0,wrongPocket:0,jaw:0,jawReject:0,otherContactFirst:0,noContact:0,otherBall:0,strikerPot:0,unfinished:0,rail:0},pockets={},stops=[];
 function classify(w){const es=w.events,hit=es.find(e=>e.kind==='ball'&&e.ids.includes(id)),correct=!obj||!!hit?.ids.includes(obj),pots=es.filter(e=>e.kind==='pocket'),wanted=pots.find(e=>e.ids.includes(potId)),success=correct&&!!wanted&&(!pocket||wanted.pocket===pocket),jaw=es.some(e=>e.kind==='jaw'&&e.ids.includes(potId)),strikerPot=pots.some(e=>e.ids.includes(id));return {success,wanted,jaw,strikerPot,hit,correct,pots};}
 const base=classify(nominal);
 let state=seed;for(let i=0;i<n;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;const e=sampleExecution(angle,power,vertical,side,params,mixSeed(state),true,factors),w=run(e),q=classify(w);
 counts.success+=+q.success;counts.miss+=+(!q.success);counts.wrongPocket+=+(!!q.wanted&&!!pocket&&q.wanted.pocket!==pocket);counts.jaw+=+q.jaw;counts.jawReject+=+(q.jaw&&!q.wanted);counts.otherContactFirst+=+(!!obj&&!!q.hit&&!q.correct);counts.noContact+=+(!!obj&&!q.hit);counts.otherBall+=+q.pots.some(p=>!p.ids.includes(potId)&&!p.ids.includes(id));counts.strikerPot+=+q.strikerPot;counts.unfinished+=+(w.termination!=='rest');counts.rail+=+w.events.some(e=>e.kind==='rail');if(q.wanted)pockets[q.wanted.pocket]=(pockets[q.wanted.pocket]??0)+1;
 const b=w.balls.find(b=>b.id===id);if(!b.potted&&w.termination==='rest')stops.push([b.x,b.y]);}
 const b=nominal.balls.find(b=>b.id===id);let stop=null;if(!b.potted&&nominal.termination==='rest'&&stops.length){const distances=stops.map(p=>Math.hypot(p[0]-b.x,p[1]-b.y)).sort((a,b)=>a-b);const quantile=q=>distances[Math.max(0,Math.ceil(q*distances.length)-1)];stop={center:[b.x,b.y],sampleCount:stops.length,p50:quantile(.5),p90:quantile(.9)};}
 return {n,seed,factors,goal:{object:obj,potId,pocket,kind:goal.kind==='self'?'self':'object'},nominal:base.success,counts,pockets,stop,interval:wilson(counts.success,n)};
}
