"""Compila el juego. python3 build.py
 dist/Frontera.html  un solo archivo, para jugar sin conexión
 web/                lo mismo en dos archivos, para publicarlo (las imágenes aparte: Cloudflare admite 25 MiB por archivo)"""
import re,pathlib,base64,hashlib,shutil
r=pathlib.Path(__file__).parent;R=r/'src/recursos'
ORDEN=['mates','lore','data','sim','v2','ai','libre_datos','libre','libre_tierras','libre_mar','libre_ia','libre_alianza','libre_cronica','campana','sagrajas','cuenca','alarcos','navas','mallorca','borriana','puig','valencia','biar','fer','baeza','cordoba','jaen','sevilla','mapas','cronica','guardar','art','enciclopedia','libre_textos','libre_cronica_textos','libre_cronica_catala','sagrajas_textos','cuenca_textos','alarcos_textos','navas_textos','mallorca_textos','borriana_textos','puig_textos','valencia_textos','biar_textos','mision','baeza_textos','cordoba_textos','jaen_textos','sevilla_textos','sonido','libre_cronica_libro','red','ui']
b64=lambda f:base64.b64encode((R/f).read_bytes()).decode()
rec='globalThis.RQ=globalThis.RQ||{};RQ.MUESTRAS='+(R/'muestras.json').read_text()+';RQ.REYES=['+','.join(f'"data:image/webp;base64,{b64(f"reyes_{n}.webp")}"' for n in(1,2,3,4,5))+'];RQ.FIGURAS='+(R/'figuras.json').read_text()+';'
rec2='RQ.DIBUJOS='+(R/'dibujos.json').read_text()+';'
cod=[(r/f'src/{f}.js').read_text().replace('</script','<\\/script') for f in ORDEN]
ver=hashlib.sha256('\n'.join(cod).encode()).hexdigest()[:10]
h=(r/'src/index.html').read_text().replace('{{F400}}',b64('almendra-latin-400-normal.woff2')).replace('{{F700}}',b64('almendra-latin-700-normal.woff2')).replace('{{MENU}}',b64('menu.jpg')).replace('{{TITULO}}',b64('titulo.webp')).replace('{{ICONO}}',b64('icono.png'))
js=f'<script>RQ.VERSION="{ver}";</script>\n'+''.join('<script>\n'+c+'\n</script>\n' for c in cod)
# contador de visitas de Cloudflare (anónimo, solo en la web; la clave es pública). Al final, para no retrasar el juego
VISITAS='''<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "7ad9e6060eed48da88cdffbc1227e1c1"}'></script><!-- End Cloudflare Web Analytics -->\n'''
(r/'dist').mkdir(exist_ok=True);(r/'dist/Frontera.html').write_text(h.replace('<!--JS-->','<script>'+rec+rec2+'</script>\n'+js))
w=r/'web';shutil.rmtree(w,ignore_errors=True);w.mkdir();n=f'recursos.{hashlib.sha256(rec.encode()).hexdigest()[:10]}.js';(w/n).write_text(rec);n2=f'recursos2.{hashlib.sha256(rec2.encode()).hexdigest()[:10]}.js';(w/n2).write_text(rec2)
esp='<div id="abre" style="position:fixed;inset:0;z-index:99;background:#17141c;color:#f1e6cd;display:grid;place-content:center;justify-items:center;gap:20px;font:600 19px Georgia,serif"><img alt="" width="150" src="data:image/webp;base64,'+b64('emblema.webp')+'">Cargando Frontera…</div>\n'
(w/'index.html').write_text(h.replace('<!--JS-->',esp+f'<script src="{n}"></script>\n<script src="{n2}"></script>\n'+js+"<script>document.getElementById('abre').remove();</script>\n"+VISITAS))
shutil.copy(R/'tarjeta.jpg',w/'tarjeta.jpg')
(w/'_headers').write_text('/recursos*\n  Cache-Control: public, max-age=31536000, immutable\n')
print('ok',ver,'dist',(r/'dist/Frontera.html').stat().st_size//1024,'KB · web',[(p.name,p.stat().st_size//1024) for p in w.iterdir()])
