(function(){
const RQ=globalThis.RQ,V2=RQ.V2,F=RQ.FER,T=RQ.T,{lim,dist,vivo,not,hec,gesto,tropas,refuerzo,paga,op,el,viv}=F,cal=V2.cal;
/* ================= Fernando III, capítulo 2: Córdoba, invierno y primavera de 1236 =================
 p0 = los fronteros que han tomado la Ajarquía y, cuando llega, Fernando III. p1 = Abu l-Hasan, que manda en la Medina.
 Una ciudad partida por una muralla. Fuera hay un tercero, Ibn Hud, con su ejército en Écija: esc.hud (0-100) son las ganas que tiene de venir. */
const RIT=.5,DUR=640,LLEGA=105,HUD=330;
const U=(x,y)=>x-y,W=(x,y)=>x+y,P=(u,c)=>({x:(c+u)/2,y:(c-u)/2});
const MED={u0:-45,u1:-7,c0:62,c1:97},AXA={u0:-5,u1:29,c0:64,c1:97},CM=P(-26,80),CA=P(12,80),REAL=P(-6,122),ECIJA=P(-20,146);
const enM=(x,y)=>{const u=U(x,y),c=W(x,y);return u>=MED.u0&&u<=MED.u1&&c>=MED.c0&&c<=MED.c1;},enA=(x,y)=>{const u=U(x,y),c=W(x,y);return u>=AXA.u0&&u<=AXA.u1&&c>=AXA.c0&&c<=AXA.c1;};
const rio=u=>107+1.6*Math.sin(u*.08)+.8*Math.sin(u*.21);
const VILLAS=[{id:'almodovar',x:9,y:73},{id:'ecija',x:62,y:78,hp:1500},{id:'obejo',x:5,y:26}];
Object.assign(RQ.LUGARES,{almodovar:{id:'almodovar',nombre:'Almodóvar',nombreAndalusi:'al-Mudawwar',nota:'Castillo sobre el río, aguas abajo. Aquí mataron a al-Bayyasi diez años antes.'},
 ecija:{id:'ecija',nombre:'Écija',nombreAndalusi:'Istiyya',nota:'Ibn Hud acampó aquí con su ejército, a un día de Córdoba, y no pasó de ahí.'},
 obejo:{id:'obejo',nombre:'Obejo',nombreAndalusi:'Ubal',nota:'Castillo de la sierra, al norte de Córdoba.'}});
const NOM={alm:{nom:'Almogávar',nota:'Hombre de frontera. Muchos hablan árabe.'},vec:{nom:'Vecino de Córdoba',nota:'Defiende su calle.'},hud:{nom:'Soldado de Ibn Hud',nota:'Viene de Écija.',soc:1},jaen:{nom:'Jinete de Ibn al-Ahmar',nota:'Lucha por el señor de Jaén, que hoy es aliado del rey.'}};
function mapa(s){
 const yo=s.op.yo,N=s.N,ter=s.ter,rnd=s.rng;s.base=[{x:CA.x,y:CA.y},{x:CM.x,y:CM.y}];
 F.esc(s,'cordoba',{viveres:yo?84:98,teson:yo?70:80,animo:yo?80:82,hud:45,vista:[[0,CM.x,CM.y,16],[1,CA.x,CA.y,15]],muro:[],lento:.65});
 const O=F.obra(s,{veda:(x,y)=>{const u=U(x,y),c=W(x,y);return u>-52&&u<36&&c>56&&c<116||dist(x,y,REAL.x,REAL.y)<8;}}),{id,ed,camino,grupo,monte,tropa}=O;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=id(x,y),c=W(x,y),u=U(x,y);ter[k]=(Math.sin(x*.15+y*.14)+Math.sin(y*.22-x*.1)+rnd()*.5)>(c<50?.9:.35)?T.SECO:T.HIERBA;if(enM(x,y)||enA(x,y))ter[k]=T.TIERRA;if(Math.abs(c-rio(u))<=3)ter[k]=T.AGUA;}
 for(const w of[34,-58])for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.abs(U(x,y)-w)<=2.5&&Math.abs(W(x,y)-rio(U(x,y)))<=3.6)ter[id(x,y)]=T.VADO;
 O.villas(VILLAS);
 {const a=P(-25,99),b=P(-25,115);camino([[a.x,a.y],[b.x,b.y]],T.PUENTE);const q=P(-22,138);camino([[b.x,b.y],[q.x,q.y]]);const r=P(34,107),z=P(34,84);camino([[z.x,z.y],[r.x,r.y],[REAL.x+3,REAL.y-2]]);camino([[b.x,b.y],[REAL.x-3,REAL.y]]);}
 camino([[17,63],[12,72]]);{const a=P(-20,60);camino([[a.x,a.y],[14,33],[8,28]]);}{const a=P(33,80);camino([[a.x,a.y],[64,14],[74,3]]);}
 const pq=(p,u,c,n,t,f)=>{const q=P(u,c);return O.puerta(p,q.x|0,q.y|0,n,t,f);};
 pq(1,-6,80,'Puerta de la Medina','Separa la Ajarquía de la Medina. Todo el cerco pasa por aquí.',2);pq(1,-25,98,'Puerta del Puente','Da al puente grande y al camino de Écija.',1.8);pq(1,-46,82,'Puerta de Sevilla','La del oeste, por donde llega la comida de Almodóvar.',1.6);
 pq(0,30,80,'Puerta del este','Por aquí entran los que vienen de Andújar.',1.6);
 O.muro(1,enM,2,20,60,76,7,CM,2.6);O.muro(0,(x,y)=>enA(x,y)&&U(x,y)>-4,20,8,70,56,7,CA,2);
 s.esc.muro=s.eds.filter(e=>e.p===1&&(e.s.muro||e.slot==='torre')).map(e=>[e.slot,e.x,e.y]);
 const E=(slot,p,u,c,x2)=>{const q=P(u,c);return O.cabe(q.x|0,q.y|0,RQ.edi(p?'andalus':'castilla',slot).w)?ed(slot,q.x|0,q.y|0,p,x2):null;};
 {const a=E('alcazar',1,-37,90);a.hp=a.hpMax=Math.round(a.hpMax*2.3);}E('templo',1,-26,90,{nom:'Mezquita aljama',nota:'La gran mezquita de los califas. Hoy es la catedral de Córdoba.'});E('cuartel',1,-18,72);E('caballeriza',1,-36,72);E('mercado',1,-17,86);E('almacen',1,-28,78);E('molino',1,-40,80);E('bano',1,-26,68);
 O.casas(1,[[-12,76],[-12,90],[-22,80],[-33,84],[-20,94],[-31,68],[-42,74],[-14,68],[-24,74],[-41,86],[-34,94],[-10,84]].map(([u,c])=>{const q=P(u,c);return[q.x|0,q.y|0];}));
 for(const[u,c]of[[-30,54],[-54,80],[-12,54]]){const q=P(u,c);ed('huerta',q.x|0,q.y|0,1);}
 {const c=E('alcazar',0,18,78);s.esc.campo0=c.id;c.hp=c.hpMax=Math.round(c.hpMax*(yo?2.6:1.5));}E('cuartel',0,8,70);E('almacen',0,20,90);E('caballeriza',0,24,70);
 O.casas(0,[[4,86],[12,90],[2,74],[10,82],[26,86],[16,68]].map(([u,c])=>{const q=P(u,c);return[q.x|0,q.y|0];}));{const q=P(6,92);O.casas(0,[[q.x|0,q.y|0]],3,'huerta');}
 s.jug[0].casa={x:CA.x,y:CA.y};s.jug[1].casa={x:CM.x,y:CM.y};
 const G=(t,u,c,n)=>{const q=P(u,c);grupo(t,q.x,q.y,n);},B=(u,c,n,r)=>{const q=P(u,c);monte(q.x,q.y,n,r);};
 G('olivo',40,72,9);G('oveja',44,92,7);G('oro',52,60,5);G('piedra',36,54,6);G('olivo',-60,96,8);G('oveja',-58,64,7);G('oro',-44,48,5);G('piedra',-66,82,5);B(44,48,44,5);B(58,78,36,5);B(20,34,60,7);B(-20,30,60,7);B(-60,48,46,6);B(30,130,40,5);G('olivo',16,132,10);G('oveja',6,142,6);G('piedra',36,120,5);G('oro',-44,126,5);B(-46,138,40,5);
 O.siembra(230,(x,y,r)=>W(x,y)<54?(r<.6?'encina':'pino'):r<.8?'olivo':'encina');
 const at=(p,k,n,u,c,x2)=>{const q=P(u,c);tropa(p,k,n,q.x,q.y,x2);};
 at(0,'aldeano',yo?8:7,14,84);at(0,'lancero',yo?14:12,4,78,NOM.alm);at(0,'tirador',yo?10:9,6,84,NOM.alm);at(0,'ligera',3,20,84);at(0,'pesada',2,22,76);
 {const q=P(8,78);s.esc.h0=F.jefe(s,0,'lancero','Domingo Muñoz',q.x,q.y,340,'Adalid de la frontera. Uno de los que idearon el golpe.');}
 at(1,'aldeano',yo?9:8,-28,82);at(1,'lancero',yo?14:15,-14,80);at(1,'tirador',yo?11:11,-11,86,NOM.vec);at(1,'velado',4,-20,84,NOM.vec);at(1,'ligera',5,-34,78);at(1,'pesada',yo?4:3,-22,76);at(1,'asedio',1,-15,74,{nom:'Algarrada',nota:'Máquina ligera. Tira por encima de la muralla.'});
 {const q=P(-20,80);s.esc.h1=F.jefe(s,1,'pesada','Abu l-Hasan',q.x,q.y,yo?460:420,'El que manda en Córdoba. Entregará las llaves el 29 de junio.');}
 F.res(s,{alimento:260,madera:280,piedra:160,oro:240},{alimento:340,madera:300,piedra:220,oro:300});
 F.ve(s,(p,x,y)=>p?enM(x,y)||enA(x,y)||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<8)||dist(x,y,CM.x,CM.y)<20:enA(x,y)||enM(x,y)||dist(x,y,CA.x,CA.y)<20);
}
const tes=(s,d)=>V2.bar(s,0,d),ani=(s,d)=>V2.bar(s,1,d),hud=(s,d)=>{s.esc.hud=lim(s.esc.hud+d,0,100);},toma=(s,k,e)=>V2.toma(s,k,e);
/* llega el rey: deja de ser un golpe de mano y empieza un cerco */
function rey(s,n){const e=s.esc;if(e.rey)return;e.rey=cal(s)||1;const q=P(24,110),d={t:'mover',x:REAL.x,y:REAL.y};e.hb=e.h0;const l=s.libreCerca(REAL.x+2|0,REAL.y-2|0);e.h0=F.jefe(s,0,'pesada','Fernando III',l.x+.5,l.y+.5,e.yo?460:540,'Rey de Castilla y de León. Ha cruzado media península en invierno.');if(!e.yo){const u=vivo(s,e.h0);u.act='def';}
 for(const[x,y]of[[-3,-2],[0,-4],[4,-1],[-4,3],[1,3],[5,4]])if(s.libreCerca(REAL.x+x|0,REAL.y+y|0,1))try{const X=REAL.x+x|0,Y=REAL.y+y|0;let ok=1;for(let b=0;b<2;b++)for(let a=0;a<2;a++)if(s.ocup[(Y+b)*s.N+X+a]||s.ter[(Y+b)*s.N+X+a]>=T.AGUA)ok=0;if(ok)s.edificio(0,'casa',X,Y,true);}catch(_){}
 refuerzo(s,0,'pesada',n,q.x,q.y,{nom:'Caballero del rey'},d);refuerzo(s,0,'lancero',n+3,q.x+2,q.y-1,{nom:'Peón de los concejos'},d);refuerzo(s,0,'tirador',n-1,q.x+1,q.y-2,0,d);tes(s,9);ani(s,-6);not(s,'rey',e.yo===0,'cuerno');}
/* Ibn Hud se decide */
function decide(s){const e=s.esc;e.xhud=1;if(e.hud>=58){hec(s,'hud_viene');const q=ECIJA,d=e.yo?{t:'atacarmover',x:REAL.x,y:REAL.y}:{t:'atacarmover',x:REAL.x,y:REAL.y};refuerzo(s,1,'lancero',9,q.x,q.y-3,NOM.hud,d);refuerzo(s,1,'ligera',6,q.x+2,q.y-4,NOM.hud,d);refuerzo(s,1,'pesada',4,q.x-2,q.y-4,NOM.hud,d);refuerzo(s,1,'tirador',6,q.x,q.y-5,NOM.hud,d);ani(s,12);tes(s,-6);not(s,'hud_viene',e.yo===1,'cuerno');}
 else{hec(s,'hud_no');ani(s,-13);tes(s,6);not(s,'hud_no',e.yo===0);}}
const DLG={
 torre:{yo:0,si:s=>cal(s)>1,op:[op(el('torre','arabe',s=>{hec(s,'t_arabe');refuerzo(s,0,'lancero',4,P(22,80).x,P(22,80).y,NOM.alm);})),op(el('torre','cuerno',s=>{hec(s,'t_cuerno');ani(s,-7);F.quita(s,0,'lancero',2);})),op(el('torre','esperar',s=>{F.quita(s,1,'lancero',2);tes(s,-2);}))]},
 vecinos:{yo:0,si:s=>cal(s)>22,esp:60,op:[op(el('vecinos','pasar',s=>{hec(s,'v_pasar');gesto(s,-2);viv(s,-13);})),op(el('vecinos','guardar',s=>{hec(s,'v_guardar');gesto(s,1);s.esc.rehenes=1;})),op(el('vecinos','saqueo',s=>{hec(s,'v_saqueo');gesto(s,3);F.oro(s,260);}))]},
 benavente:{yo:0,si:s=>cal(s)>60,esp:70,op:[op(el('benavente','ya',s=>{hec(s,'b_ya');s.esc.tRey=cal(s)+32;s.esc.nRey=5;})),op(el('benavente','hueste',s=>{hec(s,'b_hueste');s.esc.tRey=cal(s)+110;s.esc.nRey=9;tes(s,-6);})),op(el('benavente','alvar',s=>{hec(s,'b_alvar');s.esc.tRey=cal(s)+75;s.esc.nRey=6;const q=P(26,80);refuerzo(s,0,'pesada',4,q.x,q.y,{nom:'Caballero de Álvar Pérez'});}))]},
 embajada:{yo:0,si:s=>!!s.esc.rey&&cal(s)>s.esc.rey+30,op:[op(el('embajada','yono',s=>{hec(s,'e_yono');hud(s,-4);})),op(el('embajada','pagar',s=>{hec(s,'e_oro');hud(s,-16);gesto(s,-1);}),paga('oro',180)),op(el('embajada','guerra',s=>{hec(s,'e_guerra');hud(s,16);tes(s,6);gesto(s,1);}))]},
 lluvia:{yo:0,si:s=>!!s.esc.rey&&cal(s)>s.esc.rey+75,op:[op(el('lluvia','puente',s=>{hec(s,'puente');s.esc.puente=1;tes(s,-6);viv(s,-7);})),op(el('lluvia','alto',s=>{tes(s,4);s.esc.alto=1;}))]},
 lorenzo:{yo:0,hasta:s=>!!s.esc.xhud,si:s=>cal(s)>232,op:[op(el('lorenzo','perdon',s=>{hec(s,'l_perdon');hud(s,-30);gesto(s,-1);})),op(el('lorenzo','preso',s=>{hec(s,'l_preso');hud(s,12);gesto(s,2);tes(s,3);})),op(el('lorenzo','oro',s=>{hec(s,'l_oro');hud(s,-18);viv(s,-4);}),paga('oro',150))]},
 ahmar:{yo:0,si:s=>!!s.esc.xhud&&cal(s)>360,op:[op(el('ahmar','si',s=>{hec(s,'a_si');ani(s,-8);refuerzo(s,0,'guzz',5,REAL.x+4,REAL.y-4,NOM.jaen);})),op(el('ahmar','caro',s=>{hec(s,'a_caro');ani(s,-5);F.oro(s,260);gesto(s,1);})),op(el('ahmar','no',s=>{hec(s,'a_no');tes(s,3);}))]},
 habla:{yo:0,rep:1,esp:75,si:s=>!!s.esc.rey&&cal(s)>280+(s.esc.fama-50)*1.3&&V2.habla(s,s.esc.animo,42),op:[op(el('habla','tregua',s=>{gesto(s,-1);V2.pacta(s,150);})),op(el('habla','seguir',s=>{V2.recados(s,90);tes(s,1);})),op(el('habla','nada',s=>{gesto(s,2);s.esc.dura=1;s.esc.tNo=s.t+150;}))]},
 amenaza:{yo:0,tr:1,esp:35,si:s=>V2.enmercado(s),op:[op(el('amenaza','ceder',s=>{hec(s,'am_ceder');gesto(s,-1);ani(s,2);})),op(el('amenaza','responder',s=>{hec(s,'am_dura');gesto(s,2);ani(s,-3);})),op(el('amenaza','entrar',s=>{hec(s,'tregua_rota');gesto(s,3);F.abate(s,1,P(-6,80).x+1,P(-6,80).y+1,2);V2.rompe(s,'rota');}))]},
 pacto:{yo:0,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[op(el('pacto','muebles',s=>{hec(s,'muebles');toma(s,'pacto');})),op(el('pacto','quedarse',s=>{hec(s,'quedarse');gesto(s,-2);toma(s,'queda');})),op(el('pacto','fuerza',s=>{if(s.esc.animo<=V2.tope(s,15)){hec(s,'nada');V2.fama(s,14);F.oro(s,300);toma(s,'pacto');}else{gesto(s,2);s.esc.dura=1;V2.rompe(s,'niega');}}))]},
 campanas:{yo:0,fin:1,si:()=>true,op:[op(el('campanas','hombros',s=>{hec(s,'c_hombros');gesto(s,2);})),op(el('campanas','carros',s=>{hec(s,'c_carros');})),op(el('campanas','quedan',s=>{hec(s,'c_quedan');}))]},
 vacia:{yo:0,fin:1,si:s=>s.esc.modo!=='queda'&&s.esc.como!=='queda',op:[op(el('vacia','poblar',s=>{hec(s,'p_poblar');})),op(el('vacia','volver',s=>{hec(s,'p_volver');gesto(s,-2);})),op(el('vacia','nobles',s=>{hec(s,'p_nobles');}))]},
 aljama:{yo:0,fin:1,si:s=>s.esc.como==='queda',op:[op(el('aljama','cumplir',s=>{hec(s,'j_cumplir');gesto(s,-1);})),op(el('aljama','catedral',s=>{hec(s,'j_catedral');gesto(s,3);}))]},
 // --- Abu l-Hasan ---
 gritos1:{yo:1,si:s=>cal(s)>1,op:[op(el('gritos1','cerrar',s=>{hec(s,'g_cerrar');gesto(s,1);ani(s,-3);})),op(el('gritos1','abrir',s=>{hec(s,'g_abrir');gesto(s,-1);ani(s,5);viv(s,-12);refuerzo(s,1,'velado',5,CM.x,CM.y,NOM.vec);})),op(el('gritos1','salir',s=>{hec(s,'g_salir');F.quita(s,0,'lancero',4);F.quita(s,1,'lancero',4);tes(s,-6);}))]},
 culpa1:{yo:1,si:s=>cal(s)>50,op:[op(el('culpa1','colgar',s=>{hec(s,'cu_colgar');gesto(s,2);ani(s,3);})),op(el('culpa1','juzgar',s=>{hec(s,'cu_juzgar');gesto(s,-1);})),op(el('culpa1','callar',s=>{ani(s,-4);}))]},
 carta1:{yo:1,si:s=>cal(s)>95,op:[op(el('carta1','rogar',s=>{hec(s,'ca_rogar');hud(s,8);})),op(el('carta1','oro',s=>{hec(s,'ca_oro');hud(s,20);}),paga('oro',200)),op(el('carta1','exigir',s=>{hec(s,'ca_exigir');hud(s,-6);ani(s,7);}))]},
 pan1:{yo:1,si:s=>cal(s)>150,op:[op(el('pan1','tasar',s=>{hec(s,'pa_tasar');viv(s,6);ani(s,2);})),op(el('pan1','registrar',s=>{hec(s,'pa_registrar');viv(s,15);gesto(s,1);ani(s,-6);})),op(el('pan1','libre',s=>{hec(s,'pa_libre');F.oro(s,200);ani(s,-4);}))]},
 molinos1:{yo:1,si:s=>cal(s)>205,op:[op(el('molinos1','moler',s=>{hec(s,'mo_moler');viv(s,12);F.quita(s,1,'lancero',2);F.quita(s,1,'tirador',1);})),op(el('molinos1','quemar',s=>{hec(s,'mo_quemar');tes(s,-7);viv(s,-3);})),op(el('molinos1','dejar',s=>{ani(s,-2);}))]},
 espia1:{yo:1,hasta:s=>!!s.esc.xhud,si:s=>cal(s)>262,op:[op(el('espia1','verdad',s=>{hec(s,'es_verdad');hud(s,22);F.quita1(s,1,['ligera'],2);})),op(el('espia1','fuegos',s=>{hec(s,'es_fuegos');hud(s,12);viv(s,-3);ani(s,3);})),op(el('espia1','nada',s=>{ani(s,1);}))]},
 ahmar1:{yo:1,si:s=>!!s.esc.xhud&&cal(s)>365,op:[op(el('ahmar1','jurar',s=>{hec(s,'ah_jurar');viv(s,12);refuerzo(s,1,'ligera',4,CM.x,CM.y,{nom:'Jinete de Jaén'});ani(s,-3);})),op(el('ahmar1','negar',s=>{hec(s,'ah_negar');ani(s,5);})),op(el('ahmar1','preso',s=>{hec(s,'ah_preso');gesto(s,2);viv(s,3);}))]},
 habla1:{yo:1,rep:1,esp:80,si:s=>!!s.esc.rey&&cal(s)>255&&V2.habla(s,s.esc.teson,62),op:[op(el('habla1','tregua',s=>{gesto(s,-1);V2.pacta(s,150);})),op(el('habla1','seguir',s=>{V2.recados(s,90);})),op(el('habla1','nada',s=>{gesto(s,1);s.esc.tNo=s.t+170;}))]},
 amenaza1:{yo:1,tr:1,esp:35,si:s=>V2.enmercado(s)&&!s.esc.hechos.am_si,op:[op(el('amenaza1','decirlo',s=>{hec(s,'am_si');gesto(s,2);})),op(el('amenaza1','callar',s=>{hec(s,'am_no');gesto(s,-1);})),op(el('amenaza1','salida',s=>{hec(s,'tregua_rota');gesto(s,3);F.quita(s,0,'tirador',3);F.quita(s,0,'lancero',3);tes(s,-6);V2.rompe(s,'rota');}))]},
 pacto1:{yo:1,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[op(el('pacto1','quedarse',s=>{if(s.esc.teson<=toleran(s,34)){hec(s,'quedarse');toma(s,'queda1');}else{ani(s,-3);V2.rompe(s,'niega');}})),op(el('pacto1','muebles',s=>{if(s.esc.teson<=toleran(s,58)||honra(s)){hec(s,'muebles');toma(s,'sale1');}else{ani(s,-3);V2.rompe(s,'niega');}})),op(el('pacto1','romper',s=>{ani(s,2);V2.rompe(s,'sigue');}))]},
 llaves1:{yo:1,fin:1,si:s=>s.esc.como==='sale1',op:[op(el('llaves1','mano',s=>{hec(s,'k_mano');})),op(el('llaves1','suelo',s=>{hec(s,'k_suelo');gesto(s,1);})),op(el('llaves1','pedir',s=>{hec(s,'k_pedir');gesto(s,-1);}))]},
 donde1:{yo:1,fin:1,si:s=>s.esc.como==='sale1',op:[op(el('donde1','granada',s=>{hec(s,'d_granada');})),op(el('donde1','sevilla',s=>{hec(s,'d_sevilla');})),op(el('donde1','cerca',s=>{hec(s,'d_cerca');}))]},
 vivir1:{yo:1,fin:1,si:s=>s.esc.como==='queda1',op:[op(el('vivir1','aljama',s=>{hec(s,'vi_aljama');})),op(el('vivir1','fuero',s=>{hec(s,'vi_fuero');}))]},
 libre1:{yo:1,fin:1,si:s=>!['sale1','queda1'].includes(s.esc.como),op:[op(el('libre1','muro',s=>{hec(s,'lib_a');})),op(el('libre1','hud',s=>{hec(s,'lib_b');})),op(el('libre1','solos',s=>{hec(s,'lib_c');}))]}
};
const toleran=(s,b)=>b+(s.esc.hechos.am_si?9:0)-(s.esc.hechos.tregua_rota?10:0)+Math.max(0,s.esc.fama-60)*.12,honra=s=>cal(s)>=430&&tropas(s,1).length>=16;
function historia(s){const e=s.esc,yo=e.yo,t=cal(s);
 if(!e.rey&&(yo?t>=LLEGA:e.tRey&&t>=e.tRey))rey(s,yo?6:e.nRey);if(!e.xhud&&t>=HUD)decide(s);
 V2.bajas(s,yo?.42:.42,yo?.36:.34);F.cura(s,yo?CM:e.rey?REAL:CA);F.huye(s,yo?'h0':'h1',yo?(e.rey?REAL:CA):CM,yo?['pesada',e.rey?'Fernando III':'Domingo Muñoz',460,'']:['pesada','Abu l-Hasan',420,''],8);
 const al=x=>dist(x.x,x.y,P(-26,93).x,P(-26,93).y)<3||enM(x.x|0,x.y|0);
 F.recuas(s,1,{cada:yo?100:104,vale:6,llega:al,meta:u=>{const v=u.y>58&&u.x>40?P(-26,95):u.y>58?P(-42,82):P(-26,60);return{x:v.x,y:v.y};}});
 const hu=s.eds.filter(b=>b.p===1&&b.slot==='huerta'&&b.hp>0).length;viv(s,-((e.rey?(yo?.29:.265):.17)+(e.puente?.05:0)-hu*.013));
 let d=0;if(e.viveres<50)d-=(50-e.viveres)/50*.12;else if(e.viveres>70&&e.animo<84)d+=.015;if(s.uds.some(u=>u.p===0&&u.hp>0&&!u.paz&&enM(u.x|0,u.y|0)))d-=.09;ani(s,d-(e.rey?.012:0));
 let k=e.rey?.038:.055;if(t>470)k+=.02;if(e.alto)k-=.004;if(yo===0&&s.jug[0].res.alimento<40)k+=.06;tes(s,-k);
 F.brecha(s,1);
 for(const u of s.uds)if(u.soc&&u.hp>0&&!u.o){const v=s.uds.filter(v=>v.p===0&&v.hp>0).sort((a,c)=>dist(a.x,a.y,u.x,u.y)-dist(c.x,c.y,u.x,u.y))[0];if(v)s.orden(1,[u.id],{t:'atacarmover',x:v.x,y:v.y},false,true);}
 const cast=s.eds.some(b=>b.p===1&&b.slot==='alcazar'&&b.hp>0),axa=vivo(s,e.campo0);
 if(yo===0){if(!vivo(s,e.h0)){if(e.rey){s.acaba(1,'rey');return;}if(!e.xd){e.xd=1;tes(s,-14);not(s,'cae_adalid',false);}}
  if(!cast){not(s,'toma',true,'cuerno');toma(s,'alcazar',4);e.modo='asalto';hec(s,'asalto');V2.fama(s,14);V2.rinde(s,1);V2.pendones(s,1,'castilla');return;}V2.rendidos(s,e.animo);
  if(!axa){s.acaba(1,'ajarquia');return;}if(V2.parla(s)||e.dlg)return;if(e.teson<=0||t>DUR)s.acaba(1,'levanta');}
 else{if(!vivo(s,e.h1)&&!e.xh1){e.xh1=1;ani(s,-24);not(s,'cae_jefe',false);}if(!cast){s.acaba(0,'asalto1');return;}
  if(!axa){V2.libre(s,'echados1',72,6);return;}if(V2.parla(s)||e.dlg)return;if(e.teson<=0||t>DUR){V2.libre(s,'levanta1',72,6);return;}if(e.animo<=0)s.acaba(0,'puertas');}
}
const remata=s=>{const e=s.esc;s.acaba(e.yo,e.libre||e.modo||e.como);};
const OBJ={0:[{t:'Aguanta en la Ajarquía hasta que llegue el rey',f:s=>!!s.esc.rey},{t:'Corta la comida que entra en la Medina',f:s=>s.esc.viveres<45},{t:'Haz que Ibn Hud no salga de Écija',f:s=>!!s.esc.hechos.hud_no},{p:1,t:'Consigue que la Medina se entregue, o toma su alcázar',f:s=>s.esc.toma!==undefined}],
 1:[{t:'Guarda la Puerta de la Medina: es lo único que os separa',f:s=>cal(s)>300&&!s.esc.brecha},{t:'Que lleguen las recuas de Almodóvar, Obejo y Écija',f:s=>s.esc.recuas>=6},{t:'Convence a Ibn Hud de que venga',f:s=>!!s.esc.hechos.hud_viene},{p:1,t:'Echa a los cristianos, aguanta o consigue un buen pacto',f:s=>s.esc.toma!==undefined}]};
function causas(s,p){const e=s.esc,o=[],t=cal(s);if(e.toma!==undefined)return[['La guerra ha terminado aquí',0]];if(e.tregua>s.t)o.push(['Hay tregua: nadie pelea',1]);
 if(p){F.pan(s,o);const n=F.villas(s,1).length;o.push(n>1?['Les llegan recuas de '+n+' villas',1]:n?['Solo les llegan recuas de una villa',0]:['No les llega ninguna recua',-1,'el aislamiento']);if(!e.xhud)o.push(['Esperan a Ibn Hud',1]);else if(e.hechos.hud_no)o.push(['Ibn Hud se ha marchado',-1,'que Ibn Hud se haya ido']);if(e.brecha)o.push(['Hay una brecha en la muralla',-1,'la brecha']);if(e.rey)o.push(['El rey en persona está ahí fuera',-1]);if(s.uds.some(u=>u.p===0&&u.hp>0&&enM(u.x|0,u.y|0)))o.push(['Hay enemigos dentro de la Medina',-2,'los enemigos que hay dentro']);}
 else{o.push(e.rey?['El rey está con ellos',1]:['Son pocos, y están solos dentro de una ciudad enorme',-2,'lo pocos que son']);if(e.puente)o.push(['Acampan en el barro, junto al puente',-1,'el barro']);if(!e.xhud)o.push(['Temen a Ibn Hud',-1,'el miedo a Ibn Hud']);if(e.yo===0&&s.jug[0].res.alimento<40)o.push(['Casi no hay comida en el campamento',-2,'la falta de comida']);if(t>470)o.push(['El plazo de los concejos se acaba',-1,'el tiempo que llevan aquí']);}
 if(V2.caidos(s,p))o.push(['Han perdido gente hace poco',-1,'los muertos de estos días']);return o;}
F.monta('cordoba',{barras:['teson','animo'],lugar:'Córdoba',mapa,DLG,OBJ,causas,honra,toleran,fecha:F.fecha([[0,'diciembre',24,31,1235],[16,'enero',1,31],[75,'febrero',1,29],[150,'marzo',1,31],[235,'abril',1,30],[330,'mayo',1,31],[430,'junio',1,29],[540,'julio',1,31]],1236),
 rotulos:[[P(-26,64).x,P(-26,64).y,'LA MEDINA',1],[P(12,67).x,P(12,67).y,'LA AJARQUÍA',1],[P(-29,94).x,P(-29,94).y,'Mezquita aljama'],[P(4,107).x,P(4,107).y,'Guadalquivir',1],[P(-20,108).x,P(-20,108).y,'El puente'],[REAL.x,REAL.y+6,'El real'],[P(33,107).x,P(33,107).y,'Vado'],[14,20,'La sierra',1]],
 nombres:{alcazar:{castilla:['Casas de la Ajarquía','Lo primero que tomaron. Si caen, se acabó.'],andalus:['Alcázar de Córdoba','El palacio de los califas. Si cae, cae la ciudad.']},casa:{castilla:['Casa ocupada','La gente que vivía aquí ha huido.'],andalus:['Casa','Vive una familia de la Medina.']}},
 aviso0:{0:'Sois muy pocos y tenéis media ciudad. No la perdáis.',1:'Han entrado en la Ajarquía. Entre ellos y tú solo queda una puerta.'},
 alivio:(s,p)=>p===1&&s.esc.viveres<30,perdida:(s,p)=>p===1&&s.esc.viveres<14,
 cuenta:s=>!s.esc.xhud&&cal(s)>200?'Ibn Hud decide en '+RQ.mmss((HUD-cal(s))/RIT):'',
 balance:s=>{const e=s.esc;return[['Fecha',RQ.ESC.cordoba.fecha(s)],['Los tuyos al final',Math.round(e.yo?e.animo:e.teson)+' de 100'],['Ellos al final',Math.round(e.yo?e.teson:e.animo)+' de 100'],['Ibn Hud',!e.xhud?'No llegó a decidirse':e.hechos.hud_viene?'Salió de Écija. En 1236 no lo hizo':'No se movió de Écija, como en 1236'],['Recuas que llegaron / cortadas',e.recuas+' / '+e.cortadas]];},
 ia:{0:{modo:'cerco',get c(){return P(14,80);},nace:P(16,84),max:46,renta:1.3,desde:125,maquinas:60,asalto:21,tarde:430,tramo:s=>({x:P(-6,80).x+.8,y:P(-6,80).y+.4}),reparte:(s,ia,inf)=>{const A=inf.filter(u=>!s.esc.rey||u.id%3===0),B=inf.filter(u=>s.esc.rey&&u.id%3),a=P(11,83),b=P(-13,122);F.ronda(s,0,A,a.x,a.y,5);F.ronda(s,0,B,b.x,b.y,5);},fuera:b=>!enM(b.x+1,b.y+1)},
  1:{modo:'plaza',c:CM,r:13,nace:P(-18,80),max:34,gente:6,desde:20,dentro:(u,m=0)=>{const a=U(u.x,u.y),c=W(u.x,u.y);return a>=MED.u0-m&&a<=MED.u1+1+m&&c>=MED.c0-m&&c<=MED.c1+1+m;},pobre:s=>s.esc.viveres<15,salida:(s,ia,en)=>{const h=s.eds.find(b=>b.p===1&&b.slot==='huerta'&&s.t-b.golpe<6);if(h)return{x:h.cx,y:h.cy};if(!s.esc.rey||ia.r()<.4){const q=P(3,81);return q;}return en.find(u=>u.slot==='asedio'&&dist(u.x,u.y,CM.x,CM.y)<26)||null;}}}
},{rit:RIT,pausa:165,historia,remata,lug:{0:'Los que han entrado',1:'Los de la Medina'},raya:s=>s.esc.yo?[[REAL,9,P(-25,100)],[CA,10,P(-12,80)]]:[[CM,12,P(6,80)]]});
})();
