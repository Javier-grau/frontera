(function(){
const RQ=globalThis.RQ,V2=RQ.V2,cal=V2.cal,hec=V2.hec,gesto=V2.gesto,D=RQ.DATA,T=RQ.T;
/* ================= Capítulo 2: Sagrajas, 1086 =================
 p0 = Alfonso VI, p1 = al-Mutamid y las taifas. Dos tiempos: preparativos (decisiones, economía) y batalla.
 Medidores: linea (entereza andalusí), hueste (entereza cristiana), auto (independencia de Sevilla frente a Yusuf).
 Las tropas almorávides llevan u.ali: siguen su propio guion y no obedecen al jugador. */
const T_B=570,LIMITE=660,NOCHE=540,SALVA=12,RIT=.62;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const REAL={x:15,y:15},AND={x:41,y:50},YUS={x:55,y:39},CORIA={x:6,y:33};
const VILLAS=[{id:'coria',x:4,y:31,p:0,estilo:0},{id:'badajoz',x:57,y:60,p:1,estilo:2},{id:'merida',x:65,y:29,p:1,estilo:2},{id:'alburquerque',x:21,y:55,p:1,estilo:2}];
Object.assign(RQ.LUGARES,{coria:{id:'coria',nombre:'Coria',nombreAndalusi:'Qūriya',nota:'Plaza de Alfonso VI, a más de cien kilómetros de Badajoz. El juego la acerca. Allí se refugió el rey tras la batalla.'},
 badajoz:{id:'badajoz',nombre:'Badajoz',nombreAndalusi:'Baṭalyaws',nota:'Capital de una taifa. Su rey, al-Mutawakkil, fue uno de los que pidieron ayuda a los almorávides.'},
 merida:{id:'merida',nombre:'Mérida',nombreAndalusi:'Mārida',nota:'Antigua capital romana, dentro del reino de Badajoz.'},
 alburquerque:{id:'alburquerque',nombre:'Alburquerque',nombreAndalusi:'',nota:'Plaza al norte de Badajoz. Que se luchara por ella en 1086 es un supuesto del juego.'}});
function mapa(s){
 const N=s.N,ter=s.ter,rnd=s.rng,id=(x,y)=>y*N+x,M=N-1,yo=s.op.yo;s.base=[{x:15,y:15},{x:41,y:50}];
 s.esc={id:'sagrajas',yo,lento:.34,linea:90,hueste:90,auto:60,vistos:[],elec:{},tDlg:0,...structuredClone(V2.ini),acum:0,campos:[[],[]],recuas:0,cortadas:0};
 const arr=d=>64+2.4*Math.sin(d*.11)+1.5*Math.sin(d*.27+1),gua=d=>108+2.6*Math.sin(d*.09+2);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=id(x,y),d=x-y,q=x+y;ter[k]=(Math.sin(x*.19-y*.12)+Math.sin(y*.25+x*.07)+rnd()*.5)>.2?T.SECO:T.HIERBA;
  if(Math.abs(q-arr(d))<=1.6)ter[k]=(Math.abs(d)<27&&((d+200)%9)<5)?T.VADO:T.AGUA;      // arroyo: se cruza por muchos sitios
  if(Math.abs(q-gua(d))<=2.9){ter[k]=T.AGUA;if(d>=-4&&d<=-1)ter[k]=T.PUENTE;if(Math.abs(d-14)<=2||Math.abs(d+17)<=2)ter[k]=T.VADO;}}
 VILLAS.forEach(d=>{const hp=d.id==='badajoz'||d.id==='coria'?4200:D.VILLA.hp;const v={id:s.sig++,k:'v',x:d.x,y:d.y,w:4,cx:d.x+2,cy:d.y+2,lore:RQ.LUGARES[d.id],estilo:d.estilo,hp,hpMax:hp,estado:'capitulada',p:d.p,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1};
  s.ents.set(v.id,v);s.villas.push(v);s.marca(v,v.id);for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const X=d.x+x,Y=d.y+y;if(X<N&&Y<N&&ter[id(X,Y)]<=T.SECO)ter[id(X,Y)]=T.TIERRA;}});
 const libre=new Uint8Array(N*N),camino=L=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],n=dist(a[0],a[1],b[0],b[1])*2;for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u|0,Y=y+v|0;if(X>=0&&Y>=0&&X<N&&Y<N)libre[id(X,Y)]=1;}const k=id(x|0,y|0);if(ter[k]===T.AGUA)ter[k]=T.VADO;else if(ter[k]<=T.TIERRA)ter[k]=T.CAMINO;}}};
 camino([[17,18],[24,26],[30,33],[37,44]]);camino([[13,17],[9,24],[7,30]]);camino([[43,53],[51,56],[56,60]]);camino([[45,49],[52,43]]);camino([[58,37],[64,33]]);camino([[37,52],[30,56],[25,57]]);
 const plaza=(c,r)=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const X=c.x+x,Y=c.y+y;if(X>0&&Y>0&&X<N&&Y<N&&Math.hypot(x,y)<=r&&ter[id(X,Y)]<=T.SECO)ter[id(X,Y)]=T.TIERRA;}};plaza(REAL,5);plaza(AND,5);plaza(YUS,4);
 const ed=(p,slot,x,y)=>s.edificio(p,slot,x,y,true),C=s.esc.campos;
 // real cristiano
 C[0].push(ed(0,'alcazar',13,13).id);ed(0,'cuartel',19,11);ed(0,'caballeriza',11,19);ed(0,'almacen',8,9);ed(0,'molino',19,18);for(const[x,y]of[[9,13],[13,9],[10,16],[16,10],[17,14],[14,18]])ed(0,'casa',x,y);
 if(yo===1){C[1].push(ed(1,'alcazar',39,48).id);ed(1,'cuartel',45,44);ed(1,'caballeriza',34,49);ed(1,'almacen',44,54);ed(1,'molino',38,55);for(const[x,y]of[[37,46],[40,45],[43,47],[44,50],[36,53],[41,54]])ed(1,'casa',x,y);}
 s.jug[0].casa={x:15,y:15};s.jug[1].casa={x:41,y:50};
 const pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=N-1||y>=N-1)return false;const k=id(x,y);if(s.ocup[k]||ter[k]>=T.AGUA||(yo===0&&(dist(x,y,41,50)<5||dist(x,y,45,45)<3))||dist(x,y,YUS.x,YUS.y)<5)return false;s.nodo(t,x,y);return true;};
 const grupo=(t,gx,gy,n)=>{let c=0;for(let r=0;r<6&&c<n;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(c<n&&Math.max(Math.abs(u),Math.abs(v))===r&&pon(t,gx+u,gy+v))c++;};
 const monte=(gx,gy,n,r)=>{for(let i=0;i<n;i++){const q=Math.sqrt(rnd())*r,g=rnd()*6.28,x=gx+Math.cos(g)*q,y=gy+Math.sin(g)*q;if(!libre[id(lim(x|0,0,M),lim(y|0,0,M))])pon(rnd()<.85?'encina':'olivo',x,y);}};
 grupo('oveja',16,22,7);grupo('olivo',22,8,7);grupo('oro',5,14,6);grupo('piedra',25,6,4);monte(5,5,44,4);monte(27,13,46,4);monte(4,22,36,4);
 grupo('oveja',47,52,7);grupo('olivo',33,46,7);grupo('oro',49,47,6);grupo('piedra',32,53,4);monte(38,61,50,4);monte(48,60,34,4);monte(27,49,40,4);
 grupo('oro',34,26,4);grupo('piedra',40,20,4);monte(48,14,60,6);monte(12,46,60,6);monte(60,14,50,6);monte(66,48,44,5);monte(8,62,50,6);
 for(let i=0;i<230;i++){const x=rnd()*N|0,y=rnd()*N|0;if(libre[id(x,y)]||[REAL,AND,YUS].some(c=>dist(x,y,c.x,c.y)<10)||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<5))continue;pon(rnd()<.8?'encina':'olivo',x,y);}
 const tropa=(p,slot,n,x,y)=>{const o=[];for(let i=0;i<n;i++)o.push(s.unidad(p,slot,x+(i%5)*.8,y+(i/5|0)*.8));return o;};
 const jefe=(p,n,x,y)=>{const u=s.unidad(p,'pesada',x,y);u.heroe=n;u.hp=u.hpMax=p===yo?540:380;s.esc['h'+p]=u.id;};
 tropa(0,'aldeano',10,18,16);tropa(0,'lancero',yo?7:9,20,21);tropa(0,'tirador',5,18,23);tropa(0,'ligera',5,23,18);tropa(0,'pesada',3,23,21);jefe(0,'Alfonso VI',18,19);
 if(yo===1){tropa(1,'aldeano',10,37,49);tropa(1,'lancero',9,37,42);tropa(1,'tirador',6,41,42);tropa(1,'ligera',5,34,45);tropa(1,'pesada',2,43,42.5);jefe(1,'al-Mutamid',40,43.5);}else tropa(1,'ligera',5,53,56);
 for(const j of s.jug){j.epoca=3;j.veto=['elite','traductores','fueros'];Object.assign(j.res,{alimento:450,madera:400,piedra:200,oro:350});}
 for(const j of s.jug)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(j.i===0?dist(x,y,15,15)<18||dist(x,y,6,33)<6:dist(x,y,41,50)<18||dist(x,y,59,62)<7)j.exp[id(x,y)]=1;
}
/* ---------- utilidades ---------- */
const pal=(s,p,d)=>gesto(s,lim(-d/5,-3,3)),au=(s,d)=>{s.esc.auto=lim(s.esc.auto+d,0,100);},li=(s,d)=>{s.esc.linea=lim(s.esc.linea+d,0,100);},hu=(s,d)=>{s.esc.hueste=lim(s.esc.hueste+d,0,100);};
const vivo=(s,id)=>{const o=s.ents.get(id);return o&&o.hp>0?o:null;};
const tropas=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano');
const refuerzo=(s,p,slot,n,x,y,x2)=>{const ids=[];for(let i=0;i<n;i++){const l=s.libreCerca(x+i%5,y+(i/5|0));if(l){const u=s.unidad(p,slot,l.x+.5,l.y+.5);if(x2)Object.assign(u,x2);ids.push(u.id);}}return ids;};
const hueco=(s,x,y,w)=>{const ok=(X,Y)=>{for(let b=0;b<w;b++)for(let a=0;a<w;a++){const x=X+a,y=Y+b;if(x<1||y<1||x>=s.N-1||y>=s.N-1||s.ocup[y*s.N+x]||s.ter[y*s.N+x]>=T.AGUA)return false;}return !s.eds.some(e=>e.plano&&X<e.x+e.w&&X+w>e.x&&Y<e.y+e.w&&Y+w>e.y);};for(let r=0;r<14;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.max(Math.abs(a),Math.abs(b))===r&&ok(x+a,y+b))return{x:x+a,y:y+b};return null;};
const pon=(s,slot,x,y,x2)=>{const h=hueco(s,x,y,RQ.edi('andalus',slot).w);if(!h)return null;const e=s.edificio(1,slot,h.x,h.y,true);if(x2)Object.assign(e,x2);return e;};
// llega Yusuf: su campamento y sus tres cuerpos (a = ayuda, f = flanco, g = guardia)
function llegaYusuf(s,k){const e=s.esc,q=k*(e.yo===0?s.jug[1].mult:1),n=v=>Math.max(1,Math.round(v*q));const c=pon(s,'alcazar',53,37,{ali:1,fig:'yusuf',nom:'Campamento de Yusuf'});if(c)e.campos[1].push(c.id);for(const[x,y]of[[58,42],[50,36],[59,36]])pon(s,'casa',x,y,{ali:1});
 const A=g=>({ali:1,g});refuerzo(s,1,'velado',n(13),50,41,A('a'));refuerzo(s,1,'tirador',n(4),52,44,A('a'));refuerzo(s,1,'camello',n(8),59,33,A('f'));refuerzo(s,1,'velado',n(7),58,39,A('f'));refuerzo(s,1,'guardia',n(8),55,42,A('g'));e.yf=0;s.ev.push({t:'noticia',p:e.yo,m:'yusuf',bien:e.yo===1,son:'tambor'});}
/* ---------- diálogos ---------- */
const DLG={
 parias:{yo:1,si:s=>cal(s)>2,op:[
  {si:s=>s.jug[1].res.oro>=200,h:s=>{s.jug[1].res.oro-=200;au(s,-6);hec(s,'par_paga');gesto(s,-1);s.esc.elec.parias='pagar';}},
  {h:s=>{au(s,4);hec(s,'par_niega');s.esc.elec.parias='negar';}},
  {h:s=>{au(s,8);gesto(s,3);hec(s,'par_mata');s.esc.elec.parias='matar';}}]},
 llamada:{yo:1,si:s=>cal(s)>110,op:[{h:s=>{au(s,-10);hec(s,'llama');s.esc.elec.llamada='si';}},{h:s=>{au(s,15);hec(s,'no_llama');s.esc.elec.llamada='no';}}]},
 algeciras:{yo:1,si:s=>cal(s)>225&&s.esc.elec.llamada==='si',op:[{h:s=>{au(s,-14);hec(s,'alg_da');s.esc.elec.algeciras='entrega';s.esc.tYus=cal(s)+45;}},{h:s=>{au(s,-7);hec(s,'alg_largas');s.esc.elec.algeciras='largas';s.esc.tYus=cal(s)+110;}}]},
 velados1:{yo:1,si:s=>s.esc.yf!==undefined&&cal(s)>400&&cal(s)<T_B-60,op:[
  {h:s=>{s.esc.elec.velados1='quejarse';au(s,8);hec(s,'vel_queja');V2.fama(s,6);s.esc.enfado=1;}},{si:s=>s.jug[1].res.oro>=150,h:s=>{s.jug[1].res.oro-=150;s.esc.elec.velados1='pagar';hec(s,'vel_paga');li(s,3);}},{h:s=>{s.esc.elec.velados1='callar';hec(s,'vel_calla');au(s,-6);li(s,-4);}}]},
 presos1:{yo:1,hasta:s=>cal(s)>T_B-90,si:s=>s.esc.elec.llamada==='no'&&cal(s)>330,op:[
  {h:s=>{s.esc.elec.presos1='soltar';hec(s,'pre_suelta');gesto(s,-1);}},{h:s=>{s.esc.elec.presos1='rescate';hec(s,'pre_rescate');s.jug[1].res.oro+=160;}},{h:s=>{s.esc.elec.presos1='matar';hec(s,'pre_mata');gesto(s,3);}}]},
 pacto:{yo:1,si:s=>cal(s)>325&&s.esc.elec.llamada==='si',op:[
  {si:s=>s.jug[1].res.oro>=120,h:s=>{s.jug[1].res.oro-=120;au(s,-5);s.esc.elec.pacto='jurar';hec(s,'jura');refuerzo(s,1,'lancero',6,50,55);refuerzo(s,1,'pesada',4,47,57);refuerzo(s,1,'tirador',4,52,57);s.ev.push({t:'noticia',p:1,m:'taifas',bien:true});}},
  {h:s=>{au(s,5);s.esc.elec.pacto='minimo';refuerzo(s,1,'lancero',4,50,55);refuerzo(s,1,'pesada',2,47,57);s.ev.push({t:'noticia',p:1,m:'badajoz',bien:true});}}]},
 taifas:{yo:1,si:s=>cal(s)>225&&s.esc.elec.llamada==='no',op:[
  {si:s=>s.jug[1].res.oro>=250,h:s=>{s.jug[1].res.oro-=250;s.esc.elec.taifas='pagar';refuerzo(s,1,'lancero',10,50,55);refuerzo(s,1,'pesada',7,47,57);refuerzo(s,1,'tirador',7,52,57);s.ev.push({t:'noticia',p:1,m:'taifas',bien:true});}},
  {h:s=>{s.esc.elec.taifas='poco';refuerzo(s,1,'lancero',6,50,55);refuerzo(s,1,'pesada',4,47,57);refuerzo(s,1,'tirador',3,52,57);s.ev.push({t:'noticia',p:1,m:'badajoz',bien:true});}}]},
 lunes:{yo:1,si:s=>cal(s)>T_B-75,op:[{h:s=>{s.esc.elec.lunes='fiarse';li(s,-14);hec(s,'lun_fia');const j=s.jug[1];j.res.alimento+=150;j.res.oro+=100;}},{h:s=>{s.esc.elec.lunes='velar';hec(s,'lun_vela');for(const u of s.uds)if(u.p===1)u.hp=Math.min(u.hpMax,u.hp+20);refuerzo(s,1,'ligera',3,36,42);}}]},
 auxilio:{yo:1,bat:1,si:s=>s.esc.yf===0&&s.esc.batalla&&(s.esc.linea<82||cal(s)-s.esc.batalla>75),op:[{h:s=>{au(s,-10);s.esc.tAy=cal(s)+6;s.esc.elec.auxilio='si';hec(s,'aux_pide');}},{h:s=>{au(s,6);li(s,8);s.esc.elec.auxilio='no';hec(s,'aux_no');}}]},
 muertos1:{yo:1,fin:1,si:()=>true,op:[{h:s=>{s.esc.elec.muertos1='dejar';hec(s,'mue_monton');gesto(s,2);}},{h:s=>{s.esc.elec.muertos1='enterrar';hec(s,'mue_entierra');gesto(s,-1);au(s,3);}}]},
 guarnicion:{yo:1,fin:1,si:s=>!!s.esc.tYus,op:[{h:s=>{au(s,-10);hec(s,'gua_si');s.esc.elec.guarnicion='si';}},{h:s=>{au(s,10);hec(s,'gua_no');s.esc.elec.guarnicion='no';}}]},
 // --- Alfonso VI ---
 zaragoza:{yo:0,si:s=>cal(s)>2,op:[{h:s=>{s.esc.elec.zaragoza='ya';hec(s,'zar_ya');refuerzo(s,0,'pesada',5,22,24);refuerzo(s,0,'lancero',6,25,20);}},{h:s=>{s.esc.elec.zaragoza='oro';s.jug[0].res.oro+=450;gesto(s,1);hec(s,'zar_cobra');s.esc.tZar=cal(s)+230;}}]},
 esperar:{yo:0,si:s=>cal(s)>105,op:[{h:s=>{s.esc.elec.esperar='ir';hu(s,0);refuerzo(s,0,'ligera',4,24,24);}},{h:s=>{s.esc.elec.esperar='reserva';s.esc.reserva=1;}}]},
 aldeas:{yo:0,si:s=>cal(s)>200,op:[
  {h:s=>{s.esc.elec.aldeas='tomar';hec(s,'ald_toma');s.jug[0].res.alimento+=260;gesto(s,2);}},{si:s=>s.jug[0].res.oro>=140,h:s=>{s.jug[0].res.oro-=140;s.esc.elec.aldeas='pagar';hec(s,'ald_paga');s.jug[0].res.alimento+=180;gesto(s,-1);}},{h:s=>{s.esc.elec.aldeas='rodear';hec(s,'ald_rodea');hu(s,-4);}}]},
 carta:{yo:0,si:s=>cal(s)>290&&s.esc.yf!==undefined,op:[{h:s=>{s.esc.elec.carta='desafio';hec(s,'car_desafia');V2.fama(s,14);s.esc.moral=(s.esc.moral||0)+8;}},{h:s=>{s.esc.elec.carta='tiempo';hec(s,'car_tiempo');V2.fama(s,-8);s.esc.mas=(s.esc.mas||0)+60;}}]},
 dia:{yo:0,si:s=>cal(s)>385,op:[{h:s=>{s.esc.elec.dia='engaño';hec(s,'dia_engana');V2.fama(s,16);s.esc.sorpresa=1;}},{h:s=>{s.esc.elec.dia='cumplir';hec(s,'dia_cumple');gesto(s,-1);s.esc.mas=(s.esc.mas||0)+100;}}]},
 campamento:{yo:0,si:s=>cal(s)>478,op:[{h:s=>{s.esc.elec.campamento='todos';refuerzo(s,0,'lancero',4,24,24);refuerzo(s,0,'pesada',2,26,24);}},
  {si:s=>s.jug[0].res.madera>=150,h:s=>{s.jug[0].res.madera-=150;s.esc.elec.campamento='guardar';for(const[x,y]of[[21,16],[17,21],[21,9]]){const h=hueco(s,x,y,1);if(h)s.edificio(0,'torre',h.x,h.y,true);}refuerzo(s,0,'lancero',4,18,17);}}]},
 flanco:{yo:0,bat:1,si:s=>s.esc.yf>=2&&cal(s)-s.esc.tFl>12,op:[
  {si:s=>!!s.esc.reserva,h:s=>{s.esc.elec.flanco='reserva';refuerzo(s,0,'pesada',5,12,22);refuerzo(s,0,'lancero',9,10,23);}},
  {h:s=>{s.esc.elec.flanco='volver';const c=s.jug[0].casa,q=tropas(s,0).filter(u=>u.s.clase==='caballeria'&&!u.heroe);s.orden(0,q.map(u=>u.id),{t:'atacarmover',x:c.x+4,y:c.y+4});}},
  {h:s=>{s.esc.elec.flanco='seguir';hec(s,'fla_sigue');hu(s,8);}}]},
 herido:{yo:0,bat:1,si:s=>{const r=vivo(s,s.esc.h0);return !!s.esc.batalla&&!!r&&(r.hp<r.hpMax*.45||s.esc.hueste<38);},op:[
  {h:s=>{s.esc.elec.herido='coria';hec(s,'her_coria');s.esc.huida=cal(s);const r=vivo(s,s.esc.h0);if(r)s.orden(0,[r.id],{t:'mover',x:CORIA.x+4,y:CORIA.y-3});}},
  {h:s=>{s.esc.elec.herido='seguir';hec(s,'her_sigue');hu(s,10);}}]},
 atras:{yo:0,fin:1,si:s=>s.esc.como==='coria',op:[{h:s=>{s.esc.elec.atras='volver';hec(s,'atr_vuelve');}},{h:s=>{s.esc.elec.atras='puertas';hec(s,'atr_cierra');}}]},
 despues:{yo:0,fin:1,si:()=>true,op:[{h:s=>{s.esc.elec.despues='francos';hec(s,'des_francos');}},{h:s=>{s.esc.elec.despues='sevilla';hec(s,'des_sevilla');gesto(s,-1);}},{h:s=>{s.esc.elec.despues='talar';hec(s,'des_tala');gesto(s,2);}}]}
};
V2.batalla(DLG,s=>!!s.esc.batalla);for(const k of['auxilio','flanco'])DLG[k].esp=8;DLG.herido.antes=undefined;
const huye=(s,p)=>p?[60,72]:[8,30];
const gana=(s,m)=>V2.derrota(s,m,1-s.esc.yo,...huye(s,1-s.esc.yo),m==='coria'?4:9);
const remata=s=>{const e=s.esc,m=e.yo?(!e.tYus?'solos':e.auto>=50?'libre':'cara'):e.como;s.acaba(e.yo,m);};
/* ---------- cada segundo ---------- */
function historia(s){const e=s.esc,yo=e.yo,t=cal(s),q=s.jug[1-yo].mult;
 // la fuerza rival se reúne durante los preparativos
 if(!e.batalla&&t<T_B&&t%45===0){e.acum+=yo===1?10*q:0;let n=Math.floor(e.acum);e.acum-=n;const L=['lancero','pesada','ligera','pesada','tirador'];while(n-->0){e.nr=(e.nr||0)+1;refuerzo(s,0,L[e.nr%5],1,19,22);}}
 if(yo===0){
  if(!e.campos[1].length&&t>=215){const c=pon(s,'alcazar',39,48);if(c){e.campos[1].push(c.id);}for(const[x,y]of[[37,46],[40,45],[43,47],[44,50],[36,53]])pon(s,'casa',x,y);refuerzo(s,1,'lancero',Math.round(8*q),37,43);refuerzo(s,1,'tirador',Math.round(5*q),41,43);refuerzo(s,1,'ligera',Math.round(4*q),44,43);const r=refuerzo(s,1,'pesada',1,41,47)[0];if(r){const u=s.ents.get(r);u.heroe='al-Mutamid';u.hp=u.hpMax=340;e.h1=r;}s.ev.push({t:'noticia',p:0,m:'andalusies'});}
  if(e.campos[1].length&&!e.batalla&&t%35===0){const L=['lancero','tirador','pesada','lancero','ligera'];e.acum+=3.6*q;let n=Math.floor(e.acum);e.acum-=n;while(n-->0){e.nr=(e.nr||0)+1;refuerzo(s,1,L[e.nr%5],1,40,43);}}
  if(e.yf===undefined&&t>=275)llegaYusuf(s,1.25);
  if(e.tZar&&t>=e.tZar){e.tZar=0;refuerzo(s,0,'pesada',3,22,24);refuerzo(s,0,'lancero',4,25,20);s.ev.push({t:'noticia',p:0,m:'zaragoza',bien:true});}
 }else if(e.tYus&&t>=e.tYus&&e.yf===undefined)llegaYusuf(s,e.elec.algeciras==='entrega'?1.12:.95);
 // empieza la batalla
 if(!e.batalla){let ya=yo===1&&t>=T_B;if(yo===1&&!ya&&t>60&&V2.asalta(s,s.jug[0].casa)){ya=true;const n=(T_B-t)/45*10*q;for(const[k,f]of[['pesada',.4],['lancero',.3],['ligera',.15],['tirador',.15]])refuerzo(s,0,k,Math.round(n*f),17,20);}if(yo===0&&e.yf!==undefined){const c=s.uds.filter(u=>u.p===0&&u.hp>0&&u.slot!=='aldeano'&&(dist(u.x,u.y,AND.x,AND.y)<15||dist(u.x,u.y,YUS.x,YUS.y)<13)).length;ya=c>=8;if(!ya&&t>=LIMITE+(e.mas||0)){ya=true;e.avanza=1;}}
  if(ya){e.batalla=t;e.base=[0,1].map(p=>Math.max(28,s.uds.filter(u=>u.p===p&&u.hp>0).length));e.perd=s.jug.map(j=>j.est.perdidas);if(e.sorpresa&&!e.avanza)li(s,-14);s.ev.push({t:'noticia',p:yo,m:e.avanza?'avanzan':'batalla',son:'cuerno'});}}
 else{
  for(const p of[0,1]){const n=s.jug[p].est.perdidas-e.perd[p];e.perd[p]+=n;if(n)(e.caen=e.caen||[-99,-99])[p]=s.t;if(n&&!(p===0&&e.huida)){const d=-n*100/(e.base[p]*(p?(yo?1.35:.72):.95)*1.2);p?li(s,d):hu(s,d*(1-(e.moral||0)/100));}
   for(const id of e.campos[p].slice())if(!vivo(s,id)){e.campos[p]=e.campos[p].filter(i=>i!==id);p?li(s,-22):hu(s,-30);s.ev.push({t:'noticia',p:yo,m:p?'cae1':'cae0',bien:p!==yo});}
   if(!(p===0&&e.huida)&&e.campos[p].some(id=>{const c=vivo(s,id);return s.cerca(c.cx,c.cy,8).filter(u=>u.p!==p&&u.slot!=='aldeano').length>=6;}))p?li(s,-.22):hu(s,-.3);
   const h=e['h'+p];if(h&&!vivo(s,h)){e['h'+p]=0;if(p===yo){s.acaba(1-p,p?'muerte':'rey');return;}p?li(s,-15):hu(s,-30);s.ev.push({t:'noticia',p:yo,m:p?'cae_m':'cae_r',bien:true});}}
  {const h=vivo(s,e['h'+yo]);if(h&&h.hp<h.hpMax*.3&&!e.cura){e.cura=1;const c=vivo(s,e.campos[yo][0])||s.jug[yo].casa;s.orden(yo,[h.id],{t:'mover',x:(c.cx||c.x)-(yo?-1:4),y:(c.cy||c.y)+(yo?4:-3)});s.ev.push({t:'noticia',p:yo,m:yo?'her_m':'her_r'});}}
  yusuf(s);
  const dt=t-e.batalla;
  if(yo===1){if(e.linea<=0){s.acaba(0,'desbandada');return;}if((e.hueste<=0||(dt>NOCHE&&e.linea>=e.hueste))){gana(s,'x');return;}else if(dt>NOCHE){s.acaba(0,'noche');return;}}
  else if(e.huida&&e.linea>0){const r=vivo(s,e.h0);if(r&&(dist(r.x,r.y,CORIA.x,CORIA.y)<6.5||t-e.huida>150)){e.salvos=tropas(s,0).length;const ok=e.salvos>=SALVA;if(ok)gana(s,'coria');else s.acaba(1,'coria_solo');return;}}
  else{if(e.linea<=0){gana(s,'romper');return;}if(e.hueste<=0){s.acaba(1,'rota');return;}if(dt>NOCHE){if(e.hueste>e.linea)gana(s,'noche0');else s.acaba(1,'noche1');return;}}
 }
 for(const p of[0,1]){const h=s.jug[p].est;if(!e.batalla&&e['h'+p]&&!vivo(s,e['h'+p])){e['h'+p]=0;if(p===yo){s.acaba(1-p,p?'muerte':'rey');return;}p?li(s,-15):hu(s,-30);s.ev.push({t:'noticia',p:yo,m:p?'cae_m':'cae_r',bien:true});}}
 if(!e.batalla&&e.campos[yo].length&&e.campos[yo].every(i=>!vivo(s,i))){s.acaba(1-yo,yo?'desbandada':'rota');return;}
 if(e.dlg==='herido'&&!e.xher){e.xher=1;const r=vivo(s,e.h0);if(r)r.hp=Math.min(r.hp,r.hpMax*.5);}
}
/* ---------- guion de Yusuf ---------- */
function yusuf(s){const e=s.esc;if(e.yf===undefined)return;const t=cal(s),dt=t-e.batalla,tarde=(e.elec.algeciras==='largas'?35:0)+(e.enfado?15:0),G=g=>s.uds.filter(u=>u.p===1&&u.ali&&u.hp>0&&u.g===g),O=(L,o,enc)=>{if(L.length)s.orden(1,L.map(u=>u.id),o,enc,true);};
 const amen=s.uds.filter(u=>u.p===0&&u.hp>0&&dist(u.x,u.y,YUS.x,YUS.y)<11).length>=5;
 if(e.yf===0&&((e.tAy&&t>=e.tAy)||(e.yo===0&&e.linea<82)||dt>(e.yo?120:45)+tarde||amen)){e.yf=1;e.tY1=t;O(G('a'),{t:'atacarmover',x:amen?YUS.x-3:AND.x+2,y:amen?YUS.y+2:AND.y-6});s.ev.push({t:'noticia',p:e.yo,m:'ayuda',bien:e.yo===1,son:'tambor'});}
 else if(e.yf===1&&t-e.tY1>(e.yo?40:35)){e.yf=2;e.tFl=t;const f=G('f');O(f,{t:'mover',x:58,y:20});O(f,{t:'mover',x:38,y:9},true);O(f,{t:'atacarmover',x:20,y:14},true);s.ev.push({t:'noticia',p:e.yo,m:'flanco',bien:e.yo===1});}
 else if(e.yf===2&&t-e.tFl>75){e.yf=3;O(G('g'),foco(s)||{t:'atacarmover',x:AND.x,y:AND.y-6});hu(s,-5);s.ev.push({t:'noticia',p:e.yo,m:'guardia',bien:e.yo===1,son:'tambor'});}
 if(t%4===0){for(const g of['a','f','g']){if({a:1,f:2,g:3}[g]>e.yf)continue;const L=G(g).filter(u=>!u.o);if(!L.length)continue;const c=g==='f'&&vivo(s,e.campos[0][0]);if(c)O(L,{t:'atacar',id:c.id});else{const f=foco(s,L[0]);if(f)O(L,f);}}}}
// punto donde hay más tropa cristiana (cerca de u, si se indica)
function foco(s,u){const L=tropas(s,0);if(!L.length)return null;let m=null,md=1e9;for(const v of L){const d=u?dist(u.x,u.y,v.x,v.y):-s.cerca(v.x,v.y,6).filter(w=>w.p===0).length;if(d<md){md=d;m=v;}}return{t:'atacarmover',x:m.x,y:m.y};}
const OBJ={0:[
 {t:'Reúne la hueste: tienes un cuarto de hora hasta la batalla',f:s=>tropas(s,0).length>=45||!!s.esc.batalla},
 {t:'Ataca antes de que avancen ellos: los andalusíes están delante, y Yusuf, detrás a la derecha',f:s=>!!s.esc.batalla&&!s.esc.avanza},
 {t:'No pierdas tu campamento: vigila tu flanco derecho',f:s=>s.esc.toma!==undefined&&s.esc.campos[0].length>0},
 {p:1,t:'Rompe la línea andalusí, o salva al rey llevándolo a Coria',f:s=>s.esc.toma!==undefined}],
 1:[
 {t:'Decide si llamas a los almorávides, y a qué precio',f:s=>!!s.esc.elec.llamada},
 {t:'Refuerza tu campamento antes de octubre: lanzas contra sus caballos',f:s=>tropas(s,1).filter(u=>!u.ali).length>=40||!!s.esc.batalla},
 {t:'Aguanta la primera carga de Alfonso',f:s=>!!s.esc.batalla&&cal(s)-s.esc.batalla>120},
 {p:1,t:'Vence a Alfonso, y procura que Sevilla siga siendo tuya',f:s=>s.esc.toma!==undefined}]};
const MES=['noviembre de 1085','diciembre de 1085','enero de 1086','febrero de 1086','marzo de 1086','abril de 1086','mayo de 1086','junio de 1086','julio de 1086','agosto de 1086','septiembre de 1086','octubre de 1086'],HOY='23 de octubre de 1086';
const mmss=t=>RQ.mmss(t);
const LUG={0:'La hueste de Alfonso',1:'Los de Sevilla y sus aliados'};
function causas(s,p){const e=s.esc,o=[];if(e.toma!==undefined)return[['La batalla ha terminado',0]];
 if(p){if(e.yo===1)o.push(e.auto>=65?['Sevilla sigue siendo tuya',1]:e.auto>=50?['Yusuf empieza a mandar en tu casa',0]:['Yusuf manda más que tú en tu casa: aunque ganes, perderás el trono',-1,'que ya no mandas en tu casa']);if(e.yf===0)o.push(['Los almorávides están cerca, en su campamento',1]);if(e.yf>0)o.push(['Los almorávides están luchando',1]);if(e.batalla&&!e.campos[1].length)o.push(['Han perdido el campamento',-2,'el campamento perdido']);}
 else{if(e.yo===0&&s.jug[0].res.alimento<60)o.push(['Casi no hay comida',-1,'el hambre']);if(e.yf>=2)o.push(['Tienen almorávides a la espalda',-2,'los almorávides a la espalda']);if(e.huida)o.push(['El rey se retira hacia Coria',-2,'la retirada del rey']);if(!e.campos[0].length)o.push(['Arden sus tiendas',-3,'las tiendas ardiendo']);if(e.moral)o.push(['Están furiosos con la carta de Yusuf',1]);}
 if(V2.caidos(s,p))o.push([e.batalla?'Están cayendo hombres':'Han perdido gente hace poco',-1,'los que han caído']);if(e.batalla&&p===e.yo)o.push(['Al anochecer gana quien esté más entero',0]);return o;}
const ESC={v2:1,barras:['hueste','linea'],lugar:'Sagrajas',causas,pieBarra:'El primero que llegue a cero huye.',mapa,resuelve:V2.resuelve,DLG,OBJ,sinAlcazar:true,sinRey:s=>!s.esc.h0,
 fecha:s=>{const e=s.esc;if(e.batalla){const d=(cal(s)-e.batalla)/NOCHE;return HOY+(d<.3?', al amanecer':d<.6?', a mediodía':d<.9?', por la tarde':', anochece');}return e.yo?MES[Math.min(11,Math.floor(cal(s)/T_B*12))]:['agosto de 1086','septiembre de 1086','octubre de 1086'][Math.min(2,Math.floor(cal(s)/LIMITE*3))];},
 rotulos:[[15,8,'Real de Alfonso VI'],[41,56.5,'Campamento de las taifas'],[31,33,'Campo de Sagrajas',1],[55,53,'Río Guadiana']],
 fig:{alcazar:'real',casa:'tienda'},
 nombres:{alcazar:{castilla:['Tienda del rey','El centro del campamento de Alfonso VI. Si la pierdes, la hueste se viene abajo.'],andalus:['Tienda de al-Mutamid','El centro del campamento de las taifas. Si la pierdes, la línea se resiente.']},casa:{castilla:['Tienda','Aloja a parte de la hueste.'],andalus:['Tienda','Aloja a parte de la hueste.']}},
 rival:(s,yo,n)=>new IABatalla(s,1-yo,n),
 objetivo:(s,p)=>p===0&&cal(s)>T_B?s.eds.find(e=>e.p===1&&e.slot==='alcazar'&&!e.ali)||s.eds.find(e=>e.p===1&&e.slot==='alcazar'):null,
 aviso0:{0:'Este es tu campamento. Mira los objetivos a la derecha.',1:'Este es tu campamento, junto a Badajoz. Los almorávides solo vendrán si los llamas.'},
 balance:s=>{const e=s.esc,o=[['Fecha',ESC.fecha(s)],['Los tuyos al final',Math.round(e.yo?e.linea:e.hueste)+' de 100'],['Ellos al final',Math.round(e.yo?e.hueste:e.linea)+' de 100']];if(e.yo===1)o.push(['Quién manda en Sevilla',e.auto>=50?'Tú':'Yusuf'],['Los almorávides',e.tYus?(e.elec.algeciras==='entrega'?'Llamados; les diste Algeciras':'Llamados; tomaron Algeciras'):'No los llamaste']);else o.push(['El día de la batalla',e.avanza?'Esperaste, y avanzaron ellos':e.elec.dia==='engaño'?'Prometiste el lunes y atacaste antes':e.elec.dia?'Mantuviste lo acordado':'Atacaste sin acordar fecha']);if(e.salvos!==undefined)o.push(['Soldados que salvaste',e.salvos]);return o;}};
ESC.prepara=(A,t,luego,VELA)=>{for(const[b,k]of[['castilla','real'],['castilla','tienda'],['andalus','real'],['andalus','tienda'],['andalus','yusuf']])for(const f of[1,2])t.push(()=>A.edificio(b,k,f));for(const u of['velado','camello','guardia'])for(const a of['quieto','andar','atacar'])for(let d=0;d<8;d++)for(let f=0;f<VELA[a];f++)luego.push(()=>A.unidad('andalus',u,a,d,f));};
ESC.medidores=V2.medidores(ESC,LUG);ESC.tic=V2.reloj(ESC,{rit:s=>s.esc.batalla?1:RIT,pausa:140,historia,remata});
RQ.ESC.sagrajas=ESC;
/* ================= Mando rival ================= */
class IABatalla{
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.75:nivel==='dificil'?1.22:1;this.r=RQ.rngDe((sim.op.semilla||1)*17+p);this.sig=1;}
 paso(){const s=this.s,p=this.p,e=s.esc;if(s.fin||s.t<this.sig)return;this.sig=s.t+2;const j=this.j,c=j.casa;for(const id of j.pend.slice())s.decidir(p,id,p?'capitulacion':'parias');
  const mis=s.uds.filter(u=>u.p===p&&u.hp>0&&!u.ali),tr=mis.filter(u=>u.slot!=='aldeano');
  for(const u of mis)if(u.slot==='aldeano'&&!u.o){let m=null,md=22;for(const n of s.nodos){const d=dist(n.cx,n.cy,u.x,u.y)+(n.id%7)*.6;if(d<md){md=d;m=n;}}if(m)s.orden(p,[u.id],{t:'recolectar',id:m.id});}
  if(!tr.length)return;const O=(L,o,enc)=>{if(L.length)s.orden(p,L.map(u=>u.id),o,enc);};
  if(!e.batalla){ // vigila su campamento y, si es Alfonso, manda algaras
   const intr=s.uds.filter(u=>u.p!==p&&u.hp>0&&dist(u.x,u.y,c.x,c.y)<(e.campos[p].length?15:0));if(intr.length){O(tr.filter(u=>!u.obj&&!(u.o&&u.o.t==='atacar')),{t:'atacarmover',x:intr[0].x,y:intr[0].y});return;}
   if(p===0){e.alg=e.alg||0;const H=[190,345,450],V=['merida','alburquerque','merida'];if(e.alg<3&&s.t>H[e.alg]){const v=s.villas.find(v=>v.lore.id===V[e.alg]);e.alg++;if(v&&v.p!==p&&v.rendida<0){const g=tr.filter(u=>u.s.clase==='caballeria'&&!u.heroe).slice(0,4+e.alg);for(const u of g)u.g='x';e.tAlg=s.t+80;O(g,{t:'atacarmover',x:v.cx-4,y:v.cy-3});O(g,{t:'atacar',id:v.id},true);}}
    if(e.tAlg&&s.t>e.tAlg){e.tAlg=0;const g=tr.filter(u=>u.g==='x');for(const u of g)u.g='';O(g,{t:'mover',x:c.x+6,y:c.y+6});}}
   const lej=tr.filter(u=>!u.o&&u.g!=='x'&&dist(u.x,u.y,c.x,c.y)>14);if(e.campos[p].length)O(lej,{t:'mover',x:c.x+(p?-3:6),y:c.y+(p?-6:6)});return;}
  if(p===0){const rey=vivo(s,e.h0);
   if(e.vence||(e.hueste<14)||(rey&&rey.hp<rey.hpMax*.28&&e.hueste<45)){if(!e.retira){e.retira=1;O(tr,{t:'mover',x:CORIA.x+4,y:CORIA.y-3});}return;}
   if(!e.orden0){e.orden0=1;let l=0,q=0;for(const u of tr){u.g=u.heroe?'c':u.slot==='ligera'?'v':u.slot==='lancero'?(l++%4===3?'g':l%2?'v':'c'):u.slot==='pesada'?(q++%2?'v':'c'):l%2?'c':'g';}O(tr.filter(u=>u.g==='v'),{t:'atacarmover',x:AND.x-1,y:AND.y-5});}
   if(e.orden0===2&&cal(s)-e.batalla>120){e.orden0=3;const m=this.j.mult*(e.tYus?1:2.4),G=[];for(const[k,n]of[['pesada',12],['lancero',9],['tirador',5]])G.push(...refuerzo(s,0,k,Math.round(n*m),20,24));for(const i of G)s.ents.get(i).g='r';s.orden(0,G,{t:'atacarmover',x:AND.x-3,y:AND.y-4});e.base[0]+=G.length;s.ev.push({t:'noticia',p:e.yo,m:'reserva'});}
   if(e.orden0===1&&cal(s)-e.batalla>45){e.orden0=2;const o=e.yf!==undefined&&this.r()<.6?YUS:AND;O(tr.filter(u=>u.g==='c'),{t:'atacarmover',x:o.x-2,y:o.y-3});}
   const casa=vivo(s,e.campos[0][0]);if(casa&&!e.vuelve&&s.cerca(casa.cx,casa.cy,11).filter(u=>u.p===1).length>=6){e.vuelve=1;O(tr.filter((u,i)=>u.s.clase==='caballeria'&&i%2&&!u.heroe),{t:'atacarmover',x:casa.cx+3,y:casa.cy+3});}
   for(const u of tr)if(!u.o&&u.g!=='g'){const v=s.busca(u,14)||s.eds.filter(q=>q.p===1&&q.slot==='alcazar').sort((a,b)=>dist(a.cx,a.cy,u.x,u.y)-dist(b.cx,b.cy,u.x,u.y))[0];if(v)s.orden(0,[u.id],{t:'atacar',id:v.id});}
   return;}
  // p1: los andalusíes aguantan en su campamento y avanzan cuando Yusuf rodea al enemigo
  const mi=vivo(s,e.campos[1][0]),adel=e.avanza||e.yf>=2||!mi;
  for(const u of tr)if(!u.o){if(u.heroe&&e.linea>25&&dist(u.x,u.y,AND.x,AND.y)<9){const v=s.busca(u,8);if(v)s.orden(1,[u.id],{t:'atacar',id:v.id});continue;}
   const v=s.busca(u,adel?16:12);if(v)s.orden(1,[u.id],{t:'atacar',id:v.id});else if(adel){const c0=vivo(s,e.campos[0][0]),f=e.huida?foco(s,u):c0?{t:'atacarmover',x:c0.cx+4,y:c0.cy+4}:foco(s,u);if(f)s.orden(1,[u.id],f);}
   else{const d=foco(s,u);if(d&&dist(d.x,d.y,AND.x,AND.y)<22||d&&dist(d.x,d.y,YUS.x,YUS.y)<14)s.orden(1,[u.id],d);}}
 }}
IABatalla.prototype.clase='IABatalla';RQ.IABatalla=IABatalla;RQ.V2.sordo(IABatalla);
})();
