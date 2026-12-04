import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {buildOverheadCatalog} from '../overhead-views.js';
import {mastersCatalogRoute,mastersCatalogSection} from '../masters-ui.js';

const get=name=>JSON.parse(readFileSync(new URL('../docs/match-analysis/'+name,import.meta.url),'utf8'));
const indexedVolodin=get('shot-catalog-100.json'),indexedZverev=get('zverev-volodin-overhead-105.json');
test('indexes separate confirmed and partial; exclude replays and continuation candidates',()=>{
 const [vm,zv]=buildOverheadCatalog({indexedVolodin,indexedZverev});
 assert.deepEqual([vm.rows.length,vm.rows.filter(r=>r.partial).length],[61,3]);
 assert.deepEqual([zv.rows.length,zv.rows.filter(r=>r.partial).length],[15,7]);
 assert.ok([...vm.rows,...zv.rows].every(r=>!r.route));
});
test('new independently identified match has no inherited stream and opens under overhead',()=>{
 const shot={id:'test-track',match:'Володин — Гранкин',catalogSection:'overhead',chapterS:4233.5,overheadEndS:4236,title:'Удар с двух бортов',track:{cue:[[0,0],[1,2]]}};
 const [group]=buildOverheadCatalog({shots:[shot]});
 assert.equal(group.match,'Володин — Гранкин');
 assert.equal(group.source,null);
 assert.equal(group.rows[0].to,4236);
 assert.deepEqual(mastersCatalogRoute(group.rows[0].route),{section:'overhead',id:'test-track'});
 assert.equal(mastersCatalogSection(shot),'overhead');
 assert.equal(mastersCatalogSection({catalogSection:'masters'}),'masters');
 assert.equal(mastersCatalogSection({}),'reference');
 assert.equal(mastersCatalogRoute('#master-references').section,'reference');
});

test('card uses transferable centres only and distinguishes launch from a mid-action fragment',()=>{
 const cue={id:'cue',x:1,y:.3},one={id:'one',x:2,y:1};
 const shot={id:'shot',catalogSection:'overhead',chapterS:1,balls:[cue,one],striker:'cue',sampleKind:'segment'};
 const getFirst=s=>buildOverheadCatalog({shots:[s]})[0].rows[0];
 assert.equal(getFirst(shot).position.kind,'segment');
 assert.deepEqual(getFirst(shot).position.balls,[cue,one]);
 assert.equal(getFirst(shot).route,null); // A position does not require a recorded trajectory.
 const measured={...shot,sampleKind:'launch'};
 assert.equal(getFirst(measured).position.kind,'launch');
 const transferable={...shot,transferStart:{balls:[cue],striker:'cue',sampleKind:'position',label:'До соударения'}};
 assert.deepEqual(getFirst(transferable).position.balls,[cue]);
 assert.equal(getFirst(transferable).position.label,'До соударения');
 assert.equal(getFirst(transferable).transferShot,transferable);
 assert.equal(getFirst({...shot,balls:[cue,{...one,x:99}]}).position,null);
 assert.equal(getFirst({...shot,striker:'missing'}).transferShot,null);
 assert.equal(getFirst({...shot,balls:[cue,{...cue,x:2}]}).position,null);
});

test('photo assets require explicit attribution and a safe local static path',()=>{
 const shot={id:'shot',catalogSection:'overhead',chapterS:1};
 const getPhoto=(src,credit='По разрешению автора')=>buildOverheadCatalog({shots:[{
  ...shot,overheadPhoto:{src,caption:'Кадр перед ударом',credit}
 }]})[0].rows[0].approvedPhoto;
 assert.equal(getPhoto('https://rutube.ru/video/example'),null);
 assert.equal(getPhoto('./assets/overhead/../file.png'),null);
 assert.equal(getPhoto('./assets/overhead/round/f01.webp',''),null);
 assert.deepEqual(getPhoto('./assets/overhead/round/f01.webp'),{
  url:'./assets/overhead/round/f01.webp',caption:'Кадр перед ударом',credit:'По разрешению автора'
 });
});
