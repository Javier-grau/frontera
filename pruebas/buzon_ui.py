# opiniones, contador, panel, icono y aviso en móvil: npx wrangler dev --port 8798 --ip 127.0.0.1 --var CLAVE_PANEL:<prueba>; python3 pruebas/buzon_ui.py <prueba>
import sys,json
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8798/';K=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    c=b.new_context(viewport={'width':1512,'height':860});c.route('**/beacon.min.js',lambda r:r.abort());pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));pg.on('dialog',lambda d:d.accept());pg.add_init_script('globalThis.SIN_MISION=1');J=pg.evaluate
    req=[];pg.on('request',lambda r:'/api/' in r.url and req.append((r.method,r.url.split('/api/')[1],(r.post_data or '')[:230])))
    pg.goto(U);pg.wait_for_selector('#abre',state='detached',timeout=60000);pg.wait_for_timeout(600);pg.screenshot(path='/tmp/ent/b1.png')
    L=lambda:pg.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000)
    pg.click('#b-opi');pg.click("#ayuda button:text('Enviar')");print('vacía:',pg.inner_text('#op-n'));pg.fill('#op-t','Me perdí en Cuenca: no sé cómo abrir brecha. <b>Ñandú</b>');pg.screenshot(path='/tmp/ent/b2.png');pg.click("#ayuda button:text('Enviar')");pg.wait_for_selector("text=Enviada");pg.screenshot(path='/tmp/ent/b3.png');pg.click("#ayuda button:text('Cerrar')")
    pg.click('#t-esc');pg.click('#b-jugar');L();J("for(let i=0;i<400;i++)RQ.G.sim.paso()");J("document.querySelector('#b-salir').click()");pg.wait_for_timeout(300)
    pg.click('#b-cont');L();J("RQ.G.sim.acaba(1,'conquista')");pg.wait_for_selector('#final.on',timeout=20000);pg.wait_for_timeout(300);pg.screenshot(path='/tmp/ent/b4.png');print('final libre tiene opinión:',pg.locator("#final button:text('Enviar opinión')").count());pg.click("#final button:text('Enviar opinión')");pg.wait_for_timeout(200);print('encima del final:',J("document.elementFromPoint(756,300).closest('#ayuda')!==null"));pg.click("#ayuda button:text('Volver')");J("document.querySelector('#final').classList.remove('on')");J("document.querySelector('#b-salir').click()")
    pg.click('#t-camp');pg.click('.cuales button:nth-child(1)');pg.click('.caps button:nth-child(1)');pg.locator('.dosb button').first.click();L();J("RQ.G.sim.acaba(0,'pacto')");pg.wait_for_timeout(2500);print('final campaña:',J("document.querySelector('#final').className"),pg.locator("#final button:text('Enviar opinión')").count())
    for r in req:print(r)
    q=c.new_page();q.goto(U+'panel');q.fill('#k','clave-equivocada');q.click('button');q.wait_for_timeout(600);print('mala:',q.inner_text('#e'));q.fill('#k',K);q.click('button');q.wait_for_selector('h2');q.wait_for_timeout(300);q.screenshot(path='/tmp/ent/b5.png',full_page=True);print(q.inner_text('#d')[:900])
    for u in('favicon.ico','icono-180.png'):r=c.request.get(U+u);print(u,r.status,r.headers.get('content-type'))
    print('sin origen:',c.request.post(U+'api/opinion',data='{"texto":"hola que tal"}').status,'sin clave:',c.request.get(U+'api/panel').status)
    pg.reload();n=len(req);pg.wait_for_selector('#abre',state='detached',timeout=60000);pg.click('#t-esc');pg.click('#b-jugar');L();print('tras entrar al panel no cuenta:',len(req)==n);c.close()
    m=b.new_context(**p.devices['iPhone 13']);m.route('**/beacon.min.js',lambda r:r.abort());pm=m.new_page();pm.on('pageerror',lambda e:er.append('movil '+str(e)));R=[];pm.on('requestfinished',lambda r:R.append(r.url.split('/')[-1]));pm.goto(U+'#sala=ABCDE',wait_until='commit');pm.wait_for_selector('#movil');pm.wait_for_timeout(2500);pm.screenshot(path='/tmp/ent/b6.png');print('móvil baja:',R);pm.click('#mv2');pm.wait_for_timeout(6000);print('entra:',pm.evaluate("[!!document.querySelector('#movil'),document.querySelector('#menu').dataset.p]"));m.close()
    print('ERR',er)
