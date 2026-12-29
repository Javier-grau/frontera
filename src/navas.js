(function(){
const RQ=globalThis.RQ,V2=RQ.V2,cal=V2.cal,hec=V2.hec,gesto=V2.gesto,D=RQ.DATA,T=RQ.T;
/* ================= Capítulo 5: Las Navas de Tolosa, 1212 =================
 p0 = Alfonso VIII y sus aliados, p1 = el califa al-Nasir. El mapa junta tres semanas de campaña:
 el real del norte, la sierra (muro de riscos con un paso guardado y otro escondido), la Mesa del Rey y el palenque.
 Cadena de causas: pactar en Calatrava hace que se vayan los ultramontanos, y que el califa ejecute a su alcaide
 hace que los andalusíes abandonen la batalla. Medidores: linea (almohades), hueste (cruzados), conc (concordia). */
const T_B=500,LIMITE=640,NOCHE=540,RIT=.6;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const REAL={x:16,y:15},MESA={x:19,y:48},LOMA={x:39,y:51},PAL={x:52,y:55},LOSA={x:27,y:25},OESTE={x:9,y:43},JAEN={x:67,y:67},SIERRA=52;
const VILLAS=[{id:'calatrava',x:36,y:5,p:1,estilo:2},{id:'malagon',x:5,y:28,p:0,estilo:0},{id:'baeza',x:64,y:41,p:1,estilo:2},{id:'ubeda',x:65,y:55,p:1,estilo:2}];
Object.assign(RQ.LUGARES,{malagon:{id:'malagon',nombre:'Malagón',nombreAndalusi:'',nota:'Castillo del camino de Toledo. Los cruzados llegados de Francia mataron a casi toda su guarnición.'},
 ubeda:{id:'ubeda',nombre:'Úbeda',nombreAndalusi:'Ubbaḏat al-ʿArab',nota:'Ciudad grande de la cora de Jaén. Allí se refugiaron los de Baeza después de la batalla.'}});
const jun=(...L)=>Object.assign({},...L);
const NOM={ultra:{nom:'Cruzado ultramontano',nota:'Llegado del otro lado de los Pirineos. No conoce los pactos de la frontera.',ultra:1},navarro:{nom:'Caballero navarro',nota:'Uno de los doscientos que trajo Sancho VII.'},aragones:{nom:'Caballero aragonés',nota:'Vasallo de Pedro II.'},concejo:{nom:'Milicia concejil',nota:'Vecinos armados de las ciudades de Castilla.',conc:1},
 anda:{nom:'Caballero andalusí',nota:'Conoce la tierra y al enemigo. No se fía del visir del califa.',anda:1},volunt:{nom:'Voluntario de la fe',nota:'Ha venido a luchar por devoción, con pocas armas. Está en primera línea.'},guardia:{nom:'Guardia del califa',nota:'Defiende el palenque. No hay pruebas de que estuviera encadenada.'},arabe:{nom:'Camellero árabe',nota:'Jinete en dromedario de las tribus árabes del Magreb.'}};
function mapa(s){
 const N=s.N,ter=s.ter,rnd=s.rng,id=(x,y)=>y*N+x,M=N-1,yo=s.op.yo;s.base=[{x:REAL.x,y:REAL.y},{x:PAL.x,y:PAL.y}];
 s.esc={id:'navas',yo,lento:.3,linea:90,hueste:90,conc:55,vistos:[],elec:{},tDlg:0,...structuredClone(V2.ini),acum:0,campos:[[],[]],recuas:0,cortadas:0,vista:yo?[[1,OESTE.x+2,OESTE.y+5,6],[1,LOSA.x,LOSA.y,7]]:[],paso:[]};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=x+y,v=Math.sin(x*.17-y*.1)+Math.sin(y*.22+x*.09)+rnd()*.5;ter[id(x,y)]=c<46?(v>-.4?T.SECO:T.HIERBA):c<60?(v>.3?T.SECO:T.HIERBA):(v>.35?T.SECO:T.HIERBA);}
 VILLAS.forEach(d=>{const v={id:s.sig++,k:'v',x:d.x,y:d.y,w:4,cx:d.x+2,cy:d.y+2,lore:RQ.LUGARES[d.id],estilo:d.estilo,hp:D.VILLA.hp,hpMax:D.VILLA.hp,estado:'capitulada',p:d.p,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1};
  s.ents.set(v.id,v);s.villas.push(v);s.marca(v,v.id);if(d.id==='calatrava')s.esc.cal=v.id;for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const X=d.x+x,Y=d.y+y;if(X<N&&Y<N)ter[id(X,Y)]=T.TIERRA;}});
 const libre=new Uint8Array(N*N),camino=(L,oculto)=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],n=dist(a[0],a[1],b[0],b[1])*2;for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u|0,Y=y+v|0;if(X>=0&&Y>=0&&X<N&&Y<N)libre[id(X,Y)]=1;}const k=id(x|0,y|0);if(!oculto&&ter[k]<=T.TIERRA)ter[k]=T.CAMINO;}}};
 camino([[17,17],[22,20],[27,25],[33,33],[43,43],[50,50]]);camino([[20,14],[30,9],[36,8]]);camino([[13,18],[9,27]]);camino([[56,58],[67,67]]);camino([[57,54],[64,45]]);camino([[14,19],[11,32],[9,43],[13,47],[19,48]],true);camino([[22,49],[38,51],[48,54]],true);
 const plaza=(c,r)=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const X=c.x+x,Y=c.y+y;if(X>0&&Y>0&&X<N&&Y<N&&Math.hypot(x,y)<=r&&ter[id(X,Y)]<=T.SECO)ter[id(X,Y)]=T.TIERRA;}};plaza(REAL,6);plaza(MESA,5);plaza(PAL,6);
 // Sierra Morena: dos diagonales de riscos sin fisuras, salvo la Losa; el paso del oeste está cerrado hasta que alguien lo enseña
 for(let x=0;x<=SIERRA+1;x++)for(const c of[SIERRA,SIERRA+1]){const y=c-x;if(y<0||y>=N||(x>=26&&x<=28)||s.ocup[id(x,y)])continue;const n=s.nodo('risco',x,y);if(x>=8&&x<=10)s.esc.paso.push(n.id);}
 const pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=M||y>=M)return false;const k=id(x,y);if(s.ocup[k]||ter[k]>=T.AGUA||dist(x,y,PAL.x,PAL.y)<8.6||dist(x,y,MESA.x,MESA.y)<6||dist(x,y,REAL.x,REAL.y)<7)return false;s.nodo(t,x,y);return true;};
 for(let i=0;i<230;i++){const x=rnd()*54|0,c=44+(rnd()*18|0),y=c-x;if(y<1||y>=M||libre[id(x,y)]||dist(x,y,LOSA.x,LOSA.y)<4||dist(x,y,OESTE.x,OESTE.y)<4)continue;pon(rnd()<.35?'risco':rnd()<.7?'encina':'pino',x,y);}
 const ed=(p,slot,x,y,hecho=true)=>s.edificio(p,slot,x,y,hecho),C=s.esc.campos;
 if(yo===0){C[0].push(ed(0,'alcazar',14,12).id);ed(0,'cuartel',20,14);ed(0,'caballeriza',9,15);ed(0,'templo',15,19);ed(0,'almacen',20,9);ed(0,'molino',10,11);for(const[x,y]of[[19,18],[12,20],[18,7],[13,8],[23,18],[8,19],[8,8],[17,24]])ed(0,'casa',x,y);}
 ed(1,'torre',25,30);ed(1,'torre',30,26);
 if(yo===1)palenque(s,1);
 s.jug[0].casa=yo?{x:MESA.x,y:MESA.y}:{x:REAL.x,y:REAL.y};s.jug[1].casa={x:PAL.x,y:PAL.y};
 const grupo=(t,gx,gy,n)=>{let c=0;for(let r=0;r<6&&c<n;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(c<n&&Math.max(Math.abs(u),Math.abs(v))===r&&!libre[id(gx+u,gy+v)]&&pon(t,gx+u,gy+v))c++;};
 const monte=(gx,gy,n,r)=>{for(let i=0;i<n;i++){const q=Math.sqrt(rnd())*r,g=rnd()*6.28,x=gx+Math.cos(g)*q,y=gy+Math.sin(g)*q;if(!libre[id(lim(x|0,0,M),lim(y|0,0,M))])pon(rnd()<.85?'encina':'olivo',x,y);}};
 grupo('oveja',24,12,7);grupo('olivo',7,23,7);grupo('oro',25,6,6);grupo('piedra',5,12,5);monte(27,16,40,4);monte(18,27,40,4);monte(10,5,30,3);
 grupo('oveja',44,61,7);grupo('olivo',62,51,7);grupo('oro',60,60,6);grupo('piedra',50,65,4);monte(56,66,44,4);monte(42,66,50,5);monte(62,35,50,5);monte(48,40,40,4);grupo('oro',32,60,4);monte(30,66,60,6);monte(45,26,40,5);
 for(const[x,y]of[[33,44],[34,44],[30,57],[31,57],[31,58],[44,47],[45,60]])if(!s.ocup[id(x,y)]&&!libre[id(x,y)])s.nodo('risco',x,y);
 for(let i=0;i<150;i++){const x=rnd()*N|0,y=rnd()*N|0;if(libre[id(x,y)]||dist(x,y,LOMA.x,LOMA.y)<10||dist(x,y,30,49)<9||(x+y>46&&x+y<60)||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<5))continue;pon(rnd()<.8?'encina':'olivo',x,y);}
 const tropa=(p,slot,n,x,y,x2)=>{for(let i=0;i<n;i++){const u=s.unidad(p,slot,x+(i%5)*.8,y+(i/5|0)*.8);if(x2)Object.assign(u,x2);}};
 if(yo===0){tropa(0,'aldeano',11,12.5,25.5);tropa(0,'lancero',7,18.5,24,NOM.concejo);tropa(0,'tirador',7,23.5,16.5);tropa(0,'ligera',4,13,23.5);tropa(0,'pesada',4,22,17.5);tropa(0,'elite',3,13,17.7);tropa(0,'pesada',3,19,21.5,NOM.aragones);tropa(0,'lancero',5,8,20.6,NOM.ultra);tropa(0,'pesada',4,8,22,NOM.ultra);
  s.esc.h0=jefe(s,0,'pesada','Alfonso VIII',18.5,17,560,'Si cae, se acaba el capítulo. Junto a su tienda se recupera.');s.esc.hd=jefe(s,0,'pesada','Diego López de Haro',20,17.4,340,'Señor de Vizcaya. Manda la vanguardia.');s.esc.hp=jefe(s,0,'pesada','Pedro II de Aragón',20.5,19.5,340,'Rey de Aragón. Manda el ala izquierda.');losa(s);}
 else{tropa(1,'aldeano',10,54,64);tropa(1,'lancero',9,42,52,NOM.volunt);tropa(1,'tirador',8,44,54.5);tropa(1,'ligera',5,42,58,NOM.anda);tropa(1,'pesada',3,45,58,NOM.anda);tropa(1,'elite',5,45,50.5);tropa(1,'guzz',4,46,46);tropa(1,'guardia',4,54.5,52.5,NOM.guardia);
  s.esc.h1=jefe(s,1,'elite','Muhammad al-Nasir',54,57.5,560,'Cuarto califa almohade. Si cae, se acaba el capítulo. Junto a su tienda se recupera.');}
 for(const j of s.jug){j.epoca=3;j.veto=['traductores'];Object.assign(j.res,{alimento:450,madera:400,piedra:200,oro:350});}
 for(const j of s.jug)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(j.i===0?dist(x,y,REAL.x,REAL.y)<17:dist(x,y,PAL.x,PAL.y)<19||dist(x,y,LOSA.x,LOSA.y)<7)j.exp[id(x,y)]=1;
}
/* ---------- utilidades ---------- */
function jefe(s,p,slot,n,x,y,hp,nota){const u=s.unidad(p,slot,x,y);Object.assign(u,{heroe:n,hp,hpMax:hp,nota});return u.id;}
const pal=(s,p,d)=>gesto(s,lim(-d/6,-3,3)),con=(s,d)=>{s.esc.conc=lim(s.esc.conc+d,0,100);},li=(s,d)=>{s.esc.linea=lim(s.esc.linea+d,0,100);},hu=(s,d)=>{s.esc.hueste=lim(s.esc.hueste+d,0,100);};
const vivo=(s,id)=>{const o=s.ents.get(id);return o&&o.hp>0?o:null;};
const tropas=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano');
const refuerzo=(s,p,slot,n,x,y,x2)=>{const ids=[];n=Math.round(n);for(let i=0;i<n;i++){const l=s.libreCerca(x+i%5,y+(i/5|0));if(l){const u=s.unidad(p,slot,l.x+.5,l.y+.5);if(x2)Object.assign(u,x2);ids.push(u.id);}}return ids;};
const not=(s,m,bien,son)=>s.ev.push({t:'noticia',p:s.esc.yo,m,bien,son});
const marcha=(s,L)=>{for(const u of L){u.hp=0;s.ents.delete(u.id);}if(L.length){s.uds=s.uds.filter(u=>!L.includes(u));s.sucio=true;}return L.length;};
const hueco=(s,x,y,w)=>{const ok=(X,Y)=>{for(let b=0;b<w;b++)for(let a=0;a<w;a++){const x=X+a,y=Y+b;if(x<1||y<1||x>=s.N-1||y>=s.N-1||s.ocup[y*s.N+x]||s.ter[y*s.N+x]>=T.AGUA)return false;}return !s.eds.some(e=>e.plano&&X<e.x+e.w&&X+w>e.x&&Y<e.y+e.w&&Y+w>e.y);};for(let r=0;r<14;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.max(Math.abs(a),Math.abs(b))===r&&ok(x+a,y+b))return{x:x+a,y:y+b};return null;};
function palenque(s,todo){const p=(slot,x,y)=>{const h=hueco(s,x,y,RQ.edi('andalus',slot).w);return h&&s.edificio(1,slot,h.x,h.y,true);};const c=p('alcazar',50,53);if(c)s.esc.campos[1].push(c.id);
 // estacas: cierran los dos lados que miran al enemigo, con una abertura en cada uno
 const est=(x,y)=>{if(s.ocup[y*s.N+x])return;const e=s.edificio(1,'muralla',x,y,true);Object.assign(e,{fig:'estacas',nom:'Palenque',nota:'Estacas clavadas. No dejan pasar a nadie: usa las aberturas.',hp:240,hpMax:240});};
 for(let i=0;i<=13;i++){if(i<6||i>7){est(47,49+i);est(47+i,49);}}
 if(todo){p('cuartel',60,53);p('caballeriza',58,61);p('templo',50,45);p('almacen',60,48);p('molino',49,64);}for(const[x,y]of[[55,51],[56,55],[50,59],[54,60],[59,57],[56,47]])p('casa',x,y);}
function losa(s){const q=s.jug[1].mult*(s.esc.yo?1:1.5);refuerzo(s,1,'lancero',8*q,30,32,{losa:1});refuerzo(s,1,'tirador',7*q,30,34,{losa:1});refuerzo(s,1,'elite',2*q,32,31,{losa:1});}
function abre(s){const e=s.esc;if(e.abierto)return;e.abierto=cal(s);for(const i of e.paso){const n=s.ents.get(i);if(!n)continue;s.ocup[n.y*s.N+n.x]=0;s.ents.delete(i);}const P=new Set(e.paso);s.nodos=s.nodos.filter(n=>!P.has(n.id));e.paso=[];s.sucio=true;if(e.yo===0)e.vista=(e.vista||[]).concat([[0,OESTE.x,OESTE.y,6],[0,MESA.x,MESA.y,8]]);
 const p=(slot,x,y)=>{const h=hueco(s,x,y,RQ.edi('castilla',slot).w);return h&&s.edificio(0,slot,h.x,h.y,true);};const c=p('alcazar',MESA.x-3,MESA.y-2);if(c){c.nom='Real de la Mesa del Rey';e.campos[0].push(c.id);}for(const[x,y]of[[14,50],[20,51],[20,44]])p('casa',x,y);}
const manda=(s,p,L,o,enc)=>{if(L.length)s.orden(p,L.map(u=>u.id),o,enc);};
const caza=u=>u.s.clase==='caballeria';
/* ---------- diálogos ---------- */
const DLG={
 juderia:{yo:0,si:s=>cal(s)>2,op:[
  {h:s=>{s.esc.elec.juderia='defender';hec(s,'jud_si');pal(s,0,8);let n=2;marcha(s,s.uds.filter(u=>u.ultra&&n-->0));}},
  {h:s=>{s.esc.elec.juderia='callar';hec(s,'jud_no');pal(s,0,-12);}}]},
 calatrava:{yo:0,si:s=>cal(s)>88,op:[
  {h:s=>{s.esc.elec.calatrava='pacto';hec(s,'cal_pacto');toma(s,'capitulada');s.jug[0].res.alimento+=250;pal(s,0,6);s.esc.andal=1;}},
  {h:s=>{s.esc.elec.calatrava='asalto';hec(s,'cal_asalto');toma(s,'despoblada');pal(s,0,-10);let n=5;for(const u of s.uds)if(n&&u.p===0&&!u.heroe&&!u.ultra&&u.slot==='lancero'&&u.hp>0){n--;s.mata(u,-1);}refuerzo(s,0,'lancero',4,19,24,NOM.ultra);}}]},
 salida:{yo:0,esp:40,si:s=>s.esc.elec.calatrava==='pacto'&&cal(s)>112,op:[
  {h:s=>{s.esc.elec.salida='escolta';hec(s,'sal_escolta');gesto(s,-1);}},{h:s=>{s.esc.elec.salida='registro';hec(s,'sal_registro');s.jug[0].res.oro+=120;V2.fama(s,8);}},{h:s=>{s.esc.elec.salida='callar';hec(s,'sal_callar');s.esc.andal=0;gesto(s,3);}}]},
 ultra:{yo:0,si:s=>s.esc.elec.calatrava==='pacto'&&cal(s)>175,op:[
  {h:s=>{s.esc.elec.ultra='marchan';hec(s,'ult_van');let n=0;const L=s.uds.filter(u=>u.ultra&&u.hp>0);marcha(s,L.filter(u=>!(u.slot==='pesada'&&n++<2)));}},
  {si:s=>s.jug[0].res.oro>=200,h:s=>{s.esc.elec.ultra='pagar';hec(s,'ult_paga');s.jug[0].res.oro-=200;let n=0;marcha(s,s.uds.filter(u=>u.ultra&&u.hp>0&&u.slot==='lancero'&&n++<3));}}]},
 trigo:{yo:0,si:s=>cal(s)>225&&!s.esc.abierto,op:[
  {si:s=>s.jug[0].res.alimento>=150,h:s=>{s.esc.elec.trigo='todos';hec(s,'tri_todos');s.jug[0].res.alimento-=150;hu(s,4);}},{h:s=>{s.esc.elec.trigo='cada';hec(s,'tri_cada');hu(s,-5);}},{h:s=>{s.esc.elec.trigo='aldeas';hec(s,'tri_aldeas');s.jug[0].res.alimento+=200;gesto(s,1);}}]},
 losa:{yo:0,si:s=>cal(s)>285&&!s.esc.abierto,op:[
  {h:s=>{s.esc.elec.losa='buscar';hec(s,'los_busca');s.esc.tPastor=cal(s)+30;}},
  {h:s=>{s.esc.elec.losa='forzar';hec(s,'los_fuerza');s.esc.tPastor=cal(s)+110;refuerzo(s,0,'lancero',6,23,21);refuerzo(s,0,'tirador',3,22,23);}},
  {h:s=>{s.esc.elec.losa='volver';s.acaba(1,'vuelta');}}]},
 pastor:{yo:0,esp:25,si:s=>!!s.esc.tPastor&&cal(s)>s.esc.tPastor&&!s.esc.abierto,op:[
  {h:s=>{s.esc.elec.pastor='explorar';hec(s,'pas_mira');s.esc.tAbre=cal(s)+20;}},
  {h:s=>{s.esc.elec.pastor='todos';hec(s,'pas_todos');abre(s);not(s,'abierto',true);hu(s,-6);}}]},
 domingo:{yo:0,esp:30,si:s=>!!s.esc.abierto&&tropas(s,0).filter(u=>dist(u.x,u.y,MESA.x,MESA.y)<9).length>=8,op:[
  {h:s=>{s.esc.elec.domingo='esperar';hec(s,'dom_espera');s.esc.formados=1;for(const u of s.uds)if(u.p===0)u.hp=Math.min(u.hpMax,u.hp+30);s.esc.resta1=6;s.esc.vista=(s.esc.vista||[]).concat([[0,LOMA.x,LOMA.y,8]]);}},
  {h:s=>{s.esc.elec.domingo='ya';hec(s,'dom_ya');hu(s,-4);refuerzo(s,0,'ligera',4,20,53);}}]},
 orden:{yo:0,esp:40,si:s=>!!s.esc.elec.domingo,op:[
  {h:s=>{s.esc.elec.orden='mezclar';hec(s,'ord_mezcla');s.esc.moral=12;refuerzo(s,0,'lancero',6,21,53,NOM.concejo);}},
  {h:s=>{s.esc.elec.orden='caballeros';hec(s,'ord_cab');s.esc.flojo=1;refuerzo(s,0,'pesada',5,21,53);refuerzo(s,0,'lancero',4,18,53,NOM.concejo);}}]},
 retaguardia:{yo:0,bat:1,si:s=>cal(s)-s.esc.batalla>70&&(s.esc.hueste<72||cal(s)-s.esc.batalla>130),op:[
  {h:s=>{s.esc.elec.retaguardia='todos';hec(s,'ret_reyes');hu(s,12);reyes(s,1);manda(s,0,tropas(s,0).filter(u=>caza(u)&&u.id!==s.esc.h0),{t:'atacarmover',x:PAL.x-7,y:PAL.y-3});not(s,'reyes',true,'cuerno');}},
  {h:s=>{s.esc.elec.retaguardia='socorro';hec(s,'ret_socorro');hu(s,4);refuerzo(s,0,'lancero',7,22,50,NOM.concejo);refuerzo(s,0,'tirador',4,22,52);}}]},
 tienda:{yo:0,fin:1,si:()=>true,op:[{h:s=>{s.esc.elec.tienda='todos';hec(s,'tie_todos');gesto(s,-1);}},{h:s=>{s.esc.elec.tienda='rey';hec(s,'tie_rey');V2.fama(s,8);}}]},
 ubeda:{yo:0,fin:1,si:s=>{const v=s.villas.find(v=>v.lore.id==='ubeda');return!v||v.p===1;},op:[{h:s=>{s.esc.elec.ubeda='rendir';hec(s,'ube_pacta');gesto(s,-2);}},{h:s=>{s.esc.elec.ubeda='arrasar';hec(s,'ube_arrasa');gesto(s,3);}},{h:s=>{s.esc.elec.ubeda='volver';hec(s,'ube_vuelve');}}]},
 ubeda2:{yo:0,fin:1,si:s=>s.esc.elec.ubeda==='rendir',op:[{h:s=>{s.esc.elec.ubeda='arrasar';hec(s,'ube_rompe');gesto(s,3);}},{h:s=>{hec(s,'ube_cumple');gesto(s,-2);}}]},
 // --- al-Nasir ---
 pagas:{yo:1,si:s=>cal(s)>2,op:[{si:s=>s.jug[1].res.oro>=200,h:s=>{s.esc.elec.pagas='pagar';hec(s,'pag_si');s.jug[1].res.oro-=200;con(s,12);}},{h:s=>{s.esc.elec.pagas='deber';hec(s,'pag_no');con(s,-8);}}]},
 qadis:{yo:1,si:s=>cal(s)>95,op:[{h:s=>{s.esc.elec.qadis='matar';hec(s,'qad_mata');con(s,-20);pal(s,1,-6);refuerzo(s,1,'elite',6,46,52);}},{h:s=>{s.esc.elec.qadis='oir';hec(s,'qad_oye');con(s,10);pal(s,1,6);refuerzo(s,1,'ligera',4,44,59,NOM.anda);}}]},
 sierra:{yo:1,si:s=>cal(s)>185,op:[
  {h:s=>{s.esc.elec.sierra='losa';hec(s,'sie_losa');losa(s);}},
  {h:s=>{s.esc.elec.sierra='todos';hec(s,'sie_todos');let n=5;for(const u of s.uds)if(n&&u.p===1&&u.slot==='lancero'&&u.hp>0){n--;marcha(s,[u]);}s.esc.resta=12;s.esc.mas=45;}}]},
 voluntarios:{yo:1,si:s=>cal(s)>272,op:[{h:s=>{s.esc.elec.voluntarios='delante';hec(s,'vol_delante');V2.fama(s,8);refuerzo(s,1,'lancero',6,LOMA.x-1,LOMA.y,NOM.volunt);}},{h:s=>{s.esc.elec.voluntarios='detras';hec(s,'vol_detras');li(s,-3);con(s,5);}},{h:s=>{s.esc.elec.voluntarios='casa';hec(s,'vol_casa');gesto(s,-1);let n=4;marcha(s,s.uds.filter(u=>u.p===1&&u.slot==='lancero'&&!u.losa&&u.hp>0&&n-->0));}}]},
 provocar:{yo:1,si:s=>!!s.esc.llega&&cal(s)-s.esc.llega>45,op:[
  {h:s=>{s.esc.elec.provocar='formar';hec(s,'pro_forma');li(s,-6);s.esc.mas=(s.esc.mas||0)+30;}},
  {h:s=>{s.esc.elec.provocar='atacar';hec(s,'pro_ataca');s.esc.mas=-1e3;manda(s,1,tropas(s,1).filter(u=>!u.heroe&&u.slot!=='guardia'&&!u.losa),{t:'atacarmover',x:MESA.x+5,y:MESA.y+1});}},
  {h:s=>{s.esc.elec.provocar='esperar';hec(s,'pro_espera');for(const u of s.uds)if(u.p===1)u.hp=Math.min(u.hpMax,u.hp+25);}}]},
 tesoro:{yo:1,si:s=>!!s.esc.llega&&cal(s)-s.esc.llega>120,op:[{h:s=>{s.esc.elec.tesoro='sacar';hec(s,'tes_saca');con(s,-10);s.esc.yegua=1;}},{h:s=>{s.esc.elec.tesoro='quedar';hec(s,'tes_queda');con(s,8);}}]},
 tambores:{yo:1,bat:1,si:s=>!s.esc.huida&&cal(s)-s.esc.batalla>55&&(s.esc.linea<82||cal(s)-s.esc.batalla>95),op:[
  {h:s=>{s.esc.elec.tambores='contra';hec(s,'tam_contra');li(s,6);hu(s,-6);refuerzo(s,1,'elite',5,48,53);refuerzo(s,1,'guzz',4,46,47);manda(s,1,tropas(s,1).filter(u=>!u.heroe&&u.slot!=='guardia'),{t:'atacarmover',x:LOMA.x-4,y:LOMA.y-1});}},
  {h:s=>{s.esc.elec.tambores='palenque';hec(s,'tam_estacas');refuerzo(s,1,'guardia',6,52,51,NOM.guardia);refuerzo(s,1,'tirador',5,54,54);}}]},
 yegua:{yo:1,bat:1,si:s=>{const r=vivo(s,s.esc.h1);return !!r&&(r.hp<r.hpMax*.4||s.esc.linea<34);},op:[
  {h:s=>{s.esc.elec.yegua='huir';hec(s,'yeg_huye');s.esc.huida=cal(s);const r=vivo(s,s.esc.h1);if(r){r.hp=Math.max(r.hp,r.hpMax*.5);s.orden(1,[r.id],{t:'mover',x:JAEN.x,y:JAEN.y});}}},
  {h:s=>{s.esc.elec.yegua='quedarse';hec(s,'yeg_queda');li(s,12);}}]},
 presos1:{yo:1,fin:1,si:s=>s.esc.como!=='jaen',op:[{h:s=>{s.esc.elec.presos1='cambio';hec(s,'pre_cambia');gesto(s,-2);}},{h:s=>{s.esc.elec.presos1='mercado';hec(s,'pre_vende');gesto(s,2);}}]},
 cartas:{yo:1,fin:1,si:()=>true,op:[{h:s=>{s.esc.elec.cartas='mentir';hec(s,'crt_miente');}},{h:s=>{s.esc.elec.cartas='verdad';hec(s,'crt_verdad');gesto(s,-1);}}]},
 regreso:{yo:1,fin:1,si:()=>true,op:[{h:s=>{s.esc.elec.regreso='marrakech';hec(s,'reg_va');}},{h:s=>{s.esc.elec.regreso='quedar';hec(s,'reg_queda');gesto(s,-1);}}]}
};
V2.batalla(DLG,s=>!!s.esc.batalla);
const gana=(s,m)=>V2.derrota(s,m,1-s.esc.yo,...(s.esc.yo?[6,6]:[67,67]),m==='jaen'?4:9);
const remata=s=>{const e=s.esc,u=e.elec.ubeda,m=e.yo?e.como:u==='rendir'?'navas_pacto':u==='volver'?'navas_vuelta':'navas';s.acaba(e.yo,m);};
function toma(s,estado){const v=s.ents.get(s.esc.cal);if(!v)return;v.estado=estado;v.p=estado==='capitulada'?0:-1;v.hp=estado==='capitulada'?v.hpMax*.6:0;v.tEstado=cal(s);}
/* la carga de los tres reyes */
function reyes(s,q){const e=s.esc,G=[];for(const[k,n,x2]of[['pesada',7,0],['pesada',4,NOM.aragones],['pesada',3,NOM.navarro],['elite',4,0],['lancero',4,NOM.concejo]])G.push(...refuerzo(s,0,k,n*q,21,47,x2));if(e.base)e.base[0]+=G.length;return G;}
/* ---------- cada segundo ---------- */
function llegaCalifa(s){const e=s.esc,q=s.jug[1].mult,n=v=>Math.round(v*q);e.llega=cal(s);palenque(s,0);
 refuerzo(s,1,'lancero',n(11),LOMA.x-2,LOMA.y-2,NOM.volunt);refuerzo(s,1,'tirador',n(7),LOMA.x+3,LOMA.y+2);refuerzo(s,1,'elite',n(6),LOMA.x+5,LOMA.y);refuerzo(s,1,'ligera',n(5),43,58,NOM.anda);refuerzo(s,1,'pesada',n(3),45,58,NOM.anda);refuerzo(s,1,'guzz',n(6),45,42);refuerzo(s,1,'camello',n(4),57,50,jun({res:1},NOM.arabe));refuerzo(s,1,'guardia',n(8),51,51,jun({res:1},NOM.guardia));
 const m=s.libreCerca(54,56);if(m)e.h1=jefe(s,1,'elite','Muhammad al-Nasir',m.x+.5,m.y+.5,480,'Cuarto califa almohade. Espera en el palenque, junto a su tienda roja.');not(s,'llega_califa',false,'tambor');}
function lleganReyes(s){const e=s.esc,q=s.jug[0].mult*1.25,n=v=>Math.round(v*q);e.llega=cal(s);abre(s);const y=MESA.y;
 refuerzo(s,0,'lancero',n(9),22,y,NOM.concejo);refuerzo(s,0,'tirador',n(7),19,y+4);refuerzo(s,0,'pesada',n(6),22,y+3);refuerzo(s,0,'elite',n(4),17,y+5);refuerzo(s,0,'ligera',n(4),23,y-4);refuerzo(s,0,'pesada',2,16,y+5,NOM.ultra);
 const J=(k,a,b,...r)=>{const l=s.libreCerca(a,b);if(l)e[k]=jefe(s,0,'pesada',r[0],l.x+.5,l.y+.5,r[1],r[2]);};J('h0',18,y+3,'Alfonso VIII',480,'Rey de Castilla. Si cae, los suyos se resienten.');J('hd',23,y+1,'Diego López de Haro',340,'Señor de Vizcaya. Manda la vanguardia.');J('hp',19,y-4,'Pedro II de Aragón',340,'Rey de Aragón. Manda el ala izquierda.');J('hs',17,y+6,'Sancho VII de Navarra',380,'Rey de Navarra. Manda el ala derecha.');
 e.vista=(e.vista||[]).concat([[1,MESA.x,MESA.y,7]]);not(s,'llegan_reyes',false,'cuerno');}
function historia(s){const e=s.esc,yo=e.yo,t=cal(s),q=s.jug[1-yo].mult,PV=8.5,PC=5.4;
 if(yo===0){
  if(!e.navarros&&t>=215){e.navarros=1;const l=s.libreCerca(23,16);if(l)e.hs=jefe(s,0,'pesada','Sancho VII de Navarra',l.x+.5,l.y+.5,380,'Rey de Navarra. Manda el ala derecha.');refuerzo(s,0,'pesada',5,23,18,NOM.navarro);not(s,'navarros',true,'cuerno');}
  if(t>=200&&!e.cruzado&&!e.abierto&&tropas(s,0).filter(u=>u.x+u.y>SIERRA+7).length>=8){e.cruzado=1;abre(s);not(s,'forzada',true,'cuerno');}
  if(!e.reunida&&e.abierto&&tropas(s,0).filter(u=>dist(u.x,u.y,MESA.x,MESA.y)<9).length>=8)e.reunida=1;
  if(!e.llega&&(t>=240||e.cruzado))llegaCalifa(s);
  if(e.tAbre&&t>=e.tAbre){e.tAbre=0;abre(s);not(s,'abierto',true,'cuerno');}
  if(e.llega&&!e.batalla&&t%35===0){e.acum+=PC*q;let n=Math.floor(e.acum);e.acum-=n;const L=['lancero','tirador','elite','guzz','lancero','ligera'];while(n-->0){e.nr=(e.nr||0)+1;const k=L[e.nr%6];refuerzo(s,1,k,1,46,53,k==='lancero'?NOM.volunt:0);}}
 }else{if(!e.llega&&t>=300+(e.mas>0?Math.min(e.mas,45):0))lleganReyes(s);
  if(e.llega&&!e.batalla&&t%35===0){e.acum+=PV*q;let n=Math.floor(e.acum);e.acum-=n;const L=['pesada','lancero','pesada','ligera','tirador','elite'];while(n-->0){e.nr=(e.nr||0)+1;refuerzo(s,0,L[e.nr%6],1,21,50);}}}
 if(!e.batalla){let ya=yo===1&&e.llega&&(t>=T_B+(e.mas||0)||tropas(s,1).filter(u=>dist(u.x,u.y,MESA.x,MESA.y)<11).length>=8);if(yo===0&&e.llega)ya=tropas(s,0).filter(u=>dist(u.x,u.y,LOMA.x,LOMA.y)<12||dist(u.x,u.y,PAL.x,PAL.y)<14).length>=8;
  if(ya){if(yo===1&&t<T_B-12){const n=(T_B-t)/35*PV*q;for(const[k,f]of[['pesada',.4],['lancero',.35],['tirador',.15],['elite',.1]])refuerzo(s,0,k,n*f,17,46);not(s,'detras',false,'cuerno');}
   if(yo===0&&t<430){const n=(430-t)/35*PC*q;for(const[k,f]of[['lancero',.4],['tirador',.25],['elite',.2],['guzz',.15]])refuerzo(s,1,k,n*f,55,60);}
   e.batalla=t;e.base=[0,1].map(p=>Math.max(30,s.uds.filter(u=>u.p===p&&u.hp>0).length));e.perd=s.jug.map(j=>j.est.perdidas);if(yo===1)hu(s,-(e.resta||0));else li(s,-(e.resta1||0));not(s,'batalla',null,'cuerno');}
  else if(yo===0&&t>LIMITE){if(!e.hambre){e.hambre=1;not(s,'hambre',false);}hu(s,-.25);if(e.hueste<=45){s.acaba(1,'dispersa');return;}}}
 else{const dt=t-e.batalla;
  for(const p of[0,1]){const n=s.jug[p].est.perdidas-e.perd[p];e.perd[p]+=n;if(n)(e.caen=e.caen||[-99,-99])[p]=s.t;if(n&&!e.vence&&!(p===1&&e.huida)){const d=-n*100/(e.base[p]*(p?(yo?1.05:.86):.92)*1.2);p?li(s,d*(yo?1.3-e.conc/170:1)):hu(s,d*(1-(e.moral||0)/100));}
   for(const id of e.campos[p].slice())if(!vivo(s,id)){e.campos[p]=e.campos[p].filter(i=>i!==id);if(!e.vence){p?li(s,-28):hu(s,-26);not(s,p?'cae1':'cae0',p!==yo);}}
   const h=e['h'+p];if(h&&!vivo(s,h)&&!e.vence){e['h'+p]=0;if(p===yo){s.acaba(1-p,p?'califa':'rey');return;}p?li(s,-35):hu(s,-26);not(s,p?'cae_c':'cae_r',true);}}
  for(const[k,m]of[['hp','cae_p'],['hs','cae_s'],['hd','cae_d']])if(e[k]&&!vivo(s,e[k])){e[k]=0;hu(s,-7);not(s,m,yo===1);}
  // los andalusíes se van si el califa los ha ofendido
  if(!e.desert&&dt>22&&(yo===0?e.andal:e.conc<45)){e.desert=1;const n=marcha(s,s.uds.filter(u=>u.anda&&u.hp>0));if(n){li(s,-9);not(s,'andalusies',yo===0);}}
  if(!e.flaquea&&dt>75&&(yo===1||e.flojo)){e.flaquea=1;hu(s,yo?-5:-10);not(s,'concejos',yo===1);}
  if(yo===0&&!e.resp&&dt>60){e.resp=1;const n=v=>Math.round(v*q);refuerzo(s,1,'elite',n(4),48,53);refuerzo(s,1,'guzz',n(3),46,47);not(s,'tambores',false,'tambor');}
  {const h=vivo(s,e['h'+yo]);if(h&&!e.vence){const K=e.campos[yo].map(i=>vivo(s,i)).find(k=>k&&dist(h.x,h.y,k.cx,k.cy)<6);if(K)h.hp=Math.min(h.hpMax,h.hp+8);if(h.hp<h.hpMax*.3&&!e.cura&&!e.huida){e.cura=1;const c=yo?{x:55,y:57}:{x:MESA.x-1,y:MESA.y+3};s.orden(yo,[h.id],{t:'mover',...c});not(s,yo?'her_c':'her_r',false);}}}
  if(yo===0){if(!e.vence&&e.linea<=0){e.vence=t;e.dlg=null;gana(s,'x');return;}
   if(!e.vence){if(e.hueste<=0){s.acaba(1,'rota');return;}if(dt>NOCHE){const g=e.hueste>e.linea&&e.linea<40;if(g){e.vence=t;gana(s,'x');return;}else{s.acaba(1,'noche1');return;}}}}
  else if(e.huida){const r=vivo(s,e.h1),L=r?tropas(s,1).filter(u=>dist(u.x,u.y,JAEN.x,JAEN.y)<11):[];if(r&&!e.fuera&&dist(r.x,r.y,JAEN.x,JAEN.y)<4){e.fuera=t;not(s,'fuera',true);}
   if((e.fuera&&(t-e.fuera>40||L.length>=tropas(s,1).length))||t-e.huida>240){e.salvos=e.fuera?L.filter(u=>u.id!==e.h1).length:0;const ok=e.salvos>=30,lucho=e.hueste<=65;if(ok&&lucho)gana(s,'jaen');else s.acaba(0,ok?'sin_lucha':'jaen_solo');return;}}
  else{if(e.linea<=0){s.acaba(0,'desbandada');return;}if(e.hueste<=0){gana(s,'iqab');return;}if(dt>NOCHE){if(e.linea>=e.hueste)gana(s,'noche_c');else s.acaba(0,'noche');return;}}
 }
 if(!e.batalla)for(const p of[0,1]){const h=e['h'+p];if(h&&!vivo(s,h)){e['h'+p]=0;if(p===yo){s.acaba(1-p,p?'califa':'rey');return;}p?li(s,-35):hu(s,-26);not(s,p?'cae_c':'cae_r',true);}
  if(p===yo&&e.campos[p].length&&e.campos[p].every(i=>!vivo(s,i))){s.acaba(1-yo,yo?'desbandada':'rota');return;}}
 tornafuye(s);
}
function tornafuye(s){for(const u of s.uds)if(u.slot==='guzz'&&u.hp>0&&!(u.tf>s.t)&&(!u.o||u.o.t!=='mover')){let m=null,md=2.5;for(const v of s.cerca(u.x,u.y,3))if(v.p!==u.p&&v.slot!=='aldeano'&&v.s.tipo!=='perfora'){const d=dist(u.x,u.y,v.x,v.y);if(d<md){md=d;m=v;}}
 if(m){const d=Math.max(.3,md),x=lim(u.x+(u.x-m.x)/d*6,2,s.N-3),y=lim(u.y+(u.y-m.y)/d*6,2,s.N-3),X=m.x,Y=m.y;u.tf=s.t+5;s.orden(u.p,[u.id],{t:'mover',x,y},false,true);s.orden(u.p,[u.id],{t:'atacarmover',x:X,y:Y},true,true);}}}
function foco(s,p,u){const L=tropas(s,p);if(!L.length)return null;let m=null,md=1e9;for(const v of L){const d=u?dist(u.x,u.y,v.x,v.y):-s.cerca(v.x,v.y,6).filter(w=>w.p===p).length;if(d<md){md=d;m=v;}}return{t:'atacarmover',x:m.x,y:m.y};}
const OBJ={0:[
 {t:'Cruza Sierra Morena: fuerza el paso de la Losa o encuentra otro camino',f:s=>tropas(s,0).filter(u=>u.x+u.y>SIERRA+5).length>=8},
 {t:'Reúne la hueste en la Mesa del Rey y da la batalla antes de que se acaben los víveres',f:s=>!!s.esc.batalla&&!s.esc.hambre&&!!s.esc.reunida},
 {t:'Conserva con vida a los tres reyes durante los tres primeros minutos de batalla',f:s=>!!s.esc.batalla&&cal(s)-s.esc.batalla>180&&!!vivo(s,s.esc.h0)&&!!vivo(s,s.esc.hp)&&!!vivo(s,s.esc.hs)},
 {p:1,t:'Rompe el ejército del califa: caerá mucho antes si pierde el palenque',f:s=>s.esc.toma!==undefined}],
 1:[
 {t:'Llega a la batalla sin que los andalusíes piensen en irse',f:s=>!!s.esc.batalla&&s.esc.conc>=45},
 {t:'Aguanta los dos primeros minutos de batalla sin que los tuyos bajen de 50',f:s=>!!s.esc.batalla&&cal(s)-s.esc.batalla>120&&s.esc.linea>50},
 {t:'Conserva el palenque mientras dure la batalla',f:s=>s.esc.toma!==undefined&&!!s.esc.campos[1].length},
 {p:1,t:'Rompe la hueste cruzada, o llévate al califa y al menos a 30 soldados hacia Jaén',f:s=>s.esc.toma!==undefined}]};
const mmss=t=>RQ.mmss(t);
const LUG={0:'La hueste de los cruzados',1:'El ejército del califa'};
function causas(s,p){const e=s.esc,o=[];if(e.toma!==undefined)return[['La batalla ha terminado',0]];
 if(p){if(e.yo===1)o.push(e.desert?['Los andalusíes se han ido',-1,'que los andalusíes se han ido']:e.conc>=60?['Almohades, árabes y andalusíes se fían unos de otros',1]:e.conc>=45?['Hay recelos entre los tuyos',0]:['Los andalusíes hablan de marcharse',-1,'que los andalusíes hablan de marcharse']);else if(e.desert)o.push(['Los andalusíes se han ido',-1]);if(e.batalla&&!e.campos[1].length)o.push(['Han perdido el palenque',-3,'el palenque perdido']);if(e.huida)o.push(['El califa se retira hacia Jaén',-2,'la retirada del califa']);}
 else{if(e.yo===0&&!e.batalla){if(e.hambre)o.push(['Se han acabado los víveres',-2,'el hambre']);else if(cal(s)>LIMITE-110)o.push(['Quedan víveres para pocos días',-1,'que se acaba el pan']);if(e.elec.ultra==='marchan')o.push(['Se han ido los ultramontanos',-1,'que se han ido los ultramontanos']);if(e.navarros)o.push(['Han llegado los navarros',1]);}if(e.moral)o.push(['Peones y caballeros luchan mezclados',1]);if(e.batalla&&!e.campos[0].length)o.push(['Han perdido su real',-2,'el real perdido']);for(const[k,n]of[['h0','Alfonso VIII'],['hp','Pedro II'],['hs','Sancho VII']])if(e[k]===0)o.push(['Ha caído '+n,-2,'la muerte de '+n]);}
 if(V2.caidos(s,p))o.push([e.batalla?'Están cayendo hombres':'Han perdido gente hace poco',-1,'los que han caído']);if(e.batalla&&p===e.yo)o.push([e.yo?'Al anochecer gana quien esté más entero':'Al anochecer tenéis que estar enteros, y ellos casi rotos',0]);return o;}
const ESC={v2:1,barras:['hueste','linea'],lugar:'Las Navas',causas,pieBarra:'El primero que llegue a cero huye.',cuenta:s=>{const e=s.esc;if(e.batalla||e.yo||e.toma!==undefined)return'';return e.hambre?'sin víveres':'víveres para '+mmss(Math.max(0,LIMITE-cal(s))/RIT);},mapa,resuelve:V2.resuelve,DLG,OBJ,sinAlcazar:true,sinRey:s=>!s.esc.h0,
 fecha:s=>{const e=s.esc;if(e.vence)return'julio de 1212';if(e.batalla){const d=(cal(s)-e.batalla)/NOCHE;return'16 de julio de 1212'+(d<.16?', al amanecer':d<.55?', a mediodía':d<.9?', por la tarde':', anochece');}const L=e.yo?['junio de 1212','1 de julio de 1212','13 de julio de 1212','14 de julio de 1212','15 de julio de 1212']:['mayo de 1212','30 de junio de 1212','7 de julio de 1212','13 de julio de 1212','15 de julio de 1212'],C=e.yo?[125,205,300,400]:[95,175,250,400];let i=0;while(i<4&&cal(s)>C[i])i++;return L[i];},
 rotulos:[[LOSA.x+1,LOSA.y-1,'Paso de la Losa',1],[43,12,'SIERRA MORENA'],[MESA.x,MESA.y+5,'Mesa del Rey',1],[LOMA.x,LOMA.y-4,'Las Navas'],[54,63,'Palenque del califa'],[68,68.5,'Camino de Jaén'],[31,31,'Castro Ferral']],
 nombres:{alcazar:{castilla:['Real de los tres reyes','El campamento del rey. Si cae, la hueste se resiente.'],andalus:['Tienda del califa','Una tienda roja en medio del palenque. Si la pierdes, el ejército se resiente.']},casa:{castilla:['Tienda','Aloja a parte de la hueste.'],andalus:['Tienda','Aloja a parte del ejército.']}},
 figp:{castilla:{alcazar:'real',casa:'tienda'},andalus:{alcazar:'roja',casa:'tienda'}},
 rival:(s,yo,n)=>new IANavas(s,1-yo,n),
 objetivo:(s,p)=>p===0&&s.esc.abierto&&cal(s)>470?(s.eds.find(e=>e.p===1&&e.slot==='alcazar')||null):null,
 aviso0:{0:'El real está al norte de la sierra. Al otro lado, el califa cierra los pasos.',1:'Acampas al sur de la sierra. Los cruzados todavía están lejos.'},
 balance:s=>{const e=s.esc,o=[['Fecha',ESC.fecha(s)],['Los tuyos al final',Math.round(e.yo?e.linea:e.hueste)+' de 100'],['Ellos al final',Math.round(e.yo?e.hueste:e.linea)+' de 100']];
  if(e.yo===1){o.push(['Los andalusíes',e.desert?'Abandonaron el campo':e.batalla?'Lucharon hasta el final':'No llegaron a combatir']);if(e.elec.qadis)o.push(['El alcaide de Calatrava',e.elec.qadis==='matar'?'Ejecutado':'Escuchado']);}
  else{if(e.elec.calatrava)o.push(['Calatrava',e.elec.calatrava==='pacto'?'Se rindió con un pacto':'Tomada por asalto']);o.push(['Los ultramontanos',e.elec.calatrava==='asalto'?'Se quedaron':e.elec.ultra==='pagar'?'Se quedó la mayoría, pagada':e.elec.ultra?'Se fueron casi todos':'No llegaron a decidirse']);if(e.elec.ubeda)o.push(['Úbeda',{rendir:'Pagó y conservó a su gente',arrasar:'Destruida, y su gente cautiva',volver:'Levantaste el cerco'}[e.elec.ubeda]]);}
  if(e.salvos!==undefined)o.push(['Soldados que salvaste',e.salvos]);return o;}};
ESC.prepara=(A,t,luego,VELA)=>{for(const[b,k]of[['castilla','real'],['castilla','tienda'],['andalus','roja'],['andalus','tienda'],['andalus','estacas']])for(const f of[1,2])t.push(()=>A.edificio(b,k,f));for(let v=0;v<3;v++)t.push(()=>A.nodo('risco',v));for(const u of['guzz','camello','guardia'])for(const a of['quieto','andar','atacar'])for(let d=0;d<8;d++)for(let f=0;f<VELA[a];f++)luego.push(()=>A.unidad('andalus',u,a,d,f));};
ESC.medidores=V2.medidores(ESC,LUG);ESC.tic=V2.reloj(ESC,{rit:s=>s.esc.batalla?1:RIT,pausa:130,historia,remata});
RQ.ESC.navas=ESC;
/* ================= Mando rival ================= */
class IANavas{
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.76:nivel==='dificil'?(p?1.17:1.42):1;this.r=RQ.rngDe((sim.op.semilla||1)*29+p);this.sig=1;}
 paso(){const s=this.s,p=this.p,e=s.esc;if(s.fin||s.t<this.sig)return;this.sig=s.t+2;const j=this.j;for(const id of j.pend.slice())s.decidir(p,id,p?'capitulacion':'parias');
  const tr=tropas(s,p),O=(L,o,enc)=>manda(s,p,L,o,enc);if(!tr.length)return;
  if(!e.batalla){
   if(p===1){const g=tr.filter(u=>u.losa);if(e.abierto&&!e.repliegue){e.repliegue=1;O(g,{t:'mover',x:LOMA.x,y:LOMA.y-2});for(const u of g)u.losa=0;}
    else for(const u of g)if(!u.o&&dist(u.x,u.y,31,32)>5)s.orden(p,[u.id],{t:'mover',x:31,y:32});}
   const c=p?LOMA:MESA,intr=s.uds.filter(u=>u.p!==p&&u.hp>0&&(dist(u.x,u.y,c.x,c.y)<11||p&&dist(u.x,u.y,PAL.x,PAL.y)<13)),F=tr.filter(u=>!u.losa);
   const lejos=F.filter(u=>!u.heroe&&u.slot!=='guzz'&&dist(u.x,u.y,c.x,c.y)>14&&!(u.vu>s.t));if(p===1&&e.llega&&lejos.length){for(const u of lejos)u.vu=s.t+9;O(lejos,{t:'mover',x:LOMA.x+2,y:LOMA.y});}
   if(intr.length&&e.llega){O(F.filter(u=>!u.obj&&!u.res&&u.id!==e.h1&&!(u.vu>s.t)&&!(u.o&&u.o.t==='atacar')),{t:'atacarmover',x:intr[0].x,y:intr[0].y});return;}
   if(e.llega)O(F.filter(u=>!u.o&&!u.heroe&&!u.res&&dist(u.x,u.y,p?LOMA.x+2:MESA.x+3,p?LOMA.y:MESA.y+1)>12),{t:'mover',x:p?LOMA.x+2:MESA.x+4,y:p?LOMA.y:MESA.y+1});
   // escaramuzas de sábado y domingo
   if(p===1&&e.abierto&&!e.escara&&cal(s)-e.abierto>50){e.escara=1;O(tr.filter(u=>u.slot==='guzz'),{t:'atacarmover',x:MESA.x+5,y:MESA.y});not(s,'escaramuza',false);}
   if(p===1&&e.escara===1&&cal(s)-e.abierto>85){e.escara=2;O(tr.filter(u=>u.slot==='guzz'),{t:'mover',x:45,y:45});}
   return;}
  p===0?this.cristianos(tr,O):this.califa(tr,O);
 }
 cristianos(tr,O){const s=this.s,e=s.esc,dt=cal(s)-e.batalla,m=this.j.mult,reySet=[e.h0,e.hp,e.hs];
  if(!e.carga){e.carga=1;let n=0;for(const u of tr)u.g=reySet.includes(u.id)?'rey':u.id===e.hd?1:caza(u)?n++%2+1:'pie';O(tr.filter(u=>u.g===1),{t:'atacarmover',x:LOMA.x,y:LOMA.y});O(tr.filter(u=>u.g==='pie'),{t:'atacarmover',x:33,y:50});}
  if(e.carga===1&&dt>40){e.carga=2;O(tr.filter(u=>u.g===2||u.g==='pie'),{t:'atacarmover',x:LOMA.x+4,y:LOMA.y+1});not(s,'linea2',false);}
  if(e.carga===2&&(dt>125||(dt>80&&e.hueste<55))){e.carga=3;const G=reyes(s,1.05*m).map(i=>s.ents.get(i));for(const u of G)u.g=3;hu(s,10);O(G.concat(tr.filter(u=>u.g==='rey')),{t:'atacarmover',x:PAL.x-6,y:PAL.y-2});not(s,'reyes',false,'cuerno');}
  for(const u of tr)if(!u.o&&!(u.g==='rey'&&e.carga<3)){const v=s.busca(u,u.g==='pie'?10:14);if(v&&!(v.k==='u'&&v.tf>s.t))s.orden(0,[u.id],{t:'atacar',id:v.id});else{const f=e.huida||!e.campos[1].length||this.r()<.45?foco(s,1,u):{t:'atacarmover',x:PAL.x-3,y:PAL.y-2};if(f)s.orden(0,[u.id],f);}}}
 califa(tr,O){const s=this.s,e=s.esc,dt=cal(s)-e.batalla,cal1=vivo(s,e.h1);
  if(!e.fase){e.fase=1;for(const u of tr){u.losa=0;u.g=u.id===e.h1?'cal1':u.res?'res':u.slot==='guzz'?'izq':u.slot==='ligera'?'der':'van';}}
  if(e.vence||(cal1&&(e.linea<22||cal1.hp<cal1.hpMax*.3))){if(cal1){s.orden(1,[cal1.id],{t:'mover',x:JAEN.x,y:JAEN.y});if(!e.escapa){e.escapa=1;not(s,'huye_c',true);}if(dist(cal1.x,cal1.y,JAEN.x,JAEN.y)<4){marcha(s,[cal1]);e.h1=0;if(!e.vence)li(s,-15);}}if(e.vence){O(tr.filter(u=>u.id!==e.h1&&(!u.o||u.o.t!=='mover')),{t:'mover',x:JAEN.x,y:JAEN.y});return;}}
  if(e.fase===1&&dt>58){e.fase=2;e.tAla=s.t;const I=tr.filter(u=>u.g==='izq'),Dr=tr.filter(u=>u.g==='der');O(I,{t:'mover',x:34,y:40});O(I,{t:'atacarmover',x:31,y:48},true);O(Dr,{t:'mover',x:36,y:62});O(Dr,{t:'atacarmover',x:32,y:53},true);O(tr.filter(u=>u.g==='van'),foco(s,0)||{t:'atacarmover',x:LOMA.x,y:LOMA.y});}
  if(e.fase===2&&cal(s)-e.tAla>50){e.fase=3;O(tr.filter(u=>u.g==='res'&&u.slot==='camello'),foco(s,0)||{t:'atacarmover',x:LOMA.x,y:LOMA.y});}
  for(const u of tr)if(!u.o&&!(u.id===e.h1&&e.escapa)){if(u.g==='cal1'||(u.g==='res'&&!(e.fase===3&&u.slot==='camello'))){const v=s.busca(u,8);if(v)s.orden(1,[u.id],{t:'atacar',id:v.id});continue;}
   const v=s.busca(u,e.fase>=2?14:10);if(v)s.orden(1,[u.id],{t:'atacar',id:v.id});else{const f=foco(s,0,u);if(f&&dist(f.x,f.y,LOMA.x,LOMA.y)<(e.fase>=2?24:16))s.orden(1,[u.id],f);}}}
}
IANavas.prototype.clase='IANavas';RQ.IANavas=IANavas;RQ.V2.sordo(IANavas);
})();
