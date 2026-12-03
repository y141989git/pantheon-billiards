"""Focused Chromium verification for the visual pocket selector."""
from playwright.sync_api import expect


def check_pocket_gallery(browser, url, output):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        page.goto(url)
        page.locator("#labClothToggle").click()
        options = page.locator("#labPocketProfile")
        gallery = page.locator("#labPocketGallery")
        expect(gallery.locator("button")).to_have_count(3)
        expect(gallery.locator("svg")).to_have_count(6)
        for profile, labels, corner, middle in [
            ("strict", "Строгий", 71, 81),
            ("normal", "Нормальный", 72, 82),
            ("worn", "Ведро", 79, 90),
        ]:
            card = gallery.locator(f'button[data-pocket-gallery-profile="{profile}"]')
            expect(card).to_contain_text(labels)
            expect(card.locator('[data-pocket-thumbnail="TL"]')).to_have_attribute("data-opening-mm", str(corner))
            expect(card.locator('[data-pocket-thumbnail="TM"]')).to_have_attribute("data-opening-mm", str(middle))
            card.click()
            expect(card).to_have_attribute("aria-pressed", "true")
            expect(gallery.locator("button[aria-pressed=true]")).to_have_count(1)
            expect(options).to_have_value(profile)
            expect(page.locator('#labTable [data-pocket-shape="TL"]')).to_have_attribute("data-opening-mm", str(corner))
            expect(page.locator('#labTable [data-pocket-shape="TM"]')).to_have_attribute("data-opening-mm", str(middle))
        expect(page.locator("#labStatus")).to_contain_text("Ведро")
        expect(page.locator("#labSidebarPocketProfile")).to_have_value("worn")
        gallery.screenshot(path=output / "pocket-gallery-desktop.png")
        page.reload()
        page.locator("#labClothToggle").click()
        expect(options).to_have_value("worn")
        expect(gallery.locator('button[data-pocket-gallery-profile="worn"]')).to_have_attribute("aria-pressed", "true")
    finally:
        page.close()

    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    try:
        page.goto(url)
        toggle = page.locator("#labClothToggle")
        if toggle.is_visible():
            toggle.click()
        else:
            # The original appearance switch may live in the mobile menu.
            page.locator("#labFullscreen").click()
            tools = page.locator("#labMenuToggle")
            if not toggle.is_visible():
                tools.click()
            toggle.click()
        gallery = page.locator("#labPocketGallery")
        expect(gallery).to_be_visible()
        expect(gallery.locator("svg")).to_have_count(6)
        assert gallery.evaluate("el => el.scrollWidth <= el.clientWidth + 1")
        gallery.screenshot(path=output / "pocket-gallery-phone.png")
    finally:
        page.close()
