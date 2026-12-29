from PIL import Image, ImageDraw
import numpy as np, colorsys
im=Image.open('/mnt/user-data/uploads/b2cee5a6-image.png').convert('RGBA');a=np.array(im).astype(float)
ys,xs=np.where(a[...,3]>40);x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1;a=a[y0:y1,x0:x1];print('recorte',a.shape)
r,g,b,al=[a[...,i] for i in range(4)];lum=.3*r+.59*g+.11*b
rojo=np.clip((r-g-55)/45,0,1)*np.clip((60-(g-b))/40,0,1)        # granate: mucho más rojo que verde, y verde≈azul
osc=np.clip((165-lum)/75,0,1)*(1-rojo)                           # contorno marrón
def mez(k,c):
    o=a.copy()
    for i in range(3):o[...,i]=o[...,i]*(1-k)+c[i]*k
    return o
def ve(o,al=al):
    o=o.copy();o[...,3]=al;return Image.fromarray(np.clip(o,0,255).astype('uint8'))
vivo=mez(rojo,(186,36,30))
A=ve(a);B=ve(vivo);o=vivo.copy()
for i,c in enumerate((255,240,200)):o[...,i]=o[...,i]*(1-osc)+c*osc
C=ve(o)
for n,q in zip('ABC',(A,B,C)):q.save(n+'.png')
bg=Image.new('RGB',(1500,1000),(14,14,24))
for i,q in enumerate((A,B,C)):
    w=378*2;h=round(q.height*w/q.width);s=q.resize((w,h),Image.LANCZOS);bg.paste(s,(20,20+i*320),s)
    w=300;h=round(q.height*w/q.width);s=q.resize((w,h),Image.LANCZOS);bg.paste(s,(880,80+i*320),s)
    cr=q.crop((0,0,620,q.height)).resize((300,round(q.height*300/620)));bg.paste(cr,(1190,20+i*320),cr)
bg.save('cmp.png')
from scipy import ndimage as nd
m=al>90;gr=nd.binary_opening(m,iterations=9);cerca=nd.binary_dilation(gr,iterations=7);fino=nd.gaussian_filter((m&~cerca).astype(float),1.2)
fino=np.clip(fino*1.6,0,1)*(1-rojo);o=vivo.copy()
for i,c in enumerate((222,172,70)):o[...,i]=o[...,i]*(1-fino)+c*fino
T=ve(o);S='/home/claude/reconquista/src/recursos/'
T.resize((1100,round(T.height*1100/T.width)),Image.LANCZOS).save(S+'titulo.webp',quality=90,method=6)
F=Image.open('/mnt/user-data/uploads/2e86ad4b-image.jpg').convert('RGB').crop((258,370,875,1081));F.resize((330,380),Image.LANCZOS).save(S+'emblema.webp',quality=88,method=6)
q=Image.new('RGBA',(711,711),(0,0,0,0));q.paste(F,(47,0));q.resize((96,96),Image.LANCZOS).save(S+'icono.png')
