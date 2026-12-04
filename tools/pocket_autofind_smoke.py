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
        expect(table.locator('[data-pocket-number="BL"]')).to_have_text("Луза 6")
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
    finally:
        page.close()
