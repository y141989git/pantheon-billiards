"""Add differing balls from the real training shelves and strike after reload."""
from playwright.sync_api import expect


def check_mixed_balls(browser,url):
    page=browser.new_page(viewport={"width":1260,"height":810},service_workers="block")
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    try:
        page.goto(url)
        root=page.locator("#labPanel")
        page.locator("#labClear").evaluate("el=>el.click()")
        page.locator("#labMixedToggle").click()
        shelf=page.locator("#labMixedShelf")
        expect(shelf).to_be_visible()
        expect(shelf.locator("#labMixedRows section")).to_have_count(3)
        expect(shelf.locator('[data-mixed-profile="pool-57"]')).to_have_count(16)
        # Exact placement coordinates through a real mouse drag, not by injecting layout.
        for profile,name,tx,ty in (("pool-57","0",510,225),("premier-68","object",280,225),("super-pro-67","object",280,185)):
            tile=shelf.locator(f'[data-mixed-profile="{profile}"][data-mixed-ball="{name}"]')
            tile.scroll_into_view_if_needed()
            dest=page.locator("#labTable").evaluate("""(el,[x,y])=>{
              const p=new DOMPoint(x,y).matrixTransform(el.getScreenCTM());return [p.x,p.y];
            }""",[tx,ty])
            assert 0<dest[0]<page.viewport_size["width"] and 0<dest[1]<page.viewport_size["height"], (profile,dest)
            r=tile.bounding_box()
            page.mouse.move(r["x"]+r["width"]/2,r["y"]+r["height"]/2)
            page.mouse.down()
            page.mouse.move(*dest,steps=9)
            page.mouse.up()
            expect(shelf.locator("#labMixedStatus")).to_contain_text("На столе")
        shelf.locator("#labMixedClose").click()
        cue=page.locator("#lab-cue")
        expect(cue).to_have_attribute("data-ball-equipment","pool-57")
        expect(page.locator("#lab-one")).to_have_attribute("data-ball-equipment","premier-68")
        expect(page.locator("#lab-two")).to_have_attribute("data-ball-equipment","super-pro-67")
        scale=lambda sel:page.locator(sel).evaluate("g=>g.transform.baseVal.getItem(1).matrix.a")
        assert scale("#lab-cue")<.9 and scale("#lab-one")>1
        expect(page.locator("#labBallDimensions")).to_contain_text("165 г")
        page.reload()
        expect(cue).to_have_attribute("data-ball-equipment","pool-57")
        expect(page.locator("#lab-one")).to_have_attribute("data-ball-equipment","premier-68")
        page.locator("#labAngle").evaluate("e=>{e.value=180;e.dispatchEvent(new Event('input',{bubbles:true}));}")
        page.locator("#labPredict").evaluate("el=>el.click()")
        expect(page.locator("#labStatus")).to_contain_text("Прогноз",timeout=12000)
        page.locator("#labTable").focus()
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=12000)
        expect(cue).to_have_attribute("data-ball-equipment","pool-57")
        page.keyboard.press("q")
        expect(cue).to_have_attribute("data-ball-equipment","pool-57")
        page.locator("#labToolbarSession [data-session-type=game],.labToolbarSession [data-session-type=game]").first.evaluate("e=>e.click()")
        expect(root).to_have_attribute("data-session-type","game")
        expect(page.locator("#labMixedToggle")).to_be_disabled()
        assert not errors,errors
    finally:
        page.close()

    phone=browser.new_page(viewport={"width":667,"height":375},has_touch=True,is_mobile=True,service_workers="block")
    try:
        phone.goto(url)
        phone.locator("#coachToggle").tap()
        phone.locator("#labMenuToggle").tap()
        phone.locator("#labMixedSettings").tap()
        shelf=phone.locator("#labMixedShelf")
        expect(shelf).to_be_visible()
        shelf.locator('[data-mixed-profile="pool-57"][data-mixed-ball="4"]').tap()
        expect(shelf.locator("#labMixedStatus")).to_contain_text("Шар №4")
        expect(phone.locator("#lab-two")).to_have_attribute("data-ball-equipment","pool-57")
    finally:
        phone.close()
