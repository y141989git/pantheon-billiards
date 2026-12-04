"""The automatic bridge must change in both views; the cue's sight line is unchanged."""
from playwright.sync_api import expect


def check_rail_bridge(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    top = page.locator('#labTable [data-cue-hand="bridge"]')
    loop = page.locator('#labTable [data-rail-bridge-index-loop]')
    side = page.locator('#labMouseStroke [data-cue-bridge]')

    def at(x, angle):
        page.evaluate("""([x,heading])=>{
          const layout={cue:[52+684*x/3.5,53+342/2]};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
            layout,initial:layout,heading,mode:'free',power:2,
            striker:'cue',target:'',side:0,vertical:0,reality:'exact'
          }));
        }""", [x, angle])
        page.reload()
        expect(page.locator('#labPanel')).to_be_visible()

    try:
        page.goto(url)
        at(.055, 0)
        expect(top).to_have_attribute("data-bridge-surface", "rail")
        expect(top).to_have_attribute("data-bridge-type", "open")
        expect(top).to_have_attribute("data-bridge-edge", "left")
        expect(top.locator('[data-rail-finger]')).to_have_count(4)
        expect(side.locator('[data-rail-side-bridge-art]')).to_have_attribute("data-rail-side-bridge-art", "open")
        expect(page.locator('[data-side-rail-bridge-rim]')).to_be_visible()
        cue_transform = page.locator('#lab-stick').get_attribute('transform')
        page.locator('#labBridgeType').evaluate("el=>el.click()")
        expect(top).to_have_attribute("data-bridge-type", "closed")
        expect(loop).to_be_visible()
        expect(side).to_have_attribute("data-bridge-type", "closed")
        expect(page.locator('#lab-stick')).to_have_attribute('transform', cue_transform)
        page.locator('#labShowCueHands').evaluate("el=>{el.checked=false;el.dispatchEvent(new Event('change',{bubbles:true}));}")
        expect(top).to_be_hidden()
        expect(side).to_be_hidden()
        expect(loop).to_be_hidden()
        page.locator('#labShowCueHands').evaluate("el=>{el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));}")
        at(.235, 0)
        expect(top).to_have_attribute("data-bridge-type", "closed")
        expect(side).to_have_attribute("data-bridge-surface", "rail")
        at(.055, 1.57079632679)
        expect(top).to_have_attribute("data-bridge-surface", "cloth")
        expect(side).to_have_attribute("data-bridge-surface", "cloth")
        expect(page.locator('[data-side-rail-bridge-rim]')).to_be_hidden()
        at(.045, 0)
        def tight_hand(edge):
            expect(top).to_have_attribute("data-bridge-edge", edge)
            expect(top.locator('[data-rail-tight-hand] [data-rail-palm]')).to_be_visible()
            expect(top.locator('[data-rail-tight-hand] [data-rail-finger]')).to_have_count(5)
            expect(side.locator('[data-rail-tight-side] [data-rail-side-index-saddle]')).to_be_visible()
            assert side.evaluate("(hand)=>!!(hand.compareDocumentPosition(document.querySelector('[data-cue-motion]')) & Node.DOCUMENT_POSITION_FOLLOWING)")
            expect(loop).to_be_hidden()
            p0 = top.evaluate('el=>el.transform.baseVal.getItem(0).matrix.e')
            assert p0 < 52 if edge == "left" else p0 > 736

        tight_hand("left")
        at(3.5-.045, 3.141592653589793)
        tight_hand("right")
        at(.045, 0)
        expect(page.locator('#labRailPowerHelp')).to_contain_text("Биток у борта")
        expect(page.locator('#labPull')).to_have_attribute('aria-valuemax','3.5')
        power=page.locator('#labPower')
        power.evaluate("el=>{el.value='4.5';el.dispatchEvent(new Event('input',{bubbles:true}));}")
        expect(power).to_have_value('3.5')
        page.locator('#labTable').focus()
        page.keyboard.down('Space')
        page.wait_for_function("Number(document.querySelector('#labPower').value)<3")
        page.wait_for_function("document.querySelector('#labPower').value==='3.5'")
        cue = page.locator('#labMouseStroke [data-cue-motion]')
        page.wait_for_function("Number(document.querySelector('#labMouseStroke [data-cue-motion]').dataset.cueBackswingMm)>50")
        assert 50 < float(cue.get_attribute('data-cue-backswing-mm')) < 65
        assert top.evaluate("""hand=>{
          const cue=document.querySelector('#lab-stick').transform.baseVal.getItem(0).matrix;
          const guide=hand.transform.baseVal.getItem(0).matrix;
          return cue.e-guide.e>1.3 && cue.e-guide.e<3;
        }""")
        page.keyboard.down('Shift')
        page.wait_for_function("Number(document.querySelector('#labPower').value)<3.5")
        page.keyboard.up('Shift')
        page.keyboard.up('Space')
        expect(page.locator('#labStatus')).to_contain_text("Начальная скорость",timeout=9000)
        at(.21,0)
        expect(page.locator('#labRailPowerHelp')).to_be_hidden()
        expect(page.locator('#labPull')).to_have_attribute('aria-valuemax','4.5')
        def upper(blockers):
            page.evaluate("""xs=>{
              const xy=x=>[52+684*x/3.5,53+342/2];
              const layout={cue:xy(1.75),...Object.fromEntries(xs.map((x,i)=>[['one','two','three'][i],xy(x)]))};
              localStorage.setItem('pantheon-bridge-cm-v1','28');
              sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                layout,initial:layout,heading:0,mode:'free',power:2,
                striker:'cue',target:'',side:0,vertical:0,reality:'exact'
              }));
            }""",blockers)
            page.reload()
        upper([1.64,1.50])
        expect(top.locator('[data-upper-bridge-top]')).to_be_visible()
        expect(side.locator('[data-upper-bridge-side]')).to_be_visible()
        # The four feet are on the far side of the nearest blocking ball.
        assert top.evaluate("""hand=>{
          const m=hand.transform.baseVal.getItem(0).matrix;
          const ball=document.getElementById('lab-two');
          return m.e<ball.transform.baseVal.getItem(0).matrix.e-6;
        }""")
        upper([1.64,1.47])
        expect(page.locator('#labPanel')).to_have_attribute('data-upper-bridge-blocked','')
        expect(top).to_be_hidden()
        expect(side).to_be_hidden()

    finally:
        page.close()
