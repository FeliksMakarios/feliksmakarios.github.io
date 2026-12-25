"""Run after bundle exec jekyll build with Python Playwright and Chromium installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_pages(page, lang):
    other = 'id' if lang == 'en' else 'en'
    page.goto(f'/{lang}/')
    page.focus('#nav-toggle')
    page.keyboard.press('Enter')
    page.keyboard.press('Tab')
    assert page.locator('#site-nav a:first-child').evaluate('a => a === document.activeElement')
    page.keyboard.press('Shift+Tab')
    assert page.locator('#nav-toggle:focus').count()
    page.keyboard.press('Tab')
    page.keyboard.press('Escape')
    assert page.locator('#nav-toggle:focus').get_attribute('aria-expanded') == 'false'
    page.keyboard.press('Enter')
    page.set_viewport_size({'width': 768, 'height': 800})
    page.wait_for_selector('#nav-toggle[aria-expanded=false]', state='attached')
    assert page.is_visible('#site-nav')
    page.set_viewport_size({'width': 360, 'height': 800})
    page.wait_for_selector('#site-nav', state='hidden')

    page.locator('.topic').nth(1).click()
    assert page.is_visible('.about-facts a[href*="kupasai"]')
    page.locator('.news-body summary').first.click()
    assert page.is_visible('.news-body details[open] p')

    page.goto(f'/{lang}/teaching/')
    page.locator('.pub-filter button').nth(1).click()
    assert page.locator('.primary .area-grid:visible').count() == 1
    page.click('.rail-toggle')
    page.click('.rail a[href*="natural-language-processing/"]')
    assert page.url.endswith(f'/{lang}/teaching/natural-language-processing/')
    assert page.is_visible('.primary a[href="/demos/visualisasi-interaktif-nlp/"]')
    assert not page.is_visible('.rail')
    page.click('.rail-toggle')
    assert page.is_visible('.rail a[href="/demos/visualisasi-interaktif-nlp/"]')
    page.goto(f'/{lang}/publications/?area=unknown')
    assert page.locator('[data-filter=all]').get_attribute('aria-pressed') == 'true'
    assert page.locator('.pub-item').count() > 0
    for button in page.locator('.pub-filter button:not([data-filter=all])').all():
        area = button.get_attribute('data-filter')
        button.click()
        count = page.locator(f'.pub-item[data-area="{area}"]').count()
        assert page.locator('.pub-item:visible').count() == count > 0
        assert f'({count})' in button.inner_text()
    page.click('[data-filter=low-resource-languages]')
    page.click('.rail-toggle')
    assert page.locator('.sidebox:first-child a').count() == page.locator('.year-group:visible').count()
    page.locator('.sidebox:first-child a').first.click()
    assert page.locator('.year-group:focus').count() == 1
    page.reload()
    page.click(f'.lang-switch a[hreflang={other}]')
    assert page.url.endswith(f'/{other}/publications/?area=low-resource-languages')
    assert page.locator('[data-filter=low-resource-languages]').get_attribute('aria-pressed') == 'true'
    page.click('[data-filter=all]')
    assert '?' not in page.url
    page.go_back()
    assert page.is_visible('[data-area=low-resource-languages]')
    page.go_forward()
    assert page.is_visible('.year-group:first-child .pub-item')

    page.locator('.pub-cite:visible summary').first.click()
    copy = page.locator('.copy-bib:visible').first
    page.evaluate("Object.defineProperty(navigator, 'clipboard', {value: {writeText: async () => {throw Error()}}})")
    copy.click()
    assert page.locator('.pub-cite [role=status]:visible').first.inner_text()
    assert page.evaluate('getSelection().toString()').startswith('@')
    page.evaluate('navigator.clipboard.writeText = async text => window.copied = text')
    copy.click()
    assert page.evaluate('window.copied') == page.locator('.pub-cite code:visible').first.text_content()


with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory='_site')) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=which('chromium'))
        page = browser.new_page(base_url=f'http://127.0.0.1:{server.server_port}',
                                viewport={'width': 360, 'height': 800})
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for lang in ('id', 'en'):
            check_pages(page, lang)
        for demo in Path('_site/demos').glob('*/index.html'):
            html = demo.read_text()
            assert 'rel="canonical"' in html and 'name="description"' in html
        assert not errors, errors
        browser.close()
    server.shutdown()
print('Navigation, publications, teaching and demo checks passed.')
