(function(){
const RQ=globalThis.RQ,V2=RQ.V2,cal=V2.cal,hec=V2.hec,gesto=V2.gesto,D=RQ.DATA,T=RQ.T;
/* ================= Capítulo 4: Alarcos, 1195 =================
 p0 = Alfonso VIII, p1 = el califa al-Mansur. Preparativos y batalla, como en Sagrajas, con tres diferencias:
 la muralla de Alarcos está a medio hacer, los algaces practican el tornafuye solos y, si ganas como califa, queda el castillo.
 Medidores: linea (ejército almohade), hueste (castellanos), conc (concordia entre almohades y andalusíes). */
const T_B=510,LIMITE=540,NOCHE=540,SALVA=12,LEON=170,RIT=.6;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const R={x0:11,y0:13,x1:31,y1:32},CIU={x:21,y:23},LOMA={x:40,y:41},CAM={x:53,y:51},TOL={x:5,y:4};
const VILLAS=[{id:'calatrava',x:56,y:9,p:0,estilo:0},{id:'caracuel',x:13,y:58,p:0,estilo:1},{id:'andujar',x:58,y:64,p:1,estilo:2},{id:'baeza',x:66,y:44,p:1,estilo:2}];
Object.assign(RQ.LUGARES,{calatrava:{id:'calatrava',nombre:'Calatrava',nombreAndalusi:'Qalʿat Rabāḥ',nota:'Fortaleza sobre el Guadiana y primera casa de la orden que lleva su nombre. Se perdió tras la batalla.'},
 caracuel:{id:'caracuel',nombre:'Caracuel',nombreAndalusi:'',nota:'Castillo en el camino de Córdoba. Cayó en manos almohades después de Alarcos.'},
 andujar:{id:'andujar',nombre:'Andújar',nombreAndalusi:'Andūŷar',nota:'Villa almohade del valle del Guadalquivir. El juego la acerca mucho.'},
 baeza:{id:'baeza',nombre:'Baeza',nombreAndalusi:'Bayyāsa',nota:'Ciudad almohade de la cora de Jaén, al otro lado de Sierra Morena. El juego la acerca mucho.'}});
const RIO=[[64,-2],[42,4],[22,5],[8,10],[5,30],[3,50],[-2,63]];
const aRio=(x,y)=>{let m=99;for(let i=1;i<RIO.length;i++){const[a,b]=RIO[i-1],[c,d]=RIO[i],q=lim(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);m=Math.min(m,dist(x,y,a+(c-a)*q,b+(d-b)*q));}return m;};
function mapa(s){
 const N=s.N,ter=s.ter,rnd=s.rng,id=(x,y)=>y*N+x,M=N-1,yo=s.op.yo;s.base=[{x:21,y:23},{x:53,y:51}];
 s.esc={id:'alarcos',yo,lento:.36,linea:90,hueste:90,conc:55,vistos:[],elec:{},tDlg:0,...structuredClone(V2.ini),acum:0,campos:[[],[]],recuas:0,cortadas:0,vista:yo?[[1,31,33,7]]:[]};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=id(x,y);ter[k]=(Math.sin(x*.17-y*.1)+Math.sin(y*.22+x*.09)+rnd()*.5)>-.15?T.SECO:T.HIERBA;
  if(aRio(x+.5+.7*Math.sin(y*.6),y+.5+.6*Math.sin(x*.5))<=1.8){ter[k]=T.AGUA;if(x>=14&&x<=15)ter[k]=T.PUENTE;if(Math.abs(x-36)<=1||Math.abs(y-41)<=1)ter[k]=T.VADO;}
  if(x>=R.x0&&x<=R.x1&&y>=R.y0&&y<=R.y1)ter[k]=T.TIERRA;}
 VILLAS.forEach(d=>{const v={id:s.sig++,k:'v',x:d.x,y:d.y,w:4,cx:d.x+2,cy:d.y+2,lore:RQ.LUGARES[d.id],estilo:d.estilo,hp:D.VILLA.hp,hpMax:D.VILLA.hp,estado:'capitulada',p:d.p,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1};
  s.ents.set(v.id,v);s.villas.push(v);s.marca(v,v.id);for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const X=d.x+x,Y=d.y+y;if(X<N&&Y<N&&ter[id(X,Y)]<=T.SECO)ter[id(X,Y)]=T.TIERRA;}});
 const libre=new Uint8Array(N*N),camino=L=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],n=dist(a[0],a[1],b[0],b[1])*2;for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u|0,Y=y+v|0;if(X>=0&&Y>=0&&X<N&&Y<N)libre[id(X,Y)]=1;}const k=id(x|0,y|0);if(ter[k]<=T.TIERRA)ter[k]=T.CAMINO;}}};
 camino([[15,12],[15,7],[6,3]]);camino([[33,23],[40,18],[55,12]]);camino([[22,34],[28,37],[40,43],[50,50]]);camino([[21,34],[17,46],[16,57]]);camino([[54,53],[58,63]]);camino([[56,50],[66,47]]);
 const plaza=(c,r)=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const X=c.x+x,Y=c.y+y;if(X>0&&Y>0&&X<N&&Y<N&&Math.hypot(x,y)<=r&&ter[id(X,Y)]<=T.SECO)ter[id(X,Y)]=T.TIERRA;}};plaza(CAM,5);
 const ed=(p,slot,x,y,hecho=true)=>s.edificio(p,slot,x,y,hecho),C=s.esc.campos;
 // Alarcos: norte y oeste cerrados; al sur y al este, cimientos y huecos
 ed(0,'puerta',14,R.y0-1);ed(0,'puerta',R.x1,22);ed(0,'puerta',21,R.y1);for(const[x,y]of[[11,13],[31,13],[11,32],[22,13]])ed(0,'torre',x,y);ed(0,'torre',31,32,false);
 const muro=(x,y,ok)=>{if(s.ocup[id(x,y)])return;if(ok)ed(0,'muralla',x,y);else if((x*3+y*5)%7<4)ed(0,'muralla',x,y,false);};
 for(let x=R.x0;x<=R.x1;x++){muro(x,R.y0,true);muro(x,R.y1,x<18);}for(let y=R.y0;y<=R.y1;y++){muro(R.x0,y,true);muro(R.x1,y,y<19);}
 C[0].push(ed(0,'alcazar',15,18).id);ed(0,'cuartel',22,17);ed(0,'caballeriza',26,24);ed(0,'templo',14,25);ed(0,'almacen',20,28);ed(0,'molino',27,16);for(const[x,y]of[[20,21],[23,21],[19,24],[22,25],[26,29],[17,29],[25,20]])ed(0,'casa',x,y);
 if(yo===1)campo(s,1);
 s.jug[0].casa={x:21,y:23};s.jug[1].casa={x:53,y:51};
 const riscos=[[42,37],[43,37],[43,38],[36,46],[37,47],[36,47],[46,45],[34,24],[35,14]];for(const[x,y]of riscos)if(!s.ocup[id(x,y)]&&!libre[id(x,y)])s.nodo('risco',x,y);
 const pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=M||y>=M)return false;const k=id(x,y);if(s.ocup[k]||ter[k]>=T.AGUA||(x>=R.x0-1&&x<=R.x1+2&&y>=R.y0-2&&y<=R.y1+2)||(yo===0&&dist(x,y,CAM.x,CAM.y)<7))return false;s.nodo(t,x,y);return true;};
 const grupo=(t,gx,gy,n)=>{let c=0;for(let r=0;r<6&&c<n;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(c<n&&Math.max(Math.abs(u),Math.abs(v))===r&&pon(t,gx+u,gy+v))c++;};
 const monte=(gx,gy,n,r)=>{for(let i=0;i<n;i++){const q=Math.sqrt(rnd())*r,g=rnd()*6.28,x=gx+Math.cos(g)*q,y=gy+Math.sin(g)*q;if(!libre[id(lim(x|0,0,M),lim(y|0,0,M))])pon(rnd()<.85?'encina':'olivo',x,y);}};
 grupo('oveja',36,28,7);grupo('olivo',24,37,7);grupo('oro',38,21,6);grupo('piedra',33,10,6);monte(37,15,44,4);monte(13,38,44,4);monte(26,9,24,3);
 grupo('oveja',47,57,7);grupo('olivo',60,53,7);grupo('oro',58,46,6);grupo('piedra',46,60,4);monte(62,58,44,4);monte(42,58,50,5);monte(59,38,44,4);
 grupo('oro',18,50,4);grupo('piedra',50,26,4);monte(50,20,60,6);monte(28,54,60,6);monte(64,28,50,6);monte(5,66,40,5);
 for(let i=0;i<190;i++){const x=rnd()*N|0,y=rnd()*N|0;if(libre[id(x,y)]||dist(x,y,LOMA.x,LOMA.y)<9||dist(x,y,34,35)<7||dist(x,y,CAM.x,CAM.y)<9||dist(x,y,5,4)<5||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<5))continue;pon(rnd()<.8?'encina':'olivo',x,y);}
 const tropa=(p,slot,n,x,y)=>{for(let i=0;i<n;i++)s.unidad(p,slot,x+(i%5)*.8,y+(i/5|0)*.8);};
 tropa(0,'aldeano',11,20,30.5);tropa(0,'lancero',9,33.5,26);tropa(0,'tirador',6,33.5,29);tropa(0,'ligera',4,25,34.5);tropa(0,'pesada',yo?4:5,33.5,20);tropa(0,'elite',3,17,23);
 s.esc.h0=jefe(s,0,'pesada','Alfonso VIII',24,23.5,yo?420:560,yo?'Si cae, los suyos se vienen abajo.':'Si cae, se acaba el capítulo. Junto al castillo se recupera.');s.esc.hd=jefe(s,0,'pesada','Diego López de Haro',26,23,320,'Señor de Vizcaya. Lleva el pendón real.');
 if(yo===1){tropa(1,'aldeano',10,50,54);tropa(1,'lancero',10,41,41);tropa(1,'tirador',7,43,44);tropa(1,'ligera',6,47,38);tropa(1,'elite',4,45.5,41.5);tropa(1,'guzz',4,40,48);
  s.esc.h1=jefe(s,1,'pesada','Yaqub al-Mansur',53,47,560,'Tercer califa almohade. Si cae, se acaba el capítulo.');s.esc.hv=jefe(s,1,'elite','Abu Yahya',42,42.5,300,'Visir del califa. Manda la vanguardia.');}
 for(const j of s.jug){j.epoca=3;j.veto=['traductores'];Object.assign(j.res,{alimento:450,madera:400,piedra:j.i===0&&yo===0?320:200,oro:350});}
 for(const j of s.jug)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(j.i===0?dist(x,y,21,23)<20||dist(x,y,5,4)<7:dist(x,y,53,51)<18||dist(x,y,LOMA.x,LOMA.y)<10)j.exp[id(x,y)]=1;
}
const ARABE={nom:'Camellero árabe',nota:'Jinete en dromedario de las tribus árabes del Magreb.'},NEGRA={nom:'Guardia del califa',nota:'Tropa escogida que rodea al califa. Entra cuando el enemigo ya está agotado.'};
/* ---------- utilidades ---------- */
function jefe(s,p,slot,n,x,y,hp,nota){const u=s.unidad(p,slot,x,y);Object.assign(u,{heroe:n,hp,hpMax:hp,nota});return u.id;}
const pal=(s,p,d)=>gesto(s,lim(-d/5,-3,3)),con=(s,d)=>{s.esc.conc=lim(s.esc.conc+d,0,100);},li=(s,d)=>{s.esc.linea=lim(s.esc.linea+d,0,100);},hu=(s,d)=>{s.esc.hueste=lim(s.esc.hueste+d,0,100);};
const vivo=(s,id)=>{const o=s.ents.get(id);return o&&o.hp>0?o:null;};
const tropas=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano');
const refuerzo=(s,p,slot,n,x,y,x2)=>{const ids=[];n=Math.round(n);for(let i=0;i<n;i++){const l=s.libreCerca(x+i%5,y+(i/5|0));if(l){const u=s.unidad(p,slot,l.x+.5,l.y+.5);if(x2)Object.assign(u,x2);ids.push(u.id);}}return ids;};
const not=(s,m,bien,son)=>s.ev.push({t:'noticia',p:s.esc.yo,m,bien,son});
const hueco=(s,x,y,w)=>{const ok=(X,Y)=>{for(let b=0;b<w;b++)for(let a=0;a<w;a++){const x=X+a,y=Y+b;if(x<1||y<1||x>=s.N-1||y>=s.N-1||s.ocup[y*s.N+x]||s.ter[y*s.N+x]>=T.AGUA)return false;}return !s.eds.some(e=>e.plano&&X<e.x+e.w&&X+w>e.x&&Y<e.y+e.w&&Y+w>e.y);};for(let r=0;r<14;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.max(Math.abs(a),Math.abs(b))===r&&ok(x+a,y+b))return{x:x+a,y:y+b};return null;};
function campo(s,todo){const p=(slot,x,y)=>{const h=hueco(s,x,y,RQ.edi('andalus',slot).w);return h&&s.edificio(1,slot,h.x,h.y,true);};const c=p('alcazar',51,49);if(c)s.esc.campos[1].push(c.id);if(todo){p('cuartel',46,51);p('caballeriza',56,45);p('templo',49,43);p('almacen',57,54);p('molino',50,57);}for(const[x,y]of[[48,47],[47,55],[53,55],[56,49],[54,44],[50,53]])p('casa',x,y);}
const manda=(s,p,L,o,enc)=>{if(L.length)s.orden(p,L.map(u=>u.id),o,enc);};
const caza=u=>u.s.clase==='caballeria';
/* ---------- diálogos ---------- */
const DLG={
 obra:{yo:0,si:s=>cal(s)>2,op:[
  {si:s=>s.jug[0].res.oro>=120,h:s=>{s.jug[0].res.oro-=120;s.esc.elec.obra='muro';hec(s,'obra_muro');s.jug[0].res.piedra+=260;refuerzo(s,0,'aldeano',4,24,30);}},
  {h:s=>{s.esc.elec.obra='gente';hec(s,'obra_gente');refuerzo(s,0,'lancero',7,34,23);refuerzo(s,0,'tirador',3,34,28);}}]},
 carta:{yo:0,si:s=>cal(s)>88,op:[{h:s=>{s.esc.elec.carta='reto';hec(s,'car_reto');V2.fama(s,14);s.esc.moral=8;}},{h:s=>{s.esc.elec.carta='callar';hec(s,'car_quema');V2.fama(s,-8);}}]},
 vecinos:{yo:0,si:s=>cal(s)>168,op:[
  {h:s=>{s.esc.elec.vecinos='toledo';hec(s,'vec_van');gesto(s,-1);let n=3;V2.marcha(s,s.uds.filter(u=>u.p===0&&u.slot==='aldeano'&&n-->0));}},{h:s=>{s.esc.elec.vecinos='armar';hec(s,'vec_arma');refuerzo(s,0,'lancero',6,22,27,{nom:'Vecino de Alarcos',nota:'Vino a poblar. Ha levantado la mitad del muro que defiende.'});hu(s,-3);}},{h:s=>{s.esc.elec.vecinos='cerrar';hec(s,'vec_cierra');gesto(s,1);s.jug[0].res.piedra+=120;}}]},
 descubierta:{yo:0,si:s=>cal(s)>245,op:[
  {h:s=>{s.esc.elec.descubierta='enviar';hec(s,'des_envia');let n=4;for(const u of s.uds)if(n&&u.p===0&&!u.heroe&&(u.slot==='ligera'||u.slot==='elite')&&u.hp>0){n--;s.mata(u,-1);}s.esc.vista=(s.esc.vista||[]).concat([[0,CAM.x,CAM.y,11],[0,LOMA.x,LOMA.y,8]]);}},
  {h:s=>{s.esc.elec.descubierta='guardar';refuerzo(s,0,'elite',3,34,18);}}]},
 leon:{yo:0,si:s=>cal(s)>325,op:[
  {h:s=>{s.esc.elec.leon='ceder';hec(s,'leo_cede');gesto(s,-1);s.esc.antes=60;s.esc.leones=1.3;}},
  {h:s=>{s.esc.elec.leon='nada';hec(s,'leo_nada');s.esc.leones=1;}}]},
 esperar:{yo:0,si:s=>cal(s)>386,op:[
  {h:s=>{s.esc.elec.esperar='batalla';hec(s,'esp_no');refuerzo(s,0,'pesada',4,34,22);}},
  {h:s=>{s.esc.elec.esperar='encierro';hec(s,'esp_si');hu(s,-10);s.esc.aguarda=1;}},
  {h:s=>{s.esc.elec.esperar='retirada';s.acaba(1,'retirada');}}]},
 sol:{yo:0,esp:75,si:s=>s.esc.elec.esperar==='batalla'&&cal(s)>LIMITE-80,op:[
  {h:s=>{s.esc.elec.sol='formar';hec(s,'sol_forma');hu(s,-9);li(s,-3);}},{h:s=>{s.esc.elec.sol='sombra';hec(s,'sol_sombra');for(const u of tropas(s,0))u.hp=Math.min(u.hpMax,u.hp+20);li(s,3);}},{h:s=>{s.esc.elec.sol='ir';hec(s,'sol_va');gesto(s,1);manda(s,0,tropas(s,0).filter(u=>!u.heroe),{t:'atacarmover',x:LOMA.x-2,y:LOMA.y-2});}}]},
 tornafuye:{yo:0,bat:1,si:s=>!s.esc.avanza&&cal(s)-s.esc.batalla>30&&tropas(s,0).filter(caza).length>5,op:[
  {h:s=>{s.esc.elec.tornafuye='perseguir';hec(s,'tor_sigue');hu(s,4);li(s,-6);s.esc.prisa=1;manda(s,0,tropas(s,0).filter(u=>caza(u)&&!u.heroe),{t:'atacarmover',x:CAM.x-4,y:CAM.y-4});}},
  {h:s=>{s.esc.elec.tornafuye='formar';hec(s,'tor_forma');s.esc.tarde=45;manda(s,0,tropas(s,0).filter(u=>caza(u)&&!u.heroe),{t:'atacarmover',x:36,y:36});}}]},
 huida:{yo:0,bat:1,si:s=>{const r=vivo(s,s.esc.h0);return !!r&&(r.hp<r.hpMax*.45||s.esc.hueste<38);},op:[
  {h:s=>{s.esc.elec.huida='toledo';hec(s,'hui_va');s.esc.huida=cal(s);const r=vivo(s,s.esc.h0);if(r)s.orden(0,[r.id],{t:'mover',x:TOL.x,y:TOL.y});}},
  {h:s=>{s.esc.elec.huida='seguir';hec(s,'hui_queda');hu(s,10);}}]},
 campo0:{yo:0,fin:1,si:s=>s.esc.como!=='toledo',op:[{h:s=>{s.esc.elec.campo0='curar';hec(s,'cam_cura');gesto(s,-2);}},{h:s=>{s.esc.elec.campo0='perseguir';hec(s,'cam_sigue');gesto(s,2);}},{h:s=>{s.esc.elec.campo0='muro';hec(s,'cam_muro');}}]},
 culpa:{yo:0,fin:1,si:s=>s.esc.como==='toledo',op:[{h:s=>{s.esc.elec.culpa='haro';hec(s,'cul_haro');gesto(s,1);}},{h:s=>{s.esc.elec.culpa='leon';hec(s,'cul_leon');gesto(s,2);}},{h:s=>{s.esc.elec.culpa='yo';hec(s,'cul_yo');gesto(s,-1);}}]},
 treguas:{yo:0,fin:1,si:s=>s.esc.como==='toledo',op:[{h:s=>{s.esc.elec.treguas='firmar';hec(s,'tre_firma');gesto(s,-2);}},{h:s=>{s.esc.elec.treguas='seguir';hec(s,'tre_no');gesto(s,2);}}]},
 // --- al-Mansur ---
 castro:{yo:1,si:s=>cal(s)>2,op:[{h:s=>{s.esc.elec.castro='si';hec(s,'cas_si');refuerzo(s,1,'pesada',6,49,43,{nom:'Mesnadero de Castro',nota:'Caballero castellano al servicio del califa.'});con(s,-4);}},{h:s=>{s.esc.elec.castro='no';hec(s,'cas_no');con(s,6);}}]},
 pozo:{yo:1,si:s=>cal(s)>85,op:[{h:s=>{s.esc.elec.pozo='turnos';hec(s,'poz_turnos');con(s,8);li(s,-3);}},{h:s=>{s.esc.elec.pozo='guardia';hec(s,'poz_guardia');con(s,-9);refuerzo(s,1,'guardia',3,50,47,NEGRA);}},{h:s=>{s.esc.elec.pozo='castigo';hec(s,'poz_castigo');V2.fama(s,16);con(s,3);li(s,3);quita1(s,2);}}]},
 consejo:{yo:1,si:s=>cal(s)>172,op:[{h:s=>{s.esc.elec.consejo='sanadid';hec(s,'con_sanadid');con(s,14);refuerzo(s,1,'ligera',5,46,38);}},{h:s=>{s.esc.elec.consejo='jeques';hec(s,'con_jeques');con(s,-16);refuerzo(s,1,'elite',7,45,43);}}]},
 calatravos:{yo:1,si:s=>cal(s)>258,op:[{h:s=>{s.esc.elec.calatravos='acabar';hec(s,'cal_acaba');V2.fama(s,16);s.esc.resta=9;let n=2;for(const u of s.uds)if(n&&u.p===1&&u.slot==='ligera'&&u.hp>0){n--;s.mata(u,-1);}}},{h:s=>{s.esc.elec.calatravos='dejar';s.esc.resta=4;hec(s,'cal_deja');gesto(s,-1);}}]},
 estandarte:{yo:1,si:s=>cal(s)>345,op:[
  {h:s=>{s.esc.elec.estandarte='visir';hec(s,'est_visir');s.esc.cebo=1;refuerzo(s,1,'guzz',4,38,46);}},
  {h:s=>{s.esc.elec.estandarte='califa';hec(s,'est_califa');con(s,14);s.esc.moral1=12;const r=vivo(s,s.esc.h1);if(r)s.orden(1,[r.id],{t:'mover',x:LOMA.x+2,y:LOMA.y+2});}}]},
 vispera:{yo:1,si:s=>cal(s)>T_B-85,op:[
  {h:s=>{s.esc.elec.vispera='descansar';hec(s,'vis_descansa');s.esc.mas=60;s.esc.resta=(s.esc.resta||0)+8;for(const u of s.uds)if(u.p===1)u.hp=Math.min(u.hpMax,u.hp+25);}},
  {h:s=>{s.esc.elec.vispera='ya';hec(s,'vis_ya');s.esc.mas=-1e3;}}]},
 visir:{yo:1,bat:1,si:s=>!s.esc.vence&&!!s.esc.hv&&!vivo(s,s.esc.hv),op:[{h:s=>{s.esc.elec.visir='seguir';li(s,8);}},{h:s=>{s.esc.elec.visir='reserva';con(s,-5);refuerzo(s,1,'guardia',7,49,46,NEGRA);}}]},
 castillo:{yo:1,bat:1,esp:0,si:s=>!!s.esc.vence&&!s.esc.elec.castillo,op:[
  {h:s=>{s.esc.elec.castillo='rehenes';hec(s,'cas_rehenes');gana(s,'x');}},
  {h:s=>{s.esc.elec.castillo='asalto';hec(s,'cas_asalta');V2.fama(s,16);s.esc.asalto=cal(s);refuerzo(s,0,'lancero',8,17,23);refuerzo(s,0,'tirador',5,15,23);refuerzo(s,1,'asedio',2,34,34);}},
  {h:s=>{s.esc.elec.castillo='libres';hec(s,'cas_libres');gana(s,'x');gesto(s,-2);con(s,-6);}}]},
 cautivos1:{yo:1,fin:1,si:()=>true,op:[{h:s=>{s.esc.elec.cautivos1='soltar';hec(s,'cau_suelta');gesto(s,-3);}},{h:s=>{s.esc.elec.cautivos1='vender';hec(s,'cau_vende');gesto(s,2);}},{h:s=>{s.esc.elec.cautivos1='cambio';hec(s,'cau_cambia');gesto(s,-1);}}]},
 despues:{yo:1,fin:1,si:()=>true,op:[{h:s=>{s.esc.elec.despues='sevilla';hec(s,'des_sevilla');}},{h:s=>{s.esc.elec.despues='toledo';hec(s,'des_toledo');gesto(s,1);}}]}
};
V2.batalla(DLG,s=>!!s.esc.batalla);
const quita1=(s,n)=>{for(const u of s.uds)if(n>0&&u.p===1&&u.slot==='lancero'&&u.hp>0&&!u.heroe){n--;s.mata(u,-1);}};
const gana=(s,m)=>V2.derrota(s,m,1-s.esc.yo,...(s.esc.yo?[4,4]:[66,66]),m==='toledo'?4:9);
const remata=s=>{const e=s.esc,m=e.yo?(e.elec.despues==='toledo'?'toledo1':'mansur'):e.como;s.acaba(e.yo,m);};
/* ---------- cada segundo ---------- */
function historia(s){const e=s.esc,yo=e.yo,t=cal(s),q=s.jug[1-yo].mult;
 if(yo===1&&!e.batalla&&t%45===0){e.acum+=5.6*q;let n=Math.floor(e.acum);e.acum-=n;const L=['pesada','lancero','pesada','ligera','tirador','elite'];while(n-->0){e.nr=(e.nr||0)+1;refuerzo(s,0,L[e.nr%6],1,34,25);}}
 if(yo===0){
  if(!e.llega&&t>=385){e.llega=1;const n=v=>Math.round(v*q*1.85);campo(s,0);refuerzo(s,1,'lancero',n(9),LOMA.x-2,LOMA.y-1);refuerzo(s,1,'tirador',n(6),LOMA.x+2,LOMA.y+2);refuerzo(s,1,'elite',n(4),LOMA.x+4,LOMA.y);refuerzo(s,1,'ligera',n(5),49,38);refuerzo(s,1,'guzz',n(5),38,50);refuerzo(s,1,'camello',n(4),58,47,{res:1,...ARABE});refuerzo(s,1,'guardia',n(7),52,46,{res:1,...NEGRA});
   const l=s.libreCerca(LOMA.x+1,LOMA.y+1),m=s.libreCerca(54,47);if(l)e.hv=jefe(s,1,'elite','Abu Yahya',l.x+.5,l.y+.5,320,'Visir del califa. Lleva el estandarte y manda la vanguardia.');if(m)e.h1=jefe(s,1,'pesada','Yaqub al-Mansur',m.x+.5,m.y+.5,460,'Tercer califa almohade. Espera detrás, con la reserva.');not(s,'llegan',false,'tambor');}
  if(e.llega&&!e.batalla&&t%35===0){e.acum+=7.4*q;let n=Math.floor(e.acum);e.acum-=n;const L=['lancero','tirador','elite','guzz','ligera','pesada'];while(n-->0){e.nr=(e.nr||0)+1;const k=L[e.nr%6];refuerzo(s,1,k,1,k==='pesada'?52:44,k==='pesada'?47:43,k==='pesada'?{res:1}:0);}}
 }
 if(!e.batalla){let ya=yo===1&&t>=T_B+(e.mas||0);if(yo===1&&!ya&&t>60&&V2.asalta(s,s.jug[0].casa)){ya=true;const n=(T_B-t)/45*5.6*q;for(const[k,f]of[['pesada',.35],['lancero',.3],['ligera',.15],['tirador',.2]])refuerzo(s,0,k,Math.round(n*f),32,22);}if(yo===0&&e.llega){ya=tropas(s,0).filter(u=>dist(u.x,u.y,LOMA.x,LOMA.y)<12||dist(u.x,u.y,CAM.x,CAM.y)<13).length>=8;if(!ya&&t>=LIMITE){ya=true;e.avanza=1;}}
  if(ya){e.batalla=t;e.hue0=huecos(s);e.base=[0,1].map(p=>Math.max(30,s.uds.filter(u=>u.p===p&&u.hp>0).length));e.perd=s.jug.map(j=>j.est.perdidas);if(yo===1)hu(s,-(e.resta||0));not(s,e.avanza?'avanzan':'batalla',null,'cuerno');}}
 else{const dt=t-e.batalla;
  for(const p of[0,1]){const n=s.jug[p].est.perdidas-e.perd[p];e.perd[p]+=n;if(n)(e.caen=e.caen||[-99,-99])[p]=s.t;if(n&&!(p===0&&(e.huida||e.vence))){const d=-n*100/(e.base[p]*(p?(yo?1.05:.86):.92)*1.2);p?li(s,d*(yo?1.3-e.conc/170:1)*(1-(e.moral1||0)/100)):hu(s,d*(1-(e.moral||0)/100));}
   for(const id of e.campos[p].slice())if(!vivo(s,id)){e.campos[p]=e.campos[p].filter(i=>i!==id);if(p===0&&e.vence){e.tomado=1;}else{p?li(s,-28):hu(s,-34);not(s,p?'cae1':'cae0',p!==yo);if(yo===0&&p===0&&e.linea>82&&!e.huida){s.acaba(1,'abandonada');return;}}}
   const h=e['h'+p];if(h&&!vivo(s,h)){e['h'+p]=0;if(p===yo){s.acaba(1-p,p?'califa':'rey');return;}p?li(s,-35):hu(s,-30);not(s,p?'cae_c':'cae_r',true);}}
  if(e.hv&&!vivo(s,e.hv)&&!e.visirM){e.visirM=1;li(s,yo?-6:-8);not(s,'cae_v',yo===0);if(yo===0)e.hv=0;}
  // calor: la caballería pesada se agota
  if(dt>85&&dt<340&&!e.huida&&!e.vence){if(!e.calor){e.calor=1;not(s,'calor',yo===1);}hu(s,-.05);}
  // al pie del castillo, los suyos cubren al rey y le curan
  {const r=vivo(s,e.h0);if(r&&e.campos[0].length&&dist(r.x,r.y,17,20)<6&&!e.vence)r.hp=Math.min(r.hpMax,r.hp+14);}
  if(e.aguarda&&!e.vino&&dt>LEON-(e.antes||0)){e.vino=1;const g=n=>n*(e.leones||1);refuerzo(s,0,'pesada',g(9),5,5);refuerzo(s,0,'lancero',g(8),8,4);refuerzo(s,0,'ligera',g(5),4,8);hu(s,18);e.base[0]+=22;not(s,'leoneses',true,'cuerno');}
  {const h=vivo(s,e['h'+yo]);if(h&&h.hp<h.hpMax*.3&&!e.cura&&!e.huida){e.cura=1;const c=yo?{x:55,y:54}:{x:17,y:22.7};s.orden(yo,[h.id],{t:'mover',...c});not(s,yo?'her_c':'her_r',false);}}
  if(yo===1){if(e.linea<=0){s.acaba(0,'desbandada');return;}
   if(!e.vence&&(e.hueste<=0||(dt>NOCHE&&e.linea>=e.hueste))){e.vence=t;e.dlg=null;if(!e.campos[0].length){e.elec.castillo='tomado';gana(s,'x');return;}}else if(!e.vence&&dt>NOCHE){s.acaba(0,'noche');return;}
   if(e.asalto&&e.tomado){gana(s,'x');return;}
   if(e.asalto&&!e.tomado&&t-e.asalto>240){s.acaba(1,'agotado');return;}}
  else if(e.huida&&e.linea>0){const r=vivo(s,e.h0);const L=r?tropas(s,0).filter(u=>dist(u.x,u.y,TOL.x,TOL.y)<11):[];if(r&&!e.puente&&dist(r.x,r.y,TOL.x,TOL.y)<5){e.puente=t;not(s,'puente',true);}
   if((e.puente&&(t-e.puente>40||L.length>=tropas(s,0).length))||t-e.huida>240){e.salvos=e.puente?L.filter(u=>u.id!==e.h0).length:0;const ok=e.salvos>=SALVA;if(ok)gana(s,'toledo');else s.acaba(1,e.puente?'toledo_solo':'rota');return;}}
  else{if(e.linea<=0){gana(s,e.vino?'leon':'romper');return;}if(e.hueste<=0){s.acaba(1,'rota');return;}if(dt>NOCHE){const g=e.hueste>e.linea||(e.vino&&e.campos[0].length>0);if(g)gana(s,e.vino?'leon':'noche0');else s.acaba(1,'noche1');return;}}
 }
 if(!e.batalla){for(const p of[0,1]){const h=e['h'+p];if(h&&!vivo(s,h)){e['h'+p]=0;if(p===yo){s.acaba(1-p,p?'califa':'rey');return;}p?li(s,-35):hu(s,-30);not(s,p?'cae_c':'cae_r',true);}}
  if(e.campos[yo].length&&e.campos[yo].every(i=>!vivo(s,i))){s.acaba(1-yo,yo?'desbandada':'rota');return;}}
 tornafuye(s);
 if(e.dlg==='huida'&&!e.xher){e.xher=1;const r=vivo(s,e.h0);if(r)r.hp=Math.min(r.hp,r.hpMax*.5);}
}
/* Los algaces no aguantan el cuerpo a cuerpo: retroceden y vuelven a disparar */
function tornafuye(s){for(const u of s.uds)if(u.slot==='guzz'&&u.hp>0&&!(u.tf>s.t)&&(!u.o||u.o.t!=='mover')){let m=null,md=2.5;for(const v of s.cerca(u.x,u.y,3))if(v.p!==u.p&&v.slot!=='aldeano'&&v.s.tipo!=='perfora'){const d=dist(u.x,u.y,v.x,v.y);if(d<md){md=d;m=v;}}
 if(m){const d=Math.max(.3,md),x=lim(u.x+(u.x-m.x)/d*6,2,s.N-3),y=lim(u.y+(u.y-m.y)/d*6,2,s.N-3),X=m.x,Y=m.y;u.tf=s.t+5;s.orden(u.p,[u.id],{t:'mover',x,y},false,true);s.orden(u.p,[u.id],{t:'atacarmover',x:X,y:Y},true,true);}}}
function foco(s,p,u){const L=tropas(s,p);if(!L.length)return null;let m=null,md=1e9;for(const v of L){const d=u?dist(u.x,u.y,v.x,v.y):-s.cerca(v.x,v.y,6).filter(w=>w.p===p).length;if(d<md){md=d;m=v;}}return{t:'atacarmover',x:m.x,y:m.y};}
const huecos=s=>{let n=0;const ok=(x,y)=>{const b=s.ents.get(s.ocup[y*s.N+x]);if(!(b&&b.k==='e'&&b.p===0&&b.obra>=1&&(b.slot==='muralla'||b.slot==='torre'||b.slot==='puerta')))n++;};for(let x=R.x0;x<=R.x1;x++){ok(x,R.y0);ok(x,R.y1);}for(let y=R.y0+1;y<R.y1;y++){ok(R.x0,y);ok(R.x1,y);}return n;};
const OBJ={0:[
 {t:'Cierra la muralla antes de la batalla: termina los cimientos y tapa los huecos con tramos nuevos',f:s=>s.esc.batalla?s.esc.hue0===0:huecos(s)===0},
 {t:'Decide si luchas ya, esperas a León o te retiras',f:s=>!!s.esc.elec.esperar||!!s.esc.batalla},
 {t:'Llega a los tres minutos de batalla con al menos 8 jinetes: no los gastes persiguiendo',f:s=>!!s.esc.batalla&&cal(s)-s.esc.batalla>180&&tropas(s,0).filter(caza).length>=8},
 {p:1,t:'Rompe el ejército del califa, o salva al rey por el puente, camino de Toledo',f:s=>s.esc.toma!==undefined}],
 1:[
 {t:'Reúne tu ejército y que los tuyos se fíen unos de otros',f:s=>(!!s.esc.batalla&&s.esc.conc>50)},
 {t:'Aguanta los dos primeros minutos de batalla sin que los tuyos bajen de 50',f:s=>!!s.esc.batalla&&cal(s)-s.esc.batalla>120&&s.esc.linea>50},
 {t:'Rodea a la caballería con arqueros a caballo y jinetes ligeros',f:s=>s.esc.hueste<45},
 {p:1,t:'Vence a Alfonso y decide qué haces con el castillo',f:s=>s.esc.toma!==undefined}]};
const mmss=t=>RQ.mmss(t),HOY='19 de julio de 1195';
const LUG={0:'La hueste de Alfonso',1:'El ejército del califa'};
function causas(s,p){const e=s.esc,o=[];if(e.toma!==undefined)return[['La batalla ha terminado',0]];
 if(p){if(e.yo===1)o.push(e.conc>=60?['Almohades, árabes y andalusíes se fían unos de otros',1]:e.conc>=40?['Hay recelos entre los tuyos',0]:['Los tuyos no se fían unos de otros',-1,'que los tuyos no se fían unos de otros']);if(e.visirM)o.push(['Ha muerto el visir y ha caído el estandarte',-1,'la muerte del visir']);if(e.batalla&&!e.campos[1].length)o.push(['Han perdido el campamento',-2,'el campamento perdido']);}
 else{const n=huecos(s);if(!e.batalla&&e.yo===0)o.push(n?['Quedan '+n+' huecos en la muralla',-1,'los huecos de la muralla']:['La muralla está cerrada',1]);if(e.yo===0&&s.jug[0].res.alimento<60)o.push(['Casi no hay comida',-1,'el hambre']);if(e.batalla&&cal(s)-e.batalla>85&&cal(s)-e.batalla<340)o.push(['Se ahogan de calor dentro del hierro',-1,'el calor']);if(e.vino)o.push(['Han llegado los de León',1]);if(e.huida)o.push(['El rey se retira hacia Toledo',-2,'la retirada del rey']);if(!e.campos[0].length)o.push(['Han perdido el castillo',-3,'el castillo perdido']);}
 if(V2.caidos(s,p))o.push([e.batalla?'Están cayendo hombres':'Han perdido gente hace poco',-1,'los que han caído']);if(e.batalla&&p===e.yo)o.push(['Al anochecer gana quien esté más entero',0]);return o;}
const ESC={v2:1,barras:['hueste','linea'],lugar:'Alarcos',causas,pieBarra:'El primero que llegue a cero huye.',cuenta:s=>{const e=s.esc;if(!e.aguarda||e.vino||e.toma!==undefined)return'';const L=LEON-(e.antes||0);return e.batalla?'León llega en '+mmss(Math.max(0,e.batalla+L-cal(s))):'esperáis a León';},mapa,resuelve:V2.resuelve,DLG,OBJ,sinAlcazar:true,sinRey:s=>!s.esc.h0,
 fecha:s=>{const e=s.esc;if(e.batalla){const d=(cal(s)-e.batalla)/NOCHE;return HOY+(d<.16?', al amanecer':d<.6?', a mediodía':d<.9?', por la tarde':', anochece');}return e.yo?['junio de 1195','julio de 1195'][cal(s)<T_B*.6?0:1]:['mayo de 1195','junio de 1195','julio de 1195'][Math.min(2,Math.floor(cal(s)/LIMITE*3))];},
 rotulos:[[21,14.8,'ALARCOS',1],[LOMA.x,LOMA.y-3.5,'La loma'],[53,58.5,'Campamento del califa'],[4,2.4,'Camino de Toledo'],[7,37,'Río Guadiana']],
 nombres:{alcazar:{castilla:['Castillo de Alarcos','Está sin terminar, pero es lo más fuerte de la villa. Si cae, la hueste se viene abajo.'],andalus:['Tienda del califa','El centro del campamento almohade. Si la pierdes, el ejército se resiente.']},casa:{castilla:['Casa','Aloja a los pobladores y a parte de la hueste.'],andalus:['Tienda','Aloja a parte del ejército.']}},
 figp:{andalus:{alcazar:'real',casa:'tienda'}},
 rival:(s,yo,n)=>new IAAlarcos(s,1-yo,n),
 objetivo:(s,p)=>p===0&&cal(s)>LIMITE-20&&!s.esc.aguarda?s.eds.find(e=>e.p===1&&e.slot==='alcazar'):null,
 aviso0:{0:'La villa está en obras. Tus pobladores pueden terminar los cimientos de la muralla.',1:'Acabas de cruzar el Estrecho. Todo este ejército te obedece, también la reserva.'},
 balance:s=>{const e=s.esc,o=[['Fecha',ESC.fecha(s)],['Los tuyos al final',Math.round(e.yo?e.linea:e.hueste)+' de 100'],['Ellos al final',Math.round(e.yo?e.hueste:e.linea)+' de 100']];
  if(e.yo===1){if(e.elec.castillo)o.push(['El castillo',{rehenes:'Salieron vivos a cambio de rehenes',asalto:'Lo asaltaste',libres:'Los dejaste marchar sin rescate',tomado:'Lo tomaste durante la batalla'}[e.elec.castillo]]);}
  else{const n=e.hue0===undefined?huecos(s):e.hue0;o.push(['La muralla',n?'Quedaron '+n+(n>1?' tramos abiertos':' tramo abierto'):'La cerraste a tiempo']);o.push(['Los leoneses',e.vino?'Llegaron a tiempo':e.aguarda?'No llegaron a tiempo':'No los esperaste']);}
  if(e.salvos!==undefined)o.push(['Soldados que salvaste',e.salvos]);return o;}};
ESC.prepara=(A,t,luego,VELA)=>{for(const k of['real','tienda'])for(const f of[1,2])t.push(()=>A.edificio('andalus',k,f));for(let v=0;v<3;v++)t.push(()=>A.nodo('risco',v));for(const u of['guzz','camello','guardia'])for(const a of['quieto','andar','atacar'])for(let d=0;d<8;d++)for(let f=0;f<VELA[a];f++)luego.push(()=>A.unidad('andalus',u,a,d,f));};
ESC.medidores=V2.medidores(ESC,LUG);ESC.tic=V2.reloj(ESC,{rit:s=>s.esc.batalla?1:RIT,pausa:130,historia,remata});
RQ.ESC.alarcos=ESC;
/* ================= Mando rival ================= */
class IAAlarcos{
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.76:nivel==='dificil'?(p?1.32:1.42):1;this.r=RQ.rngDe((sim.op.semilla||1)*23+p);this.sig=1;}
 paso(){const s=this.s,p=this.p,e=s.esc;if(s.fin||s.t<this.sig)return;this.sig=s.t+2;const j=this.j;for(const id of j.pend.slice())s.decidir(p,id,p?'capitulacion':'parias');
  const mis=s.uds.filter(u=>u.p===p&&u.hp>0&&!u.ali),tr=mis.filter(u=>u.slot!=='aldeano'),O=(L,o,enc)=>manda(s,p,L,o,enc);
  for(const u of mis)if(u.slot==='aldeano'&&!u.o){let m=null,md=24;for(const n of s.nodos)if(n.r){const d=dist(n.cx,n.cy,u.x,u.y)+(n.id%7)*.6;if(d<md){md=d;m=n;}}if(m)s.orden(p,[u.id],{t:'recolectar',id:m.id});}
  if(!tr.length)return;const c=j.casa;
  if(!e.batalla){const intr=s.uds.filter(u=>u.p!==p&&u.hp>0&&(dist(u.x,u.y,c.x,c.y)<15||p&&e.llega&&dist(u.x,u.y,LOMA.x,LOMA.y)<10));
   if(intr.length){O(tr.filter(u=>!u.obj&&!(u.o&&u.o.t==='atacar')),{t:'atacarmover',x:intr[0].x,y:intr[0].y});return;}
   if(p===0)O(tr.filter(u=>!u.o&&!u.heroe&&dist(u.x,u.y,34,30)>9),{t:'mover',x:34,y:30});else if(e.llega)O(tr.filter(u=>!u.o&&dist(u.x,u.y,u.res||u.heroe==='Yaqub al-Mansur'?CAM.x:LOMA.x,u.res||u.heroe==='Yaqub al-Mansur'?CAM.y:LOMA.y)>12),{t:'mover',x:LOMA.x+2,y:LOMA.y+1});return;}
  p===0?this.alfonso(tr,O):this.califa(tr,O);
 }
 alfonso(tr,O){const s=this.s,e=s.esc,rey=vivo(s,e.h0),dt=cal(s)-e.batalla,vis=e.cebo?vivo(s,e.hv):null,cal1=vivo(s,e.h1);
  if(e.vence||e.hueste<14||(rey&&rey.hp<rey.hpMax*.28&&e.hueste<45)){if(!e.retira){e.retira=1;const d=vivo(s,e.hd);O(tr.filter(u=>u.id!==e.hd),{t:'mover',x:TOL.x,y:TOL.y});if(d)s.orden(0,[d.id],{t:'mover',x:20,y:23.5});}
   if(e.vence)for(const u of tr)if(u.id!==e.hd&&dist(u.x,u.y,TOL.x,TOL.y)<4){u.hp=0;s.ents.delete(u.id);s.sucio=true;}return;}
  // tres cargas; los peones y el rey se quedan delante de la villa
  if(!e.carga){e.carga=1;let n=0;for(const u of tr)u.g=u.id===e.h0?'rey':caza(u)?(u.id===e.hd||u.slot==='elite'?3:u.slot==='ligera'?1:n++%3+1):'pie';O(tr.filter(u=>u.g===1),{t:'atacarmover',x:LOMA.x-1,y:LOMA.y-1});O(tr.filter(u=>u.g==='pie'),{t:'atacarmover',x:35,y:35});if(rey)s.orden(0,[rey.id],{t:'mover',x:33,y:33});}
  if(e.carga===1&&dt>40){e.carga=2;O(tr.filter(u=>u.g===2),{t:'atacarmover',x:LOMA.x,y:LOMA.y});not(s,'carga2',false);}
  if(e.carga===2&&dt>85){e.carga=3;const m=this.j.mult,G=[];for(const[k,n]of[['pesada',13],['elite',6],['lancero',7]])G.push(...refuerzo(s,0,k,n*m,33,24));for(const i of G)s.ents.get(i).g=3;e.base[0]+=G.length;const o=vis||cal1||LOMA;O(tr.concat(G.map(i=>s.ents.get(i))).filter(u=>u.g===3),{t:'atacarmover',x:o.x,y:o.y});O(tr.filter(u=>u.g==='pie'),{t:'atacarmover',x:LOMA.x-2,y:LOMA.y-2});not(s,'carga3',false,'cuerno');}
  for(const u of tr)if(!u.o&&u.g!=='rey'){const v=s.busca(u,u.g==='pie'?9:14);if(v&&!(v.k==='u'&&v.tf>s.t))s.orden(0,[u.id],{t:'atacar',id:v.id});else if(u.g!=='pie'||e.carga===3){const f=vis?{t:'atacarmover',x:vis.x,y:vis.y}:s.eds.some(b=>b.p===1&&b.slot==='alcazar')&&this.r()<.5?{t:'atacarmover',x:CAM.x-3,y:CAM.y-3}:foco(s,1,u);if(f)s.orden(0,[u.id],f);}}}
 califa(tr,O){const s=this.s,e=s.esc,dt=cal(s)-e.batalla,sit=e.avanza,cal1=vivo(s,e.h1);
  if(!e.fase){e.fase=1;for(const u of tr)u.g=u.id===e.h1?'cal1':u.res?'res':u.slot==='guzz'||u.slot==='ligera'?(u.y-u.x>4?'izq':'der'):'van';
   if(sit){O(tr.filter(u=>u.g!=='cal1'&&u.g!=='res'),{t:'atacarmover',x:33,y:30});}}
  if(sit&&!e.maq&&dt>80){e.maq=1;refuerzo(s,1,'asedio',2*Math.max(.6,this.j.mult),45,45);not(s,'maquinas',false);}
  // alas: rodean por los dos lados y caen entre la hueste y la villa
  if(e.fase===1&&(e.prisa||e.linea<88||dt>55+(e.tarde||0))){e.fase=2;e.tAla=s.t;const I=tr.filter(u=>u.g==='izq'),Dr=tr.filter(u=>u.g==='der');if(!sit){O(I,{t:'mover',x:27,y:46});O(I,{t:'atacarmover',x:33,y:37},true);O(Dr,{t:'mover',x:50,y:29});O(Dr,{t:'atacarmover',x:37,y:31},true);}not(s,'alas',false);}
  if(e.fase===2&&cal(s)-e.tAla>45){e.fase=3;O(tr.filter(u=>u.g==='res'),foco(s,0)||{t:'atacarmover',x:35,y:35});not(s,'reserva',false,'tambor');}
  for(const u of tr)if(!u.o){if(u.id===e.h1){const v=s.busca(u,7);if(v)s.orden(1,[u.id],{t:'atacar',id:v.id});continue;}if(u.g==='res'&&e.fase<3&&!s.busca(u,8))continue;
   const v=s.busca(u,e.fase>=2?15:10);if(v)s.orden(1,[u.id],{t:'atacar',id:v.id});else if(sit||e.fase>=2){const f=e.huida||!e.campos[0].length||this.r()<.6?foco(s,0,u):{t:'atacarmover',x:19,y:23.5};if(f)s.orden(1,[u.id],f);}
   else{const d=foco(s,0,u);if(d&&dist(d.x,d.y,LOMA.x,LOMA.y)<16)s.orden(1,[u.id],d);}}}
}
IAAlarcos.prototype.clase='IAAlarcos';RQ.IAAlarcos=IAAlarcos;RQ.V2.sordo(IAAlarcos);
})();
