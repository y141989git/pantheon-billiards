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
   return {...row,title:track?shot.title:row.title,route};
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
export function mountOverheadCatalog(root,groups){
 const doc=root.ownerDocument,el=(tag,className,label)=>{const n=doc.createElement(tag);if(className)n.className=className;if(label)n.textContent=label;return n;};
 const tracked=groups.flatMap(g=>g.rows).filter(r=>r.route).length;
 const partial=groups.flatMap(g=>g.rows).filter(r=>r.partial).length;
 const total=groups.flatMap(g=>g.rows).length;
 if(!total){root.append(el('p',null,'Не удалось загрузить индекс верхних ракурсов. Подборка мастеров и замеры доступны отдельно.'));return;}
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
    item.append(tm,body);ul.append(item);
   }
   group.append(ul);list.append(group);
  }
  if(!list.childElementCount)list.append(el('p',null,'Для этого фильтра пока нет эпизодов.'));
 }
 filter.onchange=render;render();
}
