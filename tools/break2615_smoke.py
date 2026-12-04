"""Open the public break, inspect the dial, and trigger the calibrated launch."""
import re
from playwright.sync_api import expect


def check_break2615(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        page.goto(url + "#lab")
        expect(page.locator("#labPanel")).to_be_visible()
        expect(page.locator("#labTipClock text")).to_have_count(12)
        expect(page.locator("#labTipClock text").first).to_have_text("12")
        page.locator("#labReadyToggle").click()
        page.locator('[data-ready-action="advanced"]').click()
        page.locator("#labBreak2615").click()
        expect(page.locator("#labStatus")).to_contain_text("на час")
        expect(page.locator("#labTarget")).to_have_value("ball15")
        expect(page.locator("#lab-one")).to_be_visible()
        expect(page.locator("#lab-ball15")).to_be_visible()
        page.locator("#labReadyToggle").click()
        page.locator('[data-ready-action="advanced"]').click()
        page.locator("#labBreak2615Play").click()
        expect(page.locator("#labStatus")).to_have_text(re.compile(r"5\.05 м/с \(оценка по видео\)"),timeout=10000)
        page.locator("#labTable").focus()
        page.keyboard.press("p")
        expect(page.locator("#labPower")).to_have_value("4.5")
        assert not errors, errors
    finally:
        page.close()


def check_lower_right_break(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        page.goto(url + "#lab")
        page.locator("#labReadyToggle").click()
        page.locator('[data-ready-action="advanced"]').click()
        page.locator("#labBreakLowerRight").click()
        expect(page.locator("#labStatus")).to_have_text(re.compile(r"4,5.*3 часа.*33 см.*5,24 м/с.*падает в №4"))
        expect(page.locator("#labTarget")).to_have_value("ball15")
        expect(page.locator("#lab-cue")).to_be_visible()
        page.locator("#labTable").focus()
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("5.24 м/с", timeout=10000)
        expect(page.locator("#lab-cue")).to_be_hidden(timeout=9000)
        assert not errors, errors
    finally:
        page.close()
