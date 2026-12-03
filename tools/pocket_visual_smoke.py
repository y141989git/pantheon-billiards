"""Standalone SVG/physics comparison for the active table pockets and their highlights."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "physics-accuracy" / "smoke"
OUT.mkdir(parents=True, exist_ok=True)
NS="http://www.w3.org/2000/svg"


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=ROOT)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page=browser.new_page(viewport={"width":1280,"height":820})
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    result=page.evaluate("""async () => {
      const [{tableMarkup,pocketVisualGeometry,field,scale,updateTablePocketGeometry},
             {setTableModel},{pocketGeometry,MODEL}]=await Promise.all([
        import('./table.js'),import('./liverpool-table.js'),import('./physics-russian.js')]);
      const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),results=[];
      svg.setAttribute('viewBox','20 22 748 400');svg.setAttribute('width','1070');svg.setAttribute('height','600');
      const profiles=[['strict',71,81],['normal',72,82],['worn',79,90]];
      const cfg=(corner,middle)=>({...MODEL,corner:corner/1000,middle:middle/1000});
      svg.innerHTML=tableMarkup(['cue','one'],{free:true,models:true,pocketGeometry:cfg(...profiles[0].slice(1))})
        .replace(/id="([^"]+)"/g,(_,id)=>'id="test-'+id+'"').replace(/url\\(#([^)]+)\\)/g,(_,id)=>'url(#test-'+id+')');
      document.body.replaceChildren(svg);svg.id='visualPocketTest';
      svg.querySelector('#test-cue').setAttribute('transform','translate(394 62)');
      svg.querySelector('#test-one').setAttribute('transform','translate(394 95)');
      for(const g of svg.querySelectorAll('[data-pocket-shape]')){
        const proof=document.createElementNS(ns,'path');proof.dataset.tablePocketHighlight='';
        proof.setAttribute('fill','#ffe9a2');g.append(proof);
      }
      const priorBall=svg.querySelector('#test-cue'),priorShape=svg.querySelector('[data-pocket-shape=TM]'),
        priorGlow=priorShape.querySelector('[data-table-pocket-highlight]');
      const metric=1000*scale,point=(x,y)=>new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());
      for(const [profile,corner,middle] of profiles){
        const c=cfg(corner,middle);
        for(const skin of ['standard','liverpool-iii']){
          setTableModel(svg,skin);
          updateTablePocketGeometry(svg,c,'test-');
          if(svg.dataset.tableModel!==skin||priorBall!==svg.querySelector('#test-cue')||
             priorShape!==svg.querySelector('[data-pocket-shape=TM]')||priorGlow!==priorShape.querySelector('[data-table-pocket-highlight]'))throw Error('Lost active nodes');
          if(!svg.querySelector('[data-table-pocket-cushions] [fill="url(#test-rubber)"]'))throw Error('Lost palette references');
          for(const p of pocketGeometry(c)){
            const g=pocketVisualGeometry(p.id,c),isMiddle=['TM','BM'].includes(p.id);
            const shape=svg.querySelector('[data-pocket-shape="'+p.id+'"]'),expected=isMiddle?middle:corner;
            if(g.openingMm!==expected||Number(shape.dataset.openingMm)!==expected)throw Error('opening '+profile+' '+skin+' '+p.id);
            const projected=(q)=>[g.px+g.sx*q[0],g.py+g.sy*q[1]];
            const world=(x,y)=>[field.x+x*metric,field.y+y*metric];
            const d2=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
            for(let i=0;i<g.tips.length;i++){
              const [a,b]=[projected(g.tips[i]),projected(g.jawEnds[i])];
              const has=[-1,1].some(sign=>{
                const tip=world(p.x+sign*p.m*p.tx,p.y+sign*p.m*p.ty);
                const end=world(p.x+p.depth*p.nx+sign*(p.m+p.flare)*p.tx,p.y+p.depth*p.ny+sign*(p.m+p.flare)*p.ty);
                return d2(a,tip)<1e-9&&d2(b,end)<1e-9;
              });
              if(!has)throw Error(JSON.stringify({profile,p,pocket:p.id,a,b}));
            }
            if(shape.querySelector('[data-table-pocket-highlight]').getAttribute('d')!==g.highlight)throw Error('highlight '+p.id);
          }
          const paths=[...svg.querySelectorAll(skin==='standard'?'[data-standard-cushion]':'[data-liverpool-cushion]')];
          const filled=(x,y)=>paths.some(p=>p.isPointInFill(point(x,y).matrixTransform(p.getScreenCTM().inverse())));
          const C=field.x+field.w/2,m=middle*scale/2;
          for(const [edge,sign] of [[field.y,-1],[field.y+field.h,1]])for(const delta of [.15,3,8,11]){
            const limit=m+delta*c.jawFlare/c.jawDepth;
            for(const side of [-1,1]){
              if(filled(C+side*(limit-.12),edge+sign*delta)||!filled(C+side*(limit+.12),edge+sign*delta))
                throw Error(JSON.stringify({profile,skin,edge,delta,side,limit}));
            }
          }
          const surface=priorShape.querySelector('[data-table-decor="'+skin+'"] [data-pocket-surface]').getBBox(),glow=priorGlow.getBBox();
          if(glow.height>surface.height*.12||glow.width>=middle*scale)throw Error('Oversized glow');
          results.push([profile,skin,corner,middle]);
        }
      }
      setTableModel(svg,'liverpool-iii');
      updateTablePocketGeometry(svg,cfg(72,82),'test-');
      for(const g of svg.querySelectorAll('[data-pocket-shape]:not([data-pocket-shape=TM]) [data-table-pocket-highlight]'))g.setAttribute('opacity','0');
      svg.setAttribute('viewBox','369 24 50 50');
      svg.setAttribute('width','360');svg.setAttribute('height','360');
      return results;
    }""")
    print(result)
    page.locator("#visualPocketTest").screenshot(path=OUT/"liverpool-82mm-throat.png")
    browser.close()
    server.shutdown()
