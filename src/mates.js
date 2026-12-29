(function(){
/* Matemáticas propias para la simulación. Seno, arco tangente, distancia o potencia no dan el mismo último decimal en Safari,
   Chrome y Firefox, y en una partida en red basta eso para que cada uno acabe viendo una guerra distinta.
   Aquí solo se usan + - * / y raíz cuadrada, que la norma obliga a calcular igual en todas partes. Fórmulas de fdlibm (Sun, 1993). */
const M=globalThis.Math,RQ=globalThis.RQ=globalThis.RQ||{};
const P1=1.57079632673412561417,P1T=6.07710050650619224932e-11,IP=6.36619772367581382433e-01;
const ks=y=>{const z=y*y;return y+y*z*(-1.66666666666666324348e-01+z*(8.33333333332248946124e-03+z*(-1.98412698298579493134e-04+z*(2.75573137070700676789e-06+z*(-2.50507602534068634195e-08+z*1.58969099521155010221e-10)))));};
const kc=y=>{const z=y*y;return 1-.5*z+z*z*(4.16666666666666019037e-02+z*(-1.38888888888741095749e-03+z*(2.48015872894767294178e-05+z*(-2.75573143513906633035e-07+z*(2.08757232129817482790e-09+z*-1.13596475577881948265e-11)))));};
const red=x=>{const n=M.floor(x*IP+.5);return[n,x-n*P1-n*P1T];};
const sin=x=>{const n=M.floor(x*IP+.5),y=x-n*P1-n*P1T,q=((n%4)+4)%4;return q===0?ks(y):q===1?kc(y):q===2?-ks(y):-kc(y);};
const cos=x=>{const n=M.floor(x*IP+.5),y=x-n*P1-n*P1T,q=((n%4)+4)%4;return q===0?kc(y):q===1?-ks(y):q===2?-kc(y):ks(y);};void red;
const AT=[3.33333333333329318027e-01,-1.99999999998764832476e-01,1.42857142725034663711e-01,-1.11111104054623557880e-01,9.09088713343650656196e-02,-7.69187620504482999495e-02,6.66107313738753120669e-02,-5.83357013379057348645e-02,4.97687799461593236017e-02,-3.65315727442169155270e-02,1.62858201153657823623e-02];
const ser=x=>{const z=x*x;let s=0;for(let i=10;i>=0;i--)s=AT[i]+z*s;return x-x*z*s;};
const atan=x=>{if(x<0)return-atan(-x);if(x<.4375)return ser(x);if(x<.6875)return 4.63647609000806093515e-01+ser((2*x-1)/(2+x));if(x<1.1875)return 7.85398163397448278999e-01+ser((x-1)/(x+1));if(x<2.4375)return 9.82793723247329054082e-01+ser((x-1.5)/(1+1.5*x));return 1.57079632679489655800+ser(-1/x);};
const PI=M.PI,atan2=(y,x)=>{if(x===0&&y===0)return 0;if(x===0)return y>0?PI/2:-PI/2;const a=atan(y/x);return x>0?a:y>=0?a+PI:a-PI;};
const hypot=(a,b)=>M.sqrt(a*a+b*b);
const L2=.693147180559945309417;
const log=x=>{let k=0;while(x>1.4142135623730951){x*=.5;k++;}while(x<.7071067811865476){x*=2;k--;}const f=(x-1)/(x+1),z=f*f;let s=0;for(let i=21;i>=1;i-=2)s=1/i+z*s;return 2*f*s+k*L2;};
const exp=x=>{const k=M.floor(x/L2+.5),r=x-k*L2;let s=1;for(let i=16;i>=1;i--)s=1+r*s/i;let p=1;for(let i=0;i<M.abs(k);i++)p*=2;return k<0?s/p:s*p;};
const pow=(a,b)=>a===0?(b===0?1:0):b===0||a===1?1:exp(b*log(a));
const O=RQ.MATE={};for(const k of Object.getOwnPropertyNames(M))O[k]=M[k];
Object.assign(O,{sin,cos,atan,atan2,hypot,log,exp,pow,tan:x=>sin(x)/cos(x)});delete O.random;
})();
