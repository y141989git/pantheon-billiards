"""Run against localhost test server: URL CHROMIUM python tools/relaxed_drill_smoke.py."""
import os
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1440, 'height': 900}, service_workers='block')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(os.environ['URL'] + '#lab')
    fixture = page.evaluate("""async ()=>{
      const {field}=await import('./table.js'),{MODEL}=await import('./physics-russian.js');
      const xy=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
      const layout={cue:xy(.8,.7),one:xy(1.3,1)};
      localStorage.setItem('onbill-session-type-v1','training');
      localStorage.removeItem('pantheon-shots-v1');
      sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,mode:'free',
        striker:'cue',target:'one',reality:'exact',heading:0,side:0,vertical:0,power:2.5,params:{...MODEL,cueElevation:0,squirtDegrees:0}}));
      return layout;
    }""")
    page.reload()
    board = page.locator('#labTable')
    status = page.locator('#labStatus')
    board.focus()
    page.keyboard.press('Backquote')
    expect(board).to_have_attribute('data-relaxed-drill', 'ready', timeout=20000)
    live = lambda: page.evaluate("JSON.parse(localStorage.getItem('pantheon-free-table-v1')).layout")
    shot_history = lambda: page.evaluate("JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]')")
    assert live()['cue'] == fixture['cue'] and 'one' not in live(), (fixture, live())
    board.focus()
    page.keyboard.press('Space')
    expect(status).to_contain_text('Начальная скорость', timeout=10000)
    board.focus()
    page.keyboard.press('Space')
    page.wait_for_function("JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]').length===1", timeout=12000)
    try:
        expect(status).to_contain_text('Начальная скорость', timeout=15000)
    except AssertionError:
        print(live(), shot_history()[0]['after']['layout'])
        raise
    assert len(shot_history()) == 1, shot_history()
    assert live()['cue'] == shot_history()[0]['after']['layout']['cue'], (live(), shot_history())
    page.wait_for_function("JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]').length===2", timeout=30000)
    expect(board).to_have_attribute('data-relaxed-drill', 'ready', timeout=15000)
    assert len(shot_history()) == 2
    board.focus()
    page.keyboard.press('Backquote')
    expect(status).to_contain_text('Свободная серия завершена')
    assert not errors, errors
    print('BROWSER PASS: starts with Ё, preserves cue, one queued advance/shot, scored auto-advance, clean exit.')
    browser.close()
