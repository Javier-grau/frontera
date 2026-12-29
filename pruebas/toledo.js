// node pruebas/toledo.js yo nivel modo(ia|pasivo) n det
for(const f of ['mates','lore','data','sim','v2','ai','campana','guardar'])require('../src/'+f+'.js');
const [,,yo='0',niv='normal',modo='ia',n='4',det]=process.argv,E=RQ.ESC.toledo,EL=JSON.parse(process.env.EL||'{}');
const cal=RQ.V2.cal,Q={};for(let k=1;k<=+n;k++){const s=new RQ.Sim({semilla:k*9,esc:'toledo',yo:+yo}),riv=E.rival(s,+yo,niv),bot=modo==='pasivo'?{paso(){}}:+yo?new RQ.IACerco(s,1,'normal'):new RQ.IA(s,0,'normal');const dl=[];
 while(!s.fin&&s.t<3400){riv.paso();bot.paso();s.paso();if(s.esc.dlg){const d=s.esc.dlg;let i=EL[d]||0;if(process.env.AZAR&&EL[d]===undefined)i=(k*7+d.length*3+d.charCodeAt(0))%3;if(process.env.AZAR&&EL[d]===undefined)i=(k*7+d.length*3+d.charCodeAt(0))%3;if(!E.resuelve(s,d,i))for(let i=0;i<3;i++)if(E.resuelve(s,d,i))break;dl.push(d+(s.t/60).toFixed(1));}s.ev.length=0;
  if(det&&s.tick%(20*+det)===0)console.log((s.t/60).toFixed(1),'viv',s.esc.viveres|0,'ani',s.esc.animo|0,'tes',s.esc.teson|0,'tr',[0,1].map(p=>s.uds.filter(u=>u.p===p&&u.slot!=='aldeano').length)+'','vil',s.villas.map(v=>v.p)+'','rec',s.esc.recuas,s.esc.cortadas);}
 const f=s.fin||{p:-1,m:'?'};Q[f.m]=(Q[f.m]||0)+1;console.log(k,(s.t/60).toFixed(1),f.p,f.m,'viv',s.esc.viveres|0,'ani',s.esc.animo|0,'tes',s.esc.teson|0,'bajas',s.jug.map(j=>j.est.perdidas)+'',det?dl.join(' '):'');}
console.log(yo,niv,modo,JSON.stringify(Q));
