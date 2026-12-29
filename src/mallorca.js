(function(){
const RQ=globalThis.RQ,V2=RQ.V2,cal=V2.cal,hec=V2.hec,gesto=V2.gesto,D=RQ.DATA,T=RQ.T;
/* ================= Jaume I, capítulo 1: Mallorca, 1229 =================
 p0 = Jaume I, p1 = el valí Abu Yahya. Tres fases: desembarco (naves), sierra de Portopí y cerco de Madina Mayurqa.
 Cadena de causas: si mueren los Montcada, los barones no aceptan un pacto; si el valí castiga a los suyos, Ben Abet y la mitad de la isla se van.
 Medidores: teson (hueste), viveres y animo (ciudad), conc (concordia de la isla, solo con Abu Yahya). */
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const R={x0:50,y0:24,x1:65,y1:39},PLAZA={x:58,y:32},REAL={x:57,y:9},PONCA={x:18,y:64},PORRASSA={x:35,y:62},COLL={x:33,y:51},COSTA={x:42,y:60},FONT={x:45,y:15},SIERRA={x:11,y:31};
const T_NAVES=95,T_DES=140,DUR=1150,LIM=930,RIT=.55;
const VILLAS=[{id:'pollenca',x:9,y:33,p:1,estilo:2},{id:'inca',x:33,y:8,p:1,estilo:2},{id:'sineu',x:76,y:8,p:1,estilo:2}];
Object.assign(RQ.LUGARES,{pollenca:{id:'pollenca',nombre:'Pollença',nombreAndalusi:'Bulansa',nota:'Tierra de montaña, al norte de la isla. Allí se refugiaron los últimos que resistieron.'},
 inca:{id:'inca',nombre:'Inca',nombreAndalusi:'Inkān',nota:'Distrito agrícola al pie de la sierra. Sus alquerías daban de comer a la capital.'},
 sineu:{id:'sineu',nombre:'Sineu',nombreAndalusi:'',nota:'Mercado del llano, en el centro de la isla.'}});
// línea de costa: para cada x-y, el valor de x+y donde empieza el mar
const CO=[[-84,78],[-72,82],[-64,85],[-57,91],[-50,85],[-42,92],[-35,106],[-28,99],[-20,104],[-9,117],[-1,118],[8,107],[20,105],[33,106],[44,112],[58,104],[72,96],[84,88]];
const costa=u=>{let i=1;while(i<CO.length-1&&CO[i][0]<u)i++;const[a,A]=CO[i-1],[b,B]=CO[i],q=lim((u-a)/(b-a),0,1),w=q*q*(3-2*q);return A+(B-A)*w+.9*Math.sin(u*.55)+.6*Math.sin(u*1.3);};
const NOM={mont:{nom:'Caballero de los Montcada',nota:'Vasallo de Guillem y Ramon de Montcada.',mont:1},temple:{nom:'Caballero templario',nota:'El Temple de la Corona de Aragón participó en la expedición y en el reparto.'},gente:{nom:'Peón de las villas',nota:'Infante de las villas catalanas y aragonesas.'},
 leva:{nom:'Labrador en armas',nota:'Campesino de la isla movilizado por el valí.',leva:1},anda:{nom:'Jinete andalusí',nota:'De las familias de la isla. No quiere al valí.',anda:1},almo:{nom:'Soldado almohade',nota:'De la guarnición del valí.'}};
function mapa(s){
 const N=s.N,ter=s.ter,rnd=s.rng,id=(x,y)=>y*N+x,M=N-1,yo=s.op.yo;s.base=[{x:REAL.x,y:REAL.y},{x:PLAZA.x,y:PLAZA.y}];
 s.esc={id:'mallorca',yo,viveres:yo?80:100,animo:85,teson:78,conc:55,vista:yo?[[1,PONCA.x,PONCA.y,6]]:[],vistos:[],elec:{},tDlg:0,...structuredClone(V2.ini),recuas:0,cortadas:0,perd:[0,0],vil:3,muro:[],lento:.6};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=id(x,y),c=x+y,m=costa(x-y);ter[k]=c>=m?T.AGUA:c>=m-2.2?T.TIERRA:(Math.sin(x*.19+y*.12)+Math.sin(y*.23-x*.11)+rnd()*.5)>.35?T.SECO:T.HIERBA;if(x>=R.x0&&x<=R.x1&&y>=R.y0&&y<=R.y1)ter[k]=T.TIERRA;}
 // islote del Pantaleu, donde fondeó la flota
 for(let y=79;y<=81;y++)for(let x=9;x<=11;x++)if(x!==9||y!==81)ter[id(x,y)]=x===10&&y===80?T.HIERBA:T.TIERRA;
 VILLAS.forEach((d,i)=>{const v={id:s.sig++,k:'v',x:d.x,y:d.y,w:4,cx:d.x+2,cy:d.y+2,lore:RQ.LUGARES[d.id],estilo:d.estilo,hp:1000,hpMax:1000,estado:'capitulada',p:1,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1,tRec:40+i*24};
  s.ents.set(v.id,v);s.villas.push(v);s.marca(v,v.id);for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const X=d.x+x,Y=d.y+y;if(X<N&&Y<N&&ter[id(X,Y)]<=T.SECO)ter[id(X,Y)]=T.TIERRA;}});
 const libre=new Uint8Array(N*N),camino=L=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],n=dist(a[0],a[1],b[0],b[1])*2;for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u|0,Y=y+v|0;if(X>=0&&Y>=0&&X<N&&Y<N)libre[id(X,Y)]=1;}const k=id(x|0,y|0);if(ter[k]<=T.TIERRA)ter[k]=T.CAMINO;}}};
 camino([[PONCA.x,PONCA.y],[26,57],[COLL.x,COLL.y],[41,42],[48,35.5]]);camino([[PORRASSA.x-1,PORRASSA.y-2],[COSTA.x,COSTA.y-2],[47,50],[48,40]]);camino([[57.5,22],[57,14],[47,13],[37,11]]);camino([[36,14],[24,24],[13,34]]);camino([[67,31.5],[73,22],[77,13]]);camino([[26,57],[20,46],[12,38]]);
 const ed=(slot,x,y,p=1,x2)=>{const e=s.edificio(p,slot,x,y,true);if(x2)Object.assign(e,x2);return e;};
 // Madina Mayurqa: puertas al norte (Bab al-Kofol), al oeste (Portopí) y al este (Barbolet)
 ed('puerta',57,R.y0-1,1,{nom:'Bab al-Kofol',nota:'La puerta del norte. Por aquí entraron el 31 de diciembre de 1229.'});ed('puerta',R.x0-1,35,1,{nom:'Puerta de Portopí',nota:'Mira al camino de la sierra y del puerto.'});ed('puerta',R.x1,31,1,{nom:'Puerta de Barbolet',nota:'Mira al este, hacia el llano.'});
 for(const[x,y]of[[50,24],[65,24],[50,39],[65,39],[54,24],[62,24],[50,30],[65,28],[57,39]])ed('torre',x,y);
 for(let x=R.x0;x<=R.x1;x++)for(const y of[R.y0,R.y1])if(!s.ocup[id(x,y)])ed('muralla',x,y);
 for(let y=R.y0;y<=R.y1;y++)for(const x of[R.x0,R.x1])if(!s.ocup[id(x,y)])ed('muralla',x,y);
 s.esc.muro=s.eds.filter(e=>e.s.muro).map(e=>[e.slot,e.x,e.y]);
 ed('alcazar',58,33);ed('templo',53,33);ed('cuartel',59,27);ed('mercado',53,28);ed('caballeriza',61,29,1);ed('almacen',55,25);for(const[x,y]of[[52,26],[56,30],[63,26],[52,36],[56,36],[63,34],[63,37]])ed('casa',x,y);
 ed('molino',45,31);for(const[x,y]of[[44,26],[44,34],[68,34]])ed('huerta',x,y);
 s.jug[0].casa=yo?{x:REAL.x,y:REAL.y}:{x:20,y:72};s.jug[1].casa={x:56,y:30};
 // sierra de na Burguesa: riscos con dos pasos, el coll y el camino de la costa
 const risco=(x,y)=>{const k=id(x,y);if(x<1||y<1||x>=M||y>=M||s.ocup[k]||ter[k]>=T.AGUA||libre[k])return;s.nodo('risco',x,y);};
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const u=x-y,c=x+y;if(u>=-20&&u<=-17&&c>44&&Math.abs(c-84)>4&&Math.abs(c-100)>4)risco(x,y);else if(c>30&&c<72&&u<-32&&u>-40&&rnd()<.4)risco(x,y);}
 for(let i=0;i<90;i++){const x=rnd()*40|0,y=rnd()*26|0;if(x+y<30&&dist(x,y,35,10)>6)risco(x,y);}
 const pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=M||y>=M)return false;const k=id(x,y);if(s.ocup[k]||ter[k]>=T.AGUA||(x>=48&&x<=67&&y>=22&&y<=41)||dist(x,y,REAL.x,REAL.y)<8||s.eds.some(e=>e.plano&&s.dentro(e,x+.5,y+.5)))return false;s.nodo(t,x,y);return true;};
 const grupo=(t,gx,gy,n)=>{let c=0;for(let r=0;r<6&&c<n;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(c<n&&Math.max(Math.abs(u),Math.abs(v))===r&&!libre[id(lim(gx+u,0,M),lim(gy+v,0,M))]&&pon(t,gx+u,gy+v))c++;};
 const monte=(gx,gy,n,r)=>{for(let i=0;i<n;i++){const q=Math.sqrt(rnd())*r,g=rnd()*6.28,x=gx+Math.cos(g)*q,y=gy+Math.sin(g)*q;if(!libre[id(lim(x|0,0,M),lim(y|0,0,M))])pon(rnd()<.7?'pino':'encina',x,y);}};
 grupo('oveja',67,6,7);grupo('olivo',47,5,7);grupo('oro',70,14,5);grupo('piedra',49,18,4);monte(65,15,34,4);monte(48,9,30,3);monte(60,2,24,3);
 grupo('oveja',44,40,7);grupo('olivo',71,28,7);grupo('oro',45,20,5);grupo('piedra',70,40,4);monte(41,34,34,4);monte(75,34,46,5);monte(40,24,40,4);monte(74,44,30,4);
 monte(27,50,34,4);monte(18,52,40,4);monte(27,66,26,3);monte(39,53,24,3);monte(46,56,24,3);monte(8,60,30,4);monte(22,34,50,6);monte(30,26,40,5);grupo('olivo',23,45,6);grupo('oveja',15,46,5);grupo('olivo',38,16,6);
 for(let i=0;i<230;i++){const x=rnd()*N|0,y=rnd()*N|0;if(libre[id(x,y)]||x+y>costa(x-y)-5||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<5))continue;pon(rnd()<.55?'pino':rnd()<.5?'olivo':'encina',x,y);}
 const tropa=(p,slot,n,x,y,x2)=>{for(let i=0;i<n;i++){const u=s.unidad(p,slot,x+(i%5)*.8,y+(i/5|0)*.8);if(x2)Object.assign(u,x2);}};
 tropa(1,'aldeano',yo?11:7,54,31.5);tropa(1,'lancero',yo?11:10,53,38);tropa(1,'tirador',yo?9:9,56,27);tropa(1,'elite',yo?4:4,58,37.6,NOM.almo);tropa(1,'ligera',yo?5:4,60,31.4,NOM.anda);if(yo)tropa(1,'pesada',3,61,37.5,NOM.almo);
 s.esc.h1=jefe(s,1,'pesada','Abu Yahya',56.5,34,yo?520:480,'Valí almohade de Mallorca. Si cae, la ciudad se queda sin mando.');
 if(yo===0){flota(s,0);tropa(1,'lancero',5,21,60,{gu:1,...NOM.leva});tropa(1,'tirador',3,22,59,{gu:1});tropa(1,'lancero',7,37,56,{gu:1,...NOM.leva});tropa(1,'tirador',5,38,56,{gu:1});}
 for(const j of s.jug){j.epoca=3;j.veto=['traductores'];Object.assign(j.res,{alimento:450,madera:400,piedra:250,oro:350});}
 for(const j of s.jug)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(j.i===0?dist(x,y,17,74)<15:x+y<costa(x-y)+3&&(dist(x,y,PLAZA.x,PLAZA.y)<22||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<7)||dist(x,y,COLL.x,COLL.y)<6))j.exp[id(x,y)]=1;
}
/* ---------- utilidades ---------- */
function jefe(s,p,slot,n,x,y,hp,nota){const u=s.unidad(p,slot,x,y);Object.assign(u,{heroe:n,hp,hpMax:hp,nota});return u.id;}
const JEFES={rey:{heroe:'Jaume I',hp:520,hpMax:520,nota:'Rey de Aragón, veintiún años. Si cae, se acaba el capítulo.',clave:'h0'},guillem:{heroe:'Guillem de Montcada',hp:300,hpMax:300,nota:'Vizconde de Bearne. Encabeza a los nobles catalanes.',clave:'hg'},ramon:{heroe:'Ramon de Montcada',hp:300,hpMax:300,nota:'Pariente de Guillem. Fue de los primeros en saltar a tierra.',clave:'hr'},nuno:{heroe:'Nuño Sánchez',hp:320,hpMax:320,nota:'Conde del Rosellón, Nunó Sanç en catalán. Primo del padre del rey.',clave:'hn'}};
function flota(s,q){const n=v=>Math.max(1,Math.round(v*(q||1))),B=[[['lancero',n(8),NOM.gente]],[['lancero',n(6),NOM.gente],['tirador',n(4)]],[['tirador',n(6)],['lancero',n(3),NOM.gente]],[['pesada',1,JEFES.ramon],['pesada',n(4),NOM.mont]],[['pesada',1,JEFES.guillem],['pesada',n(3),NOM.mont]],[['elite',n(4),NOM.temple],['ligera',n(4)]],[['pesada',1,JEFES.rey],['pesada',1,JEFES.nuno],['pesada',n(3)]]],P=[[16,79],[19,80],[21,76.5],[22,81],[24.5,78],[17,82],[18.5,76.5]],ids=[];
 B.forEach((b,i)=>{const u=s.unidad(0,'nave',P[i][0],P[i][1]);u.bodega=b.map(g=>g.slice());u.dir=6;u.nom=i===6?'Galera del rey':i>2&&i<6?'Tarida':'Nave de carga';u.nota=i>2&&i<6?'Barco de fondo plano para llevar caballos.':'Lleva hombres y pertrechos. Haz clic derecho en la costa para desembarcar.';ids.push(u.id);});return ids;}
const pal=(s,p,d)=>gesto(s,lim(-d/5,-3,3)),ani=(s,d)=>{if(s.esc.toma===undefined)s.esc.animo=lim(s.esc.animo+d,0,100);},viv=(s,d)=>{s.esc.viveres=lim(s.esc.viveres+d,0,100);},tes=(s,d)=>{if(s.esc.toma===undefined)s.esc.teson=lim(s.esc.teson+d,0,100);},con=(s,d)=>{s.esc.conc=lim(s.esc.conc+d,0,100);};
const vivo=(s,id)=>{const o=s.ents.get(id);return o&&o.hp>0?o:null;};
const tropas=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&!u.s.mar);
const abordo=s=>s.uds.reduce((a,u)=>a+(u.bodega?u.bodega.reduce((b,g)=>b+g[1],0):0),0);
const dentro=(u,m=0)=>u.x>R.x0-m&&u.x<R.x1+1+m&&u.y>R.y0-m&&u.y<R.y1+1+m;
const villasDe=(s,p)=>s.villas.filter(v=>v.p===p&&v.estado==='capitulada'&&v.rendida<0);
const refuerzo=(s,p,slot,n,x,y,x2,obj)=>{const ids=[];n=Math.round(n);for(let i=0;i<n;i++){const l=s.libreCerca(x+i%5,y+(i/5|0));if(l){const u=s.unidad(p,slot,l.x+.5,l.y+.5);if(x2)Object.assign(u,x2);ids.push(u.id);}}if(obj&&ids.length)s.orden(p,ids,obj,false,true);return ids;};
const not=(s,m,bien,son)=>s.ev.push({t:'noticia',p:s.esc.yo,m,bien,son});
const quita=(s,p,slot,n)=>{for(const u of s.uds)if(n>0&&u.p===p&&u.slot===slot&&u.hp>0&&!u.heroe){n--;s.mata(u,-1);}};
const marcha=(s,L)=>{for(const u of L){u.hp=0;s.ents.delete(u.id);}if(L.length){s.uds=s.uds.filter(u=>!L.includes(u));s.sucio=true;}return L.length;};
const hueco=(s,x,y,w)=>{const ok=(X,Y)=>{for(let b=0;b<w;b++)for(let a=0;a<w;a++){const x=X+a,y=Y+b;if(x<1||y<1||x>=s.N-1||y>=s.N-1||s.ocup[y*s.N+x]||s.ter[y*s.N+x]>=T.AGUA)return false;}return !s.eds.some(e=>e.plano&&X<e.x+e.w&&X+w>e.x&&Y<e.y+e.w&&Y+w>e.y);};for(let r=0;r<12;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.max(Math.abs(a),Math.abs(b))===r&&ok(x+a,y+b))return{x:x+a,y:y+b};return null;};
const paga=(r,n)=>({si:s=>s.jug[s.esc.yo].res[r]>=n,c:s=>{s.jug[s.esc.yo].res[r]-=n;}});
const sii=f=>({si:f,c:()=>{}});
const op=(h,p)=>p?{si:p.si,h:s=>{p.c(s);h(s);}}:{h};
const el=(k,v,f)=>s=>{s.esc.elec[k]=v;if(f)f(s);};
const sitio=s=>s.esc.real?cal(s)-s.esc.real:-1;
/* el real de Jaume I, al norte de la ciudad */
function planta(s){const e=s.esc;if(e.real)return;e.real=cal(s);e.o15=s.jug[0].est.perdidas>=15?1:0;const p=(slot,x,y)=>{const h=hueco(s,x,y,RQ.edi('castilla',slot).w);return h&&s.edificio(0,slot,h.x,h.y,true);},c=p('alcazar',REAL.x-2,REAL.y-3);if(c){e.campo0=c.id;if(e.yo)c.hp=c.hpMax=Math.round(c.hpMax*4);}
 p('cuartel',REAL.x+4,REAL.y-2);p('caballeriza',REAL.x-7,REAL.y-2);p('almacen',REAL.x+8,REAL.y+2);p('molino',REAL.x-4,REAL.y+3);for(const[x,y]of[[-4,-6],[1,-7],[4,-6],[8,-4],[-8,3],[5,3],[-1,3]])p('casa',REAL.x+x,REAL.y+y);
 if(e.yo===0){s.jug[0].casa={x:REAL.x,y:REAL.y};refuerzo(s,0,'aldeano',10,REAL.x-2,REAL.y+2);refuerzo(s,0,'lancero',6,REAL.x-2,REAL.y+5,NOM.gente);refuerzo(s,0,'tirador',5,REAL.x+3,REAL.y+4);refuerzo(s,0,'pesada',2,REAL.x+5,REAL.y+4);const r=s.jug[0].res;r.alimento+=300;r.madera+=250;r.oro+=200;}else s.jug[0].casa={x:REAL.x,y:REAL.y};
 e.vista=(e.vista||[]).concat([[0,REAL.x,REAL.y,9]]);not(s,'real',e.yo===0,'cuerno');}
/* abre brecha donde llegue la mina: tres tramos contiguos del lado norte */
function mina(s){const L=s.eds.filter(e=>e.p===1&&e.slot==='muralla'&&e.y===R.y0&&e.hp>0).sort((a,b)=>Math.abs(a.x-56)-Math.abs(b.x-56)).slice(0,3);for(const e of L)s.mata(e,0);ani(s,-9);s.esc.minada=cal(s);not(s,'mina',s.esc.yo===0,'derrumbe');}
/* lo que haría falta para que el rey y los barones acepten */
const cede=s=>s.esc.teson<=(montVivos(s)?44:26)+(s.esc.hechos.pla_regala?6:0)&&s.jug[0].est.perdidas>=55;
const montVivos=s=>[s.esc.hg,s.esc.hr].filter(i=>vivo(s,i)).length;
/* lo que cuesta imponer un pacto a los barones */
const precio=s=>(s.esc.venganza?45:[30,20,12][montVivos(s)])-(s.esc.hechos.parte?12:0)+(s.esc.hechos.calla?8:0);
const acaba=(s,m)=>{if(!V2.toma(s,m,m==='alcazar'?4:9))return;if(m==='alcazar'&&s.esc.yo===0){V2.rinde(s,1);V2.pendones(s,1,'castilla');hec(s,'asalto');V2.fama(s,16);}};
const remata=s=>{const e=s.esc,h=e.hechos;const m=e.como!=='alcazar'?e.como:h.saqueo?'asalto':'asalto_orden';s.acaba(e.yo?1:0,m);};
/* ---------- decisiones ---------- */
const DLG={
 ali:{yo:0,si:s=>cal(s)>3,op:[op(el('ali','oir',s=>{s.esc.vista=s.esc.vista.concat([[0,PONCA.x+2,PONCA.y-3,7],[0,PORRASSA.x+2,PORRASSA.y-5,7],[0,PLAZA.x,PLAZA.y,7]]);})),op(el('ali','no'))]},
 vanguardia:{yo:0,esp:40,si:s=>!!s.esc.tDes&&cal(s)-s.esc.tDes>45&&!s.esc.portopi,op:[
  op(el('vanguardia','montcada',s=>{tes(s,6);const L=refuerzo(s,0,'pesada',5,PONCA.x+2,PONCA.y-4,NOM.mont),H=[s.esc.hg,s.esc.hr].filter(i=>vivo(s,i));s.orden(0,L.concat(H),{t:'atacarmover',x:COLL.x-1,y:COLL.y+1});})),
  op(el('vanguardia','nuno',s=>{tes(s,-4);const L=refuerzo(s,0,'pesada',4,PONCA.x+2,PONCA.y-4),h=vivo(s,s.esc.hn);s.orden(0,L.concat(h?[h.id]:[]),{t:'atacarmover',x:COLL.x-1,y:COLL.y+1});})),
  op(el('vanguardia','juntos',s=>{tes(s,-9);refuerzo(s,0,'lancero',6,PONCA.x+2,PONCA.y-4,NOM.gente);}))]},
 montcada:{yo:0,esp:30,si:s=>!!s.esc.duelo,op:[op(el('montcada','callar',s=>{hec(s,'duelo');tes(s,4);})),op(el('montcada','venganza',s=>{hec(s,'venganza');gesto(s,2);tes(s,7);s.esc.venganza=1;}))]},
 benabet:{yo:0,esp:90,si:s=>sitio(s)>25,op:[op(el('benabet','si',s=>{for(const v of s.villas)if(v.lore.id!=='sineu'&&v.p===1){v.p=0;v.tEstado=cal(s);}s.jug[0].res.alimento+=250;s.esc.abet=1;s.esc.tAbet=s.t;hec(s,'abet');gesto(s,-1);viv(s,-6);})),op(el('benabet','no',s=>{gesto(s,1);}))]},
 bandera:{yo:0,esp:110,si:s=>s.esc.tAbet>0&&s.t-s.esc.tAbet>170,op:[op(el('bandera','castigar',s=>{hec(s,'ban_castiga');tes(s,-7);V2.fama(s,-8);})),op(el('bandera','pagar',s=>{hec(s,'ban_paga');tes(s,-1);}),paga('oro',180)),op(el('bandera','callar',s=>{hec(s,'ban_calla');tes(s,3);V2.fama(s,8);s.esc.abet=0;for(const v of s.villas)if(v.lore.id==='pollenca'){v.p=1;v.tRec=40;}}))]},
 agua:{yo:0,si:s=>sitio(s)>95,op:[op(el('agua','nuno',s=>{fuente(s);const h=vivo(s,s.esc.hn),L=refuerzo(s,0,'pesada',3,REAL.x-6,REAL.y+3);s.orden(0,L.concat(h?[h.id]:[]),{t:'atacarmover',x:FONT.x+1,y:FONT.y});})),op(el('agua','pozos',s=>{fuente(s);s.esc.pozos=1;}),paga('madera',150))]},
 cabeza:{yo:0,esp:45,si:s=>!!s.esc.fontLibre,op:[op(el('cabeza','lanzar',s=>{hec(s,'cabezas');gesto(s,2);ani(s,-7);})),op(el('cabeza','enterrar',s=>{hec(s,'entierra');gesto(s,-1);}))]},
 maquinas:{yo:0,si:s=>sitio(s)>150,op:[op(el('maquinas','marinos',s=>{refuerzo(s,0,'asedio',3,REAL.x,REAL.y+5);}),paga('oro',150)),op(el('maquinas','no',s=>{tes(s,-4);}))]},
 minas:{yo:0,si:s=>sitio(s)>235,op:[op(el('minas','si',s=>{s.esc.tMina=cal(s)+75;}),paga('madera',200)),op(el('minas','no'))]},
 presos:{yo:0,hasta:s=>sitio(s)>560,si:s=>sitio(s)>325&&s.uds.some(u=>u.p===0&&u.slot==='asedio'&&u.hp>0),op:[op(el('presos','tirar',s=>{hec(s,'pre_tira');ani(s,-8);tes(s,-6);V2.fama(s,14);})),op(el('presos','parar',s=>{hec(s,'pre_para');ani(s,5);tes(s,2);V2.fama(s,-10);s.esc.quietas=s.t+90;for(const u of s.uds)if(u.p===0&&u.slot==='asedio'){u.o=null;u.obj=null;u.ruta=null;}}))]},
 oferta1:{yo:0,si:s=>!!vivo(s,s.esc.h1)&&(sitio(s)>400||(sitio(s)>300&&s.esc.animo<60)),op:[op(el('oferta1','no',s=>{tes(s,5);})),op(el('oferta1','cobrar',s=>{s.acaba(1,'cobro');}))]},
 besantes:{yo:0,rep:1,esp:70,hasta:s=>s.esc.elec.oferta2!==undefined,si:s=>!!vivo(s,s.esc.h1)&&!!s.esc.elec.oferta1&&sitio(s)>460+(s.esc.fama-50)*1.2&&V2.habla(s,s.esc.animo,48),op:[
  op(el('besantes','tregua',s=>{gesto(s,-1);V2.pacta(s,180);})),op(el('besantes','seguir',s=>{tes(s,2);V2.recados(s,110);})),op(el('besantes','no',s=>{gesto(s,2);s.esc.dura=1;s.esc.tNo=s.t+160;}))]},
 parientes:{yo:0,tr:1,esp:50,si:s=>s.esc.tCond>0&&s.esc.tCond-s.t>15,op:[op(el('parientes','oir',s=>{hec(s,'oye');tes(s,2);})),op(el('parientes','parte',s=>{hec(s,'parte');}),paga('oro',300)),op(el('parientes','callar',s=>{hec(s,'calla');tes(s,-5);}))]},
 oferta2:{yo:0,tr:1,cond:1,esp:25,si:s=>V2.mesa(s),op:[
  op(el('oferta2','no',s=>{hec(s,'no_pacto');gesto(s,2);ani(s,9);V2.rompe(s,'niega');s.esc.tNo=1e9;})),
  op(el('oferta2','pacto',s=>{if(s.esc.teson>precio(s)){hec(s,'pacto');gesto(s,-2);acaba(s,'berberia');}else s.acaba(1,'motin');}))]},
 juramento:{yo:0,si:s=>!V2.parla(s)&&(!!s.esc.elec.oferta2&&sitio(s)>540||sitio(s)>(vivo(s,s.esc.h1)?630:440)),op:[op(el('juramento','jurar',s=>{hec(s,'jura');tes(s,14);for(const u of tropas(s,0))u.hp=Math.min(u.hpMax,u.hp+u.hpMax*.4);refuerzo(s,0,'pesada',4,REAL.x,REAL.y+5);refuerzo(s,0,'lancero',6,REAL.x+4,REAL.y+5,NOM.gente);})),op(el('juramento','noche',s=>{refuerzo(s,0,'lancero',5,53,21,NOM.gente);const m=s.eds.filter(e=>e.p===1&&e.slot==='muralla'&&e.y===R.y0&&e.hp>0).sort((a,b)=>Math.abs(a.x-52)-Math.abs(b.x-52))[0];if(m)s.mata(m,0);tes(s,-4);}))]},
 saqueo:{yo:0,fin:1,si:s=>s.esc.como==='alcazar',op:[op(el('saqueo','si',s=>{s.jug[0].res.oro+=600;hec(s,'saqueo');gesto(s,3);})),op(el('saqueo','guardia',s=>{hec(s,'guardia');gesto(s,-2);}))]},
 resto:{yo:0,fin:1,si:()=>true,op:[op(el('resto','pactar',s=>{hec(s,'res_pacta');gesto(s,-1);})),op(el('resto','subir',s=>{hec(s,'res_sube');gesto(s,2);}))]},
 // --- Abu Yahya ---
 notables:{yo:1,si:s=>cal(s)>3,op:[op(el('notables','perdon',s=>{hec(s,'not_perdona');con(s,14);gesto(s,-1);})),op(el('notables','matar',s=>{hec(s,'not_mata');con(s,-24);gesto(s,2);s.jug[1].res.oro+=300;refuerzo(s,1,'elite',4,55,38,NOM.almo);}))]},
 labradores:{yo:1,esp:80,si:s=>cal(s)>48,op:[op(el('labradores','casa',s=>{con(s,6);viv(s,10);})),op(el('labradores','quedan',s=>{con(s,-6);viv(s,-10);refuerzo(s,1,'lancero',10,45,38,NOM.leva);}))]},
 playa:{yo:1,esp:20,si:s=>!!s.esc.vela&&cal(s)-s.esc.vela>6,op:[
  op(el('playa','costa',s=>{const L=refuerzo(s,1,'ligera',4,46,42,NOM.anda).concat(refuerzo(s,1,'tirador',5,44,43));s.orden(1,L,{t:'atacarmover',x:PONCA.x+7,y:PONCA.y-6});})),
  op(el('playa','sierra',s=>{refuerzo(s,1,'lancero',7,38,45);refuerzo(s,1,'tirador',4,40,43);})),
  op(el('playa','muros',s=>{viv(s,8);refuerzo(s,1,'tirador',5,52,31);con(s,-4);}))]},
 benabet1:{yo:1,esp:110,si:s=>sitio(s)>30,op:[op(el('benabet','pagar',s=>{con(s,8);}),paga('oro',250)),{si:s=>s.esc.conc>=60,h:el('benabet','fiar',s=>{con(s,4);})},op(el('benabet','ir',s=>{for(const v of s.villas)if(v.lore.id!=='sineu'&&v.p===1){v.p=0;v.tEstado=cal(s);}s.esc.abet=1;hec(s,'abet_va');tes(s,6);ani(s,-6);}))]},
 familias1:{yo:1,si:s=>sitio(s)>95,op:[op(el('familias1','ir',s=>{hec(s,'fam_deja');gesto(s,-1);viv(s,5);con(s,6);})),op(el('familias1','vigilar',s=>{hec(s,'fam_vigila');con(s,-4);})),op(el('familias1','rehenes',s=>{hec(s,'fam_rehenes');gesto(s,2);con(s,-10);s.jug[1].res.oro+=150;}))]},
 agua1:{yo:1,si:s=>sitio(s)>170,op:[op(el('agua','si',s=>{let n=5;marcha(s,s.uds.filter(u=>u.p===1&&u.slot==='lancero'&&u.hp>0&&n-->0));tes(s,-9);s.esc.dormido=s.t+70;})),op(el('agua','no',s=>{ani(s,-3);}))]},
 presos1:{yo:1,hasta:s=>sitio(s)>420,si:s=>sitio(s)>250&&s.uds.some(u=>u.p===0&&u.slot==='asedio'&&u.hp>0),op:[op(el('presos','atar',s=>{hec(s,'atar');gesto(s,3);con(s,-5);s.esc.quietas=s.t+130;})),op(el('presos','no',s=>{hec(s,'pre_carcel');gesto(s,-1);}))]},
 contramina:{yo:1,si:s=>sitio(s)>320,op:[op(el('contramina','si',s=>{s.esc.tMina=0;s.esc.contra=1;tes(s,-3);}),paga('madera',180)),op(el('contramina','no'))]},
 oferta1b:{yo:1,hasta:s=>sitio(s)>560,si:s=>sitio(s)>400,op:[op(el('oferta1','si',s=>{tes(s,-8);s.esc.dormido=s.t+80;}),paga('oro',250)),op(el('oferta1','no',s=>{ani(s,5);}))]},
 besantes1:{yo:1,rep:1,esp:80,hasta:s=>!!s.esc.elec.rechazo,si:s=>(sitio(s)>480+(s.esc.fama-50)||sitio(s)>200&&s.esc.animo<40)&&V2.habla(s,0,50),op:[
  op(el('besantes1','tregua',s=>{gesto(s,-1);V2.pacta(s,180);})),op(el('besantes1','muralla',s=>{V2.recados(s,110);})),op(el('besantes1','no',s=>{gesto(s,1);s.esc.tNo=s.t+230;}))]},
 plaza1:{yo:1,tr:1,esp:50,si:s=>s.esc.tCond>0&&s.esc.tCond-s.t>15,op:[op(el('plaza1','decir',s=>{hec(s,'pla_dice');ani(s,-3);con(s,8);})),op(el('plaza1','callar',s=>{hec(s,'pla_calla');ani(s,2);con(s,-8);})),op(el('plaza1','regalos',s=>{hec(s,'pla_regala');tes(s,-7);}),paga('oro',250))]},
 oferta2b:{yo:1,tr:1,cond:1,esp:25,si:s=>V2.mesa(s),op:[
  op(el('oferta2b','si',s=>{if(cede(s)){hec(s,'pacto');acaba(s,'berberia1');}else{s.esc.elec.rechazo=1;ani(s,11);V2.rompe(s,'rechazo');}})),op(el('oferta2b','no',s=>{gesto(s,1);V2.rompe(s,'niega',220);}))]},
 sayri:{yo:1,rep:1,esp:120,si:s=>!V2.parla(s)&&sitio(s)>300&&(s.esc.animo<30||s.esc.brecha&&s.esc.animo<45||sitio(s)>700),op:[
  op(el('sayri','sierra',s=>{const e=s.esc;e.huida=cal(s);e.vista=(e.vista||[]).concat([[1,SIERRA.x,SIERRA.y,8]]);const l=s.libreCerca(51,36);e.hs=jefe(s,1,'ligera','Ibn Sayri',l.x+.5,l.y+.5,340,'Pariente del valí, el Xuaip de las crónicas cristianas. Llévalo a la sierra.');refuerzo(s,1,'ligera',4,51,35,NOM.anda);not(s,'sayri',null,'tambor');})),
  op(el('sayri','no',s=>{ani(s,5);}))]},
 libre1:{yo:1,fin:1,si:s=>!!s.esc.libre,op:[op(el('libre1','a',s=>{hec(s,'lib_a');gesto(s,-1);})),op(el('libre1','b',s=>{hec(s,'lib_b');gesto(s,1);})),op(el('libre1','c',s=>{hec(s,'lib_c');}))]},
 barcos1:{yo:1,fin:1,si:s=>s.esc.como==='berberia1',op:[op(el('barcos1','ninos',s=>{hec(s,'bar_ninos');})),op(el('barcos1','soldados',s=>{hec(s,'bar_soldados');})),op(el('barcos1','sabios',s=>{hec(s,'bar_sabios');}))]},
 pacto31:{yo:1,fin:1,si:s=>s.esc.como==='sierra',op:[op(el('pacto31','firmar',s=>{hec(s,'p31_firma');gesto(s,-1);})),op(el('pacto31','seguir',s=>{hec(s,'p31_sigue');gesto(s,1);}))]}
};
/* Fat Allah, al que la crónica llama Infantilla, desvía la fuente que abastece el campamento */
function fuente(s){const q=s.jug[1].mult;s.esc.font=cal(s);const l=s.libreCerca(FONT.x,FONT.y);s.esc.hi=jefe(s,1,'ligera','Fat Allah',l.x+.5,l.y+.5,240,'La crónica de Jaume lo llama Infantilla. Ha desviado el agua del campamento.');s.ents.get(s.esc.hi).inf=1;refuerzo(s,1,'lancero',9*q,FONT.x-3,FONT.y-1,{inf:1,...NOM.leva});refuerzo(s,1,'ligera',3*q,FONT.x+2,FONT.y+2,{inf:1,...NOM.anda});s.esc.vista=s.esc.vista.concat([[0,FONT.x,FONT.y,6]]);not(s,'agua',false,'tambor');}
/* el ejército que Abu Yahya manda a la sierra */
function sierra(s){const e=s.esc,q=s.jug[1].mult;e.portopi=cal(s);const a=e.yo?{}:{hu:1};refuerzo(s,1,'lancero',10*q,40,44,a);refuerzo(s,1,'tirador',8*q,42,42,a);refuerzo(s,1,'ligera',5*q,38,44,{...a,...NOM.anda});refuerzo(s,1,'elite',5*q,43,44,{...a,...NOM.almo});refuerzo(s,1,'pesada',3*q,41,46,{...a,...NOM.almo});e.hu0=s.uds.filter(u=>u.hu).length;not(s,'sierra',false,'tambor');}
/* ---------- cada segundo ---------- */
function historia(s){const e=s.esc,yo=e.yo,t=cal(s),q=s.jug[1-yo].mult,S=sitio(s);
 for(const p of[0,1]){const n=s.jug[p].est.perdidas-e.perd[p];e.perd[p]+=n;if(n>0){(e.caen=e.caen||[-99,-99])[p]=s.t;p?ani(s,-(yo?.19:e.real?.26:.1)*n):tes(s,-(yo?.055:.12)*n);}}
 for(const[k,m]of[['hg','muere_g'],['hr','muere_r'],['hn','muere_n']])if(e[k]&&!vivo(s,e[k])&&!e['x'+k]){e['x'+k]=1;tes(s,-6);not(s,m,yo===1);}
 if(yo&&!e.hpx){e.hpx=1;const a=s.eds.find(b=>b.p===1&&b.slot==='alcazar');if(a)a.hp=a.hpMax=Math.round(a.hpMax*1.8);}
 if(yo===0){
  if(!e.tDes&&tropas(s,0).length){e.tDes=t;const c=tropas(s,0)[0];e.playa=dist(c.x,c.y,PONCA.x,PONCA.y)<15?'santaponca':dist(c.x,c.y,PORRASSA.x,PORRASSA.y)<13?'porrassa':'ciudad';not(s,'tierra',true,'cuerno');}
  if(t>200&&!e.real&&abordo(s)&&!(t<(e.tTem||0))){if(!e.tTem)not(s,'temporal',false);e.tTem=t+6;s.orden(0,s.uds.filter(u=>u.s.mar&&!u.varada&&u.bodega&&u.bodega.length).map(u=>u.id),{t:'mover',x:PONCA.x,y:PONCA.y});}
  if(e.tDes&&!e.portopi&&t-e.tDes>62)sierra(s);
  if(e.portopi&&!e.pFin){const v=s.uds.filter(u=>u.hu&&u.hp>0);if(v.length>e.hu0*.3&&t-e.portopi>200&&!(t<(e.tBus||0))){e.tBus=t+10;const c=tropas(s,0);if(c.length){const o=c[c.length>>1];s.orden(1,v.map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y});}}
   if(v.length<=e.hu0*.3){e.pFin=t;for(const u of v)u.hu=0;s.orden(1,v.map(u=>u.id),{t:'mover',x:51,y:36});tes(s,9);not(s,'portopi',true,'cuerno');if(e.xhg||e.xhr)e.duelo=1;}}
  if(!e.real&&e.pFin&&(tropas(s,0).filter(u=>dist(u.x,u.y,REAL.x,REAL.y)<13).length>=8||t-e.pFin>200))planta(s);
  if(!e.real&&e.tDes&&!tropas(s,0).length&&!abordo(s)){s.acaba(1,'mar');return;}
  if(e.real){ // barcos de refuerzo por el puerto de sa Porrassa: gente y víveres
   const o=Math.floor(S/60);if(o>(e.ola||0)&&S<900){e.ola=o;const g=['lancero','tirador','pesada'][o%3];refuerzo(s,0,g,(g==='pesada'?4:6)+(q<.8?3:0),REAL.x-3+o%6,REAL.y+5,g==='lancero'?NOM.gente:0);s.jug[0].res.alimento+=80;s.jug[0].res.madera+=60;s.jug[0].res.oro+=50;}
   if(e.abet)s.jug[0].res.alimento+=.7;}
  if(e.tMina&&t>=e.tMina){e.tMina=0;mina(s);}
  if(e.hi&&!e.fontLibre){if(!vivo(s,e.hi)){e.fontLibre=t;tes(s,8);not(s,'font',true,'cuerno');}else tes(s,e.pozos?-.035:-.085);}
 }else{
  if(!e.vela&&t>=T_NAVES){e.vela=t;e.naves=flota(s,1.35*q);e.vista=e.vista.concat([[1,19,78,8]]);not(s,'velas',false,'tambor');if(e.conc<40){const n=marcha(s,s.uds.filter(u=>u.anda&&u.hp>0));if(n)not(s,'desertan',false);}}
  if(e.vela&&!e.rumbo&&t>=T_DES){e.rumbo=1;s.orden(0,e.naves,{t:'mover',x:PONCA.x,y:PONCA.y},false,true);}
  if(!e.tDes&&tropas(s,0).length){e.tDes=t;e.o40=e.conc>=40?1:0;not(s,'tierra1',false,'cuerno');}
  if(e.tDes&&!e.real){const L=tropas(s,0);if(L.filter(u=>dist(u.x,u.y,REAL.x,REAL.y)<14).length>=9||t-e.tDes>270&&L.length>=8){planta(s);const a=v=>Math.max(1,v*q);refuerzo(s,0,'lancero',a(9),REAL.x-3,REAL.y+4,NOM.gente);refuerzo(s,0,'tirador',a(7),REAL.x+3,REAL.y+4);refuerzo(s,0,'pesada',a(4),REAL.x+6,REAL.y+3);}
   else if(L.length<8&&!abordo(s)&&t-e.tDes>25){if(!(e.segunda>1)&&!(e.uOla&&t-e.uOla<45)){e.uOla=t;e.segunda=(e.segunda||0)+1;tes(s,-7);not(s,'rechazo_playa',true);const a={t:'atacarmover',x:COLL.x,y:COLL.y},w=v=>Math.max(1,v*q*1.35);refuerzo(s,0,'lancero',w(12),PORRASSA.x-3,PORRASSA.y-3,NOM.gente,a);refuerzo(s,0,'tirador',w(8),PORRASSA.x-5,PORRASSA.y-2,0,a);refuerzo(s,0,'pesada',w(7),PORRASSA.x-2,PORRASSA.y-5,0,a);}
    else if(e.segunda>1&&t-e.uOla>45&&L.length<5){V2.libre(s,'mar1',PONCA.x,PONCA.y);return;}}}
  if(e.real){const o=Math.floor(S/46);if(o>(e.ola||0)&&!(e.dormido>s.t)&&tropas(s,0).length<(q<1?40:60)&&S<1000){const g=S>380?1.3:1,w=Math.max(1,q)*g;e.ola=o;refuerzo(s,0,'lancero',4.8*w,REAL.x-4,REAL.y+3,NOM.gente);refuerzo(s,0,'tirador',3.4*w,REAL.x+2,REAL.y+3);refuerzo(s,0,o%2?'pesada':'elite',2.8*w,REAL.x+5,REAL.y+4,o%2?0:NOM.temple);if(S>110&&o%2)refuerzo(s,0,'asedio',Math.max(1,1.6*w),REAL.x-1,REAL.y+5);}
   if(!e.contra&&!e.minada&&S>370&&e.elec.contramina)mina(s);}
  // al rey lo protegen los suyos: herido, se retira a las naves y vuelve más tarde
  const r=vivo(s,e.h0);if(r&&r.hp<r.hpMax*.4){r.hp=0;s.ents.delete(r.id);s.sucio=true;e.h0=0;e.reyV=t+75;tes(s,-6);not(s,'huye',true);}else if(e.reyV&&t>e.reyV&&e.real){e.reyV=0;const l=s.libreCerca(REAL.x,REAL.y+2);e.h0=jefe(s,0,'pesada','Jaume I',l.x+.5,l.y+.5,520,JEFES.rey.nota);}else if(r&&e.real&&s.t-r.golpe>10&&dist(r.x,r.y,REAL.x,REAL.y)<8)r.hp=Math.min(r.hpMax,r.hp+6);
 }
 {const h=vivo(s,e['h'+yo]),K=yo?vivo(s,(s.eds.find(b=>b.p===1&&b.slot==='alcazar')||{}).id):vivo(s,e.campo0);if(h&&K&&dist(h.x,h.y,K.cx,K.cy)<6)h.hp=Math.min(h.hpMax,h.hp+6);}
 if(e.real){
  // la ciudad: víveres, recuas y ánimo
  const hu=s.eds.filter(b=>b.p===1&&b.slot==='huerta'&&b.hp>0&&b.obra>=1).length;e.viveres=lim(e.viveres-((yo?.2:.17)-Math.min(4,hu)*.02),0,100);
  for(const v of villasDe(s,1)){v.tRec=(v.tRec||0)-1;if(v.tRec<=0){v.tRec=90;if(s.t-Math.max(...v.enojo)<8){v.tRec=12;continue;}const l=s.libreCerca(v.cx|0,v.cy+3|0);if(l){const u=s.unidad(1,'aldeano',l.x+.5,l.y+.5);u.recua=yo?9:7;}}}
  for(const u of s.uds)if(u.recua&&u.hp>0){if(dentro(u,-.4)){u.hp=0;s.ents.delete(u.id);s.sucio=true;viv(s,u.recua);e.recuas++;ani(s,.6);s.ev.push({t:'recua',p:1,ok:true});}else if(!u.o)s.asigna(u,{t:'mover',x:u.x>58?63.5:54.5,y:u.x>58?31.5:35.5});}
  let d=0;if(e.viveres<50)d-=(50-e.viveres)/50*.12;else if(e.viveres>70&&e.animo<85)d+=.02;if(yo)d+=(e.conc-55)/55*.03;if(s.uds.some(u=>u.p===0&&dentro(u,-1)))d-=.12;ani(s,d);
  let k=yo?.022:.036;if(S>560)k+=.02;if(yo===0&&s.jug[0].res.alimento<80)k+=.04;tes(s,-k*(yo?Math.pow(q,-.5):Math.pow(q,.6)));
  const nv=villasDe(s,1).length;if(nv<e.vil&&!(e.abet&&!e.xab)){tes(s,5);ani(s,-5);}if(e.abet)e.xab=1;e.vil=nv;
  if(!e.brecha&&s.jug[0].est.brechas>0){e.brecha=t;tes(s,6);ani(s,-7);if(!e.minada||t-e.minada>3)not(s,'brecha',yo===0);}
 }
 // finales
 if(yo===0){
  if(e.h0&&!vivo(s,e.h0)){s.acaba(1,'rey');return;}
  if(!s.eds.some(b=>b.p===1&&b.slot==='alcazar'&&b.hp>0)){not(s,'toma',true,'cuerno');acaba(s,'alcazar');return;}
  if(e.real&&e.animo<=0&&vivo(s,e.h1)&&!e.elec.oferta2){e.elec.oferta1=e.elec.oferta1||'no';V2.rendidos(s,e.animo);}else if(e.real&&e.animo<=0&&!V2.parla(s)&&!e.dlg){V2.entran(s);return;}if(!vivo(s,e.h1)&&!e.xh1){e.xh1=1;ani(s,-22);not(s,'cae_vali',true);}
  if(e.campo0&&!vivo(s,e.campo0)){s.acaba(1,'rota');return;}
  if(!V2.parla(s)&&!e.dlg&&(e.teson<=0||S>LIM)){s.acaba(1,'reembarco');return;}
 }else{
  if(!e.huida&&!vivo(s,e.h1)){s.acaba(0,'vali');return;}
  if(!e.huida&&!s.eds.some(b=>b.p===1&&b.slot==='alcazar'&&b.hp>0)){s.acaba(0,'asalto1');return;}
  if(e.campo0&&!vivo(s,e.campo0)){V2.libre(s,'real_caido',PONCA.x,PONCA.y);return;}
  if(!e.huida&&(V2.parla(s)||e.dlg))return;if(e.teson<=0||S>LIM){V2.libre(s,'invierno',PONCA.x,PONCA.y);return;}
  if(!e.huida&&e.animo<=0){s.acaba(0,'puertas');return;}
  if(e.huida){const h=vivo(s,e.hs),L=tropas(s,1).filter(u=>dist(u.x,u.y,SIERRA.x,SIERRA.y)<10&&u.id!==e.hs);if(!h){s.acaba(0,'sayri_cae');return;}if(!e.fuera&&dist(h.x,h.y,SIERRA.x,SIERRA.y)<6){e.fuera=t;not(s,'fuera',true);}
   if(e.fuera&&(t-e.fuera>45||L.length>=tropas(s,1).length-1)||t-e.huida>260){e.salvos=e.fuera?L.length:0;if(e.salvos>=15)acaba(s,'sierra');else s.acaba(0,'sierra_solo');return;}}
 }
}
const OBJ={0:[
 {t:'Desembarca: selecciona las naves y haz clic derecho en una playa',f:s=>!!s.esc.tDes&&!abordo(s)},
 {t:'Rompe el ejército de Abu Yahya en la sierra de Portopí',f:s=>!!s.esc.pFin},
 {t:'Lleva la hueste al norte de la ciudad y planta el real',f:s=>!!s.esc.real},
 {t:'Recupera el agua del campamento: derrota a Fat Allah',f:s=>!!s.esc.fontLibre},
 {p:1,t:'Toma la Almudaina, o pacta la rendición si los barones te dejan',f:s=>s.esc.toma!==undefined}],
 1:[
 {t:'Llega al desembarco con la isla de tu lado',f:s=>!!s.esc.o40},
 {t:'Hazles pagar cara la playa y la sierra: que pierdan 15 hombres antes de plantar el real',f:s=>s.esc.real?!!s.esc.o15:s.jug[0].est.perdidas>=15},
 {t:'Guarda las huertas y las recuas: son la despensa de la ciudad',f:s=>s.esc.recuas>=5},
 {p:1,t:'Resiste hasta el final del invierno, pacta la salida a Berbería o salva a los tuyos en la sierra',f:s=>s.esc.toma!==undefined||!!(s.fin&&s.fin.p===1)}]};
const fecha=s=>{const e=s.esc;if(e.como==='alcazar')return'31 de diciembre de 1229';if(!e.real){if(!e.tDes)return e.yo&&!e.vela?(cal(s)<45?'julio de 1229':'agosto de 1229'):'septiembre de 1229, al alba';const d=cal(s)-e.tDes;return(d<60?'10':d<170?'12':'13')+' de septiembre de 1229';}const S=cal(s)-e.real,D0=14+S/DUR*200,M=[['septiembre',30],['octubre',31],['noviembre',30],['diciembre',31],['enero',31],['febrero',28],['marzo',31],['abril',30]];let d=D0,i=0;while(i<7&&d>M[i][1]){d-=M[i][1];i++;}return M[i][0]+' de '+(i<4?1229:1230);};
const mmss=t=>RQ.mmss(t);
const LUG={0:'La hueste del rey',1:'Los de Madina Mayurqa'};
function causas(s,p){const e=s.esc,o=[];if(e.toma!==undefined)return[['La guerra ha terminado aquí',0]];if(e.tregua>s.t)o.push(['Hay tregua: nadie pelea',1]);
 if(p){if(e.yo===1)o.push(e.conc>=60?['La isla se fía de ti',1]:e.conc>=40?['La isla duda de ti',0]:['La isla no se fía de ti',-1,'que la isla no se fía de ti']);if(e.real){const v=e.viveres;o.push(v>70?['Tienen pan de sobra',1]:v>50?['Tienen pan para unas semanas',0]:v>25?['El pan empieza a faltar',-1,'el pan']:v>6?['Queda muy poco pan',-2,'el pan']:['No queda pan',-3,'el hambre']);const n=villasDe(s,1).length;o.push(n>1?['Les llegan recuas de '+n+' villas',1]:n?['Solo les llegan recuas de una villa',0]:['No les llega ninguna recua',-1,'el aislamiento']);}
  if(e.brecha)o.push(['Hay una brecha en la muralla',-1,'la brecha']);if(e.real&&s.uds.some(u=>u.p===0&&!u.paz&&dentro(u,-1)))o.push(['Hay soldados del rey dentro',-2,'los soldados que hay dentro']);}
 else{if(e.real)o.push([sitio(s)>450?'Es pleno invierno y duermen en tiendas':'Llevan meses lejos de casa',-1,'el tiempo que llevan aquí']);else if(!e.tDes&&(e.vela||!e.yo))o.push(['Siguen en los barcos',0]);if(e.hi&&!e.fontLibre)o.push([e.pozos?'Beben de los pozos: no hay fuente':'Les han cortado el agua',-2,'la falta de agua']);if(e.yo===0&&e.real&&s.jug[0].res.alimento<80)o.push(['Casi no hay comida en el campamento',-2,'la falta de comida']);if(e.abet)o.push(['Ben Abet les manda comida',1]);if(e.venganza)o.push(['Han jurado vengar a los Montcada',1]);else if(e.xhg||e.xhr)o.push(['Han perdido a los Montcada',-1]);}
 if(V2.caidos(s,p))o.push(['Han perdido gente hace poco',-1,'los muertos de estos días']);return o;}
const ESC={v2:1,barras:['teson','animo'],lugar:'Mallorca',causas,cede,precio,alivio:(s,p)=>p===1&&s.esc.viveres<30,perdida:(s,p)=>p===1&&!!s.esc.real&&s.esc.viveres<14,cuenta:s=>s.esc.yo===1&&!s.esc.vela&&s.t>40?'los vigías miran al oeste':'',
 mapa,resuelve:V2.resuelve,DLG,OBJ,fecha,entero:true,corona:true,sinAlcazar:true,
 rotulos:[[57.5,29.5,'MADINA MAYURQA',1],[60.5,37,'Almudaina'],[16,66,'Santa Ponça',1],[34,60,'Sa Porrassa'],[30,46,'Sierra de Portopí'],[49,63,'Portopí'],[10,83,'Pantaleu'],[FONT.x,FONT.y-2,'La fuente'],[14,28,'SERRA DE TRAMUNTANA'],[60,62,'Badia de Mayurqa']],
 nombres:{alcazar:{castilla:['Real de Jaume I','El campamento, cerrado con empalizada. Si cae, se acaba el cerco.'],andalus:['Almudaina','El alcázar del valí, junto al puerto. Si cae, cae la ciudad.']},casa:{castilla:['Tienda','Aloja a parte de la hueste.'],andalus:['Casa','Aloja a familias de la ciudad.']}},
 figp:{castilla:{alcazar:'real',casa:'tienda'}},
 aviso0:{0:'Tus naves están frente a la costa. Selecciónalas y haz clic derecho en una playa.',1:'La flota de Jaume se está reuniendo al otro lado del mar. Prepara la isla.'},
 balance:s=>{const e=s.esc,o=[['Fecha',fecha(s)],['Los tuyos al final',Math.round(e.yo?e.animo:e.teson)+' de 100'],['Ellos al final',Math.round(e.yo?e.teson:e.animo)+' de 100']];
  if(e.yo===0){o.push(['Dónde desembarcaste',{santaponca:'Santa Ponça, como en 1229',porrassa:'Sa Porrassa',ciudad:'Cerca de la ciudad'}[e.playa]||'No llegaste a tierra']);o.push(['Los Montcada',montVivos(s)===2?'Vivos los dos. En 1229 murieron en Portopí':montVivos(s)?'Murió uno de los dos':'Muertos, como en 1229']);o.push(['Ben Abet',e.abet?'Te abasteció, como en 1229':'No fue tu aliado']);}
  else{o.push(['Los notables',e.elec.notables==='matar'?'Ejecutados':'Perdonados, como en 1229']);o.push(['Ben Abet',e.abet?'Se pasó a Jaume, como en 1229':'Siguió contigo']);o.push(['Los Montcada',montVivos(s)?'Vivos':'Muertos, como en 1229']);}
  if(e.salvos!==undefined)o.push(['Soldados que llegaron a la sierra',e.salvos]);o.push(['Recuas que llegaron / cortadas',e.recuas+' / '+e.cortadas]);return o;},
 rival:(s,yo,n)=>yo===0?new IAMayurqa(s,1,n):new IAJaume(s,0,n),
 objetivo:(s,p,j,ej)=>{if(p!==0)return null;const S=sitio(s);if(S<0)return null;const hi=vivo(s,s.esc.hi);if(hi)return hi;const v=villasDe(s,1)[0];if(v&&S<420)return v;return ej.length>16?s.eds.find(e=>e.p===1&&e.slot==='alcazar'):null;},
 prepara:(A,t,luego)=>{for(const f of[1,2])for(const k of['real','tienda'])t.push(()=>A.edificio('castilla',k,f));for(let v=0;v<3;v++)t.push(()=>A.nodo('risco',v));for(let d=0;d<8;d++)for(const a of['quieto','andar'])t.push(()=>A.unidad('castilla','nave',a,d,0));}};
ESC.medidores=V2.medidores(ESC,LUG);ESC.tic=V2.reloj(ESC,{rit:s=>s.esc.real?RIT:s.esc.yo&&!s.esc.vela?.55:1,pausa:160,historia,remata,raya:s=>s.esc.yo?[[REAL,13,{x:57,y:33}]]:[[PLAZA,14,{x:REAL.x,y:REAL.y+4}]]});
RQ.ESC.mallorca=ESC;
/* ================= Rivales ================= */
const ronda=(s,p,L,x,y,r)=>{const f=L.filter(u=>!u.o&&dist(u.x,u.y,x,y)>r);if(f.length)s.orden(p,f.map(u=>u.id),{t:'atacarmover',x,y},false,true);};
class IAMayurqa{ // el valí: sale a la sierra, se encierra, repara y hace salidas
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.72:nivel==='dificil'?1.3:1;this.r=RQ.rngDe((sim.op.semilla||1)*31+p);this.sig=1;this.tSal=0;this.sal=[];this.finSal=0;}
 paso(){const s=this.s;if(s.fin||s.t<this.sig||s.esc.toma!==undefined)return;this.sig=s.t+2;const p=this.p,j=this.j,e=s.esc,m=j.mult;
  for(const id of j.pend.slice())s.decidir(p,id,'capitulacion');
  const mis=s.uds.filter(u=>u.p===p&&u.hp>0),en=tropas(s,1-p);
  // guardas de las playas y ejército de la sierra
  for(const u of mis)if((u.gu||u.hu)&&!u.o){const v=en.filter(w=>dist(w.x,w.y,u.x,u.y)<(u.gu?17:cal(s)-e.portopi>55?60:19)).sort((a,b)=>dist(a.x,a.y,u.x,u.y)-dist(b.x,b.y,u.x,u.y))[0];if(v)s.orden(p,[u.id],{t:'atacarmover',x:v.x,y:v.y});else if(u.hu&&dist(u.x,u.y,COLL.x+3,COLL.y-3)>5)s.orden(p,[u.id],{t:'atacarmover',x:COLL.x+3,y:COLL.y-3});}
  if(e.real)for(const u of mis)if(u.inf&&!u.o){const v=en.find(w=>dist(w.x,w.y,FONT.x,FONT.y)<9);if(v)s.orden(p,[u.id],{t:'atacarmover',x:v.x,y:v.y});else if(dist(u.x,u.y,FONT.x,FONT.y)>4)s.orden(p,[u.id],{t:'mover',x:FONT.x,y:FONT.y});}
  const f=(e.viveres>15?1:.35)*m*2;j.res.alimento+=1.1*f;j.res.madera+=.5*f;j.res.piedra+=.3*f;j.res.oro+=.5*f;
  const ald=mis.filter(u=>u.slot==='aldeano'&&!u.recua),tr=mis.filter(u=>u.slot!=='aldeano'&&!u.hu&&!u.gu&&!u.inf&&u.id!==e.h1);
  const cnt=k=>tr.filter(u=>u.slot===k).length,pide=(a,k,max)=>{const q=s.eds.find(q=>q.p===p&&q.slot===a&&q.obra>=1);if(q&&q.cola.length<1&&cnt(k)<max)s.producir(p,q.id,k);};
  if(tr.length<30*m){pide('cuartel',cnt('tirador')<cnt('lancero')?'tirador':'lancero',15);pide('templo','elite',6);pide('caballeriza','ligera',5);}if(ald.length<6)pide('alcazar','aldeano',99);
  const intr=en.filter(u=>dentro(u,.5));
  if(!intr.length){const rota=s.eds.filter(q=>q.p===p&&dentro({x:q.cx,y:q.cy},2.5)&&(q.obra<1||q.hp<q.hpMax*.7)&&!en.some(u=>dist(u.x,u.y,q.cx,q.cy)<6));for(const u of ald)if(!u.o||u.o.t==='recolectar'){const q=rota.shift();if(q)s.orden(p,[u.id],{t:'construir',id:q.id});else if(!u.o){const h=s.eds.find(q=>q.p===p&&q.slot==='huerta'&&q.gente<2);if(h&&!en.some(v=>dist(v.x,v.y,h.cx,h.cy)<9))s.orden(p,[u.id],{t:'recolectar',id:h.id});}}
   if(s.tick%200<40)for(const[k,x,y]of e.muro)if(!s.ocup[y*s.N+x]&&!en.some(u=>dist(u.x,u.y,x,y)<9))s.construir(p,k,x,y,null);}
  if(!tr.length)return;
  if(intr.length){const o=intr[0];s.orden(p,tr.filter(u=>!u.obj&&!(u.o&&u.o.t==='atacar')).map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y});return;}
  const vive=this.sal.map(i=>s.ents.get(i)).filter(Boolean);
  if(vive.length){if(s.t>this.finSal||vive.length<3){s.orden(p,vive.map(u=>u.id),{t:'mover',x:57,y:31});this.sal=[];this.tSal=s.t+70/m+this.r()*50;}return;}
  const lej=tr.filter(u=>!u.o&&!dentro(u,.5));if(lej.length)s.orden(p,lej.map(u=>u.id),{t:'mover',x:57,y:31});
  if(!e.real||s.t<e.real+80||s.t<this.tSal||tr.length<14)return;
  const h=s.eds.find(q=>q.p===p&&q.slot==='huerta'&&s.t-q.golpe<6),v=s.villas.find(v=>v.p===p&&s.t-v.enojo[1-p]<8&&dist(v.cx,v.cy,PLAZA.x,PLAZA.y)<34);
  const o=h?{x:h.cx,y:h.cy}:v?{x:v.cx,y:v.cy}:en.filter(u=>dist(u.x,u.y,PLAZA.x,PLAZA.y)<17).sort((a,b)=>dist(a.x,a.y,57,31)-dist(b.x,b.y,57,31))[0];
  if(!o||s.cerca(o.x,o.y,6).filter(u=>u.p!==p).length>tr.length*.5)return;const g=tr.filter(u=>u.slot!=='tirador').slice(0,10);if(g.length<6)return;this.sal=g.map(u=>u.id);this.finSal=s.t+55;s.orden(p,this.sal,{t:'atacarmover',x:o.x,y:o.y});}
}
IAMayurqa.prototype.clase='IAMayurqa';RQ.IAMayurqa=IAMayurqa;RQ.V2.sordo(IAMayurqa);
class IAJaume{ // Jaume I: playa, sierra, real y asaltos con máquinas
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.72:nivel==='dificil'?1.28:1;this.r=RQ.rngDe((sim.op.semilla||1)*37+p);this.sig=1;this.tSal=0;this.sal=[];this.ejer=[];this.finSal=0;}
 paso(){const s=this.s;if(s.fin||s.t<this.sig)return;this.sig=s.t+2;const p=this.p,e=s.esc,m=this.j.mult;for(const id of this.j.pend.slice())s.decidir(p,id,'capitulacion');
  const L=tropas(s,p),en=tropas(s,1);if(!L.length)return;const h=vivo(s,e.h0),jf=[e.h0].filter(Boolean);
  if(!e.real){const d=cal(s)-e.tDes;if(d<28)return;const W=[[26,57],[COLL.x,COLL.y],[39,38],[42,20],[REAL.x-3,REAL.y+2]];this.ejer=this.ejer||[];const cx=L.reduce((a,u)=>a+u.x,0)/L.length,cy=L.reduce((a,u)=>a+u.y,0)/L.length;let i=this.finSal|0;if(i<4&&L.filter(u=>dist(u.x,u.y,W[i][0],W[i][1])<8).length>=L.length*.55)i=this.finSal=i+1;const [x,y]=W[i],G=L.filter(u=>!jf.includes(u.id));if(i<3)ronda(s,p,G,x,y,3.5);else{ // junto a la ciudad pasan de largo, sin responder a las torres
    const f=G.filter(u=>dist(u.x,u.y,x,y)>4),pel=f.filter(u=>en.some(v=>dist(u.x,u.y,v.x,v.y)<5&&!dentro(v,1)));if(pel.length)s.orden(p,pel.filter(u=>!u.obj).map(u=>u.id),{t:'atacarmover',x,y},false,true);const r=f.filter(u=>!pel.includes(u)&&(!u.o||u.o.t!=='mover'));if(r.length)s.orden(p,r.map(u=>u.id),{t:'mover',x,y},false,true);}if(h&&!h.o&&dist(h.x,h.y,cx,cy)>5)s.orden(p,[h.id],{t:'mover',x:cx-2,y:cy+1});return;}
  if(h&&!h.o&&dist(h.x,h.y,REAL.x,REAL.y)>4)s.orden(p,[h.id],{t:'mover',x:REAL.x,y:REAL.y+1});
  const G=L.filter(u=>!jf.includes(u.id)),S=cal(s)-e.real,cerca=en.filter(u=>dist(u.x,u.y,REAL.x,REAL.y)<13);
  if(e.dormido>s.t){const f=G.filter(u=>dist(u.x,u.y,REAL.x,REAL.y+3)>8&&!(u.o&&u.o.t==='mover')&&!en.some(v=>!dentro(v,2)&&dist(u.x,u.y,v.x,v.y)<4));if(f.length)s.orden(p,f.map(u=>u.id),{t:'mover',x:REAL.x,y:REAL.y+4},false,true);this.sal=[];this.tSal=Math.max(this.tSal,e.dormido);return;}
  if(cerca.length){const o=cerca[0];s.orden(p,G.filter(u=>!u.obj&&dist(u.x,u.y,REAL.x,REAL.y)<22&&u.slot!=='asedio').map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y},false,true);return;}
  // las máquinas tiran a la muralla desde lejos; la tropa entra por la brecha
  const quietas=e.quietas>s.t,maq=G.filter(u=>u.slot==='asedio'),mu=s.eds.filter(b=>b.p===1&&b.hp>0&&b.y<=R.y0&&(b.s.muro||b.slot==='torre')).sort((a,b)=>Math.abs(a.cx-57)-Math.abs(b.cx-57))[0];
  for(const u of maq)if(quietas){if(u.act!=='no'){u.act='no';u.o=null;u.obj=null;u.ruta=null;}}else if(u.act==='no')delete u.act;
  if(!quietas)for(const u of maq)if(!u.o){if(mu)s.orden(p,[u.id],{t:'atacar',id:mu.id});else{const a=s.eds.find(b=>b.p===1&&b.slot==='alcazar');if(a)s.orden(p,[u.id],{t:'atacar',id:a.id});}}
  const vive=this.sal.map(i=>s.ents.get(i)).filter(Boolean);
  if(vive.length){if(vive.length<5||s.t>this.tSal+80){s.orden(p,vive.map(u=>u.id),{t:'mover',x:REAL.x,y:REAL.y+4},false,true);this.sal=[];this.tSal=s.t+62/m;}else ronda(s,p,vive,59,33,3);return;}
  const inf=G.filter(u=>u.slot!=='asedio');ronda(s,p,inf,REAL.x+(this.r()*6-3),REAL.y+4,7);
  if(S<60)return;
  // antes del primer asalto, algaras contra las huertas y las villas
  if(s.t>this.tSal&&inf.length>=14*Math.min(1,m+.1)){if(S<170){const v=villasDe(s,1)[0],q=s.eds.find(b=>b.p===1&&b.slot==='huerta'&&b.hp>0),o=v&&this.r()<.55?v:q;if(o){const g=inf.filter(u=>u.s.clase==='caballeria').slice(0,9);if(g.length>4){this.sal=g.map(u=>u.id);this.tSal=s.t;s.orden(p,this.sal,{t:'atacar',id:o.id},false,true);return;}}}
   const n=inf.slice(0,Math.ceil(inf.length*.78));this.sal=n.map(u=>u.id);this.tSal=s.t;s.orden(p,this.sal,{t:'atacarmover',x:59,y:33},false,true);}}
}
IAJaume.prototype.clase='IAJaume';RQ.IAJaume=IAJaume;RQ.V2.sordo(IAJaume);
})();
