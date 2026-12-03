import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mastersCatalogRoute,mastersCatalogSection} from '../masters-ui.js';
const read=name=>JSON.parse(readFileSync(new URL('../docs/match-analysis/'+name,import.meta.url),'utf8'));
const sources=['masters-shots-101.json','masters-zverev-volodin-102.json','masters-grankin-averyanov-104.json'].map(read);
const all=sources.flatMap(source=>source.shots);

test('только подтверждённые забития попадают в подборку мастеров',()=>{
 const masters=all.filter(s=>mastersCatalogSection(s)==='masters');
 assert.deepEqual(masters.map(s=>s.id),['corner-in-off','fast-corner-object','match-104','match-101','match-87','middle-object']);
 assert.equal(mastersCatalogSection({}),'reference');
 for(const {match,sourceUrl,shots} of sources)for(const shot of shots){
  assert.ok(shot.match??match);
  assert.ok(Number.isFinite(shot.chapterS));
  assert.match(shot.sourceUrl??sourceUrl,/^https:\/\/rutube\.ru\/video\/[a-f0-9]{32}\/$/);
  assert.ok(shot.observedOutcome);
 }
});

test('номера карточек и ссылки стабильны, регрессия использует полный исходный набор',()=>{
 const frozen=read('accuracy/reference-v1.json').results;
 const evidence=new Set(read('accuracy/evidence-v1.json').shots.map(s=>s.id));
 assert.equal(all[12].id,'ga-normal-cushion');
 assert.equal(mastersCatalogSection(all[12]),'reference');
 assert.equal(new Set(all.map(s=>s.id)).size,all.length);
 assert.equal(new Set(all.map(s=>s.benchmarkId)).size,all.length);
 for(const shot of all){
  assert.ok(evidence.has(shot.benchmarkId));
  assert.ok(Object.hasOwn(frozen,shot.benchmarkId));
  const section=mastersCatalogSection(shot);
  const prefix=section==='masters'?'#masters':'#master-references';
  assert.deepEqual(mastersCatalogRoute(prefix+'/'+shot.id),{section,id:shot.id});
 }
 assert.deepEqual(mastersCatalogRoute('#masters'),{section:'masters',id:null});
 assert.deepEqual(mastersCatalogRoute('#master-references'),{section:'reference',id:null});
});
