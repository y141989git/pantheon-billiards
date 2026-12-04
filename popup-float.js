// The same title-grab affordance for modal dialogs and anchored game menus.
const POPUPS='dialog[open],[role="dialog"]:not([hidden]),#labExtras,#labClothMenu,#labAnchorMenu,#labExercisePicker,#labHotkeys,#labStrokeDetails,#labReadyPositions,#labPhoneModes,#labMissReview,#labThemePicker';
const HEADS='header,.labExtrasHead,.labFocusMenuHead,.labStrokeDetailsHead,.labReadyHead,.labPhoneModesHead,.labMissHead,.labPlanHeading,.labSoundHead,.labFavoriteShotsHead,.onbillManualHeader,[data-popup-grip]';
const INTERACTIVE='button,a,input,select,textarea,summary,[contenteditable=true],[role=button],[role=slider]';
const clamp=(v,l,h)=>Math.max(l,Math.min(v,Math.max(l,h)));
const savedStyles=['position','left','top','right','bottom','width','margin','transform','translate','z-index','box-sizing'];
const size=(rect,root,rotated)=>{
 const r=root.getBoundingClientRect();
 return rotated?{x:(rect.top-r.top)*root.clientWidth/(r.height||1),y:(r.right-rect.right)*root.clientHeight/(r.width||1)}:
 {x:rect.left-r.left,y:rect.top-r.top};
};

export function mountPopupFloat(doc=document){
 const win=doc.defaultView,states=new Map();let active=null,depth=65;
 const lab=()=>doc.querySelector('#labPanel');
 const rotated=el=>!!(el&&getComputedStyle(el).getPropertyValue('--lab-rotated').trim()==='1');
 const remember=el=>savedStyles.map(key=>[key,el.style.getPropertyValue(key),el.style.getPropertyPriority(key)]);
 function reset(el){
  const before=states.get(el);if(!before)return;
  before.watch.disconnect();states.delete(el);
  if(before.home?.isConnected){before.home.before(el);before.home.remove();}
  for(const [key,value,priority] of before.style)el.style.setProperty(key,value,priority);
  delete el.dataset.popupMoved;
  if(active?.el===el)release();
 }
 function release(){
  const moving=active;active=null;
  if(!moving)return;
  if(moving.head.hasPointerCapture?.(moving.id))moving.head.releasePointerCapture(moving.id);
  delete moving.el.dataset.popupDragging;
 }
 function identify(target){
  if(!(target instanceof Element)||target.closest(INTERACTIVE))return null;
  let el=target.closest(POPUPS),head=target.closest(HEADS);
  if(el&&!head){
   const label=doc.getElementById(el.getAttribute('aria-labelledby'));
   if(label&&el.contains(label)&&label.contains(target))head=label;
  }
  if(!el){
   const panel=lab();
   if(panel?.classList.contains('labQuietRight')&&target.closest('#labCutPanel .shelfTitle strong')){el=panel.querySelector('#labGameTools');head=target.closest('.shelfTitle');}
   else if(panel?.classList.contains('labQuietPower')&&target.closest('.labPullShot .shelfTitle strong')){el=target.closest('.labPullShot');head=target.closest('.shelfTitle');}
   else if(panel?.classList.contains('labQuietSide')&&target.closest('.labQuietSideTitle')){el=target.closest('#labMouseStrokePanel');head=target.closest('.labQuietSideTitle');}
  }
  if(!el||!head||!el.contains(head)||el.hidden||el.inert||!el.getClientRects().length)return null;
  return {el,head};
 }
 function prepare(a){
  const {el}=a;if(states.has(el))return;
  const panel=lab(),modal=el.matches('dialog'),drawer=el.matches('#labGameTools,.labPullShot,#labMouseStrokePanel'),portal=!modal&&!drawer&&panel?.contains(el);
  const old={style:remember(el),home:null,x:0,y:0,
   watch:new MutationObserver(()=>{
    if(el.hidden||el.inert||modal&&!el.open)reset(el);
   })};
  states.set(el,old);
  if(portal){
   const rect=el.getBoundingClientRect(),width=el.offsetWidth,before=size(rect,panel,rotated(panel));
   old.home=doc.createComment('popup-home');el.before(old.home);panel.append(el);
   for(const [key,value] of Object.entries({position:'absolute',left:before.x+'px',top:before.y+'px',right:'auto',bottom:'auto',width:width+'px',margin:'0',transform:'none','box-sizing':'border-box','z-index':String(++depth)}))el.style.setProperty(key,value,'important');
  }
  el.dataset.popupMoved='';
  old.watch.observe(el,{attributes:true,attributeFilter:['hidden','open','inert']});
 }
 doc.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0||active)return;
  const hit=identify(e.target);if(!hit)return;
  active={...hit,id:e.pointerId,x:e.clientX,y:e.clientY,dragged:false};
  e.preventDefault();
 },true);
 doc.addEventListener('pointermove',e=>{
  const a=active;if(!a||e.pointerId!==a.id)return;
  if(!(e.buttons&1)){release();return;}
  if(!a.dragged){
   if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<4)return;
   a.dragged=true;prepare(a);
   a.el.dataset.popupDragging='';
   a.origin=a.el.getBoundingClientRect();
   const s=states.get(a.el);a.start=[s.x,s.y];
   try{a.head.setPointerCapture(e.pointerId);}catch(_){}
  }
  const r=a.origin,m=6,dx=clamp(e.clientX-a.x,m-r.left,win.innerWidth-m-r.right);
  const dy=clamp(e.clientY-a.y,m-r.top,win.innerHeight-m-r.bottom);
  const [x,y]=!a.el.matches('dialog')&&rotated(lab())?[dy,-dx]:[dx,dy];
  const s=states.get(a.el);[s.x,s.y]=[a.start[0]+x,a.start[1]+y];
  a.el.style.setProperty('translate',s.x+'px '+s.y+'px','important');
  e.preventDefault();
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])doc.addEventListener(type,e=>{
  if(active?.id!==e.pointerId)return;
  if(active.dragged&&type==='pointerup'){
   e.preventDefault();e.stopPropagation();
  }
  release();
 },true);
 win.addEventListener('blur',release);
 win.addEventListener('resize',()=>{for(const popup of states.keys())reset(popup);});
 doc.addEventListener('dblclick',e=>{const hit=identify(e.target);if(hit&&states.has(hit.el)){e.preventDefault();reset(hit.el);}},true);
 doc.addEventListener('onbill:reset-popup',e=>reset(e.target));
 return {reset};
}
