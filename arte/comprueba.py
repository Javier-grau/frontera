import json
from playwright.sync_api import sync_playwright
JS='''()=>{const A=RQ.ART,mal=[],med={},tm={};let n=0,px=0;const B=['castilla','andalus'],U=['aldeano','lancero','tirador','ligera','pesada','elite','asedio'],ED=['alcazar','casa','molino','almacen','huerta','cuartel','caballeriza','taller','templo','torre','mercado'];
const ve=(k,f,borde=true)=>{const t0=performance.now();let s;try{s=f()}catch(e){mal.push(k+' ERROR '+e.message);return}const dt=performance.now()-t0;const g=k.split(' ')[0];(tm[g]=tm[g]||[]).push(dt);n++;px+=s.img.width*s.img.height;
 if(s.img.width!==Math.round(s.w*2)||s.img.height!==Math.round(s.h*2))mal.push(k+' escala');if(f()!==s)mal.push(k+' sin cache');
 const W=s.img.width,H=s.img.height,d=s.img.getContext('2d').getImageData(0,0,W,H).data;let c=0,b=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=d[(y*W+x)*4+3];if(a>20){c++;if(borde&&(x<1||y<1||x>=W-1||y>=H-1))b++;}}
 if(c<30)mal.push(k+' vacio '+c);if(b)mal.push(k+' recorte '+b);const m=k.split(' ').slice(0,3).join(' ');if(!med[m]||s.h>med[m][1])med[m]=[s.w,s.h,s.ax,s.ay];};
for(const b of B){for(const u of U)for(const [a,k] of [['quieto',1],['andar',8],['atacar',6],['trabajar',6],['morir',5]]){if(a=='trabajar'&&u!='aldeano')continue;for(let d=0;d<8;d++)for(let f=0;f<k;f++)ve(`unidad ${b} ${u} ${a} ${d} ${f}`,()=>A.unidad(b,u,a,d,f));}
 for(const e of ED)for(const f of [0,1,2])ve(`edificio ${b} ${e} ${f}`,()=>A.edificio(b,e,f));
 for(const u of U)ve(`icono unidad ${u} ${b}`,()=>A.icono('unidad',u,b),false);for(const e of [...ED,'villa'])ve(`icono edificio ${e} ${b}`,()=>A.icono('edificio',e,b),false);
 for(const [c,l] of [['tecnica',['regadio','herramientas','forja','cotas','fueros','traductores','epoca']],['recurso',['alimento','madera','piedra','oro','poblacion','palabra']],['decision',['capitulacion','parias','saqueo']],['orden',['parar','construir','reparar','atacar']]])for(const i of l)ve(`icono ${c} ${i} ${b}`,()=>A.icono(c,i,b),false);}
for(const t of ['hierba','seco','tierra','camino','agua','vado','puente'])for(let v=0;v<4;v++){ve(`tile ${t} ${v}`,()=>A.tile(t,v),false);}
for(let e=0;e<3;e++)for(const s of ['viva','despoblada'])ve(`villa ${e} ${s}`,()=>A.villa(e,s));
for(const t of ['encina','pino','piedra','oro','olivo','oveja'])for(let v=0;v<3;v++)ve(`nodo ${t} ${v}`,()=>A.nodo(t,v));
for(const t of ['flecha','jabalina','piedra'])ve('proyectil '+t,()=>A.proyectil(t));for(const b of [...B,null])ve('estandarte '+b,()=>A.estandarte(b));
const T={};for(const g in tm){const l=tm[g].sort((a,b)=>a-b);T[g]=[+l[l.length>>1].toFixed(2),+l[l.length-1].toFixed(1)];}
return {n,MB:Math.round(px*4/1e6),mal:mal.slice(0,40),nmal:mal.length,ms_mediana_max:T,med}}'''
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.goto('file:///home/claude/reconquista/arte/lamina.html?v=iconos')
    r=pg.evaluate(JS);m=r.pop('med');print(json.dumps(r,indent=0,ensure_ascii=False));print({k:v for k,v in m.items() if not k.startswith(('icono','tile','fleco'))});b.close()
