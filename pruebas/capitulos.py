# recorre capítulos por la interfaz: python3 pruebas/capitulos.py [cap yo …]; sin nada, todos por los dos lados
import sys
from playwright.sync_api import sync_playwright
CAPS=[('toledo',1,1),('sagrajas',1,2),('cuenca',1,3),('alarcos',1,4),('navas',1,5),('mallorca',2,1),('borriana',2,2),('puig',2,3),('valencia',2,4),('biar',2,5),('baeza',3,1),('cordoba',3,2),('jaen',3,3),('sevilla',3,4)]
a=sys.argv[1:];Q=[(c,int(y)) for c,y in zip(a[::2],a[1::2])] if a else [(c[0],y) for c in CAPS for y in(0,1)]
with sync_playwright() as p:
    b=p.chromium.launch()
    for c,yo in Q:
        _,camp,n=next(x for x in CAPS if x[0]==c); W,H=(1280,800) if yo==0 else (1024,700)
        pg=b.new_page(viewport={'width':W,'height':H}); pg.add_init_script('globalThis.SIN_MISION=1'); er=[]; pg.on('pageerror',lambda e:(er.append(str(e)),print('ERR',str(e)[:200],(e.stack or '')[:300]))); J=lambda e:pg.evaluate(e)
        foto=lambda k:pg.screenshot(path=f'arte/m_{c}{yo}_{k}.png')
        lista=lambda:pg.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000)
        pg.goto('file:///home/claude/reconquista/dist/Frontera.html'); pg.wait_for_timeout(700); pg.click('#t-camp');pg.click(f'.cuales button:nth-child({camp})'); pg.wait_for_timeout(150); pg.click(f'.caps button:nth-child({n})'); pg.wait_for_timeout(200); pg.click(f'.dosb button:nth-child({yo+1})'); lista(); J("RQ.G.sinBorde=true"); pg.wait_for_timeout(900); foto('inicio')
        J("globalThis.BOT=new RQ.IA(RQ.G.sim,RQ.G.yo,'normal')")
        AV="(()=>{const G=RQ.G,s=G.sim,F=s.t+%d;while(s.t<F&&!s.fin&&!s.esc.dlg&&!s.esc.epi&&!(s.esc.toma!==undefined&&s.t-s.esc.toma<1)){G.ia.paso();BOT.s=s;BOT.j=s.jug[G.yo];BOT.paso();s.paso();if(s.tick%%60===0){const e=s.esc,h=s.ents.get(e['h'+G.yo]);if(h){h.act='no';h.hp=h.hpMax;}if(s.ev.length>400)s.ev.splice(0,200);}}})()"
        ds=[];mal=[];guard=0
        for vuelta in range(160):
            if not J("!!RQ.G.sim.esc.epi"): J(AV%(60 if guard<2 or vuelta%2 else 2))
            pg.wait_for_timeout(120)
            if J("!!RQ.G.sim.fin"): break
            k=J("RQ.G.sim.esc.dlg")
            if k:
                pg.wait_for_selector('#decision.on .tres',timeout=15000); foto('d_'+k); d=J("(()=>{const e=document.querySelector('#decision > *');return [e.scrollHeight,innerHeight,document.querySelectorAll('#decision .con, #decision .cons > *').length]})()")
                if d[0]>d[1]: mal.append((k,d))
                if not J("document.querySelectorAll('#decision .tres button:not([disabled])').length"): print('SIN OPCIONES',c,yo,k,J("document.querySelector('#decision').innerText")[:700],J("JSON.stringify([RQ.G.sim.esc.elec,RQ.G.sim.esc.hechos,RQ.G.sim.esc.epi,RQ.G.sim.esc.toma,RQ.G.sim.t])"))
                J("(()=>{const b=[...document.querySelectorAll('#decision .tres button')].filter(x=>!x.disabled);b.sort((x,y)=>x.value-y.value)[0].click()})()"); pg.wait_for_selector('#b-sigue',timeout=8000); e=J("(()=>{const e=document.querySelector('#decision > *');return [e.scrollHeight,innerHeight,e.innerText]})()")
                if e[0]>e[1]: mal.append(('r_'+k,e[:2]))
                if 'undefined' in e[2] or 'NaN' in e[2]: mal.append((k,'texto roto'))
                foto('r_'+k); pg.click('#b-sigue'); ds.append(k+J("(RQ.G.sim.t/60).toFixed(0)"))
            elif J("RQ.G.sim.esc.toma!==undefined&&!RQ.G.sim.esc.epi") and guard<2: guard=2; pg.wait_for_timeout(500); foto('cartel')
            if guard==0 and J("RQ.G.sim.t>420&&!RQ.G.sim.esc.dlg"):
                guard=1; foto('barras'); J("dispatchEvent(new Event('pagehide'))"); t=J("RQ.G.sim.t.toFixed(0)"); pg.reload(); pg.wait_for_timeout(700); pg.click('#b-cont'); lista(); pg.wait_for_timeout(300)
                if abs(J("RQ.G.sim.t")-float(t))>2: mal.append(('recuperada',t,J("RQ.G.sim.t.toFixed(0)")))
                J("RQ.G.sinBorde=true;globalThis.BOT=new RQ.IA(RQ.G.sim,RQ.G.yo,'normal')"); pg.click('#b-pausa')
        f=J("JSON.stringify(RQ.G.sim.fin)")
        if f!='null': pg.wait_for_selector('#final.on',timeout=20000); pg.wait_for_timeout(300); foto('final')
        print(c,yo,f,' '.join(ds),'MAL' if mal or er or f=='null' else 'bien',mal,er[:3],flush=True); pg.close()
    b.close()
