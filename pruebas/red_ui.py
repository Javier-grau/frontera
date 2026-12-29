# dos navegadores juegan en red contra un servidor local: python3 pruebas/red_ui.py [puerto]
import sys
from playwright.sync_api import sync_playwright
U=f'http://127.0.0.1:{(sys.argv[1:]+["8798"])[0]}/'
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    def nueva(n):
        c=b.new_context(viewport={'width':1280,'height':800});pg=c.new_page();pg.on('pageerror',lambda e:er.append(n+': '+str(e)));pg.on('dialog',lambda d:d.accept());return pg
    a=nueva('A');a.goto(U);a.wait_for_selector('#abre',state='detached',timeout=60000);a.click('#t-esc');a.wait_for_timeout(300);a.screenshot(path='arte/m_red_menu.png');a.click('#b-online');a.wait_for_timeout(600);a.fill("#sala input[placeholder='Tu nombre']",'Javier');a.screenshot(path='arte/m_red_0.png');a.click("#sala button:text('Crear una sala')");a.wait_for_selector('.pzs')
    url=a.evaluate("location.href");print('enlace',url)
    c=nueva('B');c.goto(url);c.wait_for_selector("#sala input[placeholder='Tu nombre']",timeout=60000);c.wait_for_timeout(800);c.fill("#sala input[placeholder='Tu nombre']",'<b>Ana</b>');c.click("#sala button:text-is('Entrar')");c.wait_for_selector('.pzs')
    print('mismo reino: empezar bloqueado',a.is_disabled("#sala button:text('Empezar')"));c.select_option("select[aria-label='Tu reino']",'nazaries');a.wait_for_timeout(300)
    s=a.locator('.cfs select');s.nth(0).select_option('4');a.wait_for_timeout(300);a.locator('.cfs select').nth(3).select_option('2v2');a.wait_for_timeout(300);c.locator("button:text('Ponerme aquí')").first.click();a.wait_for_timeout(400);a.screenshot(path='arte/m_red_sala.png');c.screenshot(path='arte/m_red_salab.png');print(a.inner_text('.pzs').replace('\n',' | '))
    a.click("#sala button:text('Empezar')")
    for q in(a,c):q.wait_for_function("RQ.G.sim&&RQ.G.sim.tick>40",timeout=120000)
    for q in(a,c):q.evaluate("RQ.G.sinBorde=true")
    print('sitios',a.evaluate("RQ.G.yo"),c.evaluate("RQ.G.yo"),'eq',a.evaluate("JSON.stringify(RQ.G.sim.libre.eq)"))
    H="""()=>new Promise(r=>{const f=()=>{const R=RQ.RED;if(R.q===0&&R.n>=META){r(R.n+':'+R.huella(RQ.G.sim));}else setTimeout(f,0)};f();})"""
    def iguales(k):
        # se capturan huellas por turno en las dos y se compara un turno común
        for q in(a,c):q.evaluate("()=>{if(!window.HU){window.HU={};const f=RQ.RED.paso;RQ.RED.paso=function(s){const r=f.call(this,s);if(this.q===0)window.HU[this.n]=this.huella(s);return r;};}}")
        a.wait_for_timeout(2500);x=a.evaluate("HU");y=c.evaluate("HU");m=[n for n in x if n in y];mal=[n for n in m if x[n]!=y[n]];print(k,len(m),'turnos comunes, distintos:',len(mal))
    # órdenes con el ratón de verdad: A manda a todos los pobladores a un árbol; B construye una casa
    q=a.evaluate("(()=>{const s=RQ.G.sim,c=s.jug[RQ.G.yo].casa,n=s.nodos.filter(n=>n.r==='madera').sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];RQ.UI.elige(s.uds.filter(u=>u.p===RQ.G.yo&&u.slot==='aldeano').map(u=>u.id));RQ.UI.centra(n.cx,n.cy);return RQ.aPantalla(n.cx,n.cy)})()");a.mouse.click(q['x'],q['y'],button='right')
    c.evaluate("RQ.UI.elige(RQ.G.sim.uds.filter(u=>u.p===RQ.G.yo&&u.slot==='aldeano').map(u=>u.id));RQ.UI.centra(RQ.G.sim.jug[RQ.G.yo].casa.x,RQ.G.sim.jug[RQ.G.yo].casa.y)");c.wait_for_timeout(300);c.keyboard.press('q');pos=c.evaluate("(()=>{const s=RQ.G.sim,k=s.jug[RQ.G.yo].casa;for(let r=5;r<14;r++)for(let a=0;a<6.28;a+=.3){const x=Math.round(k.x+Math.cos(a)*r),y=Math.round(k.y+Math.sin(a)*r),q=RQ.aPantalla(x+1,y+1);if(s.cabe(RQ.G.yo,'casa',x,y)&&q.x>300&&q.x<900&&q.y>150&&q.y<520)return q}})()");c.mouse.move(pos['x'],pos['y']);c.mouse.click(pos['x'],pos['y']);iguales('tras las primeras órdenes')
    print('A tala',a.evaluate("RQ.G.sim.uds.filter(u=>u.p===RQ.G.yo&&u.o&&u.o.t==='recolectar').length"),'B construye',c.evaluate("RQ.G.sim.eds.filter(e=>e.p===RQ.G.yo).map(e=>e.slot).join()"))
    a.screenshot(path='arte/m_red_juego.png');a.click('#b-pausa');c.wait_for_timeout(900);t=c.evaluate("RQ.G.sim.t");c.wait_for_timeout(1200);print('pausa para los dos',t==c.evaluate("RQ.G.sim.t"),c.inner_text('#red'));c.screenshot(path='arte/m_red_pausa.png');c.click('#b-pausa');c.wait_for_timeout(600)
    c.keyboard.press('l');c.wait_for_timeout(300);print('aliados de B:',c.inner_text('#aliados').replace('\n',' ')[:90])
    # B recarga la página a mitad: tiene que volver a la misma partida
    c.reload();c.wait_for_selector('#abre',state='detached',timeout=60000);c.wait_for_timeout(1200);a.wait_for_timeout(300);print('A ve:',a.inner_text('#red'));c.click("#sala button:text-is('Entrar')");c.wait_for_function("RQ.G.sim&&RQ.RED.activa&&RQ.RED.rec-RQ.RED.n<4&&RQ.G.sim.tick>100",timeout=120000);iguales('tras recargar B')
    # B se va: la máquina sigue por él
    c.click('#b-mas');c.click('#b-salir');a.wait_for_timeout(1500);print('B sale; máquinas en A:',a.evaluate("RQ.G.ia.L.map(q=>q.p).join()"),'|',a.inner_text('#avisos').replace('\n',' | ')[-90:]);t=a.evaluate("RQ.G.sim.t");a.wait_for_timeout(1500);print('la partida sigue',a.evaluate("RQ.G.sim.t")>t)
    a.evaluate("RQ.RED.dentro=true;RQ.G.sim.acaba(0,'conquista');RQ.RED.dentro=false");a.wait_for_timeout(1200);a.screenshot(path='arte/m_red_fin.png');a.click("#final button:text('Volver a la sala')");a.wait_for_selector('.pzs');print('de vuelta en la sala:',a.inner_text('.pzs').replace('\n',' | ')[:80]);print('errores',er);b.close()
