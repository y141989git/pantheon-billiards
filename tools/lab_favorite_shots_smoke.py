"""Favorite cards restore exact launches; Slow Mo leaves the live board alone."""
from playwright.sync_api import expect


def check_lab_favorite_shots(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":900},service_workers="block")
    page.add_init_script("Math.random=()=>.375")
    try:
        page.goto(url+"#lab")
        save=page.locator("#labSaveFavoriteShot")
        star=page.locator("#labOpenFavoriteShots")
        modal=page.get_by_role("dialog",name="Избранные удары")
        table=page.locator("#labTable")
        expect(save).to_be_disabled()
        expect(star).to_be_enabled()
        star.click()
        expect(modal).to_contain_text("Пока ничего нет")
        modal.get_by_role("button",name="Закрыть избранные удары").click()

        page.locator(".labRealityModes [data-reality=realistic]").click()
        page.locator("#labPower").evaluate("el=>{el.value=3.7;el.dispatchEvent(new Event('input',{bubbles:true}));}")
        table.focus()
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=12000)
        expect(star).to_be_disabled()
        expect(save).to_be_enabled()
        save.click()
        expect(save).to_have_text("В избранном")
        expect(save).to_be_disabled()
        page.locator("#labSpeedMode").evaluate("el=>el.checked=true")
        table.focus()
        page.keyboard.press("Space")
        page.locator("#labSpeedMode").evaluate("el=>el.checked=false")
        expect(star).to_be_enabled(timeout=22000)
        shot=page.evaluate("""() => {
          const history=JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]');
          const entries=JSON.parse(localStorage.getItem('onbill-favorite-shots-v1')||'[]');
          if(entries.length!==1||history.length!==1)throw Error('wrong counts');
          if(JSON.stringify(entries[0].shot)!==JSON.stringify(history[0].before))throw Error('actual execution differs');
          return entries[0].shot;
        }""")
        original_after=page.evaluate("JSON.parse(localStorage.getItem('pantheon-shots-v1'))[0].after.layout")
        assert shot["reality"]=="realistic" and shot["execution"]["seed"] is not None
        assert shot["execution"]["angle"] != shot["heading"] or shot["execution"]["power"] != shot["power"]

        # Evict the real favorite from normal history before reload. Favorites
        # must not depend on the ring, or write new entries during replay.
        page.evaluate("""() => {
          const k='pantheon-shots-v1',entry=JSON.parse(localStorage.getItem(k))[0];
          const next=Array.from({length:10},(_,i)=>({...entry,before:{...entry.before,historyId:'later-'+i}}));
          localStorage.setItem(k,JSON.stringify(next));
        }""")
        page.evaluate("""() => {
          const k='onbill-favorite-shots-v1', e=JSON.parse(localStorage.getItem(k));
          delete e[0].shot.favoriteResult;
          localStorage.setItem(k,JSON.stringify(e));
        }""")
        page.reload()
        expect(star).to_have_attribute("data-count","1")
        live=page.locator("#lab-cue").get_attribute("transform")
        history=page.evaluate("localStorage.getItem('pantheon-shots-v1')")
        star.click()
        expect(modal).to_have_count(1)
        expect(modal.locator("[data-favorite-id]")).to_have_count(1)
        expect(modal).to_contain_text("Реалистичный")
        card=modal.locator("[data-favorite-id]")
        expect(card.locator(".labFavoriteShotPreview")).to_be_visible()
        expect(card.locator(".labFavoriteShotPreview circle")).to_have_count(6+len(shot["layout"]))
        expect(card.locator("strong")).to_have_text("Без забития",timeout=12000)
        assert card.locator(".labFavoriteShotPreview").bounding_box()["x"]>card.locator("strong").bounding_box()["x"]
        modal.get_by_role("button",name="Slow Mo").click()
        expect(modal).to_be_hidden()
        expect(table).to_have_attribute("data-replay-phase","setup")
        assert page.locator("#lab-cue").get_attribute("transform")!=live
        expect(table).to_have_attribute("data-replay-phase","flight",timeout=12000)
        expect(page.locator("#labStatus")).to_have_text("Slow Mo · избранный удар")
        table.focus()
        page.keyboard.press("s")
        expect(table).not_to_have_attribute("data-replay-phase","flight")
        assert page.locator("#lab-cue").get_attribute("transform")==live
        assert page.evaluate("localStorage.getItem('pantheon-shots-v1')")==history

        star.click()
        card.locator(".labFavoriteShotPreview").click(position={"x":12,"y":12},force=True)
        expect(modal).to_be_hidden()
        expect(page.locator("#labStatus")).to_contain_text("Избранный удар · Начальная скорость",timeout=12000)
        expect(table).not_to_have_attribute("data-replay-phase","flight")
        # Advance the remaining rollout through the game's own fast mode.
        page.locator("#labSpeedMode").evaluate("el=>el.checked=true")
        table.focus()
        page.keyboard.press("Space")
        page.locator("#labSpeedMode").evaluate("el=>el.checked=false")
        expect(star).to_be_enabled(timeout=22000)
        replayed=page.evaluate("JSON.parse(localStorage.getItem('pantheon-shots-v1')).at(-1)")
        assert replayed["before"]["layout"]==shot["layout"]
        assert replayed["before"]["execution"]==shot["execution"]
        assert replayed["after"]["layout"]==original_after
        star.click()
        modal.get_by_role("button",name="Удалить",exact=True).click()
        modal.get_by_role("button",name="Отмена",exact=True).click()
        expect(modal.locator("[data-favorite-id]")).to_have_count(1)
        modal.get_by_role("button",name="Удалить",exact=True).click()
        modal.get_by_role("button",name="Да, удалить",exact=True).click()
        expect(modal).to_contain_text("Пока ничего нет")
        page.reload()
        expect(star).to_have_attribute("data-count","0")
    finally:
        page.close()

    for w,h in ((844,390),(1024,768)):
        touch=browser.new_page(viewport={"width":w,"height":h},is_mobile=True,has_touch=True)
        try:
            touch.goto(url+"#lab")
            touch.locator("#labFullscreen").tap()
            team=touch.locator("#labPanel")
            expect(team.locator("#labFavoriteShotControls")).to_be_visible()
            star=team.locator("#labOpenFavoriteShots")
            before=team.locator("#labTable").bounding_box()
            star.tap()
            expect(team.locator("#labFavoriteShotsDialog")).to_be_visible()
            team.get_by_role("button",name="Закрыть избранные удары").tap()
            assert team.locator("#labTable").bounding_box()==before
        finally:
            touch.close()
