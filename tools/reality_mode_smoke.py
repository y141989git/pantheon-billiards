"""Check fullscreen mode placement, accessible hints and persisted selection."""
from playwright.sync_api import expect

def check_reality_mode(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    failures = []
    page.on("pageerror", lambda error: failures.append(str(error)))
    try:
        page.goto(url + "#lab")
        expect(page.locator("#labPanel")).to_be_visible()
        page.locator("#labFullscreen").click()
        bar = page.locator("#labFocusBar")
        expect(bar).to_be_visible()
        exact = bar.locator('[data-reality="exact"]')
        realistic = bar.locator('[data-reality="realistic"]')
        expect(exact).to_have_attribute("aria-pressed", "true")
        assert exact.bounding_box()["x"] + exact.bounding_box()["width"] < bar.locator("#labFocusMenuOpen").bounding_box()["x"]
        exact.hover()
        expect(bar.get_by_role("tooltip")).to_contain_text("без случайных ошибок")
        realistic.hover()
        expect(bar.get_by_role("tooltip")).to_contain_text("Монте-Карло")
        realistic.click()
        expect(realistic).to_have_attribute("aria-pressed", "true")
        expect(exact).to_have_attribute("aria-pressed", "false")
        assert page.evaluate("localStorage.getItem('pantheon-reality-v1')") == "realistic"
        bar.locator("#labFocusMenuOpen").click()
        expect(page.locator('[data-focus-action="labFocusRealistic"]')).to_have_attribute("aria-pressed", "true")
        page.locator('[data-focus-action="labFocusExact"]').click()
        expect(exact).to_have_attribute("aria-pressed", "true")
        assert not failures, failures
    finally:
        page.close()
