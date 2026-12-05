import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareSearch,searchSite,readDeepLink,deepLink,searchExcerpt} from '../site-search-index.js';
const lab=(id)=>deepLink('lab','control',id);
test('works across categories, handles Cyrillic words and ё or hyphen spelling',()=>{
 const rows=prepareSearch([
  {title:'Клапштос с подкатом',section:'Упражнения',href:'./#exercises',body:'Остановка в лузы'},
  {title:'Пробитые борты',section:'Настройки',href:lab('labCushionPreset'),keywords:'тяжёлые упругость'},
  {title:'Риск удара · Монте-Карло',section:'Симулятор',href:'./#risk'},
  {title:'0.79 · Реальный режим · Монте-Карло',section:'История версий',href:'./#history'}
 ]);
 assert.equal(searchSite(rows,'клап-штос подкатом')[0].title,'Клапштос с подкатом');
 assert.equal(searchSite(rows,'тяжелые упругость борта')[0].href,lab('labCushionPreset'));
 assert.equal(searchSite(rows,'монте карло')[0].href,'./#risk');
 assert.equal(searchSite(rows,'0.79').length,1);
 assert.equal(searchSite(rows,'неизвестный термин').length,0);
});
test('round-trips long encoded setting names, rejects malformed or unrelated fragments',()=>{
 const id='setting:настройки-имитация-движения-битка-на-виде-сбоку-угол-киевый';
 assert.deepEqual(readDeepLink(lab(id).slice(2)),{route:'lab',kind:'control',id});
 assert.equal(readDeepLink('#find/lab/control/%D0%'),null);
 assert.equal(readDeepLink('#find/other/control/x'),null);
});
test('excerpt surfaces the match in body',()=>{
 const body='Начало текста. '.repeat(30)+'Настройки режима появляются справа. '.repeat(3);
 assert.match(searchExcerpt(body,'настройки'),/Настройки/);
});
