import {makeWorld,strike,step,firstAimContact,pocketGeometry} from './physics-russian.js?v=184';
import {variantSeeds} from './ready-variant-seeds.js?v=1';
import {targetedPracticeLayout} from './practice-layout.js?v=212-random';

export const READY_VARIANTS=Object.freeze({
 'any-duplet':{title:'Любой дуплет',hint:'Чужой от одного длинного борта в верхнюю или нижнюю среднюю лузу.'},
 'any-abricol':{title:'Любой абриколь',hint:'Биток сначала касается борта, затем чужого и после этого падает сам.'},
 'any-object':{title:'Любой чужой',hint:'Каждый раз новый чужой с резкой: разные дистанции, углы и лузы.'},
 'any-straight':{title:'Любой прямой',hint:'Биток попадает в чужого в лоб, чужой идёт прямо в лузу.'},
 'any-self':{title:'Любой свой',hint:'Каждый раз новый свояк. Разные дистанции, углы и лузы, с накатом без бокового винта.'},
 'any-self-running':{title:'Любой свой · винт на лузу',hint:'Свояк с боковым винтом в сторону лузы относительно исходного направления кия.'},
 'any-self-reverse':{title:'Любой свой · винт от лузы',hint:'Свояк с боковым винтом в противоположную от лузы сторону относительно исходного направления кия.'}
});
const point=(x,y)=>({x,y});
const isSelf=id=>id==='any-abricol'||id.startsWith('any-self');
export function variantScene(id,seed,c,fx=false,fy=false){
 const [coordsA,coordsB,heading,power,vertical,side,pocket]=seed;
 const flip=p=>point(fx?c.width-p[0]:p[0],fy?c.height-p[1]:p[1]);
 const dest=pocket.replace(/[TBLR]/g,k=>({T:fy?'B':'T',B:fy?'T':'B',L:fx?'R':'L',R:fx?'L':'R'}[k]));
 return {balls:[flip(coordsA),flip(coordsB)],preset:{heading:Math.atan2((fy?-1:1)*Math.sin(heading),(fx?-1:1)*Math.cos(heading)),power,vertical,side:fx!==fy?-side:side},
  pocket:dest,kind:isSelf(id)?'self':'object'};
}
export function readyVariantPreview(id,c){
 return variantScene(id,variantSeeds[id][0],c);
}
const relevant=(event,id)=>event.ids?.includes(id);
export function verifyReadyVariant(id,scene,c,all=scene.balls,cue='cue',target='one'){
 const {heading,power,vertical,side}=scene.preset;
 const w=makeWorld(all.map((b,i)=>({...b,id:b.id??(i===0?cue:target)})),{...c,cueElevation:0,maxTime:5.25,recordTrails:false,recordSpeed:false});
 const expected=isSelf(id)?cue:target;
 const shooter=w.balls.find(b=>b.id===cue);
 const pocket=w.pockets.find(p=>p.id===scene.pocket);
 if(!shooter||!pocket)return false;
 const ux=Math.cos(heading),uy=Math.sin(heading),toward=ux*(pocket.y-shooter.y)-uy*(pocket.x-shooter.x);
 if((id==='any-self-running'||id==='any-self-reverse')&&(Math.abs(toward)<.10||
  Math.sign(toward*side)!==(id==='any-self-running'?1:-1)))return false;
 if(id==='any-self'&&!(vertical>.05&&side===0))return false;
 if(id==='any-object'||id==='any-straight'){
  const map=Object.fromEntries(w.balls.map(b=>[b.id,[b.x,b.y]]));
  const contact=firstAimContact(map,cue,heading,c.radius);
  if(contact?.id!==target)return false;
  if(id==='any-object'&&(Math.abs(contact.offset)<.2||Math.abs(contact.offset)>.78))return false;
  if(id==='any-straight'&&Math.abs(contact.offset)>.01)return false;
 }
 strike(w,cue,heading,power,vertical,side);
 let seen=0,hit=false,cueRail=0,objectRail=0,bankLong=false;
 while(w.running){
  step(w);
  for(;seen<w.events.length;seen++){
   const ev=w.events[seen];
   if(ev.kind==='ball'){
    if(hit||!relevant(ev,cue)||!relevant(ev,target))return false;
    hit=true;
   }
   if(ev.kind==='rail'&&relevant(ev,cue)){
    if(hit)return false;
    if(id!=='any-abricol'||++cueRail!==1)return false;
   }
   if(ev.kind==='jaw'&&relevant(ev,cue)&&!hit)return false;
   if(ev.kind==='rail'&&relevant(ev,target)){
    if(id!=='any-duplet'||!hit||++objectRail!==1)return false;
    bankLong=Math.abs(ev.ny)>.98;
   }
   if(ev.kind==='pocket'){
    if(!hit||!relevant(ev,expected)||ev.pocket!==scene.pocket)return false;
    if(id==='any-duplet')return objectRail===1&&bankLong&&(ev.pocket==='TM'||ev.pocket==='BM');
    if(id==='any-abricol')return cueRail===1;
    return true;
   }
  }
 }
 return false;
}
export function planReadyVariant(id,c,current,keys,previous=null,history=[],random=Math.random){
 const seeds=variantSeeds[id],def=READY_VARIANTS[id];
 if(!seeds||!def)return {error:'unknown'};
 const present=new Set(current.map(b=>b.id)),free=keys.filter(k=>!present.has(k));
 if(free.length<2)return {error:'shelf'};
 const pockets=pocketGeometry(c),diameter=2*c.radius+.001;
 if(id==='any-object'||id==='any-self'){
  const positions=scene=>scene.balls.map((b,i)=>({...b,id:free[i]}));
  const result=targetedPracticeLayout(id==='any-self'?'self':'object',{...c,cueElevation:0},pockets,random,{
   history,exclude:previous?.sig,requireVerified:true,
   accept:scene=>scene.balls.every(b=>current.every(q=>Math.hypot(q.x-b.x,q.y-b.y)>=diameter)),
   validate:(scene,preset)=>verifyReadyVariant(id,{...scene,preset},c,[...current,...positions(scene)],...free.slice(0,2))
  });
  return result.error?result:{...result,added:positions(result),title:def.title,
   selection:{index:(previous?.index??-1)+1,sig:result.signature}};
 }
 // Try other genuinely different recipes before reflections of the previous
 // shot. Never return exactly the last placement (even with different IDs).
 const order=Array.from({length:seeds.length},(_,i)=>((previous?.index??-1)+1+i)%seeds.length);
 let legal=false;const tried=new Set();
 for(const index of order){
  for(const [fx,fy] of [[false,false],[true,false],[false,true],[true,true]]){
   const scene=variantScene(id,seeds[index],c,fx,fy);
   const sig=scene.balls.flatMap(b=>[b.x,b.y]).map(n=>n.toFixed(5)).join('/');
   if(sig===previous?.sig||tried.has(sig))continue;
   tried.add(sig);
   if(!scene.balls.every((b,i)=>b.x>=c.radius&&b.x<=c.width-c.radius&&b.y>=c.radius&&b.y<=c.height-c.radius&&
     pockets.every(p=>Math.hypot(p.x-b.x,p.y-b.y)>p.m+c.radius)&&
     current.concat(scene.balls.slice(0,i)).every(q=>Math.hypot(q.x-b.x,q.y-b.y)>=diameter)))continue;
   legal=true;
   const added=scene.balls.map((b,i)=>({...b,id:free[i]}));
   if(!verifyReadyVariant(id,scene,c,[...current,...added],...free.slice(0,2)))continue;
   return {...scene,added,title:def.title,selection:{index,sig}};
  }
 }
 return {error:legal?'unverified':'space'};
}
