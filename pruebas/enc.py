from playwright.sync_api import sync_playwright
from PIL import Image
import io
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':800}); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.goto('file:///home/claude/reconquista/dist/Frontera.html'); pg.wait_for_timeout(900); im=[]
    s=lambda:im.append(Image.open(io.BytesIO(pg.screenshot())))
    s(); pg.click('#t-esc'); pg.wait_for_timeout(300); s(); pg.click('#b-volver'); pg.click('#b-cron'); pg.wait_for_timeout(400); s(); pg.fill('.enc input','cota'); pg.wait_for_timeout(200); print('busca cota:',pg.eval_on_selector_all('.enc nav button','x=>x.map(y=>y.textContent)')); pg.fill('.enc input','ballesta'); pg.click('.enc nav button:has-text("Ballesta")'); pg.wait_for_timeout(200); s()
    o=Image.new('RGB',(2560,1600)); [o.paste(x,((i%2)*1280,(i//2)*800)) for i,x in enumerate(im)]; o.save('arte/enc1.png')
    n=pg.evaluate("""()=>{const L=RQ.HIST.ENT;const c=document.createElement('canvas');c.width=240*9;c.height=(160+18)*Math.ceil(L.length/9);const g=c.getContext('2d');g.fillStyle='#111';g.fillRect(0,0,9999,9999);L.forEach((e,i)=>{const x=(i%9)*240,y=(i/9|0)*178;g.drawImage(RQ.HIST.lamina(e.d),x,y,240,160);g.fillStyle='#fff';g.font='14px sans-serif';g.fillText(e.n,x+4,y+174)});window._c=c;const ids=new Set(L.map(e=>e.id));const mal=[];for(const e of L){for(const v of e.v||[])if(!ids.has(v))mal.push(e.id+'->'+v);for(const k of e.s)if(!RQ.HIST.F[k])mal.push(e.id+' fuente '+k);if(!e.d)mal.push(e.id+' sin lámina')}for(const k of['uni','edi'])for(const b in RQ.HIST.FICHA[k])for(const q in RQ.HIST.FICHA[k][b])if(!ids.has(RQ.HIST.FICHA[k][b][q]))mal.push(q);return [L.length,L.filter(e=>e.libre).length,mal]}"""); print(n)
    import base64; d=pg.evaluate("window._c.toDataURL('image/png')"); open('arte/enc2.png','wb').write(base64.b64decode(d.split(',')[1])); print('errores',er); b.close()
