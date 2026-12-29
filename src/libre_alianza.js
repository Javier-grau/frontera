(function(){const Math=globalThis.RQ.MATE;
/* ALIANZAS en la partida libre. `libre.eq` da el bando de cada jugador ([0,0,1,1]); sin él, todos contra todos.
   Los aliados comparten lo que ven, cruzan las puertas del otro, no se hieren y ganan juntos. */
const RQ=globalThis.RQ,D=RQ.DATA,X=RQ.LIBRE,H=Math.hypot,P=RQ.Libre.prototype,I=RQ.IALibre.prototype;
X.ALIANZA={llega:.8,lote:100};
X.BANDOS={2:[['todos','',null]],3:[['todos','Todos contra todos',null],['2v1','Tú y un aliado contra uno',[0,0,1]],['1v2','Tú contra dos aliados',[0,1,1]]],
 4:[['todos','Todos contra todos',null],['2v2','Dos contra dos',[0,0,1,1]],['1v3','Tú contra tres aliados',[0,1,1,1]],['3v1','Tú y dos aliados contra uno',[0,0,0,1]]]};
P.amigo=function(a,b){if(a===b)return true;const E=this.libre&&this.libre.eq;return!!E&&a>=0&&b>=0&&E[a]===E[b];};
P.aliados=function(p){return this.libre.eq?this.jug.filter(j=>j.i!==p&&!j.fuera&&this.amigo(j.i,p)):[];};
/* lo que ve uno lo ven los suyos */
const niebla=P.niebla;P.niebla=function(){niebla.call(this);const E=this.libre&&this.libre.eq;if(!E)return;for(const e of new Set(E)){const L=this.jug.filter(j=>E[j.i]===e&&!j.fuera);if(L.length<2)continue;const n=this.N*this.N;for(let k=0;k<n;k++){let v=0;for(const j of L)v|=j.vis[k];if(v)for(const j of L){j.vis[k]=1;j.exp[k]=1;}}}};
/* tributo: hace falta mercado y por el camino se pierde una quinta parte */
P.tributo=function(p,a,r,n=X.ALIANZA.lote){const j=this.jug[p],q=this.jug[a];if(!q||p===a||q.fuera||!this.amigo(p,a)||!D.RES.includes(r))return{error:'Solo puedes enviar recursos a un aliado'};if(!this.eds.some(e=>e.p===p&&e.slot==='mercado'&&e.obra>=1&&e.hp>0))return{error:'Para enviar recursos necesitas un mercado'};if(j.res[r]<n)return{error:'No tienes '+n+' de '+r};
 j.res[r]-=n;const l=Math.round(n*X.ALIANZA.llega);q.res[r]+=l;j.est.enviado=(j.est.enviado||0)+n;this.ev.push({t:'tributo',p:a,de:p,r,n:l});return{};};
/* peticiones a un aliado de la máquina: {q:'ataque',p} {q:'ayuda',x,y} {q:'dar',r} {q:'barco'} */
P.pide=function(p,a,o){const j=this.jug[a];if(!j||j.fuera||p===a||!this.amigo(p,a))return;j.ped=Object.assign({de:p,t:this.t},o);};
P.cede=function(u,p){this.suelta(u);u.p=p;u.b=this.jug[p].bando;u.s=this.uni(p,u.slot);const f=u.hp/u.hpMax;u.hpMax=u.s.hp;u.hp=u.hpMax*f;u.o=null;u.cola=null;u.ruta=null;u.obj=null;u.act=undefined;u.est='quieto';};
/* cuando la persona ataca de verdad, sus aliados se enteran y se suman */
const segundo=P.segundo;P.segundo=function(){segundo.call(this);if(this.fin||!this.libre.eq||this.tick%100)return;for(const y of this.op.humanos||(this.op.yo===undefined?[]:[this.op.yo])){const C={};for(const u of this.uds)if(u.p===y&&u.hp>0&&u.est==='atacar'&&u.slot!=='aldeano')for(const e of this.eds)if(e.hp>0&&!this.amigo(e.p,y)&&H(e.cx-u.x,e.cy-u.y)<13){C[e.p]=(C[e.p]||0)+1;break;}const m=Object.keys(C).sort((a,b)=>C[b]-C[a])[0];if(m!==undefined&&C[m]>=8)this.jug[y].atq={p:+m,t:this.t};}};
/* ================= La máquina como aliada ================= */
I.dice=function(m,o){this.s.ev.push(Object.assign({t:'aliado',p:this.p,m},o));};
// a quién va el grupo de aliados: lo que pida alguien manda sobre lo que ya estén haciendo
I.juntos=function(){const s=this.s;if(!s.libre.eq)return null;const q=this.j.ped;if(q&&q.q==='ataque'&&s.t-q.t<180&&!s.jug[q.p].fuera)return q.p;let m=null,t=s.t-150;for(const j of s.aliados(this.p))if(j.atq&&j.atq.t>t&&!s.jug[j.atq.p].fuera){t=j.atq.t;m=j.atq.p;}return m;};
I.llamada=function(){const s=this.s;if(!s.libre.eq)return 0;const q=this.j.ped;if(q&&q.q==='ataque'&&s.t-q.t<180&&!s.jug[q.p].fuera)return 2;return s.aliados(this.p).some(j=>j.atq&&s.t-j.atq.t<60&&!s.jug[j.atq.p].fuera)?1:0;};
I.sale=function(rv){const s=this.s,j=this.j;if(!s.libre.eq)return;if(!j.atq||j.atq.p!==rv||s.t-j.atq.t>60)this.dice('sale',{r:rv});j.atq={p:rv,t:s.t};if(j.ped&&j.ped.q==='ataque')j.ped=null;};
I.trato=function(){const s=this.s,j=this.j,p=this.p,q=j.ped;if(!s.libre.eq)return;
 if(q&&!q.vi){q.vi=1;const o={de:q.de,r:q.p??q.r},no=m=>{this.dice(m,o);j.ped=null;};
  if(q.q==='ataque'){const n=this.trop.length;if(this.grupo.length||this.inv&&this.inv.f>1)no('ya');else if(n<8)no('flojo');else this.dice('reune',o);}
  else if(q.q==='ayuda'){const T=this.trop.filter(u=>this.pisa(u.x,u.y)),l=this.pisa(q.x,q.y);if(this.grupo.length&&!this.isla(this.riv()))no('fuera');else if(l?T.length<4:!this.flota.some(u=>u.s.atk))no(l?'flojo':'lejos');else{this.dice('voy',o);this.tAyu=0;this.tGuM=0;}}
  else if(q.q==='dar'){if(!this.ed('mercado').length)no('mercado');else if(j.res[q.r]-(this.guarda&&this.guarda[q.r]||0)<260)no('pobre');else{s.tributo(p,q.de,q.r,j.res[q.r]>900?300:200);j.ped=null;}}
  else if(q.q==='barco'){const b=this.flota.find(u=>u.slot==='tarida'&&u.hp>0&&!(u.guar&&u.guar.length));if(!b||this.inv)no('sinbarco');else{const c=s.jug[q.de].casa;s.cede(b,q.de);s.orden(q.de,[b.id],{t:'mover',x:c.x,y:c.y});this.flota=this.flota.filter(u=>u!==b);this.dice('barco',{de:q.de,x:b.x,y:b.y});j.ped=null;}}
  else j.ped=null;}
 else if(q&&s.t-q.t>(q.q==='ataque'?180:75)){if(q.q==='ataque')this.dice('nada',{de:q.de});j.ped=null;}
 // lo que sobra, para el aliado que anda corto
 if(s.t>=(this.tTra||0)){this.tTra=s.t+40;if(this.ed('mercado').length)for(const a of s.aliados(p))for(const r of D.RES)if(j.res[r]>1500+(this.guarda&&this.guarda[r]||0)&&a.res[r]<220){s.tributo(p,a.i,r,300);return;}}};
// un aliado con enemigos encima: se acude si están en la misma tierra y no es un suicidio
I.socorre=function(T,En){const s=this.s,j=this.j,p=this.p;if(!s.libre.eq||this.grupo.length||this.inv)return false;const q=j.ped&&j.ped.q==='ayuda'?j.ped:null;T=T.filter(u=>this.pisa(u.x,u.y));if(T.length<4)return false;let F=[],de=-1;const ok=En.filter(u=>this.pisa(u.x,u.y));if(ok.length)for(const a of s.aliados(p)){if(q&&a.i!==q.de)continue;const E=s.eds.filter(e=>e.p===a.i&&!e.s.muro),f=ok.filter(u=>E.some(e=>s.distRect(u.x,u.y,e)<9));if(f.length>F.length){F=f;de=a.i;}}
 if(!q&&(F.length<3||this.fuerza(T)<this.fuerza(F)*.45))return false;if(q&&!F.length&&!this.pisa(q.x,q.y))return false;if(s.t>=(this.tAyu||0)){this.tAyu=s.t+4;const c=j.casa,o=F.length?F.sort((a,b)=>H(a.x-c.x,a.y-c.y)-H(b.x-c.x,b.y-c.y))[0]:q,L=T.filter(u=>!u.obj&&!(u.o&&u.o.t==='atacar')&&!(u.o&&u.o.t==='atacarmover'&&H(u.o.x-o.x,u.o.y-o.y)<8)&&!u.s.soloEdi&&H(u.x-o.x,u.y-o.y)>3);if(L.length)s.orden(p,L.map(u=>u.id),{t:'atacarmover',x:o.x,y:o.y});if(!q&&s.t-(j.tAy||-99)>90)this.dice('acude',{de});j.tAy=s.t;}return true;};
// la escuadra guarda también la costa del aliado
I.guardaMar=function(G,suyos){const s=this.s,q=this.j.ped&&this.j.ped.q==='ayuda'?this.j.ped:null;if(!s.libre.eq||!suyos.length&&!q)return false;const A=s.aliados(this.p).map(j=>j.i);if(!A.length)return false;const mar=s.comp(G[0].x,G[0].y),v=suyos.filter(u=>s.comp(u.x,u.y)===mar&&(s.eds.some(e=>A.includes(e.p)&&!e.s.muro&&H(e.cx-u.x,e.cy-u.y)<13)||s.uds.some(w=>w.s.mar&&w.hp>0&&A.includes(w.p)&&H(w.x-u.x,w.y-u.y)<10)))[0];if(!v&&!q||v&&!q&&this.fuerza(G)<this.fuerza(suyos.filter(u=>H(u.x-v.x,u.y-v.y)<14))*.6)return false;
 if(s.t>=(this.tGuM||0)){this.tGuM=s.t+6;const l=v||s.costa(mar,q.x,q.y,0);if(!l)return false;const L=G.filter(u=>!(u.o&&u.o.t==='atacar')&&!u.obj&&H(u.x-l.x,u.y-l.y)>3);if(L.length)s.orden(this.p,L.map(u=>u.id),{t:'atacarmover',x:l.x,y:l.y});}return true;};
})();
