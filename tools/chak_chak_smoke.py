"""Aim alert follows exact physics rather than stale or replayed guides."""
from playwright.sync_api import expect


def check_chak_chak(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        page.goto(url)
        page.evaluate("""async () => {
            const {field}=await import('./table.js?v=136');
            const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
            const layout={cue:to(2.50,.91),one:to(3.16,.91)};
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                layout,initial:layout,heading:.005,mode:'free',power:2.25,
                striker:'cue',target:'one',side:0,vertical:0,reality:'exact'
            }));
        }""")
        page.reload()
        alert = page.locator("#labTable [data-chak-warning]")
        expect(alert).to_be_visible(timeout=10000)
        expect(alert).to_have_text("Жди чак-чак!")
        expect(alert).to_have_css("pointer-events", "none")
        expect(alert).to_have_attribute("data-rail-edge","bottom",timeout=10000)
        assert float(alert.locator("circle").get_attribute("cx")) > 710
        assert alert.locator("[data-chak-rail-label]").evaluate("""node=>{
            const b=node.getBBox();
            return node.transform.baseVal.getItem(0).matrix.f+b.y>=395;
        }""")

        change_heading = """radians => {
            const aim=document.querySelector('#labAngle');
            aim.value=180*radians/Math.PI;
            aim.dispatchEvent(new Event('input'));
            return document.querySelector('[data-chak-warning]').style.display;
        }"""
        assert page.evaluate(change_heading, .020) == "none"
        assert page.evaluate(change_heading, .00501) == "none"
        expect(alert).to_be_visible(timeout=10000)

        page.locator("#labTable").focus()
        page.keyboard.press("Space")
        expect(alert).to_have_css("display","none")
        expect(page.locator("#labLiveReplay")).to_be_visible(timeout=5000)
        page.keyboard.press("r")
        expect(page.locator("#labTable")).to_have_attribute("data-replay-phase", "setup", timeout=5000)
        expect(alert).to_have_css("display","none")
    finally:
        page.close()
