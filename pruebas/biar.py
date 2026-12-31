from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':800}); pg.add_init_script('globalThis.SIN_MISION=1'); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); J=lambda e:pg.evaluate(e)
    foto=lambda k:pg.screenshot(path=f'arte/m_{k}.png')
    lista=lambda:pg.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000)
    AV="(async(m)=>{const G=RQ.G,s=G.sim;while(s.t<m*60&&!s.fin&&!s.esc.dlg){G.ia.paso();s.paso();if(s.tick%60===0&&s.ev.length>400)s.ev.splice(0,200);}})"
    def sigue(m,ops):
        for _ in range(26):
            J(AV+f"({m})"); pg.wait_for_timeout(350)
            if J("!!RQ.G.sim.esc.dlg"):
                k=J("RQ.G.sim.esc.dlg"); pg.wait_for_selector('#decision.on',timeout=15000); foto('d_'+k); d=J("(()=>{const e=document.querySelector('#decision > *');return [e.scrollHeight,e.clientHeight,innerHeight]})()"); print('  dlg',k,J("(RQ.G.sim.t/60).toFixed(1)"),d); J(f"(()=>{{const b=[...document.querySelectorAll('#decision .tres button')],i={ops.get(k,1)-1};(b.find(x=>x.value==i&&!x.disabled)||b.find(x=>!x.disabled)).click()}})()"); pg.wait_for_selector('#b-sigue'); foto('r_'+k); e=J("(()=>{const e=document.querySelector('#decision > *');return [e.scrollHeight,innerHeight]})()"); print('     ',e); pg.click('#b-sigue'); pg.wait_for_timeout(250)
            elif J("!!RQ.G.sim.fin||RQ.G.sim.t>=%f"%(m*60)): break
    pg.goto('file:///home/claude/reconquista/dist/Frontera.html'); pg.wait_for_timeout(900); pg.click('#t-camp');pg.click('.cuales button:nth-child(2)'); pg.wait_for_timeout(200)
    pg.click('.caps button:nth-child(5)'); pg.wait_for_timeout(400); foto('capitulo'); pg.click('.dosb button:nth-child(1)'); lista(); J("RQ.G.sinBorde=true"); pg.wait_for_timeout(1500); foto('inicio')
    V=lambda n,x,y,rev=1:(J(f"RQ.G.revela={'true' if rev else 'false'};RQ.UI.centra({x},{y})"),pg.wait_for_timeout(1500),foto(n))
    V('villa',49,48); V('rio',30,44); V('llucia',31,70); J("RQ.G.revela=false")
    J("{const h=RQ.G.sim.ents.get(RQ.G.sim.esc.h0);h.hp=h.hpMax=9e3}") # el rey no puede morir antes de guardar
    J("{const s=RQ.G.sim;s.orden(0,s.uds.filter(u=>u.p===0).map(u=>u.id),{t:'mover',x:37,y:36})}"); sigue(4,{}); V('real',77,38,0); sigue(9,{}); foto('barras'); pg.hover('#heg .medidor'); pg.wait_for_timeout(200); foto('causas'); pg.mouse.move(600,500); J("dispatchEvent(new Event('pagehide'))"); t=J("RQ.G.sim.t.toFixed(0)"); pg.reload(); pg.wait_for_timeout(900); print('boton',pg.inner_text('#b-cont')); pg.click('#b-cont'); lista(); pg.wait_for_timeout(300); print('recuperada',t,J("RQ.G.sim.t.toFixed(0)"),J("RQ.G.ia.constructor.name"),J("RQ.DATA.N")); J("RQ.G.sinBorde=true"); pg.click('#b-pausa')
    J("{const h=RQ.G.sim.ents.get(RQ.G.sim.esc.h0);if(h)h.hp=h.hpMax}"); sigue(14,{}); V('nieve1',49,48); J("RQ.G.sim.esc.teson=70;{const h=RQ.G.sim.ents.get(RQ.G.sim.esc.h0);if(h)h.hp=h.hpMax}"); sigue(20,{'trato':3,'agua':1}); V('nieve2',77,38,0); V('nieve3',50,52); V('sierra',62,18); 
    print('fps',J("new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<3000?requestAnimationFrame(f):r((n/3).toFixed(0))};f()})"))
    J("RQ.G.revela=false;RQ.G.sim.esc.animo=15;RQ.G.sim.esc.teson=60"); sigue(34,{'botin':2,'rio':3,'mercado':1}); pg.wait_for_timeout(800); print(J("JSON.stringify([RQ.G.sim.fin,RQ.G.sim.t])")); pg.wait_for_selector('#final.on',timeout=20000); foto('final0')
    pg.click('text=Volver al menú'); pg.wait_for_timeout(300); pg.click('.caps button:nth-child(5)'); pg.click('.dosb button:nth-child(2)'); lista(); J("RQ.G.sinBorde=true"); pg.wait_for_timeout(1200); foto('musa1')
    J("RQ.G.sim.jug[1].res.oro=900;RQ.G.sim.jug[1].res.madera=900;RQ.G.sim.jug[1].res.piedra=900"); sigue(20,{'nieve1':2,'cautivo1':3}); foto('musa2'); J("RQ.G.sim.esc.teson=40;RQ.G.sim.esc.cab=3"); sigue(38,{}); pg.wait_for_timeout(800)
    print(J("JSON.stringify([RQ.G.sim.fin,RQ.G.sim.t])"))
    if J("!!RQ.G.sim.fin"): pg.wait_for_selector('#final.on',timeout=20000); foto('final1')
    J("(()=>{const o=document.createElement('div');o.id='lam';o.style='position:fixed;inset:0;z-index:9999;background:#222;display:grid;grid-template-columns:1fr 1fr;gap:6px';for(const k of [['obj','planobiar'],['obj','mapareino'],['edi','andalus','castbiar'],['edi','castilla','cabana']]){const c=RQ.HIST.lamina(k);c.style='width:100%;max-height:390px;object-fit:contain';o.append(c);}document.body.append(o);})()"); pg.wait_for_timeout(300); foto('laminas')
    print('errores',er); b.close()
