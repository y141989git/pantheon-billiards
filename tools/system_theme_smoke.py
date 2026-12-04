"""Automatic colour scheme, manual override and shared simulator settings."""
from playwright.sync_api import expect


def check_system_theme(browser, url):
    page=browser.new_page(viewport={"width":1440,"height":900}, color_scheme="light", service_workers="block")
    try:
        page.goto(url)
        root=page.locator("html")
        expect(root).to_have_attribute("data-theme","light")
        page.locator("#homeSettingsToggle").click()
        home=page.locator("#homeSettings")
        expect(home.locator('[data-theme-choice="system"]')).to_have_attribute("aria-pressed","true")
        page.emulate_media(color_scheme="dark")
        expect(root).to_have_attribute("data-theme","dark")
        home.locator('[data-theme-choice="light"]').click()
        expect(root).to_have_attribute("data-theme","light")
        page.emulate_media(color_scheme="light")
        page.emulate_media(color_scheme="dark")
        expect(root).to_have_attribute("data-theme","light")
        page.reload()
        expect(root).to_have_attribute("data-theme","light")
        page.goto(url+"#lab")
        page.locator("#labFullscreen").click()
        page.locator("#labThemeFull").click()
        panel=page.locator("#labThemePicker")
        panel.locator('[data-palette-choice="violet"]').click()
        panel.locator('[data-theme-choice="system"]').click()
        expect(root).to_have_attribute("data-theme","dark")
        expect(root).to_have_attribute("data-theme-palette","violet")
        page.emulate_media(color_scheme="light")
        expect(root).to_have_attribute("data-theme","light")
        expect(root).to_have_attribute("data-theme-palette","violet")
        page.reload()
        expect(root).to_have_attribute("data-theme","light")
        page.emulate_media(color_scheme="dark")
        expect(root).to_have_attribute("data-theme","dark")
    finally:
        page.close()
