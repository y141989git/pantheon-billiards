"""Broadcast-table appearance switches independently from equipment and position."""
import re
import re
from playwright.sync_api import expect


def check_match_tv(browser, url):
    for mobile in (False, True):
        size = {"width": 844, "height": 390} if mobile else {"width": 1440, "height": 900}
        page = browser.new_page(viewport=size, has_touch=mobile, service_workers="block")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        try:
            page.goto(url + "#lab")
            table = page.locator("#labTable")
            expect(table).to_be_visible()

            def geometry():
                return table.evaluate("""el=>({
                    mouths:[...el.querySelectorAll('[data-pocket-shape]')].map(e=>e.getAttribute('data-opening-mm')),
                    balls:[...el.querySelectorAll('[data-ball]')].map(e=>e.getAttribute('transform')),
                    ballSet:el.getAttribute('data-ball-set')
                })""")

            if mobile:
                page.evaluate("localStorage.setItem('onbill-table-model','match-tv')")
                page.reload()
                page.locator("#labFullscreen").tap()
                expect(page.locator("#labPanel")).to_have_class(re.compile("labLandscape"))
            else:
                saved = geometry()
                page.locator("#labClothToggle").click()
                page.locator("#labClothPreset").select_option("mustard")
                expect(table).to_have_attribute("data-cloth-theme", "mustard")
                page.locator("#labTableModel").select_option("match-tv")
                expect(page.locator("#labMatchTvInfo")).to_have_js_property("hidden", False)
                assert geometry() == saved

            expect(table).to_have_attribute("data-table-model", "match-tv")
            expect(table).to_have_attribute("data-cloth-theme", "broadcast")
            expect(table.locator("#lab-match-tv-felt stop").nth(1)).to_have_attribute("stop-color", "#008776")
            assert table.locator("[data-rail-furniture=match-tv]").evaluate(
                "el=>getComputedStyle(el.parentElement).display!=='none'")
            assert table.locator("[data-table-decor=standard]").first.evaluate(
                "el=>getComputedStyle(el).display==='none'")
            assert len(geometry()["mouths"]) == 6
            if not mobile:
                page.locator("#labFeltAdvanced summary").click()
                edit = page.locator("#labFeltHex")
                edit.evaluate("""el=>{el.value="#126891";el.dispatchEvent(new InputEvent("input",{bubbles:true}));}""")
                expect(table).to_have_attribute("data-custom-felt", "#126891")
                page.locator("#labFeltReset").click()
                expect(table).to_have_attribute("data-cloth-theme", "broadcast")
                page.locator("#labTableModel").select_option("standard")
                expect(table).to_have_attribute("data-cloth-theme", "mustard")
                page.locator("#labTableModel").select_option("match-tv")
                page.reload()
                expect(table).to_have_attribute("data-table-model", "match-tv")
            assert not errors, errors
        finally:
            page.close()
