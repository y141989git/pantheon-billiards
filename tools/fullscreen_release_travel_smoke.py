"""Verify the fullscreen build note and distinguish the scale from actual travel."""
import re
from playwright.sync_api import expect


def check_fullscreen_release_travel(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        page.goto(url + "#lab")
        badge = page.locator("#labFullscreenVersion")
        expect(badge).to_be_hidden()
        page.locator("#labFullscreen").click()
        expect(badge).to_be_visible()
        assert badge.bounding_box()["x"] < 24
        expect(page.locator("#labFullscreenChanges > span")).to_have_count(3)
        for row in page.locator("#labFullscreenChanges > span").all():
            expect(row).to_be_visible()
        close = page.locator("#labFocusExit").bounding_box()
        assert close["x"] > 1250
        page.locator("#labFocusBar [data-reality=exact]").click()
        page.locator("#labReadyToggle").click()
        page.locator('[data-ready-action="advanced"]').click()
        page.locator("#labStrongDraw45").click()
        page.locator("#labPower").evaluate("el => { el.value = '2.37'; el.dispatchEvent(new Event('input')); }")
        expect(page.locator("#labPullValue")).to_have_text("2,37 · 53%")
        expect(page.locator("#labPowerReference")).to_have_text(re.compile(r"Ориентир битка: 8,1[34] м"))
        expect(page.locator("#labShotTravel")).to_have_text("Путь за удар: биток — · чужой —")
        board = page.locator("#labTable").bounding_box()
        page.locator("#labStrike").click()
        expect(page.locator("#labShotTravel")).to_have_text(
            re.compile(r"Путь за удар: биток [0-9]+,[0-9]{2} м · чужой [0-9]+,[0-9]{2} м"), timeout=18000)
        actual = page.locator("#labShotTravel").text_content()
        assert "8,14 м" not in actual and not actual.endswith("чужой 0,00 м"), actual
        assert page.locator("#labTable").bounding_box() == board
        page.locator("#labTable").focus()
        page.keyboard.press("q")
        expect(page.locator("#labShotTravel")).to_have_text("Путь за удар: биток — · чужой —")
    finally:
        page.close()
