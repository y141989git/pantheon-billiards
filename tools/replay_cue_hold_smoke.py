"""S keeps the cue visible until the ball falls, then exits a second later."""
from playwright.sync_api import expect


def check_replay_cue_hold(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":900})
    try:
        page.goto(url+"#lab")
        page.evaluate("""async() => {
          const {field}=await import('./table.js?v=175');
          const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
          const layout={cue:to(1.75,.93),one:to(1.75,.36),two:to(2.5,1.15)};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(
             {layout,initial:layout,heading:-Math.PI/2,mode:'free',power:1,
              striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
        }""")
        page.reload()
        table=page.locator("#labTable")
        table.focus()
        page.keyboard.press("Space")
        expect(page.locator("#labRailReplay")).to_be_visible(timeout=14000)
        expect(page.locator("#labRailReplay")).to_have_accessible_name("Slow Mo")
        page.evaluate("""()=>{
          const board=document.querySelector('#labTable'),cue=board.querySelector('#lab-stick'),ball=board.querySelector('#lab-one');
          window.replayCueCheck={};
          new MutationObserver(()=>{
            const data=window.replayCueCheck;
            if(board.dataset.replayPhase==='flight'&&ball.dataset.pocketFall==='sink')
                data.sinkWithCue ||= getComputedStyle(cue).display!=='none';
            if(board.dataset.replayPotPhase==='fallen'&&!data.fallen){
                data.fallen=performance.now();data.cueHidden=getComputedStyle(cue).display==='none';
            }
            if(data.fallen&&!board.dataset.replayPhase&&!data.closed)data.closed=performance.now();
          }).observe(board,{attributes:true,subtree:true,attributeFilter:['data-replay-phase','data-replay-pot-phase','data-pocket-fall','style']});
        }""")
        table.focus()
        page.keyboard.press("s")
        expect(table).to_have_attribute("data-replay-phase","setup")
        expect(table).to_have_attribute("data-replay-phase","flight",timeout=5500)
        page.wait_for_function("window.replayCueCheck.closed",timeout=14500)
        result=page.evaluate("window.replayCueCheck")
        assert result["sinkWithCue"] and result["cueHidden"],result
        assert 900<=result["closed"]-result["fallen"]<1450,result
    finally:
        page.close()
