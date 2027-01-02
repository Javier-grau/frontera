/* Opiniones y contador anónimo de partidas. Solo en la web; en el archivo suelto no hace nada. Nunca toca la simulación */
(function(){const RQ=globalThis.RQ,web=typeof location!=='undefined'&&/^https?:$/.test(location.protocol);
const mio=()=>{try{return localStorage.getItem('frontera.mio')==='1';}catch(e){return false;}},calla=()=>!web||mio()||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
const nuevo=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(n=>(n%36).toString(36)).join('');
const manda=o=>{try{const t=JSON.stringify(o);if(!(navigator.sendBeacon&&navigator.sendBeacon('/api/partida',t)))fetch('/api/partida',{method:'POST',body:t,keepalive:true}).catch(()=>{});}catch(e){}};
let id=null,ult='';
RQ.BUZON={web,
 empieza(o){id=null;ult=[o.modo,o.sitio,o.bando,o.nivel].join(' ');if(calla())return;id=nuevo();manda({k:'empieza',id,v:RQ.VERSION,...o});},
 /* al acabar, al salir o al cerrar la pestaña. Si se cierra y se sigue luego, cuenta como otra, marcada como continuada */
 acaba(fin,dur,motivo){if(!id)return;manda({k:'acaba',id,fin,dur,motivo:motivo||''});if(fin!=='deja')id=null;},
 suelta(){id=null;},
 async opina(texto,extra){const r=await fetch('/api/opinion',{method:'POST',body:JSON.stringify({texto,ctx:[ult||'menu',extra||'',innerWidth+'x'+innerHeight,/Firefox/.test(navigator.userAgent)?'Firefox':/Edg/.test(navigator.userAgent)?'Edge':/Chrome/.test(navigator.userAgent)?'Chrome':/Safari/.test(navigator.userAgent)?'Safari':'otro',RQ.VERSION].filter(Boolean).join(' · ')})}),o=await r.json().catch(()=>({error:'El servidor no responde.'}));if(!o.ok)throw Error(o.error||'No se ha podido enviar.');}};
})();
