const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const family=p=>p?.id?.endsWith('M')?'middle':'corner';
const shape=(a,b,p)=>{
 const x=b.x-a.x,y=b.y-a.y,u=p.x-b.x,v=p.y-b.y;
 const approach=Math.hypot(x,y),travel=Math.hypot(u,v);
 return {approach,travel,angle:Math.acos(clamp((x*u+y*v)/Math.max(1e-8,approach*travel),-1,1)),
  entry:Math.atan2(Math.abs(u*p.tx+v*p.ty),u*p.nx+v*p.ny)};
};
function similar(a,b){
 const scaled=Math.hypot((a.approach-b.approach)/.36,(a.travel-b.travel)/.30,
  (a.angle-b.angle)/.43,(a.entry-b.entry)/.34);
 return scaled<=1.12?Math.max(0,1-scaled/1.12):0;
}
// Samples re-rank legal verified shots. Matching a motif cannot change any
// physical parameter or create a pot. Side and orientation can be mirrored.
export function coachShotPreferences(records,pockets,rules){
 const pocketMap=new Map(pockets.map(p=>[p.id,p]));
 const examples=[],seen=new Set();
 for(const r of records??[]){
  if(!['good','bad','correction'].includes(r?.rating)||r.position?.rules!==rules||!['self','object'].includes(r.kind))continue;
  const a=r.position.balls?.find(q=>q.id===r.position.striker),b=r.position.balls?.find(q=>q.id===r.target);
  if(!a||!b)continue;
  const p=pocketMap.get(r.pocket);
  if(!p&&r.rating!=='correction')continue;
  const key=JSON.stringify([r.kind,a.id,b.id,r.pocket,[a.x,a.y,b.x,b.y].map(n=>Math.round(n*40))]);
  if(seen.has(key))continue;
  seen.add(key);
  // A correction may not specify a pocket. It attaches to the exact pair
  // regardless of the called corner, and transfers only via plausible routes.
  const patterns=(p?[p]:pockets.slice().sort((x,y)=>distance(b,x)-distance(b,y)).slice(0,2))
   .map(q=>({family:family(q),shape:shape(a,b,q)}));
  examples.push({a,b,p,rating:r.rating,kind:r.kind,patterns});
  if(examples.length>=140)break;
 }
 return (a,b,p,kind)=>{
  if(!examples.length)return {weight:0};
  const candidate=shape(a,b,p),where=family(p);
  let exact=0,boost=0,penalty=0,source=null;
  for(const sample of examples){
   if(sample.kind!==kind)continue;
   const same=a.id===sample.a.id&&b.id===sample.b.id&&distance(a,sample.a)<=.07&&distance(b,sample.b)<=.07&&(!sample.p||sample.p.id===p.id);
   if(same&&sample.rating!=='bad'){
    const value=sample.rating==='correction'?5:4;
    if(value>exact){exact=value;source=sample.rating==='correction'?'Твой вариант в этой геометрии':'Ранее понравился этот удар';}
    continue;
   }
   for(const pattern of sample.patterns){
    if(pattern.family!==where)continue;
    const match=similar(candidate,pattern.shape);
    if(sample.rating==='bad')penalty=Math.max(penalty,.56*match);
    else boost=Math.max(boost,(sample.rating==='correction'?1.62:1.28)*match);
   }
  }
  if(exact)return {weight:exact,reason:source,explicit:true};
  const weight=boost-penalty;
  return {weight,reason:weight>.45?'Похож на ранее одобренный вариант':null};
 };
}
