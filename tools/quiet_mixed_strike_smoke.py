"""A pending/unverified called pocket must not veto a conscious strike."""
import re
from playwright.sync_api import expect


SETUP = """()=>{
 const cv=(x,y)=>[52+x*684/3.5,53+y*342/1.75];
 const layout={cue:cv(1.816,.892),one:cv(3.213,1.153),two:cv(2.138,.687),
              ball3:cv(2.58,.911),ball4:cv(2.67,.911),ball5:cv(2.476,1.135),
              ball6:cv(2.172,1.230),ball7:cv(2.463,1.427)};
 const mixedBalls={two:{profile:'pool-57',number:8},ball5:{profile:'pool-57',number:11},
   ball6:{profile:'pool-57',number:1},ball7:{profile:'pool-57',number:9}};
 sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
  mode:'free',layout,initial:layout,mixedBalls,striker:'cue',target:'one',power:2.97,
  heading:8.6*Math.PI/180,side:0,vertical:0,reality:'exact',
  goalPocket:'BR',goalTarget:'one',goalKind:'object'
 }));
}"""
OBSERVE = """(()=>{
 const NativeWorker=window.Worker;
 window.shotWorkerJobs=[];
 window.Worker=class extends NativeWorker{
  postMessage(job,...opts){
   if(job?.kind)window.shotWorkerJobs.push(job.kind);
   return super.postMessage(job,...opts);
  }
 };
})()"""


def check_quiet_mixed_strike(browser,url,baseline=False):
    for via in ("mouse","space","tap"):
        page=browser.new_page(viewport={"width":1440,"height":900},service_workers="block")
        failures=[]
        page.on("pageerror",lambda error: failures.append(str(error)))
        try:
            page.add_init_script(OBSERVE)
            page.goto(url+"#lab")
            page.evaluate(SETUP)
            page.reload()
            board=page.locator("#labTable")
            status=page.locator("#labStatus")
            striker=page.locator("#lab-cue")
            expect(board).to_be_visible()
            expect(page.locator("#labPower")).to_have_value("2.97")
            expect(page.locator("#lab-two")).to_have_attribute("data-ball-equipment","pool-57")
            initial=striker.get_attribute("transform")
            heading=page.locator("#labAngle").input_value()
            board.focus()
            page.keyboard.press("g")
            expect(page.locator("#labPanel")).to_have_class(re.compile(r"\blabQuiet\b"))
            strike=page.locator("#labStrike")
            if via=="tap":
                strike.click()
                expect(page.locator("#labPower")).to_have_value("2.97")
            else:
                if via=="mouse":
                    expect(strike).to_be_visible()
                    strike.hover()
                    page.mouse.down()
                else:
                    board.focus()
                    page.keyboard.down("Space")
                expect(strike).to_have_class(re.compile(r"\bisCharging\b"))
                page.wait_for_function("Number(document.querySelector('#labPower').value)>1")
                if via=="mouse":
                    page.mouse.up()
                else:
                    page.keyboard.up("Space")
            if baseline:
                expect(status).to_contain_text(re.compile(r"Проверка удара в лузу|попадание не подтверждено"),timeout=5000)
                print(via, "reproduced:", status.text_content(), flush=True)
                assert striker.get_attribute("transform")==initial
                assert "selected-pocket" in page.evaluate("window.shotWorkerJobs")
            else:
                expect(status).to_contain_text("Начальная скорость",timeout=3500)
                expect(status).to_contain_text("попадание не подтверждено")
                expect(striker).not_to_have_attribute("transform",initial)
                expect(page.locator("#labAngle")).to_have_value(heading)
                assert "selected-pocket" not in page.evaluate("window.shotWorkerJobs")
            assert not failures,failures
        finally:
            page.close()
