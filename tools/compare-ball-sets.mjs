import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {parseArgs} from 'node:util';
import {BALL_SETS,DEFAULT_BALL_SET,equipmentPhysics} from '../equipment-profiles.js';
import {ballEnergy,firstAimContact,makeWorld,pyramidLayout,slipState,speedForPower,step,strike,strikeAtSpeed} from '../physics-russian.js';
import {pocketEntryPredictions} from '../pocket-entry.js';

// Same absolute centre positions, direction, power and fractional tip offset
// in both runs. Only the rack uses a profile-dependent spacing so the packed
// balls actually touch in each case.
const ball=(id,x,y)=>({id,x,y});
const intoMiddle=offset=>[
  ball('cue',1.75+offset,.63),
  ball('one',1.75+offset,.28)
];
const headOn=[ball('cue',1.28,.875),ball('one',1.72,.875)];
const rackIds=['cue',...Array.from({length:15},(_,i)=>'ball'+(i+1))];
const cases=[
  {id:'roll',name:'Прокат вдоль стола',layout:[ball('cue',.23,.875)],angle:0,power:1,vertical:0,side:0},
  {id:'draw',name:'Оттяжка после лобового контакта',layout:headOn,angle:0,power:2.1,vertical:-.52,side:0},
  {id:'follow',name:'Накат после лобового контакта',layout:headOn,angle:0,power:2.1,vertical:.52,side:0},
  {id:'rail-centre',name:'Косой отскок без бокового винта',layout:[ball('cue',.56,.63)],angle:-.66,power:2.6,vertical:0,side:0},
  {id:'rail-spin',name:'Тот же отскок с боковым винтом',layout:[ball('cue',.56,.63)],angle:-.66,power:2.6,vertical:0,side:.42},
  {id:'clean-pot',name:'Сильный чистый чужой в среднюю',layout:intoMiddle(.005),angle:-Math.PI/2,power:3.8,vertical:0,side:0},
  {id:'jaw',name:'Тот же удар к губке средней лузы',layout:intoMiddle(.010),angle:-Math.PI/2,power:3.8,vertical:0,side:0},
  {id:'jaw-stop',name:'Та же цель, больший уход к губке',layout:intoMiddle(.035),angle:-Math.PI/2,power:3.8,vertical:0,side:0},
  {id:'break',name:'Лобовой разбой соприкасающейся пирамиды',layout:'pyramid',angle:0,power:4,vertical:0,side:0}
];

const meter=(v,d=6)=>Number.isFinite(v)?Number(v.toFixed(d)):null;
const vector=v=>v?.map(x=>meter(x))??null;
const signedAngle=(x,y,nx,ny)=>Math.atan2(x*(-ny)+y*nx,Math.abs(x*nx+y*ny))*180/Math.PI;
const eventSummary=e=>e?{
  tS:meter(e.time),ids:e.ids,pointM:vector([e.x,e.y]),
  speedBeforeMps:meter(e.speedBefore),speedAfterMps:meter(e.speedAfter),normalImpactMps:meter(e.impact)
}:null;

function plate(name){
  assert.ok(Object.hasOwn(BALL_SETS,name),'Не найден профиль: '+name);
  const c=makeWorld([],equipmentPhysics({ballSet:name})).c;
  assert.ok(c.radius>0&&c.mass>0,'Нужны положительные SI-радиус и масса');
  return c;
}
function caseReport(test,params,dims,matchedSpeed){
  const packed=test.layout==='pyramid';
  const layout=packed?pyramidLayout(rackIds,dims):test.layout;
  const w=makeWorld(layout,params);
  const cue=w.balls.find(b=>b.id==='cue');
  const centres=Object.fromEntries(layout.map(b=>[b.id,[b.x,b.y]]));
  const geometric=firstAimContact(centres,'cue',test.angle,w.c.radius);
  const inputSpeedMps=matchedSpeed?speedForPower(test.power):null;
  const speed=matchedSpeed
    ?strikeAtSpeed(w,'cue',test.angle,inputSpeedMps,test.vertical,test.side)
    :strike(w,'cue',test.angle,test.power,test.vertical,test.side);
  const launch={
    speedMps:meter(speed),
    momentumKgMps:meter(cue.mass*Math.hypot(cue.vx,cue.vy)),
    energyJ:meter(ballEnergy(cue,w.c)),
    sideSpinRpm:meter(cue.wz/w.c.radius*60/(2*Math.PI),3)
  };
  let transitions=0,previousRolling=false,firstRollingTimeS=null,firstRollingDistanceM=null;
  // This is a reporting tolerance, not a simulator parameter.
  const rollThreshold=1e-5;
  for(let n=0;w.running&&n<1e6;n++){
    step(w);
    const rolling=!cue.potted&&Math.hypot(cue.vx,cue.vy)>.01&&slipState(cue)<=rollThreshold;
    if(rolling&&!previousRolling){
      transitions++;
      if(firstRollingTimeS===null){
        firstRollingTimeS=meter(w.time);firstRollingDistanceM=meter(cue.distance);
      }
    }
    previousRolling=rolling;
    assert.ok(w.balls.every(b=>[b.x,b.y,b.vx,b.vy,b.rx,b.ry,b.wz,b.distance].every(Number.isFinite)),
      `Нефинитное состояние: ${test.id} при ${w.time} с`);
  }
  assert.ok(!w.running,`Расчёт не завершился: ${test.id}`);
  const contacts=w.events.filter(e=>e.kind==='ball');
  const rail=w.events.find(e=>e.kind==='rail');
  const jaws=w.events.filter(e=>e.kind==='jaw');
  const firstContact=contacts[0],object=firstContact?.ids.find(k=>k!=='cue');
  const before=rail?.before?.[rail.ids[0]],after=rail?.after?.[rail.ids[0]];
  return {
    id:test.id,name:test.name,
    input:{placement:packed?'profile-sized packed rack':'fixed centres',centresM:centres,power:test.power,
      headingRad:test.angle,verticalFraction:test.vertical,sideFraction:test.side,inputSpeedMps},
    launch, geometricContact:geometric?{target:geometric.id,ghostM:vector(geometric.ghost),overlap:meter(geometric.overlap)}:null,
    rolling:{transitionCount:transitions,firstTimeS:firstRollingTimeS,firstDistanceM:firstRollingDistanceM},
    timeS:meter(w.time),termination:w.termination,
    cueTravelM:meter(cue.distance),cueFinalM:vector([cue.x,cue.y]),
    cueDisplacementAlongShotM:meter((cue.x-centres.cue[0])*Math.cos(test.angle)+(cue.y-centres.cue[1])*Math.sin(test.angle)),
    movedObjectBalls:w.balls.filter(b=>b.id!=='cue'&&b.distance>.01).length,
    solverBallContacts:w.contacts,loggedBallContacts:contacts.length,solverCushionAndJawContacts:w.rails,loggedJawContacts:jaws.length,
    firstBallContact:firstContact?{
      ...eventSummary(firstContact),target:object??null,
      cueSpeedBeforeMps:meter(Math.hypot(firstContact.before?.cue?.vx,firstContact.before?.cue?.vy)),
      targetSpeedAfterMps:meter(Math.hypot(firstContact.after?.[object]?.vx,firstContact.after?.[object]?.vy))
    }:null,
    firstRail:rail?{...eventSummary(rail),inAngleDeg:meter(rail.inAngle,3),outAngleDeg:meter(rail.outAngle,3),
      signedInAngleDeg:before?meter(signedAngle(before.vx,before.vy,rail.nx,rail.ny),3):null,
      signedOutAngleDeg:after?meter(signedAngle(after.vx,after.vy,rail.nx,rail.ny),3):null}:null,
    potted:pocketEntryPredictions(w.events).map(p=>{
      const e=w.events.find(e=>e.kind==='pocket'&&e.ids[0]===p.id);
      return {...p,entrySpeedMps:meter(e?.entrySpeed),captureDepthM:meter(e?.captureDepth)};
    }),
    finalBalls:w.balls.map(b=>({id:b.id,pointM:vector([b.x,b.y]),travelM:meter(b.distance),potted:b.potted}))
  };
}

function reportProfile(key,matchedSpeed){
  const dims=plate(key),params=equipmentPhysics({ballSet:key});
  return {
    key,diameterMm:meter(dims.radius*2000),massG:meter(dims.mass*1000),
    inertiaKgM2:meter(2/5*dims.mass*dims.radius**2,10),
    model:Object.fromEntries(['slide','roll','restitution','ballFriction','railRestitution','railFriction',
      'jawRestitution','jawFriction','railSpinAngle','railSpinCurve','corner','middle','jawDepth','jawFlare','speedScale']
      .map(k=>[k,dims[k]])),
    cases:cases.map(test=>caseReport(test,params,dims,matchedSpeed))
  };
}

const {values}=parseArgs({options:{json:{type:'string'},markdown:{type:'string'},'check-deterministic':{type:'boolean'},'matched-speed':{type:'boolean'}}});
const matchedSpeed=!!values['matched-speed'];
const a=reportProfile(DEFAULT_BALL_SET,matchedSpeed),b=reportProfile('premier-68',matchedSpeed);
assert.notEqual(a.key,b.key,'Нужны два разных профиля');
assert.ok(a.diameterMm!==b.diameterMm&&a.massG!==b.massG,'Диаметры и массы комплектов должны отличаться');
for(const [i,s] of a.cases.entries()){
  const t=b.cases[i];
  assert.deepEqual([s.input.power,s.input.headingRad,s.input.verticalFraction,s.input.sideFraction],
    [t.input.power,t.input.headingRad,t.input.verticalFraction,t.input.sideFraction]);
  if(s.id!=='break')assert.deepEqual(s.input.centresM,t.input.centresM);
  const controlled=matchedSpeed?'speedMps':'momentumKgMps';
  assert.ok(Math.abs(s.launch[controlled]-t.launch[controlled])<=1e-6,
    `У пары ${s.id} разошлась контрольная величина ${controlled}`);
}
if(values['check-deterministic']){
  assert.deepEqual(a,reportProfile(a.key,matchedSpeed));
  assert.deepEqual(b,reportProfile(b.key,matchedSpeed));
}
const report={schemaVersion:1,comparison:matchedSpeed?'matched-launch-speed':'matched-power',profiles:[a,b]};
const fmt=(x,d=3)=>Number.isFinite(x)?x.toFixed(d):'—';
const pair=(x,y,d)=>`${fmt(x,d)} / ${fmt(y,d)}`;
const row=(s,t)=>`| ${s.name} | ${pair(s.launch.speedMps,t.launch.speedMps)} | ${pair(s.cueTravelM,t.cueTravelM)} | ${pair(s.firstRail?.outAngleDeg,t.firstRail?.outAngleDeg,2)} | ${s.solverBallContacts} / ${t.solverBallContacts} | ${s.loggedJawContacts} / ${t.loggedJawContacts} | ${[s,t].map(c=>c.potted.map(p=>`${p.id}→${p.pocket} (${p.entry==='jaw'?'губка':'чисто'}${p.iron?', стенка':''})`).join(', ')||'—').join(' / ')} |`;
const markdown=[
  '# OnBill: сравнение комплектов шаров','',
  `Пара значений в каждой ячейке: **${a.diameterMm} мм / ${b.diameterMm} мм**. Масса: ${a.massG} г / ${b.massG} г.`,
  matchedSpeed?'Контроль: одинаковая начальная скорость; импульс вычисляется отдельно для каждого комплекта.'
    :'Одинаковая сила на шкале. Стартовые скорости могут различаться: шкала задаёт импульс.',
  `Момент инерции: ${a.inertiaKgM2} / ${b.inertiaKgM2} кг·м². Углы отскока указаны от нормали.`,'',
  '| Удар | Старт, м/с | Путь битка, м | Первый угол отскока, ° | Соударения | Контакты с губками | Забитие |',
  '|---|---:|---:|---:|---:|---:|---|',
  ...a.cases.map((s,i)=>row(s,b.cases[i])),'',
  'Кроме разбоя центры заданы в одних и тех же координатах. Для разбоя размеры сетки изменены только ради плотного контакта шаров. Направление кия и относительное положение точки удара одинаковы. Это проверка симуляции, не доказательство реальных характеристик материалов.'
].join('\n')+'\n';
if(values.json)writeFileSync(values.json,JSON.stringify(report,null,2)+'\n');
if(values.markdown)writeFileSync(values.markdown,markdown);
process.stdout.write(markdown);
