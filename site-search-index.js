// Shared, same-origin search. No query or local notes are sent to a service.
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
const lex=s=>clean(s).toLowerCase().replaceAll('ё','е').replace(/клап[\s\u2010-\u2015-]+штос/g,'клапштос').match(/[\p{L}\p{N}]+/gu)??[];
const exact=(xs,t)=>xs.includes(t);
const prefix=(xs,t)=>t.length>=2&&xs.some(w=>w.startsWith(t));
const stem=t=>t.length>=5?t.replace(/(?:иями|ами|ями|ыми|ими|ого|ему|ому|ыми|ая|ый|ий|ое|ие|ов|ей|ом|ам|ям|ах|ях|а|я|ы|и|у|ю|е|о)$/u,''):t;
const inflect=(xs,t)=>stem(t).length>=4&&xs.some(w=>stem(w)===stem(t));
const scoreField=(xs,t)=>exact(xs,t)?3:prefix(xs,t)?2:inflect(xs,t)?1:0;
export function prepareSearch(rows){
 const seen=new Set(),out=[];
 for(const raw of rows){
  if(!raw?.href||!clean(raw.title))continue;
  const title=clean(raw.title),body=clean(raw.body),keywords=clean(raw.keywords),section=clean(raw.section);
  const key=raw.href+'\n'+title;
  if(seen.has(key))continue;seen.add(key);
  out.push({...raw,title,body,section,terms:[title,section,keywords,body].map(lex)});
 }
 return out;
}
export function searchSite(records,q){
 const tokens=[...new Set(lex(q))];
 if(!tokens.length)return [];
 const phrase=lex(q).join(' ');
 return records.map(r=>{
  let score=0;
  for(const t of tokens){
   const [a,b,c,d]=r.terms.map(xs=>scoreField(xs,t));
   if(!(a||b||c||d))return null;
   score+=Math.max(a*10,b*3,c*4,d*3);
  }
  if(r.terms[0].join(' ')===phrase)score+=55;
  else if(tokens.length>1&&r.terms[0].join(' ').includes(phrase))score+=24;
  if(r.section==='История версий'&&!tokens.some(t=>/^\d+$/.test(t)))score-=14;
  return {r,score};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.r.title.localeCompare(b.r.title,'ru')).map(x=>x.r);
}
export function searchExcerpt(body,query,max=145){
 if(body.length<=max)return body;
 const tokens=lex(query);
 const matches=[...body.matchAll(/[\p{L}\p{N}]+/gu)];
 const p=matches.findLast(m=>tokens.some(t=>scoreField(lex(m[0]),t)))?.index??0;
 let i=Math.max(0,p-38);
 if(i)i=Math.max(0,body.lastIndexOf(' ',i)+1);
 let end=Math.min(body.length,i+max);
 if(end<body.length)end=Math.max(i+max-28,body.lastIndexOf(' ',end));
 return (i?'…':'')+body.slice(i,end)+(end<body.length?'…':'');
}

export const deepLink=(route,kind,id)=>'./#find/'+route+'/'+kind+'/'+encodeURIComponent(id);
export function readDeepLink(hash){
 const m=/^#find\/(lab|pool|settings|theory|manual|rules|editor|engine|history|exercises|video-exercises)\/(control|ready|entry|exercise|video|release)\/([^/]{1,1300})$/.exec(hash);
 if(!m)return null;
 try{const id=decodeURIComponent(m[3]);return id.length<=180?{route:m[1],kind:m[2],id}:null;}catch(_){return null;}
}
const readText=node=>{
 const copy=node.cloneNode(true);
 copy.querySelectorAll('svg,script,style,template,[aria-hidden=true]').forEach(n=>n.remove());
 // Preserve boundaries between words placed in separate HTML elements.
 return clean([...textNodes(copy)].join(' '));
};
function* textNodes(node){
 for(const child of node.childNodes){
  if(child.nodeType===3)yield child.nodeValue;
  else if(child.nodeType===1)yield* textNodes(child);
 }
}
const mainGroups=[
 ['settings','siteSettings','Настройки'],['theory','siteTheory','Теория'],['manual','manual','Методички · инструкция симулятора'],
 ['rules','siteRules','Официальные правила'],['engine','enginePanel','Движок'],['editor','editor','Редактор расстановок'],
 ['pool','poolPanel','Симулятор пула']
];
const docGroups={
 'academy.html':[['masters-training','Академия'],['lesson','Академия · упражнения'],['methods','Методички'],['pocket-entry','Теория · лузы'],['official-rules','Правила'],['yura-comments','Мои комментарии'],['words','Бильярдные словечки']],
 'french-jaw-exercise.html':[['main','Методички · француз']],
 'engine-compare.html':[['main','Движок · сравнение версий']]
};
const sectionBlocks='h2,h3,h4,summary,dl>div,li:not(:has(li)),.source-grid>a,.homePrefsGroup,.engineCatalog>div,thead+tbody tr';
function staticGroup(root,section){
 if(!root)return [];
 const title=clean(root.getAttribute('aria-label')||root.querySelector('h1,h2')?.textContent)||section;
 const nodes=[...root.querySelectorAll(sectionBlocks)].filter(n=>!n.closest('dialog,svg,[data-search-ignore],#yura-comments-list,#ec-versions,#ec-viewer'));
 // Index headings with the contiguous text that explains each item.
 return [[root,title,[...root.querySelectorAll('p')].filter(n=>!n.closest('article,li,details,dialog')).slice(0,3).map(readText).join(' ')],...nodes.map(n=>{
  const label=n.getAttribute('aria-label')||(n.querySelector('strong,dt')?readText(n.querySelector('strong,dt')):null)||n.textContent;
  const header=n.matches('h2,h3,h4,summary');
  const chunks=[];
  if(header)for(let next=n.nextElementSibling;next&&next.matches('p,ul,ol,dl,table');next=next.nextElementSibling)chunks.push(readText(next));
  if(n.matches('summary'))chunks.push(...[...n.parentElement.children].filter(x=>x!==n).map(readText));
  return [n,clean(label).slice(0,140),header?chunks.join(' '):readText(n)];
 })];
}
export function staticSearchEntries(doc,file,assign=false){
 const rows=[],isMain=file==='index.html';
 const groups=isMain?mainGroups:(docGroups[file]??[]).map(([id,label])=>['',id,label]);
 if(isMain&&doc.getElementById('labPocketProfile'))rows.push({
  title:'Створ лузы · ширина', body:'Строгий, нормальный и широкий профиль. Размеры угловой и средней луз.',
  section:'Симулятор · Оформление стола',keywords:'створ лузы ствол лузы ширина луз размер устья допуск строгая луза',
  href:deepLink('lab','control','labPocketProfile')
 });
 if(isMain&&doc.getElementById('labPocketLabRun'))rows.push({
  title:'Карта входа в лузу',body:'Расчёт исхода для заданных угла, стартовой скорости, смещения и вращения. Не вероятность.',
  section:'Симулятор · Лаборатория луз', keywords:'угол углы входа захода губка губки скорость попадания шанс вероятность',
  href:deepLink('lab','control','labPocketLabRun')
 });
 for(const [route,id,section] of groups){
  const root=doc.getElementById(id)??(id==='main'?doc.querySelector('main'):null);
  const used=new Map();
  for(const [node,title,body] of staticGroup(root,section)){
   if(!title)continue;
   const slug=lex(title).join('-').slice(0,48)||'entry';
   const n=(used.get(slug)??0)+1;used.set(slug,n);
   const target=node.id||'find-'+id+'-'+slug+(n>1?'-'+n:'');
   if(assign&&!node.id)node.id=target;
   rows.push({title,body,section,href:isMain?deepLink(route,'entry',target):'./'+file+'#'+encodeURIComponent(target)});
  }
 }
 return rows;
}
export function spotlight(target){
 if(!target||!target.isConnected)return false;
 for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
 if(!target.getClientRects().length)return false;
 target.scrollIntoView({block:'center',inline:'nearest'});
 if(!target.matches('input,button,select,a[href],summary,[tabindex]'))target.tabIndex=-1;
 target.focus({preventScroll:true});
 target.classList.remove('onbSearchFocus');void target.offsetWidth;target.classList.add('onbSearchFocus');
 setTimeout(()=>target.classList.remove('onbSearchFocus'),2800);
 return true;
}
