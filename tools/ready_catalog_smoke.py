"""Browser smoke for scalable cards with additive placements."""
from playwright.sync_api import expect

def check_ready_catalog(browser, url):
    page = browser.new_page(viewport={"width": 1280, "height": 780})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    free = "JSON.parse(localStorage.getItem('pantheon-free-table-v1'))"
    try:
        page.goto(url)
        page.locator("#coachToggle").click()
        ready = page.locator("#labReadyToggle")
        dialog = page.locator("#labReadyCatalog")
        ready.click()
        expect(dialog).to_be_visible()
        expect(dialog.locator("[data-ready-card]")).to_have_count(17)
        expect(dialog.locator("[data-ready-card] svg")).to_have_count(17)
        expect(ready).to_have_css("background-color", "rgb(221, 245, 157)")
        assert dialog.bounding_box()["width"] >= 850
        page.keyboard.press("Escape")
        expect(dialog).to_be_hidden()
        expect(ready).to_be_focused()
        before = page.evaluate(free)["layout"]
        ready.click()
        dialog.locator('[data-ready-card="half-top"]').click()
        expect(dialog).to_be_hidden()
        after = page.evaluate(free)
        added = set(after["layout"]) - set(before)
        assert len(added) == 2 and after["striker"] in added and after["target"] in added, after
        assert {k: after["layout"][k] for k in before} == before, after
        expect(page.locator("#labCutValue")).to_contain_text("50%")
        expect(page.locator("#labStatus")).to_contain_text("удар не выполнен")
        ready.click()
        dialog.locator('[data-ready-card="scatter"]').click()
        expect(dialog).to_be_hidden()
        assert len(page.evaluate(free)["layout"]) == len(after["layout"]) + 6
        ready.click()
        dialog.locator('[data-ready-card="scatter"]').click()
        expect(dialog).to_be_hidden()
        stored = page.evaluate(free)
        assert len(stored["layout"]) == 16, stored
        ready.click()
        dialog.locator('[data-ready-card="scatter"]').click()
        expect(dialog.locator(".labReadyCatalogStatus")).to_contain_text("На полке не хватает свободных шаров")
        assert page.evaluate(free) == stored
        dialog.locator(".labReadyCatalogClose").click()
        ready.click()
        dialog.locator('[data-ready-action="advanced"]').click()
        expect(page.locator("#labReadyPositions")).to_be_visible()
        expect(page.locator("#labBreak2615")).to_be_visible()
        page.locator("#labReadyClose").click()
        ready.click()
        dialog.locator('[data-ready-card="exercises"]').click()
        expect(page.locator("#labExercisePicker")).to_be_visible()
        page.locator("#labExerciseClose").click()
        page.locator('button[data-session-type="game"]:visible').first.click()
        ready.click()
        dialog.locator('[data-ready-card="french-left"]').click()
        expect(dialog.locator(".labReadyCatalogStatus")).to_contain_text("доступно в тренировке")
        assert page.evaluate(free) == stored
        dialog.locator(".labReadyCatalogClose").click()
        page.locator('button[data-session-type="training"]:visible').first.click()
        page.locator("#labClear").click()
        ready.click()
        abricol=dialog.locator('[data-ready-card="any-abricol"]')
        expect(abricol).to_have_attribute("title",__import__("re").compile(r"сначала касается борта"))
        abricol.click()
        expect(dialog).to_be_hidden(timeout=12000)
        first=page.evaluate(free)
        expect(page.locator("#labStatus")).to_contain_text("подтверждено в идеальном режиме")
        ready.click()
        abricol.click()
        expect(dialog).to_be_hidden(timeout=12000)
        second=page.evaluate(free)
        assert len(second["layout"])==4 and all(second["layout"][k]==v for k,v in first["layout"].items()),(first,second)
        assert abs(second["angle"]-first["angle"])>.02 or abs(second["power"]-first["power"])>.02
        page.locator("#labTable").focus()
        page.keyboard.press("Space")
        expect(page.locator("#labNext")).to_be_enabled(timeout=22000)
        assert second["striker"] not in page.evaluate(free)["layout"],second
        expect(page.locator("#labPocketReport")).to_contain_text("→ Луза")
        assert not errors, errors
    finally:
        page.close()

    for width, height in ((844, 390), (390, 844)):
        page=browser.new_page(viewport={"width": width, "height":height}, has_touch=True, is_mobile=True)
        try:
            page.goto(url)
            page.locator("#coachToggle").click(force=True)
            page.locator("#labFullscreen").click()
            expect(page.locator("#labPanel")).to_have_class(__import__("re").compile(r"\blabLandscape\b"))
            page.locator("#labReadyToggle").tap()
            dialog=page.locator("#labReadyCatalog")
            expect(dialog).to_be_visible()
            b=dialog.bounding_box()
            assert b["x"]>=0 and b["y"]>=0 and b["x"]+b["width"]<=width+.5 and b["y"]+b["height"]<=height+.5,(width,height,b)
            dialog.locator('[data-ready-card="stop-top"]').tap()
            expect(dialog).to_be_hidden()
            expect(page.locator("#labStatus")).to_contain_text("Клапштос")
        finally:
            page.close()
