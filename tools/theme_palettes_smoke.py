"""One shared theme across the fullscreen simulator and the site's main page."""
from playwright.sync_api import expect

def check_theme_palettes(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":900}, service_workers="block")
    try:
        page.goto(url)
        page.locator("#coachToggle").click()
        tile=page.locator("#labThemeFull")
        close=page.locator("#labFocusExit")
        expect(tile).to_be_visible()
        assert tile.bounding_box()["x"]<close.bounding_box()["x"]
        tile.click()
        picker=page.locator("#labThemePicker")
        expect(picker).to_be_visible()
        expect(picker.locator("[data-palette-choice]")).to_have_count(4)
        root=page.locator("html")
        colors=set()
        for choice in ["blue","green","violet","gray"]:
            picker.locator(f'[data-palette-choice="{choice}"]').click()
            expect(root).to_have_attribute("data-theme-palette",choice)
            colors.add(root.evaluate("e=>getComputedStyle(e).getPropertyValue('--surface-f4faff').trim()"))
        assert len(colors)==4
        picker.locator('[data-theme-choice="dark"]').click()
        expect(root).to_have_attribute("data-theme","dark")
        expect(picker.locator('[data-palette-choice="gray"]')).to_have_attribute("aria-pressed","true")
        page.locator("#labTable").click(position={"x":30,"y":170})
        expect(picker).to_be_hidden()
        page.reload()
        expect(root).to_have_attribute("data-theme","dark")
        expect(root).to_have_attribute("data-theme-palette","gray")
        if not tile.is_visible(): page.locator("#coachToggle").click()
        page.locator("#labQuietToggle").click()
        quiet=page.locator("#labThemeQuiet")
        expect(quiet).to_be_hidden()
        page.locator("#labQuietMenu").click()
        expect(quiet).to_be_visible()
        quiet.click()
        picker.locator('[data-theme-choice="light"]').click()
        expect(root).to_have_attribute("data-theme","light")
        page.keyboard.press("Escape")
        expect(picker).to_be_hidden()
        expect(page.locator("#labQuietMenu")).to_be_focused()
        page.locator("#labQuietClose").click()
        expect(root).to_have_attribute("data-theme-palette","gray")
    finally:
        page.close()
