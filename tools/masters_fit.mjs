// Recompute a discrete spin suggestion against visible centre points: not a cue-tip measurement.
import {readFileSync,writeFileSync} from 'node:fs';
import {suggestMasterSpin} from '../masters-engine.js';

const order=['corner-in-off','fast-corner-object','match-104','early-rails-24','match-31',
  'match-101','match-57','early-rails-23','match-87','middle-object'];
const [out,...inputs]=process.argv.slice(2);
if(!out)throw Error('Usage: node tools/masters_fit.mjs OUTPUT.json [FIXTURES_A.json FIXTURES_B.json]');
const read=name=>JSON.parse(readFileSync(name,'utf8'));
const all=inputs.length?inputs.flatMap(read):read(out).shots;
const ids=new Map(all.map(s=>[s.id,s]));
if(all.length!==order.length||ids.size!==all.length||order.some(id=>!ids.has(id)))throw Error('Нужны 10 разных эпизодов');
const shots=order.map(id=>{
  const s=ids.get(id);
  return {...s,recommendedSpin:suggestMasterSpin(s)};
});
writeFileSync(out,JSON.stringify({
  match:'Никита Володин — Диана Миронова, свободная пирамида, 3-й этап Лиги чемпионов',
  sourceUrl:'https://rutube.ru/video/52788c288d92851f758bcaa1c45937cd/',
  clock:'Метки глав по официальному плееру Rutube. Начало отрезка модели может быть позже.',
  selection:'Десять разных по характеру, визуально выразительных и достаточно читаемых эпизодов. Не официальный рейтинг.',
  shots
},null,2)+'\n');
