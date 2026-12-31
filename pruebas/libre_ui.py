# juega la partida libre por la interfaz: python3 pruebas/libre_ui.py [mapa modo reino]
import sys
from playwright.sync_api import sync_playwright
a=sys.argv[1:];Q=[a[:3]+[int((a+[2])[3])]] if a else [('meseta','conquista','navarra',2),('albufera','regicidio','almoravides',3)]
with sync_playwright() as p:
    b=p.chromium.launch()
    for ma,mo,ci,n in Q:
        er=[];mal=[];pg=b.new_page(viewport={'width':1512,'height':860});pg.add_init_script('globalThis.SIN_MISION=1');pg.on('pageerror',lambda e:er.append(str(e)));J=pg.evaluate;foto=lambda k:pg.screenshot(path=f'arte/m_l_{ci}_{k}.png')
        pg.goto('file:///home/claude/reconquista/dist/Frontera.html');pg.wait_for_timeout(700);pg.click('#t-esc');J(f"Object.assign(RQ.UI.LI,{{mapa:'{ma}',modo:'{mo}',civ:'{ci}',n:{n},riv:['azar','azar','azar'],tam:'auto',villas:1,recursos:'normal'}})");J("document.querySelector('#t-esc').click()");pg.click('#b-jugar')
        lista=lambda:pg.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000);lista();J("RQ.G.sinBorde=true");pg.wait_for_timeout(1200);foto('0_inicio')
        J("globalThis.BOT=new RQ.IALibre(RQ.G.sim,RQ.G.yo,'normal');RQ.G.sim.jug[RQ.G.yo].mult=1")
        AV="(()=>{const G=RQ.G,s=G.sim,F=s.t+%d;while(s.t<F&&!s.fin){G.ia.paso();if(!s.jug[0].cae)BOT.paso();s.paso();for(const e of s.ev)if(e.t==='rinde'&&e.p===G.yo){}if(s.ev.length>300)s.ev.splice(0,150);}})()"
        # textos emergentes de todos los botones de cada edificio propio y del poblador
        TX="""(()=>{const s=RQ.G.sim,Y=RQ.G.yo,mal=[],vis=new Set();const mira=n=>{for(const b of document.querySelectorAll('#acc button')){b.dispatchEvent(new Event('mouseenter'));const t=document.querySelector('#pista').innerText;if(/undefined|NaN|null|\\[object/.test(t)||t.length<8)mal.push(n+': '+t.slice(0,90));b.dispatchEvent(new Event('mouseleave'));}const i=document.querySelector('#info').innerText;if(/undefined|NaN|null/.test(i))mal.push('info '+n+': '+i.slice(0,90));const r=document.querySelector('#panel').getBoundingClientRect();if(r.top<0||r.right>innerWidth)mal.push('panel fuera '+n);};
         for(const e of [...s.eds,...s.uds]){const k=(e.p===Y?'mio ':'suyo ')+e.slot;if(vis.has(k)||e.hp<=0)continue;vis.add(k);RQ.UI.elige([e.id]);RQ.UI.hud();mira(k);if(e.slot==='aldeano'&&e.p===Y){const b=[...document.querySelectorAll('#acc button')].find(b=>b.innerText.trim()==='X');b.click();RQ.UI.hud();mira('pag2');b&&[...document.querySelectorAll('#acc button')].find(b=>b.innerText.trim()==='X').click();}}RQ.UI.elige([]);return mal;})()"""
        for mi in(6,14,22):
            J(AV%(mi*60-J("RQ.G.sim.t")));pg.wait_for_timeout(500)
            if J("!!RQ.G.sim.fin"):break
            if J("document.querySelector('#decision').classList.contains('on')"):pg.click('#decision .tres button');pg.wait_for_timeout(300)
            mal+=J(TX);J("RQ.UI.centra(RQ.G.sim.jug[RQ.G.yo].casa.x,RQ.G.sim.jug[RQ.G.yo].casa.y);RQ.UI.cam.z=.8;{const e=RQ.G.sim.eds.find(e=>e.p===RQ.G.yo&&e.slot===(%d<10?'alcazar':'herreria'));if(e)RQ.UI.elige([e.id]);}"%mi);pg.wait_for_timeout(700);foto(f'min{mi}')
        if not J("!!RQ.G.sim.fin"):
            # campana
            n=J("(()=>{const s=RQ.G.sim,Y=RQ.G.yo;RQ.UI.elige([s.eds.find(e=>e.p===Y&&e.slot==='alcazar').id]);RQ.UI.hud();return document.querySelectorAll('#acc button').length})()");
            J("[...document.querySelectorAll('#acc button')].pop().click()");J("BOT.paso=()=>{};for(let i=0;i<500;i++)RQ.G.sim.paso()");d=J("RQ.G.sim.eds.filter(e=>e.p===RQ.G.yo&&e.guar).reduce((a,e)=>a+e.guar.length,0)");pg.wait_for_timeout(400);foto('campana')
            J("(()=>{const s=RQ.G.sim;RQ.UI.elige([s.eds.find(e=>e.p===RQ.G.yo&&e.slot==='alcazar').id]);RQ.UI.hud();[...document.querySelectorAll('#acc button')].pop().click();for(let i=0;i<60;i++)s.paso();})()");d2=J("RQ.G.sim.eds.filter(e=>e.p===RQ.G.yo&&e.guar).reduce((a,e)=>a+e.guar.length,0)")
            print('refugiados',d,'tras el segundo toque',d2)
            # monje: convertir con clic derecho de verdad
            J("(()=>{const s=RQ.G.sim,Y=RQ.G.yo,c=s.jug[Y].casa,l=s.libreCerca(c.x+(Y?-7:7)|0,c.y+(Y?-7:7)|0),m=s.unidad(Y,'monje',l.x+.5,l.y+.5),q=s.libreCerca(l.x+4,l.y),v=s.unidad(1-Y,'pesada',q.x+.5,q.y+.5);v.act='no';m.fe=100;globalThis.MO=m;globalThis.VI=v;RQ.G.pausa=true;RQ.UI.cam.z=1.2;RQ.UI.centra(m.x+2,m.y);RQ.UI.elige([m.id]);s.niebla();})()");pg.wait_for_timeout(400)
            q=J("RQ.aPantalla(VI.x,VI.y)");pg.mouse.move(q['x'],q['y']-14);pg.mouse.click(q['x'],q['y']-14,button='right');pg.wait_for_timeout(200);o=J("MO.o&&MO.o.t");J("for(let i=0;i<380&&VI.p!==RQ.G.yo&&VI.hp>0;i++)RQ.G.sim.paso()");print('orden',o,'convertido',J("VI.p===RQ.G.yo"),J("VI.slot"));pg.wait_for_timeout(400);foto('monje');J("RQ.G.pausa=false")
            # guardar y cargar
            J("dispatchEvent(new Event('pagehide'))");t=J("RQ.G.sim.t");pg.reload();pg.wait_for_timeout(700);print(pg.inner_text('#b-cont'));pg.click('#b-cont');lista();pg.wait_for_timeout(300)
            if abs(J("RQ.G.sim.t")-t)>2 or not J("!!RQ.G.sim.libre"):mal.append('no se recupera')
            J("RQ.G.sinBorde=true;globalThis.BOT=new RQ.IALibre(RQ.G.sim,RQ.G.yo,'normal')");pg.click('#b-pausa');J("RQ.G.sim.jug.slice(1).forEach(j=>j.seRinde=1)");pg.wait_for_selector('#final.on',timeout=20000);pg.wait_for_timeout(400);foto('final')
        if J("!!RQ.G.sim.fin"):
            pg.wait_for_selector('#final.on',timeout=20000);pg.click('.invl');pg.wait_for_selector('#libro .pag .nota',timeout=20000);t=pg.inner_text('#libro')
            if any(q in t for q in('undefined','NaN','null')) or len(t)<400:mal.append('crónica: '+t[:80])
            print('crónica:',pg.inner_text('#libro h1').replace(chr(10),' '),'·',pg.locator('#libro .anyo').count(),'años');pg.keyboard.press('Escape')
        pg.wait_for_timeout(300);print(ma,mo,ci,'MAL' if mal or er else 'bien',mal[:12],er[:4]);pg.close()
    b.close()
