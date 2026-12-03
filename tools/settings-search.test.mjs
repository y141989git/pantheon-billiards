import assert from 'node:assert/strict';
import test from 'node:test';
import {findSettings} from '../settings-search.js';
const settings=[
 {title:'Режим игры',section:'Настройки',keywords:'идеальная реалистичная'},
 {title:'Скоростной режим',section:'Режим игры',keywords:'раскат шаров'},
 {title:'Цвет ламп',section:'Оформление',keywords:'белый тёплый жёлтый'},
 {title:'Цвет сукна',section:'Оформление',keywords:'горчичная ткань'}
];
test('matches multiple fragments in any order and treats е and ё equally',()=>{
 assert.equal(findSettings(settings,'режим скор')[0],settings[1]);
 assert.equal(findSettings(settings,'желт оформл')[0],settings[2]);
 assert.equal(findSettings(settings,'горч цвет')[0],settings[3]);
 assert.deepEqual(findSettings(settings,'серия невозможных слов'),[]);
 assert.deepEqual(findSettings(settings,' '),[]);
});
test('ranks setting names ahead of matches in group headings',()=>{
 assert.deepEqual(findSettings(settings,'игры',1),[settings[0]]);
});
