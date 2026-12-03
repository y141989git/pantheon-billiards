"""Exercise real side spin, the projected axis, and the optional display."""
from playwright.sync_api import expect

def check_spin_effect(browser, url):
    for side, direction in [(1, "ccw"), (-1, "cw")]:
        p=browser.new_page(viewport={"width":1440,"height":900})
        try:
            p.goto(url)
            p.locator("#labSpinEffect").evaluate("el=>{el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));}")
            p.locator(f'[data-side-tip-length="{side}"]').first.evaluate("el=>el.click()")
            p.locator('[data-tip-length="-1"]').first.evaluate("el=>el.click()")
            p.locator("#labPower").evaluate("el=>{el.value='2';el.dispatchEvent(new Event('input',{bubbles:true}));}")
            p.locator("#labStrike").evaluate("el=>el.click()")
            glyph=p.locator('#labTable [data-spin-ball="cue"]')
            expect(glyph).to_be_visible(timeout=10000)
            expect(glyph).to_have_attribute("data-spin-direction",direction)
            assert float(glyph.get_attribute("data-spin-squash"))<1
            p.locator("#labSpinEffect").evaluate("el=>{el.checked=false;el.dispatchEvent(new Event('change',{bubbles:true}));}")
            expect(glyph).to_be_hidden()
        finally:
            p.close()
