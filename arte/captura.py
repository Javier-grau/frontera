import sys
from playwright.sync_api import sync_playwright
vs=sys.argv[1].split(',')
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1500,'height':1000},device_scale_factor=1)
    er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
    for v in vs:
        pg.goto('file:///home/claude/reconquista/arte/lamina.html?v='+v);pg.wait_for_timeout(300)
        pg.locator('#k').screenshot(path=f'/home/claude/reconquista/arte/{v}.png')
        print(v,pg.title(),er);er.clear()
    b.close()
