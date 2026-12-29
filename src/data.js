(function(){const Math=globalThis.RQ.MATE;
const RQ = globalThis.RQ = globalThis.RQ || {};
const D = RQ.DATA = {};
D.TPS = 20; D.N0 = 84; D.N = D.N0;
D.RES = ['alimento','madera','piedra','oro'];
D.BANDOS = ['castilla','andalus'];
const c = (alimento=0,madera=0,piedra=0,oro=0)=>({alimento,madera,piedra,oro});

/* ---------- Unidades ----------
 tipo: cuerpo|perfora|asedio ; clase: civil|infanteria|tirador|caballeria|asedio
 bono: daño extra contra una clase */
D.UNI = {
 aldeano:{clase:'civil',hp:32,atk:3,tipo:'cuerpo',cad:1.5,alc:0,vel:1.25,vis:5,ac:0,ap:0,coste:c(50),t:13,ep:1,en:'alcazar'},
 lancero:{clase:'infanteria',hp:58,atk:5,tipo:'cuerpo',cad:1.6,alc:0.25,vel:1.2,vis:6,ac:1,ap:1,bono:{caballeria:11},coste:c(50,25),t:13,ep:1,en:'cuartel'},
 tirador:{clase:'tirador',hp:36,atk:5,tipo:'perfora',cad:1.8,alc:5,vel:1.2,vis:7,ac:0,ap:0,bono:{infanteria:2},coste:c(0,35,0,30),t:16,ep:2,en:'cuartel',
   castilla:{hp:38,atk:8,cad:2.4,alc:5.2}, andalus:{atk:5,cad:1.65,vel:1.25}},
 ligera:{clase:'caballeria',hp:75,atk:7,tipo:'cuerpo',cad:1.6,alc:0,vel:2.1,vis:8,ac:0,ap:2,bono:{tirador:3,civil:3,asedio:8},coste:c(70,0,0,25),t:15,ep:2,en:'caballeriza',algara:true,
   andalus:{hp:62,atk:6,tipo:'perfora',cad:1.7,alc:3.2,vel:2.2,proy:'jabalina',ap:1}},
 pesada:{clase:'caballeria',hp:135,atk:12,tipo:'cuerpo',cad:1.75,alc:0,vel:1.75,vis:6,ac:3,ap:2,coste:c(75,0,0,75),t:20,ep:3,en:'caballeriza',
   castilla:{hp:148,atk:13}, andalus:{vel:1.9,coste:c(75,0,0,70)}},
 elite:{clase:'infanteria',hp:95,atk:12,tipo:'cuerpo',cad:1.5,alc:0.1,vel:1.25,vis:6,ac:3,ap:3,coste:c(65,0,0,45),t:17,ep:3,en:'templo',
   castilla:{clase:'caballeria',hp:132,ac:4,ap:4,vel:1.7,alc:0,coste:c(70,0,0,60)}, andalus:{hp:90,atk:11,alc:0.5,bono:{caballeria:6},vel:1.3}},
 velado:{clase:'infanteria',hp:72,atk:8,tipo:'cuerpo',cad:1.55,alc:.5,vel:1.25,vis:7,ac:1,ap:2,bono:{caballeria:10},coste:c(60,20,0,20),t:15,ep:3},
 camello:{clase:'caballeria',hp:105,atk:8,tipo:'cuerpo',cad:1.6,alc:.3,vel:1.8,vis:7,ac:1,ap:1,bono:{caballeria:7},coste:c(80,0,0,40),t:18,ep:3},
 guzz:{clase:'caballeria',hp:62,atk:5,tipo:'perfora',cad:1.6,alc:4.6,vel:2.25,vis:8,ac:0,ap:2,bono:{caballeria:3},coste:c(70,0,0,45),t:18,ep:3},
 guardia:{clase:'infanteria',hp:110,atk:13,tipo:'cuerpo',cad:1.45,alc:.2,vel:1.35,vis:7,ac:2,ap:2,bono:{caballeria:6},coste:c(80,0,0,60),t:18,ep:3},
 nave:{clase:'nave',mar:true,hp:400,atk:0,tipo:'cuerpo',cad:9,alc:0,vel:3.1,vis:8,ac:0,ap:0,coste:c(0,200),t:60,ep:3},
 acemila:{clase:'caballeria',hp:46,atk:2,tipo:'cuerpo',cad:1.9,alc:0,vel:1.75,vis:6,ac:0,ap:1,coste:c(40),t:8,ep:1},
 bastida:{clase:'asedio',hp:1300,atk:9,tipo:'perfora',cad:1.2,alc:6,vel:.5,vis:9,ac:3,ap:30,coste:c(0,250),t:60,ep:3},
 asedio:{clase:'asedio',hp:110,atk:62,tipo:'asedio',cad:5,alc:7.5,min:2,vel:0.7,vis:8,ac:0,ap:6,coste:c(0,170,0,120),t:30,ep:3,en:'taller',proy:'piedra'}
};
D.PROY = {tirador:'flecha',torre:'flecha',alcazar:'flecha',villa:'flecha'};

/* ---------- Edificios ---------- */
D.EDI = {
 alcazar:{w:4,hp:2400,coste:c(0,350,300),t:110,ep:3,vis:9,pob:10,deja:D.RES,atk:7,alc:6.5,cad:1.4,hace:['aldeano'],tec:['epoca','fueros','traductores']},
 casa:{w:2,hp:420,coste:c(0,30),t:14,ep:1,vis:4,pob:5,econ:true},
 molino:{w:2,hp:480,coste:c(0,80),t:18,ep:1,vis:5,deja:['alimento'],econ:true,tec:['regadio']},
 almacen:{w:2,hp:480,coste:c(0,80),t:18,ep:1,vis:5,deja:['madera','piedra','oro'],econ:true,tec:['herramientas']},
 huerta:{w:3,hp:180,coste:c(0,60),t:9,ep:1,vis:2,plano:true,econ:true},
 cuartel:{w:3,hp:950,coste:c(0,140),t:28,ep:1,vis:6,hace:['lancero','tirador'],tec:['forja','cotas']},
 caballeriza:{w:3,hp:950,coste:c(0,150),t:28,ep:2,vis:6,hace:['ligera','pesada']},
 torre:{w:1,hp:750,coste:c(0,30,110),t:32,ep:2,vis:9,atk:7,alc:7,cad:1.5},
 muralla:{w:1,hp:550,coste:c(0,0,6),t:6,ep:2,vis:2,muro:1},
 puerta:{w:2,hp:1000,coste:c(0,40,40),t:18,ep:2,vis:4,muro:1},
 mercado:{w:3,hp:800,coste:c(0,140),t:28,ep:2,vis:6,econ:true},
 templo:{w:3,hp:1000,coste:c(0,120,100),t:34,ep:2,vis:7,hace:['elite']},
 bano:{w:2,hp:520,coste:c(0,90,40),t:20,ep:1,vis:4,econ:true},
 zarzo:{w:1,hp:320,coste:c(0,25),t:9,ep:1,vis:4},
 taller:{w:3,hp:900,coste:c(0,180),t:32,ep:3,vis:6,hace:['asedio']}
};
D.ORDEN_EDI = ['casa','molino','almacen','huerta','cuartel','caballeriza','torre','muralla','puerta','mercado','templo','taller','alcazar'];

/* ---------- Técnicas y épocas ---------- */
D.TEC = {
 regadio:{coste:c(60,100),t:30,ep:1,efecto:'Las huertas rinden un 30 % más.'},
 herramientas:{coste:c(100,50),t:30,ep:1,efecto:'Madera, piedra y oro: +20 % de recolección.'},
 forja:{coste:c(120,0,0,100),t:35,ep:2,efecto:'Toda la tropa: +20 % de ataque.'},
 cotas:{coste:c(120,0,0,100),t:35,ep:2,efecto:'Toda la tropa: +1 de armadura cuerpo a cuerpo y a distancia.'},
 fueros:{coste:c(200,0,0,100),t:35,ep:2,efecto:'Tus villas rinden un 50 % más.'},
 traductores:{coste:c(250,0,0,250),t:45,ep:3,palabra:60,efecto:'+15 % en toda la recolección. Exige Palabra 60 o más.'}
};
D.EPOCA_COSTE = {2:{coste:c(400,0,0,120),t:50},3:{coste:c(700,0,0,400),t:65}};

/* ---------- Frontera ---------- */
D.VILLA = {
 hp:700, w:4, atk:6, alc:6.5, cad:1.7, vis:7, pob:8,
 renta:{alimento:0.7,oro:0.5}, parias:1.05,
 botin:c(200,100,0,260),
 repoblar:{gente:3,coste:c(120,120)}, anexion:{coste:c(100,0,0,200),espera:120,palabra:50},
 palabra:{capitulada:10,parias:3,despoblada:-20,desamparo:-5},
 rebelion:30
};
D.HEGEMONIA = {puntos:4,t:180};
D.NODO = {risco:{r:null,q:1e9},encina:{r:'madera',q:110},pino:{r:'madera',q:110},piedra:{r:'piedra',q:350},oro:{r:'oro',q:450},olivo:{r:'alimento',q:170},oveja:{r:'alimento',q:120}};
D.REC = {encina:0.62,pino:0.62,piedra:0.55,oro:0.55,olivo:0.72,oveja:0.85,huerta:0.52};
D.CARGA = 10; D.POB_TOPE = 100; D.INICIO = c(250,250,100,100);
D.BONUS = {
 castilla:{repoblarGente:2,parias:1.25,hpEdi:1.1,texto:['Repueblan con 2 pobladores en vez de 3','Las parias rinden un 25 % más','Edificios un 10 % más resistentes','Caballería pesada superior']},
 andalus:{huerta:1.1,capitula:5,mercado:0.1,texto:['Las huertas rinden un 10 % más','Los pactos de capitulación dan más Palabra','Mejores precios en el zoco','Jinetes ligeros con jabalinas']}
};
const memo={};
RQ.uni=(b,s)=>{const k=b+s; if(memo[k])return memo[k]; const u=D.UNI[s]; return memo[k]=Object.assign({slot:s},u,u[b]||{});};
RQ.edi=(b,s)=>{const k='e'+b+s; if(memo[k])return memo[k]; const e=D.EDI[s]; const o=Object.assign({slot:s},e); o.hp=Math.round(e.hp*(D.BONUS[b].hpEdi||1)); return memo[k]=o;};

/* Ritmo: la simulación va siempre a 20 pasos por segundo de juego; `lento` dice cuántos segundos reales dura cada uno.
   Los relojes y los plazos escritos en los textos se convierten aquí para que coincidan con el reloj de verdad. */
RQ.lento=1;RQ.crono=t=>{t=Math.max(0,t|0);return(t/60|0)+':'+String(t%60).padStart(2,'0');};RQ.mmss=t=>RQ.crono(Math.max(0,t)*RQ.lento+1e-6);
RQ.tiempos=x=>{const k=RQ.lento;if(k===1||!x)return x;const r5=n=>Math.round(n/5)*5,m=k===1.6?'minuto y medio':'minuto y cuarto',
 d=(n)=>{n=r5(n);return n<100?n+' segundos':n%60?RQ.crono(n)+' minutos':n/60+' minutos';};
 return x.replace(/(\d+) minutos y medio|(\d+) (segundos|minutos)|\b(\d+):(\d\d)\b|minuto (\d+)\b(?!:)|([Mm])edio minuto|([Uu])n minuto/g,(q,a,b,u,h,s,n,me,un)=>a?d((+a*60+30)*k):b?(u==='segundos'?d(+b*k):+b>=5?Math.round(b*k)+' minutos':d(b*60*k)):h?RQ.crono(r5((h*60+ +s)*k)):n?'minuto '+RQ.crono(r5(n*60*k)).replace(/:00$/,''):me?(me==='M'?'U':'u')+'nos '+r5(30*k)+' segundos':(un==='U'?'M':'m')+m.slice(1));};
})();
