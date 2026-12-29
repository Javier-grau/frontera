(function(){
const RQ=globalThis.RQ=globalThis.RQ||{};
/* ================= Síntesis: funciones puras (sr, azar) -> Float32Array ================= */
const TAU=Math.PI*2,rr=(r,a,b)=>a+r()*(b-a);
const buf=(sr,s)=>new Float32Array(Math.max(1,sr*s|0));
function modos(o,sr,r,t0,lista,amp=1){const i0=t0*sr|0;for(const[f,a,d]of lista){if(f>sr*.45)continue;const w=TAU*f/sr,k=Math.exp(-1/(d*sr)),fa=r()*.6;let e=a*amp;for(let i=i0;i<o.length&&e>1e-4;i++){o[i]+=Math.sin((i-i0)*w+fa)*e*Math.min(1,(i-i0)/(sr*.0007));e*=k;}}}
// ruido filtrado (paso banda de estado variable) con frecuencia que puede barrer
function soplo(o,sr,r,t0,dur,f0,f1,q,amp,at=.002,cur=2){const i0=t0*sr|0,n=dur*sr|0;let l=0,b=0;for(let i=0;i<n&&i0+i<o.length;i++){const p=i/n,f=2*Math.sin(Math.PI*Math.min(.16,(f0+(f1-f0)*p)/sr));const x=r()*2-1;l+=f*b;const h=x-l-b/q;b+=f*h;o[i0+i]+=b*amp*Math.min(1,i/(at*sr))*Math.pow(1-p,cur);}}
function golpeSordo(o,sr,t0,f0,f1,dur,amp){let fa=0;const i0=t0*sr|0,n=dur*sr|0;for(let i=0;i<n&&i0+i<o.length;i++){const p=i/n;fa+=TAU*(f1+(f0-f1)*Math.exp(-p*7))/sr;o[i0+i]+=Math.sin(fa)*amp*Math.pow(1-p,2.4)*Math.min(1,i/(sr*.0015));}}
function norma(o,pico){let m=0;for(const x of o)m=Math.max(m,Math.abs(x));if(m>0){const k=pico/m;for(let i=0;i<o.length;i++)o[i]*=k;}const f=Math.min(o.length,300);for(let i=0;i<f;i++)o[o.length-1-i]*=i/f;return o;}
// bucle sin costura: la cola se funde con el principio
function bucle(o,sr,f){const n=o.length-(f*sr|0),q=new Float32Array(n);for(let i=0;i<n;i++)q[i]=o[i];for(let i=0;i<f*sr|0;i++){const p=i/(f*sr);q[i]=o[i]*Math.sqrt(p)+o[n+i]*Math.sqrt(1-p);}return q;}
const FX={
 acero:[8,(sr,r,v)=>{const o=buf(sr,.42),b=rr(r,1150,2300);modos(o,sr,r,0,[[b,.5,rr(r,.05,.13)],[b*1.47,.42,.09],[b*2.09,.34,.07],[b*2.76,.24,.05],[b*3.9,.16,.035]]);soplo(o,sr,r,0,.03,3800,5200,1.2,.8);if(v%3===0)modos(o,sr,r,rr(r,.05,.09),[[b*1.2,.25,.06],[b*1.9,.2,.05]]);golpeSordo(o,sr,0,210,110,.07,.35);return norma(o,.62);}],
 escudo:[6,(sr,r)=>{const o=buf(sr,.28),b=rr(r,170,260);modos(o,sr,r,0,[[b,.8,.045],[b*1.7,.5,.032],[b*2.9,.3,.02],[b*5.1,.14,.012]]);soplo(o,sr,r,0,.05,900,400,.8,.9);return norma(o,.7);}],
 hacha:[7,(sr,r,v)=>{const o=buf(sr,.3),b=rr(r,165,250);modos(o,sr,r,0,[[b,.9,.05],[b*1.62,.55,.035],[b*2.45,.4,.024],[b*4.2,.25,.013]]);soplo(o,sr,r,0,.018,2400,1500,1,.9);if(v%2)for(let i=0;i<3;i++)soplo(o,sr,r,rr(r,.05,.16),.012,2600,1800,2,.22);return norma(o,.6);}],
 pico:[7,(sr,r)=>{const o=buf(sr,.26),b=rr(r,1700,2700);modos(o,sr,r,0,[[b,.5,.035],[b*1.53,.35,.026],[b*2.31,.22,.017]]);soplo(o,sr,r,0,.03,2600,1200,.9,1);for(let i=0;i<4;i++)soplo(o,sr,r,rr(r,.04,.19),.012,rr(r,1500,4200),1400,2,rr(r,.08,.25));return norma(o,.5);}],
 azada:[6,(sr,r)=>{const o=buf(sr,.3);soplo(o,sr,r,0,.05,700,320,.8,.9);golpeSordo(o,sr,0,130,75,.08,.45);soplo(o,sr,r,.06,.17,rr(r,1400,2300),800,1,.35,.03);return norma(o,.4);}],
 martillo:[7,(sr,r,v)=>{const o=buf(sr,.34),b=rr(r,420,690);const g=(t,a)=>{modos(o,sr,r,t,[[b,.7*a,.03],[b*1.83,.4*a,.02],[b*3.1,.25*a,.012]]);soplo(o,sr,r,t,.012,3000,1800,1,.7*a);};g(0,1);if(v%3===1)g(rr(r,.12,.17),.55);return norma(o,.5);}],
 arco:[6,(sr,r)=>{const o=buf(sr,.38),b=rr(r,125,175);modos(o,sr,r,0,[[b,.6,.035],[b*2.02,.4,.025],[b*3.05,.22,.017]]);soplo(o,sr,r,.012,.32,rr(r,2300,3300),1100,2.2,.5,.03,1.6);return norma(o,.42);}],
 ballesta:[6,(sr,r)=>{const o=buf(sr,.36),b=rr(r,260,360);modos(o,sr,r,0,[[b,.8,.028],[b*2.4,.5,.018],[b*5.2,.3,.011]]);soplo(o,sr,r,0,.015,3300,2200,1,.9);soplo(o,sr,r,.015,.26,rr(r,3000,3900),1500,2.4,.42,.02,1.8);return norma(o,.5);}],
 jabalina:[5,(sr,r)=>{const o=buf(sr,.34);soplo(o,sr,r,0,.3,rr(r,500,800),rr(r,1500,2100),1.8,.8,.08,1.3);return norma(o,.34);}],
 cascos:[6,(sr,r)=>{const o=buf(sr,.5);const p=[0,.1,.2+r()*.03,.33];for(const t of p){const q=t+rr(r,0,.014),b=rr(r,300,470),a=rr(r,.6,1);modos(o,sr,r,q,[[b,.5*a,.017],[b*1.9,.25*a,.01]]);golpeSordo(o,sr,q,120,62,.06,.6*a);soplo(o,sr,r,q,.03,800,400,.8,.4*a);}return norma(o,.36);}],
 cae:[5,(sr,r)=>{const o=buf(sr,.42);golpeSordo(o,sr,.03,125,55,.15,.9);soplo(o,sr,r,.02,.13,500,220,.7,.9);const b=rr(r,1500,2400);modos(o,sr,r,rr(r,.06,.12),[[b,.1,.05],[b*1.6,.07,.04]]);return norma(o,.48);}],
 lanza:[4,(sr,r)=>{const o=buf(sr,.8);for(let i=0;i<9;i++)soplo(o,sr,r,i*.02+r()*.01,.02,rr(r,350,620),400,5,.5);modos(o,sr,r,.2,[[110,.9,.08],[183,.5,.06],[305,.3,.04]]);soplo(o,sr,r,.22,.45,450,1300,1.3,.6,.1,1.5);return norma(o,.6);}],
 roca:[5,(sr,r)=>{const o=buf(sr,.95);golpeSordo(o,sr,0,110,38,.4,1);soplo(o,sr,r,0,.2,700,180,.6,1.2);for(let i=0;i<14;i++)soplo(o,sr,r,.06+r()*r()*.75,.025,rr(r,500,2400),500,1.5,rr(r,.1,.4));return norma(o,.85);}],
 derrumbe:[3,(sr,r)=>{const o=buf(sr,2.3);for(let i=0;i<5;i++)golpeSordo(o,sr,i*.17+r()*.12,95,36,.42,rr(r,.5,.9));soplo(o,sr,r,0,1.7,420,130,.6,1,.12,1.4);for(let i=0;i<60;i++){const t=r()*r()*2;soplo(o,sr,r,t,.03,rr(r,400,2600),450,1.6,rr(r,.1,.45)*(1-t/2.4));}return norma(o,.9);}],
 tic:[4,(sr,r)=>{const o=buf(sr,.07),b=rr(r,820,960);modos(o,sr,r,0,[[b,.5,.011],[b*2.3,.2,.006]]);return norma(o,.2);}],
 parche:[4,(sr,r)=>{const o=buf(sr,.2);golpeSordo(o,sr,0,rr(r,205,235),140,.13,.8);soplo(o,sr,r,0,.02,1500,800,1,.35);return norma(o,.34);}],
 sordo:[2,(sr,r)=>{const o=buf(sr,.16);golpeSordo(o,sr,0,120,82,.14,.8);golpeSordo(o,sr,.07,96,70,.09,.4);return norma(o,.36);}],
 moneda:[5,(sr,r)=>{const o=buf(sr,.6);for(let i=0;i<4;i++){const b=rr(r,3100,5000);modos(o,sr,r,i*.055+r()*.03,[[b,.4,.06],[b*1.51,.25,.045],[b*2.2,.12,.03]],rr(r,.5,1));}return norma(o,.3);}],
 pajaro:[9,(sr,r,v)=>{const o=buf(sr,1.5);let t=.02;const n=2+(r()*5|0),b=rr(r,2300,4100),fm=v%3;for(let k=0;k<n&&t<1.3;k++){const d=fm===0?rr(r,.05,.09):fm===1?rr(r,.13,.22):.045,sub=fm===2?6:1;for(let m=0;m<sub;m++){const i0=t*sr|0,L=d*sr|0,f0=b*rr(r,.92,1.12),f1=f0*rr(r,.78,1.3);let fa=0;for(let i=0;i<L&&i0+i<o.length;i++){const p=i/L;fa+=TAU*(f0+(f1-f0)*p+(fm===1?90*Math.sin(p*38):0))/sr;o[i0+i]+=Math.sin(fa)*Math.pow(Math.sin(Math.PI*p),1.3)*.5;}t+=d*(fm===2?1.25:1);}t+=rr(r,.05,.17);}return norma(o,.2);}],
 oveja:[5,(sr,r)=>{const d=rr(r,.55,.9),o=buf(sr,d+.05),f=rr(r,215,330),L=d*sr|0;let fa=0,a=0,b=0,c=0,e=0;const f1=TAU*rr(r,720,860)/sr,f2=TAU*rr(r,1500,1800)/sr;for(let i=0;i<L;i++){const p=i/L;fa+=f*(1+.06*Math.sin(p*3.1)-.12*p+.035*Math.sin(TAU*8.5*i/sr))/sr;const x=((fa%1)*2-1)+(r()*2-1)*.16;b+=f1*a;a+=f1*(x-b-a*.22);e+=f2*c;c+=f2*(x-e-c*.2);o[i]=(a+c*.55)*(.68+.32*Math.sin(TAU*8.5*i/sr))*Math.min(1,p*9)*Math.pow(1-p,.55);}return norma(o,.3);}],
 campana:[3,(sr,r)=>{const o=buf(sr,4.2),b=rr(r,330,415);const L=[[b*.5,.35,1.5],[b,.5,1.15],[b*1.19,.38,.9],[b*1.5,.22,.7],[b*2,.4,.6],[b*2.52,.17,.4],[b*3.01,.13,.3],[b*4.1,.08,.18]];modos(o,sr,r,0,L);modos(o,sr,r,1.55,L,.7);return norma(o,.32);}],
 yunque:[5,(sr,r)=>{const o=buf(sr,1),b=rr(r,1900,2300);for(let i=0;i<2+(r()*2|0);i++)modos(o,sr,r,i*rr(r,.25,.29),[[b,.4,.11],[b*1.41,.3,.09],[b*2.37,.18,.06]],i?.65:1);return norma(o,.22);}],
 noria:[4,(sr,r)=>{const o=buf(sr,1.7);let fa=0;const f=rr(r,140,200),L=1.6*sr|0;for(let i=0;i<L;i++){const p=i/L,h=f*(1+.5*Math.sin(p*2.8)+.03*Math.sin(p*60));fa+=h/sr;const s=(fa%1)<.09?1-(fa%1)/.09:0;o[i]=s*Math.sin(Math.PI*p)*(.6+.4*Math.sin(p*23));}const q=buf(sr,1.7);let l=0,b=0;for(let i=0;i<o.length;i++){l+=.13*b;b+=.13*(o[i]-l-b*.13);q[i]=b;}for(let i=0;i<5;i++)soplo(q,sr,r,rr(r,.1,1.3),.13,900,500,2,.1,.03);return norma(q,.22);}],
 cuerno:[2,(sr,r,v)=>{const o=buf(sr,1.7),n=[[0,.55,1],[.6,1,v?1.335:1.5]];for(const[t0,d,k]of n){let fa=0,l=0,b=0;const L=d*sr|0,i0=t0*sr|0;for(let i=0;i<L&&i0+i<o.length;i++){const p=i/L,e=Math.min(1,p*d/.07)*Math.min(1,(1-p)*d/.16);fa+=175*k*(1-.03*Math.exp(-i/(sr*.05))+.004*Math.sin(TAU*5*i/sr))/sr;const x=(fa%1)*2-1,f=TAU*(260+1100*e)/sr;l+=f*b;b+=f*(x-l-b*.9);o[i0+i]+=l*e;}}return norma(o,.5);}],
 viento:[1,(sr,r)=>{const o=buf(sr,11);let l=0,b=0,s=0;for(let i=0;i<o.length;i++){const t=i/sr;s+=(r()*2-1-s)*.02;const f=TAU*(300+150*Math.sin(t*.63)+90*Math.sin(t*1.7+1))/sr;l+=f*b;b+=f*((r()*2-1)*.5+s*3-l-b*.8);o[i]=b*(.6+.25*Math.sin(t*.5)+.15*Math.sin(t*1.31+2));}return norma(bucle(o,sr,1.5),.4);}],
 rio:[1,(sr,r)=>{const o=buf(sr,9);let l=0,b=0;for(let i=0;i<o.length;i++){const f=TAU*(620+160*Math.sin(i/sr*2.1))/sr;l+=f*b;b+=f*((r()*2-1)-l-b*1.1);o[i]=b*.5+l*.35;}for(let i=0;i<230;i++){const t=r()*8.9,f=rr(r,380,1250),d=rr(r,.02,.07),i0=t*sr|0,L=d*sr|0;let fa=0;const a=rr(r,.05,.3);for(let j=0;j<L&&i0+j<o.length;j++){const p=j/L;fa+=TAU*f*(1+p*.6)/sr;o[i0+j]+=Math.sin(fa)*a*Math.sin(Math.PI*p);}}return norma(bucle(o,sr,1.2),.4);}]
};
/* ---------- instrumentos: una nota por altura ---------- */
const hz=m=>440*Math.pow(2,(m-69)/12);
const INS={
 // cuerda pulsada (Karplus-Strong): vihuela más brillante, laúd más oscuro
 vihuela:(sr,r,m)=>pulsa(sr,r,hz(m),2.4,.55,.9965),laud:(sr,r,m)=>pulsa(sr,r,hz(m),1.9,.3,.9945),
 fidula:(sr,r,m)=>{const d=2.6,o=buf(sr,d),f=hz(m);let fa=0,l=0,b=0,l2=0,b2=0;for(let i=0;i<o.length;i++){const t=i/sr,p=t/d;fa+=f*(1+.0035*Math.sin(TAU*5.1*t)*Math.min(1,t*2))/sr;const x=((fa%1)*2-1)+(r()*2-1)*.05,c=TAU*Math.min(1900,f*4)/sr;l+=c*b;b+=c*(x-l-b*1.1);const c2=TAU*520/sr;l2+=c2*b2;b2+=c2*(x-l2-b2*.5);o[i]=(l*.6+b2*.35)*Math.min(1,t/.13)*Math.min(1,(1-p)*d/.5);}return norma(o,.5);},
 flauta:(sr,r,m)=>{const d=1.7,o=buf(sr,d),f=hz(m);let fa=0,l=0,b=0;for(let i=0;i<o.length;i++){const t=i/sr,p=t/d,v=.005*Math.sin(TAU*5*t)*Math.min(1,t*1.8);fa+=TAU*f*(1+v-.02*Math.exp(-t*30))/sr;const c=TAU*Math.min(5000,f*2)/sr;l+=c*b;b+=c*((r()*2-1)-l-b*.35);o[i]=(Math.sin(fa)+.22*Math.sin(2*fa)+.09*Math.sin(3*fa)+b*.13)*Math.min(1,t/.06)*Math.min(1,(1-p)*d/.45);}return norma(o,.5);},
 grave:(sr,r)=>{const o=buf(sr,.6);golpeSordo(o,sr,0,120,62,.5,1);soplo(o,sr,r,0,.03,700,300,.8,.4);return norma(o,.7);},
 seco:(sr,r)=>{const o=buf(sr,.2);modos(o,sr,r,0,[[410,.4,.03],[760,.3,.02],[1500,.14,.012]]);soplo(o,sr,r,0,.05,2600,1700,1,.8);return norma(o,.42);},
 sonaja:(sr,r)=>{const o=buf(sr,.25);for(let i=0;i<5;i++)modos(o,sr,r,i*.012+r()*.01,[[rr(r,4200,7200),.2,.03],[rr(r,5200,8400),.14,.025]]);soplo(o,sr,r,0,.08,6000,5000,1.2,.35);return norma(o,.2);}
};
function pulsa(sr,r,f,d,br,am){const o=buf(sr,d),P=sr/f,N=Math.floor(P-.5),fr=P-.5-N,a=(1-fr)/(1+fr),z=new Float32Array(N);let l=0;for(let i=0;i<N;i++){l+=(r()*2-1-l)*br;z[i]=l;}const pk=Math.max(1,N*.17|0),zz=z.slice();for(let i=0;i<N;i++)z[i]=zz[i]-.8*zz[(i-pk+N)%N];let p=0,u=0,ax=0,ay=0;for(let i=0;i<o.length;i++){const x=z[p];const y=am*(.5*x+.5*u);u=x;const w=a*y+ax-a*ay;ax=y;ay=w;z[p]=w;p=(p+1)%N;o[i]=x;}let c1=0,c2=0;const w1=TAU*115/sr,b=o.slice();for(let i=0;i<o.length;i++){c1+=w1*c2;c2+=w1*(b[i]-c1-c2*.35);o[i]=b[i]*.8+c2*.35;}return norma(o,.6);}
/* ================= Música: piezas originales compuestas al vuelo ================= */
// devuelve {dur, ev:[{t,i,m,v}], bat:[...]} ; bat = capa de percusión que solo suena si hay combate
function compon(bando,r){
 const C=bando==='castilla',esc=C?[0,2,3,5,7,9,10]:[0,1,4,5,7,8,10],base=C?62:57,pul=C?rr(r,.27,.31):rr(r,.255,.295),N=C?6:8;
 const nt=g=>base+esc[((g%7)+7)%7]+12*Math.floor(g/7);const el=C?'vihuela':'laud',ev=[],bat=[];
 const rit=C?[[2,1,2,1],[3,2,1],[1,1,1,3],[2,1,3],[2,1,1,1,1]]:[[3,3,2],[2,1,1,2,2],[1,1,2,3,1],[3,1,2,2],[2,2,1,1,2]];const fin=C?[[3,3],[2,1,3]]:[[2,2,4],[3,1,4]];
 const pick=a=>a[r()*a.length|0];
 const motivo=(g,f)=>{const rt=f?pick(fin):pick(rit);let x=g;return rt.map((d,i)=>{if(i)x+=pick(r()<.72?[-1,1,-1,1,0]:[2,-2,3,-3]);x=Math.max(-2,Math.min(9,x));return{d,g:x};});};
 const frase=(g,c)=>{const a=motivo(g),b=motivo(g+pick([1,2,-1])),z=motivo(c+pick([1,2]),true);z[z.length-1].g=c;if(z.length>2)z[z.length-2].g=c+1;const seq=a.map(n=>({d:n.d,g:n.g+pick([-1,1])}));return[a,b,r()<.6?seq:motivo(g),z];};
 const A1=frase(pick([2,4]),pick([1,4])),A2=[A1[0],A1[1],motivo(3),(()=>{const z=motivo(1,true);z[z.length-1].g=0;return z;})()],B1=frase(pick([5,7]),4),B2=[B1[0],B1[2],motivo(4),A2[3]];
 const forma=[['intro'],[A1,0],[A2,0],[A1,1],[A2,1],[B1,2],[B2,2],['puente'],[A1,1],[A2,3]];let t=0;const cp=N*pul;
 const bajo=(t,k,v)=>{ev.push({t,i:el,m:nt(0)-12,v:.42*v});if(k%2===0)ev.push({t:t+(C?3:4)*pul,i:el,m:nt(4)-12,v:.3*v});};
 const perc=(t,k,v)=>{const g=(q,i,a)=>{ev.push({t:t+q*pul,i,m:0,v:a*v});};if(C){g(0,'grave',.5);g(3,'seco',.28);if(k%2)g(5,'seco',.18);if(k%4===3)g(4,'sonaja',.4);}else{g(0,'grave',.5);g(2,'seco',.26);g(4,'grave',.32);g(6,'seco',.3);if(k%2)g(7,'seco',.16);if(k%4===3)g(3,'sonaja',.35);}};
 let k=0;for(const[f,cap]of forma){
  if(f==='intro'||f==='puente'){for(let c=0;c<2;c++,k++){bajo(t,0,1);ev.push({t:t+pul*2,i:el,m:nt(pick([2,4,5])),v:.3});if(f==='puente')ev.push({t,i:'fidula',m:nt(0),v:.2});t+=cp;}continue;}
  f.forEach((c,j)=>{let q=0;c.forEach((n,x)=>{const hu=rr(r,-.012,.012),v=q===0?.62:.46+r()*.08,tt=Math.max(0,t+q*pul+hu);const mel=cap===2?(C?'fidula':'flauta'):el;ev.push({t:tt,i:mel,m:nt(n.g)+(cap===2&&!C?12:0),v:cap===2?.36:v,d:cap===2?n.d*pul*1.04:0});if(cap===2&&x===0)ev.push({t:tt,i:el,m:nt(n.g)-12,v:.3});if(cap===1&&r()<.3)ev.push({t:tt+.03,i:'flauta',m:nt(n.g)+12,v:.17,d:n.d*pul*1.04});
     if(!C&&cap!==2&&n.d>=3&&r()<.55){ev.push({t:tt+pul*.5*n.d,i:el,m:nt(n.g+1),v:.24});ev.push({t:tt+pul*(.5*n.d+.33),i:el,m:nt(n.g),v:.28});}q+=n.d;});
   if(cap!==2||j%2===0)bajo(t,k,cap===2?.7:1);if(cap>0)perc(t,k,cap===3?.7:1);if(cap===2&&j%2===0)ev.push({t,i:'fidula',m:nt(0)-(C?0:0),v:.13});
   t+=cp;k++;});}
 ev.push({t,i:el,m:nt(0)-12,v:.5},{t:t+.05,i:el,m:nt(4)-12,v:.35},{t:t+.1,i:el,m:nt(0),v:.42});
 for(let c=0;c*cp<t;c++)for(const[q,i,v]of C?[[0,'grave',.75],[2,'grave',.4],[3,'grave',.6],[5,'seco',.4]]:[[0,'grave',.75],[1,'seco',.28],[3,'grave',.5],[4,'grave',.6],[6,'seco',.42],[7,'seco',.3]])bat.push({t:c*cp+q*pul,i,m:0,v});
 ev.sort((a,b)=>a.t-b.t);return{dur:t+3,ev,bat};
}
RQ.SINT={FX,INS,compon,rngDe:RQ.rngDe};
/* ================= Reproductor ================= */
const S=RQ.SON={ac:null,listo:false,mudo:false,vol:{efectos:.8,ambiente:.6,musica:.5},voces:0};
try{const g=JSON.parse(localStorage.getItem('frontera.sonido')||'null');if(g){S.mudo=!!g.mudo;for(const k in S.vol)if(isFinite(g.vol&&g.vol[k]))S.vol[k]=g.vol[k];}}catch(e){}
const guarda=()=>{try{localStorage.setItem('frontera.sonido',JSON.stringify({mudo:S.mudo,vol:S.vol}));}catch(e){}};
const B={},ult={},cuando={};let bus={},az=Math.random,bucles={};
S.audio=()=>{if(S.ac){if(S.ac.state==='suspended'&&!document.hidden)S.ac.resume();return;}try{const a=S.ac=new(window.AudioContext||window.webkitAudioContext)();const lim=a.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=5;lim.connect(a.destination);bus.m=a.createGain();bus.m.gain.value=S.mudo?0:1.2;bus.m.connect(lim);
  // reverberación corta, de patio
  const n=a.sampleRate*1.5|0,ir=a.createBuffer(2,n,a.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=((az()*2-1)-l)*.45;d[i]=l*Math.pow(1-i/n,3.2);}}const cv=a.createConvolver();cv.buffer=ir;const rv=a.createGain();rv.gain.value=.5;cv.connect(rv);rv.connect(bus.m);
  for(const k of['efectos','ambiente','musica']){const g=bus[k]=a.createGain();g.gain.value=Math.pow(S.vol[k],1.6);g.connect(bus.m);const e=a.createGain();e.gain.value={efectos:.16,ambiente:.25,musica:.42}[k];g.connect(e);e.connect(cv);}bus.bat=a.createGain();bus.bat.gain.value=0;bus.bat.connect(bus.musica);}catch(e){S.ac=null;S.roto=true;}};
S.volumen=(k,v)=>{S.vol[k]=v;if(bus[k])bus[k].gain.setTargetAtTime(Math.pow(v,1.6),S.ac.currentTime,.04);guarda();};
S.silencio=m=>{S.mudo=m;if(bus.m)bus.m.gain.setTargetAtTime(m?0:1.2,S.ac.currentTime,.03);guarda();};
const abuf=d=>{const b=S.ac.createBuffer(1,d.length,S.ac.sampleRate);b.getChannelData(0).set(d);return b;};
const crea=k=>{const[n,f]=FX[k];return B[k]=Array.from({length:n},(_,v)=>abuf(f(S.ac.sampleRate,az,v)));};
const nota=(i,m)=>{const k=i+m;return B[k]||(B[k]=[abuf(INS[i](S.ac.sampleRate,az,m)),abuf(INS[i](S.ac.sampleRate,az,m))]);};
// grabaciones CC0 (Kenney, OpenGameArt) montadas en arte/sonidos.py; si no se pueden descodificar, queda la síntesis
const descifra=(k,i,b)=>{const q=atob(b),u=new Uint8Array(q.length);for(let j=0;j<u.length;j++)u[j]=q.charCodeAt(j);S.ac.decodeAudioData(u.buffer,a=>{let d=a.getChannelData(0);if(k==='fragor'){let x=0,y=d.length-1;while(Math.abs(d[x])<.004&&x<y)x++;while(Math.abs(d[y])<.004&&y>x)y--;d=bucle(d.slice(x,y),a.sampleRate,1.6);}const n=S.ac.createBuffer(1,d.length,a.sampleRate);n.getChannelData(0).set(d);(REC[k]=REC[k]||[]).push(n);if(REC[k].length===RQ.MUESTRAS[k].length)B[k]=REC[k];},()=>{});};
const REC={};
S.tareas=()=>{if(!S.ac||S.listo)return[];S.listo=true;const m=RQ.MUESTRAS||{},r=[];for(const k in m)m[k].forEach((b,i)=>r.push(()=>descifra(k,i,b)));const t=Object.keys(FX).map(k=>()=>B[k]||crea(k));for(const i of['grave','seco','sonaja'])t.push(()=>nota(i,0));return t.concat(r);};
function toca(b,d,v,pan=0,vel=1,t=0,dur=0){const a=S.ac,s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.playbackRate.value=vel;g.gain.value=v;s.connect(g);if(dur){const z=(t||a.currentTime)+dur;g.gain.setValueAtTime(v,z);g.gain.setTargetAtTime(0,z,.05);}let f=g;if(pan&&a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);f=p;}f.connect(d);S.voces++;s.onended=()=>{S.voces--;f.disconnect();if(f!==g)g.disconnect();};s.start(t||a.currentTime);}
// nunca repite la misma toma dos veces seguidas y varía tono, volumen y posición
const PAUSA={acero:70,escudo:80,hacha:150,pico:170,azada:300,martillo:150,arco:70,ballesta:80,jabalina:90,cascos:260,cae:140,grito:420,flecha:110,relincho:2600,tropel:620,tic:40,moneda:120};
S.suena=(k,o={})=>{if(!S.ac||S.mudo||S.ac.state!=='running'||S.voces>46||(!B[k]&&!FX[k]))return;const n=performance.now();if(n-(cuando[k]||0)<(PAUSA[k]||60))return;cuando[k]=n;const L=B[k]||crea(k);let i=az()*L.length|0;if(L.length>1&&i===ult[k])i=(i+1)%L.length;ult[k]=i;toca(L[i],bus[o.bus||'efectos'],(o.vol??1)*(.84+az()*.3),o.pan||0,o.fijo?1:.93+az()*.15);};
const frase=(b,L)=>{if(!S.ac||S.mudo||S.ac.state!=='running')return;const t=S.ac.currentTime+.02;for(const[i,m,d,v]of L)toca(nota(i,m)[0],bus.efectos,v,0,1,t+d);};
S.aviso=(k,b)=>{const C=b!=='andalus',i=C?'vihuela':'laud',q=C?62:57,e=C?[0,3,5,7,10,12]:[0,1,4,5,7,12];
 ({hecho:()=>frase(b,[[i,q+e[2],0,.4],[i,q+e[5],.13,.45]]),creada:()=>frase(b,[[i,q+e[az()*3|0],0,.26]]),pacto:()=>frase(b,[[i,q-12,0,.5],[i,q+e[1],.12,.4],[i,q+e[3],.26,.42],[i,q+12,.44,.5]]),epoca:()=>{frase(b,[['grave',0,0,.8],[i,q-12,0,.6],[i,q+e[1],.2,.5],[i,q+e[3],.4,.5],['grave',0,.6,.7],[i,q+12,.6,.6],['flauta',q+12,.6,.3],['fidula',q,.6,.35],['sonaja',0,.6,.6]]);},rinde:()=>{S.suena('cuerno',{vol:.7});frase(b,[['grave',0,.1,.8],['grave',0,.7,.8]]);},alarma:()=>{S.suena('cuerno',{vol:.8});},saqueo:()=>{S.suena('derrumbe',{vol:.8});S.suena('acero');S.suena('moneda');},ganas:()=>frase(b,[0,1,3,5,3,5].map((x,j)=>[i,q+e[x],j*.21,.55]).concat([['grave',0,0,.8],['grave',0,.63,.8],['grave',0,1.05,.9],['fidula',q,1.05,.45],['flauta',q+12,1.05,.35]])),pierdes:()=>frase(b,[5,3,1,0].map((x,j)=>[i,q-12+e[x],j*.42,.55]).concat([['fidula',q-12,1.26,.45],['grave',0,1.26,.7]]))}[k]||(()=>{}))();};
/* ---------- ambiente ---------- */
S.lecho=(k,v,bu,tc)=>{if(!S.ac||S.ac.state!=='running')return;if(!bucles[k]){if(!S.listo||(!B[k]&&!FX[k]))return;const s=S.ac.createBufferSource(),g=S.ac.createGain();s.buffer=(B[k]||crea(k))[0];s.loop=true;g.gain.value=0;s.connect(g);g.connect(bus[bu||'ambiente']);s.start();bucles[k]=g;}bucles[k].gain.setTargetAtTime(v,S.ac.currentTime,tc||.7);};
/* ---------- música ---------- */
const M={p:null,t0:0,i:0,j:0,sig:0,b:null,cola:[]};
S.musica=(b,combate)=>{if(!S.ac||S.ac.state!=='running')return;const t=S.ac.currentTime;bus.bat.gain.setTargetAtTime(combate?.75:0,t,combate?.6:2.5);
 if(M.b!==b){M.b=b;M.p=null;M.sig=t+(b?2.5:0);if(!b)return;}if(!b||S.vol.musica<=0)return;
 if(M.cola.length){const n=M.cola.shift();nota(n[0],n[1]);if(!M.cola.length)M.sig=Math.max(M.sig,t+.4);return;}
 if(!M.p){if(t<M.sig)return;if(!M.pre){M.pre=compon(b,az);M.cola=[...new Set(M.pre.ev.map(e=>e.i+':'+e.m))].map(x=>{const q=x.split(':');return[q[0],+q[1]];}).filter(n=>!B[n[0]+n[1]]);if(M.cola.length)return;}M.p=M.pre;M.pre=null;M.t0=t+.3;M.i=M.j=0;}
 const p=M.p,h=t+.9;for(const[c,L,d]of[['i',p.ev,bus.musica],['j',p.bat,bus.bat]])while(M[c]<L.length&&M.t0+L[M[c]].t<h){const e=L[M[c]++],q=M.t0+e.t;if(q<t-.05)continue;const x=nota(e.i,e.m);toca(x[az()*2|0],d,e.v,{vihuela:-.15,laud:-.15,fidula:.25,flauta:.3,seco:.12}[e.i]||0,1,Math.max(q,t),e.d);}
 if(t>M.t0+p.dur){M.p=null;M.sig=t+12+az()*22;}};
S._bus=()=>bus;S._M=M;
S.reposo=()=>{M.b=null;M.p=M.pre=null;M.cola=[];for(const k in bucles)bucles[k].gain.setTargetAtTime(0,S.ac.currentTime,.4);if(bus.bat)bus.bat.gain.setTargetAtTime(0,S.ac.currentTime,.3);};
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(!S.ac)return;document.hidden?S.ac.suspend():S.ac.resume();});
})();
