import {exitGuide} from './physics-russian.js?v=052';
self.onmessage=({data:j})=>{try{const report=exitGuide(j.layout,j.id,j.target,j.angle,j.power,j.vertical,j.side,j.params);self.postMessage({key:j.key,report});}catch(_){self.postMessage({key:j.key,report:null});}};
