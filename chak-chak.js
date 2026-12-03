// A local rail kiss, not a later meeting elsewhere on the table. Limit the
// first-to-second collision to 0.6 s and the first leg to about seven balls.
// These are preview/classification bounds, not physics parameters.
const MAX_SECONDS=.6, MAX_RAIL_DISTANCE=.5;

export function detectChakChak(events,striker){
 const start=events.findIndex(e=>e.kind==='ball'&&e.ids.includes(striker));
 if(start<0)return null;
 const first=events[start],object=first.ids.find(id=>id!==striker),origin=first.centers?.[object];
 if(!origin||!Number.isFinite(first.time))return null;
 let rail=null;
 for(let i=start+1;i<events.length;i++){
  const e=events[i],elapsed=e.time-first.time;
  if(!Number.isFinite(elapsed)||elapsed<0||elapsed>MAX_SECONDS)return null;
  if(e.kind==='ball'){
   if(!rail||!e.ids.includes(striker)||!e.ids.includes(object)||elapsed<=0)return null;
   return {object,point:[rail.x,rail.y],normal:[rail.nx,rail.ny]};
  }
  if(!e.ids.includes(object)&&!e.ids.includes(striker))continue;
  if(e.kind==='jaw'||e.kind==='pocket')return null;
  if(e.kind!=='rail'||!e.ids.includes(object))continue;
  if(rail||!Number.isFinite(e.nx)||!Number.isFinite(e.ny)||!Number.isFinite(e.x)||!Number.isFinite(e.y)||
     Math.hypot(e.x-origin[0],e.y-origin[1])>MAX_RAIL_DISTANCE)return null;
  rail=e;
 }
 return null;
}

export function mountChakWarning(svg,field,coords){
 const ns=svg.namespaceURI;
 const label=document.createElementNS(ns,'g');
 label.dataset.chakWarning='';
 label.setAttribute('pointer-events','none');
 label.setAttribute('role','img');
 label.setAttribute('aria-label','Жди чак-чак!');
 label.style.display='none';
 label.innerHTML='<path fill="none" stroke="#ffde85" stroke-width="1.5"/><circle r="3" fill="#ffde85"/><rect x="-61" y="-13" width="122" height="26" rx="7" fill="#202b25" stroke="#ffde85"/><text y="1" dominant-baseline="middle" text-anchor="middle" fill="#fff1c9" font-family="system-ui,sans-serif" font-size="13.5" font-weight="700">Жди чак-чак!</text>';
 const [line,dot,box,text]=label.children;
 svg.append(label);
 return bounce=>{
  if(!bounce){label.style.display='none';return;}
  const [x,y]=coords({x:bounce.point[0],y:bounce.point[1]});
  const [nx,ny]=bounce.normal;
  const lx=Math.min(field.x+field.w-67,Math.max(field.x+67,x+nx*78));
  const ly=Math.min(field.y+field.h-18,Math.max(field.y+18,y+ny*27));
  dot.setAttribute('cx',x);dot.setAttribute('cy',y);
  line.setAttribute('d','M'+x+','+y+' L'+lx+','+ly);
  box.setAttribute('transform','translate('+lx+' '+ly+')');
  text.setAttribute('transform','translate('+lx+' '+ly+')');
  label.style.display='';
 };
}
