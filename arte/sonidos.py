"""Monta los sonidos de batalla con grabaciones CC0 (Kenney y OpenGameArt, por el paquete npm game-sound-effects).
uso: python3 arte/sonidos.py <carpeta public/sounds> ; escribe src/recursos/muestras.json"""
import sys,subprocess,json,base64,os,numpy as np
R=sys.argv[1];SR=32000;rng=np.random.default_rng(1212)
def L(f,v=1.):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{R}/{f}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(r,dtype=np.float32).astype(np.float64);x=x/max(1e-6,abs(x).max())
    if v!=1.:x=np.interp(np.arange(0,len(x)-1,v),np.arange(len(x)),x)   # v>1: más agudo y corto
    return x
def pon(o,x,t,a):
    i=max(0,int(t*SR));n=min(len(x),len(o)-i)
    if n>0:o[i:i+n]+=x[:n]*a
def filt(x,lo=0,hi=1e9,su=.35):
    S=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);g=np.ones_like(f)
    if lo:g*=1/(1+(lo/np.maximum(f,1))**4)
    if hi<SR/2:g*=1/(1+(f/hi)**4)
    return np.fft.irfft(S*g,len(x))
def fin(x,p=.8,cola=.04):
    n=int(cola*SR);x=x.copy();x[-n:]*=np.linspace(1,0,n);x[:60]*=np.linspace(0,1,60);return x/abs(x).max()*p
u=lambda a,b:rng.uniform(a,b);I=lambda k,n:f'impact-sounds/{k}_{n%5:03d}'
def eco(x,t=.35,a=.16):
    n=int(t*SR);ir=rng.normal(size=n)*np.exp(-np.arange(n)/SR/.09);ir=filt(ir,250,3500);ir/=np.sqrt((ir**2).sum());y=np.convolve(x,ir)
    o=np.zeros(len(y));o[:len(x)]=x;return o+a*y
O={}
# acero contra acero: roce de filo, golpe seco y cuerpo grave, con poca campana
O['acero']=[];roces=['rpg-audio/drawKnife1','rpg-audio/drawKnife2','rpg-audio/drawKnife3','rpg-audio/knifeSlice','rpg-audio/knifeSlice2']
for i in range(9):
    o=np.zeros(int(.62*SR));pon(o,L(I('impactMetal_light',i),u(.72,1.25)),0,.75);pon(o,L(I('impactMetal_medium',i+2),u(.9,1.5)),.004,.6);pon(o,L(roces[i%5],u(.85,1.3)),u(0,.03),.42);pon(o,L('opengameart/clang-4',u(.55,.95)),.002,.34);pon(o,L(I('impactPlate_medium',i),u(1,1.5)),0,.3)
    if i%3==0:pon(o,L(I('impactMetal_light',i+3),u(.9,1.4)),u(.09,.16),.5)
    O['acero'].append(fin(eco(filt(o,170)),.8))
O['escudo']=[]
for i in range(8):
    o=np.zeros(int(.5*SR));pon(o,L(I('impactWood_heavy',i),u(.9,1.3)),0,.9);pon(o,L(I('impactPlank_medium',i),u(.8,1.2)),.003,.6);pon(o,L(I('impactPunch_medium',i),u(.9,1.2)),0,.55);pon(o,L(I('impactMetal_medium',i),u(.8,1.1)),.008,.28 if i%2 else .1)
    O['escudo'].append(fin(eco(filt(o,70)),.85))
mult=L('opengameart/crowd-1')
def voz(t,d,v):
    x=mult[int(t*SR):int((t+d*v)*SR)];x=np.interp(np.arange(0,len(x)-1,v),np.arange(len(x)),x);n=len(x);e=np.minimum(1,np.arange(n)/(.05*SR))*np.minimum(1,(n-np.arange(n))/(.35*SR));return x*e
O['grito']=[fin(eco(filt(voz(t,d,v),190,4200),.5,.3),.7) for t,d,v in[(.6,1.1,.9),(2.9,1.3,.84),(5.2,1.0,.95),(7.4,1.4,.88),(9.8,1.2,.82),(12,1.3,.92)]]
O['cae']=[]
for i in range(6):
    o=np.zeros(int(.8*SR));pon(o,L(I('impactPunch_heavy',i),u(.9,1.15)),.05,.9);pon(o,L('opengameart/chain-%d'%(2+i%3),u(.8,1.1)),.04,.22);pon(o,L(I('impactPlate_heavy',i),u(.9,1.3)),.12,.35);pon(o,L('opengameart/roar-%d'%(4+i%2),u(1.25,1.6)),0,.3)
    O['cae'].append(fin(filt(o,60,6000),.75))
O['flecha']=[fin(filt(L('opengameart/arrow-%d'%(1+i%2),v)[int(a*SR):int((a+.55)*SR)],250),.5,.2) for i,(v,a) in enumerate([(1.3,.6),(1.5,.8),(1.1,.7),(1.7,.9)])]
O['relincho']=[fin(filt(L('opengameart/horse-1',v),300),.6) for v in(.62,.7,.8)]
O['tropel']=[]
for k in range(4):
    o=np.zeros(int(1.3*SR))
    for c in range(4):
        t=u(0,.18);p=u(.36,.42)
        while t<1.15:
            for d in(0,.09,.2):pon(o,filt(L(I('impactSoft_medium',int(u(0,5))),u(1,1.5)),0,1400),t+d+u(-.012,.012),u(.3,.7))
            t+=p
    O['tropel'].append(fin(filt(o,55,2600),.7,.25))
# fragor: el rumor de fondo de una batalla, en bucle
D=13.;o=np.zeros(int(D*SR))
for v,a,t0 in[(.8,.55,0),(.93,.42,3.1),(1.08,.24,6.2)]:
    x=np.interp(np.arange(0,len(mult)-1,v),np.arange(len(mult)),mult);x=np.tile(x,2);i=int(t0*SR);o+=x[i:i+len(o)]*a
o=filt(o,140,2300);o/=np.sqrt((o**2).mean())
g=np.zeros_like(o);pool=[('impactMetal_light',.5,.9,1.2),('impactMetal_medium',.7,.8,1.4),('impactPlate_medium',.6,.8,1.3),('impactWood_heavy',.8,.8,1.2),('impactPlank_medium',.7,.8,1.2),('impactPunch_medium',.7,.8,1.2),('impactSoft_medium',.8,.9,1.3)]
for _ in range(330):
    k,a,b,c=pool[int(u(0,len(pool)))];pon(g,L(I(k,int(u(0,5))),u(b,c)),u(0,D-.3),a*u(.15,1)**1.6)
for _ in range(45):pon(g,L(roces[int(u(0,5))],u(.7,1.1)),u(0,D-.5),u(.05,.28))
for _ in range(3):pon(g,L('opengameart/horse-1',u(.6,.75)),u(0,D-2),.2)
g=eco(filt(g,90,4300),.6,.5)[:len(o)];g/=np.sqrt((g**2).mean())
O['fragor']=[fin(np.tanh((o*.75+g)*.33),.8,.001)]
out={};tot=0
for k,A in O.items():
    out[k]=[]
    for x in A:
        br='72k' if k=='fragor' else '64k'
        m=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',br,'-write_xing','0','-f','mp3','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stdout
        tot+=len(m);out[k].append(base64.b64encode(m).decode())
json.dump(out,open(os.path.join(os.path.dirname(__file__),'../src/recursos/muestras.json'),'w'));print({k:len(v) for k,v in out.items()},tot//1024,'KB')
X=O['fragor'][0];w=SR//2;rms=[np.sqrt((X[i:i+w]**2).mean()) for i in range(0,len(X)-w,w)];print('fragor rms min/max',round(min(rms),3),round(max(rms),3))
