"""A live cut number avoids a training badge and the visible guides."""
from playwright.sync_api import expect


def check_cut_label_layout(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":920},service_workers="block")
    try:
        page.goto(url+"#lab",wait_until="domcontentloaded")
        expect(page.locator("#labStrike")).to_be_enabled()
        page.evaluate("""() => {
          const layout={cue:[220,90],one:[360,225]};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
           layout,initial:layout,mode:'free',striker:'cue',target:'one',heading:Math.atan2(135,140),power:2.6
          }));
        }""")
        page.reload(wait_until="domcontentloaded")
        table=page.locator("#labTable")
        expect(page.locator("#labCutValue")).to_contain_text("%")
        page.evaluate("""() => {
          const art=document.createElementNS('http://www.w3.org/2000/svg','g');
          art.setAttribute('data-training-tray-visual','');
          const t=document.createElementNS(art.namespaceURI,'text');
          for(const [k,v] of Object.entries({x:360,y:207,'font-size':12,'text-anchor':'middle'}))t.setAttribute(k,v);
          t.textContent='П3';art.append(t);document.querySelector('#labTable').append(art);
          document.querySelector('#labPower').dispatchEvent(new Event('input',{bubbles:true}));
        }""")
        result=table.evaluate(r"""async el=>{
          const {guideIntersectsLabel}=await import('./cut-label-layout.js?v=1');
          const txt=[...el.querySelectorAll('text')].find(t=>/^\d+%$/.test(t.textContent)&&t.getClientRects().length);
          if(!txt)return {missing:true};
          const b=txt.getBBox(),q=el.querySelector('[data-training-tray-visual]:last-child text').getBBox();
          const rect={l:b.x,r:b.x+b.width,t:b.y,b:b.y+b.height};
          const labelHit=rect.l<=q.x+q.width&&rect.r>=q.x&&rect.t<=q.y+q.height&&rect.b>=q.y;
          const line=[...el.querySelectorAll('line[stroke-dasharray]')].filter(n=>n.getClientRects().length)
           .some(n=>{
            const p=['x1','y1','x2','y2'].map(k=>Number(n.getAttribute(k)));
            return p.every(Number.isFinite)&&guideIntersectsLabel([p.slice(0,2),p.slice(2)],rect);
           });
          return {labelHit,line,text:txt.textContent};
        }""")
        assert result=={"labelHit":False,"line":False,"text":"100%"}, result
    finally:
        page.close()
