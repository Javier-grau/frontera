// uso: node pruebas/facil.js nivel semilla mapa  -> p0 "principiante": mitad de economía y tropa, sin ataques; p1 aliado; cuenta oleadas y desenlace
const B=(process.env.SRC||__dirname+'/../src')+'/';for(const f of['mates','lore','data','sim','ai','mapas','libre_datos','libre','libre_tierras','libre_mar','libre_ia','libre_alianza','libre_cronica','guardar'])require(B+f+'.js');const RQ=globalThis.RQ;
const [,,niv,sem,mapa]=process.argv;const s=RQ.nuevaLibre({semilla:+sem,yo:0,libre:{mapa,modo:'conquista',villas:1,civ:['almoravides','castilla','taifas','almoravides'],eq:[0,0,1,1],recursos:'normal'}});
const I=[0,1,2,3].map(p=>new RQ.IALibre(s,p,niv));
/* p0 imita la partida real: unos 13.700 recursos y 24-35 soldados a los 32 min, pocas mejoras */
I[0].n={mult:.62,reli:0,ald:[15,20,25,27],cada:2.5,desde:1100,pausa:240,ola:.6,tec:1,tropa:30,sube:[15,20,26]};s.jug[0].mult=.62;
let hist=[],ata=null,ep=[{},{},{},{}],casa=s.jug[0].casa,ola=[],ult=-99;
while(!s.fin&&s.t<3000){for(const i of I)i.paso();s.paso();s.ev.length=0;for(const j of s.jug)ep[j.i][j.epoca]??=+(s.t/60).toFixed(0);
 if(s.tick%100===0){let c=0,ce=0;for(const u of s.uds)if(u.p>1&&u.s.atk&&u.slot!=='aldeano'){const d=Math.min(Math.hypot(u.x-casa.x,u.y-casa.y),Math.hypot(u.x-s.jug[1].casa.x,u.y-s.jug[1].casa.y));if(d<26)c++;}if(c>=5){if(s.t-ult>60)ola.push([+(s.t/60).toFixed(1),c]);else ola[ola.length-1][1]=Math.max(ola[ola.length-1][1],c);ult=s.t;}}
 if(!s._f&&s.t>=1920){s._f=1;hist=s.jug.map(j=>[Math.round(j.est.recolectado),s.uds.filter(u=>u.p===j.i&&u.slot==='aldeano').length,j.tec.size,j.est.creadas]);}}
console.log(niv,sem,mapa,s.fin?'gana '+s.fin.p+' '+s.fin.m:'sin fin',(s.t/60).toFixed(0)+"'",'| min32 rec/ald/mej/cre',JSON.stringify(hist),'| épocas',ep.slice(1).map(e=>[e[2],e[3],e[4]].join('-')).join(' '),'| olas',ola.slice(0,7).map(o=>o.join("'x")).join(' '));
