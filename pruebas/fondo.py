# Imagen del menú: la Toledo del juego al anochecer
from playwright.sync_api import sync_playwright
from PIL import Image,ImageFilter,ImageChops,ImageEnhance
import numpy as np,json,io
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1); pg.add_init_script('globalThis.SIN_MISION=1'); pg.goto('file:///home/claude/reconquista/dist/Frontera.html'); pg.wait_for_timeout(500)
    pg.evaluate("RQ.UI.empieza({semilla:4,esc:'toledo',bando:'andalus'})"); pg.wait_for_function("!document.querySelector('#carga').classList.contains('on')",timeout=120000)
    pg.evaluate("RQ.G.sinBorde=true;RQ.G.revela=true;RQ.G.pausa=true;RQ.UI.elige([]);RQ.ESC.toledo.rotulos.length=0;RQ.UI.cam.z=1.12;RQ.UI.centra(42.5,42.5);RQ.UI.cam.x-=390;RQ.UI.cam.y-=10;document.querySelector('#hud').style.display='none'"); pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/noche.png'); L=json.loads(pg.evaluate("JSON.stringify(RQ.G.sim.eds.filter(e=>e.p===1&&!e.plano&&e.slot!=='muralla').map(e=>{const q=RQ.aPantalla(e.cx,e.cy);return [q.x,q.y,e.slot,e.id]}))")); b.close()
im=Image.open('/tmp/noche.png').convert('RGB'); a=np.asarray(im).astype(np.float32)/255; h,w,_=a.shape
g=a@np.array([.3,.59,.11]); a=a*.62+g[...,None]*.38
y,x=np.mgrid[0:h,0:w]; noche=a*np.array([.30,.37,.58])*1.05
luz=np.zeros((h,w),np.float32)
def foco(cx,cy,r,f):
    global luz
    x0,x1,y0,y1=[int(max(0,v)) for v in(cx-r*3,cx+r*3,cy-r*3,cy+r*3)]; 
    if x1<=x0 or y1<=y0: return
    luz[y0:y1,x0:x1]+=f*np.exp(-(((x[y0:y1,x0:x1]-cx)**2+((y[y0:y1,x0:x1]-cy)*1.5)**2)/(2*r*r)))
R={'casa':(46,.55,-8),'alcazar':(135,.75,-30),'templo':(95,.7,-20),'mercado':(90,.75,-6),'cuartel':(80,.5,-10),'caballeriza':(70,.45,-6),'torre':(34,.6,-68),'puerta':(66,.85,-6)}
for X,Y,s,i in L:
    r,f,d=R[s]
    if s=='casa' and i%3==0: f*=.35
    foco(X,Y+d,r,f)
luz=np.clip(luz,0,1.15)[...,None]
o=noche+a*luz*np.array([1.28,.84,.42]); 
alto=np.clip((560-y)/560,0,1)[...,None]; o+=alto*np.array([.10,.045,.05])*.9            # último resplandor
o*=1-.42*np.clip(((x-1330)/1250)**2+((y-540)/860)**2,0,1)[...,None]
iz=np.clip((x-120)/900,0,1)[...,None]; o=o*(.18+.82*iz**1.3)+np.array([.045,.045,.085])*(1-iz)*.9
im=Image.fromarray((np.clip(o,0,1)*255).astype('uint8')); im=Image.blend(im,im.filter(ImageFilter.GaussianBlur(9)),.16)
im.save('/home/claude/reconquista/src/recursos/menu.jpg',quality=80,optimize=True,progressive=True); im.save('/tmp/menu.png')
