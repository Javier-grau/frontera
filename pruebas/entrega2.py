from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':720}); pg.add_init_script('globalThis.SIN_MISION=1'); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); J=lambda e:pg.evaluate(e)
    pg.goto('file:///home/claude/reconquista/dist/Frontera.html'); pg.wait_for_timeout(500)
    for bando,i in (('castilla',0),('andalus',1)):
        J(f"RQ.UI.empieza({{semilla:3,bando:'{bando}',nivel:'facil'}});RQ.G.sinBorde=true"); pg.wait_for_function("!document.querySelector('#carga').classList.contains('on')",timeout=120000)
        J(f"(()=>{{const s=RQ.G.sim,j=s.jug[{i}];j.epoca=3;for(const r of RQ.DATA.RES)j.res[r]=3000;const c=j.casa;for(let y=0;y<72;y++)for(let x=0;x<72;x++)if(Math.hypot(x-c.x,y-c.y)<16)j.exp[y*72+x]=1;for(const n of s.nodos.filter(n=>Math.hypot(n.cx-c.x,n.cy-c.y)<9)){{n.q=0;s.ents.delete(n.id);s.ocup[n.y*72+n.x]=0}}s.nodos=s.nodos.filter(n=>n.q>0);s.niebla();RQ.UI.elige(s.uds.filter(u=>u.p==={i}&&u.slot==='aldeano').map(u=>u.id));RQ.UI.cam.z=1;RQ.UI.centra(c.x,c.y)}})()"); pg.wait_for_timeout(500)
        P=lambda x,y:J(f"RQ.aPantalla(RQ.G.sim.jug[{i}].casa.x+({x}),RQ.G.sim.jug[{i}].casa.y+({y}))")
        def tira(a,c,foto=None):
            pg.keyboard.press('s'); pg.wait_for_timeout(250); q=P(*a); pg.mouse.move(q['x'],q['y']); pg.mouse.down(); w=P(*c); pg.mouse.move(w['x'],w['y'],steps=5); pg.wait_for_timeout(300)
            if foto: pg.screenshot(path=foto)
            pg.mouse.up(); pg.wait_for_timeout(200)
        tira((-6.5,5.5),(5.5,-5.5),'arte/m_traza.png' if i==0 else None); print(bando,'tramos',J("RQ.G.sim.eds.filter(e=>e.slot==='muralla').length"),'piedra',J(f"RQ.G.sim.jug[{i}].res.piedra"))
        pg.keyboard.press('d'); pg.wait_for_timeout(200); q=P(0,6) if False else P(5.9,0); 
        n0=J("RQ.G.sim.eds.filter(e=>e.slot==='muralla').length"); pg.mouse.move(q['x'],q['y']); pg.wait_for_timeout(150); pg.mouse.click(q['x'],q['y']); pg.wait_for_timeout(200)
        print(' puerta',J("RQ.G.sim.eds.filter(e=>e.slot==='puerta').length"),'tramos sustituidos',n0-J("RQ.G.sim.eds.filter(e=>e.slot==='muralla').length"))
        J("(()=>{const s=RQ.G.sim;for(let k=0;k<20*25;k++)s.paso();for(const e of s.eds)if(e.id%4&&e.s.muro){e.obra=1;e.hp=e.hpMax}})()"); pg.wait_for_timeout(900); pg.screenshot(path=f'arte/m_{bando}.png')
    pg.keyboard.press('Escape'); a0=J("RQ.G.sim.eds.length"); J("RQ.UI.elige(RQ.G.sim.uds.filter(u=>u.p===1&&u.slot==='aldeano').map(u=>u.id))"); pg.wait_for_timeout(400); pg.keyboard.press('s'); pg.wait_for_timeout(200); pg.mouse.move(640,200); pg.mouse.down(); pg.mouse.move(200,650,steps=5); pg.mouse.up(); pg.wait_for_timeout(200); print('soltar en panel no construye',J("RQ.G.sim.eds.length")==a0,'modo',J("RQ.G.modo"))
    # villa amurallada por la IA
    J("""(()=>{const G=RQ.G,s=G.sim,A=[new RQ.IA(s,1,'dificil'),new RQ.IA(s,0,'dificil')];while(s.t<60*16&&!s.fin){for(const a of A)a.paso();s.paso();s.ev.length=0}G.revela=true;const e=s.eds.filter(e=>e.slot==='puerta')[0]||s.eds[0];const v=s.villas.slice().sort((a,b)=>Math.hypot(a.cx-e.cx,a.cy-e.cy)-Math.hypot(b.cx-e.cx,b.cy-e.cy))[0];RQ.UI.elige([]);RQ.UI.centra(v.cx,v.cy)})()"""); pg.wait_for_timeout(1500); pg.keyboard.press('Escape'); pg.screenshot(path='arte/m_villa.png'); print('errores',er); b.close()
