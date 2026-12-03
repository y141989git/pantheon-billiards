const words=value=>String(value??'').toLocaleLowerCase('ru').replace(/ё/g,'е').match(/[\p{L}\p{N}]+/gu)??[];

export function findSettings(records,query,limit=12){
 const tokens=[...new Set(words(query))];
 if(!tokens.length)return [];
 return records.map(record=>{
  const name=words(record.title),section=words(record.section),more=words(record.keywords);
  const hit=(set,token)=>set.some(word=>word.startsWith(token));
  if(tokens.some(token=>!hit(name,token)&&!hit(section,token)&&!hit(more,token)))return null;
  return {record,score:tokens.reduce((n,token)=>n+(name.includes(token)?6:hit(name,token)?4:hit(section,token)?2:1),0)};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.record.title.localeCompare(b.record.title,'ru')).slice(0,limit).map(x=>x.record);
}

const SOURCES=[
 ['#labExtras','Настройки'],['#labClothMenu','Оформление стола'],
 ['#labStrokeDetails','Вид сбоку'],['#labTipPopup','Точка на битке'],
 ['#labGameTools .labPrimarySettings','Выбор шаров'],['#labGameTools .labGuideControls','Направляющие'],
 ['#labAnalysis','Лаборатория удара'],['#labPocketLab','Лаборатория луз'],['#labRisk','Риск удара'],
 ['.labAimToolbar [data-reality]','Режим игры']
];
const aliases={labReplayZoom:'замедленный повтор приближение увеличение камера касание',labMatchProfile:'видео матч физика коэффициенты',labRoll:'раскатка пробег остановка',labRail:'отскок резина отражение',labCueElevation:'поднять наклон массэ',labSquirt:'сброс боковой винт'};
const isSetting='label,input:not([type=hidden]),select,summary,button';
const ignored='.labMobileMenu, .labExtrasHead, #labMobileQuickActions, .labSearchControl, .labLegacyTip';
const tidy=value=>String(value??'').replace(/\s+/g,' ').trim();
function labelText(label){
 if(!label)return '';
 const copy=label.cloneNode(true);
 copy.querySelectorAll('select,input,textarea,output,button,svg').forEach(n=>n.remove());
 return tidy(copy.textContent);
}
function recordFor(el,defaultSection){
 if(el.closest(ignored))return null;
 const hidden=el.closest('[hidden]');
 if(hidden&&!hidden.matches('#labExtras,#labClothMenu,#labStrokeDetails,#labAnalysisBody'))return null;
 if(el.tagName==='LABEL'){
  const control=el.control??el.querySelector('input,select');
  return control?null:{target:el,title:tidy(el.textContent),section:defaultSection,keywords:el.title};
 }
 const label=el.labels?.[0];
 const previous=el.previousElementSibling?.tagName==='LABEL'?el.previousElementSibling:null;
 const heading=el.closest('fieldset')?.querySelector('legend')??el.closest('details')?.querySelector('summary');
 const section=tidy(heading?.textContent)||defaultSection;
 const own=el.matches('summary,button')?tidy(el.textContent):'';
 const description=tidy(el.title||label?.title);
 const title=tidy(el.getAttribute('aria-label'))||labelText(label)||labelText(previous)||own||description.split(' · ')[0];
 if(!title||!/[\p{L}\p{N}]/u.test(title)||title.length>140)return null;
 const options=el.tagName==='SELECT'?[...el.options].map(x=>x.textContent).join(' '):'';
 return {target:el,title,section:section===title?defaultSection:section,
  keywords:[description,el.closest('label')?.title,options,defaultSection,aliases[el.id]].map(tidy).join(' ')};
}
function catalog(){
 const seen=new Set(),keys=new Set(),all=[];
 for(const [selector,section] of SOURCES)for(const root of document.querySelectorAll(selector)){
  for(const el of root.matches(isSetting)?[root]:root.querySelectorAll(isSetting)){
   if(seen.has(el))continue;
   seen.add(el);
   const rec=recordFor(el,section);
   if(!rec)continue;
   const key=words(rec.title+' '+rec.section).join(' ');
   if(!keys.has(key)){keys.add(key);all.push(rec);}
  }
 }
 return all;
}

export function mountSettingsSearch(hosts,reveal){
 for(const host of hosts){
  const scope=document.createElement('section'),label=document.createElement('label'),input=document.createElement('input');
  const status=document.createElement('small'),results=document.createElement('ul');
  scope.className='labSearchControl';label.textContent='Поиск по настройкам';
  input.type='search';input.placeholder='Например: скоростной режим, сукно';
  input.autocomplete='off';input.spellcheck=false;label.append(input);
  status.setAttribute('role','status');status.hidden=results.hidden=true;
  results.setAttribute('aria-label','Найденные настройки');
  scope.append(label,status,results);host.firstElementChild.after(scope);
  const clear=()=>{input.value='';render();};
  function render(){
   if(!input.value.trim()){status.hidden=results.hidden=true;results.replaceChildren();return;}
   const hits=findSettings(catalog(),input.value);
   status.hidden=false;results.hidden=!hits.length;
   status.textContent=hits.length?'Результаты · '+hits.length:'Ничего не найдено. Попробуйте другое слово.';
   results.replaceChildren(...hits.map(match=>{
    const li=document.createElement('li'),button=document.createElement('button'),strong=document.createElement('strong'),small=document.createElement('small');
    button.type='button';button.title='Перейти к настройке · Нет отдельной горячей клавиши';
    strong.textContent=match.title;small.textContent=match.section;button.append(strong,small);li.append(button);
    button.addEventListener('click',()=>{reveal(match.target,host);clear();});
    return li;
   }));
  }
  input.addEventListener('input',render);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&results.firstElementChild){e.preventDefault();results.querySelector('button').click();}});
  new MutationObserver(()=>{if(host.hidden||host.tagName==='DIALOG'&&!host.open)clear();})
   .observe(host,{attributes:true,attributeFilter:['hidden','open']});
 }
}

export function scrollToSetting(target){
 for(let node=target.parentElement;node;node=node.parentElement){
  if(node.tagName==='DETAILS')node.open=true;
 }
 requestAnimationFrame(()=>{
  if(!target.getClientRects().length)return;
  target.scrollIntoView({block:'nearest',inline:'nearest'});
  target.focus({preventScroll:true});
  target.classList.add('labSearchSelected');
  setTimeout(()=>target.classList.remove('labSearchSelected'),1450);
 });
}
