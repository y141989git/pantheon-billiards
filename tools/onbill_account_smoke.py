"""Exercise account UI with an injected backend; never sends a real e-mail."""
from playwright.sync_api import expect


def check_onbill_account(browser, url):
    page = browser.new_page(viewport={"width":1280,"height":800}, service_workers="block")
    try:
        page.goto(url + "#lab")
        page.locator("#labSettingsToggle").click()
        page.locator("#labAccount").click()
        dialog = page.get_by_role("dialog", name="Аккаунт и настройки")
        expect(dialog).to_contain_text("Облачная синхронизация пока не подключена.")
        expect(dialog.get_by_text("Почта", exact=True)).to_be_hidden()
        dialog.get_by_role("button", name="Закрыть аккаунт").click()

        page.evaluate("""async()=>{
          const {mountOnBillAccount}=await import('./onbill-account.js');
          const trigger=document.createElement('button');trigger.textContent='Тест аккаунта';
          trigger.id='mockAccount';document.body.prepend(trigger);
          window.mockLog=[];
          const user={id:'11111111-1111-4111-8111-111111111111',email:'test@example.invalid'};
          const create=()=>({
            auth:{
              onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),
              getSession:async()=>({data:{session:null}}),
              signInWithOtp:async({email})=>{window.mockLog.push(['otp',email]);return {};},
              verifyOtp:async({token})=>token==='123456'?{data:{user}}:{error:new Error('mock invalid')},
              signOut:async()=>{window.mockLog.push(['logout']);return {};},
            },
            from:table=>({
              select:()=>({eq:()=>Promise.resolve({data:[]})}),
              upsert:async()=>({data:[]}),
              insert:async()=>({data:[]}),
            })
          });
          mountOnBillAccount(trigger,{
            config:{url:'https://test.supabase.co',publishableKey:'sb_publishable_fake'},
            loadFactory:async()=>create
          });
        }""")
        page.locator("#mockAccount").click()
        mock = page.get_by_role("dialog", name="Аккаунт и настройки")
        mock.get_by_label("Почта").fill("test@example.invalid")
        mock.get_by_role("button", name="Получить код").click()
        expect(mock).to_contain_text("Код отправлен.")
        mock.get_by_label("Код из письма").fill("000000")
        mock.get_by_role("button", name="Войти").click()
        expect(mock).to_contain_text("Код не подошёл")
        mock.get_by_label("Код из письма").fill("123456")
        mock.get_by_role("button", name="Войти").click()
        expect(mock).to_contain_text("test@example.invalid")
        mock.get_by_role("button", name="Проверить обновления").click()
        expect(mock).to_contain_text("Настройки синхронизированы.")
        mock.get_by_role("button", name="Выйти").click()
        expect(mock).to_contain_text("Вы вышли.")
        assert page.evaluate("window.mockLog")==[["otp","test@example.invalid"],["logout"]]
    finally:
        page.close()
