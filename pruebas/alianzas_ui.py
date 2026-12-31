# alianzas por la interfaz: python3 pruebas/alianzas_ui.py [mapa]
import sys
from playwright.sync_api import sync_playwright
ma=(sys.argv[1:]+['rio'])[0]
with sync_playwright() as p:
    b=p.chromium.launch();er=[];pg=b.new_page(viewport={'width':1440,'height':860});pg.add_init_script('globalThis.SIN_MISION=1');pg.on('pageerror',lambda e:er.append(str(e)));J=pg.evaluate
    pg.goto('file:///home/claude/reconquista/dist/Frontera.html');pg.wait_for_timeout(700);pg.click('#t-esc')
    J(f"Object.assign(RQ.UI.LI,{{mapa:'{ma}',modo:'conquista',civ:'castilla',n:4,riv:['aragon','almohades','nazaries'],tam:'auto',villas:1,recursos:'normal'}})");J("document.querySelector('#t-esc').click()");pg.select_option('select.lban','2v2');pg.locator('select.lban').scroll_into_view_if_needed();pg.wait_for_timeout(500);pg.screenshot(path='arte/m_al_menu.png')
    pg.click('#b-jugar');pg.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000);J("RQ.G.sinBorde=true");pg.wait_for_timeout(600)
    print('bandos',J("JSON.stringify([RQ.G.sim.libre.eq,RQ.G.sim.base.map(b=>[b.x,b.y])])"))
    J("globalThis.BOT=new RQ.IALibre(RQ.G.sim,0,'normal');globalThis.VA=m=>{const G=RQ.G,s=G.sim,F=s.t+m*60;while(s.t<F&&!s.fin){G.ia.paso();BOT.paso();s.paso();if(s.ev.length>300)s.ev.splice(0,150);}}")
    J("VA(16)");pg.wait_for_timeout(500)
    if J("document.querySelector('#decision').classList.contains('on')"):pg.click('#decision .tres button')
    J("RQ.G.sim.jug[0].res.oro=900;RQ.G.sim.jug[1].res.madera=900");pg.keyboard.press('l');pg.wait_for_timeout(400);pg.screenshot(path='arte/m_al_panel.png');print(pg.inner_text('#aliados').replace('\n',' | '))
    m=J("RQ.G.sim.eds.some(e=>e.p===0&&e.slot==='mercado'&&e.obra>=1)");o=J("RQ.G.sim.jug[1].res.oro")
    if m:pg.click("#aliados button[title='Enviar 100 de oro']");print('tributo',o,J("RQ.G.sim.jug[1].res.oro"))
    for t in("#aliados .fi button >> nth=0","#aliados button:text('Ayuda')","#aliados button[title='Pedir madera']"):
        pg.click(t);pg.wait_for_timeout(2600);print(t,'->',pg.inner_text('#avisos').replace('\n',' | ')[-230:])
    pg.screenshot(path='arte/m_al_avisos.png')
    # clic derecho sobre un aliado no ataca
    J("(()=>{const s=RQ.G.sim,a=s.uds.find(u=>u.p===1&&u.slot==='aldeano'&&u.hp>0),l=s.libreCerca(a.x+2|0,a.y|0),v=s.unidad(0,'lancero',l.x+.5,l.y+.5);globalThis.VI=a;globalThis.LA=v;RQ.G.pausa=true;RQ.UI.cam.z=1.2;RQ.UI.centra(a.x,a.y);RQ.UI.elige([v.id]);s.niebla();})()");pg.wait_for_timeout(300)
    q=J("RQ.aPantalla(VI.x,VI.y)");pg.mouse.click(q['x'],q['y']-8,button='right');print('orden sobre aliado',J("LA.o&&LA.o.t"));J("RQ.G.pausa=false")
    J("VA(25)");print('fin',J("JSON.stringify(RQ.G.sim.fin)"),J("(RQ.G.sim.t/60).toFixed(1)"))
    if not J("!!RQ.G.sim.fin"):J("RQ.G.sim.cae(2,'conquista');RQ.G.sim.cae(3,'conquista')")
    pg.wait_for_timeout(1500)
    if J("document.querySelector('#decision').classList.contains('on')"):pg.click('#decision .tres button');pg.wait_for_timeout(800)
    pg.screenshot(path='arte/m_al_fin.png');print(pg.inner_text('#final')[:420].replace('\n',' | '));print('errores',er);b.close()
