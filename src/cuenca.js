(function(){
const RQ=globalThis.RQ,V2=RQ.V2,cal=V2.cal,hec=V2.hec,gesto=V2.gesto,D=RQ.DATA,T=RQ.T;
/* ================= Capítulo 3: Cuenca, 1177 =================
 p0 = Alfonso VIII, p1 = el alcaide Abu Bakr. Asedio de nueve meses (2 minutos por mes).
 Medidores: viveres y animo (ciudad), teson (hueste sitiadora). Los aragoneses (u.ali) van y vienen por su cuenta.
 Si Castilla entra, el capítulo sigue: hay que redactar el fuero. */
const MES=120,MIN=60,SAL=MES*6.87,OTO=MES*10,RIT=.62;
const R={x0:29,y0:21,x1:42,y1:49},PLAZA={x:35.5,y:36},REAL={x:9,y:31},ARA={x:56,y:9};
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const VILLAS=[{id:'huete',x:4,y:50,p:0,estilo:0},{id:'ucles',x:7,y:63,p:0,estilo:1},{id:'alarcon',x:58,y:63,p:1,estilo:2},{id:'moya',x:65,y:38,p:1,estilo:2}];
Object.assign(RQ.LUGARES,{huete:{id:'huete',nombre:'Huete',nombreAndalusi:'Wabḏa',nota:'Villa castellana al oeste de Cuenca. En 1172 resistió al propio califa almohade.'},
 ucles:{id:'ucles',nombre:'Uclés',nombreAndalusi:'Uqlīš',nota:'Desde 1174 es la casa principal de la Orden de Santiago en Castilla.'},
 alarcon:{id:'alarcon',nombre:'Alarcón',nombreAndalusi:'',nota:'Fortaleza musulmana sobre el Júcar. Cayó unos años después que Cuenca.'},
 moya:{id:'moya',nombre:'Moya',nombreAndalusi:'',nota:'Plaza musulmana al este. En 1176, sus hombres atacaron tierras de Huete y Uclés junto con los de Cuenca y Alarcón.'}});
function mapa(s){
 const N=s.N,ter=s.ter,rnd=s.rng,id=(x,y)=>y*N+x,M=N-1,yo=s.op.yo;s.base=[{x:9,y:31},{x:35,y:36}];
 s.esc={id:'cuenca',yo,viveres:100,animo:90,teson:90,vista:[[0,34,29,12],[0,34,42,12],[0,44,35,7]],vistos:[],elec:{},tDlg:0,...structuredClone(V2.ini),recuas:0,cortadas:0,muro:[],fuero:{},perd:[0,0],vil:0};
 // ríos: el Júcar por el oeste, el Huécar por el este y la albuera donde se juntan
 const ju=y=>y<18?26.5+(18-y)*.55+1.2*Math.sin(y*.5):y<57?26.5:26.5-(y-57)*.95,hu=x=>27+1.6*Math.sin(x*.25);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=id(x,y);ter[k]=(Math.sin(x*.2+y*.11)+Math.sin(y*.24-x*.1)+rnd()*.5)>.1?T.SECO:T.HIERBA;
  if(Math.abs(x+.5-ju(y))<=2){ter[k]=T.AGUA;if(y===46||y===47)ter[k]=T.PUENTE;if(Math.abs(y-8)<=1||Math.abs(y-65)<=1)ter[k]=T.VADO;}
  if((x>=48&&Math.abs(y+.5-hu(x))<=1.1)||(x>=47&&x<=48&&y>=27&&y<=54)){ter[k]=T.AGUA;if(x>=48&&Math.abs(x-60)<=1)ter[k]=T.VADO;if(x<=48&&(y===45||y===46))ter[k]=T.PUENTE;}
  if(((x-37)/10.5)**2+((y-53.5)/2.7)**2<=1)ter[k]=T.AGUA;
  if(x>=R.x0&&x<=R.x1&&y>=R.y0&&y<=R.y1)ter[k]=T.TIERRA;}
 VILLAS.forEach((d,i)=>{const v={id:s.sig++,k:'v',x:d.x,y:d.y,w:4,cx:d.x+2,cy:d.y+2,lore:RQ.LUGARES[d.id],estilo:d.estilo,hp:d.p?1150:D.VILLA.hp,hpMax:d.p?1150:D.VILLA.hp,estado:'capitulada',p:d.p,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1,tRec:30+i*22};
  s.ents.set(v.id,v);s.villas.push(v);s.marca(v,v.id);for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const X=d.x+x,Y=d.y+y;if(X<N&&Y<N&&ter[id(X,Y)]<=T.SECO)ter[id(X,Y)]=T.TIERRA;}});
 const libre=new Uint8Array(N*N),camino=L=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],n=dist(a[0],a[1],b[0],b[1])*2;for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u|0,Y=y+v|0;if(X>=0&&Y>=0&&X<N&&Y<N)libre[id(X,Y)]=1;}const k=id(x|0,y|0);if(ter[k]<=T.TIERRA)ter[k]=T.CAMINO;}}};
 camino([[12,34],[18,42],[24,46.5]]);camino([[11,28],[18,16],[27,8.5],[34,9],[36,19]]);camino([[8,34],[6,49]]);camino([[13,37],[16,50],[17,60],[20,65],[34,67],[56,66]]);camino([[17,60],[11,62]]);camino([[49,45.5],[56,43],[64,41]]);camino([[52,45],[56,54],[60,62]]);camino([[55,11],[45,12],[37,17]]);
 const ed=(slot,x,y,p=1,x2)=>{const e=s.edificio(p,slot,x,y,true);if(x2)Object.assign(e,x2);return e;};
 // recinto: puerta del Castillo (norte), de Huete (oeste) y de Valencia (este)
 for(const g of[[35,R.y0-1],[R.x0-1,46],[R.x1,45]])ed('puerta',g[0],g[1]);
 for(const[x,y]of[[29,21],[42,21],[33,21],[38,21],[29,49],[42,49],[29,35]])ed('torre',x,y);
 for(let x=R.x0;x<=R.x1;x++)for(const y of[R.y0,R.y1])if(!s.ocup[id(x,y)])ed('muralla',x,y);
 for(let y=R.y0;y<=R.y1;y++)for(const x of[R.x0,R.x1])if(!s.ocup[id(x,y)])ed('muralla',x,y);
 s.esc.muro=s.eds.filter(e=>e.s.muro).map(e=>[e.slot,e.x,e.y]);
 ed('alcazar',31,24);ed('cuartel',37,24);ed('templo',32,32);ed('mercado',36,40);ed('caballeriza',38,30);ed('almacen',31,38);for(const[x,y]of[[36,29],[37,35],[39,36],[31,42],[34,44],[38,46],[33,29]])ed('casa',x,y);
 for(const y of[28,32,36,40])ed('huerta',44,y);
 // real de Castilla y campamento de Aragón
 ed('alcazar',7,29,0);ed('cuartel',13,25,0);ed('caballeriza',5,24,0);ed('almacen',3,34,0);ed('molino',12,35,0);for(const[x,y]of[[4,30],[7,35],[10,25],[12,30],[9,37]])ed('casa',x,y,0);
 ed('casa',55,7,0,{ali:1,nom:'Campamento de Aragón'});ed('casa',58,9,0,{ali:1,nom:'Campamento de Aragón'});ed('casa',55,11,0,{ali:1,nom:'Campamento de Aragón'});
 s.jug[0].casa={x:9,y:31};s.jug[1].casa={x:33,y:26};
 // hoces: farallones que cierran las dos orillas
 const risco=(x,y)=>{const k=id(x,y);if(x<1||y<1||x>=M||y>=M||s.ocup[k]||ter[k]>=T.AGUA||libre[k]||s.eds.some(e=>e.plano&&x>=e.x&&x<e.x+e.w&&y>=e.y&&y<e.y+e.w))return;s.nodo('risco',x,y);};
 for(let y=15;y<=56;y++){if(y<44||y>49){risco(23+(y%5===0?-1:0),y);if(y%2)risco(22,y);}if((y>=29&&y<=42)||y>49&&y<54){risco(49,y);if(y%2)risco(50,y);}}
 for(let y=22;y<=26;y++)risco(43,y);for(let x=51;x<=58;x++)risco(x,29+(x%2));
 const pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=M||y>=M)return false;const k=id(x,y);if(s.ocup[k]||ter[k]>=T.AGUA||(x>=27&&x<=48&&y>=20&&y<=50)||s.eds.some(e=>e.plano&&s.dentro(e,x+.5,y+.5)))return false;s.nodo(t,x,y);return true;};
 const grupo=(t,gx,gy,n)=>{let c=0;for(let r=0;r<6&&c<n;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(c<n&&Math.max(Math.abs(u),Math.abs(v))===r&&pon(t,gx+u,gy+v))c++;};
 const monte=(gx,gy,n,r)=>{for(let i=0;i<n;i++){const q=Math.sqrt(rnd())*r,g=rnd()*6.28,x=gx+Math.cos(g)*q,y=gy+Math.sin(g)*q;if(!libre[id(lim(x|0,0,M),lim(y|0,0,M))])pon(rnd()<.7?'pino':'encina',x,y);}};
 grupo('oveja',14,31,7);grupo('olivo',6,40,7);grupo('oro',3,20,6);grupo('piedra',15,21,5);monte(4,14,46,5);monte(18,34,34,3);monte(3,44,30,3);
 grupo('oro',56,49,5);grupo('piedra',44,15,4);grupo('oveja',40,14,5);monte(48,18,40,4);monte(64,18,60,6);monte(40,4,40,4);monte(66,52,40,5);monte(44,65,60,6);monte(26,60,30,4);monte(16,6,50,5);grupo('oro',14,55,4);
 for(let i=0;i<250;i++){const x=rnd()*N|0,y=rnd()*N|0;if(libre[id(x,y)]||dist(x,y,9,31)<9||dist(x,y,ARA.x,ARA.y)<6||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<5))continue;pon(rnd()<.6?'pino':'encina',x,y);}
 const tropa=(p,slot,n,x,y,x2)=>{for(let i=0;i<n;i++){const u=s.unidad(p,slot,x+(i%5)*.8,y+(i/5|0)*.8);if(x2)Object.assign(u,x2);}};
 const jefe=(n,x,y,hp,nota,x2)=>{const u=s.unidad(0,'pesada',x,y);Object.assign(u,{heroe:n,hp,hpMax:hp,nota},x2||{});return u.id;};
 tropa(0,'aldeano',10,11,32.5);tropa(0,'lancero',10,16,37);tropa(0,'tirador',5,15,40);tropa(0,'ligera',4,13.5,22.5);tropa(0,'pesada',3,18,28);
 s.esc.h0=jefe('Alfonso VIII',12,27.5,yo?1100:480,yo?'Si cae, Castilla levanta el cerco.':'Si cae, se acaba el capítulo.',yo?{ali:1}:0);s.esc.hn=jefe('Nuño de Lara',13,29,260,'Conde de la casa de Lara. Fue tutor del rey cuando era niño.',yo?{ali:1}:0);
 if(yo){tropa(0,'pesada',5,11,33,{ali:1,g:'gu'});tropa(0,'lancero',6,13,28,{ali:1,g:'gu'});}
 tropa(1,'aldeano',7,34,38);tropa(1,'lancero',yo?11:9,30.5,44.5);tropa(1,'tirador',yo?9:8,31,22.5);tropa(1,'ligera',4,38,33.5);tropa(1,'elite',yo?4:3,36,27.5);
 aragon(s,1);
 for(const j of s.jug){j.epoca=3;j.veto=['traductores'];Object.assign(j.res,{alimento:450,madera:400,piedra:250,oro:300});}
 for(const j of s.jug)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(j.i===0?dist(x,y,9,31)<17||dist(x,y,ARA.x,ARA.y)<9:dist(x,y,35.5,36)<18)j.exp[id(x,y)]=1;
}
/* ---------- utilidades ---------- */
const pal=(s,p,d)=>gesto(s,lim(-d/5,-3,3)),ani=(s,d)=>{if(s.esc.toma===undefined)s.esc.animo=lim(s.esc.animo+d,0,100);},viv=(s,d)=>{s.esc.viveres=lim(s.esc.viveres+d,0,100);},tes=(s,d)=>{if(s.esc.toma===undefined)s.esc.teson=lim(s.esc.teson+d,0,100);};
const vivo=(s,id)=>{const o=s.ents.get(id);return o&&o.hp>0?o:null;};
const tropas=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano');
const dentro=(u,m=0)=>u.x>R.x0-m&&u.x<R.x1+1+m&&u.y>R.y0-m&&u.y<R.y1+1+m;
const villasDe=(s,p)=>s.villas.filter(v=>v.p===p&&v.estado==='capitulada'&&v.rendida<0);
const huertas=s=>s.eds.filter(e=>e.p===1&&e.slot==='huerta'&&e.hp>0&&e.obra>=1).length;
const refuerzo=(s,p,slot,n,x,y,x2,obj)=>{const ids=[];n=Math.round(n);for(let i=0;i<n;i++){const l=s.libreCerca(x+i%5,y+(i/5|0));if(l){const u=s.unidad(p,slot,l.x+.5,l.y+.5);if(x2)Object.assign(u,x2);ids.push(u.id);}}if(obj)s.orden(p,ids,obj,false,true);return ids;};
function aragon(s,k){const a={ali:1,g:'ar',nom:'Soldado de Aragón',nota:'Obedece a Alfonso II, no a ti.'};refuerzo(s,0,'lancero',8*k,52,10,a,{t:'mover',x:38,y:12});refuerzo(s,0,'tirador',5*k,53,13,a,{t:'mover',x:38,y:9});refuerzo(s,0,'pesada',3*k,56,14,a,{t:'mover',x:42,y:11});}
const not=(s,m,bien,son)=>s.ev.push({t:'noticia',p:s.esc.yo,m,bien,son});
const quita=(s,p,slot,n)=>{for(const u of s.uds)if(n>0&&u.p===p&&u.slot===slot&&u.hp>0&&!u.ali&&!u.heroe){n--;s.mata(u,-1);}};
const paga=(r,n)=>({si:s=>s.jug[s.esc.yo].res[r]>=n,c:s=>{s.jug[s.esc.yo].res[r]-=n;}});
const op=(h,p)=>p?{si:p.si,h:s=>{p.c(s);h(s);}}:{h};
const el=(k,v,f)=>s=>{s.esc.elec[k]=v;hec(s,k+'_'+v);if(f)f(s);};
const fu=(k,i,f)=>s=>{s.esc.fuero[k]=i;if(f)f(s);};
const honra=s=>{const e=s.esc;return cal(s)>SAL&&e.teson<45&&(e.viveres>18||e.animo>25);};
/* lo que el rey tolera: a quien rompió una tregua le concede menos; a quien teme, más */
const toleran=(s,b)=>b-(s.esc.hechos.tregua_rota?8:0)+Math.max(0,s.esc.fama-60)*.15;
function toma(s,modo){const e=s.esc;if(!V2.toma(s,modo==='asalto'?'alcazar':modo,modo==='asalto'?4:15))return;e.modo=modo;if(e.yo===0){V2.pendones(s,1,'castilla');if(modo==='asalto'){V2.rinde(s,1);hec(s,'asalto');V2.fama(s,16);return;}}
 // los que se van salen por la puerta de Valencia, hacia Alarcón
 for(const u of s.uds)if(u.p===1&&u.hp>0)u.paz=1;refuerzo(s,1,'aldeano',14,38,44,{paz:1,nom:'Vecina de Cuenca'});s.orden(1,s.uds.filter(u=>u.p===1&&u.paz&&u.hp>0).map(u=>u.id),{t:'mover',x:56,y:60},false,true);}
const vence1=(s,m)=>V2.derrota(s,m,0,4,46,10);
const marchan=s=>{refuerzo(s,1,'aldeano',9,38,51,{paz:1,va:1,nom:'Familia de Cuenca'},{t:'mover',x:56,y:60});};
const DLG={
 legado:{yo:0,si:s=>cal(s)>3,op:[op(el('legado','cruzada',s=>{tes(s,8);refuerzo(s,0,'pesada',3,20,30);refuerzo(s,0,'lancero',5,19,38);}),paga('oro',120)),op(el('legado','solos',s=>{V2.fama(s,-6);}))]},
 maquinas:{yo:0,si:s=>cal(s)>95,op:[op(el('maquinas','si',s=>{refuerzo(s,0,'asedio',2,16,33);}),paga('madera',220)),op(el('maquinas','hambre',s=>{s.esc.cerrojo=1;}))]},
 recuero:{yo:0,si:s=>cal(s)>190,op:[op(el('recuero','soltar',s=>{gesto(s,-1);})),op(el('recuero','pagar',s=>{s.esc.sinRec=cal(s)+200;}),paga('oro',80)),op(el('recuero','manos',s=>{gesto(s,2);s.esc.sinRec=cal(s)+110;}))]},
 aragon:{yo:0,si:s=>cal(s)>MES*2.45,op:[op(el('aragon','libre',s=>{s.esc.vuelve=1.35;for(const u of s.uds)if(u.g==='ar'&&u.slot!=='pesada'&&u.id%2)u.g='q';})),op(el('aragon','nada',s=>{s.esc.vuelve=.7;}))]},
 santiago:{yo:0,si:s=>cal(s)>MES*3.6,op:[op(el('santiago','si',s=>{refuerzo(s,0,'elite',5,18,40);tes(s,6);s.esc.hosp=1;}),paga('oro',160)),op(el('santiago','no'))]},
 madres:{yo:0,si:s=>cal(s)>MES*4.5,op:[op(el('madres','pasar',s=>{gesto(s,-1);viv(s,6);marchan(s);})),op(el('madres','volver',s=>{gesto(s,2);viv(s,-10);})),op(el('madres','comer',s=>{gesto(s,-2);viv(s,4);marchan(s);}),paga('alimento',150))]},
 peste:{yo:0,si:s=>cal(s)>MES*5.4,op:[op(el('peste','separar',s=>{tes(s,-3);s.esc.sano=1;}),paga('madera',150)),op(el('peste','aguantar',s=>{tes(s,-12);quita(s,0,'lancero',3);quita(s,0,'tirador',2);}))]},
 guardia:{yo:0,si:s=>cal(s)>SAL-75,op:[op(el('guardia','nuno',s=>{const n=vivo(s,s.esc.hn);if(n)s.orden(0,[n.id],{t:'mover',x:14,y:32});V2.fama(s,-4);})),op(el('guardia','doble',s=>{tes(s,-5);s.esc.alerta=1;refuerzo(s,0,'lancero',4,15,33);}))]},
 nuno:{yo:0,esp:60,si:s=>cal(s)>SAL+35&&!s.esc.hn,op:[op(el('nuno','venganza',s=>{gesto(s,2);})),op(el('nuno','entierro',s=>{gesto(s,-1);tes(s,3);}))]},
 habla:{yo:0,rep:1,esp:70,si:s=>cal(s)>SAL+45&&V2.habla(s,s.esc.animo,cal(s)>MES*8.6?64:42)&&!s.uds.some(u=>u.p===0&&u.hp>0&&u.slot!=='aldeano'&&dentro(u,-1)),op:[
  op(s=>{gesto(s,-1);V2.pacta(s,170);}),op(s=>{tes(s,2);V2.recados(s,100);}),op(s=>{gesto(s,2);s.esc.dura=1;s.esc.tNo=s.t+150;})]},
 pan:{yo:0,tr:1,esp:40,si:s=>V2.enmercado(s),op:[op(el('pan','vender',s=>{gesto(s,-1);viv(s,5);s.jug[0].res.oro+=150;})),op(el('pan','negar',s=>{tes(s,1);})),op(s=>{hec(s,'tregua_rota');gesto(s,3);viv(s,-20);V2.rompe(s,'rota');})]},
 entrega:{yo:0,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[op(s=>{hec(s,'e_salir');toma(s,'pacto');}),op(s=>{hec(s,'e_casas');gesto(s,-2);toma(s,'pacto');}),
  op(s=>{if(s.esc.animo<=V2.tope(s,16)){hec(s,'e_sincond');V2.fama(s,16);s.jug[0].res.oro+=300;toma(s,'pacto');}else{gesto(s,2);s.esc.dura=1;V2.rompe(s,'niega');}})]},
 camino:{yo:0,fin:1,si:s=>s.esc.modo!=='asalto',op:[op(el('camino','guardar',s=>{gesto(s,-1);})),op(el('camino','robar',s=>{gesto(s,3);}))]},
 f_quien:{yo:0,fin:1,si:()=>true,op:[op(fu('quien',0,s=>V2.fama(s,8))),op(fu('quien',1,s=>gesto(s,-1))),op(fu('quien',2))]},
 f_manda:{yo:0,fin:1,si:()=>true,op:[op(fu('manda',0)),op(fu('manda',1)),op(fu('manda',2))]},
 f_feria:{yo:0,fin:1,si:()=>true,op:[op(fu('feria',0)),op(fu('feria',1)),op(fu('feria',2,s=>V2.fama(s,-6)))]},
 f_caballo:{yo:0,fin:1,si:()=>true,op:[op(fu('caballo',0)),op(fu('caballo',1)),op(fu('caballo',2))]},
 // --- Abu Bakr ---
 califa:{yo:1,si:s=>cal(s)>3,op:[op(el('califa','mensajeros',s=>{s.esc.resp=1;ani(s,8);}),paga('oro',150)),op(el('califa','vecinos',s=>{refuerzo(s,1,'ligera',4,38,42);refuerzo(s,1,'tirador',5,32,46);}))]},
 bocas:{yo:1,si:s=>cal(s)>115,op:[op(el('bocas','racion',s=>{s.esc.gasto=.78;ani(s,-8);})),op(el('bocas','salir',s=>{s.esc.gasto=.68;ani(s,-9);V2.fama(s,16);marchan(s);})),op(el('bocas','ricos',s=>{viv(s,14);s.jug[1].res.oro+=120;ani(s,-5);V2.fama(s,6);}))]},
 huerto:{yo:1,si:s=>cal(s)>215,op:[op(el('huerto','guardia',s=>{V2.fama(s,4);refuerzo(s,1,'tirador',4,40,38);})),op(el('huerto','partir',s=>{ani(s,5);viv(s,-6);gesto(s,-1);})),op(el('huerto','azotes',s=>{V2.fama(s,14);viv(s,5);ani(s,-5);}))]},
 respuesta:{yo:1,si:s=>cal(s)>MES*3.4&&!!s.esc.resp,op:[op(el('respuesta','verdad',s=>{ani(s,-7);})),op(el('respuesta','callar',s=>{ani(s,3);s.esc.mentira=cal(s)+MES*2.4;}))]},
 aragoneses:{yo:1,si:s=>!!s.esc.arFuera,op:[op(el('aragoneses','golpe',s=>{refuerzo(s,1,'ligera',3,37,23);s.esc.dormido=s.t+35;})),op(el('aragoneses','viveres',s=>{viv(s,15);}))]},
 preso:{yo:1,si:s=>cal(s)>MES*4.3,op:[op(el('preso','canje',s=>{gesto(s,-1);viv(s,6);})),op(el('preso','muro',s=>{gesto(s,2);})),op(el('preso','hablar',s=>{V2.fama(s,6);s.esc.sabe=1;s.esc.vista.push([1,REAL.x,REAL.y,9]);}))]},
 oferta:{yo:1,si:s=>cal(s)>MES*5.3,op:[op(el('oferta','rechazar',s=>{ani(s,6);})),op(el('oferta','tiempo',s=>{tes(s,-7);V2.fama(s,6);s.esc.dormido=s.t+45;})),op(s=>s.acaba(0,'temprana'))]},
 salida:{yo:1,si:s=>cal(s)>SAL-30,op:[op(el('salida','rey',s=>{s.esc.noche=s.t+80;s.esc.dormido=s.t+50;for(const u of s.uds)if(u.g==='gu'&&u.id%2&&u.hp>0){u.hp=0;s.ents.delete(u.id);s.sucio=true;}const r=vivo(s,s.esc.h0);if(r)r.hp=Math.min(r.hp,s.esc.sabe?520:650);refuerzo(s,1,'ligera',7,31,45);refuerzo(s,1,'elite',4,32,42);not(s,'noche',true,'cuerno');})),op(el('salida','maquinas',s=>{s.esc.noche=s.t+50;tes(s,-8);quita(s,1,'lancero',2);const q=s.uds.filter(u=>u.p===0&&u.slot==='asedio'&&u.hp>0).slice(0,3);for(const u of q)s.mata(u,1);})),op(el('salida','no',s=>{ani(s,-6);}))]},
 habla1:{yo:1,rep:1,esp:80,si:s=>(cal(s)>MES*8.2||cal(s)>MES*4&&s.esc.animo<34)&&V2.habla(s,0,50),op:[
  op(s=>{gesto(s,-1);V2.pacta(s,170);}),op(s=>{V2.recados(s,100);}),op(s=>{gesto(s,1);ani(s,3);s.esc.tNo=s.t+190;})]},
 pan1:{yo:1,tr:1,esp:40,si:s=>V2.enmercado(s),op:[op(el('pan1','fiesta',s=>{viv(s,-7);tes(s,-6);})),op(el('pan1','verdad',s=>{ani(s,3);})),op(s=>{hec(s,'tregua_rota');gesto(s,3);const q=s.uds.filter(u=>u.p===0&&u.slot==='asedio'&&u.hp>0).slice(0,3);for(const u of q)s.mata(u,1);tes(s,-4);V2.rompe(s,'rota');})]},
 capitular:{yo:1,rep:1,tr:1,cond:1,esp:20,si:s=>V2.mesa(s),op:[
  op(s=>{if(s.esc.teson<=toleran(s,36)&&cal(s)>SAL){hec(s,'c_casas');toma(s,'honrosa');}else{ani(s,-3);V2.rompe(s,'niega');}}),
  op(s=>{const e=s.esc;if(honra(s)){hec(s,'c_salir');toma(s,'honrosa');}else s.acaba(0,cal(s)<SAL?'temprana':e.viveres>15?'rendida':'hambre');}),
  op(s=>{gesto(s,1);V2.rompe(s,'sigue');})]},
 llave1:{yo:1,fin:1,si:s=>s.esc.como==='honrosa',op:[op(el('llave1','quedar')),op(el('llave1','ir'))]},
 pregon1:{yo:1,fin:1,si:s=>s.esc.como==='honrosa',op:[op(el('pregon1','leer',s=>{gesto(s,-1);})),op(el('pregon1','romper',s=>{gesto(s,1);}))]},
 campo1:{yo:1,fin:1,si:s=>s.esc.como!=='honrosa',op:[op(el('campo1','repartir',s=>{gesto(s,-1);})),op(el('campo1','guardar',s=>{V2.fama(s,6);}))]},
 vuelven1:{yo:1,fin:1,si:s=>s.esc.como!=='honrosa',op:[op(el('vuelven1','parias',s=>{gesto(s,-2);})),op(el('vuelven1','califa')),op(el('vuelven1','solos',s=>{gesto(s,1);}))]}
};
const REALF={quien:1,manda:0,feria:2,caballo:1};
const aciertos=s=>Object.keys(REALF).filter(k=>s.esc.fuero[k]===REALF[k]).length;
const remata=s=>{const e=s.esc,m=e.yo?e.como:e.modo==='pacto'?'fuero':'fuero_asalto';s.acaba(e.yo,m);};
/* ---------- cada segundo ---------- */
function historia(s){const e=s.esc,yo=e.yo,t=cal(s),q=yo?Math.round(s.jug[0].mult/RIT*100)/100:s.jug[1].mult,mes=t/MES;
 for(const u of s.uds.filter(u=>u.va&&u.hp>0&&dist(u.x,u.y,56,60)<4))V2.marcha(s,[u]);
 // víveres: huertas de la hoz y recuas de Alarcón y Moya
 let c=(yo?.205:.14)*(e.gasto||1)*(e.cerrojo?1.15:1)-Math.min(4,huertas(s))*(yo?.018:.016);e.viveres=lim(e.viveres-c,0,100);
 for(const v of villasDe(s,1)){v.tRec=(v.tRec||0)-1;if(v.tRec<=0){v.tRec=95;if(e.sinRec>t)continue;if(s.t-Math.max(...v.enojo)<8){v.tRec=12;continue;}const l=s.libreCerca(v.cx-3|0,v.cy-(v.cy>50?3:-3)|0);if(l){const u=s.unidad(1,'aldeano',l.x+.5,l.y+.5);u.recua=yo?9:7;}}}
 for(const u of s.uds)if(u.recua&&u.hp>0){if(s.distRect(u.x,u.y,{k:'e',x:36,y:40,w:3})<2.4){u.hp=0;s.ents.delete(u.id);s.sucio=true;viv(s,u.recua);e.recuas++;ani(s,.6);s.ev.push({t:'recua',p:1,ok:true});}else if(!u.o)s.asigna(u,{t:'mover',x:37.5,y:44});}
 // ánimo de la ciudad
 let d=0;if(e.viveres<50)d-=(50-e.viveres)/50*.12;else if(e.viveres>70&&e.animo<85)d+=.02;if(s.uds.some(u=>u.p===0&&dentro(u,-1)))d-=.12;ani(s,d);
 // tesón de los sitiadores: invierno, hambre propia, calor y enfermedad
 let k=.026;if(mes<2.5)k+=.012;if(yo===0&&s.jug[0].res.alimento<80)k+=.04;if(mes>4.8&&mes<8&&!e.sano)k+=e.hosp?.012:.035;if(yo===1)k+=.02;tes(s,-k);
 for(const p of[0,1]){const n=s.jug[p].est.perdidas-e.perd[p];e.perd[p]+=n;if(n)(e.caen=e.caen||[-99,-99])[p]=s.t;if(n)p?ani(s,-.33*n):tes(s,-(yo?.2:.13)*n);}
 const nv=villasDe(s,1).length;if(e.vil&&nv<e.vil){tes(s,7);ani(s,-5);}e.vil=nv;
 if(!e.brecha&&s.jug[0].est.brechas>0){e.brecha=1;tes(s,8);ani(s,-7);not(s,'brecha',yo===0);}
 // Aragón se marcha y vuelve
 if(!e.arFuera&&((yo===0&&e.elec.aragon)||(yo===1&&mes>2.6))){e.arFuera=1;for(const u of s.uds)if(u.g==='ar')s.orden(0,[u.id],{t:'mover',x:69,y:6},false,true);not(s,'ar_va',yo===1);}
 if(e.arFuera&&!e.arVuelve){for(const u of s.uds)if(u.g==='ar'&&u.hp>0&&(u.x>66||t>MES*4.4)){u.hp=0;s.ents.delete(u.id);s.sucio=true;}if(mes>6){e.arVuelve=1;aragon(s,yo?1.1*q:e.vuelve||1);tes(s,10);not(s,'ar_viene',yo===0,'cuerno');}}
 if(t%4===0&&(!e.arFuera||e.arVuelve||e.elec.aragon==='libre'))for(const u of s.uds)if((u.g==='ar'||u.g==='q')&&u.hp>0&&!u.o){const v=s.busca(u,9);if(v&&v.k==='u'&&v.y<17)s.orden(0,[u.id],{t:'atacarmover',x:v.x,y:v.y},false,true);else if(dist(u.x,u.y,38,11)>6)s.orden(0,[u.id],{t:'mover',x:38,y:11},false,true);}
 if(yo===1&&t%3===0)for(const u of s.uds)if((u.g==='gu'||u.id===e.h0||u.id===e.hn)&&u.hp>0){if(!u.o&&dist(u.x,u.y,11,30)>6)s.orden(0,[u.id],{t:'mover',x:12,y:u.id===e.h0?27:31},false,true);if(s.t-u.golpe>12)u.hp=Math.min(u.hpMax,u.hp+12);}
 // al rey solo se le puede sorprender en la salida de julio: si no, se pone a salvo en Huete
 if(yo===1){const r=vivo(s,e.h0);if(r&&r.hp<r.hpMax*.35&&!(e.noche>s.t)){r.hp=0;s.ents.delete(r.id);s.sucio=true;e.h0=0;e.reyV=t+70;tes(s,-9);not(s,'huye',true);}else if(e.reyV&&t>e.reyV){e.reyV=0;const u=s.ents.get(refuerzo(s,0,'pesada',1,9,26,{ali:1,heroe:'Alfonso VIII',nota:'Si cae, Castilla levanta el cerco.'})[0]);u.hp=u.hpMax=1100;e.h0=u.id;}}
 // la mentira del alcaide
 if(e.mentira&&t>e.mentira){e.mentira=0;ani(s,-18);not(s,'mentira',false);}
 // salida nocturna del 27 de julio, si el jugador es Alfonso
 if(yo===0&&!e.sal&&t>=SAL){e.sal=1;e.noche=s.t+70;const f=(e.alerta?.7:1)*q,o={t:'atacarmover',x:12,y:29};refuerzo(s,1,'ligera',7*f,19,45,{sal:1},o);refuerzo(s,1,'elite',5*f,17,47,{sal:1},o);refuerzo(s,1,'lancero',4*f,19,48,{sal:1},o);not(s,'salida',false,'tambor');}
 const n=e.hn&&!vivo(s,e.hn);if(n){e.hn=0;tes(s,-6);not(s,'nuno',yo===1);}
 // con Abu Bakr, la hueste castellana crece
 if(yo===1&&!e.dormido){const o=Math.floor((t-50)/130);if(o>(e.ola||0)&&tropas(s,0).filter(u=>!u.ali).length<(q<1?32:46)){const g=mes>6,w=q<1?.5:q;refuerzo(s,0,'lancero',(g?6:3)*w,15,33);refuerzo(s,0,'tirador',(g?3:2)*w,15,30);refuerzo(s,0,'pesada',(g?3:1)*w,16,28);if(mes>3&&(q>=1||o%2))refuerzo(s,0,'asedio',Math.max(1,(g?2:1)*q),17,36);}e.ola=Math.max(e.ola||0,o);}
 if(e.dormido&&s.t>e.dormido)e.dormido=0;
 // finales
 if(e.h0&&!vivo(s,e.h0)){if(yo)vence1(s,'reymuerto');else s.acaba(1,'rey');return;}
 if(!s.eds.some(b=>b.p===1&&b.slot==='alcazar'&&b.hp>0)){if(yo===1){s.acaba(0,'asalto');return;}toma(s,'asalto');return;}
 if(!s.eds.some(b=>b.p===0&&b.slot==='alcazar'&&b.hp>0)){if(yo)vence1(s,'levantan');else s.acaba(1,'rota');return;}
 if(V2.parla(s)||e.dlg)return;if(e.teson<=0){if(yo)vence1(s,'levantan');else s.acaba(1,'levanta');return;}
 if(yo===0)V2.rendidos(s,e.animo);
 if(yo===1&&e.animo<=0){s.acaba(0,'hambre');return;}
 if(t>=OTO){if(yo)vence1(s,'levantan');else s.acaba(1,'levanta');return;}
}
const OBJ={0:[
 {t:'Arrasa las huertas de la hoz del Huécar: alimentan a la ciudad',f:s=>huertas(s)<=1||s.esc.toma!==undefined},
 {t:'Corta las recuas: vigila la puerta del este o toma Alarcón y Moya',f:s=>s.esc.cortadas>=3||villasDe(s,1).length===0},
 {t:'Protege al rey de la salida del verano',f:s=>cal(s)>SAL+80&&!!vivo(s,s.esc.h0)||s.esc.toma!==undefined},
 {p:1,t:'Haz que Cuenca se entregue, o toma su alcazaba',f:s=>s.esc.toma!==undefined}],
 1:[
 {t:'Defiende las huertas y las recuas: son tu despensa',f:s=>s.esc.recuas>=6},
 {t:'Resiste hasta el verano sin que los tuyos bajen de 40',f:s=>cal(s)>MES*5&&s.esc.animo>40},
 {t:'Prepara la salida del 27 de julio',f:s=>!!s.esc.elec.salida},
 {p:1,t:'Aguanta hasta que levanten el cerco, o entrega la ciudad con honra',f:s=>s.esc.toma!==undefined}]};
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre'];
const EL={maquinas:{si:'Con máquinas',hambre:'Por hambre'},quien:['Solo cristianos','Quien quiera, de cualquier ley','Solo gente del rey y de los nobles'],manda:['Alcaldes y juez del concejo, entre los caballeros','Todos los vecinos por igual','Un señor nombrado por el rey'],feria:['Solo mercado entre vecinos','Feria con impuestos altos','Feria libre para las tres religiones'],caballo:['Todos pagan y sirven lo mismo','Ventajas para quien tenga caballo de guerra','Una guarnición pagada por el rey']};
const LUG={0:'La hueste de Alfonso',1:'La gente de Cuenca'};
function causas(s,p){const e=s.esc,o=[],t=cal(s),mes=t/MES;if(e.toma!==undefined)return[['La guerra ha terminado aquí',0]];if(e.tregua>s.t)o.push(['Hay tregua: nadie pelea',1]);
 if(p){const v=e.viveres,h=huertas(s),n=villasDe(s,1).length;o.push(v>70?['Tienen comida de sobra',1]:v>50?['Tienen comida para unas semanas',0]:v>25?['La comida empieza a faltar',-1,'la comida']:v>6?['Queda muy poca comida',-2,'la comida']:['No queda comida',-3,'el hambre']);
  o.push(h>2?['Siguen cultivando las huertas de la hoz',1]:h?['Les quedan pocas huertas',0]:['Han perdido las huertas',-1,'las huertas perdidas']);o.push(n>1?['Les llegan recuas de Alarcón y de Moya',1]:n?['Solo les llegan recuas de un sitio',0]:['No les llega ninguna recua',-1,'el aislamiento']);
  if(e.brecha)o.push(['Hay una brecha en la muralla',-1,'la brecha']);if(s.uds.some(u=>u.p===0&&dentro(u,-1)))o.push(['Hay soldados castellanos dentro',-2,'los soldados que hay dentro']);if(e.mentira)o.push(['Creen que el califa viene de camino',1]);}
 else{o.push(mes<2.5?['Hace mucho frío en el campamento',-1,'el frío']:mes>4.8&&mes<8&&!e.sano?['Hay enfermos en el campamento',e.hosp?-1:-2,'la enfermedad']:['Llevan meses lejos de casa',-1,'los meses lejos de casa']);if(e.yo===0&&s.jug[0].res.alimento<80)o.push(['Casi no hay comida en el campamento',-2,'la falta de comida']);if(e.arFuera&&!e.arVuelve)o.push(['Los aragoneses se han ido',0]);if(e.arVuelve)o.push(['Han vuelto los aragoneses',1]);if(mes>8.5)o.push(['Si llega noviembre, se irán',-1]);}
 if(V2.caidos(s,p))o.push(['Han perdido gente hace poco',-1,'los muertos de estos días']);return o;}
const ESC={v2:1,barras:['teson','animo'],lugar:'Cuenca',causas,honra,toleran,alivio:(s,p)=>p===1&&s.esc.viveres<30,perdida:(s,p)=>p===1&&s.esc.viveres<14,mapa,resuelve:V2.resuelve,DLG,OBJ,sinAlcazar:true,
 fecha:s=>MESES[Math.min(10,Math.floor(cal(s)/MES))]+' de 1177',
 rotulos:[[35.5,27.5,'CUENCA',1],[25,31,'Hoz del Júcar'],[51.5,36,'Hoz del Huécar'],[37,54,'La Albuera'],[8,40.5,'Real de Alfonso VIII'],[57,5.5,'Campamento de Aragón']],
 nombres:{alcazar:{castilla:['Tienda del rey','El centro del real. Si la pierdes, se levanta el cerco.'],andalus:['Alcazaba de Cuenca','La parte más alta de la ciudad. Si cae, cae Cuenca.']}},
 figp:{castilla:{alcazar:'real',casa:'tienda'}},
 aviso0:{0:'Tu real está al oeste, al otro lado del Júcar. Los aragoneses vigilan el norte por su cuenta.',1:'Tienes dos ríos, roca y tres puertas. Lo que no tienes es comida para nueve meses.'},
 balance:s=>{const e=s.esc,F=e.yo===0&&e.toma!==undefined,o=[['Fecha',ESC.fecha(s)],...(F?[]:[['Los tuyos al final',Math.round(e.yo?e.animo:e.teson)+' de 100'],['Ellos al final',Math.round(e.yo?e.teson:e.animo)+' de 100']]),['Recuas que llegaron / cortadas',e.recuas+' / '+e.cortadas]];
  if(F){o.push(['Tu fuero se parece al real en',aciertos(s)+' de 4 puntos']);for(const[k,n]of[['quien','Quién puede venir'],['manda','Quién gobierna'],['feria','La feria'],['caballo','La defensa']])if(e.fuero[k]!==undefined)o.push([n,EL[k][e.fuero[k]]+(e.fuero[k]===REALF[k]?'. Como en el real':'. En el real: '+EL[k][REALF[k]][0].toLowerCase()+EL[k][REALF[k]].slice(1))]);}return o;},
 rival:(s,yo,n)=>yo===0?new IACuenca(s,1,n):new IASitio(s,0,n),
 objetivo:(s,p,j,ej)=>{if(p!==0)return null;const m=cal(s)/MES,h=s.eds.filter(e=>e.p===1&&e.slot==='huerta'&&e.hp>0),v=villasDe(s,1)[0];if(v)return v;if(h.length)return h[0];return m>6.4&&ej.length>22&&ej.some(u=>u.slot==='asedio')?s.eds.find(e=>e.p===1&&e.slot==='alcazar'):null;},
 prepara:(A,t,luego)=>{for(const f of[1,2])for(const k of['real','tienda'])t.push(()=>A.edificio('castilla',k,f));for(let v=0;v<3;v++)t.push(()=>A.nodo('risco',v));}};
ESC.medidores=V2.medidores(ESC,LUG);ESC.tic=V2.reloj(ESC,{rit:RIT,pausa:165,historia,remata,raya:s=>s.esc.yo?[[REAL,13,{x:35,y:40}]]:[[PLAZA,13,{x:12,y:33}]]});
RQ.ESC.cuenca=ESC;
/* ================= Rivales ================= */
class IACuenca{
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.75:nivel==='dificil'?1.25:1;this.r=RQ.rngDe((sim.op.semilla||1)*19+p);this.sig=1;this.tSal=140;this.sal=[];this.finSal=0;}
 paso(){const s=this.s;if(s.fin||s.t<this.sig||s.esc.toma!==undefined)return;this.sig=s.t+2;const p=this.p,j=this.j,e=s.esc,m=j.mult;
  for(const id of j.pend.slice())s.decidir(p,id,'capitulacion');
  const f=(e.viveres>15?1:.35)*m*2;j.res.alimento+=1.2*f;j.res.madera+=.5*f;j.res.piedra+=.3*f;j.res.oro+=.5*f;
  const mis=s.uds.filter(u=>u.p===p&&u.hp>0&&!u.sal),ald=mis.filter(u=>u.slot==='aldeano'&&!u.recua),tr=mis.filter(u=>u.slot!=='aldeano');
  for(const u of s.uds)if(u.sal&&u.hp>0&&!u.o){const v=vivo(s,e.h0);if(cal(s)>SAL+75){u.sal=0;s.orden(p,[u.id],{t:'mover',x:33,y:44});}else if(v)s.orden(p,[u.id],{t:'atacar',id:v.id});}
  const cnt=k=>tr.filter(u=>u.slot===k).length,pide=(en,k,max)=>{const q=s.eds.find(q=>q.p===p&&q.slot===en&&q.obra>=1);if(q&&q.cola.length<1&&cnt(k)<max)s.producir(p,q.id,k);};
  if(tr.length<26*m){pide('cuartel',cnt('tirador')<cnt('lancero')*.9?'tirador':'lancero',14);pide('templo','elite',5);pide('caballeriza','ligera',4);}if(ald.length<6)pide('alcazar','aldeano',99);
  const intr=s.uds.filter(u=>u.p!==p&&u.hp>0&&dentro(u,.5));
  if(!intr.length){const rota=s.eds.filter(q=>q.p===p&&dentro({x:q.cx,y:q.cy},2.5)&&(q.obra<1||q.hp<q.hpMax*.7)&&!s.uds.some(u=>u.p!==p&&dist(u.x,u.y,q.cx,q.cy)<6));for(const u of ald)if(!u.o||u.o.t==='recolectar'){const q=rota.shift();if(q)s.orden(p,[u.id],{t:'construir',id:q.id});else if(!u.o){const h=s.eds.find(q=>q.p===p&&q.slot==='huerta'&&q.gente<2);if(h&&!s.uds.some(v=>v.p!==p&&v.slot!=='aldeano'&&dist(v.x,v.y,h.cx,h.cy)<8))s.orden(p,[u.id],{t:'recolectar',id:h.id});}}
   if(s.tick%200<40)for(const[k,x,y]of e.muro)if(!s.ocup[y*s.N+x]&&!s.uds.some(u=>u.p!==p&&dist(u.x,u.y,x,y)<9))s.construir(p,k,x,y,null);}
  if(!tr.length)return;
  if(intr.length){const o=intr[0];s.orden(p,tr.filter(u=>!u.obj&&!(u.o&&u.o.t==='atacar')).map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y});return;}
  const vive=this.sal.map(i=>s.ents.get(i)).filter(Boolean);
  if(vive.length){if(s.t>this.finSal||vive.length<3){s.orden(p,vive.map(u=>u.id),{t:'mover',x:35,y:37});this.sal=[];this.tSal=s.t+75/m+this.r()*50;}return;}
  const lej=tr.filter(u=>!u.o&&!dentro(u,.5));if(lej.length)s.orden(p,lej.map(u=>u.id),{t:'mover',x:35,y:37});
  if(s.t<this.tSal||tr.length<12)return;
  // sale a defender una huerta, una villa o a quien se acerque demasiado
  const en=s.uds.filter(u=>u.p!==p&&u.hp>0&&u.slot!=='aldeano'&&!u.ali),h=s.eds.find(q=>q.p===p&&q.slot==='huerta'&&s.t-q.golpe<6),v=s.villas.find(v=>v.p===p&&s.t-v.enojo[1-p]<8);
  let o=h?{x:h.cx,y:h.cy}:v?{x:v.cx,y:v.cy}:en.filter(u=>dist(u.x,u.y,PLAZA.x,PLAZA.y)<20).sort((a,b)=>dist(a.x,a.y,35,37)-dist(b.x,b.y,35,37))[0];
  if(!o||s.cerca(o.x,o.y,6).filter(u=>u.p!==p).length>tr.length*.6)return;const g=tr.filter(u=>u.slot!=='tirador').slice(0,9);if(g.length<6)return;this.sal=g.map(u=>u.id);this.finSal=s.t+60;s.orden(p,this.sal,{t:'atacarmover',x:o.x,y:o.y});}
}
IACuenca.prototype.clase='IACuenca';RQ.IACuenca=IACuenca;RQ.V2.sordo(IACuenca);
// Alfonso VIII con la IA de siempre, que descansa cuando el guion lo pide
class IASitio extends RQ.IA{constructor(s,p,nivel){super(s,p,nivel);const[k,t]={facil:[1,.72],dificil:[.86,.58]}[nivel]||[.76,.5];this.j.mult*=RIT*k;this.n={...this.n,respiro:this.n.respiro/RIT,desde:this.n.desde/RIT,maxTropa:Math.round(this.n.maxTropa*t)};}
 paso(){if(this.s.esc.dormido)return;super.paso();}}
IASitio.prototype.clase='IASitio';RQ.IASitio=IASitio;RQ.V2.sordo(IASitio);
})();
