const paths={
 vm:[['corner-in-off',55],['fast-corner-object',58],['match-104',105],['early-rails-24',25],['match-31',31],['match-101',102],['match-57',57],['early-rails-23',24],['match-87',88],['middle-object',62]],
 zv:[['zv-five-cushions',26],['zv-short-cushion',79]]
};
const vmNotes={
 2:'Первый видимый разбой справа; пирамида расходится.',3:'После смены камеры сверху виден пробег белого.',5:'Удар снизу по группе; несколько шаров расходятся.',6:'Белый из верхней левой зоны проходит вниз по столу.',
 8:'После перехода на верхний ракурс белый и жёлтый расходятся из левой группы.',9:'Белый движется вверх; жёлтый приближается к губкам верхней правой лузы. Забитие не установлено.',
 11:'Удар слева; белый пересекает стол к правому верхнему углу.',12:'Два белых смещаются у верхнего правого угла; контакт и забитие не установлены.',
 15:'Сверху видно движение как минимум двух шаров по открытому столу.',19:'Быстрый удар к верхнему углу; какой белый упал, не установлено.',
 21:'Биток идёт к верхней левой лузе, другой белый отходит.',22:'Быстрый удар сверху справа и длинный выход двух шаров; начало осталось за границей выборки.',
 24:'Два шара расходятся в верхней половине после контакта.',25:'Две сильные диагонали к левому и нижнему бортам.',26:'Сильный удар справа; видны движения и несколько отскоков.',
 28:'После смены плана белый выходит из левой группы к середине.',29:'Жёлтый доходит до верхнего правого угла и возвращается на стол.',30:'Удар сверху слева разводит три белых по разным направлениям.',
 31:'Разбой справа; виден разлёт пирамиды.',32:'Короткий удар по группе белых; результат около луз не различим.',34:'После удара снизу несколько шаров проходят по правой половине.',
 35:'Удар сверху меняет расстановку внутри поля.',38:'Доставка видна сбоку; сверху продолжается движение к верхнему правому углу.',40:'Удар снизу слева меняет позиции нескольких шаров.',
 44:'Отдельный разбой справа; расстановка отличается от предыдущих.',46:'Белый движется вдоль верхнего длинного борта, затем правее центра.',
 48:'Верхний план возвращается на докате двух шаров; начало удара не видно.',50:'Удар сверху в сторону нижней левой группы.',
 51:'После контакта с белым жёлтый движется вниз вправо и затем поднимается по диагонали.',53:'После удара слева два шара расходятся к правым углам.',
 54:'Длинный удар снизу слева к жёлтому; видны движения справа и вверху.',55:'Белый после контакта уходит в правую нижнюю лузу.',
 56:'После удара из левой пары один белый идёт вверх вправо, другой — к левому борту.',57:'Жёлтый доходит до правой нижней лузы и остаётся на столе.',
 58:'Сильное забитие жёлтого у борта; белый отскакивает от бортов.',59:'Отдельный разбой справа; видно расход пирамиды.',60:'Удар снизу по левой группе; белые расходятся.',
 62:'Забитие прицельного в верхнюю среднюю.',65:'После удара снизу слева жёлтый пропадает из верхнего правого угла; белый остаётся у борта.',
 70:'Удар слева: белые идут к верхней середине, в правую нижнюю зону и затем к центру.',71:'Удар сверху справа ведёт белые вдоль правого края.',
};
const width=3.5,height=1.75;

// Keep the preview in step with masterPracticeStart: prefer transferStart, and
// reject the whole preview if the designated striker or any centre is invalid.
// A moving trace can support a position without establishing a pre-shot layout.
export function overheadPosition(shot){
 const start=shot?.transferStart??shot;
 if(!Array.isArray(start?.balls)||!start.balls.length||start.balls.length>16)return null;
 const ids=new Set();
 for(const b of start.balls){
  if(typeof b?.id!=='string'||ids.has(b.id)||![b.x,b.y].every(Number.isFinite)||
     b.x<-.015||b.x>width+.015||b.y<-.015||b.y>height+.015)return null;
  ids.add(b.id);
 }
 if(!ids.has(start.striker))return null;
 const kind=['launch','position'].includes(start.sampleKind)?start.sampleKind:'segment';
 return {balls:start.balls,striker:start.striker,kind,ballSet:shot.ballSet,label:typeof start.label==='string'?start.label:''};
}

// Future Vision/catalogue handoff: only a deliberately checked-in still
// with attribution, already matched to the episode, can populate this slot.
// No video download, frame extraction, or third-party URL is performed here.
export function approvedOverheadPhoto(photo){
 if(!photo||typeof photo.src!=='string'||
    !/^\.\/assets\/overhead\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:png|jpe?g|webp|avif)$/i.test(photo.src)||
    typeof photo.credit!=='string'||!photo.credit.trim()||
    typeof photo.caption!=='string'||!photo.caption.trim())return null;
 return {url:photo.src,credit:photo.credit.trim(),caption:photo.caption.trim()};
}

export function buildOverheadCatalog({indexedVolodin,indexedZverev,zverevSource,shots=[]}={}){
 const byId=new Map(shots.map(s=>[s.id,s]));
 const url=s=>typeof s==='string'&&/^https:\/\/rutube\.ru\/video\/[a-f0-9]+\/?$/i.test(s)?s:null;
 const make=(match,source,rows,clock,links)=>({
  match,source:url(source),clock,
  rows:rows.map(row=>{
   const mapped=links.find(([,n])=>n===row.number);
   const shot=mapped&&byId.get(mapped[0]);
   const track=shot&&Object.values(shot.track??{}).some(points=>Array.isArray(points)&&points.length>=2);
   const route=track?(shot.catalogSection==='masters'?'#masters':shot.catalogSection==='overhead'?'#master-overhead':'#master-references')+'/'+shot.id:null;
   const position=overheadPosition(shot);
   return {...row,title:track?shot.title:row.title,route,position,transferShot:position?shot:null,approvedPhoto:approvedOverheadPhoto(shot?.overheadPhoto)};
  }).sort((a,b)=>a.from-b.from)
 });
 const valid=(from,to)=>Number.isFinite(from)&&Number.isFinite(to)&&from>=0&&to>=from;
 const vm=(indexedVolodin?.items??[]).flatMap(x=>{
  if(!x||!['shot','partial'].includes(x.status)||!Number.isInteger(x.id))return [];
  const stamps=x.official_review_samples_s;
  if(!Array.isArray(stamps)||!valid(stamps[0],stamps.at(-1)))return [];
  const sourceNote=typeof x.observation==='string'&&/[а-яё]/i.test(x.observation)?x.observation:'Движение шаров видно в верхнем ракурсе. Итог удара и траектория не подтверждены замерами.';
  return [{number:x.id,from:stamps[0],to:stamps.at(-1),title:(x.status==='partial'?'Фрагмент № ':'Эпизод № ')+x.id,partial:x.status==='partial',note:(vmNotes[x.id]??sourceNote)+(x.launch_may_be_cut?' Начало удара могло остаться за кадром.':'')}];
 });
 const zv=(indexedZverev?.rows??[]).flatMap(r=>{
  if(!Array.isArray(r)||!['live_shot','partial_shot'].includes(r[3])||!Number.isInteger(r[0])||r[5]!=null||!valid(r[1],r[2]))return [];
  return [{number:r[0],from:r[1]/1000,to:r[2]/1000,title:(r[3]==='partial_shot'?'Фрагмент № ':'Эпизод № ')+r[0],partial:r[3]==='partial_shot',note:String(r[4]??'')}];
 });
 const groups=[
  make('Володин — Миронова',indexedVolodin?.source_url,vm,'Время в трансляции, по просмотренным кадрам',paths.vm),
  make('Зверев — Володин',zverevSource,zv,'Время в локальной записи; может отличаться от плеера',paths.zv)
 ];
 const grankin=byId.get('ga-normal-cushion');
 if(grankin){
  groups.push({...make('Гранкин — Аверьянов',grankin.sourceUrl,[{
   number:1,from:grankin.chapterS,to:grankin.chapterS,title:grankin.title,partial:false,note:'Проверенный отрезок после разбоя. Полный индекс матча ещё не опубликован.'
  }],'Время в локальной записи; может отличаться от плеера',[[grankin.id,1]]),limited:true});
 }
 for(const shot of shots.filter(s=>s.catalogSection==='overhead'&&Number.isFinite(s.chapterS))){
  const match=shot.match??'Другие матчи';
  let g=groups.find(g=>g.match===match);
  const group=make(match,shot.sourceUrl,[{number:shot.id,from:shot.chapterS,to:Number.isFinite(shot.overheadEndS)&&shot.overheadEndS>=shot.chapterS?shot.overheadEndS:shot.chapterS,
   title:shot.title,partial:!!shot.isPartialOverhead,note:shot.evidence??''}],shot.clockLabel??'Время в локальной записи; может отличаться от плеера',[[shot.id,shot.id]]);
  if(!g){g={...group,limited:true};groups.push(g);}else{
   const existing=Number.isInteger(shot.overheadIndex)?g.rows.findIndex(r=>r.number===shot.overheadIndex&&shot.chapterS>=r.from&&shot.chapterS<=r.to):-1;
   if(existing>=0){g.rows[existing]={...g.rows[existing],...group.rows[0],number:shot.overheadIndex};}
   else g.rows.push(...group.rows);
   g.rows.sort((a,b)=>a.from-b.from);
  }
 }
 return groups.filter(g=>g.rows.length);
}
function time(t){
 const tenths=Math.round(t*10), whole=Math.floor(tenths/10), minutes=Math.floor(whole/60),seconds=whole%60;
 return Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0')+':'+String(seconds).padStart(2,'0')+(tenths%10?'.'+tenths%10:'');
}
export function mountOverheadCatalog(root,groups,{onTransfer,ballRadii={}}={}){
 const doc=root.ownerDocument,el=(tag,className,label)=>{const n=doc.createElement(tag);if(className)n.className=className;if(label)n.textContent=label;return n;};
 const tracked=groups.flatMap(g=>g.rows).filter(r=>r.route).length;
 const partial=groups.flatMap(g=>g.rows).filter(r=>r.partial).length;
 const total=groups.flatMap(g=>g.rows).length;
 if(!total){root.append(el('p',null,'Не удалось загрузить индекс верхних ракурсов. Подборка мастеров и замеры доступны отдельно.'));return;}
 const localPhotos=new Map(),pendingPhotos=new Map();
 const modal=el('dialog','overhead-photo-dialog'),modalTitle=el('h2',null,'Фото сверху'),modalClose=el('button',null,'Закрыть');
 const modalHead=el('div','overhead-dialog-head'),modalPhoto=el('img');
 modal.setAttribute('aria-label','Увеличенное фото сверху');modalClose.type='button';
 modalHead.append(modalTitle,modalClose);modal.append(modalHead,modalPhoto);root.append(modal);
 modalClose.onclick=()=>modal.close();
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
 modal.addEventListener('close',()=>modalPhoto.removeAttribute('src'));
 const close=()=>{if(modal.open)modal.close();};
 function showPhoto(photo,title){
  modalTitle.textContent=title;modalPhoto.alt=photo.caption??'Локально добавленное фото сверху: '+title;
  modalPhoto.src=photo.url;modal.showModal();modalClose.focus();
 }
 function picture(position){
  const node=(name,attrs={})=>{
   const n=doc.createElementNS('http://www.w3.org/2000/svg',name);
   for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
   return n;
  };
  const board=node('svg',{viewBox:'-.13 -.13 3.76 2.01',role:'img','aria-label':'Схема известных положений шаров на столе','data-position-kind':position.kind});
  const rect=(x,y,w,h,fill,rx)=>node('rect',{x,y,width:w,height:h,fill,rx});
  board.append(rect(-.13,-.13,3.76,2.01,'#4e3025',.09),rect(-.065,-.065,3.63,1.88,'#0d5549',.04),rect(0,0,width,height,'#247a63',.023));
  for(const x of [0,width/2,width])for(const y of [0,height])
   board.append(node('circle',{cx:x,cy:y,r:x===width/2?.045:.052,fill:'#14201e'}));
  const configured=ballRadii[position.ballSet],radius=Number.isFinite(configured)&&configured>0?configured:.0335;
  for(const b of position.balls){
   const selected=b.id===position.striker;
   const fill=b.color==='yellow'?'#ffcd57':b.color==='white'?'#fcfff2':selected?'#ffcd57':'#fcfff2';
   board.append(node('circle',{cx:Math.max(0,Math.min(width,b.x)),cy:Math.max(0,Math.min(height,b.y)),r:radius,fill,stroke:selected?'#472f17':'#324138','stroke-width':.009,'data-ball-id':b.id}));
  }
  return board;
 }
 function previews(group,row){
  const pair=el('div','overhead-previews'),left=el('div','overhead-preview'),right=el('div','overhead-preview');
  const real=el('div','overhead-preview-real'),caption=el('small','overhead-preview-caption');
  left.append(el('strong','overhead-preview-title','Фото сверху'),real,caption);
  const localControls=el('div','overhead-photo-controls'),attach=el('button','overhead-photo-attach','Добавить фото');
  const input=el('input');input.type='file';input.accept='image/png,image/jpeg,image/webp,image/avif';input.hidden=true;
  const remove=el('button','overhead-photo-remove','Убрать'),notice=el('small','overhead-preview-status');
  attach.type=remove.type='button';remove.hidden=true;notice.setAttribute('role','status');
  localControls.append(attach,remove,input);left.append(localControls,notice);
  const key=JSON.stringify([group.match,row.number]);
  function paintLocal(){
   const local=localPhotos.get(key),photo=local??row.approvedPhoto;
   if(photo){
    const show=el('button','overhead-preview-action overhead-photo-open');
    show.type='button';show.title='Нажмите, чтобы увеличить';show.setAttribute('aria-label','Увеличить фото: '+row.title);
    const img=el('img');img.src=photo.url;img.alt=photo.caption??'Добавленный локальный кадр';img.loading='lazy';img.decoding='async';
    show.append(img);show.onclick=()=>showPhoto(photo,row.title);
    real.replaceChildren(show);
   }else real.replaceChildren(el('div','overhead-placeholder','Фото не добавлено'));
   remove.hidden=!local;
   attach.textContent=local?'Заменить фото':'Добавить фото';
   caption.textContent=local?'Локальное фото. Кадр и момент удара не проверены.':photo?photo.caption+' · '+photo.credit:'Кадр сверху перед ударом. Файл не загружается на сервер.';
  }
  attach.onclick=()=>input.click();
  remove.onclick=()=>{
   const p=localPhotos.get(key);if(!p)return;
   URL.revokeObjectURL(p.url);localPhotos.delete(key);
   pendingPhotos.delete(key);notice.textContent='';paintLocal();attach.focus();
  };
  input.onchange=async()=>{
   const file=input.files?.[0];input.value='';if(!file)return;
   if(!['image/png','image/jpeg','image/webp','image/avif'].includes(file.type)||file.size>20*1024*1024){
    notice.textContent='Нужно фото PNG, JPEG, WebP или AVIF до 20 МБ.';return;
   }
   const url=URL.createObjectURL(file),pending=doc.createElement('img');pending.src=url;pendingPhotos.set(key,url);
   try{await pending.decode();}
   catch(_){
    URL.revokeObjectURL(url);
    if(pendingPhotos.get(key)===url){pendingPhotos.delete(key);notice.textContent='Это фото не удалось открыть.';}
    return;
   }
   if(pendingPhotos.get(key)!==url){URL.revokeObjectURL(url);return;}
   pendingPhotos.delete(key);
   const p=localPhotos.get(key);if(p)URL.revokeObjectURL(p.url);
   localPhotos.set(key,{url});notice.textContent='Фото открыто локально.';
   if(left.isConnected)paintLocal();else render();
  };
  paintLocal();
  right.append(el('strong','overhead-preview-title','Симулятор'));
  if(row.position){
   const p=row.position,btn=el('button','overhead-preview-action overhead-transfer'),transferNotice=el('small','overhead-preview-status');
   const description=p.kind==='launch'?'Позиция у начала измеренного удара.':
    p.kind==='position'?(p.label||'Измеренная позиция без подтверждённой скорости удара.'):
    'Начало измеренного отрезка, не расстановка перед ударом.';
   btn.type='button';btn.disabled=typeof onTransfer!=='function';
   btn.setAttribute('aria-label','Перенести позицию в симулятор: '+row.title);
   transferNotice.setAttribute('role','status');
   btn.append(picture(p),el('span','overhead-open-label','Открыть в тренажёре →'));
   btn.onclick=async()=>{
    if(btn.disabled)return;
    btn.disabled=true;transferNotice.textContent='';
    try{if(await onTransfer(row.transferShot)===false)throw Error('transfer');}
    catch(_){transferNotice.textContent='Не удалось открыть позицию. Попробуйте ещё раз.';}
    finally{btn.disabled=false;}
   };
   right.append(btn,el('small','overhead-preview-caption',description+' Шаров по замеру: '+p.balls.length+'. Только известные координаты.'),transferNotice);
  }else right.append(el('div','overhead-placeholder','Нет координат'),el('small','overhead-preview-caption','Перенос пока недоступен.'));
  pair.append(left,right);return pair;
 }
 const status=el('p','overhead-total',(total-partial)+' подтверждённых · '+partial+' неполных · '+tracked+' с траекторией');
 const caution=el('p','overhead-caution','Видео в OnBill не размещено. Траектория доступна только там, где есть координаты. Это найденные эпизоды, а не полный подсчёт ударов во всех матчах.');
 const field=el('label','overhead-filter','Показать '),filter=el('select');filter.setAttribute('aria-label','Фильтр верхних ракурсов');
 for(const [value,label] of [['all','Все ракурсы'],['tracked','С траекторией'],['confirmed','Подтверждённые без траектории'],['partial','Неполные']]){
  const o=el('option',null,label);o.value=value;filter.append(o);
 }
 field.append(filter); root.append(status,caution,field);
 const list=el('div','overhead-matches');root.append(list);
 function render(){
  list.replaceChildren();
  for(const g of groups){
   const rows=g.rows.filter(r=>filter.value==='all'||filter.value==='tracked'&&r.route||filter.value==='confirmed'&&!r.partial&&!r.route||filter.value==='partial'&&r.partial);
   if(!rows.length)continue;
   const group=el('details','overhead-match');
   group.open=filter.value!=='all'||list.childElementCount===0;
   group.append(el('summary',null,g.match+' · '+rows.length));
   const legend=el('p','overhead-clock',g.clock+(g.limited?' · Пока только отдельно проверенные эпизоды.':''));
   if(g.source){const a=el('a',null,'Открыть полную трансляцию ↗');a.href=g.source;a.target='_blank';a.rel='noopener noreferrer';legend.append(doc.createTextNode(' · '),a);}
   group.append(legend);
   const ul=el('ul','overhead-list');
   for(const r of rows){
    const item=el('li','overhead-row'),tm=el('strong','overhead-stamp',time(r.from)+(Math.round(r.to*10)>Math.round(r.from*10)?'–'+time(r.to):''));
    const body=el('div'),title=el(r.route?'a':'span','overhead-label',r.title);
    if(r.route)title.href=r.route;
    const kind=el('small','overhead-kind',r.partial?'Неполный ракурс':r.route?'Измеренная траектория':'Подтверждено, без траектории');
    body.append(title,kind);
    if(r.note)body.append(el('p','overhead-note',r.note));
    body.append(previews(g,r));item.append(tm,body);ul.append(item);
   }
   group.append(ul);list.append(group);
  }
  if(!list.childElementCount)list.append(el('p',null,'Для этого фильтра пока нет эпизодов.'));
 }
 filter.onchange=render;render();
 return {close};
}
