import {readFileSync} from 'node:fs';
import {makeWorld,step,strikeAtSpeed} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';

// Compare averages over the same clock windows. This is a research check,
// not part of the frozen acceptance suite or a claim about starting spin.
const data=JSON.parse(readFileSync(new URL('../docs/match-analysis/reference-observations/volodin-grankin-7013-rails.json',import.meta.url),'utf8'));
const [x0,y0,x1,y1]=data.fieldPx,[width,height]=data.tableM;
const toMetres=([t,x,y])=>[t,(x-x0)*width/(x1-x0),(y-y0)*height/(y1-y0)];
function fit(rows) {
 const average=rows.reduce((a,r)=>a+r[0],0)/rows.length;
 const denominator=rows.reduce((a,r)=>a+(r[0]-average)**2,0);
 const [vx,vy]=[1,2].map(i=>rows.reduce((a,r)=>a+(r[0]-average)*r[i],0)/denominator);
 return {vx,vy,speed:Math.hypot(vx,vy),long:Math.atan2(Math.abs(vx),Math.abs(vy))*180/Math.PI,short:Math.atan2(Math.abs(vy),Math.abs(vx))*180/Math.PI};
}
const windows=Object.fromEntries(data.windows.map(w=>[w.id,w.centersPx.map(toMetres)]));
const [anchor,x,y]=windows.preLong[0];
const approach=fit(windows.preLong);
function model(side){
 const w=makeWorld([{id:'white',x,y}],{...equipmentPhysics(),squirtDegrees:0});
 const b=w.balls[0];
 strikeAtSpeed(w,b.id,Math.atan2(approach.vy,approach.vx),approach.speed,.4,side);
 const history=[[0,x,y]];
 while(w.running&&w.time<1.6){step(w);history.push([w.time,b.x,b.y]);}
 const rails=w.events.filter(e=>e.kind==='rail');
 if(rails.length<2||rails[0].y<1.70||rails[1].x>.06)return null;
 const point=t=>history[Math.max(0,Math.min(history.length-1,Math.round(t/w.c.dt)))];
 const preLong=fit(windows.preLong.map(([t])=>point(t-anchor)));
 const postLong=fit(windows.postLong.map(([t])=>point(rails[0].time+t-data.railTimes[0])));
 const postShort=fit(windows.postShort.map(([t])=>point(rails[1].time+t-data.railTimes[1])));
 return {side,preLong,postLong,postShort,times:rails.slice(0,2).map(e=>e.time)};
}
const observed=Object.fromEntries(Object.entries(windows).map(([k,v])=>[k,fit(v)]));
const hypotheses=[0,.27,-.50].map(model);
if(hypotheses.some(x=>!x))throw Error('Control no longer produces long → short cushion');
if(process.argv.includes('--json')){
 console.log(JSON.stringify({observed,hypotheses},null,2));
}else{
 console.log(data.match+' • '+data.segment);
 console.log('Окно / гипотеза      До длинного    После длинного    После короткого');
 const cell=(p,k)=>p.speed.toFixed(2)+' м/с · '+p[k].toFixed(1)+'°';
 for(const [name,values] of [['Видео',observed],...hypotheses.map(h=>['Модель '+h.side,h])]){
  console.log(name.padEnd(21)+[cell(values.preLong,'long'),cell(values.postLong,'long'),cell(values.postShort,'short')].join('  |  '));
 }
 console.log('Углы от нормали. Пробное вращение модели не измерено в матче.');
}
