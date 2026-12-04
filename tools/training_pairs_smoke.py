"""A training series uses visibly placed balls on a single live table."""
from playwright.sync_api import expect


def check_training_pairs(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    failures = []
    page.on("pageerror", lambda error: failures.append(str(error)))
    try:
        # Seed two non-intersecting straight shots, using established training fixtures.
        page.goto(url + "#lab")
        page.evaluate("""async() => {
            const {field}=await import('./table.js?v=186');
            const {straightSetup}=await import('./straight-setups.js?v=144');
            const {equipmentPhysics}=await import('./equipment-profiles.js?v=162');
            const cfg=equipmentPhysics({ballSet:'super-pro-67'});
            const left=straightSetup('corner-left',cfg),right=straightSetup('corner-right',cfg);
            const balls=[...left.balls,...right.balls.map((b,i)=>({...b,id:i?'ball3':'two'}))];
            const layout=Object.fromEntries(balls.map(({id,x,y})=>[id,[field.x+x*field.w/3.5,field.y+y*field.h/1.75]]));
            localStorage.setItem('onbill-session-type-v1','training');
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(
              {layout,initial:layout,heading:left.preset.heading,power:1.35,mode:'free',
               striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
        }""")
        page.reload()
        ready = page.locator("#labReadyToggle")
        drill = page.locator("#labTrainingPairs")
        status = page.locator("#labTrainingProgress")
        start = page.locator("#labTrainingStart")
        tags = page.locator("#labTable [data-training-series-tags]")
        strike = page.locator("#labStrike")
        two = page.locator("#lab-two")
        before = two.get_attribute("transform")
        ready.click()
        page.locator('[data-ready-action="advanced"]').click()
        drill.locator("summary").click()
        expect(page.locator("#labTrainingCue")).to_have_value("cue")
        expect(page.locator("#labTrainingTarget")).to_have_value("one")
        page.locator("#labTrainingAddPair").click()
        page.locator("#labTrainingCue").select_option("two")
        page.locator("#labTrainingTarget").select_option("ball3")
        page.locator("#labTrainingAddPair").click()
        expect(drill.locator("[data-training-pair]")).to_have_count(2)
        drill.get_by_role("button", name="Изменить пару 2").click()
        expect(page.locator("#labTrainingCue")).to_have_value("two")
        expect(page.locator("#labTrainingTarget")).to_have_value("ball3")
        page.locator("#labTrainingAddPair").click()
        start.click()
        expect(page.locator("#labReadyPositions")).to_be_hidden()
        expect(tags).to_have_text("Б1Ц1")
        expect(page.locator("#labStriker")).to_have_value("cue")
        expect(page.locator("#labTarget")).to_have_value("one")
        strike.evaluate("el=>el.click()")  # Native activation, no CI-dependent mouse hold.
        expect(page.locator("#labStriker")).to_have_value("two", timeout=12000)
        expect(page.locator("#lab-one")).to_have_css("display", "none")
        assert two.get_attribute("transform") == before
        expect(tags).to_have_text("Б2Ц2")
        expect(page.locator("#labTarget")).to_have_value("ball3")
        expect(page.locator("#lab-ball3")).to_be_visible()
        strike.evaluate("el=>el.click()")  # Native activation, no CI-dependent mouse hold.
        expect(page.locator("#labStatus")).to_contain_text("Серия завершена: забито 2 из 2", timeout=12000)
        expect(page.locator("#lab-ball3")).to_have_css("display", "none")
        expect(tags).to_be_hidden()
        ready.click()
        page.locator('[data-ready-action="advanced"]').click()
        expect(status).to_contain_text("Серия завершена: забито 2 из 2")
        start.click()  # No teleports if the old pair is now missing.
        ready.click()
        page.locator('[data-ready-action="advanced"]').click()
        expect(status).to_contain_text("Нет шара на столе")
        page.locator("#labTrainingSkip").click()
        ready.click()
        page.locator('[data-ready-action="advanced"]').click()
        expect(status).to_contain_text("Пара 2 из 2")
        page.locator("#labReadyClose").click()
        page.locator(".labToolbarSession [data-session-type=game]").click()
        ready.click()
        page.locator('[data-ready-action="advanced"]').click()
        expect(drill).to_be_hidden()
        assert not failures, failures
    finally:
        page.close()

    mobile = browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True, is_mobile=True)
    try:
        mobile.goto(url + "#lab")
        mobile.locator("#labFullscreen").tap()
        expect(mobile.locator("#labPanel")).to_have_class(__import__("re").compile(r"\blabLandscape\b"))
        ready = mobile.locator("#labReadyToggle")
        drill = mobile.locator("#labTrainingPairs")
        ready.tap()
        mobile.locator('[data-ready-action="advanced"]').tap()
        drill.locator("summary").tap()
        expect(mobile.locator("#labTrainingCue")).to_have_value("cue")
        expect(mobile.locator("#labTrainingTarget")).to_have_value("one")
        mobile.locator("#labTrainingAddPair").tap()
        expect(drill.locator("[data-training-pair]")).to_have_count(1)
        mobile.locator("#labTrainingStart").tap()
        expect(mobile.locator("#labReadyPositions")).to_be_hidden()
        expect(mobile.locator("[data-training-series-tags]")).to_have_text("Б1Ц1")
    finally:
        mobile.close()
