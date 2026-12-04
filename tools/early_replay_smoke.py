"""The live shot still finishes once, even when Slow Mo begins before it stops."""
from playwright.sync_api import expect


def check_early_replay(browser, url):
    original = None
    for controls in ("wait", "key", "touch"):
        touch = controls == "touch"
        page = browser.new_page(
            viewport={"width": 844 if touch else 1440, "height": 390 if touch else 900},
            has_touch=touch,
        )
        try:
            page.goto(url)
            page.evaluate("""async () => {
                const {field}=await import('./table.js?v=136');
                const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
                const layout={cue:to(1.75,.93),one:to(1.75,.36),two:to(2.5,1.15)};
                sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                    layout,initial:layout,heading:-Math.PI/2,mode:'free',power:1,
                    striker:'cue',target:'one',side:0,vertical:0,reality:'exact'
                }));
            }""")
            page.reload()
            table = page.locator("#labTable")
            if touch:
                page.locator("#labFullscreen").tap()
            table.focus()
            live = page.locator("#labLiveReplay")
            primary = page.locator("#labReplay")
            expect(live).to_be_hidden()
            start = page.locator("#lab-cue").get_attribute("transform")
            page.keyboard.press("Space")
            expect(live).to_be_visible()
            expect(primary).to_be_enabled()
            page.wait_for_function("""start=>document.querySelector('#lab-cue').getAttribute('transform')!==start""", arg=start)
            assert page.evaluate("JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]').length") == 0
            if controls != "wait":
                if touch:
                    live.tap()
                else:
                    page.keyboard.press("s")
                expect(table).to_have_attribute("data-replay-phase", "setup", timeout=4000)
                expect(live).to_be_hidden()
                expect(primary).to_contain_text("Завершить")
                expect(page.locator("#lab-cue")).to_have_attribute("transform", start)
                page.keyboard.press("s")
                expect(table).not_to_have_attribute("data-replay-phase", "setup")
            expect(page.locator("#labMissReview")).to_have_attribute("data-outcome", "pot", timeout=12000)
            expect(live).to_be_hidden()
            history = page.evaluate("JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]')")
            assert len(history) == 1
            outcome = {k: history[0]["after"][k] for k in ("layout", "orientations", "heading", "striker", "target")}
            if original is None:
                original = outcome
            else:
                assert outcome == original
            expect(page.locator("#lab-one")).to_have_css("display", "none", timeout=8000)
            page.keyboard.press("p")
            expect(page.locator("#lab-one")).to_be_visible()
            assert page.evaluate("JSON.parse(localStorage.getItem('pantheon-shots-v1')).length") == 1
        finally:
            page.close()
