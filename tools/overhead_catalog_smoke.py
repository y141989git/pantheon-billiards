from playwright.sync_api import expect


def check_overhead_catalog(browser, url):
    for width,height in [(1440,900),(390,844)]:
        p=browser.new_page(viewport={"width":width,"height":height})
        errors=[]
        p.on("pageerror",lambda e:errors.append(str(e)))
        try:
            p.goto(url+"#master-overhead")
            expect(p.locator(".masters-heading")).to_have_text("Верхние ракурсы")
            expect(p.locator(".overhead-total")).to_contain_text("69 подтверждённых")
            expect(p.locator(".overhead-total")).to_contain_text("10 неполных")
            expect(p.locator(".overhead-total")).to_contain_text("17 с траекторией")
            expect(p.locator(".overhead-match")).to_have_count(5)
            expect(p.locator(".overhead-match summary").nth(1)).to_contain_text("Зверев — Володин · 15")
            p.get_by_label("Фильтр верхних ракурсов").select_option("tracked")
            p.locator('a[href="#master-overhead/vg-two-cushions-7013"]').click()
            expect(p.locator(".masters-title")).to_have_text("Два косых отскока одного белого")
            expect(p.locator(".masters-source")).to_be_hidden()
            expect(p.locator(".masters-play")).to_be_enabled()
            p.locator(".masters-play").click()
            expect(p.locator(".masters-clock")).not_to_have_text("0,00 с")
            p.get_by_text("Все верхние ракурсы",exact=False).first.click()
            expect(p.locator(".overhead-total")).to_be_visible()
            p.locator('a[href="#master-overhead/zv-overhead-4312-contact"]').click()
            expect(p.locator(".masters-chapter")).to_contain_text("Зверев — Володин")
            p.locator(".masters-overhead-back a").click()
            p.locator('a[href="#master-overhead/zv-two-short-bounces-2034"]').click()
            expect(p.locator(".masters-title")).to_have_text("Два отскока от правого короткого борта")
            expect(p.locator(".masters-analysis")).to_contain_text("1,21 м/с")
            expect(p.locator(".masters-play")).to_be_enabled()
            p.locator(".masters-overhead-back a").click()
            p.get_by_label("Фильтр верхних ракурсов").select_option("tracked")
            p.locator('a[href="#master-overhead/sk-overhead-in-off-1143"]').click()
            expect(p.locator(".masters-chapter")).to_contain_text("Стороженко — Крыжановский")
            expect(p.locator(".masters-title")).to_have_text("Свояк в верхнюю среднюю")
            expect(p.locator(".masters-analysis")).to_contain_text("0,98 м/с")
            expect(p.locator(".masters-source")).to_be_hidden()
            expect(p.locator(".masters-play")).to_be_enabled()
            p.locator(".masters-catalog-masters").click()
            expect(p.locator(".masters-heading")).to_have_text("Удары мастеров")
            expect(p.locator(".masters-option:not([hidden])")).to_have_count(6)
            p.locator(".masters-catalog-reference").click()
            expect(p.locator(".masters-heading")).to_have_text("Эталонные удары")
            assert not errors,errors
        finally:
            p.close()
