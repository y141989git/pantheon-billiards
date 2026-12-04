"""Opt-in tabletop cue causes a fault, and standalone left Command lifts it."""
from playwright.sync_api import expect


def check_table_cue_left(browser,url):
    for lift in (False,True):
        page=browser.new_page(viewport={"width":1440,"height":900})
        try:
            page.goto(url+"#lab")
            page.evaluate("""async() => {
              const {field}=await import('./table.js?v=175');
              const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
              const layout={cue:to(1.30,.875),one:to(1.69,.875)};
              sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(
                {layout,initial:layout,heading:0,mode:'free',power:1.8,striker:'cue',
                 target:'one',side:0,vertical:-.6,reality:'exact'}));
            }""")
            page.reload()
            table=page.locator("#labTable")
            page.locator("#labSettingsToggle").click()
            setting=page.locator("#labCueOnCloth")
            expect(setting).not_to_be_checked()
            setting.check()
            page.keyboard.press("Escape")
            table.focus()
            page.keyboard.press("Space")
            art=table.locator("[data-table-cue]")
            lift_button=page.locator("#labLiftCue")
            fault=page.locator("#labCueFaultTag")
            expect(lift_button).to_be_visible(timeout=5000)
            if lift:
                page.evaluate("""()=>{
                  const e=(name,code,key,held)=>new KeyboardEvent(name,{code,key,metaKey:held,bubbles:true,cancelable:true});
                  const table=document.querySelector('#labTable');
                  table.dispatchEvent(e('keydown','MetaLeft','Meta',true));
                  table.dispatchEvent(e('keydown','KeyC','c',true));
                  table.dispatchEvent(e('keyup','MetaLeft','Meta',false));
                }""")
                expect(lift_button).to_be_visible()
                page.evaluate("""()=>{
                  const table=document.querySelector('#labTable');
                  table.dispatchEvent(new KeyboardEvent('keydown',{code:'MetaLeft',key:'Meta',metaKey:true,bubbles:true,cancelable:true}));
                  table.dispatchEvent(new KeyboardEvent('keyup',{code:'MetaLeft',key:'Meta',bubbles:true,cancelable:true}));
                }""")
                expect(lift_button).to_be_hidden()
                expect(art).to_have_attribute("display","none",timeout=3500)
                expect(page.locator("#labNext")).to_be_enabled(timeout=13000)
                expect(page.locator("#labStatus")).not_to_contain_text("Штраф")
                expect(fault).to_be_hidden()
            else:
                expect(art).to_have_attribute("data-cue-state","held",timeout=6000)
                expect(page.locator("#labStatus")).to_contain_text("Штраф",timeout=8000)
                expect(fault).to_be_visible()
                expect(fault).to_have_text("Штрафчик")
                expect(fault).to_have_attribute("data-rail-pocket",__import__("re").compile(r"^[TB][LR]$"))
                pocket=fault.get_attribute("data-rail-pocket")
                edge=table.evaluate("""(svg,id)=>{let v=svg.viewBox.baseVal;return new DOMPoint(v.width/2,id[0]==='T'?53:395).matrixTransform(svg.getScreenCTM()).y}""",pocket)
                rect=fault.bounding_box()
                assert (rect["y"]+rect["height"]<=edge+1) if pocket[0]=="T" else (rect["y"]>=edge-1), (rect,edge,pocket)
                expect(page.locator("#labNext")).to_be_enabled(timeout=13000)
                expect(lift_button).to_be_visible()
                lift_button.click()
                expect(lift_button).to_be_hidden()
                expect(art).to_have_attribute("display","none",timeout=3500)
        finally:
            page.close()
