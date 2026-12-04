"""Browser checks for the public Slow Mo controls, called by release smoke."""
from playwright.sync_api import expect


def check_replay_zoom(browser, url, output):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        page.goto(url)
        page.evaluate("""async () => {
            const {field}=await import('./table.js?v=136');
            const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
            const layout={cue:to(1.75,.93),one:to(1.75,.36),two:to(2.5,1.15)};
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                layout,initial:layout,heading:-Math.PI/2,mode:'free',power:1,
                striker:'cue',target:'one',side:0,vertical:0,reality:'exact'
            }));
        }""")
        page.reload()
        page.locator("#labSettingsToggle").click()
        zoom = page.locator("#labReplayZoom")
        expect(zoom).to_be_checked()
        page.keyboard.press("Escape")
        table = page.locator("#labTable")
        table.focus()
        balls = [page.locator("#lab-" + ball_id) for ball_id in ("cue", "one", "two")]
        initial = [ball.get_attribute("transform") for ball in balls]
        page.keyboard.press("Space")
        expect(page.locator("#labMissReview")).to_have_attribute("data-outcome", "pot", timeout=12000)
        expect(page.locator("#labRailReplay")).to_be_visible()
        page.keyboard.press("s")
        expect(table).to_have_attribute("data-replay-phase", "setup")
        for ball, saved in zip(balls, initial):
            expect(ball).to_be_visible()
            rounded = lambda value: [round(float(x), 6) for x in value.split(")")[0][10:].split()]
            assert rounded(ball.get_attribute("transform")) == rounded(saved)
        expect(table.locator("#lab-stick")).to_be_visible()
        expect(table.locator('[data-cue-hand=bridge]')).to_be_visible()
        assert table.locator("[data-replay-aim]").evaluate("el=>getComputedStyle(el).display") != "none"
        expect(lens := page.locator("#labMissLens")).to_be_hidden()
        page.keyboard.press("s")
        expect(table).not_to_have_attribute("data-replay-phase", "setup")
        page.evaluate("""() => {
            const lens=document.querySelector('#labMissLens');
            window.shownPocketFrames=[];
            window.sinkFrames=[];window.spinMarks=[];
            new MutationObserver(() => {
                if(lens.hidden || lens.dataset.focus!=='pocket')return;
                const zoom=lens.querySelector('[data-ball="one"][data-pocket-fall="sink"]');
                const main=document.querySelector('#lab-one[data-pocket-fall="sink"]');
                if(!zoom||!main)return;
                const scale=g=>g.transform.baseVal.getItem(1).matrix.a;
                const marks=g=>[...g.querySelectorAll('[data-surface] > g')]
                    .filter(n=>n.style.display!=='none').map(n=>n.getAttribute('transform')).join('|');
                if(marks(zoom))window.spinMarks.push([marks(zoom),marks(main)]);
                window.sinkFrames.push([scale(zoom),Number(zoom.getAttribute('opacity')),
                    zoom.hasAttribute('clip-path')||main.hasAttribute('clip-path'),
                    Math.abs(scale(zoom)-scale(main))]);
            }).observe(lens,{subtree:true,attributes:true,attributeFilter:['transform','data-pocket-fall']});

            new MutationObserver(() => {
                if (!lens.hidden && lens.getClientRects().length && lens.dataset.focus)
                    window.shownPocketFrames.push([lens.dataset.focus,lens.querySelector('figcaption').textContent]);
            }).observe(lens,{attributeFilter:['hidden','data-focus','data-replay-time']});
        }""")
        page.keyboard.press("s")
        expect(table).to_have_attribute("data-replay-phase", "setup")
        expect(table).to_have_attribute("data-replay-phase", "flight", timeout=5000)
        assert table.locator("[data-replay-aim]").evaluate("el=>getComputedStyle(el).display") == "none"
        expect(lens).to_be_hidden()
        contact = page.locator("#labContactLens")
        expect(contact).to_be_visible(timeout=5000)
        expect(contact.locator("figcaption")).to_contain_text("Подход к соударению")
        assert contact.evaluate("el => Number(el.dataset.replayTime) < Number(el.dataset.contactTime)")
        cue_dots=page.evaluate("""()=>{
          const read=g=>[...(g?.querySelectorAll('[data-cue-rotor]')??[])].map(n=>
            n.style.display==='none'?null:[n.getAttribute('cx'),n.getAttribute('cy'),n.getAttribute('transform')]);
          const live=read(document.querySelector('#lab-cue'));
          const zoom=read(document.querySelector('#labContactLens [data-ball=cue]'));
          return {count:zoom.length,matching:JSON.stringify(zoom)===JSON.stringify(live)};
        }""")
        assert cue_dots == {"count":6,"matching":True},cue_dots
        expect(contact).to_have_attribute("data-frozen","true",timeout=4500)
        expect(contact.locator("figcaption")).to_contain_text("Резка 100% · Стоп-кадр")
        frozen=contact.evaluate("""el=>({
            time:Number(el.dataset.frameTime),
            start:Number(el.dataset.replayTime),
            poses:[...el.querySelectorAll('[data-ball]')].map(b=>b.getAttribute('transform'))
        })""")
        page.wait_for_function(
            """t=>{const el=document.querySelector('#labContactLens');return el.dataset.frozen==='true'&&
                Number(el.dataset.replayTime)>t+.05}""",arg=frozen["start"],timeout=2200)
        assert contact.evaluate("""(el,f)=>Number(el.dataset.frameTime)===f.time&&JSON.stringify(f.poses)===
            JSON.stringify([...el.querySelectorAll('[data-ball]')].map(b=>b.getAttribute('transform')))""",frozen)
        expect(page.locator("#labMissReview")).to_be_hidden()
        expect(page.locator("#labRailReplay")).to_be_hidden()
        page.wait_for_function(
            "window.shownPocketFrames.some(([kind,text])=>kind==='approach'&&text.includes('Подход к лузе'))",
            timeout=8500)
        # A finished replay hides its transient pocket lens. Assert an actual
        # visible frame with the right caption, not the stale data-focus left on it.
        page.wait_for_function("""window.shownPocketFrames.some(([kind,text])=>
            kind==='pocket'&&text.includes('Вход в лузу'))""",timeout=8500)
        page.wait_for_function("window.sinkFrames.filter(([size,opacity])=>size<.96&&opacity<.96).length>=4", timeout=4500)
        frames=page.evaluate("window.sinkFrames")
        assert len({round(f[0],3) for f in frames})>=4, frames
        assert all(not clipped and delta<1e-5 for _,_,clipped,delta in frames), frames
        page.wait_for_function("new Set(window.spinMarks.map(x=>x[0])).size>=3", timeout=2500)
        assert page.evaluate("window.spinMarks.every(([zoom,main])=>zoom===main)")

        # A pocket-only shot can end immediately after the visible ball falls.
        # Check dismissal on another replay while the approach window is still open.
        if "Завершить" in page.locator("#labReplay").inner_text():
            page.keyboard.press("s")
        expect(table).not_to_have_attribute("data-replay-phase", "flight")
        page.keyboard.press("s")
        expect(lens).to_have_attribute("data-focus", "approach", timeout=8500)
        page.locator("#labMissLensClose").click(timeout=2500)
        expect(lens).to_be_hidden()
        expect(page.locator("#labReplay")).to_contain_text("Завершить")
        page.keyboard.press("s")
        page.locator("#labSettingsToggle").click()
        zoom.uncheck()
        expect(zoom).not_to_be_checked()
        page.keyboard.press("Escape")
        page.evaluate("""() => {
            const lenses = [...document.querySelectorAll('.labMissLens')];
            window.replayZoomAppeared = false;
            const observer = new MutationObserver(() => {
                if(lenses.some(lens=>!lens.hidden)) window.replayZoomAppeared = true;
            });
            lenses.forEach(lens=>observer.observe(lens, {attributeFilter:['hidden']}));
        }""")
        page.locator("#labReplay").click()
        expect(page.locator("#labReplay")).to_contain_text("Завершить")
        expect(page.locator("#labReplay")).not_to_contain_text("Завершить", timeout=18000)
        assert not page.evaluate("window.replayZoomAppeared")
        page.reload()
        expect(zoom).not_to_be_checked()
    finally:
        page.close()

    page = browser.new_page(viewport={"width": 844, "height": 390}, is_mobile=True, has_touch=True)
    try:
        page.goto(url)
        page.evaluate("""async () => {
            const {field}=await import('./table.js?v=136');
            const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
            const layout={cue:to(1.76,.24),one:to(1.76,.14)};
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                layout,initial:layout,heading:-Math.PI/2,mode:'free',power:1.4,
                striker:'cue',target:'one',side:0,vertical:0,reality:'exact'
            }));
        }""")
        page.reload()
        page.locator("#labTable").focus()
        page.keyboard.press("Space")
        expect(page.locator("#labMissReview")).to_have_attribute("data-outcome", "pot", timeout=12000)
        page.locator("#labReplayRate").select_option(".1")
        page.evaluate("""() => {
            const lens=document.querySelector('#labMissLens'), contact=document.querySelector('#labContactLens');
            window.replayLensScenes=[];window.nearLensFrame=null;
            const observe = new MutationObserver(() => {
                const kind=lens.dataset.focus;
                if(!lens.hidden&&window.replayLensScenes.at(-1)!==kind)window.replayLensScenes.push(kind);
                if(!contact.hidden&&!lens.hidden&&!window.nearLensFrame){
                    const el=contact.querySelector('svg'), vb=el.viewBox.baseVal;
                    const mouth=lens.querySelector('[data-pocket-shape=TM]');
                    const balls=['cue','one'].map(k=>el.querySelector('#review-contact-'+k).transform.baseVal.getItem(0).matrix);
                    const a=contact.getBoundingClientRect(),b=lens.getBoundingClientRect();
                    const shown=[...document.querySelectorAll('.labBoardWrap .labMissLens:not([hidden])')];
                    const unrelated=['labMissReview','labLiveReplay','labRailReplay','labRailNotice']
                       .some(id=>document.getElementById(id).getClientRects().length);
                    const board=document.querySelector('#labTable');
                    const clear=[...board.querySelectorAll('[data-ball]')].filter(n=>n.getClientRects().length).every(n=>{
                        const r=n.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;
                        return [a,b].every(box=>x<box.left||x>box.right||y<box.top||y>box.bottom);
                    });
                    window.nearLensFrame={mouth:!!mouth,both:balls.every(ball=>ball.e>=vb.x&&ball.e<=vb.x+vb.width&&ball.f>=vb.y&&ball.f<=vb.y+vb.height),
                        synced:!contact.hidden&&contact.dataset.replayTime===lens.dataset.replayTime,
                        fits:a.left>=0&&a.right<=b.left&&b.right<=innerWidth,two:shown.length===2&&!unrelated,clear};
                }
            });
            [contact,lens].forEach(pane=>observe.observe(pane,{attributeFilter:['data-focus','hidden','data-replay-time']}));

        }""")
        page.keyboard.press("s")
        lens = page.locator("#labMissLens")
        page.wait_for_function("window.replayLensScenes.includes('jaw')", timeout=14000)
        frame=page.evaluate("window.nearLensFrame")
        assert frame and frame["mouth"] and frame["both"] and frame["synced"] and frame["fits"] and frame["two"] and frame["clear"], (frame,page.evaluate("window.replayLensScenes"))
        page.screenshot(path=output / "replay-near-pocket-lens.png")
        expect(lens).to_have_attribute("data-focus", "pocket", timeout=5000)
        expect(lens.locator("figcaption")).to_contain_text("Вход в лузу")
        phases=page.evaluate("window.replayLensScenes")
        assert phases[-2:]==["jaw","pocket"], phases
    finally:
        page.close()

    check_replay_early_end(browser, url)


def check_replay_early_end(browser, url):
    """A long reject reenacts the last jaw, then restores the recorded result."""
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        page.goto(url)
        page.evaluate("""async () => {
            const {field}=await import('./table.js?v=136');
            const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
            const layout={cue:to(1.77,.93),one:to(1.77,.14)};
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                layout,initial:layout,heading:-Math.PI/2,mode:'free',power:3,
                striker:'cue',target:'one',side:0,vertical:0,reality:'exact'
            }));
        }""")
        page.reload()
        table=page.locator("#labTable")
        page.evaluate("""() => {
          const table=document.querySelector('#labTable'),lens=document.querySelector('#labMissLens');
          window.jawFrame=null;
          const obs=new MutationObserver(()=>{
            if(table.dataset.replayResolution==='jaw'&&!lens.hidden&&lens.getClientRects().length){
              window.jawFrame={text:lens.querySelector('figcaption').textContent,time:Number(lens.dataset.replayTime)};
            }
          });
          obs.observe(table,{attributeFilter:['data-replay-resolution']});
          obs.observe(lens,{attributeFilter:['hidden','data-focus','data-replay-time']});
        }""")
        table.focus()
        page.keyboard.press("Space")
        page.locator("#labLiveReplay").click()
        expect(table).to_have_attribute("data-replay-phase", "setup", timeout=12000)
        recorded = page.evaluate("""() => localStorage.getItem('pantheon-shots-v1')""")
        assert recorded
        page.wait_for_function("""() => JSON.parse(localStorage.getItem('pantheon-shots-v1') || '[]').length === 1""")
        page.wait_for_function("""window.jawFrame?.text.includes('Касание губок')&&
            Number.isFinite(window.jawFrame.time)""",timeout=25000)
        expect(table).not_to_have_attribute("data-replay-phase","flight",timeout=3200)
        expect(page.locator("#labMissLens")).to_be_hidden()
        assert page.evaluate("localStorage.getItem('pantheon-shots-v1')") == recorded
        restored = page.locator("#lab-one").get_attribute("transform")
        assert restored and restored != "translate(0 0)"
        final_pos = page.evaluate("""() => JSON.parse(localStorage.getItem('pantheon-shots-v1')).at(-1).after.layout.one""")
        shown = [float(s) for s in restored.split(")")[0][10:].split()]
        assert all(abs(x-y)<1e-5 for x,y in zip(final_pos, shown))
    finally:
        page.close()
