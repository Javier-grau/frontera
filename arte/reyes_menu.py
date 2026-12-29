# recorta los retratos del menú (arte/reyes/N.jpg, 4:3) y los guarda para build.py
import pathlib
from PIL import Image,ImageOps
r=pathlib.Path(__file__).parent
# recorte en una imagen de 2212 de ancho: x inicial, y inicial, ancho
C={1:(96,110,1990),2:(92,110,1990),3:(98,140,1990),4:(110,70,1990),5:(110,95,1990)}
for n,(x,y,w) in C.items():
    i=ImageOps.exif_transpose(Image.open(r/f'reyes/{n}.jpg')).convert('RGB');k=i.width/2212;h=w*688/952
    i.crop([round(v*k) for v in(x,y,x+w,y+h)]).resize((1200,867),Image.LANCZOS).save(r.parent/f'src/recursos/reyes_{n}.webp',quality=84,method=6)
