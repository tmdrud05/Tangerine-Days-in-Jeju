# pip install playwright && playwright install chromium
import pathlib
from playwright.sync_api import sync_playwright
url=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':390,'height':760});errs=[]
    g.on('pageerror',lambda e:errs.append(e.stack or str(e)))
    g.goto(url);g.wait_for_timeout(500);g.evaluate("document.getElementById('splash').classList.add('off')");g.wait_for_timeout(500);g.screenshot(path='village.png')
    g.evaluate("S.mute=true;S.tut=3;S.open=16;go(0,1)");g.wait_for_timeout(1500);g.screenshot(path='field.png')
    g.evaluate("go(5,5)");g.wait_for_timeout(2500);g.screenshot(path='boss.png')
    print('errors:',errs)
