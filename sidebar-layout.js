const STORAGE_KEY='onbill-sidebar-layout-v1';

export function normalizeSidebarOrder(value,defaults){
 const known=new Set(defaults);
 const saved=Array.isArray(value)?value.filter(id=>known.has(id)):[];
 return [...new Set([...saved,...defaults])];
}

export function moveSidebarBlock(order,id,destination){
 const from=order.indexOf(id);
 if(from<0||!Number.isInteger(destination)||destination<0||destination>=order.length||from===destination)return order;
 const next=order.slice();
 next.splice(destination,0,next.splice(from,1)[0]);
 return next;
}

export function mountSidebar(root,{dockCut,openAppearance}){
 const get=id=>document.getElementById(id);
 const panel=get('labGameTools'),footer=get('labSidebarFooter'),edit=get('labSidebarEdit');
 const list=get('labSidebarOrder'),advanced=get('labTipAdvanced');
 const blocks=[
  ['cut','Резка','#labCutPanel'],['tip','Точка на битке','#labTipPopup'],['quick','Быстрые настройки','#labSidebarQuick'],
  ['aim','Выбор шаров','.labPrimarySettings'],['guides','Направляющие','.labGuideControls'],
  ['analysis','Разбор и лаборатории','#labRisk,#labMatch,#labReference,#labTheory,#labAnalysis,#labPocketLab'],
  ['tools','Разметка и инструменты','.labMarkupTools,.labGameTools>.labControls'],
  ['summary','Итоги удара и упражнения','#labExerciseInfo,.labCompactStats'],
  ['appearance','Оформление','#labSidebarAppearance']
 ].map(([id,name,selector])=>({id,name,nodes:[...panel.querySelectorAll(selector)].filter(node=>node.parentElement===panel)}));
 const defaults=blocks.map(b=>b.id),byId=new Map(blocks.map(b=>[b.id,b]));
 const startNodes=[...panel.children].filter(el=>el!==footer);
 let order=defaults,active=false,editing=false,dragged=null;
 try{order=normalizeSidebarOrder(JSON.parse(localStorage.getItem(STORAGE_KEY)),defaults);}catch(_){}
 const media=matchMedia('(min-width:840px) and (pointer:fine)');
 const proxyChanges=[];
 const store=()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(order));}catch(_){}};
 const place=()=>{
  if(!active)return;
  const nodes=order.flatMap(id=>byId.get(id).nodes).filter(node=>node.parentElement===panel);
  // Move element objects (not clones), preserving the simulation's event handlers and values.
  const shown=[...panel.children].filter(node=>nodes.includes(node));
  if(nodes.every((node,i)=>node===shown[i]))return;
  for(const node of nodes)panel.insertBefore(node,footer);
 };
 const help=(el,text)=>{el.title=text+' · Нет отдельной горячей клавиши';};
 const makeButton=(text,description,click)=>{
  const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',description);
  help(b,description);b.addEventListener('click',click);return b;
 };
 const renderList=(focus)=>{
  list.replaceChildren();
  order.forEach((id,i)=>{
   const {name}=byId.get(id),row=document.createElement('li');
   row.dataset.sidebarOrder=id;row.draggable=true;row.title='Перетащить блок «'+name+'»';
   const label=document.createElement('span');label.textContent=name;
   const up=makeButton('↑',name+': выше',()=>move(id,i-1,'up'));
   const down=makeButton('↓',name+': ниже',()=>move(id,i+1,'down'));
   up.dataset.move='up'; down.dataset.move='down';up.disabled=i===0;down.disabled=i===order.length-1;
   row.append(label,up,down);
   row.addEventListener('dragstart',e=>{dragged=id;e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';});
   row.addEventListener('dragend',()=>{dragged=null;delete row.dataset.drop;});
   row.addEventListener('dragover',e=>{if(dragged&&dragged!==id){e.preventDefault();e.dataTransfer.dropEffect='move';row.dataset.drop='';}});
   row.addEventListener('dragleave',e=>{if(!row.contains(e.relatedTarget))delete row.dataset.drop;});
   row.addEventListener('drop',e=>{if(dragged){e.preventDefault();const source=dragged;dragged=null;move(source,i);}});
   list.append(row);
  });
  if(focus){
   const row=[...list.children].find(node=>node.dataset.sidebarOrder===focus.id);
   (row?.querySelector('button[data-move="'+focus.direction+'"]:not(:disabled)')??row?.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
  }
 };
 function move(id,to,direction){
  const next=moveSidebarBlock(order,id,to);
  if(next===order)return;
  order=next;store();place();renderList(direction?{id,direction}:null);
 }
 function showEditor(on){
  editing=on;list.hidden=!on;get('labSidebarReset').hidden=!on;
  edit.setAttribute('aria-expanded',String(on));edit.textContent=on?'Готово':'Изменить блоки';
  if(on){renderList();edit.scrollIntoView({block:'nearest'});}
 }
 edit.addEventListener('click',()=>showEditor(!editing));
 get('labSidebarReset').addEventListener('click',()=>{order=defaults.slice();store();place();renderList();});
 const sync=()=>{if(active)for(const update of proxyChanges)update();};
 for(const box of panel.querySelectorAll('[data-sidebar-check]')){
  const source=get(box.dataset.sidebarCheck);
  const update=()=>{box.checked=source.type==='checkbox'?source.checked:source.getAttribute('aria-pressed')==='true';box.disabled=source.disabled;};
  box.addEventListener('change',()=>{if(!source.disabled&&box.checked!==(source.type==='checkbox'?source.checked:source.getAttribute('aria-pressed')==='true'))source.click();update();});
  source.addEventListener('change',update);
  proxyChanges.push(update);
 }
 const emit=(source,type)=>source.dispatchEvent(new Event(type,{bubbles:true}));
 for(const select of panel.querySelectorAll('[data-sidebar-select]')){
  const source=get(select.dataset.sidebarSelect);
  select.replaceChildren(...[...source.options].map(o=>new Option(o.textContent,o.value,o.defaultSelected)));
  const update=()=>{select.value=source.value;select.disabled=source.disabled;if(source.id==='labLiverpoolCloth')select.parentElement.hidden=source.parentElement.hidden;};
  select.addEventListener('change',()=>{source.value=select.value;emit(source,'change');sync();});
  source.addEventListener('change',update);proxyChanges.push(update);
 }
 for(const select of panel.querySelectorAll('[data-sidebar-choice]')){
  const kind=select.dataset.sidebarChoice;
  const buttons=[...document.querySelectorAll(kind==='cloth'?'[data-cloth]':kind==='rail'?'[data-rail-theme]':'input[name=labCueFinish]')];
  buttons.forEach((b,i)=>select.add(new Option(b.getAttribute('aria-label')??b.closest('label')?.textContent.trim()??b.textContent.trim(),String(i))));
  if(kind==='cloth'){const custom=new Option('Свой цвет','custom');custom.disabled=true;select.add(custom);}
  const update=()=>{
   const active=buttons.findIndex(b=>b.tagName==='INPUT'?b.checked:b.getAttribute('aria-pressed')==='true');
   select.value=active<0&&kind==='cloth'?'custom':String(active);
   if(kind!=='cue')select.parentElement.hidden=get('labClassicFinishes').hidden;
  };
  select.addEventListener('change',()=>{buttons[Number(select.value)]?.click();sync();});
  for(const b of buttons)b.addEventListener('click',()=>queueMicrotask(update));
  proxyChanges.push(update);
 }
 get('labSidebarAppearanceMore').addEventListener('click',openAppearance);
 for(const el of [get('labLampToggle'),get('labClassicFinishes'),get('labLiverpoolClothRow')]){
  new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['aria-pressed','hidden']});
 }
 function updateMode(){
  const desktop=media.matches&&document.body.classList.contains('labImmersive')&&!root.classList.contains('labLandscape')&&!root.hidden;
  if(active===desktop)return;
  active=desktop;
  if(active)dockCut();
  root.classList.toggle('labOrganizerActive',active);
  advanced.open=!active;
  if(active){place();sync();}
  else{
   showEditor(false);
   for(const node of startNodes)if(node.parentElement===panel)panel.insertBefore(node,footer);
  }
 }
 const observer=new MutationObserver(updateMode);
 observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 observer.observe(root,{attributes:true,attributeFilter:['hidden','class']});
 media.addEventListener('change',updateMode);
 updateMode();
 return {sync};
}
