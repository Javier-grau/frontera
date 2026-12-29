(function(){
const RQ=globalThis.RQ,V2=RQ.V2,cal=V2.cal,hec=V2.hec,gesto=V2.gesto,D=RQ.DATA,T=RQ.T;
/* ================= Jaume I, capítulo 2: Burriana, 1233 =================
 p0 = Jaume I, p1 = el alcaide de Burriana (las fuentes no dan su nombre). Un cerco de dos meses.
 Lo propio del capítulo: el foso de agua se ciega con zarzos (obra 'zarzo'), y el castillo de madera (unidad 'bastida') solo avanza si tiran de él.
 Medidores: viveres y animo (ciudad), teson (hueste). El tiempo: 15 de mayo en t=0, 15 de julio en JUL. */
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const C={x:44.5,y:42.5},RM=9.5,F0=11.9,F1=14,REAL={x:59,y:24},PLAYA={x:66,y:20},NULES={x:56,y:70},JUL=560,DUR=860,RIT=.5;
const V0=(()=>{const L=dist(REAL.x,REAL.y,C.x,C.y);return{x:(REAL.x-C.x)/L,y:(REAL.y-C.y)/L};})(),EN=(r,l=0)=>({x:C.x+V0.x*r-V0.y*l,y:C.y+V0.y*r+V0.x*l});
const VILLAS=[{id:'nules',x:55,y:69,p:1,estilo:2},{id:'onda',x:12,y:53,p:1,estilo:2},{id:'borriol',x:27,y:11,p:1,estilo:2}];
Object.assign(RQ.LUGARES,{nules:{id:'nules',nombre:'Nules',nombreAndalusi:'',nota:'Plaza andalusí al sur de Burriana. Hasta aquí llegó la escolta de los vencidos.'},
 onda:{id:'onda',nombre:'Onda',nombreAndalusi:'Unda',nota:'Cabeza de distrito al oeste, con castillo propio. La familia del escritor Ibn al-Abbar era de aquí.'},
 borriol:{id:'borriol',nombre:'Borriol',nombreAndalusi:'',nota:'Castillo del norte de la Plana. Cayó poco después que Burriana.'}});
const costa=c=>45+1.6*Math.sin(c*.13)+.8*Math.sin(c*.37),rio=u=>53+2.4*Math.sin(u*.09)+1.1*Math.sin(u*.23);
const NOM={temple:{nom:'Caballero templario',nota:'El Temple y el Hospital estuvieron en el cerco.'},gente:{nom:'Peón de Daroca y Teruel',nota:'Las villas mandaron a su gente por un tiempo limitado.'},alq:{nom:'Labrador de la Plana',nota:'Vino de una alquería cercana a refugiarse tras el muro.'},soc:{nom:'Soldado de Valencia',nota:'Del ejército de socorro.',soc:1}};
const foso=(x,y)=>{const d=dist(x+.5,y+.5,C.x,C.y);return d>=F0&&d<F1;};
function mapa(s){
 const N=s.N,ter=s.ter,rnd=s.rng,id=(x,y)=>y*N+x,M=N-1,yo=s.op.yo;s.base=[{x:REAL.x,y:REAL.y},{x:44,y:42}];
 s.esc={id:'borriana',yo,viveres:yo?84:100,animo:84,teson:yo?82:66,vista:[[0,C.x,C.y,15]],vistos:[],elec:{},tDlg:0,...structuredClone(V2.ini),recuas:0,cortadas:0,perd:[0,0],vil:3,muro:[],lento:.65,cegado:0,gal:[],naves:0};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=id(x,y),c=x+y,u=x-y,m=costa(c),d=dist(x+.5,y+.5,C.x,C.y);
  ter[k]=u>=m?T.AGUA:u>=m-3?T.TIERRA:(Math.sin(x*.17+y*.13)+Math.sin(y*.25-x*.09)+rnd()*.5)>.6?T.SECO:T.HIERBA;
  if(Math.abs(c-rio(u))<=1.6&&u<m)ter[k]=T.AGUA;
  if(d<F0)ter[k]=T.TIERRA;else if(d<F1)ter[k]=T.AGUA;}
 // el Millars se cruza por dos vados
 for(const w of[-32,-7,22])for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.abs(x-y-w)<=2&&Math.abs(x+y-rio(x-y))<=2.2)ter[id(x,y)]=T.VADO;
 VILLAS.forEach((d,i)=>{const v={id:s.sig++,k:'v',x:d.x,y:d.y,w:4,cx:d.x+2,cy:d.y+2,lore:RQ.LUGARES[d.id],estilo:d.estilo,hp:1000,hpMax:1000,estado:'capitulada',p:1,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1,tRec:34+i*26};
  s.ents.set(v.id,v);s.villas.push(v);s.marca(v,v.id);for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const X=d.x+x,Y=d.y+y;if(X<N&&Y<N&&ter[id(X,Y)]<=T.SECO)ter[id(X,Y)]=T.TIERRA;}});
 const libre=new Uint8Array(N*N),camino=(L,an)=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],n=dist(a[0],a[1],b[0],b[1])*2;for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u|0,Y=y+v|0;if(X>=0&&Y>=0&&X<N&&Y<N)libre[id(X,Y)]=1;}const k=id(x|0,y|0);if(ter[k]<=T.TIERRA)ter[k]=T.CAMINO;}}};
 camino([[45,30],[45,28],[38,24],[23,30],[29,16]]);camino([[45,28],[52,24],[REAL.x,REAL.y+3]]);camino([[REAL.x+3,REAL.y],[PLAYA.x-1,PLAYA.y]]);camino([[33,43],[29,43],[22,48],[16,53]]);camino([[45,53],[45,57],[50,64],[55,68]]);camino([[60,73],[66,78],[70,82]]);
 const pu=(x,y)=>{if(foso(x,y))ter[id(x,y)]=T.PUENTE;};for(let a=26;a<=31;a++){pu(44,a);pu(45,a);}for(let a=54;a<=58;a++){pu(44,a);pu(45,a);}for(let a=28;a<=33;a++){pu(a,42);pu(a,43);}
 const ed=(slot,x,y,p=1,x2)=>{const e=s.edificio(p,slot,x,y,true);if(x2)Object.assign(e,x2);return e;};
 // recinto casi circular, con los tres portales conocidos
 ed('puerta',44,31,1,{nom:'Portal de Tortosa',nota:'La puerta del norte.'});ed('puerta',33,42,1,{nom:"Portal d'Onda",nota:'La puerta del oeste.'});ed('puerta',44,52,1,{nom:'Portal de Valencia',nota:'La puerta del sur, entre dos torres.'});
 const den=(x,y)=>dist(x+.5,y+.5,C.x,C.y)<RM,an=[];for(let y=30;y<56;y++)for(let x=31;x<58;x++){if(den(x,y)||s.ocup[id(x,y)])continue;let t=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(den(x+a,y+b))t=1;if(t)an.push([x,y,Math.atan2(y+.5-C.y,x+.5-C.x)]);}
 an.sort((a,b)=>a[2]-b[2]);const nt=11;an.forEach((q,i)=>ed(i%Math.round(an.length/nt)===2?'torre':'muralla',q[0],q[1]));
 for(const e of s.eds)if(e.p===1&&(e.s.muro||e.slot==='torre'))e.hp=e.hpMax=Math.round(e.hpMax*(e.slot==='muralla'?3.4:2.2));
 s.esc.muro=s.eds.filter(e=>e.s.muro||e.slot==='torre').map(e=>[e.slot,e.x,e.y]);
 {const a=ed('alcazar',47,41);a.hp=a.hpMax=Math.round(a.hpMax*2.7);}ed('templo',41,38);ed('mercado',38,43);ed('cuartel',44,47);ed('caballeriza',37,38,1);ed('almacen',47,36);ed('molino',42,43);for(const[x,y]of[[42,35],[50,38],[48,47],[41,47],[45,38],[38,47],[50,46],[45,34]])if(s.cabe||1){let ok=1;for(let b=0;b<2;b++)for(let a=0;a<2;a++)if(s.ocup[id(x+a,y+b)]||!den(x+a,y+b))ok=0;if(ok)ed('casa',x,y);}
 for(const[x,y]of[[25,38],[25,45],[37,59],[48,58],[21,42],[40,64]])ed('huerta',x,y);
 // el real, entre la villa y el mar
 const c=ed('alcazar',REAL.x-2,REAL.y-3,0);s.esc.campo0=c.id;if(yo)c.hp=c.hpMax=Math.round(c.hpMax*5.5);ed('cuartel',REAL.x-6,REAL.y-5,0);ed('caballeriza',REAL.x+3,REAL.y+4,0);ed('almacen',REAL.x-5,REAL.y+4,0);ed('molino',REAL.x+1,REAL.y+8,0);for(const[x,y]of[[-3,-6],[0,-6],[-9,-1],[7,2],[-7,0],[0,4],[-3,6],[4,1]])ed('casa',REAL.x+x,REAL.y+y,0);
 s.jug[0].casa={x:REAL.x,y:REAL.y};s.jug[1].casa={x:46,y:42};
 const pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=M||y>=M)return false;const k=id(x,y);if(s.ocup[k]||ter[k]>=T.AGUA||libre[k]||dist(x,y,C.x,C.y)<20||dist(x,y,REAL.x,REAL.y)<8||s.eds.some(e=>e.plano&&s.dentro(e,x+.5,y+.5)))return false;s.nodo(t,x,y);return true;};
 const grupo=(t,gx,gy,n)=>{let c=0;for(let r=0;r<7&&c<n;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(c<n&&Math.max(Math.abs(u),Math.abs(v))===r&&pon(t,gx+u,gy+v))c++;};
 const monte=(gx,gy,n,r)=>{for(let i=0;i<n;i++){const q=Math.sqrt(rnd())*r,g=rnd()*6.28;pon(rnd()<.6?'pino':'encina',gx+Math.cos(g)*q,gy+Math.sin(g)*q);}};
 grupo('oveja',52,12,7);grupo('olivo',63,34,8);grupo('oro',50,10,5);grupo('piedra',69,33,5);monte(60,12,34,4);monte(68,28,30,3);monte(48,17,26,3);
 grupo('olivo',30,55,8);grupo('oveja',22,60,6);grupo('oro',18,36,5);grupo('piedra',34,66,5);monte(16,44,30,4);monte(28,66,44,5);monte(62,54,46,5);grupo('olivo',62,60,8);monte(74,60,40,5);monte(20,28,40,5);monte(10,34,50,6);monte(12,68,60,7);monte(14,10,60,7);monte(40,4,40,5);monte(44,76,44,5);monte(70,46,26,4);grupo('olivo',34,18,6);
 for(let i=0;i<230;i++){const x=rnd()*N|0,y=rnd()*N|0;if(x-y>costa(x+y)-4||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<5))continue;pon(rnd()<.55?'olivo':rnd()<.6?'pino':'encina',x,y);}
 const tropa=(p,slot,n,x,y,x2)=>{for(let i=0;i<n;i++){const u=s.unidad(p,slot,x+(i%5)*.8,y+(i/5|0)*.8);if(x2)Object.assign(u,x2);}};
 tropa(0,'aldeano',11,62.5,21.5);tropa(0,'lancero',yo?14:12,64,31,NOM.gente);tropa(0,'tirador',yo?9:8,62,35);tropa(0,'pesada',4,57,29);tropa(0,'ligera',4,67,26);tropa(0,'elite',3,67,30.5,NOM.temple);tropa(0,'asedio',2,58.5,31.5);
 s.esc.h0=jefe(s,0,'pesada','Jaume I',57,27.6,520,'Rey de Aragón, veinticinco años. Si cae, se acaba el cerco.');s.esc.hb=jefe(s,0,'pesada',"Bernat Guillem d'Entença",55.5,28.2,340,'Tío del rey por parte de madre. El que más empeño puso en seguir.');
 tropa(1,'aldeano',yo?10:7,41,42);tropa(1,'lancero',yo?14:15,42,46);tropa(1,'tirador',yo?13:14,46,35.5);tropa(1,'ligera',5,40.5,37);tropa(1,'pesada',yo?3:2,51,43);tropa(1,'asedio',2,49.5,36.5,{nom:'Algarrada',nota:'Máquina ligera de los defensores. Tira desde dentro del muro.'});
 for(const u of s.uds)if(u.p===1&&u.slot==='asedio')u.hp=u.hpMax=230;
 s.esc.h1=jefe(s,1,'pesada','El alcaide',46.5,45.6,yo?480:420,'Mandaba la villa en nombre del rey de Valencia. Ninguna fuente que hayamos visto da su nombre.');
 for(const j of s.jug){j.epoca=3;j.veto=['traductores'];Object.assign(j.res,{alimento:380,madera:380,piedra:200,oro:320});}
 for(const j of s.jug)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(j.i===0?dist(x,y,REAL.x,REAL.y)<17||dist(x,y,C.x,C.y)<17:x-y<costa(x+y)+3&&(dist(x,y,C.x,C.y)<19||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<7)))j.exp[id(x,y)]=1;
}
/* ---------- utilidades ---------- */
function jefe(s,p,slot,n,x,y,hp,nota){const u=s.unidad(p,slot,x,y);Object.assign(u,{heroe:n,hp,hpMax:hp,nota});return u.id;}
const pal=(s,p,d)=>gesto(s,lim(-d/5,-3,3)),ani=(s,d)=>{if(s.esc.toma===undefined)s.esc.animo=lim(s.esc.animo+d,0,100);},viv=(s,d)=>{s.esc.viveres=lim(s.esc.viveres+d,0,100);},tes=(s,d)=>{if(s.esc.toma===undefined)s.esc.teson=lim(s.esc.teson+d,0,100);};
const vivo=(s,id)=>{const o=s.ents.get(id);return o&&o.hp>0?o:null;};
const tropas=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&!u.s.mar);
const dentro=(u,m=0)=>dist(u.x,u.y,C.x,C.y)<RM+m;
const villasDe=(s,p)=>s.villas.filter(v=>v.p===p&&v.estado==='capitulada'&&v.rendida<0);
const zarzos=s=>s.eds.filter(e=>e.slot==='zarzo'&&e.hp>0&&e.obra>=1);
const refuerzo=(s,p,slot,n,x,y,x2,obj)=>{const ids=[];n=Math.round(n);for(let i=0;i<n;i++){const l=s.libreCerca((x|0)+i%5,(y|0)+(i/5|0));if(l){const u=s.unidad(p,slot,l.x+.5,l.y+.5);if(x2)Object.assign(u,x2);ids.push(u.id);}}if(obj&&ids.length)s.orden(p,ids,obj,false,true);return ids;};
const not=(s,m,bien,son)=>s.ev.push({t:'noticia',p:s.esc.yo,m,bien,son});
const quita=(s,p,slot,n)=>{for(const u of s.uds)if(n>0&&u.p===p&&u.slot===slot&&u.hp>0&&!u.heroe&&!u.recua){n--;s.mata(u,-1);}};
const paga=(r,n)=>({si:s=>s.jug[s.esc.yo].res[r]>=n,c:s=>{s.jug[s.esc.yo].res[r]-=n;}});
const op=(h,p)=>p?{si:p.si,h:s=>{p.c(s);h(s);}}:{h};
const el=(k,v,f)=>s=>{s.esc.elec[k]=v;if(f)f(s);};
/* salida honrosa: después del 15 de julio y con 18 soldados en pie */
/* lo que el rey tolera: a quien rompió una tregua le concede menos; a quien teme, más */
const toleran=(s,b)=>b-(s.esc.hechos.tregua_rota?8:0)+Math.max(0,s.esc.fama-60)*.15;
const honra=s=>cal(s)>=JUL&&tropas(s,1).length>=18;
const bastida=s=>s.uds.find(u=>u.slot==='bastida'&&u.hp>0);
/* sitio libre junto a un punto, para clavar un zarzo */
function clava(s,q,r=3){let m=null,md=9;const N=s.N;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const x=(q.x|0)+a,y=(q.y|0)+b,k=y*N+x;if(s.ocup[k]||s.ter[k]>=T.AGUA||dist(x+.5,y+.5,C.x,C.y)<F1+.2)continue;const d=Math.hypot(a,b);if(d<md){md=d;m={x,y};}}return m?s.edificio(0,'zarzo',m.x,m.y,true):null;}
/* ciega una casilla del foso; devuelve si quedaba algo por cegar */
function ciega(s,z,r=3.9){const N=s.N;let m=null,md=1e9;const L=dist(z.cx,z.cy,C.x,C.y),vx=(C.x-z.cx)/L,vy=(C.y-z.cy)/L;
 for(let y=z.y-4;y<=z.y+4;y++)for(let x=z.x-4;x<=z.x+4;x++){if(x<1||y<1||x>=N-1||y>=N-1||!foso(x,y)||s.ter[y*N+x]!==T.AGUA)continue;const dx=x+.5-z.cx,dy=y+.5-z.cy,d=Math.hypot(dx,dy);if(d>r)continue;const lat=Math.abs(dx*vy-dy*vx),q=d+lat*2.2;if(q<md){md=q;m={x,y};}}
 if(!m)return false;s.ter[m.y*N+m.x]=T.TIERRA;s.esc.cegado++;s.ev.push({t:'terreno',x:m.x,y:m.y});return true;}
/* hay paso si alguna fila de casillas cegadas une la orilla de fuera con el pie del muro */
function paso(s){const N=s.N,q=[],v=new Set();for(let y=26;y<60;y++)for(let x=28;x<62;x++){const d=dist(x+.5,y+.5,C.x,C.y);if(foso(x,y)&&s.ter[y*N+x]===T.TIERRA&&d>F1-1.3)q.push([x,y]);}
 while(q.length){const[x,y]=q.pop(),k=y*N+x;if(v.has(k))continue;v.add(k);if(dist(x+.5,y+.5,C.x,C.y)<F0+.75)return{x:x+.5,y:y+.5};for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(foso(x+a,y+b)&&s.ter[(y+b)*N+x+a]===T.TIERRA)q.push([x+a,y+b]);}return null;}
function abate(s,x,y,n){const L=s.eds.filter(e=>e.p===1&&(e.s.muro||e.slot==='torre')&&e.hp>0).sort((a,b)=>dist(a.cx,a.cy,x,y)-dist(b.cx,b.cy,x,y)).slice(0,n);for(const e of L)s.mata(e,0);if(L.length&&L.every(e=>e.slot==='torre'))s.jug[0].est.brechas++;}
function mina(s){const e=s.esc,p=paso(s)||EN(12.5);for(let l=-1;l<=1;l++){const z=EN(F1+.6,l);for(let i=0;i<4;i++)ciega(s,{cx:z.x,cy:z.y,x:z.x|0,y:z.y|0});}const w=paso(s)||EN(11);abate(s,w.x,w.y,3);ani(s,-9);e.minada=cal(s);if(!e.paso&&paso(s))e.paso=cal(s);not(s,'mina',e.yo===0,'derrumbe');}
function toma(s,modo){const e=s.esc;if(!V2.toma(s,modo==='asalto'?'alcazar':modo,modo==='asalto'?4:15))return;e.modo=modo;if(e.yo===0){V2.pendones(s,1,'castilla');if(modo==='asalto'){V2.rinde(s,1);hec(s,'asalto');V2.fama(s,16);return;}}
 // los vencidos salen hacia Nules con lo que pueden cargar
 if(modo==='pacto'||modo==='mes'||modo==='nules'){const L=s.uds.filter(u=>u.p===1&&u.hp>0&&!u.s.mar&&u.slot!=='asedio');for(const u of L)u.paz=1;refuerzo(s,1,'aldeano',Math.max(4,20-L.length),45,49,{paz:1,nom:'Vecina de Burriana'});s.orden(1,s.uds.filter(u=>u.p===1&&u.paz&&u.hp>0).map(u=>u.id),{t:'mover',x:55,y:67},false,true);}}
const remata=s=>{const e=s.esc;if(e.yo===0)s.acaba(0,e.hechos.derriba?'arrasada':e.modo);else s.acaba(1,e.libre||e.modo);};
function calma(s,n){s.esc.dormido=s.t+n;}
/* las dos galeras: van a la playa, dejan comida y se marchan a por más */
function galeras(s){s.esc.gal=[0,1].map(i=>{const u=s.unidad(0,'nave',76+i*2,18+i*4);Object.assign(u,{ali:1,nom:'Galera de Tarragona',nota:'Trae grano y harina. No obedece tus órdenes: va y viene por su cuenta.',ida:1,bodega:[]});return u.id;});s.esc.tGal=cal(s)+2;}
/* ---------- decisiones ---------- */
const DLG={
 mieses:{yo:0,si:s=>cal(s)>3,op:[op(el('mieses','talar',s=>{viv(s,-15);hec(s,'tala');gesto(s,1);})),op(el('mieses','segar',s=>{viv(s,-6);s.jug[0].res.alimento+=250;}))]},
 segadores:{yo:0,esp:75,si:s=>s.esc.elec.mieses==='segar'||cal(s)>34,op:[op(el('segadores','soltar',s=>{hec(s,'seg_suelta');gesto(s,-1);})),op(el('segadores','trabajar',s=>{hec(s,'seg_trabaja');refuerzo(s,0,'aldeano',4,56,30);tes(s,-1);})),op(el('segadores','preguntar',s=>{hec(s,'seg_pega');gesto(s,2);viv(s,-5);for(const v of s.villas)v.tRec=(v.tRec||0)+60;}))]},
 acemilas:{yo:0,hasta:s=>cal(s)>190,si:s=>cal(s)>78,op:[op(el('acemilas','nada',s=>{tes(s,-3);s.jug[0].res.alimento=Math.max(0,s.jug[0].res.alimento-60);})),op(el('acemilas','tras',s=>{tes(s,3);const q=EN(16.5,9);s.orden(0,s.uds.filter(u=>u.p===0&&u.slot==='ligera'&&u.hp>0).map(u=>u.id),{t:'atacarmover',x:q.x,y:q.y});refuerzo(s,1,'ligera',4,48,28,0,{t:'atacarmover',x:q.x,y:q.y});}))]},
 nicoloso:{yo:0,si:s=>cal(s)>95,op:[op(el('nicoloso','si',s=>{s.esc.tCas=cal(s)+40;}),paga('madera',220)),op(el('nicoloso','no',s=>{refuerzo(s,0,'asedio',1,57,30);}))]},
 galeras:{yo:0,si:s=>cal(s)>165,op:[op(el('galeras','avalar',s=>{galeras(s);tes(s,5);}),paga('oro',200)),op(el('galeras','fuerza',s=>{galeras(s);s.esc.gal=s.esc.gal.slice(0,1);const u=s.uds.filter(u=>u.s.mar)[1];if(u)marcha(s,[u]);V2.fama(s,16);tes(s,-3);hec(s,'gal_fuerza');})),op(el('galeras','irse'))]},
 prisa:{yo:0,esp:50,si:s=>!!s.esc.tMontado&&!!bastida(s),op:[op(el('prisa','ya',s=>{tes(s,3);})),op(el('prisa','zarzos',s=>{for(const l of[-2.4,2.4,0])clava(s,EN(17,l));const b=bastida(s);if(b){b.hpMax+=500;b.hp+=500;}}),paga('madera',120))]},
 barones:{yo:0,si:s=>cal(s)>310||cal(s)>220&&s.esc.teson<42,op:[op(el('barones','seguir',s=>{tes(s,8);refuerzo(s,0,'lancero',6,60,30,NOM.gente);})),op(el('barones','plazo',s=>{tes(s,18);s.esc.corta=130;hec(s,'plazo_corto');})),op(el('barones','cobrar',s=>{s.acaba(1,'cobro');}))]},
 bernat:{yo:0,si:s=>!!s.esc.elec.barones&&!!vivo(s,s.esc.hb)&&cal(s)>380,op:[op(el('bernat','bernat',s=>{for(const l of[-3,0,3])clava(s,EN(15.4,l));const p=EN(16.6);s.orden(0,[s.esc.hb],{t:'atacarmover',x:p.x,y:p.y});s.esc.tAnt=cal(s)+42;})),op(el('bernat','turnos',s=>{const p=EN(17);for(const l of[-1.5,1.5])clava(s,EN(15.4,l));refuerzo(s,0,'lancero',4,55,28,0,{t:'atacarmover',x:p.x,y:p.y});s.esc.tAnt=cal(s)+42;}))]},
 herida:{yo:0,esp:30,si:s=>!!s.esc.herido&&cal(s)>s.esc.herido+2&&!!vivo(s,s.esc.hb),op:[op(el('herida','venda',s=>{hec(s,'venda');tes(s,12);const p=EN(18);s.orden(0,[s.esc.h0],{t:'mover',x:p.x,y:p.y});const b=vivo(s,s.esc.hb);if(b)b.hp=Math.min(b.hpMax,b.hp+90);})),op(el('herida','real',s=>{tes(s,-4);const b=vivo(s,s.esc.hb);if(b){b.hp=b.hpMax;s.orden(0,[b.id],{t:'mover',x:REAL.x,y:REAL.y+3});}}))]},
 minas:{yo:0,si:s=>cal(s)>470,op:[op(el('minas','si',s=>{s.esc.tMina=cal(s)+60;}),paga('madera',180)),op(el('minas','no'))]},
 pecho:{yo:0,esp:90,si:s=>cal(s)>330&&s.esc.teson<30&&!!vivo(s,s.esc.h0),op:[op(el('pecho','descubrir',s=>{hec(s,'pecho');tes(s,15);const h=vivo(s,s.esc.h0);h.hp=Math.max(60,h.hp*.55);})),op(el('pecho','cubierto',s=>{tes(s,3);}))]},
 habla:{yo:0,rep:1,esp:70,si:s=>cal(s)>430+(s.esc.fama-50)*1.2&&!s.esc.plazo&&V2.habla(s,s.esc.animo,44)&&!s.uds.some(u=>u.p===0&&u.hp>0&&u.slot!=='aldeano'&&dentro(u,-1)),op:[
  op(el('habla','tregua',s=>{gesto(s,-1);V2.pacta(s,170);})),op(el('habla','seguir',s=>{tes(s,2);V2.recados(s,100);})),op(el('habla','nada',s=>{gesto(s,2);s.esc.dura=1;s.esc.tNo=s.t+150;}))]},
 trigo:{yo:0,tr:1,esp:40,si:s=>V2.enmercado(s),op:[
  op(el('trigo','creer',s=>{gesto(s,-1);})),op(el('trigo','mirar',s=>{ani(s,-3);tes(s,2);hec(s,'trigo');})),op(el('trigo','quemar',s=>{hec(s,'tregua_rota');gesto(s,3);viv(s,-30);V2.rompe(s,'rota');}))]},
 pacto:{yo:0,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[
  op(el('pacto','cuatro',s=>{hec(s,'cuatro');toma(s,'pacto');})),
  op(el('pacto','mes',s=>{hec(s,'mes');gesto(s,-2);V2.rompe(s,'plazo');s.esc.plazo=cal(s)+95;s.esc.tSoc=cal(s)+30;})),
  op(el('pacto','duras',s=>{if(s.esc.animo<=V2.tope(s,16)){hec(s,'sincond');V2.fama(s,16);s.jug[0].res.oro+=300;toma(s,'mes');s.esc.modo='pacto';}else{gesto(s,2);s.esc.dura=1;V2.rompe(s,'niega');}}))]},
 escolta:{yo:0,fin:1,si:s=>s.esc.modo!=='asalto',op:[op(el('escolta','jurar',s=>{hec(s,'escolta');gesto(s,-1);})),op(el('escolta','robar',s=>{hec(s,'robo');gesto(s,3);s.jug[0].res.oro+=400;}))]},
 guarnicion:{yo:0,fin:1,si:()=>true,op:[op(el('guarnicion','quedarse',s=>{hec(s,'queda');})),op(el('guarnicion','derribar',s=>{hec(s,'derriba');gesto(s,1);}))]},
 // --- el alcaide ---
 mieses1:{yo:1,si:s=>cal(s)>3,op:[op(el('mieses1','segar',s=>{viv(s,14);})),op(el('mieses1','quemar',s=>{tes(s,-9);viv(s,-5);})),op(el('mieses1','acoger',s=>{hec(s,'acoge');viv(s,-12);refuerzo(s,1,'lancero',7,41,45,NOM.alq);}))]},
 bocas1:{yo:1,esp:100,si:s=>s.esc.elec.mieses1==='acoger'?cal(s)>60:cal(s)>75,op:[op(el('bocas1','igual',s=>{hec(s,'igual');viv(s,-5);ani(s,4);})),op(el('bocas1','villa',s=>{hec(s,'primero');viv(s,5);ani(s,-5);})),op(el('bocas1','fuera',s=>{hec(s,'bocas');viv(s,12);V2.fama(s,16);ani(s,-7);refuerzo(s,1,'aldeano',7,45,50,{paz:1,va:1,nom:'Familia de la Plana'},{t:'mover',x:55,y:67});}))]},
 carta:{yo:1,si:s=>cal(s)>120,op:[op(el('carta','pedir',s=>{ani(s,8);s.esc.pidio=1;}),paga('oro',120)),op(el('carta','no',s=>{refuerzo(s,1,'tirador',4,46,36);}))]},
 acemilas1:{yo:1,hasta:s=>cal(s)>260,si:s=>cal(s)>190,op:[op(el('acemilas','salir',s=>{viv(s,10);tes(s,-4);quita(s,1,'ligera',1);})),op(el('acemilas','no',s=>{ani(s,-2);}))]},
 castillo1:{yo:1,esp:60,si:s=>!!s.esc.tMontado&&!!bastida(s),op:[op(el('castillo','algarrada',s=>{refuerzo(s,1,'asedio',2,48,37,{nom:'Algarrada',nota:'Máquina ligera de los defensores.'});}),paga('madera',160)),op(el('castillo','fuego',s=>{const b=bastida(s);if(b){b.hp=Math.max(200,b.hp-520);}quita(s,1,'lancero',3);quita(s,1,'ligera',1);})),op(el('castillo','esperar',s=>{ani(s,3);}))]},
 dinero1:{yo:1,hasta:s=>cal(s)>420,si:s=>cal(s)>290,op:[op(el('dinero','pagar',s=>{tes(s,-13);calma(s,50);}),paga('oro',250)),op(el('dinero','no',s=>{ani(s,5);}))]},
 antorchas1:{yo:1,si:s=>cal(s)>355&&zarzos(s).length>1,op:[op(el('antorchas','salir',s=>{const L=zarzos(s).sort((a,b)=>dist(a.cx,a.cy,C.x,C.y)-dist(b.cx,b.cy,C.x,C.y)).slice(0,4);for(const z of L)s.mata(z,1);const b=vivo(s,s.esc.hb);if(b)b.hp=Math.max(40,b.hp*.5);tes(s,-6);quita(s,1,'lancero',3);s.esc.sinZ=cal(s)+55;})),op(el('antorchas','no',s=>{ani(s,-3);}))]},
 silencio:{yo:1,si:s=>!!s.esc.pidio&&cal(s)>420,op:[op(el('silencio','verdad',s=>{ani(s,-7);hec(s,'verdad');})),op(el('silencio','mentir',s=>{ani(s,6);hec(s,'mentira');s.esc.mentira=cal(s)+100;}))]},
 contramina1:{yo:1,si:s=>cal(s)>460,op:[op(el('contramina','si',s=>{s.esc.contra=1;tes(s,-3);}),paga('madera',150)),op(el('contramina','no',s=>{s.esc.tMina=cal(s)+55;}))]},
 habla1:{yo:1,rep:1,esp:80,si:s=>(cal(s)>JUL-60+(s.esc.fama-50)||cal(s)>260&&s.esc.animo<34)&&V2.habla(s,0,50),op:[
  op(el('habla1','tregua',s=>{gesto(s,-1);V2.pacta(s,170);})),op(el('habla1','muralla',s=>{V2.recados(s,100);})),op(el('habla1','no',s=>{gesto(s,1);s.esc.tNo=s.t+190;}))]},
 trigo1:{yo:1,tr:1,esp:40,si:s=>V2.enmercado(s),op:[
  op(el('trigo1','ensenar',s=>{hec(s,'ensena');tes(s,-6);ani(s,-2);})),op(el('trigo1','callar',s=>{ani(s,1);})),op(el('trigo1','salir',s=>{hec(s,'tregua_rota');gesto(s,3);for(const z of zarzos(s).slice(0,4))s.mata(z,1);for(const u of s.uds.filter(u=>u.p===0&&u.slot==='asedio'&&u.hp>0).slice(0,2))s.mata(u,1);s.esc.sinZ=cal(s)+30;V2.rompe(s,'rota');}))]},
 pacto1:{yo:1,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[
  op(el('pacto1','mes',s=>{if(s.esc.teson<=toleran(s,34))toma(s,'mes1');else{ani(s,-3);V2.rompe(s,'niega');}})),
  op(el('pacto1','quince',s=>{if(s.esc.teson<=toleran(s,48))toma(s,'quince1');else{ani(s,-3);V2.rompe(s,'niega');}})),
  op(el('pacto1','cuatro',s=>{if(honra(s))toma(s,'nules');else s.acaba(0,'temprana');})),
  op(el('pacto1','seguir',s=>{gesto(s,1);V2.rompe(s,'sigue');}))]},
 libre1:{yo:1,fin:1,si:s=>!!s.esc.libre,op:[op(el('libre1','a',s=>{hec(s,'lib_a');gesto(s,-1);})),op(el('libre1','b',s=>{hec(s,'lib_b');gesto(s,1);})),op(el('libre1','c',s=>{hec(s,'lib_c');}))]},
 cargar1:{yo:1,fin:1,si:s=>!s.esc.libre,op:[op(el('cargar1','pan',s=>{hec(s,'c_pan');})),op(el('cargar1','viejos',s=>{hec(s,'c_viejos');})),op(el('cargar1','libros',s=>{hec(s,'c_libros');}))]},
 ultimo1:{yo:1,fin:1,si:s=>!s.esc.libre,op:[op(el('ultimo1','valencia',s=>{hec(s,'a_valencia');})),op(el('ultimo1','gente',s=>{hec(s,'con_gente');}))]}
};
const marcha=(s,L)=>{for(const u of L){u.hp=0;s.ents.delete(u.id);}if(L.length){s.uds=s.uds.filter(u=>!L.includes(u));s.sucio=true;}return L.length;};
/* ---------- cada segundo ---------- */
function historia(s){const e=s.esc,yo=e.yo,t=cal(s),q=s.jug[1-yo].mult;
 for(const p of[0,1]){const n=s.jug[p].est.perdidas-e.perd[p];e.perd[p]+=n;if(n>0){e.caen=e.caen||[-99,-99];e.caen[p]=s.t;}if(n)p?ani(s,-(yo?.2:.24)*n):tes(s,-(yo?.085:.15)*n);}
 // zarzos: con gente al lado, van cegando el foso
 for(const z of zarzos(s)){if(dist(z.cx,z.cy,C.x,C.y)>F1+4||!s.cerca(z.cx,z.cy,4).some(u=>u.p===0))continue;z.fag=(z.fag||0)+1;if(z.fag>=(yo?(q<1?34:q>1?22:27):21)){z.fag=0;if(!(e.dormido>s.t)&&ciega(s,z)&&!e.paso&&paso(s)){e.paso=t;not(s,'foso',yo===0,'cuerno');}}}
 // el castillo de madera
 if(e.tCas&&t>=e.tCas){e.tCas=0;const l=s.libreCerca(63,33),u=s.unidad(0,'bastida',l.x+.5,l.y+.5);u.act='pos';u.nota='Tiene dos pisos, con ballesteros arriba. Si llega al muro, la tropa puede entrar.';e.tMontado=t;refuerzo(s,0,'lancero',yo?8*Math.max(.8,q):8,62,34,NOM.gente,{t:'proteger',id:u.id});not(s,'castillo',yo===0,'cuerno');}
 const b=bastida(s);if(e.tMontado&&!b&&!e.xCas){e.xCas=1;tes(s,e.arrimo?0:-8);if(!e.arrimo)ani(s,5);not(s,'castillo_cae',yo===1);}
 if(b&&!e.arrimo){const m=s.eds.filter(k=>k.p===1&&(k.s.muro||k.slot==='torre')&&k.hp>0).some(k=>s.distRect(b.x,b.y,k)<1.7);if(m){e.arrimo=t;abate(s,b.x,b.y,3);ani(s,-9);tes(s,8);not(s,'arrima',yo===0,'derrumbe');}}
 // galeras
 if(e.gal.length&&t>=e.tGal)for(const i of e.gal){const u=vivo(s,i);if(!u||u.o)continue;if(u.varada&&!u.dejo){u.dejo=t+7;s.jug[0].res.alimento+=95;e.naves++;tes(s,1);s.ev.push({t:'desembarca',p:0,x:u.x,y:u.y});}
  else if(u.dejo&&t>u.dejo){u.dejo=0;u.ida=0;s.navega(u,80,14+e.gal.indexOf(i)*7);}else if(!u.ida&&!u.varada){u.esp=(u.esp||0)+1;if(u.esp>26){u.esp=0;u.ida=1;}}else if(u.ida&&!u.varada){const y=PLAYA.y+(e.gal.indexOf(i)?4:-1);let x=s.N-2;while(x>40&&s.ter[y*s.N+x]===T.AGUA)x--;s.navega(u,x,y);}}
 if(yo===0){
  // comer cuesta: la hueste gasta según su tamaño
  const r=s.jug[0].res;r.alimento=Math.max(0,r.alimento-.034*s.jug[0].pob);if(r.alimento<30){tes(s,-.1);if(!e.hambre){e.hambre=1;not(s,'hambre',false);}}else if(r.alimento>150)e.hambre=0;
  if(e.tAnt&&t>=e.tAnt){e.tAnt=0;e.tAntN=t;const z=zarzos(s).sort((a,b)=>dist(a.cx,a.cy,C.x,C.y)-dist(b.cx,b.cy,C.x,C.y))[0],o=z?{t:'atacar',id:z.id}:{t:'atacarmover',...EN(16)};refuerzo(s,1,'lancero',7*q,46,28,{ant:1},o);refuerzo(s,1,'tirador',4*q,47,30,{ant:1},{t:'atacarmover',...EN(15)});e.noche=s.t+45;not(s,'antorchas',false,'tambor');}
  if(e.tAntN&&t>e.tAntN+9&&!e.herido){e.herido=t;const h=vivo(s,e.hb);if(h){h.hp=Math.max(70,h.hp*.55);not(s,'herido',false);}else e.vistos.push('herida');}
  if(e.tMina&&t>=e.tMina){e.tMina=0;mina(s);}
  if(e.tSoc&&t>=e.tSoc){e.tSoc=0;const o={t:'atacarmover',x:REAL.x,y:REAL.y+4};refuerzo(s,1,'ligera',7*q,69,79,NOM.soc,o);refuerzo(s,1,'lancero',11*q,68,76,NOM.soc,o);refuerzo(s,1,'tirador',6*q,71,76,NOM.soc,o);refuerzo(s,1,'pesada',4*q,66,79,NOM.soc,o);e.soc0=s.uds.filter(u=>u.soc).length;not(s,'socorro',false,'tambor');}
  if(e.plazo){const v=s.uds.filter(u=>u.soc&&u.hp>0);if(e.soc0&&v.length<=e.soc0*.25||t>=e.plazo){marcha(s,v);toma(s,'mes');return;}}
  // llegan más hombres mientras dure el cerco
  const o=Math.floor(t/100);if(o>(e.ola||0)&&t<760){e.ola=o;const g=['lancero','tirador','pesada'][o%3];refuerzo(s,0,g,(g==='pesada'?3:5)+(q<.8?2:0),REAL.x-3,REAL.y+6,g==='lancero'?NOM.gente:0);r.madera+=50;r.oro+=40;}
 }else{
  if(!e.tCas&&!e.tMontado&&t>148)e.tCas=t+1;
  // la hueste clava sus zarzos cada vez más cerca del foso
  if(t>40&&t>(e.sigZ||0)&&!(e.dormido>s.t)&&!(e.sinZ>t)){e.sigZ=t+(q<1?31:q>1?17:26);const P=[[17.8,-2],[17.8,2],[15.2,0],[15.2,-2.6],[15.2,2.6]].map(a=>EN(...a)),Z=zarzos(s),p=P.find(p=>!Z.some(z=>dist(z.cx,z.cy,p.x,p.y)<1.9));if(p&&!s.cerca(p.x,p.y,4).some(u=>u.p===1)&&s.cerca(p.x,p.y,9).filter(u=>u.p===0).length>3)clava(s,p,1);}
  const o=Math.floor(t/75);if(o>(e.ola||0)&&!(e.dormido>s.t)&&t<800&&tropas(s,0).length<(q<1?38:58)){e.ola=o;const w=(q<1?.76:q>1?q:.95)*(t>330?(q<1?1.3:1.5):1)*(e.elec.mieses1==='quemar'?.85:1);refuerzo(s,0,'lancero',3.5*w,REAL.x-4,REAL.y+5,NOM.gente);refuerzo(s,0,'tirador',2.6*w,REAL.x+1,REAL.y+6);refuerzo(s,0,o%2?'pesada':'elite',2.4*w,REAL.x+4,REAL.y+7,o%2?0:NOM.temple);if(t>150&&o%3===0)refuerzo(s,0,'asedio',1,REAL.x-2,REAL.y+7);}
  if(e.tMina&&t>=e.tMina){e.tMina=0;mina(s);}
  if(e.mentira&&t>e.mentira){e.mentira=0;ani(s,-17);not(s,'mentira',false);}
  const r=vivo(s,e.h0);if(r&&r.hp<r.hpMax*.4){marcha(s,[r]);e.h0=0;e.reyV=t+70;tes(s,-10);not(s,'huye',true);}else if(e.reyV&&t>e.reyV){e.reyV=0;const l=s.libreCerca(REAL.x|0,REAL.y+3|0);e.h0=jefe(s,0,'pesada','Jaume I',l.x+.5,l.y+.5,520,'Rey de Aragón, veinticinco años.');}else if(r&&s.t-r.golpe>10&&dist(r.x,r.y,REAL.x,REAL.y)<8)r.hp=Math.min(r.hpMax,r.hp+6);
  for(const u of s.uds)if(u.p===0&&u.s.clase==='asedio'){if(e.dormido>s.t){u.act='no';if(u.o&&u.o.t==='atacar'){u.o=null;u.obj=null;u.ruta=null;}}else if(u.act==='no'){if(u.slot==='bastida')u.act='pos';else delete u.act;}}
  if(t>=JUL&&!e.jul){e.jul=1;delete e.elec.pacto;not(s,'julio',true);}
 }
 {const h=vivo(s,e['h'+yo]),K=yo?vivo(s,(s.eds.find(b=>b.p===1&&b.slot==='alcazar')||{}).id):vivo(s,e.campo0);if(h&&K&&dist(h.x,h.y,K.cx,K.cy)<6)h.hp=Math.min(h.hpMax,h.hp+6);}
 if(e.hb&&!vivo(s,e.hb)){e.hb=0;tes(s,-9);not(s,'muere_b',yo===1);}
 // la villa: víveres, recuas y ánimo
 const hu=s.eds.filter(b=>b.p===1&&b.slot==='huerta'&&b.hp>0&&b.obra>=1).length;viv(s,-((yo?.262:.3)-Math.min(6,hu)*.013));
 for(const v of villasDe(s,1)){v.tRec=(v.tRec||0)-1;if(v.tRec<=0){v.tRec=96;if(s.t-Math.max(...v.enojo)<8){v.tRec=12;continue;}const l=s.libreCerca(v.cx+3|0,v.cy-3|0);if(l){const u=s.unidad(1,'aldeano',l.x+.5,l.y+.5);u.recua=yo?6:5;}}}
 for(const u of s.uds.filter(u=>u.va&&u.hp>0&&dist(u.x,u.y,55,67)<4))marcha(s,[u]);
 for(const u of s.uds)if(u.recua&&u.hp>0){if(dentro(u,-1)){marcha(s,[u]);viv(s,u.recua);e.recuas++;ani(s,.6);s.ev.push({t:'recua',p:1,ok:true});}else if(!u.o)s.asigna(u,{t:'mover',...(u.y>58?{x:45,y:49.8}:u.x<32?{x:36.4,y:43}:{x:45,y:35.6})});}
 let d=0;if(e.viveres<50)d-=(50-e.viveres)/50*.13;else if(e.viveres>70&&e.animo<84)d+=.02;if(s.uds.some(u=>u.p===0&&dentro(u,-1)))d-=.12;ani(s,d);
 let k=yo?.04:.05;if(t>JUL)k+=.02;tes(s,-k*(yo?1:Math.pow(q,1.5)));
 const nv=villasDe(s,1).length;if(nv<e.vil){tes(s,5);ani(s,-5);}e.vil=nv;
 if(!e.brecha&&s.jug[0].est.brechas>0){e.brecha=t;tes(s,5);ani(s,-7);if(!(t-(e.minada||-9)<3)&&!(t-(e.arrimo||-9)<3))not(s,'brecha',yo===0);}
 // finales
 const cast=s.eds.some(b=>b.p===1&&b.slot==='alcazar'&&b.hp>0),fin=DUR-(e.corta||0);
 if(yo===0){
  if(!vivo(s,e.h0)){s.acaba(1,'rey');return;}
  if(!cast){not(s,'toma',true,'cuerno');toma(s,'asalto');return;}
  if(!e.plazo)V2.rendidos(s,e.animo);if(!vivo(s,e.h1)&&!e.xh1){e.xh1=1;ani(s,-18);not(s,'cae_alcaide',true);}
  if(!vivo(s,e.campo0)){s.acaba(1,'rota');return;}
  if(e.teson<=0&&!V2.parla(s)&&!e.dlg||t>fin&&!e.dlg&&!V2.parla(s)&&!e.plazo){s.acaba(1,'levanta');return;}
 }else{
  if(!vivo(s,e.h1)&&!e.xh1){e.xh1=1;ani(s,-26);not(s,'cae_alcaide',false);}
  if(!cast){s.acaba(0,'asalto1');return;}if(!vivo(s,e.campo0)){V2.libre(s,'real_caido',74,8);return;}
  if(V2.parla(s))return;if(e.teson<=0||t>DUR){V2.libre(s,'levanta1',74,8);return;}if(e.animo<=0){s.acaba(0,'puertas');return;}
 }
}
const OBJ={0:[
 {t:'Da de comer a la hueste: llega al 20 de junio con 60 de alimento o más',f:s=>(cal(s)>330||s.esc.toma!==undefined)&&s.jug[0].res.alimento>=60},
 {t:'Ciega el foso: levanta zarzos junto al agua y deja gente al lado',f:s=>!!s.esc.paso},
 {t:'Abre la muralla con el castillo de madera, las máquinas o una mina',f:s=>!!s.esc.brecha||s.esc.toma!==undefined},
 {p:1,t:'Consigue que Burriana se entregue, o toma su castillo',f:s=>s.esc.toma!==undefined}],
 1:[
 {t:'Destruye el castillo de madera antes de que toque el muro',f:s=>!!s.esc.xCas&&!s.esc.arrimo},
 {t:'Quema los zarzos que se acerquen al foso',f:s=>s.esc.elec.antorchas==='salir'||cal(s)>JUL&&!s.esc.paso},
 {t:'Guarda las huertas y las recuas de Onda, Nules y Borriol',f:s=>s.esc.recuas>=6},
 {p:1,t:'Resiste hasta el 15 de julio. Después, aguanta o pacta la salida',f:s=>s.esc.toma!==undefined||!!(s.fin&&s.fin.p===1)}]};
const fecha=s=>{const d=15+Math.min(cal(s),DUR)/JUL*61,M=[['mayo',31],['junio',30],['julio',31],['agosto',31]];let q=Math.floor(d),i=0;while(i<3&&q>M[i][1]){q-=M[i][1];i++;}return q+' de '+M[i][0]+' de 1233';};
const mmss=t=>RQ.mmss(t);
const LUG={0:'La hueste del rey',1:'Los de Burriana'};
function causas(s,p){const e=s.esc,o=[],t=cal(s);if(e.toma!==undefined)return[['La guerra ha terminado aquí',0]];if(e.tregua>s.t)o.push(['Hay tregua: nadie pelea',1]);
 if(p){const v=e.viveres;o.push(v>70?['Tienen pan de sobra',1]:v>50?['Tienen pan para unas semanas',0]:v>25?['El pan empieza a faltar',-1,'el pan']:v>6?['Queda muy poco pan',-2,'el pan']:['No queda pan',-3,'el hambre']);
  const n=villasDe(s,1).length;o.push(n>1?['Les llegan recuas de '+n+' villas',1]:n?['Solo les llegan recuas de una villa',0]:['No les llega ninguna recua',-1,'el aislamiento']);if(e.paso)o.push(['El foso está cegado',-1,'el foso cegado']);if(e.brecha)o.push(['Hay una brecha en la muralla',-1,'la brecha']);if(s.uds.some(u=>u.p===0&&!u.paz&&dentro(u,-1)))o.push(['Hay soldados del rey dentro',-2,'los soldados que hay dentro']);if(e.mentira)o.push(['Esperan un socorro que no existe',1]);}
 else{o.push([t>JUL?'Las villas quieren volver a segar':'Llevan semanas lejos de casa',-1,'el tiempo que llevan aquí']);if(e.yo===0&&s.jug[0].res.alimento<60)o.push(['Casi no hay comida en el campamento',-2,'la falta de comida']);if(e.gal.length)o.push(['Las galeras traen grano',1]);if(bastida(s)&&!e.arrimo)o.push(['El castillo de madera está en pie',1]);if(e.xCas&&!e.arrimo)o.push(['Perdieron el castillo de madera',-1]);if(e.corta)o.push(['Prometiste que sería corto',-1,'la promesa de que sería corto']);}
 if(V2.caidos(s,p))o.push(['Han perdido gente hace poco',-1,'los muertos de estos días']);return o;}
RQ.ESC.borriana={v2:1,barras:['teson','animo'],lugar:'Burriana',mapa,resuelve:V2.resuelve,honra,toleran,fecha,entero:true,corona:true,sinAlcazar:true,obras:[['zarzo'],[]],
 cubre:(s,u)=>u.slot!=='bastida'&&s.eds.some(z=>z.slot==='zarzo'&&z.hp>0&&z.obra>=1&&z.p===u.p&&dist(z.cx,z.cy,u.x,u.y)<3.3),
 rotulos:[[42,40.5,'BURYĀNA',1],[45,29,'Portal de Tortosa'],[31,40,"Portal d'Onda"],[48,55,'Portal de Valencia'],[REAL.x+1,REAL.y+9,'El real'],[69,17,'La playa',1],[34,20,'Río Millars'],[72,81,'Camino de Valencia'],[33,49,'LA PLANA',1]],
 nombres:{alcazar:{castilla:['Real de Jaume I','El campamento. Si cae, se acaba el cerco.'],andalus:['Castillo de Burriana','El último refugio de la villa. Si cae, cae todo.']},casa:{castilla:['Tienda','Aloja a parte de la hueste.'],andalus:['Casa','Aloja a familias de la villa.']}},
 figp:{castilla:{alcazar:'real',casa:'tienda'}},
 aviso0:{0:'Tus pobladores pueden levantar zarzos. Protegen de las flechas y, junto al foso, lo van cegando.',1:'La hueste de Jaume acaba de plantar el real entre la villa y el mar.'},
 DLG,OBJ,causas,alivio:(s,p)=>p===1&&s.esc.viveres<30,perdida:(s,p)=>p===1&&s.esc.viveres<14,
 cuenta:s=>s.esc.plazo?'acaba el plazo en '+mmss((s.esc.plazo-cal(s))/RIT):'',
 balance:s=>{const e=s.esc,o=[['Fecha',fecha(s)],['Los tuyos al final',Math.round(e.yo?e.animo:e.teson)+' de 100'],['Ellos al final',Math.round(e.yo?e.teson:e.animo)+' de 100'],['Castillo de madera',!e.tMontado?'No se construyó':e.arrimo?'Llegó al muro. En 1233 no lo consiguió':e.xCas?'Destruido por las máquinas, como en 1233':'No llegó al muro'],['Foso cegado',e.cegado+(e.cegado===1?' tramo':' tramos')]];
  if(e.yo===0){o.push(['Viajes de las galeras',e.naves]);o.push(['Bernat Guillem',e.hb?'Vivo, como en 1233':'Muerto. En 1233 salió herido']);}
  o.push(['Recuas que llegaron / cortadas',e.recuas+' / '+e.cortadas]);return o;},
 rival:(s,yo,n)=>yo===0?new IABurriana(s,1,n):new IAJaumeB(s,0,n),
 objetivo:(s,p,j,ej)=>{if(p!==0)return null;const v=villasDe(s,1)[0];if(v&&cal(s)<330)return v;return ej.length>14&&(s.esc.brecha||cal(s)>420)?s.eds.find(e=>e.p===1&&e.slot==='alcazar'):null;},
 prepara:(A,t,luego)=>{for(const f of[1,2])for(const k of['real','tienda','zarzo'])t.push(()=>A.edificio('castilla',k,f));for(let d=0;d<8;d++)for(const a of['quieto','andar'])for(const u of['nave','bastida'])luego.push(()=>A.unidad('castilla',u,a,d,0));}};
{const E=RQ.ESC.borriana;E.medidores=V2.medidores(E,LUG);E.tic=V2.reloj(E,{rit:RIT,pausa:165,historia,remata,raya:s=>s.esc.yo?[[REAL,13,{x:45,y:40}]]:[[C,F1+1,{x:58,y:29}]]});}
/* ================= Rivales ================= */
const ronda=(s,p,L,x,y,r)=>{const f=L.filter(u=>!u.o&&dist(u.x,u.y,x,y)>r);if(f.length)s.orden(p,f.map(u=>u.id),{t:'atacarmover',x,y},false,true);};
class IABurriana{ // la villa: tira al castillo y a los zarzos, repara el muro y hace salidas
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.72:nivel==='dificil'?1.4:1;if(!sim.esc.gu&&nivel!=='facil'){sim.esc.gu=1;const n=nivel==='dificil'?6:2;refuerzo(sim,1,'lancero',n,40,41);refuerzo(sim,1,'tirador',n,46,46);refuerzo(sim,1,'elite',n-1,48,46);}this.r=RQ.rngDe((sim.op.semilla||1)*41+p);this.sig=1;this.tSal=0;this.sal=[];this.finSal=0;}
 paso(){const s=this.s,e=s.esc;if(s.fin||s.t<this.sig||e.toma!==undefined)return;this.sig=s.t+2;const p=this.p,j=this.j,m=j.mult;for(const id of j.pend.slice())s.decidir(p,id,'capitulacion');
  const mis=s.uds.filter(u=>u.p===p&&u.hp>0),en=tropas(s,0),b=bastida(s);
  const f=(e.viveres>15?1:.35)*m*2;j.res.alimento+=f;j.res.madera+=.5*f;j.res.piedra+=.3*f;j.res.oro+=.45*f;
  const ald=mis.filter(u=>u.slot==='aldeano'&&!u.recua),maq=mis.filter(u=>u.slot==='asedio'),tr=mis.filter(u=>u.slot!=='aldeano'&&u.slot!=='asedio'&&!u.ant&&!u.soc&&u.id!==e.h1);
  for(const u of mis)if((u.ant||u.soc)&&!u.o){if(u.ant&&s.t>(e.tAntN||0)+50){delete u.ant;continue;}const v=en.slice().sort((a,c)=>dist(a.x,a.y,u.x,u.y)-dist(c.x,c.y,u.x,u.y))[0];if(v)s.orden(p,[u.id],{t:'atacarmover',x:v.x,y:v.y});}
  const cnt=k=>tr.filter(u=>u.slot===k).length,pide=(a,k,max)=>{const q=s.eds.find(q=>q.p===p&&q.slot===a&&q.obra>=1);if(q&&q.cola.length<1&&cnt(k)<max)s.producir(p,q.id,k);};
  if(tr.length<(m>1?38:31*m)){pide('cuartel',cnt('tirador')<cnt('lancero')?'tirador':'lancero',14);pide('caballeriza','ligera',5);}if(ald.length<6)pide('alcazar','aldeano',99);
  // algarradas: primero el castillo, después los zarzos y las máquinas
  const cer=o=>dist(o.cx||o.x,o.cy||o.y,C.x,C.y)<16.3,bl=b&&cer(b)?b:zarzos(s).filter(cer).sort((a,c)=>dist(a.cx,a.cy,C.x,C.y)-dist(c.cx,c.cy,C.x,C.y))[0]||en.find(u=>u.slot==='asedio'&&cer(u));
  for(const u of maq)if(bl){if(!u.o||u.o.t!=='atacar'||u.o.id!==bl.id&&bl===b){const X=bl.cx||bl.x,Y=bl.cy||bl.y,L=dist(X,Y,C.x,C.y),q={x:C.x+(X-C.x)/L*7.4,y:C.y+(Y-C.y)/L*7.4};if(s.distRect(u.x,u.y,bl)>u.s.alc){if(!u.o)s.orden(p,[u.id],{t:'mover',...q});}else s.orden(p,[u.id],{t:'atacar',id:bl.id});}}
  const intr=en.filter(u=>dentro(u,.4));
  if(!intr.length){const rota=s.eds.filter(q=>q.p===p&&dentro({x:q.cx,y:q.cy},2)&&(q.obra<1||q.hp<q.hpMax*.7)&&!en.some(u=>dist(u.x,u.y,q.cx,q.cy)<6));for(const u of ald)if(!u.o||u.o.t==='recolectar'){const q=rota.shift();if(q)s.orden(p,[u.id],{t:'construir',id:q.id});else if(!u.o){const h=s.eds.find(q=>q.p===p&&q.slot==='huerta'&&q.gente<2);if(h&&!en.some(v=>dist(v.x,v.y,h.cx,h.cy)<9))s.orden(p,[u.id],{t:'recolectar',id:h.id});}}
   if(s.tick%240<40)for(const[k,x,y]of e.muro)if(!s.ocup[y*s.N+x]&&!en.some(u=>dist(u.x,u.y,x,y)<8))s.construir(p,k,x,y,null);}
  if(!tr.length)return;if(intr.length){const o=intr[0];s.orden(p,tr.filter(u=>!u.obj&&!(u.o&&u.o.t==='atacar')).map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y});return;}
  const vive=this.sal.map(i=>s.ents.get(i)).filter(Boolean);
  if(vive.length){if(s.t>this.finSal||vive.length<3){s.orden(p,vive.map(u=>u.id),{t:'mover',x:44,y:41});this.sal=[];this.tSal=s.t+88/m+this.r()*50;}return;}
  const lej=tr.filter(u=>!u.o&&!dentro(u,.4));if(lej.length)s.orden(p,lej.map(u=>u.id),{t:'mover',x:45,y:41});
  // arqueros junto al tramo amenazado
  const am=bl||en.find(u=>dist(u.x,u.y,C.x,C.y)<17);if(am){const X=am.cx||am.x,Y=am.cy||am.y,L=dist(X,Y,C.x,C.y),q={x:C.x+(X-C.x)/L*8,y:C.y+(Y-C.y)/L*8};const a=tr.filter(u=>u.slot==='tirador'&&!u.o&&dist(u.x,u.y,q.x,q.y)>3.5);if(a.length)s.orden(p,a.map(u=>u.id),{t:'mover',...q});}
  if(e.plazo||cal(s)<75||s.t<this.tSal||tr.length<13)return;
  const z=zarzos(s).filter(z=>dist(z.cx,z.cy,C.x,C.y)<17.5)[0],h=s.eds.find(q=>q.p===p&&q.slot==='huerta'&&s.t-q.golpe<6),o=b&&dist(b.x,b.y,C.x,C.y)<18?b:h||z;if(!o)return;const X=o.cx||o.x,Y=o.cy||o.y;
  if(s.cerca(X,Y,6).filter(u=>u.p!==p).length>tr.length*.36)return;const g=tr.filter(u=>u.slot!=='tirador').slice(0,10);if(g.length<6)return;this.sal=g.map(u=>u.id);this.finSal=s.t+42;s.orden(p,this.sal,o===h?{t:'atacarmover',x:X,y:Y}:{t:'atacar',id:o.id});}
}
IABurriana.prototype.clase='IABurriana';RQ.IABurriana=IABurriana;RQ.V2.sordo(IABurriana);
class IAJaumeB{ // Jaume: zarzos, castillo, máquinas y asaltos por donde el foso esté cegado
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.72:nivel==='dificil'?1.28:1;this.r=RQ.rngDe((sim.op.semilla||1)*43+p);this.sig=1;this.tSal=0;this.sal=[];this.ejer=[];this.finSal=0;}
 paso(){const s=this.s;if(s.fin||s.t<this.sig)return;this.sig=s.t+2;const p=this.p,e=s.esc,m=this.j.mult;for(const id of this.j.pend.slice())s.decidir(p,id,'capitulacion');
  const L=tropas(s,p),en=tropas(s,1);if(!L.length)return;const h=vivo(s,e.h0),hb=vivo(s,e.hb),b=bastida(s);if(h&&!h.o&&dist(h.x,h.y,REAL.x,REAL.y)>5)s.orden(p,[h.id],{t:'mover',x:REAL.x,y:REAL.y+2});
  const G=L.filter(u=>u.id!==e.h0&&u.slot!=='bastida'),cerca=en.filter(u=>dist(u.x,u.y,REAL.x,REAL.y)<11);
  if(e.dormido>s.t){const f=G.filter(u=>dist(u.x,u.y,REAL.x,REAL.y+4)>8&&!(u.o&&u.o.t==='mover')&&!en.some(v=>!dentro(v,2)&&dist(u.x,u.y,v.x,v.y)<4));if(f.length)s.orden(p,f.map(u=>u.id),{t:'mover',x:REAL.x,y:REAL.y+5},false,true);if(b&&(!b.o||b.o.t!=='mover')&&dist(b.x,b.y,C.x,C.y)<19)s.orden(p,[b.id],{t:'mover',...EN(20)},false,true);this.sal=[];this.tSal=Math.max(this.tSal,e.dormido);return;}
  if(cerca.length){const o=cerca[0];s.orden(p,G.filter(u=>!u.obj&&dist(u.x,u.y,REAL.x,REAL.y)<20&&u.slot!=='asedio').map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y},false,true);return;}
  const w=e.paso?paso(s):null;
  // el castillo y los que tiran de él
  if(b&&!e.arrimo){const lista=cal(s)-e.tMontado>30,ti=G.filter(u=>u.slot==='lancero'&&u.o&&u.o.t==='proteger').length;if(ti<8){const v=G.filter(u=>u.slot==='lancero'&&!(u.o&&u.o.t==='proteger')).sort((a,c)=>dist(a.x,a.y,b.x,b.y)-dist(c.x,c.y,b.x,b.y)).slice(0,8-ti);if(v.length)s.orden(p,v.map(u=>u.id),{t:'proteger',id:b.id},false,true);}
   if(lista&&(!b.o||b.o.t==='atacar')){const d=w?{x:C.x+(w.x-C.x)*.86,y:C.y+(w.y-C.y)*.86}:EN(20);if(dist(b.x,b.y,d.x,d.y)>1)s.orden(p,[b.id],{t:'mover',...d},false,true);}}
  // máquinas contra el tramo del muro que mira al real
  const pt=w||EN(10),mu=s.eds.filter(k=>k.p===1&&k.hp>0&&(k.s.muro||k.slot==='torre')&&k.slot!=='puerta').sort((a,c)=>dist(a.cx,a.cy,pt.x,pt.y)-dist(c.cx,c.cy,pt.x,pt.y))[0];
  for(const u of G)if(u.slot==='asedio'&&!u.o&&cal(s)>55){const k=mu&&dist(mu.cx,mu.cy,pt.x,pt.y)<5?mu:s.eds.find(k=>k.p===1&&k.slot==='alcazar');if(k)s.orden(p,[u.id],{t:'atacar',id:k.id},false,true);}
  const vive=this.sal.map(i=>s.ents.get(i)).filter(Boolean),inf=G.filter(u=>u.slot!=='asedio'&&!(u.o&&u.o.t==='proteger'));
  if(vive.length){if(vive.length<5||s.t>this.tSal+75){s.orden(p,vive.map(u=>u.id),{t:'mover',x:REAL.x-3,y:REAL.y+7},false,true);this.sal=[];this.tSal=s.t+64/m;}else if(this.meta)ronda(s,p,vive,47,41,3);return;}
  // guardia de los zarzos
  const gz=cal(s)>40?EN(18.4):{x:REAL.x-3,y:REAL.y+6};ronda(s,p,inf,gz.x,gz.y,4.5);if(hb&&!hb.o&&cal(s)>300&&dist(hb.x,hb.y,EN(16.8).x,EN(16.8).y)>3)s.orden(p,[hb.id],{t:'atacarmover',...EN(16.8)},false,true);
  if(cal(s)<70||s.t<this.tSal||inf.length<13*Math.min(1,m+.1))return;const roto=w&&!s.eds.some(k=>k.p===1&&k.hp>0&&(k.s.muro||k.slot==='torre')&&dist(k.cx,k.cy,C.x+(w.x-C.x)*.8,C.y+(w.y-C.y)*.8)<1.1);
  if(roto&&inf.length>=23*Math.min(1,m+.08)||cal(s)>400&&inf.length>26&&this.r()<.3){const n=inf.slice(0,Math.ceil(inf.length*(m<1?.55:.72)));this.sal=n.map(u=>u.id);this.tSal=s.t;this.meta=1;s.orden(p,this.sal,{t:'atacarmover',x:47,y:41},false,true);}
  else{const v=villasDe(s,1).slice(0,2)[this.r()<.5?0:1],q=s.eds.filter(k=>k.p===1&&k.slot==='huerta'&&k.hp>0)[0],o=v&&this.r()<.4?v:q,g=inf.filter(u=>u.s.clase==='caballeria').slice(0,8);if(o&&g.length>4){this.sal=g.map(u=>u.id);this.tSal=s.t;this.meta=0;s.orden(p,this.sal,{t:'atacar',id:o.id},false,true);}}}
}
IAJaumeB.prototype.clase='IAJaumeB';RQ.IAJaumeB=IAJaumeB;RQ.V2.sordo(IAJaumeB);
})();
