(function(){
/* PARTIDA EN RED. Cada ordenador calcula la partida entera; por la red solo van las órdenes, agrupadas en turnos de 4 pasos.
   La interfaz sigue llamando a sim.orden(), sim.producir()…: aquí se interceptan, se mandan al servidor y se cumplen cuando vuelven con su turno. */
const RQ=globalThis.RQ,D=RQ.DATA,X=RQ.LIBRE,P=RQ.Libre.prototype,PASOS=4;
/* ---------- órdenes que la interfaz hacía tocando la partida a mano ---------- */
P.reune=function(p,id,r){const e=this.ents.get(id);if(e&&e.k==='e'&&e.p===p&&r&&isFinite(r.x)&&isFinite(r.y))e.reu={x:+r.x,y:+r.y,id:r.id|0,r:r.r||null};};
P.formar=function(p,ids,v){for(const i of ids){const u=this.ents.get(i);if(u&&u.k==='u'&&u.p===p){if(v)u.form=v;else delete u.form;}}};
P.desaloja=function(p,id){const e=this.ents.get(id);if(e&&e.k==='e'&&e.p===p&&e.guar&&e.guar.length)this.saca(e,true);};
P.muro=function(p,L,al,enc){const nu=[];let f=false;for(const[x,y]of L.slice(0,200)){if(!this.cabe(p,'muralla',x,y))continue;const r=this.construir(p,'muralla',x,y,null);if(r.error){f=true;break;}nu.push(r.e);}if(nu.length)al.forEach((u,i)=>this.orden(p,[u],{t:'construir',id:nu[(i*nu.length/al.length)|0].id},enc));return f?{error:'No hay piedra para toda la muralla.'}:{};};
const OR={orden:4,producir:3,investigar:3,construir:6,comerciar:3,tributo:3,pide:3,decidir:3,anexionar:2,actitud:3,parar:2,cancelar:3,demoler:2,campana:1,reune:3,formar:3,desaloja:2,muro:4};
const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
const huella=s=>{let a=2166136261;const m=v=>{f64[0]=v;a=Math.imul(a^u32[0],16777619);a=Math.imul(a^u32[1],16777619);};m(s.t);m(s.rng.estado());for(const u of s.uds){m(u.id);m(u.x);m(u.y);m(u.hp);}for(const e of s.eds){m(e.id);m(e.hp);}for(const j of s.jug)for(const r of D.RES)m(j.res[r]);return(a>>>0).toString(16);};
const ficha=()=>{let t;try{t=sessionStorage.getItem('frontera.ficha');if(!t){t=[...crypto.getRandomValues(new Uint8Array(16))].map(n=>n.toString(16).padStart(2,'0')).join('');sessionStorage.setItem('frontera.ficha',t);}}catch(e){t=RQ.RED._t=RQ.RED._t||String(Math.random()).slice(2);}return t;};
const RED=RQ.RED={activa:false,sala:null,ws:null,estado:null,sitio:0,J:[],oye:()=>{},huella,
 disponible(){return typeof location!=='undefined'&&/^https?:$/.test(location.protocol)?fetch('/api/estado').then(r=>r.json()).then(o=>o.juego==='frontera').catch(()=>false):Promise.resolve(false);},
 async crea(yo,conf){const r=await(await fetch('/api/sala',{method:'POST'})).json();this.conecta(r.sala,yo,conf);},
 conecta(sala,yo,conf){this.sala=sala;this.yo=yo;this.quiere=true;this.abre(conf);},
 abre(conf){clearTimeout(this.tr);const ws=this.ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/api/sala/'+this.sala+(conf?'?crear=1':''));let vivo=false;
  ws.onopen=()=>{vivo=true;this.di({t:'hola',token:ficha(),nombre:this.yo.nombre,civ:this.yo.civ,v:RQ.VERSION||'',conf,desde:this.activa?this.rec:undefined});};
  ws.onmessage=e=>{if(this.ws===ws)this.llega(JSON.parse(e.data));};
  ws.onclose=()=>{if(this.ws!==ws)return;this.ws=null;if(!this.quiere)return;if(this.activa){this.oye('corte');this.tr=setTimeout(()=>this.abre(),1500);}else{this.quiere=false;this.oye('cerrada',vivo?'Se ha cortado la conexión con la sala.':'No se ha podido conectar con la sala.');}};},
 di(o){if(this.ws&&this.ws.readyState===1)this.ws.send(JSON.stringify(o));},
 deja(){this.quiere=false;clearTimeout(this.tr);this.di({t:'adios'});this.ws=null;this.activa=false;this.sala=null;this.estado=null;},
 llega(m){switch(m.t){
  case'dentro':this.oye('dentro');break;
  case'no':this.quiere=false;this.oye('cerrada',m.m);break;
  case'sala':this.estado=m;this.oye('sala',m);break;
  case'empieza':this.sitio=m.sitio;this.J=m.J;if(m.sigue&&this.activa)break;this.activa=true;this.buf=new Map();this.rec=0;this.n=0;this.q=0;this.ultimo=0;this.sale=[];this.pausa=false;this.fin=false;this.ac=0;this.oye('empieza',m.op);break;
  case'diario':for(const[n,c]of m.L)this.buf.set(n,c);this.rec=Math.max(this.rec,m.n);this.pausa=m.pausa;this.oye('pausa');break;
  case'T':if(m.c)this.buf.set(m.n,m.c);this.rec=m.n;if(typeof document!=='undefined'&&document.hidden)this.avanza(.2,this.sim,60);break;
  case'pausa':this.pausa=m.v;this.oye('pausa',m);break;
  case'espera':this.oye('espera',m.L);break;case'aviso':this.oye('aviso',m);break;case'desvio':this.oye('desvio',m);break;}},
 /* ---------- engancharse a una partida ---------- */
 prepara(s,ias){this.sim=s;this.ias=ias;this.dentro=false;for(const k in OR){const f=P[k];s[k]=(...a)=>this.dentro?f.apply(s,a):this.manda(s,k,a);}},
 manda(s,k,a){if(s.fin||s.jug[this.sitio].fuera)return{};a=a.slice(0,OR[k]);
  if(k==='construir'){const p=this.sitio;if(!s.cabe(p,a[1],a[2],a[3]))return{error:'Ahí no cabe'};if(!s.puede(s.jug[p],s.edi(p,a[1]).coste))return{error:'Faltan recursos'};}
  this.sale.push([k,a]);if(!this.ts)this.ts=setTimeout(()=>{this.ts=0;const c=this.sale;this.sale=[];if(c.length)this.di({t:'o',c});},25);return k==='campana'?!s.jug[this.sitio].campana:k==='construir'?{e:null}:{};},
 cumple(s,[p,k,a]){if(k==='_ia'){if(!this.ias.L.some(q=>q.p===p)){const j=s.jug[p],m=j.mult;this.ias.L.push(new RQ.IALibre(s,p,'normal'));j.mult=m;j.ia=1;}return;}if(k==='_vuelve'){this.ias.L=this.ias.L.filter(q=>q.p!==p);s.jug[p].ia=0;return;}
  if(!OR[k]||!Object.prototype.hasOwnProperty.call(OR,k)||!s.jug[p]||s.jug[p].fuera)return;a=a.slice(0,OR[k]).map(x=>x===null?undefined:x);a[0]=p;
  try{if(k==='pide'){const q=s.jug[a[1]];if(q&&s.op.humanos.includes(a[1])&&!q.ia){if(s.amigo(p,a[1]))s.ev.push({t:'peticion',p:a[1],de:p,o:a[2]});return;}}const r=s[k](...a);if(r&&r.error)s.ev.push({t:'aviso',p,m:r.error});}catch(e){console.warn('orden',k,e.message);}},
 /* un paso de la partida; true si se ha podido dar */
 paso(s){if(this.q===0){if(this.n>=this.rec)return false;this.n++;const c=this.buf.get(this.n);this.dentro=true;if(c){this.buf.delete(this.n);for(const o of c)this.cumple(s,o);}this.q=PASOS;}
  this.dentro=true;try{this.ias.paso();s.paso();}finally{this.dentro=false;}if(--this.q===0&&this.n%5===0)this.di(this.n%25===0?{t:'k',n:this.n,h:huella(s)}:{t:'k',n:this.n});if(s.fin&&!this.fin){this.fin=true;this.di({t:'fin'});}return true;},
 atraso(){return this.activa?this.rec-this.n:0;},
 avanza(dt,s,ms=14,antes){if(!s||s.fin||!this.activa)return;const at=this.rec-this.n;this.ac=Math.min(this.ac+dt*(at>2?1+(at-2)*.35:at<1?.92:1),at>12?1e3:.5);if(at>12)this.ac=at*PASOS/D.TPS;const t0=performance.now();while(this.ac>=1/D.TPS){if(antes)antes();if(!this.paso(s)){this.ac=0;break;}this.ac-=1/D.TPS;if(s.fin||performance.now()-t0>(at>12?40:ms))break;}},
};
})();
