# Imagen de la portada: la Toledo del juego de noche, con las ventanas encendidas.  python3 pruebas/fondo.py [solo]   (solo: reutiliza la captura)
import sys,json,os
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter as gf,label,find_objects,uniform_filter as uf
W,H=2560,1440;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if 'solo' not in sys.argv:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page(viewport={'width':W,'height':H});pg.add_init_script('globalThis.SIN_MISION=1');J=pg.evaluate
        pg.goto(f'file://{R}/dist/Frontera.html');pg.wait_for_timeout(900);J("RQ.UI.empieza({semilla:4,esc:'toledo',bando:'andalus'})");pg.wait_for_function("RQ.G.sim&&!document.querySelector('#carga').classList.contains('on')",timeout=120000)
        J("""(()=>{const G=RQ.G,s=G.sim,N=RQ.DATA.N;G.sinBorde=G.revela=G.pausa=true;RQ.UI.elige([]);RQ.ESC.toledo.rotulos.length=0;s.uds.length=0;
          for(const n of s.nodos)if(n.r==='oro'||n.r==='piedra'||n.tipo==='oveja'){n.q=0;for(let k=0;k<N*N;k++)if(s.ocup[k]===n.id)s.ocup[k]=0;}s.nodos=s.nodos.filter(n=>n.q>0);
          const E=s.eds.filter(e=>e.p===1),M=E.filter(e=>e.slot==='torre'||e.slot==='puerta'||e.slot==='muralla'),x0=Math.min(...M.map(e=>e.x))+2,x1=Math.max(...M.map(e=>e.x))-3,y0=Math.min(...M.map(e=>e.y))+2,y1=Math.max(...M.map(e=>e.y))-3;let q=7;const R=()=>(q=(q*16807)%2147483647)/2147483647;
          const libre=(x,y,w)=>{for(let b=-1;b<=w;b++)for(let a=-1;a<=w;a++)if(s.ocup[(y+b)*N+x+a])return false;return true;};let n=0;
          for(let i=0;i<4000&&n<26;i++){const x=x0+R()*(x1-x0)|0,y=y0+R()*(y1-y0)|0;if(libre(x,y,2)){s.edificio(1,'casa',x,y,true);n++;}}
          for(let i=0,m=0;i<600&&m<22;i++){const x=x0+R()*(x1-x0)|0,y=y0+R()*(y1-y0)|0;if(!s.ocup[y*N+x]){s.nodo(R()<.6?'olivo':'encina',x,y);m++;}}
          RQ.UI.cam.z=1.62;RQ.UI.centra(42.5,42.5);RQ.UI.cam.x-=420;RQ.UI.cam.y-=20;document.querySelector('#hud').style.display='none';})()""");pg.wait_for_timeout(5000);pg.screenshot(path='/tmp/noche.png')
        json.dump(json.loads(J("JSON.stringify(RQ.G.sim.eds.filter(e=>!e.plano).map(e=>{const q=RQ.aPantalla(e.cx,e.cy);return [q.x,q.y,e.slot,e.id]}))")),open('/tmp/noche.json','w'));b.close()
im=Image.open('/tmp/noche.png').convert('RGB');a=np.asarray(im).astype(np.float32)/255;L=json.load(open('/tmp/noche.json'));h,w,_=a.shape;y,x=np.mgrid[0:h,0:w].astype(np.float32);g=a@np.array([.3,.59,.11],np.float32)
s=1.62
# luna: azul frío, contraste suave; el agua recoge más luz
agua=gf(((a[...,2]>a[...,0]*1.35)&(a[...,2]>.3)&(a[...,1]>a[...,0]*1.15)).astype(np.float32),2.2)
b=a*.5+g[...,None]*.5;noche=np.power(b,1.12)*np.array([.25,.335,.56])
brillo=np.clip((g-gf(g,14))*5,0,1)*agua;noche=noche*(1+.25*agua[...,None])+brillo[...,None]*np.array([.16,.22,.32])
# charcos de luz de cada edificio
TA={'casa':(58,.34,-10),'alcazar':(170,.6,-46),'templo':(130,.6,-34),'mercado':(125,.72,-14),'cuartel':(105,.42,-20),'caballeriza':(95,.4,-12),'torre':(50,.6,-96),'puerta':(92,.85,-16),'galeria':(90,.4,-12)}
luz=np.zeros((h,w),np.float32);zona=np.zeros((h,w),np.float32)
def foco(T,cx,cy,r,f):
    x0,x1,y0,y1=[int(v) for v in(max(0,cx-r*3),min(w,cx+r*3),max(0,cy-r*3),min(h,cy+r*3))]
    if x1>x0 and y1>y0:T[y0:y1,x0:x1]+=f*np.exp(-(((x[y0:y1,x0:x1]-cx)**2+((y[y0:y1,x0:x1]-cy)*1.45)**2)/(2*r*r)))
for X,Y,t,i in L:
    if t=='muralla':continue
    r,f,d=TA.get(t,(70,.35,-10));r*=s/1.12*.72;d*=s/1.12*.8;ap=t=='casa' and i%4==0
    foco(luz,X,Y+d,r,f*(.3 if ap else 1))
    if not ap:foco(zona,X,Y+d*1.1,r*(.62 if t=='casa' else .75),1.6)
luz=np.clip(luz,0,1.1)
# ventanas: huecos pequeños y muy oscuros dentro de las casas encendidas
osc=(g<.17)&(np.clip(zona,0,1)>.32)&(a[...,1]<a[...,0]*1.12);lb,n=label(osc);ven=np.zeros((h,w),np.float32);rr=np.random.default_rng(5)
for k,q in enumerate(find_objects(lb),1):
    if q is None:continue
    dy,dx=q[0].stop-q[0].start,q[1].stop-q[1].start;ar=(lb[q]==k).sum()
    if 14<ar<700 and 5<dy<46 and 3<dx<34 and dy>dx*.75 and ar/(dx*dy)>.42 and rr.random()<.8:ven[q]=np.maximum(ven[q],(lb[q]==k)*rr.uniform(.7,1))
ven=gf(ven,.8);halo=gf(ven,9)*2.2+gf(ven,30)*3.2
o=noche+a*luz[...,None]*np.array([1.12,.68,.32])+ven[...,None]*np.array([1.,.66,.25])+halo[...,None]*np.array([.5,.25,.075])
alto=np.clip((420-y)/420,0,1)[...,None];o+=alto**1.5*np.array([.055,.04,.075])
o*=1-.45*np.clip(((x-w*.68)/(w*.72))**2+((y-h*.5)/(h*.86))**2,0,1)[...,None]                    # viñeta centrada en la ciudad
iz=np.clip((x-w*.06)/(w*.36),0,1)[...,None];o=o*(.36+.64*iz)+np.array([.012,.013,.03])*(1-iz)      # sombra bajo el menú, sin tapar el río
im=Image.fromarray((np.clip(o,0,1)**.94*255).astype('uint8'));im=Image.blend(im,im.filter(ImageFilter.GaussianBlur(12)),.13)
im.save(f'{R}/src/recursos/menu.jpg',quality=80,optimize=True,progressive=True);im.resize((1600,900),Image.LANCZOS).save('/tmp/ent/toledo_noche.png');print(os.path.getsize(f'{R}/src/recursos/menu.jpg')//1024,'KB ventanas',int((ven>.4).sum()))
