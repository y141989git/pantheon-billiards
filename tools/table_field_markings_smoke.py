"""Verify the five field lines, appearance toggle and Slow Mo synchronization."""
from playwright.sync_api import expect

SELECTOR = "[data-table-field-markings]"
GEOMETRY = [
    [223, 53, 223, 395], [394, 53, 394, 395], [565, 53, 565, 395],
    [52, 224, 223, 224], [565, 224, 736, 224],
]


def _check_shape(group):
    lines = group.locator("[data-field-marking-line]").evaluate_all(
        "(lines)=>lines.map(l=>['x1','y1','x2','y2'].map(key=>+l.getAttribute(key)))"
    )
    assert lines == GEOMETRY, lines
    expect(group).to_have_attribute("pointer-events", "none")


def check_table_field_markings(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        page.goto(url + "#lab")
        page.evaluate("""async () => {
            const {field}=await import('./table.js');
            const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
            const layout={cue:to(1.75,.93),one:to(1.75,.36)};
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                layout,initial:layout,heading:-Math.PI/2,mode:'free',power:1,
                striker:'cue',target:'one',side:0,vertical:0,reality:'exact'
            }));
        }""")
        page.reload()
        table = page.locator("#labTable")
        marks = table.locator(SELECTOR)
        toggle = page.locator("#labTableMarkings")
        expect(marks).to_be_visible()
        _check_shape(marks)
        page.locator("#labClothToggle").click()
        expect(toggle).to_be_checked()
        cue = table.locator("#lab-cue")
        cue_before = cue.get_attribute("transform")
        pocket = table.locator('[data-pocket-shape="TM"]')
        opening_before = pocket.get_attribute("data-opening-mm")
        toggle.uncheck()
        expect(marks).to_be_hidden()
        assert cue.get_attribute("transform") == cue_before
        assert pocket.get_attribute("data-opening-mm") == opening_before
        page.locator("#labTableModel").select_option("liverpool-iii")
        expect(table).to_have_attribute("data-table-model", "liverpool-iii")
        expect(marks).to_be_hidden()
        toggle.check()
        expect(marks).to_be_visible()
        page.locator("#labLiverpoolCloth").select_option("mustard")
        expect(table).to_have_attribute("data-cloth-theme", "mustard")
        _check_shape(marks)
        toggle.uncheck()
        page.locator("#labClothClose").click()
        table.focus()
        page.keyboard.press("Space")
        expect(page.locator("#labMissReview")).to_have_attribute("data-outcome", "pot", timeout=12000)
        page.keyboard.press("s")
        lens = page.locator("#labContactLens")
        expect(lens).to_be_visible(timeout=7000)
        lens_marks = lens.locator(SELECTOR)
        expect(lens_marks).to_have_count(1)
        _check_shape(lens_marks)
        expect(lens_marks).to_have_attribute("display", "none")
        page.reload()
        page.locator("#labClothToggle").click()
        expect(toggle).not_to_be_checked()
        expect(marks).to_be_hidden()
    finally:
        page.close()

    page = browser.new_page(viewport={"width": 844, "height": 390}, is_mobile=True, has_touch=True)
    try:
        page.goto(url + "#lab")
        page.locator("#labFullscreen").tap()
        cloth = page.locator("#labClothToggle")
        if not cloth.is_visible():
            page.locator("#labMenuToggle").tap()
        cloth.tap()
        table = page.locator("#labTable")
        marks = table.locator(SELECTOR)
        toggle = page.get_by_label("Разметка стола", exact=True)
        expect(toggle).to_be_checked()
        toggle.tap()
        expect(toggle).not_to_be_checked()
        expect(marks).to_be_hidden()
        toggle.tap()
        expect(marks).to_be_visible()
        _check_shape(marks)
    finally:
        page.close()
