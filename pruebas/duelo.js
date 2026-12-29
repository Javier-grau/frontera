for(const f of ['mates','lore','data','sim','ai'])require('../src/'+f+'.js');
const D=RQ.DATA;if(process.env.IGUAL){for(const k in D.UNI)D.UNI[k].andalus=D.UNI[k].castilla;D.BONUS.andalus=D.BONUS.castilla;}
if(process.env.P)eval(process.env.P);const [,,n='4',a='normal',b='normal',det]=process.argv;
const W={castilla:0,andalus:0,nadie:0};
const ini=+(process.env.INI||1);for(let k=ini;k<ini+ +n;k++){const s=new RQ.Sim({semilla:k*17});const A=[new RQ.IA(s,0,a),new RQ.IA(s,1,b)];const t0=Date.now();const ep=[[],[]];let ev={};let mx=0;
 while(!s.fin&&s.t<60*50){const q=performance.now();A[0].paso();A[1].paso();s.paso();mx=Math.max(mx,performance.now()-q);for(const e of s.ev){if(e.t==='epoca')ep[e.p].push((s.t/60).toFixed(1));if(e.t==='decision'){const kk=e.que+e.p;ev[kk]=(ev[kk]||0)+1;}else if(['repoblada','rebelion','anexion'].includes(e.t))ev[e.t]=(ev[e.t]||0)+1;}s.ev.length=0;
  if(det&&s.tick%(20*60*2)===0)console.log((s.t/60)+'m',s.jug.map(j=>`${j.bando[0]} ep${j.epoca} pob${j.pob}/${j.pobMax} ald${s.uds.filter(u=>u.p===j.i&&u.slot==='aldeano').length} ocio${s.uds.filter(u=>u.p===j.i&&u.slot==='aldeano'&&!u.o).length} A${j.res.alimento|0} M${j.res.madera|0} P${j.res.piedra|0} O${j.res.oro|0} v${j.puntos} pal${j.palabra|0} ${s.eds.filter(e=>e.p===j.i).map(e=>e.slot.slice(0,3)).join('')}`).join('\n    '));}
 W[s.fin?D.BANDOS[s.fin.p]:'nadie']++;
 console.log(k,'fin',JSON.stringify(s.fin&&{...s.fin,t:(s.t/60).toFixed(1)}),'epocas',ep.join(' | '),JSON.stringify(ev),'bajas',s.jug.map(j=>j.est.bajas)+'',`${Date.now()-t0}ms maxpaso ${mx.toFixed(0)}ms`);}
console.log(W);
