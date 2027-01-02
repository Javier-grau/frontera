/* Campaña de Fernando III: herramientas comunes a sus cuatro capítulos (mapas, víveres, recuas, rivales que cercan y rivales que resisten). */
(function(){
const RQ=globalThis.RQ,V2=RQ.V2,D=RQ.DATA,T=RQ.T,cal=V2.cal,F=RQ.FER={};
const lim=F.lim=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=F.dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
F.vivo=V2.vivo;F.not=V2.not;F.hec=V2.hec;F.gesto=V2.gesto;
F.tropas=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&!u.s.mar&&!u.recua&&!u.paz);
F.villas=(s,p)=>s.villas.filter(v=>v.p===p&&v.estado==='capitulada'&&v.rendida<0);
F.jefe=(s,p,slot,n,x,y,hp,nota)=>{const u=s.unidad(p,slot,x,y);Object.assign(u,{heroe:n,hp,hpMax:hp,nota});return u.id;};
F.refuerzo=(s,p,slot,n,x,y,x2,obj)=>{const ids=[];n=Math.round(n);for(let i=0;i<n;i++){const l=s.libreCerca((x|0)+i%5,(y|0)+(i/5|0));if(l){const u=s.unidad(p,slot,l.x+.5,l.y+.5);if(x2)Object.assign(u,x2);ids.push(u.id);}}if(obj&&ids.length)s.orden(p,ids,obj,false,true);return ids;};
F.quita=(s,p,slot,n)=>{for(const u of s.uds)if(n>0&&u.p===p&&u.slot===slot&&u.hp>0&&!u.heroe&&!u.recua){n--;s.mata(u,-1);}};
F.quita1=(s,p,L,n)=>{for(const k of L){const a=s.uds.filter(u=>u.p===p&&u.slot===k&&u.hp>0&&!u.heroe&&!u.recua).slice(0,n);n-=V2.marcha(s,a);}};
F.paga=(r,n)=>({si:s=>s.jug[s.esc.yo].res[r]>=n,c:s=>{s.jug[s.esc.yo].res[r]-=n;}});
F.op=(h,p)=>p?{si:p.si,h:s=>{p.c(s);h(s);}}:{h};F.el=(k,v,f)=>s=>{s.esc.elec[k]=v;if(f)f(s);};
F.viv=(s,d)=>{s.esc.viveres=lim(s.esc.viveres+d,0,100);};
F.oro=(s,n)=>{s.jug[s.esc.yo].res.oro+=n;};
/* ---------- mapa ---------- */
F.esc=(s,id,x)=>{s.esc={id,yo:s.op.yo,vistos:[],elec:{},tDlg:0,...structuredClone(V2.ini),recuas:0,cortadas:0,perd:[0,0],vil:0,...x};};
F.obra=(s,O)=>{const N=s.N,ter=s.ter,rnd=s.rng,M=N-1,id=(x,y)=>y*N+x,libre=new Uint8Array(N*N),K={N,ter,rnd,id,libre};
 K.camino=(L,pu)=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],n=dist(a[0],a[1],b[0],b[1])*2;for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u|0,Y=y+v|0;if(X>=0&&Y>=0&&X<N&&Y<N){libre[id(X,Y)]=1;if(pu&&ter[id(X,Y)]===T.AGUA)ter[id(X,Y)]=pu;}}const k=id(x|0,y|0);if(ter[k]<=T.TIERRA)ter[k]=T.CAMINO;}}};
 K.ed=(slot,x,y,p=1,x2)=>{const e=s.edificio(p,slot,x,y,true);if(x2)Object.assign(e,x2);return e;};
 K.cabe=(x,y,w,f)=>{for(let b=0;b<w;b++)for(let a=0;a<w;a++){const X=x+a,Y=y+b;if(X<1||Y<1||X>=M||Y>=M||s.ocup[id(X,Y)]||ter[id(X,Y)]>=T.AGUA||f&&!f(X,Y))return false;}return true;};
 K.casas=(p,L,w=2,slot='casa',f)=>{for(const[x,y]of L)if(K.cabe(x,y,w,f))K.ed(slot,x,y,p);};
 /* muralla alrededor de lo que den(x,y) diga que está dentro; las puertas se ponen antes */
 K.muro=(p,den,x0,y0,x1,y1,cada,c,fuerza)=>{const an=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(den(x,y)||s.ocup[id(x,y)]||ter[id(x,y)]>=T.AGUA)continue;let t=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(den(x+a,y+b))t=1;if(t)an.push([x,y,Math.atan2(y+.5-c.y,x+.5-c.x)]);}
  an.sort((a,b)=>a[2]-b[2]);const L=an.map((q,i)=>K.ed(i%cada===2?'torre':'muralla',q[0],q[1],p));for(const e of L)e.hp=e.hpMax=Math.round(e.hpMax*(e.slot==='muralla'?fuerza:fuerza*.65));return L;};
 K.puerta=(p,x,y,nom,nota,f=1.6)=>{const e=K.ed('puerta',x,y,p,{nom,nota});e.hp=e.hpMax=Math.round(e.hpMax*f);return e;};
 K.villas=(L,p=1)=>L.forEach((d,i)=>{const v={id:s.sig++,k:'v',x:d.x,y:d.y,w:4,cx:d.x+2,cy:d.y+2,lore:RQ.LUGARES[d.id],estilo:d.estilo===undefined?2:d.estilo,hp:d.hp||900,hpMax:d.hp||900,estado:'capitulada',p:d.p===undefined?p:d.p,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1,tRec:36+i*26};
  s.ents.set(v.id,v);s.villas.push(v);s.marca(v,v.id);for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const X=d.x+x,Y=d.y+y;if(X<N&&Y<N&&ter[id(X,Y)]<T.AGUA)ter[id(X,Y)]=T.TIERRA;}});
 K.pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=M||y>=M)return false;const k=id(x,y);if(s.ocup[k]||ter[k]>=T.AGUA||libre[k]||O.veda&&O.veda(x,y)||s.eds.some(e=>e.plano&&s.dentro(e,x+.5,y+.5)))return false;s.nodo(t,x,y);return true;};
 K.grupo=(t,gx,gy,n)=>{let c=0;for(let r=0;r<7&&c<n;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(c<n&&Math.max(Math.abs(u),Math.abs(v))===r&&K.pon(t,gx+u,gy+v))c++;};
 K.monte=(gx,gy,n,r,q=.5)=>{for(let i=0;i<n;i++){const z=Math.sqrt(rnd())*r,g=rnd()*6.28;K.pon(rnd()<q?'pino':'encina',gx+Math.cos(g)*z,gy+Math.sin(g)*z);}};
 K.siembra=(n,f)=>{for(let i=0;i<n;i++){const x=rnd()*N|0,y=rnd()*N|0;if(!s.villas.some(v=>dist(v.cx,v.cy,x,y)<5))K.pon(f(x,y,rnd()),x,y);}};
 K.tropa=(p,slot,n,x,y,x2)=>{for(let i=0;i<n;i++){const u=s.unidad(p,slot,x+(i%5)*.8,y+(i/5|0)*.8);if(x2)Object.assign(u,x2);}};
 return K;};
F.res=(s,a,b)=>{for(const j of s.jug){j.epoca=3;j.veto=['traductores'];Object.assign(j.res,j.i?b:a);}};
F.ve=(s,f)=>{const N=s.N;for(const j of s.jug)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(f(j.i,x,y))j.exp[y*N+x]=1;};
/* ---------- recuas: cada villa de p manda comida a la plaza ---------- */
F.recuas=(s,p,o)=>{const e=s.esc;for(const v of F.villas(s,p)){v.tRec=(v.tRec||0)-1;if(v.tRec<=0){v.tRec=o.cada;if(s.t-Math.max(...v.enojo)<8){v.tRec=12;continue;}const l=s.libreCerca(v.cx+3|0,v.cy-3|0);if(l){const u=s.unidad(p,'aldeano',l.x+.5,l.y+.5);u.recua=o.vale;}}}
 for(const u of s.uds)if(u.recua&&u.hp>0&&u.p===p){if(o.llega(u)){V2.marcha(s,[u]);F.viv(s,u.recua);e.recuas++;V2.bar(s,p,.6);s.ev.push({t:'recua',p,ok:true});}else if(!u.o)s.asigna(u,{t:'mover',...o.meta(u)});}
 const nv=F.villas(s,p).length;if(!e.vil0){e.vil0=1;e.vil=nv;}if(nv<e.vil){V2.bar(s,p,-5);V2.bar(s,1-p,4);}e.vil=nv;};
/* el jefe propio se cura junto a su casa; el rey enemigo herido se retira y vuelve */
F.cura=(s,c)=>{const h=F.vivo(s,s.esc['h'+s.esc.yo]);if(h&&c&&dist(h.x,h.y,c.x,c.y)<7)h.hp=Math.min(h.hpMax,h.hp+6);};
F.huye=(s,k,c,datos,d)=>{const e=s.esc,r=F.vivo(s,e[k]),p=1-e.yo;if(r&&r.hp<r.hpMax*.4){V2.marcha(s,[r]);e[k]=0;e.reyV=cal(s)+70;V2.bar(s,p,-d);F.not(s,'huye',true);}else if(!e[k]&&e.reyV&&cal(s)>e.reyV){e.reyV=0;const l=s.libreCerca(c.x|0,c.y+3|0);if(l)e[k]=F.jefe(s,p,datos[0],datos[1],l.x+.5,l.y+.5,datos[2],datos[3]);}else if(r&&s.t-r.golpe>10&&dist(r.x,r.y,c.x,c.y)<8)r.hp=Math.min(r.hpMax,r.hp+6);};
F.brecha=(s,p)=>{const e=s.esc;if(!e.brecha&&s.jug[1-p].est.brechas>0){e.brecha=cal(s)||1;V2.bar(s,1-p,5);V2.bar(s,p,-7);F.not(s,'brecha',e.yo!==p);}};
F.abate=(s,p,x,y,n)=>{for(const e of s.eds.filter(e=>e.p===p&&(e.s.muro||e.slot==='torre')&&e.hp>0).sort((a,b)=>dist(a.cx,a.cy,x,y)-dist(b.cx,b.cy,x,y)).slice(0,n))s.mata(e,0);};
/* los vencidos que salen: se vuelven gente de paz y caminan hacia d */
F.salen=(s,p,d,n,x,y,nom)=>{for(const u of s.uds)if(u.p===p&&u.hp>0&&!u.s.mar&&u.slot!=='asedio'){u.paz=1;}F.refuerzo(s,p,'aldeano',n,x,y,{paz:1,nom});s.orden(p,s.uds.filter(u=>u.p===p&&u.paz&&u.hp>0).map(u=>u.id),{t:'mover',x:d.x,y:d.y},false,true);};
F.fecha=(tabla,anyo)=>s=>{let c=cal(s),i=0;while(i<tabla.length-1&&c>=tabla[i+1][0])i++;const[t0,m,d0,d1,a]=tabla[i],t1=i<tabla.length-1?tabla[i+1][0]:t0+60,d=Math.min(d1,Math.round(d0+(d1-d0)*(c-t0)/(t1-t0)));return d+' de '+m+' de '+(a||anyo);};
F.hay=(s,p,x,y,r)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&!u.s.mar&&!u.paz&&dist(u.x,u.y,x,y)<r).length;
/* ================= Rivales =================
 Cada capítulo dice en E.ia[p] cómo juega ese bando: {modo:'plaza'|'cerco', c:centro propio, plaza:centro de la ciudad, r, dentro(u), …} */
const ronda=F.ronda=(s,p,L,x,y,r)=>{const f=L.filter(u=>!u.o&&dist(u.x,u.y,x,y)>r);if(f.length)s.orden(p,f.map(u=>u.id),{t:'atacarmover',x,y},false,true);};
class IAFer{
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.q=RQ.ESC[sim.esc.id].ia[p];this.j.mult=nivel==='facil'?.72:nivel==='dificil'?1.35:1;
  if(!sim.esc.gu&&nivel!=='facil'){sim.esc.gu=1;const n=nivel==='dificil'?6:2,c=this.q.nace;F.refuerzo(sim,p,'lancero',n,c.x,c.y);F.refuerzo(sim,p,'tirador',n,c.x+1,c.y+1);}
  this.r=RQ.rngDe((sim.op.semilla||1)*53+p);this.sig=1;this.tSal=0;this.sal=[];this.ejer=[];this.finSal=0;this.meta=0;}
 paso(){const s=this.s,e=s.esc;if(s.fin||s.t<this.sig||e.toma!==undefined||e.tregua>s.t)return;this.sig=s.t+2;const p=this.p,q=this.q,m=this.j.mult;for(const id of this.j.pend.slice())s.decidir(p,id,'capitulacion');
  if(q.antes)q.antes(s,this);
  const L=F.tropas(s,p).filter(u=>!u.ali&&!u.soc&&!u.fijo),en=F.tropas(s,1-p);if(q.modo==='cerco')this.cerca(L,en,m);else this.resiste(L,en,m);if(q.luego)q.luego(s,this,L,en);}
 trabaja(L,max,m){const s=this.s,p=this.p,j=this.j,q=this.q,ald=s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot==='aldeano'&&!u.recua&&!u.paz),f=(q.pobre&&q.pobre(s)?.35:1)*m*2*(q.renta||1);j.res.alimento+=f;j.res.madera+=.5*f;j.res.piedra+=.3*f;j.res.oro+=.45*f;
  const cnt=k=>L.filter(u=>u.slot===k).length,pide=(a,k,x)=>{const b=s.eds.find(b=>b.p===p&&b.slot===a&&b.obra>=1&&b.hp>0);if(b&&b.cola.length<1&&cnt(k)<x)s.producir(p,b.id,k);};
  if(L.length<max){pide('cuartel',cnt('tirador')<cnt('lancero')*.8?'tirador':'lancero',18);pide('caballeriza',cnt('pesada')<5&&this.r()<.4?'pesada':'ligera',8);}if(ald.length<(q.gente||6))pide('alcazar','aldeano',99);return ald;}
 /* la plaza: repara, guarda el tramo amenazado y sale cuando ve poca gente cerca */
 resiste(tr,en,m){const s=this.s,p=this.p,q=this.q,e=s.esc,den=q.dentro,ald=this.trabaja(tr,(q.max||30)*m,m),hj=F.vivo(s,e['h'+p]);
  const intr=en.filter(u=>den(u));if(!intr.length){const rota=s.eds.filter(b=>b.p===p&&den({x:b.cx,y:b.cy},2)&&(b.obra<1||b.hp<b.hpMax*.7)&&!en.some(u=>dist(u.x,u.y,b.cx,b.cy)<6));for(const u of ald)if(!u.o||u.o.t==='recolectar'){const b=rota.shift();if(b)s.orden(p,[u.id],{t:'construir',id:b.id});else if(!u.o){const h=s.eds.find(b=>b.p===p&&b.slot==='huerta'&&b.gente<2);if(h&&!en.some(v=>dist(v.x,v.y,h.cx,h.cy)<9))s.orden(p,[u.id],{t:'recolectar',id:h.id});}}}
  const G=tr.filter(u=>u!==hj&&u.slot!=='asedio');
  for(const u of tr)if(u.slot==='asedio'&&!u.o){const b=en.filter(v=>dist(v.x,v.y,u.x,u.y)<u.s.alc+.5).sort((a,c)=>(c.slot==='asedio')-(a.slot==='asedio'))[0];if(b)s.orden(p,[u.id],{t:'atacar',id:b.id},false,true);}
  if(!G.length)return;if(intr.length){const o=intr[0];s.orden(p,G.filter(u=>!u.obj&&!(u.o&&u.o.t==='atacar')).map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y},false,true);return;}
  const vive=this.sal.map(i=>s.ents.get(i)).filter(u=>u&&u.hp>0);if(vive.length){if(s.t>this.finSal||vive.length<3){s.orden(p,vive.map(u=>u.id),{t:'mover',x:q.nace.x,y:q.nace.y},false,true);this.sal=[];this.tSal=s.t+(q.descanso||92)/m+this.r()*50;}return;}
  const lej=G.filter(u=>!u.o&&!den(u,.4));if(lej.length)s.orden(p,lej.map(u=>u.id),{t:'mover',x:q.nace.x,y:q.nace.y},false,true);
  const am=en.filter(u=>dist(u.x,u.y,q.c.x,q.c.y)<q.r+8)[0];if(am){const l=dist(am.x,am.y,q.c.x,q.c.y)||1,z={x:q.c.x+(am.x-q.c.x)/l*(q.r-1.5),y:q.c.y+(am.y-q.c.y)/l*(q.r-1.5)},a=G.filter(u=>u.slot==='tirador'&&!u.o&&dist(u.x,u.y,z.x,z.y)>3.5);if(a.length)s.orden(p,a.map(u=>u.id),{t:'mover',...z},false,true);}
  if(e.plazo||cal(s)<(q.desde||70)||s.t<this.tSal||G.length<12)return;const o=q.salida(s,this,en);if(!o||en.filter(u=>dist(u.x,u.y,o.x,o.y)<6).length>G.length*.4)return;const g=G.filter(u=>u.slot!=='tirador').slice(0,10);if(g.length<6)return;this.sal=g.map(u=>u.id);this.finSal=s.t+44;s.orden(p,this.sal,o.id?{t:'atacar',id:o.id}:{t:'atacarmover',x:o.x,y:o.y},false,true);}
 /* quien cerca: guarda su campamento, bate el muro, castiga el campo y asalta cuando hay por dónde */
 cerca(L,en,m){const s=this.s,p=this.p,q=this.q,e=s.esc,R=q.c,h=F.vivo(s,e['h'+p]);if(!L.length)return;this.trabaja(L,(q.max||44)*m,m);if(h&&!h.o&&dist(h.x,h.y,R.x,R.y)>5)s.orden(p,[h.id],{t:'mover',x:R.x,y:R.y+2},false,true);
  const G=L.filter(u=>u!==h),cer=en.filter(u=>dist(u.x,u.y,R.x,R.y)<11);
  if(e.dormido>s.t){const f=G.filter(u=>dist(u.x,u.y,R.x,R.y+3)>8&&!(u.o&&u.o.t==='mover')&&!en.some(v=>dist(u.x,u.y,v.x,v.y)<4));if(f.length)s.orden(p,f.map(u=>u.id),{t:'mover',x:R.x,y:R.y+4},false,true);this.sal=[];this.tSal=Math.max(this.tSal,e.dormido);return;}
  if(cer.length){const o=cer[0];s.orden(p,G.filter(u=>!u.obj&&dist(u.x,u.y,R.x,R.y)<20&&u.slot!=='asedio').map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y},false,true);return;}
  const pt=q.tramo(s),mu=s.eds.filter(k=>k.p!==p&&k.hp>0&&(k.s.muro||k.slot==='torre')).sort((a,c)=>dist(a.cx,a.cy,pt.x,pt.y)-dist(c.cx,c.cy,pt.x,pt.y))[0],al=s.eds.find(k=>k.p!==p&&k.slot==='alcazar'&&k.hp>0);
  const cerrado=mu&&dist(mu.cx,mu.cy,pt.x,pt.y)<2.6;for(const u of G)if(u.slot==='asedio'&&!u.o&&cal(s)>(q.maquinas||50)){const k=cerrado?mu:al;if(k)s.orden(p,[u.id],{t:'atacar',id:k.id},false,true);}
  const inf=G.filter(u=>u.slot!=='asedio'),vive=this.sal.map(i=>s.ents.get(i)).filter(u=>u&&u.hp>0);
  if(vive.length){if(vive.length<5||s.t>this.tSal+75){s.orden(p,vive.map(u=>u.id),{t:'mover',x:R.x,y:R.y+4},false,true);this.sal=[];this.tSal=s.t+64/m;}else if(this.meta&&al)ronda(s,p,vive,al.cx,al.cy+3,3);return;}
  if(q.reparte)q.reparte(s,this,inf);else{const g=q.guardia(s);ronda(s,p,inf,g.x,g.y,5);}if(cal(s)<(q.desde||80)||s.t<this.tSal||inf.length<12*Math.min(1,m+.1))return;
  if(!cerrado&&inf.length>=(q.asalto||20)*Math.min(1,m+.08)||cal(s)>(q.tarde||420)&&inf.length>(q.asalto||20)+4&&this.r()<.25){const n=inf.slice(0,Math.ceil(inf.length*(m<1?.55:.72)));this.sal=n.map(u=>u.id);this.tSal=s.t;this.meta=1;if(al)s.orden(p,this.sal,{t:'atacarmover',x:al.cx,y:al.cy+3},false,true);}
  else{const V=F.villas(s,1-p),v=V.length?V[this.r()*V.length|0]:null,b=s.eds.filter(k=>k.p!==p&&k.slot==='huerta'&&k.hp>0&&(!q.fuera||q.fuera(k)))[0],o=q.castigo?q.castigo(s,this):v&&this.r()<.4?v:b,g2=inf.filter(u=>u.s.clase==='caballeria').slice(0,8);if(o&&g2.length>4){this.sal=g2.map(u=>u.id);this.tSal=s.t;this.meta=0;s.orden(p,this.sal,o.id?{t:'atacar',id:o.id}:{t:'atacarmover',x:o.x,y:o.y},false,true);}}}
}
IAFer.prototype.clase='IAFer';RQ.IAFer=IAFer;
F.rival=(s,yo,n)=>new IAFer(s,1-yo,n);
/* ---------- remate común: qué dice cada barra ---------- */
F.pan=(s,o)=>{const v=s.esc.viveres;o.push(v>70?['Tienen pan de sobra',1]:v>50?['Tienen pan para unas semanas',0]:v>25?['El pan empieza a faltar',-1,'el pan']:v>6?['Queda muy poco pan',-2,'el pan']:['No queda pan',-3,'el hambre']);};
/* prepara un capítulo: medidores, reloj y piezas del diseño nuevo */
F.monta=(id,E,o)=>{Object.assign(E,{v2:1,ocio:1,entero:true,corona:true,sinAlcazar:true,resuelve:V2.resuelve,rival:F.rival,objetivo:()=>null});RQ.ESC[id]=E;E.medidores=V2.medidores(E,o.lug);E.tic=V2.reloj(E,o);};
/* escribe una escena de golpe: h título, t texto, c consejeros, o [[opción, riesgo a la vista, si ocurrió, desenlace]…] */
F.escena=(S,k,q)=>{S.dlg[k]={h:q.h,g:q.g||'juego',t:q.t,n:q.n,s:q.s,cons:q.c,o:q.o.map(x=>[x[0],x[1],x[2]||'',x[3]]),...(q.fe?{fe:q.fe}:{}),...(q.alt?{alt:q.alt}:{}),...(q.son?{son:q.son}:{}),...(q.oculta?{oculta:1}:{})};};
})();
