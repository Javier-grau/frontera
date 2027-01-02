/* Piezas comunes del diseño nuevo de capítulos (E.v2): dos barras, conciliador/implacable, hechos, agenda de decisiones, tregua y epílogo.
 Cada capítulo define E.barras=[campo de esc de Castilla o Aragón, campo de al-Andalus] y, si quiere, E.perdida(s) (el rival ya no tiene esperanza)
 y E.alivio(s) (a los propios les alivia que se hable). */
(()=>{const RQ=globalThis.RQ,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),V=RQ.V2={};
V.ini={fama:50,hechos:{},tregua:0};
V.vivo=(s,id)=>{const o=s.ents.get(id);return o&&o.hp>0?o:null;};
V.hec=(s,k)=>{s.esc.hechos[k]=1;};
V.fama=(s,d)=>{s.esc.fama=lim(s.esc.fama+d,0,100);};
V.bar=(s,p,d)=>{const e=s.esc,k=RQ.ESC[e.id].barras[p];e[k]=lim(e[k]+d,0,100);};
/* k>0 implacable, k<0 conciliador: las dos barras se mueven en el mismo sentido. Si el rival está perdido, la dureza lo hunde;
   si los tuyos están agotados o hambrientos, les alivia que se hable. */
V.gesto=(s,k)=>{const e=s.esc,E=RQ.ESC[e.id],yo=e.yo;V.fama(s,k*8);if(e.toma!==undefined)return;const al=E.alivio&&E.alivio(s,yo),pe=E.perdida&&E.perdida(s,1-yo);V.bar(s,yo,k<0&&al?-k*2:k*3);V.bar(s,1-yo,k>0&&pe?-k*3:k*2.6);};
V.marcha=(s,L)=>{for(const u of L){u.hp=0;s.ents.delete(u.id);}if(L.length){s.uds=s.uds.filter(u=>!L.includes(u));s.sucio=true;}return L.length;};
V.quieta=s=>{for(const u of s.uds)if(u.o&&(u.o.t==='atacar'||u.o.t==='atacarmover'||u.slot!=='aldeano')){u.o=null;u.ruta=null;u.obj=null;u.cola=null;}s.proy=[];};
V.not=(s,m,bien,son)=>s.ev.push({t:'noticia',p:s.esc.yo,m,bien,son});
V.cartel=(s,k)=>s.ev.push({t:'cartel',p:s.esc.yo,k});
V.abre=(s,k)=>{const e=s.esc;e.dlg=k;e.tDlg=s.t;if(!e.vistos.includes(k))e.vistos.push(k);s.ev.push({t:'dialogo',p:e.yo,id:k});};
/* Una decisión a la vez, en el orden en que están escritas. esp: segundos desde la anterior (PAUSA por defecto).
   hasta(s): ya no tiene sentido. antes(s): prepara la escena y devuelve los segundos que faltan. rep: puede repetirse. */
/* una decisión cuyas opciones cuestan todas algo espera a que haya con qué pagar alguna */
V.puede=(s,g)=>g.op.some(o=>!o.si||o.si(s));
V.agenda=(s,DLG,PAUSA=170)=>{const e=s.esc;if(e.dlg||e.toma!==undefined)return;const TR=e.tregua>s.t;
 if(e.prep&&!TR){if(s.t>=e.prep[1]){const k=e.prep[0];e.prep=0;V.abre(s,k);}return;}
 for(const k in DLG){const g=DLG[k];if(e.calma>s.t||g.fin||g.yo!==e.yo||!g.rep&&e.vistos.includes(k)||e.vistos.length&&s.t-e.tDlg<(g.esp===undefined?PAUSA:g.esp))continue;if(TR&&!g.tr)continue;if(g.hasta&&g.hasta(s))continue;
  if(g.si(s)&&V.puede(s,g)){if(g.antes){e.prep=[k,s.t+g.antes(s)];e.vistos.push(k);}else V.abre(s,k);return;}}};
/* La guerra ha acabado: cartel, unos segundos para verlo y epílogo fuera del mapa */
V.toma=(s,como,esp)=>{const e=s.esc;if(e.toma!==undefined)return false;e.toma=s.t;e.como=como;e.espera=esp===undefined?15:esp;e.dlg=null;e.prep=0;e.tregua=1e9;if(como==='alcazar')e[RQ.ESC[e.id].barras[1-e.yo]]=0;V.quieta(s);V.cartel(s,como);return true;};
V.epilogo=(s,DLG,remata)=>{const e=s.esc;if(s.fin||e.dlg)return;if(!e.epi){if(s.t-e.toma<e.espera)return;e.epi=1;}
 if(!e.salta)for(const k in DLG){const g=DLG[k];if(g.fin&&g.yo===e.yo&&!e.vistos.includes(k)&&g.si(s)){V.abre(s,k);return;}}remata(s);};
/* los edificios de p pasan a enseñar el pendón del otro; rinde: sus soldados dejan las armas */
V.pendones=(s,p,b)=>{for(const x of s.eds)if(x.p===p&&x.hp>0)x.pn=b;};
V.rinde=(s,p)=>V.marcha(s,s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&!u.heroe));
/* medidores a partir de causas(s,p) */
/* ---- parlamento: tregua o recados, condiciones y ruptura ---- */
V.parla=s=>s.esc.tregua>s.t||s.esc.tCond>0;
V.pacta=(s,d)=>{const e=s.esc;d=e.ntr?Math.round(d*.6):d;e.ntr=1;e.tregua=s.t+d;e.tCond=s.t+d-10;e.tTreg=s.t;V.quieta(s);V.not(s,'tregua',null,'cuerno');};
V.recados=(s,d)=>{s.esc.tCond=s.t+d;V.hec(s,'sin_tregua');V.not(s,'sin_tregua',null);};
V.rompe=(s,m,d)=>{const e=s.esc;e.tregua=0;e.tCond=0;e.tNo=s.t+(d||150);if(m)V.not(s,m,null,'cuerno');};
/* ¿quieren hablar? v: barra de quien pide; base: umbral en el centro de la fama. Al conciliador le hablan antes; al implacable, más tarde. */
V.habla=(s,v,base,k=.3)=>!V.parla(s)&&!(s.esc.tNo>s.t)&&v<=lim((s.esc.dura?base*.55:base)-(s.esc.fama-50)*k,12,75);
V.mesa=s=>s.esc.tCond>0&&s.t>s.esc.tCond;
/* margen para condiciones duras: a un implacable le aceptan más */
V.tope=(s,b)=>b+(s.esc.fama-50)*.2;
/* la barra del rival a cero: piden condiciones al momento */
/* tercera vez que la ciudad se queda sin fuerzas: abre las puertas sin pedir nada */
V.entran=s=>{const e=s.esc;V.not(s,'entran',true,'cuerno');if(!V.toma(s,'alcazar',9))return;e.modo=e.id==='toledo'?'alcazar':'asalto';V.fama(s,16);if(e.yo===0){V.rinde(s,1);V.pendones(s,1,'castilla');}};
V.rendidos=(s,v,f)=>{const e=s.esc;if(v>0||V.parla(s)||e.dlg||e.toma!==undefined||e.tNo>s.t)return;if(e.nrend>1){V.entran(s);return;}e.nrend=(e.nrend||0)+1;V.not(s,'rendidos',true,'cuerno');V.quieta(s);e.tregua=s.t+60;e.tCond=s.t+4;e.tTreg=-999;if(f)f(s);};
V.enmercado=s=>s.esc.tregua>s.t&&s.t-s.esc.tTreg>60&&s.esc.tCond-s.t>30;
/* ---- el reloj de cada capítulo ----
 esc.cal es la fecha de la historia: avanza RIT por segundo de juego y se para en las treguas. E.historia(s) corre una vez por unidad de cal. */
V.cal=s=>s.esc.cal||0;
/* quien defiende una plaza no gana en tres minutos quemando el real: las tres primeras veces acude toda la hueste a salvarlo */
/* y quien cerca tampoco gana a los ocho minutos: las dos primeras veces, la villa entera sube a defender el castillo */
V.alcastillo=s=>{const e=s.esc;if(e.yo!==0||RQ.ESC[e.id].barras[1]!=='animo'||(e.ncast||0)>1||s.t>960)return;const c=s.eds.find(b=>b.p===1&&b.slot==='alcazar'&&b.hp>0);if(!c||c.hp>c.hpMax*.5)return;e.ncast=(e.ncast||0)+1;c.hp=c.hpMax;for(const[k,n]of[['lancero',8],['tirador',5]])for(let i=0;i<n;i++){const l=s.libreCerca(c.cx+(i%5)-2|0,c.cy+3+(i/5|0)|0);if(l){const u=s.unidad(1,k,l.x+.5,l.y+.5);s.orden(1,[u.id],{t:'atacarmover',x:c.cx,y:c.cy+2});}}V.not(s,'alcastillo',false,'cuerno');};
V.alreal=s=>{const e=s.esc,c=e.yo===1&&e.campo0&&V.vivo(s,e.campo0);if(!c||c.hp>c.hpMax*.6||(e.nreal||0)>2)return;e.nreal=(e.nreal||0)+1;c.hp=c.hpMax;for(const[k,n]of[['lancero',8],['tirador',5],['pesada',4]])for(let i=0;i<n;i++){const l=s.libreCerca(c.cx+(i%5)-2|0,c.cy+3+(i/5|0)|0);if(l){const u=s.unidad(0,k,l.x+.5,l.y+.5);s.orden(0,[u.id],{t:'atacarmover',x:c.cx,y:c.cy});}}V.not(s,'alreal',false,'cuerno');};
/* quien no manda nada durante dos minutos pierde la confianza de los suyos, y el rival se crece. Así no se gana un capítulo sin jugarlo */
V.OCIO=['toledo','cuenca','borriana','valencia'];
V.ocioso=s=>s.t-(s.esc.tAct||0)>120;
V.ocio=s=>{if(!V.ocioso(s))return;const e=s.esc,yo=e.yo;V.bar(s,yo,-.13);V.bar(s,1-yo,.11);if(!(e.tOcio>s.t)){e.tOcio=s.t+150;s.ev.push({t:'noticia',p:yo,txt:'Los tuyos esperan órdenes y empiezan a impacientarse',bien:false,son:'alarma'});}};
V.reloj=(E,o)=>s=>{const e=s.esc;if(s.fin)return;if(e.cal===undefined){e.cal=0;for(const k of['h0','h1','hb','hn','hd','hp','hs']){const u=V.vivo(s,e[k]);if(u&&u.p===e.yo&&!u.ali&&!u.act)u.act='def';}}if(o.real&&o.real(s)||s.fin)return;
 if(e.toma!==undefined){if(o.tras)o.tras(s);V.epilogo(s,E.DLG,o.remata);return;}
 const TR=e.tregua>s.t;e.ac=(e.ac||0)+(typeof o.rit==='function'?o.rit(s):o.rit);if(e.ac>=1){e.ac-=1;if(!TR){e.cal++;if(E.ocio||V.OCIO.includes(e.id))V.ocio(s);o.historia(s);if(s.fin||e.toma!==undefined)return;}}
 if(TR&&o.raya)for(const[c,r,d]of o.raya(s)){const L=s.uds.filter(u=>u.p===e.yo&&u.hp>0&&u.slot!=='aldeano'&&!u.s.mar&&Math.hypot(u.x-c.x,u.y-c.y)<r);if(L.length){s.orden(e.yo,L.map(u=>u.id),{t:'mover',x:d.x,y:d.y},false,true);if(!(e.xlej>s.t)){e.xlej=s.t+20;V.not(s,'lejos',null);}}}
 V.alreal(s);V.alcastillo(s);V.avisa(s);V.agenda(s,E.DLG,o.pausa);};
V.resuelve=(s,k,i)=>{const e=s.esc,D=RQ.ESC[e.id].DLG,o=D[k]&&D[k].op[i];if(!o||e.dlg!==k||(o.si&&!o.si(s)))return false;e.dlg=null;e.tDlg=s.t;if(D[k].cond)e.tCond=0;o.h(s);return true;};
/* capítulos de batalla: separa las decisiones de antes y las de durante, que van más seguidas */
V.batalla=(DLG,en)=>{for(const k in DLG){const g=DLG[k],f=g.si;if(g.fin||!f)continue;g.si=g.bat?s=>en(s)&&f(s):s=>!en(s)&&f(s);if(g.bat&&g.esp===undefined)g.esp=10;}};
/* fin de la batalla: los vencidos huyen hacia (x,y) durante unos segundos */
V.derrota=(s,como,p,x,y,esp)=>{if(!V.toma(s,como,esp===undefined?9:esp))return;const L=s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&!u.s.mar);if(L.length)s.orden(p,L.map(u=>u.id),{t:'mover',x,y},false,true);};
/* en tregua el rival tampoco se mueve */
V.sordo=C=>{const P=C.prototype.paso;C.prototype.paso=function(){const e=this.s.esc;if(e&&(e.tregua>this.s.t||e.toma!==undefined))return;P.call(this);};};
V.NOT={alcastillo:'La villa entera sube a defender el castillo',entran:'Ya nadie defiende la muralla. Abren las puertas sin pedir nada',alreal:'Toda la hueste corre a defender el campamento del rey',tregua:'Tregua: durante unos días nadie pelea',sin_tregua:'Se habla, pero la guerra sigue',rota:'¡La tregua se ha roto!',rendidos:'Ya no pueden más: aceptarán lo que les pidas',niega:'No hay acuerdo. Vuelve la guerra',lejos:'Hay tregua: tus soldados no pueden acercarse a ellos'};
/* textos: añade consejeros (c), avisos y desenlaces (o:[[riesgo,desenlace],…]) a las escenas de un capítulo */
V.cose=(D,X)=>{for(const k in X){const q=D[k],x=X[k];if(!q)throw Error('cose '+k);if(x.c)q.cons=x.c;for(const y of['t','alt','n','h','oculta','fe'])if(y in x)q[y]=x[y];(x.o||[]).forEach((o,i)=>{if(o[0]!==null)q.o[i][1]=o[0];q.o[i][3]=o[1];if(o[2]!==undefined)q.o[i][0]=o[2];});}};
V.medidores=(E,LUG)=>s=>{const e=s.esc,f=p=>[p===e.yo?'Los tuyos':'Ellos',e[E.barras[p]],'<b>'+(p===e.yo?'Los tuyos: ':'Ellos: ')+LUG[p]+'</b>'+((E.ocio||V.OCIO.includes(e.id))&&p===e.yo&&e.toma===undefined&&!(e.tregua>s.t)&&V.ocioso(s)?[['Nadie les da órdenes',-2]]:[]).concat(E.causas(s,p)).map(c=>'<p>'+(c[1]>0?'▲ ':c[1]<0?'▼ ':'· ')+c[0]+'</p>').join('')+'<p style="margin-top:6px">'+(E.pieBarra||'El primero que llegue a cero cede.')+'</p>'];return[f(e.yo),f(1-e.yo)];};
/* avisa al bajar de 34 y de 16, con la causa que más pesa */
V.avisa=s=>{const e=s.esc,E=RQ.ESC[e.id],v=e[E.barras[e.yo]],g=v<16?2:v<34?1:0;if(g>(e.av||0)){e.av=g;const c=E.causas(s,e.yo).filter(c=>c[2]).sort((a,b)=>a[1]-b[1])[0];s.ev.push({t:'noticia',p:e.yo,txt:(g>1?'¡Los tuyos están a punto de rendirse!':'Los tuyos empiezan a flaquear.')+(c?' Lo que más pesa: '+c[2]:''),bien:false,son:'alarma'});}else if(v>42)e.av=0;};
/* quien defiende gana porque los otros se van: cartel, unos segundos y epílogo propio (escena libre1) */
V.libre=(s,m,x,y)=>{if(s.esc.toma!==undefined)return;s.esc.libre=m;V.derrota(s,m,0,x,y,10);};
V.bajas=(s,kp,kr)=>{const e=s.esc;e.perd=e.perd||[0,0];e.caen=e.caen||[-99,-99];for(const p of[0,1]){const n=s.jug[p].est.perdidas-e.perd[p];e.perd[p]+=n;if(n>0){e.caen[p]=s.t;V.bar(s,p,-(p===e.yo?kp:kr)*n);}}};
/* quien espera la batalla en su campamento puede ir a buscarla: con doce soldados junto a las tiendas del otro ya ha empezado */
V.asalta=(s,c,r=20)=>s.uds.filter(u=>u.p===1&&u.hp>0&&u.slot!=='aldeano'&&!u.ali&&Math.hypot(u.x-c.x,u.y-c.y)<r).length>=12;
V.caidos=(s,p)=>s.esc.caen&&s.t-s.esc.caen[p]<45;
V.muertos=(s,a,b)=>'Han muerto '+s.jug[0].est.perdidas+' '+a+' y '+s.jug[1].est.perdidas+' '+b+'.';
})();
