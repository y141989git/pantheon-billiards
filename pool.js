import {randomBallSpot,isNewBallKey} from './table-session.js?v=233';
import {clothNapDef} from './cloth-nap.js?v=122';
import {poolEquipment,poolField,poolRadius,poolScale} from './pool-geometry.js?v=1';
import {poolRack,poolCueMarkup,launchPool,stepPool,poolTimeStep} from './pool-shot.js?v=266';
import {poolRunoutPockets,poolRunoutPocketAt,validRunoutLayout} from './pool-runout.js?v=1';
import {validPoolPhotoLayout} from './pool-photo-import.js?v=1';
export {poolEquipment,poolField,poolRadius,poolScale};
export const poolColors=['#edc52b','#2362be','#d72c31','#663899','#ef8428','#21834c','#81243d','#191d25'];
export const poolKeys=Array.from({length:16},(_,i)=>i);
export function poolBall(n,r=poolRadius,uid='ball'){
 if(!Number.isInteger(n)||n<0||n>15)throw Error('Pool ball number 0–15');
 const color=n===0?'#fffdf4':poolColors[(n-1)%8],stripe=n>=9,clip=uid+'-clip';
 return `<defs><clipPath id="${clip}"><circle r="${r}"/></clipPath></defs><circle r="${r}" fill="${stripe?'#fffdf4':color}" stroke="#102939" stroke-opacity=".4" stroke-width="${r*.06}"/>${stripe?`<rect x="${-r}" y="${-r*.56}" width="${2*r}" height="${1.12*r}" fill="${color}" clip-path="url(#${clip})"/>`:''}${n?`<circle r="${r*.43}" fill="#fffdf8"/><text y="${r*.16}" font-size="${r*.58}" text-anchor="middle" fill="#19222a" font-family="system-ui,sans-serif" font-weight="700">${n}</text>${n===6||n===9?`<path d="M${-r*.15} ${r*.23}H${r*.15}" stroke="#19222a" stroke-width="${r*.055}"/>`:''}`:[[-.38,-.37],[.41,-.27],[.05,.44],[-.47,.31],[.05,-.05]].map(([x,y])=>`<circle cx="${r*x}" cy="${r*y}" r="${r*.085}" fill="#c93236"/>`).join('')}<ellipse cx="${-r*.33}" cy="${-r*.57}" rx="${r*.24}" ry="${r*.11}" fill="white" opacity=".5"/>`;
}
export function poolTableMarkup(){
 const {x,y,w,h}=poolField,X=x+w,Y=y+h,C=x+w/2,a=poolEquipment.corner*poolScale/Math.SQRT2,m=poolEquipment.side*poolScale/2,b=poolEquipment.cushion*poolScale,k=b/Math.tan(38*Math.PI/180),q=b/Math.tan(76*Math.PI/180),rail=poolEquipment.rail*poolScale,d=93.6625*poolScale;
 const corner=`<path d="M${a} 0 L${a-k} ${-b} Q5 -40 -18 -29 Q-38 -18 -29 3 L${-b} ${a-k} L0 ${a}Z" fill="#25272b" stroke="#181d21" stroke-width="1.5"/><path d="M${a-k} ${-b} Q5 -30 -13 -21 Q-29 -11 -21 5 L${-b} ${a-k}" fill="none" stroke="#4d4d50" stroke-width="5"/>`;
 const side=`<path d="M${-m} 0 L${-m-q} ${-b} Q${-m-8} -40 0 -40 Q${m+8} -40 ${m+q} ${-b} L${m} 0 Q0 9 ${-m} 0Z" fill="#25272b" stroke="#181d21" stroke-width="1.5"/><path d="M${-m-q} ${-b} Q${-m-8} -36 0 -36 Q${m+8} -36 ${m+q} ${-b}" fill="none" stroke="#4d4d50" stroke-width="5"/>`;
 const top=`<path d="M${x+a} ${y}H${C-m}L${C-m-q} ${y-b}H${x+a-k}Z M${C+m} ${y}H${X-a}L${X-a+k} ${y-b}H${C+m+q}Z" fill="#43acd0" stroke="#124960" stroke-width="1.2"/>`;
 const left=`<path d="M${x} ${y+a}V${Y-a}L${x-b} ${Y-a+k}V${y+a-k}Z" fill="#43acd0" stroke="#124960" stroke-width="1.2"/>`;
 const diamond=(cx,cy)=>`<path d="M${cx} ${cy-2.8}l1.6 2.8 -1.6 2.8 -1.6 -2.8Z" fill="#f3f1e7" stroke="#49332b" stroke-width=".65"/>`;
 return `<defs><linearGradient id="poolWood" x2="0" y2="1"><stop stop-color="#793b2d"/><stop offset=".5" stop-color="#462821"/><stop offset="1" stop-color="#824637"/></linearGradient><pattern id="poolGrain" width="93" height="9" patternUnits="userSpaceOnUse"><path d="M0 1Q30 4 55 1T93 2M0 6Q30 3 65 7T93 5" fill="none" stroke="#c36b4c" stroke-opacity=".28" stroke-width="1.2"/></pattern><linearGradient id="poolCloth" x2=".18" y2="1"><stop stop-color="#2c97bc"/><stop offset="1" stop-color="#217fa5"/></linearGradient>${clothNapDef('poolClothNap','pool')}</defs><rect x="${x-rail}" y="${y-rail}" width="${w+2*rail}" height="${h+2*rail}" rx="30" fill="url(#poolWood)" stroke="#38231d" stroke-width="1.3"/><rect x="${x-rail}" y="${y-rail}" width="${w+2*rail}" height="${h+2*rail}" rx="30" fill="url(#poolGrain)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#poolCloth)"/><rect data-cloth-nap="pool" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#poolClothNap)" pointer-events="none"/>`+
 '<g class="poolGrid">'+Array.from({length:7},(_,i)=>`<path d="M${x+(i+1)*w/8} ${y}V${Y}" stroke="#bce9f5" stroke-width=".9" opacity=".43"/>`).join('')+
 Array.from({length:3},(_,i)=>`<path d="M${x} ${y+(i+1)*h/4}H${X}" stroke="#bce9f5" stroke-width=".9" opacity=".43"/>`).join('')+
 '</g>'+[x+w/4,x+3*w/4].map(px=>`<circle cx="${px}" cy="${y+h/2}" r="2.2" fill="#ccecf6" opacity=".65"/>`).join('')+
 [[x,y,1,1],[X,y,-1,1],[x,Y,1,-1],[X,Y,-1,-1]].map(([px,py,sx,sy])=>`<g transform="translate(${px} ${py}) scale(${sx} ${sy})">${corner}</g>`).join('')+
 `<g transform="translate(${C} ${y})">${side}</g><g transform="translate(${C} ${Y}) scale(1 -1)">${side}</g>${top}<g transform="translate(0 ${y+Y}) scale(1 -1)">${top}</g>${left}<g transform="translate(${x+X} 0) scale(-1 1)">${left}</g>`+
 [1,2,3,5,6,7].flatMap(i=>[y-d,Y+d].map(py=>{const px=x+i*w/8;return diamond(px,py)+`<text x="${px-12}" y="${py+4}" fill="#efd9cc" font-size="12" text-anchor="middle">${i<4?i:8-i}</text>`;})).join('')+
 [1,2,3].flatMap(i=>[x-d,X+d].map(px=>{const py=y+i*h/4;return diamond(px,py)+`<text x="${px}" y="${py-10}" fill="#efd9cc" font-size="12" text-anchor="middle">${i}</text>`;})).join('')+'<g id="poolGhosts"></g><g id="poolObjects"></g>';
}
const numberBadge=n=>`<text data-peek-ball-number y="${-poolRadius-4}" aria-hidden="true">${Number(n)||'Б'}</text>`;
export function poolLayoutPreview(){const x=poolField.x+poolField.w/2,y=poolField.y+poolField.h*.75;return {0:[x,y-8*2*poolRadius],3:[x,y]};}
export function mountPool(){
 const $=id=>document.getElementById(id),svg=$('poolTable'),palette=$('poolPalette');let selected=0,balls=poolLayoutPreview(),reference=true;
 svg.innerHTML=poolTableMarkup();const g=svg.querySelector('#poolObjects'),ghost=svg.querySelector('#poolGhosts'),play=$('poolPlayControls'),surface=$('poolWorkspace');
 const cueKey=$('poolAim'),shot=$('poolStrike'),mode=$('poolPlayMode'),power=$('poolForce'),result=$('poolPlayResult');
 const planner=$('poolRunout'),group=$('poolRunoutGroup'),strategy=$('poolRunoutStrategy'),planList=$('poolRunoutList'),planStatus=$('poolRunoutStatus'),apply=$('poolRunoutApply'),analysis=$('poolRunoutCompare');
 let plan=null,worker=null,previewStep=0,autoReplan=false;
 const where=id=>poolRunoutPockets.find(p=>p.id===id)?.label??'луза не определена';
 function clearPlan(reason=''){
  worker?.terminate();worker=null;plan=null;previewStep=0;
  planList.replaceChildren();planStatus.textContent=reason;apply.disabled=true;
 }
 function renderPlan(){
  planList.replaceChildren(...(plan?.steps??[]).map((step,i)=>{
   const row=document.createElement('li'),button=document.createElement('button'),info=document.createElement('small');
   button.type='button';button.textContent='№'+step.id+' · '+where(step.pocket);button.setAttribute('aria-pressed',String(i===previewStep));
   button.onclick=()=>{previewStep=i;renderPlan();planList.children[i].firstChild.focus({preventScroll:true});draw();};
   info.textContent='Сила '+step.power.toLocaleString('ru-RU')+' · перекрытие ≈'+Math.round(100*(1-Math.sin(step.cut*Math.PI/180)))+'% · центр битка · '+step.checksPassed+'/'+step.checksTotal+' малых отклонений';
   row.append(button,info);return row;
  }));
  apply.disabled=!plan?.steps.length||!!flight;
 }
 function searchPlan(){
  if(!training||flight)return;
  clearPlan();
  if(!validRunoutLayout(game)){planStatus.textContent='Нужны биток, восьмёрка и непересекающаяся расстановка.';draw();return;}
  const job=new Worker(new URL('./pool-runout-worker.js?v=1',import.meta.url),{type:'module'});worker=job;
  planStatus.textContent='Просчитываю последовательность…';draw();
  job.onmessage=({data})=>{
   if(worker!==job)return;
   worker.terminate();worker=null;plan=data;
   planStatus.textContent=({complete:'Найдена полная серия',partial:'Найден только фрагмент серии',none:'В пределах поиска серия не найдена',error:'Не удалось рассчитать серию'})[data.status]??'Проверьте расстановку';
   if(data.tested)planStatus.textContent+=' · '+data.steps.length+'/'+data.total+' ударов · '+data.tested+' проверок';
   renderPlan();draw();
  };
  job.onerror=()=>{if(worker===job){clearPlan('Не удалось запустить расчёт.');draw();}};
  job.postMessage({layout:game,options:{group:group.value,strategy:strategy.value}});
 }
 $('poolRunoutFind').onclick=()=>{autoReplan=true;analysis.textContent='';searchPlan();};
 $('poolRunoutDemo').onclick=()=>{
  if(flight)return;
  const ids=group.value==='stripes'?[11,12]:[3,4];
  game={0:[390,220],[ids[0]]:[394,135],[ids[1]]:[580,112],8:[634,331]};
  analysis.textContent='Загружена учебная позиция.';autoReplan=true;restore();searchPlan();
 };
 apply.onclick=()=>{
  const first=plan?.steps[0];if(!first||flight)return;
  previewStep=0;power.value=String(first.power);aiming=true;inputAngle(first.angle);renderPlan();
 };
 for(const selector of [group,strategy])selector.onchange=()=>{analysis.textContent='';if(autoReplan)searchPlan();else{clearPlan();draw();}};
 function changedPosition(){if(plan||worker)clearPlan('Позиция изменилась. Нажмите «Рассчитать серию».');analysis.textContent='';autoReplan=false;}
 function plannedPath(){
  const s=plan?.steps[previewStep];if(!s||flight)return '';
  const end=s.cueEnd,zone=previewStep<plan.steps.length-1&&s.zoneRadius!==null?
   `<circle cx="${end[0]}" cy="${end[1]}" r="${Math.max(1,s.zoneRadius)}" fill="#fbe39028" stroke="#fff1af" stroke-width="2" stroke-dasharray="4 4"/>`:'';
  return `<g pointer-events="none" data-pool-runout-path><polyline points="${s.cuePath.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#fff0ab" stroke-width="2.6" stroke-dasharray="6 4"/>${zone}<circle cx="${end[0]}" cy="${end[1]}" r="3.5" fill="#fff3ba"/></g>`;
 }

 let training=false,aiming=true,angle=0,game=poolRack(),flight=null,raf=0,previous=0,total=0,accumulator=0;
 function inputAngle(a){angle=a;cueKey.value=String(Math.round(a*180/Math.PI));draw();}
 function restore(){flight=null;cancelAnimationFrame(raf);raftReset();draw();}
 function raftReset(){previous=0;total=0;accumulator=0;}
 function resetRack(){changedPosition();game=poolRack();angle=0;cueKey.value='0';result.textContent='';restore();}
 function strike(){
  if(!training||!game[0]||flight)return;
  const expected=plan?.steps[0],events={first:null};clearPlan();
  const start=structuredClone(game),shotAngle=angle,shotPower=power.value;flight=launchPool(game,angle,Number(power.value));
  result.textContent='Удар…';raftReset();
  const tick=t=>{
   if(!flight)return;
   accumulator+=previous?Math.min(.04,(t-previous)/1000):0;previous=t;let moving=true;
   while(accumulator>=poolTimeStep&&moving){moving=stepPool(flight,events);accumulator-=poolTimeStep;total+=poolTimeStep;}
   draw();
   if(moving&&total<17){raf=requestAnimationFrame(tick);return;}
   const made=flight.filter(b=>b.out&&b.id!=='0').map(b=>b.id);
   const scratch=flight.some(b=>b.id==='0'&&b.out);
   game=Object.fromEntries(flight.filter(b=>!b.out).map(b=>[b.id,[b.x,b.y]]));
   if(scratch){const at=randomBallSpot(poolField,poolRadius,game);if(at)game[0]=at;}
   $('poolReplay').onclick=()=>{if(flight)return;game=structuredClone(start);inputAngle(shotAngle);power.value=shotPower;strike();};
   $('poolReplay').disabled=false;
   result.textContent=(made.length?'В лузе: '+made.join(', '):'Шары не забиты')+(scratch?'. Биток упал и возвращён на стол.':'.');
   const proposed=expected&&flight.find(b=>b.id===String(expected.id)&&b.out);
   if(expected){
    const same=!!proposed&&!scratch&&+events.first===expected.id&&made.length===1&&poolRunoutPocketAt(proposed.x,proposed.y)===expected.pocket;
    const error=Math.hypot(flight[0].x-expected.cueEnd[0],flight[0].y-expected.cueEnd[1]);
    analysis.textContent=same?'Шар и луза совпали. '+(expected.id===8?'Восьмёрка завершила серию.':'Выход отличается от плана на '+Math.round(error/(poolScale*10))+' см.'):'Первый удар не совпал с планом. '+(scratch?'Биток упал.':'Считаю из фактической позиции.');
   }
   flight=null;draw();
   if(autoReplan&&!game[8]){autoReplan=false;planStatus.textContent=made.includes('8')&&expected?.id===8&&!scratch?'Восьмёрка забита.':'Восьмёрки на столе больше нет.';}
   else if(autoReplan&&game[0])searchPlan();
  };
  raf=requestAnimationFrame(tick);draw();
 }
 mode.onclick=()=>{if(flight)return;aiming=!aiming;draw();};
 shot.onclick=strike;
 $('poolRack').onclick=()=>{resetRack();$('poolReplay').disabled=true;};
 cueKey.oninput=()=>{angle=Number(cueKey.value)*Math.PI/180;draw();};
 function setSimulator(on){
  if(training===on)return;
  if(flight){flight=null;cancelAnimationFrame(raf);raftReset();result.textContent='';}
  if(!on){clearPlan();autoReplan=false;}training=on;planner.hidden=!on;play.hidden=!on;surface.dataset.simulator=String(on);draw();
 }
 function draw(){
  if(training){
   const cue=game[0],aimLength=120;
   ghost.innerHTML=plannedPath()+(!flight&&aiming&&cue?`<g transform="translate(${cue[0]} ${cue[1]})" pointer-events="none"><line x1="${Math.cos(angle)*poolRadius}" y1="${Math.sin(angle)*poolRadius}" x2="${Math.cos(angle)*aimLength}" y2="${Math.sin(angle)*aimLength}" stroke="#fff" stroke-opacity=".75" stroke-width="1.4" stroke-dasharray="5 5"/>${poolCueMarkup(angle*180/Math.PI)}</g>`:'');
   $('poolRunoutFind').disabled=$('poolRunoutDemo').disabled=!!flight;
   const board=flight?flight.filter(b=>!b.out).map(b=>[b.id,[b.x,b.y]]):Object.entries(game);
   g.innerHTML=board.map(([n,[x,y]])=>`<g transform="translate(${x} ${y})" data-pool-ball="${n}">${poolBall(Number(n),poolRadius,'on-table-'+n)}${numberBadge(n)}</g>`).join('');
   mode.setAttribute('aria-pressed',String(aiming));mode.textContent=aiming?'Прицел':'Расстановка';
   shot.disabled=!!flight||!game[0];cueKey.disabled=!!flight;mode.disabled=!!flight;
   $('poolSelection').textContent=aiming?'Нажмите на стол, чтобы навести кий.':'Выбрано: '+(selected===0?'биток':'шар №'+selected);
   for(const b of palette.children)b.setAttribute('aria-pressed',String(Number(b.dataset.ball)===selected));
   return;
  }
  ghost.innerHTML=reference?Array.from({length:7},(_,i)=>`<circle cx="${balls[3][0]}" cy="${balls[3][1]-(i+1)*2*poolRadius}" r="${poolRadius}" fill="#bce9f5" opacity=".27"/>`).join('')+`<circle cx="${balls[3][0]}" cy="${balls[3][1]}" r="${poolRadius*5.2}" fill="#bce9f5" opacity=".16"/>`:'';g.innerHTML=Object.entries(balls).map(([n,[x,y]])=>`<g transform="translate(${x} ${y})" data-pool-ball="${n}">${poolBall(Number(n),poolRadius,'on-table-'+n)}${numberBadge(n)}</g>`).join('');for(const b of palette.children)b.setAttribute('aria-pressed',String(Number(b.dataset.ball)===selected));$('poolSelection').textContent=selected===0?'Биток':'Шар №'+selected;}
 for(const n of poolKeys){const b=document.createElement('button');b.type='button';b.dataset.ball=n;b.setAttribute('aria-label',n?'Выбрать шар '+n:'Выбрать биток');b.innerHTML=`<svg viewBox="-16 -16 32 32" aria-hidden="true">${poolBall(n,14,'palette-'+n)}</svg><span>${n||'Биток'}</span>`;b.onclick=()=>{if(flight)return;selected=n;if(training)aiming=false;draw()};palette.append(b);}
 svg.addEventListener('click',e=>{
 if(flight)return;
 if(training&&aiming){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),cue=game[0];
  if(cue&&Math.hypot(p.x-cue[0],p.y-cue[1])>2)inputAngle(Math.atan2(p.y-cue[1],p.x-cue[0]));
  return;
 }
 const layout=training?game:balls;const old=e.target.closest('[data-pool-ball]');if(old){selected=Number(old.dataset.poolBall);draw();return;}const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),r=poolRadius,{x,y,w,h}=poolField;if(p.x<x+r||p.x>x+w-r||p.y<y+r||p.y>y+h-r)return;if(Object.entries(layout).some(([n,q])=>Number(n)!==selected&&Math.hypot(q[0]-p.x,q[1]-p.y)<2*r)){ $('poolSelection').textContent='Шары не должны пересекаться';return;}if(training)changedPosition();layout[selected]=[p.x,p.y];reference=false;draw();});
 document.addEventListener('keydown',e=>{
  if(flight||$('poolPanel').hidden||$('poolWorkspace').hidden||!isNewBallKey(e)||e.defaultPrevented||e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])')||document.querySelector('dialog[open]'))return;
  e.preventDefault();const layout=training?game:balls,n=poolKeys.find(id=>!Object.hasOwn(layout,id));
  if(n===undefined){$('poolSelection').textContent='Все шары уже на столе';return;}
  const p=randomBallSpot(poolField,poolRadius,layout);
  if(p){layout[n]=[p.x,p.y];selected=n;reference=false;draw();}
 });
 $('poolRemove').onclick=()=>{if(!flight){if(training)changedPosition();delete (training?game:balls)[selected];reference=false;draw();}};
 $('poolClear').onclick=()=>{if(!flight){if(training){changedPosition();game={};}else balls={};reference=false;draw();}};
 $('poolReference').onclick=()=>{if(!flight){if(training)resetRack();else{balls=poolLayoutPreview();reference=true;draw();}}};
 function loadPhotoLayout(layout){
  if(!validPoolPhotoLayout(layout))return false;
  game=structuredClone(layout);changedPosition();selected=0;aiming=true;angle=0;cueKey.value='0';
  result.textContent='Расстановка перенесена по вручную отмеченным шарам.';$('poolReplay').disabled=true;restore();
  return true;
 }
 draw();return {setSimulator,loadPhotoLayout};
}

