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

// Keep the full label on one half of a long rail, clear of the three pockets.
// For a kiss off a short rail, use the closer top/bottom rail and the same end.
export function chakRailLabelPlacement(field,x,y,nx,ny){
 const {x:left,y:top,w,h}=field,mid=left+w/2;
 const upper=Math.abs(ny)>Math.abs(nx)?ny>0:y<=top+h/2;
 const half= x<mid?0:1, min=left+half*w/2+74,max=left+(half+1)*w/2-74;
 return {x:min<=max?Math.min(max,Math.max(min,x)):left+(half+.5)*w/2,
  y:upper?top-11.2:top+h+11.2,edge:upper?'top':'bottom'};
}

export function mountChakWarning(svg,field,coords){
 const ns=svg.namespaceURI;
 const label=document.createElementNS(ns,'g');
 label.dataset.chakWarning='';
 label.setAttribute('pointer-events','none');
 label.setAttribute('role','img');
 label.setAttribute('aria-label','Жди чак-чак!');
 label.style.display='none';
 label.innerHTML='<circle r="2.6" fill="#ffde85" opacity=".8"/><g data-chak-rail-label=""><rect x="-53" y="-8" width="106" height="16" rx="8" fill="#202b25" stroke="#ffde85" stroke-width=".8"/><text y=".5" dominant-baseline="middle" text-anchor="middle" fill="#fff1c9" font-family="system-ui,sans-serif" font-size="10.5" font-weight="750">Жди чак-чак!</text></g>';
 const [dot,caption]=label.children;
 svg.append(label);
 return bounce=>{
  if(!bounce){label.style.display='none';return;}
  const [x,y]=coords({x:bounce.point[0],y:bounce.point[1]});
  const [nx,ny]=bounce.normal,p=chakRailLabelPlacement(field,x,y,nx,ny);
  dot.setAttribute('cx',x);dot.setAttribute('cy',y);
  caption.setAttribute('transform','translate('+p.x+' '+p.y+')');
  label.dataset.railEdge=p.edge;
  label.style.display='';
 };
}
