# la crónica por la interfaz: python3 pruebas/cronica_ui.py partida.json carpeta [sitio]   (partida.json = RQ.serializa de una partida acabada)
import sys,json
from playwright.sync_api import sync_playwright
P=json.load(open(sys.argv[1]));O=sys.argv[2];Y=int(sys.argv[3]) if len(sys.argv)>3 else 0
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=1);er=[];pg.on('pageerror',lambda e:er.append(str(e)));J=pg.evaluate
    pg.add_init_script('globalThis.SIN_MISION=1');pg.goto('file:///home/claude/reconquista/dist/Frontera.html');pg.wait_for_timeout(700)
    fin=P['sim'].pop('fin');P['sim']['fin']=None
    pg.click('#t-esc');J("Object.assign(RQ.UI.LI,{n:2})");pg.click('#b-jugar');pg.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000)
    J("([o,f,y])=>{const q=RQ.restaura(o);const vv=q.sim.villas;for(const v of vv){v._b=document.createElement('i');v._i=document.createElement('i');v._b.append(document.createElement('i'));}RQ.G.sim=q.sim;RQ.G.ia=q.ia;RQ.G.yo=y;RQ.G.sim.op.yo=y;RQ.G.sim.fin=f||{p:y,m:'conquista',t:q.sim.t};RQ.G.sim.ev=[{t:'fin',p:RQ.G.sim.fin.p}];}",[P,fin,Y])
    pg.wait_for_selector('#final.on',timeout=20000);pg.wait_for_timeout(500);pg.screenshot(path=O+'/fin.png')
    pg.click('.invl');pg.wait_for_selector('#libro .pag',timeout=20000);pg.wait_for_timeout(800)
    n=pg.locator('#libro .barl button').count();print('pestañas',pg.locator('#libro .barl button').all_inner_texts())
    pg.screenshot(path=O+'/vista.png')
    otro=J("RQ.G.sim.jug.find(j=>j.bando!==RQ.G.sim.jug[RQ.G.yo].bando)?.i??1");pg.locator('#libro .barl button').nth(otro).click();pg.wait_for_timeout(1200);pg.screenshot(path=O+'/vista1.png')
    mal=[t for t in('undefined','NaN','null','[object') if t in pg.inner_text('#libro')];pg.click("#libro button:text('Solo los hechos')");pg.wait_for_timeout(500);pg.screenshot(path=O+'/hechos.png');mal+=[t for t in('undefined','NaN','null') if t in pg.inner_text('#libro')]
    pg.click("#libro button:text('Solo los hechos')");pg.wait_for_timeout(1000)
    with pg.expect_download() as d:pg.click("#libro button:text-is('Guardar')")
    f=O+'/cronica.html';d.value.save_as(f);print(d.value.suggested_filename,len(open(f).read())//1024,'KB')
    q=b.new_page(viewport={'width':1200,'height':900});q.goto('file://'+f);q.wait_for_timeout(500);q.screenshot(path=O+'/guardada.png',full_page=True)
    pg.locator('#libro .barl button').nth(Y).click();pg.wait_for_timeout(1000)
    with pg.expect_download() as d:pg.click("#libro button:text-is('Guardar')")
    f=O+'/cronica_propia.html';d.value.save_as(f);q.goto('file://'+f);q.wait_for_timeout(500);q.screenshot(path=O+'/propia.png',full_page=True)
    if pg.locator('#libro .idi').count():
        a=pg.inner_text('#libro h1');pg.click('#libro .idi');pg.wait_for_timeout(1000);print('idioma:',a,'→',pg.inner_text('#libro h1'))
    pg.keyboard.press('Escape');pg.wait_for_timeout(200);print('cerrada',not J("document.querySelector('#libro').classList.contains('on')"),'sigue el resumen',J("document.querySelector('#final').classList.contains('on')"))
    print('MAL' if mal or er else 'bien',mal,er[:3]);b.close()
