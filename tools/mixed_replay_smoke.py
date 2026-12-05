"""The S replay, both cameras and the sink preserve the recorded mixed equipment."""
import math
from playwright.sync_api import expect


def check_mixed_replay(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 920}, service_workers="block")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    try:
        page.goto(url + "#lab")
        expect(page.locator("#labPanel")).to_be_visible()
        page.evaluate("""async () => {
          const cv=(x,y)=>[52+x*684/3.5,53+y*342/1.75];
          const layout={cue:cv(1.75,.95),one:cv(1.75,.32),two:cv(1.60,.31),ball3:cv(1.90,.31),ball4:cv(1.65,.23)};
          const ballSet='super-pro-67';
          const mixedBalls={
            cue:{profile:'pool-57',number:0},one:{profile:'pool-57',number:9},
            two:{profile:'premier-68',cue:false},ball3:{profile:'super-pro-67',cue:false},ball4:{profile:'pool-57',number:8}
          };
          const execution={angle:-Math.PI/2,power:1.75,vertical:0,side:0};
          const {makeReplayTimeline}=await import('./replay-timeline.js');
          const {equipmentPhysics}=await import('./equipment-profiles.js');
          const {mixedBallPatch}=await import('./mixed-balls.js');
          const params=equipmentPhysics({ballSet});
          const d=makeReplayTimeline({
            balls:Object.entries(layout).map(([id,[x,y]])=>({id,x:(x-52)*3.5/684,y:(y-53)*1.75/342,...mixedBallPatch(mixedBalls[id])})),
            striker:'cue',params,execution
          });
          const pot=d.events.find(e=>e.kind==='pocket'&&e.ids[0]==='one'&&e.pocket==='TM');
          if(!pot)throw Error('Expected the pool 9 to score in the real integrator');
          sessionStorage.setItem('test-mixed-replay-times',JSON.stringify({duration:d.duration,contact:d.events.find(e=>e.kind==='ball').time,pot:pot.time}));
          const snap={layout,initial:layout,heading:execution.angle,power:execution.power,vertical:0,side:0,
              striker:'cue',target:'one',ballSet,mixedBalls,reality:'exact',params,execution};
          // The live table now has another ball with the same internal slot and
          // only one surviving tag. Playback must not use that current shelf.
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
            ...snap,layout:{cue:cv(.7,.8),one:cv(1.0,.8)},mixedBalls:{one:{profile:'pool-57',number:11}},lastShot:snap
          }));
        }""")
        page.reload()
        board = page.locator("#labTable")
        expect(board.locator('[data-ball="one"] [data-pool-number]')).to_have_attribute("data-pool-number", "11")
        expect(board.locator('[data-ball="cue"]')).not_to_have_attribute("data-ball-equipment", "pool-57")
        board.focus()
        page.keyboard.press("r")
        dock = page.locator("#labReplayDock")
        contact = dock.locator("#labContactLens")
        pocket = dock.locator("#labMissLens")
        seek = dock.locator("#labLensSeek")
        expect(pocket).to_have_attribute("data-lens-pocket", "TM", timeout=10000)
        dock.locator("#labLensPause").click()
        expect(seek).to_be_enabled()

        def move_to(key, offset=0):
            seek.evaluate("""(el,[key,offset])=>{
              const t=JSON.parse(sessionStorage.getItem('test-mixed-replay-times'));
              el.value=key==='setup'?0:Number(el.max)-Math.round(t.duration*1000)+Math.round((t[key]+offset)*1000);
              el.dispatchEvent(new Event('input',{bubbles:true}));
              el.dispatchEvent(new Event('change',{bubbles:true}));
            }""", [key, offset])

        def appearance(pane, ball, expected, mm=None):
            node=pane.locator('[data-ball="'+ball+'"]')
            expect(node).to_be_visible()
            expect(node).to_have_attribute("data-ball-equipment", expected)
            if mm is not None:
                diameter=node.evaluate("""el=>2*Number(el.querySelector(':scope > circle[stroke]').getAttribute('r'))
                    *el.transform.baseVal.getItem(1).matrix.a*3500/684""")
                assert math.isclose(diameter, mm, abs_tol=.01), (ball,diameter,mm)
            return node

        def match_static(pane):
            cue = appearance(pane,"cue","pool-57",57.15)
            expect(cue.locator('[data-pool-number="0"] [fill="#c93236"]')).to_have_count(5)
            nine = appearance(pane,"one","pool-57",57.15)
            expect(nine.locator('[data-pool-number="9"] text')).to_have_text("9")
            stripe=nine.locator('[data-pool-number="9"] rect')
            expect(stripe).to_have_count(1)
            assert stripe.evaluate("el=>!!document.getElementById(el.getAttribute('clip-path').slice(5,-1))")
            eight=appearance(pane,"ball4","pool-57",57.15)
            expect(eight.locator('[data-pool-number="8"] text')).to_have_text("8")
            expect(eight.locator('[data-pool-number="8"] rect')).to_have_count(0)
            appearance(pane,"two","premier-68",68)
            appearance(pane,"ball3","super-pro-67",67)

        move_to('setup')
        expect(board).to_have_attribute("data-replay-phase","setup")
        expect(contact).to_have_attribute("data-focus","contact-wait")
        match_static(board)
        match_static(contact)
        match_static(pocket)
        move_to('contact',.02)
        expect(contact).to_have_attribute("data-frozen","true")
        match_static(contact)
        move_to('pot',.01)
        expect(pocket).to_have_attribute("data-focus","pocket")
        falling=appearance(pocket,"one","pool-57")
        assert falling.get_attribute("data-pocket-fall") is not None
        dock.locator("#labLensPlay").click()
        expect(falling).to_have_attribute("data-pocket-fall","sink")
        page.wait_for_function("""()=>Number(document.querySelector('#labMissLens [data-ball="one"]').getAttribute('opacity'))<1""")
        dock.locator("#labLensPause").click()
        expect(falling.locator('[data-pool-number="9"] text')).to_have_text("9")
        assert falling.evaluate("""el=>Boolean(el.querySelector('[data-mixed-paint]').compareDocumentPosition(
                el.querySelector('[data-ball-pocket-shade]')) & Node.DOCUMENT_POSITION_FOLLOWING)""")
        assert 0 < float(falling.get_attribute("opacity")) < 1
        expect(board.locator('[data-ball="one"] [data-pool-number="9"]')).to_be_visible()
        move_to('setup')
        expect(board).to_have_attribute("data-replay-phase","setup")
        match_static(board)
        page.keyboard.press("r")
        expect(dock).to_be_hidden()
        expect(board.locator('[data-ball="one"] [data-pool-number]')).to_have_attribute("data-pool-number", "11")
        assert not errors, errors
    finally:
        page.close()
