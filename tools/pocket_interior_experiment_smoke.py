"""Opt-in training wall experiment is recorded and shown in an actual replay."""
from playwright.sync_api import expect


def check_pocket_interior_experiment(browser, url):
    page=browser.new_page(viewport={"width":1440,"height":920},service_workers="block")
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    try:
        page.goto(url+"#lab")
        board=page.locator("#labTable")
        expect(board).to_be_visible()
        experiment=page.locator("#labPocketInteriorExperiment")
        page.locator("#labSettingsToggle").click()
        expect(experiment).to_be_visible()
        expect(experiment).not_to_be_checked()
        experiment.check()
        expect(page.locator("#labStatus")).to_contain_text("включена опытная физика")
        page.locator("#labExtrasClose").click()
        page.locator("#labReadyToggle").click()
        page.locator('#labReadyCatalog [data-ready-card="iron-finish"]').click()
        expect(page.locator("#labPower")).to_have_value("4.5")
        board.focus()
        page.keyboard.press("Space")
        expect(page.locator("#labPocketReport")).to_contain_text("Луза 3",timeout=12000)
        expect(page.locator("#labNext")).to_be_enabled(timeout=12000)
        page.wait_for_function("""() => {
            const h=JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]').at(-1);
            return h?.before?.params?.pocketInterior==='planar-interior-v1';
        }""")
        page.keyboard.press("s")
        lens=page.locator("#labMissLens")
        expect(lens).to_be_visible(timeout=12000)
        opt=lens.locator("#labPocketInteriorLens")
        expect(opt).to_be_checked()
        expect(opt).to_be_visible()
        art=lens.locator("[data-pocket-interior-art]")
        expect(art).to_be_visible(timeout=12000)
        for surface in ('inside-left','inside-right','back'):
            expect(art.locator('[data-interior-wall="'+surface+'"]')).to_be_visible()
        expect(lens.locator('[data-pocket-interior-contact]')).to_contain_text("Задняя стенка",timeout=12000)
        opt.uncheck()
        expect(art).to_be_hidden()
        page.keyboard.press("Escape")
        expect(lens).to_be_hidden()
        page.locator(".labToolbarSession [data-session-type=game]").evaluate("el=>el.click()")
        expect(experiment).to_be_disabled()
        assert not errors,errors
    finally:
        page.close()
