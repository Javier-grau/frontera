(function(){
const RQ=globalThis.RQ,D=RQ.DATA,T=RQ.T;
/* ================= Jaume I, capítulo 5: Biar, 1244-1245 =================
 p0 = Jaume I, p1 = Musa, alcaide de Biar. Mapa de 96 casillas. Montaña e invierno.
 1) la oferta de los dos ancianos y el chasco ante la puerta; 2) el cerco: tres cerros y la toma de agua; 3) el frío: cabañas, leña y nieve; 4) las cartas.
 Hay dos relojes. El de siempre (s.t) mueve muñecos y economía. El de la historia (esc.cal, de 0 a DUR) va del 15 de septiembre al 28 de febrero: no corre hasta que se acampa y luego avanza RIT por segundo.
 Solo dos barras a la vista: teson (la hueste) y animo (la villa). Reservas, agua, abrigo y leña son causas que las mueven (causas()). fama: 0 conciliador, 100 implacable; solo cambia cuándo y con qué ánimo os habláis. hechos: lo que la gente recuerda. */
const N0=96,DUR=960,RIT=.45,PAUSA=170,SMIG=81,T_FRIO=345,DIAS=166;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const V={x:51.5,y:51.5},RV=9.6,K={x:45,y:45},RK=5.2,SNI={x:77,y:37},LLU={x:31,y:71},ROS={x:69,y:69},FONT={x:35,y:46},INI={x:20,y:21};
const CERROS=[['llu','Santa Llúcia',LLU],['sni','Sant Nicolau',SNI],['ros','El Roser',ROS]];
const VILLAS=[{id:'ontinyent',x:7,y:8,p:0,estilo:2},{id:'castalla',x:87,y:14,p:0,estilo:2},{id:'villena',x:8,y:83,p:1,estilo:2},{id:'banyeres',x:42,y:8,p:1,estilo:2}];
Object.assign(RQ.LUGARES,{ontinyent:{id:'ontinyent',nombre:'Ontinyent',nombreAndalusi:'Untīnyān',nota:'Aquí se retiró el rey tres o cuatro días cuando Biar no le abrió.'},
 castalla:{id:'castalla',nombre:'Castalla',nombreAndalusi:'',nota:'La tenía Abu Zayd, el antiguo gobernador, aliado del rey. Jaume se la cambió después por otros dos lugares.'},
 villena:{id:'villena',nombre:'Villena',nombreAndalusi:'Bilyāna',nota:'Al otro lado de la raya pactada en Almizra: tocaba a Castilla. De aquí llegaban ayuda y víveres a Biar.'},
 banyeres:{id:'banyeres',nombre:'Banyeres',nombreAndalusi:'',nota:'Castillo de la sierra de Mariola, junto a las fuentes del Vinalopó. Que ayudara a Biar es un supuesto del juego.'}});
const RIO=[[44,-2],[38,14],[32,28],[28,40],[24,52],[16,64],[6,72],[-3,75]];
const dRio=(x,y)=>{let m=99;for(let i=1;i<RIO.length;i++){const[a,b]=RIO[i-1],[c,d]=RIO[i],q=lim(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);m=Math.min(m,dist(x,y,a+(c-a)*q,b+(d-b)*q));}return m;};
const NOM={orden:{nom:'Caballero de las órdenes',nota:'El rey llamó también a las órdenes militares.'},peon:{nom:'Peón de la hueste',nota:'Lleva meses durmiendo en una cabaña.'},tort:{nom:'Ballestero de Tortosa',nota:'De los sesenta que trajo Guillem de Montcada.'},
 biar:{nom:'Peón de Biar',nota:'La crónica dice que dentro había setecientos, buenos y bien armados.'},sierra:{nom:'Montañés',nota:'Viene de los valles de al-Azraq. Es un supuesto del juego.'},vecino:{nom:'Vecino armado',nota:'Hasta ayer cuidaba un huerto.'},vill:{nom:'Jinete de Villena',nota:'Ha cruzado la raya de noche.'}};
const den=(x,y)=>dist(x+.5,y+.5,V.x,V.y)<RV||dist(x+.5,y+.5,K.x,K.y)<RK;
function mapa(s){
 const N=s.N,ter=s.ter,rnd=s.rng,id=(x,y)=>y*N+x,M=N-1,yo=s.op.yo;s.base=[{x:SNI.x,y:SNI.y},{x:51,y:52}];
 s.esc={id:'biar',yo,cal:yo?40:0,reservas:yo?90:100,animo:yo?80:88,teson:yo?88:78,nieve:0,fama:50,hechos:{},tregua:0,vista:[[0,V.x,V.y,13]],vistos:[],elec:{},tDlg:0,recuas:0,cortadas:0,perd:[0,0],muro:[],lento:.6,cerros:{llu:0,sni:0,ros:0},cab:0};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=id(x,y);ter[k]=(Math.sin(x*.16+y*.12)+Math.sin(y*.2-x*.09)+rnd()*.5)>.55?T.SECO:T.HIERBA;const r=dRio(x+.5,y+.5);if(r<1.5)ter[k]=T.AGUA;else if(r<2.3)ter[k]=T.TIERRA;if(dist(x+.5,y+.5,V.x,V.y)<RV+1.8||dist(x+.5,y+.5,K.x,K.y)<RK+1)ter[k]=T.TIERRA;}
 for(const[x,y]of[[31,30],[22,56],[40,9]])for(let v=-4;v<=4;v++)for(let u=-4;u<=4;u++){const X=x+u,Y=y+v;if(X>=0&&Y>=0&&dist(X,Y,x,y)<3.4&&ter[id(X,Y)]===T.AGUA)ter[id(X,Y)]=T.VADO;}
 VILLAS.forEach((d,i)=>{const v={id:s.sig++,k:'v',x:d.x,y:d.y,w:4,cx:d.x+2,cy:d.y+2,lore:RQ.LUGARES[d.id],estilo:d.estilo,hp:1100,hpMax:1100,estado:'capitulada',p:d.p,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1,tRec:50+i*17};
  s.ents.set(v.id,v);s.villas.push(v);s.marca(v,v.id);for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const X=d.x+x,Y=d.y+y;if(X<N&&Y<N&&ter[id(X,Y)]<T.AGUA)ter[id(X,Y)]=T.TIERRA;}});
 const libre=new Uint8Array(N*N),camino=L=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],n=dist(a[0],a[1],b[0],b[1])*2;for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u|0,Y=y+v|0;if(X>=0&&Y>=0&&X<N&&Y<N){libre[id(X,Y)]=1;if(ter[id(X,Y)]===T.AGUA)ter[id(X,Y)]=T.VADO;}}const k=id(x|0,y|0);if(ter[k]<=T.TIERRA)ter[k]=T.CAMINO;}}};
 camino([[12,13],[20,21],[31,30],[37,36],[36,46],[40,57],[47,64],[51,62]]);camino([[37,36],[48,35],[57,39],[63,46],[62,51]]);camino([[63,46],[70,40],[77,36],[84,24],[88,19]]);camino([[47,64],[38,68],[30,71],[20,78],[13,84]]);camino([[37,36],[39,24],[41,13]]);camino([[51,62],[58,70],[67,70],[70,60],[62,51]]);camino([[67,70],[74,82],[80,93]]);
 const ed=(slot,x,y,p=1,x2)=>{const e=s.edificio(p,slot,x,y,true);if(x2)Object.assign(e,x2);return e;},cabe=(x,y,w,f)=>{for(let b=0;b<w;b++)for(let a=0;a<w;a++){const X=x+a,Y=y+b;if(X<1||Y<1||X>=M||Y>=M||s.ocup[id(X,Y)]||ter[id(X,Y)]>=T.AGUA||f&&!f(X,Y))return false;}return true;};
 // el castillo cierra la muralla por arriba
 {const a=ed('alcazar',43,43,1,{fig:'castbiar',nom:'Castillo de Biar',nota:'Obra almohade sobre una peña. La torre tiene una bóveda de nervios.'});a.hp=a.hpMax=Math.round(a.hpMax*2);s.esc.alc=a.id;}
 ed('puerta',50,60,1,{nom:'Puerta de abajo',nota:'Da al camino de Villena.'});ed('puerta',60,50,1,{nom:'Puerta del este',nota:'Da al camino de Castalla y a los campamentos del rey.'});
 const an=[];for(let y=36;y<66;y++)for(let x=36;x<66;x++){if(den(x,y)||s.ocup[id(x,y)])continue;let t=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(den(x+a,y+b))t=1;if(t)an.push([x,y,Math.atan2(y-49,x-49)]);}
 an.sort((a,b)=>a[2]-b[2]);an.forEach((q,i)=>ed(i%7===3?'torre':'muralla',q[0],q[1]));for(const e of s.eds)if(e.s.muro||e.slot==='torre')e.hp=e.hpMax=Math.round(e.hpMax*(e.slot==='muralla'?3:e.slot==='puerta'?2.2:1.7));
 s.esc.muro=s.eds.filter(e=>e.s.muro||e.slot==='torre').map(e=>[e.slot,e.x,e.y]);
 ed('templo',52,47,1,{nom:'Mezquita de Biar',nota:'Después de la conquista se convirtió en iglesia.'});ed('cuartel',46,52);ed('almacen',56,52);ed('molino',49,57);ed('caballeriza',54,55,1,{nom:'Corrales',nota:'Para las bestias que han podido entrar.'});ed('huerta',43,50,1,{nom:'Huerto intramuros'});
 for(const[x,y]of[[50,51],[53,51],[56,48],[50,54],[47,56],[57,45],[53,44],[50,48],[52,58],[47,49]])if(cabe(x,y,2,(a,b)=>dist(a+.5,b+.5,V.x,V.y)<RV-.8))ed('casa',x,y);
 s.esc.agua=ed('molino',FONT.x,FONT.y,1,{nom:'Toma de agua',nota:'De aquí sale la acequia que surte a la villa. Si cae, dentro solo queda lo que haya en los aljibes.'}).id;{const a=s.ents.get(s.esc.agua);a.hp=a.hpMax=700;}
 for(const[x,y]of[[33,52],[40,62],[56,66],[66,56],[29,58],[44,70],[62,62]])if(cabe(x,y,3,(a,b)=>!libre[id(a,b)]))ed('huerta',x,y);
 for(const[x,y]of[[36,55],[54,70],[69,53],[27,62]])if(cabe(x,y,2,(a,b)=>!libre[id(a,b)]))ed('casa',x,y,1,{nom:'Casa de labranza'});
 const risco=(x,y)=>{if(x<1||y<1||x>=M||y>=M)return;const k=id(x,y);if(s.ocup[k]||libre[k]||ter[k]>=T.AGUA||s.eds.some(e=>e.plano&&s.dentro(e,x+.5,y+.5)))return;s.nodo('risco',x,y);};
 // la peña del castillo, las faldas de los cerros y las sierras
 for(let i=0;i<34;i++){const a=2.15+i/33*3.65;for(const r of[7.2,8.3])if(r<8||i%2)risco(Math.round(K.x+Math.cos(a)*r-.5),Math.round(K.y+Math.sin(a)*r-.5));}
 for(const[,,c]of CERROS)for(let i=0;i<15;i++){const a=i/15*6.28,r=8.2+.8*Math.sin(i*2.3);if(i%5!==0)risco(Math.round(c.x+Math.cos(a)*r),Math.round(c.y+Math.sin(a)*r));}
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const u=x-y,mar=y<30&&x>50&&x<80&&x+y<90||x+y>152&&Math.abs(u)<42;if(mar&&Math.sin(x*.5+y*.21)+Math.sin(y*.55-x*.3)+rnd()*.3>1.45)risco(x,y);}
 s.jug[0].casa=yo?{x:SNI.x,y:SNI.y}:{x:INI.x+1,y:INI.y+1};s.jug[1].casa={x:51,y:52};
 const pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=M||y>=M)return false;const k=id(x,y);if(s.ocup[k]||ter[k]>=T.AGUA||libre[k]||dist(x,y,V.x,V.y)<RV+4||dist(x,y,K.x,K.y)<RK+3||CERROS.some(c=>dist(x,y,c[2].x,c[2].y)<7.4)||dist(x,y,INI.x,INI.y)<5||s.eds.some(e=>e.plano&&s.dentro(e,x+.5,y+.5)))return false;s.nodo(t,x,y);return true;};
 const grupo=(t,gx,gy,n)=>{let c=0;for(let r=0;r<8&&c<n;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(c<n&&Math.max(Math.abs(u),Math.abs(v))===r&&pon(t,gx+u,gy+v))c++;};
 const monte=(t,gx,gy,n,r)=>{for(let i=0;i<n;i++){const q=Math.sqrt(rnd())*r,g=rnd()*6.28;pon(rnd()<.8?t:'encina',gx+Math.cos(g)*q,gy+Math.sin(g)*q);}};
 grupo('oveja',86,44,8);grupo('olivo',72,48,8);grupo('oro',87,34,6);grupo('piedra',70,28,6);monte('pino',88,52,46,5);monte('pino',66,30,40,4);monte('encina',84,28,24,3);grupo('oveja',78,60,7);grupo('oveja',62,78,7);grupo('olivo',78,74,8);monte('pino',82,66,46,5);grupo('oro',58,80,5);
 grupo('olivo',40,75,8);grupo('oveja',26,46,7);monte('encina',18,40,60,6);monte('pino',62,14,90,9);monte('pino',50,24,50,6);monte('encina',50,86,60,7);monte('pino',86,86,60,7);monte('encina',30,88,50,6);monte('pino',10,34,50,6);monte('pino',20,8,40,5);grupo('piedra',46,72,5);monte('encina',10,56,40,5);
 for(let i=0;i<300;i++){const x=rnd()*N|0,y=rnd()*N|0;if(VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<5))continue;pon(rnd()<.55?'pino':rnd()<.6?'encina':'olivo',x,y);}
 const tropa=(p,slot,n,x,y,x2)=>refuerzo(s,p,slot,n,x,y,x2);
 if(!yo){tropa(0,'pesada',5,20,20);tropa(0,'ligera',4,17,21);tropa(0,'elite',4,21,17,NOM.orden);s.esc.h0=jefe(s,0,'Jaume I',22,22,640,'Rey de Aragón, treinta y seis años. Si cae, se acaba el cerco.');}
 else{planta(s,SNI);tropa(0,'pesada',5,74,42);tropa(0,'elite',4,72,40,NOM.orden);tropa(0,'ligera',3,75,45);s.esc.h0=jefe(s,0,'Jaume I',78,41,560,'Rey de Aragón. Cree que le ibas a entregar la villa.');}
 tropa(1,'aldeano',yo?12:8,52,53);tropa(1,'lancero',yo?14:13,57,50,NOM.biar);tropa(1,'tirador',yo?12:12,50,56);tropa(1,'ligera',yo?4:3,46,60);tropa(1,'elite',yo?4:3,48,49,{nom:'Guardia del castillo'});tropa(1,'asedio',1,56,57,{nom:'Algarrada',nota:'Máquina ligera de los defensores.'});
 s.esc.h1=jefe(s,1,'Musa',51,50,yo?540:480,'Alcaide de Biar. Jaume lo llama Musa Almoràvit.');
 for(const j of s.jug){j.epoca=3;j.veto=['traductores'];Object.assign(j.res,j.i?{alimento:420,madera:380,piedra:240,oro:260}:{alimento:380,madera:320,piedra:180,oro:300});}
 for(const j of s.jug)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(j.i===0?dist(x,y,INI.x,INI.y)<12||dist(x,y,V.x,V.y)<14||VILLAS.some(v=>!v.p&&dist(v.x+2,v.y+2,x,y)<7):dist(x,y,V.x,V.y)<21||dist(x,y,FONT.x,FONT.y)<8||VILLAS.some(v=>v.p&&dist(v.x+2,v.y+2,x,y)<7))j.exp[id(x,y)]=1;
}
/* ---------- utilidades ---------- */
function jefe(s,p,n,x,y,hp,nota){const l=s.libreCerca(x|0,y|0)||{x:x|0,y:y|0},u=s.unidad(p,'pesada',l.x+.5,l.y+.5);Object.assign(u,{heroe:n,hp,hpMax:hp,nota});return u.id;}
const vivo=(s,id)=>{const o=s.ents.get(id);return o&&o.hp>0?o:null;};
const ani=(s,d)=>{if(s.esc.toma===undefined)s.esc.animo=lim(s.esc.animo+d,0,100);},viv=(s,d)=>{s.esc.reservas=lim(s.esc.reservas+d,0,100);},tes=(s,d)=>{if(s.esc.toma===undefined)s.esc.teson=lim(s.esc.teson+d,0,100);};
const hec=(s,k)=>{s.esc.hechos[k]=1;};
/* Gesto: k>0 implacable, k<0 conciliador. Mueve las dos barras en el mismo sentido: lo que anima a los tuyos endurece al rival, y al revés.
   Dos excepciones: a una villa sin esperanza la dureza la hunde, y a unos vecinos con hambre les alivia que se hable. */
const perdida=s=>s.esc.reservas<18||s.esc.reservas<32&&!vivo(s,s.esc.agua),hambrienta=s=>s.esc.reservas<35;
function gesto(s,k){const e=s.esc;e.fama=lim(e.fama+k*8,0,100);
 if(e.yo===0){tes(s,k*3);ani(s,k>0&&perdida(s)?-k*3.5:k*2.8);}else{ani(s,k<0&&hambrienta(s)?-k*2:k*3);tes(s,k>0&&e.teson<30?-k*2:k*2.4);}}
const tropas=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano');
const dentro=(u,m=0)=>dist(u.x,u.y,V.x,V.y)<RV+m;
const villasDe=(s,p)=>s.villas.filter(v=>v.p===p&&v.estado==='capitulada'&&v.rendida<0);
function refuerzo(s,p,slot,n,x,y,x2,obj){const ids=[];n=Math.round(n);for(let i=0;i<n;i++){const l=s.libreCerca((x|0)+i%5,(y|0)+(i/5|0));if(l){const u=s.unidad(p,slot,l.x+.5,l.y+.5);if(x2)Object.assign(u,x2);ids.push(u.id);}}if(obj&&ids.length)s.orden(p,ids,obj,false,true);return ids;}
const quita=(s,p,slot,n)=>{for(const u of s.uds)if(n>0&&u.p===p&&u.slot===slot&&u.hp>0&&!u.heroe&&!u.recua&&!u.paz){n--;s.mata(u,-1);}};
const marcha=(s,L)=>{for(const u of L){u.hp=0;s.ents.delete(u.id);}if(L.length){s.uds=s.uds.filter(u=>!L.includes(u));s.sucio=true;}return L.length;};
const not=(s,m,bien,son)=>s.ev.push({t:'noticia',p:s.esc.yo,m,bien,son});
const manda=(s,p,L,o)=>{if(L.length)s.orden(p,L.map(u=>u.id),o,false,true);};
const hueco=(s,x,y,w)=>{const ok=(X,Y)=>{for(let b=0;b<w;b++)for(let a=0;a<w;a++){const x=X+a,y=Y+b;if(x<1||y<1||x>=s.N-1||y>=s.N-1||s.ocup[y*s.N+x]||s.ter[y*s.N+x]>=T.AGUA)return false;}return !s.eds.some(e=>e.plano&&X<e.x+e.w&&X+w>e.x&&Y<e.y+e.w&&Y+w>e.y);};for(let r=0;r<14;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.max(Math.abs(a),Math.abs(b))===r&&ok(x+a,y+b))return{x:x+a,y:y+b};return null;};
const paga=(r,n)=>({si:s=>s.jug[s.esc.yo].res[r]>=n,c:s=>{s.jug[s.esc.yo].res[r]-=n;}});
const sii=f=>({si:f,c:()=>{}});
const op=(h,p)=>p?{si:p.si,h:s=>{p.c(s);h(s);}}:{h};
const el=(k,v,f)=>s=>{s.esc.elec[k]=v;if(f)f(s);};
const caza=u=>u.s.clase==='caballeria';
const cal=s=>s.esc.cal===undefined?s.t:s.esc.cal;
const real=s=>s.esc.real||SNI;
const p0en=(s,c,r=8)=>tropas(s,0).filter(u=>dist(u.x,u.y,c.x,c.y)<r).length,p1en=(s,c,r=8)=>tropas(s,1).filter(u=>dist(u.x,u.y,c.x,c.y)<r).length;
const cerrados=s=>Object.values(s.esc.cerros).filter(Boolean).length;
/* el campamento de invierno: tienda real y unas pocas cabañas */
function planta(s,c){const e=s.esc;if(e.real)return;e.real={x:c.x,y:c.y};e.tReal=s.t;e.cal=Math.max(cal(s),e.yo?0:SMIG);const p=(slot,x,y,x2)=>{const h=hueco(s,x,y,RQ.edi('castilla',slot).w);if(!h)return null;const q=s.edificio(0,slot,h.x,h.y,true);if(x2)Object.assign(q,x2);return q;};
 for(const n of s.nodos.slice())if(dist(n.x,n.y,c.x,c.y)<7.6&&n.tipo!=='risco'){n.q=0;s.ents.delete(n.id);s.ocup[n.y*s.N+n.x]=0;}s.nodos=s.nodos.filter(n=>n.q>0);
 e.campo0=p('alcazar',c.x-2,c.y-2).id;p('cuartel',c.x-6,c.y-3);p('caballeriza',c.x+3,c.y+1);p('almacen',c.x+3,c.y-4);p('molino',c.x-1,c.y+4);p('casa',c.x-4,c.y+3);p('casa',c.x,c.y-5);p('casa',c.x+4,c.y+5);p('taller',c.x-2,c.y-8);
 s.jug[0].casa={x:c.x,y:c.y};refuerzo(s,0,'aldeano',10,c.x+1,c.y+7);refuerzo(s,0,'lancero',e.yo?9:11,c.x-6,c.y+3,NOM.peon);refuerzo(s,0,'tirador',e.yo?6:6,c.x-6,c.y+5);if(e.yo===0){e.vista=e.vista.concat([[0,c.x,c.y,9]]);s.jug[0].res.madera+=120;not(s,'real',true,'cuerno');}}
/* abrigo: cada cabaña cubre a cinco personas, la tienda real a diez */
const abrigo=s=>{const L=s.uds.filter(u=>u.p===0&&u.hp>0).length,c=s.eds.filter(b=>b.p===0&&b.slot==='casa'&&b.obra>=1&&b.hp>0).length;return L?Math.min(1,(10+c*5)/L):1;};
const faltan=s=>{const L=s.uds.filter(u=>u.p===0&&u.hp>0).length,c=s.eds.filter(b=>b.p===0&&b.slot==='casa'&&b.obra>=1&&b.hp>0).length;return Math.max(0,Math.ceil((L-10-c*5)/5));};
const abr=s=>100*abrigo(s)*(s.esc.sinLena?.45:1);
/* ---------- la entrega, por pasos: contacto, tregua, condiciones y llaves ---------- */
const parla=s=>{const e=s.esc;return !!(e.tregua>s.t||e.tCond);};
const recoge=s=>{for(const u of s.uds)if(u.o&&(u.o.t==='atacar'||u.o.t==='atacarmover'||u.slot!=='aldeano')){u.o=null;u.ruta=null;u.obj=null;u.cola=null;}s.proy=[];};
function pacta(s,d){const e=s.esc;e.ntr=1;e.tregua=s.t+d;e.calma=e.tregua;e.tCond=s.t+d-12;e.tTreg=s.t;recoge(s);manda(s,1,tropas(s,1).filter(u=>!dentro(u,-1)&&u.id!==e.h1),{t:'mover',x:52,y:53});if(e.yo)manda(s,0,tropas(s,0).filter(u=>dist(u.x,u.y,V.x,V.y)<RV+9),{t:'mover',x:real(s).x-4,y:real(s).y+6});not(s,'tregua',null,'cuerno');}
function rompe(s,quien){const e=s.esc;e.tregua=0;e.calma=0;e.tCond=0;e.tNo=s.t+(e.yo?230:140);if(quien)not(s,quien,null,'cuerno');}
function entrega(s,m){const e=s.esc;if(!RQ.V2.toma(s,m,m==='alcazar'?4:16))return;e.tCond=0;if(m==='alcazar'){RQ.V2.rinde(s,1);RQ.V2.pendones(s,1,'castilla');return;}RQ.V2.pendones(s,1,'castilla');
 const L=tropas(s,1).filter(u=>u.id!==e.h1),h=vivo(s,e.h1);
 if(m==='fuera'){const A=s.uds.filter(u=>u.p===1&&u.hp>0&&u.slot==='aldeano');for(const u of A.concat(L))u.paz=1;refuerzo(s,1,'aldeano',Math.max(4,18-A.length),50,57,{paz:1,nom:'Vecino de Biar'});manda(s,1,s.uds.filter(u=>u.p===1&&u.hp>0),{t:'mover',x:14,y:82});not(s,'columna',null);}
 else{marcha(s,L.slice(0,Math.max(0,L.length-4)));const F=s.eds.filter(b=>b.p===1&&b.slot==='huerta'&&b.hp>0&&dist(b.cx,b.cy,V.x,V.y)>RV);for(const f of F.slice(0,6))refuerzo(s,1,'aldeano',2,50,61,{paz:1,nom:'Labradora de Biar'},{t:'mover',x:f.cx,y:f.cy+2});if(h){h.paz=1;manda(s,1,[h],{t:'mover',x:63,y:52});}not(s,'vuelven',true);}
 if(e.yo===1||m==='alcazar')return;const r=vivo(s,e.h0);if(r)manda(s,0,[r],{t:'mover',x:66,y:52});}
/* ---------- decisiones ----------
 si: cuándo sale · esp: segundos desde la anterior (por defecto PAUSA) · hasta: fecha en que ya no tiene sentido · fin: después de la entrega, con esp propio */
const NI=80;
const DLG={
 viejos:{yo:0,si:s=>s.t>3,op:[op(el('viejos','cien',s=>{s.jug[0].res.oro+=60;})),op(el('viejos','todos',s=>{refuerzo(s,0,'lancero',6,15,19,NOM.peon);tes(s,-4);}))]},
 puerta:{yo:0,esp:0,si:s=>s.t>8&&!!s.esc.cerca,op:[op(el('puerta','volver',s=>{tes(s,-2);manda(s,0,tropas(s,0),{t:'mover',x:30,y:27});})),op(el('puerta','cargar',s=>{hec(s,'carga');gesto(s,2);quita(s,1,'lancero',3);quita(s,0,'pesada',2);}))]},
 cerro:{yo:0,esp:0,si:s=>{const h=vivo(s,s.esc.h0);return s.esc.vistos.includes('puerta')&&(!!h&&dist(h.x,h.y,V.x,V.y)>31&&s.t-s.esc.tDlg>14||s.t-s.esc.tDlg>50);},op:[op(el('cerro','castalla',s=>{planta(s,SNI);manda(s,0,tropas(s,0).filter(u=>!u.o&&dist(u.x,u.y,SNI.x,SNI.y)>20),{t:'mover',x:SNI.x-6,y:SNI.y+3});})),op(el('cerro','roser',s=>{planta(s,ROS);ani(s,-3);manda(s,0,tropas(s,0).filter(u=>!u.o&&dist(u.x,u.y,ROS.x,ROS.y)>20),{t:'mover',x:ROS.x-1,y:ROS.y-5});}))]},
 casas:{yo:0,esp:110,si:s=>!!s.esc.real&&(s.uds.filter(u=>u.p===0&&u.slot==='aldeano'&&u.o).length>=4||s.t>s.esc.tReal+160),op:[
  op(el('casas','cabanas',s=>{pinos(s);}),paga('madera',120)),op(el('casas','maquina',s=>{s.esc.maq=cal(s)+75;}),paga('madera',150)),op(el('casas','todo',s=>{pinos(s);s.esc.maq=cal(s)+130;tes(s,-6);}),paga('madera',230))]},
 agua:{yo:0,si:s=>!!s.esc.real&&!!vivo(s,s.esc.agua)&&(p0en(s,FONT,13)>0||cerrados(s)>=2||cal(s)>235),op:[op(el('agua','desviar',s=>{const a=vivo(s,s.esc.agua);a.hp=Math.min(a.hp,Math.max(60,a.hp*.3));refuerzo(s,0,'lancero',4,33,41,NOM.peon,{t:'atacar',id:a.id});gesto(s,1);})),op(el('agua','dejar',s=>{s.esc.promesa=1;s.esc.tAgua=s.t;const a=vivo(s,s.esc.agua);if(a)a.paz=1;gesto(s,-2);not(s,'agua_no',null);}))]},
 rio:{yo:0,esp:115,si:s=>s.esc.xag>0&&s.t-s.esc.xag>95&&cal(s)<640,antes:cantaros,op:[
  op(el('rio','dejar',s=>{hec(s,'rio_deja');gesto(s,-2);viv(s,7);s.esc.beben=1;})),
  op(el('rio','guardia',s=>{hec(s,'rio_corta');tes(s,-4);viv(s,-4);for(const u of s.uds)if(u.cantaro)s.orden(1,[u.id],{t:'mover',x:50,y:62},false,true);})),
  op(el('rio','tirar',s=>{hec(s,'rio_mata');gesto(s,2);viv(s,-7);let n=3;for(const u of s.uds.slice())if(u.cantaro&&u.hp>0){if(n-->0)s.mata(u,-1);else s.orden(1,[u.id],{t:'mover',x:50,y:62},false,true);}}))]},
 acequia:{yo:0,si:s=>s.esc.elec.agua==='dejar'&&!!vivo(s,s.esc.agua)&&s.t-s.esc.tAgua>200&&cal(s)<620,op:[op(el('acequia','cumplir',s=>{hec(s,'agua_cumple');tes(s,-5);ani(s,-3);})),op(el('acequia','romper',s=>{const a=vivo(s,s.esc.agua);gesto(s,2);if(a)s.mata(a,-1);}))]},
 montcada:{yo:0,si:s=>!!s.esc.real&&(cerrados(s)>=2&&cal(s)>300||cal(s)>345),op:[op(el('montcada','llucia',s=>{refuerzo(s,0,'tirador',7,30,73,NOM.tort);refuerzo(s,0,'lancero',3,33,70,NOM.peon);}),sii(s=>p1en(s,LLU)<4)),op(el('montcada','real',s=>{const c=real(s);refuerzo(s,0,'tirador',9,c.x-5,c.y+6,NOM.tort);tes(s,2);}))]},
 arrieros:{yo:0,hasta:560,si:s=>s.esc.cortadas>=1&&cal(s)>330,op:[
  op(el('arrieros','soltar',s=>{hec(s,'arr_suelta');s.jug[0].res.alimento+=70;gesto(s,-1);})),
  op(el('arrieros','guardar',s=>{hec(s,'arr_guarda');s.jug[0].res.alimento+=140;s.jug[0].res.oro+=60;s.esc.queja=cal(s)+55;})),
  op(el('arrieros','colgar',s=>{hec(s,'arr_cuelga');s.jug[0].res.alimento+=140;s.esc.miedo=1;gesto(s,3);s.esc.queja=cal(s)+35;}))]},
 nieve:{yo:0,si:s=>cal(s)>468,op:[op(el('nieve','repartir',s=>{tes(s,7);}),paga('madera',160)),op(el('nieve','licenciar',s=>{licencia(s,'lancero',4);licencia(s,'tirador',2);s.jug[0].res.alimento+=120;tes(s,3);ani(s,4);}),sii(s=>tropas(s,0).filter(u=>u.slot==='lancero').length>=4&&tropas(s,0).filter(u=>u.slot==='tirador').length>=2)),op(el('nieve','aguantar',s=>{tes(s,-6);}))]},
 asalto:{yo:0,si:s=>cal(s)>550&&(!!s.esc.brecha||cerrados(s)===3)||cal(s)>600,op:[op(el('asalto','todos',s=>{const c=real(s);refuerzo(s,0,'elite',5,c.x-6,c.y+4,NOM.orden);refuerzo(s,0,'pesada',3,c.x-7,c.y+2);gesto(s,1);s.jug[0].res.alimento=Math.max(0,s.jug[0].res.alimento-150);})),op(el('asalto','hambre',s=>{tes(s,-5);viv(s,-6);}))]},
 trato:{yo:0,rep:1,esp:100,si:s=>habla0(s),op:[
  op(el('trato','tregua',s=>{gesto(s,-1);pacta(s,s.esc.ntr?120:200);})),
  op(el('trato','seguir',s=>{s.esc.tCond=s.t+110;hec(s,'sin_tregua');tes(s,2);not(s,'sin_tregua',null);})),
  op(el('trato','nada',s=>{gesto(s,2);s.esc.dura=1;s.esc.tNo=s.t+150;}))]},
 mercado:{yo:0,esp:60,si:s=>s.esc.tregua>s.t&&s.t-s.esc.tTreg>70&&s.esc.tCond-s.t>30,op:[
  op(el('mercado','dejar',s=>{s.jug[0].res.oro+=120;viv(s,8);hec(s,'mercado');gesto(s,-1);})),
  op(el('mercado','cerrar',s=>{tes(s,-3);ani(s,-3);})),
  op(el('mercado','entrar',s=>{hec(s,'tregua_rota');gesto(s,3);const g=s.eds.find(b=>b.p===1&&b.slot==='puerta'&&b.y<55&&b.hp>0),G=g||{cx:61,cy:51};for(const u of tropas(s,1).filter(u=>!u.heroe).sort((a,b)=>dist(a.x,a.y,G.cx,G.cy)-dist(b.x,b.y,G.cx,G.cy)).slice(0,4))s.mata(u,0);if(g)s.mata(g,-1);rompe(s,'rota');}))]},
 condic:{yo:0,rep:1,esp:25,si:s=>s.esc.tCond>0&&s.t>s.esc.tCond,op:[
  op(el('condic','cartas',s=>{hec(s,'cartas');gesto(s,-2);entrega(s,'cartas');})),
  op(el('condic','arrabal',s=>{if(s.esc.animo<=tope(s,38)){hec(s,'arrabal');gesto(s,1);entrega(s,'arrabal');}else{gesto(s,1);rompe(s,'niega');}})),
  op(el('condic','fuera',s=>{if(s.esc.animo<=tope(s,24)){hec(s,'fuera');gesto(s,2);s.jug[0].res.oro+=300;entrega(s,'fuera');}else{gesto(s,2);rompe(s,'niega');}}))]},
 botin:{yo:0,fin:1,esp:28,si:s=>s.esc.como!=='fuera',op:[
  op(el('botin','pagar',s=>{tes(s,6);}),paga('oro',300)),
  op(el('botin','noche',s=>{hec(s,'saqueo');gesto(s,2);s.jug[0].res.oro+=350;for(const b of s.eds.filter(b=>b.p===1&&b.slot==='casa'&&b.hp>0).slice(0,3))s.mata(b,-1);})),
  op(el('botin','nada',s=>{hec(s,'sin_botin');gesto(s,-1);tes(s,-9);}))]},
 castalla:{yo:0,fin:1,esp:38,si:()=>true,op:[op(el('castalla','cambio',s=>{hec(s,'cambio');gesto(s,-1);})),op(el('castalla','tomar',s=>{hec(s,'castalla');gesto(s,2);s.jug[0].res.oro+=200;}))]},
 azraq:{yo:0,fin:1,esp:38,si:()=>true,op:[op(el('azraq','firmar',s=>{gesto(s,-1);})),op(el('azraq','guerra',s=>{gesto(s,2);}))]},
 regne:{yo:0,fin:1,esp:38,si:()=>true,op:[op(el('regne','todos',s=>{gesto(s,-1);})),op(el('regne','aragon',s=>{gesto(s,1);}))]},
 // --- Musa ---
 viejos1:{yo:1,si:s=>s.t>4,op:[op(el('viejos1','negar',s=>{gesto(s,1);ani(s,3);})),op(el('viejos1','oir',s=>{hec(s,'oir');gesto(s,-1);viv(s,8);}))]},
 ancianos1:{yo:1,esp:110,si:s=>cal(s)>88,op:[op(el('ancianos1','casa',s=>{hec(s,'anc_casa');gesto(s,-1);})),op(el('ancianos1','torre',s=>{hec(s,'anc_torre');ani(s,-2);})),op(el('ancianos1','echar',s=>{hec(s,'anc_fuera');gesto(s,2);s.esc.chivato=1;}))]},
 agua1:{yo:1,si:s=>cal(s)>150||s.jug[1].est.perdidas>4,op:[op(el('agua1','aljibes',s=>{viv(s,10);s.esc.aljibe=1;}),paga('piedra',120)),op(el('agua1','guardia',s=>{refuerzo(s,1,'lancero',5,37,49,NOM.biar);}))]},
 sierra1:{yo:1,esp:120,hasta:640,si:s=>s.esc.tSierra>0&&s.t-s.esc.tSierra>125&&s.uds.some(u=>u.nom===NOM.sierra.nom&&u.hp>0),op:[
  op(el('sierra1','pagar',s=>{ani(s,1);hec(s,'sierra_paga');}),paga('oro',120)),op(el('sierra1','callar',s=>{viv(s,-7);ani(s,-3);})),op(el('sierra1','echar',s=>{gesto(s,1);marcha(s,s.uds.filter(u=>u.nom===NOM.sierra.nom));}))]},
 villena1:{yo:1,hasta:520,si:s=>cal(s)>215,op:[op(el('villena1','trigo',s=>{const v=s.villas.find(v=>v.lore.id==='villena');if(v&&v.p===1)for(let i=0;i<3;i++)recua(s,v,6);}),{si:s=>s.jug[1].res.oro>=120&&!s.esc.cerros.llu&&s.villas.some(v=>v.lore.id==='villena'&&v.p===1),c:s=>{s.jug[1].res.oro-=120;}}),op(el('villena1','gente',s=>{refuerzo(s,1,'ligera',5,14,86,NOM.vill,{t:'mover',x:51,y:56});}),paga('oro',120)),op(el('villena1','nada',s=>{ani(s,-3);}))]},
 cautivo1:{yo:1,hasta:560,si:s=>cal(s)>285&&s.jug[1].est.bajas>=8,op:[
  op(el('cautivo1','volver',s=>{hec(s,'caut_vuelve');gesto(s,-2);})),op(el('cautivo1','rescate',s=>{hec(s,'caut_rescate');s.jug[1].res.oro+=180;ani(s,2);})),op(el('cautivo1','colgar',s=>{hec(s,'caut_cuelga');gesto(s,3);}))]},
 infante1:{yo:1,hasta:430,si:s=>cal(s)>300&&s.op.semilla%2===0,op:[op(el('infante1','carta',s=>{ani(s,4);s.esc.tInf=s.t+90;}),paga('oro',80)),op(el('infante1','no',s=>{ani(s,-2);}))]},
 azraq1:{yo:1,hasta:470,si:s=>cal(s)>300&&s.op.semilla%2===1,op:[op(el('azraq1','pedir',s=>{refuerzo(s,1,'tirador',6,44,14,NOM.sierra,{t:'mover',x:50,y:56});refuerzo(s,1,'lancero',3,42,16,NOM.sierra,{t:'mover',x:50,y:57});s.esc.tSierra=s.t;})),op(el('azraq1','solo',s=>{ani(s,4);}))]},
 fonevol1:{yo:1,hasta:560,si:s=>cal(s)>330&&s.uds.some(u=>u.p===0&&u.slot==='asedio'&&u.hp>0),op:[op(el('fonevol1','salir',s=>{const m=s.uds.find(u=>u.p===0&&u.slot==='asedio'&&u.hp>0);if(m)s.mata(m,1);quita(s,1,'lancero',3);tes(s,-4);})),op(el('fonevol1','reforzar',s=>{for(const b of s.eds)if(b.p===1&&b.s.muro)b.hp=b.hpMax=Math.round(b.hpMax*1.25);}),paga('madera',140))]},
 nieve1:{yo:1,si:s=>cal(s)>478,op:[op(el('nieve1','aljibes',s=>{viv(s,s.esc.aljibe?16:9);})),op(el('nieve1','quemar',s=>{hec(s,'cabanas');const C=s.eds.filter(b=>b.p===0&&b.slot==='casa'&&b.hp>0).slice(0,2);for(const b of C)s.mata(b,1);quita(s,1,'lancero',2);quita(s,1,'ligera',1);gesto(s,1);tes(s,-8);}),sii(s=>s.eds.filter(b=>b.p===0&&b.slot==='casa'&&b.hp>0).length>1))]},
 hambre1:{yo:1,hasta:700,si:s=>cal(s)>545&&s.esc.reservas<62,op:[op(el('hambre1','repartir',s=>{hec(s,'reparte');ani(s,8);viv(s,-9);})),op(el('hambre1','soldados',s=>{hec(s,'soldados');viv(s,6);ani(s,-8);})),op(el('hambre1','bocas',s=>{hec(s,'bocas');viv(s,13);ani(s,-5);s.esc.fama=lim(s.esc.fama+16,0,100);const L=refuerzo(s,1,'aldeano',7,50,62,{paz:1,nom:'Vecino de Biar',va:1},{t:'mover',x:14,y:82});}))]},
 enviado1:{yo:1,rep:1,esp:100,si:s=>habla1(s),op:[
  op(el('enviado1','tregua',s=>{gesto(s,-1);pacta(s,s.esc.ntr?120:200);})),
  op(el('enviado1','muralla',s=>{hec(s,'sin_tregua');s.esc.tCond=s.t+110;not(s,'sin_tregua',null);})),
  op(el('enviado1','piedras',s=>{hec(s,'piedras');gesto(s,2);s.esc.tNo=s.t+190;}))]},
 mercado1:{yo:1,esp:60,si:s=>s.esc.tregua>s.t&&s.t-s.esc.tTreg>70&&s.esc.tCond-s.t>30,op:[
  op(el('mercado1','comprar',s=>{viv(s,14);hec(s,'mercado');gesto(s,-1);}),paga('oro',100)),op(el('mercado1','cerrar',s=>{ani(s,-4);tes(s,-3);})),
  op(el('mercado1','quemar',s=>{hec(s,'tregua_rota');gesto(s,3);s.esc.ardio=[s.eds.filter(b=>b.p===0&&b.slot==='casa'&&b.hp>0).length,s.uds.some(u=>u.p===0&&u.slot==='asedio'&&u.hp>0)?1:0];for(const b of s.eds.filter(b=>b.p===0&&b.slot==='casa'&&b.hp>0).slice(0,3))s.mata(b,1);for(const u of s.uds.filter(u=>u.p===0&&u.slot==='asedio'&&u.hp>0).slice(0,1))s.mata(u,1);rompe(s,'rota');}))]},
 trato1:{yo:1,rep:1,esp:25,si:s=>s.esc.tCond>0&&s.t>s.esc.tCond,op:[op(el('trato1','cartas',s=>{if(acepta(s)){hec(s,'cartas');entrega(s,'cartas');}else{ani(s,-4);tes(s,2);rompe(s,'nojaume');}})),op(el('trato1','fuera',s=>{hec(s,'fuera');entrega(s,'fuera');})),op(el('trato1','resistir',s=>{gesto(s,1);rompe(s,'sigue');}))]},
 libre1:{yo:1,fin:1,si:s=>!!s.esc.libre,op:[op(el('libre1','a',s=>{hec(s,'lib_a');gesto(s,-1);})),op(el('libre1','b',s=>{hec(s,'lib_b');gesto(s,1);})),op(el('libre1','c',s=>{hec(s,'lib_c');}))]},
 clausula1:{yo:1,fin:1,esp:30,si:s=>s.esc.como==='cartas',op:[op(el('clausula1','ley',()=>{})),op(el('clausula1','agua',()=>{})),op(el('clausula1','mezquita',()=>{}))]},
 camino1:{yo:1,fin:1,esp:42,si:s=>s.esc.como==='fuera',op:[op(el('camino1','villena',()=>{})),op(el('camino1','granada',()=>{}))]},
 armas1:{yo:1,fin:1,esp:38,si:s=>!s.esc.libre&&s.esc.como!=='fuera',op:[op(el('armas1','entregar',s=>{gesto(s,-1);hec(s,'arm_entrega');})),op(el('armas1','esconder',s=>{gesto(s,1);hec(s,'arm_esconde');}))]},
 musa1:{yo:1,fin:1,esp:38,si:s=>!s.esc.libre&&s.esc.como!=='fuera',op:[op(el('musa1','quedarse',()=>{})),op(el('musa1','irse',()=>{}))]}
};
const licencia=(s,k,n)=>marcha(s,tropas(s,0).filter(u=>u.slot===k&&!u.heroe).slice(0,n));
function pinos(s){const c=real(s);for(const[a,b]of[[-7,6],[6,-7],[7,4]]){const h=hueco(s,c.x+a,c.y+b,2);if(h)s.edificio(0,'casa',h.x,h.y,true);}}
/* cinco vecinos con cántaros bajan al río: salen antes de que se abra la decisión, para que se vean */
function cantaros(s){refuerzo(s,1,'aldeano',5,48,63,{paz:1,cantaro:1,nom:'Vecina con cántaros',nota:'Baja al río porque la acequia está cortada. Es un supuesto del juego.'},{t:'mover',x:30,y:41});s.esc.noche=s.t+60;not(s,'cantaros',null);return 24;}
/* cuándo se habla. La fama solo hace esto: al conciliador le hablan antes; al implacable, más tarde, pero con ellos más hundidos */
const umbral=s=>s.esc.dura?24:lim(46-(s.esc.fama-50)*.3,30,60),cuando=s=>655+(s.esc.fama-50)*1.3;
const tope=(s,b)=>b+(s.esc.fama-50)*.2;
const habla0=s=>{const e=s.esc;return !parla(s)&&!(e.tNo>s.t)&&cal(s)>cuando(s)&&e.animo<=umbral(s)&&!s.uds.some(u=>u.p===0&&u.hp>0&&u.slot!=='aldeano'&&dentro(u,-2));};
const habla1=s=>{const e=s.esc;return !parla(s)&&!(e.tNo>s.t)&&(cal(s)>cuando(s)||cal(s)>470&&e.animo<30)&&!s.uds.some(u=>u.p===0&&u.hp>0&&u.slot!=='aldeano'&&dentro(u,-2));};
/* lo que pesa en la mesa cuando Musa pide cartas: tres de cuatro; una menos si le temen y una más si rompió la tregua */
const razones=s=>[['Su hueste está cansada: 48 o menos',s.esc.teson<=48,'que su barra baje de 48'],['Le has quemado 3 cabañas',s.esc.cab>=3,'quemarle 3 cabañas'],['Tiene dos cerros sin cerrar',cerrados(s)<=1,'abrirle dos cerros'],['Conservas la toma de agua',!!vivo(s,s.esc.agua),'la toma de agua, que ya has perdido']];
const pide=s=>3-(s.esc.fama>=74?1:0)+(s.esc.hechos.tregua_rota?1:0);
const acepta=s=>razones(s).filter(r=>r[1]).length>=pide(s);
function remata(s){if(s.esc.libre){const m=s.esc.libre;s.acaba(1,m);return;}const e=s.esc,c=e.como,F=c==='alcazar'?'asalto':c;if(e.yo===0)s.acaba(0,c==='cartas'&&e.hechos.saqueo?'rotas':F);else s.acaba(c==='cartas'?1:0,c==='cartas'?'cartas1':'fuera1');}
function recua(s,v,q){const l=s.libreCerca(v.cx-3|0,v.cy-3|0);if(l){const u=s.unidad(1,'aldeano',l.x+.5,l.y+.5);u.recua=q;}}
/* ---------- por qué se mueve cada barra ---------- [frase, signo, clave de aviso] */
function causas(s,p){const e=s.esc,o=[],n=cerrados(s);if(e.toma!==undefined)return[['La guerra ha terminado aquí',0]];
 if(e.tregua>s.t)o.push(['Hay tregua: nadie pelea',1]);
 if(p){const r=e.reservas;o.push(r>75?['Tienen pan de sobra',1]:r>55?['Tienen pan para unas semanas',0]:r>30?['El pan empieza a faltar',-1,'pan']:r>8?['Queda pan para muy poco',-2,'pan']:['No queda pan',-3,'pan']);
  if(!vivo(s,e.agua))o.push(['La acequia está cortada y beben de los aljibes',-1,'sed']);if(n)o.push([n===1?'Un cerro cerrado de tres':n===2?'Dos cerros cerrados de tres':'Los tres cerros están cerrados',-1,'cerco']);
  if(e.yo===1&&cal(s)>230&&s.t-(e.sale||0)>200)o.push(['Hace días que nadie sale a romper el cerco',-1,'encierro']);
  if(e.cerros.llu)o.push(['No pasa nadie desde Villena',-1,'cerco']);if(e.brecha)o.push(['Hay una brecha en la muralla',-1,'cerco']);if(s.uds.some(u=>u.p===0&&!u.paz&&dentro(u,-1)))o.push(['Hay soldados del rey dentro de la villa',-2,'dentro']);}
 else{o.push(['Llevan meses lejos de casa',-1,'tiempo']);if(cal(s)>T_FRIO-60&&cal(s)<DUR-60){const a=abr(s),f=faltan(s);if(e.sinLena)o.push(['No queda leña que quemar',-3,'frio']);if(f)o.push([(f===1?'Falta 1 cabaña':'Faltan '+f+' cabañas')+' para dormir a cubierto',cal(s)>T_FRIO?-2:-1,'frio']);else if(!e.sinLena)o.push(['Todos duermen a cubierto',1]);}
  const r=s.jug[0].res.alimento;if(e.real&&r<60&&e.yo===0)o.push(['Casi no hay comida en el campamento',-2,'hambre0']);if(n===3)o.push(['Los tres cerros están cerrados: ven el final',1]);}
 if(s.t-(e.caen&&e.caen[p]||-99)<45)o.push(['Han perdido gente hace poco',-1,'bajas']);return o;}
/* ---------- cada segundo ---------- */
function abreDlg(s,k){const e=s.esc;e.dlg=k;e.tDlg=s.t;if(!e.vistos.includes(k))e.vistos.push(k);s.ev.push({t:'dialogo',p:e.yo,id:k});}
const NEV=[[430,.34,95],[470,.46],[520,.56],[640,.66,90],[700,.72],[815,.6],[865,.48],[910,.36]];
function tic(s){const e=s.esc,yo=e.yo,T0=s.t,q=s.jug[1-yo].mult;if(e.cal===undefined)e.cal=T0;const R=yo===0&&!e.real?0:RIT;if(e.toma===undefined)e.cal+=R;const t=e.cal;
 for(const u of s.uds.filter(u=>u.hp>0&&(u.cantaro||u.va)&&u.p===1)){if(u.va?dist(u.x,u.y,14,82)<4:!u.o&&dentro(u,2.5))marcha(s,[u]);else if(u.cantaro&&!u.o&&e.dlg!=='rio'&&(e.elec.rio||e.toma!==undefined))s.asigna(u,{t:'mover',x:50,y:62});}
 // después de la entrega: la nieve se va, la gente vuelve o se marcha, y las últimas decisiones llegan una a una
 if(e.toma!==undefined){if(e.nieve>0)e.nieve=Math.max(0,e.nieve-.025);e.nevando=0;for(const u of s.uds.filter(u=>u.paz&&u.hp>0&&e.como==='fuera'&&dist(u.x,u.y,14,82)<4.5))marcha(s,[u]);
  RQ.V2.epilogo(s,DLG,remata);return;}
 const TR=e.tregua>T0;
 // si nadie da la orden, al cabo de ocho minutos la hueste echa a andar hacia Biar
 if(yo===0&&!e.cerca&&!e.real&&T0>480&&!(e.xmar>T0)){if(!e.xmar)not(s,'andan',null,'cuerno');e.xmar=T0+30;manda(s,0,tropas(s,0),{t:'mover',x:V.x-6,y:V.y-9});}
 // en tregua nadie coloca tropas junto al otro
 if(TR){const c=yo?real(s):V,r=yo?14:RV+4.5,L=tropas(s,yo).filter(u=>dist(u.x,u.y,c.x,c.y)<r);if(L.length){manda(s,yo,L,yo?{t:'mover',x:53,y:52}:{t:'mover',x:real(s).x-4,y:real(s).y+6});if(!(e.xlej>T0)){e.xlej=T0+20;not(s,'lejos',null);}}}
 if(e.tregua&&!TR){e.tregua=0;if(!e.tCond&&!e.dlg)not(s,'acaba_tregua',null);}
 for(const p of[0,1]){const n=s.jug[p].est.perdidas-e.perd[p];e.perd[p]+=n;if(n){(e.caen=e.caen||[-99,-99])[p]=T0;p?ani(s,-(yo?.13:.25)*n):tes(s,-(yo?.1:.12)*n);}}
 {const V0=s.eds.filter(b=>b.p===0&&b.slot==='casa'&&b.obra>=1&&b.hp>0).map(b=>b.id);if(e.casas)e.cab+=e.casas.filter(i=>!vivo(s,i)).length;e.casas=V0;}
 if(yo===0&&!e.cerca&&T0%100<1&&T0>60)not(s,'espera',null);if(yo===0&&!e.cerca){const h=vivo(s,e.h0);if(h&&dist(h.x,h.y,V.x,V.y)<26)e.cerca=1;}
 if(e.maq&&t>e.maq){e.maq=0;const c=real(s);refuerzo(s,0,'asedio',2,c.x-7,c.y+1,{nom:'Fonèvol',nota:'Máquina de contrapeso o de tiro que lanzaba piedras. La crónica nombra uno en Biar.'});ani(s,-3);not(s,'maquina',true,'cuerno');}
 if(e.queja&&t>e.queja){e.queja=0;tes(s,e.miedo?-4:-2);not(s,e.miedo?'queja2':'queja',false);}
 // el invierno
 for(const[a,n,d]of NEV)if(t>=a&&(e.nv||0)<a){e.nv=a;if(!e.nieve)not(s,'nieva',null);e.nieve=n;if(d)e.nevando=T0+d/RIT;}
 if(t>=T_FRIO){const r=s.jug[0].res,L=s.uds.filter(u=>u.p===0&&u.hp>0).length;if(!e.frio){e.frio=1;not(s,'frio',yo===1);}if(yo===0){r.madera=Math.max(0,r.madera-.0068*L);const a=r.madera<=0?1:0;if(a&&!e.sinLena)not(s,'lena',false);e.sinLena=a;}
  const a=abr(s)/100,f=e.nieve>.5?1.35:1;tes(s,-(1-a)*.13*f*R);if(a<.6&&!e.xab){e.xab=1;not(s,'helada',yo===1);}else if(a>.8)e.xab=0;}
 // los tres cerros
 for(const[k,n,c]of CERROS){const a=p0en(s,c),b=p1en(s,c),z=e.cerros[k]?(a>=2&&a>=b?1:0):(a>=5&&a>b?1:0);if(z!==e.cerros[k]&&!TR){e.cerros[k]=z;if(T0>60&&T0-(e['n_'+k]||-99)>40){e['n_'+k]=T0;not(s,z?'cierra_'+k:'abre_'+k,z?yo===0:yo===1);if(z&&!e['x'+k]){e['x'+k]=1;ani(s,-3);}}}}
 if(yo===1)for(const[k,c,a]of[['ros',ROS,105],['llu',LLU,e.chivato?170:215]])if(t>=a&&!e['g_'+k]&&!(e.calma>T0)){e['g_'+k]=1;const m=Math.max(.8,q);refuerzo(s,0,'lancero',5*m,c.x-1,c.y,{...NOM.peon,gd:k});refuerzo(s,0,'tirador',3*m,c.x-1,c.y+2,{gd:k});refuerzo(s,0,'pesada',1.5*m,c.x-1,c.y-2,{gd:k});}
 if(yo===1)for(const a of[245,420,560])if(t>=a&&!e['w'+a]&&!(e.calma>T0)&&vivo(s,e.agua)){e['w'+a]=1;const m=Math.max(.8,q);refuerzo(s,0,'lancero',7*m,38,35,NOM.peon,{t:'atacar',id:e.agua});refuerzo(s,0,'tirador',3*m,38,33,0,{t:'atacarmover',x:FONT.x+2,y:FONT.y-2});not(s,'van_agua',false,'cuerno');}
 // la hueste crece
 {const c=real(s),o=Math.floor(t/(yo?52:38));if(e.real&&o>(e.ola||0)&&(yo===0||tropas(s,0).length<(q<1?40:q>1?62:54))&&!(e.calma>T0)&&t<840){e.ola=o;const W=[['lancero',6,NOM.peon],['tirador',5],['pesada',4],['elite',3,NOM.orden]];
   if(yo===0){const w=W[o%4];refuerzo(s,0,w[0],w[1]+(q<.8?2:0),c.x+2,c.y+7,w[2]);s.jug[0].res.oro+=45;s.jug[0].res.madera+=40;}
   else{const m=Math.max(.8,q)*(t>380?1.6:1.27);refuerzo(s,0,'lancero',4*m,c.x-3,c.y+7,NOM.peon);refuerzo(s,0,'tirador',(o===4?6:2.4)*m,c.x+2,c.y+7,o===4?NOM.tort:0);refuerzo(s,0,o%2?'pesada':'elite',2*m,c.x,c.y+8,o%2?0:NOM.orden);if(o===3||o===6||o===9)refuerzo(s,0,'asedio',1,c.x-7,c.y+1,{nom:'Fonèvol'});
     const n=s.eds.filter(b=>b.p===0&&b.slot==='casa'&&b.hp>0).length,d=s.uds.some(u=>u.p===0&&u.slot==='aldeano'&&u.hp>0);if(d&&n<8)for(let i=0;i<2;i++){const h=hueco(s,c.x-7+((n+i)*5)%14,c.y+(n%2?6:-7),2);if(h)s.edificio(0,'casa',h.x,h.y,true);}}}}
 // Biar también crece: vecinos que cogen las armas y gente de la sierra, mientras quede pan
 if(yo===0){const o=Math.floor(t/70);if(o>(e.olaB||1)&&t<800&&!TR){e.olaB=o;const n=tropas(s,1).length;if(n<30*Math.min(1.2,q)&&e.reservas>10){refuerzo(s,1,o%2?'tirador':'lancero',Math.round(5*q),50,55,NOM.vecino);if(n<16)refuerzo(s,1,'lancero',4*q,52,57,NOM.vecino);if(n<16&&!e.xvec){e.xvec=1;not(s,'vecinos',null);}}}}
 if(yo===0){const r=s.jug[0].res;r.alimento=Math.max(0,r.alimento-.021*s.jug[0].pob);if(r.alimento<25&&e.real){tes(s,-.08*R);if(!e.hambre){e.hambre=1;not(s,'hambre',false);}}else if(r.alimento>140)e.hambre=0;}
 else{const r=vivo(s,e.h0);if(r&&r.hp<r.hpMax*.4&&!TR){marcha(s,[r]);e.h0=0;e.reyV=T0+70;tes(s,-8);not(s,'huye',true);}else if(e.reyV&&T0>e.reyV){e.reyV=0;const c=real(s);e.h0=jefe(s,0,'Jaume I',c.x,c.y+4,560,'Rey de Aragón.');}else if(r&&T0-r.golpe>10)r.hp=Math.min(r.hpMax,r.hp+4);
  if(e.tInf&&T0>=e.tInf){e.tInf=0;ani(s,-7);not(s,'infante',false);}}
 {const h=vivo(s,e['h'+yo]),k=vivo(s,yo?e.alc:e.campo0);if(h&&k&&dist(h.x,h.y,k.cx,k.cy)<8)h.hp=Math.min(h.hpMax,h.hp+5);}
 // la villa
 const n=cerrados(s),ag=vivo(s,e.agua),hu=s.eds.filter(b=>b.p===1&&b.slot==='huerta'&&b.hp>0&&b.obra>=1).length;
 viv(s,-R*(TR?.6:1)*((yo?.148:.105)+.026*n+(ag?0:e.beben?.02:.045)-hu*.0035));
 if(!ag&&!e.xag){e.xag=T0;if(e.promesa){hec(s,'promesa_rota');ani(s,4);not(s,'promesa',null);}else hec(s,'agua_corta');ani(s,-5);not(s,'sin_agua',yo===0);}
 for(const v of villasDe(s,1)){v.tRec=(v.tRec||0)-1;if(v.tRec<=0){v.tRec=Math.round((yo?125:165)/RIT);if(T0-Math.max(...v.enojo)<8){v.tRec=12;continue;}if(v.lore.id==='villena'&&(e.cerros.llu&&e.recuas+e.cortadas>1||e.miedo))continue;recua(s,v,yo?5:4);}}
 for(const u of s.uds)if(u.recua&&u.hp>0){if(dentro(u,-1)){marcha(s,[u]);viv(s,u.recua);e.recuas++;ani(s,.6);s.ev.push({t:'recua',p:1,ok:true});}else if(!u.o)s.asigna(u,{t:'mover',x:51,y:57});}
 if(yo===1&&tropas(s,1).filter(u=>!dentro(u,6)).length>=4)e.sale=T0;const enc=yo===1&&t>230&&T0-(e.sale||0)>200;
 let d=0;if(enc)d-=.032;if(e.reservas<55)d-=(55-e.reservas)/55*(yo?.21:.2)+(e.reservas<8?.06:0);else if(e.reservas>75&&e.animo<84)d+=.02;if(s.uds.some(u=>u.p===0&&!u.paz&&dentro(u,-1)))d-=.1;d-=.012*n;ani(s,d*R*(TR?.3:1));
 tes(s,-(yo?(T0-(e.caen&&e.caen[0]||-99)<120?.031:.019):.041)*(yo?1:Math.pow(q,1.3))*(yo?1:n===3?.75:1)*R*(TR?.5:1));
 if(!e.brecha&&s.jug[0].est.brechas>0){e.brecha=t;tes(s,5);ani(s,-7);not(s,'brecha',yo===0);}
 // avisos antes de que sea tarde, con la causa que más pesa
 {const v=yo?e.animo:e.teson,g=v<16?2:v<34?1:0;if(g>(e.av||0)){e.av=g;const c=causas(s,yo).filter(c=>c[2]).sort((a,b)=>a[1]-b[1])[0];not(s,'av'+g+'_'+(c?c[2]:'tiempo'),false,'alarma');}else if(v>42)e.av=0;}
 // finales
 const alc=vivo(s,e.alc),hab=TR||e.tCond||e.dlg;
 if(yo===0){if(!vivo(s,e.h0)){s.acaba(1,'rey');return;}if(!alc){not(s,'toma',true,'cuerno');hec(s,'alcazar');s.esc.fama=lim(e.fama+16,0,100);entrega(s,'alcazar');return;}if(!vivo(s,e.h1)&&!e.xh1){e.xh1=1;ani(s,-14);not(s,'cae_m',true);}
  if(e.campo0&&!vivo(s,e.campo0)){s.acaba(1,'rota');return;}if(!hab&&(e.teson<=0||t>DUR)){s.acaba(1,'levanta');return;}}
 else{if(!vivo(s,e.h1)){s.acaba(0,'musa');return;}if(!alc){s.acaba(0,'asalto1');return;}if(e.campo0&&!vivo(s,e.campo0)){RQ.V2.libre(s,'real_caido',86,30);return;}if(!hab&&(e.teson<=0||t>DUR)){RQ.V2.libre(s,'levanta1',86,30);return;}if(e.animo<=0&&!hab){s.acaba(0,'puertas');return;}}
 if(yo===0)RQ.V2.rendidos(s,e.animo);
 if(!e.dlg){if(e.prep&&!TR){if(T0>=e.prep[1]){const k=e.prep[0];e.prep=0;abreDlg(s,k);}return;}
  for(const k in DLG){const g=DLG[k];if(e.calma>s.t||g.fin||g.yo!==yo||(!g.rep&&e.vistos.includes(k))||g.hasta&&t>g.hasta||e.vistos.length&&T0-e.tDlg<(g.esp===undefined?PAUSA:g.esp))continue;if(parla(s)&&!/^(mercado|condic|trato1)/.test(k))continue;if(g.si(s)&&RQ.V2.puede(s,g)){if(g.antes){e.prep=[k,T0+g.antes(s)];e.vistos.push(k);}else abreDlg(s,k);break;}}}
}
function resuelve(s,k,i){const e=s.esc,o=DLG[k]&&DLG[k].op[i];if(!o||e.dlg!==k||(o.si&&!o.si(s)))return false;e.dlg=null;e.tDlg=s.t;if(k==='condic'||k==='trato1')e.tCond=0;o.h(s);return true;}
const OBJ={0:[
 {t:'Acércate con el rey a Biar: dicen que te abrirá',f:s=>!!s.esc.cerca},
 {t:'Cierra los tres cerros, con 5 soldados en cada uno',f:s=>{if(cerrados(s)===3)s.esc.tres=1;return!!s.esc.tres;}},
 {t:'Pasa el invierno: levanta cabañas y guarda leña',f:s=>!!s.esc.inv||(cal(s)>=640&&abr(s)>=80&&(s.esc.inv=1)>0)},
 {p:1,t:'Consigue Biar, por pacto o por la fuerza',f:s=>s.esc.toma!==undefined}],
 1:[
 {t:'Guarda la toma de agua hasta diciembre',f:s=>!!s.esc.agOk||cal(s)>=445&&!!vivo(s,s.esc.agua)&&(s.esc.agOk=1)>0},
 {t:'Haz que entren 6 recuas de víveres',f:s=>s.esc.recuas>=6},
 {t:'Quema 3 cabañas del rey',f:s=>s.esc.cab>=3},
 {p:1,t:'Consigue cartas para que tu gente se quede, o aguanta hasta marzo',f:s=>s.esc.como==='cartas'||!!s.esc.libre}]};
const MESES=[['septiembre de 1244',30],['octubre de 1244',31],['noviembre de 1244',30],['diciembre de 1244',31],['enero de 1245',31],['febrero de 1245',28]];
const fecha=s=>{const e=s.esc;if(e.toma!==undefined){const d=e.vistos.filter(k=>DLG[k]&&DLG[k].fin).length;if(d>=(e.yo?2:e.como==='fuera'?1:2)+(e.dlg?1:0))return d>=(e.yo?9:3)?'abril de 1245':'marzo de 1245';}let q=15+Math.floor(Math.min(cal(s),DUR)/DUR*(DIAS-1)),i=0;while(i<5&&q>MESES[i][1]){q-=MESES[i][1];i++;}return q+' de '+MESES[i][0];};
const LUG={0:'La hueste del rey',1:'Los de Biar'};
RQ.ESC.biar={N:N0,mapa,tic,resuelve,DLG,OBJ,fecha,entero:true,corona:true,sinAlcazar:true,acepta,razones,pide,abr,cerrados,causas,umbral,tope,perdida,v2:1,barras:['teson','animo'],lugar:'Biar',
 rotulos:[[52,54,'BIAR',1],[39,40,'El castillo'],[30,75,'Santa Llúcia',1],[78,41,'Sant Nicolau',1],[70,73,'El Roser',1],[25,45,'Vinalopó'],[22,81,'Camino de Villena'],[84,22,'Camino de Castalla'],[17,17,'Camino de Ontinyent'],[62,18,'SERRA DE MARIOLA',1],[72,86,'SERRA DE LA FONTANELLA',1]],
 nombres:{alcazar:{castilla:['Real de Jaume I','El campamento de invierno. Si cae, se acaba el cerco.'],andalus:['Castillo de Biar','Si cae, cae la villa.']},casa:{castilla:['Cabaña','En invierno da abrigo a cinco personas.'],andalus:['Casa','Aloja a familias de la villa.']}},
 figp:{castilla:{alcazar:'real',casa:'cabana'}},
 aviso0:{0:'Vienes de Xàtiva con cien caballeros. El camino baja hacia Biar.',1:'El rey ha acampado en un cerro, hacia Castalla. Tus setecientos peones esperan órdenes.'},
 medidores:s=>{const e=s.esc,f=(p,v)=>[p===e.yo?'Los tuyos':'Ellos',v,'<b>'+(p===e.yo?'Los tuyos: ':'Ellos: ')+LUG[p]+'</b>'+causas(s,p).map(c=>'<p>'+(c[1]>0?'▲ ':c[1]<0?'▼ ':'· ')+c[0]+'</p>').join('')+'<p style="margin-top:6px">El primero que llegue a cero cede.</p>'];return e.yo?[f(1,e.animo),f(0,e.teson)]:[f(0,e.teson),f(1,e.animo)];},
 villa:(s,p,que)=>{if(que==='saqueo'){hec(s,'villa_saq');gesto(s,2);}else if(que==='capitulacion')gesto(s,-1);},
 balance:s=>{const e=s.esc;return[['Los tuyos al final',Math.round(e.yo?e.animo:e.teson)+' de 100'],['Ellos al final',Math.round(e.yo?e.teson:e.animo)+' de 100'],['Fecha',fecha(s)],['Cómo acabó',{cartas:'Con cartas: la gente se queda',arrabal:'La gente se queda, fuera de las murallas',fuera:'La gente se marcha',alcazar:'Al asalto'}[e.como]||'Sin acuerdo'],['Cerros cerrados al final',cerrados(s)+' de 3'],['La toma de agua',vivo(s,e.agua)?'En pie':'Cortada'],['Recuas que llegaron / cortadas',e.recuas+' / '+e.cortadas]];},
 rival:(s,yo,n)=>yo===0?new IAMusaB(s,1,n):new IAJaumeBi(s,0,n),objetivo:()=>null,
 prepara:(A,t)=>{for(const f of[1,2])for(const k of['real','cabana'])t.push(()=>A.edificio('castilla',k,f));t.push(()=>A.edificio('andalus','castbiar',2));for(let v=0;v<3;v++)t.push(()=>A.nodo('risco',v));}};
/* ================= Rivales ================= */
const ronda=(s,p,L,x,y,r)=>{const f=L.filter(u=>!u.o&&dist(u.x,u.y,x,y)>r);if(f.length)s.orden(p,f.map(u=>u.id),{t:'atacarmover',x,y},false,true);};
class IAMusaB{ // Musa: escaramuza casi a diario contra los cerros, las cabañas y las máquinas
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.74:nivel==='dificil'?1.3:1;if(!sim.esc.gu&&nivel==='dificil'){sim.esc.gu=1;refuerzo(sim,1,'lancero',5,50,52);refuerzo(sim,1,'tirador',4,55,50);}this.r=RQ.rngDe((sim.op.semilla||1)*61+p);this.sig=1;this.tSal=0;this.sal=[];this.finSal=0;}
 paso(){const s=this.s,e=s.esc;if(s.fin||s.t<this.sig||e.toma!==undefined||e.tregua>s.t)return;this.sig=s.t+2;const p=this.p,j=this.j,m=j.mult;for(const id of j.pend.slice())s.decidir(p,id,'capitulacion');
  const mis=s.uds.filter(u=>u.p===p&&u.hp>0&&!u.paz),en=tropas(s,0),f=(e.reservas>15?1:.35)*m*2;j.res.alimento+=1.1*f;j.res.madera+=.55*f;j.res.piedra+=.35*f;j.res.oro+=.45*f;
  const ald=mis.filter(u=>u.slot==='aldeano'&&!u.recua),maq=mis.filter(u=>u.slot==='asedio'),tr=mis.filter(u=>u.slot!=='aldeano'&&u.slot!=='asedio'&&u.id!==e.h1);
  const cnt=k=>tr.filter(u=>u.slot===k).length,pide=(a,k,max)=>{const q=s.eds.find(q=>q.p===p&&q.slot===a&&q.obra>=1);if(q&&q.cola.length<1&&cnt(k)<max)s.producir(p,q.id,k);};
  if(tr.length<(m>1?42:32*m)){pide('cuartel',cnt('tirador')<cnt('lancero')*.8?'tirador':'lancero',24);pide('templo','elite',6);pide('caballeriza','ligera',7);}if(ald.length<7)pide('alcazar','aldeano',99);
  const bl=en.filter(u=>u.slot==='asedio'&&dist(u.x,u.y,V.x,V.y)<RV+8.5).sort((a,b)=>dist(a.x,a.y,V.x,V.y)-dist(b.x,b.y,V.x,V.y))[0];
  for(const u of maq)if(bl&&!u.o){const L=dist(bl.x,bl.y,V.x,V.y),q={x:V.x+(bl.x-V.x)/L*7.4,y:V.y+(bl.y-V.y)/L*7.4};s.orden(p,[u.id],s.distRect(u.x,u.y,bl)>u.s.alc?{t:'mover',...q}:{t:'atacar',id:bl.id});}
  const intr=en.filter(u=>dentro(u,.2));
  if(!intr.length){const rota=s.eds.filter(q=>q.p===p&&dentro({x:q.cx,y:q.cy},6)&&(q.obra<1||q.hp<q.hpMax*.7)&&!en.some(u=>dist(u.x,u.y,q.cx,q.cy)<7));for(const u of ald)if(!u.o||u.o.t==='recolectar'){const q=rota.shift();if(q)s.orden(p,[u.id],{t:'construir',id:q.id});else if(!u.o){const h=s.eds.find(q=>q.p===p&&q.slot==='huerta'&&q.gente<2&&dist(q.cx,q.cy,V.x,V.y)<16&&!en.some(v=>dist(v.x,v.y,q.cx,q.cy)<9));if(h)s.orden(p,[u.id],{t:'recolectar',id:h.id});}}
   if(s.tick%240<40)for(const[k,x,y]of e.muro)if(!s.ocup[y*s.N+x]&&!en.some(u=>dist(u.x,u.y,x,y)<9))s.construir(p,k,x,y,null);}
  if(!tr.length)return;if(intr.length){const o=intr[0];s.orden(p,tr.filter(u=>!u.obj&&!(u.o&&u.o.t==='atacar')).map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y});return;}
  const vive=this.sal.map(i=>s.ents.get(i)).filter(Boolean);
  if(vive.length){if(s.t>this.finSal||vive.length<3){s.orden(p,vive.map(u=>u.id),{t:'mover',x:52,y:52});this.sal=[];this.tSal=s.t+95/m+this.r()*55;}return;}
  const lej=tr.filter(u=>!u.o&&!dentro(u,.2)&&dist(u.x,u.y,K.x,K.y)>RK);if(lej.length)s.orden(p,lej.map(u=>u.id),{t:'mover',x:52,y:53});
  const am=bl||en.find(u=>dist(u.x,u.y,V.x,V.y)<RV+7);if(am){const L=dist(am.x,am.y,V.x,V.y),q={x:V.x+(am.x-V.x)/L*7.8,y:V.y+(am.y-V.y)/L*7.8},a=tr.filter(u=>u.slot==='tirador'&&!u.o&&dist(u.x,u.y,q.x,q.y)>4);if(a.length)s.orden(p,a.map(u=>u.id),{t:'mover',...q});}
  if(cal(s)<112||s.t<this.tSal||e.calma>s.t||tr.length<13)return;
  const g=tr.filter(u=>u.slot!=='tirador').concat(tr.filter(u=>u.slot==='tirador').slice(0,4)).sort((a,b)=>caza(b)-caza(a)),ag=vivo(s,e.agua),nn=c=>s.cerca(c.x,c.y,8).filter(u=>u.p===0&&u.slot!=='aldeano').length;let o=null,n=11,F=46;
  const cab=s.eds.filter(b=>b.p===0&&b.slot==='casa'&&b.hp>0&&nn({x:b.cx,y:b.cy})<6)[0],ce=CERROS.filter(c=>e.cerros[c[0]]).map(c=>[c[2],nn(c[2])]).sort((a,b)=>a[1]-b[1])[0];
  if(ag&&s.t-ag.golpe<6)o={t:'atacarmover',x:ag.cx+1,y:ag.cy+1};else if(bl&&nn(bl)<g.length*.75)o={t:'atacar',id:bl.id};else if(cab&&cal(s)>T_FRIO-40&&this.r()<.6){o={t:'atacar',id:cab.id};F=60;}else if(ce&&ce[1]<g.length*.8)o={t:'atacarmover',x:ce[0].x,y:ce[0].y};
  if(!o||g.length<7)return;const S=g.slice(0,n);this.sal=S.map(u=>u.id);this.finSal=s.t+F;s.orden(p,this.sal,o);}
}
IAMusaB.prototype.clase='IAMusaB';RQ.IAMusaB=IAMusaB;
class IAJaumeBi{ // Jaume: guarda los cerros, corta el agua, tira con el fonèvol y asalta por la brecha
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.74:nivel==='dificil'?1.26:1;this.r=RQ.rngDe((sim.op.semilla||1)*67+p);this.sig=1;this.tSal=60;this.sal=[];this.meta=null;}
 paso(){const s=this.s;if(s.fin||s.t<this.sig||s.esc.toma!==undefined||s.esc.tregua>s.t)return;this.sig=s.t+2;const p=this.p,e=s.esc,m=this.j.mult,R=real(s);for(const id of this.j.pend.slice())s.decidir(p,id,'capitulacion');
  const L=tropas(s,p),en=tropas(s,1);if(!L.length)return;const h=vivo(s,e.h0);if(h&&!h.o&&dist(h.x,h.y,R.x,R.y+4)>5)s.orden(p,[h.id],{t:'mover',x:R.x,y:R.y+5});
  const G=L.filter(u=>u.id!==e.h0),inf0=G.filter(u=>u.slot!=='asedio');
  for(const[k,c]of[['ros',ROS],['llu',LLU]]){const g=inf0.filter(u=>u.gd===k),q=Math.round((k==='llu'?8:8)*Math.min(1.1,m+.1));if(cal(s)>(k==='ros'?110:230)&&g.length<q&&inf0.filter(u=>!u.gd).length>8){const u=inf0.find(u=>!u.gd&&!this.sal.includes(u.id));if(u)u.gd=k;}ronda(s,p,g,c.x,c.y,5);}
  const otros=G.filter(u=>!u.gd),cerca=en.filter(u=>dist(u.x,u.y,R.x,R.y)<12);if(cerca.length&&!(e.calma>s.t)){const o=cerca[0];s.orden(p,otros.filter(u=>!u.obj&&dist(u.x,u.y,R.x,R.y)<22&&u.slot!=='asedio').map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y},false,true);return;}
  if(e.calma>s.t)return;const pt={x:61.2,y:54},mu=s.eds.filter(k=>k.p===1&&k.hp>0&&(k.s.muro||k.slot==='torre')&&k.slot!=='puerta').sort((a,c)=>dist(a.cx,a.cy,pt.x,pt.y)-dist(c.cx,c.cy,pt.x,pt.y))[0],roto=!mu||dist(mu.cx,mu.cy,pt.x,pt.y)>1.7;
  for(const u of otros)if(u.slot==='asedio'&&!u.o&&cal(s)>300){const k=mu&&dist(mu.cx,mu.cy,pt.x,pt.y)<4?mu:s.eds.filter(k=>k.p===1&&k.hp>0&&!k.plano&&!k.s.muro).sort((a,c)=>dist(a.cx,a.cy,u.x,u.y)-dist(c.cx,c.cy,u.x,u.y))[0];if(k)s.orden(p,[u.id],{t:'atacar',id:k.id},false,true);}
  const vive=this.sal.map(i=>s.ents.get(i)).filter(Boolean),inf=otros.filter(u=>u.slot!=='asedio');
  if(vive.length){if(vive.length<4||s.t>this.tSal+(this.meta?80:66)){s.orden(p,vive.map(u=>u.id),{t:'mover',x:R.x-4,y:R.y+6},false,true);this.sal=[];this.tSal=s.t+105/m;}else if(this.meta)ronda(s,p,vive,this.meta[0],this.meta[1],3);return;}
  ronda(s,p,inf,cal(s)>150?69:R.x-4,cal(s)>150?51:R.y+4,6);
  if(cal(s)<130||s.t<this.tSal||inf.length<10*Math.min(1,m+.08))return;
  if(cal(s)>470&&roto&&inf.length>=20*Math.min(1,m+.05)||cal(s)>640&&roto&&inf.length>16){const n=inf.slice(0,Math.ceil(inf.length*(m<1?.6:.8)));this.sal=n.map(u=>u.id);this.tSal=s.t;this.meta=[54,50];s.orden(p,this.sal,{t:'atacarmover',x:54,y:51},false,true);}
  else{const ag=vivo(s,e.agua),q=s.eds.filter(k=>k.p===1&&k.slot==='huerta'&&k.hp>0&&dist(k.cx,k.cy,V.x,V.y)>RV+6).sort((a,b)=>dist(a.cx,a.cy,R.x,R.y)-dist(b.cx,b.cy,R.x,R.y))[0],o=ag&&cal(s)>210&&this.r()<.6?ag:q||ag,g=inf.slice().sort((a,b)=>caza(b)-caza(a)).slice(0,o===ag?11:8);if(o&&g.length>4){this.sal=g.map(u=>u.id);this.tSal=s.t;this.meta=null;s.orden(p,this.sal,{t:'atacar',id:o.id},false,true);}}}
}
IAJaumeBi.prototype.clase='IAJaumeBi';RQ.IAJaumeBi=IAJaumeBi;
})();
