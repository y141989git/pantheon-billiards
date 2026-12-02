import {exitGuide} from './physics-russian.js?v=053';
self.onmessage=({data:j})=>{try{const report=exitGuide(j.layout,j.id,j.target,j.angle,j.power,j.vertical,j.side,j.params,true);self.postMessage({key:j.key,report});}catch(_){self.postMessage({key:j.key,report:null});}};
