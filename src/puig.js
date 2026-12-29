(function(){
const RQ=globalThis.RQ,V2=RQ.V2,cal=V2.cal,hec=V2.hec,gesto=V2.gesto,D=RQ.DATA,T=RQ.T;
/* ================= Jaume I, capítulo 3: El Puig, 1237 =================
 p0 = Bernat Guillem d'Entença, con muy poca gente. p1 = Zayyán, con mucha y mal avenida. Preparativos y batalla.
 Lo propio del capítulo es el engaño que cuenta Desclot: Guillem d'Aguiló espera tras un cerro con la señal real, trompeteros y mulas
 cubiertas con colchas. Si aparece cuando el enemigo ya está metido en faena, la retaguardia cree que llega el rey (función golpe).
 Medidores: hueste (los del Puig), linea (ejército de Valencia), conc (concordia, solo con Zayyán). */
const T_B=300,NOCHE=420,RIT=.33;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const R={x0:31,y0:26,x1:44,y1:39},CAST={x:36,y:31},LLANO={x:47,y:49},CAM={x:63,y:64},RET={x:57,y:57},ESC0={x:23,y:46},PLAYA={x:66,y:30};
const VILLAS=[{id:'murvedre',x:34,y:7,p:1,estilo:2},{id:'montcada',x:33,y:71,p:1,estilo:2}];
Object.assign(RQ.LUGARES,{murvedre:{id:'murvedre',nombre:'Murviedro',nombreAndalusi:'Murbāṭir',nota:'La antigua y la actual Sagunto. Seguía en manos andalusíes, a la espalda del Puig.'},
 montcada:{id:'montcada',nombre:'Montcada',nombreAndalusi:'',nota:'Torre y alquería de la huerta de Valencia. El juego la acerca.'}});
const costa=c=>38+1.5*Math.sin(c*.12)+.7*Math.sin(c*.33);
const NOM={orden:{nom:'Caballero de las órdenes',nota:'Templario u hospitalario. Desclot cuenta hasta treinta en el Puig.'},peon:{nom:'Peón del Puig',nota:'De los que levantaron la tapia y después la defendieron.'},front:{nom:'Infante de frontera',nota:'De las villas del norte. Va delante.',van:1},leva:{nom:'Labrador en armas',nota:'De una alquería de la huerta. Sabe más de acequias que de lanzas.',van:1},alma:{nom:'Trompetero',nota:'Lleva trompeta y una bandera del rey. El ruido es su arma.',eng:1},res:{nom:'Jinete de Valencia',nota:'De la retaguardia de Zayyán.',res:1}};
function mapa(s){
 const N=s.N,ter=s.ter,rnd=s.rng,id=(x,y)=>y*N+x,M=N-1,yo=s.op.yo;s.base=[{x:CAST.x,y:CAST.y},{x:CAM.x,y:CAM.y}];
 s.esc={id:'puig',yo,lento:.3,linea:90,hueste:90,conc:55,vistos:[],elec:{},tDlg:0,...structuredClone(V2.ini),recuas:0,cortadas:0,campos:[[],[]],mas:0,vista:yo?[[1,LLANO.x,LLANO.y,8]]:[]};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=id(x,y),c=x+y,u=x-y,m=costa(c);
  ter[k]=u>=m?T.AGUA:u>=m-3?T.TIERRA:(Math.sin(x*.18+y*.1)+Math.sin(y*.21-x*.12)+rnd()*.5)>.75?T.SECO:T.HIERBA;
  if(x>=R.x0&&x<=R.x1&&y>=R.y0&&y<=R.y1)ter[k]=T.TIERRA;
  // marjal entre el cerro y el mar: charcas con pasos
  if(u>19&&u<m-5&&c>70&&c<128&&Math.sin(x*.62+1)+Math.sin(y*.55+x*.2)+.5*Math.sin(c*.4)>.55)ter[k]=T.AGUA;}
 VILLAS.forEach(d=>{const v={id:s.sig++,k:'v',x:d.x,y:d.y,w:4,cx:d.x+2,cy:d.y+2,lore:RQ.LUGARES[d.id],estilo:d.estilo,hp:D.VILLA.hp,hpMax:D.VILLA.hp,estado:'capitulada',p:d.p,vigor:1,cd:0,enojo:[-99,-99],tEstado:0,repob:[],rendida:-1};
  s.ents.set(v.id,v);s.villas.push(v);s.marca(v,v.id);for(let y=-1;y<5;y++)for(let x=-1;x<5;x++){const X=d.x+x,Y=d.y+y;if(X<N&&Y<N&&ter[id(X,Y)]<=T.SECO)ter[id(X,Y)]=T.TIERRA;}});
 const libre=new Uint8Array(N*N),camino=L=>{for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],n=dist(a[0],a[1],b[0],b[1])*2;for(let q=0;q<=n;q++){const x=a[0]+(b[0]-a[0])*q/n,y=a[1]+(b[1]-a[1])*q/n;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u|0,Y=y+v|0;if(X>=0&&Y>=0&&X<N&&Y<N){libre[id(X,Y)]=1;if(ter[id(X,Y)]===T.AGUA&&X-Y<costa(X+Y)-1)ter[id(X,Y)]=T.TIERRA;}}const k=id(x|0,y|0);if(ter[k]<=T.TIERRA)ter[k]=T.CAMINO;}}};
 camino([[38,40],[43,46],[51,53],[59,60],[66,70],[75,80]]);camino([[36,25],[36,18],[36,12]]);camino([[45,33],[54,32],[PLAYA.x-1,PLAYA.y]]);camino([[45,48],[40,60],[36,69]]);
 const ed=(p,slot,x,y,h=true,x2)=>{const e=s.edificio(p,slot,x,y,h);if(x2)Object.assign(e,x2);return e;},C=s.esc.campos;
 // el castillo se está rehaciendo de tapia: norte y oeste en pie, el resto a medias
 ed(0,'puerta',38,R.y1);ed(0,'puerta',R.x1,33);ed(0,'puerta',36,R.y0-1);for(const[x,y]of[[31,26],[44,26],[31,39]])ed(0,'torre',x,y);ed(0,'torre',44,39,!!yo);
 const muro=(x,y,ok)=>{if(s.ocup[id(x,y)])return;if(ok||yo)ed(0,'muralla',x,y);else if((x*3+y*5)%7<5)ed(0,'muralla',x,y,false);};
 for(let x=R.x0;x<=R.x1;x++){muro(x,R.y0,1);muro(x,R.y1,x<36);}for(let y=R.y0;y<=R.y1;y++){muro(R.x0,y,1);muro(R.x1,y,y<32);}
 C[0].push(ed(0,'alcazar',34,29,true).id);ed(0,'cuartel',39,28);ed(0,'caballeriza',40,34);ed(0,'templo',33,35);ed(0,'almacen',37,35);for(const[x,y]of[[39,32],[42,31],[32,33]])ed(0,'casa',x,y);for(const[x,y]of[[32,21],[29,23],[39,21],[42,20],[33,18],[39,18],[42,17]])if([0,1].every(a=>[0,1].every(b=>!s.ocup[id(x+a,y+b)])))ed(0,'casa',x,y);
 if(yo===1)campo(s);s.jug[0].casa={x:37,y:32};s.jug[1].casa={x:CAM.x,y:CAM.y};
 const risco=(x,y)=>{const k=id(x,y);if(!s.ocup[k]&&!libre[k]&&ter[k]<T.AGUA)s.nodo('risco',x,y);};
 // peñas al pie del castillo y el cerro que tapa a Guillem d'Aguiló
 for(const[x,y]of[[29,28],[29,29],[28,33],[29,34],[29,37],[33,24],[41,23],[42,24],[46,28]])risco(x,y);for(let i=0;i<13;i++){const y=41+i,x=30+Math.round(1.4*Math.sin(i*.7));risco(x,y);risco(x-1,y);if(i%3)risco(x+1,y);}
 const pon=(t,x,y)=>{x|=0;y|=0;if(x<1||y<1||x>=M||y>=M)return false;const k=id(x,y);if(s.ocup[k]||libre[k]||ter[k]>=T.AGUA||(x>=R.x0-2&&x<=R.x1+2&&y>=R.y0-2&&y<=R.y1+2)||dist(x,y,LLANO.x,LLANO.y)<8||dist(x,y,CAM.x,CAM.y)<9||dist(x,y,RET.x,RET.y)<6||dist(x,y,ESC0.x,ESC0.y)<6)return false;s.nodo(t,x,y);return true;};
 const grupo=(t,gx,gy,n)=>{let c=0;for(let r=0;r<7&&c<n;r++)for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(c<n&&Math.max(Math.abs(u),Math.abs(v))===r&&pon(t,gx+u,gy+v))c++;};
 const monte=(t,gx,gy,n,r)=>{for(let i=0;i<n;i++){const q=Math.sqrt(rnd())*r,g=rnd()*6.28;pon(rnd()<.8?t:'pino',gx+Math.cos(g)*q,gy+Math.sin(g)*q);}};
 grupo('oveja',48,36,7);grupo('olivo',28,22,7);grupo('oro',44,20,5);grupo('piedra',49,29,6);monte('pino',28,18,40,4);monte('pino',46,24,28,3);monte('encina',22,32,46,5);
 grupo('oveja',70,58,7);grupo('olivo',56,70,8);grupo('oro',72,68,5);grupo('piedra',52,66,4);monte('olivo',44,72,50,6);monte('pino',70,74,40,5);monte('olivo',26,62,60,7);monte('olivo',58,46,26,4);monte('encina',12,20,60,7);monte('encina',12,54,60,7);monte('pino',18,76,44,6);
 for(let i=0;i<210;i++){const x=rnd()*N|0,y=rnd()*N|0;if(x-y>costa(x+y)-4||VILLAS.some(v=>dist(v.x+2,v.y+2,x,y)<5))continue;pon(rnd()<.7?'olivo':'pino',x,y);}
 // huertas y norias de la vega, al sur
 for(const[x,y]of[[38,62],[44,66],[50,72],[60,75]])if([0,1,2].every(a=>[0,1,2].every(b=>!s.ocup[id(x+a,y+b)]&&ter[id(x+a,y+b)]<T.AGUA)))ed(1,'huerta',x,y);
 const tropa=(p,slot,n,x,y,x2)=>{for(let i=0;i<n;i++){const u=s.unidad(p,slot,x+(i%5)*.8,y+(i/5|0)*.8);if(x2)Object.assign(u,x2);}};
 tropa(0,'aldeano',10,38,37);tropa(0,'lancero',yo?12:11,40,42,NOM.peon);tropa(0,'tirador',yo?9:7,36,42);tropa(0,'pesada',yo?6:5,46,34);tropa(0,'ligera',yo?3:4,46,38);tropa(0,'elite',yo?4:3,42,38,NOM.orden);
 s.esc.h0=jefe(s,0,"Bernat Guillem d'Entença",37,33.5,yo?430:560,yo?'Si cae, los suyos se vienen abajo.':'Tío del rey y capitán del Puig. Si cae, se acaba el capítulo. Junto al castillo se recupera.');
 s.esc.hg=jefe(s,0,"Guillem d'Aguiló",45,36.5,340,yo?'Capitán del Puig.':'Lleva la señal real. Escóndelo tras el cerro del oeste y sácalo en plena batalla.');s.esc.hq=jefe(s,0,"Berenguer d'Entença",43,42.5,320,'Pariente de Bernat Guillem. Manda la carga.');
 if(yo===1){tropa(1,'aldeano',9,61,68);tropa(1,'lancero',18,57,57,NOM.front);tropa(1,'tirador',13,59,60,{van:1});tropa(1,'ligera',10,65,57,NOM.res);tropa(1,'pesada',4,66,61,NOM.res);tropa(1,'elite',3,62,60,{res:1});s.esc.h1=jefe(s,1,'Zayyán',63,61.5,520,'Rey de Valencia. Si cae, se acaba el capítulo.');}
 for(const j of s.jug){j.epoca=3;j.veto=['traductores'];Object.assign(j.res,j.i?{alimento:480,madera:380,piedra:120,oro:380}:{alimento:300,madera:260,piedra:180,oro:260});}
 for(const j of s.jug)for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(j.i===0?dist(x,y,38,33)<17||dist(x,y,PLAYA.x,PLAYA.y)<8:dist(x,y,CAM.x,CAM.y)<17||dist(x,y,LLANO.x,LLANO.y)<9)j.exp[id(x,y)]=1;
}
/* ---------- utilidades ---------- */
function jefe(s,p,n,x,y,hp,nota){const l=s.libreCerca(x|0,y|0)||{x:x|0,y:y|0},u=s.unidad(p,'pesada',l.x+.5,l.y+.5);Object.assign(u,{heroe:n,hp,hpMax:hp,nota});return u.id;}
const pal=(s,p,d)=>gesto(s,lim(-d/5,-3,3)),con=(s,d)=>{s.esc.conc=lim(s.esc.conc+d,0,100);},li=(s,d)=>{s.esc.linea=lim(s.esc.linea+d,0,100);},hu=(s,d)=>{s.esc.hueste=lim(s.esc.hueste+d,0,100);};
const vivo=(s,id)=>{const o=s.ents.get(id);return o&&o.hp>0?o:null;};
const tropas=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&!u.s.mar);
const caza=u=>u.s.clase==='caballeria';
const refuerzo=(s,p,slot,n,x,y,x2,obj)=>{const ids=[];n=Math.round(n);for(let i=0;i<n;i++){const l=s.libreCerca((x|0)+i%5,(y|0)+(i/5|0));if(l){const u=s.unidad(p,slot,l.x+.5,l.y+.5);if(x2)Object.assign(u,x2);ids.push(u.id);}}if(obj&&ids.length)s.orden(p,ids,obj,false,true);return ids;};
const quita=(s,p,slot,n)=>{for(const u of s.uds)if(n>0&&u.p===p&&u.slot===slot&&u.hp>0&&!u.heroe){n--;s.mata(u,-1);}};
const not=(s,m,bien,son)=>s.ev.push({t:'noticia',p:s.esc.yo,m,bien,son});
const manda=(s,p,L,o)=>{if(L.length)s.orden(p,L.map(u=>u.id),o,false,true);};
const hueco=(s,x,y,w)=>{const ok=(X,Y)=>{for(let b=0;b<w;b++)for(let a=0;a<w;a++){const x=X+a,y=Y+b;if(x<1||y<1||x>=s.N-1||y>=s.N-1||s.ocup[y*s.N+x]||s.ter[y*s.N+x]>=T.AGUA)return false;}return !s.eds.some(e=>e.plano&&X<e.x+e.w&&X+w>e.x&&Y<e.y+e.w&&Y+w>e.y);};for(let r=0;r<14;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.max(Math.abs(a),Math.abs(b))===r&&ok(x+a,y+b))return{x:x+a,y:y+b};return null;};
function campo(s){const p=(slot,x,y)=>{const h=hueco(s,x,y,RQ.edi('andalus',slot).w);return h&&s.edificio(1,slot,h.x,h.y,true);},c=p('alcazar',61,63);if(c)s.esc.campos[1].push(c.id);if(s.esc.yo){p('cuartel',56,63);p('caballeriza',67,58);p('almacen',67,67);p('molino',60,70);}for(const[x,y]of[[58,61],[57,67],[66,63],[63,58],[64,69]])p('casa',x,y);}
const paga=(r,n)=>({si:s=>s.jug[s.esc.yo].res[r]>=n,c:s=>{s.jug[s.esc.yo].res[r]-=n;}});
const op=(h,p)=>p?{si:p.si,h:s=>{p.c(s);h(s);}}:{h};
const el=(k,v,f)=>s=>{s.esc.elec[k]=v;if(f)f(s);};
const dt=s=>s.esc.batalla?cal(s)-s.esc.batalla:-1;
/* gente del engaño: Aguiló, sus jinetes, los trompeteros y las mulas */
const grupoA=s=>s.uds.filter(u=>u.hp>0&&u.p===0&&(u.eng||u.id===s.esc.hg));
/* el golpe de efecto. Vale más cuanto más metido en la pelea esté el enemigo; casi nada si ya los habían visto */
const metidos=s=>{const L=tropas(s,1);return L.length?L.filter(u=>dist(u.x,u.y,38,38)<17).length/L.length:0;};
function fuerza(s){const e=s.esc,L=grupoA(s),n=k=>L.filter(k).length;let f=10;if(e.elec.trompetas0==='esconder'||e.yo)f+=n(u=>u.nom==='Trompetero')?12:4;f+=Math.min(9,n(u=>u.slot==='acemila')*1.1);f*=.6+.8*metidos(s);if(e.descubierto)f*=.55;return f;}
function golpe(s){const e=s.esc;if(e.golpe)return;e.golpe=cal(s);const m=metidos(s),f=fuerza(s);e.fGolpe=Math.round(f);e.mGolpe=m;li(s,-f);hu(s,8);
 // la retaguardia flaquea: parte de los que esperaban se marcha
 let q=Math.round(f/4);for(const u of s.uds)if(q&&u.p===1&&u.hp>0&&!u.heroe&&(u.van||u.res)&&dist(u.x,u.y,RET.x,RET.y)<12){q--;s.orden(1,[u.id],{t:'mover',x:75,y:80},false,true);u.huye=1;}
 not(s,f>13&&m>.3?'trompetas':f>7?'trompetas_medio':'trompetas_mal',e.yo===0?f>7:false,'cuerno');}
/* ---------- decisiones ---------- */
const DLG={
 tapias:{yo:0,si:s=>cal(s)>1,op:[op(el('tapias','muro',s=>{s.jug[0].res.piedra+=240;refuerzo(s,0,'aldeano',4,40,36);}),paga('oro',80)),op(el('tapias','calzada',s=>{s.jug[0].res.alimento+=260;s.jug[0].res.madera+=160;s.esc.tBarco=cal(s)+45;}))]},
 cabalgadas:{yo:0,si:s=>cal(s)>50,op:[op(el('cabalgadas','si',s=>{hec(s,'cabalga');s.jug[0].res.alimento+=180;s.jug[0].res.oro+=140;gesto(s,1);li(s,-5);})),op(el('cabalgadas','no',s=>{refuerzo(s,0,'lancero',4,40,42,NOM.peon);}))]},
 cogidos:{yo:0,esp:75,si:s=>s.esc.elec.cabalgadas==='si'&&cal(s)>76,op:[op(el('cogidos','soltar',s=>{hec(s,'cog_suelta');gesto(s,-1);})),op(el('cogidos','tapia',s=>{hec(s,'cog_obra');refuerzo(s,0,'aldeano',4,40,37);V2.fama(s,6);})),op(el('cogidos','vender',s=>{hec(s,'cog_vende');gesto(s,2);s.jug[0].res.oro+=200;}))]},
 colchas:{yo:0,si:s=>cal(s)>112,op:[op(el('colchas','cubrir',s=>{hec(s,'colchas');const g=vivo(s,s.esc.hg)||CAST;refuerzo(s,0,'acemila',8,g.x-1,g.y+1,{eng:1});}),paga('alimento',80)),op(el('colchas','cargar',s=>{s.jug[0].res.alimento+=120;s.jug[0].res.piedra+=80;}))]},
 hambre0:{yo:0,si:s=>cal(s)>158,op:[op(el('hambre0','igual',s=>{hec(s,'ham_igual');hu(s,4);s.jug[0].res.alimento=Math.max(0,s.jug[0].res.alimento-120);})),op(el('hambre0','caballos',s=>{hec(s,'ham_caballo');hu(s,-5);for(const u of tropas(s,0))if(caza(u))u.hp=Math.min(u.hpMax,u.hp+20);refuerzo(s,0,'ligera',2,42,40);})),op(el('hambre0','murvedre',s=>{hec(s,'ham_robo');gesto(s,1);s.jug[0].res.alimento+=160;quita(s,0,'ligera',1);}))]},
 aviso:{yo:0,si:s=>cal(s)>208,op:[op(el('aviso','campo',s=>{hec(s,'campo');s.esc.moral=12;refuerzo(s,0,'pesada',3,46,36);})),op(el('aviso','muros',s=>{hec(s,'muros');s.esc.muros=1;refuerzo(s,0,'tirador',4,40,37);refuerzo(s,0,'lancero',3,37,37,NOM.peon);}))]},
 trompetas0:{yo:0,esp:80,si:s=>cal(s)>232&&!!vivo(s,s.esc.hg),op:[op(el('trompetas0','esconder',s=>{hec(s,'engano');const g=vivo(s,s.esc.hg);refuerzo(s,0,'lancero',4,g.x,g.y,NOM.alma);refuerzo(s,0,'pesada',3,g.x,g.y,{eng:1});manda(s,0,grupoA(s),{t:'mover',...ESC0});})),op(el('trompetas0','juntos',s=>{hu(s,-0);refuerzo(s,0,'pesada',2,46,37);}))]},
 empujan:{yo:0,bat:1,si:s=>dt(s)>28&&s.esc.hueste<86,op:[op(el('empujan','santa',s=>{hu(s,10);const L=tropas(s,0).filter(u=>caza(u)&&!u.eng&&u.id!==s.esc.hg&&u.id!==s.esc.h0);manda(s,0,L,{t:'atacarmover',x:LLANO.x+3,y:LLANO.y+3});s.esc.brio=cal(s)+30;})),op(el('empujan','muros',s=>{hu(s,2);for(const u of tropas(s,0))u.hp=Math.min(u.hpMax,u.hp+u.hpMax*.12);manda(s,0,tropas(s,0).filter(u=>!u.eng&&u.id!==s.esc.hg),{t:'mover',x:39,y:36});}))]},
 capitan:{yo:0,bat:1,si:s=>{const h=vivo(s,s.esc.h0);return !!h&&h.hp<h.hpMax*.45;},op:[op(el('capitan','seguir',s=>{hu(s,11);})),op(el('capitan','relevo',s=>{hu(s,-5);const h=vivo(s,s.esc.h0);if(h){h.hp=Math.min(h.hpMax,h.hp+200);s.orden(0,[h.id],{t:'mover',x:36,y:34.5});}}),{si:s=>!!vivo(s,s.esc.hq),c:()=>{}})]},
 alcance:{yo:0,fin:1,si:s=>s.esc.modo==='puig',op:[op(el('alcance','seguir',s=>{hec(s,'persigue');gesto(s,2);s.jug[0].res.oro+=400;})),op(el('alcance','parar',s=>{hec(s,'para');gesto(s,-2);}))]},
 caballos:{yo:0,fin:1,si:s=>s.esc.modo!=='muros',op:[op(el('caballos','pedir',s=>{hec(s,'cab_pide');})),op(el('caballos','comer',s=>{hec(s,'cab_come');}))]},
 enero:{yo:0,fin:1,si:()=>true,op:[op(el('enero','jurar',s=>{hec(s,'jura');})),op(el('enero','dejar',s=>{hec(s,'deja');}))]},
 // --- Zayyán ---
 llamada:{yo:1,si:s=>cal(s)>1,op:[op(el('llamada','todos',s=>{hec(s,'todos');refuerzo(s,1,'lancero',14,60,58,NOM.leva);con(s,-10);})),op(el('llamada','pocos',s=>{hec(s,'pocos');refuerzo(s,1,'ligera',4,66,59,NOM.res);refuerzo(s,1,'lancero',4,58,58,NOM.front);con(s,8);}),paga('oro',120))]},
 cosecha1:{yo:1,esp:110,si:s=>s.esc.elec.llamada==='todos'&&cal(s)>38,op:[op(el('cosecha1','dejar',s=>{hec(s,'cos_deja');con(s,12);let n=7;V2.marcha(s,s.uds.filter(u=>u.p===1&&u.nom===NOM.leva.nom&&n-->0));})),op(el('cosecha1','turnos',s=>{hec(s,'cos_turnos');con(s,3);let n=3;V2.marcha(s,s.uds.filter(u=>u.p===1&&u.nom===NOM.leva.nom&&n-->0));})),op(el('cosecha1','atar',s=>{hec(s,'cos_ata');V2.fama(s,16);con(s,-12);}))]},
 predicador:{yo:1,si:s=>cal(s)>62,op:[op(el('predicador','si',s=>{const l=s.libreCerca(59,58),u=s.unidad(1,'lancero',l.x+.5,l.y+.5);Object.assign(u,{heroe:'Al-Kalai',hp:230,hpMax:230,nota:'Sabio y predicador de Valencia, de casi setenta años. Mientras viva, las bajas pesan menos.'});s.esc.hk=u.id;con(s,12);hec(s,'kal_viene');})),op(el('predicador','casa',s=>{con(s,-4);hec(s,'kal_casa');}))]},
 huerta:{yo:1,si:s=>cal(s)>112,op:[op(el('huerta','salir',s=>{hec(s,'hue_sale');con(s,8);quita(s,1,'ligera',2);})),op(el('huerta','aguantar',s=>{hec(s,'hue_aguanta');con(s,-8);s.jug[1].res.oro+=180;}))]},
 cogido1:{yo:1,esp:120,si:s=>s.esc.vistos.includes('huerta')&&cal(s)>150,op:[op(el('cogido1','soltar',s=>{hec(s,'cau_suelta');gesto(s,-1);})),op(el('cogido1','guardar',s=>{hec(s,'cau_guarda');s.jug[1].res.oro+=90;})),op(el('cogido1','colgar',s=>{hec(s,'cau_cuelga');gesto(s,2);con(s,5);}))]},
 prisa1:{yo:1,si:s=>cal(s)>196,op:[op(el('prisa1','ya',s=>{s.esc.mas=-45;s.esc.resta=14;})),op(el('prisa1','esperar',s=>{s.esc.mas=45;refuerzo(s,1,'lancero',5,58,59,NOM.front);refuerzo(s,1,'tirador',4,60,61,{van:1});}))]},
 espias:{yo:1,esp:75,si:s=>cal(s)>232&&cal(s)<T_B+s.esc.mas-5&&!!vivo(s,s.esc.hg),op:[op(el('espias','mirar',s=>{hec(s,'esp_mira');quita(s,1,'ligera',3);s.esc.descubierto=1;s.esc.vista=s.esc.vista.concat([[1,ESC0.x,ESC0.y,7]]);})),op(el('espias','fiarse',s=>{con(s,3);}))]},
 zaga:{yo:1,bat:1,si:s=>dt(s)>45,op:[op(el('zaga','adelantar',s=>{hu(s,-6);s.esc.volcado=1;manda(s,1,tropas(s,1).filter(u=>u.res),{t:'atacarmover',x:LLANO.x-3,y:LLANO.y-3});})),op(el('zaga','guardar',s=>{li(s,-3);s.esc.firme=1;}))]},
 senal:{yo:1,bat:1,si:s=>!!s.esc.amago&&!s.esc.golpe,op:[
  op(el('senal','maestro',s=>{const k=vivo(s,s.esc.hk);s.esc.escudo=.4;golpe1(s);k.hp=Math.min(k.hp,120);s.orden(1,[k.id],{t:'atacarmover',x:LLANO.x-2,y:LLANO.y},false,true);}),{si:s=>!!vivo(s,s.esc.hk),c:()=>{}}),
  op(el('senal','comprobar',s=>{quita(s,1,'ligera',4);s.esc.escudo=.3;golpe1(s);hu(s,-10);for(const u of s.uds)if(u.slot==='acemila')u.nom='Mula disfrazada';}),{si:s=>s.uds.filter(u=>u.p===1&&u.slot==='ligera'&&u.hp>0).length>=6,c:()=>{}}),
  op(el('senal','atras',s=>{s.esc.escudo=1;golpe1(s);manda(s,1,tropas(s,1).filter(u=>!u.heroe),{t:'mover',x:RET.x,y:RET.y});}))]},
 maestro1:{yo:1,bat:1,si:s=>!!s.esc.golpe&&!!s.esc.hk&&!vivo(s,s.esc.hk),op:[op(el('maestro1','paraiso',s=>{li(s,9);hec(s,'paraiso');})),op(el('maestro1','recoger',s=>{li(s,3);hec(s,'recoge');}))]},
 cerro:{yo:1,fin:1,si:()=>true,op:[op(el('cerro','guarnecer',s=>{hec(s,'guarnece');}),paga('oro',150)),op(el('cerro','derribar',s=>{hec(s,'derriba');}))]},
 vencidos1:{yo:1,fin:1,si:()=>true,op:[op(el('vencidos1','dejar',s=>{hec(s,'ven_deja');gesto(s,-2);})),op(el('vencidos1','rescate',s=>{hec(s,'ven_rescate');})),op(el('vencidos1','nadie',s=>{hec(s,'ven_nadie');gesto(s,3);}))]}
};
function golpe1(s){const e=s.esc,f=fuerza(s)*(e.volcado?1.35:1)*(e.firme?.75:1)*(e.escudo===undefined?1:e.escudo)*.72;e.golpe=cal(s);e.fGolpe=Math.round(f);li(s,-f);if(e.escudo!==.3)hu(s,5);}
/* con Zayyán, los del engaño se esconden unos días antes; si Aguiló ha muerto, no hay engaño */
function esconde(s){const e=s.esc,g=vivo(s,e.hg);if(e.esc1||!g)return;e.esc1=1;const q=s.jug[0].mult;refuerzo(s,0,'pesada',5*q,ESC0.x,ESC0.y,{eng:1});refuerzo(s,0,'lancero',3,ESC0.x,ESC0.y,NOM.alma);refuerzo(s,0,'acemila',8,ESC0.x-1,ESC0.y+2,{eng:1,nom:'¿Caballero?',nota:'Desde lejos parece un caballero con el caballo cubierto.'});const l=s.libreCerca(ESC0.x,ESC0.y);g.x=l.x+.5;g.y=l.y+.5;g.o=null;g.ruta=null;}
function vence(s,p,modo){const e=s.esc;if(e.vence)return;e.vence=cal(s);e.gana=p;e.modo=modo;V2.derrota(s,modo,1-p,p?20:75,p?10:80,modo==='muros'||modo==='noche0'?6:9);}
const remata=s=>{const e=s.esc,h=e.hechos,m=e.yo===0?(h.deja?'abandonado':e.modo):h.guarnece?'guarnecido':'derribado';s.acaba(e.yo,m);};
/* escaramuzas de verano: los del cerro y los de la huerta se buscan cada pocos días */
function escaramuza(s){const e=s.esc,t=cal(s),q=s.jug[1-e.yo].mult;if(e.batalla||t<28||t>215||t<(e.tEsc||0))return;e.tEsc=t+34;if(e.yo===0){const c=e.nEsc=(e.nEsc||0)+1;refuerzo(s,1,'ligera',Math.round((2+c*.5)*q),50+c%3*3,58,0,{t:'atacarmover',x:41,y:41});refuerzo(s,1,'tirador',Math.round((1+c*.4)*q),52,60,0,{t:'atacarmover',x:42,y:43});not(s,'escaramuza',false);}
 else{const v=s.villas.find(v=>v.lore.id==='montcada'&&v.p===1);refuerzo(s,0,'ligera',Math.round(3*q),42,43,{corr:1},{t:'atacarmover',x:v?v.cx+3:RET.x,y:v?v.cy-2:RET.y});refuerzo(s,0,'pesada',Math.round(1*q),43,44,{corr:1},{t:'atacarmover',x:RET.x-4,y:RET.y+3});not(s,'corren',false);}}
/* ---------- cada segundo ---------- */
function historia(s){const e=s.esc,yo=e.yo,t=cal(s),q=s.jug[1-yo].mult;
 escaramuza(s);
 if(e.tBarco&&t>=e.tBarco){e.tBarco=0;e.barco=1;const u=s.unidad(0,'nave',74,26);Object.assign(u,{ali:1,nom:'Barco de Tortosa',nota:'Trae pan, vino, cebada y carne salada.',bodega:[['tirador',2],['lancero',2]]});s.navega(u,PLAYA.x,PLAYA.y);not(s,'barco',true);}
 if(yo===0){
  if(!e.llega&&t>=236){e.llega=1;campo(s);const n=v=>Math.round(v*q);refuerzo(s,1,'lancero',n(21),55,55,NOM.front);refuerzo(s,1,'lancero',n(12),59,57,NOM.leva);refuerzo(s,1,'tirador',n(15),57,59,{van:1});refuerzo(s,1,'ligera',n(9),66,58,NOM.res);refuerzo(s,1,'pesada',n(4),67,61,NOM.res);refuerzo(s,1,'elite',n(4),62,60,{res:1,nom:'Guardia de Zayyán',nota:'Los más fieles del rey de Valencia.'});
   e.h1=jefe(s,1,'Zayyán',63,60.5,460,'Último rey andalusí de Valencia. Espera detrás, con la reserva.');{const l=s.libreCerca(58,56),u=s.unidad(1,'lancero',l.x+.5,l.y+.5);Object.assign(u,{heroe:'Al-Kalai',hp:210,hpMax:210,nota:'Sabio y predicador de Valencia, de casi setenta años.'});e.hk=u.id;}not(s,'llegan',false,'tambor');}
  // si ven a los del engaño antes de tiempo, el golpe pierde casi todo su efecto
  if(e.elec.trompetas0==='esconder'&&!e.golpe&&!e.descubierto&&dt(s)<30){const g=vivo(s,e.hg);if(g&&s.cerca(g.x,g.y,8).some(u=>u.p===1)){e.descubierto=1;not(s,'vistos',false);}}
  if(!e.golpe&&dt(s)>=30&&e.elec.trompetas0==='esconder'){const g=vivo(s,e.hg);if(g&&s.cerca(g.x,g.y,9).some(u=>u.p===1))golpe(s);}
 }else if(!e.batalla&&Math.floor(t)%40===0){const n=Math.round(1.2*q),L=['lancero','pesada','tirador','elite'];e.nr=(e.nr||0)+1;refuerzo(s,0,L[e.nr%4],n,40,36,L[e.nr%4]==='elite'?NOM.orden:0);}
 if(!e.batalla){let ya=t>=T_B+(e.mas||0);if(yo===0&&e.llega&&!ya)ya=tropas(s,0).filter(u=>!u.eng&&u.id!==e.hg&&(dist(u.x,u.y,RET.x,RET.y)<12||dist(u.x,u.y,CAM.x,CAM.y)<13)).length>=6;
  if(ya){e.batalla=t;if(yo===1&&e.conc>=50)e.c50=1;e.hue0=huecos(s);e.base=[Math.max(24,tropas(s,0).filter(u=>u.slot!=='acemila').length+4),Math.max(36,tropas(s,1).length)];e.perd=s.jug.map(j=>j.est.perdidas);if(e.resta)(yo?hu(s,-e.resta):li(s,-e.resta));not(s,'batalla',null,'cuerno');
   if(yo===1)esconde(s);}}
 else{const d=dt(s);
  for(const p of[0,1]){const n=s.jug[p].est.perdidas-e.perd[p];e.perd[p]+=n;if(!n)continue;(e.caen=e.caen||[-99,-99])[p]=s.t;const v=-n*100/e.base[p];p?li(s,v*(yo?1.06-e.conc/200:.66)*(vivo(s,e.hk)?.88:1)):hu(s,v*(yo?.52:.77)*(1-(e.moral||0)/100));}
  for(const p of[0,1])for(const id of e.campos[p].slice())if(!vivo(s,id)){e.campos[p]=e.campos[p].filter(i=>i!==id);p?li(s,-26):hu(s,-45);not(s,p?'cae1':'cae0',p!==yo);if(p===0&&(yo===1||e.muros)){if(yo===1){vence(s,1,'x');return;}s.acaba(1,'castillo');return;}}
  if(e.hk&&!vivo(s,e.hk)&&!e.xk){e.xk=1;li(s,-7);not(s,'maestro',null);}
  // la señal real contra Zayyán
  if(yo===1&&!e.golpe&&!e.amago&&d>105&&vivo(s,e.hg)){e.amago=t;e.vista=e.vista.concat([[1,34,49,9]]);manda(s,0,grupoA(s),{t:'atacarmover',x:LLANO.x-4,y:LLANO.y+1});not(s,'senal',false,'cuerno');}
  {const r=vivo(s,e.h0);if(r&&e.campos[0].length&&dist(r.x,r.y,36,31)<6)r.hp=Math.min(r.hpMax,r.hp+(yo?5:9));}
  if(e.linea<=0){if(yo===0)vence(s,0,'puig');else s.acaba(0,'desbandada');return;}
  if(e.hueste<=0){if(yo===1)vence(s,1,'x');else s.acaba(1,'rota');return;}
  if(d>NOCHE){if(yo===0){if(e.muros&&e.campos[0].length)vence(s,0,'muros');else if(e.hueste>e.linea)vence(s,0,'noche0');else s.acaba(1,'noche1');}else if(e.linea>e.hueste&&e.linea>=40)vence(s,1,'x');else s.acaba(0,'noche');return;}
 }
 if(e.hq&&!vivo(s,e.hq)){e.hq=0;hu(s,-8);not(s,'cae_q',yo===1);}if(e.hg&&!vivo(s,e.hg)){e.hg=0;hu(s,-10);not(s,'cae_g',yo===1);}
 if(yo===1&&t>=196)esconde(s);
 if(yo===1&&!e.batalla&&!e.campos[0].some(i=>vivo(s,i))){vence(s,1,'x');return;}
 for(const p of[0,1]){const h=e['h'+p];if(h&&!vivo(s,h)){e['h'+p]=0;if(p===yo){s.acaba(1-p,p?'zayyan':'bernat');return;}p?li(s,-34):hu(s,-28);not(s,p?'cae_z':'cae_b',true);}}
 for(const u of s.uds)if(u.huye&&(!u.o||u.x>72&&u.y>76)){u.hp=0;s.ents.delete(u.id);s.sucio=true;}
 if(!e.batalla&&e.campos[yo].length&&e.campos[yo].every(i=>!vivo(s,i))){s.acaba(1-yo,yo?'campamento':'castillo');return;}
}
V2.batalla(DLG,s=>!!s.esc.batalla);
const huecos=s=>{let n=0;const ok=(x,y)=>{const b=s.ents.get(s.ocup[y*s.N+x]);if(!(b&&b.k==='e'&&b.p===0&&b.obra>=1&&(b.s.muro||b.slot==='torre')))n++;};for(let x=R.x0;x<=R.x1;x++){ok(x,R.y0);ok(x,R.y1);}for(let y=R.y0+1;y<R.y1;y++){ok(R.x0,y);ok(R.x1,y);}return n;};
const OBJ={0:[
 {t:'Cierra el castillo antes de la batalla: acaba los cimientos y tapa los huecos',f:s=>s.esc.batalla?s.esc.hue0===0:huecos(s)===0},
 {t:"Esconde a Guillem d'Aguiló tras el cerro del oeste, sin que lo vean",f:s=>s.esc.elec.trompetas0==='esconder'&&!s.esc.descubierto&&(!!s.esc.golpe||dt(s)>=30)},
 {t:'Sácalo cuando los de Valencia estén peleando junto al castillo',f:s=>s.esc.fGolpe>13&&s.esc.mGolpe>.3},
 {p:1,t:'Rompe el ejército de Zayyán, o aguanta hasta la noche',f:s=>!!(s.esc.vence&&s.esc.gana===0)}],
 1:[
 {t:'Reúne tu ejército y llega a la batalla con las villas de tu lado',f:s=>!!s.esc.c50},
 {t:'Averigua qué esconden detrás del cerro del oeste',f:s=>!!s.esc.descubierto||s.esc.elec.senal==='comprobar'},
 {t:'Aguanta cuando suenen las trompetas: que los tuyos no bajen de 45',f:s=>s.esc.linea>45&&(s.esc.golpe?cal(s)-s.esc.golpe>12:!s.esc.hg&&dt(s)>130)},
 {p:1,t:'Rompe a los del Puig o toma su castillo',f:s=>!!(s.esc.vence&&s.esc.gana===1)}]};
const mmss=t=>RQ.mmss(t);
const LUG={0:'Los del Puig',1:'El ejército de Valencia'};
function causas(s,p){const e=s.esc,o=[];if(e.toma!==undefined)return[['La batalla ha terminado',0]];
 if(p){if(e.yo===1)o.push(e.conc>=60?['Las villas se fían de ti',1]:e.conc>=40?['Las villas dudan de ti',0]:['Las villas no se fían de ti',-1,'que las villas no se fían de ti']);if(vivo(s,e.hk))o.push(['Al-Kalai los anima',1]);if(e.xk)o.push(['Ha muerto al-Kalai',-1,'la muerte de al-Kalai']);if(e.golpe)o.push(['Creen que ha llegado el rey',-2,'la señal del rey']);if(e.batalla&&!e.campos[1].length)o.push(['Han perdido el campamento',-2,'el campamento perdido']);}
 else{const n=huecos(s);if(!e.batalla)o.push(n?['Quedan '+n+' huecos en el muro',-1,'los huecos del muro']:['El castillo está cerrado',1]);if(e.yo===0&&s.jug[0].res.alimento<60)o.push(['Casi no hay comida en el cerro',-2,'el hambre']);if(e.moral)o.push(['Han decidido salir a luchar',1]);if(!e.campos[0].length)o.push(['Han perdido el castillo',-3,'el castillo perdido']);}
 if(!vivo(s,e['h'+p])&&e.batalla)o.push(['Se han quedado sin jefe',-2,'la muerte del jefe']);if(V2.caidos(s,p))o.push([e.batalla?'Están cayendo hombres':'Han perdido gente hace poco',-1,'los que han caído']);if(e.batalla)o.push([p===e.yo?'Al anochecer gana quien esté más entero':'',0]);return o.filter(c=>c[0]);}
const ESC={mapa,v2:1,barras:['hueste','linea'],lugar:'El Puig',causas,pieBarra:'El primero que llegue a cero huye.',resuelve:V2.resuelve,cuenta:s=>s.esc.batalla&&!s.esc.vence&&!s.esc.golpe&&s.esc.elec.trompetas0==='esconder'&&dt(s)>=30?'Aguiló espera tu orden':'',DLG,OBJ,entero:true,corona:true,sinAlcazar:true,
 fecha:s=>{const e=s.esc;if(e.vence)return e.yo?'agosto de 1237, al anochecer':e.vistos.includes('enero')?'enero de 1238':'agosto de 1237, al anochecer';if(e.batalla){const d=dt(s)/NOCHE;return 'agosto de 1237'+(d<.15?', por la mañana':d<.55?', a mediodía':d<.85?', por la tarde':', anochece');}const L=T_B+(e.mas||0);return ['junio de 1237','julio de 1237','agosto de 1237'][Math.min(2,Math.floor(cal(s)/L*3))];},
 rotulos:[[37.5,24.5,'EL PUIG',1],[LLANO.x,LLANO.y-2,'El llano',1],[23,41,'El cerro del oeste'],[58,33,'La marjal'],[69,29,'La playa',1],[36,16,'Camino de Murviedro'],[72,77,'Camino de Valencia'],[43,70,"L'HORTA",1],[64,71,'Campamento de Zayyán']],
 nombres:{alcazar:{castilla:['Castillo del Puig','Rehecho de tapia sobre las ruinas del que mandó derribar Zayyán.'],andalus:['Tienda de Zayyán','El centro del campamento. Si la pierdes, el ejército se resiente.']},casa:{castilla:['Casa','Aloja a parte de la guarnición.'],andalus:['Tienda','Aloja a parte del ejército.']}},
 figp:{andalus:{alcazar:'real',casa:'tienda'}},
 rival:(s,yo,n)=>new IAPuig(s,1-yo,n),objetivo:()=>null,
 aviso0:{0:'El castillo está a medio rehacer. Tus pobladores pueden terminar los cimientos.',1:'Los cristianos rehacen el castillo que tú mandaste derribar. Desde ahí llegan a tu huerta en una mañana.'},
 balance:s=>{const e=s.esc,o=[['Fecha',ESC.fecha(s)],['Los tuyos al final',Math.round(e.yo?e.linea:e.hueste)+' de 100'],['Ellos al final',Math.round(e.yo?e.hueste:e.linea)+' de 100']];
  if(e.yo===0){const n=e.hue0===undefined?huecos(s):e.hue0;o.push(['El castillo',n?'Quedaron '+n+(n>1?' tramos abiertos':' tramo abierto'):'Lo cerraste a tiempo']);}
  o.push(['La señal del rey',e.golpe?(e.yo?'Te costó ':'Les costó ')+e.fGolpe+' puntos':'No llegó a verse']);o.push(['Al-Kalai',e.yo&&!e.hk?'Se quedó en Valencia. En 1237 fue y murió':vivo(s,e.hk)?'Vivo. En 1237 murió en la batalla':e.hk?'Murió en la batalla, como en 1237':'No llegó a la batalla']);return o;},
 prepara:(A,t,luego,VELA)=>{for(const k of['real','tienda'])for(const f of[1,2])t.push(()=>A.edificio('andalus',k,f));for(let v=0;v<3;v++)t.push(()=>A.nodo('risco',v));for(const a of['quieto','andar','atacar'])for(let d=0;d<8;d++)for(let f=0;f<VELA[a];f++)luego.push(()=>A.unidad('castilla','acemila',a,d,f));}};
ESC.medidores=V2.medidores(ESC,LUG);ESC.tic=V2.reloj(ESC,{rit:s=>s.esc.batalla?1:RIT,pausa:135,historia,remata});
RQ.ESC.puig=ESC;
/* ================= Mando rival ================= */
class IAPuig{
 constructor(sim,p,nivel){this.s=sim;this.p=p;this.n=RQ.NIV[nivel]||RQ.NIV.normal;this.j=sim.jug[p];this.j.mult=nivel==='facil'?.76:nivel==='dificil'?(p?1.2:1.26):1;this.r=RQ.rngDe((sim.op.semilla||1)*47+p);this.sig=1;this.tSal=0;}
 paso(){const s=this.s,p=this.p,e=s.esc;if(s.fin||s.t<this.sig||e.vence)return;this.sig=s.t+2;for(const id of this.j.pend.slice())s.decidir(p,id,p?'capitulacion':'parias');
  for(const u of s.uds)if(u.corr&&u.hp>0&&!u.o&&!e.batalla){u.corr=0;s.orden(p,[u.id],{t:'mover',x:42,y:41},false,true);}
  const tr=tropas(s,p).filter(u=>!u.huye&&!u.corr&&(e.batalla||p||!e.esc1||!u.eng&&u.id!==e.hg)),en=tropas(s,1-p),O=(L,o)=>manda(s,p,L,o);
  for(const u of s.uds)if(u.p===p&&u.slot==='aldeano'&&u.hp>0&&!u.o){let m=null,md=24;for(const n of s.nodos)if(n.r){const d=dist(n.cx,n.cy,u.x,u.y)+(n.id%7)*.6;if(d<md){md=d;m=n;}}if(m)s.orden(p,[u.id],{t:'recolectar',id:m.id});}
  if(!tr.length)return;const c=p?RET:{x:42,y:40};
  if(!e.batalla){const intr=en.find(u=>dist(u.x,u.y,c.x,c.y)<13);if(intr){O(tr.filter(u=>!u.obj&&!u.o),{t:'atacarmover',x:intr.x,y:intr.y});return;}O(tr.filter(u=>!u.o&&!u.heroe&&dist(u.x,u.y,c.x,c.y)>9),{t:'mover',x:c.x,y:c.y});return;}
  p?this.zayyan(tr,en,O):this.bernat(tr,en,O);}
 zayyan(tr,en,O){const s=this.s,e=s.esc,d=dt(s),h=vivo(s,e.h1);
  // delante, la infantería de frontera; detrás espera la retaguardia con Zayyán
  const van=tr.filter(u=>u.van||u.id===e.hk),res=tr.filter(u=>u.res);const o0=en.filter(u=>!u.eng||e.golpe).sort((a,b)=>dist(a.x,a.y,LLANO.x,LLANO.y)-dist(b.x,b.y,LLANO.x,LLANO.y))[0];
  const cast=s.eds.find(b=>b.p===0&&b.slot==='alcazar'&&b.hp>0);
  for(const u of van)if(!u.o){const v=s.busca(u,9);if(v)s.orden(1,[u.id],{t:'atacar',id:v.id},false,true);else{const q=o0&&dist(o0.x,o0.y,LLANO.x,LLANO.y)<16?o0:cast?{x:cast.cx+3,y:cast.cy+5}:o0;if(q)s.orden(1,[u.id],{t:'atacarmover',x:q.x,y:q.y},false,true);}}
  if(d>(e.golpe?70:115)){for(const u of res)if(!u.o){const q=o0||(cast&&{x:cast.cx+3,y:cast.cy+5});if(q)s.orden(1,[u.id],{t:'atacarmover',x:q.x,y:q.y},false,true);}}
  else O(res.filter(u=>!u.o&&dist(u.x,u.y,RET.x+2,RET.y+1)>7),{t:'mover',x:RET.x+2,y:RET.y+1});
  if(h&&!h.o&&dist(h.x,h.y,CAM.x-2,CAM.y-4)>4)s.orden(1,[h.id],{t:'mover',x:CAM.x-2,y:CAM.y-4});}
 bernat(tr,en,O){const s=this.s,e=s.esc,d=dt(s),h=vivo(s,e.h0),m=this.j.mult;
  const eng=tr.filter(u=>u.eng||u.id===e.hg),G=tr.filter(u=>!eng.includes(u)&&u.id!==e.h0);if(!e.amago)O(eng.filter(u=>!u.o&&dist(u.x,u.y,ESC0.x,ESC0.y)>5),{t:'mover',...ESC0});
  if(h&&!h.o){const q=h.hp<h.hpMax*.45||d<40?{x:37,y:34}:{x:41,y:41.5};if(dist(h.x,h.y,q.x,q.y)>3)s.orden(0,[h.id],{t:'mover',...q});}
  const jin=G.filter(caza),pie=G.filter(u=>!caza(u));
  if(!e.carga&&d>12){e.carga=1;O(jin,{t:'atacarmover',x:LLANO.x+4,y:LLANO.y+4});O(pie,{t:'atacarmover',x:42,y:43});}
  if(e.carga===1&&d>38){e.carga=2;O(jin,{t:'mover',x:41,y:42});not(s,'ceden',true);}
  if(e.carga===2&&d>66){e.carga=3;const L=refuerzo(s,0,'pesada',4*m,41,41).concat(refuerzo(s,0,'lancero',4*m,39,42,NOM.peon));e.base[0]+=L.length;O(tr.filter(u=>!eng.includes(u)&&u.id!==e.h0).concat(L.map(i=>s.ents.get(i))),{t:'atacarmover',x:LLANO.x+3,y:LLANO.y+3});not(s,'santa',false,'cuerno');}
  if(e.carga===3&&e.golpe&&d>150&&!e.ref){e.ref=1;const L=refuerzo(s,0,'pesada',5*m,41,41).concat(refuerzo(s,0,'tirador',4*m,40,42));e.base[0]+=L.length;}
  const L=e.carga>2||e.amago?tr.filter(u=>u.id!==e.h0&&(!eng.includes(u)||e.amago)):pie;
  for(const u of L)if(!u.o){const v=s.busca(u,e.carga>2?13:8);if(v)s.orden(0,[u.id],{t:'atacar',id:v.id},false,true);else if(e.carga>2){const o=en.slice().sort((a,b)=>dist(a.x,a.y,u.x,u.y)-dist(b.x,b.y,u.x,u.y))[0];if(o&&(e.linea<45||dist(o.x,o.y,38,38)<26))s.orden(0,[u.id],{t:'atacarmover',x:o.x,y:o.y},false,true);else if(dist(u.x,u.y,43,44)>7)s.orden(0,[u.id],{t:'mover',x:43,y:44},false,true);}}}
}
IAPuig.prototype.clase='IAPuig';RQ.IAPuig=IAPuig;RQ.V2.sordo(IAPuig);
})();
