"""Exercise the new max through the public setup, scale, shot and restore."""
import re
from playwright.sync_api import expect


def check_power45(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    failures = []
    page.on("pageerror", lambda error: failures.append(str(error)))
    try:
        page.goto(url+"#lab")
        expect(page.locator("#labPanel")).to_be_visible()
        page.locator("#labReadyToggle").click()
        page.locator('[data-ready-action="advanced"]').click()
        page.locator("#labStrongDraw45").click()
        power = page.locator("#labPower")
        pull = page.locator("#labPull")
        expect(power).to_have_value("4.5")
        expect(pull).to_have_attribute("aria-valuemax", "4.5")
        expect(page.locator(".labScaleLane .labPowerLabels span").first).to_have_text("4,5")
        expect(page.locator("#labTipMM")).to_contain_text("-14.7")
        page.locator("#labStrike").click()
        expect(page.locator("#labStatus")).to_have_text(re.compile(r"Начальная скорость 5\.24 м/с"), timeout=10000)
        page.locator("#labTable").focus()
        page.keyboard.press("p")
        expect(power).to_have_value("4.5")
        assert not failures, failures
    finally:
        page.close()
