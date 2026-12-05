"""Chromium regression coverage for the power scale and its shortcuts."""
from playwright.sync_api import expect


def check_shift_power(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        page.goto(url + "#lab")
        table = page.locator("#labTable")
        power = page.locator("#labPower")
        status = page.locator("#labStatus")
        expect(table).to_be_visible()
        table.focus()
        get_power = lambda: float(power.input_value())
        wait_power = lambda comparison: page.wait_for_function(
            "()=> +document.querySelector('#labPower').value " + comparison)
        base = get_power()
        page.keyboard.press("ArrowUp")
        assert round(get_power() - base, 2) == .05
        page.keyboard.press("Shift+ArrowDown")
        assert round(get_power() - base, 2) == .04
        page.keyboard.down("Space")
        wait_power("=== 4.5")
        page.keyboard.down("Shift")
        wait_power("< 4.20")
        before = get_power()
        assert 0 < before < 4.20
        page.keyboard.up("Shift")
        wait_power(f"> {before + .08}")
        # Capture scale immediately before the app's keyup handler: the
        # release must not add the unseen fraction since the last frame.
        page.evaluate("""window.addEventListener('keyup', event => {
          if (event.code === 'Space') window.lastPowerDraw = document.querySelector('#labPower').value;
        }, true)""")
        page.keyboard.up("Space")
        expect(status).to_contain_text("Начальная скорость", timeout=5000)
        final = float(page.evaluate("window.lastPowerDraw"))
        assert get_power() == final
        page.keyboard.press("q")
        assert get_power() == final

        page.keyboard.down("Space")
        wait_power("> .40")
        page.keyboard.down("Shift")
        wait_power("=== 0")
        page.keyboard.up("Shift")
        wait_power("> .15")
        page.keyboard.down("Shift")
        wait_power("=== 0")
        page.keyboard.up("Space")
        page.keyboard.up("Shift")
        expect(status).to_contain_text("Сила 0: удара нет.")
        assert get_power() == 0

        page.keyboard.press("ArrowUp")
        page.keyboard.press("Space")
        expect(status).to_contain_text("Начальная скорость", timeout=5000)
        assert get_power() == .05
        assert not errors, errors
    finally:
        page.close()
