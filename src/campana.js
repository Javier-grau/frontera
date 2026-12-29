(function(){
const RQ=globalThis.RQ,V2=RQ.V2,cal=V2.cal,hec=V2.hec,gesto=V2.gesto,D=RQ.DATA,T=RQ.T;
/* ================= Capítulo 1: Toledo, 1084-1085 =================
 p0 = Alfonso VI, p1 = al-Qádir. Reglas propias: víveres y ánimo de la ciudad, recuas de abastecimiento, embajadas.
 sim.esc es un objeto plano: se guarda con la partida. */
const R={x0:32,y0:32,L:21,c:42.5,rio:16.6}; // recinto y meandro del Tajo
const MIN=60, FIN_CERCO=24.4*MIN, FIN_RESISTE=24*MIN, SOCORRO=19*MIN,RIT=.8;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const VILLAS=[
 {id:'canturias',x:7,y:55,p:0,estilo:1},{id:'zorita',x:57,y:8,p:0,estilo:0},
 {id:'madrid',x:35,y:9,p:1,estilo:2},{id:'talavera',x:9,y:36,p:1,estilo:2},{id:'mora',x:63,y:60,p:1,estilo:2}];
const LUG={canturias:{id:'canturias',nombre:'Canturias',nombreAndalusi:'',nota:'Una de las fortalezas que al-Qádir entregó a Alfonso VI a cambio de su ayuda para recuperar Toledo.'},
 zorita:{id:'zorita',nombre:'Zorita',nombreAndalusi:'',nota:'Fortaleza sobre el Tajo, aguas arriba de Toledo. Al-Qádir la cedió a Alfonso VI, que puso allí guarnición.'},
 madrid:{id:'madrid',nombre:'Madrid',nombreAndalusi:'Maŷrīṭ',nota:'Plaza del reino de Toledo. Pasó a Alfonso VI después de la capital, en 1085.'},
 talavera:{id:'talavera',nombre:'Talavera',nombreAndalusi:'Ṭalabīra',nota:'Ciudad del Tajo, aguas abajo de Toledo. Cayó tras la capital.'},
 mora:{id:'mora',nombre:'Mora',nombreAndalusi:'',nota:'Fortaleza al sur de Toledo, citada entre las que siguieron la suerte de la capital.'}};
RQ.LUGARES=LUG;
function mapa(s){
 const N=s.N,ter=s.ter,rnd=s.rng,id=(x,y)=>y*N+x,M=N-1;s.base=[{x:13,y:13},{x:42,y:42}];
 const ang=(x,y)=>Math.atan2(y-R.c,x-R.c)*180/Math.PI;
 const seg=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],q=lim(((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(px-a[0]-dx*q,py-a[1]-dy*q);};
 const P=g=>[R.c+Math.cos(g*Math.PI/180)*R.rio,R.c+Math.sin(g*Math.PI/180)*R.rio];
 const E=[P(-68),[56,21],[64,18],[72,10],[87,-2]],O=[P(158),[21,56],[18,64],[9,72],[-2,87]];
 const d2=(x,y,L)=>{let m=1e9;for(let i=1;i<L.length;i++)m=Math.min(m,seg(x,y,L[i-1],L[i]));return m;};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const px=x+.5,py=y+.5,k=id(x,y);ter[k]=(Math.sin(x*.21+y*.13)+Math.sin(y*.27-x*.09)+rnd()*.5)>.35?T.SECO:T.HIERBA;
  const rc=Math.hypot(px-R.c,py-R.c),a=ang(px,py);const arco=a>-68&&a<158&&Math.abs(rc-R.rio)<1.9;const de=d2(px,py,E),dw=d2(px,py,O);
  if(arco||de<1.8||dw<1.8)ter[k]=T.AGUA;
  if(ter[k]===T.AGUA){if(de<1.8&&Math.abs(px-64)<1.8)ter[k]=T.VADO;if(dw<1.8&&Math.abs(py-64)<1.8)ter[k]=T.VADO;if(px>R.c&&y>=40&&y<=42&&arco)ter[k]=T.PUENTE;}
  if(x>=R.x0-1&&y>=R.y0-1&&x<=R.x0+R.L&&y<=R.y0+R.L&&ter[k]<T.AGUA)ter[k]=T.TIERRA;}
 // villas
 VILLAS.forEach(d=>{const v={id:s.sig++,k:'v',x:d.x,y:d.y,w:4,cx:d.x+2,cy:d.y+2,lore:LUG[d.id],estilo:d.estilo,hp:D.VILLA.hp,hpMax:D.VILLA.hp,estado:'capitulada',p:d.p,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1,tRec:20+s.villas.length*17};
  s.ents.set(v.id,v);s.villas.push(v);s.marca(v,v.id);for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const k=id(d.x+x,d.y+y);if(ter[k]<=T.SECO)ter[k]=T.TIERRA;}});
 const libre=new Uint8Array(N*N);const camino=(L)=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],n=Math.hypot(b[0]-a[0],b[1]-a[1])*2;for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u|0,Y=y+v|0;if(X>=0&&Y>=0&&X<N&&Y<N)libre[id(X,Y)]=1;}const k=id(x|0,y|0);if(ter[k]<=T.TIERRA)ter[k]=T.CAMINO;}}};
 camino([[13,17],[20,24],[30,33],[34,38]]);camino([[17,13],[27,14],[35,11]]);camino([[37,14],[38,22],[39,31]]);camino([[13,39],[22,39],[31,38]]);camino([[54,41],[62,43],[65,52],[65,60]]);camino([[42,13],[50,12],[57,11]]);camino([[64,13],[64,26],[62,43]]);camino([[10,41],[10,55]]);camino([[13,60],[18,66],[40,68],[60,64]]);
 // ciudad
 const ed=(slot,x,y,p=1)=>s.edificio(p,slot,x,y,true),a=R.x0,b=R.x0+R.L-1;
 const pu=[[a-1,37],[38,a-1],[b,40]]; // Bisagra, puerta del norte y puerta de Alcántara
 for(const g of pu)ed('puerta',g[0],g[1]);const en=(x,y)=>s.ocup[id(x,y)]!==0;
 for(const[x,y]of[[a,a],[b,a],[a,b],[b,b],[a,44],[44,a]])ed('torre',x,y);
 for(let i=0;i<R.L;i++)for(const[x,y]of[[a+i,a],[a+i,b],[a,a+i],[b,a+i]])if(!en(x,y))ed('muralla',x,y);
 ed('alcazar',44,44);ed('templo',37,40);ed('mercado',42,36);ed('cuartel',36,45);ed('caballeriza',47,36);ed('huerta',36,49);ed('huerta',40,49);for(const[x,y]of[[34,34],[37,35],[34,41],[41,41],[49,42],[49,46],[45,49],[48,49]])if(s.cabe(1,'casa',x,y)||true)ed('casa',x,y);
 ed('huerta',44,25);ed('huerta',48,24);ed('huerta',41,27);
 // real de Alfonso VI
 ed('alcazar',11,11,0);ed('cuartel',17,9,0);ed('caballeriza',9,17,0);ed('almacen',6,8,0);ed('molino',17,17,0);for(const[x,y]of[[7,12],[12,7],[15,6],[7,15]])ed('casa',x,y,0);
 s.jug[0].casa={x:13,y:13};s.jug[1].casa={x:46,y:46};
 // recursos
 const pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=N-1||y>=N-1)return false;const k=id(x,y);if(s.ocup[k]||ter[k]>=T.VADO-1||s.eds.some(e=>e.plano&&s.dentro(e,x+.5,y+.5)))return false;s.nodo(t,x,y);return true;};
 const grupo=(t,gx,gy,n)=>{let c=0;for(let r=0;r<6&&c<n;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(c<n&&Math.max(Math.abs(u),Math.abs(v))===r&&pon(t,gx+u,gy+v))c++;};
 const monte=(gx,gy,n,r)=>{for(let i=0;i<n;i++){const q=Math.sqrt(rnd())*r,g=rnd()*6.28;const x=gx+Math.cos(g)*q,y=gy+Math.sin(g)*q;if(!libre[id(lim(x|0,0,M),lim(y|0,0,M))])pon(rnd()<.6?'encina':'pino',x,y);}};
 grupo('olivo',20,13,7);grupo('oveja',13,21,7);grupo('oro',5,20,6);grupo('piedra',22,7,5);monte(4,5,34,4);monte(23,18,46,4);monte(5,27,40,4);
 grupo('olivo',27,42,6);grupo('oro',26,31,4);grupo('piedra',30,26,4);monte(24,47,40,4);monte(52,27,18,3);grupo('oveja',35,28,5);grupo('oro',58,50,5);grupo('piedra',55,64,4);monte(68,40,50,5);monte(45,66,60,5);monte(27,66,50,5);monte(66,30,30,4);
 for(let i=0;i<260;i++){const x=rnd()*N|0,y=rnd()*N|0;if(libre[id(x,y)]||Math.hypot(x-R.c,y-R.c)<18||Math.hypot(x-13,y-13)<9||VILLAS.some(v=>Math.hypot(v.x+2-x,v.y+2-y)<5))continue;pon(rnd()<.75?'encina':'olivo',x,y);}
 // gentes
 const tropa=(p,slot,n,x,y)=>{for(let i=0;i<n;i++)s.unidad(p,slot,x+(i%5)*.8,y+(i/5|0)*.8);};
 tropa(0,'aldeano',10,16.5,14.5);tropa(0,'lancero',9,20,20);tropa(0,'tirador',4,19,22.5);tropa(0,'ligera',5,22,18);
 tropa(1,'aldeano',8,41,45.5);tropa(1,'lancero',9,38.5,39);tropa(1,'tirador',8,34.5,36.5);tropa(1,'ligera',4,45.5,41);
 for(const j of s.jug){j.epoca=3;j.veto=['elite','traductores'];Object.assign(j.res,{alimento:450,madera:400,piedra:250,oro:300});}
 s.jug[1].palabra=45;
 s.esc={id:'toledo',yo:s.op.yo,viveres:100,animo:90,teson:90,perd:[0,0],vil:0,recuas:0,cortadas:0,vistos:[],elec:{},tDlg:0,...structuredClone(V2.ini),asalto:0,socorro:0,muro:s.eds.filter(e=>e.s.muro).map(e=>[e.slot,e.x,e.y]),campo:false};
 // cada bando conoce el terreno: la campaña venía de años de guerra
 for(const j of s.jug)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(j.i===0?Math.hypot(x-13,y-13)<17:Math.hypot(x-R.c,y-R.c)<20)j.exp[id(x,y)]=1;
}
/* ---------- diálogos: quién, cuándo, opciones ---------- */
const op=(h,si)=>si?{si,h}:{h},el=(k,v,f)=>s=>{s.esc.elec[k]=v;hec(s,k+'_'+v);if(f)f(s);},oro=(p,n)=>s=>s.jug[p].res.oro>=n;
const tes=(s,d)=>{if(s.esc.toma===undefined)s.esc.teson=lim(s.esc.teson+d,0,100);},ani=(s,d)=>{if(s.esc.toma===undefined)s.esc.animo=lim(s.esc.animo+d,0,100);},viv=(s,d)=>{s.esc.viveres=lim(s.esc.viveres+d,0,100);};
const enRadio=(s,p,x,y,r)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&Math.hypot(u.x-x,u.y-y)<r).length;
const villasDe=(s,p)=>s.villas.filter(v=>v.p===p&&v.estado==='capitulada');
const refuerzo=(s,p,slot,n,x,y,obj,x2)=>{const ids=[];for(let i=0;i<n;i++){const l=s.libreCerca(x+i%5,y+(i/5|0));if(l)ids.push(Object.assign(s.unidad(p,slot,l.x+.5,l.y+.5),x2||{}).id);}if(obj)s.orden(p,ids,{t:'atacarmover',...obj});return ids;};
function clausulas(s){const e=s.esc,tr=s.uds.filter(u=>u.p===1&&u.slot!=='aldeano').length;const pl=villasDe(s,1).length;return['vidas','casas'].concat(e.viveres>(pl?12:60)&&tr>=(pl?8:18)?['mezquita']:[],e.viveres>30&&e.animo>30&&(pl||e.viveres>65&&tr>=18)?['valencia']:[],e.viveres>55&&tr>=14&&pl>1?['denia']:[],e.extra||[]).filter((c,i,L)=>L.indexOf(c)===i);}
const toleran=(s,b)=>b-(s.esc.hechos.tregua_rota?8:0)+Math.max(0,s.esc.fama-60)*.15;
function toma(s,modo){const e=s.esc,as=modo==='alcazar';if(!V2.toma(s,modo,as?4:15))return;e.modo=modo;if(e.yo===0){V2.pendones(s,1,'castilla');if(as){V2.rinde(s,1);hec(s,'asalto');V2.fama(s,16);return;}}
 // al-Qádir y los que se van salen por Bisagra
 for(const u of s.uds)if(u.p===1&&u.hp>0)u.paz=1;const L=s.uds.filter(u=>u.p===1&&u.hp>0&&u.slot!=='aldeano').slice(0,14).map(u=>u.id).concat(refuerzo(s,1,'aldeano',10,38,41,0,{paz:1,nom:'Vecina de Toledo'}));s.orden(1,L,{t:'mover',x:24,y:40},false,true);}
const vence1=(s,m)=>V2.derrota(s,m,0,4,4,10);
const DLG={
 aislar:{yo:0,si:s=>cal(s)>3,op:[op(el('aislar','golpes',s=>{s.jug[0].res.oro-=200;}),oro(0,200)),op(el('aislar','fuerza',s=>{refuerzo(s,0,'lancero',5,20,22);refuerzo(s,0,'tirador',2,18,23);}))]},
 talas:{yo:0,si:s=>cal(s)>130,op:[op(el('talas','si',s=>{viv(s,-18);gesto(s,1);})),op(el('talas','no',s=>{gesto(s,-1);}))]},
 labradores:{yo:0,esp:110,si:s=>cal(s)>215,op:[op(el('labradores','pan',s=>{gesto(s,-1);s.jug[0].res.alimento-=120;}),s=>s.jug[0].res.alimento>=120),op(el('labradores','trabajo',s=>{refuerzo(s,0,'aldeano',5,18,20);})),op(el('labradores','ciudad',s=>{gesto(s,1);viv(s,-9);}))]},
 sisnando:{yo:0,si:s=>cal(s)>345,op:[op(el('sisnando','todos',s=>{gesto(s,-1);ani(s,-3);})),op(el('sisnando','bandos',s=>{ani(s,-6);V2.fama(s,8);})),op(el('sisnando','nadie',s=>{tes(s,3);}))]},
 rescate:{yo:0,hasta:s=>cal(s)>1050,si:s=>s.esc.viveres<60&&cal(s)>480,op:[op(el('rescate','no',s=>{ani(s,-6);})),op(el('rescate','engano',s=>{s.jug[0].res.oro+=450;gesto(s,3);}))]},
 huesped:{yo:0,si:s=>cal(s)>640,op:[op(el('huesped','jardin',s=>{gesto(s,-1);})),op(el('huesped','lena',s=>{s.jug[0].res.madera+=300;gesto(s,1);})),op(el('huesped','recado',s=>{ani(s,-4);V2.fama(s,-5);}))]},
 socorro:{yo:0,si:s=>cal(s)>13*MIN&&s.esc.elec.aislar==='fuerza',op:[op(el('socorro','armas',s=>{refuerzo(s,1,'ligera',6,66,66,{x:58,y:42});refuerzo(s,1,'lancero',10,62,67,{x:58,y:42});viv(s,6);ani(s,8);})),op(el('socorro','paso',s=>{viv(s,18);ani(s,10);gesto(s,-1);s.jug[0].res.oro+=250;}))]},
 marzo:{yo:0,si:s=>cal(s)>5*180+20,op:[op(el('marzo','cerrar',s=>{s.esc.cerrojo=1;gesto(s,1);refuerzo(s,0,'lancero',5,20,21);})),op(el('marzo','hueco',s=>{ani(s,-7);gesto(s,-1);marchan(s);}))]},
 habla:{yo:0,rep:1,esp:70,si:s=>cal(s)>5*180&&V2.habla(s,s.esc.animo,cal(s)>1230?64:40)&&!s.uds.some(u=>u.p===0&&u.hp>0&&u.slot!=='aldeano'&&Math.abs(u.x-R.c)<10&&Math.abs(u.y-R.c)<10),op:[
  op(s=>{gesto(s,-1);V2.pacta(s,170);}),op(s=>{tes(s,2);V2.recados(s,100);}),op(s=>{gesto(s,2);s.esc.dura=1;s.esc.tNo=s.t+150;})]},
 barquero:{yo:0,tr:1,esp:40,si:s=>V2.enmercado(s),op:[op(el('barquero','dejar',s=>{gesto(s,-1);viv(s,5);})),op(el('barquero','registrar',s=>{tes(s,1);ani(s,-2);})),op(s=>{hec(s,'tregua_rota');gesto(s,3);viv(s,-12);V2.rompe(s,'rota');})]},
 embajada:{yo:0,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[op(s=>{hec(s,'e_jura');toma(s,'pacto');}),
  op(s=>{if(s.esc.animo<=V2.tope(s,28)){hec(s,'e_sinmez');gesto(s,1);toma(s,'pacto');}else{gesto(s,1);V2.rompe(s,'niega');}}),
  op(s=>{if(s.esc.animo<=V2.tope(s,16)){hec(s,'e_sincond');V2.fama(s,16);s.jug[0].res.oro+=300;toma(s,'pacto');}else{gesto(s,2);s.esc.dura=1;V2.rompe(s,'niega');}})]},
 rey0:{yo:0,fin:1,si:s=>s.esc.modo!=='alcazar',op:[op(el('rey0','valencia',s=>{gesto(s,-1);})),op(el('rey0','camino')),op(el('rey0','cadena',s=>{gesto(s,2);}))]},
 gobierno:{yo:0,fin:1,si:()=>true,op:[op(el('gobierno','sisnando',s=>{gesto(s,-1);})),op(el('gobierno','conde',s=>{V2.fama(s,8);})),op(el('gobierno','obispo',s=>{gesto(s,1);}))]},
 mezquita:{yo:0,fin:1,si:s=>!!s.esc.hechos.e_jura,op:[op(el('mezquita','pacto',s=>{gesto(s,-2);})),op(el('mezquita','iglesia',s=>{gesto(s,2);}))]},
 embudo:{yo:0,fin:1,si:()=>true,op:[op(el('embudo','apretar',s=>{gesto(s,2);})),op(el('embudo','igual',s=>{gesto(s,-1);}))]},
 // --- al-Qádir ---
 impuestos:{yo:1,si:s=>cal(s)>3,op:[op(el('impuestos','si',s=>{s.jug[1].res.oro+=350;ani(s,-12);V2.fama(s,8);})),op(el('impuestos','no',s=>{ani(s,4);}))]},
 partidos:{yo:1,si:s=>cal(s)>130,op:[op(el('partidos','represion',s=>{ani(s,-6);V2.fama(s,16);refuerzo(s,1,'lancero',4,40,44);})),op(el('partidos','consejo',s=>{ani(s,6);V2.fama(s,-8);}))]},
 campana:{yo:1,si:s=>cal(s)>255,op:[op(el('campana','abrir',s=>{gesto(s,-1);})),op(el('campana','cerrar',s=>{V2.fama(s,10);ani(s,-3);})),op(el('campana','vigilar',s=>{V2.fama(s,4);}))]},
 cartas:{yo:1,si:s=>cal(s)>6.4*MIN,op:[op(el('cartas','badajoz',s=>{s.jug[1].res.oro-=350;s.esc.socorro=SOCORRO;}),oro(1,350)),op(el('cartas','todas',s=>{s.jug[1].res.oro-=120;ani(s,6);}),oro(1,120)),op(el('cartas','nadie'))]},
 portillo:{yo:1,si:s=>cal(s)>510,op:[op(el('portillo','perdon',s=>{gesto(s,-1);})),op(el('portillo','castigo',s=>{gesto(s,1);ani(s,-5);})),op(el('portillo','trampa',s=>{V2.fama(s,8);tes(s,-6);quita0(s,4);}))]},
 secreto1:{yo:1,si:s=>cal(s)>700,op:[op(el('secreto1','si',s=>{s.esc.extra=['valencia'];s.esc.secreto=1;tes(s,3);})),op(el('secreto1','no',s=>{gesto(s,1);ani(s,3);})),op(el('secreto1','contar',s=>{ani(s,7);tes(s,3);V2.fama(s,-4);}))]},
 marzo1:{yo:1,si:s=>cal(s)>5*180+20,op:[op(el('marzo1','racion',s=>{s.esc.gasto=.78;ani(s,-5);})),op(el('marzo1','palacio',s=>{viv(s,12);s.jug[1].res.oro=Math.max(0,s.jug[1].res.oro-150);ani(s,5);V2.fama(s,-6);})),op(el('marzo1','fuera',s=>{s.esc.gasto=.7;ani(s,-9);V2.fama(s,16);marchan(s);}))]},
 habla1:{yo:1,rep:1,esp:80,si:s=>(cal(s)>13*MIN||cal(s)>9*MIN&&s.esc.animo<34)&&V2.habla(s,0,50),op:[op(s=>{gesto(s,-1);V2.pacta(s,170);}),op(s=>{V2.recados(s,100);}),op(s=>{gesto(s,1);ani(s,3);s.esc.tNo=s.t+190;})]},
 zoco1:{yo:1,tr:1,esp:40,si:s=>V2.enmercado(s),op:[op(el('zoco1','lleno',s=>{viv(s,-7);tes(s,-6);})),op(el('zoco1','asi',s=>{ani(s,3);})),op(s=>{hec(s,'tregua_rota');gesto(s,3);refuerzo(s,1,'ligera',4,45,40);quita0(s,6);V2.rompe(s,'rota');})]},
 oferta:{yo:1,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[
  op(s=>{s.esc.claus=clausulas(s);if(s.esc.claus.length>2){hec(s,'o_firma');toma(s,'pactada');}else s.acaba(0,'amarga');}),
  op(s=>{const e=s.esc,L=['mezquita','valencia','denia'],c=clausulas(s);if(e.teson<=toleran(s,46)&&cal(s)>900){e.extra=[...(e.extra||[]),...L.filter(k=>!c.includes(k)).slice(0,1)];e.claus=clausulas(s);hec(s,'o_mas');if(e.claus.length>2)toma(s,'pactada');else V2.rompe(s,'niega');}else{ani(s,-3);V2.rompe(s,'niega');}}),
  op(s=>{gesto(s,1);V2.rompe(s,'sigue');})]},
 llevar1:{yo:1,fin:1,si:s=>s.esc.como==='pactada',op:[op(el('llevar1','libros')),op(el('llevar1','oro',s=>{V2.fama(s,6);})),op(el('llevar1','gente',s=>{gesto(s,-1);}))]},
 valencia1:{yo:1,fin:1,si:s=>s.esc.como==='pactada'&&(s.esc.claus||[]).includes('valencia'),op:[op(el('valencia1','alvar',s=>{gesto(s,1);})),op(el('valencia1','solo',s=>{gesto(s,-1);}))]},
 puertas1:{yo:1,fin:1,si:s=>s.esc.como!=='pactada',op:[op(el('puertas1','pan',s=>{gesto(s,-1);})),op(el('puertas1','deudas',s=>{gesto(s,2);}))]},
 vuelve1:{yo:1,fin:1,si:s=>s.esc.como!=='pactada',op:[op(el('vuelve1','parias',s=>{gesto(s,-1);})),op(el('vuelve1','almoravides')),op(el('vuelve1','nada',s=>{V2.fama(s,4);}))]}
};
const quita0=(s,n)=>{for(const u of s.uds)if(n>0&&u.p===0&&u.hp>0&&u.slot==='lancero'&&!u.heroe){n--;s.mata(u,-1);}};
const marchan=s=>{refuerzo(s,1,'aldeano',9,28,39,{x:14,y:44},{paz:1,va:1,nom:'Familia de Toledo'});};
const remata=s=>{const e=s.esc,m=e.modo==='alcazar'?'alcazar0':e.como;s.acaba(e.yo,m);};
/* ---------- cada segundo ---------- */
function historia(s){const e=s.esc,yo=e.yo,t=cal(s);
 for(const u of s.uds.filter(u=>u.va&&u.hp>0&&Math.hypot(u.x-14,u.y-44)<4))V2.marcha(s,[u]);
 // consumo y abastecimiento
 let c=yo===1?.21:.165;for(const h of s.eds)if(h.slot==='huerta'&&h.p===1&&h.obra>=1&&h.hp>0)c-=.014;c*=(e.gasto||1)*(e.cerrojo?1.2:1);e.viveres=lim(e.viveres-c,0,100);
 for(const v of villasDe(s,1)){if(v.rendida>=0)continue;v.tRec=(v.tRec||0)-1;if(v.tRec<=0){v.tRec=78;if(s.t-Math.max(...v.enojo)<8){v.tRec=12;continue;}const l=s.libreCerca(v.cx+(v.cx<R.c?3:-3)|0,v.cy+(v.cy<R.c?3:-3)|0);if(l){const u=s.unidad(1,'aldeano',l.x+.5,l.y+.5);u.recua=yo===1?10:12;u.s=RQ.uni(u.b,'aldeano');}}}
 for(const u of s.uds)if(u.recua&&u.hp>0){if(s.distRect(u.x,u.y,{k:'e',x:44,y:44,w:4})<2.2){u.hp=0;s.ents.delete(u.id);s.sucio=true;e.viveres=lim(e.viveres+u.recua,0,100);e.recuas++;e.animo=lim(e.animo+.6,0,100);s.ev.push({t:'recua',p:1,ok:true});}else if(!u.o)s.asigna(u,{t:'mover',x:43.5,y:43.2});}
 // ánimo: el hambre y la buena fama del sitiador lo gastan; la abundancia lo repone
 let d=0;if(e.viveres<50)d-=(50-e.viveres)/50*(yo?.09:.1);else if(e.viveres>70&&e.animo<80)d+=.02;d-=Math.max(0,3-villasDe(s,1).length)*.012;e.animo=lim(e.animo+d,0,100);
 // el real sobre la ciudad
 if(!e.campo&&(s.eds.some(q=>q.p===0&&q.obra>=1&&!q.s.muro&&Math.hypot(q.cx-46,q.cy-26)<9)))e.campo=true;if(e.campo&&t%2===0)e.animo=lim(e.animo-.05,0,100);
 if(yo===1&&e.socorro&&cal(s)>=e.socorro&&!e.elec.llega){e.elec.llega=1;refuerzo(s,1,'ligera',8,12,66,{x:22,y:40});refuerzo(s,1,'lancero',14,16,67,{x:22,y:40});refuerzo(s,1,'tirador',8,20,68,{x:22,y:42});ani(s,25);viv(s,25);s.ev.push({t:'socorro',p:1});}
 // con al-Qádir, la hueste de Alfonso crece cada campaña y en marzo llega el grueso
 if(yo===1){const q=Math.round(s.jug[0].mult/RIT*100)/100,k=Math.floor((cal(s)-60)/140);if(k>(e.oleada||0)&&s.uds.filter(u=>u.p===0&&u.slot!=='aldeano').length<62){const g=cal(s)>14.5*MIN&&!e.marzo;if(g){e.marzo=1;s.ev.push({t:'hueste',p:1});}const n=Math.round((g?14:5)*q);refuerzo(s,0,'lancero',n,18,20);refuerzo(s,0,'ligera',Math.round((g?5:2)*q),20,17);refuerzo(s,0,'tirador',Math.round((g?8:2)*q),17,22);if(g)refuerzo(s,0,'asedio',Math.max(1,Math.round(3*q)),20,20);}e.oleada=Math.max(e.oleada||0,k);}
 // los sitiadores: el invierno, el hambre y las bajas gastan; un real de obra y las villas ganadas dan ánimos
 const mes=t/180;let k=yo?.032:.048;if(mes>1.8&&mes<4.6&&!e.campo)k+=.025;if(yo===0&&s.jug[0].res.alimento<80)k+=.04;if(yo===1)k+=.01;tes(s,-k);
 for(const p of[0,1]){const n=s.jug[p].est.perdidas-e.perd[p];e.perd[p]+=n;if(n>0){(e.caen=e.caen||[-99,-99])[p]=s.t;p?ani(s,-.1*n):tes(s,-(yo?.13:.11)*n);}}
 const nv=villasDe(s,1).length;if(nv<e.vil){tes(s,6);ani(s,-4);}e.vil=nv;
 // finales
 if(!s.eds.some(b=>b.p===1&&b.slot==='alcazar'&&b.hp>0)){if(yo===1)s.acaba(0,'asalto1');else toma(s,'alcazar');return;}
 if(!s.eds.some(b=>b.p===0&&b.slot==='alcazar'&&b.hp>0)){if(yo===1)vence1(s,'alcazar1b');else s.acaba(1,'alcazar1');return;}
 if(V2.parla(s)||e.dlg)return;
 if(yo===0){if(e.teson<=0||t>=FIN_CERCO){s.acaba(1,'tiempo');return;}V2.rendidos(s,e.animo);}
 else if(e.animo<=0)s.acaba(0,'revuelta');else if(e.teson<=0||t>=(e.elec.llega?SOCORRO+100:FIN_RESISTE))vence1(s,e.elec.llega?'socorrida':'resiste');
}
const OBJ={0:[
 {t:'Levanta un edificio junto a la Huerta del Rey, al norte de la ciudad: será tu real',f:s=>s.esc.campo},
 {t:'Corta los caminos: toma villas del rival o intercepta sus recuas',f:s=>s.esc.cortadas>=3||villasDe(s,1).length<=1},
 {t:'Haz que a Toledo le falte el pan',f:s=>s.esc.viveres<35||s.esc.toma!==undefined},
 {p:1,t:'Logra que Toledo se entregue antes de junio, o toma su alcázar',f:s=>s.esc.toma!==undefined}],
 1:[
 {t:'Protege las recuas que traen víveres de Madrid, Talavera y Mora',f:s=>s.esc.recuas>=6},
 {t:'Llega a febrero sin que los tuyos bajen de 40',f:s=>cal(s)>13*MIN&&s.esc.animo>40},
 {t:'Decide a quién pides socorro',f:s=>!!s.esc.elec.cartas},
 {p:1,t:'Consigue un buen pacto, o resiste hasta junio',f:s=>s.esc.toma!==undefined}]};
const MES=['octubre de 1084','noviembre de 1084','diciembre de 1084','enero de 1085','febrero de 1085','marzo de 1085','abril de 1085','mayo de 1085','junio de 1085'];
const BAR={0:'La hueste de Alfonso',1:'La gente de Toledo'};
function causas(s,p){const e=s.esc,o=[],mes=cal(s)/180;if(e.toma!==undefined)return[['La guerra ha terminado aquí',0]];if(e.tregua>s.t)o.push(['Hay tregua: nadie pelea',1]);
 if(p){const v=e.viveres,n=villasDe(s,1).length;o.push(v>70?['Tienen pan de sobra',1]:v>50?['Tienen pan para unas semanas',0]:v>25?['El pan empieza a faltar',-1,'el pan']:v>6?['Queda muy poco pan',-2,'el pan']:['No queda pan',-3,'el hambre']);
  o.push(n>1?['Les llegan recuas de '+n+' villas',1]:n?['Solo les llegan recuas de una villa',0]:['No les llega ninguna recua',-1,'el aislamiento']);if(e.campo)o.push(['Ven el campamento de Alfonso en la Huerta del Rey',-1,'el campamento de Alfonso']);if(e.yo===1&&e.elec.impuestos==='si')o.push(['No olvidan los impuestos',-1,'los impuestos']);if(e.socorro&&!e.elec.llega)o.push(['Esperan a los de Badajoz',1]);}
 else{o.push(mes>1.8&&mes<4.6?(e.campo?['Pasan el invierno bajo techo',0]:['Pasan el invierno en tiendas',-2,'el invierno en tiendas']):['Llevan meses lejos de casa',-1,'los meses lejos de casa']);if(e.yo===0&&s.jug[0].res.alimento<80)o.push(['Casi no hay comida en el campamento',-2,'la falta de comida']);if(mes>7)o.push(['Si llega el verano, se irán',-1]);}
 if(V2.caidos(s,p))o.push(['Han perdido gente hace poco',-1,'los muertos de estos días']);return o;}
RQ.ESC={toledo:{v2:1,barras:['teson','animo'],lugar:'Toledo',sinAlcazar:true,causas,toleran,alivio:(s,p)=>p===1&&s.esc.viveres<30,perdida:(s,p)=>p===1&&s.esc.viveres<14,mapa,resuelve:V2.resuelve,DLG,OBJ,clausulas,fecha:s=>MES[Math.min(8,Math.floor(cal(s)/(3*MIN)))],
 rotulos:[[29.5,29.5,'TOLEDO',1],[46.5,22.6,'Huerta del Rey'],[60.6,41.5,'Puente de Alcántara'],[54.4,54.4,'Río Tajo'],[8.6,8.6,'Real de Alfonso VI']],centro:{0:[18,18],1:[42.5,42.5]}}};
/* ================= IA que defiende la ciudad ================= */
class IACerco{
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.nivel=nivel;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.r=RQ.rngDe((sim.op.semilla||1)*11+p);this.sig=1;this.tSal=130;this.sal=[];}
 paso(){const s=this.s;if(s.fin||s.t<this.sig)return;this.sig=s.t+2;const p=this.p,j=this.j,e=s.esc,m=this.n.mult;
  for(const id of j.pend.slice())s.decidir(p,id,'capitulacion');
  const f=(e.viveres>15?1:.35)*m*2*RIT;j.res.alimento+=1.25*f;j.res.madera+=.5*f;j.res.piedra+=.3*f;j.res.oro+=.55*f;
  const mis=s.uds.filter(u=>u.p===p&&u.hp>0),ald=mis.filter(u=>u.slot==='aldeano'&&!u.recua),tr=mis.filter(u=>u.slot!=='aldeano');
  const cnt=k=>tr.filter(u=>u.slot===k).length;const pide=(en,k,max)=>{const q=s.eds.find(q=>q.p===p&&q.slot===en&&q.obra>=1);if(q&&q.cola.length<1&&cnt(k)<max)s.producir(p,q.id,k);};
  if(tr.length<30*m){pide('cuartel',cnt('tirador')<cnt('lancero')*.8?'tirador':'lancero',18);pide('caballeriza','ligera',6);}if(ald.length<6)pide('alcazar','aldeano',99);
  // reparar y rehacer el recinto
  const dentro=(q,r=11.5)=>Math.abs(q.x-R.c)<r&&Math.abs(q.y-R.c)<r;const intr=s.uds.filter(u=>u.p!==p&&dentro(u,10));
  if(!intr.length){const rota=s.eds.filter(q=>q.p===p&&dentro({x:q.cx,y:q.cy},12)&&(q.obra<1||q.hp<q.hpMax*.75));for(const u of ald)if(!u.o||u.o.t==='recolectar'){const q=rota.shift();if(q)s.orden(p,[u.id],{t:'construir',id:q.id});else if(!u.o){const h=s.eds.find(q=>q.p===p&&q.slot==='huerta'&&q.gente<2&&dentro({x:q.cx,y:q.cy}));if(h)s.orden(p,[u.id],{t:'recolectar',id:h.id});}}
   if(s.tick%200<40)for(const[k,x,y]of e.muro)if(!s.ocup[y*s.N+x]&&!s.uds.some(u=>u.p!==p&&Math.hypot(u.x-x,u.y-y)<9))s.construir(p,k,x,y,null);}
  if(!tr.length)return;
  if(intr.length){const o=intr[0];s.orden(p,tr.filter(u=>!u.obj&&!(u.o&&u.o.t==='atacar')).map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y});return;}
  // salidas: socorrer una villa atacada, limpiar un camino o golpear el real
  const vive=this.sal.map(i=>s.ents.get(i)).filter(Boolean);
  if(vive.length){if(s.t>this.finSal||vive.length<3){s.orden(p,vive.map(u=>u.id),{t:'mover',x:40,y:41});this.sal=[];this.tSal=s.t+70/m+this.r()*50;}return;}
  const lej=tr.filter(u=>!u.o&&!dentro(u));if(lej.length)s.orden(p,lej.map(u=>u.id),{t:'mover',x:40,y:41});
  if(s.t<this.tSal||tr.length<13)return;const v=s.villas.find(v=>v.p===p&&s.t-v.enojo[1-p]<8);let o=v&&{x:v.cx,y:v.cy};
  if(!o){const c=s.uds.filter(u=>u.p!==p&&u.slot!=='aldeano'&&Math.hypot(u.x-R.c,u.y-R.c)<24).sort((a,b)=>Math.hypot(a.x-R.c,a.y-R.c)-Math.hypot(b.x-R.c,b.y-R.c))[0];if(c&&s.cerca(c.x,c.y,6).filter(u=>u.p!==p).length<tr.length*.6)o=c;}
  if(!o)return;const g=tr.filter(u=>u.slot!=='tirador').slice(0,9);if(g.length<6)return;this.sal=g.map(u=>u.id);this.finSal=s.t+65;s.orden(p,this.sal,{t:'atacarmover',x:o.x,y:o.y});}
}
// Alfonso VI con la IA de siempre, al paso de la historia
class IAReal extends RQ.IA{constructor(...a){super(...a);this.j.mult*=RIT;this.n={...this.n,respiro:this.n.respiro/RIT,desde:this.n.desde/RIT};}}
IAReal.prototype.clase='IAReal';RQ.IAReal=IAReal;V2.sordo(IAReal);
IACerco.prototype.clase='IACerco';RQ.IACerco=IACerco;RQ.V2.sordo(IACerco);RQ.ESC.toledo.rival=(s,yo,n)=>yo===0?new IACerco(s,1,n):new IAReal(s,0,n==='facil'?'facil_cerco':n);RQ.NIV.facil_cerco={...RQ.NIV.facil,desde:200,respiro:70,maxTropa:30,ataque:8};
RQ.ESC.toledo.falta={mezquita:'Hace falta: víveres por encima de 12 y 8 soldados. Sin ninguna villa: víveres por encima de 60 y 18 soldados',valencia:'Hace falta: víveres y ánimo por encima de 30, y conservar una villa',denia:'Hace falta: víveres por encima de 55, 14 soldados y dos villas'};
RQ.ESC.toledo.aviso0={0:'Tu campamento está al norte de Toledo. Mira los objetivos a la derecha.',1:'La ciudad es tuya. Los víveres llegan por los caminos: protégelos.'};
RQ.ESC.toledo.balance=s=>{const e=s.esc,o=[['Fecha',RQ.ESC.toledo.fecha(s)],['Recuas que llegaron / cortadas',e.recuas+' / '+e.cortadas],['Los tuyos al final',Math.round(e.yo?e.animo:e.teson)+' de 100'],['Ellos al final',Math.round(e.yo?e.teson:e.animo)+' de 100']];if(e.elec.mezquita)o.push(['La mezquita mayor',e.elec.mezquita==='pacto'?'Siguió siendo mezquita':'Convertida en catedral']);return o;};
{const E=RQ.ESC.toledo;E.medidores=V2.medidores(E,BAR);E.tic=V2.reloj(E,{rit:RIT,pausa:165,historia,remata,raya:s=>s.esc.yo?[[{x:13,y:13},14,{x:38,y:40}]]:[[{x:R.c,y:R.c},13,{x:27,y:26}]]});}
// Alfonso VI llevado por la IA: la de siempre, pero primero corta los caminos
RQ.ESC.toledo.objetivo=(s,p,j,ej)=>{const v=s.villas.filter(v=>v.p===1-p&&v.estado==='capitulada').sort((a,b)=>Math.hypot(a.cx-j.casa.x,a.cy-j.casa.y)-Math.hypot(b.cx-j.casa.x,b.cy-j.casa.y));if(v.length&&!(cal(s)>15*MIN&&ej.length>28))return v[0];return cal(s)>13*MIN&&ej.length>20&&ej.some(u=>u.slot==='asedio')?s.eds.find(e=>e.p!==p&&e.slot==='alcazar'):null;};
RQ.ESC.toledo.caza=(s,p)=>{const c=s.uds.filter(u=>u.p!==p&&u.recua&&u.hp>0&&Math.hypot(u.x-R.c,u.y-R.c)>13);if(!c.length)return;for(const u of s.uds)if(u.p===p&&u.slot==='ligera'&&(!u.o||u.o.auto)){const q=c.find(q=>Math.hypot(q.x-u.x,q.y-u.y)<26);if(q)s.asigna(u,{t:'atacar',id:q.id});}};
})();
