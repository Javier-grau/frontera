import sys,asyncio,json
from playwright.sync_api import sync_playwright
# uso: ver.py salida.png "js previo" segundos_sim
def main():
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':860},device_scale_factor=1); pg.add_init_script('globalThis.SIN_MISION=1')
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto('file:///home/claude/reconquista/dist/Frontera.html'); pg.wait_for_timeout(1200)
        pg.screenshot(path='arte/ui_menu.png')
        pg.evaluate("RQ.UI.empieza({semilla:3,bando:'castilla'});RQ.G.sinBorde=true"); t=__import__('time').time(); pg.wait_for_function('!RQ.G.modal',timeout=120000); print('carga',round(__import__('time').time()-t,1),'s'); pg.wait_for_timeout(800); pg.screenshot(path='arte/ui_inicio.png')
        # avanza la partida con IA en ambos lados
        r=pg.evaluate("""()=>{const G=RQ.G,s=G.sim;const o=new RQ.IA(s,0,'normal');const t0=performance.now();while(s.t<60*14&&!s.fin){o.paso();G.ia.paso();s.paso();}s.ev.length=0;const v=s.villas.find(v=>v.p===0)||s.villas[0];RQ.UI.centra(v.cx-3,v.cy-3);RQ.UI.elige(s.uds.filter(u=>u.p===0&&u.slot!=='aldeano').slice(0,30).map(u=>u.id));return [s.t,s.uds.length,performance.now()-t0]}""")
        pg.wait_for_timeout(1500); pg.screenshot(path='arte/ui_medio.png')
        pg.evaluate("RQ.G.revela=true;RQ.UI.centra(12,12);RQ.UI.cam.z=.9;RQ.UI.elige([RQ.G.sim.eds.find(e=>e.p===0&&e.slot==='cuartel').id])"); pg.wait_for_timeout(1200); pg.screenshot(path='arte/ui_base.png')
        pg.evaluate("RQ.UI.centra(59,59);RQ.UI.elige([])"); pg.wait_for_timeout(1200); pg.screenshot(path='arte/ui_base2.png')
        fps=pg.evaluate("""()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;if(performance.now()-t>2000)r(n/2);else requestAnimationFrame(f)};f()})""")
        pg.evaluate("const v=RQ.G.sim.villas[1];v.hp=1;v.p=-1;v.estado='libre';v.rendida=-1;RQ.G.sim.rinde(v,0)"); pg.wait_for_timeout(700); pg.screenshot(path='arte/ui_decision.png')
        print(r,'fps(software)',fps,'errores',errs[:6]); b.close()
main()
