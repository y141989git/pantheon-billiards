"""Verify actual rendered text contrast in the phone's settings and release history."""
from playwright.sync_api import expect

AUDIT = r"""root => {
  const rgb = value => (value.match(/[\d.]+/g) || []).map(Number);
  const over = ([r,g,b,a=1], [x,y,z]) =>
    [r*a+x*(1-a), g*a+y*(1-a), b*a+z*(1-a)];
  const light = color => color.slice(0,3).reduce((sum,v,i) => {
    const s=v/255;
    return sum + [0.2126,0.7152,0.0722][i]*(s<=.04045 ? s/12.92 : ((s+.055)/1.055)**2.4);
  },0);
  const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const items=[];
  for(let node; node=nodes.nextNode();){
    const e=node.parentElement, label=node.textContent.trim();
    if(!label || e.closest('script,style,svg,select,option,[aria-hidden="true"]') || !e.getClientRects().length
      || getComputedStyle(e).visibility!=='visible') continue;
    if(e.closest('[disabled]')) continue;
    items.push([e,label,getComputedStyle(e)]);
  }
  for (const e of root.querySelectorAll('select,input[placeholder]')){
    if(!e.getClientRects().length || e.disabled)continue;
    items.push([e,e.value||e.placeholder,getComputedStyle(e,e.matches('input')?'::placeholder':null)]);
  }
  return items.filter(([,label])=>label).map(([e,label,style])=>{
    const layers=[];
    for(let n=e;n;n=n.parentElement) layers.unshift(rgb(getComputedStyle(n).backgroundColor));
    const bg=layers.reduce((base,layer)=>over(layer,base),[255,255,255]);
    const fg=over(rgb(style.color),bg);
    return [label,(Math.max(light(bg),light(fg))+.05)/(Math.min(light(bg),light(fg))+.05)];
  });
}"""


def check_mobile_contrast(browser, url, output):
    for theme in ("dark", "light"):
        page = browser.new_page(viewport={"width": 844, "height": 390},
                                has_touch=True, is_mobile=True, color_scheme=theme)
        try:
            page.goto(url)
            expect(page.locator("html")).to_have_attribute("data-theme", theme)
            page.locator("#labFullscreen").tap()
            page.locator("#labMenuToggle").tap()
            settings = page.locator("#labExtras")
            expect(settings).to_be_visible()
            expect(settings.get_by_text("Текущий биток", exact=True)).to_be_visible()
            controls = settings.evaluate(AUDIT)
            assert any("Показывать обе руки" in label for label, _ in controls), controls
            assert len(controls) >= 20, controls
            assert not [(label, round(r,2)) for label,r in controls if r<4.5], (theme, controls)
            settings.locator("#labBallAppearance").evaluate("element => element.scrollIntoView({block:'start'})")
            page.screenshot(path=output / f"mobile-settings-{theme}.png")
            settings.locator("#labExtrasClose").tap()
            cloth = page.locator("#labClothToggle")
            if not cloth.is_visible():
                page.locator("#labMenuToggle").tap()
            cloth.tap()
            appearance = page.locator("#labClothMenu")
            expect(appearance.locator("#labPocketGallery")).to_be_visible()
            cards = appearance.locator("#labPocketGallery button").evaluate_all("(cards) => cards.map(card => card.getBoundingClientRect().top)")
            assert len(cards) == 3 and max(cards)-min(cards) < 2, cards
            page.locator('[data-pocket-gallery-profile="worn"]').tap()
            expect(page.locator('[data-pocket-gallery-profile="worn"]')).to_have_attribute("aria-pressed","true")
            looks = appearance.evaluate(AUDIT)
            assert any("Ведро" in label for label,_ in looks), looks
            assert not [(label, round(r,2)) for label,r in looks if r<4.5], (theme, looks)
            page.screenshot(path=output / f"mobile-appearance-{theme}.png")
            page.goto(url + "#equipment-report")
            page.locator("#engineOpenHistory").tap()
            history = page.locator("#historyPanel")
            expect(history).to_be_visible()
            expect(history.locator("#historyEntries summary").first).to_be_visible()
            notes = history.evaluate(AUDIT)
            assert len(notes) >= 10, notes
            assert not [(label, round(r,2)) for label,r in notes if r<4.5], (theme,notes)
            print(f"Mobile {theme}: {len(controls)} settings, {len(looks)} appearance, {len(notes)} history labels ≥4.5:1")
        finally:
            page.close()
