"""Appearance changes labels only, and the choice survives reload."""
from playwright.sync_api import expect


def check_pocket_label_modes(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":900},service_workers="block")
    try:
        page.goto(url + "#lab")
        table=page.locator("#labTable")
        lower=table.locator('[data-pocket-number="BL"]')
        hit=table.locator('[data-pocket-hit="BL"]')
        expect(table).to_have_attribute("data-pocket-labels","rim")
        expect(lower).to_have_text("6")
        shape=hit.get_attribute("d")
        page.locator("#labClothToggle").click()
        chooser=page.locator("#labPocketLabels")
        expect(chooser).to_have_value("rim")
        chooser.select_option("inside")
        expect(table).to_have_attribute("data-pocket-labels","inside")
        expect(lower).to_have_text("6")
        inside=lower.evaluate("e=>[e.getAttribute('x'),e.getAttribute('y')]")
        chooser.select_option("felt")
        expect(table).to_have_attribute("data-pocket-labels","felt")
        expect(lower).to_have_text("6")
        assert lower.evaluate("e=>[e.getAttribute('x'),e.getAttribute('y')]")!=inside
        assert hit.get_attribute("d")==shape
        expect(lower).to_have_css("pointer-events","none")
        color=lower.evaluate("e=>getComputedStyle(e).fill")
        page.locator("#labFeltAdvanced summary").click()
        page.locator("#labFeltHex").fill("#e8bfd1")
        expect(table).to_have_attribute("data-custom-felt","#e8bfd1")
        assert lower.evaluate("e=>getComputedStyle(e).fill")!=color
        page.locator("#labTableModel").select_option("liverpool-iii")
        expect(table).to_have_attribute("data-pocket-labels","felt")
        page.reload()
        expect(table).to_have_attribute("data-pocket-labels","felt")
        page.locator("#labClothToggle").click()
        expect(chooser).to_have_value("felt")
        chooser.select_option("rim")
        expect(lower).to_have_text("6")
    finally:
        page.close()
