const KEY='onbill-coach-feedback-v1', LIMIT=200;
const W=3.5,H=1.75,NS='http://www.w3.org/2000/svg';
const str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const id=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,80}$/i.test(s);
const colors={white:'#fff3cc',yellow:'#ffd654',red:'#d84a4a',burgundy:'#a82a42',wornBurgundy:'#80444c'};
const num=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi;
export function coachPosition(p){
 if(!p||!Array.isArray(p.balls)||p.balls.length<1||p.balls.length>16)return null;
 const ids=new Set(),balls=[];
 for(const b of p.balls){
  if(!id(b?.id)||ids.has(b.id)||!num(b.x,0,W)||!num(b.y,0,H))return null;
  ids.add(b.id);balls.push({id:b.id,x:b.x,y:b.y,color:Object.hasOwn(colors,b.color)?b.color:'white'});
 }
 if(!ids.has(p.striker))return null;
 return {balls,striker:p.striker,heading:Number.isFinite(p.heading)?p.heading:null,
  rules:['free','moscow'].includes(p.rules)?p.rules:''};
}
function suggestion(input){
 const position=coachPosition(input?.position),label=str(input?.label,200);
 if(!position||!label)return null;
 const text=key=>str(input[key],80);
 return {position,label,source:['ai','correction'].includes(input.source)?input.source:'suggestion',target:text('target'),pocket:text('pocket'),kind:text('kind')};
}
export function readCoachFeedback(storage){
 try{
  const rows=JSON.parse(storage.getItem(KEY)||'[]');
  return Array.isArray(rows)?rows.slice(0,LIMIT).flatMap(r=>{
   const value=suggestion(r);
   if(!value||!id(r.id)||!num(r.createdAt,0,8.64e15)||!['good','bad','correction'].includes(r.rating))return [];
   return [{...value,id:r.id,createdAt:r.createdAt,rating:r.rating,note:str(r.note,1500)}];
  }):[];
 }catch{return [];}
}
export function writeCoachFeedback(storage,input,rating,note='',now=Date.now()){
 const value=suggestion(input);note=str(note,1500);
 if(!value||!['good','bad','correction'].includes(rating)||(rating==='bad'&&!note||rating==='correction'&&!note&&!['object','self'].includes(value.kind))||(rating==='correction'&&(value.source!=='correction'||value.target===value.position.striker||!value.position.balls.some(b=>b.id===value.target)))||!num(now,0,8.64e15))return null;
 const record={...value,rating,note,createdAt:now,id:globalThis.crypto?.randomUUID?.()??('review-'+now+'-'+Math.random().toString(36).slice(2))};
 storage.setItem(KEY,JSON.stringify([record,...readCoachFeedback(storage)].slice(0,LIMIT)));
 return record;
}
export function annotateCoachFeedback(storage,id,note){
 const data=readCoachFeedback(storage),entry=data.find(r=>r.id===id&&r.rating==='good');
 if(!entry)return false;
 entry.note=str(note,1500);storage.setItem(KEY,JSON.stringify(data));return true;
}
const el=(tag,txt)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;return a;};
const btn=txt=>{const b=el('button',txt);b.type='button';return b;};
function preview(record){
 const {position,kind,target}=record;
 const art=(tag,attrs,parent)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);parent?.append(n);return n;};
 const svg=art('svg',{viewBox:'-.13 -.13 3.76 2.01',role:'img','aria-label':'Расстановка до удара'});
 art('rect',{x:-.12,y:-.12,width:3.74,height:1.99,rx:.1,fill:'#603d2c'},svg);
 art('rect',{x:0,y:0,width:W,height:H,fill:'#277b66'},svg);
 art('path',{d:'M.875 0V1.75 M1.75 0V1.75 M2.625 0V1.75',stroke:'#76a895','stroke-width':.009},svg);
 const pockets={TL:[0,0],TM:[W/2,0],TR:[W,0],BR:[W,H],BM:[W/2,H],BL:[0,H]};
 const called=Object.hasOwn(pockets,record.pocket)?pockets[record.pocket]:null;
 const routeColor=kind==='self'?'#ffcd70':'#b9edff';
 for(const [key,[x,y]] of Object.entries(pockets))art('circle',{cx:x,cy:y,r:.045,fill:'#101a18',...(key===record.pocket?{stroke:routeColor,'stroke-width':.018}:{})},svg);
 const striker=position.balls.find(b=>b.id===position.striker),other=position.balls.find(b=>b.id===target);
 const cue=striker&&[striker.x,striker.y],contact=other&&[other.x,other.y];
 function arrow(from,to,color,name,headTrim,dashed=false){
  const [x,y]=from,dx=to[0]-x,dy=to[1]-y,len=Math.hypot(dx,dy);
  if(len<.08)return;
  const ux=dx/len,uy=dy/len,tip=Math.max(len*.67,len-headTrim),end=[x+ux*tip,y+uy*tip];
  const head=Math.min(.09,tip*.38),half=head*.46,bx=end[0]-ux*head,by=end[1]-uy*head;
  const attrs={'data-coach-route':name,stroke:color,fill:'none','stroke-width':.022,'stroke-linecap':'round'};
  art('line',{...attrs,x1:x+ux*.039,y1:y+uy*.039,x2:bx,y2:by,...(dashed?{'stroke-dasharray':'.068 .030'}:{})},svg);
  art('polygon',{points:[end,[bx+uy*half,by-ux*half],[bx-uy*half,by+ux*half]].map(q=>q.join(',')).join(' '),fill:color},svg);
 }
 if(cue&&contact){
  const objectLine=kind==='object'&&called;
  const tangent=objectLine?[called[0]-contact[0],called[1]-contact[1]]:[contact[0]-cue[0],contact[1]-cue[1]];
  const length=Math.hypot(...tangent),radius=.067;
  const ghost=length>radius?contact.map((v,i)=>Math.max(0,Math.min(i?H:W,v-radius*tangent[i]/length))):contact;
  const hasPocket=called&&['self','object'].includes(kind);
  arrow(cue,ghost,'#f8f2d5','approach',.015,true);
  if(hasPocket)arrow(kind==='self'?ghost:contact,called,routeColor,kind,.055);
  if(hasPocket)svg.dataset.calledPocket=record.pocket;
  svg.setAttribute('aria-label',hasPocket?'Схема удара: касание и направление в выбранную лузу':'Схема удара: направление к прицельному шару, луза не указана');
 }
 for(const b of position.balls)art('circle',{cx:b.x,cy:b.y,r:.034,fill:colors[b.color],stroke:b.id===position.striker?'#f9bf5b':'#23342c','stroke-width':.009},svg);
 return svg;
}
export function mountCoachFeedback(root,{onRestore,onChoose,onBack,onCorrectionStart,onCorrectionEnd}={}){
 const shade=el('style');shade.textContent=`
 #labCoachFeedback[hidden],#labCoachFeedback [hidden]{display:none}
 #labCoachFeedback{position:absolute;z-index:41;right:9px;top:clamp(54px,8vh,84px);width:min(236px,calc(100% - 18px));max-height:calc(100dvh - 100px);overflow:auto;box-sizing:border-box;padding:9px;border:1px solid var(--line,#698483);border-radius:11px;background:var(--panel,#1f3037);color:var(--text,#eff8f5);box-shadow:0 6px 26px #16252250;font-size:.87rem;overflow-wrap:anywhere}
 @media(min-width:840px) and (pointer:fine){#labCoachFeedback{top:clamp(48px,6.6vh,68px);width:min(252px,var(--coach-dock-room,200px),calc(100% - 18px))}}
 @media(max-width:740px) and (orientation:portrait){#labCoachFeedback{inset:calc(env(safe-area-inset-top,0px) + 52px) 7px auto auto;max-height:42dvh;overflow:auto}}
 @media(max-height:500px) and (orientation:landscape){#labCoachFeedback{top:calc(env(safe-area-inset-top,0px) + 42px);left:calc(env(safe-area-inset-left,0px) + 8px);right:auto;width:min(245px,44vw);max-height:56dvh;overflow:auto}}
 #labCoachFeedback>header,#labCoachArchive>header{display:flex;align-items:center;justify-content:space-between;gap:8px;position:static;min-height:0;background:none;color:inherit;padding:0;box-shadow:none;border:0}
 #labCoachFeedback p{margin:5px 0}
 #labCoachFeedback>header{flex-direction:row;align-items:flex-start}
 #labCoachFeedback>header>strong{flex:1;min-width:0;line-height:1.2;padding-block:5px;text-wrap:pretty}
 #labCoachFeedback>header>button{flex:none}
 #labCoachFeedback article{padding:5px 0;border-top:1px solid var(--line,#698483)}
 #labCoachFeedback article .coachActions{margin:4px 0}
 #labCoachFeedback article[data-coach-card]{cursor:pointer}
 #labCoachFeedback button.coachChoice{display:block;width:100%;text-align:left;padding:6px 5px;background:transparent;border:0;color:inherit}
 #labCoachFeedback button.coachChoice:hover,#labCoachFeedback button.coachChoice:focus-visible{background:color-mix(in srgb,var(--accent,#73bfa2) 14%,transparent)}
 #labCoachFeedback .coachChoiceTitle{display:block;font-size:.94em;font-weight:680;white-space:normal;line-height:1.25;letter-spacing:-.02em}
 #labCoachFeedback .coachTrial{margin:6px 0}
 #labCoachFeedback .coachChoice small,#labCoachFeedback .coachTrialDetail{display:block;font-size:.92em;line-height:1.35;color:var(--muted,#a9c1cf);margin-top:3px}
 #labCoachFeedback .coachTrialTitle{font-size:.98em;line-height:1.3}


 #labCoachFeedback .coachDraftTitle{font-weight:700}
 #labCoachFeedback button,#labCoachArchive button{min-height:34px}
 #labCoachFeedback .coachActions{display:flex;flex-wrap:wrap;gap:5px}
 #labCoachFeedback .coachActions>button{flex:1 0 auto;max-width:100%;white-space:normal}
 #labCoachFeedback .coachOwnKinds{margin:5px 0}
 #labCoachFeedback .coachOwnKinds>button{flex:1 1 0}
 #labCoachFeedback .coachOwnKinds>button[aria-pressed=true]{border-color:var(--accent,#73bfa2);background:color-mix(in srgb,var(--accent,#73bfa2) 20%,var(--panel,#1f3037))}
 #labCoachFeedback>button:is([data-coach-correction],.coachChoicesArchive){display:block;width:100%;margin-block:4px;white-space:normal}
 #labCoachFeedback>button:is([data-coach-correction],.coachChoicesArchive)[hidden]{display:none}
 #labCoachFeedback textarea{display:block;box-sizing:border-box;width:100%;margin:5px 0;font:inherit;min-height:52px;color:inherit;background:var(--panel,#1f3037);border:1px solid var(--line,#698483);border-radius:6px;padding:5px;resize:vertical}
 #labCoachArchive{width:min(720px,calc(100vw - 20px));max-height:calc(100dvh - 20px);overflow:auto;border:1px solid var(--line,#698483);border-radius:12px;background:var(--panel,#1f3037);color:var(--text,#eff8f5)}
 #labCoachArchive::backdrop{background:#121f2522}
 #labCoachArchive h2{margin:0}
 #labCoachArchive article{display:grid;grid-template-columns:minmax(108px,41%) minmax(0,1fr);gap:10px;border:1px solid var(--line,#698483);border-radius:8px;margin:6px 0;padding:8px;overflow-wrap:anywhere}
 #labCoachArchive .coachArchiveThumb{align-self:start;margin:0}
 #labCoachArchive svg{display:block;width:100%;height:auto}
 #labCoachArchive figcaption,#labCoachArchive .coachArchiveMeta{font-size:.77rem;line-height:1.35;color:var(--muted,#90a9ac)}
 #labCoachArchive figcaption{margin-top:3px}
 #labCoachArchive article p{margin:4px 0;white-space:pre-wrap}
 #labCoachArchive .coachArchiveNote{font-size:.86rem;line-height:1.42}
 #labCoachArchive .coachArchiveHeading strong{font-size:.96rem}
 #labCoachArchive .coachArchiveHeading{display:flex;align-items:baseline;gap:4px 7px;flex-wrap:wrap}
 #labCoachArchive .coachArchiveKind{display:inline-flex;font-size:.73rem;font-weight:750;border-radius:20px;padding:1px 8px;white-space:nowrap}
 #labCoachArchive article[data-shot-kind=self] :is(.coachArchiveKind,button.coachArchiveRestore){color:#422b06;background:#ffdd97;border-color:#c99537}
 #labCoachArchive article[data-shot-kind=object] :is(.coachArchiveKind,button.coachArchiveRestore){color:#123853;background:#b9e8ff;border-color:#62a8c9}
 #labCoachArchive button.coachArchiveRestore{margin-top:3px}
 @media(max-width:425px){#labCoachArchive article{grid-template-columns:1fr}}`;
 root.append(shade);
 const box=el('aside'),header=el('header'),title=el('strong','Оценить подсказку'),close=btn('×');
 box.id='labCoachFeedback';box.hidden=true;close.setAttribute('aria-label','Закрыть подсказку');header.append(title,close);
 const label=el('p'),question=el('p','Хороший вариант?'),status=el('p');status.setAttribute('role','status');
 const actions=el('div'),up=btn('👍 Хороший'),down=btn('👎 Не очень'),archive=btn('База обучения');
 actions.className='coachActions';actions.append(up,down,archive);
 const form=el('form'),area=el('textarea'),help=el('label'),typeLabel=el('div');
 typeLabel.hidden=true;typeLabel.className='coachActions coachOwnKinds';
 typeLabel.setAttribute('role','group');typeLabel.setAttribute('aria-label','Тип удара');
 const kindButtons=new Map();let ownKind='';
 for(const [kind,caption] of [['object','Чужой'],['self','Свой']]){
  const button=btn(caption);button.dataset.coachOwnKind=kind;
  button.setAttribute('aria-pressed','false');
  kindButtons.set(kind,button);typeLabel.append(button);
  button.onclick=()=>{
   if(!correction||!current)return;
   setOwnKind(kind);area.focus();
  };
 }
 function setOwnKind(kind){
  ownKind=kind;
  for(const [key,button] of kindButtons)button.setAttribute('aria-pressed',String(key===kind));
  help.hidden=submit.hidden=typeLabel.hidden?false:!kind;
 }
 function hideOwnKinds(){
  typeLabel.hidden=true;setOwnKind('');
 }
 const trialRateLabel=el('label','Оценка: '),trialRateSelect=el('select');trialRateLabel.hidden=true;
 for(const [key,caption] of [['good','Нравится'],['bad','Не очень']]){
  const option=el('option',caption);option.value=key;trialRateSelect.append(option);
 }
 trialRateLabel.append(trialRateSelect);
 const helpText=document.createTextNode('');help.append(helpText);
 area.maxLength=1500;area.required=true;help.append(area);
 const submit=el('button','Сохранить'),skip=btn('Без комментария');skip.hidden=true;submit.type='submit';form.hidden=true;form.append(typeLabel,trialRateLabel,help,submit,skip);
 const trialTitle=el('strong'),trialDetail=el('div');trialTitle.className='coachTrialTitle';trialDetail.className='coachTrialDetail';trialTitle.hidden=trialDetail.hidden=true;
 const trialActions=el('div'),trialUp=btn('👍 Нравится'),trialDown=btn('👎 Не очень'),trialFeedback=btn('Обратная связь');
 trialActions.className='coachActions';trialActions.dataset.coachTrialActions='';trialActions.hidden=true;
 trialActions.append(trialUp,trialDown,trialFeedback);
 const back=btn('← Назад к вариантам');back.className='coachTrial';back.hidden=true;back.dataset.coachBack='';
 const choiceList=el('div'),choicesArchive=btn('База обучения'),draftTitle=el('p'),correctionButton=btn('Предложите свой');
 correctionButton.hidden=true;correctionButton.dataset.coachCorrection='';choicesArchive.className='coachChoicesArchive';draftTitle.className='coachDraftTitle';
 choiceList.hidden=choicesArchive.hidden=true;form.prepend(draftTitle);
 box.append(header,label,question,actions,choiceList,correctionButton,choicesArchive,trialTitle,trialDetail,trialActions,back,form,status);root.append(box);
 // Fit the un-moved card to the live right-hand strip, not a guessed viewport fraction.
 // The generic drag handler pins an already moved card to the user's chosen size/location.
 const board=root.querySelector('#labTable'),tools=root.querySelector('#labGameTools');
 const dockCoach=()=>{
  if(!board||!tools)return;
  const panelRect=root.getBoundingClientRect(),tableRect=board.getBoundingClientRect(),toolsRect=tools.getBoundingClientRect();
  if(!tableRect.width||!toolsRect.width)return;
  const room=Math.floor(panelRect.right-Math.max(tableRect.right,toolsRect.left)-15);
  if(room>=132)box.style.setProperty('--coach-dock-room',room+'px');
  else box.style.removeProperty('--coach-dock-room');
 };
 if(board&&tools){
  const dockWatch=new ResizeObserver(dockCoach);
  for(const node of [root,board,tools])dockWatch.observe(node);
 }

 const library=el('dialog'),libHeader=el('header'),libTitle=el('h2','База обучения'),libClose=btn('Закрыть'),rows=el('div'),libStatus=el('p');
 library.id='labCoachArchive';libTitle.id='labCoachArchiveTitle';library.setAttribute('aria-labelledby',libTitle.id);libStatus.setAttribute('role','status');
 libHeader.append(libTitle,libClose);library.append(libHeader,el('p','Оценки, комментарии и расстановки хранятся в этом браузере.'),libStatus,rows);root.append(library);
 let current=null,pending=null,activeRatings=null,correction=false,choiceCount=0,canceling=false,trying=false,goodDraft=null,trial=null;
 const isCorrectionActive=()=>correction;
 function cancelCorrection(){
  if(!correction||canceling)return;
  canceling=true;correction=false;form.hidden=true;hideOwnKinds();current=null;
  correctionButton.disabled=false;status.textContent='';
  try{onCorrectionEnd?.();}finally{canceling=false;}
  if(pending&&!box.hidden){const next=pending;pending=null;render(next);}
 }
 correctionButton.onclick=()=>{
  if(correction||hasDraft())return;
  correction=true;correctionButton.disabled=true;
  try{if(onCorrectionStart?.()===false){cancelCorrection();status.textContent='Позиция изменилась. Выберите вариант после следующего удара.';return;}}
  catch{cancelCorrection();status.textContent='Не удалось открыть выбор шаров.';return;}
  if(!current)status.textContent='На столе выберите сначала биток, затем прицельный шар.';
 };
 function setCorrectionPair(input){
  if(!correction)return false;
  const next=suggestion({...input,source:'correction'});
  if(!next||next.target===next.position.striker||!next.position.balls.some(b=>b.id===next.target))return false;
  current=next;draftTitle.textContent=next.label;
  helpText.data='Почему выбрали этот вариант? Можно указать лузу, силу и винт. Enter сохраняет.';
  typeLabel.hidden=false;setOwnKind('');
  area.value='';area.required=false;skip.hidden=true;form.hidden=false;status.textContent='';
  kindButtons.get('object').focus({preventScroll:true});return true;
 }
 const hasDraft=()=>!!current&&!form.hidden;
 function hideNumbers(){box.removeAttribute('data-next-ball-numbers');}
 function hide(){goodDraft=null;trying=false;trial=null;trialActions.hidden=trialRateLabel.hidden=true;trialTitle.hidden=trialDetail.hidden=back.hidden=true;hideNumbers();box.hidden=true;current=pending=null;form.hidden=true;activeRatings=null;cancelCorrection();}
 function dismiss(){
  if(correction){cancelCorrection();return;}
  if(goodDraft){finishGood('');return;}
  if(trying){back.click();return;}
  if(!pending){hide();return;}
  const next=pending;pending=null;render(next);
 }
 function leaveTrial(rated=false){
  if(!trying)return;
  try{
   if(onBack?.()===false){status.textContent='Дождитесь остановки шаров.';return;}
   if(rated){trial?.card.remove();choiceCount=choiceList.querySelectorAll('[data-coach-card]').length;}
   trial=null;trying=false;pending=null;goodDraft=null;current=null;form.hidden=true;
   trialTitle.hidden=trialDetail.hidden=trialActions.hidden=trialRateLabel.hidden=back.hidden=true;
   title.textContent='Варианты следующего удара';choiceList.hidden=choicesArchive.hidden=false;
   correctionButton.hidden=false;
   if(!choiceCount&&!choiceList.children.length)choiceList.append(el('p','Оба варианта оценены. Можно предложить свой.'));
   box.toggleAttribute('data-next-ball-numbers',choiceCount>0);
   status.textContent=rated?'Оценка сохранена. Исходная позиция восстановлена.':'';
   (choiceList.querySelector('[data-coach-choose]')??correctionButton).focus({preventScroll:true});
  }catch{status.textContent='Не удалось вернуть выбранную позицию.';}
 }
 back.onclick=()=>goodDraft&&trying?finishGood(''):leaveTrial(false);
 function beginTrialRating(kind){
  if(!trying||!trial?.played||goodDraft)return;
  current=trial.record;activeRatings=null;
  if(kind==='good'){rate('good','',true);return;}
  badHelp();draftTitle.textContent=trial.record.label;area.value='';form.hidden=false;
  trialRateLabel.hidden=kind!=='feedback';
  if(kind==='feedback'){trialRateSelect.value='good';area.required=false;helpText.data='Комментарий к проверенному удару. Enter сохраняет.';}
  area.focus();
 }
 trialUp.onclick=()=>beginTrialRating('good');
 trialDown.onclick=()=>beginTrialRating('bad');
 trialFeedback.onclick=()=>beginTrialRating('feedback');
 close.onclick=dismiss;libClose.onclick=()=>library.close();
 function openArchive(){
  libStatus.textContent='';
  let data=[];try{data=readCoachFeedback(globalThis.localStorage);}catch{libStatus.textContent='Хранилище браузера недоступно.';}
  rows.replaceChildren();
  if(!data.length)rows.append(el('p','Оценок пока нет.'));
  for(const record of data){
   const item=el('article'),description=el('div'),restore=btn('В симулятор');
   item.dataset.coachRecordId=record.id;
   const heading=el('div'),fig=el('figure');
   heading.className='coachArchiveHeading';fig.className='coachArchiveThumb';restore.className='coachArchiveRestore';
   const kindName=record.kind==='self'?'Свой':record.kind==='object'?'Чужой':'';
   if(kindName){
    item.dataset.shotKind=record.kind;
    const badge=el('span',kindName);badge.className='coachArchiveKind';heading.append(badge);
   }
   heading.append(el('strong',kindName?record.label.replace(/^(?:Свояк|Свой|Чужой)\s+(?=\S)/i,''):record.label));
   const when=new Date(record.createdAt).toLocaleString('ru-RU');
   const meta=el('p',(record.rating==='correction'?'Ваш вариант':(record.rating==='good'?'👍 Хороший':'👎 Не очень')+' · '+(record.source==='ai'?'Решение ИИ':'Подсказка'))+' · '+when);
   meta.className='coachArchiveMeta';description.append(heading,meta);
   if(record.note){const note=el('p',record.note);note.className='coachArchiveNote';description.append(note);}
   const thumbnail=preview(record);
   const routes=thumbnail.querySelectorAll('[data-coach-route]');
   fig.append(thumbnail);
   if(routes.length)fig.append(el('figcaption',thumbnail.dataset.calledPocket?'Схема направления, не повтор':'Только касание: луза не указана'));
   restore.onclick=()=>{
    library.close();
    try{if(onRestore?.(structuredClone(record.position),record)!==false)return;}catch{}
    library.showModal();libStatus.textContent='Не удалось открыть расстановку. Остановите текущий удар и попробуйте снова.';
   };
   description.append(restore);item.append(fig,description);rows.append(item);
  }
  if(!library.open)library.showModal();
 }
 archive.onclick=choicesArchive.onclick=openArchive;
 function rate(rating,note='',offerNote=false){
  try{
   const saved=writeCoachFeedback(globalThis.localStorage,current,rating,note);if(!saved)return;
   if(note)root.dispatchEvent(new Event('onbill:coach-review-saved'));
   if(rating==='correction'){
    cancelCorrection();status.textContent='Ваш вариант сохранён.';return;
   }

   if(trying&&!offerNote){leaveTrial(true);return;}
   if(pending&&!offerNote){
    const next=pending;pending=null;render(next);status.textContent='Предыдущая оценка сохранена.';return;
   }
   status.textContent='Оценка сохранена.';form.hidden=true;
   if(activeRatings){for(const b of activeRatings)b.disabled=true;activeRatings=null;}
   else{up.hidden=down.hidden=true;question.hidden=true;}
   current=null;
   if(offerNote){
    goodDraft=saved.id;current=saved;area.required=false;hideOwnKinds();trialRateLabel.hidden=true;
    skip.hidden=false;area.value='';draftTitle.textContent=saved.label;
    helpText.data='Что понравилось? Комментарий необязателен. Enter сохраняет.';
    form.hidden=false;area.focus();
   }
  }catch{status.textContent='Не удалось сохранить оценку в браузере.';}
 }
 function finishGood(note){
  try{
   if(note&&!annotateCoachFeedback(globalThis.localStorage,goodDraft,note))return;
   if(note)root.dispatchEvent(new Event('onbill:coach-review-saved'));
   if(trying){leaveTrial(true);return;}
   goodDraft=null;current=null;form.hidden=true;skip.hidden=true;
   if(pending){const next=pending;pending=null;render(next);}
   status.textContent=note?'Оценка и комментарий сохранены.':'Оценка сохранена.';
  }catch{status.textContent='Не удалось сохранить комментарий.';}
 }
 skip.onclick=()=>finishGood('');
 up.onclick=()=>rate('good','',true);
 const badHelp=()=>{goodDraft=null;area.required=true;hideOwnKinds();skip.hidden=true;helpText.data='Почему не подходит? Enter сохраняет, Shift+Enter добавляет строку.';};
 down.onclick=()=>{draftTitle.textContent='';badHelp();form.hidden=false;area.focus();};
 form.addEventListener('submit',e=>{
  e.preventDefault();const note=area.value.trim();
  if(goodDraft){finishGood(note);return;}
  if(correction){
   if(!ownKind||!current)return;
   current={...current,kind:ownKind,label:(ownKind==='self'?'Свояк ':'Чужой ')+draftTitle.textContent};
   rate('correction',note);return;
  }
  const rating=!trialRateLabel.hidden?trialRateSelect.value:'bad';
  if(rating==='bad'&&!note){status.textContent='Укажите, почему вариант не подходит.';return;}
  rate(rating,note);
 });
 area.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.shiftKey||e.isComposing||e.keyCode===229||form.hidden)return;
  e.preventDefault();e.stopPropagation();if(!e.repeat)form.requestSubmit();
 });
 box.addEventListener('keydown',e=>{if(e.key==='Escape'){dismiss();e.preventDefault();e.stopPropagation();}});
 function show(next){
  hideOwnKinds();trialRateLabel.hidden=trialActions.hidden=true;goodDraft=null;trial=null;trying=false;trialTitle.hidden=trialDetail.hidden=back.hidden=true;hideNumbers();correctionButton.hidden=true;
  choiceList.hidden=choicesArchive.hidden=true;actions.hidden=label.hidden=false;activeRatings=null;draftTitle.textContent='';
  current=next;label.textContent=next.label;title.textContent=next.source==='ai'?'Оценить решение ИИ':'Следующий вариант';
  status.textContent=area.value='';box.hidden=false;form.hidden=true;up.hidden=down.hidden=question.hidden=false;
 }
 function showChoices(choices){
  hideOwnKinds();trialRateLabel.hidden=trialActions.hidden=true;goodDraft=null;trial=null;trying=false;trialTitle.hidden=trialDetail.hidden=back.hidden=true;choiceCount=choices.length;correctionButton.hidden=false;correctionButton.disabled=false;
  box.toggleAttribute('data-next-ball-numbers',choices.length>0);
  current=activeRatings=null;title.textContent='Варианты следующего удара';box.hidden=false;
  label.hidden=question.hidden=actions.hidden=form.hidden=true;status.textContent=area.value='';
  choiceList.hidden=choicesArchive.hidden=false;
  if(!choices.length){
   choiceList.replaceChildren(el('p','Подтверждённого варианта пока нет. Продолжайте вручную.'));
   return;
  }
  choiceList.replaceChildren(...choices.map(({input,record},index)=>{
   const card=el('article'),buttons=el('div'),chosen=btn(''),like=btn('👍 Хороший'),bad=btn('👎 Не очень');
   const caption=el('span',record.label);caption.className='coachChoiceTitle';
   card.dataset.coachCard=String(index);chosen.className='coachChoice';chosen.title=record.label;
   const detail=str(input.details,140);
   buttons.className='coachActions';buttons.append(like,bad);
   chosen.onclick=()=>{
    if(correction||hasDraft()||trying)return;
    try{
     if(onChoose?.(input)===false){status.textContent='Позиция изменилась. Удар не выставлен.';return;}
     trying=true;trial={card,record,played:false};trialActions.hidden=true;hideNumbers();choiceList.hidden=choicesArchive.hidden=correctionButton.hidden=true;
     trialTitle.textContent=record.label;trialDetail.textContent=detail;
     trialTitle.hidden=back.hidden=false;trialDetail.hidden=!detail;
     title.textContent='Пробую вариант';status.textContent='';

    }catch{status.textContent='Не удалось выставить вариант.';}
   };
   chosen.dataset.coachChoose='';chosen.append(caption);if(detail)chosen.append(el('small',detail));
   card.onclick=e=>{if(!e.target.closest('button'))chosen.click();};
   const begin=()=>{
    if(correction)return false;
    if(hasDraft()&&current!==record){status.textContent='Сначала сохраните открытый комментарий.';return false;}
    current=record;activeRatings=[like,bad];return true;
   };
   like.onclick=()=>{if(begin()&&!hasDraft())rate('good','',true);};
   bad.onclick=()=>{
    if(!begin())return;
    if(form.hidden)area.value='';
    draftTitle.textContent=record.label;badHelp();form.hidden=false;area.focus();
   };
   card.append(chosen,buttons);return card;
  }));
 }
 function render(view){if(Array.isArray(view))showChoices(view);else show(view);}
 function offerView(view){if(hasDraft()||correction||trying)pending=view;else render(view);}
 return {offer(input){
  const next=suggestion(input);if(!next)return false;
  offerView(next);return true;
 },offerChoices(choices){
  if(!Array.isArray(choices))return false;
  const next=choices.flatMap(input=>{const record=suggestion(input);return record?[{input,record}]:[];}).slice(0,2);
  offerView(next);return true;
 },openArchive,hide,hasDraft,isTrying:()=>trying,trialFinished(){if(trial){trial.played=true;trialActions.hidden=false;}},hideNumbers,isCorrectionActive,cancelCorrection,setCorrectionPair};
}
