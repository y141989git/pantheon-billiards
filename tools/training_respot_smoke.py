"""Live two-ball continuation; the archived shot remains the original outcome."""
from playwright.sync_api import expect


def check_training_respot(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900}, service_workers="block")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        page.goto(url + "#lab")
        board = page.locator("#labTable")
        status = page.locator("#labStatus")
        toggle = page.locator("#labTrainingRespot")
        history = "() => JSON.parse(localStorage.getItem('pantheon-shots-v1')).at(-1)"
        free = "() => JSON.parse(localStorage.getItem('pantheon-free-table-v1'))"

        def fixture(kind, session="training"):
            page.evaluate("""async ([kind,mode])=>{
              const {variantSeeds}=await import('./ready-variant-seeds.js');
              const {variantScene}=await import('./ready-variants.js');
              const {field}=await import('./table.js'),{MODEL}=await import('./physics-russian.js');
              const {balls,preset}=variantScene(kind,variantSeeds[kind][0],MODEL);
              const layout=Object.fromEntries(balls.map(({x,y},i)=>[i===0?'cue':'one',
                [field.x+x*field.w/3.5,field.y+y*field.h/1.75]]));
              localStorage.setItem('onbill-session-type-v1',mode);
              localStorage.removeItem('pantheon-shots-v1');
              sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,mode:'free',
                striker:'cue',target:'one',reality:'exact',...preset,params:{...MODEL,cueElevation:0,squirtDegrees:0}}));
            }""", [kind, session])
            page.reload()

        def move_and_settle():
            # The real fast-step command still executes the identical solver to
            # rest, while removing unnecessary wall-clock waits from this test.
            board.focus()
            page.keyboard.press("Space")
            expect(status).to_contain_text("Начальная скорость", timeout=10000)
            expect(page.locator("[data-training-placement]")).to_be_hidden()
            page.locator("#labSpeedMode").evaluate("el=>el.checked=true")
            page.keyboard.press("Space")
            page.locator("#labSpeedMode").evaluate("el=>el.checked=false")
            expect(status).to_contain_text("Забито:", timeout=15000)

        fixture("any-object")
        expect(toggle).to_be_checked()
        page.evaluate("""() => {
          window.respotSeen=[];
          const el=document.querySelector('[data-training-placement]');
          new MutationObserver(list=>{
            for(const m of list)if(m.attributeName==='data-ball'&&el.dataset.ball)window.respotSeen.push(el.dataset.ball);
          }).observe(el,{attributes:true});
        }""")
        move_and_settle()
        expect(status).to_contain_text("Новый шар на столе")
        expect(page.locator("#labStriker")).to_have_value("cue")
        expect(page.locator("#labTarget")).to_have_value("two")
        expect(page.locator("#lab-one")).to_be_hidden()
        page.wait_for_function("window.respotSeen.includes('two')")
        snap = page.evaluate(history)
        live = page.evaluate(free)
        assert sorted(snap["after"]["layout"])==["cue"]
        assert sorted(live["layout"])==["cue","two"]
        assert snap["after"]["layout"]["cue"]==live["layout"]["cue"]
        board.focus()
        page.keyboard.press("r")
        expect(board).to_have_attribute("data-replay-phase","setup")
        expect(page.locator("#lab-one")).to_be_visible()
        expect(page.locator("#lab-two")).to_be_hidden()
        page.keyboard.press("r")
        expect(page.locator("#lab-two")).to_be_visible()

        fixture("any-self")
        move_and_settle()
        expect(status).to_contain_text("Биток выставлен")
        expect(page.locator("#labStriker")).to_have_value("cue")
        expect(page.locator("#labTarget")).to_have_value("one")
        snap = page.evaluate(history)
        live = page.evaluate(free)
        assert sorted(snap["after"]["layout"])==["one"]
        assert sorted(live["layout"])==["cue","one"]
        assert live["layout"]["one"]==snap["after"]["layout"]["one"]
        assert live["layout"]["cue"]!=snap["before"]["layout"]["cue"]

        fixture("any-self", "game")
        move_and_settle()
        expect(page.locator("#lab-cue")).to_be_hidden()
        assert list(page.evaluate(free)["layout"])==["one"]

        fixture("any-self")
        toggle.evaluate("el=>el.click()")
        page.reload()
        expect(toggle).not_to_be_checked()
        move_and_settle()
        expect(page.locator("#lab-cue")).to_be_hidden()
        assert list(page.evaluate(free)["layout"])==["one"]
        assert not errors, errors
    finally:
        page.close()
