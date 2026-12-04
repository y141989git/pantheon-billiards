"""Two training shortcuts populate the actual table without an automatic shot."""
from playwright.sync_api import expect


def check_training_quick(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900}, service_workers="block")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        page.goto(url + "#lab")
        page.locator("#labFullscreen").click()
        quick = page.locator("#labTrainingQuick")
        any_ball = quick.get_by_role("button", name="Любой шар", exact=True)
        scatter = quick.get_by_role("button", name="Любая расстановка", exact=True)
        table = page.locator("#labTable")
        tray = page.locator("#labTrainingTray")
        striker = page.locator("#labStriker option")
        status = page.locator("#labStatus")
        expect(quick).to_be_visible()
        expect(tray).to_be_hidden()
        frame = table.bounding_box()
        history = page.evaluate("localStorage.getItem('pantheon-shots-v1')")
        page.evaluate("window.originalRandomForTrainingTest=Math.random")
        for value, label in ((.1, "Любой чужой"), (.8, "Любой свой")):
            # Control only the category coin toss. The worker must still find
            # and physically verify an existing randomized candidate.
            page.evaluate("v=>{Math.random=()=>v;}", value)
            any_ball.click()
            expect(page.locator("#labSource")).to_contain_text(label, timeout=16000)
            expect(status).to_contain_text("подтверждено в идеальном режиме")
            expect(status).to_contain_text("удар не выполнен")
            expect(striker).to_have_count(2)
            expect(page.locator("#labReadyNextVariant")).to_be_hidden()
        page.evaluate("Math.random=window.originalRandomForTrainingTest")
        scatter.click()
        expect(status).to_contain_text("новая расстановка")
        count = striker.count()
        assert 2 <= count <= 16
        scatter.click()
        expect(status).to_contain_text("новая расстановка")
        assert 2 <= striker.count() <= 16
        assert striker.count() != count
        assert page.evaluate("localStorage.getItem('pantheon-shots-v1')") == history
        expect(tray).to_be_hidden()
        current = table.bounding_box()
        assert all(abs(frame[k] - current[k]) < 1 for k in frame), (frame, current)
        page.locator("#labReadyToggle").click()
        page.locator("#labReadyCatalog [data-ready-action=series]").click()
        expect(tray).to_be_visible()
        expect(tray).to_have_attribute("open", "")
        expect(striker).to_have_count(0)
        expect(tray.locator("[data-state=available]")).to_have_count(8)
        page.locator("#labTrainingTrayReturn").click()
        expect(tray).to_be_hidden()
        page.locator("#labPanel [data-session-type=game]:visible").first.click()
        expect(quick).to_be_hidden()
        assert not errors, errors
    finally:
        page.close()

    phone = browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True, is_mobile=True, service_workers="block")
    try:
        phone.goto(url + "#lab")
        phone.locator("#labFullscreen").tap()
        quick = phone.locator("#labTrainingQuick")
        expect(quick).to_be_visible()
        assert quick.evaluate("""el=>[...el.querySelectorAll('button')].every(b=>
          b.clientWidth>0&&b.scrollWidth<=b.clientWidth+1&&b.clientHeight>=30)""")
        quick.get_by_role("button", name="Любая расстановка", exact=True).tap()
        expect(phone.locator("#labStatus")).to_contain_text("новая расстановка")
        expect(phone.locator("#labTrainingTray")).to_be_hidden()
    finally:
        phone.close()
