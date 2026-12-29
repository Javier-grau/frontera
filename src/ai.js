(function(){const Math=globalThis.RQ.MATE;
const RQ = globalThis.RQ, D = RQ.DATA;
// La IA usa las mismas órdenes que el jugador. En difícil recolecta un 20 % más; en fácil, un 25 % menos.
const NIV={facil:{mult:.75,ald:18,ataque:7,cada:3,maxTropa:20,cercas:0,desde:600,respiro:100},normal:{mult:1,ald:30,ataque:9,cada:1.5,maxTropa:48,cercas:2,desde:0,respiro:14},dificil:{mult:1.2,ald:38,ataque:10,cada:1,maxTropa:62,cercas:4,desde:0,respiro:8}};
class IA{
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=NIV[nivel]||NIV.normal;this.j=sim.jug[p];this.j.mult=this.n.mult;this.r=RQ.rngDe((sim.op.semilla||1)*7+p*13+5);this.sig=.5+p*.13;this.ejer=[];this.meta=null;this.codicia=.15+this.r()*.35;this.expl=0;this.cercas=[];this.tCerca=0;}
 paso(){if(this.s.fin||this.s.t<this.sig)return;this.sig=this.s.t+this.n.cada;this.decide();this.economia();this.obras();this.cerca();this.tropa();if(this.s.esc&&RQ.ESC[this.s.esc.id].caza)RQ.ESC[this.s.esc.id].caza(this.s,this.p);this.guerra();}
 mis(f){return this.s.uds.filter(u=>u.p===this.p&&u.hp>0&&f(u));}
 ed(slot,hecho=true){return this.s.eds.filter(e=>e.p===this.p&&e.slot===slot&&(!hecho||e.obra>=1));}
 decide(){const s=this.s,j=this.j;for(const id of j.pend.slice()){const v=s.ents.get(id);const casa=j.casa;const riv=s.jug[1-this.p].casa;const dm=Math.hypot(v.cx-casa.x,v.cy-casa.y),de=Math.hypot(v.cx-riv.x,v.cy-riv.y);
   let q='capitulacion';if(de<dm*.7&&j.palabra>55&&this.r()<this.codicia)q='saqueo';else if(j.res.oro<150&&j.puntos<3&&this.r()<.45)q='parias';s.decidir(this.p,id,q);}
  for(const v of s.villas)if(v.p===this.p&&v.estado==='parias'&&j.res.oro>350&&j.res.alimento>150)s.anexionar(this.p,v.id);}
 reparto(){const e=this.j.epoca,j=this.j;const w=e===1?{alimento:.56,madera:.36,oro:.08,piedra:0}:e===2?{alimento:.48,madera:.26,oro:.18,piedra:.08}:{alimento:.46,madera:.2,oro:.26,piedra:.08};
  for(const r in w){if(j.res[r]>700)w[r]*=.35;else if(j.res[r]>450)w[r]*=.7;}return w;}
 economia(){
  const s=this.s,j=this.j,p=this.p;const ald=this.mis(u=>u.slot==='aldeano');const alc=this.ed('alcazar');
  for(const a of alc){const enC=a.cola.filter(q=>q.k==='u').length;const ahorra=j.epoca<3&&ald.length>=(j.epoca===1?15:26);if(ald.length+enC<this.n.ald&&enC<2&&!(ahorra&&a.cola.length))if(!(ahorra&&j.res.alimento<D.EPOCA_COSTE[j.epoca+1].coste.alimento+50))s.producir(p,a.id,'aldeano');
   if(j.epoca<3&&ald.length>=(j.epoca===1?14:24)*Math.min(1,this.n.ald/30)&&!j.enCurso.has('epoca')&&this.ed('cuartel').length)s.investigar(p,a.id,'epoca');}
  const w=this.reparto(),cu={alimento:0,madera:0,oro:0,piedra:0},libres=[];
  for(const u of ald){if(!u.o)libres.push(u);else if(u.o.t==='recolectar'){const r=u.carga||(u.o.tipo==='huerta'?'alimento':D.NODO[u.o.tipo]&&D.NODO[u.o.tipo].r);if(r)cu[r]++;}}
  const tot=Math.max(1,ald.length);const falta=()=>{let m=null,md=-1e9;for(const r in w){const d=w[r]-cu[r]/tot;if(w[r]>0&&d>md){md=d;m=r;}}return[m,md];};
  if(!libres.length&&this.r()<.35){const[r,d]=falta();if(d>.12){let ex=null,mx=.08;for(const q in cu){const e=cu[q]/tot-w[q];if(e>mx){mx=e;ex=q;}}if(ex){const u=ald.find(u=>u.o&&u.o.t==='recolectar'&&u.carga===ex&&u.cant<2);if(u)libres.push(u);}}}
  for(const u of libres){const[r]=falta();if(!r)break;if(this.manda(u,r))cu[r]++;else{for(const q of['alimento','madera','oro','piedra'])if(q!==r&&this.manda(u,q)){cu[q]++;break;}}}
 }
 manda(u,r){const s=this.s,p=this.p;let m=null,md=1e9;const c=this.j.casa;
  for(const n of s.nodos){if(n.r!==r||n.q<=0||!this.j.exp[n.y*s.N+n.x]||this.pisa&&!this.pisa(n.x,n.y))continue;const d=Math.hypot(n.cx-u.x,n.cy-u.y)*.4+this.distDeja(n,r)*1.6+(n.uso||0);if(d<md){md=d;m=n;}}
  if(r==='alimento'){const h=this.ed('huerta').find(e=>e.gente<2&&this.s.uds.filter(q=>q.o&&q.o.id===e.id).length<2);if(h&&(md>12))m=h;else if(md>30)m=h||null;}
  if(!m||(m.k==='n'&&md>46))return false;s.orden(p,[u.id],{t:'recolectar',id:m.id});return true;}
 distDeja(n,r){let m=1e9;for(const e of this.s.eds)if(e.p===this.p&&e.s.deja&&e.s.deja.includes(r))m=Math.min(m,this.s.distRect(n.cx,n.cy,e));for(const v of this.s.villas)if(v.p===this.p&&v.estado==='capitulada')m=Math.min(m,this.s.distRect(n.cx,n.cy,v));return m;}
 sitio(slot,cx,cy,rmin,rmax,aire=1){const s=this.s,w=RQ.edi(this.j.bando,slot).w;let m=null,md=1e9;for(let i=0;i<90;i++){const a=this.r()*6.283,r=rmin+this.r()*(rmax-rmin);const x=Math.round(cx+Math.cos(a)*r-w/2),y=Math.round(cy+Math.sin(a)*r-w/2);if(!s.cabe(this.p,slot,x,y))continue;let ok=true;for(let yy=-aire;yy<w+aire&&ok;yy++)for(let xx=-aire;xx<w+aire;xx++){const o=s.ocup[(y+yy)*s.N+x+xx];if(o){const e=s.ents.get(o);if(e&&e.k==='e'||slot!=='almacen'&&slot!=='molino'){ok=false;break;}}}if(!ok)continue;const d=Math.hypot(x+w/2-cx,y+w/2-cy);if(d<md){md=d;m={x,y};}}return m;}
 obra(slot,cx,cy,rmin,rmax,n=2,aire=1){const s=this.s,j=this.j;const e=RQ.edi(j.bando,slot);if(j.epoca<e.ep||!s.puede(j,e.coste))return false;const q=this.sitio(slot,cx,cy,rmin,rmax,aire);if(!q)return false;const ald=this.mis(u=>u.slot==='aldeano'&&(!u.o||u.o.t==='recolectar')).sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y)).slice(0,n);if(!ald.length)return false;const r=s.construir(this.p,slot,q.x,q.y,ald.map(u=>u.id));return!!r.e;}
 obras(){
  const s=this.s,j=this.j,c=j.casa,p=this.p;const enObra=s.eds.filter(e=>e.p===p&&e.obra<1&&!e.s.muro);const muO=s.eds.find(e=>e.p===p&&e.obra<1&&e.s.muro);if(muO&&!s.uds.some(u=>u.p===p&&u.o&&u.o.t==='construir'&&(s.ents.get(u.o.id)||{s:{}}).s.muro)&&!s.uds.some(u=>u.p!==p&&u.slot!=='aldeano'&&Math.hypot(u.x-muO.cx,u.y-muO.cy)<12)){const u=this.mis(u=>u.slot==='aldeano'&&(!u.o||u.o.t==='recolectar')).sort((a,b)=>Math.hypot(a.x-muO.cx,a.y-muO.cy)-Math.hypot(b.x-muO.cx,b.y-muO.cy)).slice(0,3);if(u.length)s.orden(p,u.map(q=>q.id),{t:'construir',id:muO.id});}
  for(const e of enObra)if(!s.uds.some(u=>u.p===p&&u.o&&u.o.t==='construir'&&u.o.id===e.id)){const u=this.mis(u=>u.slot==='aldeano'&&(!u.o||u.o.t==='recolectar')).sort((a,b)=>Math.hypot(a.x-e.cx,a.y-e.cy)-Math.hypot(b.x-e.cx,b.y-e.cy)).slice(0,2);if(u.length)s.orden(p,u.map(q=>q.id),{t:'construir',id:e.id});}
  if(enObra.length>=3)return;const n=k=>this.ed(k,false).length;const ald=this.mis(u=>u.slot==='aldeano').length;
  const casasEn=enObra.filter(e=>e.slot==='casa').length;if(j.pobMax<D.POB_TOPE&&j.pobMax+casasEn*5-j.pob<(j.epoca===1?4:8)&&casasEn<2){if(this.obra('casa',c.x,c.y,5,14,1))return;if(j.res.madera<30)return;}
  // puntos de depósito
  for(const[r,slot]of[['madera','almacen'],['oro','almacen'],['alimento','molino'],['piedra','almacen']]){if(r==='piedra'&&j.epoca<2)continue;if(r==='oro'&&ald<9)continue;let m=null,md=1e9;for(const q of s.nodos)if(q.r===r&&q.q>40&&j.exp[q.y*s.N+q.x]&&(r!=='alimento'||q.tipo!=='x')){const d=Math.hypot(q.cx-c.x,q.cy-c.y);if(d<md&&d<26){md=d;m=q;}}if(m&&this.distDeja(m,r)>5.2&&!enObra.some(e=>e.slot===slot)){if(this.obra(slot,m.cx,m.cy,1.4,4.5,2,1))return;}}
  if(n('molino')<1&&ald>=8){if(this.obra('molino',c.x,c.y,5,10))return;}
  if(!n('cuartel')&&ald>=9){if(this.obra('cuartel',c.x,c.y,6,13,3))return;if(j.res.madera<150)return;}
  const alimN=s.nodos.filter(q=>q.r==='alimento'&&Math.hypot(q.cx-c.x,q.cy-c.y)<16).reduce((a,q)=>a+q.q,0);const quiero=Math.min(11,Math.ceil(ald*.24));if((alimN<700||ald>14)&&n('huerta')<quiero){const mo=this.ed('molino')[0];const b=mo&&this.r()<.5?{x:mo.cx,y:mo.cy}:c;if(this.obra('huerta',b.x,b.y,3.5,9,1,0))return;}
  if(j.epoca>=2){if(!n('caballeriza')){if(this.obra('caballeriza',c.x,c.y,6,15,3))return;}else if(!n('templo')){if(this.obra('templo',c.x,c.y,6,15,3))return;}else if(!n('mercado')&&j.res.madera>260){if(this.obra('mercado',c.x,c.y,6,16,2))return;}
   if(j.res.piedra>220&&n('torre')<3){const v=s.villas.find(v=>v.p===p&&v.estado==='capitulada'&&!this.ed('torre',false).some(t=>Math.hypot(t.cx-v.cx,t.cy-v.cy)<8));const b=v?{x:v.cx,y:v.cy}:c;if(this.obra('torre',b.x,b.y,4,7,2))return;}
   if(j.res.madera>420&&n('cuartel')<2)if(this.obra('cuartel',c.x,c.y,6,16,3))return;}
  if(j.epoca>=3){if(!n('taller')){if(this.obra('taller',c.x,c.y,6,16,3))return;}if(j.res.madera>450&&n('caballeriza')<2)if(this.obra('caballeriza',c.x,c.y,6,17,3))return;}
  // repoblar
  const des=s.villas.filter(v=>v.estado==='despoblada').sort((a,b)=>Math.hypot(a.cx-c.x,a.cy-c.y)-Math.hypot(b.cx-c.x,b.cy-c.y))[0];if(des&&ald>14&&s.puede(j,D.VILLA.repoblar.coste)&&!this.mis(u=>u.o&&u.o.t==='repoblar').length){const hay=s.uds.some(u=>u.p!==p&&u.slot!=='aldeano'&&Math.hypot(u.x-des.cx,u.y-des.cy)<8);if(!hay){const u=this.mis(u=>u.slot==='aldeano'&&u.o&&u.o.t==='recolectar').slice(0,s.genteRepoblar(p));s.orden(p,u.map(q=>q.id),{t:'repoblar',id:des.id});}}
  // técnicas
  const inv=(slot,t)=>{const e=this.ed(slot)[0];if(e&&e.cola.length<2&&!j.tec.has(t)&&!j.enCurso.has(t))s.investigar(p,e.id,t);};
  if(ald>16){inv('almacen','herramientas');if(n('huerta')>2)inv('molino','regadio');}if(j.epoca>=2&&!(j.epoca===2&&j.res.oro<300&&ald>=24)){inv('cuartel','forja');inv('cuartel','cotas');if(s.villas.some(v=>v.p===p))inv('alcazar','fueros');}if(j.epoca>=3)inv('alcazar','traductores');
  if(this.ed('mercado').length){for(const r of['madera','alimento','piedra'])if(j.res[r]>650&&j.res.oro<300)s.comerciar(p,r,false);}
 }
 /* Amuralla sus villas con dos puertas hacia casa, repara y vuelve a cerrar las brechas */
 cerca(){const s=this.s,j=this.j,p=this.p;if(s.esc||!this.n.cercas||j.epoca<2||s.t<this.tCerca)return;this.tCerca=s.t+6;const tr=s.eds.filter(e=>e.p===p&&e.s.muro);
  const lib=(x,y,n)=>this.mis(u=>u.slot==='aldeano'&&(!u.o||u.o.t==='recolectar')).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,n).filter(u=>Math.hypot(u.x-x,u.y-y)<34);
  const peligro=(x,y)=>s.uds.some(u=>u.p!==p&&u.slot!=='aldeano'&&Math.hypot(u.x-x,u.y-y)<13);
  const rota=tr.find(e=>e.obra>=1&&e.hp<e.hpMax*.65&&!peligro(e.cx,e.cy));if(rota&&!s.uds.some(u=>u.o&&u.o.t==='construir'&&u.o.id===rota.id)){const u=lib(rota.cx,rota.cy,1);if(u.length)s.orden(p,u.map(q=>q.id),{t:'construir',id:rota.id});}
  if(j.res.piedra<60||tr.some(e=>e.obra<1)&&j.res.piedra<200)return;
  for(const c of this.cercas){const v=s.ents.get(c.v);if(!v||v.p!==p||v.estado!=='capitulada'||peligro(v.cx,v.cy))continue;if(this.traza(v,lib))return;}
  if(this.cercas.filter(c=>{const v=s.ents.get(c.v);return v&&v.p===p;}).length>=this.n.cercas||j.res.piedra<230)return;const r=s.jug[1-p].casa;
  const v=s.villas.filter(v=>v.p===p&&v.estado==='capitulada'&&!this.cercas.some(c=>c.v===v.id)&&!peligro(v.cx,v.cy)).sort((a,b)=>Math.hypot(a.cx-r.x,a.cy-r.y)-Math.hypot(b.cx-r.x,b.cy-r.y))[0];if(v){this.cercas.push({v:v.id});this.traza(v,lib);}}
 traza(v,lib){const s=this.s,p=this.p,j=this.j,q=p?-1:1,a=v.x-2,b=v.x+5,c=v.y-2,d=v.y+5;const pu=q>0?[[v.x-3,v.y+1],[v.x+1,v.y-3]]:[[v.x+5,v.y+1],[v.x+1,v.y+5]];const nu=[];
  const enP=(x,y)=>pu.some(g=>x>=g[0]&&x<g[0]+2&&y>=g[1]&&y<g[1]+2);const cp=RQ.edi(j.bando,'puerta').coste,cm=RQ.edi(j.bando,'muralla').coste;
  for(const g of pu){const o=s.ents.get(s.ocup[g[1]*s.N+g[0]]);if(o&&o.slot==='puerta')continue;if(!s.cabe(p,'puerta',g[0],g[1]))continue;if(!s.puede(j,cp))return nu.length>0;const r=s.construir(p,'puerta',g[0],g[1],null);if(r.e)nu.push(r.e);}
  for(let k=0;k<8;k++)for(const[x,y]of[[a+k,c],[b,c+k],[b-k,d],[a,d-k]]){if(enP(x,y)||!s.cabe(p,'muralla',x,y)||!s.puede(j,cm)||j.res.piedra<30)continue;const r=s.construir(p,'muralla',x,y,null);if(r.e)nu.push(r.e);}
  if(!nu.length)return false;const g=lib(v.cx,v.cy,4);g.forEach((u,i)=>s.orden(p,[u.id],{t:'construir',id:nu[(i*nu.length/g.length)|0].id}));return true;}
 tropa(){
  const s=this.s,j=this.j,p=this.p;const ej=this.mis(u=>u.slot!=='aldeano');if(ej.length>=this.n.maxTropa)return;const ald=this.mis(u=>u.slot==='aldeano').length;
  const guarda=j.epoca<3&&ald>=(j.epoca===1?14:24)&&!j.enCurso.has('epoca')&&ej.length>=(j.epoca===1?4:12);if(guarda&&j.res.alimento<D.EPOCA_COSTE[j.epoca+1].coste.alimento+120)return;if(ald<9)return;
  const cnt={};for(const u of ej)cnt[u.slot]=(cnt[u.slot]||0)+1;const q=(slot,max)=>{if((cnt[slot]||0)>=max)return;const en=D.UNI[slot].en;for(const e of this.ed(en))if(e.cola.length<2){if(!s.producir(p,e.id,slot).error)cnt[slot]=(cnt[slot]||0)+1;}};
  const riv=s.uds.filter(u=>u.p!==p&&s.ve(p,u.x,u.y));const cab=riv.filter(u=>u.s.clase==='caballeria').length;
  if(j.epoca>=3){const mu=s.eds.filter(e=>e.p!==p&&e.s.muro).length;q('asedio',mu>12?5:3);q('elite',14);q('pesada',16);}if(j.epoca>=2){q('tirador',cab>4?8:14);q('ligera',j.epoca===2?8:5);}q('lancero',j.epoca===1?8:j.epoca===2?12+cab:8+cab);
 }
 guerra(){
  const s=this.s,j=this.j,p=this.p,c=j.casa;const ej=this.mis(u=>u.slot!=='aldeano');if(!ej.length)return;
  // defensa
  let am=null,md=1e9;for(const u of s.uds){if(u.p===p||(u.slot==='aldeano'))continue;for(const e of s.eds)if(e.p===p){const d=s.distRect(u.x,u.y,e);if(d<9){const dd=Math.hypot(u.x-c.x,u.y-c.y);if(dd<md){md=dd;am=u;}break;}}}
  if(!am)for(const v of s.villas)if(v.p===p&&s.t-v.enojo[1-p]<5){am={x:v.cx,y:v.cy+3};break;}
  if(am){if(s.t-(this.tDef||-9)>4){this.tDef=s.t;const g=ej.filter(u=>!u.o||u.o.auto||u.o.t!=='atacar'||Math.hypot(u.x-am.x,u.y-am.y)<30);s.orden(p,g.filter(u=>!(u.o&&(u.o.t==='atacar'&&u.o.auto||u.obj))).map(u=>u.id),{t:'atacarmover',x:am.x,y:am.y});}this.meta=null;return;}
  // objetivo en curso
  if(this.meta){const v=s.ents.get(this.meta.id);const g=ej.filter(u=>this.ejer.includes(u.id));const viva=v&&(v.k==='v'?(v.p!==p&&v.estado!=='despoblada'&&v.rendida<0):v.hp>0);
   if(!viva||!g.length||g.length<this.meta.n*.35){if(viva&&g.length){s.orden(p,g.map(u=>u.id),{t:'mover',x:c.x+(p?-6:6),y:c.y+(p?-6:6)});}this.meta=null;this.descanso=s.t+this.n.respiro;return;}
   const cx=g.reduce((a,u)=>a+u.x,0)/g.length,cy=g.reduce((a,u)=>a+u.y,0)/g.length;const d=Math.hypot(cx-v.cx,cy-v.cy);
   if(this.meta.f===0&&(d<9||s.t-this.meta.t>45)){this.meta.f=1;}
   if(this.meta.f===1){const o=g.filter(u=>!u.o||(u.o.auto&&!(s.ents.get(u.o.id)||{}).slot));if(o.length)s.orden(p,o.map(u=>u.id),{t:'atacar',id:v.id});if(s.t-this.meta.t>160){this.meta=null;}}
   return;}
  if(s.t<Math.max(this.n.desde,this.descanso||0))return;
  const min=this.n.ataque+(j.epoca-1)*5;if(ej.length<min){const lej=ej.filter(u=>!u.o&&Math.hypot(u.x-c.x,u.y-c.y)>15);if(lej.length)s.orden(p,lej.map(u=>u.id),{t:'atacarmover',x:c.x+(p?-6:6),y:c.y+(p?-6:6)});return;}
  let best=null,bm=1e9;if(s.esc){best=RQ.ESC[s.esc.id].objetivo(s,p,j,ej);}else for(const v of s.villas){if(v.p===p||v.estado==='despoblada')continue;let d=Math.hypot(v.cx-c.x,v.cy-c.y)+(v.p>=0?(s.jug[v.p].puntos>=3.5?-25:10):0)+this.r()*6;if(d<bm){bm=d;best=v;}}
  const fuerte=ej.length>=min*1.9&&j.epoca>=3&&ej.some(u=>u.slot==='asedio');const mios=j.puntos;if(!s.esc&&(!best||(fuerte&&mios>=2&&this.r()<.5))){const r=s.eds.filter(e=>e.p!==p&&e.slot==='alcazar')[0];if(r&&(fuerte||!best))best=r;}
  if(!best)return;this.ejer=ej.map(u=>u.id);this.meta={id:best.id,f:0,t:s.t,n:ej.length};const a=Math.atan2(c.y-best.cy,c.x-best.cx);s.orden(p,this.ejer,{t:'atacarmover',x:best.cx+Math.cos(a)*6.5,y:best.cy+Math.sin(a)*6.5});
 }
}
RQ.IA=IA;RQ.NIV=NIV;
})();
