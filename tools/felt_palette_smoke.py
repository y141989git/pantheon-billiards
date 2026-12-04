"""Test immediate visual feedback, both table models and persistence."""
from playwright.sync_api import expect


def check_felt_palette(browser, url):
    for width, height, touch in [(1440, 900, False), (844, 390, True), (390, 844, True)]:
        page = browser.new_page(viewport={"width": width, "height": height},
                                has_touch=touch, service_workers="block")
        page.set_default_timeout(7000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        try:
            page.goto(url + "#lab")
            if touch and page.locator("#labFullscreen").is_visible():
                page.locator("#labFullscreen").tap()
            cloth_toggle = page.locator("#labClothToggle")
            if touch and not cloth_toggle.is_visible():
                page.locator("#labMenuToggle").tap()
            cloth_toggle.click()
            page.locator("#labFeltAdvanced summary").click()
            table = page.locator("#labTable")
            picker = page.locator("#labFeltPicker")
            field = page.locator("#labFeltHex")
            roll = page.locator("#labClothRoll")
            expect(picker).to_be_visible()
            hue = page.locator("#labFeltHue")
            hue.focus()
            hue.press("End")
            expect(table).to_have_attribute("data-cloth-theme", "custom")
            expect(field).not_to_have_value("#0b8059")
            roll_value = roll.input_value()
            picker.evaluate("e=>{e.value='#db4370';e.dispatchEvent(new Event('input',{bubbles:true}))}")
            expect(table).to_have_attribute("data-custom-felt", "#db4370")
            expect(field).to_have_value("#db4370")
            field.fill("#123abc")
            expect(table.locator("#lab-cloth stop").nth(1)).to_have_attribute("stop-color", "#123abc")
            expect(table.locator("#lab-liverpool-felt stop").nth(1)).to_have_attribute("stop-color", "#123abc")
            page.locator("#labTableModel").select_option("liverpool-iii")
            expect(table).to_have_attribute("data-custom-felt", "#123abc")
            expect(roll).to_have_value(roll_value)
            if not field.is_visible():
                page.locator("#labClothToggle").evaluate("b=>b.click()")
            field.fill("#12")
            field.press("Enter")
            expect(field).to_have_attribute("aria-invalid", "true")
            expect(table).to_have_attribute("data-custom-felt", "#123abc")
            field.fill("#aBc")
            field.press("Enter")
            expect(field).to_have_value("#aabbcc")
            page.reload()
            expect(table).to_have_attribute("data-custom-felt", "#aabbcc")
            page.locator("#labClothToggle").evaluate("b=>b.click()")
            expect(field).to_have_value("#aabbcc")
            page.locator("#labFeltAdvanced summary").click()
            page.locator("#labFeltReset").click()
            expect(table).not_to_have_attribute("data-cloth-theme", "custom")
            expect(roll).to_have_value(roll_value)
            assert not errors, errors
        finally:
            page.close()
