(function(){const Math=globalThis.RQ.MATE;
/* PARTIDA LIBRE: tierras con nombre. Mapas irregulares, sin simetría: ríos que solo se cruzan por sus pasos, sierras con puertos y caminos que los buscan.
   Cada función devuelve {bases, villas, riscos, bosques, puntos de recursos, rotulos, pisa(x,y), ter(x,y,t)}; lo demás lo pone generar(). */
const RQ=globalThis.RQ,X=RQ.LIBRE,T=RQ.T,P=RQ.Libre.prototype,H=Math.hypot;
const v=(id,nombre,nombreAndalusi,nota)=>({id,nombre,nombreAndalusi,nota,solo:1});
RQ.LORE.villas.push(
 v('calatrava','Calatrava','Qal‘at Rabah','Plaza fuerte junto al Guadiana. En 1158 Sancho III la ofreció a quien se atreviera a defenderla, y de ahí nació la orden de Calatrava. Se perdió después de Alarcos (1195) y se recobró en 1212.'),
 v('malagon','Malagón','','Castillo en el camino de Toledo a Sierra Morena. Lo asaltaron en junio de 1212, camino de Las Navas, y casi nadie de la guarnición salió vivo.'),
 v('salvatierra','Salvatierra','','La orden de Calatrava la conservó en plena tierra almohade hasta 1211, cuando el califa al-Násir la rindió tras un largo asedio.'),
 v('banos','Baños','','Hoy, Baños de la Encina. Castillo de tapial a la salida de la sierra. Alfonso VIII lo tomó en 1212, pocos días después de Las Navas.'),
 v('vilches','Vilches','','Guarda el camino que baja de la sierra. Cayó en 1212, después de Las Navas.'),
 v('ubeda','Úbeda','Ubbada','Alfonso VIII la tomó en 1212, pero no la conservó. Fernando III la ganó en 1233.'),
 v('baeza','Baeza','Bayyasa','Alfonso VII la ocupó en 1147 y los almohades la recobraron diez años después. Con Fernando III volvió a Castilla.'),
 v('merida','Mérida','Márida','Alfonso IX de León la tomó en 1230, camino de Badajoz.'),
 v('caceres','Cáceres','','Hacia 1170 nació aquí la hermandad que sería la orden de Santiago. Alfonso IX de León ganó la villa en 1229.'),
 v('zamora','Zamora','Sammura','Alfonso III la repobló en 893 y la hizo la gran plaza leonesa del Duero. Almanzor la saqueó casi un siglo después.'),
 v('simancas','Simancas','','En 939 Ramiro II de León venció ante sus muros al califa Abderramán III.'),
 v('osma','Osma','Wajshama','Los condes castellanos la repoblaron en 912, a la vez que San Esteban de Gormaz y Roa. Se perdió y se recobró varias veces.'),
 v('penafiel','Peñafiel','','Fortaleza del Duero que pasó de unos a otros. El conde Sancho García de Castilla la recobró a comienzos del siglo XI.'),
 v('berlanga','Berlanga','','Fernando I la tomó hacia 1060, un año después que Gormaz.'),
 v('murviedro','Murviedro','Murbaytar','La antigua Sagunto. El Cid la tomó en 1098, y se perdió cuando los suyos dejaron Valencia.'),
 v('puig','El Puig','Yubayla','En 1237 una hueste de Jaume I, muy inferior en número, venció aquí a Zayyán y dejó Valencia al alcance del rey.'),
 v('alzira','Alzira','al-Yazira','«La isla», entre dos brazos del Júcar. Se entregó a Jaume I a finales de 1242.'),
 v('xativa','Xàtiva','Shatiba','Famosa por su papel. En 1244 su alcaide entregó a Jaume I el castillo menor y se reservó el mayor por dos años.'),
 v('segorbe','Segorbe','Shubrub','Refugio de Abu Zayd, el último gobernador almohade de Valencia, que se alió con Jaume I. El rey la tomó en 1245.'),
 v('requena','Requena','Rakkana','Castilla la ganó hacia 1238. Por eso fue castellana durante siglos: no pasó a la provincia de Valencia hasta 1851.'),
 v('albarracin','Albarracín','','Fue taifa de los Banu Razín. Desde 1170, más o menos, fue señorío de los Azagra, que no obedecían ni a Castilla ni a Aragón.'));
/* ---------- ríos ----------
   L: [{P:[[x,y]…], an: ancho en casillas (1 = arroyo que se pasa por cualquier sitio)}]; pasos: [[x,y,'puente'|'vado',rótulo]].
   Devuelve por casilla 0 nada, 1 agua honda, 2 vado, 3 puente. */
const PDI=[[1,0],[0,1],[.70710678,-.70710678],[.70710678,.70710678]];
function rios(N,L,pasos,cada,tierra){const g=new Uint8Array(N*N),S=[],rot=[],pon=(x,y,q)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=N||y>=N)return;const k=y*N+x;if(tierra(x,y)&&g[k]!==1)g[k]=q;};
 for(const r of L){let lar=0;for(let i=0;i+1<r.P.length;i++){const[a,b]=r.P[i],[c,d]=r.P[i+1],h=H(c-a,d-b),n=Math.ceil(h/.4)||1;for(let q=0;q<n;q++){const x=a+(c-a)*q/n,y=b+(d-b)*q/n;lar+=h/n;if(r.an<=1){pon(x,y,2);continue;}const w=r.an/2*(1+.22*Math.sin(lar*.19))*(r.nace?Math.min(1,.3+lar/16):1),e=Math.ceil(w);for(let yy=-e;yy<=e;yy++)for(let xx=-e;xx<=e;xx++)if(H(xx,yy)<=w)pon(x+xx,y+yy,1);S.push({x,y,tx:(c-a)/(h||1),ty:(d-b)/(h||1),an:r.an});}}}
 const C=[],abre=(s,tipo)=>{const R=s.an/2+(tipo==='puente'?3:2.6);let pd=PDI[0];if(tipo==='puente'){/* el puente cruza derecho: a lo largo de las casillas o en diagonal */for(const q of PDI)if(Math.abs(q[0]*s.tx+q[1]*s.ty)<Math.abs(pd[0]*s.tx+pd[1]*s.ty))pd=q;}for(let yy=-6;yy<=6;yy++)for(let xx=-6;xx<=6;xx++){const X=Math.round(s.x)+xx,Y=Math.round(s.y)+yy;if(X<0||Y<0||X>=N||Y>=N)continue;const dx=X-s.x,dy=Y-s.y,k=Y*N+X;if(g[k]!==1||H(dx,dy)>R)continue;if(tipo==='puente'){if(Math.abs(dx*pd[1]-dy*pd[0])<=1.05)g[k]=3;}else g[k]=2;}C.push(s);};
 for(const[x,y,t,n]of pasos){let m=null,md=9;for(const s of S){const d=H(s.x-x,s.y-y);if(d<md){md=d;m=s;}}if(!m||C.some(c=>H(c.x-m.x,c.y-m.y)<8))continue;abre(m,t);if(n){const o=t==='puente'?2.7:1.5;rot.push([m.x+o,m.y+o,n,0]);}}
 for(const s of S)if(s.x>4&&s.y>4&&s.x<N-5&&s.y<N-5&&C.every(c=>H(c.x-s.x,c.y-s.y)>cada))abre(s,'vado');
 return{g,rot,C};}
/* nadie se queda sin paso: si el agua dulce encierra un trozo de tierra, se abre un vado hacia el resto */
function cose(N,ter,g,b){for(let v=0;v<16;v++){const W=new Int32Array(N*N),Z=[0];const llena=(k0,id)=>{const Q=[k0];W[k0]=id;let n=0;while(Q.length){const k=Q.pop(),x=k%N,y=(k/N)|0;n++;for(const[q,ok]of[[k-1,x>0],[k+1,x<N-1],[k-N,y>0],[k+N,y<N-1]])if(ok&&!W[q]&&ter[q]!==T.AGUA){W[q]=id;Q.push(q);}}return n;};
  Z.push(llena(b.y*N+b.x,1));let hecho=false;for(let k0=0;k0<N*N&&!hecho;k0++){if(W[k0]||ter[k0]===T.AGUA)continue;const id=Z.length,n=llena(k0,id);Z.push(n);if(n<30)continue;
   const de=new Int32Array(N*N).fill(-1),Q=[];for(let k=0;k<N*N;k++)if(W[k]===id){de[k]=k;Q.push(k);}for(let i=0;i<Q.length&&!hecho;i++){const k=Q[i],x=k%N,y=(k/N)|0;for(const[q,ok]of[[k-1,x>0],[k+1,x<N-1],[k-N,y>0],[k+N,y<N-1]]){if(!ok||de[q]>=0)continue;if(W[q]===1){for(let z=k;de[z]!==z;z=de[z])for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){const u=z+yy*N+xx;if(u>=0&&u<N*N&&g[u]===1)ter[u]=T.VADO;}hecho=true;break;}if(ter[q]===T.AGUA&&g[q]===1){de[q]=k;Q.push(q);}}}}
  if(!hecho)return;}}
/* grafo de caminos: dos sitios se unen si no hay un tercero que quede más cerca de ambos */
P.caminosTierra=function(B,V,libre,otros=[]){const N=this.N,ter=this.ter,Q=B.map(b=>[b.x,b.y+4]).concat(V.map(q=>[q.x+1,q.y+5]),otros);for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length;j++){const d=H(Q[i][0]-Q[j][0],Q[i][1]-Q[j][1]);if(Q.some((q,k)=>k!==i&&k!==j&&Math.max(H(q[0]-Q[i][0],q[1]-Q[i][1]),H(q[0]-Q[j][0],q[1]-Q[j][1]))<d))continue;
  const r=this.ruta(Q[i][0]+.5,Q[i][1]+.5,{x:Q[j][0],y:Q[j][1],w:1},.72);if(!r)continue;let a={x:Q[i][0]+.5,y:Q[i][1]+.5};for(const p of r){const lg=H(p.x-a.x,p.y-a.y),h=Math.ceil(lg*2)||1,am=lg>7?1.7*Math.sin(a.x*3+a.y):0;for(let q=0;q<=h;q++){const w=Math.sin(q/h*Math.PI)*am,x0=a.x+(p.x-a.x)*q/h,y0=a.y+(p.y-a.y)*q/h,x1=(x0-(p.y-a.y)/(lg||1)*w)|0,y1=(y0+(p.x-a.x)/(lg||1)*w)|0,va=!this.bloq(x1,y1)&&ter[y1*N+x1]<=T.CAMINO,x=va?x1:x0|0,y=va?y1:y0|0;if(ter[y*N+x]<=T.CAMINO)ter[y*N+x]=T.CAMINO;for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++)if(x+xx>=0&&y+yy>=0&&x+xx<N&&y+yy<N)libre[(y+yy)*N+x+xx]=1;}a=p;}}};
const AR={0:0,1:T.AGUA,2:T.VADO,3:T.PUENTE};
/* ================= Península =================
   Costa y ríos de Natural Earth, los mismos datos que los mapas de la campaña. Los cinco ríos mayores cortan el paso. */
const PASOS=[[-5.75,41.5,'puente','Puente de Zamora'],[-5,41.5,'puente','Puente de Tordesillas'],[-3.2,41.57,'vado','San Esteban de Gormaz'],[-2.46,41.76,'puente','Puente de Soria'],
 [-4.02,39.86,'puente','Puente de Toledo'],[-4.83,39.96,'vado','Vado de Talavera'],[-6.89,39.72,'puente','Puente de Alcántara'],[-8.5,39.3,'vado','Vado de Santarém'],
 [-6.34,38.92,'puente','Puente de Mérida'],[-3.85,39.1,'vado','Vado de Calatrava'],[-4.78,37.88,'puente','Puente de Córdoba'],[-4.05,38.02,'vado','Vado de Andújar'],[-6,37.4,'puente','Puente de Sevilla'],
 [-2.44,42.47,'puente','Puente de Logroño'],[-1.6,42.06,'vado','Vado de Tudela'],[-.88,41.65,'puente','Puente de Zaragoza'],[.52,40.85,'vado','Paso de Tortosa']];
const PUERTOS=[[-.53,42.8,'Somport'],[-1.32,43,'Roncesvalles'],[-3.5,38.38,'Despeñaperros'],[-4.1,40.87,'Puerto de Guadarrama'],[-5.75,40.6,'Puerto de Béjar'],[-5.77,43.02,'Pajares']];
const NOMBRES=[[-4.9,41.62,'Duero'],[-5.6,39.72,'Tajo'],[-5.2,39.22,'Guadiana'],[-5.35,37.62,'Guadalquivir'],[-.2,41.45,'Ebro'],[-5.1,40.4,'Sierra de Gredos'],[-5,38.33,'Sierra Morena'],[.6,42.55,'Pirineos'],[-3.3,36.95,'Sierra Nevada'],[-2.2,41.35,'Sistema Ibérico'],[-5.3,42.95,'Cordillera Cantábrica'],[-4.6,39.55,'Montes de Toledo']];
P.geografia=function(){const N=this.N,M=N-1,R=this.rng,Q=RQ.MAPA.DATOS,k=(M-3)/7.55,la=40.25,lo=-3.7,co=.766,aT=(l,a)=>{const u=(l-lo)*co*k,v=M+(la-a)*k;return{x:(v+u)/2,y:(v-u)/2};},aG=(x,y)=>({l:(x-y)/k/co+lo,a:la-(x+y-M)/k}),es=N/240;
 const en=(P,l,a)=>{let c=false;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2){const yi=P[i+1],yj=P[j+1];if(yi>a!==yj>a&&l<(P[j]-P[i])*(a-yi)/(yj-yi)+P[i])c=!c;}return c;},ti=new Uint8Array(N*N),pi=new Uint8Array(N*N);
 const cj=Q.TIERRA.map(P=>{let a=99,b=-99,c=99,d=-99;for(let i=0;i<P.length;i+=2){if(P[i]<a)a=P[i];if(P[i]>b)b=P[i];if(P[i+1]<c)c=P[i+1];if(P[i+1]>d)d=P[i+1];}return[P,a,b,c,d];});
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=aG(x+.5,y+.5);if(cj.some(([P,a,b,c,d])=>g.l>=a&&g.l<=b&&g.a>=c&&g.a<=d&&en(P,g.l,g.a)))ti[y*N+x]=1;}
 for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){const g=aG(x,y);if(ti[y*N+x]&&g.a>35.98&&g.l<3.4&&!(g.l>.9&&g.a<40.3)&&g.a<43.85-(g.l>-1.8?(g.l+1.8)*.28:0))pi[y*N+x]=1;}
 const pisa=(x,y)=>{x|=0;y|=0;return x>=0&&y>=0&&x<N&&y<N&&pi[y*N+x]===1;};
 const li=P=>{const o=[];for(let i=0;i<P.length;i+=2){const q=aT(P[i],P[i+1]);o.push([q.x,q.y]);}return o;};
 const Ri=rios(N,Q.RIOS.map((P,i)=>({P:li(P),an:Q.GRANDES[i]?Math.max(2.4,3.3*es):1})).sort((a,b)=>b.an-a.an),PASOS.map(([l,a,t,n])=>{const q=aT(l,a);return[q.x,q.y,t,n];}),33*es,(x,y)=>ti[y*N+x]===1),g=Ri.g;
 /* cada reino, lo más cerca posible de su sitio, en llano, a la orilla de los ríos y no encima */
 const casa=this.libre.civ.map(c=>aT(...X.CIV[c].geo));for(const p of casa){p.x+=R()-.5;p.y+=R()-.5;}
 const vale=[];for(let y=10;y<N-10;y++)for(let x=10;x<N-10;x++){let ok=pisa(x,y);for(let i=0;i<12&&ok;i++){const a=i*.5236;if(!pisa(x+Math.cos(a)*9,y+Math.sin(a)*9))ok=false;}for(let b=-7;b<=7&&ok;b+=1)for(let a=-7;a<=7&&ok;a+=1)if(g[(y+b)*N+x+a]===1)ok=false;if(ok)vale.push([x,y]);}
 const sitio=p=>{let m=null,md=1e9;for(const[x,y]of vale){const d=(x-p.x)*(x-p.x)+(y-p.y)*(y-p.y);if(d<md){md=d;m={x,y};}}return m||{x:Math.round(p.x),y:Math.round(p.y)};};
 let B=casa.map(sitio);for(let v=0;v<30;v++){let mal=false;for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const dx=B[j].x-B[i].x||.5,dy=B[j].y-B[i].y||.3,d=H(dx,dy),D0=N*.31;if(d<D0){mal=true;const f=(D0-d)*.6/d;B[i]=sitio({x:B[i].x-dx*f,y:B[i].y-dy*f});B[j]=sitio({x:B[j].x+dx*f,y:B[j].y+dy*f});}}if(!mal)break;}
 /* sierras: cresta de ancho cambiante, abierta en los puertos conocidos y cada cierto trecho */
 const ri=new Set(),bo=[],rot=Ri.rot.slice(),PU=PUERTOS.map(([l,a,n])=>({...aT(l,a),n}));Q.SIERRAS.forEach(([p,q],s)=>{const a=aT(...p),b=aT(...q),h=H(a.x-b.x,a.y-b.y),nx=-(b.y-a.y)/(h||1),ny=(b.x-a.x)/(h||1);for(let i=0;i<=h;i+=.4){const f=i/es,cx=a.x+(b.x-a.x)*i/h,cy=a.y+(b.y-a.y)*i/h,w=Math.sin(f*.21+s)*2.6*es+Math.sin(f*.53+s*2)*1.1*es,gr=(1.5+Math.sin(f*.37+s*1.7)*.9+Math.sin(f*.11+s)*.7)*(es>.75?1:.6);if(Math.sin(f*.2+s*1.3)>.86)continue;
   for(let t=-gr;t<=gr;t+=.5){const x=Math.round(cx+nx*(w+t)),y=Math.round(cy+ny*(w+t));if(pisa(x,y)&&!g[y*N+x]&&PU.every(u=>H(u.x-x,u.y-y)>3.4))ri.add(y*N+x);}
   if(R()<.055)bo.push({x:cx+nx*(R()<.5?-1:1)*(5+R()*5)*es,y:cy+ny*(R()<.5?-1:1)*(5+R()*5)*es,r:2.5+R()*2.5,m:18+R()*26|0,pi:.85});}});
 for(const u of PU){let c=null,md=11;for(const k of ri){const d=H(k%N-u.x,((k/N)|0)-u.y);if(d<md){md=d;c=k;}}if(c!==null)rot.push([u.x,u.y,u.n,0]);}
 for(const[l,a,n]of NOMBRES){const q=aT(l,a);rot.push([q.x,q.y,n,1]);}
 const VL=[['talavera',-4.83,40.12],['ucles',-2.86,39.98],['medinaceli',-2.43,41.17],['sepulveda',-3.75,41.3],['calatrava',-3.85,38.85],['merida',-6.2,38.6],['caceres',-6.37,39.47],['albarracin',-1.44,40.41],['baeza',-3.47,38.15]].map(([l,a,b])=>({...aT(a,b),l})).filter(v=>B.every(b=>H(b.x-v.x,b.y-v.y)>21*es+4)).slice(0,N>=170?9:5);
 return{bases:B.map((b,i)=>({...b,k:i,g:0})),villas:VL,riscos:[...ri].map(k=>[k%N,(k/N)|0]),bosques:bo,pisa,rotulos:rot,cruces:Ri.C,agua:g,cose:t=>cose(N,t,g,B[0]),pinos:.45,
  ter:(x,y,t)=>{const k=y*N+x;if(!ti[k])return T.AGUA;if(g[k])return AR[g[k]];const q=aG(x,y);return q.a>42.6&&q.l<-1?T.HIERBA:t;}};};
/* ================= Despeñaperros =================
   Arriba, el llano manchego y el Guadiana; abajo, el alto Guadalquivir; en medio, Sierra Morena con unos pocos puertos.
   Coordenadas propias: u, de izquierda a derecha de la pantalla (−1…1); v, de arriba abajo (0…2). El sur es el norte girado, con sus propias irregularidades. */
P.despenaperros=function(){const N=this.N,M=N-1,R=this.rng,n=this.jug.length,L=this.libre,es=N/200,pt=(u,v)=>({x:(v+u)/2*M,y:(v-u)/2*M}),az=a=>(R()-.5)*2*a,W=x=>x*2/M*.7071;
 const f1=R()*6.3,f2=R()*6.3,f3=R()*6.3,cr=u=>1+.045*Math.sin(u*3.7+f1)+.022*Math.sin(u*8.3+f2)+.009*Math.sin(u*21+f3);
 /* reinos: los cristianos arriba y los andalusíes abajo, salvo que los bandos digan otra cosa */
 const J=this.jug.map(j=>j.i),an=p=>X.CIV[L.civ[p]].b==='andalus'?1:0,q=J.map(()=>R());if(L.eq){const s=e=>{const G=J.filter(p=>L.eq[p]===e);return G.reduce((a,p)=>a+an(p),0)/G.length;},c=e=>J.filter(p=>L.eq[p]===e).length;J.sort((a,b)=>c(L.eq[b])-c(L.eq[a])||s(L.eq[a])-s(L.eq[b])||L.eq[a]-L.eq[b]||q[a]-q[b]);}else J.sort((a,b)=>an(a)-an(b)||q[a]-q[b]);
 const Z=(n===2?[[-.16,.48],[.16,1.52]]:n===3?[[-.34,.66],[.34,.66],[.12,1.5]]:[[-.34,.66],[.34,.66],[-.34,1.34],[.34,1.34]]).map(([u,v])=>pt(u+az(.035),v+az(.03))),B=[];J.forEach((p,i)=>{B[p]={x:Math.round(Z[i].x),y:Math.round(Z[i].y),k:i,g:R()*6.28};});
 const lejos=(x,y,r)=>B.every(b=>H(b.x-x,b.y-y)>r);
 /* ríos: el del sur baja entre los reinos; el del norte, al revés */
 const cu=[[.82,1.18],[.45,1.19],[.12,1.26],[0,1.41],[-.12,1.6],[-.33,1.72]],ri2=s=>{const g1=R()*6.3,g2=R()*6.3,O=[];for(let i=0;i+1<cu.length;i++)for(let q=0;q<10;q++){const t=q/10,a=cu[i],b=cu[i+1],u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t,w=Math.sin((i+t)*2.1+g1)*.03+Math.sin((i+t)*5+g2)*.012;let p=s>0?pt(u+w*.6,v+w):pt(-u+w*.6,2-v+w);for(const b0 of B){const d=H(p.x-b0.x,p.y-b0.y),D0=13+4*es;if(d<D0){const f=D0/(d||1);p={x:b0.x+(p.x-b0.x)*f,y:b0.y+(p.y-b0.y)*f};}}O.push([p.x,p.y]);}return{P:O,an:3.1};};
 const cs=(s,u,v,t,nm)=>{const p=s>0?pt(u,v):pt(-u,2-v);return[p.x,p.y,t,nm];},rr=[ri2(-1),ri2(1)],cerca=(r,c)=>{let m=r.P[0],md=1e9;for(const p of r.P){const d=H(p[0]-c[0],p[1]-c[1]);if(d<md){md=d;m=p;}}return[m[0],m[1],c[2],c[3]];};
 const Ri=rios(N,rr,[cerca(rr[0],cs(-1,.5,1.19,'vado','Vado del Guadiana')),cerca(rr[0],cs(-1,.02,1.36,'puente','Puente de Alarcos')),cerca(rr[0],cs(-1,-.16,1.63,'vado','')),cerca(rr[1],cs(1,.5,1.19,'vado','Vado de Mengíbar')),cerca(rr[1],cs(1,.02,1.36,'puente','Puente de Andújar')),cerca(rr[1],cs(1,-.16,1.63,'vado',''))],Math.max(26,40*es),()=>true),g=Ri.g;
 /* puertos: uno ancho por donde va el camino, un desfiladero y otros que cambian de sitio */
 const np=N<110?3:N<160?4:5,nom=np===3?['Puerto del Rey','Despeñaperros','Puerto del Muradal']:np===4?['Puerto del Rey','Despeñaperros','Puerto del Muradal','Paso de Montizón']:['Paso de la Alcudia','Puerto del Rey','Despeñaperros','Puerto del Muradal','Paso de Montizón'];
 const PU=nom.map((nn,i)=>({n:nn,u:-.72+1.44*(i+.5)/np+az(.05),w:(nn==='Despeñaperros'?1.5:nn==='Puerto del Muradal'?3.4:2.3+R())*Math.max(.85,Math.min(1.2,es*1.1))})),S=new Set(),bo=[],roca=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x>=1&&y>=1&&x<N-1&&y<N-1&&!g[y*N+x])S.add(y*N+x);},paso=(u,k=1)=>PU.some(p=>Math.abs(p.u-u)*M*.7071<p.w*k);
 for(let u=-1;u<=1;u+=.35/M){const v=cr(u);if(paso(u))continue;const gr=1.3+.8*Math.sin(u*31+f2)+.55*Math.sin(u*13+f3);for(let t=-Math.max(.8,gr);t<=Math.max(.8,gr);t+=.5){const p=pt(u,v+W(t));roca(p.x,p.y);}}
 /* segunda cresta, a trozos y con los huecos en otro sitio: detrás de cada puerto hay que volver a elegir */
 for(const s of[-1,1])for(let u=-.9;u<=.9;u+=.35/M){if(Math.sin(u*9+f1*s+s)<.28||paso(u,1.7))continue;const p0=pt(u,cr(u)+s*W((9+2.5*Math.sin(u*17+f2))*Math.max(.7,es)));for(const t of[0,.7]){roca(p0.x+t,p0.y+t);}}
 /* el desfiladero: dos paredes que acompañan el camino */
 for(const p of PU){const largo=(p.n==='Despeñaperros'?8:3)*Math.max(.7,es);for(const s of[-1,1])for(let t=-largo;t<=largo;t+=.4){const a=pt(p.u+s*W(p.w+.9)+W(Math.sin(t*.5+f1)*.9),cr(p.u)+W(t));roca(a.x,a.y);if(p.n==='Despeñaperros'&&Math.sin(t*1.1+f3)>0)roca(a.x+s,a.y-s);}}
 /* contrafuertes que bajan a los dos lados */
 const nc=Math.round(9*es)+3;for(let i=0;i<nc;i++){const s=i%2?1:-1,u=-.8+1.6*(i+R())/nc,la=(6+R()*11)*Math.max(.7,es),in_=az(.6);if(paso(u,2.6))continue;for(let t=2;t<la;t+=.4){const a=pt(u+W(in_*t+Math.sin(t*.6)*.8),cr(u)+s*W(t));if(lejos(a.x,a.y,17)){roca(a.x,a.y);if(t<la*.6)roca(a.x+1,a.y);}}}
 /* los puertos quedan despejados: ni roca ni monte */
 const pas=[];for(const p of PU){const lg=15*Math.max(.75,es);for(let t=-lg;t<=lg;t+=.45)for(let w=-p.w+.2;w<=p.w-.2;w+=.45){const a=pt(p.u+W(w),cr(p.u)+W(t)),x=Math.round(a.x),y=Math.round(a.y);if(x>0&&y>0&&x<N-1&&y<N-1){S.delete(y*N+x);pas.push(y*N+x);}}}
 /* monte en las laderas; olivar al sur y rebaños al norte */
 const nb=Math.round(74*es*es);for(let i=0;i<nb;i++){const u=-.95+1.9*R(),s=R()<.5?-1:1,t=3+Math.pow(R(),1.3)*20*Math.max(.7,es),p=pt(u,cr(u)+s*W(t));if(!paso(u,1.4)&&lejos(p.x,p.y,16))bo.push({x:p.x,y:p.y,r:2.2+R()*2.8,m:16+R()*30|0,pi:s<0?.45:.75});}
 const rec=[],pon=(t,m,u,v,a)=>{for(let q=0;q<9;q++){const p=pt(u+az(a),v+az(a));if(p.x>5&&p.y>5&&p.x<N-6&&p.y<N-6&&lejos(p.x,p.y,18)&&!g[(p.y|0)*N+(p.x|0)]){rec.push([t,p.x,p.y,m]);return;}}};
 const kr=Math.max(2,Math.round(4.5*es)),solo=n===3;for(const s of[0,1]){const V=v=>s?2-v:v,ex=solo&&s?1.5:1;for(let i=0;i<kr*ex;i++){const u=-.55+1.1*(i+.5)/(kr*ex);pon('oro',5,u,V(.88),.05);pon('piedra',4,u+.08,V(.84),.06);}for(let i=0;i<kr*ex;i++){pon(s?'olivo':'oveja',6,-.4+.8*R(),V(.72),.12);pon(s?'oveja':'olivo',6,-.2+.4*R(),V(.42),.12);pon('oro',5,-.15+.3*R(),V(.3),.1);}pon('piedra',4,0,V(.35),.15);}
 for(let i=0;i<13*es*es;i++){const p=pt(az(.4),1.42+az(.24));if(lejos(p.x,p.y,13))rec.push(['olivo',p.x,p.y,5]);const o=pt(az(.4),.58+az(.24));if(lejos(o.x,o.y,13)&&i%2)rec.push(['oveja',o.x,o.y,5]);}
 const VL=[['calatrava',-.11,.6],['malagon',.13,.46],['salvatierra',.05,.84],['banos',-.08,1.17],['baeza',.11,1.4],['ubeda',-.13,1.55]].map(([l,u,v])=>({...pt(u+az(.025),v+az(.02)),l})).filter(q=>lejos(q.x,q.y,Math.max(15,N*.105))&&q.x>7&&q.y>7&&q.x<N-9&&q.y<N-9);
 const rot=Ri.rot.concat(PU.map(p=>{const a=pt(p.u,cr(p.u));return[a.x,a.y,p.n,0];}));{const us=np===5?.43:np===4?.36:.24,a=pt(-us,cr(-us)),b=pt(us,cr(us)),c=pt(0,.72);rot.push([a.x,a.y,'Sierra Morena',1],[b.x,b.y,'Sierra Morena',1],[c.x,c.y,'La Mancha',1]);const m=rr[0].P[14],o=rr[1].P[14];rot.push([m[0],m[1],'Guadiana',1],[o[0],o[1],'Guadalquivir',1]);}
 const G0=[];for(let i=0;i<64;i++)G0.push(R());const ru=(x,y)=>{const a=x/N*6.99,b=y/N*6.99,i=a|0,j=b|0,p=a-i,q2=b-j;return(G0[j*8+i]*(1-p)+G0[j*8+i+1]*p)*(1-q2)+(G0[(j+1)*8+i]*(1-p)+G0[(j+1)*8+i+1]*p)*q2;};
 return{bases:B,villas:VL,riscos:[...S].map(k=>[k%N,(k/N)|0]),bosques:bo,recursos:rec,pisa:(x,y)=>x>1&&y>1&&x<N-2&&y<N-2,rotulos:rot,pasillos:pas,puertos:PU.map(p=>{const a=pt(p.u,cr(p.u));return[Math.round(a.x),Math.round(a.y)];}),nodos:PU.filter(p=>p.n==='Puerto del Muradal'||p.n==='Puerto del Rey').map(p=>{const a=pt(p.u,cr(p.u));return[Math.round(a.x),Math.round(a.y)];}),cruces:Ri.C,agua:g,cose:t=>cose(N,t,g,B[0]),pinos:.3,
  ter:(x,y,t)=>{const k=y*N+x;if(g[k])return AR[g[k]];const u=(x-y)/M,v=(x+y)/M,d=(v-cr(u))*M*.7071,r=ru(x,y);if(Math.abs(d)<4+r*5)return r>.55?T.TIERRA:T.SECO;return d<0?(r>.4?T.SECO:T.HIERBA):(r>.63?T.SECO:T.HIERBA);}};};
/* ---------- lo común a las tierras dibujadas en coordenadas propias: u, de izquierda a derecha de la pantalla (−1…1); v, de arriba abajo (0…2) ---------- */
function marco(s,Zs,ta=[.03,.025]){const N=s.N,M=N-1,R=s.rng,n=s.jug.length,L=s.libre,es=N/200,pt=(u,v)=>({x:(v+u)/2*M,y:(v-u)/2*M}),az=a=>(R()-.5)*2*a,W=x=>x*2/M*.7071;
 /* los cristianos, primero (arriba); los andalusíes, después (abajo); los aliados, juntos */
 const J=s.jug.map(j=>j.i),an=p=>X.CIV[L.civ[p]].b==='andalus'?1:0,q=J.map(()=>R());if(L.eq){const m=e=>{const G=J.filter(p=>L.eq[p]===e);return G.reduce((a,p)=>a+an(p),0)/G.length;},c=e=>J.filter(p=>L.eq[p]===e).length;J.sort((a,b)=>c(L.eq[b])-c(L.eq[a])||m(L.eq[a])-m(L.eq[b])||L.eq[a]-L.eq[b]||q[a]-q[b]);}else J.sort((a,b)=>an(a)-an(b)||q[a]-q[b]);
 const Z=Zs[n].map(([u,v])=>pt(u+az(ta[0]),v+az(ta[1]))),B=[];J.forEach((p,i)=>{B[p]={x:Math.round(Z[i].x),y:Math.round(Z[i].y),k:i,g:R()*6.28};});
 const lejos=(x,y,r)=>B.every(b=>H(b.x-x,b.y-y)>r),G0=[];for(let i=0;i<64;i++)G0.push(R());
 const ru=(x,y)=>{const a=x/N*6.99,b=y/N*6.99,i=a|0,j=b|0,p=a-i,q2=b-j;return(G0[j*8+i]*(1-p)+G0[j*8+i+1]*p)*(1-q2)+(G0[(j+1)*8+i]*(1-p)+G0[(j+1)*8+i+1]*p)*q2;};
 /* un río por sus puntos (u,v), con meandros, que rodea a los reinos en vez de pisarlos */
 const rio=(cu,an,am=.022)=>{const g1=R()*6.3,g2=R()*6.3,O=[];for(let i=0;i+1<cu.length;i++)for(let q=0;q<10;q++){const t=q/10,a=cu[i],b=cu[i+1],lu=b[0]-a[0],lv=b[1]-a[1],h=H(lu,lv)||1,w=Math.sin((i+t)*2.1+g1)*am+Math.sin((i+t)*5+g2)*am*.4;let p=pt(a[0]+lu*t-lv/h*w,a[1]+lv*t+lu/h*w);for(const b0 of B){const d=H(p.x-b0.x,p.y-b0.y),D0=13+4*es;if(d<D0){const f=D0/(d||1);p={x:b0.x+(p.x-b0.x)*f,y:b0.y+(p.y-b0.y)*f};}}O.push([p.x,p.y]);}const z=cu[cu.length-1],p=pt(z[0],z[1]);O.push([p.x,p.y]);return{P:O,an,nace:1};};
 const cerca=(r,u,v,t,nm)=>{const c=pt(u,v);let m=r.P[0],md=1e9;for(const p of r.P){const d=H(p[0]-c.x,p[1]-c.y);if(d<md){md=d;m=p;}}return[m[0],m[1],t,nm];};
 const cabe=q=>lejos(q.x,q.y,Math.max(15,N*.105))&&q.x>7&&q.y>7&&q.x<N-9&&q.y<N-9;
 return{N,M,R,n,L,es,pt,az,W,B,lejos,ru,rio,cerca,cabe};}
/* ================= La Raya del Duero =================
   De oeste (izquierda) a este: Zamora, Tordesillas, Peñafiel, San Esteban y Gormaz. Un río ancho con pocos pasos y un castillo cerca de casi todos. */
P.duero=function(){const{N,M,R,n,es,pt,az,W,B,lejos,ru,rio,cerca,cabe}=marco(this,{2:[[-.14,.48],[.14,1.52]],3:[[-.36,.64],[.34,.62],[.08,1.5]],4:[[-.36,.64],[.34,.62],[-.32,1.38],[.38,1.36]]});
 const np=N<110?3:N<160?4:5,b=k=>-.66+1.32*k/np,m1=b(np>>1),m2=b(np===4?3:np===3?2:3),cu=[];for(let i=0;i<=12;i++)cu.push([-1.02+2.04*i/12,1+az(.045)]);const D=rio(cu,Math.max(4.6,6.2*es),.018),af=[rio([[-.7,.72],[-.71,.86],[-.67,1]],2.5,.015),rio([[.02,.22],[.05,.5],[m1*.7,.76],[m1,1]],2.5,.025),rio([[.02,1.76],[.02,1.5],[m2*.6,1.24],[m2,1]],2.5,.025),rio([[.7,1.28],[.7,1.14],[.67,1]],2.5,.015)];D.nace=0;
 const TP=[['Puente de Zamora','puente'],['Puente de Tordesillas','puente'],['Vado de Peñafiel','vado'],['Puente de San Esteban','puente'],['Vado de Gormaz','vado']],EL=np===3?[0,2,3]:np===4?[0,1,3,4]:[0,1,2,3,4],PA=EL.map((q,i)=>({n:TP[q][0],t:TP[q][1],u:-.66+1.32*(i+.5)/np+az(.05)}));
 const Ri=rios(N,[D,...af],[...PA.map(p=>cerca(D,p.u,1,p.t,p.n)),cerca(af[1],.06,.5,'puente',''),cerca(af[2],-.02,1.45,'puente','')],1e9,()=>true),g=Ri.g;
 /* los afluentes se vadean; el Duero, solo por sus pasos */
 for(const a of af)for(const[f,r]of[[.3,3.2],[.72,3.2]]){const p=a.P[Math.floor(a.P.length*f)];for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const X1=Math.round(p[0]+x),Y1=Math.round(p[1]+y);if(X1>=0&&Y1>=0&&X1<N&&Y1<N&&H(x,y)<=r&&g[Y1*N+X1]===1)g[Y1*N+X1]=2;}}
 const PC=Ri.C.filter(c=>c.an>4),vr=x=>{let m=D.P[0],md=1e9;for(const p of D.P){const d=Math.abs((p[0]-p[1])/M-x);if(d<md){md=d;m=p;}}return(m[0]+m[1])/M;};
 /* cortados: la orilla se levanta a trozos, unas veces al norte y otras al sur, y deja libres los pasos */
 const S=new Set(),bo=[],f1=R()*6.3,f2=R()*6.3,roca=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x<1||y<1||x>=N-1||y>=N-1||!lejos(x,y,15)||PC.some(c=>H(c.x-x,c.y-y)<10))return;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const k=(y+b)*N+x+a;if(k>=0&&k<N*N&&g[k])return;}S.add(y*N+x);};
 for(let u=-.9;u<=.9;u+=.35/M){const w=Math.sin(u*8+f1);if(Math.abs(w)<.3)continue;const s=w>0?1:-1,v=vr(u);for(let t=0;t<=1+.9*Math.sin(u*29+f2);t+=.5){const p=pt(u,v+s*W(6.6*Math.max(.85,es)+1.2*Math.sin(u*41+f1)+t));roca(p.x,p.y);}}
 /* páramos: lomas sueltas a los dos lados */
 const nl=Math.round(9*es)+3;for(let i=0;i<nl;i++){const s=i%2?1:-1,v=1+s*(.2+.5*R()),u=az(.9-Math.abs(v-1)),la=(5+R()*9)*Math.max(.7,es),gi=az(.9);for(let t=-la/2;t<=la/2;t+=.4){const p=pt(u+W(t),v+W(t*gi+Math.sin(t*.7)*.9));if(lejos(p.x,p.y,18)){roca(p.x,p.y);if(Math.abs(t)<la*.3)roca(p.x+1,p.y);}}bo.push({...pt(u+az(.05),v+az(.05)),r:3+R()*2.5,m:26+R()*26|0,pi:.5});}
 for(let i=0;i<34*es*es;i++){const u=az(.85),s=R()<.5?-1:1,p=pt(u,vr(u)+s*W(9+R()*16*es));if(lejos(p.x,p.y,16)&&PC.every(c=>H(c.x-p.x,c.y-p.y)>9))bo.push({...p,r:2+R()*2.4,m:14+R()*24|0,pi:.35});}
 const rec=[],pon=(t,m,u,v,a)=>{for(let q=0;q<9;q++){const p=pt(u+az(a),v+az(a));if(p.x>5&&p.y>5&&p.x<N-6&&p.y<N-6&&lejos(p.x,p.y,18)&&!g[(p.y|0)*N+(p.x|0)]){rec.push([t,p.x,p.y,m]);return;}}};
 /* lo mejor está junto al río: oro y piedra al lado de los pasos, en las dos orillas */
 for(const c of PC){const u=(c.x-c.y)/M;for(const s of[-1,1]){pon('oro',5,u+az(.06),vr(u)+s*W(12),.03);pon('piedra',5,u+az(.09),vr(u)+s*W(16),.03);}}
 const kr=Math.max(2,Math.round(4*es));for(const s of[0,1]){const V=v=>s?2-v:v,ex=n===3&&s?1.5:1;for(let i=0;i<kr*ex;i++){pon('oveja',6,az(.5),V(.72),.1);pon('olivo',6,az(.35),V(.5),.12);pon('oro',5,az(.2),V(.32),.1);pon('oveja',6,az(.3),V(.4),.12);}pon('piedra',4,0,V(.35),.15);}
 const VL=(n===2?[['simancas',-.14,.8],['osma',.42,.82],['penafiel',.36,1.2],['sepulveda',-.4,1.2]]:[['simancas',-.12,.82],['osma',.55,.82],['zamora',-.58,.84],['penafiel',-.1,1.2],['gormaz',.52,1.18],['berlanga',.66,1.14],['sepulveda',-.12,1.62]]).map(([l,u,v])=>({...pt(u+az(.03),v+az(.015)),l})).filter((q,i,A)=>cabe(q)&&(()=>{for(let b=-2;b<6;b++)for(let a=-2;a<6;a++)if(g[Math.round(q.y+b)*N+Math.round(q.x+a)])return false;return true;})()&&A.slice(0,i).every(z=>H(z.x-q.x,z.y-q.y)>N*.09)).slice(0,n===2?4:6);
 const rot=Ri.rot.slice();for(const u of[b(1),b(np-1)+.015]){const p=pt(u,vr(u));rot.push([p.x,p.y,'Duero',1]);}{const p=af[1].P[14],q=af[2].P[14],l=pt(-.05,.3),e=pt(.1,1.72);rot.push([p[0],p[1],'Pisuerga',1],[q[0],q[1],'Duratón',1],[l.x,l.y,'Tierra de Campos',1],[e.x,e.y,'Extremadura del Duero',1]);}
 return{bases:B,villas:VL,riscos:[...S].map(k=>[k%N,(k/N)|0]),bosques:bo,recursos:rec,pisa:(x,y)=>x>1&&y>1&&x<N-2&&y<N-2,rotulos:rot,cruces:Ri.C,agua:g,cose:t=>cose(N,t,g,B[0]),pinos:.4,
  ter:(x,y,t)=>{const k=y*N+x;if(g[k])return AR[g[k]];const u=(x-y)/M,v=(x+y)/M,d=(v-1)*M*.7071,r=ru(x,y);if(Math.abs(d)<9+r*9)return r>.72?T.SECO:T.HIERBA;return d<0?(r>.42?T.SECO:T.HIERBA):(r>.36?T.SECO:r>.3?T.TIERRA:T.HIERBA);}};};
/* ================= Huerta de Valencia =================
   A la derecha, el mar; en medio, la huerta entre el Palancia y el Júcar, con el Turia y la Albufera; a la izquierda, la sierra y el altiplano. */
P.huerta=function(){const{N,M,R,n,es,pt,az,W,B,lejos,ru,rio,cerca,cabe}=marco(this,{2:[[-.04,.42],[-.04,1.58]],3:[[-.02,.42],[-.54,1],[-.02,1.58]],4:[[-.02,.42],[-.45,.7],[-.45,1.3],[-.02,1.58]]},[.015,.02]);
 const f1=R()*6.3,f2=R()*6.3,f3=R()*6.3,co=v=>.43+.035*Math.sin(v*4.3+f1)+.014*Math.sin(v*13+f2)-.05*(v-1)*(v-1),cr=v=>-.235+.03*Math.sin(v*5+f2)+.016*Math.sin(v*12+f3),mar=(x,y)=>(x-y)/M>co((x+y)/M),tierra=(x,y)=>!mar(x,y);
 const pal=rio([[-.36,.63],[-.2,.65],[0,.67],[.2,.62],[.5,.6]],2.7,.016),tur=rio([[-.36,.96],[-.2,.98],[0,1.02],[.2,.98],[.5,1]],3.4,.02),juc=rio([[-.36,1.38],[-.2,1.36],[0,1.32],[.2,1.35],[.5,1.33]],3.1,.016);
 const Ri=rios(N,[tur,juc,pal],[cerca(tur,.17,.99,'puente','Puente de Valencia'),cerca(tur,-.02,1.01,'vado','Vado de Manises'),cerca(tur,.36,1,'vado',''),cerca(juc,.06,1.33,'puente','Puente de Alzira'),cerca(juc,.28,1.34,'vado','Vado del Júcar'),cerca(juc,-.13,1.34,'vado',''),cerca(pal,.14,.63,'puente','Puente de Murviedro'),cerca(pal,-.08,.66,'vado','Vado del Palancia'),cerca(pal,.33,.61,'vado','')],1e9,tierra),g=Ri.g;
 /* la Albufera: agua mansa, honda en medio y vadeable en la orilla */
 const al=pt(.29,1.17),ra=N*.047;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=H(x-al.x,y-al.y)/(ra*(1+.12*Math.sin(Math.atan2(y-al.y,x-al.x)*3+f1)));if(d<1&&tierra(x,y)&&!g[y*N+x])g[y*N+x]=d<.86?1:2;}
 /* la sierra, de arriba abajo, con sus pasos */
 const PU=(N<125?[['Paso de Segorbe',.52,2],['Llano de Liria',.86,2.8],['Puerto de Buñol',1.15,1.8],['Paso de Montesa',1.5,2.2]]:[['Paso de Segorbe',.52,2],['Llano de Liria',.84,3],['Puerto de Buñol',1.1,1.8],['Hoces del Júcar',1.27,1.4],['Paso de Montesa',1.52,2.4]]).map(([nn,v,w])=>({n:nn,v:v+az(.02),w:w*Math.max(.9,Math.min(1.2,es*1.1))})),paso=(v,k=1)=>PU.some(p=>Math.abs(p.v-v)*M*.7071<p.w*k);
 const S=new Set(),bo=[],pas=[],roca=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x>=1&&y>=1&&x<N-1&&y<N-1&&!g[y*N+x]&&tierra(x+2,y-2)&&lejos(x,y,12))S.add(y*N+x);};
 for(let v=.24;v<=1.76;v+=.35/M){if(paso(v))continue;const u=cr(v),gr=Math.max(.9,1.5+.9*Math.sin(v*27+f1)+.6*Math.sin(v*11+f3));for(let t=-gr;t<=gr;t+=.5){const p=pt(u+W(t),v);roca(p.x,p.y);}}
 for(const s of[-1,1])for(let v=.35;v<=1.65;v+=.35/M){if(Math.sin(v*11+f2*s)<.35||paso(v,1.8))continue;const p=pt(cr(v)+s*W(8.5*Math.max(.75,es)+1.8*Math.sin(v*19+f1)),v);roca(p.x,p.y);roca(p.x+.8,p.y-.8);}
 for(const p of PU){const lg=14*Math.max(.75,es);for(let t=-lg;t<=lg;t+=.45)for(let w=-p.w+.2;w<=p.w-.2;w+=.45){const a=pt(cr(p.v)+W(t),p.v+W(w)),x=Math.round(a.x),y=Math.round(a.y);if(x>0&&y>0&&x<N-1&&y<N-1){S.delete(y*N+x);pas.push(y*N+x);}}}
 for(let i=0;i<62*es*es;i++){const v=.3+1.4*R(),t=(R()<.7?-1:1)*(3+Math.pow(R(),1.3)*17*Math.max(.7,es)),p=pt(cr(v)+W(t),v);if(!paso(v,1.5)&&lejos(p.x,p.y,16))bo.push({...p,r:2.2+R()*2.6,m:16+R()*28|0,pi:.8});}
 const rec=[],pon=(t,m,u,v,a,r=18)=>{for(let q=0;q<9;q++){const p=pt(u+az(a),v+az(a));if(p.x>5&&p.y>5&&p.x<N-6&&p.y<N-6&&lejos(p.x,p.y,r)&&tierra(p.x+5,p.y-5)&&!g[(p.y|0)*N+(p.x|0)]){rec.push([t,p.x,p.y,m]);return;}}};
 /* la huerta da de comer a quien la tenga; el metal y la piedra están en la sierra y detrás */
 for(let i=0;i<20*es*es+3;i++)pon('olivo',8,.12,1,.27,15);for(let i=0;i<4*es+1;i++){pon('oveja',7,.1,.75,.14);pon('oveja',7,.1,1.25,.14);}
 const kr=Math.max(2,Math.round(4.5*es));for(let i=0;i<kr;i++){const v=.45+1.1*(i+.5)/kr;pon('oro',6,-.33,v,.05);pon('piedra',5,-.3,v+.08,.06);pon('oro',5,-.13,v+.05,.04);}
 for(let i=0;i<kr;i++){pon('oveja',7,-.55,1,.3);pon('olivo',5,-.6,1,.25);pon('oro',5,-.68,1,.18);}pon('oro',5,.12,.9,.08);pon('oro',5,.12,1.12,.08);
 for(const s of[0,1]){const V=v=>s?2-v:v;pon('oro',5,.05,V(.24),.05);pon('piedra',4,.12,V(.33),.06);pon('oveja',6,.2,V(.42),.08);}
 const VL=[['puig',.23,.78],['requena',-.56,1],['alzira',.15,1.43],['murviedro',.2,.52],['segorbe',-.36,.52],['xativa',-.34,1.48]].map(([l,u,v])=>({...pt(u+az(.02),v+az(.015)),l})).filter(q=>cabe(q)&&(()=>{for(let b=-2;b<6;b++)for(let a=-2;a<6;a++)if(g[Math.round(q.y+b)*N+Math.round(q.x+a)]||mar(q.x+a,q.y+b))return false;return true;})()).slice(0,n===2?4:6);
 const rot=Ri.rot.concat(PU.map(p=>{const a=pt(cr(p.v),p.v);return[a.x,a.y,p.n,0];}));for(const[u,v,t]of[[.62,1,'Mar de Valencia'],[.1,.88,'Huerta de Valencia'],[-.75,1,'El altiplano'],[.29,1.17,'La Albufera'],[.24,.985,'Turia'],[-.05,1.335,'Júcar']]){const p=pt(u,v);rot.push([p.x,p.y,t,1]);}
 return{bases:B,villas:VL,riscos:[...S].map(k=>[k%N,(k/N)|0]),bosques:bo,recursos:rec,pisa:(x,y)=>x>1&&y>1&&x<N-2&&y<N-2&&tierra(x+1,y-1),rotulos:rot,pasillos:pas,puertos:PU.map(p=>{const a=pt(cr(p.v),p.v);return[Math.round(a.x),Math.round(a.y)];}),nodos:PU.filter(p=>p.n==='Llano de Liria'||p.n==='Paso de Montesa').map(p=>{const a=pt(cr(p.v),p.v);return[Math.round(a.x),Math.round(a.y)];}),cruces:Ri.C,agua:g,cose:t=>cose(N,t,g,B[0]),pinos:.75,
  ter:(x,y,t)=>{const k=y*N+x;if(g[k])return AR[g[k]];if(mar(x,y))return T.AGUA;const u=(x-y)/M,v=(x+y)/M,d=(u-cr(v))*M*.7071,r=ru(x,y);if((co(v)-u)*M*.7071<2.2)return T.SECO;if(Math.abs(d)<4+r*5)return r>.55?T.TIERRA:T.SECO;return d<0?(r>.34?T.SECO:T.HIERBA):(r>.86?T.SECO:T.HIERBA);}};};
X.TIERRAS={peninsula:'geografia',despenaperros:'despenaperros',duero:'duero',huerta:'huerta'};
})();
