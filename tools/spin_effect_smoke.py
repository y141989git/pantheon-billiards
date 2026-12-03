"""Exercise real side spin, the projected axis, and the optional display."""
import re
from playwright.sync_api import expect

def check_spin_effect(browser, url):
    for side, direction in [(1, "ccw"), (-1, "cw")]:
        p=browser.new_page(viewport={"width":1440,"height":900})
        try:
            p.goto(url)
            p.evaluate("""async () => {
              const {field}=await import('./table.js?v=136');
              const layout={cue:[field.x+field.w*.48,field.y+field.h*.5]};
              sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                layout,initial:layout,heading:0,mode:'free',power:2,
                striker:'cue',target:'',side:0,vertical:0,reality:'exact'
              }));
            }""")
            p.reload()
            expect(p.locator('#labPanel')).to_be_visible()
            p.locator("#labSpinEffect").evaluate("el=>{el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));}")
            offset = ".42" if side>0 else "-.42"
            p.locator(f'[data-spin-tip="{offset},-.42"]').first.evaluate("el=>el.click()")
            p.locator("#labPower").evaluate("el=>{el.value='2';el.dispatchEvent(new Event('input',{bubbles:true}));}")
            p.locator("#labStrike").evaluate("el=>el.click()")
            glyph=p.locator('#labTable [data-spin-ball="cue"]')
            expect(glyph).to_be_visible(timeout=10000)
            expect(glyph).to_have_attribute("data-spin-direction",direction)
            expect(glyph).to_have_attribute("data-spin-squash", re.compile(r"^0\.\d+"))
            p.locator("#labSpinEffect").evaluate("el=>{el.checked=false;el.dispatchEvent(new Event('change',{bubbles:true}));}")
            expect(glyph).to_be_hidden()
        finally:
            p.close()
