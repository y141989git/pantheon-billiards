// Nominal outcomes only, not probabilities. Associate a jaw with the ball
// and its final approach so previous rails or other balls cannot tint the pot.
export function pocketEntryPredictions(events){
 const jaws=new Map(),pots=[];
 for(const e of events){
  if(e.kind==='jaw'){
   const [id]=e.ids;if(e.pocket)jaws.set(id,e.pocket);else jaws.delete(id);
  }else if(e.kind==='rail'||e.kind==='ball'){
   for(const id of e.ids)jaws.delete(id);
  }else if(e.kind==='pocket'){
   const [id]=e.ids,entry=jaws.get(id)===e.pocket?'jaw':'clean';
   pots.push({id,pocket:e.pocket,entry,iron:!!e.iron});
   jaws.delete(id);
  }
 }
 return pots;
}
export function entryTints(hits){
 const colors=new Map();
 for(const h of hits)if(h.entry==='clean'||!colors.has(h.pocket))
  colors.set(h.pocket,h.entry==='clean'?'clean':'jaw');
 return colors;
}
