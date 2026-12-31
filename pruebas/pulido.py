import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':860}); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.on('console',lambda m:er.append(m.text) if m.type in('warning','error') else None); J=pg.evaluate
    foto=lambda k:pg.screenshot(path=f'arte/p_{k}.png')
    pg.goto('file:///home/claude/reconquista/dist/Frontera.html'); pg.wait_for_timeout(600); foto('menu')
    pg.click('#t-camp');pg.click('.cuales button:nth-child(1)');pg.click('.caps button:nth-child(2)'); pg.click('.dosb button:nth-child(1)'); pg.wait_for_selector('#mision.on',timeout=120000); pg.wait_for_timeout(300); foto('mision'); print('mision',J("(()=>{const r=document.querySelector('#mision .dialogo').getBoundingClientRect();return [r.top|0,r.bottom|0,innerHeight]})()")); pg.click('#mision .bot'); J("RQ.G.sinBorde=true;RQ.G.sim.esc.vistos.push('zaragoza')"); pg.wait_for_timeout(500)
    print('barra',J("[...document.querySelectorAll('#recursos,#sistema')].map(e=>{const r=e.getBoundingClientRect();return [r.left|0,r.right|0]})"))
    # selecciona tropa y prueba los mandos
    J("{const s=RQ.G.sim;RQ.UI.elige(s.uds.filter(u=>u.p===0&&u.slot!=='aldeano'&&!u.ali&&!u.heroe).map(u=>u.id));const u=s.uds.find(u=>u.heroe&&u.p===0);RQ.UI.centra(u.x,u.y);RQ.UI.cam.z=1.3}"); pg.wait_for_timeout(500); foto('tropa')
    print('panel',J("(()=>{const r=document.querySelector('#panel').getBoundingClientRect();return [r.top|0,r.bottom|0,r.width|0]})()"),J("document.querySelectorAll('#acc button').length"))
    for k,t in [('S','act'),('X','form')]:
        pg.keyboard.press(k.lower()); pg.wait_for_timeout(250); print(k,J(f"RQ.G.sel.map(i=>RQ.G.sim.ents.get(i).{t}).filter(x=>x).length"),J("[...document.querySelectorAll('#acc .activa kbd')].map(x=>x.textContent).join()"))
    pg.wait_for_timeout(3500); foto('linea')
    for k,modo in [('e','patrulla'),('t','proteger'),('r','seguir')]:
        pg.keyboard.press(k); pg.wait_for_timeout(150); m=J("RQ.G.modo&&RQ.G.modo.t")
        if modo=='patrulla': pg.mouse.click(1000,300)
        else:
            q=J("(()=>{const u=RQ.G.sim.uds.find(u=>u.heroe&&u.p===0);const a=RQ.aPantalla(u.x,u.y);return [a.x,a.y-14]})()"); pg.mouse.click(q[0],q[1])
        pg.wait_for_timeout(200); print(modo,m,J(f"RQ.G.sel.filter(i=>{{const u=RQ.G.sim.ents.get(i);return u.o&&u.o.t==='{modo}'}}).length"),J("RQ.G.modo"))
    foto('proteger')
    # detrás de un edificio
    J("{const s=RQ.G.sim,a=s.eds.find(e=>e.p===0&&e.slot==='alcazar');RQ.UI.elige([]);for(let i=0;i<5;i++){const u=s.unidad(0,i%2?'aldeano':'lancero',a.x-1.2+i*.9,a.y-1.1);u.o=null;}for(let i=0;i<3;i++)s.unidad(0,'aldeano',a.x-1.1,a.y+i);RQ.UI.centra(a.cx,a.cy);RQ.UI.cam.z=1.6}"); pg.wait_for_timeout(500); foto('silueta')
    pg.keyboard.press('o'); pg.wait_for_timeout(200); print('objetivos con O',J("document.querySelector('#mision').classList.contains('on')")); pg.keyboard.press('Escape')
    AV="(async(m)=>{const G=RQ.G,s=G.sim;while(s.t<m*60&&!s.fin&&!s.esc.dlg){G.ia.paso();s.paso();if(s.tick%60===0&&s.ev.length>400)s.ev.splice(0,200);if(s.tick%200===0&&s.esc.graf)s.esc.graf.push([s.t|0,s.uds.filter(u=>u.p===0&&u.slot!=='aldeano').length,s.uds.filter(u=>u.p===1&&u.slot!=='aldeano').length]);}})"
    n=0
    for _ in range(60):
        J(AV+"(30)"); pg.wait_for_timeout(250)
        if J("!!RQ.G.sim.esc.dlg"):
            pg.wait_for_selector('#decision.on',timeout=8000); 
            if n<2: foto(f'dlg{n}')
            print(J("RQ.G.sim.esc.dlg"),J("[...document.querySelectorAll('#decision .tres button')].map(b=>[...b.querySelectorAll('.fichas span')].map(x=>x.textContent).join(' | '))")); J("(()=>{const b=[...document.querySelectorAll('#decision .tres button')].filter(x=>!x.disabled);b.sort((x,y)=>x.value-y.value)[0].click()})()"); pg.wait_for_selector('#b-sigue'); pg.click('#b-sigue'); pg.wait_for_timeout(200)
            if n==0: foto('efecto')
            n+=1
        elif J("!!RQ.G.sim.fin"): break
    pg.wait_for_selector('#final.on',timeout=20000); pg.wait_for_timeout(300); foto('final_a'); pg.click('#final .tabs button:nth-child(2)'); pg.wait_for_timeout(100); foto('final_b'); pg.click('#final .tabs button:nth-child(3)'); foto('final_c'); print('final',J("(()=>{const e=document.querySelector('#final');return [e.scrollHeight,e.clientHeight]})()"))
    pg.click('text=Volver al menú'); pg.wait_for_timeout(200); pg.click('.caps button:nth-child(1)'); pg.click('.dosb button:nth-child(2)'); pg.wait_for_selector('#mision.on',timeout=120000); pg.keyboard.press('Enter'); pg.wait_for_timeout(1500); (pg.click('#b-mas'),pg.click('#b-salir')); pg.wait_for_timeout(300); print('salir',J("[RQ.G.sim===null,document.querySelector('#b-cont').textContent]")); print('errores',er); b.close()
