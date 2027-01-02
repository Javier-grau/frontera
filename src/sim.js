(function(){const Math=globalThis.RQ.MATE;
const RQ = globalThis.RQ = globalThis.RQ || {}, D = RQ.DATA;
const T = RQ.T = {HIERBA:0,SECO:1,TIERRA:2,CAMINO:3,AGUA:4,VADO:5,PUENTE:6};
const DT = 1/D.TPS;
function rngDe(s){let a=s>>>0;const f=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};f.estado=()=>a;f.pon=v=>{a=v;};return f;}
RQ.rngDe=rngDe;
RQ.dirDe=(dx,dy)=>{const a=Math.atan2((dx+dy)/2,dx-dy);return((Math.round(a/(Math.PI/4))%8)+8)%8;};

const lim2=(v,N)=>Math.max(0,Math.min(N-1,v));
class Sim{
 constructor(op){ // op: {semilla, bandoHumano, ia:[bool,bool], dificultad}
  this.op=op; this.rng=rngDe(op.semilla||1); this.N=D.N; const N=this.N;
  this.tick=0; this.t=0; this.sig=1; this.ents=new Map(); this.uds=[]; this.eds=[]; this.villas=[]; this.nodos=[]; this.proy=[]; this.ev=[];
  this.ter=new Uint8Array(N*N); this.ocup=new Int32Array(N*N);this.mur=new Uint8Array(N*N); this.fin=null;
  this.jug=(op.libre&&op.libre.civ?op.libre.civ.map(c=>RQ.LIBRE.CIV[c].b):D.BANDOS).map((b,i)=>({i,bando:b,res:Object.assign({},D.INICIO),epoca:1,tec:new Set(),enCurso:new Set(),palabra:50,pob:0,pobMax:0,
    vis:new Uint8Array(N*N),exp:new Uint8Array(N*N),pend:[],heg:0,puntos:0,mult:1,precio:{alimento:100,madera:100,piedra:120},
    est:{creadas:0,bajas:0,perdidas:0,recolectado:0,capitulada:0,parias:0,despoblada:0,repobladas:0,algara:0,brechas:0}}));
  this._g=new Float32Array(N*N);this._pa=new Int32Array(N*N);this._sello=new Uint32Array(N*N);this._cer=new Uint32Array(N*N);this._ns=0;
  this.rejilla=new Map(); this.colaRutas=0;
  if(op.esc){RQ.ESC[op.esc].mapa(this);this.ensancha();}else this.generar(); this.poblacion(); this.niebla();
 }
 /* ================= Mapa ================= */
 generar(){
  const N=this.N,R=this.rng,M=N-1,ter=this.ter; const id=(x,y)=>y*N+x;
  const f1=0.075+R()*0.03,f2=0.17+R()*0.05,sg=R()<.5?-1:1;
  const rio=d=>sg*(3.2*Math.sin(d*f1)+1.3*Math.sin(d*f2));
  // ruido suave simétrico
  const G=10,gr=[];for(let i=0;i<G*G;i++)gr.push(R());
  const ruido=(x,y)=>{const u=x/N*(G-1.01),v=y/N*(G-1.01),i=u|0,j=v|0,a=u-i,b=v-j;const g=(p,q)=>gr[q*G+p];return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b;};
  this.base=[{x:12,y:12},{x:M-12,y:M-12}];
  const pv=(s,d)=>({x:(s+M+d)/2,y:(s+M-d)/2});
  const vp=[pv(0,0),pv(-15,28),pv(-15,-28),pv(15,28),pv(15,-28)].map(p=>({x:Math.floor(p.x-1.5+.01),y:Math.floor(p.y-1.5+.01)}));
  vp[0]={x:N/2-2,y:N/2-2};vp[3]={x:M-3-vp[2].x,y:M-3-vp[2].y};vp[4]={x:M-3-vp[1].x,y:M-3-vp[1].y};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const s=x+y-M,d=x-y,k=id(x,y); const n=ruido(x,y);
   ter[k]= n+(s/N)*0.35>0.52?T.SECO:T.HIERBA;
   const rc=Math.hypot(x-M/2,y-M/2);
   const ab=Math.abs(d); let agua=false;
   if(rc<7.6&&rc>=5.1)agua=true;
   else if(rc>=5.1){const c=rio(d)*Math.min(1,Math.max(0,(ab-8)/10)); if(Math.abs(s-c)<=2.3+0.5*Math.sin(ab*.4))agua=true;}
   if(agua){ter[k]=T.AGUA; if(ab<=2&&rc<9)ter[k]=T.PUENTE; else if(Math.abs(ab-28)<=2||Math.abs(ab-50)<=2)ter[k]=T.VADO;}
  }
  // caminos
  const libre=new Uint8Array(N*N);
  const camino=(a,b,pinta)=>{const L=Math.hypot(b.x-a.x,b.y-a.y),am=1.6*Math.sin(L);for(let i=0;i<=L*2;i++){const q=i/(L*2),w=Math.sin(q*Math.PI*2)*am,nx=-(b.y-a.y)/L,ny=(b.x-a.x)/L;const x=a.x+(b.x-a.x)*q+nx*w,y=a.y+(b.y-a.y)*q+ny*w;
    for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){const X=Math.round(x+xx),Y=Math.round(y+yy);if(X<0||Y<0||X>=N||Y>=N)continue;libre[id(X,Y)]=1;libre[id(M-X,M-Y)]=1;}
    if(pinta){for(const[X,Y]of[[Math.round(x),Math.round(y)]]){if(X<0||Y<0||X>=N||Y>=N)continue;for(const k of[id(X,Y),id(M-X,M-Y)])if(ter[k]<=T.CAMINO)ter[k]=T.CAMINO;}}}};
  const cv=v=>({x:v.x+1.5,y:v.y+1.5});
  camino(this.base[0],pv(-9,0),true);camino(this.base[0],cv(vp[1]),true);camino(this.base[0],cv(vp[2]),true);
  camino(cv(vp[1]),pv(-2,28),true);camino(cv(vp[2]),pv(-2,-28),true);camino(cv(vp[1]),pv(-3,50),false);camino(cv(vp[2]),pv(-3,-50),false);
  // villas
  const nombres=(RQ.LORE&&RQ.LORE.villas||[]).filter(v=>!v.solo); for(let i=nombres.length-1;i>0;i--){const j=(R()*(i+1))|0;[nombres[i],nombres[j]]=[nombres[j],nombres[i]];}
  vp.forEach((p,i)=>{const l=nombres[i]||{id:'v'+i,nombre:'Villa '+(i+1),nombreAndalusi:'',nota:''};
   const v={id:this.sig++,k:'v',x:p.x,y:p.y,w:4,cx:p.x+2,cy:p.y+2,lore:l,estilo:i%3,hp:D.VILLA.hp,hpMax:D.VILLA.hp,estado:'libre',p:-1,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1};
   this.ents.set(v.id,v);this.villas.push(v);this.marca(v,v.id);
   for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const X=p.x+x,Y=p.y+y;if(ter[id(X,Y)]<=T.SECO)ter[id(X,Y)]=T.TIERRA;}});
  // recursos: se colocan en la mitad norte y se reflejan
  const lejos=(x,y,r)=>{for(const v of vp)if(Math.hypot(x-v.x-1.5,y-v.y-1.5)<r)return false;return true;};
  const pon=(tipo,x,y)=>{x=Math.round(x);y=Math.round(y);if(x<1||y<1||x>=N-1||y>=N-1)return false;const k=id(x,y),k2=id(M-x,M-y);if(k===k2||this.ocup[k]||this.ocup[k2]||ter[k]>=T.AGUA)return false;this.nodo(tipo,x,y);this.nodo(tipo,M-x,M-y);return true;};
  const giro=R()*Math.PI/6-Math.PI/12,B=this.base[0];
  const grupo=(tipo,ang,dist,n)=>{const gx=B.x+Math.cos(ang)*dist,gy=B.y+Math.sin(ang)*dist;let c=0;for(let r=0;r<5&&c<n;r++)for(let yy=-r;yy<=r&&c<n;yy++)for(let xx=-r;xx<=r&&c<n;xx++){if(Math.max(Math.abs(xx),Math.abs(yy))!==r)continue;if(pon(tipo,gx+xx,gy+yy))c++;}};
  grupo('olivo',Math.PI*0.62+giro,6.5,6);grupo('oveja',Math.PI*1.85+giro,5.5,6);grupo('oro',Math.PI*-0.02+giro,10,5);grupo('piedra',Math.PI*0.52+giro,10.5,4);
  // bosques de inicio
  for(const a of[Math.PI*0.95,Math.PI*1.45]){const gx=B.x+Math.cos(a+giro)*8.5,gy=B.y+Math.sin(a+giro)*8.5;for(let i=0;i<46;i++){const r=Math.sqrt(R())*3.6,q=R()*6.28;const x=gx+Math.cos(q)*r,y=gy+Math.sin(q)*r;if(Math.hypot(x-B.x,y-B.y)>5.4)pon(R()<.6?'encina':'pino',x,y);}}
  // yacimientos de frontera
  const front=[pv(-20,10),pv(-20,-12),pv(-9,40),pv(-9,-40),pv(-27,44),pv(-27,-44)];
  ['oro','piedra','oro','piedra','olivo','oro'].forEach((t,i)=>{const p=front[i];let c=0;for(let r=0;r<4&&c<4;r++)for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++)if(c<4&&Math.max(Math.abs(xx),Math.abs(yy))===r&&lejos(p.x+xx,p.y+yy,4.5)&&pon(t,p.x+xx,p.y+yy))c++;});
  // bosques sueltos
  const g2=[];for(let i=0;i<400;i++)g2.push(R());const r2=(x,y)=>{const u=x/4.2,v=y/4.2,i=u|0,j=v|0,a=u-i,b=v-j,g=(p,q)=>g2[(q*20+p)%400];return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b;};
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const s=x+y-M;if(s>=-2)continue;if(libre[id(x,y)]||!lejos(x,y,5.5)||Math.hypot(x-B.x,y-B.y)<12)continue;
   let cerca=false;for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++)if(ter[id(x+xx,y+yy)]>=T.VADO)cerca=true;if(cerca)continue;
   const n=r2(x,y);if(n>0.62&&R()<0.82)pon((x+y*3)%5<3?'encina':'pino',x,y);else if(R()<0.012)pon(R()<.7?'encina':'olivo',x,y);}
  // bases
  this.base.forEach((b,p)=>{const a=this.edificio(p,'alcazar',b.x-(p?1:2),b.y-(p?1:2),true);
   const q=p?-1:1;for(let i=0;i<5;i++)this.unidad(p,'aldeano',a.cx+q*(3.2),a.cy-2+i);this.unidad(p,'lancero',a.cx+q*4.4,a.cy+q*3.6);this.jug[p].casa={x:a.cx,y:a.cy};});
 }
 // Las cuentas de los capítulos usan casillas 0-71: lo que hay más allá es campo abierto con bosque, pasto y alguna mina
 ensancha(){if(RQ.ESC[this.op.esc].entero)return;const N=this.N,V=72,r=this.rng,k=(x,y)=>y*N+x;if(N<=V)return;const pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=N-1||y>=N-1||(x<V&&y<V)||this.ocup[k(x,y)]||this.ter[k(x,y)]>=T.CAMINO)return;for(const v of this.villas)if(Math.hypot(v.cx-x,v.cy-y)<5)return;this.nodo(t,x,y);};
  const banda=()=>{const a=r()*N,b=V+2+r()*(N-V-4);return r()<.5?[a,b]:[b,a];};
  for(let i=0;i<9;i++){const[x,y]=banda(),n=16+r()*22|0;for(let j=0;j<n;j++){const q=Math.sqrt(r())*4,g=r()*6.28;pon(r()<.8?'encina':'pino',x+Math.cos(g)*q,y+Math.sin(g)*q);}}
  for(const t of['oveja','olivo','oro','piedra','oveja','olivo']){const[x,y]=banda();for(let j=0;j<6;j++)pon(t,x+j%3,y+(j/3|0));}}
 marca(e,v){for(let y=0;y<e.w;y++)for(let x=0;x<e.w;x++){const k=(e.y+y)*this.N+e.x+x;this.ocup[k]=v;this.mur[k]=v&&e.k==='e'&&e.s.muro?e.p+1+(e.slot==='puerta'?4:0):0;}}
 nodo(tipo,x,y){const n={id:this.sig++,k:'n',tipo,r:D.NODO[tipo].r,q:D.NODO[tipo].q,qMax:D.NODO[tipo].q,x,y,w:1,cx:x+.5,cy:y+.5,v:(x*7+y*13)%3};this.ents.set(n.id,n);this.nodos.push(n);this.ocup[y*this.N+x]=n.id;return n;}
 uni(p,k){return RQ.uni(this.jug[p].bando,k);}
 edi(p,k){return RQ.edi(this.jug[p].bando,k);}
 tope(){return D.POB_TOPE;}
 unidad(p,slot,x,y){const b=this.jug[p].bando,s=this.uni(p,slot);const u={id:this.sig++,k:'u',p,b,slot,s,x,y,hp:s.hp,hpMax:s.hp,dir:p?5:1,est:'quieto',ta:0,cd:0,o:null,cola:null,ruta:null,ri:0,carga:null,cant:0,atasco:0,ux:x,uy:y,scan:(this.sig%10),golpe:-9};
  const l=s.mar?null:this.libreCerca(x|0,y|0);if(l&&this.bloq(x|0,y|0)){u.x=l.x+.5;u.y=l.y+.5;}this.ents.set(u.id,u);this.uds.push(u);this.jug[p].est.creadas++;return u;}
 edificio(p,slot,x,y,hecho){const b=this.jug[p].bando,s=this.edi(p,slot);const e={id:this.sig++,k:'e',p,b,slot,s,x,y,w:s.w,cx:x+s.w/2,cy:y+s.w/2,hpMax:s.hp,hp:hecho?s.hp:Math.max(1,s.hp*.1),obra:hecho?1:0,cola:[],cd:0,reu:null,golpe:-9,gente:0};
  this.ents.set(e.id,e);this.eds.push(e);if(!s.plano)this.marca(e,e.id);else e.plano=true;
  if(!s.plano)for(const u of this.uds)if(this.dentro(e,u.x,u.y)){const l=this.libreCerca(u.x|0,u.y|0);if(l){u.x=l.x+.5;u.y=l.y+.5;u.ruta=null;}}
  return e;}
 dentro(e,x,y){return x>=e.x&&y>=e.y&&x<e.x+e.w&&y<e.y+e.w;}
 /* ================= Terreno y rutas ================= */
 bloq(x,y,p=-9){const N=this.N;if(x<0||y<0||x>=N||y>=N)return true;const k=y*N+x;if(this._mar)return this.ter[k]!==T.AGUA||!!this.libre&&this.ocup[k]!==0;return this.ter[k]===T.AGUA||(this.ocup[k]!==0&&this.mur[k]!==p+5&&!(this.mur[k]>4&&p>=0&&this.amigo(this.mur[k]-5,p)));}
 murAjeno(k,p){const m=this.mur[k];return m!==0&&!this.amigo((m-1)&3,p);}
 libreCerca(x,y,max=9){if(!this.bloq(x,y))return{x,y};for(let r=1;r<=max;r++){let m=null,md=1e9;for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++)if(Math.max(Math.abs(xx),Math.abs(yy))===r&&!this.bloq(x+xx,y+yy)){const d=xx*xx+yy*yy;if(d<md){md=d;m={x:x+xx,y:y+yy};}}if(m)return m;}return null;}
 distRect(x,y,e){if(e.k==='u')return Math.hypot(x-e.x,y-e.y)-0.55;const dx=Math.max(e.x-x,0,x-(e.x+e.w)),dy=Math.max(e.y-y,0,y-(e.y+e.w));return Math.hypot(dx,dy);}
 // A*: destino = rectángulo r con alcance alc (0.72 = casilla contigua). Con rompe, puede atravesar muralla enemiga pagando un rodeo de 14 casillas:
 // la ruta se corta ante el muro y lo señala en .muro, para abrir brecha solo cuando compensa
 ruta(sx,sy,r,alc,p=-9,rompe=false){
  const N=this.N,g=this._g,pa=this._pa,se=this._sello,ce=this._cer,n=++this._ns;let x0=sx|0,y0=sy|0;if(this.bloq(x0,y0,p)){const l=this.libreCerca(x0,y0,3);if(!l)return null;x0=l.x;y0=l.y;}
  const h=(x,y)=>{const dx=Math.max(r.x-x-.5,0,x+.5-(r.x+r.w)),dy=Math.max(r.y-y-.5,0,y+.5-(r.y+r.w));return Math.max(0,Math.hypot(dx,dy));};
  const ter=this.ter,ocup=this.ocup,mur=this.mur,mar=!!this._mar,lib=!!this.libre,am=[0,1,2,3].map(q=>p>=0&&this.jug[q]?!!this.amigo(q,p):false),cz=(X,Y)=>{if(X<0||Y<0||X>=N||Y>=N)return true;const k=Y*N+X;if(mar)return ter[k]!==T.AGUA||lib&&ocup[k]!==0;if(ter[k]===T.AGUA)return true;if(ocup[k]===0)return false;const m=mur[k];return m!==p+5&&!(m>4&&am[m-5]);};
  const hp=[],hk=[];const push=(k,f)=>{let i=hp.length;hp.push(f);hk.push(k);while(i>0){const q=(i-1)>>1;if(hp[q]<=f)break;hp[i]=hp[q];hk[i]=hk[q];i=q;}hp[i]=f;hk[i]=k;};
  const pop=()=>{const k=hk[0],f=hp.pop(),kk=hk.pop();if(hp.length){let i=0;const L=hp.length;for(;;){let c=2*i+1;if(c>=L)break;if(c+1<L&&hp[c+1]<hp[c])c++;if(hp[c]>=f)break;hp[i]=hp[c];hk[i]=hk[c];i=c;}hp[i]=f;hk[i]=kk;}return k;};
  const k0=y0*N+x0;g[k0]=0;pa[k0]=-1;se[k0]=n;push(k0,h(x0,y0));let mejor=k0,mh=h(x0,y0),meta=-1;
  while(hp.length){const k=pop();if(ce[k]===n)continue;ce[k]=n;const x=k%N,y=(k/N)|0,hh=h(x,y);if(hh<mh){mh=hh;mejor=k;}if(hh<=alc){meta=k;break;}
   for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){if(!xx&&!yy)continue;const X=x+xx,Y=y+yy;let mu=0;if(cz(X,Y)){if(!rompe||X<0||Y<0||X>=N||Y>=N||(xx&&yy)||!this.murAjeno(Y*N+X,p))continue;mu=14;}if(xx&&yy&&(cz(x,Y)||cz(X,y)))continue;const q=Y*N+X;if(ce[q]===n)continue;const G=g[k]+mu+(xx&&yy?1.414:1)*(ter[q]===T.VADO?1.7:1);if(se[q]!==n||G<g[q]){se[q]=n;g[q]=G;pa[q]=k;push(q,G+h(X,Y));}}}
  const fin=meta>=0?meta:mejor;const c=[];for(let k=fin;k>=0;k=pa[k])c.push({x:k%N+.5,y:((k/N)|0)+.5});c.reverse();let muro=0;if(rompe)for(let i=0;i<c.length;i++){const k=(c[i].y|0)*N+(c[i].x|0);if(this.murAjeno(k,p)){muro=this.ocup[k];c.length=i;break;}}
  const o=[];let a={x:sx,y:sy},i=0;while(i<c.length){let j=i;while(j+1<c.length&&j-i<14&&this.recto(a.x,a.y,c[j+1].x,c[j+1].y,p))j++;o.push(c[j]);a=c[j];i=j+1;}
  o.llega=meta>=0&&!muro;o.muro=muro;return o;}
 recto(ax,ay,bx,by,p=-9){const L=Math.hypot(bx-ax,by-ay),n=Math.ceil(L*4);if(!n)return true;const px=-(by-ay)/L*.27,py=(bx-ax)/L*.27;for(let i=0;i<=n;i++){const q=i/n,x=ax+(bx-ax)*q,y=ay+(by-ay)*q;if(this.bloq((x+px)|0,(y+py)|0,p)||this.bloq((x-px)|0,(y-py)|0,p))return false;if(this.ter[(y|0)*this.N+(x|0)]===T.VADO&&this.ter[(ay|0)*this.N+(ax|0)]!==T.VADO)return i===0;}return true;}
 /* ================= Órdenes públicas ================= */
 paga(j,c){for(const r in c)if(j.res[r]<c[r])return false;for(const r in c)j.res[r]-=c[r];return true;}
 puede(j,c){for(const r in c)if(j.res[r]<c[r])return false;return true;}
 devuelve(j,c,f=1){for(const r in c)j.res[r]+=c[r]*f;}
 /* en la campaña: cuándo fue la última vez que el jugador mandó algo */
 activo(p){const e=this.esc;if(e&&p===e.yo)e.tAct=this.t;}
 orden(p,ids,o,encolar,guion){if(!guion)this.activo(p); // o: {t,x,y,id,f}  f = formación: linea | cuna | abierta (sin ella, bloque libre)
  let us=ids.map(i=>this.ents.get(i)).filter(u=>u&&u.k==='u'&&u.p===p&&!u.recua&&(guion||!u.ali));if(us.some(u=>u.s.mar)){const e=o.id&&this.ents.get(o.id),L=us.filter(u=>u.s.mar);for(const u of L)u.o=null;for(const u of L)this.navega(u,e?e.cx||e.x:o.x,e?e.cy||e.y:o.y);us=us.filter(u=>!u.s.mar);}if(!us.length)return;
  {const e=o.id&&this.ents.get(o.id);if(e&&e.k==='u'&&e.bodega&&e.p===p&&o.t==='subir'){for(const u of us)if(u.s.clase!=='civil'){u.cola=null;this.asigna(u,{t:'subir',id:e.id});}return;}}
  const pon=(u,q)=>{if(encolar&&u.o&&(u.o.t!=='recolectar'||(u.cola&&u.cola.length))){(u.cola=u.cola||[]).push(q);}else{u.cola=null;this.asigna(u,q);}};
  if(o.t==='mover'||o.t==='atacarmover'||o.t==='patrulla'){
   const usados=new Set();const cx=us.reduce((s,u)=>s+u.x,0)/us.length,cy=us.reduce((s,u)=>s+u.y,0)/us.length;let ax=o.x-cx,ay=o.y-cy;const L=Math.hypot(ax,ay)||1;ax/=L;ay/=L;
   const F=o.f&&us.length>2?o.f:null;if(F&&L<1.5){const u=us.find(u=>u.fx!==undefined);ax=u?u.fx:p?-.707:.707;ay=u?u.fy:p?-.707:.707;}const orden=us.slice().sort((a,b)=>(this.peso(a)-this.peso(b))||a.id-b.id);const an=F==='linea'?Math.max(4,Math.ceil(us.length/2)):Math.ceil(Math.sqrt(us.length*1.6)),se=F==='abierta'?2.1:.95,vl=F?Math.min(...us.map(u=>u.s.vel)):0;
   orden.forEach((u,i)=>{const f=(i/an)|0,c=i%an,enFila=Math.min(an,us.length-f*an);let lx=(c-(enFila-1)/2)*se,ly=-f*se;if(F==='cuna'){let q=0,n=i;while(n>q*2){n-=q*2+1;q++;}lx=(n-q)*1.05;ly=-q*1.05;}let x=o.x-ay*lx+ax*ly,y=o.y+ax*lx+ay*ly;let l=this.bloq(x|0,y|0)?this.libreCerca(x|0,y|0):null;if(l){x=l.x+.5;y=l.y+.5;}const q={t:o.t,x,y};if(F){q.vl=vl;q.dx=ax;q.dy=ay;u.fx=ax;u.fy=ay;}if(o.t==='patrulla'){q.ax=u.x;q.ay=u.y;}pon(u,q);});
  }else for(const u of us){
   const e=this.ents.get(o.id);if(!e||(e.k==='n'&&!e.r))continue;
   if(u.slot==='aldeano'){
     if(o.t==='recolectar'||o.t==='construir'||o.t==='repoblar'||o.t==='atacar'||o.t==='depositar')pon(u,{t:o.t,id:o.id});
   }else if((o.t==='seguir'||o.t==='proteger')&&o.id!==u.id)pon(u,{t:o.t,id:o.id});
   else if(o.t==='atacar')pon(u,{t:'atacar',id:o.id});
   else pon(u,{t:'mover',x:e.cx||e.x,y:(e.cy||e.y)+(e.w||0)/2+1});
  }}
 // actitud: sin valor = ofensiva; def = vuelve a su sitio; pos = no se mueve; no = no ataca
 actitud(p,ids,a){for(const i of ids){const u=this.ents.get(i);if(!u||u.k!=='u'||u.p!==p||u.slot==='aldeano'||u.ali)continue;if(a)u.act=a;else delete u.act;if(u.o&&u.o.auto){u.o=null;u.ruta=null;u.obj=null;}}}
 peso(u){return u.s.clase==='infanteria'?0:u.s.clase==='caballeria'?1:u.s.clase==='civil'?2:u.s.clase==='tirador'?3:4;}
 parar(p,ids){for(const i of ids){const u=this.ents.get(i);if(u&&u.k==='u'&&u.p===p){this.suelta(u);u.o=null;u.cola=null;u.ruta=null;u.est='quieto';}}}
 suelta(u){if(u.o&&u.o.t==='recolectar'){const e=this.ents.get(u.o.id);if(e&&e.k==='e')e.gente=Math.max(0,e.gente-(u.o.enHuerta?1:0));}if(u.o&&u.o.t==='repoblar'){const v=this.ents.get(u.o.id);if(v)v.repob=v.repob.filter(i=>i!==u.id);}}
 asigna(u,o){if(o.t==='construir'){if(u.o&&u.o.t==='recolectar')u.antes=u.carga;}else if(o.t!=='recolectar')u.antes=null;this.suelta(u);u.o=o;u.ruta=null;u.atasco=0;u.obj=null;u.mu=0;}
 cabe(p,slot,x,y){const s=this.edi(p,slot),N=this.N,j=this.jug[p];for(let yy=0;yy<s.w;yy++)for(let xx=0;xx<s.w;xx++){const X=x+xx,Y=y+yy;if(X<1||Y<1||X>=N-1||Y>=N-1)return false;const k=Y*N+X;if((this.ocup[k]&&!(slot==='puerta'&&this.mur[k]===p+1))||this.ter[k]>=T.AGUA||!j.exp[k])return false;}
  for(const e of this.eds)if(e.plano&&x<e.x+e.w&&x+s.w>e.x&&y<e.y+e.w&&y+s.w>e.y)return false;
  for(const v of this.villas)if(x<v.x+v.w+1&&x+s.w>v.x-1&&y<v.y+v.w+1&&y+s.w>v.y-1)return false;return true;}
 construir(p,slot,x,y,ids,enc){const j=this.jug[p],s=this.edi(p,slot);if(j.epoca<s.ep)return{error:'Necesitas la época '+s.ep};if(!this.cabe(p,slot,x,y))return{error:!j.exp[y*this.N+x]?'Ahí no ha estado nadie tuyo: manda a alguien antes':'Ahí no cabe'};if(!this.paga(j,s.coste))return{error:'Faltan recursos'};if(slot==='puerta')for(let yy=0;yy<s.w;yy++)for(let xx=0;xx<s.w;xx++){const q=this.ents.get(this.ocup[(y+yy)*this.N+x+xx]);if(q){q.hp=0;this.marca(q,0);this.ents.delete(q.id);this.sucio=true;}}const e=this.edificio(p,slot,x,y,false);if(ids)this.orden(p,ids,{t:'construir',id:e.id},enc);return{e};}
 producir(p,id,slot){this.activo(p);const e=this.ents.get(id),j=this.jug[p];if(!e||e.k!=='e'||e.p!==p||e.obra<1||e.ali||(j.veto&&j.veto.includes(slot)))return{error:'No disponible'};const s=this.uni(p,slot);if(j.epoca<s.ep)return{error:'Necesitas la época '+s.ep};if(e.cola.length>=8)return{error:'Cola llena'};if(!this.paga(j,s.coste))return{error:'Faltan recursos'};e.cola.push({k:'u',slot,t:0,T:s.t,coste:s.coste});return{};}
 investigar(p,id,tec){const e=this.ents.get(id),j=this.jug[p];if(!e||e.p!==p||e.obra<1||(j.veto&&j.veto.includes(tec)))return{error:'No disponible'};
  let c,t;if(tec==='epoca'){if(j.epoca>=3)return{error:'Ya estás en la última época'};c=D.EPOCA_COSTE[j.epoca+1];}else{c=D.TEC[tec];if(j.epoca<c.ep)return{error:'Necesitas la época '+c.ep};if(c.palabra&&j.palabra<c.palabra)return{error:'Necesitas Palabra '+c.palabra};if(j.tec.has(tec))return{error:'Ya investigada'};}
  if(j.enCurso.has(tec))return{error:'Ya está en curso'};if(!this.paga(j,c.coste))return{error:'Faltan recursos'};j.enCurso.add(tec);e.cola.push({k:'t',tec,t:0,T:c.t,coste:c.coste});return{};}
 cancelar(p,id,i){const e=this.ents.get(id),j=this.jug[p];if(!e||e.p!==p||!e.cola||!e.cola[i])return;const q=e.cola.splice(i,1)[0];if(q.k==='t')j.enCurso.delete(q.tec);this.devuelve(j,q.coste);}
 demoler(p,id){const e=this.ents.get(id);if(!e||e.p!==p||e.ali||e.heroe||(e.s&&e.s.mar))return;if(e.k==='e'&&e.slot==='alcazar'&&this.eds.filter(q=>q.p===p&&q.slot==='alcazar'&&q.obra>=1).length<=1)return;if(e.k==='e'&&e.obra<1)this.devuelve(this.jug[p],e.s.coste,.8*(1-e.obra)); if(e.k==='e'||e.k==='u')this.mata(e,-1);}
 comerciar(p,r,compra){const j=this.jug[p];if(!this.eds.some(e=>e.p===p&&e.slot==='mercado'&&e.obra>=1))return{error:'Necesitas un mercado'};const b=(D.BONUS[j.bando].mercado||0);
  const pr=this.precioDe(p,r,compra);if(compra){if(j.res.oro<pr)return{error:'Falta oro'};j.res.oro-=pr;j.res[r]+=100;j.precio[r]=Math.min(300,j.precio[r]*1.06);}else{if(j.res[r]<100)return{error:'Falta '+r};j.res[r]-=100;j.res.oro+=pr;j.precio[r]=Math.max(30,j.precio[r]*.94);}return{};}
 precioDe(p,r,compra){const j=this.jug[p],b=D.BONUS[j.bando].mercado||0;return Math.round(j.precio[r]*(compra?1.25-b:0.75+b));}
 /* ---------- villas ---------- */
 rinde(v,p){v.hp=0;v.rendida=p;v.tRend=this.t;this.jug[p].pend.push(v.id);if(v.p>=0&&v.estado==='parias'){this.palabra(v.p,D.VILLA.palabra.desamparo);}v.pAnt=v.p;this.ev.push({t:'rinde',p,id:v.id});for(const u of this.uds)if(u.o&&u.o.t==='atacar'&&u.o.id===v.id)u.o=null,u.ruta=null;}
 palabra(p,d){const j=this.jug[p];j.palabra=Math.max(0,Math.min(100,j.palabra+d));}
 decidir(p,id,que){const v=this.ents.get(id),j=this.jug[p];if(!v||v.rendida!==p)return;j.pend=j.pend.filter(i=>i!==id);v.rendida=-1;v.enojo=v.enojo.map(()=>-99);v.tEstado=this.t;const P=D.VILLA.palabra;
  if(que==='saqueo'){v.estado='despoblada';v.p=-1;v.hp=0;this.devuelve(j,D.VILLA.botin,v.vigor);this.palabra(p,P.despoblada);j.est.despoblada++;}
  else if(que==='parias'){v.estado='parias';v.p=p;v.hp=v.hpMax*.6;this.palabra(p,P.parias);j.est.parias++;}
  else{que='capitulacion';v.estado='capitulada';v.p=p;v.hp=v.hpMax*.6;this.palabra(p,P.capitulada+(D.BONUS[j.bando].capitula||0));j.est.capitulada++;}
  {const E=this.esc&&RQ.ESC[this.esc.id];if(E&&E.villa)E.villa(this,p,que);}this.ev.push({t:'decision',p,id,que});}
 anexionar(p,id){const v=this.ents.get(id),j=this.jug[p],A=D.VILLA.anexion;if(!v||v.k!=='v'||v.p!==p||v.estado!=='parias')return{error:'No disponible'};if(this.t-v.tEstado<A.espera)return{error:'El pacto es demasiado reciente'};if(j.palabra<A.palabra)return{error:'Necesitas Palabra '+A.palabra};if(!this.paga(j,A.coste))return{error:'Faltan recursos'};v.estado='capitulada';v.tEstado=this.t;this.ev.push({t:'anexion',p,id});return{};}
 genteRepoblar(p){return D.BONUS[this.jug[p].bando].repoblarGente||D.VILLA.repoblar.gente;}
 /* ================= Bucle ================= */
 paso(){this._nr=0;
  if(this.fin)return;this.tick++;this.t=this.tick*DT;const s=this.tick;
  this.rej();
  for(const u of this.uds)if(u.hp>0)this.pasoU(u);
  this.separa();
  for(const e of this.eds)if(e.hp>0)this.pasoE(e);
  for(const v of this.villas)this.pasoV(v);
  this.pasoP();
  if(this.sucio){this.uds=this.uds.filter(u=>u.hp>0);this.eds=this.eds.filter(u=>u.hp>0);this.nodos=this.nodos.filter(n=>n.q>0);this.sucio=false;}
  if(s%10===0){this.niebla();this.poblacion();}
  if(s%20===0)this.segundo();
 }
 poblacion(){for(const j of this.jug){j.pob=0;j.pobMax=0;j.puntos=0;}for(const u of this.uds)if(!u.ali&&!u.s.mar)this.jug[u.p].pob++;for(const e of this.eds)if(e.obra>=1&&e.s.pob)this.jug[e.p].pobMax+=e.s.pob;for(const v of this.villas)if(v.p>=0&&v.rendida<0){if(v.estado==='capitulada'){this.jug[v.p].pobMax+=D.VILLA.pob;this.jug[v.p].puntos+=1;}else if(v.estado==='parias')this.jug[v.p].puntos+=.5;}for(const j of this.jug)j.pobMax=Math.min(this.tope(),j.pobMax);}
 segundo(){if(this.esc){RQ.ESC[this.esc.id].tic(this);if(this.fin)return;}
  for(const v of this.villas){if(v.rendida>=0){if(this.t-v.tRend>45)this.decidir(v.rendida,v.id,'capitulacion');continue;}if(v.p<0){if(v.estado==='libre'&&this.t-Math.max(...v.enojo)>12)v.hp=Math.min(v.hpMax,v.hp+7);continue;}
   const j=this.jug[v.p],m=(j.tec.has('fueros')?1.5:1);v.vigor=Math.min(1,v.vigor+1/200);if(this.t-Math.max(...v.enojo)>12)v.hp=Math.min(v.hpMax,v.hp+7);
   if(v.estado==='capitulada')for(const r in D.VILLA.renta)j.res[r]+=D.VILLA.renta[r]*m*v.vigor;else if(v.estado==='parias'){j.res.oro+=D.VILLA.parias*(D.BONUS[j.bando].parias||1)*m*v.vigor;if(j.palabra<D.VILLA.rebelion&&this.rng()<.025){this.ev.push({t:'rebelion',p:v.p,id:v.id});v.p=-1;v.estado='libre';v.tEstado=this.t;}}}
  for(const j of this.jug){const ig=this.eds.some(e=>e.p===j.i&&e.slot==='templo'&&e.obra>=1);if(ig&&j.palabra<60)j.palabra=Math.min(60,j.palabra+1/12);else if(j.palabra<40)j.palabra+=1/40;
   if(this.esc||this.libre)continue;if(j.puntos>=D.HEGEMONIA.puntos){if(j.heg===0)this.ev.push({t:'hegemonia',p:j.i});j.heg++;if(j.heg>=D.HEGEMONIA.t)this.acaba(j.i,'hegemonia');}else{if(j.heg>0)this.ev.push({t:'hegemoniaRota',p:j.i});j.heg=0;}}
  if(!this.libre)for(const e of this.eds)if(e.slot==='templo'&&e.obra>=1)for(const u of this.cerca(e.cx,e.cy,7))if(u.p===e.p&&u.hp<u.hpMax)u.hp=Math.min(u.hpMax,u.hp+2);
 }
 acaba(p,m){if(this.fin)return;this.fin={p,m,t:this.t};this.ev.push({t:'fin',p,m});}
 /* ---------- vecindad ---------- */
 rej(){const m=this.rejilla;m.clear();for(const u of this.uds){if(u.hp<=0||u.s.mar)continue;const k=((u.y/3)|0)*64+((u.x/3)|0);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(u);}}
 cerca(x,y,r){const o=[];const x0=Math.max(0,((x-r)/3)|0),x1=((x+r)/3)|0,y0=Math.max(0,((y-r)/3)|0),y1=((y+r)/3)|0;for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const a=this.rejilla.get(j*64+i);if(a)for(const u of a)if(u.hp>0&&(u.x-x)*(u.x-x)+(u.y-y)*(u.y-y)<=r*r)o.push(u);}return o;}
 separa(){for(const a of this.rejilla){const L=a[1],k=a[0];for(const dk of[0,1,64,65,63]){const M=dk?this.rejilla.get(k+dk):L;if(!M)continue;for(let i=0;i<L.length;i++)for(let j=dk?0:i+1;j<M.length;j++){const u=L[i],v=M[j];let dx=v.x-u.x,dy=v.y-u.y,d2=dx*dx+dy*dy;const rr=.55+(u.s.clase==='caballeria'||u.s.clase==='asedio'?.12:0)+(v.s.clase==='caballeria'||v.s.clase==='asedio'?.12:0);if(d2>=rr*rr||u.s.mar||v.s.mar)continue;
     if(u.p===v.p&&(u.est==='trabajar'||v.est==='trabajar'||(u.slot==='aldeano'&&v.slot==='aldeano')))continue;
     let d=Math.sqrt(d2);if(d<.01){dx=((u.id*37)%10-4.5)*.01;dy=((v.id*53)%10-4.5)*.01;d=Math.hypot(dx,dy)||.01;}const f=(rr-d)/d*.3;const qu=u.est==='atacar'?.55:1,qv=v.est==='atacar'?.55:1;this.empuja(u,-dx*f*qu,-dy*f*qu);this.empuja(v,dx*f*qv,dy*f*qv);}}}}
 empuja(u,dx,dy){if(!this.bloq((u.x+dx)|0,u.y|0,u.p))u.x+=dx;if(!this.bloq(u.x|0,(u.y+dy)|0,u.p))u.y+=dy;}
 /* ---------- combate ---------- */
 // en la partida libre puede haber alianzas; en lo demás cada uno solo es amigo de sí mismo
 amigo(a,b){return a===b;}
 enemigo(a,p){if(this.esc&&(this.esc.tregua>this.t||a&&a.paz))return false;return a&&a.hp>0&&((a.k==='v')?(!this.amigo(a.p,p)&&a.rendida<0&&a.estado!=='despoblada'):(a.k!=='n'&&!this.amigo(a.p,p)));}
 busca(u,r){if(this.esc&&this.esc.tregua>this.t)return null;let m=null,md=1e9;for(const v of this.cerca(u.x,u.y,r)){if(this.amigo(v.p,u.p)||v.paz)continue;let d=Math.hypot(v.x-u.x,v.y-u.y)+(v.slot==='aldeano'?1.5:0);if(u.s.clase==='asedio')d+=20;if(d<md){md=d;m=v;}}
  if(!m||u.s.clase==='asedio')for(const e of this.eds)if(!this.amigo(e.p,u.p)&&e.hp>0&&!e.s.muro&&!e.paz){const d=this.distRect(u.x,u.y,e)+(e.s.atk?0:2)+(e.plano?1:0);if(d<r&&d<md){md=d;m=e;}}return m;}
 danio(a,sa,ob){ // a: jugador atacante, sa: estadísticas, ob: objetivo
  const j=this.jug[a];let d=sa.atk;if(sa.clase&&sa.clase!=='civil'&&j&&j.tec.has('forja'))d*=1.2;
  if(ob.k==='u'){if(sa.bono&&sa.bono[ob.s.clase])d+=sa.bono[ob.s.clase];const cot=this.jug[ob.p].tec.has('cotas')&&ob.slot!=='aldeano'?1:0;if(sa.tipo==='asedio')return Math.max(1,d*.55);return Math.max(1,d-(sa.tipo==='perfora'?ob.s.ap:ob.s.ac)-cot)*(this.esc&&this.esc.lento||1);}
  if(ob.k==='v'){const f=sa.tipo==='asedio'?1.1:sa.tipo==='perfora'?.4:.75;return d*f*(j?.7+.6*j.palabra/100:1);}
  const mu=ob.s.muro,f=sa.tipo==='asedio'?2.2:sa.tipo==='perfora'?(mu?.05:.12):mu?.7:.45;return Math.max(.4,d*f*(ob.obra<1?1.6:1)*(ob.plano?1.6:1));}
 golpea(ap,sa,ob,de){if(!ob||ob.hp<=0||ob.paz)return;if(ob.k==='v'&&(ob.rendida>=0||ob.estado==='despoblada'||this.amigo(ob.p,ap)))return;let d=this.danio(ap,sa,ob);if(ob.k==='u'&&sa.tipo==='perfora'&&this.esc&&RQ.ESC[this.esc.id].cubre&&RQ.ESC[this.esc.id].cubre(this,ob))d*=.4;ob.hp-=d;ob.golpe=this.t;
  if(ob.k==='v'){ob.enojo[ap]=this.t;if(ob.p>=0&&ob.p!==ap)this.alarma(ob.p,ob);if(ob.hp<=0)this.rinde(ob,ap);return;}
  this.alarma(ob.p,ob);
  if(sa.algara&&ob.k==='e'&&ob.s.econ){const g=Math.min(d,ob.hp+d)*.55;const j=this.jug[ap];j.res.oro+=g*.5;j.res.alimento+=g*.5;j.est.algara+=g;const w=this.jug[ob.p];w.res.oro=Math.max(0,w.res.oro-g*.25);w.res.alimento=Math.max(0,w.res.alimento-g*.25);}
  if(ob.hp<=0)this.mata(ob,ap);
  else if(ob.k==='u'&&de&&de.hp>0&&ob.slot!=='aldeano'&&ob.act!=='no'&&!(ob.act==='pos'&&this.distRect(ob.x,ob.y,de)>ob.s.alc+.5)&&(!ob.o||((ob.o.t==='atacarmover'||ob.o.t==='patrulla'||ob.o.t==='proteger')&&!ob.obj)))ob.o?ob.obj=de.id:this.asigna(ob,{t:'atacar',id:de.id,auto:true,vx:ob.x,vy:ob.y});}
 alarma(p,ob){const j=this.jug[p];if(this.t-(j.tAl||-99)>9||(j.alx!==undefined&&Math.hypot(j.alx-(ob.cx||ob.x),j.aly-(ob.cy||ob.y))>14&&this.t-j.tAl>3)){j.tAl=this.t;j.alx=ob.cx||ob.x;j.aly=ob.cy||ob.y;this.ev.push({t:'ataque',p,x:j.alx,y:j.aly,k:ob.k,id:ob.id});}}
 mata(o,ap){o.hp=0;this.sucio=true;if(o.k==='u'){if(o.recua&&ap>=0){this.esc.cortadas++;this.jug[ap].res.alimento+=40;this.ev.push({t:'recua',p:o.p,ok:false});}this.suelta(o);this.jug[o.p].est.perdidas++;if(ap>=0){this.jug[ap].est.bajas++;}this.ev.push({t:'muere',u:o});}else{if(!o.plano)this.marca(o,0);const j=this.jug[o.p];for(const q of o.cola)if(q.k==='t')j.enCurso.delete(q.tec);if(o.s.muro&&ap>=0)this.jug[ap].est.brechas++;this.ev.push({t:'derrumbe',e:o,p:o.p,ap});
   if(o.slot==='alcazar'&&!this.libre&&!(this.esc&&RQ.ESC[this.esc.id].sinAlcazar)&&!this.eds.some(e=>e.p===o.p&&e.slot==='alcazar'&&e.hp>0&&e.obra>=1))this.acaba(1-o.p,'alcazar');}this.ents.delete(o.id);}
 dispara(ap,sa,x,y,ob,tipo,de){const tx=ob.cx||ob.x,ty=ob.cy||ob.y;const d=Math.hypot(tx-x,ty-y),v=sa.vp||(tipo==='piedra'?7:tipo==='jabalina'?10:13);this.proy.push({ap,sa,x0:x,y0:y,x1:tx,y1:ty,id:ob.id,t:0,T:Math.max(.12,d/v),tipo,de:de?de.id:0,h:tipo==='piedra'?2.4:.25+d*.09,z0:sa.z||.4});}
 pasoP(){for(const p of this.proy){p.t+=DT;const o=this.ents.get(p.id);if(o&&o.k==='u'&&p.tipo!=='piedra'){p.x1=o.x;p.y1=o.y;}if(p.t>=p.T){p.fin=true;
    if(p.tipo==='piedra'){if(o&&o.k!=='u')this.golpea(p.ap,p.sa,o,null);for(const u of this.cerca(p.x1,p.y1,1.1))if(!this.amigo(u.p,p.ap))this.golpea(p.ap,p.sa,u,null);this.ev.push({t:'impacto',x:p.x1,y:p.y1});}
    else if(o)this.golpea(p.ap,p.sa,o,this.ents.get(p.de));}}if(this.proy.length)this.proy=this.proy.filter(p=>!p.fin);}
 /* ---------- unidades ---------- */
 anda(u,destino,alc,rompe){ // devuelve 'llega' | 'anda' | 'no' | 'muro' (u.mu = muralla que cierra el paso)
  if(u.slot==='bastida'&&!this.tiran(u)){u.est='quieto';return'anda';}
  if(!u.ruta){/* partida libre: las rutas largas se reparten entre varios pasos, para que mover un ejército no dé un tirón */if(this.libre&&Math.abs(u.x-destino.x)+Math.abs(u.y-destino.y)>26){if(this._nr>=7)return'anda';this._nr++;}const r=this.ruta(u.x,u.y,destino,alc,u.p,rompe&&u.slot!=='aldeano'&&(u.s.alc<2||u.s.clase==='asedio'));if(!r)return'no';u.ruta=r;u.ri=0;u.rx=destino.x;u.ry=destino.y;if(!r.length){u.ruta=null;if(r.muro){u.mu=this.brecha(u,r.muro);return'muro';}return'llega';}}
  let pr=(u.o&&u.o.vl&&!u.obj?u.o.vl:u.s.vel)*DT;const k=(u.y|0)*this.N+(u.x|0);if(this.ter[k]===T.VADO)pr*=.6;else if(this.ter[k]===T.CAMINO||this.ter[k]===T.PUENTE)pr*=1.08;
  while(pr>0&&u.ri<u.ruta.length){const w=u.ruta[u.ri],dx=w.x-u.x,dy=w.y-u.y,d=Math.hypot(dx,dy);if(d<=pr+.02){if(!this.bloq(w.x|0,w.y|0,u.p)){u.x=w.x;u.y=w.y;}else{u.ruta=null;return'anda';}pr-=d;u.ri++;continue;}
   const nx=u.x+dx/d*pr,ny=u.y+dy/d*pr;if(this.bloq(nx|0,ny|0,u.p)){if(!this.bloq(nx|0,u.y|0,u.p))u.x=nx;else if(!this.bloq(u.x|0,ny|0,u.p))u.y=ny;else{u.ruta=null;u.atasco++;}}else{u.x=nx;u.y=ny;}u.dir=RQ.dirDe(dx,dy);pr=0;}
  u.est='andar';
  if(this.tick%20===u.id%20){if(Math.hypot(u.x-u.ux,u.y-u.uy)<.12){u.atasco++;u.ruta=null;}else u.atasco=Math.max(0,u.atasco-1);u.ux=u.x;u.uy=u.y;}
  if(u.ruta&&u.ri>=u.ruta.length){const l=u.ruta.llega,m=u.ruta.muro;u.ruta=null;if(m){u.mu=this.brecha(u,m);return'muro';}return l?'llega':'no';}return'anda';}
 // muralla más cercana que cierra el paso (ajena o propia)
 muroCerca(u,r,propio){let m=null,md=r;for(const e of this.eds)if(e.s.muro&&e.hp>0&&(propio?e.p===u.p:!this.amigo(e.p,u.p))){const d=this.distRect(u.x,u.y,e);if(d<md){md=d;m=e;}}return m;}
 avisa(p,m){const j=this.jug[p];if(this.t-(j.tAv||-99)>15){j.tAv=this.t;this.ev.push({t:'aviso',p,m});}}
 // quien no puede abrir brecha se aparta del muro en vez de quedarse bajo las flechas
 aparta(u){if(u.slot==='aldeano'||u.s.alc<2||u.s.clase==='asedio')return false;const m=this.muroCerca(u,7,false);if(!m)return false;const dx=u.x-m.cx,dy=u.y-m.cy,L=Math.hypot(dx,dy)||1,l=this.libreCerca((u.x+dx/L*8)|0,(u.y+dy/L*8)|0);this.avisa(u.p,'Tiradores y jabalinas no abren brecha: hacen falta infantería, caballería de choque o almajaneques.');if(!l)return false;this.asigna(u,{t:'mover',x:l.x+.5,y:l.y+.5});return true;}
 // todos golpean el tramo más dañado que tengan cerca, para abrir una sola brecha
 brecha(u,id){let m=this.ents.get(id);if(!m)return id;const X=u.x|0,Y=u.y|0;for(let y=Y-3;y<=Y+3;y++)for(let x=X-3;x<=X+3;x++){if(x<0||y<0||x>=this.N||y>=this.N)continue;const k=y*this.N+x;if(!this.murAjeno(k,u.p))continue;const e=this.ents.get(this.ocup[k]);if(e&&e.hp<m.hp-1&&this.uds.reduce((n,q)=>n+(q.mu===e.id&&q!==u?1:0),0)<4)m=e;}return m.id;}
 mira(u,o){u.dir=RQ.dirDe((o.cx||o.x)-u.x,(o.cy||o.y)-u.y);}
 siguiente(u){this.suelta(u);u.o=null;u.ruta=null;u.obj=null;u.est='quieto';if(u.cola&&u.cola.length)this.asigna(u,u.cola.shift());}
 pelea(u,ob){ // true mientras siga la pelea
  if(!this.enemigo(ob,u.p))return false;const d=this.distRect(u.x,u.y,ob),al=u.s.alc+(ob.k==='u'?.4:.75);
  if(u.s.min&&d<u.s.min&&ob.k==='u'){return false;}
  if(d<=al){u.ruta=null;if(u.cd<=0){this.mira(u,ob);u.est='atacar';u.ta=0;u.cd=u.s.cad;u.gol=u.s.cad*.35;u.gob=ob.id;}else if(u.est==='andar')u.est=u.gol>0?'atacar':'quieto';return true;}
  if(u.gol>0)return true;
  if(u.act==='pos'&&(u.obj||(u.o&&u.o.auto)))return false;
  if(u.mu&&u.mu!==ob.id){const m=this.ents.get(u.mu);if(!m||m.hp<=0||this.amigo(m.p,u.p)||this.tick%120===u.id%120){u.mu=0;u.ruta=null;}else{if(!this.pelea(u,m)){u.mu=0;u.ruta=null;}return true;}}
  const tx=ob.cx||ob.x,ty=ob.cy||ob.y;if(u.ruta&&(Math.hypot(tx-(u.tx||0),ty-(u.ty||0))>1&&this.tick%8===u.id%8))u.ruta=null;if(!u.ruta){u.tx=tx;u.ty=ty;}
  const rc=ob.k==='u'?{x:ob.x-.05,y:ob.y-.05,w:.1}:ob;const r=this.anda(u,rc,Math.max(.72,al-.15),!ob.s||!ob.s.muro);if(r==='muro'){u.atasco=0;return true;}if(r==='no'&&(++u.atasco>3))return false;return u.atasco<9;}
 /* ---------- naves: van por el agua, no luchan y desembarcan su carga donde se les mande ---------- */
 navega(u,x,y){const N=this.N,tierra=this.ter[lim2(y|0,N)*N+lim2(x|0,N)]!==T.AGUA,ot=this.uds.filter(v=>v.s.mar&&v!==u&&v.hp>0).map(v=>v.o?v.o:v);let m=null,md=1e9;
  for(let r=0;r<=18&&!m;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const X=(x|0)+a,Y=(y|0)+b;if(X<1||Y<1||X>=N-1||Y>=N-1||this.ter[Y*N+X]!==T.AGUA||ot.some(q=>Math.hypot(q.x-X-.5,q.y-Y-.5)<2.7))continue;if(tierra&&!this.libreCerca(X,Y,3))continue;const d=Math.hypot(a,b);if(d<md){md=d;m={x:X+.5,y:Y+.5};}}
  if(m){u.o={t:'navegar',x:m.x,y:m.y,tierra,tx:x,ty:y};u.ruta=null;u.varada=0;}}
 pasoNave(u){u.ta+=DT;const o=u.o;if(o&&o.t==='navegar'){if(!u.ruta){this._mar=true;const r=this.ruta(u.x,u.y,{x:o.x-.05,y:o.y-.05,w:.1},.72);this._mar=false;if(!r||!r.length){u.o=null;u.est='quieto';if(o.tierra)u.varada=1;return;}u.ruta=r;u.ri=0;}
   u.est='andar';let pr=u.s.vel*DT;while(pr>0&&u.ri<u.ruta.length){const w=u.ruta[u.ri],dx=w.x-u.x,dy=w.y-u.y,d=Math.hypot(dx,dy);if(d<=pr+.02){u.x=w.x;u.y=w.y;pr-=d;u.ri++;}else{u.x+=dx/d*pr;u.y+=dy/d*pr;u.dir=RQ.dirDe(dx,dy);pr=0;}}
   if(u.ri>=u.ruta.length){u.ruta=null;u.o=null;u.est='quieto';if(o.tierra){u.varada=1;u.tx=o.tx;u.ty=o.ty;}}return;}
  u.est='quieto';if(u.varada&&u.bodega&&u.bodega.length&&this.tick%8===u.id%8){const l=this.libreCerca(u.x|0,u.y|0,5);if(!l)return;const g=u.bodega[0],n=this.unidad(u.p,g[0],l.x+.5,l.y+.5);if(g[2])Object.assign(n,g[2]);if(--g[1]<=0)u.bodega.shift();if(n.clave){this.esc[n.clave]=n.id;delete n.clave;}const a=this.rng()*6.28,r=1+this.rng()*2.5,q=this.libreCerca((u.tx||l.x)+Math.cos(a)*r|0,(u.ty||l.y)+Math.sin(a)*r|0);if(q&&!(n.heroe&&n.hpMax>500))this.asigna(n,{t:'atacarmover',x:q.x+.5,y:q.y+.5});this.ev.push({t:'desembarca',p:u.p,x:l.x,y:l.y});}}
 // volver a embarcar (Mallorca): cada uno sube con su vida y su nombre; el barco no los baja hasta que se le mande a otra playa
 sube(u,o){const e=this.ents.get(o.id);if(!e||e.hp<=0||!e.bodega){this.siguiente(u);return;}const d=Math.hypot(u.x-e.x,u.y-e.y),n=e.bodega.reduce((a,g)=>a+g[1],0);if(n>=14){this.avisa(u.p,'En ese barco no cabe nadie más.');this.siguiente(u);return;}
  if(d<=(o.n?4:2.4)){const x={hp:u.hp};for(const k of['hpMax','heroe','nota','nom','act','form'])if(u[k]!==undefined)x[k]=u[k];if(this.esc)for(const k of['h0','hg','hr','hn'])if(this.esc[k]===u.id){x.clave=k;this.esc[k]=0;}e.bodega.push([u.slot,1,x]);e.varada=0;this.suelta(u);u.hp=0;this.sucio=true;this.ents.delete(u.id);this.ev.push({t:'embarca',p:u.p,id:e.id});return;}
  if(e.o){u.est='quieto';u.ruta=null;return;}if(this.anda(u,{x:e.x-.05,y:e.y-.05,w:.1},1.6)!=='anda'){u.ruta=null;if((o.n||d>4)&&!o.m){o.m=1;o.n=0;this.navega(e,u.x,u.y);if(e.o)e.o.tierra=false;}else if(o.n||d>4){this.avisa(u.p,'El barco está lejos de la orilla. Acércalo primero.');this.siguiente(u);}else o.n=1;}}
 // el castillo de madera solo avanza si hay seis hombres tirando de las sogas
 tiran(u){if(u.tir===undefined||this.tick%10===u.scan)u.tir=this.cerca(u.x,u.y,3.6).reduce((n,v)=>n+(v.p===u.p&&v!==u&&v.s.clase!=='asedio'?1:0),0);return u.tir>=6;}
 pasoU(u){
  if(u.s.mar&&!this._mar){this.pasoNave(u);return;}
  if(u.slot==='bastida'&&u.o&&!this.tiran(u)){u.est='quieto';if(u.cd>0)u.cd-=DT;if(u.o.t==='mover'||u.o.t==='atacarmover'){this.avisa(u.p,'El castillo no se mueve solo: deja seis hombres a su lado para que tiren de las sogas.');u.ta+=DT;return;}}
  u.ta+=DT;if(u.cd>0)u.cd-=DT;
  if(u.gol>0){u.gol-=DT;if(u.gol<=0){const o=this.ents.get(u.gob);if(o&&this.enemigo(o,u.p)&&this.distRect(u.x,u.y,o)<=u.s.alc+1.6){const pr=u.s.proy||(u.s.tipo==='perfora'?'flecha':null);if(pr)this.dispara(u.p,u.s,u.x,u.y,o,pr,u);else{this.golpea(u.p,u.s,o,u);this.ev.push({t:'golpe',x:u.x,y:u.y,k:o.k,d:o.slot});}}}else return;}
  if(this.libre&&this.especial(u))return;
  const o=u.o;
  if(!o){if(u.est!=='quieto'&&!(u.est==='atacar'&&u.cd>0))u.est='quieto';if(u.slot!=='aldeano'&&this.tick%10===u.scan){if(u.act==='no')return;const e=this.busca(u,u.act==='pos'?u.s.alc+.5:u.act==='def'?Math.min(u.s.vis,Math.max(4.5,u.s.alc+.5)):u.s.vis);if(e)this.asigna(u,{t:'atacar',id:e.id,auto:true,vx:u.x,vy:u.y});}return;}
  const co=u.act==='def'?5:9;
  switch(o.t){
  case'mover':{const r=this.anda(u,{x:o.x-.05,y:o.y-.05,w:.1},.72);if(r!=='anda'||u.atasco>4){if(o.vl)u.dir=RQ.dirDe(o.dx,o.dy);this.siguiente(u);}break;}
  case'seguir':case'proteger':{const e=this.ents.get(o.id);if(!e||e.hp<=0||e.k==='n'){this.siguiente(u);break;}
   if(u.obj){const q=this.ents.get(u.obj);if(!q||this.distRect(q.x||q.cx,q.y||q.cy,e)>9||!this.pelea(u,q)){u.obj=null;u.ruta=null;u.atasco=0;}break;}
   if(o.t==='proteger'&&u.act!=='no'&&this.tick%10===u.scan){let m=null,md=1e9;for(const v of this.cerca(e.cx||e.x,e.cy||e.y,6.5))if(!this.amigo(v.p,u.p)){const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<md){md=d;m=v;}}if(m){u.obj=m.id;u.ruta=null;break;}}
   const a=u.id*2.4,rr=(e.w?e.w/2+1.2:1.5)+(u.id%3)*.55,tx=(e.cx||e.x)+Math.cos(a)*rr,ty=(e.cy||e.y)+Math.sin(a)*rr,d=Math.hypot(tx-u.x,ty-u.y);
   if(d<.9||(u.est==='quieto'&&d<1.8)){u.ruta=null;u.atasco=0;u.est='quieto';if(e.k==='u'&&this.tick%20===u.id%20)u.dir=e.dir;break;}
   if(u.ruta&&Math.hypot(tx-(u.tx||0),ty-(u.ty||0))>1.2&&this.tick%8===u.id%8)u.ruta=null;if(!u.ruta){u.tx=tx;u.ty=ty;}
   const r=this.anda(u,{x:u.tx-.05,y:u.ty-.05,w:.1},.72);if(r!=='anda'){u.ruta=null;u.est='quieto';}if(u.atasco>6)u.atasco=0;break;}
  case'patrulla':case'atacarmover':{const vu=o.t==='patrulla'&&o.v,X=vu?o.ax:o.x,Y=vu?o.ay:o.y;
   if(u.obj){const e=this.ents.get(u.obj);if(!this.pelea(u,e)){u.obj=null;u.ruta=null;u.atasco=0;}break;}
   if(u.act!=='no'&&this.tick%8===u.id%8){let e=this.busca(u,u.act==='pos'?u.s.alc+.5:u.act==='def'?Math.min(u.s.vis,5):u.s.vis+.5);if(!e&&!(this.esc&&this.esc.salida))for(const v of this.villas)if(this.enemigo(v,u.p)&&(v.p>=0||this.t-v.enojo[u.p]<6)&&this.distRect(u.x,u.y,v)<6){e=v;break;}if(e&&!(u.s.min&&this.distRect(u.x,u.y,e)<u.s.min&&e.k==='u')){u.obj=e.id;u.ruta=null;break;}}
   const r=this.anda(u,{x:X-.05,y:Y-.05,w:.1},.72,o.t!=='patrulla');if(r==='muro'){u.obj=u.mu;u.mu=0;break;}if(o.t==='patrulla'){if(r!=='anda'||u.atasco>4){u.ruta=null;u.atasco=0;if(u.cola&&u.cola.length)this.siguiente(u);else o.v=!o.v;}break;}if(r==='no'&&this.aparta(u))break;if(r!=='anda'||u.atasco>4){if(o.vl)u.dir=RQ.dirDe(o.dx,o.dy);this.siguiente(u);}break;}
  case'atacar':{const e=this.ents.get(o.id);let sigue=this.pelea(u,e);if(sigue&&o.auto&&Math.hypot(u.x-o.vx,u.y-o.vy)>co)sigue=false;
   if(sigue&&o.auto&&e.k!=='u'&&this.tick%20===u.id%20){const m=this.busca(u,u.s.vis);if(m&&m.k==='u'){o.id=m.id;u.ruta=null;}}
   if(!sigue&&this.enemigo(e,u.p)&&u.atasco>3&&!o.auto&&this.aparta(u))break;
   if(!sigue){const n=u.slot!=='aldeano'&&u.act!=='no'?this.busca(u,u.act==='pos'?u.s.alc+.5:u.act==='def'?Math.min(u.s.vis,5):u.s.vis):null;if(n&&!(o.auto&&Math.hypot(u.x-o.vx,u.y-o.vy)>co)&&!(u.cola&&u.cola.length)&&u.atasco<4)this.asigna(u,{t:'atacar',id:n.id,auto:true,vx:o.auto?o.vx:u.x,vy:o.auto?o.vy:u.y});else if(o.auto&&!(u.cola&&u.cola.length)&&Math.hypot(u.x-o.vx,u.y-o.vy)>3){this.asigna(u,{t:'mover',x:o.vx,y:o.vy});}else this.siguiente(u);}break;}
  case'subir':this.sube(u,o);break;
  case'recolectar':this.recolecta(u,o);break;
  case'depositar':this.deposita(u,o);break;
  case'construir':this.construye(u,o);break;
  case'repoblar':this.repuebla(u,o);break;}
 }
 factor(j,tipo){let f=j.mult;const r=tipo==='huerta'?'alimento':D.NODO[tipo].r;if(j.tec.has('traductores'))f*=1.15;if(r!=='alimento'&&j.tec.has('herramientas'))f*=1.2;if(tipo==='huerta'){if(j.tec.has('regadio'))f*=1.3;f*=D.BONUS[j.bando].huerta||1;}return f;}
 recolecta(u,o){
  const e=this.ents.get(o.id),j=this.jug[u.p];const huerta=e&&e.k==='e';
  const vale=e&&((e.k==='n'&&e.q>0)||(huerta&&e.p===u.p&&e.slot==='huerta'&&e.hp>0));
  if(vale&&huerta&&e.obra<1){this.asigna(u,{t:'construir',id:e.id});return;}
  const tipo=vale?(huerta?'huerta':e.tipo):o.tipo;const r=tipo?(tipo==='huerta'?'alimento':D.NODO[tipo].r):null;
  if(u.cant>=(u.s.carga||D.CARGA)||(!vale&&u.cant>0&&u.carga===r)){this.lleva(u,o);return;}
  if(!vale){this.otroNodo(u,o,r);return;}
  o.tipo=tipo;
  if(huerta&&!o.enHuerta){if(e.gente>=2){this.otroNodo(u,o,r,e.id);return;}e.gente++;o.enHuerta=true;o.px=e.x+.8+(e.gente-1)*1.4+(u.id%3)*.1;o.py=e.y+.8+(u.id%4)*.45;}
  if(u.carga!==r&&u.cant>0){u.cant=0;}u.carga=r;
  const d=huerta?Math.hypot(u.x-o.px,u.y-o.py):this.distRect(u.x,u.y,e);
  if(d>(huerta?.25:.85)){if(u.est==='trabajar')u.ruta=null;const a=this.anda(u,huerta?{x:o.px-.05,y:o.py-.05,w:.1}:e,huerta?.7:.72);if(huerta&&a==='llega'){u.x=o.px;u.y=o.py;}else if(a==='no'||u.atasco>5){u.atasco=0;(o.malos=o.malos||[]).push(e.id);if(o.malos.length>4){this.siguiente(u);return;}this.otroNodo(u,o,r,e.id);}return;}
  if(u.est!=='trabajar'){u.est='trabajar';u.ta=0;u.ruta=null;}if(!huerta)this.mira(u,e);
  if(huerta&&this.tick%160===u.id%160){o.px=e.x+.5+this.rng()*2;o.py=e.y+.5+this.rng()*2;}
  const q=D.REC[tipo]*this.factor(j,tipo)*DT;u.cant+=q;if(e.k==='n'){e.q-=q;if(e.q<=0){this.ents.delete(e.id);this.ocup[e.y*this.N+e.x]=0;this.sucio=true;this.ev.push({t:'agota',n:e});}}}
 otroNodo(u,o,r,no){const malos=o.malos||[];let m=null,md=12;for(const n of this.nodos)if(n.q>0&&n.r===r&&n.id!==no&&!malos.includes(n.id)){const d=Math.hypot(n.cx-u.x,n.cy-u.y);if(d<md){md=d;m=n;}}if(r==='alimento')for(const e of this.eds)if(e.p===u.p&&e.slot==='huerta'&&e.obra>=1&&e.gente<2&&e.id!==no){const d=Math.hypot(e.cx-u.x,e.cy-u.y);if(d<md){md=d;m=e;}}
  if(m)this.asigna(u,{t:'recolectar',id:m.id,malos:o.malos});else this.siguiente(u);}
 almacenDe(u,r){let m=null,md=1e9;for(const e of this.eds)if(e.p===u.p&&e.obra>=1&&e.hp>0&&e.s.deja&&e.s.deja.includes(r)){const d=this.distRect(u.x,u.y,e);if(d<md){md=d;m=e;}}for(const v of this.villas)if(v.p===u.p&&v.estado==='capitulada'){const d=this.distRect(u.x,u.y,v);if(d<md){md=d;m=v;}}return m;}
 entrega(u){const j=this.jug[u.p];j.res[u.carga]+=u.cant;j.est.recolectado+=u.cant;u.cant=0;}
 lleva(u,o){if(!o.a||!this.ents.get(o.a)||this.tick%60===0){const a=this.almacenDe(u,u.carga);if(!a){this.siguiente(u);return;}if(o.a!==a.id){o.a=a.id;u.ruta=null;}}const a=this.ents.get(o.a);if(u.est==='trabajar')u.ruta=null;
  if(this.distRect(u.x,u.y,a)<=(u.s.mar?2.4:.8)){this.entrega(u);u.ruta=null;o.a=null;return;}const r=this.anda(u,a,.72);if(r==='no'&&++u.atasco>6){if(this.muroCerca(u,6,true))this.avisa(u.p,'Una muralla corta el paso a tus pobladores: abre una puerta.');this.siguiente(u);}}
 deposita(u,o){const a=this.ents.get(o.id);if(!a||u.cant<=0){this.siguiente(u);return;}if(this.distRect(u.x,u.y,a)<=(u.s.mar?2.4:.8)){this.entrega(u);const r=u.carga;const c=u.o;this.siguiente(u);if(!u.o)this.otroNodo(u,c,r);return;}const r=this.anda(u,a,.72);if(r==='no'&&++u.atasco>6)this.siguiente(u);}
 construye(u,o){const e=this.ents.get(o.id);if(!e||e.k!=='e'||e.p!==u.p||(e.obra>=1&&e.hp>=e.hpMax)){this.trasObra(u,e);return;}
  if(this.distRect(u.x,u.y,e)>(e.plano?.4:.85)){const a=this.anda(u,e,e.plano?.3:.72);if(a==='no'&&++u.atasco>5)this.siguiente(u);return;}
  if(u.est!=='trabajar'){u.est='trabajar';u.ta=0;u.ruta=null;}this.mira(u,e);
  if(e.obra<1){const n=e.nObr||1,q=DT/e.s.t*Math.pow(n,-.3);e.obra+=q;e.hp=Math.min(e.hpMax,e.hp+q*e.hpMax*.9);e.nc=(e.nc||0)+1;if(e.obra>=1){e.obra=1;this.ev.push({t:'hecho',id:e.id,p:e.p,slot:e.slot});this.trasObra(u,e);}}
  else{const j=this.jug[u.p];if(j.res.madera>.05){j.res.madera-=DT*.6;e.hp=Math.min(e.hpMax,e.hp+DT*12);}}}
 trasObra(u,e){if(u.cola&&u.cola.length){this.siguiente(u);return;}if(e&&e.k==='e'){let m=null,md=e.s.muro?18:9;for(const q of this.eds)if(q.p===u.p&&q.obra<1&&q.hp>0){const d=Math.hypot(q.cx-u.x,q.cy-u.y)+(q.nObr>1?2:0)*(q.nc||0?1:0);if(d<md){md=d;m=q;}}if(m){this.asigna(u,{t:'construir',id:m.id});return;}
   if(e.slot==='huerta'&&e.hp>0){this.asigna(u,{t:'recolectar',id:e.id});return;}
   const rs=e.slot==='molino'?['alimento']:e.slot==='almacen'?['madera','piedra','oro']:null;if(rs){let m=null,md=8;for(const n of this.nodos)if(rs.includes(n.r)&&n.q>0){const d=Math.hypot(n.cx-e.cx,n.cy-e.cy);if(d<md){md=d;m=n;}}if(m){this.asigna(u,{t:'recolectar',id:m.id});return;}}}
  if(u.antes){const a=u.antes;u.antes=null;this.otroNodo(u,{},a);return;}
  this.siguiente(u);}
 repuebla(u,o){const v=this.ents.get(o.id);if(!v||v.estado!=='despoblada'){this.siguiente(u);return;}if(this.distRect(u.x,u.y,v)>.9){const a=this.anda(u,v,.75);if(a==='no'&&++u.atasco>5)this.siguiente(u);return;}
  u.est='quieto';if(!v.repob.includes(u.id))v.repob.push(u.id);const g=v.repob.map(i=>this.ents.get(i)).filter(q=>q&&q.p===u.p&&q.o&&q.o.t==='repoblar');const n=this.genteRepoblar(u.p);
  if(g.length>=n){const j=this.jug[u.p];if(!this.paga(j,D.VILLA.repoblar.coste)){if(this.tick%100===0)this.ev.push({t:'aviso',p:u.p,m:'Faltan recursos para repoblar '+v.lore.nombre+' (120 de alimento y 120 de madera)'});return;}
   for(const q of g.slice(0,n)){q.hp=0;this.ents.delete(q.id);this.sucio=true;}v.estado='capitulada';v.p=u.p;v.hp=v.hpMax*.4;v.vigor=.4;v.tEstado=this.t;v.repob=[];this.palabra(u.p,5);j.est.repobladas++;this.ev.push({t:'repoblada',p:u.p,id:v.id});}}
 /* ---------- edificios y villas ---------- */
 tira(e,sa,alc,filtro){if(this.esc&&(e.k==='v'&&this.esc.salida||this.esc.tregua>this.t))return;if(e.cd>0){e.cd-=DT;return;}if(this.tick%4!==e.id%4)return;let m=null,md=1e9;for(const u of this.cerca(e.cx,e.cy,alc+e.w/2)){if(!filtro(u)||u.paz)continue;const d=this.distRect(u.x,u.y,e);if(d<=alc&&d<md){md=d;m=u;}}if(m){e.cd=sa.cad;this.dispara(e.p,sa,e.cx,e.cy,m,'flecha',null);if(e.k==='v'||e.slot==='alcazar')this.dispara(e.p,sa,e.cx+.4,e.cy-.4,m,'flecha',null);}}
 pasoE(e){e.nObr=Math.max(1,e.nc||1);e.nc=0;if(e.obra<1)return;if(this.libre)this.guardia(e);const j=this.jug[e.p];
  if(e.s.atk)this.tira(e,{atk:e.s.atk+(j.epoca-1)*1.5,tipo:'perfora',cad:e.s.cad,z:e.slot==='torre'?1.8:2},e.s.alc,u=>!this.amigo(u.p,e.p));
  const q=e.cola[0];if(!q)return;if(q.k==='u'&&q.t>=q.T){if(j.pob>=j.pobMax){if(!e.lleno){e.lleno=true;this.ev.push({t:'sinCasas',p:e.p});}return;}}
  q.t+=DT*(this.op.prisa||1)*(this.libre?this.ritmo(e,q):1);if(q.t<q.T)return;if(q.k==='u'&&j.pob>=j.pobMax)return;e.lleno=false;e.cola.shift();
  if(q.k==='u'){j.pob++;const d=e.reu||{x:e.cx+(e.p?-1:1)*3,y:e.cy+(e.p?-1:1)*3};const a=Math.atan2(d.y-e.cy,d.x-e.cx);const x=e.cx+Math.cos(a)*(e.w/2+.8),y=e.cy+Math.sin(a)*(e.w/2+.8);const u=this.unidad(e.p,q.slot,x,y);
   if(e.reu){const ob=e.reu.id&&this.ents.get(e.reu.id);if(ob&&(u.slot==='aldeano'&&(ob.k==='n'&&ob.tipo!=='pez'||ob.slot==='huerta')||u.slot==='pesquero'&&ob.tipo==='pez'))this.asigna(u,{t:'recolectar',id:ob.id});else if((u.slot==='aldeano'&&e.reu.r!=='pesca'||u.slot==='pesquero'&&e.reu.r==='pesca')&&e.reu.r)this.otroNodo(u,{},e.reu.r);else if(u.s.mar&&this.libre)this.orden(e.p,[u.id],{t:'mover',x:e.reu.x,y:e.reu.y});else this.asigna(u,{t:u.slot==='aldeano'?'mover':'atacarmover',x:e.reu.x,y:e.reu.y});}this.ev.push({t:'creada',p:e.p,id:u.id,slot:q.slot});}
  else{j.enCurso.delete(q.tec);if(q.tec==='epoca'){j.epoca++;this.ev.push({t:'epoca',p:e.p,ep:j.epoca});}else{j.tec.add(q.tec);this.ev.push({t:'tecnica',p:e.p,tec:q.tec});}if(this.libre)this.renueva(e.p,q.tec);}}
 pasoV(v){if(v.rendida>=0||v.estado==='despoblada')return;this.tira(v,{atk:D.VILLA.atk,tipo:'perfora',cad:D.VILLA.cad,z:1.4},D.VILLA.alc,u=>v.p>=0?!this.amigo(u.p,v.p):this.t-v.enojo[u.p]<6);}
 /* ---------- niebla ---------- */
 niebla(){const N=this.N;for(const j of this.jug)j.vis.fill(0);const pinta=(j,cx,cy,r)=>{const r2=r*r,x0=Math.max(0,Math.floor(cx-r)),x1=Math.min(N-1,Math.ceil(cx+r)),y0=Math.max(0,Math.floor(cy-r)),y1=Math.min(N-1,Math.ceil(cy+r));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const dx=x+.5-cx,dy=y+.5-cy;if(dx*dx+dy*dy<=r2){const k=y*N+x;j.vis[k]=1;j.exp[k]=1;}}};if(this.esc&&this.esc.vista)for(const[p,x,y,r]of this.esc.vista)pinta(this.jug[p],x,y,r);
  for(const u of this.uds)pinta(this.jug[u.p],u.x,u.y,u.s.vis+.5);for(const e of this.eds)pinta(this.jug[e.p],e.cx,e.cy,e.obra<1?2.5:e.s.vis+e.w/2);for(const v of this.villas)if(v.p>=0)pinta(this.jug[v.p],v.cx,v.cy,D.VILLA.vis+2);}
 ve(p,x,y){x|=0;y|=0;if(x<0||y<0||x>=this.N||y>=this.N)return false;return this.jug[p].vis[y*this.N+x]===1;}
}
RQ.Sim=Sim;
})();
