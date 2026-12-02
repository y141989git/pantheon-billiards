import {exitGuide,bankGuide} from './physics-russian.js?v=055';
self.onmessage=({data:j})=>{try{const report=j.target?exitGuide(j.layout,j.id,j.target,j.angle,j.power,j.vertical,j.side,j.params,true):bankGuide(j.layout,j.id,j.angle,j.power,j.vertical,j.side,j.params);self.postMessage({key:j.key,report});}catch(_){self.postMessage({key:j.key,report:null});}};
