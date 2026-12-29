"""Recorta las imágenes de figuras.py, las junta en una lámina por tropa y las guarda en src/recursos/figuras.json
uso: python3 empaqueta.py <carpeta de fotogramas> <carpeta de retratos> [suma]   (suma: conserva las que ya había)"""
import sys,json,base64,io,pathlib
from PIL import Image
FR,RE=map(pathlib.Path,sys.argv[1:3]);N={'quieto':1,'andar':8,'atacar':6,'morir':5};PXM=54;LADO=5.8;ZC=1.05
out=json.loads((pathlib.Path(__file__).parents[2]/'src/recursos/figuras.json').read_text()) if 'suma' in sys.argv else {};tot=0
def web(im,q):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,alpha_quality=88,method=6);return base64.b64encode(b.getvalue()).decode()
def limpia(im):
    a=im.getchannel('A').point(lambda v:0 if v<10 else v);im.putalpha(a);return im
for r in sorted(RE.glob('*.png')):
    n=r.stem;F=[];NV=n in('nave_c','nave_a','bastida_c') or n[:-2] in('pesquero','tarida','galera','coca');M={'quieto':1,'andar':1} if NV else N;zcf=2.2 if NV else ZC
    for a in M:
        for k in range(M[a]):
            for d in range(8):
                im=limpia(Image.open(FR/f'{n}-{a}-{k}-{d}.png').convert('RGBA'));b=im.getchannel('A').getbbox();T=im.width
                ox=T/2;oy=T/2+zcf*.8660254*PXM;F.append([im.crop(b),b[0]-ox,b[1]-oy])
    W=2048;x=y=h=0;pos=[None]*len(F)
    for i in sorted(range(len(F)),key=lambda i:-F[i][0].height):
        w,al=F[i][0].size
        if x+w+2>W:x=0;y+=h+2;h=0
        pos[i]=(x,y);h=max(h,al);x+=w+2
    A=Image.new('RGBA',(W,y+h));dat=[]
    for (im,dx,dy),(px,py) in zip(F,pos):A.paste(im,(px,py));dat.append([px,py,im.width,im.height,round(-dx,1),round(-dy,1)])
    lado,zc=(11.5,3.1) if n=='bastida_c' else (11.5,2.7) if NV else (4.5,1.65) if n=='camello_a' else (3.75,1.3) if n.split('_')[0] in('acemila','ligera','pesada','elite','rey','asedio','guzz','ariete','trueno','jineta') and n!='elite_a' else (2.85,1.02)
    im=limpia(Image.open(r).convert('RGBA'));b=im.getchannel('A').getbbox();p=im.width/lado
    out[n]=dict(a=web(A,80),f=dat,r=web(im.crop(b),84),p=[b[2]-b[0],b[3]-b[1],round(im.width/2-b[0],1),round(im.width/2+zc*.8660254*p-b[1],1),round(p,2)])
    t=len(out[n]['a'])+len(out[n]['r']);tot+=t;print(n,A.size,t//1024,'KB')
p=pathlib.Path(__file__).parents[2]/'src/recursos/figuras.json';p.write_text(json.dumps(out,separators=(',',':')));print('total',p.stat().st_size//1024,'KB')
