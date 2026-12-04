"""Check real desktop and mobile simulator placement permissions."""
from playwright.sync_api import expect
import re


def check_game_training(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("Object.defineProperty(Navigator.prototype,'platform',{get:()=>'MacIntel'})")
    try:
        page.goto(url + "#lab")
        p = page.locator("#labPanel")
        game = p.locator(".labToolbarSession [data-session-type=game]")
        train = p.locator(".labToolbarSession [data-session-type=training]")
        table = page.locator("#labTable")
        cue = page.locator("#lab-cue")
        obj = page.locator("#lab-one")
        extra = page.locator("#lab-two")
        spot = lambda n: n.get_attribute("transform")
        expect(train).to_have_attribute("aria-pressed", "true")
        expect(cue).to_be_visible()
        expect(obj).to_be_visible()
        expect(extra).to_have_css("display", "none")
        expect(page.locator("#labReality")).to_have_value("exact")
        game.click()
        expect(game).to_have_attribute("aria-pressed", "true")
        expect(train).to_have_attribute("aria-pressed", "false")
        expect(page.locator("#labShelf")).to_be_hidden()
        expect(page.locator("#labClear")).to_be_disabled()
        start = spot(cue)
        table.evaluate("""table=>table.scrollIntoView({block:'center'})""")
        def drag(n):
            b = n.bounding_box()
            x,y = b["x"]+b["width"]/2,b["y"]+b["height"]/2
            page.mouse.move(x,y)
            page.mouse.down()
            page.mouse.move(x+28,y+20,steps=5)
            page.mouse.up()
        drag(cue)
        assert spot(cue)==start
        table.focus()
        for key in ("n", "h", "Control+ArrowLeft", "z+ArrowRight"):
            if key == "z+ArrowRight":
                page.keyboard.down("z")
                page.keyboard.press("ArrowRight")
                page.keyboard.up("z")
            else:
                page.keyboard.press(key)
        expect(extra).to_have_css("display", "none")
        assert spot(cue)==start
        expect(page.locator("#labReality")).to_have_value("exact")
        obj.click()
        expect(page.locator("#labTarget")).to_have_value("one")
        obj.click(click_count=3)
        expect(page.locator("#labStriker")).to_have_value("one")
        expect(page.locator("#labRemove")).to_be_disabled()
        page.keyboard.press("b")
        expect(obj).to_be_visible()
        cue.click()
        expect(page.locator("#labTarget")).to_have_value("cue")
        page.locator(".labRealityModes [data-reality=realistic]").click()
        expect(game).to_have_attribute("aria-pressed", "true")
        expect(page.locator("#labReality")).to_have_value("realistic")
        page.locator(".labRealityModes [data-reality=exact]").click()
        table.focus()
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=10000)
        table.focus()
        page.keyboard.press("p")
        expect(page.locator("#labStriker")).to_have_value("one")
        expect(game).to_have_attribute("aria-pressed","true")
        page.reload()
        expect(game).to_have_attribute("aria-pressed","true")
        table.focus()
        page.keyboard.press("f")
        full = p.locator(".labFocusSession")
        expect(full).to_be_visible()
        expect(full.locator("[data-session-type=game]")).to_have_attribute("aria-pressed","true")
        full.locator("[data-session-type=training]").click()
        expect(full.locator("[data-session-type=training]")).to_have_attribute("aria-pressed","true")
        page.locator("#labFocusExit").click()
        expect(train).to_have_attribute("aria-pressed","true")
        expect(page.locator("#labShelf")).to_be_visible()
        drag(cue)
        assert spot(cue)!=start
        table.focus()
        page.keyboard.press("n")
        expect(extra).to_be_visible()
        expect(page.locator("#labRemove")).to_have_attribute("aria-keyshortcuts", "B")
        page.keyboard.press("Control+b")
        expect(extra).to_be_visible()
        page.keyboard.press("b")
        expect(extra).to_have_css("display", "none")
        expect(cue).to_be_visible()
        expect(obj).to_be_visible()
        # Explicit selection wins over higher numbers; subsequent B presses
        # remove the remaining numbered balls in descending order.
        for _ in range(3):
            page.keyboard.press("n")
        three, four = page.locator("#lab-ball3"), page.locator("#lab-ball4")
        expect(four).to_be_visible()
        extra.click()
        page.keyboard.press("b")
        expect(extra).to_have_css("display","none")
        expect(four).to_be_visible()
        for ball in (four,three,obj):
            page.keyboard.press("b")
            expect(ball).to_have_css("display","none")
        page.keyboard.press("b")
        expect(cue).to_be_visible()
        expect(page.locator("#labRemove")).to_be_disabled()
        assert not errors, errors
    finally:
        page.close()

    page = browser.new_page(viewport={"width": 820, "height": 390},is_mobile=True,has_touch=True)
    try:
        page.goto(url + "#lab")
        page.locator("#labFullscreen").click()
        p=page.locator("#labPanel")
        expect(p).to_have_class(re.compile("labLandscape"))
        btn=p.locator(".labToolbarSession [data-session-type=game]")
        expect(btn).to_be_visible()
        btn.click()
        expect(btn).to_have_attribute("aria-pressed","true")
        expect(page.locator("#labShelf")).to_be_hidden()
    finally:
        page.close()
