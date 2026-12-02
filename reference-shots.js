// Fixed independent test criteria; never derive expected values from the current result.
import {MODEL,makeWorld,strike,step,cutAim,pyramidLayout,pocketGeometry,ballEnergy,angleBetween} from './physics-russian.js?v=068';
export const REFERENCE_PROFILE=Object.freeze({rubberCompression:.002,railCueAssist:true,squirtDegrees:1.8,swerveElevation:3.2,cueElevation:0});
const ball=(id,x,y)=>({id,x,y}),pair=[ball('cue',1.45,.875),ball('one',1.65,.875)],deg=x=>x*Math.PI/180,cut=f=>cutAim([1.45,.875],[1.65,.875],MODEL.radius,1-f).angle,keys=['cue','one','two',...Array.from({length:13},(_,i)=>'ball'+(i+3))];
const ideal={slide:0,roll:0,ballFriction:0,restitution:1,squirtDegrees:0,spinDecay:0};
const pot=(id)=>{const p=pocketGeometry().find(x=>x.id===id);return [ball('cue',p.x-p.nx*.38,p.y-p.ny*.38)];};
const potAngle=id=>{const p=pocketGeometry().find(x=>x.id===id);return Math.atan2(p.ny,p.nx);};
const spec=(id,title,group,layout,angle,power,vertical,side,criteria,extra={})=>({id,title,group,layout,angle,power,vertical,side,criteria,params:{...REFERENCE_PROFILE,...extra.params},...extra,params:{...REFERENCE_PROFILE,...extra.params}});
export const REFERENCE_SHOTS=[
spec('R01','Прямой прокат 0,5','Сукно',[ball('cue',.2,.875)],0,.5,0,0,'Путь 1,716 м ± 2 см; остановка; без контактов.'),
spec('R02','Прямой прокат 1,0','Сукно',[ball('cue',MODEL.radius+1e-6,.875)],0,1,0,0,'Путь 3,432 м ± 2 см; остановка.'),
spec('C01','Лобовое соударение · идеальное','Соударения',pair,0,1,0,0,'Равные массы: биток останавливается, второй шар получает скорость; энергия сохраняется.',{params:ideal,until:'contact',ideal:true}),
spec('C02','Клапштос · 50% · идеальное','Соударения',pair,cut(.5),1,0,0,'Угол между скоростями 90° ± 0,1°; энергия сохраняется.',{params:ideal,until:'contact',ideal:true}),
spec('C03','Резка 25%','Соударения',pair,cut(.25),1.5,0,0,'Первый контакт с прицельным шаром; энергия соударения не возрастает.'),
spec('C04','Резка 75%','Соударения',pair,cut(.75),1.5,0,0,'Первый контакт с прицельным шаром; энергия соударения не возрастает.'),
spec('S01','Накат · полшара','Вращение',pair,cut(.5),2,.4,0,'Измерение фактического угла выхода и пути; натурного допуска пока нет.',{observational:true}),
spec('S02','Оттяжка · 80%','Вращение',pair,cut(.8),2.5,-.6,0,'Измерение движения и вращения после контакта; требуется натурная проверка.',{observational:true}),
spec('S03','Глубокая оттяжка · свояк','Вращение',[ball('cue',2.365,1.56),ball('one',1.77,1.365),ball('two',.76,.85)],cutAim([2.365,1.56],[1.77,1.365],MODEL.radius,-.31).angle,3.45,-.6,.25,'Тренерская расстановка: измерить результат, не считать попадание доказанным эталоном.',{observational:true,params:{squirtDegrees:0}}),
spec('B01','Борт · перпендикулярно','Борта',[ball('cue',1,.4)],-Math.PI/2,2,0,0,'Отношение скоростей 0,82 ± 0,01; угол отражения около 0°.'),
spec('B02','Борт · вход 30°','Борта',[ball('cue',1,.4)],-Math.PI/2+deg(30),2,0,0,'Отскок без ускорения; конечный угол измеряется.'),
spec('B03','Борт · вход 60°','Борта',[ball('cue',1,.4)],-Math.PI/2+deg(60),2,0,0,'Отскок без ускорения; конечный угол измеряется.'),
spec('B04','Борт · левый винт','Борта',[ball('cue',1.2,.4)],-Math.PI/2,2.5,0,-.5,'Измерить выход и вращение; скорость не растёт.',{params:{squirtDegrees:0}}),
spec('B05','Борт · правый винт','Борта',[ball('cue',1.2,.4)],-Math.PI/2,2.5,0,.5,'Зеркальный результат B04; скорость не растёт.',{params:{squirtDegrees:0}}),
spec('B06','Борт · сильный косой','Борта',[ball('cue',1,.35)],-Math.PI/2+deg(50),3.5,.35,.3,'Сжатие ≤ 2 мм; отскок без ускорения.'),
...['TM','BM','TL','TR','BL','BR'].map((id,i)=>spec('P0'+(i+1),'Прямой вход · '+({TM:'верхняя средняя',BM:'нижняя средняя',TL:'верхняя левая',TR:'верхняя правая',BL:'нижняя левая',BR:'нижняя правая'}[id]),'Лузы',pot(id),potAngle(id),1.5,0,0,'Биток попадает именно в заданную лузу; без прохождения через борт.',{pocket:id})),
spec('P07','Средняя · смещение 40 мм','Лузы',[ball('cue',1.79,.38)],-Math.PI/2,2,0,0,'Пограничный вход: зафиксировать контакт с губкой и результат, не подгонять попадание.',{observational:true}),
spec('P08','Средняя · винт и скорость','Лузы',[ball('cue',1.76,.38)],-Math.PI/2,3,0,.5,'Измерить губки, вход и скорость; натурного допуска пока нет.',{observational:true}),
spec('M01','Разбой · 16 шаров','Много шаров',pyramidLayout(keys),0,3.5,0,0,'Нет NaN; нет перекрытий после остановки; энергия не возрастает; есть контакты.')
];
export function runReference(id){const s=REFERENCE_SHOTS.find(x=>x.id===id);if(!s)throw Error('Неизвестный эталон');const w=makeWorld(s.layout,{...s.params,recordTrails:false});const launch=strike(w,'cue',s.angle,s.power,s.vertical,s.side),energy=()=>w.balls.reduce((n,b)=>n+ballEnergy(b,w.c),0);let previous=energy(),initialEnergy=previous,maxRise=0,finite=true,iterations=0;
while(w.running&&iterations++<26000){step(w);const e=energy();maxRise=Math.max(maxRise,e-previous);previous=e;if(!Number.isFinite(e)||w.balls.some(b=>!Number.isFinite(b.x)||!Number.isFinite(b.y))){finite=false;break;}if(s.until==='contact'&&w.contacts)break;}
const first=w.events.find(e=>e.kind==='ball'),rail=w.events.find(e=>e.kind==='rail'||e.kind==='jaw'),pocket=w.events.find(e=>e.kind==='pocket'),cue=w.balls[0],other=w.balls.filter(b=>!b.potted);let penetration=0;for(let i=0;i<other.length;i++)for(let j=i+1;j<other.length;j++)penetration=Math.max(penetration,2*w.c.radius-Math.hypot(other[i].x-other[j].x,other[i].y-other[j].y));
const sep=first&&angleBetween([first.after.cue.vx,first.after.cue.vy],[first.after.one.vx,first.after.one.vy]),ratio=rail?rail.speedAfter/rail.speedBefore:null,checks=[];const check=(label,actual,expected,pass,unit='')=>checks.push({label,actual,expected,pass,unit});
check('Численная устойчивость',finite?'да':'нет','да',finite);
check('Макс. прирост энергии за шаг',maxRise,'≤ 0,00001 Дж',maxRise<=1e-5,'Дж');
if(!s.until){check('Остановка',w.termination??'не завершён','rest',w.termination==='rest');check('Перекрытие шаров',penetration*1000,'≤ 0,1 мм',penetration<=.0001,'мм');}
if(s.id==='R01'||s.id==='R02'){const d=s.id==='R01'?1.716:3.432;check('Дистанция битка',cue.distance,d.toFixed(3)+' ± 0,020 м',Math.abs(cue.distance-d)<=.02,'м');if(s.id==='R01')check('Контакты',w.contacts+w.rails,'0',w.contacts+w.rails===0);}
if(s.id.startsWith('C')){check('Первый контакт',first?.ids.join(' / ')??'нет','cue / one',!!first&&first.ids.includes('cue')&&first.ids.includes('one'));if(first){const er=first.energyAfter/first.energyBefore;check('Энергия при соударении',er,s.ideal?'1 ± 0,00001':'≤ 1',s.ideal?Math.abs(er-1)<1e-5:er<=1+1e-8);if(s.id==='C01'){const a=first.after.cue,b=first.after.one,v=first.before.cue;check('Остаточная скорость битка',Math.hypot(a.vx,a.vy),'≤ 0,00001 м/с',Math.hypot(a.vx,a.vy)<1e-5,'м/с');check('Передача скорости',Math.hypot(b.vx,b.vy)/Math.hypot(v.vx,v.vy),'1 ± 0,00001',Math.abs(Math.hypot(b.vx,b.vy)/Math.hypot(v.vx,v.vy)-1)<1e-5);}if(s.id==='C02')check('Разлёт шаров',sep,'90 ± 0,1°',Math.abs(sep-90)<.1,'°');}}
if(s.id.startsWith('B')){check('Первый контакт с резиной',rail?.kind??'нет','rail',rail?.kind==='rail');if(rail){check('Скорость после / до',ratio,s.id==='B01'?'0,82 ± 0,01':'≤ 1',s.id==='B01'?Math.abs(ratio-.82)<=.01:ratio<=1+1e-8);check('Сжатие',rail.compression*1000,'0–2 мм',rail.compression>=0&&rail.compression<=.002+1e-9,'мм');if(s.id==='B01')check('Угол от нормали',rail.outAngle,'≤ 0,1°',rail.outAngle<=.1,'°');}}
if(s.pocket)check('Луза',pocket?.pocket??'нет',s.pocket,pocket?.pocket===s.pocket);
if(s.id==='M01')check('Количество контактов',w.contacts,'≥ 15',w.contacts>=15);
const metrics={launch,time:w.time,distance:cue.distance,contacts:w.contacts,rails:w.events.filter(e=>e.kind==='rail').length,jaws:w.events.filter(e=>e.kind==='jaw').length,pots:w.potted.length,firstPocket:pocket?.pocket??null,exitAngle:sep??null,railIn:rail?.inAngle??null,railOut:rail?.outAngle??null,railRatio:ratio,railSpin:rail?.sideAfter??null,railTangent:rail?.tangentAfter??null,initialEnergy,maxRise,positions:w.balls.map(b=>({id:b.id,x:b.x,y:b.y,potted:b.potted}))};
return {id:s.id,title:s.title,group:s.group,status:checks.some(c=>!c.pass)?'fail':s.observational?'measure':'pass',checks,metrics};}
export function runReferenceSuite(ids=REFERENCE_SHOTS.map(s=>s.id)){const results=ids.map(runReference),a=results.find(r=>r.id==='B04'),b=results.find(r=>r.id==='B05');if(a&&b){const d=Math.abs(a.metrics.railTangent+b.metrics.railTangent),pass=Number.isFinite(d)&&a.metrics.railTangent!==null&&b.metrics.railTangent!==null&&d<1e-6;for(const q of [a,b]){q.checks.push({label:'Зеркальность винтов B04/B05',actual:d,expected:'≤ 0,000001 м/с',pass,unit:'м/с'});if(!pass)q.status='fail';}}return results;}
