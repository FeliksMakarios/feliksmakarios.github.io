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


def check_assistant(page, lang):
    page.goto(f'/{lang}/')
    page.keyboard.press('/')
    page.focus('#search-tab')
    page.keyboard.press('ArrowRight')
    assert page.is_visible('#ask-panel')
    page.keyboard.press('Tab')
    assert page.is_visible('#ask-text:focus') or page.is_visible('.close-search:focus')
    requests = []
    def observe(req):
        requests.append(req.url)
    page.on('request', observe)

    def ask(question):
        page.fill('#ask-text', question)
        page.press('#ask-text', 'Enter')
        page.wait_for_selector('.ask-links a')
        return page.inner_text('.ask-summary')

    links = page.locator('.ask-links a')
    page.locator('.ask-examples button').first.click()
    page.wait_for_selector('.ask-links a[href*="#topic-"]')
    assert 'python' in links.first.inner_text().lower()
    ask('topik skripsi' if lang == 'id' else 'thesis topics')
    topics = set(page.locator('.ask-links a[href*="#topic-"]').evaluate_all('(a) => a.map(x => x.href)'))
    assert topics
    ask('Berapa jumlah publikasi?' if lang == 'id' else 'How many publications?')
    assert page.locator('.ask-links a[href*="#pub-"]').count() > 0
    followups = page.locator('.ask-next button')
    assert followups.count() > 0
    year = followups.first.inner_text()
    if year.isdigit():
        followups.first.click()
        page.wait_for_selector('.ask-links a[href*="#pub-"]')
        assert year in page.input_value('#ask-text')
        assert all(year in t for t in page.locator('.ask-links a[href*="#pub-"] small').all_text_contents())
    ask('Skrpsi Batak Toba Python' if lang == 'id' else 'Theiss Batak Toba Python')
    assert page.locator('.ask-links a[href*="#topic-"]').count() > 0
    assert all('python' in t.lower() for t in page.locator('.ask-links a[href*="#topic-"] small').all_text_contents())
    ask('CV')
    assert page.is_visible('.ask-links a[href$="/cv/"]')
    ask('xyznotfound999')
    assert page.is_visible('.ask-links a[href$="/research/"]')
    assert all(url.endswith(('/assistant.js', f'/search/{lang}.json')) for url in requests), requests
    page.remove_listener('request', observe)
    page.keyboard.press('Escape')
    page.click('.search-trigger')
    assert page.is_visible('#search-panel') and not page.input_value('#ask-text')
    page.click('#ask-tab')
    ask('Topik Batak Toba dengan Python')
    links.first.click()
    page.wait_for_selector('.topic-item:target[data-status="open"] details[open]')
    page.goto(f'/{lang}/research/topics/')
    expected = page.locator('#choices a[href*="#topic-"]').evaluate_all('(a) => a.map(x => x.href)')
    assert topics == set(expected)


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

    page.click('.hero-links a[href$="/cv/"]')
    counts = list(map(int, page.locator('.cv-counts dd').all_text_contents()))
    assert sum(counts[:2]) == page.locator('.academic-cv ol li').count() > 0
    assert page.locator('.academic-cv a[href$=".pdf"]').count() == 0
    page.goto(f'/{lang}/teaching/')
    assert page.locator('.course-list > details[open]').count() == 1
    assert page.is_visible('.course-list > details:first-child details summary')
    assert not page.locator('.course-list details details[open]').count()
    for slug, group in [('ai-app-studio', 1), ('image-processing', 2)]:
        category = page.locator('.course-list > details').nth(group)
        course = category.locator(f'a[href$="/{slug}/"]')
        assert course.count() == 1
        assert category.locator('.course-preview').is_visible()
        category.locator('summary').first.click()
        assert not category.locator('.course-preview').is_visible()
        category.locator('details').filter(has=page.locator(f'a[href$="/{slug}/"]')).locator('summary').click()
        assert course.is_visible()
        category.locator('summary').first.click()
    page.locator('.course-list details details summary').first.click()
    assert page.is_visible('.course-description .btn-detail')
    page.click('.rail-toggle')
    term = page.locator('.semester-panel > details[open] > details[open]')
    assert term.locator('summary').inner_text() == 'Genap 2026/2027'
    assert term.locator('a').count() == 3
    term.locator('summary').click()
    page.locator('.semester-panel summary', has_text='Ganjil 2026/2027').click()
    page.click('.rail a[href*="natural-language-processing/"]')
    assert page.url.endswith(f'/{lang}/teaching/natural-language-processing/')
    assert page.is_visible('.primary a[href="/demos/visualisasi-interaktif-nlp/"]')
    assert not page.is_visible('.rail')
    page.click('.rail-toggle')
    assert page.is_visible('.rail a[href="/demos/visualisasi-interaktif-nlp/"]')
    page.goto(f'/{lang}/research/#community-engagement')
    assert page.is_visible('.rail #community-engagement')
    assert page.locator('.rail .research-extra').count() == 2
    assert page.locator('.rail .research-extra').first.locator('#community-engagement').count() == 1
    page.goto(f'/{lang}/research/#map-low-resource-languages-corpus-construction')
    assert page.is_visible('#map-low-resource-languages-corpus-construction[open] .map-leaf')
    branch = page.locator('.map-branches summary').first
    branch.focus()
    page.keyboard.press('Enter')
    assert page.is_visible('.map-leaf a')
    papers = page.locator('.map-leaf a').evaluate_all('(links) => links.map(a => a.hash)')
    page.locator('.map-leaf a').first.click()
    assert page.is_visible(papers[0])
    assert sorted(papers) == sorted('#' + item for item in page.locator('.pub-item[id^="pub-"]').evaluate_all('(items) => items.map(i => i.id)'))
    page.goto(f'/{lang}/research/')
    page.click('.finder-entry a')
    choices = page.locator('#choices details:visible')
    total = choices.count()
    assert total > 0
    assert page.locator('#choices details[data-level=""], #choices details[data-skills=""]').count() == 0
    page.check('[value=low-resource-languages]')
    assert 0 < choices.count() < total
    page.check('[value=python]')
    page.check('[value=corpus]')
    assert '2/2' in choices.first.locator('.finder-match').inner_text()
    page.fill('#keywords', 'batak toba')
    page.select_option('#level', 'mid')
    assert choices.count() > 0
    assert choices.evaluate_all("""items => items.every(d =>
        d.dataset.area === 'low-resource-languages' && d.dataset.level === 'mid' &&
        d.textContent.toLowerCase().includes('batak toba'))""")
    page.fill('#keywords', 'zzzzzz0000')
    assert page.is_visible('#no-topics')
    page.click('#preferences button[type=reset]')
    page.wait_for_selector('#no-topics', state='hidden')
    assert choices.count() == total
    choices.first.locator('summary').focus()
    page.keyboard.press('Enter')
    choices.first.locator('a').first.click()
    assert page.is_visible('.topic-item[data-status="open"] details[open] .topic-body')
    page.goto(f'/{lang}/students/')
    assert not page.locator('.mentees details[open]').count()
    assert not page.locator('.mentees .tag-pub').count()
    for student in page.locator('.mentees .student-item').all():
        name = student.locator('summary')
        assert student.inner_text().strip() == name.inner_text().strip()
        name.press('Enter')
        assert student.locator('.student-title').is_visible()
        assert student.locator('.student-cohort').is_visible()
        assert student.locator('.tag-progress, .tag-proposal, .tag-open').is_visible()
        name.press('Enter')
    page.goto(f'/{lang}/students/#student-joy-eau-dia')
    assert page.is_visible('#student-joy-eau-dia details[open] .tag-progress')
    page.click('.rail-toggle')
    assert sum(map(int, page.locator('.field-bar b').all_text_contents())) == page.locator('.student-item').count()
    field = page.locator('.field-bar').first
    field.click()
    assert page.locator('.student-item:visible').count() == int(field.locator('b').text_content())
    page.keyboard.press('/')
    page.fill('#search-text', 'Samosir')
    page.select_option('.site-search select','paper')
    page.locator('.search-results a').first.click()
    page.wait_for_selector('.pub-item:target:visible')
    page.click('.search-trigger')
    page.fill('#search-text','Batak Toba')
    page.select_option('.site-search select','topic')
    page.locator('.search-results a').first.click()
    page.wait_for_selector('.topic-item:target details[open]')
    assert page.locator('.footer-links a[href^="mailto:"]').inner_text() == 'Email'
    page.goto(f'/{lang}/publications/?area=unknown')
    assert page.locator('[data-filter=all]').get_attribute('aria-pressed') == 'true'
    assert page.locator('.pub-item').count() > 0
    assert page.locator('.pub-timeline details[open]').count() == 0
    assert sum(map(int, page.locator('.year-bar b').all_text_contents())) == page.locator('.pub-item').count()
    reset = page.locator('.explore button').bounding_box()
    kind = page.locator('#pub-type').bounding_box()
    assert reset['x'] > kind['x'] and abs(reset['y'] - kind['y']) < 5
    page.fill('#pub-query', 'nonexistent-example-xyz')
    assert page.locator('.pub-item:visible').count() == 0
    page.fill('#pub-query', 'Samosir')
    page.select_option('#pub-type', 'journal')
    page.select_option('#pub-year', index=1)
    assert page.locator('.pub-item:visible:not([data-type=journal])').count() == 0
    assert 'q=Samosir' in page.url and 'type=journal' in page.url
    page.click('.explore button')
    for button in page.locator('.pub-filter button:not([data-filter=all])').all():
        area = button.get_attribute('data-filter')
        button.click()
        count = page.locator(f'.pub-item[data-area="{area}"]').count()
        assert page.locator('.pub-item:visible').count() == count > 0
        assert f'({count})' in button.inner_text()
    page.click('[data-filter=low-resource-languages]')
    page.click('.rail-toggle')
    assert page.locator('.year-bar:enabled').count() == page.locator('.year-group:visible').count()
    page.locator('.year-bar:enabled').first.click()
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
    assert not page.is_visible('.year-group:first-child .pub-item')
    page.locator('.year-summary').first.click()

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
            check_assistant(page, lang)
        for demo in Path('_site/demos').glob('*/index.html'):
            html = demo.read_text()
            assert 'rel="canonical"' in html and 'name="description"' in html
        assert not errors, errors
        browser.close()
    server.shutdown()
print('Navigation, publications, teaching and demo checks passed.')
