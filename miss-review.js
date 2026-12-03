import {hangingBalls} from './shot-outcome.js?v=151';
const point=e=>Number.isFinite(e?.x)&&Number.isFinite(e?.y)?[e.x,e.y]:null;
const dist=(a,b)=>a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):Infinity;
function shotGoals(shot){
 const i=shot?.intent;
 if(i?.ball&&i.pocket)return [{id:i.ball,pocket:i.pocket}];
 return Array.isArray(i?.nominal)?i.nominal.filter(x=>x.id&&x.pocket):[];
}
export function diagnoseMiss(world,shot){
 if(!world||shot?.reality!=='realistic')return null;
 const events=world.events??[],goals=shotGoals(shot);
 // Prefer the selected object when the preview predicts more than one pot.
 const misses=goals.filter(g=>!events.some(e=>e.kind==='pocket'&&e.ids?.includes(g.id)&&e.pocket===g.pocket));
 const want=misses.find(g=>g.id===shot.target)??misses[0];
 const p=world.pockets?.find(x=>x.id===want?.pocket);if(!p)return null;
 const pocket=[p.x,p.y],id=want.id,striker=shot.striker,has=(e,k)=>e.ids?.includes(k);
 const hit=events.find(e=>e.kind==='ball'&&has(e,striker));
 const contact=hit?.centers?.[striker],other=hit?.ids.find(k=>k!==striker);
 let cut=null;
 if(contact&&other&&hit.centers?.[other]){
  const vel=hit.before?.[striker],v=Math.hypot(vel?.vx??0,vel?.vy??0);
  if(v>.01){const q=hit.centers[other];cut=Math.max(-1,Math.min(1,-(vel.vx*(q[1]-contact[1])-vel.vy*(q[0]-contact[0]))/(v*2*(world.c?.radius??.034))));}
 }
 const nominal=Number.isFinite(shot.expectedCut)?shot.expectedCut:null;
 const different=cut!==null&&nominal!==null&&Math.abs(cut-nominal)>.025;
 const cutText=different?(Math.abs(cut)<.02?'Фактическое касание почти в лоб.':(Math.abs(nominal)<.02?'Вместо удара в лоб: ':'Фактическое касание: ')+(cut<0?'левая':'правая')+' резка '+Math.round((1-Math.abs(cut))*100)+'%.'):'';
 const result=(reason,e=null,at=pocket)=>({id,pocket:want.pocket,reason,detail:cutText,center:at,time:Number.isFinite(e?.time)?e.time:null,contactTime:hit?.time??0});
 const wrong=events.find(e=>e.kind==='pocket'&&has(e,id));
 if(wrong)return result('Шар ушёл в другую лузу.',wrong,point(wrong)??pocket);
 const hung=hangingBalls(world).find(ball=>ball.id===id);
 if(hung)return result('Шар качнулся на губках и остался в створе лузы.',hung.jaw,point(hung));
 const contactNear=events.filter(e=>(e.kind==='jaw'||e.kind==='rail')&&has(e,id)&&(!hit||e.time>=hit.time)&&dist(point(e),pocket)<.46);
 const off=e=>(e.x-p.x)*p.tx+(e.y-p.y)*p.ty;
 const jaw=contactNear.find(e=>e.kind==='jaw'&&e.pocket===p.id);
 if(jaw){
  const approach=hit?.centers?.[id]??hit?.centers?.[striker];
  const left=[p.x-p.tx*p.m,p.y-p.ty*p.m],right=[p.x+p.tx*p.m,p.y+p.ty*p.m];
  const l=dist(approach,left),r=dist(approach,right),leftJaw=off(jaw)<0;
  let side=leftJaw?'левую':'правую';
  if(Number.isFinite(l+r)&&Math.abs(l-r)>.012)side=(leftJaw===(l<r))?'ближнюю':'дальнюю';
  return result('Шар ударился в '+side+' губку и не упал.',jaw);
 }
 const rail=contactNear.find(e=>e.kind==='rail');
 if(rail){
  const side=Math.abs(off(rail))>(world.c?.radius??.034)*.7?(off(rail)<0?' левее':' правее')+' лузы':' рядом с лузой';
  const face=Math.abs(rail.ny??0)>=Math.abs(rail.nx??0)?'длинный':'короткий';
  return result('Шар попал в '+face+' борт'+side+'.',rail);
 }
 if(!hit&&id!==striker)return result('Биток не коснулся прицельного шара.');
 if(hit&&id!==striker&&!has(hit,id))return result('Первым биток задел другой шар.',hit,point(hit)??pocket);
 const trail=world.trails?.[id]?.flatMap(leg=>leg.points)??[];
 const close=trail.reduce((best,q)=>dist(q,pocket)<dist(best,pocket)?q:best,null);
 const final=point(world.balls?.find(b=>b.id===id));
 if(close&&dist(close,pocket)<.24){
  const u=(close[0]-p.x)*p.tx+(close[1]-p.y)*p.ty;
  if(Math.abs(u)>Math.max(.018,(p.m??.036)-(world.c?.radius??.034)))return result('Шар прошёл '+(u<0?'левее':'правее')+' створа лузы.');
 }
 if(final&&dist(final,pocket)>.10&&world.termination!=='time-limit')return result('Шар остановился, не дойдя до лузы.');
 return result('Шар не упал. Однозначной причины по событиям удара нет.');
}

// A geometric call only describes where the guide was pointing. It does not
// declare a nominal pot, and never supplies a fluke or a collision reason.
export function suggestedReviewPocket(from,direction,end,pockets){
 const [x,y]=from??[],[dx,dy]=direction??[],length=Math.hypot(dx,dy);
 if(![x,y,dx,dy].every(Number.isFinite)||length<1e-8)return null;
 if(end?.kind==='pocket'&&end.id)return end.id;
 const ux=dx/length,uy=dy/length,limit=dist(from,end?.point);
 if(!Number.isFinite(limit))return null;
 const candidates=pockets.map(p=>{
  const x1=p.x-x,y1=p.y-y;
  return {p,along:x1*ux+y1*uy,off:Math.abs(ux*y1-uy*x1)};
 }).filter(({p,along,off})=>along>0&&along<=limit+.11&&off<=p.m+.008);
 return candidates.sort((a,b)=>a.along-b.along)[0]?.p.id??null;
}
