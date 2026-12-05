"""Compare real replay data through the separate page and back into OnBill."""
from playwright.sync_api import expect


def check_engine_compare(browser, url):
    for width in (1440, 390):
        page = browser.new_page(viewport={"width": width, "height": 880},
                                has_touch=width == 390, service_workers="block")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        try:
            if width == 1440:
                page.goto(url)
                page.get_by_role("button", name="Меню сайта").click()
                entry = page.get_by_role("navigation", name="Разделы OnBill").get_by_role("link", name="Версии движка", exact=True)
                expect(entry).to_be_visible()
                entry.click()
            else:
                page.goto(url + "engine-compare.html?case=volodin-mironova-11554")
                expect(page.locator("#ec-case")).to_have_value("volodin-mironova-11554")
            expect(page.locator("#ec-viewer")).to_be_visible()
            page.locator("#ec-case").select_option("zverev-volodin-2033-B")
            expect(page.locator("#ec-before-speed")).to_have_text("2,78 м/с")
            expect(page.locator("#ec-after-speed")).to_have_text("3,05 м/с")
            expect(page.locator("#ec-rate")).to_have_value("0.25")
            page.locator("#ec-impact").click()
            expect(page.locator("#ec-time")).to_have_value("0.27")
            page.locator("#ec-play").click()
            page.wait_for_function('Number(document.querySelector("#ec-time").value)>.27')
            page.locator("#ec-case").select_option("volodin-grankin-2242")
            expect(page.locator("#ec-before-speed")).to_have_text("2,42 м/с")
            expect(page.locator("#ec-after-speed")).to_have_text("2,42 м/с")
            expect(page.locator("#ec-source")).to_be_visible()
            expect(page.locator("#ec-versions")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            link = page.locator("#ec-simulator")
            assert link.get_attribute("href").endswith("#lab")
            link.click()
            expect(page.locator("#labTable")).to_be_visible()
            assert not errors, errors
        finally:
            page.close()
