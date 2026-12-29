# Cada tropa en sus ocho direcciones y gestos, y la partida con las figuras nuevas
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':860},device_scale_factor=2); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.on('console',lambda m:er.append(m.text) if m.type in('error','warning') else None); pg.add_init_script('globalThis.SIN_MISION=1'); J=pg.evaluate
    pg.goto('file:///home/claude/reconquista/dist/Frontera.html'); pg.wait_for_timeout(900); J("RQ.UI&&document.querySelector('#t-esc').click()"); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/fig/f_menu.png')
    t=J("(async()=>{const t=performance.now();await RQ.ART.abreLaminas();return Math.round(performance.now()-t)})()"); print('abrir láminas ms',t)
    for esc,bando,c in(('navas','castilla',None),('sagrajas','andalus',None),('toledo','castilla',None)):
        J("m=>RQ.UI.empieza(m)",{'semilla':3,'esc':esc,'bando':bando}); pg.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000)
        pg.wait_for_timeout(1500); pg.screenshot(path=f'/tmp/fig/f_{esc}.png')
    # choque de prueba
    J("""(()=>{const G=RQ.G,s=G.sim;G.sinBorde=true;const x=16,y=22;s.uds=s.uds.filter(u=>u.slot==='aldeano');for(const[i,k]of['lancero','lancero','lancero','tirador','ligera','pesada','elite'].entries())for(let j=0;j<3;j++){const l=s.libreCerca(x+j*1.3|0,y+i*1.2|0);if(l)s.unidad(0,k,l.x+.5,l.y+.5);}
     for(const[i,k]of['lancero','tirador','ligera','pesada','elite','guzz','velado','guardia','camello'].entries())for(let j=0;j<2;j++){const l=s.libreCerca(x+8+j*1.3|0,y-1+i*1.1|0);if(l)s.unidad(1,k,l.x+.5,l.y+.5);}G.revela=true;s.orden(0,s.uds.filter(u=>u.p===0&&u.slot!=='aldeano').map(u=>u.id),{t:'atacarmover',x:x+8,y:y+3});RQ.UI.centra(x+4,y+4);RQ.UI.cam.z=1.3})()""")
    pg.wait_for_timeout(3800); pg.screenshot(path='/tmp/fig/f_choque.png'); print(er); b.close()
