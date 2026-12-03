"""Check the cloth-roll UI, calibration synchronization, and physics consumers."""
from playwright.sync_api import expect


def check_cloth_roll(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    try:
        page.goto(url + "#lab")
        expect(page.locator("#labPanel")).to_be_visible()
        page.locator("#labClothToggle").click()
        select = page.locator("#labClothRoll")
        roll = page.locator("#labRoll")
        expect(select).to_have_value("0.018")
        select.select_option("0.013")
        expect(roll).to_have_value("0.013")
        page.reload()
        page.locator("#labClothToggle").click()
        expect(select).to_have_value("0.013")
        select.select_option("0.023")
        expect(roll).to_have_value("0.023")
        page.locator("#labClothClose").click()
        toggle = page.locator("#labMatchProfile")
        change_match = "(e,on)=>{e.checked=on;e.dispatchEvent(new Event('change'))}"
        toggle.evaluate(change_match, True)
        page.locator("#labClothToggle").click()
        expect(select).to_be_disabled()
        expect(page.locator("#labClothRollHelp")).to_contain_text("0,0078")
        page.locator("#labClothClose").click()
        toggle.evaluate(change_match, False)
        roll.evaluate("e=>{e.value='0.019';e.dispatchEvent(new Event('input'))}")
        page.locator("#labClothToggle").click()
        expect(select).to_have_value("custom")
        select.select_option("0.023")
        page.locator("#labClothClose").click()

        # Use a straight, solitary cue to compare the prediction clock with
        # the shot archived by the live engine. Skip only the animation.
        page.evaluate("""async () => {
          const {field,scale}=await import('./table.js');
          const layout={cue:[field.x+40*scale,field.y+875*scale]};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
              layout,initial:layout,heading:0,mode:'free',power:2,
              striker:'cue',target:'',side:0,vertical:0,reality:'exact',
          }));
        }""")
        page.reload()
        page.locator("#labClothToggle").click()
        expect(select).to_have_value("0.023")
        page.locator("#labClothClose").click()
        speed = page.locator("#labSpeedMode")
        speed.evaluate("e=>{e.checked=true;e.dispatchEvent(new Event('change'))}")
        page.locator("#labPredict").click()
        expect(page.locator("#labStatus")).to_contain_text("8.6 с")
        page.locator("#labStrike").click()
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
        page.locator("#labTable").focus()
        page.keyboard.press("Space")
        page.wait_for_function("""() => JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]')
          .some(s=>s.before?.params?.roll===0.023)""")
        assert not errors, errors
    finally:
        page.close()
