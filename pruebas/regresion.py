from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':720}); pg.add_init_script('globalThis.SIN_MISION=1'); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('file:///home/claude/reconquista/dist/Frontera.html'); pg.wait_for_timeout(800)
    pg.click('#b-como'); pg.wait_for_timeout(300)
    print('ayuda visible sobre menu:',pg.evaluate("document.elementFromPoint(640,300).closest('#ayuda')!==null")); pg.screenshot(path='arte/r_ayuda.png'); pg.keyboard.press('Escape')
    pg.click('#t-esc'); pg.click('#bandos button:nth-child(2)'); pg.click('#b-jugar'); t=__import__('time').time(); pg.wait_for_function('RQ.G.sim&&!RQ.G.modal',timeout=120000); print('carga s',round(__import__('time').time()-t,1))
    pg.evaluate("RQ.G.sinBorde=true;for(const r of RQ.DATA.RES)RQ.G.sim.jug[1].res[r]=5000"); pg.wait_for_timeout(500); pg.screenshot(path='arte/r_1280.png')
    pos=lambda e:pg.evaluate(e)
    # recolectar con clic derecho real
    n=pos("(()=>{const s=RQ.G.sim,c=s.jug[1].casa;const o=s.nodos.filter(n=>n.tipo==='oveja').sort((a,b)=>Math.hypot(a.cx-c.x,a.cy-c.y)-Math.hypot(b.cx-c.x,b.cy-c.y))[0];return RQ.aPantalla(o.cx,o.cy)})()"); pg.mouse.click(n['x'],n['y']-4,button='right'); pg.wait_for_timeout(400)
    print('ordenes',pos("RQ.G.sel.map(i=>RQ.G.sim.ents.get(i).o?.t).join()"))
    # Mayús + dos casas
    sit=pos("(()=>{const s=RQ.G.sim,c=s.jug[1].casa,r=[];for(let d=5;d<12&&r.length<2;d++)for(const [x,y] of [[-d,-3],[-3,-d],[-d,2]])if(r.length<2&&s.cabe(1,'casa',Math.round(c.x+x),Math.round(c.y+y))&&!r.some(q=>Math.hypot(q.a-c.x-x,q.b-c.y-y)<3)){const q=RQ.aPantalla(Math.round(c.x+x)+1,Math.round(c.y+y)+1);if(q.x>20&&q.x<1000&&q.y>130&&q.y<540)r.push({a:c.x+x,b:c.y+y,...q});}return r})()"); pg.keyboard.press('q'); pg.wait_for_timeout(200); pg.keyboard.down('Shift')
    for q in sit: pg.mouse.move(q['x'],q['y']); pg.wait_for_timeout(200); pg.mouse.click(q['x'],q['y']); pg.wait_for_timeout(250)
    pg.keyboard.up('Shift'); pg.keyboard.press('Escape'); print('casas colocadas',pos("RQ.G.sim.eds.filter(e=>e.p===1&&e.slot==='casa').length"))
    pos("(()=>{for(let i=0;i<20*70;i++)RQ.G.sim.paso()})()"); print('obras',pos("RQ.G.sim.eds.filter(e=>e.p===1&&e.slot==='casa').map(e=>e.obra).join()"),'tras obra',pos("RQ.G.sim.uds.filter(e=>e.p===1&&e.slot==='aldeano').map(e=>e.o?.t).join()"))
    # derribo en dos pulsaciones
    pos("RQ.UI.elige([RQ.G.sim.eds.find(e=>e.p===1&&e.slot==='casa').id])"); pg.keyboard.press('Backspace'); pg.wait_for_timeout(200); a=pos("RQ.G.sim.eds.filter(e=>e.p===1&&e.slot==='casa').length"); pg.keyboard.press('Backspace'); pg.wait_for_timeout(300); print('derribo',a,pos("RQ.G.sim.eds.filter(e=>e.p===1&&e.slot==='casa'&&e.hp>0).length"))
    # decisión con clic real
    for i,k in enumerate(['capitulacion','parias','saqueo']):
        pos(f"(()=>{{const v=RQ.G.sim.villas[{i}];RQ.G.sim.rinde(v,1)}})()"); pg.wait_for_selector('#decision.on'); pg.wait_for_timeout(200)
        if i==0: pg.screenshot(path='arte/r_decision.png')
        pg.click(f'#decision .tres button:nth-child({i+1})'); pg.wait_for_timeout(250)
    print('villas',pos("RQ.G.sim.villas.map(v=>v.estado+v.p).join()"),'palabra',pos("RQ.G.sim.jug[1].palabra"))
    pos("RQ.UI.elige([RQ.G.sim.villas[1].id])"); pg.wait_for_timeout(500); pg.screenshot(path='arte/r_villa.png')
    pos("RQ.G.sim.acaba(1,'hegemonia')"); pg.wait_for_selector('#final.on',timeout=20000); pg.wait_for_timeout(300); pg.screenshot(path='arte/r_final.png'); pg.click('#final .bot.s'); pg.wait_for_timeout(300); pg.click('#b-pausa'); print('resumen de nuevo',pos("document.querySelector('#final').classList.contains('on')")); pg.click('#final .bot'); pg.wait_for_timeout(300); print('menu',pos("!document.querySelector('#menu').hidden"),'errores',er); b.close()
