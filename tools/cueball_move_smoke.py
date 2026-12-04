"""Browser routing on Mac keyboards; the operating-system hotkeys are external."""
import re
from playwright.sync_api import expect


def check_cueball_move(browser, url):
    page=browser.new_page(viewport={"width":1440,"height":900})
    errors=[]
    page.on("pageerror", lambda error:errors.append(str(error)))
    page.add_init_script("""Object.defineProperty(Navigator.prototype,'platform',{get:()=> 'MacIntel'});
        Object.defineProperty(Navigator.prototype,'userAgentData',{get:()=>({platform:'macOS'})});""")
    try:
        page.goto(url+"#lab")
        table=page.locator("#labTable"); cue=page.locator("#lab-cue"); white=page.locator("#lab-one")
        power=page.locator("#labPower")
        expect(cue).to_be_visible()
        def xy(ball):
            return tuple(map(float,re.search(r"translate\(([^ ]+) ([^)]+)\)",ball.get_attribute("transform")).groups()))
        table.focus()
        start=xy(cue);other=xy(white);p=float(power.input_value())
        page.keyboard.press("Control+ArrowUp")
        assert xy(cue)[0]==start[0] and xy(cue)[1]<start[1]
        assert xy(white)==other and float(power.input_value())==p
        page.keyboard.down("Control");page.keyboard.down("ArrowRight")
        page.wait_for_function("""before=>Number(document.querySelector('#lab-cue').getAttribute('transform')
          .match(/^translate\(([^ ]+)/)[1])>before+2""",arg=start[0],timeout=2500)
        page.keyboard.up("Control");page.keyboard.up("ArrowRight")
        point=xy(cue);page.wait_for_timeout(150);assert xy(cue)==point
        page.keyboard.press("Meta+ArrowRight")
        assert float(power.input_value())==p and xy(cue)==point and xy(white)==other
        assert not errors,errors
    finally:page.close()
