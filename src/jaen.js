(function(){
const RQ=globalThis.RQ,V2=RQ.V2,F=RQ.FER,T=RQ.T,{lim,dist,vivo,not,hec,gesto,tropas,refuerzo,paga,op,el,viv}=F,cal=V2.cal;
/* ================= Fernando III, capítulo 3: Jaén, agosto de 1245 - febrero de 1246 =================
 p0 = Fernando III. p1 = Ibn al-Ahmar, que no está dentro: acampa al sur, en el camino de Granada, y mete la comida con mulas (unidad 'acemila' con carga).
 Un cerco de invierno en el que el defensor puede perder la ciudad y ganar un reino. */
const RIT=.5,DUR=660,INV=[230,470],RM=11.2;
const C={x:32,y:42},REAL={x:51,y:18},NAZ={x:66,y:74},CADA=84;
const VILLAS=[{id:'laguardia',x:52,y:60},{id:'martos',x:5,y:56,p:0},{id:'arjona',x:26,y:5,p:0}];
Object.assign(RQ.LUGARES,{laguardia:{id:'laguardia',nombre:'La Guardia',nombreAndalusi:'',nota:'Castillo al sur de Jaén, a mitad de camino del campamento nazarí.'},
 martos:{id:'martos',nombre:'Martos',nombreAndalusi:'Tuss',nota:'Peña fuerte al oeste. La entregó al-Bayyasi y la guarda la orden de Calatrava.'},
 arjona:{id:'arjona',nombre:'Arjona',nombreAndalusi:'Aryuna',nota:'Aquí nació Ibn al-Ahmar. La perdió en 1244, un año antes del cerco.'}});
const NOM={san:{nom:'Freire de Santiago',nota:'Viene con el maestre Pelay Correa.'},con:{nom:'Peón de los concejos',nota:'Sirve por un tiempo fijado en su fuero.'},naz:{nom:'Jinete de Granada',nota:'Lucha por un rey que empezó siendo labrador de Arjona, según cuentan.'},vec:{nom:'Vecino de Jaén',nota:'Defiende el muro de su barrio.'},mula:{nom:'Mula de carga',nota:'Lleva harina y aceite. Métela en Jaén.',carga:1}};
const den=(x,y)=>dist(x+.5,y+.5,C.x,C.y)<RM;
function mapa(s){
 const yo=s.op.yo,N=s.N,ter=s.ter,rnd=s.rng;s.base=[{x:REAL.x,y:REAL.y},{x:C.x,y:C.y}];
 F.esc(s,'jaen',{viveres:yo?84:96,teson:yo?72:84,animo:yo?82:84,vista:[[0,C.x,C.y,15]],muro:[],lento:.65,mulas:[],entradas:0,tMul:40});
 const O=F.obra(s,{veda:(x,y)=>dist(x,y,C.x,C.y)<17||dist(x,y,REAL.x,REAL.y)<8||dist(x,y,NAZ.x,NAZ.y)<8}),{id,ed,camino,grupo,monte,tropa}=O;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=id(x,y);ter[k]=(Math.sin(x*.14+y*.15)+Math.sin(y*.24-x*.09)+rnd()*.5)>.3?T.SECO:T.HIERBA;if(den(x,y))ter[k]=T.TIERRA;}
 O.villas(VILLAS);
 camino([[43,37],[48,28],[REAL.x,REAL.y+4]]);camino([[REAL.x+3,REAL.y-2],[66,8],[80,3]]);camino([[38,53],[45,59],[52,64]]);camino([[57,65],[NAZ.x-3,NAZ.y-2]]);camino([[NAZ.x+3,NAZ.y+3],[80,82]]);camino([[25,32],[24,20],[28,10]]);camino([[21,45],[14,54],[9,57]]);
 O.puerta(1,42,36,'Puerta de Baeza','Mira al campamento del rey.',1.8);O.puerta(1,37,51,'Puerta de Granada','Por aquí entran las mulas, cuando entran.',1.8);O.puerta(1,25,31,'Puerta de Martos','La del oeste.',1.8);
 O.muro(1,den,18,28,46,56,7,C,2.9);s.esc.muro=s.eds.filter(e=>e.s.muro||e.slot==='torre').map(e=>[e.slot,e.x,e.y]);
 // el cerro de Santa Catalina: peñas a la espalda de la ciudad
 for(let i=0;i<150;i++){const g=2.3+rnd()*1.15,r=RM+2.4+rnd()*6.5,x=C.x+Math.cos(g)*r|0,y=C.y+Math.sin(g)*r|0;if(x>0&&y>0&&x<N-1&&y<N-1&&!s.ocup[id(x,y)]&&!s.villas.some(v=>dist(v.cx,v.cy,x,y)<4))s.nodo('risco',x,y);}
 {const a=ed('alcazar',23,45);a.hp=a.hpMax=Math.round(a.hpMax*2.5);}ed('templo',33,37,1,{nom:'Mezquita mayor',nota:'La aljama de Jaén.'});ed('cuartel',34,44);ed('caballeriza',28,48);ed('almacen',30,41);ed('molino',38,41);ed('mercado',27,36);ed('bano',36,34,1,{nom:'Baños',nota:'Los baños árabes de Jaén todavía se conservan.'});
 O.casas(1,[[31,34],[38,47],[24,40],[32,49],[40,44],[37,37],[29,33],[34,31],[27,42],[35,48]],2,'casa',den);for(const[x,y]of[[47,46],[30,58]])ed('huerta',x,y);
 {const c=ed('alcazar',REAL.x-2,REAL.y-3,0);s.esc.campo0=c.id;if(yo)c.hp=c.hpMax=Math.round(c.hpMax*4.6);}ed('cuartel',REAL.x-7,REAL.y-3,0);ed('caballeriza',REAL.x+3,REAL.y+3,0);ed('almacen',REAL.x-5,REAL.y+3,0);ed('molino',REAL.x+3,REAL.y-7,0);
 O.casas(0,[[-3,-6],[0,-6],[-8,1],[6,0],[0,5],[-2,8],[7,-4]].map(([x,y])=>[REAL.x+x,REAL.y+y]));
 {const c=ed('cuartel',NAZ.x-1,NAZ.y-1,1,{nom:'Campamento de Ibn al-Ahmar',nota:'De aquí salen las mulas y los jinetes. Tus soldados del campo se forman aquí.'});c.hp=c.hpMax=1600;s.esc.campo1=c.id;}O.casas(1,[[NAZ.x-5,NAZ.y],[NAZ.x+3,NAZ.y-3],[NAZ.x-3,NAZ.y+4],[NAZ.x+4,NAZ.y+2]]);
 s.jug[0].casa={x:REAL.x,y:REAL.y};s.jug[1].casa={x:C.x,y:C.y};
 grupo('olivo',62,30,10);grupo('oveja',60,12,7);grupo('oro',40,10,6);grupo('piedra',66,20,6);monte(72,16,46,5);monte(38,18,30,4);grupo('olivo',58,46,9);monte(72,44,50,6);grupo('olivo',74,64,8);grupo('oveja',58,78,7);grupo('oro',46,72,5);grupo('piedra',76,74,5);monte(50,80,44,5);monte(30,72,60,7);monte(12,70,50,6);monte(10,36,46,6);grupo('olivo',12,22,9);grupo('oro',16,12,4);monte(76,30,30,4);
 O.siembra(280,(x,y,r)=>x+y>112?(r<.5?'pino':'encina'):r<.82?'olivo':'encina');
 tropa(0,'aldeano',10,REAL.x+4,REAL.y+8);tropa(0,'lancero',yo?16:16,50,26,NOM.con);tropa(0,'tirador',yo?9:10,53,29);tropa(0,'pesada',5,57,25);tropa(0,'ligera',5,59,28);tropa(0,'elite',yo?5:5,47,21,NOM.san);tropa(0,'asedio',2,50,26);
 s.esc.h0=F.jefe(s,0,'pesada','Fernando III',REAL.x+1,REAL.y+5,yo?480:560,'Rey de Castilla y de León. Es la tercera vez que cerca Jaén.');s.esc.hb=F.jefe(s,0,'elite','Pelay Correa',48,23,360,'Maestre de Santiago. Le aconsejó no asaltar: esperar.');
 tropa(1,'aldeano',yo?8:7,31,43);tropa(1,'lancero',yo?12:13,38,43);tropa(1,'tirador',yo?12:12,37,39.5,NOM.vec);tropa(1,'velado',3,32,46.5,NOM.vec);tropa(1,'asedio',1,38.5,38.6,{nom:'Algarrada',nota:'Máquina ligera de la muralla.'});
 s.esc.hd=F.jefe(s,1,'lancero','Úmar ibn Musa',35.5,42.5,320,'Alcaide de Jaén. Lleva veinte años peleando en esta frontera.');
 const campo=yo?{}:{};tropa(1,'ligera',yo?8:8,NAZ.x+1,NAZ.y-6,{...NOM.naz,campo:1});tropa(1,'pesada',4,NAZ.x-4,NAZ.y-4,{...NOM.naz,campo:1});tropa(1,'lancero',5,NAZ.x-6,NAZ.y+3,{campo:1});
 s.esc.h1=F.jefe(s,1,'pesada','Ibn al-Ahmar',NAZ.x-3,NAZ.y-3,yo?520:460,'Muhammad ibn Yúsuf, el de Arjona. Señor de Granada desde hace siete años.');
 recua(s,4);F.res(s,{alimento:360,madera:360,piedra:200,oro:320},{alimento:340,madera:320,piedra:200,oro:320});
 F.ve(s,(p,x,y)=>p?dist(x,y,C.x,C.y)<18||dist(x,y,NAZ.x,NAZ.y)<14||dist(x,y,54,62)<9:dist(x,y,REAL.x,REAL.y)<18||dist(x,y,C.x,C.y)<17||dist(x,y,7,58)<8||dist(x,y,28,7)<8);
}
const tes=(s,d)=>V2.bar(s,0,d),ani=(s,d)=>V2.bar(s,1,d),toma=(s,k,e)=>V2.toma(s,k,e);
function recua(s,n){const L=refuerzo(s,1,'acemila',n,NAZ.x-1,NAZ.y-5,NOM.mula);s.esc.mulas.push(...L);}
/* las mulas que llegan dejan la carga; las que faltan, cayeron */
function mulas(s){const e=s.esc,Q=[];for(const id of e.mulas){const u=vivo(s,id);if(!u){e.cortadas++;continue;}if(dist(u.x,u.y,C.x,C.y)<RM-1.2){V2.marcha(s,[u]);e.recuas++;viv(s,e.yo?4.4:3.3);ani(s,.9);s.ev.push({t:'recua',p:1,ok:true});}else Q.push(id);}
 e.mulas=Q;if(e.cierra&&cal(s)<e.cierra)return;if(cal(s)>=e.tMul){e.tMul=cal(s)+CADA;if(vivo(s,e.campo1)&&Q.length<8){recua(s,4);if(e.yo)not(s,'mulas',true);}}}
const DLG={
 olivos:{yo:0,si:s=>cal(s)>3,op:[op(el('olivos','talar',s=>{hec(s,'o_talar');viv(s,-10);gesto(s,1);})),op(el('olivos','guardar',s=>{hec(s,'o_guardar');gesto(s,-1);s.jug[0].res.alimento+=160;})),op(el('olivos','lejos',s=>{hec(s,'o_lejos');viv(s,-4);F.quita1(s,1,['ligera','lancero'],2);F.oro(s,120);}))]},
 consejo:{yo:0,si:s=>cal(s)>52,op:[op(el('consejo','hambre',s=>{hec(s,'c_hambre');tes(s,5);})),op(el('consejo','asalto',s=>{hec(s,'c_asalto');F.quita(s,0,'lancero',4);F.quita(s,1,'tirador',3);F.quita(s,1,'lancero',2);ani(s,-6);tes(s,-3);})),op(el('consejo','maquinas',s=>{refuerzo(s,0,'asedio',1,49,25);}),paga('madera',180))]},
 siete:{yo:0,hasta:s=>cal(s)>300,si:s=>cal(s)>112,op:[op(el('siete','todos',s=>{hec(s,'s_todos');F.quita(s,0,'ligera',3);F.quita(s,0,'pesada',1);F.quita1(s,1,['ligera'],2);tes(s,2);})),op(el('siete','quietos',s=>{tes(s,-4);s.jug[0].res.alimento=Math.max(0,s.jug[0].res.alimento-70);})),op(el('siete','rodeo',s=>{hec(s,'s_rodeo');F.quita1(s,1,['ligera','lancero'],4);ani(s,-4);tes(s,4);}),paga('alimento',120))]},
 concejos:{yo:0,si:s=>cal(s)>188,op:[op(el('concejos','turnos',s=>{hec(s,'q_turnos');tes(s,10);F.quita(s,0,'lancero',0);V2.marcha(s,s.uds.filter(u=>u.p===0&&u.slot==='lancero'&&u.hp>0&&!u.heroe).slice(0,7));})),op(el('concejos','quedar',s=>{hec(s,'q_quedar');gesto(s,1);tes(s,-6);})),op(el('concejos','pagar',s=>{hec(s,'q_pagar');tes(s,7);}),paga('oro',220))]},
 pastor:{yo:0,si:s=>cal(s)>248,op:[op(el('pastor','pagar',s=>{hec(s,'p_pagar');sinmulas(s);}),paga('oro',120)),op(el('pastor','miedo',s=>{hec(s,'p_miedo');gesto(s,2);sinmulas(s);})),op(el('pastor','soltar',s=>{hec(s,'p_soltar');gesto(s,-1);}))]},
 nieve:{yo:0,si:s=>cal(s)>305,op:[op(el('nieve','casas',s=>{hec(s,'n_casas');tes(s,9);s.esc.abrigo=1;}),paga('madera',220)),op(el('nieve','seguir',s=>{tes(s,-4);})),op(el('nieve','salir',s=>{hec(s,'n_salir');const h=vivo(s,s.esc.h0);if(h)h.hp=Math.max(80,h.hp*.75);tes(s,7);}))]},
 emisario:{yo:0,si:s=>cal(s)>372,op:[op(el('emisario','persona',s=>{hec(s,'em_persona');gesto(s,1);ani(s,-5);})),op(el('emisario','oir',s=>{hec(s,'em_oir');gesto(s,-1);ani(s,-3);})),op(el('emisario','alcaide',s=>{hec(s,'em_alcaide');ani(s,-9);gesto(s,2);}))]},
 habla:{yo:0,rep:1,esp:75,si:s=>cal(s)>270+(s.esc.fama-50)*1.2&&V2.habla(s,s.esc.animo,44),op:[op(el('habla','tregua',s=>{gesto(s,-1);V2.pacta(s,150);})),op(el('habla','seguir',s=>{V2.recados(s,90);})),op(el('habla','nada',s=>{gesto(s,2);s.esc.dura=1;s.esc.tNo=s.t+150;}))]},
 reino:{yo:0,tr:1,esp:35,si:s=>V2.enmercado(s),op:[op(el('reino','vasallo',s=>{hec(s,'r_vasallo');gesto(s,-1);})),op(el('reino','granada',s=>{hec(s,'r_granada');gesto(s,2);tes(s,4);})),op(el('reino','prender',s=>{hec(s,'tregua_rota');gesto(s,3);ani(s,-6);const u=vivo(s,s.esc.h1);if(u)u.hp=Math.max(u.hpMax*.45,u.hp*.6);V2.rompe(s,'rota');}))]},
 pacto:{yo:0,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[op(el('pacto','vasallo',s=>{hec(s,'vasallo');toma(s,'vasallo');})),op(el('pacto','jaen',s=>{hec(s,'solojaen');gesto(s,-1);toma(s,'jaen');})),op(el('pacto','todo',s=>{if(s.esc.animo<=V2.tope(s,17)){hec(s,'medio');F.oro(s,400);V2.fama(s,14);toma(s,'medio');}else{gesto(s,2);s.esc.dura=1;V2.rompe(s,'niega');}}))]},
 mano:{yo:0,fin:1,si:s=>s.esc.como!=='alcazar'&&s.esc.como!=='jaen',op:[op(el('mano','levantar',s=>{hec(s,'m_levantar');gesto(s,-1);})),op(el('mano','todos',s=>{hec(s,'m_todos');gesto(s,1);})),op(el('mano','cenar',s=>{hec(s,'m_cenar');}))]},
 vecinos:{yo:0,fin:1,si:()=>true,op:[op(el('vecinos','salir',s=>{hec(s,'v_salir');})),op(el('vecinos','quedar',s=>{hec(s,'v_quedar');gesto(s,-1);})),op(el('vecinos','noche',s=>{hec(s,'v_noche');gesto(s,2);}))]},
 // --- Ibn al-Ahmar ---
 grano1:{yo:1,si:s=>cal(s)>3,op:[op(el('grano1','meter',s=>{hec(s,'g_meter');viv(s,12);F.quita(s,1,'ligera',1);})),op(el('grano1','gente',s=>{hec(s,'g_gente');viv(s,-9);gesto(s,-1);refuerzo(s,1,'velado',5,33,44,NOM.vec);})),op(el('grano1','quemar',s=>{hec(s,'g_quemar');tes(s,-7);viv(s,-3);gesto(s,1);}))]},
 alcaide1:{yo:1,si:s=>cal(s)>55,op:[op(el('alcaide1','hombres',s=>{hec(s,'al_hombres');mete(s,5);})),op(el('alcaide1','mulas',s=>{hec(s,'al_mulas');recua(s,4);}),paga('oro',160)),op(el('alcaide1','promesa',s=>{hec(s,'al_promesa');ani(s,6);s.esc.tProm=cal(s)+150;}))]},
 cebo1:{yo:1,hasta:s=>cal(s)>300,si:s=>cal(s)>115,op:[op(el('cebo1','cebo',s=>{hec(s,'cebo');F.quita(s,0,'ligera',3);F.quita(s,0,'pesada',1);F.quita1(s,1,['ligera'],1);tes(s,-6);ani(s,4);})),op(el('cebo1','mulas',s=>{hec(s,'cebo_mulas');viv(s,9);})),op(el('cebo1','no',s=>{ani(s,-2);}))]},
 sultan1:{yo:1,si:s=>cal(s)>180,op:[op(el('sultan1','tunez',s=>{hec(s,'su_tunez');F.oro(s,260);})),op(el('sultan1','marruecos',s=>{hec(s,'su_marruecos');refuerzo(s,1,'velado',6,NAZ.x,NAZ.y+4,{nom:'Voluntario del Magreb',campo:1});})),op(el('sultan1','nadie',s=>{hec(s,'su_nadie');ani(s,4);}))]},
 acequia1:{yo:1,si:s=>cal(s)>245,op:[op(el('acequia1','seguir',s=>{hec(s,'ac_seguir');ani(s,-3);s.esc.acequia=1;}),paga('oro',150)),op(el('acequia1','parar',s=>{hec(s,'ac_parar');F.oro(s,180);refuerzo(s,1,'lancero',4,NAZ.x-3,NAZ.y+4,{nom:'Cavador de la acequia',campo:1});})),op(el('acequia1','impuesto',s=>{hec(s,'ac_impuesto');F.oro(s,240);gesto(s,1);ani(s,-5);}))]},
 lena1:{yo:1,si:s=>cal(s)>310,op:[op(el('lena1','vigas',s=>{hec(s,'le_vigas');ani(s,5);const b=s.eds.filter(b=>b.p===1&&b.slot==='casa'&&b.hp>0&&dist(b.cx,b.cy,C.x,C.y)<RM).slice(0,2);for(const x of b)s.mata(x,-1);})),op(el('lena1','olivos',s=>{hec(s,'le_olivos');ani(s,6);F.quita(s,1,'tirador',2);})),op(el('lena1','juntos',s=>{hec(s,'le_juntos');ani(s,3);viv(s,-3);}))]},
 viejo1:{yo:1,si:s=>cal(s)>378,op:[op(el('viejo1','granada',s=>{hec(s,'vi_granada');gesto(s,-2);s.esc.abierto=1;})),op(el('viejo1','jaen',s=>{hec(s,'vi_jaen');gesto(s,2);ani(s,6);})),op(el('viejo1','batalla',s=>{hec(s,'vi_batalla');refuerzo(s,1,'ligera',5,NAZ.x,NAZ.y-7,{...NOM.naz,campo:1});refuerzo(s,1,'pesada',2,NAZ.x-3,NAZ.y-7,{...NOM.naz,campo:1});ani(s,2);}),paga('oro',200))]},
 habla1:{yo:1,rep:1,esp:80,si:s=>cal(s)>230&&V2.habla(s,s.esc.teson,s.esc.abierto?74:62),op:[op(el('habla1','tregua',s=>{gesto(s,-1);V2.pacta(s,150);})),op(el('habla1','seguir',s=>{V2.recados(s,90);})),op(el('habla1','nada',s=>{gesto(s,1);s.esc.tNo=s.t+170;}))]},
 regalo1:{yo:1,tr:1,esp:35,si:s=>V2.enmercado(s),op:[op(el('regalo1','caballo',s=>{hec(s,'re_caballo');F.quita1(s,1,['pesada'],1);s.esc.regalo=1;})),op(el('regalo1','nada',s=>{hec(s,'re_nada');ani(s,2);})),op(el('regalo1','mulas',s=>{hec(s,'re_mulas');viv(s,14);gesto(s,1);s.esc.trampa=1;}))]},
 pacto1:{yo:1,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[op(el('pacto1','vasallo',s=>{if(vale(s)){hec(s,'vasallo');toma(s,'vasallo1');}else{ani(s,-3);V2.rompe(s,'niega');}})),op(el('pacto1','tregua',s=>{if(s.esc.teson<=toleran(s,31)){hec(s,'treguas');toma(s,'treguas1');}else{ani(s,-3);V2.rompe(s,'niega');}})),op(el('pacto1','romper',s=>{ani(s,2);V2.rompe(s,'sigue');}))]},
 mano1:{yo:1,fin:1,si:s=>s.esc.como==='vasallo1',op:[op(el('mano1','besar',s=>{hec(s,'ma_besar');})),op(el('mano1','hombro',s=>{hec(s,'ma_hombro');gesto(s,1);}))]},
 gente1:{yo:1,fin:1,si:s=>s.esc.como==='vasallo1',op:[op(el('gente1','granada',s=>{hec(s,'ge_granada');})),op(el('gente1','elegir',s=>{hec(s,'ge_elegir');}))]},
 sevilla1:{yo:1,fin:1,si:s=>s.esc.como==='vasallo1',op:[op(el('sevilla1','ir',s=>{hec(s,'se_ir');})),op(el('sevilla1','pocos',s=>{hec(s,'se_pocos');})),op(el('sevilla1','fiebre',s=>{hec(s,'se_fiebre');gesto(s,1);}))]},
 libre1:{yo:1,fin:1,si:s=>s.esc.como!=='vasallo1',op:[op(el('libre1','jaen',s=>{hec(s,'lib_a');})),op(el('libre1','granada',s=>{hec(s,'lib_b');})),op(el('libre1','fernando',s=>{hec(s,'lib_c');}))]}
};
const toleran=(s,b)=>b+(s.esc.regalo?5:0)-(s.esc.trampa?5:0)-(s.esc.hechos.tregua_rota?10:0)+Math.max(0,s.esc.fama-60)*.12;
/* el rey solo quiere un vasallo que valga algo: que le quede tropa, y que haya pasado lo peor del invierno o esté cansado */
const fuerte=s=>tropas(s,1).length>=16,vale=s=>fuerte(s)&&(cal(s)>=400||cal(s)>=270&&s.esc.teson<=toleran(s,46));
function sinmulas(s){V2.marcha(s,s.esc.mulas.map(i=>vivo(s,i)).filter(Boolean));s.esc.cortadas+=s.esc.mulas.length;s.esc.mulas=[];s.esc.cierra=cal(s)+120;s.esc.tMul=cal(s)+120;ani(s,-5);}
function mete(s,n){const L=s.uds.filter(u=>u.p===1&&u.campo&&u.hp>0&&u.slot==='lancero').slice(0,n);V2.marcha(s,L);refuerzo(s,1,'lancero',L.length,33,45);ani(s,5);}
function historia(s){const e=s.esc,yo=e.yo,t=cal(s),frio=t>INV[0]&&t<INV[1];
 V2.bajas(s,yo?.46:.32,yo?.32:.5);F.cura(s,yo?NAZ:REAL);F.huye(s,yo?'h0':'h1',yo?REAL:NAZ,yo?['pesada','Fernando III',480,'Rey de Castilla y de León.']:['pesada','Ibn al-Ahmar',460,'Señor de Granada.'],9);
 mulas(s);const hu=s.eds.filter(b=>b.p===1&&b.slot==='huerta'&&b.hp>0).length;viv(s,-((yo?.28:.285)-hu*.013));
 let d=0;if(e.viveres<50)d-=(50-e.viveres)/50*.125;else if(e.viveres>70&&e.animo<84)d+=.018;if(frio)d-=.012;if(s.uds.some(u=>u.p===0&&u.hp>0&&den(u.x-.5,u.y-.5)))d-=.1;if(!vivo(s,e.hd))d-=.015;ani(s,d);
 let k=yo?.036:.034;if(frio)k+=e.abrigo?.003:.017;if(t>560)k+=.03;if(yo===0&&s.jug[0].res.alimento<50)k+=.07;tes(s,-k);
 if(frio&&!e.xf){e.xf=1;not(s,'invierno',null);}F.brecha(s,1);
 const n0=F.villas(s,0).length;if(!e.vl0){e.vl0=1;e.v0=n0;}if(n0<e.v0){tes(s,-6);ani(s,3);}e.v0=n0;const n1=F.villas(s,1).length;if(e.v1===undefined)e.v1=n1;if(n1<e.v1){ani(s,-5);tes(s,4);}e.v1=n1;
 if(e.hd&&!vivo(s,e.hd)){e.hd=0;ani(s,-12);not(s,'cae_umar',yo===0);}if(e.hb&&!vivo(s,e.hb)){e.hb=0;tes(s,-9);not(s,'cae_pelay',yo===1);}
 if(e.tProm&&t>e.tProm){e.tProm=0;if(e.recuas<8){ani(s,-14);not(s,'promesa',false);}else{ani(s,4);not(s,'cumplida',true);}}
 if(!vivo(s,e.campo1)&&!e.xc){e.xc=1;ani(s,-14);not(s,'cae_campo',yo===0);}
 const cast=s.eds.some(b=>b.p===1&&b.slot==='alcazar'&&b.hp>0);
 if(yo===0){if(!vivo(s,e.h0)){s.acaba(1,'rey');return;}if(!cast){not(s,'toma',true,'cuerno');toma(s,'alcazar',4);e.modo='asalto';hec(s,'asalto');V2.fama(s,14);V2.rinde(s,1);V2.pendones(s,1,'castilla');return;}V2.rendidos(s,e.animo);
  if(!vivo(s,e.campo0)){s.acaba(1,'rota');return;}if(V2.parla(s)||e.dlg)return;if(e.teson<=0||t>DUR)s.acaba(1,'levanta');}
 else{if(!vivo(s,e.h1)){s.acaba(0,'sin_rey1');return;}if(!cast){s.acaba(0,'asalto1');return;}if(!vivo(s,e.campo0)){V2.libre(s,'real_caido',80,3);return;}
  if(V2.parla(s)||e.dlg)return;if(e.teson<=0||t>DUR){V2.libre(s,'levanta1',80,3);return;}if(e.animo<=0)s.acaba(0,'puertas');}
}
const remata=s=>{const e=s.esc;s.acaba(e.yo,e.libre||e.modo||e.como);};
const OBJ={0:[{t:'Corta las mulas que vienen de Granada',f:s=>s.esc.cortadas>=8},{t:'Pasa el invierno sin que se te deshaga la hueste',f:s=>cal(s)>470&&s.esc.teson>25||s.esc.toma!==undefined},{t:'Conserva Martos y Arjona',f:s=>cal(s)>300&&F.villas(s,0).length>=2},{p:1,t:'Consigue que te entreguen Jaén, o toma su castillo',f:s=>s.esc.toma!==undefined}],
 1:[{t:'Lleva mulas cargadas hasta dentro de Jaén',f:s=>s.esc.recuas>=8},{t:'Cansa a los que cercan: ataca sus villas, su leña y su campamento',f:s=>s.esc.teson<45},{t:'Conserva 16 soldados: sin ejército no eres nadie en la mesa',f:s=>cal(s)>300&&tropas(s,1).length>=16},{p:1,t:'Salva Jaén, o consigue a cambio algo que valga más',f:s=>s.esc.toma!==undefined}]};
function causas(s,p){const e=s.esc,o=[],t=cal(s),frio=t>INV[0]&&t<INV[1];if(e.toma!==undefined)return[['La guerra ha terminado aquí',0]];if(e.tregua>s.t)o.push(['Hay tregua: nadie pelea',1]);
 if(p){F.pan(s,o);if(!vivo(s,e.campo1))o.push(['Ya no hay campamento que mande mulas',-2,'que nadie mande mulas']);else if(e.cierra>t)o.push(['Les han descubierto el camino de las mulas',-1,'el camino cortado']);else o.push(['De Granada siguen saliendo mulas',1]);if(frio)o.push(['Hace frío y falta leña',-1,'el frío']);if(e.brecha)o.push(['Hay una brecha en la muralla',-1,'la brecha']);if(s.uds.some(u=>u.p===0&&u.hp>0&&den(u.x-.5,u.y-.5)))o.push(['Hay enemigos dentro',-2,'los enemigos que hay dentro']);}
 else{if(frio)o.push(e.abrigo?['Hace frío, pero hay techo',0]:['Llueve, nieva y se duerme en tiendas',-2,'el invierno']);o.push(['Llevan meses lejos de casa',-1,'el tiempo que llevan aquí']);if(e.yo===0&&s.jug[0].res.alimento<50)o.push(['Casi no hay comida en el campamento',-2,'la falta de comida']);if(F.villas(s,0).length<2)o.push(['Han perdido plazas a su espalda',-1,'las plazas perdidas']);if(vivo(s,e.hb))o.push(['El maestre de Santiago pide paciencia',1]);}
 if(V2.caidos(s,p))o.push(['Han perdido gente hace poco',-1,'los muertos de estos días']);return o;}
F.monta('jaen',{barras:['teson','animo'],lugar:'Jaén',mapa,DLG,OBJ,causas,vale,fuerte,toleran,fecha:F.fecha([[0,'agosto',8,31,1245],[65,'septiembre',1,30],[145,'octubre',1,31],[227,'noviembre',1,30],[306,'diciembre',1,31],[388,'enero',1,31,1246],[470,'febrero',1,28,1246],[556,'marzo',1,31,1246],[640,'abril',1,30,1246]],1245),
 rotulos:[[C.x,C.y-3,'YAYYAN',1],[24,43,'Castillo'],[REAL.x,REAL.y-8,'El real'],[NAZ.x,NAZ.y-7,'Campamento nazarí'],[78,81,'Camino de Granada'],[72,5,'Camino de Baeza'],[15,40,'Cerro de Santa Catalina',1]],
 nombres:{alcazar:{castilla:['Real de Fernando III','El campamento. Si cae, se acaba el cerco.'],andalus:['Castillo de Jaén','Sobre la peña, encima de la ciudad. Si cae, cae todo.']},casa:{castilla:['Tienda','Aloja a parte de la hueste.'],andalus:['Casa','Aloja a familias de la ciudad.']}},figp:{castilla:{alcazar:'real',casa:'tienda'}},
 aviso0:{0:'De Granada salen mulas cargadas hacia Jaén. Mientras entren, no habrá hambre.',1:'Tus mulas esperan en el campamento del sur. Llévalas tú a Jaén, con escolta.'},
 alivio:(s,p)=>p===1&&s.esc.viveres<30,perdida:(s,p)=>p===1&&s.esc.viveres<14,
 balance:s=>{const e=s.esc;return[['Fecha',RQ.ESC.jaen.fecha(s)],['Los tuyos al final',Math.round(e.yo?e.animo:e.teson)+' de 100'],['Ellos al final',Math.round(e.yo?e.teson:e.animo)+' de 100'],['Mulas que entraron / perdidas',e.recuas+' / '+e.cortadas],['Pan que quedaba en Jaén',Math.round(e.viveres)+' de 100']];},
 ia:{0:{modo:'cerco',c:REAL,nace:{x:REAL.x-3,y:REAL.y+7},max:46,renta:1.6,desde:85,maquinas:55,asalto:28,tarde:450,tramo:s=>({x:43,y:37}),fuera:b=>1,
   reparte:(s,ia,inf)=>{const A=inf.filter(u=>u.id%5<3),B=inf.filter(u=>u.id%5>=3);F.ronda(s,0,A,53,28,5);const lej=B.filter(u=>u.y<47),dl=lej.filter(u=>!u.o);if(dl.length)s.orden(0,dl.map(u=>u.id),{t:'atacarmover',x:57,y:49},false,true);F.ronda(s,0,B.filter(u=>u.y>=47),45,63,5);},castigo:(s,ia)=>{const q=s.esc.mulas.map(i=>vivo(s,i)).find(Boolean),b=s.eds.find(k=>k.p===1&&k.slot==='huerta'&&k.hp>0&&dist(k.cx,k.cy,C.x,C.y)>15);return q&&dist(q.x,q.y,NAZ.x,NAZ.y)>10?{x:q.x,y:q.y}:ia.r()<.4?b||null:null;}},
  1:{modo:'plaza',c:C,r:RM,nace:{x:34,y:43},max:25,gente:6,desde:80,descanso:120,dentro:(u,m=0)=>dist(u.x,u.y,C.x,C.y)<RM+m,pobre:s=>s.esc.viveres<15,
   antes:(s,ia)=>{const e=s.esc;for(const u of s.uds)if(u.campo)u.fijo=1;const L=e.mulas.map(i=>vivo(s,i)).filter(Boolean),G=s.uds.filter(u=>u.p===1&&u.campo&&u.hp>0&&!u.heroe),h=vivo(s,e.h1);
    // la columna: primero limpia el camino la escolta, luego pasan las mulas
    if(L.length>=3&&G.length>=4&&!ia.meta){ia.meta=s.t;}if(ia.meta){const v=s.t-ia.meta;s.orden(1,G.filter(u=>!u.obj).map(u=>u.id),{t:'atacarmover',x:44,y:59},false,true);if(v>24)for(const u of L)if(!u.o)s.orden(1,[u.id],{t:'mover',x:36,y:47},false,true);if(v>95||!L.length){ia.meta=0;s.orden(1,G.map(u=>u.id),{t:'mover',x:NAZ.x-1,y:NAZ.y-6},false,true);}}
    else if(h&&!h.o&&dist(h.x,h.y,NAZ.x,NAZ.y)>6)s.orden(1,[h.id],{t:'mover',x:NAZ.x-3,y:NAZ.y-4},false,true);if(G.length<11&&vivo(s,e.campo1)){const b=s.ents.get(e.campo1);if(b.cola.length<1&&ia.j.res.alimento>120)s.producir(1,b.id,'lancero');for(const u of s.uds)if(u.p===1&&!u.campo&&!u.heroe&&!u.carga&&u.slot!=='aldeano'&&dist(u.x,u.y,NAZ.x,NAZ.y)<9)u.campo=1;}},
   salida:(s,ia,en)=>{const h=s.eds.find(b=>b.p===1&&b.slot==='huerta'&&s.t-b.golpe<6);return h?{x:h.cx,y:h.cy}:en.find(u=>u.slot==='asedio'&&dist(u.x,u.y,C.x,C.y)<20)||null;}}}
},{rit:RIT,pausa:165,historia,remata,lug:{0:'La hueste del rey',1:'Jaén y los de Granada'},raya:s=>s.esc.yo?[[REAL,11,{x:C.x,y:C.y}]]:[[C,RM+1,{x:49,y:28}]]});
})();
