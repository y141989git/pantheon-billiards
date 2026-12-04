"""Cue-ball motion telemetry in the public shot lab."""
import re
from playwright.sync_api import expect

def check_speed_trace(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    failures = []
    page.on("pageerror", lambda error: failures.append(str(error)))
    try:
        page.goto(url+"#lab")
        expect(page.locator("#labPanel")).to_be_visible()
        page.locator("#labReadyToggle").click()
        page.locator('[data-ready-action="advanced"]').click()
        page.locator("#labStrongDraw45").click()
        page.locator("#labAnalysisToggle").evaluate("el=>el.click()")
        page.locator("#labStrike").click()
        reading = page.locator("#labSpeedTraceReading")
        expect(reading).to_have_text(re.compile(r"Старт 5,24 м/с"), timeout=10000)
        chart = page.locator("#labSpeedTrace")
        expect(chart).to_be_visible()
        expect(chart.locator("circle").first.locator("title")).to_have_text(re.compile("Соударение"))
        assert chart.locator("path").last.get_attribute("d").count("L") > 4
        assert not failures, failures
    finally:
        page.close()
