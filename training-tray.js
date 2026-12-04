const pairCount=4,slotCount=pairCount*2;
export const traySlotName=i=>(i%2?'Ц':'Б')+(1+Math.floor(i/2));
export const trayPairAvailable=(pair,layout)=>!!pair&&Object.hasOwn(layout,pair.cue)&&Object.hasOwn(layout,pair.target);

export function createTrainingTray(){
 const ids=Array(slotCount).fill(null);
 let index=0,phase='setup',results=[];
 const current=()=>index>=pairCount?null:{cue:ids[index*2],target:ids[index*2+1]};
 const step=result=>{
  if(phase!=='running')return false;
  results[index++]=result;
  if(index===pairCount)phase='complete';
  return true;
 };
 const filled=(i,layout)=>ids[i]!==null&&Object.hasOwn(layout,ids[i]);
 const allPlaced=layout=>ids.every((_,i)=>filled(i,layout));
 return {
  view:()=>({ids,index,phase,results,pair:current()}),
  active:()=>phase==='running'?current():null,
  filled,allPlaced,
  candidate(i,layout,keys){
   if(!Number.isInteger(i)||i<0||i>=slotCount||filled(i,layout))return null;
   if(phase==='running'&&i<index*2)return null; // Only restore upcoming balls during a drill.
   const own=ids[i];if(own&&keys.includes(own)&&!Object.hasOwn(layout,own))return own;
   // Prefer the actual coloured cue for a cue slot, but no other physical id
   // may be reused even if its ball is no longer on the table.
   const reserved=new Set(ids);
   return keys.find(k=>(i%2===0||k!=='cue')&&!reserved.has(k)&&!Object.hasOwn(layout,k))??null;
  },
  place(i,id){
   if(!Number.isInteger(i)||i<0||i>=slotCount||!id||ids.some((v,j)=>v===id&&j!==i)||ids[i]&&ids[i]!==id)return false;
   ids[i]=id;return true;
  },
  start(layout){
   if(phase==='running'||phase!=='paused'&&!allPlaced(layout))return false;
   if(phase==='complete'){index=0;results=[];}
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
   ids.fill(null);index=0;phase='setup';results=[];
   return true; // Reset assignments only; never remove a ball from the cloth.
  }
 };
}

export function mountTrainingTray(root,board,tray,{state,keys,valid,place,aim,focus,hint,onStart,beginNew,restorePrevious}){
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
  button.setAttribute('aria-label',(i%2?'Прицельный шар ':'Биток ')+(1+Math.floor(i/2)));
  ball.className='labTrainingTrayBall';ball.setAttribute('aria-hidden','true');
  ball.textContent=traySlotName(i);button.append(ball);grid.append(button);
  return button;
 });
 let armed=-1,drag=null,ghostPoint=null,tagKey='',lastTap=null;
 function note(){
  const {ids,index,phase,results,pair}=tray.view(),s=state();
  if(!s.prepared)return 'Нажмите «Новая серия», чтобы начать с пустого поля.';
  if(phase==='complete'){
   const pots=results.filter(v=>v==='potted').length,attempts=results.filter(v=>v!=='skipped').length;
   return 'Серия завершена · ударов '+attempts+' из 4 · забито '+pots+'. '+
    (tray.allPlaced(s.layout)?'Можно повторить.':'Верните недостающие шары для повтора.');
  }
  if(phase==='running'||phase==='paused'){
   const line=(phase==='paused'?'Пауза · пара ':'Пара ')+(index+1)+' из 4.';
   return line+(!trayPairAvailable(pair,s.layout)?' Верните недостающий шар из лотка или пропустите пару.':
    s.cueOnCloth?' Пробел досчитывает качение. Поднимайте кий вручную.':' Пробел досчитывает качение; следующий удар запускаете вы.');
  }
  const done=ids.filter((_,i)=>tray.filled(i,s.layout)).length;
  const need=ids.filter(id=>!id).length,unused=keys.filter(k=>!ids.includes(k)&&!Object.hasOwn(s.layout,k)).length;
  return 'На столе '+done+' из 8. '+(done===8?'Нажмите «Начать».':
   need>unused?'На полке не хватает свободных шаров. Уберите лишние со стола вручную.':
   'Перетащите шар или выберите его и щёлкните по сукну.');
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
   fill:i%2?'#f3f5ec':'#f8cb5c',stroke:valid(ghostPoint)?'#14694d':'#ac2527'}))ghost.setAttribute(k,v);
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
  tray.place(i,id);armed=-1;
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
  armed=-1;clearDrag();render();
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
   armed=armed===i?-1:i;render();
   if(armed>=0)say('Выбран '+traySlotName(i)+' · щёлкните по свободному месту на сукне.');
   else say('');
  });
 }
 // At capture phase before marking, cue dragging or the regular board editor.
 board.ownerDocument.addEventListener('pointerdown',e=>{
  if(armed<0||e.button!==0||!board.contains(e.target))return;
  if(!canDrop(armed)){cancel();return;}
  e.preventDefault();e.stopImmediatePropagation();
  drop(armed,point(e));
 },true);
 root.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();else if(armed>=0){cancel();say('');}});
 root.addEventListener('toggle',()=>{if(!root.open)cancel();else render();});
 start.onclick=()=>{
  const s=state();if(s.busy||!s.enabled||!s.prepared)return;
  if(tray.pause()){cancel();say('');return;}
  if(tray.start(s.layout)){onStart();armed=-1;afterPairChange();}
 };
 skip.onclick=()=>{if(!state().busy&&tray.skip())afterPairChange();};
 fresh.onclick=()=>beginNew();
 restore.onclick=()=>restorePrevious();
 function render(){
  const s=state(),{ids,index,phase,results}=tray.view();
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
  if(!s.enabled){if(drag)clearDrag();armed=-1;return;}
  const placed=ids.filter((_,i)=>tray.filled(i,s.layout)).length;
  setText(count,!s.prepared?'4 пары':phase==='running'||phase==='paused'?(index+1)+' / 4':phase==='complete'?'Готово':placed+' / 8');
  setText(progress,note());
  if(!root.open)return;
  grid.hidden=!s.prepared;restore.hidden=!s.canRestore;fresh.disabled=restore.disabled=s.busy;
  setText(fresh,s.prepared?'Сбросить':'Новая серия');
  fresh.title=s.prepared?'Очистить текущую серию и снова заполнить лоток':'Начать новую серию с пустого поля';
  for(const [i,slot] of slots.entries()){
   const occupied=tray.filled(i,s.layout),done=!!results[Math.floor(i/2)];
   const stateName=done&&(occupied||phase!=='complete')?'used':occupied?'placed':'available';
   if(slot.dataset.state!==stateName)slot.dataset.state=stateName;
   slot.setAttribute('aria-pressed',String(armed===i));slot.disabled=!s.prepared||s.busy||occupied||done&&phase!=='complete'||!tray.candidate(i,s.layout,keys);
   slot.title=done&&phase!=='complete'?'Пара отыграна':occupied?'Шар уже на столе':slot.disabled?'Недоступно сейчас':'Перетащите шар на сукно';
  }
  start.disabled=!s.prepared||s.busy||(phase==='complete'||phase==='setup')&&!tray.allPlaced(s.layout);
  setText(start,phase==='running'?'Пауза':phase==='paused'?'Продолжить':phase==='complete'?'Ещё раз':'Начать');
  skip.disabled=!s.prepared||s.busy||phase!=='running';
  toggle.title=s.busy?'Серия по всему столу · дождитесь завершения удара':'Серия по всему столу';
 }
 return {render,note,cancel,clearNotice:()=>say('')};
}
