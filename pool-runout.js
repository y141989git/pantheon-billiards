// Headless, deterministic beam search for a single 8-ball inning.
// Adapters separate the search from the current planar pool physics.
import {poolField,poolRadius as R} from './pool-geometry.js?v=1';
import {launchPool,stepPool,poolTimeStep} from './pool-shot.js?v=266';

const {x,y,w,h}=poolField;
export const poolRunoutPockets=Object.freeze([
 ['TL','верхняя левая',x,y],['TM','верхняя средняя',x+w/2,y],['TR','верхняя правая',x+w,y],
 ['BL','нижняя левая',x,y+h],['BM','нижняя средняя',x+w/2,y+h],['BR','нижняя правая',x+w,y+h],
].map(([id,label,px,py])=>Object.freeze({id,label,point:Object.freeze([px,py])})));
const presets={
 safe:{angle:56,width:6,powers:[.9,1.15,1.45,1.8,2.2,2.7,3.3],cut:1.25,rail:1.2,traffic:1.2},
 balanced:{angle:67,width:8,powers:[.85,1.1,1.35,1.65,2,2.4,2.9,3.45,4],cut:.85,rail:.75,traffic:.85},
 pro:{angle:76,width:9,powers:[.8,1,1.25,1.55,1.9,2.3,2.75,3.25,3.75,4.4],cut:.60,rail:.45,traffic:.65}
};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const len=a=>Math.hypot(...a),clip=(v,a,b)=>Math.max(a,Math.min(b,v)),distance=(a,b)=>len(sub(a,b));
const angleOf=a=>Math.atan2(a[1],a[0]);
function segmentGap(a,b,p){
 const d=sub(b,a),t=clip(dot(sub(p,a),d)/(dot(d,d)||1),0,1);
 return Math.hypot(p[0]-a[0]-d[0]*t,p[1]-a[1]-d[1]*t);
}
function inside([a,b]){return a>=x+R-.01&&a<=x+w-R+.01&&b>=y+R-.01&&b<=y+h-R+.01;}
const onGroup=(id,group)=>group==='solids'?id>=1&&id<=7:id>=9&&id<=15;
const rem=(layout,group)=>Object.keys(layout).map(Number).filter(id=>onGroup(id,group));
export function validRunoutLayout(layout){
 const entries=Object.entries(layout??{});
 return !!layout?.[0]&&!!layout?.[8]&&entries.length<=16&&entries.every(([id,p],i)=>(
  /^(?:[0-9]|1[0-5])$/.test(id)&&Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&inside(p)&&
  entries.slice(0,i).every(([,q])=>Array.isArray(q)&&distance(p,q)>=2*R-.025)
 ));
}
export function poolRunoutPocketAt(a,b){
 const best=poolRunoutPockets.map(p=>[distance(p.point,[a,b]),p.id]).sort((j,k)=>j[0]-k[0])[0];
 return best[0]<28?best[1]:null;
}
function geometryOptions(layout,targets,profile){
 const cue=layout[0],list=[];
 for(const id of targets){
  const ball=layout[id],others=Object.entries(layout).filter(([n])=>n!=='0'&&+n!==id).map(([,p])=>p);
  for(const pocket of poolRunoutPockets){
   const dir=sub(pocket.point,ball),d=len(dir);if(d<R||others.some(p=>segmentGap(ball,pocket.point,p)<2*R-.03))continue;
   const u=dir.map(n=>n/d),ghost=[ball[0]-2*R*u[0],ball[1]-2*R*u[1]];
   if(!inside(ghost)||others.some(p=>segmentGap(cue,ghost,p)<2*R+.02))continue;
   const aim=sub(ghost,cue),a=len(aim);if(a<R||dot(aim,sub(ball,cue))<=0)continue;
   const cosine=clip(dot(aim,u)/a,-1,1),cut=Math.acos(cosine)*180/Math.PI;
   if(cut>profile.angle)continue;
   const minimum=Math.sqrt(2*68*(a+d/(Math.max(.2,.965*cosine)**2)))/(684/2.54);
   const risk=profile.cut*(cut/75)**2+.25*a/w+.40*d/w;
   list.push({id,pocket:pocket.id,angle:angleOf(aim),cut,minimum,risk});
  }
 }
 return list.sort((a,b)=>a.risk-b.risk);
}
export function evaluatePoolRunoutShot(layout,shot){
 const balls=launchPool(layout,shot.angle,shot.power),potted=[],path=[layout[0].slice()],event={first:null};
 let moving=true,i=0,cue=balls.find(b=>b.id==='0');
 for(;moving&&i<17/poolTimeStep;i++){
  moving=stepPool(balls,event);
  for(const b of balls)if(b.out&&!potted.some(p=>p.id===+b.id))potted.push({id:+b.id,pocket:poolRunoutPocketAt(b.x,b.y)});
  if(cue.out||potted.some(p=>p.id!==shot.id)||event.first!==null&&+event.first!==shot.id)return null;
  if(i%24===0&&distance(path.at(-1),[cue.x,cue.y])>.6)path.push([cue.x,cue.y]);
 }
 if(moving||event.first===null||potted.length!==1||potted[0].pocket!==shot.pocket)return null;
 const end=Object.fromEntries(balls.filter(b=>!b.out).map(b=>[b.id,[b.x,b.y]]));
 path.push(end[0]);
 return {layout:end,cuePath:path,traffic:balls.filter(b=>!b.out&&b.id!=='0'&&distance(end[b.id],layout[b.id])>R).length};
}
function leaveCost(layout,profile){
 const c=layout[0],d=Math.min(c[0]-x,x+w-c[0],c[1]-y,y+h-c[1])-R;
 return profile.rail*.18*(1-clip(d/52,0,1));
}
export function planPoolRunout(layout,{group='solids',strategy='safe',budget=1100,evaluate=evaluatePoolRunoutShot}={}){
 if(!validRunoutLayout(layout)||!['solids','stripes'].includes(group)||!Object.hasOwn(presets,strategy))return {status:'invalid',steps:[],tested:0,total:0};
 const profile=presets[strategy],total=rem(layout,group).length+1,limit=clip(Math.trunc(Number(budget)||1100),1,3500);
 let beam=[{layout,steps:[],cost:0}],best=beam[0],tested=0;
 for(let depth=0;depth<total&&tested<limit;depth++){
  const candidates=[],seen=new Map();
  for(const state of beam){
   const ids=rem(state.layout,group),last=!ids.length,options=geometryOptions(state.layout,last?[8]:ids,profile);
   for(const proposal of options){
    const powers=[...new Set([...profile.powers,Math.ceil((proposal.minimum+.07)*10)/10])].filter(p=>p>=proposal.minimum-.08&&p<=4.7).sort((a,b)=>a-b);
    for(const power of powers){
     if(tested>=limit)break;
     tested++;
     const stateNext=evaluate(state.layout,{...proposal,power});if(!stateNext)continue;
     const nextIds=rem(stateNext.layout,group),future=last?[]:geometryOptions(stateNext.layout,nextIds.length?nextIds:[8],profile);
     const delta=proposal.risk+.20*(power/3.8)**2+leaveCost(stateNext.layout,profile)+stateNext.traffic*.12*profile.traffic;
     const score=state.cost+delta,step={id:proposal.id,pocket:proposal.pocket,angle:proposal.angle,power,cut:proposal.cut,cuePath:stateNext.cuePath,cueEnd:stateNext.layout[0],cueTip:[0,0],start:state.layout};
     const node={layout:stateNext.layout,steps:[...state.steps,step],cost:score,rank:score+(last?0:future.length?.40*future[0].risk:4)};
     if(node.steps.length>best.steps.length||node.steps.length===best.steps.length&&node.rank<(best.rank??Infinity))best=node;
     if(last||future.length){
      const key=Object.entries(node.layout).map(([n,p])=>n+':'+p.map(v=>Math.round(v/5)).join(',')).join('|');
      if(!seen.has(key)||seen.get(key).rank>node.rank){seen.set(key,node);}
     }
    }
    if(tested>=limit)break;
   }
   if(tested>=limit)break;
  }
  candidates.push(...seen.values());candidates.sort((a,b)=>a.rank-b.rank);beam=candidates.slice(0,profile.width);
  if(!beam.length)break;
 }
 const status=best.steps.length===total?'complete':best.steps.length?'partial':'none';
 const steps=best.steps.map(({start,...shot})=>{
  const trials=[[-.20,1],[.20,1],[0,.94],[0,1.06]];
  const leaves=trials.map(([degrees,scale])=>evaluate(start,{...shot,angle:shot.angle+degrees*Math.PI/180,power:Math.min(4.7,shot.power*scale)})).filter(Boolean);
  return {...shot,checksPassed:leaves.length,checksTotal:trials.length,zoneRadius:leaves.length?Math.max(...leaves.map(s=>distance(shot.cueEnd,s.layout[0]))):null};
 });
 return {status,steps,tested,total};
}
