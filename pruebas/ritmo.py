# Ritmo, pantalla de carga y enciclopedia por capítulos
from playwright.sync_api import sync_playwright
import re
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':800}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    U='file:///home/claude/reconquista/dist/Frontera.html'; J=pg.evaluate
    pg.goto(U); pg.wait_for_timeout(900); print('ritmo',J('RQ.lento'))
    N=['Toledo','Sagrajas','Cuenca','Alarcos','Navas','Mallorca','Burriana','Puig','Valencia','Biar']
    for c in (1,2):
        for i in range(1,6):
            pg.goto(U); pg.wait_for_timeout(500); pg.click('#t-camp');pg.click(f'.cuales button:nth-child({c})'); pg.wait_for_timeout(150)
            pg.click(f'.caps button:nth-child({i})'); pg.wait_for_timeout(150)
            if i==1 and c==1: pg.screenshot(path='arte/m_cap.png')
            pg.click('.dosb button:nth-child(1)'); t=pg.inner_text('#carga'); print(N[(c-1)*5+i-1],'|',t.replace('\n',' ')[:120])
            if c==2 and i==4: pg.screenshot(path='arte/m_carga.png')
            pg.wait_for_function("!document.querySelector('#carga').classList.contains('on')",timeout=120000)
            if (c,i) in((2,4),(2,5)): pg.wait_for_timeout(300); pg.screenshot(path=f'arte/m_mision{i}.png'); print(re.findall(r'[^\n]*(?:minuto|\d:\d\d)[^\n]*',pg.inner_text('#mision')))
    pg.click('#mision .bot'); a=J('RQ.G.sim.t'); pg.wait_for_timeout(200)
    J("if(RQ.G.sim.esc.dlg)RQ.ESC.biar.resuelve(RQ.G.sim,RQ.G.sim.esc.dlg,0)"); a,t0=J('[RQ.G.sim.t,performance.now()]'); pg.wait_for_timeout(2500); c,t1=J('[RQ.G.sim.t,performance.now()]'); print('segundos de juego por segundo real',round((c-a)/((t1-t0)/1000),2),'reloj',pg.inner_text('#reloj'))
    pg.goto(U); pg.wait_for_timeout(700); pg.screenshot(path='arte/m_menu.png'); 
    J("localStorage.setItem('frontera.campana',JSON.stringify({caps:{},cron:RQ.HIST.ENT.map(e=>e.id)}))"); pg.reload(); pg.wait_for_timeout(600)
    pg.click('#b-cron'); pg.wait_for_timeout(300); pg.screenshot(path='arte/m_enc1.png')
    pg.select_option('.enc select','valencia'); pg.wait_for_timeout(200); pg.click('.enc nav button:has-text("la herida del rey")'); pg.wait_for_timeout(200); pg.screenshot(path='arte/m_enc2.png')
    for v in ('gen','biar','cuenca',''): pg.select_option('.enc select',v); print(v or 'todos',pg.locator('.enc nav button').count())
    print('errores',er); b.close()
