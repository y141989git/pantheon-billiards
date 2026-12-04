"""The automatic bridge must change in both views; the cue's sight line is unchanged."""
from playwright.sync_api import expect


def check_rail_bridge(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    top = page.locator('#labTable [data-cue-hand="bridge"]')
    loop = page.locator('#labTable [data-rail-bridge-index-loop]')
    side = page.locator('#labMouseStroke [data-cue-bridge]')

    def at(x, angle):
        page.evaluate("""([x,heading])=>{
          const layout={cue:[52+684*x/3.5,53+342/2]};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
            layout,initial:layout,heading,mode:'free',power:2,
            striker:'cue',target:'',side:0,vertical:0,reality:'exact'
          }));
        }""", [x, angle])
        page.reload()
        expect(page.locator('#labPanel')).to_be_visible()

    try:
        page.goto(url)
        at(.055, 0)
        expect(top).to_have_attribute("data-bridge-surface", "rail")
        expect(top).to_have_attribute("data-bridge-type", "open")
        expect(top).to_have_attribute("data-bridge-edge", "left")
        expect(top.locator('[data-rail-finger]')).to_have_count(5)
        expect(side.locator('[data-rail-side-bridge-art]')).to_have_attribute("data-rail-side-bridge-art", "open")
        expect(page.locator('[data-side-rail-bridge-rim]')).to_be_visible()
        cue_transform = page.locator('#lab-stick').get_attribute('transform')
        page.locator('#labBridgeType').evaluate("el=>el.click()")
        expect(top).to_have_attribute("data-bridge-type", "closed")
        expect(loop).to_be_visible()
        expect(side).to_have_attribute("data-bridge-type", "closed")
        expect(page.locator('#lab-stick')).to_have_attribute('transform', cue_transform)
        page.locator('#labShowCueHands').evaluate("el=>{el.checked=false;el.dispatchEvent(new Event('change',{bubbles:true}));}")
        expect(top).to_be_hidden()
        expect(side).to_be_hidden()
        expect(loop).to_be_hidden()
        page.locator('#labShowCueHands').evaluate("el=>{el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));}")
        at(.235, 0)
        expect(top).to_have_attribute("data-bridge-type", "closed")
        expect(side).to_have_attribute("data-bridge-surface", "rail")
        at(.055, 1.57079632679)
        expect(top).to_have_attribute("data-bridge-surface", "cloth")
        expect(side).to_have_attribute("data-bridge-surface", "cloth")
        expect(page.locator('[data-side-rail-bridge-rim]')).to_be_hidden()
    finally:
        page.close()
