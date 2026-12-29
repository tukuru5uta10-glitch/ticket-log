import functools, http.server, os, threading
from playwright.sync_api import sync_playwright

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(channel=os.environ.get('BROWSER_CHANNEL') or None)
    for name, height in (('story', 1920), ('feed', 1350)):
        page = browser.new_page(viewport={'width': 1080, 'height': height})
        page.goto(f'http://127.0.0.1:{server.server_port}/insta/card.html?m={name}')
        page.wait_for_selector('body[data-ok]', timeout=30000)
        if page.evaluate('document.documentElement.scrollHeight') > height:
            raise SystemExit(f'{name}: 文字がはみ出しています')
        page.screenshot(path=os.path.join(root, 'insta', f'{name}.jpg'), type='jpeg', quality=92)
    browser.close()
