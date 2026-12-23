"""Run python tools/check.py [chromium|firefox|webkit] with Playwright and a server on 8010."""
import shutil
import sys
from playwright.sync_api import sync_playwright

engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
base = next((arg for arg in sys.argv if arg.startswith('http://127.0.0.1:')), 'http://localhost:8010/')
with sync_playwright() as runtime:
    browser = getattr(runtime, engine).launch(
        executable_path=shutil.which('chromium') if engine == 'chromium' else None)
    errors = []
    page = browser.new_page(reduced_motion='reduce')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    for path in ['', 'Main/']:
        page.goto(base + path)
        page.wait_for_selector('article')
        links = page.locator('article a').evaluate_all('els=>els.map(a=>a.href)')
        assert len(set(links)) == 16
        assert page.evaluate('urls => Promise.all(urls.map(url => fetch(url))).then(rs => rs.every(r => r.ok))', links)
        page.evaluate("Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))")
        for w in (320, 390, 730, 768, 941, 1024, 1440):
            page.set_viewport_size({'width':w, 'height':900})
            assert page.evaluate('document.body.scrollWidth <= innerWidth'), w
            assert page.evaluate("""Array.from(document.querySelectorAll('#filters button, .cta, nav button'))
                .every(el=>el.scrollWidth<=el.clientWidth+1)"""), w
        page.set_viewport_size({'width':390, 'height':844})
        page.click('#next')
        assert page.locator('#screen').get_attribute('href') == links[3]
        page.click('#previous')
        assert page.locator('#featured').get_attribute('href') == links[2]
        page.focus('#screen')
        page.keyboard.press('ArrowRight')
        assert page.locator('#computer').get_attribute('src').endswith('view0.webp')
        for button in page.locator('#filters button').all()[1:]:
            button.click()
            assert page.locator('article').count() == 4
        page.click('#browse')
        page.keyboard.press('/')
        assert page.locator('#query:focus').count()
        page.fill('#query','elan')
        assert page.locator('article').count() == 1
        page.click('article button')
        page.reload()
        page.click('#saved')
        assert page.locator('article').count() == 1
        page.click('article button')
        assert page.is_visible('#empty')
        page.click('#empty button')
        page.select_option('#order','A–Z')
        assert page.locator('article h2').first.inner_text().strip() == 'Aurelia Resorts'
        page.select_option('#order','Newest')
        page.click('[data-icon=list]')
        assert page.locator('#cards.list').count()
        page.click('[data-icon=grid]')
        page.click('#about')
        assert page.is_visible('dialog')
        page.keyboard.press('Escape')
        assert not page.is_visible('dialog')
        print(engine, base + path, 'layout, demo links, controls and reduced motion passed')
    plain = browser.new_page(java_script_enabled=False)
    plain.goto(base+'Main/')
    assert plain.locator('#cards a').count() == 16
    assert plain.locator('#cards a').first.is_visible()
    assert plain.locator('#cards a').first.get_attribute('href') == '../the-haven/'
    assert not errors, errors
    print(engine, 'static fallback passed')
    if '--camera' in sys.argv:
        page.emulate_media(reduced_motion='no-preference')
        page.focus('#screen')
        last = 0
        for n in (1,2,3,4,3,2,1,0,-1,-2,-3,-4):
            page.keyboard.press('ArrowRight' if n > last else 'ArrowLeft')
            page.wait_for_function("n=>document.querySelector('#computer').src.endsWith('view'+n+'.webp')",arg=n)
            last = n
        page.focus('#next')
        page.wait_for_function("document.querySelector('#computer').src.endsWith('view0.webp')")
        assert not errors, errors
        print(engine, 'all camera positions passed')
    browser.close()
