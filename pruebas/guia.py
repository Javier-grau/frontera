# los primeros pasos y las «?»: python3 pruebas/guia.py carpeta
import sys
from playwright.sync_api import sync_playwright
O=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,y in((1440,860,0),(1100,700,1)):
        cx=b.new_context(viewport={'width':w,'height':h});pg=cx.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));J=pg.evaluate;foto=lambda k:pg.screenshot(path=f'{O}/g{y}_{k}.png');pg.goto('file:///home/claude/reconquista/dist/Frontera.html');pg.wait_for_timeout(600)
        def entra():
            pg.click('#t-camp');pg.click('.cuales button:nth-child(1)');pg.wait_for_timeout(200);pg.hover('#et-dif .duda');pg.wait_for_timeout(150);foto('menu');pg.click('.caps button:nth-child(1)');pg.wait_for_timeout(200);pg.click(f'.dosb button:nth-child({y+1})')
            pg.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000);pg.wait_for_timeout(500);pg.click('#mision .bot');J("RQ.G.sinBorde=true");pg.wait_for_timeout(1200)
        entra();paso=lambda:J("(document.querySelector('#pri')||{}).innerText||''").replace('\n',' | ')
        print(paso());foto(1)
        J("(()=>{const s=RQ.G.sim,Y=RQ.G.yo,U=s.uds.filter(u=>u.p===Y&&u.slot==='aldeano'),c=s.jug[Y].casa,o=s.nodos.filter(n=>n.r==='madera'||n.r==='alimento').sort((a,b)=>Math.hypot(a.cx-c.x,a.cy-c.y)-Math.hypot(b.cx-c.x,b.cy-c.y))[0];s.orden(Y,U.map(u=>u.id),{t:'recolectar',id:o.id})})()")
        pg.wait_for_timeout(1500);print(paso())
        J("(()=>{const s=RQ.G.sim;RQ.G.sel=s.uds.filter(u=>u.p===RQ.G.yo&&u.slot!=='aldeano').map(u=>u.id)})()");pg.wait_for_timeout(1500);print(paso());foto(3)
        pg.mouse.click(w*.5,h*.62,button='right');pg.wait_for_timeout(1300);print(paso());foto(4)
        pg.click('#heg .medidor:last-child');pg.wait_for_timeout(1300);foto('barra');print(paso())
        r=J("(()=>{const r=document.querySelector('#mini canvas').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height*.6]})()");foto(5);pg.mouse.click(*r);pg.wait_for_timeout(1300);print(paso());pg.click('#pri .bot');pg.wait_for_timeout(700);foto(6);J('RQ.G.sim.esc.calma=9999')
        for k,s in(('rec','#recursos .duda'),('bar','#heg .duda'),('obj','#guia .duda'),('pan','#info .duda')):pg.click(s);pg.wait_for_timeout(200);print(k,pg.inner_text('#pista')[:60].replace('\n',' '));foto('q_'+k)
        pg.click('#pri .enlace');pg.wait_for_timeout(500);print('fuera',paso()=='',J("!!document.querySelector('.mira')"))
        pg.reload();pg.wait_for_timeout(600);entra();print('segunda vez',repr(paso()));pg.click('#b-mas');pg.click('#b-ayuda');pg.wait_for_timeout(300);J("document.querySelector('#ayuda').scrollTop=9999");foto('ayuda');pg.click("text=Ocultar las «?»");pg.click("text=Repetir los primeros pasos");pg.wait_for_timeout(600);print('repite',paso()[:40],'vis',pg.is_visible('#recursos .duda'));print('errores',er)
    b.close()
