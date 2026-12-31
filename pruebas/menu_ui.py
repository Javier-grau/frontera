# menú principal: portada, pantallas interiores y tamaños de pantalla. python3 pruebas/menu_ui.py [puerto]
import sys
from playwright.sync_api import sync_playwright
U=f'http://127.0.0.1:{(sys.argv[1:]+["8798"])[0]}/'
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    for n,(w,h) in {'g':(1512,945),'m':(1440,780),'s':(1180,700),'x':(900,700)}.items():
        c=b.new_context(viewport={'width':w,'height':h});pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));pg.goto(U);pg.wait_for_selector('#abre',state='detached',timeout=60000);pg.wait_for_timeout(700)
        V=lambda:pg.evaluate("for(let i=0;i<3&&document.querySelector('#menu').dataset.p!=='portada';i++)document.querySelector('#b-volver').click()")
        pg.screenshot(path=f'arte/m_me_{n}0.png');print(n,'nuevo:',pg.inner_text('#menu .cab').replace('\n',' | '))
        if n in 'gm':
            pg.evaluate("RQ.UI.LI.villas=1");pg.click('#t-camp');pg.click('.cuales button >> nth=0');pg.click('.caps button >> nth=0');pg.wait_for_timeout(400);pg.evaluate("document.querySelector('#capitulo').classList.remove('on');globalThis.SIN_MISION=1");pg.click('#b-volver');pg.click('#b-volver');pg.click('#t-esc');pg.click('#b-jugar');pg.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000);pg.evaluate("(()=>{const s=RQ.G.sim;while(s.t<200)s.paso();s.ev.length=0;})()");pg.wait_for_timeout(800);pg.click('#b-mas');pg.click('#b-salir');pg.wait_for_timeout(600)
            pg.click('#t-camp');pg.wait_for_timeout(300);pg.screenshot(path=f'arte/m_me_{n}1.png');print('   guardada:',pg.inner_text('#menu .cab').replace('\n',' | '))
        V();pg.click('#t-esc');pg.wait_for_timeout(500);pg.screenshot(path=f'arte/m_me_{n}2.png');V();pg.click('#t-lin');pg.wait_for_timeout(600);pg.screenshot(path=f'arte/m_me_{n}3.png')
        print('   desborda a lo ancho',pg.evaluate("document.querySelector('#menu').scrollWidth>innerWidth"),'alto',pg.evaluate("document.querySelector('#menu').scrollHeight"),h)
        if n=='g':
            pg.click('#b-pant2');pg.wait_for_timeout(500);print('   pantalla:',pg.get_attribute('#b-pant2','title'));pg.click('#b-pant2');pg.wait_for_timeout(300);print('   ',pg.get_attribute('#b-pant2','title'))
            pg.click("#linea button:text-is('Entrar')");print('   sin código:',pg.inner_text('.lin .no'))
            pg.fill("#linea input[placeholder='Código']",'ZZZZZ');pg.click("#linea button:text-is('Entrar')");pg.wait_for_timeout(1200);print('   sala falsa:',pg.inner_text('.lin .no'))
        pg.goto(U+'#sala=ABCDE');pg.reload();pg.wait_for_selector('#abre',state='detached',timeout=60000);pg.wait_for_timeout(1100)
        if n=='m':pg.screenshot(path='arte/m_me_inv.png');print('   invitado:',pg.evaluate('location.hash'),pg.inner_text('.lin h2'))
        c.close()
    print('errores',er);b.close()
