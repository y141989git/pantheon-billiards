// Stationary micro-fibres in table coordinates. Two SVG paths per material,
// cached once; no per-fibre DOM nodes, per-frame noise, or physics settings.
const width=149,height=117;
function card(seeded,count,moreWoven){
 let state=seeded;
 const n=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const paths=['',''];const f=x=>Number(x.toFixed(2));
 for(let i=0;i<count;i++){
  const x=2+n()*(width-4),y=2+n()*(height-4),split=n(),a=(n()-.5)*(moreWoven?2.4:1.45)+(moreWoven&&split<.38?Math.PI/2:0);
  const L=(moreWoven ? .55 : .39)+n()*(moreWoven ? 1.15 : .99),dx=Math.cos(a)*L,dy=Math.sin(a)*L;
  paths[i&1]+='M'+f(x)+' '+f(y)+'q'+f(dx*.56)+' '+f(dy*.5+(n()-.5)*.25)+' '+f(dx)+' '+f(dy);
 }
 return paths;
}
const pyramid=card(0x39dbc,1550,false),pool=card(0x7c2a4,2300,true);
export function clothNapDef(id,style='pyramid'){
 const p=style==='pool',paths=p?pool:pyramid;
 return `<pattern id="${id}" width="${width}" height="${height}" patternUnits="userSpaceOnUse"><path d="${paths[0]}" fill="none" stroke="#effff0" opacity="${p ? .12 : .088}" stroke-width="${p ? .49 : .43}" stroke-linecap="round"/><path d="${paths[1]}" fill="none" stroke="#10251e" opacity="${p ? .15 : .11}" stroke-width="${p ? .49 : .43}" stroke-linecap="round"/></pattern>`;
}
