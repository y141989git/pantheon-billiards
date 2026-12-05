"""Exercise the ready stop shot and genuine reverse spin during live and replay."""
from playwright.sync_api import expect


def check_stop_shot_101(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        page.goto(url + "#lab")
        page.locator("#labReadyToggle").click()
        page.locator('[data-ready-action="advanced"]').click()
        page.locator("#labStopShot101").click()
        expect(page.locator("#labPower")).to_have_value("3.05")
        expect(page.locator("#labTarget")).to_have_value("ball6")
        status = page.locator("#labStatus")
        expect(status).to_contain_text("2,50 → 0,09 м/с")
        expect(status).to_contain_text("Средняя подтверждена")
        table = page.locator("#labTable")
        table.focus()
        page.keyboard.press("Space")
        expect(status).to_contain_text("3.58 м/с", timeout=7000)
        expect(page.locator("#lab-ball6")).to_be_hidden(timeout=7000)
        expect(page.locator("#lab-cue")).to_be_visible()
        expect(page.locator("#labReplay")).to_be_enabled(timeout=7000)
        table.focus()
        page.keyboard.press("r")
        telemetry = page.locator("#labStopSpinReadout")
        expect(telemetry).to_contain_text("обратное вращение", timeout=8000)
        expect(telemetry).to_have_attribute("data-phase", "before")
        expect(telemetry).to_have_attribute("data-spin", "reverse")
        expect(telemetry).to_have_attribute("data-phase", "after", timeout=8000)
        assert not errors, errors
    finally:
        page.close()
