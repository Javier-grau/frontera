(function(){
const RQ=globalThis.RQ,D=RQ.DATA;const VERSION=3;
/* Guarda la simulación completa. Lo que se puede deducir (estadísticas, casillas ocupadas) se reconstruye al cargar. */
const rle=a=>{const o=[];for(let i=0;i<a.length;){let j=i;while(j<a.length&&a[j]===a[i])j++;o.push(a[i],j-i);i=j;}return o;};
const unrle=(o,A,n)=>{const a=new A(n);let i=0;for(let k=0;k<o.length;k+=2){a.fill(o[k],i,i+o[k+1]);i+=o[k+1];}if(i!==n)throw new Error('mapa dañado');return a;};
const FUERA={s:1,_b:1,_i:1,ax:1,ay:1,vx:1,vy:1,_ci:1};
const ent=e=>{const o={};for(const k in e){if(FUERA[k])continue;const v=e[k];if(k==='lore')o.lore=v.id;else if(k==='ruta'&&v)o.ruta={p:v.map(q=>[q.x,q.y]),l:!!v.llega,m:v.muro||0};else o[k]=v;}return o;};
const jug=j=>{const o={};for(const k in j)o[k]=k==='vis'||k==='exp'?rle(j[k]):j[k]instanceof Set?[...j[k]]:j[k];return o;};
const SIM=['tick','t','sig','fin','sucio','base','esc','libre'],IA=['sig','ejer','meta','codicia','expl','tDef','descanso','cercas','tCerca','tSal','sal','finSal'],IAL=['nivel','grupo','olas','descanso','expT','tCam','visto','guarda','am','rv','tRv','inv','tMar','tPue','tEsc','tAyu','tTra','tGuM','tRot'];
RQ.serializa=(s,ia)=>{if(ia&&ia.L){const o=RQ.serializa(s,null);o.ias=ia.L.map(a=>RQ.serializa(s,a).ia);return o;}const o={sim:{op:s.op,azar:s.rng.estado(),ter:rle(s.ter),jug:s.jug.map(jug),orden:[...s.ents.keys()],uds:s.uds.filter(u=>u.hp>0).map(ent),eds:s.eds.filter(u=>u.hp>0).map(ent),villas:s.villas.map(ent),nodos:s.nodos.filter(n=>n.q>0).map(ent),proy:s.proy.filter(p=>!p.fin)},ia:null};for(const k of SIM)o.sim[k]=s[k];o.sim.sucio=false;
 if(ia){o.ia={clase:ia.clase||'IA',p:ia.p,nivel:ia.nivel||Object.keys(RQ.NIV).find(k=>RQ.NIV[k]===ia.n),azar:ia.r.estado()};for(const k of IA)o.ia[k]=ia[k];if(ia.nivel)for(const k of IAL)o.ia[k]=ia[k];}return o;};
RQ.restaura=o=>{if(o.ias){const L=o.ias;delete o.ias;const q=RQ.restaura(o);q.ia=new RQ.IAVarias(L.map(a=>{const ia=new RQ[a.clase](q.sim,a.p,a.nivel);ia.r.pon(a.azar);for(const k of IA.concat(IAL))ia[k]=a[k];return ia;}));return q;}const d=o.sim,s=Object.create((d.op.libre?RQ.Libre:RQ.Sim).prototype);let tam=0;for(let i=1;i<d.ter.length;i+=2)tam+=d.ter[i];const N=s.N=D.N=Math.round(Math.sqrt(tam)); // las partidas viejas tenían 72 casillas de lado
 s.op=d.op;s.rng=RQ.rngDe(1);s.rng.pon(d.azar);for(const k of SIM)s[k]=d[k];
 s.ter=unrle(d.ter,Uint8Array,N*N);s.ocup=new Int32Array(N*N);s.mur=new Uint8Array(N*N);s.ev=[];s.proy=d.proy;s.rejilla=new Map();s.colaRutas=0;s._g=new Float32Array(N*N);s._pa=new Int32Array(N*N);s._sello=new Uint32Array(N*N);s._cer=new Uint32Array(N*N);s._ns=0;
 s.jug=d.jug.map(j=>{j.vis=unrle(j.vis,Uint8Array,N*N);j.exp=unrle(j.exp,Uint8Array,N*N);j.est.brechas=j.est.brechas||0;j.tec=new Set(j.tec);j.enCurso=new Set(j.enCurso);return j;});
 const m=new Map(),arr=(L,f)=>L.map(e=>{if(e.ruta){const r=e.ruta.p.map(q=>({x:q[0],y:q[1]}));r.llega=e.ruta.l;r.muro=e.ruta.m||0;e.ruta=r;}if(f)f(e);m.set(e.id,e);return e;});
 s.uds=arr(d.uds,u=>u.s=s.libre?s.uni(u.p,u.slot):RQ.uni(u.b,u.slot));s.eds=arr(d.eds,e=>{e.s=s.libre?s.edi(e.p,e.slot):RQ.edi(e.b,e.slot);});s.villas=arr(d.villas,v=>{v.lore=(d.esc&&RQ.LUGARES[v.lore])||RQ.LORE.villas.find(l=>l.id===v.lore)||{id:v.lore,nombre:v.lore,nombreAndalusi:'',nota:''};});s.nodos=arr(d.nodos);
 s.ents=new Map();for(const id of d.orden)if(m.has(id))s.ents.set(id,m.get(id));for(const L of[s.villas,s.nodos,s.eds])for(const e of L)if(!e.plano)s.marca(e,e.id);
 let ia=null;if(o.ia){ia=new RQ[o.ia.clase||'IA'](s,o.ia.p,o.ia.nivel);ia.r.pon(o.ia.azar);for(const k of IA)ia[k]=o.ia[k];if(o.ia.nivel&&o.ia.clase==='IALibre')for(const k of IAL)ia[k]=o.ia[k];}return{sim:s,ia};};
/* ---------- almacén: el navegador, y un archivo como copia de seguridad ---------- */
const K='frontera.partida.';
RQ.PARTIDAS={ranuras:['auto','1','2','3'],
 pon(r,o){try{localStorage.setItem(K+r,JSON.stringify(o));return true;}catch(e){return false;}},
 lee(r){try{const o=JSON.parse(localStorage.getItem(K+r)||'null');return o&&o.juego==='frontera'?o:null;}catch(e){return null;}},
 borra(r){try{localStorage.removeItem(K+r);}catch(e){}},
 valida(t){let o;try{o=JSON.parse(t);}catch(e){throw new Error('Ese archivo no es una partida de Frontera.');}if(!o||o.juego!=='frontera'||!o.datos||!o.datos.sim)throw new Error('Ese archivo no es una partida de Frontera.');if(o.version>VERSION)throw new Error('La partida es de una versión más nueva del juego.');return o;},version:VERSION};
})();
