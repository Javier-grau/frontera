(function(){
const RQ=globalThis.RQ,V2=RQ.V2,cal=V2.cal,hec=V2.hec,gesto=V2.gesto,D=RQ.DATA,T=RQ.T;
/* ================= Jaume I, capítulo 4: Valencia, 1238 =================
 p0 = Jaume I, p1 = Zayyán. Mapa de 120 casillas (los demás tienen 84). Cuatro tiempos:
 1) del Grau a Russafa; 2) el cerco; 3) la flota de Túnez; 4) el trato en secreto y la salida de la gente hacia Cullera.
 Tiempo: 22 de abril en t=0; 17 de agosto en T_FL; 28 de septiembre en T_SE. Medidores: teson (hueste), viveres y animo (ciudad). */
const N0=120,T_FL=640,T_SE=870,DUR=1080,NCIV=36,RIT=.6;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const C={x:56.5,y:62.5},RM=14.5,REAL={x:88,y:66},GRAU={x:82,y:32},RUS={x:80,y:64},CULL={x:107,y:107},SAL={x:57,y:80},PUIG={x:36,y:15};
const VILLAS=[{id:'paterna',x:17,y:53,p:0,estilo:2},{id:'silla',x:86,y:99,p:1,estilo:2},{id:'alzira',x:57,y:112,p:1,estilo:2},{id:'cullera',x:109,y:105,p:1,estilo:2}];
Object.assign(RQ.LUGARES,{paterna:{id:'paterna',nombre:'Paterna',nombreAndalusi:'Baṭarna',nota:'Se entregó en la Cuaresma de 1238, antes de que empezara el cerco.'},
 silla:{id:'silla',nombre:'Silla',nombreAndalusi:'',nota:'Torre junto a la Albufera, en el camino del sur. Resistió ocho días.'},
 alzira:{id:'alzira',nombre:'Alzira',nombreAndalusi:'al-Ŷazīra',nota:'Ciudad en una isla del Júcar. Patria de Ibn Amira. Aguantó hasta 1242.'},
 cullera:{id:'cullera',nombre:'Cullera',nombreAndalusi:'Qulayra',nota:'Castillo en la boca del Júcar. Hasta aquí debía llegar la escolta de los que salieran.'}});
const costa=c=>55+2*Math.sin(c*.09)+.8*Math.sin(c*.31),rio=u=>91+1.6*Math.sin(u*.11)+.8*Math.sin(u*.27);
const NOM={almo:{nom:'Almogávar',nota:'Soldado de frontera. Ligero, pobre y difícil de sujetar.'},orden:{nom:'Caballero de las órdenes',nota:'Del Temple, del Hospital o de Calatrava.'},villa:{nom:'Vecino armado',nota:'De las villas de Aragón y Cataluña.'},narbona:{nom:'Cruzado de Narbona',nota:'Vino con el arzobispo, con indulgencia de cruzada.'},lejos:{nom:'Cruzado de lejos',nota:'De Provenza, Inglaterra, Hungría o Italia, según los relatos.'},
 tun:{nom:'Soldado de Túnez',nota:'Del sultán hafsí Abu Zakariyya.'},guar:{nom:'Guardia de Zayyán',nota:'Los más fieles del rey de Valencia.'},huerto:{nom:'Vecino de la huerta',nota:'Entró en la ciudad con su familia cuando llegó la hueste.'},saq:{nom:'Saqueador',nota:'De la hueste. No acepta quedarse sin botín.',b:'castilla'}};
function mapa(s){
 const N=s.N,ter=s.ter,rnd=s.rng,id=(x,y)=>y*N+x,M=N-1,yo=s.op.yo,DE=(x,y)=>dist(x+.5,y+.5,C.x,C.y);s.base=[{x:GRAU.x,y:GRAU.y},{x:56,y:62}];
 s.esc={id:'valencia',yo,viveres:yo?86:100,animo:yo?80:86,teson:yo?84:72,vista:[[0,C.x,C.y,19]],vistos:[],elec:{},tDlg:0,...structuredClone(V2.ini),recuas:0,cortadas:0,perd:[0,0],vil:3,muro:[],lento:.6,conv:[],viajes:0,cond:{},llegaron:0,caidos:0,saldos:0};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=id(x,y),c=x+y,u=x-y,m=costa(c),d=DE(x,y);
  ter[k]=u>=m?T.AGUA:u>=m-3.5?T.TIERRA:(Math.sin(x*.15+y*.11)+Math.sin(y*.19-x*.08)+rnd()*.5)>.85?T.SECO:T.HIERBA;
  if(Math.abs(c-rio(u))<=2.4&&u<m)ter[k]=T.AGUA;
  // la Albufera, con sus cañas
  {const q=((u-26)/19)**2+((c-198)/17)**2+.14*Math.sin(x*.7)+.1*Math.sin(y*.9);if(q<1)ter[k]=T.AGUA;else if(q<1.25&&ter[k]!==T.AGUA)ter[k]=T.TIERRA;}
  if(d<RM+2.4)ter[k]=T.TIERRA;}
 // vados y puente del Turia (Guadalaviar)
 for(const w of[-52,-25,33])for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.abs(x-y-w)<=2.2&&Math.abs(x+y-rio(x-y))<=3)ter[id(x,y)]=T.VADO;
 VILLAS.forEach((d,i)=>{const v={id:s.sig++,k:'v',x:d.x,y:d.y,w:4,cx:d.x+2,cy:d.y+2,lore:RQ.LUGARES[d.id],estilo:d.estilo,hp:d.id==='silla'?1100:900,hpMax:d.id==='silla'?1100:900,estado:'capitulada',p:d.p,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1,tRec:40+i*24};
  s.ents.set(v.id,v);s.villas.push(v);s.marca(v,v.id);for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const X=d.x+x,Y=d.y+y;if(X<N&&Y<N&&ter[id(X,Y)]!==T.AGUA)ter[id(X,Y)]=T.TIERRA;}});
 const libre=new Uint8Array(N*N),camino=(L,pu)=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],n=dist(a[0],a[1],b[0],b[1])*2;for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u|0,Y=y+v|0;if(X>=0&&Y>=0&&X<N&&Y<N){libre[id(X,Y)]=1;if(pu&&ter[id(X,Y)]===T.AGUA)ter[id(X,Y)]=T.PUENTE;}}const k=id(x|0,y|0);if(ter[k]<=T.TIERRA)ter[k]=T.CAMINO;}}};
 camino([[57,46],[55,42],[52,37],[50,33]],1);camino([[50,33],[45,26],[38,20],[33,9]]);camino([[50,33],[36,43],[24,53]]);
 camino([[72,63],[80,61],[86,68]]);camino([[72,63],[76,50],[80,38],[82,34]]);camino([[86,66],[88,50],[83,36]]);
 camino([[57,79],[60,86],[70,95],[84,97]]);camino([[84,97],[92,108],[104,110],[108,110]]);camino([[60,86],[59,98],[60,111]]);camino([[41,63],[32,68],[20,78],[8,86]]);
 const ed=(slot,x,y,p=1,x2)=>{const e=s.edificio(p,slot,x,y,true);if(x2)Object.assign(e,x2);return e;},cabe=(x,y,w,f)=>{for(let b=0;b<w;b++)for(let a=0;a<w;a++){const X=x+a,Y=y+b;if(X<1||Y<1||X>=M||Y>=M||s.ocup[id(X,Y)]||ter[id(X,Y)]>=T.AGUA||f&&!f(X,Y))return false;}return true;};
 // recinto: cuatro puertas principales y una veintena de torres
 ed('puerta',56,47,1,{nom:'Puerta del Puente',nota:'Bab al-Qantara. Mira al río y al camino del Puig.'});ed('puerta',71,62,1,{nom:'Puerta de la Xerea',nota:'Mira al mar, a Russafa y al campamento del rey.'});ed('puerta',56,77,1,{nom:'Puerta de la Boatella',nota:'La del sur, camino de Xàtiva y de Cullera.'});ed('puerta',41,62,1,{nom:'Puerta de la Culebra',nota:'Bab al-Hanash, la del oeste.'});
 const den=(x,y)=>DE(x,y)<RM,an=[];for(let y=44;y<82;y++)for(let x=38;x<76;x++){if(den(x,y)||s.ocup[id(x,y)])continue;let t=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(den(x+a,y+b))t=1;if(t)an.push([x,y,Math.atan2(y+.5-C.y,x+.5-C.x)]);}
 an.sort((a,b)=>a[2]-b[2]);an.forEach((q,i)=>{const t=i%6===3,e=ed(t?'torre':'muralla',q[0],q[1]);if(t&&Math.abs(q[2]+Math.PI/4)<.14&&!s.esc.temple){s.esc.temple=e.id;e.nom='Torre de Alí Bufat';e.nota='Más tarde, torre del Temple. Aquí se izó la bandera del rey el 28 de septiembre de 1238.';}});
 {const b=ed('torre',59,79,1,{nom:'Torre de la Boatella',nota:'Defiende la puerta del sur. Dentro caben veinte hombres.'});b.hp=b.hpMax=1500;s.esc.boat=b.id;}
 for(const e of s.eds)if(e.s.muro||e.slot==='torre'&&e.id!==s.esc.boat)e.hp=e.hpMax=Math.round(e.hpMax*(e.slot==='muralla'?3.2:e.slot==='puerta'?2.4:1.8));
 s.esc.muro=s.eds.filter(e=>(e.s.muro||e.slot==='torre')&&e.id!==s.esc.boat).map(e=>[e.slot,e.x,e.y]);
 {const a=ed('alcazar',62,54);a.hp=a.hpMax=Math.round(a.hpMax*1.8);s.esc.alc=a.id;}ed('templo',54,56);ed('mercado',50,60,1,{nom:'Alcaicería',nota:'Aquí se vendían las sedas y todo lo caro.'});ed('cuartel',59,69);ed('caballeriza',47,66);ed('almacen',60,62);ed('molino',50,71);ed('bano',49,53);ed('bano',65,65);ed('bano',54,72);ed('templo',64,59,1,{nom:'Mezquita de barrio'});
 for(const[x,y]of[[60,66],[45,59]])ed('huerta',x,y,1,{nom:'Huerto intramuros'});
 const calle=(x,y)=>Math.abs(x-56.5)<1.2||Math.abs(y-62.5)<1.2||libre[id(x,y)]||s.eds.some(e=>e.plano&&x>=e.x&&x<e.x+e.w&&y>=e.y&&y<e.y+e.w);
 let nc=0;for(let y=49;y<77;y+=3)for(let x=43;x<71;x+=3){const X=x+((y/3|0)%2),Y=y;if(nc<32&&cabe(X,Y,2,(a,b)=>DE(a,b)<RM-1.6&&!calle(a,b))){ed('casa',X,Y);nc++;}}
 // arrabales: la Boatella al sur, Vilanova al otro lado del río, Russafa entre jardines
 s.esc.arra=[];for(const[x,y]of[[50,82],[53,85],[53,81],[62,84],[64,88],[60,90],[54,89],[50,86]])if(cabe(x,y,2,(a,b)=>!libre[id(a,b)]))s.esc.arra.push(ed('casa',x,y,1,{nom:'Casa de la Boatella',nota:'Arrabal nuevo, de calles rectas.'}).id);
 for(const[x,y]of[[44,37],[47,34],[41,39],[44,33],[54,31],[47,29]])if(cabe(x,y,2,(a,b)=>!libre[id(a,b)]))ed('casa',x,y,1,{nom:'Casa de Vilanova'});
 for(const[x,y]of[[79,66],[76,69],[82,58]])if(cabe(x,y,2,(a,b)=>!libre[id(a,b)]))ed('casa',x,y,1,{nom:'Casa de recreo de Russafa',nota:'Entre huertos y albercas. Russafa era el jardín de los emires.'});
 for(const[x,y]of[[76,56],[75,73],[66,83],[44,82],[37,72],[34,63],[37,54],[44,90],[52,95],[68,40],[60,38],[40,45],[30,60],[28,72],[66,102],[74,86],[30,84],[24,60],[40,97],[70,112],[34,42],[46,108],[78,92],[64,24]])if(cabe(x,y,3,(a,b)=>!libre[id(a,b)]))ed('huerta',x,y);
 for(const[x,y]of[[74,80],[38,78],[48,40]])if(cabe(x,y,2,(a,b)=>!libre[id(a,b)]))ed('molino',x,y,1,{nom:'Noria'});
 // alquerías de la huerta: dos o tres casas junto a los campos
 for(const[x,y]of[[27,84],[29,88],[21,60],[24,64],[37,97],[39,101],[43,100],[73,112],[74,115],[31,42],[34,46],[49,108],[47,112],[81,92],[82,95],[61,24],[63,28],[34,60],[31,63],[63,102],[55,98],[79,56],[78,73]])if(cabe(x,y,2,(a,b)=>!libre[id(a,b)]))ed('casa',x,y,1,{nom:'Casa de alquería',nota:'Las alquerías eran aldeas pequeñas de labradores, repartidas por la huerta.'});
 // el Puig, al norte, sigue en manos del rey
 ed('torre',PUIG.x,PUIG.y,0,{nom:'Castillo del Puig'});ed('casa',PUIG.x-3,PUIG.y,0);ed('casa',PUIG.x-1,PUIG.y+3,0);
 // el Grau
 ed('almacen',GRAU.x-3,GRAU.y+3,0,{nom:'Almacén del Grau',nota:'Aquí descargan los barcos. Si cae, no llegan víveres por mar.'});s.esc.grau=s.eds[s.eds.length-1].id;for(const[x,y]of[[-6,-1],[-5,2],[-6,5],[1,5]])if(cabe(GRAU.x+x,GRAU.y+y,2))ed('casa',GRAU.x+x,GRAU.y+y,0);
 if(yo)planta(s);
 s.jug[0].casa=yo?{x:REAL.x,y:REAL.y}:{x:79,y:36};s.jug[1].casa={x:58,y:62};
 const pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=M||y>=M)return false;const k=id(x,y);if(s.ocup[k]||ter[k]>=T.AGUA||libre[k]||DE(x,y)<RM+4||dist(x,y,REAL.x,REAL.y)<9||dist(x,y,GRAU.x-2,GRAU.y+3)<7||s.eds.some(e=>e.plano&&s.dentro(e,x+.5,y+.5)))return false;s.nodo(t,x,y);return true;};
 const grupo=(t,gx,gy,n)=>{let c=0;for(let r=0;r<8&&c<n;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(c<n&&Math.max(Math.abs(u),Math.abs(v))===r&&pon(t,gx+u,gy+v))c++;};
 const monte=(t,gx,gy,n,r)=>{for(let i=0;i<n;i++){const q=Math.sqrt(rnd())*r,g=rnd()*6.28;pon(rnd()<.8?t:'olivo',gx+Math.cos(g)*q,gy+Math.sin(g)*q);}};
 // alrededor del real y del Grau
 grupo('oveja',97,72,8);grupo('olivo',84,78,8);grupo('oro',98,60,6);grupo('piedra',80,48,5);monte('pino',98,78,44,4);monte('pino',90,54,40,4);monte('pino',74,44,24,3);grupo('oveja',72,34,7);grupo('olivo',74,28,6);monte('pino',94,86,40,4);
 // la huerta y el secano
 grupo('olivo',34,82,9);grupo('oveja',46,100,7);grupo('oro',28,50,5);grupo('piedra',36,92,5);grupo('olivo',62,30,8);grupo('oveja',20,66,7);
 monte('encina',12,40,80,7);monte('pino',10,100,70,8);monte('encina',30,104,60,7);monte('pino',22,24,70,7);monte('encina',54,12,60,7);monte('pino',60,20,40,5);monte('olivo',14,86,50,7);monte('olivo',76,106,40,5);monte('pino',98,114,30,4);monte('olivo',42,112,50,6);monte('encina',6,64,50,7);
 for(let i=0;i<430;i++){const x=rnd()*N|0,y=rnd()*N|0;if(x-y>costa(x+y)-4||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<5))continue;pon(rnd()<.6?'olivo':rnd()<.6?'pino':'encina',x,y);}
 const tropa=(p,slot,n,x,y,x2)=>{for(let i=0;i<n;i++){const u=s.unidad(p,slot,x+(i%5)*.8,y+(i/5|0)*.8);if(x2)Object.assign(u,x2);}};
 if(!yo){tropa(0,'aldeano',11,76,37);tropa(0,'lancero',10,74,42,NOM.almo);tropa(0,'tirador',7,79,43);tropa(0,'pesada',5,72,38);tropa(0,'ligera',4,70,41);tropa(0,'elite',4,78,40,NOM.orden);s.esc.h0=jefe(s,0,'Jaume I',76,41,640,'Rey de Aragón, treinta años. Si cae, se acaba el cerco.');}
 else{tropa(0,'aldeano',9,92,70);tropa(0,'lancero',12,82,64,NOM.villa);tropa(0,'tirador',8,83,68);tropa(0,'pesada',5,90,60);tropa(0,'elite',4,92,63,NOM.orden);tropa(0,'ligera',4,84,60);tropa(0,'lancero',4,79,37,{...NOM.villa,gd:1});tropa(0,'tirador',3,80,39,{gd:1});s.esc.h0=jefe(s,0,'Jaume I',88,69,560,'Rey de Aragón. «El Barcelonés», lo llama Ibn al-Abbar.');}
 tropa(1,'aldeano',yo?12:9,55,65);tropa(1,'lancero',yo?14:15,65,68);tropa(1,'tirador',yo?14:15,65,57);tropa(1,'ligera',yo?8:7,50,57);tropa(1,'pesada',4,52,68);tropa(1,'elite',yo?4:4,60,58.6,NOM.guar);tropa(1,'asedio',2,67,62,{nom:'Algarrada',nota:'Máquina ligera de los defensores.'});for(const u of s.uds)if(u.p===1&&u.slot==='asedio')u.hp=u.hpMax=230;
 s.esc.h1=jefe(s,1,'Zayyán',58,58.6,yo?540:480,'Último rey andalusí de Valencia.');
 for(const j of s.jug){j.epoca=3;j.veto=['traductores'];Object.assign(j.res,j.i?{alimento:500,madera:420,piedra:260,oro:460}:{alimento:420,madera:420,piedra:200,oro:320});}
 for(const j of s.jug)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(j.i===0?dist(x,y,GRAU.x-3,GRAU.y+4)<15||dist(x,y,PUIG.x,PUIG.y)<9||dist(x,y,19,55)<7||yo&&dist(x,y,REAL.x,REAL.y)<17||DE(x,y)<17:x-y<costa(x+y)+3&&(DE(x,y)<25||VILLAS.some(v=>v.p&&dist(v.x+2,v.y+2,x,y)<7)))j.exp[id(x,y)]=1;
}
/* ---------- utilidades ---------- */
function jefe(s,p,n,x,y,hp,nota){const l=s.libreCerca(x|0,y|0)||{x:x|0,y:y|0},u=s.unidad(p,'pesada',l.x+.5,l.y+.5);Object.assign(u,{heroe:n,hp,hpMax:hp,nota});return u.id;}
const pal=(s,p,d)=>gesto(s,lim(-d/5,-3,3)),ani=(s,d)=>{if(s.esc.toma===undefined)s.esc.animo=lim(s.esc.animo+d,0,100);},viv=(s,d)=>{s.esc.viveres=lim(s.esc.viveres+d,0,100);},tes=(s,d)=>{if(s.esc.toma===undefined)s.esc.teson=lim(s.esc.teson+d,0,100);};
const vivo=(s,id)=>{const o=s.ents.get(id);return o&&o.hp>0?o:null;};
const tropas=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&!u.s.mar);
const dentro=(u,m=0)=>dist(u.x,u.y,C.x,C.y)<RM+m;
const villasDe=(s,p)=>s.villas.filter(v=>v.p===p&&v.estado==='capitulada'&&v.rendida<0);
const refuerzo=(s,p,slot,n,x,y,x2,obj)=>{const ids=[];n=Math.round(n);for(let i=0;i<n;i++){const l=s.libreCerca((x|0)+i%5,(y|0)+(i/5|0));if(l){const u=s.unidad(p,slot,l.x+.5,l.y+.5);if(x2)Object.assign(u,x2);ids.push(u.id);}}if(obj&&ids.length)s.orden(p,ids,obj,false,true);return ids;};
const quita=(s,p,slot,n)=>{for(const u of s.uds)if(n>0&&u.p===p&&u.slot===slot&&u.hp>0&&!u.heroe&&!u.recua){n--;s.mata(u,-1);}};
const marcha=(s,L)=>{for(const u of L){u.hp=0;s.ents.delete(u.id);}if(L.length){s.uds=s.uds.filter(u=>!L.includes(u));s.sucio=true;}return L.length;};
const not=(s,m,bien,son)=>s.ev.push({t:'noticia',p:s.esc.yo,m,bien,son});
const manda=(s,p,L,o)=>{if(L.length)s.orden(p,L.map(u=>u.id),o,false,true);};
const hueco=(s,x,y,w)=>{const ok=(X,Y)=>{for(let b=0;b<w;b++)for(let a=0;a<w;a++){const x=X+a,y=Y+b;if(x<1||y<1||x>=s.N-1||y>=s.N-1||s.ocup[y*s.N+x]||s.ter[y*s.N+x]>=T.AGUA)return false;}return !s.eds.some(e=>e.plano&&X<e.x+e.w&&X+w>e.x&&Y<e.y+e.w&&Y+w>e.y);};for(let r=0;r<14;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.max(Math.abs(a),Math.abs(b))===r&&ok(x+a,y+b))return{x:x+a,y:y+b};return null;};
const sii=f=>({si:f,c:()=>{}});
const paga=(r,n)=>({si:s=>s.jug[s.esc.yo].res[r]>=n,c:s=>{s.jug[s.esc.yo].res[r]-=n;}});
const op=(h,p)=>p?{si:p.si,h:s=>{p.c(s);h(s);}}:{h};
const el=(k,v,f)=>s=>{s.esc.elec[k]=v;if(f)f(s);};
const cerco=s=>tropas(s,0).filter(u=>dist(u.x,u.y,C.x,C.y)<31).length;
const enGrau=(s,p,r=12)=>tropas(s,p).filter(u=>dist(u.x,u.y,GRAU.x-2,GRAU.y+3)<r);
/* el real de Jaume en Russafa, entre la ciudad y el mar */
function planta(s){const e=s.esc;if(e.real!==undefined)return;e.real=cal(s);const p=(slot,x,y,x2)=>{const h=hueco(s,x,y,RQ.edi('castilla',slot).w);if(!h)return null;const q=s.edificio(0,slot,h.x,h.y,true);if(x2)Object.assign(q,x2);return q;};
 for(const n of s.nodos.slice())if(dist(n.x,n.y,REAL.x,REAL.y)<9){n.q=0;s.ents.delete(n.id);s.ocup[n.y*s.N+n.x]=0;}s.nodos=s.nodos.filter(n=>n.q>0);
 {const c=p('alcazar',REAL.x-2,REAL.y-2);e.campo0=c.id;if(e.yo)c.hp=c.hpMax=Math.round(c.hpMax*6);}p('cuartel',REAL.x-6,REAL.y-5);p('caballeriza',REAL.x+3,REAL.y+3);p('molino',REAL.x-5,REAL.y+4);p('almacen',REAL.x+4,REAL.y-4);p('templo',REAL.x-1,REAL.y+6);for(const[x,y]of[[-3,-7],[0,-6],[3,-7],[7,0],[7,-6],[-8,0],[-4,8],[7,7],[-8,7]])p('casa',REAL.x+x,REAL.y+y);
 s.jug[0].casa={x:REAL.x,y:REAL.y};if(e.yo===0){s.esc.vista=s.esc.vista.concat([[0,REAL.x,REAL.y,9]]);not(s,'real',true,'cuerno');}}
/* dos barcos de carga entre el Grau y Tortosa */
function convoy(s){s.esc.conv=[0,1].map(i=>{const u=s.unidad(0,'nave',104+i*3,14+i*6);Object.assign(u,{ali:1,nom:'Barco de carga',nota:'Trae grano, vino y carne salada de Cataluña. Va y viene por su cuenta.',ida:1,bodega:[]});return u.id;});}
function orilla(s,y){let x=s.N-2;while(x>40&&s.ter[y*s.N+x]===T.AGUA)x--;return x;}
/* ---------- la negociación ---------- */
const fuerza=s=>{const e=s.esc;return lim(Math.floor((100-e.teson)/12)+(e.brecha?0:1)+(tropas(s,1).length>=30?1:0)+(e.elec.tratos1==='abbar'?1:0)+(e.desemb?1:0)+(e.xgrau?1:0),0,9);};
const pedido=s=>Object.values(s.esc.cond).reduce((a,b)=>a+b,0);
const minimo=s=>s.esc.animo>30?4:s.esc.animo>16?3:2;
/* volver a la mesa: las condiciones se discuten otra vez */
const renueva=s=>{const e=s.esc;e.neg=1;e.cond={};e.vistos=e.vistos.filter(k=>!/^(plazo|bienes|quedarse|tregua|firma)1?$/.test(k));};
const neg=(k,n,v,f)=>el(k,n,s=>{s.esc.cond[k]=v;s.esc.neg++;if(f)f(s);});
/* la gente sale hacia Cullera. Los vecinos son del jugador para que nadie los tome por enemigos */
function salida(s){const e=s.esc,yo=e.yo;if(e.salida)return;e.salida=s.t;e.tregua=0;e.tCond=0;e.dlg=null;e.neg=0;const c=e.cond;let n=20;if(c.plazo)n+=8;if(c.bienes)n+=4;if(!c.quedarse)n+=4;e.nciv=n;e.salen=0;e.asaltos=2+(c.plazo?0:1)+(c.bienes?0:1);
 for(const u of s.uds){u.o=null;u.ruta=null;u.obj=null;u.cola=null;}s.proy=[];
 if(yo===0){marcha(s,s.uds.filter(u=>u.p===1));for(const b of s.eds)if(b.p===1){b.p=0;b.cola=[];if(!b.plano)s.marca(b,b.id);}for(const v of s.villas)v.enojo=[-99,-99];}
 else{marcha(s,s.uds.filter(u=>u.p===0&&!u.s.mar));for(const b of s.eds)if(b.p===0)b.cola=[];}
 e.vista=(e.vista||[]).concat([[yo,SAL.x,SAL.y,8],[yo,72,94,8],[yo,90,104,8],[yo,CULL.x,CULL.y,8]]);not(s,'salen',null,'tambor');}
function vecino(s){const l=s.libreCerca(SAL.x,SAL.y),e=s.esc,u=s.unidad(e.yo,'aldeano',l.x+.5,l.y+.5);u.b='andalus';u.s=RQ.uni('andalus','aldeano');u.hp=u.hpMax=46;Object.assign(u,{ali:1,civ:1,nom:'Vecino de Valencia',nota:'Lleva lo que puede cargar. Va hacia Cullera.'});const r=()=>s.rng()*2.4-1.2;s.asigna(u,{t:'mover',x:71+r(),y:94+r()});u.cola=[{t:'mover',x:88+r(),y:103+r()},{t:'mover',x:CULL.x,y:CULL.y}];e.salen++;}
function sale(s){const e=s.esc,yo=e.yo,d=s.t-e.salida;
 if(e.salen<e.nciv&&s.tick%60===0){vecino(s);if(e.cond.plazo||s.rng()<.6)vecino(s);}
 const L=s.uds.filter(u=>u.civ&&u.hp>0);for(const u of L){if(dist(u.x,u.y,CULL.x,CULL.y)<3.2){e.llegaron++;marcha(s,[u]);}else if(!u.o)s.asigna(u,{t:'mover',x:u.y<92?71:u.y<101?88:CULL.x,y:u.y<92?94:u.y<101?103:CULL.y});}
 const P=[[69,103],[98,99],[78,104],[62,96]];if(e.saldos<e.asaltos&&d>16+e.saldos*24){const q=P[e.saldos%4],m=.95*s.jug[1-yo].mult,j=1-yo;e.saldos++;
  for(const[k,n]of[['lancero',4],['ligera',3],['tirador',2]])for(let i=0;i<Math.round(n*m)+(e.elec.escolta1==='nada'?1:0);i++){const l=s.libreCerca(q[0]+i,q[1]+(k==='tirador'?1:k==='ligera'?2:0));if(!l)continue;const u=s.unidad(j,k,l.x+.5,l.y+.5);Object.assign(u,NOM.saq);u.s=RQ.uni('castilla',k);u.saq=1;}not(s,'saqueadores',false,'tambor');}
 for(const u of s.uds)if(u.saq&&u.hp>0&&!u.o){const v=L.slice().sort((a,b)=>dist(a.x,a.y,u.x,u.y)-dist(b.x,b.y,u.x,u.y))[0];if(v)s.orden(u.p,[u.id],{t:'atacar',id:v.id},false,true);}
 if(e.salen>=e.nciv&&!L.length||d>230){e.caidos=e.nciv-e.llegaron-L.length;e.fuera=s.t;marcha(s,s.uds.filter(u=>u.saq));}}
function toma(s){const e=s.esc;if(!V2.toma(s,'alcazar',4))return;hec(s,'asalto');V2.fama(s,16);if(e.yo===0){V2.rinde(s,1);V2.pendones(s,1,'castilla');}}
/* ---------- decisiones ---------- */
const DLG={
 russafa:{yo:0,si:s=>cal(s)>6&&s.esc.real===undefined,op:[op(el('russafa','correr',s=>{tes(s,4);const L=tropas(s,0).filter(u=>!u.heroe);manda(s,0,L,{t:'atacarmover',x:RUS.x+3,y:RUS.y-2});refuerzo(s,0,'lancero',4,80,52,NOM.almo,{t:'atacarmover',x:RUS.x,y:RUS.y});})),op(el('russafa','esperar',s=>{tes(s,-4);refuerzo(s,0,'tirador',4,78,42);}))]},
 lugar:{yo:0,esp:100,si:s=>s.esc.real!==undefined&&cal(s)>s.esc.real+16,op:[op(el('lugar','xerea',s=>{refuerzo(s,0,'asedio',2,84,63);})),op(el('lugar','boatella',s=>{refuerzo(s,0,'asedio',3,68,88);s.esc.expuesto=1;}))]},
 barcos:{yo:0,si:s=>cal(s)>140,op:[op(el('barcos','seguro',s=>{convoy(s);refuerzo(s,0,'lancero',3,79,37,NOM.villa);}),paga('oro',160)),op(el('barcos','solo',s=>{convoy(s);const u=s.uds.filter(u=>u.s.mar)[1];if(u)marcha(s,[u]);s.esc.conv=s.esc.conv.slice(0,1);}))]},
 silla:{yo:0,si:s=>cal(s)>205&&s.villas.some(v=>v.lore.id==='silla'&&v.p===1),op:[op(el('silla','barones',s=>{refuerzo(s,0,'pesada',4,80,84,0,{t:'atacarmover',x:84,y:97});refuerzo(s,0,'lancero',5,78,86,NOM.villa,{t:'atacarmover',x:84,y:97});tes(s,-3);})),op(el('silla','despues',s=>{tes(s,3);}))]},
 cruzados:{yo:0,si:s=>cal(s)>290,op:[op(el('cruzados','todos',s=>{refuerzo(s,0,'pesada',5,90,74,NOM.narbona);refuerzo(s,0,'lancero',9,86,75,NOM.lejos);refuerzo(s,0,'tirador',4,92,75,NOM.lejos);s.esc.bocas=1;})),op(el('cruzados','pocos',s=>{refuerzo(s,0,'pesada',5,90,74,NOM.narbona);refuerzo(s,0,'lancero',3,86,75,NOM.lejos);tes(s,-3);}))]},
 huidos:{yo:0,esp:85,hasta:s=>cal(s)>620,si:s=>cal(s)>330&&s.esc.viveres<66,op:[op(el('huidos','acoger',s=>{hec(s,'hui_acoge');gesto(s,-2);s.jug[0].res.alimento=Math.max(0,s.jug[0].res.alimento-80);viv(s,4);})),op(el('huidos','volver',s=>{hec(s,'hui_vuelve');gesto(s,1);viv(s,-9);})),op(el('huidos','vender',s=>{hec(s,'hui_vende');gesto(s,3);s.jug[0].res.oro+=220;viv(s,3);}))]},
 zapa:{yo:0,si:s=>cal(s)>380&&cerco(s)>=8,op:[op(el('zapa','picar',s=>{s.esc.tZapa=cal(s)+60;}),paga('madera',180)),op(el('zapa','maquinas',s=>{refuerzo(s,0,'asedio',1,84,63);}),paga('oro',120))]},
 ballesta:{yo:0,si:s=>cal(s)>470&&!!vivo(s,s.esc.h0)&&dist(vivo(s,s.esc.h0).x,vivo(s,s.esc.h0).y,C.x,C.y)<42,op:[op(el('ballesta','callar',s=>{const h=vivo(s,s.esc.h0);h.hp=Math.max(200,h.hp*.75);tes(s,8);})),op(el('ballesta','tienda',s=>{const h=vivo(s,s.esc.h0);h.hp=h.hpMax;s.orden(0,[h.id],{t:'mover',x:REAL.x+1,y:REAL.y+3});tes(s,-8);}))]},
 torre:{yo:0,hasta:s=>s.esc.flota>0,si:s=>cal(s)>545&&cerco(s)>=8&&!!vivo(s,s.esc.boat),op:[op(el('torre','fuego',s=>{hec(s,'torre_fuego');s.mata(vivo(s,s.esc.boat),0);ani(s,-11);pal(s,0,-9);tes(s,4);})),op(el('torre','salir',s=>{hec(s,'torre_salir');const b=vivo(s,s.esc.boat);b.hp=Math.max(1,b.hp*.25);ani(s,-4);pal(s,0,6);})),op(el('torre','dejar',s=>{tes(s,-4);}))]},
 flota:{yo:0,esp:0,si:s=>!!s.esc.flota&&cal(s)>s.esc.flota+4,op:[op(el('flota','antorchas',s=>{ani(s,-6);refuerzo(s,0,'pesada',3,76,40,0,{t:'mover',x:79,y:37});refuerzo(s,0,'lancero',4,75,42,NOM.villa,{t:'mover',x:80,y:38});})),op(el('flota','muros',s=>{tes(s,5);s.esc.confia=1;}))]},
 tratos:{yo:0,rep:1,esp:70,si:s=>cal(s)<DUR&&!s.esc.neg&&(!!s.esc.flotaFin||cal(s)>T_FL+90)&&V2.habla(s,s.esc.animo,50),op:[
  op(el('tratos','secreto',s=>{gesto(s,-1);renueva(s);s.esc.secreto=1;V2.pacta(s,215);})),op(el('tratos','barones',s=>{renueva(s);s.esc.secreto=0;hec(s,'dijo_barones');tes(s,-8);V2.pacta(s,215);})),op(el('tratos','duras',s=>{gesto(s,2);s.esc.dura=1;s.esc.tNo=s.t+150;}))]},
 plazo:{yo:0,tr:1,esp:35,si:s=>s.esc.neg===1,op:[op(neg('plazo','veinte',2,s=>tes(s,-3))),op(neg('plazo','cinco',0,s=>tes(s,2)))]},
 enterados:{yo:0,tr:1,esp:35,si:s=>s.esc.neg===2&&!!s.esc.secreto,op:[op(el('enterados','cara',s=>{hec(s,'cara');tes(s,-6);})),op(el('enterados','pagar',s=>{hec(s,'pago_barones');tes(s,4);}),paga('oro',400)),op(el('enterados','negar',s=>{hec(s,'nego');tes(s,2);s.esc.descubierto=1;}))]},
 bienes:{yo:0,tr:1,esp:35,si:s=>s.esc.neg===2,op:[op(neg('bienes','todo',2,s=>{hec(s,'sin_registro');tes(s,-6);})),op(neg('bienes','registrar',0,s=>{hec(s,'registro');s.jug[0].res.oro+=500;gesto(s,2);}))]},
 quedarse:{yo:0,tr:1,esp:35,si:s=>s.esc.neg===3,op:[op(neg('quedarse','si',1,s=>gesto(s,-1))),op(neg('quedarse','no',0,s=>{hec(s,'todos_fuera');tes(s,3);}))]},
 firma:{yo:0,tr:1,cond:1,esp:25,si:s=>s.esc.neg===4,op:[op(el('firma','firmar',s=>{if(pedido(s)>=minimo(s)){hec(s,'firma');if(s.esc.descubierto)tes(s,-12);salida(s);}else{s.esc.neg=0;ani(s,6);V2.rompe(s,'niegan');}})),op(el('firma','mejorar',s=>{s.esc.nreb=(s.esc.nreb||0)+1;tes(s,-4);renueva(s);s.esc.secreto=0;s.esc.tregua=s.t+130;s.esc.tCond=0;}),sii(s=>!(s.esc.nreb>1))),op(el('firma','romper',s=>{s.esc.neg=0;gesto(s,2);V2.rompe(s,'niegan');}))]},
 culpables:{yo:0,exo:1,si:s=>s.esc.saldos>=1&&s.t>s.esc.salida+26,op:[op(el('culpables','muerte',s=>{hec(s,'castigo');V2.fama(s,-10);tes(s,-6);s.esc.asaltos=Math.max(s.esc.saldos,s.esc.asaltos-1);refuerzo(s,0,'pesada',4,76,92,0,{t:'atacarmover',x:84,y:100});})),op(el('culpables','nada',s=>{hec(s,'mira_otro');V2.fama(s,12);tes(s,5);s.jug[0].res.oro+=200;s.esc.asaltos++;}))]},
 reparto:{yo:0,fin:1,si:()=>true,op:[op(el('reparto','medir',s=>{hec(s,'mide');})),op(el('reparto','promesas',s=>{hec(s,'promesas');s.jug[0].res.oro+=300;}))]},
 // --- Zayyán ---
 huerta1:{yo:1,si:s=>cal(s)>3,op:[op(el('huerta1','familias',s=>{viv(s,-12);refuerzo(s,1,'lancero',8,50,64,NOM.huerto);hec(s,'abre');})),op(el('huerta1','grano',s=>{hec(s,'grano');viv(s,10);ani(s,-6);}))]},
 arrabal:{yo:1,esp:120,si:s=>cal(s)>70,op:[op(el('arrabal','quemar',s=>{for(const i of s.esc.arra){const b=vivo(s,i);if(b)s.mata(b,-1);}ani(s,-6);s.esc.sinArr=1;s.jug[1].res.madera+=160;})),op(el('arrabal','defender',s=>{ani(s,4);refuerzo(s,1,'tirador',4,57,82);}))]},
 abbar:{yo:1,si:s=>cal(s)>150,op:[op(el('abbar','tunez',s=>{s.esc.emb=1;ani(s,8);}),paga('oro',250)),op(el('abbar','castilla',s=>{ani(s,3);tes(s,-4);}),paga('oro',100)),op(el('abbar','nadie',s=>{s.jug[1].res.oro+=60;ani(s,-5);}))]},
 pan:{yo:1,si:s=>cal(s)>245,op:[op(el('pan','racion',s=>{s.esc.gasto=.76;ani(s,-8);})),op(el('pan','ricos',s=>{viv(s,14);ani(s,-4);s.jug[1].res.oro=Math.max(0,s.jug[1].res.oro-120);})),op(el('pan','nada',s=>{ani(s,2);hec(s,'pan_miente');}))]},
 despensa1:{yo:1,esp:90,hasta:s=>cal(s)>440,si:s=>s.esc.vistos.includes('pan')&&cal(s)>300,op:[op(el('despensa1','perdon',s=>{hec(s,'des_perdon');gesto(s,-1);viv(s,5);})),op(el('despensa1','multa',s=>{hec(s,'des_multa');viv(s,5);s.jug[1].res.oro+=120;ani(s,-2);})),op(el('despensa1','horca',s=>{hec(s,'des_horca');V2.fama(s,18);ani(s,6);viv(s,5);s.esc.miedo=cal(s)+140;}))]},
 grau1:{yo:1,hasta:s=>cal(s)>520,si:s=>cal(s)>345&&!!vivo(s,s.esc.grau),op:[op(el('grau1','noche',s=>{const m=s.esc.grau&&vivo(s,s.esc.grau);if(m)m.hp=Math.max(60,m.hp*.35);tes(s,-9);quita(s,1,'ligera',2);quita(s,1,'lancero',2);})),op(el('grau1','no',s=>{ani(s,-2);}))]},
 huyen1:{yo:1,hasta:s=>cal(s)>625,si:s=>cal(s)>430&&s.esc.viveres<60,op:[op(el('huyen1','abrir',s=>{hec(s,'huy_abre');viv(s,9);ani(s,-5);})),op(el('huyen1','cerrar',s=>{hec(s,'huy_cierra');viv(s,-3);ani(s,1);})),op(el('huyen1','castigar',s=>{hec(s,'huy_castiga');gesto(s,2);viv(s,-3);}))]},
 zapa1:{yo:1,si:s=>cal(s)>485,op:[op(el('zapa1','contra',s=>{tes(s,-4);quita(s,1,'lancero',2);}),paga('madera',160)),op(el('zapa1','no',s=>{s.esc.tZapa=cal(s)+55;}))]},
 torre1:{yo:1,hasta:s=>s.esc.flota>0,si:s=>cal(s)>560&&!!vivo(s,s.esc.boat),op:[op(el('torre1','aguantar',s=>{hec(s,'tor_aguanta');s.mata(vivo(s,s.esc.boat),0);tes(s,-8);ani(s,-9);})),op(el('torre1','rendir',s=>{hec(s,'tor_rinde');gesto(s,-1);s.mata(vivo(s,s.esc.boat),0);ani(s,-5);refuerzo(s,1,'lancero',4,57,73,NOM.guar);})),op(el('torre1','rescate',s=>{quita(s,1,'pesada',2);quita(s,1,'ligera',2);ani(s,3);const b=vivo(s,s.esc.boat);b.hp=b.hpMax;}))]},
 flota1:{yo:1,esp:0,si:s=>!!s.esc.flota&&cal(s)>s.esc.flota+4,op:[op(el('flota1','salir',s=>{s.esc.abre=1;ani(s,6);refuerzo(s,1,'ligera',5,73,60,0,{t:'atacarmover',x:GRAU.x-3,y:GRAU.y+5});})),op(el('flota1','luces',s=>{ani(s,8);})),op(el('flota1','nada',s=>{ani(s,-6);refuerzo(s,1,'lancero',4,62,66,NOM.huerto);}))]},
 tratos1:{yo:1,rep:1,esp:70,si:s=>cal(s)<DUR&&!s.esc.neg&&((!!s.esc.flotaFin||cal(s)>T_FL+60)&&cal(s)>T_FL+70+(s.esc.fama-50)||s.esc.animo<32&&cal(s)>420)&&V2.habla(s,0,50),op:[
  op(el('tratos1','abbar',s=>{gesto(s,-1);renueva(s);V2.pacta(s,240);})),op(el('tratos1','sobrino',s=>{gesto(s,-1);renueva(s);s.esc.secreto=1;tes(s,-4);V2.pacta(s,240);})),op(el('tratos1','resistir',s=>{gesto(s,1);s.esc.tNo=s.t+190;}))]},
 plazo1:{yo:1,tr:1,esp:35,si:s=>s.esc.neg===1,op:[op(neg('plazo','veinte',2)),op(neg('plazo','cinco',0))]},
 venden1:{yo:1,tr:1,esp:35,si:s=>s.esc.neg===2,op:[op(el('venden1','dejar',s=>{hec(s,'ven_dejar');gesto(s,-1);viv(s,8);})),op(el('venden1','prohibir',s=>{hec(s,'ven_prohibe');ani(s,-3);tes(s,-2);})),op(el('venden1','comprar',s=>{hec(s,'ven_compra');ani(s,7);}),paga('oro',200))]},
 bienes1:{yo:1,tr:1,esp:35,si:s=>s.esc.neg===2,op:[op(neg('bienes','todo',2)),op(neg('bienes','mano',0))]},
 quedarse1:{yo:1,tr:1,esp:30,si:s=>s.esc.neg===3,op:[op(neg('quedarse','si',1)),op(neg('quedarse','no',0))]},
 tregua1:{yo:1,tr:1,esp:30,si:s=>s.esc.neg===4,op:[op(neg('tregua','siete',2)),op(neg('tregua','no',0))]},
 firma1:{yo:1,tr:1,cond:1,esp:25,si:s=>s.esc.neg===5,op:[op(el('firma1','firmar',s=>{if(pedido(s)<=fuerza(s)){hec(s,'firma');salida(s);}else{s.esc.neg=0;ani(s,-5);V2.rompe(s,'niega',190);}})),op(el('firma1','rebajar',s=>{s.esc.nreb=(s.esc.nreb||0)+1;viv(s,-4);renueva(s);s.esc.tregua=s.t+160;s.esc.tCond=0;}),sii(s=>!(s.esc.nreb>1))),op(el('firma1','romper',s=>{s.esc.neg=0;gesto(s,1);V2.rompe(s,'niega',190);}))]},
 escolta1:{yo:1,exo:1,si:s=>s.t>s.esc.salida+8,op:[op(el('escolta1','debiles',s=>{hec(s,'esc_debiles');manda(s,1,tropas(s,1).filter(u=>caza(u)),{t:'atacarmover',x:74,y:97});manda(s,1,tropas(s,1).filter(u=>!caza(u)),{t:'atacarmover',x:64,y:91});})),op(el('escolta1','nada',s=>{hec(s,'esc_tesoro');s.jug[1].res.oro+=200;}))]},
 libre1:{yo:1,fin:1,si:s=>!!s.esc.libre,op:[op(el('libre1','a',s=>{hec(s,'lib_a');gesto(s,-1);})),op(el('libre1','b',s=>{hec(s,'lib_b');gesto(s,1);})),op(el('libre1','c',s=>{hec(s,'lib_c');}))]},
 poema:{yo:1,fin:1,si:s=>!s.esc.libre,op:[op(el('poema','denia',s=>{hec(s,'poe_denia');})),op(el('poema','tunez',s=>{hec(s,'poe_tunez');}))]}
};
const caza=u=>u.s.clase==='caballeria';
function remata(s){if(s.esc.libre){const m=s.esc.libre;s.acaba(1,m);return;}const e=s.esc,b=e.llegaron>=Math.ceil(e.nciv*.6);if(e.yo===0){if(e.como==='alcazar')s.acaba(0,'asalto');else s.acaba(b?0:1,b?'pacto':'pacto_roto');}else s.acaba(b?1:0,b?'exodo':'exodo_mal');}
/* ---------- cada segundo ---------- */
function historia(s){const e=s.esc,yo=e.yo,t=cal(s),q=s.jug[1-yo].mult;
 for(const p of[0,1]){const n=s.jug[p].est.perdidas-e.perd[p];e.perd[p]+=n;if(n>0){(e.caen=e.caen||[-99,-99])[p]=s.t;p?ani(s,-(yo?.17:.27)*n):tes(s,-(yo?.09:.1)*n);}}
 if(yo===0&&!e.rus&&tropas(s,0).filter(u=>dist(u.x,u.y,RUS.x,RUS.y)<13).length>=9)e.rus=1;
 if(yo===0&&e.real===undefined&&(t>95||tropas(s,0).filter(u=>dist(u.x,u.y,RUS.x,RUS.y)<13).length>=9)){planta(s);refuerzo(s,0,'lancero',4,88,72,NOM.villa);refuerzo(s,0,'aldeano',3,90,70);}
 // por mar, mientras el Grau sea vuestro
 {const g=vivo(s,e.grau);if(yo===1&&!e.conv.length&&t>60)convoy(s);
  for(const i of e.conv){const u=vivo(s,i);if(!u||u.o)continue;if(e.flota&&!e.flotaFin){continue;}
   if(u.varada&&!u.dejo){u.dejo=t+7;if(g&&enGrau(s,1,8).length<4){s.jug[0].res.alimento+=95;e.viajes++;tes(s,yo?.7:1);s.ev.push({t:'desembarca',p:0,x:u.x,y:u.y});}}
   else if(u.dejo&&t>u.dejo){u.dejo=0;u.ida=0;s.navega(u,113,12+e.conv.indexOf(i)*7);}else if(!u.ida&&!u.varada){u.esp=(u.esp||0)+1;if(u.esp>28){u.esp=0;u.ida=1;}}else if(u.ida&&!u.varada){const y=GRAU.y-3+e.conv.indexOf(i)*5;s.navega(u,orilla(s,y),y);}}
  if(!g&&!e.xgrau){e.xgrau=1;tes(s,-8);not(s,'cae_grau',yo===1);}}
 // la flota de Túnez
 if(!e.flota&&t>=T_FL&&(yo===0||e.emb)){e.flota=t;e.gal=[];for(let i=0;i<6;i++){const u=s.unidad(1,'nave',112-(i%2)*4,6+i*4);Object.assign(u,{ali:1,nom:'Galera de Túnez',nota:'Trae soldados, armas y comida del sultán hafsí.',bodega:[]});e.gal.push(u.id);const y=GRAU.y-9+i*4;s.navega(u,orilla(s,y)+4,y);}e.vista=e.vista.concat([[yo,94,27,13]]);not(s,'flota',yo===1,'cuerno');}
 if(yo===1&&t>=T_FL&&!e.emb&&!e.flotaFin){e.flotaFin=t;ani(s,-6);not(s,'nadie',false);}
 if(e.flota&&!e.flotaFin&&t>e.flota+46){e.flotaFin=t;const a=enGrau(s,0).length,b=enGrau(s,1).length,tierra=yo===0?a<12||!vivo(s,e.grau):b>=9&&b>=a;
  e.desemb=tierra?1:0;for(const i of e.gal){const u=vivo(s,i);if(!u)continue;if(tierra){u.bodega=[['lancero',yo?2:3,NOM.tun],['tirador',yo?2:2,NOM.tun]];const y=u.y|0;s.navega(u,orilla(s,y),y);}else s.navega(u,116,4+(i%7)*3);}
  if(tierra){ani(s,15);viv(s,24);tes(s,-10);not(s,'tunez',yo===1,'cuerno');}else{ani(s,-10);tes(s,5);not(s,'tunez_no',yo===0);}}
 if(e.flotaFin&&e.gal&&t>e.flotaFin+22){for(const i of e.gal){const u=vivo(s,i);if(u&&(!u.bodega||!u.bodega.length)){if(!e.desemb||!u.varada||t>e.flotaFin+40)marcha(s,[u]);}}}
 for(const u of s.uds)if(u.nom===NOM.tun.nom&&u.hp>0&&!u.o&&!u.lle){u.lle=1;s.orden(1,[u.id],{t:'atacarmover',x:71,y:61},false,true);}
 if(e.tZapa&&t>=e.tZapa){e.tZapa=0;const L=s.eds.filter(b=>b.p===1&&b.s.muro&&b.slot==='muralla'&&b.hp>0).sort((a,b)=>dist(a.cx,a.cy,71,68)-dist(b.cx,b.cy,71,68)).slice(0,3);for(const b of L)s.mata(b,0);ani(s,-6);e.minada=t;not(s,'zapa',yo===0,'derrumbe');}
 // la hueste crece
 {const o=Math.floor(t/(yo?88:62));if(o>(e.ola||0)&&(yo===1?e.real!==undefined&&!(e.dormido>s.t)&&tropas(s,0).length<(q<1?46:68):true)&&t<860){e.ola=o;const W=[['lancero',5,NOM.villa],['tirador',4],['pesada',3],['elite',3,NOM.orden]];
   if(yo===0){const w=W[o%4];const b=e.real!==undefined?{x:REAL.x-1,y:REAL.y+9}:{x:78,y:40};refuerzo(s,0,w[0],w[1]+(q<.8?2:0),b.x,b.y,w[2]);s.jug[0].res.madera+=50;s.jug[0].res.oro+=45;}
   else{const m=Math.max(.8,q)*(t>420?1.35:1)*.92;refuerzo(s,0,'lancero',4*m,REAL.x-3,REAL.y+9,o%2?NOM.villa:NOM.lejos);refuerzo(s,0,'tirador',3*m,REAL.x+3,REAL.y+9);refuerzo(s,0,o%2?'pesada':'elite',2.2*m,REAL.x,REAL.y+11,o%2?NOM.narbona:NOM.orden);if(o%3===1)refuerzo(s,0,'asedio',1,REAL.x-5,REAL.y-1);}}}
 if(yo===0){const r=s.jug[0].res;r.alimento=Math.max(0,r.alimento-(e.bocas?.036:.03)*s.jug[0].pob);if(r.alimento<30){tes(s,-.09);if(!e.hambre){e.hambre=1;not(s,'hambre',false);}}else if(r.alimento>150)e.hambre=0;}
 else{const r=vivo(s,e.h0);if(r&&r.hp<r.hpMax*.4){marcha(s,[r]);e.h0=0;e.reyV=t+70;tes(s,-8);not(s,'huye',true);}else if(e.reyV&&t>e.reyV){e.reyV=0;e.h0=jefe(s,0,'Jaume I',REAL.x,REAL.y+4,560,'Rey de Aragón.');}else if(r&&s.t-r.golpe>10&&dist(r.x,r.y,REAL.x,REAL.y)<8)r.hp=Math.min(r.hpMax,r.hp+6);}
 {const h=vivo(s,e['h'+yo]),K=vivo(s,yo?e.alc:e.campo0);if(h&&K&&dist(h.x,h.y,K.cx,K.cy)<6)h.hp=Math.min(h.hpMax,h.hp+6);}
 // la ciudad: víveres, recuas y ánimo
 const hu=s.eds.filter(b=>b.p===1&&b.slot==='huerta'&&b.hp>0&&b.obra>=1).length;viv(s,-((yo?.215:.27)*(e.gasto||1)-Math.min(20,hu)*.0046));
 if(yo===0&&t>110){e.libre=cerco(s)<8;if(e.libre){viv(s,.3);if(e.animo<86)ani(s,.08);if(!e.avLib){e.avLib=1;not(s,'libre',false);}}else e.avLib=0;}
 for(const v of villasDe(s,1)){v.tRec=(v.tRec||0)-1;if(v.tRec<=0){v.tRec=104;if(s.t-Math.max(...v.enojo)<8){v.tRec=12;continue;}const l=s.libreCerca(v.cx-3|0,v.cy-3|0);if(l){const u=s.unidad(1,'aldeano',l.x+.5,l.y+.5);u.recua=yo?6:4;}}}
 for(const u of s.uds)if(u.recua&&u.hp>0){if(dentro(u,-1)){marcha(s,[u]);viv(s,u.recua);e.recuas++;ani(s,.6);s.ev.push({t:'recua',p:1,ok:true});}else if(!u.o)s.asigna(u,{t:'mover',x:57,y:74.6});}
 let d=0;if(e.viveres<50)d-=(50-e.viveres)/50*.125+(e.viveres<10?.06:0);else if(e.viveres>70&&e.animo<82)d+=.015;if(s.uds.some(u=>u.p===0&&dentro(u,-1)))d-=.1;ani(s,d);
 let k=yo?.036:.042;if(t>T_SE)k+=.03;tes(s,-k*(yo?1:Math.pow(q,1.3)));
 const nv=villasDe(s,1).length;if(nv<e.vil){tes(s,5);ani(s,-5);}e.vil=nv;
 if(!e.brecha&&s.jug[0].est.brechas>0){e.brecha=t;tes(s,5);ani(s,-7);if(!(t-(e.minada||-9)<3))not(s,'brecha',yo===0);}
 if(e.boat&&!vivo(s,e.boat)){e.boat=0;if(!e.elec.torre&&!e.elec.torre1){ani(s,-7);not(s,'cae_boat',yo===0);}}
 // finales
 const alc=vivo(s,e.alc);
 if(yo===0){
  if(!vivo(s,e.h0)){s.acaba(1,'rey');return;}if(!alc){pal(s,0,-12);not(s,'toma',true,'cuerno');toma(s);return;}
  if(!e.flota||e.flotaFin)V2.rendidos(s,e.animo,s=>{renueva(s);e.tregua=s.t+215;});if(!vivo(s,e.h1)&&!e.xh1){e.xh1=1;ani(s,-16);not(s,'cae_z',true);}
  if(e.campo0&&!vivo(s,e.campo0)){s.acaba(1,'rota');return;}if(!V2.parla(s)&&!e.dlg&&(e.teson<=0||t>DUR)){s.acaba(1,'levanta');return;}
 }else{
  if(!vivo(s,e.h1)){s.acaba(0,'zayyan');return;}if(!alc){s.acaba(0,'asalto1');return;}if(e.campo0&&!vivo(s,e.campo0)){V2.libre(s,'real_caido',REAL.x+8,4);return;}
  if(V2.parla(s)||e.dlg)return;if(e.teson<=0||t>DUR){V2.libre(s,'levanta1',REAL.x+8,4);return;}if(e.animo<=0){s.acaba(0,'puertas');return;}
 }
}
/* la salida hacia Cullera va en tiempo real, con sus propias decisiones */
function real(s){const e=s.esc;if(!e.salida||e.toma!==undefined)return false;if(e.fuera){V2.toma(s,'salida',2);return false;}sale(s);if(!e.dlg)for(const k in DLG){const g=DLG[k];if(!g.exo||g.yo!==e.yo||e.vistos.includes(k)||!g.si(s))continue;V2.abre(s,k);break;}return true;}
const OBJ={0:[
 {t:'Lleva la hueste del Grau a Russafa y planta el real',f:s=>!!s.esc.rus},
 {t:'Guarda el Grau: por ahí llega la comida y por ahí puede entrar la flota de Túnez',f:s=>!!s.esc.flotaFin&&!s.esc.desemb},
 {t:'Aísla la ciudad: toma Silla o quema las huertas',f:s=>!s.villas.some(v=>v.lore.id==='silla'&&v.p===1)||s.eds.filter(b=>b.slot==='huerta'&&b.b==='andalus').length<=12},
 {p:1,t:'Consigue la ciudad, por pacto o por la fuerza',f:s=>!!s.esc.salida||s.esc.toma!==undefined},
 {t:'Si hay pacto, protege a los que salen hasta Cullera',f:s=>!!s.esc.nciv&&s.esc.llegaron>=Math.ceil(s.esc.nciv*.6)}],
 1:[
 {t:'Consigue ayuda: manda a Ibn al-Abbar a Túnez',f:s=>!!s.esc.emb},
 {t:'Corta los víveres del rey: arrasa el almacén del Grau',f:s=>!!s.esc.xgrau},
 {t:'Cuando llegue la flota, ten 9 soldados en el Grau, y no menos que ellos',f:s=>!!s.esc.desemb},
 {p:1,t:'Pacta la salida, o aguanta hasta que se marchen',f:s=>!!s.esc.salida||s.esc.toma!==undefined},
 {t:'Lleva a tu gente a Cullera',f:s=>!!s.esc.nciv&&s.esc.llegaron>=Math.ceil(s.esc.nciv*.6)}]};
const fecha=s=>{const e=s.esc;if(e.fuera)return'9 de octubre de 1238';if(e.salida||e.como==='salida')return'octubre de 1238';const t=Math.min(cal(s),DUR),d=22+(t<T_FL?t/T_FL*112:112+(t-T_FL)/(T_SE-T_FL)*47),M=[['abril',30],['mayo',31],['junio',30],['julio',31],['agosto',31],['septiembre',30],['octubre',31],['noviembre',30]];let q=Math.floor(d),i=0;while(i<7&&q>M[i][1]){q-=M[i][1];i++;}return q+' de '+M[i][0]+' de 1238';};
const mmss=t=>RQ.mmss(t);
const NC={plazo:['Veinte días','Cinco días'],bienes:['Con todos sus bienes','Solo lo que lleven encima'],quedarse:['Quien quiera se queda','Todos fuera'],tregua:['Siete años de tregua','Sin tregua']};
const LUG={0:'La hueste del rey',1:'Los de Valencia'};
function causas(s,p){const e=s.esc,o=[],t=cal(s);if(e.toma!==undefined)return[['La guerra ha terminado aquí',0]];if(e.salida)return p===1?[['Han llegado a Cullera '+e.llegaron+' de '+e.nciv+' grupos. Hacen falta '+Math.ceil(e.nciv*.6),0]]:[['Vigilan la salida, o la aprovechan',0]];if(e.tregua>s.t)o.push(['Hay tregua: nadie pelea',1]);
 if(p){const v=e.viveres;o.push(v>70?['Tienen pan de sobra',1]:v>50?['Tienen pan para unas semanas',0]:v>25?['El pan empieza a faltar',-1,'el pan']:v>6?['Queda muy poco pan',-2,'el pan']:['No queda pan',-3,'el hambre']);const n=villasDe(s,1).length;o.push(n>1?['Les llegan recuas de '+n+' villas',1]:n?['Solo les llegan recuas de una villa',0]:['No les llega ninguna recua',-1,'el aislamiento']);
  if(e.libre)o.push(['No hay cerco: con menos de 8 soldados tuyos cerca, entra y sale quien quiere',2]);if(e.emb&&!e.flota)o.push(['Esperan la flota de Túnez para mediados de agosto',1]);if(e.flotaFin)o.push(e.desemb?['Han desembarcado los de Túnez',1]:['Nadie más va a venir',-1,'que no va a venir nadie']);if(e.brecha)o.push(['Hay una brecha en la muralla',-1,'la brecha']);if(s.uds.some(u=>u.p===0&&!u.paz&&dentro(u,-1)))o.push(['Hay soldados del rey dentro',-2,'los soldados que hay dentro']);}
 else{o.push([t>T_SE?'El otoño se echa encima':'Llevan meses lejos de casa',-1,'el tiempo que llevan aquí']);if(e.yo===0&&s.jug[0].res.alimento<60)o.push(['Casi no hay comida en el campamento',-2,'la falta de comida']);if(e.conv.length&&!e.xgrau)o.push(['Llega comida por el Grau',1]);if(e.xgrau)o.push(['Han perdido el almacén del Grau',-1,'la pérdida del Grau']);}
 if(V2.caidos(s,p))o.push(['Han perdido gente hace poco',-1,'los muertos de estos días']);return o;}
RQ.ESC.valencia={v2:1,barras:['teson','animo'],lugar:'Valencia',causas,alivio:(s,p)=>p===1&&s.esc.viveres<30,perdida:(s,p)=>p===1&&(s.esc.viveres<14||!!s.esc.flotaFin&&!s.esc.desemb&&s.esc.viveres<26),
 cuenta:s=>{const e=s.esc;if(e.salida)return'Cullera: '+e.llegaron+' de '+e.nciv;if(e.flota&&!e.flotaFin)return'la flota: '+(e.yo?enGrau(s,1).length+' tuyos y '+enGrau(s,0).length+' de ellos en el Grau':enGrau(s,0).length+' de 12 soldados en el Grau');return'';},
 N:N0,mapa,resuelve:V2.resuelve,DLG,OBJ,fecha,entero:true,corona:true,sinAlcazar:true,fuerza,pedido,minimo,
 rotulos:[[57,60.5,'BALANSIYA',1],[57,44.6,'Puerta del Puente'],[75,61,'Puerta de la Xerea'],[57,79.4,'Puerta de la Boatella'],[38,62,'Puerta de la Culebra'],[53,87,'La Boatella',1],[45,35,'Vilanova',1],[80,69,'Russafa',1],[80,30,'El Grau',1],[36,13,'El Puig',1],[34,52,'Guadalaviar'],[111,85,"L'ALBUFERA",1],[28,66,"L'HORTA",1],[62,103,'Camino de Xàtiva'],[96,111,'Camino de Cullera'],[REAL.x+1,REAL.y+11,'El real']],
 nombres:{alcazar:{castilla:['Real de Jaume I','El campamento de Russafa. Si cae, se acaba el cerco.'],andalus:['Alcázar de Valencia','La casa de los emires. Si cae, cae la ciudad.']},casa:{castilla:['Tienda','Aloja a parte de la hueste.'],andalus:['Casa','Aloja a familias de la ciudad.']}},
 figp:{castilla:{alcazar:'real',casa:'tienda'}},
 aviso0:{0:'Acabas de llegar al Grau. Russafa está a medio camino de la ciudad, entre huertos.',1:'Jaume ha plantado el real en Russafa, a la vista de tus murallas.'},
 balance:s=>{const e=s.esc,o=[['Fecha',fecha(s)],['Los tuyos al final',Math.round(e.yo?e.animo:e.teson)+' de 100'],['Ellos al final',Math.round(e.yo?e.teson:e.animo)+' de 100'],['La flota de Túnez',e.desemb?'Desembarcó. En 1238 no pudo':e.flota?'Se marchó sin desembarcar, como en 1238':e.yo&&cal(s)>=T_FL?'No vino':'No llegó a verse']];
  if(e.nciv){for(const k in e.cond)o.push([{plazo:'Plazo',bienes:'Bienes',quedarse:'Los que no quieren irse',tregua:'Tregua'}[k],NC[k][e.cond[k]?0:1]]);o.push(['Llegaron a Cullera',e.llegaron+' de '+e.nciv+' grupos']);}
  o.push(['Recuas que llegaron / cortadas',e.recuas+' / '+e.cortadas]);return o;},
 rival:(s,yo,n)=>yo===0?new IAZayyanV(s,1,n):new IAJaumeV(s,0,n),objetivo:()=>null,
 prepara:(A,t,luego)=>{for(const f of[1,2])for(const k of['real','tienda'])t.push(()=>A.edificio('castilla',k,f));t.push(()=>A.edificio('andalus','bano',2));for(let d=0;d<8;d++)for(const a of['quieto','andar'])for(const b of['castilla','andalus'])luego.push(()=>A.unidad(b,'nave',a,d,0));}};
{const E=RQ.ESC.valencia;E.medidores=V2.medidores(E,LUG);E.tic=V2.reloj(E,{rit:RIT,pausa:160,real,historia,remata,raya:s=>s.esc.yo?[[REAL,15,{x:60,y:62}]]:[[C,RM+3,{x:84,y:60}]]});}
/* ================= Rivales ================= */
const ronda=(s,p,L,x,y,r)=>{const f=L.filter(u=>!u.o&&dist(u.x,u.y,x,y)>r);if(f.length)s.orden(p,f.map(u=>u.id),{t:'atacarmover',x,y},false,true);};
class IAZayyanV{ // la ciudad: repara, tira a las máquinas y sale contra el Grau, las máquinas y el real
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.74:nivel==='dificil'?1.3:1;if(!sim.esc.gu&&nivel==='dificil'){sim.esc.gu=1;refuerzo(sim,1,'lancero',5,50,64);refuerzo(sim,1,'tirador',5,62,68);}this.r=RQ.rngDe((sim.op.semilla||1)*53+p);this.sig=1;this.tSal=0;this.sal=[];this.finSal=0;}
 paso(){const s=this.s,e=s.esc;if(s.fin||s.t<this.sig||e.toma!==undefined||e.salida)return;this.sig=s.t+2;const p=this.p,j=this.j,m=j.mult;for(const id of j.pend.slice())s.decidir(p,id,'capitulacion');
  const mis=s.uds.filter(u=>u.p===p&&u.hp>0&&!u.s.mar),en=tropas(s,0),f=(e.viveres>15?1:.35)*m*1.15;j.res.alimento+=1.2*f;j.res.madera+=.5*f;j.res.piedra+=.35*f;j.res.oro+=.55*f;
  const ald=mis.filter(u=>u.slot==='aldeano'&&!u.recua),maq=mis.filter(u=>u.slot==='asedio'),tr=mis.filter(u=>u.slot!=='aldeano'&&u.slot!=='asedio'&&u.id!==e.h1&&!(u.nom===NOM.tun.nom&&!dentro(u,2)));
  const cnt=k=>tr.filter(u=>u.slot===k).length,pide=(a,k,max)=>{const q=s.eds.find(q=>q.p===p&&q.slot===a&&q.obra>=1);if(q&&q.cola.length<1&&cnt(k)<max)s.producir(p,q.id,k);};
  if(tr.length<(m>1?38:28*m)){pide('cuartel',cnt('tirador')<cnt('lancero')?'tirador':'lancero',17);pide('caballeriza','ligera',7);pide('templo','elite',5);}if(ald.length<8)pide('alcazar','aldeano',99);
  const cer=o=>dist(o.cx||o.x,o.cy||o.y,C.x,C.y)<RM+7.5,bl=en.filter(u=>u.slot==='asedio'&&cer(u)).sort((a,b)=>dist(a.x,a.y,C.x,C.y)-dist(b.x,b.y,C.x,C.y))[0];
  for(const u of maq)if(bl&&!u.o){const L=dist(bl.x,bl.y,C.x,C.y),q={x:C.x+(bl.x-C.x)/L*12.2,y:C.y+(bl.y-C.y)/L*12.2};s.orden(p,[u.id],s.distRect(u.x,u.y,bl)>u.s.alc?{t:'mover',...q}:{t:'atacar',id:bl.id});}
  const intr=en.filter(u=>dentro(u,.4));
  if(!intr.length){const rota=s.eds.filter(q=>q.p===p&&dentro({x:q.cx,y:q.cy},3.5)&&(q.obra<1||q.hp<q.hpMax*.7)&&!en.some(u=>dist(u.x,u.y,q.cx,q.cy)<7));for(const u of ald)if(!u.o||u.o.t==='recolectar'){const q=rota.shift();if(q)s.orden(p,[u.id],{t:'construir',id:q.id});else if(!u.o){const h=s.eds.find(q=>q.p===p&&q.slot==='huerta'&&q.gente<2&&dist(q.cx,q.cy,C.x,C.y)<24&&!en.some(v=>dist(v.x,v.y,q.cx,q.cy)<9));if(h)s.orden(p,[u.id],{t:'recolectar',id:h.id});}}
   if(s.tick%240<40)for(const[k,x,y]of e.muro)if(!s.ocup[y*s.N+x]&&!en.some(u=>dist(u.x,u.y,x,y)<9))s.construir(p,k,x,y,null);}
  if(!tr.length)return;if(intr.length){const o=intr[0];s.orden(p,tr.filter(u=>!u.obj&&!(u.o&&u.o.t==='atacar')).map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y});return;}
  const vive=this.sal.map(i=>s.ents.get(i)).filter(Boolean);
  if(vive.length){if(s.t>this.finSal||vive.length<3){s.orden(p,vive.map(u=>u.id),{t:'mover',x:57,y:62});this.sal=[];this.tSal=s.t+78/m+this.r()*50;}return;}
  const lej=tr.filter(u=>!u.o&&!dentro(u,.4));if(lej.length)s.orden(p,lej.map(u=>u.id),{t:'mover',x:58,y:62});
  const am=bl||en.find(u=>dist(u.x,u.y,C.x,C.y)<RM+7);if(am){const L=dist(am.x,am.y,C.x,C.y),q={x:C.x+(am.x-C.x)/L*12.7,y:C.y+(am.y-C.y)/L*12.7},a=tr.filter(u=>u.slot==='tirador'&&!u.o&&dist(u.x,u.y,q.x,q.y)>4);if(a.length)s.orden(p,a.map(u=>u.id),{t:'mover',...q});}
  if(e.neg||cal(s)<120||s.t<this.tSal||tr.length<16)return;
  const g=tr.filter(u=>u.slot!=='tirador').sort((a,b)=>caza(b)-caza(a)),gr=vivo(s,e.grau),nG=enGrau(s,0,9).length,qe=s.eds.find(q=>q.p===p&&q.slot==='huerta'&&s.t-q.golpe<6);let o=null,n=11,F=52;
  if(qe)o={t:'atacarmover',x:qe.cx,y:qe.cy};else if(bl&&s.cerca(bl.x,bl.y,6).filter(u=>u.p===0).length<g.length*.8)o={t:'atacar',id:bl.id};else if(gr&&nG<6&&this.r()<.6){o={t:'atacar',id:gr.id};n=9;F=85;}else if(this.r()<.25&&e.real!==undefined)o={t:'atacarmover',x:80,y:64};
  if(!o||g.length<7)return;const S=g.slice(0,n);this.sal=S.map(u=>u.id);this.finSal=s.t+F;s.orden(p,this.sal,o);}
}
IAZayyanV.prototype.clase='IAZayyanV';RQ.IAZayyanV=IAZayyanV;RQ.V2.sordo(IAZayyanV);
class IAJaumeV{ // Jaume: máquinas ante la Xerea, talas, guarda del Grau y asaltos por la brecha
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.74:nivel==='dificil'?1.26:1;this.r=RQ.rngDe((sim.op.semilla||1)*59+p);this.sig=1;this.tSal=60;this.sal=[];this.ejer=[];this.finSal=0;this.meta=null;}
 paso(){const s=this.s;if(s.fin||s.t<this.sig||s.esc.salida)return;this.sig=s.t+2;const p=this.p,e=s.esc,m=this.j.mult;for(const id of this.j.pend.slice())s.decidir(p,id,'capitulacion');
  const L=tropas(s,p),en=tropas(s,1);if(!L.length)return;const h=vivo(s,e.h0);if(h&&!h.o&&dist(h.x,h.y,REAL.x,REAL.y+3)>5)s.orden(p,[h.id],{t:'mover',x:REAL.x,y:REAL.y+4});
  const G=L.filter(u=>u.id!==e.h0),gd=G.filter(u=>u.gd),otros=G.filter(u=>!u.gd);
  // el Grau: siempre alguien, y más gente cuando se ve la flota
  if(gd.length<7||e.flota&&!e.flotaFin&&gd.length<17){const f=otros.filter(u=>u.slot!=='asedio'&&!this.sal.includes(u.id)).slice(0,e.flota&&!e.flotaFin?10:1);for(const u of f)u.gd=1;}
  if(e.flotaFin&&gd.length>9)for(const u of gd.slice(9))delete u.gd;ronda(s,p,gd,GRAU.x-3,GRAU.y+4,6);
  const cG=en.find(u=>dist(u.x,u.y,GRAU.x-2,GRAU.y+3)<12);if(cG)manda(s,p,gd.filter(u=>!u.obj),{t:'atacarmover',x:cG.x,y:cG.y});
  const cerca=en.filter(u=>dist(u.x,u.y,REAL.x,REAL.y)<12);if(cerca.length){const o=cerca[0];s.orden(p,otros.filter(u=>!u.obj&&dist(u.x,u.y,REAL.x,REAL.y)<22&&u.slot!=='asedio').map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y},false,true);return;}
  if(e.neg)return;const pt={x:71.4,y:67},mu=s.eds.filter(k=>k.p===1&&k.hp>0&&(k.s.muro||k.slot==='torre')&&k.slot!=='puerta').sort((a,c)=>dist(a.cx,a.cy,pt.x,pt.y)-dist(c.cx,c.cy,pt.x,pt.y))[0],roto=!mu||dist(mu.cx,mu.cy,pt.x,pt.y)>1.6;
  for(const u of otros)if(u.slot==='asedio'&&!u.o&&cal(s)>70){const k=mu&&dist(mu.cx,mu.cy,pt.x,pt.y)<4?mu:s.eds.filter(k=>k.p===1&&k.hp>0&&!k.plano&&!k.s.muro).sort((a,c)=>dist(a.cx,a.cy,u.x,u.y)-dist(c.cx,c.cy,u.x,u.y))[0];if(k)s.orden(p,[u.id],{t:'atacar',id:k.id},false,true);}
  const vive=this.sal.map(i=>s.ents.get(i)).filter(Boolean),inf=otros.filter(u=>u.slot!=='asedio');
  if(vive.length){if(vive.length<5||s.t>this.tSal+(this.meta?88:70)){s.orden(p,vive.map(u=>u.id),{t:'mover',x:REAL.x-4,y:REAL.y+6},false,true);this.sal=[];this.tSal=s.t+70/m;}else if(this.meta)ronda(s,p,vive,this.meta[0],this.meta[1],3);return;}
  ronda(s,p,inf,cal(s)>70?80:REAL.x-4,cal(s)>70?66:REAL.y+4,6);
  if(cal(s)<80||s.t<this.tSal||inf.length<15*Math.min(1,m+.08))return;
  if(cal(s)>360&&roto&&inf.length>=25*Math.min(1,m+.05)||cal(s)>560&&inf.length>30){const n=inf.slice(0,Math.ceil(inf.length*(m<1?.6:.75)));this.sal=n.map(u=>u.id);this.tSal=s.t;this.meta=[64,57];s.orden(p,this.sal,{t:'atacarmover',x:64,y:58},false,true);}
  else{const v=s.villas.find(v=>v.lore.id==='silla'&&v.p===1),q=s.eds.filter(k=>k.p===1&&k.slot==='huerta'&&k.hp>0&&dist(k.cx,k.cy,C.x,C.y)>RM+2).sort((a,b)=>dist(a.cx,a.cy,REAL.x,REAL.y)-dist(b.cx,b.cy,REAL.x,REAL.y))[0],o=v&&cal(s)>200&&this.r()<.5?v:q,g=inf.slice().sort((a,b)=>caza(b)-caza(a)).slice(0,o===v?14:8);if(o&&g.length>4){this.sal=g.map(u=>u.id);this.tSal=s.t;this.meta=null;s.orden(p,this.sal,{t:'atacar',id:o.id},false,true);}}}
}
IAJaumeV.prototype.clase='IAJaumeV';RQ.IAJaumeV=IAJaumeV;RQ.V2.sordo(IAJaumeV);
})();
