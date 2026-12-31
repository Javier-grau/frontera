(function(){const Math=globalThis.RQ.MATE;
/* PARTIDA LIBRE: el mar. Puerto, pesca, combate naval, y embarcar y desembarcar tantas veces como haga falta.
   Un barco usa las mismas órdenes que la tropa; mientras le toca moverse, `_mar` hace que solo el agua sea paso. */
const RQ=globalThis.RQ,D=RQ.DATA,X=RQ.LIBRE,T=RQ.T,DT=1/D.TPS,H=Math.hypot,L=RQ.LORE;
const c=(a=0,m=0,p=0,o=0)=>({alimento:a,madera:m,piedra:p,oro:o});
D.NODO.pez={r:'pesca',q:320};D.REC.pez=(D.REC.oveja||.45)*1.05;
Object.assign(X.UNI,{
 pesquero:{clase:'nave',mar:1,hp:70,atk:0,tipo:'cuerpo',cad:9,alc:0,vel:1.7,vis:6,ac:0,ap:3,carga:16,coste:c(0,75),t:22,ep:1,en:'puerto'},
 tarida:{clase:'nave',mar:1,hp:190,atk:0,tipo:'cuerpo',cad:9,alc:0,vel:1.9,vis:7,ac:0,ap:6,cabe:20,coste:c(0,120),t:26,ep:2,en:'puerto'},
 galera:{clase:'nave',mar:1,hp:165,atk:8,tipo:'perfora',cad:1.8,alc:5.2,vel:2.3,vis:9,ac:0,ap:6,bono:{nave:3},ed2:.2,coste:c(0,90,0,35),t:26,ep:2,en:'puerto'},
 coca:{clase:'nave',mar:1,hp:340,atk:26,tipo:'asedio',cad:4.2,alc:7.2,vel:1.35,vis:9,ac:0,ap:9,proy:'piedra',vp:11,fe:1.1,cabe:8,coste:c(0,180,0,110),t:42,ep:3,en:'puerto'}});
X.NAVAL=['pesquero','tarida','galera','coca'];
X.EDI.puerto={w:3,hp:1500,coste:c(0,150),t:30,ep:1,vis:8,deja:['pesca'],hace:X.NAVAL};
D.EDI.puerto=D.EDI.puerto||{w:3,hp:1500,coste:c(0,150),t:30,ep:1,vis:8,deja:['pesca']};
X.PAGINAS[0].splice(4,0,'puerto');
const t=(id,ep,coste,tt,pre,n,nota,ef,o)=>{X.TEC[id]=Object.assign({ed:'puerto',ep,coste,t:tt,pre,n,nota,ef},o);};
t('redes',2,c(0,120,0,40),28,0,'Redes de cerco','Se echa en círculo y se tira de las dos puntas. Hay que darse prisa.','Pesca: +25 %.',{eco:{pesca:.25},ic:'red'});
t('calafates',3,c(0,220,0,100),36,0,'Calafates','Estopa y pez entre tabla y tabla. El barco que no hace agua dura más.','Barcos: +20 % de vida.',{fx:[{c:['nave'],hpx:1.2}],ic:'ancla'});
t('aparejo',3,c(120,180),34,0,'Aparejo latino','La vela de cuchillo deja ir casi contra el viento.','Barcos: +15 % de velocidad.',{fx:[{c:['nave'],velx:1.15}],ic:'vela'});
t('ballesteria',4,c(0,250,0,220),46,'calafates','Ballesteros de cofa','Disparan desde lo alto del mástil, que es donde peor se está.','Galera y nave gruesa: +20 % de daño y +0,8 de alcance.',{fx:[{s:['galera','coca'],atkx:1.2,alc:.8}],ic:'arco',niv:2});
const u=(nombre,plural,nota)=>({nombre,plural,nota});
for(const b of['castilla','andalus']){const ca=b==='castilla';Object.assign(L.unidades[b],{
 pesquero:ca?u('Barca de pesca','Barcas de pesca','Dos hombres, una red y mucha paciencia. Trae alimento al puerto.'):u('Cárabo','Cárabos','Barca pequeña de pesca y cabotaje. Trae alimento al puerto.'),
 tarida:u('Tarida','Taridas','Barco panzudo de remo y vela. Lleva tropa, caballos y máquinas, y los deja en la playa.'),
 galera:u('Galera','Galeras','Larga, baja y rápida. Dispara a barcos y a quien se acerque a la orilla. Con mala mar, mejor en puerto.'),
 coca:ca?u('Nave gruesa','Naves gruesas','Alta como una casa. Lanza piedras contra barcos y edificios de la costa, y lleva a unos pocos hombres.'):u('Qarqur','Qarqures','Nave grande de carga, armada para la guerra. Lanza piedras contra barcos y edificios de la costa.')});
 L.edificios[b].puerto=u(ca?'Puerto':'Atarazanas','Puertos',ca?'Se levanta en el agua, pegado a la orilla. Hace barcos, recibe la pesca y repara lo que esté amarrado cerca.':'Astillero junto al agua. Hace barcos, recibe la pesca y repara lo que esté amarrado cerca.');}
const IG=X.IGUAL;void IG;
class LibreMar extends RQ.Libre{
 /* ---------- aguas y tierras: a cada casilla, el número de su mar o de su isla ---------- */
 comps(){if(this._ca)return;const N=this.N,W=this._ca=new Int16Array(N*N),S=this._cn=[0];for(let k0=0;k0<N*N;k0++){if(W[k0])continue;const ag=this.ter[k0]===T.AGUA,id=S.length,P=[k0];W[k0]=id;let n=0;while(P.length){const k=P.pop(),x=k%N,y=(k/N)|0;n++;for(const[q,ok]of[[k-1,x>0],[k+1,x<N-1],[k-N,y>0],[k+N,y<N-1]])if(ok&&!W[q]&&(this.ter[q]===T.AGUA)===ag){W[q]=id;P.push(q);}}S.push(n);}}
 comp(x,y){this.comps();x|=0;y|=0;return x<0||y<0||x>=this.N||y>=this.N?0:this._ca[y*this.N+x];}
 esAgua(x,y){x|=0;y|=0;return x>=0&&y>=0&&x<this.N&&y<this.N&&this.ter[y*this.N+x]===T.AGUA;}
 /* agua de la masa `mar`, tocando la tierra `lc` (o cualquiera), lo más cerca posible de tx,ty */
 costa(mar,tx,ty,lc,max=70){this.comps();const N=this.N;tx|=0;ty|=0;let m=null,md=1e9;for(let r=0;r<=max&&r<=md+1;r++)for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx+=Math.abs(yy)===r?1:Math.max(1,2*r)){const x=tx+xx,y=ty+yy;if(x<1||y<1||x>=N-1||y>=N-1)continue;const k=y*N+x;if(this._ca[k]!==mar||this.ocup[k])continue;let ok=false;for(let b=-1;b<=1&&!ok;b++)for(let a=-1;a<=1&&!ok;a++){const q=k+b*N+a;if(this.ter[q]!==T.AGUA&&(!lc||this._ca[q]===lc)&&!this.ocup[q])ok=true;}if(!ok)continue;const d=H(xx,yy);if(d<md){md=d;m={x:x+.5,y:y+.5};}}return m;}
 /* en los ríos de los mapas con nombre no hay puertos: los vados los cortan en trozos */
 marMin(){return this.libre.rot?400:120;}
 enMar(f){const v=this._mar;this._mar=true;try{return f();}finally{this._mar=v;}}
 enTierra(f){const v=this._mar;this._mar=false;try{return f();}finally{this._mar=v;}}
 /* ---------- crear, chocar, ver ---------- */
 unidad(p,slot,x,y){const u=super.unidad(p,slot,x,y);if(u.s.mar&&(!this.esAgua(u.x,u.y)||this.ocup[(u.y|0)*this.N+(u.x|0)])){const l=this.enMar(()=>this.libreCerca(x|0,y|0,14));if(l){u.x=u.ux=l.x+.5;u.y=u.uy=l.y+.5;}}return u;}
 cabe(p,slot,x,y){if(slot!=='puerto')return super.cabe(p,slot,x,y);const w=X.EDI.puerto.w,N=this.N,j=this.jug[p];if(x<2||y<2||x+w>N-2||y+w>N-2)return false;this.comps();let mar=0;for(let b=0;b<w;b++)for(let a=0;a<w;a++){const k=(y+b)*N+x+a;if(this.ter[k]!==T.AGUA||this.ocup[k]||!j.exp[k])return false;mar=this._ca[k];}if(this._cn[mar]<this.marMin())return false;
  let or=0,sal=0;for(let i=0;i<w;i++)for(const[a,b]of[[x+i,y-1],[x+i,y+w],[x-1,y+i],[x+w,y+i]]){const k=b*N+a;if(this.ter[k]===T.AGUA)sal+=this.ocup[k]?0:1;else if(!this.ocup[k])or++;}if(!or||sal<2)return false;for(const u of this.uds)if(u.s.mar&&u.hp>0&&u.x>x-.4&&u.y>y-.4&&u.x<x+w+.4&&u.y<y+w+.4)return false;return true;}
 rej(){super.rej();for(const u of this.uds)if(u.s.mar&&u.hp>0){const k=((u.y/3)|0)*64+((u.x/3)|0);let a=this.rejilla.get(k);if(!a)this.rejilla.set(k,a=[]);a.push(u);}}
 cerca(x,y,r){const o=super.cerca(x,y,r);return this._sinMar?o.filter(u=>!u.s.mar):o;}
 distRect(x,y,e){return e.k==='u'&&e.s&&e.s.mar?H(x-e.x,y-e.y)-(e.slot==='pesquero'?.7:1.1):super.distRect(x,y,e);}
 separa(){super.separa();const B=this.uds.filter(u=>u.s.mar&&u.hp>0);if(B.length>1)this.enMar(()=>{for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const u=B[i],v=B[j],R=u.slot==='pesquero'||v.slot==='pesquero'?1.35:2.5;let dx=v.x-u.x,dy=v.y-u.y;if(Math.abs(dx)>R||Math.abs(dy)>R)continue;let d=H(dx,dy);if(d>=R||u.est==='trabajar'&&v.est==='trabajar'&&d>.6)continue;if(d<.01){dx=((u.id*37)%10-4.5)*.01||.01;dy=((v.id*53)%10-4.5)*.01;d=H(dx,dy);}const f=(R-d)/d*.12,q=w=>w.o&&(w.o.t==='desembarcar'||w.o.t==='cita')?.12:1,a=q(u),b=q(v);this.empuja(u,-dx*f*a*(b<1?2:1),-dy*f*a*(b<1?2:1));this.empuja(v,dx*f*b*(a<1?2:1),dy*f*b*(a<1?2:1));}});}
 /* ---------- combate ---------- */
 busca(u,r){if(!u.s.mar){if(u.s.alc>=2)return super.busca(u,r);this._sinMar=1;try{return super.busca(u,r);}finally{this._sinMar=0;}}if(!u.s.atk)return null;let m=null,md=1e9;const al=u.s.alc+1.2;for(const v of this.cerca(u.x,u.y,r)){if(this.amigo(v.p,u.p))continue;let d=H(v.x-u.x,v.y-u.y);if(!v.s.mar){if(d>al)continue;d+=u.slot==='coca'?4:1;}else if(!v.s.atk)d+=1.5;if(d<md){md=d;m=v;}}
  for(const e of this.eds)if(!this.amigo(e.p,u.p)&&e.hp>0&&!e.plano&&!e.s.muro){const d=this.distRect(u.x,u.y,e)+(u.slot==='coca'?.5:3);if(d<(e.slot==='puerto'?r:al)&&d<md){md=d;m=e;}}return m;}
 danio(a,sa,ob){if(ob.k!=='u'&&ob.s&&sa.ed2)return Math.max(.4,sa.atk*sa.ed2*(1-(ob.s.dur||0)));if(ob.k==='u'&&ob.s.mar&&sa.tipo==='asedio')return Math.max(1,sa.atk*.9);return super.danio(a,sa,ob);}
 mata(o,ap){this.enTierra(()=>{let rey=0;if(o.k==='u'&&o.guar&&o.guar.length){const G=o.guar;o.guar=[];for(const g of G){this.jug[o.p].est.perdidas++;if(ap>=0)this.jug[ap].est.bajas++;if(g.slot==='rey')rey=1;if(g.reli){const l=this.libreCerca(o.x|0,o.y|0,40);if(l)this.reliquia(l.x,l.y,g.reli);}}this.ev.push({t:'hunde',p:o.p,n:G.length,x:o.x,y:o.y});}super.mata(o,ap);if(rey&&this.libre.modo==='regicidio')this.cae(o.p,'regicidio');});}
 /* ---------- carga: un jinete ocupa dos sitios y una máquina, cuatro ---------- */
 bulto(k){const q=X.UNI[k].clase;return q==='asedio'?4:q==='caballeria'?2:1;}
 cabida(e){return e.k==='u'?(e.s.cabe||0)-(e.guar||[]).reduce((a,g)=>a+this.bulto(g.slot),0):super.cabida(e);}
 poblacion(){super.poblacion();for(const u of this.uds)if(u.s.mar&&u.hp>0)this.jug[u.p].pob+=1+(u.guar?u.guar.length:0);}
 almacenDe(u,r){if(r!=='pesca')return super.almacenDe(u,r);let m=null,md=1e9;const mar=this.comp(u.x,u.y);for(const e of this.eds)if(e.p===u.p&&e.slot==='puerto'&&e.obra>=1&&e.hp>0&&this.comp(e.cx,e.cy)===mar){const d=this.distRect(u.x,u.y,e);if(d<md){md=d;m=e;}}return m;}
 entrega(u){if(u.carga!=='pesca'){super.entrega(u);return;}const j=this.jug[u.p];j.res.alimento+=u.cant;j.est.recolectado+=u.cant;j.est.pesca=(j.est.pesca||0)+u.cant;u.cant=0;}
 otroNodo(u,o,r,no){if(r!=='pesca'){super.otroNodo(u,o,r,no);return;}let m=null,md=40;const mal=o.malos||[],mar=this.comp(u.x,u.y);for(const n of this.nodos)if(n.tipo==='pez'&&n.q>0&&n.id!==no&&!mal.includes(n.id)&&this.comp(n.x,n.y)===mar&&this.jug[u.p].exp[n.y*this.N+n.x]){const d=H(n.cx-u.x,n.cy-u.y)+this.uds.reduce((a,v)=>a+(v!==u&&v.o&&v.o.id===n.id?3:0),0);if(d<md){md=d;m=n;}}if(m)this.asigna(u,{t:'recolectar',id:m.id,malos:o.malos});else this.siguiente(u);}
 /* ---------- órdenes ---------- */
 orden(p,ids,o,enc,guion){const U=ids.map(i=>this.ents.get(i)).filter(u=>u&&u.k==='u'&&u.p===p),B=U.filter(u=>u.s.mar);let R=U.filter(u=>!u.s.mar);const e=o.id&&this.ents.get(o.id);
  if(B.length)this.ordenMar(p,B,o,enc,e);if(!R.length)return;
  if((o.t==='guarnecer'||o.t==='embarcar')&&e&&e.k==='u'){this.embarca(p,R,e,enc);return;}
  if(e&&e.k==='u'&&e.s.mar&&e.p!==p&&(o.t==='atacar'||o.t==='convertir')){const V=R.filter(u=>u.s.alc>=2&&u.slot!=='monje'&&!u.s.soloEdi);if(!V.length){this.avisa(p,'A un barco solo se le alcanza con flechas, piedras u otro barco.');return;}R=V;}
  if(o.t==='recolectar'&&e&&e.tipo==='pez')return;
  super.orden(p,R.map(u=>u.id),o,enc,guion);}
 ordenMar(p,B,o,enc,e){const pon=(u,q)=>{if(enc&&u.o)(u.cola=u.cola||[]).push(q);else{u.cola=null;this.asigna(u,q);}};let R=B,x=e?e.cx||e.x:o.x,y=e?e.cy||e.y:o.y;
  if(o.t==='recolectar'&&e&&e.tipo==='pez'){for(const u of B)if(u.slot==='pesquero')pon(u,{t:'recolectar',id:e.id});R=B.filter(u=>u.slot!=='pesquero');}
  else if(o.t==='depositar'&&e&&e.slot==='puerto'){for(const u of B)if(u.slot==='pesquero'&&u.cant>0)pon(u,{t:'depositar',id:e.id});return;}
  else if(o.t==='atacar'&&e){for(const u of B)if(u.s.atk)pon(u,{t:'atacar',id:e.id});return;}
  else if((o.t==='seguir'||o.t==='proteger')&&e){for(const u of B)if(e.id!==u.id)pon(u,{t:o.t,id:e.id});return;}
  else if(!['mover','atacarmover','patrulla','desembarcar'].includes(o.t))return;
  if(!R.length)return;const tierra=!this.esAgua(x,y),usados=[];let r=0;
  if(tierra||o.t==='desembarcar'){const lc=tierra?this.comp(x,y):0;R=R.filter(u=>{if(!u.guar||!u.guar.length)return true;const mar=this.comp(u.x,u.y);let q=null,md=1e9;for(let i=0;i<9;i++){const a=i*2.4,d=i?1.6*Math.sqrt(i):0,l=this.costa(mar,x+Math.cos(a)*d,y+Math.sin(a)*d,lc);if(!l||usados.some(v=>H(v.x-l.x,v.y-l.y)<2.3))continue;const k=H(l.x-x,l.y-y);if(k<md){md=k;q=l;}}if(!q){this.avisa(p,'No hay por dónde llegar hasta allí.');return false;}usados.push(q);pon(u,{t:'desembarcar',x:q.x,y:q.y,tx:x,ty:y});return false;});}
  R.sort((a,b)=>a.id-b.id).forEach((u,i)=>{const mar=this.comp(u.x,u.y);let m=null;for(;r<60&&!m;r++){const a=r*2.4,d=r?1.6*Math.sqrt(r):0,l=this.enMar(()=>this.libreCerca((x+Math.cos(a)*d)|0,(y+Math.sin(a)*d)|0,26));if(l&&this.comp(l.x,l.y)===mar&&!usados.some(v=>H(v.x-l.x-.5,v.y-l.y-.5)<2.4))m={x:l.x+.5,y:l.y+.5};}if(!m)return;usados.push(m);const q={t:o.t==='desembarcar'?'mover':o.t,x:m.x,y:m.y};if(q.t==='atacarmover'&&!u.s.atk)q.t='mover';if(q.t==='patrulla'){q.ax=u.x;q.ay=u.y;}pon(u,q);});}
 /* La gente va a la orilla y el barco se acerca. Si no caben todos, el resto sube a otros que haya al lado */
 embarca(p,R,e,enc){if(e.p!==p||!e.s||!e.s.cabe){this.avisa(p,'Ahí no se puede embarcar. Usa una tarida o una nave gruesa.');return;}const lc=this.comp(R[0].x,R[0].y),B=[e,...this.uds.filter(u=>u!==e&&u.p===p&&u.hp>0&&u.s.mar&&u.s.cabe&&u.slot===e.slot&&H(u.x-e.x,u.y-e.y)<14&&this.comp(u.x,u.y)===this.comp(e.x,e.y)).sort((a,b)=>H(a.x-e.x,a.y-e.y)-H(b.x-e.x,b.y-e.y))];
  const cx=R.reduce((a,u)=>a+u.x,0)/R.length,cy=R.reduce((a,u)=>a+u.y,0)/R.length;let Q=R.filter(u=>this.comp(u.x,u.y)===lc).sort((a,b)=>this.bulto(b.slot)-this.bulto(a.slot));const usados=[];let fue=0;
  for(const b of B){if(!Q.length)break;let q=this.cabida(b)-this.uds.reduce((a,u)=>a+(u.p===p&&u.o&&u.o.t==='embarcar'&&u.o.id===b.id&&!R.includes(u)?this.bulto(u.slot):0),0);const van=[];Q=Q.filter(u=>{const w=this.bulto(u.slot);if(w<=q){q-=w;van.push(u);return false;}return true;});if(!van.length)continue;
   const mar=this.comp(b.x,b.y),bx=(cx*2+b.x)/3,by=(cy*2+b.y)/3;let l=null;for(let i=0;i<8;i++){const a=i*2.4,d=i*1.1,c0=this.costa(mar,bx+Math.cos(a)*d,by+Math.sin(a)*d,lc);if(c0&&!usados.some(v=>H(v.x-c0.x,v.y-c0.y)<2.4)){l=c0;break;}}if(!l){this.avisa(p,'El barco no puede llegar a esa orilla.');return;}usados.push(l);fue+=van.length;b.cola=null;this.asigna(b,{t:'cita',x:l.x,y:l.y});for(const u of van){const o={t:'embarcar',id:b.id};if(enc&&u.o)(u.cola=u.cola||[]).push(o);else{u.cola=null;this.asigna(u,o);}}}
  if(Q.length)this.avisa(p,fue?`No caben todos: ${Q.length} se ${Q.length>1?'quedan':'queda'} en tierra.`:'A bordo no cabe nadie más.');}
 especial(u){const o=u.o;if(u.s.mar)return this.nave(u,o);
  if(o&&o.t==='embarcar'){const e=this.ents.get(o.id);if(!e||e.hp<=0||e.p!==u.p){this.siguiente(u);return true;}if(H(u.x-e.x,u.y-e.y)<=(u.atasco>1?4.2:o.n?3.1:2.15)){if(this.cabida(e)<this.bulto(u.slot)){this.avisa(u.p,'A bordo no cabe nadie más.');this.siguiente(u);return true;}this.entra(u,e);return true;}
   if(u.esp>this.t){u.est='quieto';return true;}const d=e.o&&(e.o.t==='cita'||e.o.t==='mover')?e.o:e;if(u.ruta&&this.tick%60===u.id%60)u.ruta=null;const r=this.anda(u,{x:d.x-.05,y:d.y-.05,w:.1},1.45);if(u.atasco>40){this.siguiente(u);return true;}if(r!=='anda'){u.ruta=null;u.est='quieto';u.esp=this.t+1;if((o.n=(o.n||0)+1)>40)this.siguiente(u);}return true;}
  return super.especial(u);}
 nave(u,o){if(u.cd<0)u.cd=0;if(!o){if(!u.s.atk){u.est='quieto';return true;}return false;}
  if(o.t==='cita'){if(H(u.x-o.x,u.y-o.y)>.75&&!o.ya){const r=this.anda(u,{x:o.x-.05,y:o.y-.05,w:.1},.72);if(r!=='anda')o.ya=1;return true;}o.ya=1;u.ruta=null;u.est='quieto';if(this.tick%20===u.id%20){const d=H(u.x-o.x,u.y-o.y);if(d>.6){const f=.35/d;this.empuja(u,(o.x-u.x)*f,(o.y-u.y)*f);}}if(this.tick%20===u.id%20&&!this.uds.some(v=>v.o&&v.o.t==='embarcar'&&v.o.id===u.id))this.siguiente(u);return true;}
  if(o.t==='desembarcar'){if(!o.ya&&H(u.x-o.x,u.y-o.y)>(u.atasco>0?3:.75)){const r=this.anda(u,{x:o.x-.05,y:o.y-.05,w:.1},.72);if(r==='anda')return true;}o.ya=1;u.ruta=null;u.est='quieto';if(this.tick%5!==u.id%5)return true;if(!u.guar||!u.guar.length){this.siguiente(u);return true;}if(!this.baja(u,o)&&(o.n=(o.n||0)+1)>24){this.avisa(u.p,'No hay sitio en la orilla para bajar.');this.siguiente(u);}return true;}
  return false;}
 baja(e,o){const N=this.N;let m=null,md=1e9;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=(e.x|0)+a,y=(e.y|0)+b;if(x<1||y<1||x>=N-1||y>=N-1)continue;const k=y*N+x;if(this.ter[k]===T.AGUA||this.ocup[k])continue;const d=H(x+.5-e.x,y+.5-e.y)+H(x-o.tx,y-o.ty)*.3+this.cerca(x+.5,y+.5,.45).length*.6;if(d<md){md=d;m={x,y};}}if(!m)return false;
  return this.enTierra(()=>{const g=e.guar.shift(),n=this.unidad(e.p,g.slot,m.x+.5,m.y+.5);this.jug[e.p].est.creadas--;this.ents.delete(n.id);n.id=g.id;n.scan=n.id%10;this.ents.set(n.id,n);n.hp=Math.min(n.hpMax,g.hp);for(const k of['carga','cant','act','form','heroe','fe','reli'])if(g[k]!==undefined&&g[k]!==null)n[k]=g[k];
   const i=o.i=(o.i||0)+1,a=i*2.4,r=.9*Math.sqrt(i),l=this.libreCerca((o.tx+Math.cos(a)*r)|0,(o.ty+Math.sin(a)*r)|0,6),q=l&&this.comp(l.x,l.y)===this.comp(m.x,m.y)?l:this.libreCerca((m.x+(m.x-e.x)*2)|0,(m.y+(m.y-e.y)*2)|0,5);if(q)this.asigna(n,{t:n.slot==='aldeano'||n.slot==='monje'||n.slot==='rey'?'mover':'atacarmover',x:q.x+.5,y:q.y+.5});if(i===1)this.ev.push({t:'desembarca',p:e.p,x:m.x,y:m.y});return true;});}
 pasoNave(u){this.enMar(()=>super.pasoU(u));}
 /* el puerto repara los barcos que estén cerca y quietos */
 segundo(){super.segundo();if(this.fin)return;for(const e of this.eds)if(e.slot==='puerto'&&e.obra>=1&&e.hp>0)for(const u of this.uds)if(u.p===e.p&&u.s.mar&&u.hp>0&&u.hp<u.hpMax&&this.t-u.golpe>8&&H(u.x-e.cx,u.y-e.cy)<6)u.hp=Math.min(u.hpMax,u.hp+4);}
}
RQ.Libre=LibreMar;
RQ.nuevaLibre=o=>{const n=o.libre.civ.length,t=o.libre.tam,m=(X.MAPAS[o.libre.mapa]||{}).tam||{};D.N=m[t]||t!=='auto'&&X.TAM[t]||m[n]||X.TAMJ[n];return new LibreMar(o);};
})();
