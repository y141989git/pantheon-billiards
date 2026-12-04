"""A changed-power bank still fires, and a lost keyboard release cannot lock the lab."""
from playwright.sync_api import expect


def check_charge_recovery(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":920},service_workers="block")
    try:
        page.goto(url+"#lab",wait_until="domcontentloaded")
        board=page.locator("#labTable")
        status=page.locator("#labStatus")
        shot=page.locator("#labStrike")
        modes=page.locator(".labRealityModes [data-reality=realistic]")
        page.locator("#labReadyToggle").click()
        dialog=page.locator("#labReadyCatalog")
        dialog.locator("#labReadyAddExisting").check()
        dialog.locator('[data-ready-card="any-duplet"]').click()
        expect(dialog).to_be_hidden(timeout=12000)
        expect(status).to_contain_text("Любой дуплет")
        assert page.evaluate("Object.keys(JSON.parse(localStorage.getItem('pantheon-free-table-v1')).layout).length")==4
        original=page.locator("#labPower").input_value()
        original_angle=page.locator("#labAngle").input_value()
        board.focus()
        page.keyboard.down("Space")
        expect(page.locator("#labPull")).to_have_class(__import__('re').compile(r"charging"))
        page.wait_for_timeout(500)
        page.keyboard.up("Space")
        expect(status).to_contain_text("Начальная скорость",timeout=12000)
        expect(status).to_contain_text("попадание не гарантировано")
        assert page.locator("#labPower").input_value()!=original
        assert page.locator("#labAngle").input_value()==original_angle
        page.locator("#labSpeedMode").evaluate("el=>el.checked=true")
        page.keyboard.press("Space")
        page.locator("#labSpeedMode").evaluate("el=>el.checked=false")
        expect(shot).to_be_enabled(timeout=22000)

        # Simulate the missing release of a physical key. Escape cancels the
        # charge and no second strike may be recorded or triggered.
        board.dispatch_event("keydown",{"code":"Space","key":" ","bubbles":True})
        expect(shot).to_be_disabled()
        expect(modes).to_be_disabled()
        page.keyboard.press("Escape")
        expect(shot).to_be_enabled()
        expect(modes).to_be_enabled()
        expect(status).to_have_text("Набор силы отменён.")
        assert page.evaluate("JSON.parse(localStorage.getItem('pantheon-shots-v1')).length")==1

        # A new nonrepeating press recovers even when the previous keyup
        # was consumed without a blur, key cancellation or Escape.
        board.dispatch_event("keydown",{"code":"Space","key":" ","bubbles":True})
        expect(shot).to_be_disabled()
        page.keyboard.press("Enter")
        expect(status).to_contain_text("Начальная скорость",timeout=12000)
    finally:
        page.close()
