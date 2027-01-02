"""Compila el juego. python3 build.py
 dist/Frontera.html  un solo archivo, para jugar sin conexión
 web/                lo mismo en dos archivos, para publicarlo (las imágenes aparte: Cloudflare admite 25 MiB por archivo)"""
import re,pathlib,base64,hashlib,shutil
r=pathlib.Path(__file__).parent;R=r/'src/recursos'
ORDEN=['mates','lore','data','sim','v2','ai','libre_datos','libre','libre_tierras','libre_mar','libre_ia','libre_alianza','libre_cronica','campana','sagrajas','cuenca','alarcos','navas','mallorca','borriana','puig','valencia','biar','fer','baeza','cordoba','jaen','sevilla','mapas','cronica','guardar','art','enciclopedia','libre_textos','libre_cronica_textos','libre_cronica_catala','sagrajas_textos','cuenca_textos','alarcos_textos','navas_textos','mallorca_textos','borriana_textos','puig_textos','valencia_textos','biar_textos','mision','baeza_textos','cordoba_textos','jaen_textos','sevilla_textos','sonido','libre_cronica_libro','red','buzon','ui']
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
# en el móvil se avisa antes de bajar las imágenes; «entrar de todos modos» recarga y sigue
MOVIL='''<script>(function(){var M=matchMedia,si=M('(pointer:coarse)').matches&&!M('(any-pointer:fine)').matches,ya;try{ya=sessionStorage.getItem('frontera.movil');}catch(e){}if(!si||ya)return;var d=document,c=d.createElement('div');c.id='movil';c.innerHTML='<style>#movil{position:fixed;inset:0;z-index:200;overflow:auto;background:#17141c;color:#f1e6cd;font:17px/1.5 system-ui,sans-serif;text-align:center}#movil img{display:block;width:100%;max-width:760px;margin:0 auto}#movil div{max-width:440px;margin:0 auto;padding:22px 22px 40px}#movil h1{font:700 27px/1.2 Almendra,Georgia,serif;color:#f6e3b4;margin:0 0 10px}#movil p{margin:0 0 20px}#movil button{display:block;width:100%;min-height:50px;margin:10px 0;border:0;background:#d99a2b;color:#1d1410;font:700 17px system-ui,sans-serif}#movil button+button{background:none;color:#d3c5a6;font-weight:400;text-decoration:underline}</style><img src="tarjeta.jpg" alt="Frontera" width="1200" height="630" style="height:auto"><div><h1>Frontera se juega en un ordenador</h1><p>Es un juego de estrategia con ratón y teclado. Guárdate el enlace y ábrelo en tu ordenador.</p><button id="mv1">Enviarme el enlace</button><button id="mv2">Entrar de todos modos</button></div>';d.body.appendChild(c);d.body.insertAdjacentHTML('beforeend','');
var u=location.origin+'/'+location.hash,b=d.getElementById('mv1');b.onclick=function(){var ok=function(){b.textContent='Enlace copiado';};if(navigator.share)navigator.share({title:'Frontera',url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,function(){b.textContent=u;});else b.textContent=u;};
d.getElementById('mv2').onclick=function(){try{sessionStorage.setItem('frontera.movil','1');}catch(e){}location.reload();};
window.stop();var s=d.createElement('script');s.type='module';s.src='https://static.cloudflareinsights.com/beacon.min.js';s.setAttribute('data-cf-beacon','{"token": "7ad9e6060eed48da88cdffbc1227e1c1"}');d.body.appendChild(s);})();</script>\n'''
esp='<div id="abre" style="position:fixed;inset:0;z-index:99;background:#17141c;color:#f1e6cd;display:grid;place-content:center;justify-items:center;gap:20px;font:600 19px Georgia,serif"><img alt="" width="150" src="data:image/webp;base64,'+b64('emblema.webp')+'">Cargando Frontera…</div>\n'
# Safari no acepta el icono incrustado: en la web va como archivo
hw=re.sub(r'<link rel="icon"[^>]*>','<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" type="image/png" href="/icono.png"><link rel="apple-touch-icon" href="/icono-180.png">',h)
(w/'index.html').write_text(hw.replace('<!--JS-->',MOVIL+esp+f'<script src="{n}"></script>\n<script src="{n2}"></script>\n'+js+"<script>document.getElementById('abre').remove();</script>\n"+VISITAS))
for f in('tarjeta.jpg','icono.png','icono-180.png','favicon.ico'):shutil.copy(R/f,w/f)
shutil.copy(r/'src/panel.html',w/'panel.html')
(w/'_headers').write_text('/recursos*\n  Cache-Control: public, max-age=31536000, immutable\n')
print('ok',ver,'dist',(r/'dist/Frontera.html').stat().st_size//1024,'KB · web',[(p.name,p.stat().st_size//1024) for p in w.iterdir()])
