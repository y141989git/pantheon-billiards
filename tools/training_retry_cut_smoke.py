"""A retry earns a separate passive rail badge, not a relabelled Slow Mo."""
import re
from playwright.sync_api import expect


def check_training_retry_cut(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":920},service_workers="block")
    try:
        page.goto(url+"#lab")
        page.evaluate("""async() => {
          const {field}=await import('./table.js?v=175');
          const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
          const layout={cue:to(1.77,.93),one:to(1.77,.14)};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(
             {layout,initial:layout,heading:-Math.PI/2,mode:'free',power:3,
              striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
        }""")
        page.reload()
        panel=page.locator("#labPanel")
        expect(panel).to_have_attribute("data-session-type","training")
        table=page.locator("#labTable")
        badge=page.locator("#labRetryCutRail")
        def miss_and_restore():
            table.focus()
            page.keyboard.press("Space")
            expect(page.locator("#labMissReview")).to_have_attribute("data-outcome","miss",timeout=17000)
            expect(page.locator("#labRailReplay")).to_have_attribute("data-rail-pocket","TM")
            expect(badge).to_be_hidden()
            table.focus()
            page.keyboard.press("KeyP")
        miss_and_restore()
        expect(badge).to_be_visible(timeout=5000)
        expect(badge).to_have_attribute("data-rail-pocket","TM")
        expect(badge).to_have_text("Прошлая резка: 100% · касание губки")
        expect(page.locator("#labRailReplay")).to_be_hidden()
        assert badge.evaluate("el=>getComputedStyle(el).pointerEvents==='none'")
        y=table.evaluate("""async el => {
          const {field}=await import('./table.js?v=175');
          return new DOMPoint(field.x,field.y).matrixTransform(el.getScreenCTM()).y;
        }""")
        box=badge.bounding_box()
        assert box['y']+box['height']<=y, (box,y)
        page.keyboard.press("Shift+ArrowLeft")
        expect(badge).to_be_visible()
        page.keyboard.press("KeyN")
        expect(badge).to_be_hidden()
        # A previous training badge cannot follow a mode change, and a
        # subsequent actual miss in Game does not produce a retry rail.
        page.reload()
        game=page.locator("#labPanel [data-session-type=game]:visible").first
        game.click()
        expect(panel).to_have_attribute("data-session-type","game")
        miss_and_restore()
        expect(page.locator("#labStatus")).to_contain_text(re.compile("перед последним ударом"))
        expect(badge).to_be_hidden()
    finally:
        page.close()
