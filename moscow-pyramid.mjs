// Training/AI variant: house play based on Combined Pyramid, FBSR 2026 §§5–6.
export function insideMoscowHouse(x,house,width){
 return Number.isFinite(x)&&(house==='left'?x<width/4:house==='right'?x>width*3/4:false);
}
export function moscowRestartHouse(balls,width){
 const objects=balls.filter(b=>b.id!=='cue'&&!b.potted);
 return objects.length&&objects.every(b=>insideMoscowHouse(b.x,'left',width))?'right':'left';
}
export function validMoscowPlacement(x,y,balls,c,house){
 const r=balls.find(b=>b.id==='cue')?.radius??c.radius;
 return insideMoscowHouse(x,house,c.width)&&x>=r&&x<=c.width-r&&y>=r&&y<=c.height-r&&
  balls.every(b=>b.id==='cue'||b.potted||Math.hypot(x-b.x,y-b.y)>=r+(b.radius??c.radius)+.001);
}
export function moscowCuePlacement(balls,c,house){
 const q=x=>house==='right'?c.width-x:x;
 for(const f of [.18,.21,.14,.10,.06,.24,.035])for(const y of [.5,.36,.64,.24,.76,.14,.86,.07,.93]){
  const p=[q(c.width*f),c.height*y];
  if(validMoscowPlacement(...p,balls,c,house))return p;
 }
 return null;
}
export function moscowContact(events,house,width){
 for(let i=0;i<events.length;i++){
  const e=events[i];
  if(!e.ids.includes('cue'))continue;
  if(e.kind==='pocket')break;
  if(e.kind!=='ball')continue;
  if(!house)return {index:i,reason:null};
  const objectX=e.centers?.[e.ids.find(id=>id!=='cue')]?.[0],cueX=e.centers?.cue?.[0];
  if(!Number.isFinite(objectX)||!Number.isFinite(cueX))continue;
  if(!insideMoscowHouse(objectX,house,width))return {index:i,reason:null};
  if(insideMoscowHouse(cueX,house,width))return {index:-1,reason:'Биток внутри дома коснулся шара внутри дома.'};
 }
 return {index:-1,reason:house?'Биток не сыграл по шару за линией дома.':'Биток не коснулся прицельного шара.'};
}
export function moscowOutcome(events,after,house,width){
 const {index,reason}=moscowContact(events,house,width);
 const potted=new Set(index<0?[]:events.slice(index+1).filter(e=>e.kind==='pocket').map(e=>e.ids[0]));
 const objects=[...potted].filter(id=>id!=='cue');
 // No opponent in the training/AI variant: pick a remaining object deterministically.
 const cuePotted=potted.has('cue'),replacement=cuePotted?after.find(b=>b.id!=='cue'&&!b.potted&&!potted.has(b.id))?.id??null:null;
 return {legal:index>=0,reason,points:objects.length+Number(!!replacement),objects,replacement,cuePotted};
}
