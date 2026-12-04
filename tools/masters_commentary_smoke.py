"""Public commentary is a paraphrase tied to the exact card, not a result."""
from playwright.sync_api import expect


def check_masters_commentary(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900}, service_workers="block")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    try:
        page.goto(url + "#masters/fast-corner-object")
        masters = page.locator("#mastersPanel")
        commentary = masters.get_by_role("complementary", name="Комментарий трансляции")
        expect(commentary).to_be_visible(timeout=12000)
        expect(commentary.locator(".masters-broadcast-time")).to_have_text("49:32–49:44")
        expect(commentary.locator(".masters-broadcast-summary")).to_contain_text("жёлтый отошёл от борта")
        expect(commentary.locator(".masters-broadcast-note")).to_contain_text("не замер")
        expect(masters.locator(".masters-chapter")).to_contain_text("49:38")
        expect(masters.locator(".masters-play")).to_be_enabled()
        expect(masters.locator(".masters-coaching")).to_be_hidden()
        page.locator('button[data-shot-id="corner-in-off"]').click()
        expect(masters.locator(".masters-broadcast")).to_be_hidden()
        expect(masters.locator(".masters-broadcast-summary")).to_have_text("")
        page.locator('button[data-shot-id="fast-corner-object"]').click()
        expect(commentary).to_be_visible()
        assert not errors, errors
    finally:
        page.close()

    phone = browser.new_page(viewport={"width": 390, "height": 844}, service_workers="block", is_mobile=True, has_touch=True)
    try:
        phone.goto(url + "#master-references/ga-normal-cushion")
        masters = phone.locator("#mastersPanel")
        coaching = masters.get_by_role("region", name="Учебные видео · объяснения тренера")
        expect(coaching).to_be_visible(timeout=12000)
        expect(masters.locator(".masters-benchmark")).to_be_visible()
        expect(masters.locator(".masters-broadcast")).to_be_hidden()
        expect(coaching.locator(".masters-coaching-source")).to_contain_text("Лучшая самостоятельная тренировка по бильярду")
        expect(coaching.locator("li")).to_have_count(3)
        for key, stamp, title, summary in (
            ("stop","09:18–09:30","Клапштос","на месте без вращения"),
            ("follow","09:30–09:54","Накат","3½–4 борта"),
            ("draw","10:18–10:42","Оттяжка к средней","три борта"),
        ):
            item=coaching.locator(f'[data-coaching-clip="{key}"]')
            expect(item.locator(".masters-commentary-time")).to_have_text(stamp)
            expect(item.get_by_role("heading")).to_have_text(title)
            expect(item.locator("p")).to_contain_text(summary)
        expect(coaching.locator(".masters-coaching-note")).to_contain_text("не замеры скорости")
        expect(coaching.get_by_role("button")).to_have_count(0)
        expect(coaching.get_by_role("link")).to_have_count(0)
        assert coaching.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    finally:
        phone.close()
