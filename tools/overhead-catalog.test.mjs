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
