"""The tip clock stays above the ball, within the visible rim."""
from playwright.sync_api import expect


def check_cue_clock(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        page.goto(url + "#lab")
        expect(page.locator("#labPanel")).to_be_visible()
        clock = page.locator("#labTipClock")
        expect(clock).to_be_visible()
        assert clock.evaluate("""g=>{
          const center=document.querySelector('#labTipLargeBall');
          const r=center.r.baseVal.value;
          const front=!!(document.querySelector('#labTipLargeDot').compareDocumentPosition(g)&Node.DOCUMENT_POSITION_FOLLOWING);
          return front && g.children.length===12 && [...g.children].every((n,i)=>{
            const {x,y,width:w,height:h}=n.getBBox();
            return Number(n.textContent)===(i||12) && [
              [x,y],[x+w,y],[x,y+h],[x+w,y+h]
            ].every(([a,b])=>Math.hypot(a-50,b-50)<=r+.25);
          });
        }""")
    finally:
        page.close()
