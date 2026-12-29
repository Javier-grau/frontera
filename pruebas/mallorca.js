// node pruebas/mallorca.js yo nivel modo(ia|pasivo) n det ; EL='{"dlg":opción}' ; PL=x,y playa
for(const f of ['mates','lore','data','sim','v2','ai','campana','sagrajas','cuenca','alarcos','navas','mallorca','guardar'])require('../src/'+f+'.js');
const [,,yo='0',niv='normal',modo='ia',n='4',det]=process.argv,Y=+yo,RQ=globalThis.RQ,E=RQ.ESC.mallorca,EL=JSON.parse(process.env.EL||'{}'),PL=(process.env.PL||'18,65').split(',').map(Number);
if(process.env.MAPA){const s=new RQ.Sim({semilla:1,esc:'mallorca',yo:Y}),N=s.N,ch=['.',',','_','=','~','v','#'];for(let y=0;y<N;y++){let l='';for(let x=0;x<N;x++){const o=s.ents.get(s.ocup[y*N+x]);l+=o?(o.k==='n'?({encina:'t',pino:'t',oro:'O',piedra:'P',olivo:'o',oveja:'s',risco:'^'})[o.tipo]:o.k==='v'?'V':({alcazar:'A',casa:'c',muralla:'m',puerta:'G',torre:'T'})[o.slot]||'B'):ch[s.ter[y*N+x]];}console.log(l);}}
const cal=RQ.V2.cal,Q={},tr=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&!u.s.mar);
for(let k=1;k<=+n;k++){const s=new RQ.Sim({semilla:k*13,esc:'mallorca',yo:Y}),riv=E.rival(s,Y,niv);let bot=null;const dl=[];
 while(!s.fin&&s.t<3400){const e=s.esc;riv.paso();
  if(modo!=='pasivo'){
   if(Y===0){if(s.tick===200)s.orden(0,s.uds.filter(u=>u.s.mar).map(u=>u.id),{t:'mover',x:PL[0],y:PL[1]});
    if(e.tDes&&!e.real&&s.tick%60===0){const L=tr(s,0).filter(u=>u.id!==e.h0&&!u.o),ob=!e.portopi?PL:!e.pFin?[33,51]:cal(s)-e.pFin<34?[42,24]:[57,12];if(L.length&&cal(s)-e.tDes>25)s.orden(0,L.filter(u=>Math.hypot(u.x-ob[0],u.y-ob[1])>4).map(u=>u.id),{t:'atacarmover',x:ob[0],y:ob[1]});const h=s.ents.get(e.h0);if(h&&e.pFin&&!h.o)s.orden(0,[h.id],{t:'mover',x:57,y:9});}
    if(e.real){if(!bot){bot=new RQ.IA(s,0,'normal');s.jug[0].mult=1;}bot.paso();if(s.tick%60===0){const h=s.ents.get(e.h0);if(h)s.orden(0,[h.id],{t:'mover',x:57,y:8});if(cal(s)-e.real>320){const L=tr(s,0).filter(u=>u.id!==e.h0),a=s.eds.find(b=>b.p===1&&b.slot==='alcazar');if(L.length>=24&&a)s.orden(0,L.filter(u=>!u.o&&!u.obj).map(u=>u.id),{t:'atacarmover',x:58,y:32});}}}}
   else{if(!bot){bot=new RQ.IA(s,1,'normal');s.jug[1].mult=1;bot.guerra=()=>{};}bot.paso();
    if(s.tick%60===0){const h=s.ents.get(e.h1);if(h&&!e.huida)s.orden(1,[h.id],{t:'mover',x:60,y:37.6});const L=tr(s,1).filter(u=>u.id!==e.h1&&!u.o),en=tr(s,0);if(e.huida)s.orden(1,tr(s,1).filter(u=>u.id!==e.h1).map(u=>u.id),{t:'mover',x:11,y:31});else{const v=en.filter(u=>Math.hypot(u.x-58,u.y-31)<13);const o=v[0]?{x:v[0].x,y:v[0].y}:e.tDes&&!e.real&&!e.elec.playa!=='muros'&&!process.env.MUROS?{x:36,y:47}:{x:57,y:28};s.orden(1,L.filter(u=>Math.hypot(u.x-o.x,u.y-o.y)>4).map(u=>u.id),{t:'atacarmover',...o});}}}
  }
  s.paso();if(e.dlg){const d=e.dlg;let i=EL[d]||0;if(process.env.AZAR&&EL[d]===undefined)i=(k*7+d.length*3+d.charCodeAt(0))%3;if(!E.resuelve(s,d,i))for(let i=0;i<3;i++)if(E.resuelve(s,d,i))break;dl.push(d+(s.t/60).toFixed(1));}s.ev.length=0;
  if(det&&s.tick%(20*+det)===0)console.log((s.t/60).toFixed(1),'tes',e.teson|0,'viv',e.viveres|0,'ani',e.animo|0,'conc',e.conc|0,'real',(e.real||0)|0,'pF',(e.pFin||0)|0,'tr',tr(s,0).length,tr(s,1).length,'vil',s.villas.map(v=>v.p)+'','res',Object.values(s.jug[Y].res).map(v=>v|0)+'');}
 const f=s.fin||{p:-1,m:'?'},e=s.esc;Q[f.m]=(Q[f.m]||0)+1;console.log(k,(s.t/60).toFixed(1),f.p,f.m,'des',(e.tDes||0)|0,'portopi',(e.pFin||0)|0,'real',(e.real||0)|0,'tes',e.teson|0,'viv',e.viveres|0,'ani',e.animo|0,'mont',(e.xhg?'x':'v')+(e.xhr?'x':'v'),'bajas',s.jug.map(j=>j.est.perdidas)+'',det?dl.join(' '):'');}
console.log(yo,niv,modo,JSON.stringify(EL),JSON.stringify(Q));
