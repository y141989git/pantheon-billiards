const pairCount=4,slotCount=pairCount*2,minPairs=2;
export const traySlotName=i=>(i%2?'П':'Б')+(1+Math.floor(i/2));
export const trayPairAvailable=(pair,layout)=>!!pair&&Object.hasOwn(layout,pair.cue)&&Object.hasOwn(layout,pair.target);

// Prefer four separated columns, each with a useful distance between its
// two centres. The caller searches nearby legal spots if the ideal is taken.
export function trainingTrayPreferredSpot(i,field){
 return [field.x+field.w*(Math.floor(i/2)+.5)/pairCount,field.y+field.h*(i%2?.32:.68)];
}

export function createTrainingTray(){
 const ids=Array(slotCount).fill(null);
 let queue=[],attempt=0,phase='setup',results=[];
 const index=()=>queue[attempt]??pairCount;
 const current=()=>index()>=pairCount?null:{cue:ids[index()*2],target:ids[index()*2+1]};
 const step=result=>{
  if(phase!=='running')return false;
  results[index()]=result;
  if(++attempt===queue.length)phase='complete';
  return true;
 };
 const filled=(i,layout)=>ids[i]!==null&&Object.hasOwn(layout,ids[i]);
 const completePairs=layout=>Array.from({length:pairCount},(_,i)=>i).filter(i=>filled(2*i,layout)&&filled(2*i+1,layout));
 const canStart=layout=>phase!=='running'&&(phase==='paused'||completePairs(layout).length>=minPairs);
 const slot=id=>typeof id==='string'?ids.indexOf(id):-1;
 return {
  view:()=>({ids,index:index(),attempt,total:queue.length,phase,results,pair:current()}),
  active:()=>phase==='running'?current():null,
  cueIds:()=>ids.filter((id,i)=>i%2===0&&id!==null),
  slot,filled,completePairs,canStart,
  candidate(i,layout,keys){
   if(!Number.isInteger(i)||i<0||i>=slotCount||filled(i,layout))return null;
   // The number painted on a slot is stable even if an earlier incomplete
   // pair was left out. A live/paused turn can only restore queued pairs.
   if((phase==='running'||phase==='paused')&&!queue.slice(attempt).includes(Math.floor(i/2)))return null;
   const own=ids[i];if(own&&keys.includes(own)&&!Object.hasOwn(layout,own))return own;
   const reserved=new Set(ids);
   return keys.find(k=>(i%2===0||k!=='cue')&&!reserved.has(k)&&!Object.hasOwn(layout,k))??null;
  },
  place(i,id){
   if(!Number.isInteger(i)||i<0||i>=slotCount||!id||ids.some((v,j)=>v===id&&j!==i)||ids[i]&&ids[i]!==id)return false;
   ids[i]=id;return true;
  },
  start(layout){
   if(!canStart(layout))return false;
   if(phase!=='paused'){queue=completePairs(layout);attempt=0;results=[];}
   phase='running';return true;
  },
  pause(){if(phase!=='running')return false;phase='paused';return true;},
  skip:()=>step('skipped'),
  finish(striker,potted){
   const pair=current();
   return phase==='running'&&pair?.cue===striker&&step(potted.includes(pair.target)?'potted':'miss');
  },
  reset(){
   if(phase==='running')return false;
   ids.fill(null);queue=[];attempt=0;phase='setup';results=[];
   return true; // Reset assignments only; never remove a ball from the cloth.
  }
 };
}

export function mountTrainingTray(root,board,tray,{state,keys,valid,autoSpot,place,onPlace,aim,focus,hint,onStart,beginNew,restorePrevious}){
 const toggle=root.querySelector('summary'),grid=root.querySelector('#labTrainingTrayGrid');
 const progress=root.querySelector('#labTrainingTrayProgress'),start=root.querySelector('#labTrainingTrayStart');
 const skip=root.querySelector('#labTrainingTraySkip'),fresh=root.querySelector('#labTrainingTrayNew'),restore=root.querySelector('#labTrainingTrayReturn');
 const status=root.querySelector('#labTrainingTrayMessage'),count=root.querySelector('#labTrainingTrayCount');
 const ns='http://www.w3.org/2000/svg',art=document.createElementNS(ns,'g');
 const tags=document.createElementNS(ns,'g'),ghost=document.createElementNS(ns,'circle');
 art.setAttribute('data-training-tray-visual','');art.setAttribute('aria-hidden','true');
 ghost.setAttribute('stroke-width','2');ghost.setAttribute('opacity','.78');ghost.style.display='none';
 art.append(tags,ghost);board.append(art);
 const setText=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
 const slots=Array.from({length:slotCount},(_,i)=>{
  const button=document.createElement('button'),ball=document.createElement('span');
  button.type='button';button.dataset.trainingTraySlot=String(i);
  button.dataset.role=i%2?'target':'cue';
  button.style.gridColumn=String(1+Math.floor(i/2));button.style.gridRow=String(1+i%2);
  button.setAttribute('aria-label',(i%2?'Прицельный шар ':'Биток ')+(1+Math.floor(i/2)));
  ball.className='labTrainingTrayBall';ball.setAttribute('aria-hidden','true');
  ball.textContent=traySlotName(i);button.append(ball);grid.append(button);
  return button;
 });
 let drag=null,ghostPoint=null,tagKey='',lastTap=null;
 function note(){
  const {ids,index,attempt,total,phase,results,pair}=tray.view(),s=state();
  if(!s.prepared)return 'Нажмите «Новая серия», чтобы начать с пустого поля.';
  if(phase==='complete'){
   const pots=results.filter(v=>v==='potted').length,attempts=results.filter(v=>v!=='skipped').length;
   return 'Серия завершена · ударов '+attempts+' из '+total+' · забито '+pots+'. '+
    (tray.canStart(s.layout)?'Можно начать снова с готовыми парами.':'Для повтора поставьте хотя бы две полные пары.');
  }
  if(phase==='running'||phase==='paused'){
   const line=(phase==='paused'?'Пауза · ':'')+(index===attempt?'Пара '+(index+1)+' из '+total:'Пара '+(index+1)+' · удар '+(attempt+1)+' из '+total)+'.';
   return line+(!trayPairAvailable(pair,s.layout)?' Верните недостающий шар из лотка или пропустите пару.':
    s.cueOnCloth?' Пробел досчитывает качение. Поднимайте кий вручную.':' Пробел досчитывает качение; следующий удар запускаете вы.');
  }
  const full=tray.completePairs(s.layout),done=ids.filter((_,i)=>tray.filled(i,s.layout)).length;
  const need=ids.filter(id=>!id).length,unused=keys.filter(k=>!ids.includes(k)&&!Object.hasOwn(s.layout,k)).length;
  const anyPartial=done>full.length*2;
  return 'На столе '+done+' из 8 · полных пар: '+full.length+'. '+
   (full.length>=minPairs?'«Начать» запустит пары № '+full.map(i=>i+1).join(', ')+'.'+
    (anyPartial?' Одиночные шары не участвуют и остаются на сукне.':''):
    need>unused?'На полке не хватает свободных шаров. Уберите лишние со стола вручную.':
    'Для старта нужны две полные пары. Нажмите на шар для автопостановки или перетащите его.');

 }
 const canDrop=i=>{
  const s=state();return s.enabled&&s.prepared&&!s.busy&&!!tray.candidate(i,s.layout,keys);
 };
 function point(e){
  const ctm=board.getScreenCTM();if(!ctm)return null;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse());
  return Number.isFinite(p.x)&&Number.isFinite(p.y)?p:null;
 }
 function drawGhost(){
  const s=state(),i=drag?.i;
  ghost.style.display=ghostPoint?'':'none';
  if(!ghostPoint)return;
  for(const [k,v] of Object.entries({cx:ghostPoint.x,cy:ghostPoint.y,r:s.ballRadius,
   fill:i%2?'url(#lab-white)':'url(#lab-'+s.cueColor+')',stroke:valid(ghostPoint)?'#14694d':'#ac2527'}))ghost.setAttribute(k,v);
 }
 function say(text){setText(status,text);}
 function afterPairChange(){
  const p=tray.active(),s=state();
  const ready=trayPairAvailable(p,s.layout);
  if(ready)aim(p);
  focus();render();say('');
  hint(ready?'Серия 4×2 · кий наведён на текущую пару.':p?'Серия 4×2 · проверьте следующую пару в лотке.':'Серия 4×2 завершена.');
 }
 function drop(i,p){
  const s=state(),id=tray.candidate(i,s.layout,keys);
  if(!s.enabled||!s.prepared||s.busy||!id||!p||!valid(p)){
   say(id?'Выберите свободное место внутри сукна.':'Нет свободного шара для этого гнезда.');
   return false;
  }
  if(!place(id,p))return false;
  tray.place(i,id);onPlace();
  if(tray.active()&&i>=tray.view().index*2&&i<tray.view().index*2+2)afterPairChange();
  else{render();say('');}
  return true;
 }
 function clearDrag(){
  const old=drag;drag=null;ghostPoint=null;
  if(old&&slots[old.i].hasPointerCapture(old.pointer))slots[old.i].releasePointerCapture(old.pointer);
  drawGhost();
 }
 function cancel(){
  lastTap=null;clearDrag();render();
 }
 for(const [i,slot] of slots.entries()){
  slot.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||!canDrop(i))return;
   drag={i,pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
   slot.setPointerCapture(e.pointerId);
  });
  slot.addEventListener('pointermove',e=>{
   if(drag?.pointer!==e.pointerId||drag.i!==i)return;
   if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
   drag.moved=true;
   const p=point(e),b=board.getBoundingClientRect();
   ghostPoint=e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom?p:null;
   drawGhost();
  });
  slot.addEventListener('pointerup',e=>{
   if(drag?.pointer!==e.pointerId||drag.i!==i)return;
   const moved=drag.moved,p=ghostPoint;clearDrag();
   if(moved){lastTap={i,until:performance.now()+350};if(p)drop(i,point(e));}
  });
  slot.addEventListener('lostpointercapture',e=>{if(drag?.pointer===e.pointerId)clearDrag();});
  slot.addEventListener('pointercancel',clearDrag);
  slot.addEventListener('click',()=>{
   if(lastTap?.i===i&&performance.now()<lastTap.until){lastTap=null;return;}
   if(!canDrop(i))return;
   const p=autoSpot(i);
   if(p)drop(i,p);else say('На сукне нет свободного места для этого шара.');
  });
 }
 root.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();else if(drag){cancel();say('');}});
 root.addEventListener('toggle',()=>{if(!root.open)cancel();else render();});
 start.onclick=()=>{
  const s=state();if(s.busy||!s.enabled||!s.prepared)return;
  if(tray.pause()){cancel();say('');return;}
  if(tray.start(s.layout)){onStart();afterPairChange();}
 };
 skip.onclick=()=>{if(!state().busy&&tray.skip())afterPairChange();};
 fresh.onclick=()=>beginNew();
 restore.onclick=()=>restorePrevious();
 function render(){
  const s=state(),{ids,index,attempt,total,phase,results}=tray.view();
  if(root.hidden===s.enabled)root.hidden=!s.enabled;
  const showArt=s.enabled&&s.prepared&&!s.hideTags&&(root.open||phase==='running');
  const currentTags=showArt?ids.flatMap((id,i)=>{
   const p=s.layout[id];if(!id||!p||phase==='complete'||(phase==='running'||phase==='paused')&&Math.floor(i/2)!==index)return [];
   return [[i,p[0],p[1]]];
  }):[];
  const newTagKey=JSON.stringify([s.ballRadius,currentTags]);
  if(newTagKey!==tagKey){
   tagKey=newTagKey;
   tags.replaceChildren(...currentTags.map(([i,x,y])=>{
    const t=document.createElementNS(ns,'text');
    t.setAttribute('x',x);t.setAttribute('y',y<74?y+s.ballRadius+12:y-s.ballRadius-5);
    t.setAttribute('data-role',i%2?'target':'cue');t.textContent=traySlotName(i);return t;
   }));
  }
  if(!s.enabled){if(drag)clearDrag();return;}
  const placed=ids.filter((_,i)=>tray.filled(i,s.layout)).length;
  setText(count,!s.prepared?'4 пары':phase==='running'||phase==='paused'?(attempt+1)+' / '+total:phase==='complete'?'Готово':placed+' / 8');
  setText(progress,note());
  if(!root.open)return;
  grid.hidden=!s.prepared;restore.hidden=!s.canRestore;fresh.disabled=restore.disabled=s.busy;
  setText(fresh,s.prepared?'Сбросить':'Новая серия');
  fresh.title=s.prepared?'Очистить текущую серию и снова заполнить лоток':'Начать новую серию с пустого поля';
  for(const [i,slot] of slots.entries()){
   const occupied=tray.filled(i,s.layout),done=!!results[Math.floor(i/2)];
   const stateName=done&&(occupied||phase!=='complete')?'used':occupied?'placed':'available';
   if(slot.dataset.state!==stateName)slot.dataset.state=stateName;
   slot.disabled=!s.prepared||s.busy||occupied||done&&phase!=='complete'||!tray.candidate(i,s.layout,keys);
   slot.title=done&&phase!=='complete'?'Пара отыграна':occupied?'Шар уже на столе':slot.disabled?'Недоступно сейчас':'Нажмите для автопостановки или перетащите на сукно';
  }
  start.disabled=!s.prepared||s.busy||phase!=='running'&&!tray.canStart(s.layout);
  setText(start,phase==='running'?'Пауза':phase==='paused'?'Продолжить':phase==='complete'?'Ещё раз':'Начать');
  skip.disabled=!s.prepared||s.busy||phase!=='running';
  toggle.title=s.busy?'Серия по всему столу · дождитесь завершения удара':'Серия по всему столу';
 }
 return {render,note,cancel,clearNotice:()=>say('')};
}
