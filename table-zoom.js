const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

/** Camera math only; layout and physical dimensions stay in table space. */
export function tableCamera(base,scale,anchor,placement){
 const z=clamp(Number.isFinite(scale)?scale:1,1,2);
 if(z<=1.015)return {...base,scale:1};
 const w=base.w/z,h=base.h/z;
 return {x:clamp(anchor.x-placement.x*w,base.x,base.x+base.w-w),
  y:clamp(anchor.y-placement.y*h,base.y,base.y+base.h-h),w,h,scale:z};
}

export function mountTableZoom(svg,{enabled,canWheel=()=>true,onPrimary,onPinch,onChange}={}){
 const doc=svg.ownerDocument,win=doc.defaultView;
 const original=svg.getAttribute('viewBox'),[x,y,w,h]=original.trim().split(/[ ,]+/).map(Number);
 const base={x,y,w,h},touches=new Map();
 let camera={...base,scale:1},pinching=false,gesture=null,webkit=null,frame=0,lastTouch=0,lastWebkit=0;
 const stop=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();};
 const project=(x,y)=>{
  const m=svg.getScreenCTM();return m?new DOMPoint(x,y).matrixTransform(m.inverse()):null;
 };
 const local=(clientX,clientY)=>{
  const p=project(clientX,clientY);
  return p?{x:(p.x-camera.x)/camera.w,y:(p.y-camera.y)/camera.h}:null;
 };
 const midpoint=()=>{
  const [a,b]=touches.values();
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(b.x-a.x,b.y-a.y)}:null;
 };
 function apply(c){
  if(camera.x===c.x&&camera.y===c.y&&camera.scale===c.scale)return;
  camera=c;
  if(c.scale===1){svg.setAttribute('viewBox',original);delete svg.dataset.zoomed;}
  else{svg.setAttribute('viewBox',[c.x,c.y,c.w,c.h].map(v=>v.toFixed(5)).join(' '));svg.dataset.zoomed='';}
  onChange?.(c);
 }
 function at(scale,anchor,p){if(anchor&&p)apply(tableCamera(base,scale,anchor,p));}
 function fromPoint(scale,cx,cy){at(scale,project(cx,cy),local(cx,cy));}
 function center(){const r=svg.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];}
 function flush(){
  frame=0;const m=midpoint();
  if(gesture&&m&&enabled())at(gesture.scale*m.d/gesture.distance,gesture.anchor,local(m.x,m.y));
 }
 function reset(){apply({...base,scale:1});}
 function sync(){
  if(enabled())return;
  touches.clear();gesture=webkit=null;pinching=false;
  if(frame){win.cancelAnimationFrame(frame);frame=0;}
  reset();
 }
 doc.addEventListener('pointerdown',e=>{
  if(!enabled()||e.pointerType!=='touch'||!svg.contains(e.target))return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size===1&&!pinching){onPrimary?.();return;}
  if(!pinching){
   pinching=true;lastTouch=performance.now();onPinch?.();
   const m=midpoint();gesture=m&&{anchor:project(m.x,m.y),distance:Math.max(1,m.d),scale:camera.scale};
   for(const id of touches.keys())try{svg.setPointerCapture(id);}catch(_){}
  }else try{svg.setPointerCapture(e.pointerId);}catch(_){}
  stop(e);
 },true);
 doc.addEventListener('pointermove',e=>{
  if(!touches.has(e.pointerId))return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(!pinching)return;
  stop(e);
  if(!frame&&gesture)frame=win.requestAnimationFrame(flush);
 },true);
 for(const type of ['pointerup','pointercancel'])doc.addEventListener(type,e=>{
  if(!touches.has(e.pointerId))return;
  if(pinching){
   if(frame){win.cancelAnimationFrame(frame);if(type==='pointerup')flush();else frame=0;}
   gesture=null;lastTouch=performance.now();stop(e);
  }
  touches.delete(e.pointerId);if(!touches.size)pinching=false;
 },true);
 for(const type of ['click','dblclick','contextmenu'])svg.addEventListener(type,e=>{
  if(enabled()&&lastTouch&&performance.now()-lastTouch<360&&
   (pinching||e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents))stop(e);
 },true);

 svg.addEventListener('wheel',e=>{
  if(!enabled()||!canWheel()||pinching)return;
  const unit=e.deltaMode===1?16:e.deltaMode===2?180:1;
  if(e.ctrlKey){
   stop(e);if(webkit||lastWebkit&&performance.now()-lastWebkit<150)return;
   fromPoint(camera.scale*Math.exp(clamp(-e.deltaY*unit*.009,-2,2)),e.clientX,e.clientY);
  }else if(camera.scale>1&&!e.altKey&&!e.metaKey&&!e.shiftKey){
   const point=project(e.clientX,e.clientY),shift=project(e.clientX+e.deltaX*unit,e.clientY+e.deltaY*unit);
   if(point&&shift){
    stop(e);at(camera.scale,{x:camera.x+shift.x-point.x,y:camera.y+shift.y-point.y},{x:0,y:0});
   }
  }
 },{passive:false});
 // Safari may expose the trackpad gesture separately from Ctrl+wheel.
 for(const type of ['gesturestart','gesturechange','gestureend'])svg.addEventListener(type,e=>{
  if(!enabled()||!canWheel()||pinching)return;
  stop(e);lastWebkit=performance.now();
  const [cx,cy]=Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)?[e.clientX,e.clientY]:center();
  if(type==='gesturestart')webkit={anchor:project(cx,cy),placement:local(cx,cy),scale:camera.scale};
  else if(type==='gestureend')webkit=null;
  else if(webkit)at(webkit.scale*e.scale,webkit.anchor,webkit.placement);
 },{passive:false});
 svg.addEventListener('keydown',e=>{
  if(!enabled()||!canWheel()||e.target!==svg||e.ctrlKey||e.metaKey||e.altKey)return;
  if(!['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(e.code))return;
  stop(e);const [cx,cy]=center();
  fromPoint(camera.scale*(['Equal','NumpadAdd'].includes(e.code)?1.25:.8),cx,cy);
 },true);
 win.addEventListener('blur',()=>{
  touches.clear();pinching=false;gesture=webkit=null;
  if(frame){win.cancelAnimationFrame(frame);frame=0;}
 });
 return {sync,reset,scale:()=>camera.scale};
}
