import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,cpSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {readFixture,evaluate,compare,markdown} from './physics-benchmark.mjs';

const fixtureUrl=new URL('../docs/match-analysis/accuracy/',import.meta.url);
const {evidence,digest}=readFixture();
const frozen=JSON.parse(readFileSync(new URL('reference-v1.json',fixtureUrl),'utf8'));
const baseline=frozen.results;
test('frozen evidence integrity, roster and honest match grouping',()=>{
 assert.equal(frozen.evidenceSha256,digest);
 assert.equal(evidence.shots.length,13);
 assert.equal(Object.keys(evidence.matches).length,3);
 assert.deepEqual(Object.keys(baseline),evidence.shots.map(s=>s.id));
 assert.equal(evidence.shots.flatMap(s=>Object.values(s.track)).flat().length,829);
 const r=compare(evidence,baseline,structuredClone(baseline));
 assert.equal(r.groups.holdout.shots,0);
 assert.equal(r.groups.development.shots,10);
 assert.equal(r.groups['cross-match-exploratory'].shots,3);
 assert.ok(r.passed);
});
test('new missing samples cannot improve paired score or escape coverage gate',()=>{
 const candidate=structuredClone(baseline),id='zv-short-cushion';
 candidate[id].tracks.cue[20]=null;
 const r=compare(evidence,baseline,candidate),s=r.shots.find(x=>x.id===id);
 assert.equal(s.paired,s.eligible-1);
 assert.equal(s.referenceRmsM,s.candidateRmsM);
 assert.deepEqual(s.tracks[0].missingCandidate.map(p=>p.index),[20]);
 assert.ok(r.regressions.some(x=>x.shot===id&&x.metric==='coverage'));
 assert.equal(r.passed,false);
});
test('one ball or one frame deteriorating is not hidden by improvements on other balls',()=>{
 const candidate=structuredClone(baseline),id='zv-five-cushions';
 candidate[id].tracks.cue=candidate[id].tracks.cue.map(()=>0);
 candidate[id].tracks.target[1]+=.15;
 const r=compare(evidence,baseline,candidate),s=r.shots.find(x=>x.id===id);
 assert.ok(s.candidateRmsM<s.referenceRmsM);
 assert.ok(r.regressions.some(x=>x.shot===id&&x.scope==='target'&&x.metric==='point-error'));
 assert.equal(r.passed,false);
});
test('matched speed error and loss and a worse verified outcome block a release',()=>{
 const candidate=structuredClone(baseline),id='ga-normal-cushion';
 candidate[id].speeds['before-rail'].model+=.9;
 candidate[id].speeds['after-rail'].model=null;
 candidate[id].outcomes.rails={pass:false,state:'0',distance:1};
 const r=compare(evidence,baseline,candidate);
 assert.deepEqual(new Set(r.regressions.map(x=>x.metric)),new Set(['speed-error','speed-coverage','outcome']));
 assert.equal(r.passed,false);
});
test('known approach failures are not counted as agreeing pocket outcomes',()=>{
 const now=evaluate(evidence),reject=now['match-57'].outcomes['right-lip-reject'];
 assert.ok(!baseline['match-57'].outcomes['right-lip-reject'].pass);
 assert.ok(!baseline['match-31'].outcomes.pot.pass);
 // Future models can pass without rewriting the numerical baseline.
 if(reject.pass)assert.match(reject.state,/вышел на сукно/);
 else assert.match(reject.state,/створа|выход|Падение/);
 const m=markdown(compare(evidence,baseline,now));
 assert.match(m,/Закрытая независимая выборка/);
 assert.match(m,/не означает, что весь матч воспроизводится|Найдены регрессии/);
});
test('changed evidence is rejected instead of quietly dropping benchmark points',()=>{
 const path=mkdtempSync(join(tmpdir(),'pba-evidence-'));
 cpSync(fixtureUrl,path,{recursive:true});
 const f=join(path,'evidence-v1.json');
 const o=JSON.parse(readFileSync(f,'utf8'));o.shots[0].track.cue.pop();
 writeFileSync(f,JSON.stringify(o));
 const r=spawnSync(process.execPath,[new URL('./physics-benchmark.mjs',import.meta.url).pathname,'--strict','--fixture-dir',path,'--out',join(path,'out')],{encoding:'utf8'});
 assert.equal(r.status,2);assert.match(r.stderr,/Эталон не соответствует/);
});
test('a deliberately broken candidate with unchanged evidence emits a report and exits nonzero',()=>{
 const scratch=mkdtempSync(join(tmpdir(),'pba-physics-'));
 const root=new URL('../',import.meta.url),toolsRoot=join(scratch,'tools'),fixture=join(scratch,'docs','match-analysis','accuracy');
 mkdirSync(toolsRoot,{recursive:true});mkdirSync(fixture,{recursive:true});
 for(const f of ['physics.js','physics-russian.js','cue-left-on-table.js','package.json'])cpSync(new URL(f,root),join(scratch,f));
 cpSync(fixtureUrl,fixture,{recursive:true});
 const source=join(toolsRoot,'physics-benchmark.mjs');
 cpSync(new URL('./physics-benchmark.mjs',import.meta.url),source);
 writeFileSync(join(scratch,'match-table-profile.js'),'export const MATCH_TABLE_PROFILE_50={roll:.15,railRestitution:.32};\n');
 const out=join(scratch,'out');
 const r=spawnSync(process.execPath,[source,'--strict','--out',out],{encoding:'utf8'});
 assert.equal(r.status,1,r.stderr||r.stdout);
 const report=JSON.parse(readFileSync(join(out,'report.json'),'utf8'));
 assert.equal(report.passed,false);
 assert.equal(report.shots.length,evidence.shots.length);
 assert.ok(report.regressions.some(x=>x.metric==='track-rms'||x.metric==='shot-rms'));
 assert.match(readFileSync(join(out,'report.md'),'utf8'),/Найдены регрессии/);
});
