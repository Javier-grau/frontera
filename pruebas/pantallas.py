from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':1280,'height':800}); er=[]
    # partida guardada con la versión anterior (mapa de 72)
    v=c.new_page(); v.goto('file:///tmp/viejo/V.html'); v.wait_for_timeout(400)
    v.evaluate("RQ.UI.empieza({semilla:3,esc:'sagrajas',bando:'castilla'})"); v.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000)
    v.evaluate("for(let i=0;i<4000;i++){RQ.G.ia.paso();RQ.G.sim.paso()}"); viejo=v.evaluate("JSON.stringify({datos:RQ.serializa(RQ.G.sim,RQ.G.ia),t:RQ.G.sim.t})"); print('vieja',len(viejo),v.evaluate("RQ.DATA.N")); v.close()
    pg=c.new_page(); pg.on('pageerror',lambda e:er.append(str(e))); J=pg.evaluate
    pg.goto('file:///home/claude/reconquista/dist/Frontera.html'); pg.wait_for_timeout(500)
    J("(()=>{const c=document.querySelector('#b-cont');c.style.display='';c.hidden=false;c.textContent='Continuar: Alarcos 1195, como Yaqub al-Mansur · Normal · 9:55'})()")
    q="Math.max(...[...document.querySelectorAll('#menu button')].filter(b=>b.offsetParent).map(b=>Math.round(b.getBoundingClientRect().bottom)))"
    for w,h in[(1280,800),(1440,900),(1470,840),(1280,720)]: pg.set_viewport_size({'width':w,'height':h}); pg.wait_for_timeout(300); print('menu',w,h,J(q))
    for w,h in[(1280,720),(1470,840)]:
        pg.set_viewport_size({'width':w,'height':h})
        for m in[{'semilla':5},{'semilla':3,'esc':'navas','bando':'castilla'}]:
            J("m=>RQ.UI.empieza(m)",m); pg.wait_for_function("document.querySelector('#mision').classList.contains('on')",timeout=120000); pg.wait_for_timeout(300)
            print('mision',w,h,m,J("(()=>{const m=document.querySelector('#mision'),b=m.firstElementChild.getBoundingClientRect(),z=[...m.querySelectorAll('button')].pop().getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom),Math.round(z.bottom),G=RQ.G.modal]})()"))
            pg.screenshot(path=f"/tmp/fig/mis_{w}_{m.get('esc','esc')}.png"); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
            print(' barra',J("[...document.querySelectorAll('.caja')].filter(e=>e.offsetParent&&e.getBoundingClientRect().top<60).map(e=>[e.id,Math.round(e.getBoundingClientRect().left),Math.round(e.getBoundingClientRect().right)])"))
            pg.screenshot(path=f"/tmp/fig/jue_{w}_{m.get('esc','esc')}.png")
    J("v=>{const o=JSON.parse(v);RQ.UI.empieza({bando:'castilla',nivel:'normal',cargada:{x:RQ.restaura(o.datos),u:{}}})}",viejo); pg.wait_for_timeout(9000)
    print('vieja abierta N',J("[RQ.DATA.N,RQ.G.sim.t,document.querySelector('#mision').classList.contains('on')]")); J("RQ.G.pausa=false"); pg.wait_for_timeout(1500); print(' sigue',J("RQ.G.sim.t")); pg.screenshot(path='/tmp/fig/vieja.png')
    J("RQ.UI.empieza({semilla:3,esc:'navas',bando:'castilla'})"); pg.wait_for_function("document.querySelector('#mision').classList.contains('on')",timeout=120000); pg.keyboard.press('Enter'); print('nueva N',J("RQ.DATA.N"))
    # fluidez con mucha tropa: tiempo de un dibujado
    print('fps',J("""new Promise(r=>{const G=RQ.G,s=G.sim;const a=s.uds.filter(u=>u.p<2);RQ.UI.centra(a[0].x,a[0].y);let n=0,t=performance.now();const f=()=>{if(++n>=60)r([s.uds.length,Math.round((performance.now()-t)/60)+' ms por fotograma, sin tarjeta gráfica']);else requestAnimationFrame(f)};f()})"""))
    print('errores',er); b.close()
