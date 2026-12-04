"""A rejected object ball in Ideal still gets an on-rail replay."""
from playwright.sync_api import expect


def check_near_pocket_replay(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":900})
    try:
        page.goto(url+"#lab")
        page.evaluate("""async() => {
          const {field}=await import('./table.js?v=175');
          const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
          const layout={cue:to(1.77,.93),one:to(1.77,.14)};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(
             {layout,initial:layout,heading:-Math.PI/2,mode:'free',power:3,
              striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
        }""")
        page.reload()
        table=page.locator("#labTable")
        expect(page.locator("#labReality")).to_have_value("exact")
        table.focus()
        page.keyboard.press("Space")
        expect(page.locator("#labLiveReplay")).to_have_attribute("data-rail-pocket","TM",timeout=5500)
        expect(page.locator("#labMissReview")).to_have_attribute("data-outcome","miss",timeout=17000)
        expect(page.locator("#labMissReason")).to_contain_text("губку")
        button=page.locator("#labRailReplay")
        expect(button).to_have_attribute("data-replay-outcome","miss")
        expect(button).to_have_attribute("data-rail-pocket","TM")
        button.click()
        expect(table).to_have_attribute("data-replay-phase","setup")
        expect(page.locator("#labMissLens")).to_have_attribute("data-focus","jaw",timeout=12000)
        expect(table).to_have_attribute("data-replay-resolution","jaw",timeout=7000)
        expect(button).to_be_visible(timeout=5000)
    finally:
        page.close()
