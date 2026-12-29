// node pruebas/puig.js yo nivel modo(ia|pasivo) n det ; EL='{"dlg":opción}' ; MAPA=1
for(const f of ['mates','lore','data','sim','v2','ai','campana','sagrajas','cuenca','alarcos','navas','mallorca','borriana','puig','guardar'])require('../src/'+f+'.js');
const [,,yo='0',niv='normal',modo='ia',n='4',det]=process.argv,Y=+yo,RQ=globalThis.RQ,E=RQ.ESC.puig,EL=JSON.parse(process.env.EL||'{}'),D=(a,b,c,d)=>Math.hypot(a-c,b-d);
if(process.env.MAPA){const s=new RQ.Sim({semilla:1,esc:'puig',yo:Y}),N=s.N,ch=['.',',','_','=','~','v','#'];for(let y=0;y<N;y++){let l='';for(let x=0;x<N;x++){const o=s.ents.get(s.ocup[y*N+x]);l+=o?(o.k==='v'?'V':o.k==='n'?(o.tipo==='risco'?'^':o.r==='madera'?'t':'o'):o.slot==='muralla'?(o.obra<1?'m':'M'):o.slot==='torre'?'T':o.slot==='puerta'?'P':'E'):ch[s.ter[y*N+x]];}console.log(l);}process.exit();}
const cal=RQ.V2.cal,Q={},tr=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&!u.s.mar);
for(let k=1;k<=+n;k++){const s=new RQ.Sim({semilla:k*13,esc:'puig',yo:Y}),riv=E.rival(s,Y,niv);let bot=null;const dl=[];
 while(!s.fin&&s.t<3400){const e=s.esc;riv.paso();
  if(modo!=='pasivo'&&!e.vence){if(!bot){bot=new RQ.IA(s,Y,'normal');s.jug[Y].mult=1;bot.guerra=()=>{};bot.tropa=()=>{};}bot.paso();
   if(s.tick%40===0){const T=tr(s,Y),h=s.ents.get(e['h'+Y]);
    if(Y===0){const eng=T.filter(u=>u.eng||u.id===e.hg),G=T.filter(u=>!eng.includes(u)&&u.id!==e.h0),d=e.batalla?cal(s)-e.batalla:-1;const al=s.uds.filter(u=>u.p===0&&u.slot==='aldeano');
      if(cal(s)<290){const ci=s.eds.filter(b=>b.p===0&&b.obra<1);al.slice(0,5).forEach((u,i)=>{if(ci[i]&&(!u.o||u.o.t!=='construir'))s.orden(0,[u.id],{t:'construir',id:ci[i%ci.length].id});});}
      if(d<0)s.orden(0,G.filter(u=>!u.o&&D(u.x,u.y,42,43)>6).map(u=>u.id),{t:'atacarmover',x:42,y:43});
      else{for(const u of G)if(!u.o){const v=s.busca(u,10);if(v)s.orden(0,[u.id],{t:'atacar',id:v.id});else if(e.linea<40){const o=tr(s,1)[0];if(o)s.orden(0,[u.id],{t:'atacarmover',x:o.x,y:o.y});}else if(D(u.x,u.y,42,43)>5)s.orden(0,[u.id],{t:'atacarmover',x:42,y:43});}
       if(d>(+process.env.SAL||90)&&e.elec.trompetas0==='esconder')for(const u of eng)if(!u.o)s.orden(0,[u.id],{t:'atacarmover',x:44,y:49});}
      if(h&&!h.o&&D(h.x,h.y,37,34)>3)s.orden(0,[h.id],{t:'mover',x:37,y:34});}
    else{const d=e.batalla?cal(s)-e.batalla:-1,G=T.filter(u=>u.id!==e.h1&&!u.huye);if(h&&!h.o&&D(h.x,h.y,63,62)>3)s.orden(1,[h.id],{t:'mover',x:63,y:62});
      if(d<0)s.orden(1,G.filter(u=>!u.o&&D(u.x,u.y,56,57)>8).map(u=>u.id),{t:'mover',x:56,y:57});
      else for(const u of G)if(!u.o){if(u.res&&d<150&&!e.golpe)continue;const v=s.busca(u,11);if(v)s.orden(1,[u.id],{t:'atacar',id:v.id});else s.orden(1,[u.id],{t:'atacarmover',x:d<70?50:43,y:d<70?51:44});}}}}
  s.paso();if(e.dlg){const d=e.dlg;let i=EL[d]===undefined?0:EL[d];if(process.env.AZAR&&EL[d]===undefined)i=(k*7+d.length*3+d.charCodeAt(0))%3;if(!E.resuelve(s,d,i))for(let i=0;i<4;i++)if(E.resuelve(s,d,i))break;dl.push(d+(s.t/60).toFixed(1));}s.ev.length=0;
  if(det&&s.tick%(20*+det)===0)console.log((s.t/60).toFixed(1),'hue',e.hueste|0,'lin',e.linea|0,'conc',e.conc|0,'tr',tr(s,0).length,tr(s,1).length,'bat',(e.batalla||0)|0,'golpe',e.golpe?(e.golpe|0)+'/'+e.fGolpe:'','des',e.descubierto||0);}
 const f=s.fin||{p:-1,m:'?'},e=s.esc;Q[f.m]=(Q[f.m]||0)+1;console.log(k,(s.t/60).toFixed(1),f.p,f.m,'hue',e.hueste|0,'lin',e.linea|0,'golpe',e.golpe?((e.golpe-e.batalla)|0)+'/'+e.fGolpe:'-','hue0',e.hue0,'tr',tr(s,0).length+'/'+tr(s,1).length,'baj',s.jug.map(j=>j.est.perdidas)+'',det?dl.join(' '):'');}
console.log(yo,niv,modo,JSON.stringify(EL),JSON.stringify(Q));
