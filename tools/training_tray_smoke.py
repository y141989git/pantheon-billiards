"""Enter the 4×2 series from an occupied table, play it, then restore the table."""
import re
from playwright.sync_api import expect


def xy(table, x, y):
    return table.evaluate("""(svg,[x,y])=>{
      const p=new DOMPoint(52+x*684/3.5,53+y*342/1.75).matrixTransform(svg.getScreenCTM());
      return [p.x,p.y];
    }""", [x, y])


def open_series(page, touch=False):
    ready=page.locator("#labReadyToggle")
    action=page.locator("#labReadyCatalog [data-ready-action=series]")
    if touch:
        ready.tap()
        action.tap()
    else:
        ready.click()
        action.click()
    expect(page.locator("#labTrainingTray")).to_have_attribute("open", "")


def check_training_tray(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    failures = []
    page.on("pageerror", lambda error: failures.append(str(error)))
    try:
        page.goto(url + "#lab")
        page.evaluate("""async() => {
            const {field}=await import('./table.js?v=186');
            const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
            const ids=['cue','one','two',...Array.from({length:9},(_,i)=>'ball'+(i+3))];
            const layout=Object.fromEntries(ids.map((id,i)=>[id,to(.45+(i%4)*.7,.32+Math.floor(i/4)*.48)]));
            const marks=[{kind:'zone',a:to(2.6,.6),b:to(3.2,1.3),color:'yellow'}];
            const saved={layout,initial:layout,heading:1.04,power:.75,mode:'free',
               striker:'cue',target:'one',side:.05,vertical:.15,reality:'exact',marks};
            localStorage.setItem('onbill-session-type-v1','training');
            localStorage.setItem('onbill-cue-finish-v1','burgundy');
            localStorage.setItem('pantheon-shots-v1',JSON.stringify([{before:saved,after:saved,savedAt:1}]));
            localStorage.setItem('onbill-favorite-shots-v1',JSON.stringify([{id:'untouched-local-favorite'}]));
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(saved));
        }""")
        page.reload()
        page.locator("#labFullscreen").click()
        board = page.locator("#labTable")
        tray = page.locator("#labTrainingTray")
        summary = page.locator("#labTrainingTrayOpen")
        start = page.locator("#labTrainingTrayStart")
        before_frame = board.bounding_box()
        existing=page.locator("#lab-ball11")
        existing_pos=existing.get_attribute("transform")
        expect(existing).to_be_visible()
        expect(page.locator("#labShotCounter")).to_have_text("1 / 1")
        saved_free=page.evaluate("localStorage.getItem('pantheon-free-table-v1')")
        saved_fav=page.evaluate("localStorage.getItem('onbill-favorite-shots-v1')")
        saved_history=page.evaluate("localStorage.getItem('pantheon-shots-v1')")
        assert saved_free and '"ball11"' in saved_free
        expect(tray).to_be_hidden()  # Only an explicit catalogue action opens a new series.
        expect(existing).to_be_visible()
        page.mouse.move(*xy(board,.25,.21))
        page.mouse.down()
        page.mouse.move(*xy(board,.67,.45),steps=6)
        page.mouse.up()
        expect(board.locator("[data-boxed-ball]")).to_have_count(1)
        open_series(page)
        expect(existing).to_have_css("display", "none")
        expect(board.locator("[data-boxed-ball]")).to_have_count(0)
        expect(board.locator("[data-ball-marquee]")).to_have_attribute("display","none")
        expect(board.locator('rect[fill="#ffdd5e"]')).to_have_count(0)
        expect(page.locator("#labStriker")).to_have_value("")
        expect(page.locator("#labTarget")).to_have_value("")
        expect(tray.locator("[data-state=available]")).to_have_count(8)
        expect(tray.get_by_text("На полке не хватает",exact=False)).to_have_count(0)
        expect(start).to_be_disabled()
        summary.click()
        expect(tray).not_to_have_attribute("open", "")
        summary.click()
        expect(tray).to_have_attribute("open", "")
        expect(tray.locator("[data-state=available]")).to_have_count(8)
        assert page.evaluate("localStorage.getItem('pantheon-free-table-v1')")==saved_free
        assert page.evaluate("localStorage.getItem('pantheon-shots-v1')")==saved_history
        assert page.evaluate("localStorage.getItem('onbill-favorite-shots-v1')")==saved_fav

        pose = [(0.65,.32),(1.2,.32), (2.12,.64),(2.62,.64),
                (0.65,1.35),(1.2,1.35), (2.12,1.35),(2.62,1.35)]

        def slot(i):
            return tray.locator(f"[data-training-tray-slot='{i}']")

        def drag(i, x, y):
            slot(i).scroll_into_view_if_needed()
            b = slot(i).bounding_box()
            page.mouse.move(b["x"]+b["width"]/2, b["y"]+b["height"]/2)
            page.mouse.down()
            page.mouse.move(*xy(board, x, y), steps=7)
            page.mouse.up()

        def place(i,x,y):
            drag(i,x,y)
            expect(slot(i)).to_have_attribute("data-state", "placed")

        # Each pair is a visual column (and an accessible named control).
        expect(tray.get_by_role("button",name="Прицельный шар 1")).to_have_text("П1")
        for i in range(0,8,2):
            c,t=slot(i).bounding_box(),slot(i+1).bounding_box()
            assert abs(c["x"]-t["x"])<1 and t["y"]>c["y"],(c,t)
        swatch=lambda i: slot(i).locator(".labTrainingTrayBall").evaluate("el=>getComputedStyle(el).backgroundImage")
        assert "#aa526c" in swatch(0) or "170, 82, 108" in swatch(0)
        assert swatch(0)==swatch(6)
        assert swatch(0)!=swatch(1)

        drag(0,*pose[0])
        expect(slot(0)).to_have_attribute("data-state","placed")
        drag(1,*pose[0])  # occupied cloth still rejected
        expect(slot(1)).to_have_attribute("data-state","available")
        slot(1).click()  # A single click puts the ball down, without clicking the cloth.
        expect(slot(1)).to_have_attribute("data-state","placed")
        expect(page.locator("#lab-one")).to_have_attribute("data-match-color","white")
        assert page.locator("#lab-one").get_attribute("transform")!=page.locator("#lab-cue").get_attribute("transform")
        summary.click()
        summary.click()
        expect(tray.locator("[data-state=placed]")).to_have_count(2)
        open_series(page)  # The explicit catalogue action, unlike the fold, begins again.
        expect(tray.locator("[data-state=available]")).to_have_count(8)
        expect(page.locator("#lab-cue")).to_have_css("display","none")
        for i in range(8):
            drag(i,*pose[i])
            expect(slot(i)).to_have_attribute("data-state","placed")
            if i==3 or i==5:
                expect(start).to_be_enabled()
        expect(start).to_be_enabled()
        cue_ids, target_ids = ("cue","two","ball4","ball6"),("one","ball3","ball5","ball7")
        for key in cue_ids:
            expect(page.locator("#lab-"+key)).to_have_attribute("data-match-color","burgundy")
        for key in target_ids:
            expect(page.locator("#lab-"+key)).to_have_attribute("data-match-color","white")
        page.locator('input[name="labCueFinish"][value="current"]').first.evaluate(
            "el=>{el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));}")
        for key in cue_ids:
            ball=page.locator("#lab-"+key)
            expect(ball).to_have_attribute("data-match-color","yellow")
            expect(ball.locator("[data-cue-rotor]")).to_have_count(6)
        for key in target_ids:
            expect(page.locator("#lab-"+key)).to_have_attribute("data-match-color","white")
        expect(board.locator("[data-training-tray-visual] text[data-role=target]")).to_have_text(["П1","П2","П3","П4"])
        assert board.bounding_box()==before_frame
        assert page.evaluate("localStorage.getItem('pantheon-free-table-v1')")==saved_free
        expect(page.locator("#labSpeedMode")).not_to_be_checked()
        start.click()
        expect(page.locator("#labStriker")).to_have_value("cue")
        expect(page.locator("#labTarget")).to_have_value("one")
        expect(page.locator("#labShotCounter")).to_have_text("1 / 1")
        expect(board.locator("[data-training-tray-visual] text[data-role=cue]")).to_have_text("Б1")
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость", timeout=8000)
        page.keyboard.press("Space")  # Durably advance while balls roll, even with Speed mode off.
        expect(page.locator("#labStriker")).to_have_value("two", timeout=5000)
        expect(page.locator("#labTarget")).to_have_value("ball3")
        expect(page.locator("#labShotCounter")).to_have_text("2 / 2")
        one=page.locator("#lab-one")
        expect(one).to_be_visible()  # pair 1 intentionally missed the pocket
        one_after=one.get_attribute("transform")
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость", timeout=8000)
        expect(page.locator("#labStriker")).to_have_value("ball4", timeout=17000)  # ordinary waiting
        expect(page.locator("#labTarget")).to_have_value("ball5")
        expect(page.locator("#labShotCounter")).to_have_text("3 / 3")
        assert one.get_attribute("transform")==one_after
        for next_striker, counter in [("ball6","4 / 4"),(None,"5 / 5")]:
            page.keyboard.press("Space")
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=8000)
            page.keyboard.press("Space")
            if next_striker:
                expect(page.locator("#labStriker")).to_have_value(next_striker,timeout=5000)
            expect(page.locator("#labShotCounter")).to_have_text(counter)
        expect(page.locator("#labTrainingTrayProgress")).to_contain_text("Серия завершена · ударов 4 из 4")
        assert board.bounding_box()==before_frame

        # Reset only the active 4×2: the old twelve-ball position stays recoverable.
        page.locator("#labTrainingTrayNew").click()
        expect(tray.locator("[data-state=available]")).to_have_count(8)
        expect(start).to_be_disabled()
        expect(page.locator("#lab-cue")).to_have_css("display","none")
        expect(page.locator("#labShotCounter")).to_have_text("5 / 5")

        # Pot the second target with cue 1. Its future pair must not silently
        # strike an unrelated ball: offer the vacant slot or an explicit skip.
        corner=page.evaluate("""async()=>{
          const {straightSetup}=await import('./straight-setups.js?v=136');
          const {equipmentPhysics}=await import('./equipment-profiles.js?v=133');
          return straightSetup('corner-left',equipmentPhysics()).balls.map(b=>[b.x,b.y]);
        }""")
        positions=pose.copy()
        positions[0],positions[3]=corner
        for i,p in enumerate(positions):
            place(i,*p)
        start.click()
        future=page.locator("#lab-ball3")
        future.click()
        expect(page.locator("#labTarget")).to_have_value("ball3")
        page.locator("#labPower").evaluate("el=>{el.value='1.35';el.dispatchEvent(new Event('input',{bubbles:true}));}")
        board.focus()
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=8000)
        page.keyboard.press("Space")
        expect(page.locator("#labTrainingTrayProgress")).to_contain_text("Верните недостающий шар",timeout=5000)
        expect(future).to_have_css("display","none")
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("удар не выполнен")
        expect(page.locator("#labShotCounter")).to_have_text("6 / 6")
        page.locator("#labTrainingTraySkip").click()
        expect(page.locator("#labStriker")).to_have_value("ball4")
        expect(page.locator("#labTrainingTrayProgress")).to_contain_text("Пара 3 из 4")

        # Only the complete pairs enter the queue, preserving ordinal labels.
        page.locator("#labTrainingTrayNew").click()
        for i in (0,1,4,5,6):
            slot(i).click()
            expect(slot(i)).to_have_attribute("data-state","placed")
        expect(page.locator("#labTrainingTrayProgress")).to_contain_text("пары № 1, 3")
        expect(page.locator("#labTrainingTrayProgress")).to_contain_text("Одиночные шары не участвуют")
        orphan=page.locator("#lab-ball4")
        orphan_pos=orphan.get_attribute("transform")
        start.click()
        expect(page.locator("#labTrainingTrayCount")).to_have_text("1 / 2")
        page.locator("#labTrainingTraySkip").click()
        expect(board.locator("[data-training-tray-visual] text[data-role=target]")).to_have_text("П3")
        expect(page.locator("#labTrainingTrayCount")).to_have_text("2 / 2")
        assert orphan.get_attribute("transform")==orphan_pos
        page.locator("#labTrainingTrayReturn").click()
        expect(tray).to_be_hidden()
        expect(existing).to_be_visible()
        assert existing.get_attribute("transform")==existing_pos
        expect(board.locator('rect[fill="#ffdd5e"]')).to_have_count(1)
        expect(page.locator("#labShotCounter")).to_have_text("6 / 6")
        assert page.evaluate("localStorage.getItem('onbill-favorite-shots-v1')")==saved_fav
        assert not failures, failures
    finally:
        page.close()

    mobile=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True)
    try:
        mobile.goto(url+"#lab")
        mobile.locator("#labFullscreen").tap()
        expect(mobile.locator("#labPanel")).to_have_class(re.compile(r"\blabLandscape\b"))
        mtray=mobile.locator("#labTrainingTray")
        open_series(mobile,touch=True)
        slot=mtray.get_by_role("button",name="Биток 1")
        slot.tap()
        expect(slot).to_have_attribute("data-state","placed")
        expect(mobile.locator("#lab-cue")).to_be_visible()
        target=mtray.get_by_role("button",name="Прицельный шар 1")
        expect(target).to_have_text("П1")
        target.tap()
        expect(target).to_have_attribute("data-state","placed")
        expect(mtray.locator("#labTrainingTrayStart")).to_be_disabled()
    finally:
        mobile.close()
