(function(){
const RQ=globalThis.RQ,V2=RQ.V2,F=RQ.FER,D=RQ.DATA,T=RQ.T,{lim,dist,vivo,not,hec,gesto,tropas,refuerzo,paga,op,el,viv}=F,cal=V2.cal;
/* ================= Fernando III, capítulo 1: Baeza, otoño de 1226 =================
 p0 = Gonzalo Yáñez, maestre de Calatrava, encerrado en el alcázar. p1 = Úmar, gobernador almohade de Jaén, y los vecinos levantados.
 Al revés que en otros cercos, aquí resiste el castellano. Barras: aguante (alcázar) y union (Baeza y Jaén). Lo propio: el agua, que está fuera del muro. */
const C={x:55,y:50},RM=8.6,FU={x:39,y:64},K={x:31,y:36},RIT=.5,FIN=600;
const VILLAS=[{id:'ubeda',x:72,y:30},{id:'begijar',x:9,y:46},{id:'jodar',x:60,y:74}];
Object.assign(RQ.LUGARES,{ubeda:{id:'ubeda',nombre:'Úbeda',nombreAndalusi:'Ubbada',nota:'La vecina de Baeza, a una hora de camino. Seguirá siendo andalusí hasta 1233.'},
 begijar:{id:'begijar',nombre:'Begíjar',nombreAndalusi:'',nota:'Alquería fortificada al oeste de Baeza, camino de Jaén.'},
 jodar:{id:'jodar',nombre:'Jódar',nombreAndalusi:'Shawdar',nota:'Castillo al sur, junto a la sierra. Los castellanos lo tomaron en los años siguientes.'}});
const NOM={fre:{nom:'Freire de Calatrava',nota:'Monje y soldado. Su orden guarda el alcázar por encargo del rey.'},vec:{nom:'Vecino de Baeza',nota:'Tiene la casa a cien pasos de la muralla que quiere tomar.'},jaen:{nom:'Soldado de Jaén',nota:'Vino con el gobernador.'}};
const den=(x,y)=>dist(x+.5,y+.5,C.x,C.y)<RM;
function mapa(s){
 const yo=s.op.yo,N=s.N,ter=s.ter,rnd=s.rng;s.base=[{x:55,y:49},{x:K.x,y:K.y}];
 F.esc(s,'baeza',{viveres:yo?80:78,agua:yo?66:62,aguante:yo?80:84,union:yo?82:78,vista:[[0,K.x,K.y,14],[1,C.x,C.y,13]],muro:[],lento:.65,beben:0});
 const O=F.obra(s,{veda:(x,y)=>dist(x,y,C.x,C.y)<14||dist(x,y,K.x,K.y)<13||dist(x,y,FU.x,FU.y)<4}),{id,ed,camino,grupo,monte,tropa}=O;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=id(x,y);ter[k]=(Math.sin(x*.16+y*.12)+Math.sin(y*.21-x*.1)+rnd()*.5)>.45?T.SECO:T.HIERBA;if(den(x,y)||dist(x,y,K.x,K.y)<12)ter[k]=T.TIERRA;if(dist(x+.5,y+.5,FU.x+1.5,FU.y+1.5)<1.7)ter[k]=T.AGUA;}
 O.villas(VILLAS);
 camino([[K.x+4,K.y+4],[45,45]]);camino([[K.x-3,K.y+1],[20,43],[13,47]]);camino([[K.x+5,K.y-3],[52,28],[72,32]]);camino([[K.x,K.y+6],[33,56],[37,63]]);camino([[41,66],[50,70],[61,75]]);camino([[K.x+2,K.y-8],[36,14],[40,1]]);camino([[56,59],[50,63],[42,64]]);camino([[13,49],[6,62],[1,76]]);
 O.puerta(0,45,45,'Puerta de la ciudad','Da a las calles de Baeza. Hace un mes entraba por aquí el pan.',2.2);O.puerta(0,56,57,'Puerta del campo','Da a la fuente y al barranco.',2.2);
 O.muro(0,den,42,38,68,62,6,C,3.2);s.esc.muro=s.eds.filter(e=>e.s.muro||e.slot==='torre').map(e=>[e.slot,e.x,e.y]);
 {const a=ed('alcazar',54,46,0);a.hp=a.hpMax=Math.round(a.hpMax*2.6);}ed('cuartel',49,48,0);ed('caballeriza',58,50,0);ed('almacen',53,43,0);ed('huerta',51,52,0);ed('bano',58,46,0,{nom:'Aljibe',nota:'Guarda el agua de lluvia. No basta para tanta gente y tantos caballos.'});O.casas(0,[[50,44],[55,54]],2,'casa',den);
 {const c=ed('alcazar',K.x-2,K.y-2,1);s.esc.campo1=c.id;c.hp=c.hpMax=Math.round(c.hpMax*(yo?1.6:3.4));}ed('templo',K.x+4,K.y-3,1,{nom:'Mezquita mayor',nota:'La aljama de Baeza. Hoy es la catedral.'});ed('mercado',K.x-7,K.y,1);ed('cuartel',K.x-3,K.y+5,1);ed('caballeriza',K.x-7,K.y-6,1);ed('almacen',K.x+2,K.y-8,1);ed('molino',K.x+5,K.y+3,1);
 O.casas(1,[[-1,-6],[2,-5],[-4,-6],[-9,4],[-7,8],[1,8],[4,8],[8,-1],[8,2],[-3,-9],[7,-7],[-10,-3],[9,6],[-1,10]].map(([x,y])=>[K.x+x,K.y+y]));O.casas(1,[[42,40],[42,49],[47,37]]);
 for(const[x,y]of[[20,32],[24,48],[36,22]])ed('huerta',x,y,1);
 s.jug[0].casa={x:55,y:50};s.jug[1].casa={x:K.x,y:K.y+3};
 grupo('olivo',50,75,9);grupo('oveja',70,52,6);grupo('oro',74,44,5);grupo('piedra',69,66,6);grupo('olivo',18,24,9);grupo('oveja',16,54,7);grupo('oro',24,64,5);grupo('piedra',12,34,5);monte(76,60,34,5);monte(76,54,24,4);monte(18,18,44,5);monte(46,14,50,6);monte(24,72,44,5);monte(66,14,40,5);grupo('olivo',56,20,8);
 O.siembra(260,(x,y,r)=>r<.72?'olivo':'encina');
 tropa(0,'aldeano',yo?5:7,52,51);tropa(0,'lancero',yo?13:12,48,51);tropa(0,'tirador',yo?12:10,52,41.5);tropa(0,'elite',yo?6:6,60,54,NOM.fre);tropa(0,'pesada',2,59,48.6);
 s.esc.h0=F.jefe(s,0,'elite','Gonzalo Yáñez',56.5,51.5,yo?460:520,'Maestre de Calatrava. El rey le confió este alcázar.');
 tropa(1,'aldeano',10,K.x-2,K.y+3.5);tropa(1,'lancero',yo?13:14,K.x+4,K.y+6,NOM.jaen);tropa(1,'velado',4,K.x-5,K.y+10,NOM.vec);tropa(1,'tirador',yo?9:9,K.x+1,K.y+4,NOM.vec);tropa(1,'ligera',5,K.x-6,K.y-3);tropa(1,'pesada',3,K.x+8,K.y-4);tropa(1,'asedio',yo?1:2,K.x+7,K.y+9.5);
 s.esc.h1=F.jefe(s,1,'pesada','Úmar ibn Isa',K.x+3,K.y+3.5,yo?480:420,'Gobernador de Jaén en nombre del califa almohade.');
 F.res(s,{alimento:240,madera:260,piedra:220,oro:220},{alimento:340,madera:340,piedra:200,oro:280});
 F.ve(s,(p,x,y)=>p?dist(x,y,K.x,K.y)<20||dist(x,y,C.x,C.y)<13||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<7):dist(x,y,C.x,C.y)<18||dist(x,y,K.x,K.y)<15);
}
const agu=(s,d)=>V2.bar(s,0,d),uni=(s,d)=>V2.bar(s,1,d),ag=(s,d)=>{s.esc.agua=lim(s.esc.agua+d,0,100);},calma=(s,n)=>{s.esc.dormido=s.t+n;};
const fin=(s,k,esp)=>V2.toma(s,k,esp);
const DLG={
 // --- el maestre ---
 cabeza:{yo:0,si:s=>cal(s)>2,op:[op(el('cabeza','quedo',s=>{agu(s,3);gesto(s,1);})),op(el('cabeza','equipaje',s=>{hec(s,'equipaje');calma(s,60);uni(s,-3);})),op(el('cabeza','hablar',s=>{hec(s,'vecinos');gesto(s,-2);}))]},
 hijo:{yo:0,si:s=>cal(s)>45,op:[op(el('hijo','toledo',s=>{hec(s,'hijo_salvo');F.quita(s,0,'pesada',1);s.esc.antes=(s.esc.antes||0)+35;})),op(el('hijo','muro',s=>{hec(s,'hijo_muro');gesto(s,2);uni(s,-7);})),op(el('hijo','habla',s=>{hec(s,'hijo_habla');gesto(s,-1);uni(s,-6);}))]},
 pan:{yo:0,si:s=>cal(s)>95,op:[op(el('pan','sigue',s=>{hec(s,'pan_sigue');viv(s,14);s.esc.tPan=cal(s)+130;})),op(el('pan','para',s=>{hec(s,'pan_para');viv(s,3);})),op(el('pan','dentro',s=>{hec(s,'pan_dentro');viv(s,7);ag(s,-4);refuerzo(s,0,'aldeano',3,52,52,{nom:'Familia de la panadera'});}))]},
 casas:{yo:0,si:s=>cal(s)>150,op:[op(el('casas','aviso',s=>{hec(s,'casas_aviso');tira(s);gesto(s,-1);uni(s,3);})),op(el('casas','fuego',s=>{hec(s,'casas_fuego');tira(s);gesto(s,3);})),op(el('casas','dejar',s=>{s.esc.casasPie=1;}))]},
 pozo:{yo:0,hasta:s=>s.esc.agua>62&&cal(s)>330,si:s=>s.esc.agua<44||cal(s)>240,op:[op(el('pozo','cavar',s=>{s.esc.tPozo=cal(s)+45;}),paga('madera',150)),op(el('pozo','caballos',s=>{hec(s,'caballos');const L=s.uds.filter(u=>u.p===0&&u.s.clase==='caballeria'&&!u.heroe&&u.hp>0).slice(0,4);V2.marcha(s,L);s.esc.bebe=.62;agu(s,-4);})),op(el('pozo','nada',s=>{agu(s,-2);}))]},
 traidor:{yo:0,si:s=>cal(s)>290,op:[op(el('traidor','creer',s=>{hec(s,'guia');uni(s,-6);viv(s,12);}),paga('oro',120)),op(el('traidor','atar',s=>{hec(s,'atado');gesto(s,2);})),op(el('traidor','echar',s=>{hec(s,'echado');gesto(s,-1);}))]},
 herradura:{yo:0,si:s=>cal(s)>345&&s.esc.aguante<66||cal(s)>420,op:[op(el('herradura','irse',s=>{hec(s,'huida');fin(s,'marcha',12);})),op(el('herradura','fuegos',s=>{hec(s,'fuegos');uni(s,-7);agu(s,5);})),op(el('herradura','callar',s=>{agu(s,-3);V2.fama(s,-4);}))]},
 humo:{yo:0,si:s=>cal(s)>478,op:[op(el('humo','salir',s=>{hec(s,'salida');agu(s,4);refuerzo(s,0,'pesada',5,41,3,{nom:'Vanguardia de Toledo',nota:'Llega antes que los demás.'},{t:'atacarmover',x:K.x+3,y:K.y-9});})),op(el('humo','aguantar',s=>{agu(s,7);}))]},
 habla:{yo:0,rep:1,esp:70,si:s=>cal(s)>210+(s.esc.fama-50)*1.4&&V2.habla(s,s.esc.union,36),op:[op(el('habla','tregua',s=>{gesto(s,-1);V2.pacta(s,140);ag(s,16);})),op(el('habla','seguir',s=>{V2.recados(s,80);})),op(el('habla','nada',s=>{gesto(s,2);s.esc.dura=1;s.esc.tNo=s.t+150;}))]},
 pacto:{yo:0,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[op(el('pacto','juntos',s=>{hec(s,'juntos');fin(s,'pacto');})),op(el('pacto','vacia',s=>{if(s.esc.union<=V2.tope(s,34)){hec(s,'vaciada');fin(s,'vacia');}else{gesto(s,1);V2.rompe(s,'niega');}})),op(el('pacto','romper',s=>{V2.rompe(s,'rota');uni(s,3);}))]},
 quedan:{yo:0,fin:1,si:s=>s.esc.como!=='marcha',op:[op(el('quedan','casa',s=>{hec(s,'q_casa');gesto(s,-1);})),op(el('quedan','fuera',s=>{hec(s,'q_fuera');gesto(s,2);})),op(el('quedan','panadera',s=>{hec(s,'q_reparto');}))]},
 aljama:{yo:0,fin:1,si:s=>s.esc.como!=='marcha',op:[op(el('aljama','iglesia',s=>{hec(s,'a_iglesia');})),op(el('aljama','dejar',s=>{hec(s,'a_dejar');gesto(s,-1);}))]},
 camino:{yo:0,fin:1,si:s=>s.esc.como==='marcha',op:[op(el('camino','volver',s=>{hec(s,'c_volver');s.esc.como='vuelve';})),op(el('camino','seguir',s=>{hec(s,'c_seguir');}))]},
 // --- el gobernador ---
 mando1:{yo:1,si:s=>cal(s)>2,op:[op(el('mando1','tu',s=>{hec(s,'m_solo');refuerzo(s,1,'lancero',4,K.x,K.y+8,NOM.jaen);uni(s,-4);})),op(el('mando1','ellos',s=>{hec(s,'m_ellos');refuerzo(s,1,'velado',4,K.x,K.y+8,NOM.vec);})),op(el('mando1','ambos',s=>{hec(s,'m_ambos');uni(s,5);calma1(s,30);}))]},
 lista1:{yo:1,si:s=>cal(s)>50,op:[op(el('lista1','castigo',s=>{hec(s,'l_castigo');gesto(s,2);F.oro(s,220);F.quita(s,1,'tirador',2);})),op(el('lista1','quemar',s=>{hec(s,'l_quemar');gesto(s,-2);uni(s,3);})),op(el('lista1','usar',s=>{hec(s,'l_usar');s.esc.amigos=1;}))]},
 agua1:{yo:1,si:s=>cal(s)>105,op:[op(el('agua1','guardia',s=>{refuerzo(s,1,'lancero',5,35,66,NOM.jaen);uni(s,-2);})),op(el('agua1','cal',s=>{hec(s,'cal');gesto(s,2);ag(s,-24);uni(s,-3);})),op(el('agua1','noche',s=>{hec(s,'sed');gesto(s,-2);ag(s,9);s.esc.sed=1;}))]},
 pan1:{yo:1,si:s=>cal(s)>165,op:[op(el('pan1','soltar',s=>{hec(s,'p_soltar');gesto(s,-1);viv(s,5);})),op(el('pan1','plaza',s=>{hec(s,'p_plaza');gesto(s,2);viv(s,-7);})),op(el('pan1','carta',s=>{hec(s,'p_carta');agu(s,-6);}))]},
 escalas1:{yo:1,si:s=>cal(s)>220,op:[op(el('escalas1','noche',s=>{hec(s,'escalas');F.quita(s,1,'velado',3);F.quita(s,1,'lancero',2);F.quita(s,0,'lancero',4);agu(s,-9);F.abate(s,0,44,46,1);})),op(el('escalas1','maquina',s=>{refuerzo(s,1,'asedio',1,K.x+8,K.y+8);uni(s,-2);}),paga('madera',180)),op(el('escalas1','esperar',s=>{uni(s,2);}))]},
 jaen1:{yo:1,si:s=>cal(s)>300,op:[op(el('jaen1','mandar',s=>{hec(s,'j_mandar');F.quita1(s,1,['ligera','lancero'],5);uni(s,6);})),op(el('jaen1','callar',s=>{hec(s,'j_callar');s.esc.tJaen=cal(s)+80;}))]},
 habla1:{yo:1,rep:1,esp:75,si:s=>cal(s)>190&&V2.habla(s,s.esc.aguante,62),op:[op(el('habla1','tregua',s=>{gesto(s,-1);V2.pacta(s,140);ag(s,14);})),op(el('habla1','seguir',s=>{V2.recados(s,80);})),op(el('habla1','nada',s=>{gesto(s,2);s.esc.dura=1;s.esc.tNo=s.t+150;}))]},
 pacto1:{yo:1,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[op(el('pacto1','armas',s=>{if(s.esc.aguante<=V2.tope(s,s.esc.sed?52:46)){hec(s,'armas');gesto(s,-1);fin(s,'salida1');}else{uni(s,-3);V2.rompe(s,'niega');}})),op(el('pacto1','manos',s=>{if(s.esc.aguante<=V2.tope(s,24)){hec(s,'manos');gesto(s,1);fin(s,'salida1');}else{agu(s,4);uni(s,-3);s.esc.dura=1;V2.rompe(s,'niega');}})),op(el('pacto1','romper',s=>{V2.rompe(s,'rota');}))]},
 aviso1:{yo:1,esp:40,si:s=>cal(s)>470&&s.esc.union>8,op:[op(el('aviso1','irse',s=>{hec(s,'irse');gesto(s,-1);fin(s,'vacia1');})),op(el('aviso1','asalto',s=>{hec(s,'ultimo');gesto(s,1);refuerzo(s,1,'velado',8,K.x+2,K.y+7,NOM.vec);})),op(el('aviso1','callar',s=>{hec(s,'a_callar');s.esc.tVoz=cal(s)+50;}))]},
 puertas1:{yo:1,fin:1,si:s=>s.esc.como==='vacia1',op:[op(el('puertas1','jaen',s=>{hec(s,'g_jaen');})),op(el('puertas1','granada',s=>{hec(s,'g_granada');})),op(el('puertas1','cada',s=>{hec(s,'g_cada');}))]},
 llave1:{yo:1,fin:1,si:s=>s.esc.como==='vacia1',op:[op(el('llave1','llevar',s=>{hec(s,'ll_llevar');})),op(el('llave1','dejar',s=>{hec(s,'ll_dejar');}))]},
 libre1:{yo:1,fin:1,si:s=>s.esc.como!=='vacia1',op:[op(el('libre1','muro',s=>{hec(s,'lib_a');})),op(el('libre1','rey',s=>{hec(s,'lib_b');gesto(s,-1);})),op(el('libre1','fiesta',s=>{hec(s,'lib_c');}))]}
};
const calma1=(s,n)=>{s.esc.dormido=s.t+n;};
function tira(s){for(const b of s.eds.filter(b=>b.p===1&&b.slot==='casa'&&b.hp>0&&dist(b.cx,b.cy,C.x,C.y)<15))s.mata(b,-1);}
function historia(s){const e=s.esc,yo=e.yo,t=cal(s);
 V2.bajas(s,yo?.46:.6,yo?.46:.36);F.cura(s,yo?K:C);F.huye(s,yo?'h0':'h1',yo?C:K,yo?['elite','Gonzalo Yáñez',460,'Maestre de Calatrava.']:['pesada','Úmar ibn Isa',420,'Gobernador de Jaén.'],9);
 // agua: la fuente está al pie del muro, y es de quien la pisa
 const a0=F.hay(s,0,FU.x,FU.y,5),a1=F.hay(s,1,FU.x,FU.y,6);ag(s,-(yo?.175:.17)*(e.bebe||1));if(a0>=3&&a1<a0){ag(s,.85);if(!(e.xb>t)){e.xb=t+60;e.beben++;not(s,'beben',yo===0);}}
 viv(s,-.125);if(t%10===0&&e.viveres<62&&s.jug[0].res.alimento>130){s.jug[0].res.alimento-=32;viv(s,2.2);}
 let d=-.03;if(e.agua<=0)d-=.24;else if(e.agua<28)d-=.08;else d+=.012;if(e.viveres<=0)d-=.16;else if(e.viveres<24)d-=.06;const dentro=s.uds.some(u=>u.p===1&&u.hp>0&&den(u.x-.5,u.y-.5));if(dentro)d-=.12;agu(s,d);
 uni(s,-(yo?.036:.052)-(t>430?.02:0));if(e.casasPie&&yo===0&&t%4===0&&F.hay(s,1,44,45,6)>2)agu(s,-.1);
 const nv=F.villas(s,1).length;if(!e.vil0){e.vil0=1;e.vil=nv;}if(nv<e.vil){uni(s,-6);agu(s,5);}e.vil=nv;
 F.brecha(s,0);
 if(e.tPan&&t>e.tPan){e.tPan=0;agu(s,-7);not(s,'panadera',false);}if(e.tPozo&&t>e.tPozo){e.tPozo=0;ag(s,38);not(s,'pozo',true);}if(e.tJaen&&t>e.tJaen){e.tJaen=0;uni(s,-8);not(s,'jaen',false);}if(e.tVoz&&t>e.tVoz){e.tVoz=0;uni(s,-13);not(s,'voz',false);}
 if(e.agua<=0&&!e.seco){e.seco=1;not(s,'seco',yo===1,'alarma');}
 // finales
 const al=s.eds.some(b=>b.p===0&&b.slot==='alcazar'&&b.hp>0),FI=FIN-(e.antes||0);
 if(yo===0){if(!vivo(s,e.h0)){s.acaba(1,'maestre');return;}if(!al){s.acaba(1,'cae');return;}if(!vivo(s,e.campo1)){V2.derrota(s,'gobierno',1,3,60,10);return;}
  if(V2.parla(s)||e.dlg)return;if(e.aguante<=0){s.acaba(1,'abren');return;}if(e.union<=0){V2.derrota(s,'deshecha',1,3,60,10);return;}
  if(t>=FI){llega(s);V2.derrota(s,'socorro',1,3,60,12);}}
 else{if(!vivo(s,e.h1)&&!e.xh1){e.xh1=1;uni(s,-26);not(s,'cae_jefe',false);}if(!al){V2.toma(s,'alcazar',6);e.modo='asalto1';V2.fama(s,14);V2.rinde(s,0);V2.pendones(s,0,'andalus');return;}if(!vivo(s,e.campo1)){s.acaba(0,'casa1');return;}
  if(V2.parla(s)||e.dlg)return;if(e.aguante<=0){V2.toma(s,'abren1',10);return;}if(e.union<=0){s.acaba(0,'roto1');return;}if(t>=FIN){s.acaba(0,'tarde1');}}
}
function llega(s){refuerzo(s,0,'pesada',9,40,3,{nom:'Caballero de Toledo'},{t:'atacarmover',x:K.x+2,y:K.y-8});refuerzo(s,0,'lancero',10,44,2,{nom:'Peón de Toledo'},{t:'atacarmover',x:K.x+4,y:K.y-8});}
const remata=s=>{const e=s.esc;s.acaba(e.como==='marcha'?1:e.yo,e.modo||e.como);};
const OBJ={0:[{t:'Baja a la fuente con cuatro soldados y no dejes que os quiten el agua',f:s=>s.esc.beben>=2},{t:'Conserva las dos puertas y el muro',f:s=>cal(s)>300&&!s.esc.brecha},{t:'Desanímalos: ataca su plaza, sus villas o sus máquinas',f:s=>s.esc.union<45},{p:1,t:'Resiste hasta finales de noviembre, o haz que se vayan',f:s=>s.esc.toma!==undefined&&s.esc.como!=='marcha'}],
 1:[{t:'Pon guardia en la fuente para que no beban',f:s=>s.esc.agua<25},{t:'Abre una brecha en el alcázar',f:s=>!!s.esc.brecha},{t:'Mantén unidos a los de Baeza y a los de Jaén',f:s=>cal(s)>300&&s.esc.union>40},{p:1,t:'Haz que dejen el alcázar antes del 30 de noviembre, o salva a tu gente',f:s=>s.esc.toma!==undefined}]};
function causas(s,p){const e=s.esc,o=[],t=cal(s);if(e.toma!==undefined)return[['La guerra ha terminado aquí',0]];if(e.tregua>s.t)o.push(['Hay tregua: nadie pelea',1]);
 if(!p){o.push(e.agua>50?['El aljibe tiene agua',1]:e.agua>25?['El agua baja',-1,'el agua']:e.agua>0?['Beben un cuenco al día',-2,'la sed']:['No queda agua',-3,'la sed']);F.pan(s,o);if(e.brecha)o.push(['Hay una brecha en el muro',-1,'la brecha']);if(s.uds.some(u=>u.p===1&&u.hp>0&&den(u.x-.5,u.y-.5)))o.push(['Hay enemigos dentro del alcázar',-2,'los enemigos que hay dentro']);if(t>470)o.push(['El rey no puede tardar',1]);}
 else{o.push(['Los de Jaén quieren volver a casa y los de Baeza, acabar',-1,'el tiempo que llevan aquí']);if(e.amigos)o.push(['Los amigos de al-Bayyasi no se fían',-1]);if(F.villas(s,1).length<3)o.push(['Han perdido alguna villa',-1,'las villas perdidas']);if(t>430)o.push(['Se habla de un ejército que baja de Toledo',-1,'el miedo al ejército de Toledo']);if(e.agua<25)o.push(['Saben que dentro hay sed',1]);}
 if(V2.caidos(s,p))o.push(['Han perdido gente hace poco',-1,'los muertos de estos días']);return o;}
F.monta('baeza',{barras:['aguante','union'],lugar:'Baeza',mapa,DLG,OBJ,causas,fecha:F.fecha([[0,'septiembre',10,30],[130,'octubre',1,31],[340,'noviembre',1,30]],1226),
 rotulos:[[55,47,'EL ALCÁZAR',1],[K.x,K.y-10,'BAYYASA',1],[FU.x+1,FU.y+4,'La fuente'],[40,5,'Camino de Toledo'],[5,70,'Camino de Jaén'],[K.x+6,K.y-5,'Mezquita mayor']],
 nombres:{alcazar:{castilla:['Alcázar de Baeza','Lo entregó al-Bayyasi como prenda. Si cae, cae todo.'],andalus:['Casa del gobernador','Aquí manda Úmar, y aquí se reúne la ciudad.']},casa:{castilla:['Aposento','Duermen los freires y sus peones.'],andalus:['Casa','Vive una familia de Baeza.']}},
 aviso0:{0:'El agua está fuera, en la fuente. Con cuatro soldados allí, el aljibe se llena.',1:'Beben de la fuente que hay al pie del muro. Quien la guarde manda.'},
 alivio:(s,p)=>p===0&&(s.esc.agua<25||s.esc.viveres<25),perdida:(s,p)=>p===0&&s.esc.agua<8,
 balance:s=>{const e=s.esc;return[['Fecha',RQ.ESC.baeza.fecha(s)],['Los tuyos al final',Math.round(e.yo?e.union:e.aguante)+' de 100'],['Ellos al final',Math.round(e.yo?e.aguante:e.union)+' de 100'],['Agua en el aljibe',Math.round(e.agua)+' de 100'],['Bajadas a la fuente',e.beben],['Muro del alcázar',e.brecha?'Con brecha':'Entero']];},
 ia:{0:{modo:'plaza',c:C,r:RM,nace:{x:53,y:50},gente:5,max:27,desde:60,descanso:70,dentro:(u,m=0)=>dist(u.x,u.y,C.x,C.y)<RM+m,pobre:s=>s.esc.viveres<20,salida:(s,ia,en)=>s.esc.agua<58?{x:FU.x+2,y:FU.y-1}:en.find(u=>u.slot==='asedio'&&dist(u.x,u.y,C.x,C.y)<18)||null},
  1:{modo:'cerco',c:{x:K.x+3,y:K.y+4},nace:{x:K.x+2,y:K.y+7},max:50,renta:1.7,castigo:()=>null,desde:70,maquinas:40,asalto:20,tarde:430,tramo:s=>({x:46.8,y:46}),guardia:s=>s.esc.agua>10&&cal(s)%60<30?{x:36,y:67}:{x:38,y:40}}}
},{rit:RIT,pausa:165,historia,remata,lug:{0:'Los del alcázar',1:'Baeza y Jaén'},raya:s=>s.esc.yo?[[C,RM+1,{x:K.x+6,y:K.y+5}]]:[[K,11,{x:55,y:51}]]});
})();
