"""Check the actual pocket click path on the reconstructed lower-left position."""
from playwright.sync_api import expect


def check_pocket_autofind(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        page.goto(url)
        page.evaluate("""async () => {
            const {field}=await import('./table.js?v=152');
            const xy=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
            const layout={cue:xy(3.3027,1.7075),one:xy(.2732,1.6224)};
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                layout,initial:layout,heading:-2.7,mode:'free',power:1.09,
                striker:'cue',target:'',side:0,vertical:0,reality:'exact'
            }));
        }""")
        page.reload()
        table = page.locator("#labTable")
        expect(table.locator('[data-pocket-number="BL"]')).to_have_text("6")
        expect(page.locator("#labTarget")).to_have_value("")
        pocket = table.locator('[data-pocket-hit="BL"]')
        pocket.dblclick()
        menu = page.locator("#labPocketPlans")
        expect(menu).to_be_visible()
        direct = menu.get_by_role("button", name="Чужой", exact=True)
        expect(direct).to_be_enabled(timeout=14000)
        expect(direct).to_contain_text("Белый 1")
        direct.click()
        expect(menu).to_be_hidden()
        expect(page.locator("#labTarget")).to_have_value("one")
        expect(page.locator("#labStatus")).to_contain_text("прицел, сила и точка выставлены")
        # Without explicit selection, the dynamic target readout may be on
        # White 2 but the nearest legitimate TL object plan is White 1.
        page.evaluate("""async () => {
            const {field}=await import('./table.js?v=174');
            const xy=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
            const layout={cue:xy(.8,.65),one:xy(.18,.18),two:xy(.28,.18)};
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                layout,initial:layout,heading:Math.atan2(-.47,-.52),mode:'free',power:2.5,
                striker:'cue',target:'',side:0,vertical:0,reality:'exact'
            }));
        }""")
        page.reload()
        expect(page.locator("#labTarget")).to_have_value("two")
        pocket = table.locator('[data-pocket-hit="TL"]')
        pocket.dblclick()
        expect(direct).to_contain_text("Белый 1", timeout=14000)
        menu.get_by_role("button", name="Закрыть варианты удара").click()

        # When White 2 was clicked, aim direction/first contact may move
        # to White 1 but the solver must not quietly substitute it.
        table.locator("#lab-two").click()
        page.locator("#labAngle").evaluate("""el => {
            el.value=-144.5;
            el.dispatchEvent(new Event('input',{bubbles:true}));
        }""")
        expect(page.locator("#labTarget")).to_have_value("one")
        pocket.dblclick()
        expect(menu.get_by_role("status")).to_contain_text("Выбранный шар: Белый 2", timeout=14000)
        expect(direct).to_be_disabled()
        assert "Белый 1" not in menu.locator(".labPlanChoices").inner_text()
        menu.get_by_role("button", name="Закрыть варианты удара").click()
        # A viable explicit choice still applies settings without striking.
        table.locator("#lab-one").click()
        pocket.dblclick()
        expect(direct).to_contain_text("Белый 1", timeout=14000)
        direct.click()
        expect(page.locator("#labTarget")).to_have_value("one")
        expect(page.locator("#labStatus")).to_contain_text("прицел, сила и точка выставлены")
    finally:
        page.close()
