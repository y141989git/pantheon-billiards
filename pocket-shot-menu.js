import {MAX_POWER} from './physics-russian.js?v=155';
import {createPhysicsClient} from './physics-client.js?v=155';

const labels={
 object:['Чужой','Прицельный шар в выбранную лузу'],
 inOffNoSide:['Свояк без бокового винта','Меняются сила и точка по вертикали'],
 inOffReverse:['Свояк с обратным винтом','Винт от выбранной лузы'],
 inOffRunning:['Свояк с бегущим винтом','Винт на выбранную лузу'],
 unusual:['Необычный удар','Чужой или свояк: борта, проход через стол или сильный винт']
};
const allKeys=Object.keys(labels),byNumber=allKeys.slice(0,4);
const selfKeys=byNumber.slice(1);
const valid=plan=>!!plan&&[plan.aim,plan.force,plan.tip?.side,plan.tip?.vertical].every(Number.isFinite)&&
 plan.force>0&&plan.force<=MAX_POWER&&Math.hypot(plan.tip.side,plan.tip.vertical)<=.650001;
export function pocketPlanNumber(e){
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return 0;
 const m=/^(?:Digit|Numpad)([1-5])$/.exec(e.code??'');
 if(m)return Number(m[1]);
 return (!e.code||e.code==='Unidentified')&&/^[1-5]$/.test(e.key??'')?Number(e.key):0;
}
export function numberedPocketPlan(number,plans={}){
 const key=byNumber[number-1];
 return key&&valid(plans[key])?key:null;
}

export function mountPocketShotMenu(parent,apply,onClose){
 const worker=()=>new Worker(new URL('./pocket-plan-worker.js?v=285',import.meta.url),{type:'module'});
 const objectClient=createPhysicsClient(worker),selfClient=createPhysicsClient(worker),unusualClient=createPhysicsClient(worker);
 const cancelAll=()=>{ objectClient.cancel();selfClient.cancel();unusualClient.cancel(); };
 const dialog=document.createElement('dialog');
 dialog.id='labPocketPlans';
 dialog.setAttribute('aria-labelledby','labPlanTitle');
 dialog.innerHTML='<div class="labPlanHeading"><strong id="labPlanTitle"></strong><button type="button" aria-label="Закрыть варианты удара" autofocus>×</button></div><p role="status"></p><div class="labPlanChoices"></div><small>После удара цифра вернёт исходную позицию. Выбор выставляет прицел, но не бьёт.</small>';
 parent.append(dialog);
 const message=dialog.querySelector('[role=status]'),choices=dialog.querySelector('.labPlanChoices');
 dialog.querySelector('.labPlanHeading button').onclick=()=>dialog.close();
 let active=null;
 dialog.onkeydown=event=>{
  event.stopPropagation();
  const number=pocketPlanNumber(event);
  if(number){event.preventDefault();if(!event.repeat)active?.choose(number);}
 };
 dialog.onkeyup=event=>event.stopPropagation();
 dialog.onclose=()=>{if(!dialog.open){active=null;cancelAll();onClose?.();}};
 return {
  close(){if(dialog.open)dialog.close();},
  async open(name,args,preferred=0,anchor){
   if(dialog.open)return;
   cancelAll();
   dialog.querySelector('strong').textContent=name;
   choices.replaceChildren();
   const selectedBall=args?.onlyTarget?args.ballLabels?.[args.targetId]:null;
   message.textContent=args?selectedBall?'Анализирую варианты · '+selectedBall+'…':
    'Анализирую варианты от ближайших шаров…':'На столе нужны биток и хотя бы один прицельный шар.';
   const rect=anchor?.getBoundingClientRect();
   dialog.dataset.pocketHalf=rect&&rect.top+rect.height/2>window.innerHeight/2?'bottom':'top';
   const tools=parent.querySelector('#labGameTools')?.getBoundingClientRect();
   const table=parent.querySelector('#labTable'),view=table?.viewBox?.baseVal,m=table?.getScreenCTM();
   const right=view&&m&&Math.abs(m.b)<.01?m.e+m.a*(view.x+view.width):0;
   const lane=tools&&tools.width>=155&&tools.left>=right-6?tools.width-8:window.innerWidth-right-16;
   dialog.style.setProperty('--plan-width',Math.min(290,Math.max(180,lane))+'px');
   dialog.showModal();
   const buttons=new Map(),plans={},outcomes={};
   let pending=preferred,objectStarted=false,selfStarted=false,unusualStarted=false;
   const state={choose};
   const current=()=>dialog.open&&active===state;
   active=state;
   function show(key,plan,status='checking'){
    outcomes[key]=status;if(plan)plans[key]=plan;
    const [label,description]=labels[key],previous=buttons.get(key),button=document.createElement('button');
    const number=allKeys.indexOf(key)+1;
    button.type='button';button.disabled=status!=='found';
    button.dataset.pocketPlanNumber=number;button.dataset.planStatus=status;
    button.setAttribute('aria-keyshortcuts',String(number));
    const title=document.createElement('span');title.textContent=number+' · '+label;
    title.className='labPlanRowTitle';
    const badge=document.createElement('span');
    badge.dataset.planBadge='';badge.textContent={checking:'Считаю…',found:'Найден',missing:'Не найден',error:'Ошибка',waiting:'Не проверен'}[status];
    title.append(badge);
    const detail=document.createElement('small');
    const ball=args?.ballLabels?.[plan?.targetId],spin=plan?.tip?.side,v=plan?.tip?.vertical;
    const lateral=Number.isFinite(spin)&&Math.abs(spin)>.03?(spin<0?'левый':'правый'):'';
    const vertical=Number.isFinite(v)&&Math.abs(v)>.04?(v<0?'нижний':'верхний'):'';
    const spinLabel=lateral?[lateral,vertical,'винт'].filter(Boolean).join(' '):
     vertical?(v>0?'накат':'оттяжка'):'центр битка';
    const sensitivity=Number.isFinite(plan?.toleranceHits)&&plan.toleranceHits<2?'чувствителен к резке':null;
    const railNote=key==='unusual'&&plan?unusualLabel(plan):plan?.cushionKiss?'Прицельный от борта повторно касается битка':'';
    detail.textContent=button.disabled?description:[railNote||description,ball,spinLabel,sensitivity,
     'сила '+plan.force.toLocaleString('ru-RU',{maximumFractionDigits:2})].filter(Boolean).join(' · ');
    button.append(title,detail);
    button.onclick=()=>applyChoice(key);
    buttons.set(key,button);if(previous)previous.replaceWith(button);else choices.append(button);
   }
   for(const key of allKeys)show(key,null,!args?'waiting':'checking');
   if(!args)return;
   function unusualLabel(plan){
    const count=plan.rails,n=count===1?' борт':count>=2&&count<=4?' борта':' бортов';
    return (plan.kind==='self'?'Необычный свояк':'Необычный чужой')+' · '+(count?count+n:'сильный винт');
   }
   function applyChoice(key){
    const plan=plans[key];
    if(!current()||!valid(plan)||outcomes[key]!=='found')return;
    dialog.close();apply(args,key,key==='unusual'?unusualLabel(plan):labels[key][0],plan);
   }
   function choose(n){
    if(!current()||!args)return;
    const key=allKeys[n-1];
    if(outcomes[key]==='found'){applyChoice(key);return;}
    pending=n;
    if(outcomes[key]==='error'||outcomes[key]==='missing'){
     pending=0;message.textContent=outcomes[key]==='missing'?
      'Вариант '+n+' не найден. Прицел не менялся.':'Не удалось проверить вариант '+n+'. Прицел не менялся.';
     return;
    }
    message.textContent=n===5?'Проверяю необычные траектории: чужой и свояк, борта и винты…':'Проверяю вариант '+n+'…';
    if(n===5)void unusual();
    else if(n===1)void object();
    else void selves(n);
   }
   function report(key){
    if(pending&&allKeys[pending-1]===key){choose(pending);return;}
    if(!pending&&allKeys.every(k=>['found','missing','error'].includes(outcomes[k]))){
     const n=allKeys.filter(k=>outcomes[k]==='found').length;
     message.textContent=(selectedBall?selectedBall+' · ':'')+'Найдено '+n+' из 5. '+(n?'Выберите удар.':'Прицел не менялся.');
    }
   }
   function finish(key,plan,status=valid(plan)?'found':'missing'){
    show(key,plan,status);report(key);
   }
   async function unusual(){
    if(unusualStarted)return;
    unusualStarted=true;show('unusual');
    try{
     const result=await unusualClient.request('unusual',args);
     if(!current()||result.cancelled)return;
     const plan=result.value;
     const spinOnly=plan?.rails===0&&plan.unusualKind==='spin';
     const confirmed=valid(plan)&&(spinOnly||Number.isInteger(plan.rails)&&plan.rails>=1)&&['object','self'].includes(plan.kind);
     finish('unusual',confirmed?plan:null);
    }catch{if(current())finish('unusual',null,'error');}
   }
   async function object(){
    if(objectStarted)return;
    objectStarted=true;
    try{
     const result=await objectClient.request('object',args);
     if(!current()||result.cancelled)return;
     finish('object',result.value?.object);
    }catch{if(current())finish('object',null,'error');}
   }
   async function selves(firstNumber=0){
    if(selfStarted)return;
    selfStarted=true;
    const first=byNumber[firstNumber-1];
    const order=selfKeys.includes(first)?[first,...selfKeys.filter(key=>key!==first)]:selfKeys;
    for(const key of order){
     if(!current())return;
     try{
      const result=await selfClient.request('selfModes',{...args,selfModes:[key]});
      if(!current()||result.cancelled)return;
      finish(key,result.value?.[key]);
     }catch{if(current())finish(key,null,'error');}
    }
   }
   if(preferred)choose(preferred);
   void object();void selves(preferred);
   void unusual();
  }
 };
}
