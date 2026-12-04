"""Endpoint ghosts use the actual colors and sizes of both distinct white balls."""
from playwright.sync_api import expect


def check_stop_endpoint(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":920},service_workers="block")
    try:
        page.goto(url+"#lab",wait_until="domcontentloaded")
        expect(page.locator("#labStrike")).to_be_enabled()
        page.evaluate("""async () => {
          const {field}=await import('./table.js?v=214-appearance');
          const cv=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
          const layout={one:cv(.394402985,.338541667),two:cv(2.402985075,.591145833)};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
           layout,initial:layout,mode:'free',striker:'one',target:'two',
           heading:Math.atan2(100,743),power:2.68,side:8.9/33.5,vertical:-17.7/33.5,
           params:{squirtDegrees:1,roll:.018,slide:.20,railRestitution:.82,cueElevation:0,rubberCompression:0}
          }));
        }""")
        page.reload(wait_until="domcontentloaded")
        markers=page.locator("#labTable [data-predicted-stop]")
        cue=page.locator('#labTable [data-predicted-stop="cue"]')
        obj=page.locator('#labTable [data-predicted-stop="object"]')
        expect(cue).to_be_visible(timeout=15000)
        expect(obj).to_be_visible()
        expect(cue).to_have_attribute("data-stop-ball","one")
        expect(obj).to_have_attribute("data-stop-ball","two")
        for marker in (cue,obj):
            expect(marker).to_have_attribute("data-stop-ball-color","white")
            expect(marker).to_have_attribute("fill","url(#lab-white)")
            expect(marker).to_have_attribute("opacity",".53")
            assert abs(float(marker.get_attribute("r"))-684*.0335/3.5)<1e-5
        expect(page.locator("#labStopReport")).to_contain_text("Прогноз остановки")
        page.locator("#labStopZone").evaluate("el=>el.click()")
        expect(page.locator("#labStopZone")).not_to_be_checked()
        expect(cue).to_be_hidden()
        expect(obj).to_be_hidden()
        page.reload(wait_until="domcontentloaded")
        expect(page.locator("#labStopZone")).not_to_be_checked()
        expect(markers).to_have_count(2)
    finally:
        page.close()
