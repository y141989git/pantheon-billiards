"""Exercise the actual drag tray and the two ways to finish a real stroke."""
import re
from playwright.sync_api import expect


def check_training_tray(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    failures = []
    page.on("pageerror", lambda error: failures.append(str(error)))
    try:
        page.goto(url + "#lab")
        page.evaluate("""async() => {
            const {field}=await import('./table.js?v=186');
            const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
            const layout={cue:to(1.75,.875),one:to(2.98,.875)};
            localStorage.setItem('onbill-session-type-v1','training');
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(
              {layout,initial:layout,heading:0,power:.75,mode:'free',
               striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
        }""")
        page.reload()
        page.locator("#labFullscreen").click()
        board = page.locator("#labTable")
        tray = page.locator("#labTrainingTray")
        start = page.locator("#labTrainingTrayStart")
        before_frame = board.bounding_box()
        tray.locator("summary").click()
        expect(start).to_be_disabled()
        expect(tray.locator("[data-training-tray-slot]")).to_have_count(8)

        def xy(table, x, y):
            return table.evaluate("""(svg,[x,y])=>{
              const p=new DOMPoint(52+x*684/3.5,53+y*342/1.75).matrixTransform(svg.getScreenCTM());
              return [p.x,p.y];
            }""", [x, y])

        existing = page.locator("#lab-one")
        existing_pos = existing.get_attribute("transform")
        pose = [(0.65,.32),(1.2,.32), (2.12,.64),(2.62,.64),
                (0.65,1.35),(1.2,1.35), (2.12,1.35),(2.62,1.35)]

        def slot(i):
            return tray.locator(f"[data-training-tray-slot='{i}']")

        def drag(i, x, y):
            slot(i).scroll_into_view_if_needed()
            b = slot(i).bounding_box()
            page.mouse.move(b["x"]+b["width"]/2, b["y"]+b["height"]/2)
            page.mouse.down()
            page.mouse.move(*xy(board, x, y), steps=7)
            page.mouse.up()

        drag(0, 2.98, .875)  # Existing ball must not be overwritten.
        expect(slot(0)).to_have_attribute("data-state", "available")
        drag(0, *pose[0])
        expect(slot(0)).to_have_attribute("data-state", "placed")
        slot(1).click()  # Tap / click placement alternative.
        expect(slot(1)).to_have_attribute("aria-pressed", "true")
        page.mouse.click(*xy(board, *pose[1]))
        expect(slot(1)).to_have_attribute("data-state", "placed")
        for i in range(2, 8):
            drag(i, *pose[i])
            expect(slot(i)).to_have_attribute("data-state", "placed")
        expect(tray.locator("[data-state=placed]")).to_have_count(8)
        expect(start).to_be_enabled()
        assert existing.get_attribute("transform") == existing_pos
        assert board.bounding_box() == before_frame
        expect(page.locator("#labSpeedMode")).not_to_be_checked()
        start.click()
        expect(page.locator("#labStriker")).to_have_value("two")
        expect(page.locator("#labTarget")).to_have_value("ball3")
        expect(page.locator("#labShotCounter")).to_have_text("0 / 0")
        expect(page.get_by_text("Б1", exact=True).last).to_be_visible()
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость", timeout=8000)
        page.keyboard.press("Space")  # Durably advance while balls roll, even with Speed mode off.
        expect(page.locator("#labStriker")).to_have_value("ball4", timeout=5000)
        expect(page.locator("#labTarget")).to_have_value("ball5")
        expect(page.locator("#labShotCounter")).to_have_text("1 / 1")
        expect(page.locator("#lab-ball3")).to_be_visible()  # pair 1 intentionally missed the pocket
        assert existing.get_attribute("transform") == existing_pos
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость", timeout=8000)
        expect(page.locator("#labStriker")).to_have_value("ball6", timeout=17000)  # ordinary waiting
        expect(page.locator("#labTarget")).to_have_value("ball7")
        expect(page.locator("#labShotCounter")).to_have_text("2 / 2")
        assert existing.get_attribute("transform") == existing_pos
        assert board.bounding_box() == before_frame
        assert not failures, failures
    finally:
        page.close()

    mobile=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True)
    try:
        mobile.goto(url+"#lab")
        mobile.locator("#labFullscreen").tap()
        expect(mobile.locator("#labPanel")).to_have_class(re.compile(r"\blabLandscape\b"))
        mtray=mobile.locator("#labTrainingTray")
        mtray.locator("summary").tap()
        mb=mobile.locator("#labTable")
        slot=mtray.get_by_role("button",name="Биток 1")
        slot.tap()
        expect(slot).to_have_attribute("aria-pressed","true")
        mobile.touchscreen.tap(*xy(mb,.65,.32))
        expect(slot).to_have_attribute("data-state","placed")
        expect(mtray.locator("#labTrainingTrayStart")).to_be_disabled()
    finally:
        mobile.close()
