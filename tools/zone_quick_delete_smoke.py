"""A saved table markup zone is editable without switching to markup tools."""
from playwright.sync_api import expect


def check_zone_quick_delete(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":920},service_workers="block")
    try:
        page.goto(url+"#lab",wait_until="domcontentloaded")
        expect(page.locator("#labStrike")).to_be_enabled()
        page.evaluate("""() => {
          const layout={cue:[520,224],one:[280,224]};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
           layout,initial:layout,striker:'cue',target:'one',heading:Math.PI,power:2.5,mode:'free',
           marks:[{kind:'zone',color:'yellow',a:[77,72],b:[163,143]},
                  {kind:'zone',color:'white',origin:'exercise',a:[197,80],b:[250,155]}]
          }));
        }""")
        page.reload(wait_until="domcontentloaded")
        zone=page.locator("#labTable [data-quick-zone]")
        expect(zone).to_have_count(1)
        p=zone.evaluate("""e=>{
          const rect=e.getBBox(), pt=new DOMPoint(rect.x+rect.width*.5,rect.y)
           .matrixTransform(e.getScreenCTM());
          return {x:pt.x,y:pt.y};
        }""")
        page.mouse.click(p["x"],p["y"])
        dismiss=page.get_by_role("button",name="Удалить зону")
        expect(dismiss).to_be_visible()
        expect(page.locator("#labStatus")).to_contain_text("Зона выделена")
        dismiss.click()
        expect(zone).to_have_count(0)
        expect(page.locator("#labStatus")).to_have_text("Объект удалён.")
        page.reload(wait_until="domcontentloaded")
        expect(zone).to_have_count(0)
        expect(page.locator("#labStrike")).to_be_enabled()
    finally:
        page.close()
