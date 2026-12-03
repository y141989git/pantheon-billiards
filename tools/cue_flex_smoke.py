"""A strong strike flexes both cue drawings after contact; motion preference disables it."""
from playwright.sync_api import expect

def check_cue_flex(browser, url):
    for reduced in ("no-preference", "reduce"):
        page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion=reduced)
        try:
            page.goto(url)
            expect(page.locator("#labStrike")).to_be_enabled()
            page.locator("#labPower").evaluate("""el => {el.value='4';el.dispatchEvent(new Event('input',{bubbles:true}));}""")
            page.evaluate("""() => {
              window.flexFrames=[[],[]];
              const targets=[document.querySelector('#lab-stick'),document.querySelector('[data-cue-motion]')];
              targets.forEach((el,i)=>new MutationObserver(()=>{
                if(el.hasAttribute('data-cue-flex'))window.flexFrames[i].push(+el.getAttribute('data-cue-flex'));
              }).observe(el,{attributes:true,attributeFilter:['data-cue-flex']}));
            }""")
            page.locator("#labStrike").click()
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=7500)
            if reduced == "no-preference":
                page.wait_for_function("""()=>flexFrames.every(a=>a.some(v=>v>0)&&a.some(v=>v<0))""")
            page.wait_for_timeout(320)
            assert page.locator("#lab-stick[data-cue-flex],[data-cue-motion][data-cue-flex]").count()==0
            if reduced == "reduce":
                assert page.evaluate("flexFrames.every(a=>a.length===0)")
        finally:
            page.close()
