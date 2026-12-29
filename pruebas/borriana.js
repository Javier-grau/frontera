// node pruebas/borriana.js yo nivel modo(ia|pasivo) n det ; EL='{"dlg":opción}' ; MAPA=1
for(const f of ['mates','lore','data','sim','v2','ai','campana','sagrajas','cuenca','alarcos','navas','mallorca','borriana','guardar'])require('../src/'+f+'.js');
const [,,yo='0',niv='normal',modo='ia',n='4',det]=process.argv,Y=+yo,RQ=globalThis.RQ,E=RQ.ESC.borriana,EL=JSON.parse(process.env.EL||'{}');
if(process.env.MAPA){const s=new RQ.Sim({semilla:1,esc:'borriana',yo:Y}),N=s.N,ch=['.',',','_','=','~','v','#'];for(let y=0;y<N;y++){let l='';for(let x=0;x<N;x++){const o=s.ents.get(s.ocup[y*N+x]);l+=o?(o.k==='v'?'V':o.k==='n'?(o.r==='madera'?'t':'o'):o.slot==='muralla'?'M':o.slot==='torre'?'T':o.slot==='puerta'?'P':'E'):ch[s.ter[y*N+x]];}console.log(l);}process.exit();}
const cal=RQ.V2.cal,Q={},tr=(s,p)=>s.uds.filter(u=>u.p===p&&u.hp>0&&u.slot!=='aldeano'&&!u.s.mar),D=(a,b,c,d)=>Math.hypot(a-c,b-d),C={x:44.5,y:42.5};
for(let k=1;k<=+n;k++){const s=new RQ.Sim({semilla:k*13,esc:'borriana',yo:Y}),riv=E.rival(s,Y,niv);let bot=null;const dl=[];
 while(!s.fin&&s.t<3400){const e=s.esc;riv.paso();
  if(modo!=='pasivo'&&e.toma===undefined){
   if(!bot)bot=Y?Object.assign(new RQ.IA(s,Y,'normal'),{guerra(){}}):{paso(){if(s.tick%40)return;const j=s.jug[0],V=s.uds.filter(u=>u.p===0&&u.slot==='aldeano'&&u.hp>0);
     V.forEach((u,i)=>{if(u.o)return;const r=['alimento','madera','alimento','madera','oro'][i%5],n=s.nodos.filter(n=>n.q>0&&n.r===r).sort((a,b)=>D(a.x,a.y,59,26)-D(b.x,b.y,59,26))[i%3];if(n)s.orden(0,[u.id],{t:'recolectar',id:n.id});});
     const pr=(q,k)=>{const b=s.eds.find(e=>e.p===0&&e.slot===q);if(b&&b.cola.length<1)s.producir(0,b.id,k);};if(V.length<14&&j.res.alimento>140)pr('alcazar','aldeano');if(j.res.alimento>190&&j.res.madera>150)pr('cuartel',s.tick%80?'lancero':'tirador');if(j.res.alimento>260&&j.res.oro>300)pr('caballeriza','pesada');}};
   s.jug[Y].mult=1;
   if(Y===0&&!e.plazo){ // jugador medio: zarzos, castillo por el paso, máquinas al muro
    if(s.tick%40===0){const V=[14.5,-18.5],L=Math.hypot(...V),en=(r,l=0)=>({x:C.x+V[0]/L*r-V[1]/L*l,y:C.y+V[1]/L*r+V[0]/L*l}),h=s.ents.get(e.h0),b=s.uds.find(u=>u.slot==='bastida'),T=tr(s,0).filter(u=>u.id!==e.h0&&u.slot!=='bastida');
     if(h&&!h.o&&D(h.x,h.y,59,27)>4)s.orden(0,[h.id],{t:'mover',x:59,y:27});
     const Z=s.eds.filter(z=>z.slot==='zarzo');if(cal(s)>50&&cal(s)%24<2&&s.jug[0].res.madera>80&&Z.length<7){const p=[[17.5,-2],[17.5,2],[15.3,0],[15.3,-2.5],[15.3,2.5]].map(a=>en(...a)).find(p=>!Z.some(z=>D(z.cx,z.cy,p.x,p.y)<1.9)),al=s.uds.filter(u=>u.p===0&&u.slot==='aldeano').slice(0,3).map(u=>u.id);if(p)for(const[a,c]of[[0,0],[1,0],[0,-1],[1,-1]])if(!s.construir(0,'zarzo',(p.x|0)+a,(p.y|0)+c,al).error)break;}
     const m=T.filter(u=>u.slot==='asedio'),g=T.filter(u=>u.slot!=='asedio'&&!(u.o&&u.o.t==='proteger')),mu=s.eds.filter(q=>q.p===1&&q.hp>0&&(q.s.muro||q.slot==='torre')).sort((a,c)=>D(a.cx,a.cy,en(10).x,en(10).y)-D(c.cx,c.cy,en(10).x,en(10).y))[0];
     for(const u of m)if(!u.o&&cal(s)>70&&mu)s.orden(0,[u.id],{t:'atacar',id:D(mu.cx,mu.cy,en(10).x,en(10).y)<4?mu.id:s.eds.find(q=>q.slot==='alcazar'&&q.p===1).id});
     if(b){if(g.filter(u=>D(u.x,u.y,b.x,b.y)<3).length<7&&!e.arrimo){const v=g.sort((a,c)=>D(a.x,a.y,b.x,b.y)-D(c.x,c.y,b.x,b.y)).slice(0,8);s.orden(0,v.map(u=>u.id),{t:'proteger',id:b.id});}if(!b.o&&!e.arrimo){const p=e.paso?en(11):en(17.5);if(D(b.x,b.y,p.x,p.y)>1.2)s.orden(0,[b.id],{t:'mover',x:p.x,y:p.y});}}
     const q=en(18.5),li=g.filter(u=>!u.o);if(e.brecha&&e.paso&&g.length>16){if(li.length)s.orden(0,li.map(u=>u.id),{t:'atacarmover',x:47,y:41});}else if(cal(s)>45){const v=li.filter(u=>D(u.x,u.y,q.x,q.y)>4);if(v.length)s.orden(0,v.map(u=>u.id),{t:'atacarmover',x:q.x,y:q.y});}}}
   else if(Y===1&&s.tick%60===0){const b=s.uds.find(u=>u.slot==='bastida'),h=s.ents.get(e.h1);if(h&&!h.o&&D(h.x,h.y,46,45)>3)s.orden(1,[h.id],{t:'mover',x:46,y:45});const cer=o=>D(o.cx||o.x,o.cy||o.y,C.x,C.y)<16.3,o=b&&cer(b)?b:s.eds.filter(z=>z.slot==='zarzo'&&cer(z))[0],T=tr(s,1).filter(u=>u.id!==e.h1);
     for(const u of T)if(u.slot==='asedio'&&!u.o&&o)s.orden(1,[u.id],s.distRect(u.x,u.y,o)>7.5?{t:'mover',x:C.x+((o.cx||o.x)-C.x)*.5,y:C.y+((o.cy||o.y)-C.y)*.5}:{t:'atacar',id:o.id});
     const f=T.filter(u=>u.slot!=='asedio'&&!u.o&&D(u.x,u.y,C.x,C.y)>9);if(f.length)s.orden(1,f.map(u=>u.id),{t:'mover',x:46,y:41});const i=tr(s,0).find(u=>D(u.x,u.y,C.x,C.y)<10);if(i)s.orden(1,T.filter(u=>!u.obj&&u.slot!=='asedio').map(u=>u.id),{t:'atacarmover',x:i.x,y:i.y});}
   bot.paso();}
  s.paso();if(e.dlg){const d=e.dlg;let i=EL[d];if(i===undefined)i=d==='pacto1'?(cal(s)>=560&&tr(s,1).length>=18?2:3):0;if(process.env.AZAR&&EL[d]===undefined)i=(k*7+d.length*3+d.charCodeAt(0))%3;if(!E.resuelve(s,d,i))for(let i=0;i<4;i++)if(E.resuelve(s,d,i))break;dl.push(d+(s.t/60).toFixed(1));}s.ev.length=0;
  if(det&&s.tick%(20*+det)===0){const b=s.uds.find(u=>u.slot==='bastida');console.log((s.t/60).toFixed(1),'tes',e.teson|0,'viv',e.viveres|0,'ani',e.animo|0,'tr',tr(s,0).length,tr(s,1).length,'z',s.eds.filter(z=>z.slot==='zarzo').length,'ceg',e.cegado,'paso',(e.paso||0)|0,'cast',b?b.hp|0+'@'+D(b.x,b.y,C.x,C.y).toFixed(1):'-','bre',(e.brecha||0)|0,'al',s.jug[0].res.alimento|0,s.jug[0].res.madera|0,'oro',s.jug[Y].res.oro|0);}
 }
 const f=s.fin||{p:-1,m:'?'},e=s.esc;Q[f.m]=(Q[f.m]||0)+1;console.log(k,(s.t/60).toFixed(1),f.p,f.m,'tes',e.teson|0,'viv',e.viveres|0,'ani',e.animo|0,'ceg',e.cegado,'paso',(e.paso||0)|0,'bre',(e.brecha||0)|0,'cast',(e.tMontado||0)|0,e.xCas?'x':'',(e.arrimo||0)|0,'q',tr(s,0).length+'/'+tr(s,1).length,'baj',s.jug.map(j=>j.est.perdidas)+'',det?dl.join(' '):'');}
console.log(yo,niv,modo,JSON.stringify(EL),JSON.stringify(Q));
