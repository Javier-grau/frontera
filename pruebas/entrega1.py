from playwright.sync_api import sync_playwright
import time
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=user-gesture-required']); cx=b.new_context(viewport={'width':1280,'height':720},accept_downloads=True); pg=cx.new_page(); pg.add_init_script('globalThis.SIN_MISION=1'); er=[]
    pg.on('pageerror',lambda e:er.append(str(e))); pg.on('console',lambda m:er.append(m.text) if m.type in('error','warning') else None)
    U='file:///home/claude/reconquista/dist/Frontera.html'; J=lambda e:pg.evaluate(e)
    lista=lambda:pg.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000)
    pg.goto(U); pg.wait_for_timeout(600); print('continuar oculto al estrenar',J("getComputedStyle(document.querySelector('#b-cont')).display")); pg.click('#t-esc'); pg.click('#bandos button:nth-child(2)'); pg.click('#nivel button:nth-child(1)'); t=time.time(); pg.click('#b-jugar'); lista(); print('carga',round(time.time()-t,1),'s')
    J("RQ.G.sinBorde=true;RQ.UI.elige(RQ.G.sim.uds.filter(u=>u.p===1&&u.slot==='aldeano').map(u=>u.id));(()=>{const s=RQ.G.sim;const n=s.nodos.filter(n=>n.tipo==='encina').sort((a,b)=>Math.hypot(a.cx-59,a.cy-59)-Math.hypot(b.cx-59,b.cy-59))[0];s.orden(1,RQ.G.sel,{t:'recolectar',id:n.id});RQ.UI.centra(n.cx,n.cy)})()")
    J("""(()=>{const S=RQ.SON,a=S.ac.createAnalyser();a.fftSize=2048;S._bus().m.connect(a);const d=new Float32Array(2048);window.__m=[];setInterval(()=>{a.getFloatTimeDomainData(d);let p=0,s=0;for(const x of d){p=Math.max(p,Math.abs(x));s+=x*x;}window.__m.push([p,Math.sqrt(s/2048)]);},50);window.__k={};const o=S.suena;S.suena=(k,q)=>{__k[k]=(__k[k]||0)+1;return o(k,q);};})()""")
    pg.wait_for_timeout(24000); print('audio',J("RQ.SON.ac.state"),'pico',J("Math.max(...__m.map(x=>x[0])).toFixed(2)"),'rms medio',J("(__m.reduce((a,x)=>a+x[1],0)/__m.length).toFixed(3)"),J("JSON.stringify(__k)"),'musica sonando',J("!!RQ.SON._M.p"))
    pg.click('#b-mas'); pg.click('#b-son'); pg.wait_for_timeout(300); pg.screenshot(path='arte/e_sonido.png'); pg.locator('#v-musica').fill('0.2'); pg.keyboard.press('Escape')
    # guardar en ranura, archivo, recargar la página, continuar
    (J("document.querySelector('#mezcla').classList.remove('on')"),pg.click('#b-mas'),pg.click('#b-part')); pg.wait_for_timeout(200); t0=J("RQ.G.sim.t"); pg.click('.ran:nth-of-type(2) button:has-text("Guardar")'); pg.wait_for_timeout(300); print(J("document.querySelector('#nota-p').textContent"),'pausado',J("RQ.G.sim.t")==t0); pg.screenshot(path='arte/e_partidas.png')
    with pg.expect_download() as d: pg.click('button:has-text("Guardar en un archivo")')
    d.value.save_as('/tmp/partida.json'); print('archivo',d.value.suggested_filename); pg.keyboard.press('Escape'); pg.wait_for_timeout(1500)
    R="[RQ.G.sim.jug[1].res.madera.toFixed(1),RQ.G.sim.uds.length,RQ.G.sim.t.toFixed(1),RQ.G.nivel].join()"
    J("document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pagehide'))"); a=J(R); pg.reload(); pg.wait_for_timeout(700); pg.screenshot(path='arte/e_menu.png'); print('volumen recordado',J("RQ.SON.vol.musica")); pg.click('#b-cont'); lista(); pg.wait_for_timeout(400); print('continuar',a,'->',J(R),'en pausa',J("RQ.G.pausa")); t1=J("RQ.G.sim.t"); pg.click('#b-pausa'); pg.wait_for_timeout(1500); print('sigue',J("RQ.G.sim.t")>t1,'trabajan',J("RQ.G.sim.uds.filter(u=>u.p===1&&u.o&&u.o.t==='recolectar').length")); pg.screenshot(path='arte/e_cont.png')
    pg.click('#b-mas'); pg.click('#b-ayuda'); pg.click('text=Guardar y salir al menú'); pg.wait_for_timeout(300); pg.click('#b-carg'); pg.wait_for_timeout(200)
    open('/tmp/malo.json','w').write('{"hola":1}'); pg.set_input_files('#arch','/tmp/malo.json'); pg.wait_for_timeout(300); print('archivo malo:',J("document.querySelector('#nota-p').textContent"))
    pg.set_input_files('#arch','/tmp/partida.json'); pg.wait_for_timeout(300); lista(); print('desde archivo',J(R))
    # decisión pendiente al guardar
    J("RQ.G.sim.rinde(RQ.G.sim.villas[0],1)"); pg.wait_for_selector('#decision.on'); J("dispatchEvent(new Event('pagehide'))"); pg.reload(); pg.wait_for_timeout(500); pg.click('#b-cont'); lista(); pg.wait_for_selector('#decision.on',timeout=20000); print('decision recuperada'); pg.click('#decision .tres button'); pg.wait_for_timeout(200); J("RQ.G.pausa=false;RQ.G.sim.acaba(1,'hegemonia')"); pg.wait_for_selector('#final.on',timeout=20000); print('auto borrada al acabar',J("localStorage.getItem('frontera.partida.auto')")); print('errores',er); b.close()
