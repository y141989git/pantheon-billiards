"""A saved shot that contradicts its called corner still tracks the real middle pocket."""
from playwright.sync_api import expect


def check_replay_timeline(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":920},service_workers="block")
    try:
        page.add_init_script("""(() => {
          const NativeWorker=window.Worker;
          window.replayFinalDelivered=false;
          window.replayWorkersStarted=0;
          window.Worker=class extends NativeWorker {
            constructor(url,options) {
              super(url,options);
              if(!String(url).includes('replay-timeline-worker')) return;
              window.replayWorkersStarted++;
              let listener;
              Object.defineProperty(this,'onmessage',{set(fn){listener=fn;}});
              this.addEventListener('message',e=>{
                if(e.data.progress){listener?.(e);return;}
                setTimeout(()=>{window.replayFinalDelivered=true;listener?.(e);},900);
              });
            }
          }
        })()""")
        page.goto(url+"#lab")
        expect(page.locator("#labPowerKeyHint")).to_have_text("Пробел / Enter — удар")
        expect(page.locator("#labPullCaption")).to_have_text("Шкала набора силы")
        assert page.locator("#labPullCaption").evaluate("el=>el.classList.contains('labGlassCaption')")
        assert page.locator("#labPowerKeyHint").bounding_box()["y"]<page.locator("#labPull").bounding_box()["y"]
        assert page.locator("#labMouseStroke [data-side-bridge]").get_attribute("font-size")=="17"
        page.evaluate("""async () => {
          const {field}=await import('./table.js?v=209');
          const cv=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
          const layout={cue:cv(1.75,1.23),one:cv(1.75,.48)};
          const s={layout,initial:layout,heading:-Math.PI/2,power:2.4,vertical:.15,side:0,
              striker:'cue',target:'one',ballSet:'super-pro-67',goalPocket:'TR',goalTarget:'one',
              goalKind:'object',reality:'exact',params:{roll:.018},
              execution:{angle:-Math.PI/2,power:2.4,vertical:.15,side:0}};
          localStorage.setItem('onbill-favorite-shots-v1',JSON.stringify([{id:'wrong-called-corner',shot:s,savedAt:Date.now()}]));
          const {makeReplayTimeline}=await import('./replay-timeline.js?v=212');
          const {equipmentPhysics}=await import('./equipment-profiles.js?v=133');
          const d=makeReplayTimeline({balls:[{id:'cue',x:1.75,y:1.23},{id:'one',x:1.75,y:.48}],striker:'cue',
            params:{...equipmentPhysics({ballSet:'super-pro-67'}),...s.params},execution:s.execution});
          window.fixtureReplayTimes={duration:d.duration,contact:d.events.find(e=>e.kind==='ball').time};
          sessionStorage.setItem('test-replay-times',JSON.stringify(window.fixtureReplayTimes));
        }""")
        page.reload()
        page.locator("#labOpenFavoriteShots").click()
        page.locator("#labFavoriteShotsDialog").get_by_role("button",name="Slow Mo").click()
        dock=page.locator("#labReplayDock")
        contact=dock.locator("#labContactLens")
        pocket=dock.locator("#labMissLens")
        seek=dock.locator("#labLensSeek")
        pause=dock.locator("#labLensPause")
        play=dock.locator("#labLensPlay")
        expect(contact).to_have_attribute("data-camera-ready","")
        expect(seek).to_be_enabled()
        assert not page.evaluate("window.replayFinalDelivered"), "seeking waited for the full result"
        page.keyboard.press("Space")
        expect(play).to_be_enabled()
        page.keyboard.press("ArrowRight")
        first=int(seek.input_value())
        page.keyboard.press("ArrowRight")
        second=int(seek.input_value())
        assert 15<=second-first<=18,(first,second)
        page.keyboard.press("ArrowLeft")
        assert int(seek.input_value())==first
        page.keyboard.press("Space")
        expect(pause).to_be_enabled()
        expect(pocket).to_have_attribute("data-lens-pocket","TM",timeout=10000)
        expect(pocket.locator("figcaption")).to_contain_text("№2")
        pause.click()
        expect(play).to_be_enabled()
        expect(seek).to_be_enabled()
        seek.evaluate("el=>{el.value='0';el.dispatchEvent(new Event('input',{bubbles:true}));}")
        expect(contact).to_have_attribute("data-focus","contact-wait")
        expect(contact.locator("[data-ball=one]")).to_be_visible()
        expect(page.locator("#labTable")).to_have_attribute("data-replay-phase","setup")
        seek.evaluate("""el=>{
          const t=JSON.parse(sessionStorage.getItem('test-replay-times'));
          el.value=Number(el.max)-Math.round(t.duration*1000)+Math.round((t.contact+.18)*1000);
          el.dispatchEvent(new Event('input',{bubbles:true}));
        }""")
        expect(page.locator("#labTable")).to_have_attribute("data-replay-phase","flight")
        expect(contact).to_have_attribute("data-frozen","true")
        expect(contact.locator("figcaption")).to_contain_text("Резка 100%")
        t=contact.get_attribute("data-replay-time")
        page.wait_for_timeout(240)
        expect(contact).to_have_attribute("data-replay-time",t)
        dock.locator("#labKeepImpact").uncheck()
        expect(contact).not_to_have_attribute("data-frozen","true")
        dock.locator("#labKeepImpact").check()
        expect(contact).to_have_attribute("data-frozen","true")
        dock.locator("#labLensRate").select_option(".1")
        expect(page.locator("#labReplayRate")).to_have_value(".1")
        play.click()
        expect(pause).to_be_enabled()
        page.wait_for_function("""before=>Number(document.querySelector('#labContactLens').dataset.replayTime)>Number(before)""",arg=t)
        page.keyboard.press("s")
        expect(dock).to_be_hidden()
        expect(page.locator("#labTable")).not_to_have_attribute("data-replay-phase","flight")
        page.locator("#labOpenFavoriteShots").click()
        page.locator("#labFavoriteShotsDialog").get_by_role("button",name="Slow Mo").click()
        expect(seek).to_be_enabled()
        page.keyboard.press("s")
        expect(dock).to_be_hidden()
    finally:
        page.close()
