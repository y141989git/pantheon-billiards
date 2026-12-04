export const pairAvailable=(pair,layout)=>!!pair&&Object.hasOwn(layout,pair.cue)&&Object.hasOwn(layout,pair.target);

// This is a drill on the live table, not a series of saved shots or a physics mode.
export function createTrainingPairs(){
 let pairs=[],results=[],index=0,running=false,revision=0;
 const changed=()=>{revision++;return true;};
 const current=()=>pairs[index]??null;
 const reset=()=>{index=0;results=[];};
 const step=result=>{
  if(!running||!current())return false;
  results[index++]=result;
  if(!current())running=false;
  return changed();
 };
 return {
  view:()=>({pairs,results,index,running,revision,current:current()}),
  active:()=>running?current():null,
  duplicate:(cue,target,replace=-1)=>pairs.some((p,i)=>i!==replace&&p.cue===cue&&p.target===target),
  save(cue,target,replace=-1){
   if(running||!cue||!target||cue===target||replace>=pairs.length||this.duplicate(cue,target,replace))return false;
   if(replace<0)pairs.push({cue,target});else pairs[replace]={cue,target};
   reset();return changed();
  },
  remove(i){
   if(running||!pairs[i])return false;
   pairs.splice(i,1);reset();return changed();
  },
  move(i,to){
   if(running||!pairs[i]||!pairs[to]||i===to)return false;
   [pairs[i],pairs[to]]=[pairs[to],pairs[i]];reset();return changed();
  },
  start(){
   if(running||!pairs.length)return false;
   if(!current())reset();
   running=true;return changed();
  },
  pause(){if(!running)return false;running=false;return changed();},
  skip:()=>step('skipped'),
  finish(striker,potted){
   const p=current();
   return running&&p?.cue===striker&&potted.includes(p.target)&&step('potted');
  }
 };
}

export function mountTrainingPairs(root,board,drill,{state,label,aim,close,focus,hint,onStart=()=>{}}){
 const option=(value,text)=>{const el=document.createElement('option');el.value=value;el.textContent=text;return el;};
 const find=id=>root.querySelector('#'+id);
 const count=find('labTrainingCount'),status=find('labTrainingProgress'),list=find('labTrainingPairsList');
 const cue=find('labTrainingCue'),target=find('labTrainingTarget'),defaults=find('labTrainingUseAim');
 const add=find('labTrainingAddPair'),cancel=find('labTrainingCancelEdit');
 const start=find('labTrainingStart'),skip=find('labTrainingSkip'),use=find('labTrainingAim');
 const getLayout=()=>state().layout;
 let editing=-1,previousOptions='',previousView='',tagKey='';
 const ns='http://www.w3.org/2000/svg',tags=document.createElementNS(ns,'g');
 tags.setAttribute('aria-hidden','true');tags.setAttribute('data-training-series-tags','');
 const tagNodes=['cue','target'].map(role=>{
  const t=document.createElementNS(ns,'text');
  t.setAttribute('data-training-role',role);tags.append(t);return t;
 });
 tags.style.display='none';board.append(tags);
 const setText=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
 function reconnect(){
  const s=state(),cueId=cue.value||s.striker||'',targetId=target.value||s.target||'';
  const ids=Object.keys(s.layout),optionsKey=ids.map(k=>[k,label(k)]).flat().join('|');
  if(optionsKey===previousOptions)return;
  previousOptions=optionsKey;
  for(const [select,desired] of [[cue,cueId],[target,targetId]]){
   select.replaceChildren(option('','Выберите шар'),...ids.map(k=>option(k,label(k))));
   if(Object.hasOwn(s.layout,desired))select.value=desired;
  }
 }
 function pickAim(){
  reconnect();const s=state();
  cue.value=s.striker??'';target.value=s.target??'';
 }
 function buttons(){
  const s=state(),d=drill.view(),locked=s.busy||!s.enabled,editLocked=d.running||locked;
  for(const b of [cue,target,defaults,cancel])b.disabled=editLocked;
  add.disabled=editLocked||!cue.value||!target.value||cue.value===target.value||drill.duplicate(cue.value,target.value,editing);
  start.disabled=locked||!d.pairs.length||editing>=0;
  skip.disabled=locked||!d.running;
  use.disabled=locked||!d.running||!pairAvailable(d.current,s.layout);
  cancel.hidden=editing<0;
  setText(add,editing<0?'Добавить пару':'Сохранить пару '+(editing+1));
  setText(start,d.running?'Пауза':!d.current&&d.pairs.length?'Сначала':d.index>0?'Продолжить':'Начать');
 }
 function note(){
  const {pairs,results,index,current,running}=drill.view(),layout=getLayout();
  if(!pairs.length)return 'Добавьте пары: какой шар бьёт и какой нужно забить.';
  if(!current){
   const made=results.filter(s=>s==='potted').length,skips=results.filter(s=>s==='skipped').length;
   return 'Серия завершена: забито '+made+' из '+pairs.length+(skips?' · пропущено '+skips:'.');
  }
  if(!running)return 'Пар в серии: '+pairs.length+' · '+(index?'пауза, следующая №'+(index+1):'можно начинать')+'.';
  const caption='Пара '+(index+1)+' из '+pairs.length+' · '+label(current.cue)+' → '+label(current.target)+'.';
  if(!pairAvailable(current,layout))return caption+' Нет шара на столе: верните его или пропустите пару.';
  return caption+' Забейте прицельный шар.';
 }
 function setFocus(){
  const p=drill.active();
  if(pairAvailable(p,getLayout()))aim(p);
  close();focus();hint(note());
 }
 function clearEdit(){editing=-1;cue.value='';target.value='';}
 function action(text,name,cb,disabled=false){
  const button=document.createElement('button');button.type='button';button.textContent=text;
  button.setAttribute('aria-label',name);button.disabled=disabled;button.addEventListener('click',cb);
  return button;
 }
 function render(){
  const s=state(),{pairs,results,index,current,running,revision}=drill.view();
  if(root.hidden===s.enabled)root.hidden=!s.enabled;
  const tagPos=s.enabled&&!s.hideTags&&running&&pairAvailable(current,s.layout)?[s.layout[current.cue],s.layout[current.target]]:null;
  const newTagKey=tagPos?JSON.stringify([index,s.ballRadius,tagPos]):'';
  if(tagKey!==newTagKey){
   tagKey=newTagKey;tags.style.display=tagPos?'':'none';
   if(tagPos)tagNodes.forEach((node,i)=>{
    const [x,y]=tagPos[i];node.setAttribute('x',x);
    node.setAttribute('y',y<74?y+s.ballRadius+12:y-s.ballRadius-5);
    node.textContent=(i?'Ц':'Б')+(index+1);
   });
  }
  if(!s.enabled)return;
  setText(count,pairs.length?String(pairs.length):'');
  setText(status,note());
  if(!root.open||s.popupHidden)return;
  reconnect();
  buttons();
  const key=[revision,editing,s.busy,...Object.keys(s.layout)].join('|');
  if(key===previousView)return;
  previousView=key;
  list.replaceChildren(...pairs.map((p,i)=>{
   const li=document.createElement('li'),text=document.createElement('span'),controls=document.createElement('div');
   li.dataset.trainingPair=String(i+1);if(running&&i===index)li.setAttribute('aria-current','step');
   const missing=!pairAvailable(p,s.layout)&&!results[i];
   text.textContent=(i+1)+'. '+label(p.cue)+' → '+label(p.target)+
    (results[i]==='potted'?' · забито':results[i]==='skipped'?' · пропущена':missing?' · не все шары на столе':'');
   li.append(text,controls);
   const locked=s.busy||running||editing>=0;
   controls.append(
    action('↑','Поднять пару '+(i+1),()=>{drill.move(i,i-1);render();},locked||i===0),
    action('↓','Опустить пару '+(i+1),()=>{drill.move(i,i+1);render();},locked||i===pairs.length-1),
    action('✎','Изменить пару '+(i+1),()=>{editing=i;cue.value=p.cue;target.value=p.target;render();cue.focus();},locked),
    action('×','Удалить пару '+(i+1),()=>{drill.remove(i);render();add.focus();},locked)
   );
   return li;
  }));
 }
 root.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();});
 root.addEventListener('toggle',()=>{if(root.open&&editing<0)pickAim();render();});
 for(const select of [cue,target])select.addEventListener('change',buttons);
 defaults.onclick=()=>{pickAim();buttons();};
 cancel.onclick=()=>{clearEdit();pickAim();render();};
 add.onclick=()=>{
  const scene=getLayout();
  if(!Object.hasOwn(scene,cue.value)||!Object.hasOwn(scene,target.value)||!drill.save(cue.value,target.value,editing))return;
  clearEdit();render();cue.focus();
 };
 start.onclick=()=>{
  if(drill.view().running){drill.pause();render();hint(note());return;}
  if(drill.start()){onStart();render();setFocus();}
 };
 skip.onclick=()=>{if(drill.skip()){render();setFocus();}};
 use.onclick=setFocus;
 return {render,note,open(){if(root.open&&editing<0)pickAim();render();}};
}
