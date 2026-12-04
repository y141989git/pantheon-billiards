"""Cycle guide modes with L and check the full raised hand through both views."""
from playwright.sync_api import expect


def check_upper_bridge_guides(browser,url):
    page=browser.new_page(viewport={"width":1240,"height":800},service_workers="block")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    try:
        page.add_init_script("""localStorage.setItem('pantheon-free-table-v1',JSON.stringify({
           ballSet:'super-pro-67',layout:{cue:[420,224],one:[449,225],two:[270,224]},
           striker:'cue',target:'two',angle:180,power:2.5}));""")
        page.goto(url)
        root=page.locator("#labPanel")
        board=page.locator("#labTable")
        hand=board.locator('[data-cue-hand="bridge"]')
        expect(hand).to_have_attribute("data-bridge-surface","upper")
        expect(hand.locator("[data-upper-palm]")).to_be_visible()
        expect(hand.locator("[data-upper-finger]")).to_have_count(5)
        expect(page.locator("#labMouseStroke [data-upper-side-saddle]")).to_be_visible()
        expect(page.locator("#labMouseStroke [data-upper-side-pad]")).to_have_count(2)
        board.focus()
        expect(root).to_have_attribute("data-guide-mode","full")
        for mode in ("off","short","full"):
            page.keyboard.press("l")
            expect(root).to_have_attribute("data-guide-mode",mode)
        assert not errors,errors
    finally:
        page.close()
