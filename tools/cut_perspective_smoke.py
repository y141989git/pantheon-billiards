"""Cue-eye perspective stays synchronized across full and compact cut controls."""
from playwright.sync_api import expect


def check_cut_perspective(browser, url):
    page=browser.new_page(viewport={"width":1440,"height":920},service_workers="block")
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    try:
        page.goto(url+"#lab")
        page.locator("#labReadyToggle").click()
        page.locator('#labReadyCatalog [data-ready-card="iron-finish"]').click()
        normal=page.locator("#labCutGraphic")
        compact=page.locator("#labQuietCutGraphic")
        board=page.locator("#labTable")
        expect(normal).to_have_attribute("data-cut-view","level")
        expect(normal.locator("circle:not([id])").first).to_have_attribute("r","32")
        normal.locator("+ .labCutProjection input[value=depth]").evaluate("el=>el.click()")
        expect(normal).to_have_attribute("data-cut-view","depth")
        expect(normal.locator("[data-cut-rays] path")).to_have_count(6)
        expect(normal.locator("[data-cut-distance]")).to_contain_text(" м")
        def geometry(locator):
            return locator.evaluate("""g=>({
              circles:[...g.querySelectorAll('circle')].slice(0,3).map(e=>[...['cx','cy','r']].map(k=>Number(e.getAttribute(k)))),
              rays:[...g.querySelectorAll('[data-cut-rays] path')].map(e=>e.getAttribute('d')),
              distance:g.querySelector('[data-cut-distance]').textContent
            })""")
        full=geometry(normal)
        far,_,near=full["circles"]
        assert far[1]<near[1] and far[2]<near[2],full
        board.focus()
        page.keyboard.press("g")
        expect(compact).to_have_attribute("data-cut-view","depth")
        expect(page.locator("#labQuietRight")).to_be_visible()
        assert geometry(compact)==full
        page.locator("#labQuietRight").click()
        expect(normal).to_be_visible()
        assert geometry(normal)==geometry(compact)
        normal.locator("+ .labCutProjection input[value=level]").evaluate("el=>el.click()")
        expect(normal).to_have_attribute("data-cut-view","level")
        expect(compact).to_have_attribute("data-cut-view","level")
        expect(normal.locator("circle:not([id])").first).to_have_attribute("r","32")
        expect(normal.locator("[data-cut-rays]")).to_be_hidden()
        assert not errors,errors
    finally:
        page.close()
