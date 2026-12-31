(function(){const Math=globalThis.RQ.MATE;
/* REGISTRO DE LA PARTIDA LIBRE. Guarda hechos, no opiniones: quién, qué, dónde y cuándo. De aquí beben la crónica y, más adelante, objetivos y diplomacia.
   Vive en `libre.cron` (se guarda con la partida) y solo depende de la simulación, así que en línea todos registran lo mismo.
   h: hechos en orden, {k,t,...}. ac: combates abiertos. d: segundo en que empezó a anotar (una partida guardada antigua empieza tarde). */
const RQ=globalThis.RQ,X=RQ.LIBRE,P=RQ.Libre.prototype,I=RQ.IALibre.prototype,H=Math.hypot;
const R=X.REGISTRO={cerca:15,calla:28,batalla:9,tope:500,GRANDE:['castillo','alcazar','maravilla']};
P.cron=function(){return this.libre.cron||(this.libre.cron={d:Math.round(this.t),h:[],ac:[]});};
P.anota=function(k,o){const c=this.cron();if(c.h.length<R.tope)c.h.push(Object.assign({k,t:Math.round(this.t)},o));};
/* en qué sitio pasó: la villa más cercana, la tierra de un reino o campo abierto */
P.paraje=function(x,y){let m=null,md=13;for(const v of this.villas){const d=H(v.cx-x,v.cy-y);if(d<md){md=d;m={v:v.lore.id};}}if(m)return m;md=24;for(const j of this.jug){const d=H(j.casa.x-x,j.casa.y-y);if(d<md){md=d;m={r:j.i};}}return m||{};};
const mata=P.mata;P.mata=function(o,ap){const q=o.k==='u'?{x:o.x,y:o.y}:{x:o.cx,y:o.cy};if(o.k==='u'&&o.slot==='rey'&&ap>=0&&!this.jug[o.p].fuera)this.anota('rey',{p:o.p,a:ap,...this.paraje(q.x,q.y)});
 if(ap>=0&&!this.amigo(ap,o.p)&&!this.jug[o.p].fuera&&!(o.k==='e'&&(o.obra<1||o.plano||o.s.muro)))this.anotaBaja(o,ap,q);
 if(o.k==='u'&&o.guar&&o.guar.length>3&&ap>=0)this.anota('hunde',{p:o.p,a:ap,n:o.guar.length});
 return mata.call(this,o,ap);};
P.anotaBaja=function(o,ap,q){const c=this.cron();c.ul=c.ul||{};c.ul[o.p]=ap;if(o.s&&o.s.mar)return;let b=null,md=R.cerca;for(const a of c.ac){const d=H(a.x-q.x,a.y-q.y);if(d<md){md=d;b=a;}}
 if(!b)c.ac.push(b={t0:Math.round(this.t),t1:0,x:q.x,y:q.y,n:0,m:{},g:{},e:{},gr:[],s:{}});
 b.t1=this.t;if(o.k==='e'){const L=b.e[o.p]=b.e[o.p]||{};L[ap]=(L[ap]||0)+1;if(R.GRANDE.includes(o.slot))b.gr.push([o.p,ap,o.slot]);b.x+=(q.x-b.x)*.05;b.y+=(q.y-b.y)*.05;return;}
 if(o.slot==='aldeano'){b.g[o.p]=(b.g[o.p]||0)+1;b.ga=ap;return;}
 b.n++;b.m[o.p]=(b.m[o.p]||0)+1;const s=b.s[o.p]=b.s[o.p]||{};s[o.slot]=(s[o.slot]||0)+1;b.x+=(q.x-b.x)*.08;b.y+=(q.y-b.y)*.08;b.vs=b.vs||{};b.vs[ap]=(b.vs[ap]||0)+1;};
/* un combate se cierra cuando pasa un rato sin bajas. Queda dueño del campo el bando con más soldados allí en ese momento. */
P.cierraCombates=function(todo){const c=this.cron();if(!c.ac.length)return;c.ac=c.ac.filter(b=>{if(!todo&&this.t-b.t1<R.calla)return true;const ed=Object.keys(b.e).reduce((a,p)=>a+Object.keys(b.e[p]).reduce((z,q)=>z+b.e[p][q],0),0),gen=Object.keys(b.g).reduce((a,p)=>a+b.g[p],0);
  if(b.n<R.batalla&&ed<3&&!b.gr.length&&gen<5)return false;const q={};for(const u of this.uds)if(u.hp>0&&!u.s.mar&&u.slot!=='aldeano'&&u.slot!=='monje'&&H(u.x-b.x,u.y-b.y)<13)q[u.p]=(q[u.p]||0)+1;
  const parte=new Set([...Object.keys(b.m),...Object.keys(b.vs||{}),...Object.keys(b.g),...Object.keys(b.e)].map(Number));if(b.ga!==undefined)parte.add(b.ga);for(const p of Object.keys(b.e))for(const a of Object.keys(b.e[p]))parte.add(+a);
  const L=[...parte].sort((a,z)=>a-z),eq=[];for(const p of L){const g=eq.find(g=>this.amigo(g[0],p));if(g)g.push(p);else eq.push([p]);}const f=eq.map(g=>({g,n:g.reduce((a,p)=>a+(q[p]||0),0)})).sort((a,z)=>z.n-a.n||a.g[0]-z.g[0]);
  const gana=f.length>1&&f[0].n>=3&&f[0].n>=f[1].n*1.5?f[0].g:null;
  if(c.h.length<R.tope)c.h.push({k:'batalla',t:b.t0,f:Math.round(b.t1),x:Math.round(b.x),y:Math.round(b.y),...this.paraje(b.x,b.y),eq,m:b.m,g:b.g,e:b.e,gr:b.gr,s:b.s,q,w:gana});return false;});};
const deci=P.decidir;P.decidir=function(p,id,que){const v=this.ents.get(id),ok=v&&v.rendida===p,de=ok?v.pAnt:-1;const r=deci.call(this,p,id,que);if(ok)this.anota('villa',{p,v:v.lore.id,q:v.estado==='despoblada'?'saqueo':v.estado==='parias'?'parias':'capitulacion',de:de>=0&&de!==p?de:-1});return r;};
const anex=P.anexionar;P.anexionar=function(p,id){const v=this.ents.get(id),r=anex.call(this,p,id);if(v&&v.k==='v'&&!(r&&r.error))this.anota('anexa',{p,v:v.lore.id});return r;};
const ren=P.renueva;P.renueva=function(p,tec){if(tec==='epoca')this.anota('epoca',{p,ep:this.jug[p].epoca});return ren.call(this,p,tec);};
const paso=P.paso;P.paso=function(){const n=this.ev.length,ya=!!this.fin;this.cron();paso.call(this);for(let i=n;i<this.ev.length;i++)this.mira(this.ev[i]);if(this.fin&&!ya){this.cierraCombates(true);const F=this.fin;this.anota('fin',{p:F.p,m:F.m,u:this.libre.cron.ul||{}});}else if(this.tick%40===0)this.cierraCombates();};
P.mira=function(e){const v=e.id&&this.ents.get(e.id);switch(e.t){
 case'repoblada':this.anota('repuebla',{p:e.p,v:v.lore.id});break;case'rebelion':this.anota('rebelion',{p:e.p,v:v.lore.id});break;
 case'hecho':if(R.GRANDE.includes(e.slot))this.anota('alza',{p:e.p,s:e.slot,...(v?this.paraje(v.cx,v.cy):{})});break;
 case'guardada':this.anota('reliquia',{p:e.p,n:e.n});break;case'cuenta':case'cuentaRota':this.anota(e.t,{p:e.p,m:e.m});break;
 case'cae':this.anota('cae',{p:e.p,m:e.m,a:this.cron().ul&&this.cron().ul[e.p]!==undefined?this.cron().ul[e.p]:-1});break;}};
/* socorros entre aliados: solo cuenta el primero de cada par en cinco minutos */
const dice=I.dice;I.dice=function(m,o){if(m==='acude'||m==='voy'){const c=this.s.cron(),a=o.de;if(a!==undefined&&!c.h.some(h=>h.k==='socorro'&&h.p===this.p&&h.a===a&&this.s.t-h.t<300))this.s.anota('socorro',{p:this.p,a});}return dice.call(this,m,o);};
})();
