import test from 'node:test';
import assert from 'node:assert/strict';
import {musicFileInfo,isPersonalTrack,createPersonalMusicBank,PERSONAL_MUSIC_MAX_FILE} from '../lab-personal-music.js';

test('local-track metadata recognizes audio, strips filename controls and enforces the file size',()=>{
 const one=musicFileInfo({name:'Folder\\Тихий\u202e вечер.M4A',lastModified:42,size:1024});
 assert.deepEqual(one,{title:'Тихий вечер',filename:'Тихий\u202e вечер.M4A',modified:42,size:1024,type:'audio/mp4'});
 assert.deepEqual(musicFileInfo({name:'backup.zip',size:10}),{error:'format'});
 assert.deepEqual(musicFileInfo({name:'empty.mp3',size:0}),{error:'format'});
 assert.deepEqual(musicFileInfo({name:'huge.flac',size:PERSONAL_MUSIC_MAX_FILE+1}),{error:'size'});
});
test('IDs for local tracks are distinct from builtin preference IDs',()=>{
 assert.ok(isPersonalTrack('local.ae8f1abe-40e2-47b4-8aa2-cbebc8908a2e'));
 for(const id of ['bar','beach','tournament','local.invalid/file',null])assert.equal(isPersonalTrack(id),false);
});
test('unavailable IndexedDB fails cleanly and does not fall back to writing audio in settings',async()=>{
 const bank=createPersonalMusicBank(null);
 await assert.rejects(bank.list(),/IndexedDB unavailable/);
 assert.equal(await bank.remove('bar'),false);
});
