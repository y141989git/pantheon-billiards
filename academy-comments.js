const section=typeof document==='undefined'?null:document.querySelector('#yura-comments');
const NS='http://www.w3.org/2000/svg',W=3.5,H=1.75,edge=.033;
const pockets={TL:[0,0],TM:[W/2,0],TR:[W,0],BR:[W,H],BM:[W/2,H],BL:[0,H]};
const ballIds=new Set(['cue','one','two',...Array.from({length:13},(_,i)=>'ball'+(i+3))]);
const isPoint=v=>Array.isArray(v)&&v.length===2&&Number.isFinite(v[0])&&Number.isFinite(v[1])&&v[0]>=0&&v[0]<=W&&v[1]>=0&&v[1]<=H;
const paramsRanges={squirtDegrees:[0,5],cueElevation:[0,50],rubberCompression:[0,.004],roll:[.001,.05],slide:[.05,.5],railRestitution:[.3,1]};
export function commentPosition(value){
 if(!value||!value.balls)return null;
 const striker=value.striker??'cue';
 if(!Object.hasOwn(value.balls,striker))return null;
 const entries=Object.entries(value.balls);
 if(!entries.every(([id,p])=>ballIds.has(id)&&isPoint(p)&&p[0]>=edge&&p[0]<=W-edge&&p[1]>=edge&&p[1]<=H-edge))return null;
 if(!entries.every(([,p],i)=>entries.slice(i+1).every(([,q])=>Math.hypot(p[0]-q[0],p[1]-q[1])>=2*edge)))return null;
 const {heading=0,power=1.35,side=0,vertical=0,target=null,pocket=null,goalKind='object'}=value;
 if(![heading,power,side,vertical].every(Number.isFinite)||power<=0||power>4.5||Math.hypot(side,vertical)>.650001)return null;
 if(target&&(!Object.hasOwn(value.balls,target)||target===striker)||pocket&&!Object.hasOwn(pockets,pocket))return null;
 const routes=(Array.isArray(value.routes)?value.routes:[]).filter(r=>r?.points?.length>1&&r.points.every(isPoint));
 const source=value.params??{},params={};
 for(const [key,[min,max]] of Object.entries(paramsRanges))if(Number.isFinite(source[key])&&source[key]>=min&&source[key]<=max)params[key]=source[key];
 if(['strict','normal','worn'].includes(source.pocketProfile))params.pocketProfile=source.pocketProfile;
 return {striker,balls:Object.fromEntries(entries),heading,power,side,vertical,target,pocket,goalKind:goalKind==='self'?'self':'object',routes,params};
}
export function commentSnapshot(position){
 const v=commentPosition(position);if(!v)return null;
 // OnBill reload state stores the table viewBox coordinates, not metres.
 const layout=Object.fromEntries(Object.entries(v.balls).map(([id,[x,y]])=>[id,[52+x*684/W,53+y*342/H]]));
 return {layout,initial:layout,mode:'exercise',immersive:true,mixedBalls:{},marks:[],trainingMarks:[],
  striker:v.striker,target:v.target??'',goalTarget:v.target,goalPocket:v.pocket,goalKind:v.goalKind,pocketKind:v.goalKind,
  heading:v.heading,power:v.power,side:v.side,vertical:v.vertical,reality:'exact',
  ...(Object.keys(v.params).length?{params:v.params}:{})};
}
const add=(tag,text,className)=>{
 const node=document.createElement(tag);node.textContent=text;
 if(className)node.className=className;
 return node;
};
const word=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е');
const svgNode=(tag,attrs)=>{
 const el=document.createElementNS(NS,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
};
const xy=([x,y])=>[12+x*176/W,12+y*88/H];
function diagram(v,id){
 const svg=svgNode('svg',{viewBox:'0 0 200 112',role:'img','aria-label':'Примерная расстановка для тренировки, не запись удара',class:'yura-table-picture'});
 const defs=svgNode('defs',{});
 for(const kind of ['cue','object']){
  const arrow=svgNode('marker',{id:'yura-'+id+'-'+kind,viewBox:'0 0 7 8',refX:6,refY:4,markerWidth:6,markerHeight:6,orient:'auto'});
  arrow.append(svgNode('path',{d:'M0 0 7 4 0 8Z',fill:kind==='cue'?'#ffde82':'#def9f8'}));defs.append(arrow);
 }
 svg.append(defs,svgNode('rect',{x:3,y:3,width:194,height:106,rx:9,fill:'#765238'}),
  svgNode('rect',{x:12,y:12,width:176,height:88,rx:5,fill:'#167055',stroke:'#9ccd9a','stroke-width':1}),
  svgNode('path',{d:'M100 13V99 M13 56H187',stroke:'#def9e3','stroke-opacity':'.18','stroke-width':'.7'}));
 for(const [key,p] of Object.entries(pockets)){
  const [x,y]=xy(p);svg.append(svgNode('circle',{cx:x,cy:y,r:4.7,fill:'#183029',stroke:key===v.pocket?'#f7dd7b':'#224f40','stroke-width':key===v.pocket?2:.8}));
 }
 const routes=v.routes.length?v.routes:(v.target?[{kind:'cue',points:[v.balls[v.striker],v.balls[v.target]]}]:[]);
 for(const route of routes){
  const kind=route.kind==='object'?'object':'cue',points=route.points.map(xy).map(p=>p.join(',')).join(' ');
  svg.append(svgNode('polyline',{points,fill:'none',stroke:kind==='cue'?'#ffde82':'#def9f8','stroke-width':1.4,'stroke-dasharray':'4 3','marker-end':'url(#yura-'+id+'-'+kind+')'}));
 }
 for(const [ball,p] of Object.entries(v.balls)){
  const [x,y]=xy(p);svg.append(svgNode('circle',{cx:x,cy:y,r:2.6,fill:ball===v.striker?'#f8cb59':'#fff8e9',stroke:'#183029','stroke-width':.45}));
  if(ball===v.target)svg.append(svgNode('circle',{cx:x,cy:y,r:3.9,fill:'none',stroke:'#ccf6f1','stroke-width':.7}));
 }
 return svg;
}
function makeExample(c,position,status){
 const block=add('aside','','yura-example');
 const fig=add('figure','');
 const visual=diagram(position,c.id);
 if(typeof c.image==='string'&&/^\.\/private-academy\/[a-z0-9-]+\.png$/u.test(c.image)){
  const img=add('img','','yura-table-picture');img.alt='Примерная позиция, вид из симулятора';img.loading='lazy';
  img.onerror=()=>img.replaceWith(visual);img.src=c.image;fig.append(img);
 }else fig.append(visual);
 fig.append(add('figcaption','Примерная позиция'));
 const link=add('button','В симулятор','yura-launch');
 link.type='button';
 link.setAttribute('aria-label','В симулятор: '+c.title);
 link.addEventListener('click',()=>{
  const snapshot=commentSnapshot(position);
  if(!snapshot)return;
  const launch=new CustomEvent('onbill:academy-open',{bubbles:true,cancelable:true,
   detail:{url:'./#lab', title:c.title, snapshot, note:{title:c.title,body:c.body,source:c.source??''}}});
  if(!link.dispatchEvent(launch))return;
  try{
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(snapshot));
   location.assign('./#lab');
  }catch(_){status.textContent='Не удалось открыть позицию. Проверьте доступ сайта к хранилищу браузера.';}
 });
 block.append(fig,link);
 return block;
}
const replyVotesKey='onbill-academy-coach-reply-votes-v1';
const replyId=/^[a-z0-9-]{1,90}$/u;
const replyKinds={clarify:'Уточнение',extend:'Дополнение',alternative:'Другой вариант'};
function replyVotes(){
 try{
  const v=JSON.parse(localStorage.getItem(replyVotesKey)||'{}');
  return v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 }catch{return {};}
}
function coachReply(reply,cardId){
 const block=add('aside','','yura-coach-reply');
 block.setAttribute('aria-label','Ответ тренера OnBill');
 const heading=add('h4','Ответ тренера OnBill');
 heading.append(add('span',replyKinds[reply.kind],'yura-coach-kind'));
 block.append(heading,add('p',reply.body));
 if(reply.basis)block.append(add('small',reply.basis,'yura-coach-basis'));
 const controls=add('div','','yura-coach-votes');
 const status=add('small','','yura-coach-vote-status');status.setAttribute('role','status');
 const key=cardId+':'+reply.id+':'+reply.revision;
 const buttons=new Map();
 const reflect=(value,message='')=>{
  for(const [rating,button] of buttons)button.setAttribute('aria-pressed',String(rating===value));
  status.textContent=message||(value?'Оценка сохранена':'');
 };
 for(const [rating,label] of [['up','👍 Полезно'],['down','👎 Не согласен']]){
  const button=add('button',label);
  button.type='button';
  buttons.set(rating,button);
  button.addEventListener('click',()=>{
   const all=replyVotes(),previous=all[key]?.rating,value=previous===rating?null:rating;
   if(value)all[key]={rating:value,updatedAt:new Date().toISOString()};
   else delete all[key];
   try{
    localStorage.setItem(replyVotesKey,JSON.stringify(all));
    reflect(value,value?'Оценка сохранена':'Оценка снята');
    block.dispatchEvent(new CustomEvent('onbill:coach-reply-rated',{bubbles:true}));
   }catch{reflect(previous,'Не удалось сохранить оценку в браузере');}
  });
  controls.append(button);
 }
 reflect(replyVotes()[key]?.rating);
 controls.append(status);
 block.append(controls);
 return block;
}
function attachCoachReplies(nodes,list,refresh){
 let checking=false;
 async function check(){
  if(checking||document.hidden)return;
  checking=true;
  try{
   const res=await fetch('./academy-coach-replies.local.json',{cache:'no-store'});
   if(!res.ok)return;
   const data=await res.json();
   if(!Array.isArray(data.replies))return;
   const valid=new Map();
   for(const r of data.replies){
    if(!r||typeof r.cardId!=='string'||typeof r.id!=='string'||!replyId.test(r.cardId)||!replyId.test(r.id)||!Object.hasOwn(replyKinds,r.kind)
      ||!Number.isInteger(r.revision)||r.revision<1||typeof r.body!=='string'||!r.body.trim()
      ||r.body.length>1300)continue;
    const normalized={cardId:r.cardId,id:r.id,revision:r.revision,kind:r.kind,body:r.body.trim(),
     basis:typeof r.basis==='string'?r.basis.trim().slice(0,320):''};
    valid.set(r.cardId,normalized);
   }
   let changed=false;
   for(const entry of nodes){
    const reply=valid.get(entry.id);
    const signature=JSON.stringify(reply??null);
    if(entry.replySignature===signature)continue;
    entry.replySignature=signature;
    entry.reply?.remove();
    entry.reply=reply?coachReply(reply,entry.id):null;
    if(entry.reply)entry.copy.append(entry.reply);
    entry.match=entry.baseMatch+(reply?' '+word(['ответ тренера',reply.body,reply.basis].join(' ')):'');
    changed=true;
   }
   if(changed)refresh();
  }catch{}finally{checking=false;}
 }
 void check();
 window.addEventListener('focus',check);
 document.addEventListener('visibilitychange',check);
 window.setInterval(()=>{
  const rect=section.getBoundingClientRect();
  if(rect.bottom>0&&rect.top<innerHeight)void check();
 },45000);

 const exportButton=add('button','Скачать оценки тренера','yura-coach-export');
 exportButton.type='button';
 exportButton.title='Скачать только оценки. Файл можно передать тренеру OnBill.';
 const visibility=()=>{exportButton.hidden=Object.keys(replyVotes()).length===0;};
 exportButton.addEventListener('click',()=>{
  const data=new Blob([JSON.stringify({version:1,votes:replyVotes()},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(data),link=add('a','');
  link.href=url;link.download='onbill-оценки-ответов-тренера.json';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 list.before(exportButton);
 visibility();
 list.addEventListener('onbill:coach-reply-rated',visibility);
}

async function mountComments(){
 if(!section)return;
 const list=section.querySelector('#yura-comments-list'),search=section.querySelector('#yura-comment-search'),status=section.querySelector('#yura-comments-status');
 let cards;
 try{
  const result=await fetch('./academy-yura-notes.local.json',{cache:'no-cache'});
  if(!result.ok)throw Error(result.status);
  const loaded=await result.json();
  if(!Array.isArray(loaded.cards))throw Error('cards');
  cards=loaded.cards.filter(c=>[c.id,c.topic,c.title,c.body].every(v=>typeof v==='string'&&v.trim()));
 }catch(_){status.textContent='Здесь будут собраны заметки по технике и тактике.';return;}
 const nodes=cards.map(c=>{
  const card=document.createElement('li');card.className='yura-comment';card.id='yura-'+c.id;
  const copy=add('div','','yura-comment-copy'),meta=add('div',c.topic,'yura-comment-meta');
  if(c.time)meta.append(add('span',c.time,'yura-comment-time'));
  copy.append(meta,add('h3',c.title),add('p',c.body));
  if(c.source)copy.append(add('small',c.source,'yura-comment-source'));
  if(c.link&&c.link.href==='./french-jaw-exercise.html'){
   const a=add('a','Опыт у губки →','yura-comment-link');a.href=c.link.href;copy.append(a);
  }
  card.append(copy);
  const position=commentPosition(c.position);
  if(position)card.append(makeExample(c,position,status));else card.classList.add('yura-text-only');
  const baseMatch=word([c.topic,c.title,c.body,c.source,c.time].filter(Boolean).join(' '));
  return {id:c.id,card,copy,match:baseMatch,baseMatch,replySignature:'null'};
 });
 list.append(...nodes.map(({card})=>card));
 const refresh=()=>{
  const keys=word(search.value).trim().split(/\s+/).filter(Boolean);
  let count=0;
  for(const entry of nodes){const matches=keys.every(key=>entry.match.includes(key));entry.card.hidden=!matches;if(matches)count++;}
  status.textContent=count===0?'Ничего не найдено. Попробуйте другое слово.':keys.length?'Найдено: '+count+' из '+nodes.length:'Заметок в коллекции: '+nodes.length;
 };
 search.closest('label').hidden=false;
 search.addEventListener('input',refresh);
 refresh();
 attachCoachReplies(nodes,list,refresh);
}
void mountComments();
