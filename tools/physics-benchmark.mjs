#!/usr/bin/env node
// Run the candidate physics against v1 fixed video observations. Frontend/animation
// code is intentionally outside this execution path.
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {makeWorld,step,strikeAtSpeed} from '../physics.js';
import {MATCH_TABLE_PROFILE_50} from '../match-table-profile.js';

const ROOT=fileURLToPath(new URL('../',import.meta.url));
const FIXTURE=join(ROOT,'docs/match-analysis/accuracy');
const EPS=1e-8;
export const THRESHOLDS=Object.freeze({
  trajectoryFloorM:.005,trajectoryFraction:.10,
  pointFloorM:.03,pointFraction:.20,
  speedFloorMps:.05,speedFraction:.10,
});
const finite=Number.isFinite;
const round=n=>finite(n)?Number(n.toFixed(9)):null;
const rms=values=>values.length?Math.sqrt(values.reduce((s,n)=>s+n*n,0)/values.length):null;
const sha=text=>createHash('sha256').update(text).digest('hex');
const EVIDENCE_FILE='evidence-v1.json', REFERENCE_FILE='reference-v1.json';
const kindOf=s=>s.phase==='window'?'paired-window':'exploratory-event';
const projected=(x,y,nx,ny,qx,qy)=>(qx-x)*nx+(qy-y)*ny;

export function readFixture(dir=FIXTURE){
  const raw=readFileSync(join(dir,EVIDENCE_FILE));
  const evidence=JSON.parse(raw);
  if(evidence.schema!==1||!evidence.shots?.length||!(evidence.trajectorySampleHorizonS>0))throw Error('Неверная схема разметки');
  const ids=new Set();
  for(const s of evidence.shots){
    if(ids.has(s.id)||!evidence.matches[s.match]||!Object.values(s.track).flat().length||!finite(s.horizon))throw Error('Повтор или неполный эпизод: '+s.id);
    ids.add(s.id);
    const balls=new Set(s.balls.map(b=>b.id));
    if(balls.size!==s.balls.length||!balls.has(s.striker)||!s.velocity.every(finite))throw Error('Неверная начальная расстановка: '+s.id);
    for(const [ball,rows] of Object.entries(s.track)){
      if(!balls.has(ball)||!rows.every((r,i)=>r.length===3&&r.every(finite)&&r[0]>=0&&(!i||r[0]>rows[i-1][0])))throw Error('Неверный трек: '+s.id+'/'+ball);
    }
    const metricIds=new Set();
    for(const c of [...s.checks,...s.speed]){
      if(typeof c.id!=='string'||metricIds.has(c.id))throw Error('Повтор метрики: '+s.id);
      metricIds.add(c.id);
    }
    for(const c of s.speed){
      if(!finite(c.video)||!c.event?.kinds?.length||!balls.has(c.event.ball)
        ||(c.phase==='window'&&!(c.window?.length===2&&c.window.every(finite)&&c.window[0]<c.window[1])))throw Error('Неверное окно скорости: '+s.id+'/'+c.id);
    }
  }
  return {evidence,digest:sha(raw)};
}

function runTimeline(shot){
  const world=makeWorld(shot.balls.map(({id,x,y})=>({id,x,y})),MATCH_TABLE_PROFILE_50);
  const [vx,vy]=shot.velocity;
  strikeAtSpeed(world,shot.striker,Math.atan2(vy,vx),Math.hypot(vx,vy),shot.spin.vertical,shot.spin.side);
  for(const {id,velocity} of shot.balls){
    if(!velocity)continue;
    const b=world.balls.find(b=>b.id===id);
    [b.vx,b.vy]=velocity;
  }
  if(!(world.c.dt>0&&world.c.dt<=.02))throw Error('Шаг движка вне проверяемого диапазона');
  const horizon=shot.horizon, dt=world.c.dt;
  const points=Object.fromEntries(world.balls.map(b=>[b.id,[]]));
  const save=t=>{for(const b of world.balls)points[b.id].push({t,x:b.x,y:b.y,potted:b.potted});};
  save(0);
  for(let n=1;n<=Math.ceil(horizon/dt);n++){
    const t=Math.min(horizon,n*dt);
    if(world.running)step(world,Math.max(0,t-world.time));
    save(t);
  }
  return {events:world.events,points,horizon};
}
function at(times,t){
  if(!times?.length||!finite(t)||t<-EPS||t>times.at(-1).t+EPS)return null;
  let a=0,b=times.length-1;
  while(b-a>1){const m=(a+b)>>1;if(times[m].t<=t)a=m;else b=m;}
  const lo=times[a],hi=times[b];
  if(Math.abs(hi.t-t)<EPS)return hi.potted?null:hi;
  if(Math.abs(lo.t-t)<EPS)return lo.potted?null:lo;
  if(lo.potted||hi.potted||hi.t===lo.t)return null;
  const f=(t-lo.t)/(hi.t-lo.t);
  return {t,x:lo.x+(hi.x-lo.x)*f,y:lo.y+(hi.y-lo.y)*f};
}
function speedEval(check,timeline,timeTolerance){
  const q=check.event;
  const eligible=timeline.events.filter(e=>q.kinds.includes(e.kind)&&e.ids.includes(q.ball)
    &&Math.abs(e.time-q.t)<=timeTolerance&&Math.hypot(e.x-q.x,e.y-q.y)<=(q.radiusM??.1));
  // An indistinguishable choice of contacts is not treated as a measured match.
  eligible.sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y));
  const e=eligible[0];
  if(!e)return {model:null,eventTime:null,reason:'Нет близкого модельного контакта'};
  if(eligible.length>1){
    const d=z=>Math.hypot(z.x-q.x,z.y-q.y);
    if(d(eligible[1])-d(e)<.005&&Math.abs(eligible[1].time-e.time)>.04)return {model:null,eventTime:null,reason:'Неоднозначный модельный контакт'};
  }
  let model=e[check.phase];
  if(check.phase==='window'){
    const [a,b]=check.window.map(off=>at(timeline.points[q.ball],e.time+off));
    model=a&&b&&b.t>a.t?Math.hypot(b.x-a.x,b.y-a.y)/(b.t-a.t):null;
  }
  return {model:round(model),eventTime:round(e.time),reason:finite(model)?null:'Нет двух видимых расчётных концов окна'};
}
function outcomeEval(check,timeline,evidence){
  const events=timeline.events.filter(e=>e.time<=(check.horizon??timeline.horizon)+EPS);
  const pots=events.filter(e=>e.kind==='pocket');
  if(check.kind==='rails'){
    const observed=events.filter(e=>e.kind==='rail'&&e.ids.includes(check.ball)).length;
    return {pass:observed===check.count,distance:Math.abs(observed-check.count),state:String(observed)};
  }
  if(check.kind==='no-pot'){
    return {pass:pots.length===0,distance:pots.length,state:pots.length?'Падение: '+pots.map(e=>e.pocket).join(', '):'Нет забития'};
  }
  const pot=pots.find(e=>e.ids.includes(check.ball));
  const [x,y,nx,ny,tx,ty,half]=evidence.mouths[check.pocket];
  const depth=({x:qx,y:qy})=>projected(x,y,nx,ny,qx,qy);
  const lane=({x:qx,y:qy})=>Math.abs(projected(x,y,tx,ty,qx,qy))<=half+.004;
  const series=timeline.points[check.ball].filter(p=>!p.potted&&p.t<=(check.horizon??timeline.horizon)+EPS);
  const seenIndex=series.findIndex(p=>depth(p)>=0&&lane(p));
  const depths=series.filter(lane).map(depth);
  const maxDepthM=depths.length?round(Math.max(...depths)):null;
  const reached=seenIndex>=0||pot?.pocket===check.pocket;
  if(check.kind==='pot'){
    const state=pot?(pot.pocket===check.pocket?'Нужная луза':'Другая луза: '+pot.pocket):reached?'Достиг створа, не упал':'Не достиг нужного створа';
    return {pass:pot?.pocket===check.pocket,distance:pot?.pocket===check.pocket?0:reached?1:2,state,reached:!!reached,maxDepthM};
  }
  if(check.kind==='reject'){
    const cameBack=seenIndex>=0&&series.slice(seenIndex+1).some(p=>depth(p)<=-.013);
    const state=pot?'Падение: '+pot.pocket:!reached?'Не достиг нужного створа':cameBack?'Дошёл и вышел на сукно':'Дошёл, выход не подтверждён';
    return {pass:!pot&&cameBack,distance:!pot&&cameBack?0:reached&&!pot?1:2,state,reached:!!reached,maxDepthM};
  }
  throw Error('Неизвестный исход: '+check.kind);
}

export function evaluate(evidence){
  return Object.fromEntries(evidence.shots.map(s=>{
    const timeline=runTimeline(s);
    const tracks=Object.fromEntries(Object.entries(s.track).map(([id,rows])=>[id,rows.map(([t,x,y])=>{
      const m=t<=evidence.trajectorySampleHorizonS+EPS?at(timeline.points[id],t):null;
      return m?round(Math.hypot(m.x-x,m.y-y)):null;
    })]));
    const outcomes=Object.fromEntries(s.checks.map(q=>[q.id,outcomeEval(q,timeline,evidence)]));
    const speeds=Object.fromEntries(s.speed.map(q=>[q.id,speedEval(q,timeline,evidence.timeToleranceS)]));
    return [s.id,{tracks,outcomes,speeds}];
  }));
}

export function compare(evidence,baseline,candidate){
  const regressions=[],unmatched=[];
  const gate=(shot,scope,metric,detail)=>regressions.push({shot,scope,metric,...detail});
  const metric=(video,id,base,next,decimals=9)=>{
    if(!finite(base)||!finite(next))return {id,observed:video,reference:base??null,candidate:next??null,deltaAbsError:null};
    return {id,observed:video,reference:base,candidate:next,deltaAbsError:Number((Math.abs(next-video)-Math.abs(base-video)).toFixed(decimals))};
  };
  const tracksFor=(s,id,rows,base,next)=>{
    if(base.length!==rows.length||next.length!==rows.length)throw Error('Обрезан чувствительный трек: '+s.id+'/'+id);
    const ref=[],cand=[],missingCandidate=[],missingReference=[],missingBoth=[],largePoints=[],unscored=[];
    for(const [i,[t]] of rows.entries()){
      if(t>evidence.trajectorySampleHorizonS+EPS){unscored.push(i);continue;}
      const a=base[i],b=next[i];
      if(finite(a)&&finite(b)){
        ref.push(a);cand.push(b);
        const limit=Math.max(THRESHOLDS.pointFloorM,THRESHOLDS.pointFraction*a);
        if(b-a>limit+EPS)largePoints.push({index:i,timeS:t,referenceM:a,candidateM:b,deltaM:round(b-a),thresholdM:round(limit)});
      }else if(finite(a))missingCandidate.push({index:i,timeS:t,referenceM:a});
      else if(finite(b))missingReference.push({index:i,timeS:t,candidateM:b});
      else missingBoth.push({index:i,timeS:t});
    }
    const a=rms(ref),b=rms(cand),limit=finite(a)?Math.max(THRESHOLDS.trajectoryFloorM,THRESHOLDS.trajectoryFraction*a):null;
    if(missingCandidate.length)gate(s.id,id,'coverage',{count:missingCandidate.length});
    if(largePoints.length)gate(s.id,id,'point-error',{count:largePoints.length,worstM:round(Math.max(...largePoints.map(p=>p.deltaM)))});
    if(finite(a)&&b-a>limit+EPS)gate(s.id,id,'track-rms',{referenceM:round(a),candidateM:round(b),deltaM:round(b-a),thresholdM:round(limit)});
    return {ball:id,observed:rows.length,eligible:rows.length-unscored.length,paired:ref.length,unscored,
      referenceRmsM:round(a),candidateRmsM:round(b),deltaM:finite(a)?round(b-a):null,
      missingCandidate,missingReference,missingBoth,largePoints,pairedReferenceErrors:ref,pairedCandidateErrors:cand};
  };
  const shots=evidence.shots.map(s=>{
    const ref=baseline[s.id],now=candidate[s.id];
    if(!ref||!now)throw Error('Пропущен обязательный эпизод '+s.id);
    const tracks=Object.entries(s.track).map(([id,rows])=>tracksFor(s,id,rows,ref.tracks[id],now.tracks[id]));
    const x=rms(tracks.flatMap(t=>t.pairedReferenceErrors)),y=rms(tracks.flatMap(t=>t.pairedCandidateErrors));
    if(finite(x)&&y-x>Math.max(THRESHOLDS.trajectoryFloorM,THRESHOLDS.trajectoryFraction*x)+EPS)gate(s.id,'all','shot-rms',{referenceM:round(x),candidateM:round(y),deltaM:round(y-x)});
    const speed=s.speed.map(q=>{
      const a=ref.speeds[q.id],b=now.speeds[q.id],scope=kindOf(q);
      const m=metric(q.video,q.id,a.model,b.model);
      if(finite(a.model)&&!finite(b.model)&&scope==='paired-window')gate(s.id,q.id,'speed-coverage',{reason:b.reason});
      if(!finite(b.model))unmatched.push({shot:s.id,scope:q.id,metric:scope,reason:b.reason});
      if(finite(m.deltaAbsError)&&m.deltaAbsError>Math.max(THRESHOLDS.speedFloorMps,THRESHOLDS.speedFraction*Math.abs(a.model-q.video))+EPS&&scope==='paired-window')gate(s.id,q.id,'speed-error',{...m});
      return {...m,scope,label:q.label,window:q.window??null,referenceEventS:a.eventTime,candidateEventS:b.eventTime,missingReason:b.reason};
    });
    const outcomes=s.checks.map(q=>{
      const a=ref.outcomes[q.id],b=now.outcomes[q.id];
      if(!a||!b)throw Error('Пропущен исход '+s.id+'/'+q.id);
      if(b.distance>a.distance)gate(s.id,q.id,'outcome',{reference:a.state,candidate:b.state});
      return {id:q.id,expected:q.kind==='rails'?q.count:q.pocket??'Нет забития',type:q.kind,reference:a,candidate:b};
    });
    return {id:s.id,title:s.title,match:s.match,group:evidence.matches[s.match].group,chapterS:s.chapterS,sampleKind:s.sampleKind,
      observed:tracks.reduce((v,t)=>v+t.observed,0),eligible:tracks.reduce((v,t)=>v+t.eligible,0),
      paired:tracks.reduce((v,t)=>v+t.paired,0),referenceRmsM:round(x),candidateRmsM:round(y),
      tracks:tracks.map(({pairedReferenceErrors,pairedCandidateErrors,...t})=>t),speed,outcomes};
  });
  const grouped=Object.fromEntries(['development','cross-match-exploratory','holdout'].map(group=>{
    const a=shots.filter(s=>s.group===group), ms=Object.entries(evidence.matches).filter(([,m])=>m.group===group);
    const count=x=>a.reduce((sum,s)=>sum+s[x],0), o=a.flatMap(s=>s.outcomes), v=a.flatMap(s=>s.speed).filter(s=>s.scope==='paired-window');
    const pairedV=v.filter(s=>finite(s.reference)&&finite(s.candidate));
    const have=a.filter(s=>finite(s.referenceRmsM));
    const average=ls=>ls.length?round(ls.reduce((sum,n)=>sum+n,0)/ls.length):null;
    return [group,{matches:ms.map(([id,m])=>({id,...m})),shots:a.length,observed:count('observed'),eligible:count('eligible'),paired:count('paired'),
      trajectoryMeanShotRmsM:{reference:average(have.map(s=>s.referenceRmsM)),candidate:average(have.map(s=>s.candidateRmsM))},
      speedMatchedWindows:{paired:pairedV.length,annotated:v.length,referenceMaeMps:average(pairedV.map(s=>Math.abs(s.reference-s.observed))),candidateMaeMps:average(pairedV.map(s=>Math.abs(s.candidate-s.observed)))},
      outcomes:{annotated:o.length,referencePass:o.filter(x=>x.reference.pass).length,candidatePass:o.filter(x=>x.candidate.pass).length}}];
  }));
  return {schema:1,fixture:evidence.fixture,referenceCommit:evidence.referenceCommit,thresholds:THRESHOLDS,groups:grouped,shots,
    regressions,unmatched,passed:regressions.length===0};
}
const fmt=(n,d=1)=>finite(n)?n.toFixed(d).replace('.',','):'—';
const mm=n=>finite(n)?fmt(n*1000):'—';
const sgn=n=>finite(n)?(n>0?'+':'')+fmt(n*1000):'—';
const safe=x=>String(x??'—').replaceAll('|','\\|').replaceAll('\n',' ');
const groupName={development:'Разработка (Володин — Миронова)','cross-match-exploratory':'Другие матчи, разведочная проверка',holdout:'Закрытая независимая выборка'};
export function markdown(report){
  const out=['# Точность бильярдной физики','',
  'Эталон: `'+report.referenceCommit+'`. Кандидат: `'+(report.candidateCommit??'локальная сборка')+'`'+(report.dirty?' (есть локальные правки)':'')+'.','',
  report.passed?'**Новых регрессий сверх порогов не найдено. Это не означает, что весь матч воспроизводится.**':'**Найдены регрессии: '+report.regressions.length+'.**',
  '', 'Считаются только фиксированные размеченные отрезки с координатами; число строк не равно количеству сыгранных ударов. Положение при контакте и вращение заданы гипотезами из набора, не подбираются заново. Предсказанный отказ лузы засчитывается только если шар дошёл до створа и вышел обратно. Все ошибки сравниваются попарно на одних и тех же кадрах. Потеря ранее доступного замера отмечается отдельно.',
  '', '| Группа | Эпизоды | Парные / размеченные точки | СКО по эпизодам, мм: эталон → кандидат | MAE скорости, м/с: эталон → кандидат | Исходы: эталон → кандидат / размечено |',
  '|---|---:|---:|---:|---:|---:|'];
  for(const [id,g] of Object.entries(report.groups)){
    const d=g.trajectoryMeanShotRmsM,v=g.speedMatchedWindows,o=g.outcomes;
    out.push('| '+groupName[id]+' | '+g.shots+' | '+g.paired+' / '+g.eligible+' | '+mm(d.reference)+' → '+mm(d.candidate)+' | '+fmt(v.referenceMaeMps,3)+' → '+fmt(v.candidateMaeMps,3)+' ('+v.paired+'/'+v.annotated+' окон) | '+o.referencePass+' → '+o.candidatePass+' / '+o.annotated+' |');
  }
  out.push('', 'Среднее СКО по эпизодам присваивает каждому эпизоду одинаковый вес. Видео из других матчей не считается закрытой выборкой: отбор был известен. Числа не складываются в общий «процент точности».', '',
  '## Эпизоды', '',
  '| Матч · обозначение | Эпизод | Парные / размеченные точки | СКО эталона → кандидата, мм | Δ, мм | Проверяемые исходы (кандидат) |',
  '|---|---|---:|---:|---:|---|');
  for(const s of report.shots){
    const labels=s.outcomes.map(o=>(o.candidate.pass?'Совпало: ':'Не совпало: ')+o.expected+' / '+o.candidate.state);
    out.push('| '+safe(s.match+' · '+s.id)+' | '+safe(s.title)+' | '+s.paired+' / '+s.eligible+' | '+mm(s.referenceRmsM)+' → '+mm(s.candidateRmsM)+' | '+sgn(s.candidateRmsM!==null&&s.referenceRmsM!==null?s.candidateRmsM-s.referenceRmsM:null)+' | '+safe(labels.join('; ')||'Нет подтверждённого исхода')+' |');
  }
  if(report.shots.some(s=>s.speed.length)){
    out.push('', '## Скорости в тех же местах', '', '| Эпизод | Замер | Видео, м/с | Эталон, м/с | Кандидат, м/с | Область применения |','|---|---|---:|---:|---:|---|');
    for(const s of report.shots)for(const v of s.speed)out.push('| '+safe(s.id)+' | '+safe(v.label)+' | '+fmt(v.observed,3)+' | '+fmt(v.reference,3)+' | '+fmt(v.candidate,3)+' | '+(v.scope==='paired-window'?'Одинаковое окно относительно контакта':'Событийная оценка: без строгого порога')+(v.missingReason?'; '+safe(v.missingReason):'')+' |');
  }
  out.push('', '## Регрессии', '');
  if(report.regressions.length===0)out.push('Нет ухудшений сверх порогов.');
  for(const r of report.regressions){
    const detail=r.metric==='coverage'?'потеряно точек: '+r.count
      :r.metric==='point-error'?'точек за порогом: '+r.count+', худшее ухудшение '+mm(r.worstM)+' мм'
      :r.metric==='outcome'?safe(r.reference)+' → '+safe(r.candidate)
      :r.metric==='speed-coverage'?safe(r.reason)
      :r.metric==='speed-error'?'абсолютная ошибка выросла на '+fmt(r.deltaAbsError,3)+' м/с'
      :'СКО выросло на '+mm(r.deltaM)+' мм';
    out.push('- `'+r.shot+' / '+r.scope+'`: '+detail+'.');
  }
  out.push('', '## Пороговые правила', '',
    '- Ни один размеченный кадр, доступный в эталоне, не может исчезнуть из расчёта без фиксации регрессии.',
    '- СКО каждого шара и эпизода: ухудшение более чем на max(5 мм, 10% СКО эталона).',
    '- Для каждого кадра отдельно: ухудшение более чем на max(30 мм, 20% погрешности этого кадра).',
    '- Строгий замер скорости: потеря доступного окна или рост абсолютной ошибки более чем на max(0,05 м/с, 10% ошибки эталона).',
    '- Исходы: ошибка числа отскоков не должна расти, достижение размеченного створа/забитие не должно пропасть. Неподтверждённое касание не считается ни чистым входом, ни контактом с губкой.',
    '- Импульсные скорости с короткого видео без точного окна выводятся отдельно и сборку не блокируют.',
    '', 'Поточечные пропуски (индексы), пороговые нарушения, покрытие каждого шара и исходы доступны в JSON.', '');
  return out.join('\n');
}
function git(...args){try{return execFileSync('git',args,{cwd:ROOT,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}catch{return '';}}
function main(argv){
  const option=k=>{const i=argv.indexOf(k);return i>=0?argv[i+1]:null;};
  const source=option('--fixture-dir')?resolve(option('--fixture-dir')):FIXTURE;
  const {evidence,digest}=readFixture(source);
  const live=evaluate(evidence),head=git('rev-parse','HEAD');
  const baselinePath=join(source,REFERENCE_FILE);
  if(argv.includes('--capture-reference')){
    if(existsSync(baselinePath))throw Error('Эталон уже существует; автообновление запрещено');
    const declared=evidence.referenceCommit;
    const physicsPaths=['physics.js','physics-russian.js','match-table-profile.js'];
    if(!head.startsWith(declared)||git('status','--porcelain','--',...physicsPaths))throw Error('Эталон можно снять только из указанной чистой версии физики '+declared);
    writeFileSync(baselinePath,JSON.stringify({schema:1,referenceCommit:head,evidenceSha256:digest,results:live},null,2)+'\n',{flag:'wx'});
    console.log('Эталон зафиксирован: '+baselinePath);
    return;
  }
  const frozen=JSON.parse(readFileSync(baselinePath,'utf8'));
  if(frozen.schema!==1||!frozen.referenceCommit.startsWith(evidence.referenceCommit)||frozen.evidenceSha256!==digest)throw Error('Эталон не соответствует исходной разметке; старую разметку нельзя менять незаметно');
  const report={...compare(evidence,frozen.results,live),referenceCommit:frozen.referenceCommit,candidateCommit:head||null,dirty:!!git('status','--porcelain','--untracked-files=no')};
  if(argv.includes('--json-stdout'))console.log(JSON.stringify(report,null,2));
  else{
    const out=resolve(option('--out')||'physics-accuracy');
    mkdirSync(out,{recursive:true});
    writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
    writeFileSync(join(out,'report.md'),markdown(report)+'\n');
    console.log('Проверено '+report.shots.length+' эпизодов; регрессий: '+report.regressions.length+'. '+out);
  }
  if(argv.includes('--strict')&&!report.passed)process.exitCode=1;
}
if(process.argv[1]&&existsSync(process.argv[1])&&realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url))){
  try{main(process.argv.slice(2));}catch(e){console.error(e.message);process.exitCode=2;}
}
