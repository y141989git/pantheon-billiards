"""Fresh nominal aim explains a jaw miss; a changing aim never shows a stale diagnosis."""
from playwright.sync_api import expect


def check_aim_preview(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":900},service_workers="block")
    page.add_init_script("""(() => {
      const NormalWorker=window.Worker;
      window.Worker=class extends NormalWorker {
        constructor(url,opts){super(url,opts);this.isAim=String(url).includes('aim-worker.js');}
        postMessage(...args){
          if(this.isAim)setTimeout(()=>super.postMessage(...args),260);
          else super.postMessage(...args);
        }
      };
    })()""")
    try:
        page.goto(url+"#lab")
        page.evaluate("""async () => {
          const {field,scale}=await import('./table.js');
          const {cutAim}=await import('./physics-russian.js');
          const pixels={ball15:[520,538],one:[800,380],two:[1229,414],ball3:[1476,478],ball4:[801,610],
           ball5:[707,632],ball6:[694,763],ball7:[360,703],ball8:[408,721]};
          const meters=Object.fromEntries(Object.entries(pixels).map(([id,[x,y]])=>[id,[(x-95)/1415*3.5,(y-146)/710*1.75]]));
          const layout=Object.fromEntries(Object.entries(meters).map(([id,[x,y]])=>[id,[field.x+x*scale*1000,field.y+y*scale*1000]]));
          const angle=cutAim(meters.ball15,meters.one,.0335,-.47).angle;
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,mode:'free',
            striker:'ball15',target:'one',heading:angle,power:3.31,vertical:.0125/.0335,side:0,reality:'exact',
            params:{rubberCompression:0,squirtDegrees:0,cueElevation:0,pocketProfile:'normal'}}));
        }""")
        page.reload()
        info=page.locator("#labRouteSequence")
        expect(info).to_have_attribute("data-preview-reason","jaw",timeout=12000)
        expect(info).to_have_text("Прогноз: отскок от губки")
        expect(info).to_have_attribute("title","Белый 15 · Луза 2 (верхняя средняя) · Прогноз: отскок от губки")
        # This nearby overlap actually pots the cue ball in TM. A slow worker
        # gives the stale jaw preview ample opportunity to accidentally leak.
        assert page.locator("#labCut").evaluate("""el=>{
          el.value=-.43;el.dispatchEvent(new Event('input',{bubbles:true}));
          return !document.querySelector('#labRouteSequence').hasAttribute('data-preview-reason');
        }""")
        page.wait_for_function("""() => {
          const hits=[...document.querySelectorAll('#labTable [data-pocket-preview]')];
          const target=hits.find(e=>e.getAttribute('d')?.length&&e.closest('[data-pocket-shape="TM"]'));
          return target || document.querySelector('#labRouteSequence').textContent.includes('Луза TM');
        }""",timeout=12000)
        expect(info).not_to_have_attribute("data-preview-reason","jaw")
        expect(page.locator('#labTable [data-aim-assist-ball="cue"]')).to_have_attribute("data-aim-assist-pocket","TM",timeout=12000)
        assert page.locator("#labCut").evaluate("""el=>{
          el.value=-.47;el.dispatchEvent(new Event('input',{bubbles:true}));
          return !document.querySelector('#labRouteSequence').hasAttribute('data-preview-reason');
        }""")
        expect(info).to_have_attribute("data-preview-reason","jaw",timeout=12000)
        page.keyboard.press("Space")
        expect(info).not_to_have_attribute("data-preview-reason","jaw")
    finally:
        page.close()
