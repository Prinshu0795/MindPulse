"""Run after npm run build with Python Playwright and Chrome. No live requests."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

DIST = Path(__file__).resolve().parents[1] / 'dist'
ORIGIN = 'http://localhost:5002'


def serve(route):
    url = urlsplit(route.request.url)
    if url.path.startswith('/api/'):
        payload = dict(success=True, token='fixture',
                       user=dict(id='test', name='Tester', email='test@example.org'),
                       data=dict(mentalAssessments=[], checkins=[], legacyAssessments=[],
                                 pythonData=dict(insights=[], stress_triggers=[], current_scores={},
                                                 trends={}, sleep_energy={})))
        if url.path == '/api/practices':
            payload = []
        route.fulfill(json=payload, headers={'Access-Control-Allow-Origin': '*',
                      'Access-Control-Allow-Headers': 'authorization, content-type',
                      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'})
    elif route.request.url.startswith(ORIGIN + '/'):
        path = (DIST / url.path.lstrip('/')).resolve()
        assert path.is_relative_to(DIST)
        route.fulfill(path=path if path.is_file() else DIST / 'index.html')
    else:
        route.abort()


def check(page):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', serve)
    page.set_default_timeout(4500)
    page.goto(ORIGIN)
    def button(label):
        return page.get_by_role('button', name=label, exact=True)

    dialog = page.locator('dialog[open]')
    page.locator('main h1').wait_for()
    page.screenshot(path=DIST / 'desktop.png')
    button('Explore').hover()
    button('Explore').click()
    expect(button('Explore')).to_have_attribute('aria-expanded', 'true')
    page.keyboard.press('Escape')
    expect(button('Explore')).to_be_focused()
    page.locator('header .nav-cta').click()
    expect(dialog.locator('input[type=text]')).to_be_visible()
    page.keyboard.press('Escape')
    about = page.locator('footer a[href="/about"]').first
    about.scroll_into_view_if_needed()
    previous = page.evaluate('scrollY')
    about.click()
    page.wait_for_url(ORIGIN + '/about')
    page.wait_for_function('scrollY === 0')
    page.go_back()
    page.wait_for_function('y => Math.abs(scrollY-y)<3', arg=previous)
    expect(page.locator('header.fixed')).to_have_count(1)
    print('Desktop menus, sign-up, scroll restoration passed')
    button('Explore').click()
    page.locator('header a[href="/blog"]:visible').click()
    button('Sleep').click()
    page.locator('main a[href^="/blog/"]').first.click()
    page.locator('main a[href="/blog"]').first.click()
    expect(button('Sleep')).to_have_attribute('aria-pressed', 'true')
    page.locator('header a[href="/assessments"]:visible').click()
    page.locator('main button').first.click()
    page.wait_for_url(ORIGIN + '/dashboard?assessment=PSS-10')
    dialog.locator('input[type=email]').fill('test@example.org')
    dialog.locator('input[type=password]').fill('TestPassword123!')
    dialog.locator('[type=submit]').click()
    expect(dialog).to_have_attribute('aria-label', 'PSS-10')
    page.keyboard.press('Escape')
    page.wait_for_url(ORIGIN + '/dashboard')
    page.locator('main a[href="/dashboard/analysis"]').first.click()
    page.locator('main a[href="/dashboard"]').first.click()
    page.wait_for_url(ORIGIN + '/dashboard')
    for index, name in enumerate(('GAD-7', 'DASS-21', 'PHQ-9', 'WHO-5'), 1):
        page.locator('header a[href="/assessments"]:visible').click()
        page.locator('main button').nth(index).click()
        expect(dialog).to_have_attribute('aria-label', name)
        dialog.get_by_role('button', name='Close').click()
        page.wait_for_url(ORIGIN + '/dashboard')
    page.goto(ORIGIN + '/dashboard#small-steps')
    expect(page.locator('#small-steps')).to_be_in_viewport()
    page.locator('header a[aria-label="MindPulse Home"]').click()
    page.locator('main a[href="/checkin"]').first.wait_for()
    print('Blog filters, assessment login, dashboard and home passed')
    for width in (390, 320):
        page.set_viewport_size(dict(width=width, height=740))
        page.screenshot(path=DIST / f'mobile{width}.png')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        button('More').click()
        dialog.locator('a[href="/resources"]').click()
        page.wait_for_url(ORIGIN + '/resources')
        expect(dialog).to_have_count(0)
        page.locator('.mobile-dock a[href="/chat"]').click()
        page.wait_for_url(ORIGIN + '/chat')
        page.locator('header a[aria-label="MindPulse Home"]').click()
        page.wait_for_url(ORIGIN + '/')
    button('Menu').click()
    dialog.get_by_role('button', name='Toggle Theme').click()
    page.keyboard.press('Escape')
    expect(dialog).to_have_count(0)
    page.goto(ORIGIN + '/daily-checkin')
    page.wait_for_url(ORIGIN + '/checkin')
    page.goto(ORIGIN + '/ai-chat')
    page.wait_for_url(ORIGIN + '/chat')
    page.goto(ORIGIN + '/missing')
    expect(page.locator('main h1')).to_have_text('Page not found')
    assert not errors, errors
    print('Mobile shortcuts, drawer, 404 and JS error checks passed')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        check(browser.new_page())
        browser.close()
