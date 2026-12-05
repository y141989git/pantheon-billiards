// The same title-grab affordance for modal dialogs and anchored game menus.
const POPUPS='dialog[open],[role="dialog"]:not([hidden],#wideViewer),#labExtras,#labClothMenu,#labAnchorMenu,#labExercisePicker,#labHotkeys,#labStrokeDetails,#labReadyPositions,#labPhoneModes,#labMissReview,#labThemePicker,#labTrainingRailReview,#labPhoneTipPopup,#labMixedShelf,#labCoachFeedback,[data-popup-window]';
const SHADOW_POPUPS=POPUPS+',#labPocketPlans,.labSoundPanel,.onbNavPanel,[role="menu"],[popover]:popover-open';
function mountPopupShadows(doc){
 if(doc.querySelector('style[data-onbill-popup-shadows]'))return;
 const sheet=doc.createElement('style');sheet.dataset.onbillPopupShadows='';
 sheet.textContent=`
 :root{--onbill-popup-shadow:0 2px 6px #10253b25,0 12px 30px #10253b38}
 :root[data-theme=dark]{--onbill-popup-shadow:0 0 0 1px #bde8ff55,0 0 13px #bde8ff30,0 10px 24px #02091377}
 :is(${SHADOW_POPUPS}):not(:fullscreen,#academy-simulator){box-shadow:var(--onbill-popup-shadow)!important}
 `;
 doc.head.append(sheet);
}
const HEADS='header,.labExtrasHead,.labFocusMenuHead,.labStrokeDetailsHead,.labReadyHead,.labPhoneModesHead,.labMissHead,.labPlanHeading,.labSoundHead,.labFavoriteShotsHead,.labMixedHead,.onbillManualHeader,[data-popup-grip]';
const INTERACTIVE='button,a,input,select,textarea,label,summary,[contenteditable]:not([contenteditable=false]),[role=button],[role=slider],[role=tab],[role=option]';
const clamp=(v,l,h)=>Math.max(l,Math.min(v,Math.max(l,h)));
const savedStyles=['position','left','top','right','bottom','width','margin','transform','translate','z-index','box-sizing'];
const size=(rect,root,rotated)=>{
 const r=root.getBoundingClientRect();
 return rotated?{x:(rect.top-r.top)*root.clientWidth/(r.height||1),y:(r.right-rect.right)*root.clientHeight/(r.width||1)}:
 {x:rect.left-r.left,y:rect.top-r.top};
};

export function mountPopupFloat(doc=document){
 mountPopupShadows(doc);
 const win=doc.defaultView,states=new Map();let active=null,depth=65,lastDragEnd=null;
 const lab=()=>doc.querySelector('#labPanel');
 const rotated=el=>!!(el&&win.getComputedStyle(el).getPropertyValue('--lab-rotated').trim()==='1');
 const remember=el=>savedStyles.map(key=>[key,el.style.getPropertyValue(key),el.style.getPropertyPriority(key)]);
 function reset(el){
  const before=states.get(el);if(!before)return;
  before.watch.disconnect();states.delete(el);
  if(before.home?.isConnected){
   const focus=el.contains(doc.activeElement)?doc.activeElement:null;
   if(el.isConnected&&el.parentElement===lab())before.home.before(el);
   before.home.remove();
   if(focus?.isConnected&&doc.activeElement!==focus)focus.focus({preventScroll:true});
  }
  for(const [key,value,priority] of before.style)el.style.setProperty(key,value,priority);
  delete el.dataset.popupMoved;
  if(active?.el===el)release();
 }
 function release(){
  const moving=active;active=null;
  delete doc.documentElement.dataset.popupPointerDrag;
  if(!moving)return;
  if(moving.head.hasPointerCapture?.(moving.id))moving.head.releasePointerCapture(moving.id);
  delete moving.el.dataset.popupDragging;
 }
 function identify(target){
  if(!(target instanceof win.Element)||target.closest(INTERACTIVE))return null;
  let el=target.closest(POPUPS),head=target.closest(HEADS);
  // A circular tip picker has no title. Its exposed rim is the grip;
  // the actual aiming slider stays fully interactive inside it.
  if(el?.id==='labPhoneTipPopup'&&target===el)head=el;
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
  if(!el||!head||!el.contains(head)||el.closest('[hidden],[inert]')||!el.getClientRects().length)return null;
  return {el,head};
 }
 function prepare(a){
  const {el}=a;if(states.has(el))return;
  const panel=lab(),modal=el.matches('dialog'),drawer=el.matches('#labGameTools,.labPullShot,#labMouseStrokePanel,#labPhoneTipPopup,[data-popup-stay]'),portal=!modal&&!drawer&&panel?.contains(el);
  const old={style:remember(el),home:null,x:0,y:0,
   watch:new win.MutationObserver(()=>{
    if(el.hidden||el.inert||modal&&!el.open){expand(el);reset(el);}
   })};
  states.set(el,old);
  if(portal){
   const rect=el.getBoundingClientRect(),width=el.offsetWidth,before=size(rect,panel,rotated(panel));
   const focus=el.contains(doc.activeElement)?doc.activeElement:null;
   old.home=doc.createComment('popup-home');el.before(old.home);panel.append(el);
   for(const [key,value] of Object.entries({position:'absolute',left:before.x+'px',top:before.y+'px',right:'auto',bottom:'auto',width:width+'px',margin:'0',transform:'none','box-sizing':'border-box','z-index':String(++depth)}))el.style.setProperty(key,value,'important');
   if(focus?.isConnected&&doc.activeElement!==focus)focus.focus({preventScroll:true});
  }
  el.dataset.popupMoved='';
  old.watch.observe(el,{attributes:true,attributeFilter:['hidden','open','inert']});
 }
 doc.addEventListener('pointerdown',e=>{
  if(!['mouse','touch','pen'].includes(e.pointerType)||e.button!==0||active)return;
  lastDragEnd=null;
  const hit=identify(e.target);if(!hit)return;
  active={...hit,id:e.pointerId,x:e.clientX,y:e.clientY,dragged:false};
  if(hit.el.closest('#academy-simulator'))doc.documentElement.dataset.popupPointerDrag='';
 },true);
 doc.addEventListener('pointermove',e=>{
  const a=active;if(!a||e.pointerId!==a.id)return;
  if(e.pointerType==='mouse'&&!(e.buttons&1)){release();return;}
  if(!a.dragged){
   if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<4)return;
   a.dragged=true;prepare(a);
   a.el.dataset.popupDragging='';
   try{a.head.setPointerCapture(e.pointerId);}catch(_){}
   // Keep the grab exact even when moving out of a clipped wrapper.
   win.getSelection()?.removeAllRanges();
  }
  const r=a.el.getBoundingClientRect(),h=a.head.getBoundingClientRect(),m=6,v=win.visualViewport;
  const left=v?.offsetLeft??0,top=v?.offsetTop??0,width=v?.width??win.innerWidth,height=v?.height??win.innerHeight;
  const bounds=(leading,trailing,headStart,headEnd,start,length)=>{
   const end=start+length,whole=trailing-leading<=length-2*m;
   // Oversized windows (e.g. manual on a narrow device) should still be
   // draggable, while a visible portion of the grip remains recoverable.
   return whole?[start+m-leading,end-m-trailing]:
     [start+m+Math.min(48,(headEnd-headStart)/2)-headEnd,end-m-Math.min(48,(headEnd-headStart)/2)-headStart];
  };
  const dx=clamp(e.clientX-a.x,...bounds(r.left,r.right,h.left,h.right,left,width));
  const dy=clamp(e.clientY-a.y,...bounds(r.top,r.bottom,h.top,h.bottom,top,height));
  a.x=e.clientX;a.y=e.clientY;
  const root=lab(),rotate=!a.el.matches('dialog')&&root?.contains(a.el)&&rotated(root);
  const rr=rotate?root.getBoundingClientRect():null;
  const [x,y]=rotate?[dy*root.clientWidth/(rr.height||1),-dx*root.clientHeight/(rr.width||1)]:[dx,dy];
  const s=states.get(a.el);
  s.x+=x;s.y+=y;
  a.el.style.setProperty('translate',s.x+'px '+s.y+'px','important');
  e.preventDefault();
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])doc.addEventListener(type,e=>{
  if(active?.id!==e.pointerId)return;
  if(active.dragged&&type==='pointerup'){
   lastDragEnd={id:e.pointerId,x:e.clientX,y:e.clientY};
   e.preventDefault();e.stopPropagation();
  }
  release();
 },true);
 // A release over a backdrop/button still must not dismiss, activate, or
 // start an aim; browsers can dispatch a click after a captured pointerup.
 doc.addEventListener('click',e=>{
  if(!lastDragEnd||e.detail===0)return;
  const end=lastDragEnd;lastDragEnd=null;
  if((e.pointerId===undefined||e.pointerId===end.id)&&Math.hypot(e.clientX-end.x,e.clientY-end.y)<4){
   e.preventDefault();e.stopImmediatePropagation();
  }
 },true);
 function expand(el){
  delete el.dataset.popupCollapsed;
  for(const n of el.querySelectorAll('[data-popup-fold-owner]')){delete n.dataset.popupFoldOwner;delete n.dataset.popupFolded;}
 }
 function toggleFold(el,head){
  // Modal confirmations must keep their focus and interaction boundary.
  if(el.matches('dialog,[aria-modal=true]'))return false;
  if(el.hasAttribute('data-popup-collapsed')){expand(el);return true;}
  for(let branch=head;branch!==el&&branch.parentElement;branch=branch.parentElement){
   for(const node of branch.parentElement.children){
    if(node!==branch&&!node.hasAttribute('data-popup-folded')){
     node.dataset.popupFolded='';node.dataset.popupFoldOwner='';
    }
   }
  }
  if(!states.has(el))prepare({el,head});
  el.dataset.popupCollapsed='';return true;
 }
 win.addEventListener('blur',()=>{lastDragEnd=null;release();});
 win.addEventListener('resize',()=>{for(const popup of states.keys())reset(popup);});
 doc.addEventListener('dblclick',e=>{
  const hit=identify(e.target);if(!hit)return;
  if(toggleFold(hit.el,hit.head)){e.preventDefault();return;}
  if(states.has(hit.el)){e.preventDefault();reset(hit.el);}
 },true);
 doc.addEventListener('keydown',e=>{
  if(!['Enter',' '].includes(e.key)||!e.target?.matches('[data-popup-grip]'))return;
  const hit=identify(e.target);if(hit&&toggleFold(hit.el,hit.head)){e.preventDefault();e.stopPropagation();}
 },true);
 doc.addEventListener('onbill:reset-popup',e=>{expand(e.target);reset(e.target);});
 return {reset};
}
