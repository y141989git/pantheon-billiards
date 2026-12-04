"""Use the real manual button, current hotkeys and integrated engine passport."""
from playwright.sync_api import expect


def check_simulator_manual(browser, url):
    for width,height,touch in [(1440,900,False),(844,390,True),(390,844,True)]:
        page=browser.new_page(viewport={"width":width,"height":height},has_touch=touch,
                              service_workers="block")
        errs=[]
        page.on("pageerror",lambda e: errs.append(str(e)))
        try:
            page.goto(url + "#lab")
            if touch and page.locator("#labFullscreen").is_visible():
                page.locator("#labFullscreen").tap()
            if not touch:
                page.locator("#labQuickKeys").click()
                page.locator("#labCustomKeys summary").click()
                page.locator('[data-custom-key-for="labStrike"]').select_option("KeyK")
                page.locator("#labHotkeysClose").click()
            button=page.locator("#labInstruction")
            button.click()
            dialog=page.locator("#labSimulatorManual")
            expect(dialog).to_be_visible()
            expect(dialog.get_by_role("button",name="Физический движок",exact=True)).to_be_visible()
            if not touch:
                expect(dialog.locator('[data-manual-key="labStrike"]').first).to_contain_text("K")
                old=page.locator("#labStatus").text_content()
                page.keyboard.press("k")
                expect(page.locator("#labStatus")).to_have_text(old)
            expect(dialog).to_contain_text("Американка")
            expect(dialog).to_contain_text("ещё не доступны")
            dialog.locator('[data-manual-section="aim"]').click()
            expect(dialog.locator('[data-manual-diagram="cuts"] .onbillManualCutDisk')).to_have_count(7)
            dialog.locator('[data-manual-section="stroke"]').click()
            expect(dialog.locator('[data-manual-diagram="power"] svg')).to_have_count(3)
            expect(dialog.locator('[data-manual-diagram="strike-points"] svg')).to_have_count(1)
            expect(dialog.locator('[data-manual-diagram="squirt-swerve"] svg')).to_have_count(1)
            expect(dialog).to_contain_text("1,25°")
            scale=dialog.locator('[data-manual-speed="scale"]')
            expect(scale.locator("tbody tr")).to_have_count(5)
            expect(scale).to_contain_text("2,95")
            expect(scale).to_contain_text("5,24")
            match=dialog.locator('[data-manual-speed="match"]')
            expect(match.locator("tbody tr")).to_have_count(6)
            expect(match.get_by_text("Выше шкалы",exact=True)).to_have_count(2)
            expect(match).to_contain_text("4,9–5,2")
            expect(dialog).to_contain_text("4,6–4,8 м/с")
            assert scale.evaluate("e=>e.getBoundingClientRect().width <= e.parentElement.clientWidth"), (width, height)

            dialog.locator('[data-manual-section="engine"]').click()
            expect(dialog.locator(".onbillManualPassport .engineGuide")).to_be_visible()
            assert dialog.evaluate("e=>e.getBoundingClientRect().right<=innerWidth+1")
            dialog.get_by_role("button",name="Закрыть инструкцию").click()
            expect(dialog).to_be_hidden()
            assert not errs, errs
        finally:
            page.close()
