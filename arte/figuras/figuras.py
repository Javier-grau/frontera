"""Figuras 3D del juego (estilo A, realista): modela, posa y dibuja cada tropa con Blender (pip install bpy).
uso: python3 figuras.py <carpeta> <figura,figura|todas> [prueba|retrato]
Ejes: x = hacia delante, y = izquierda, z = arriba, en metros. Dirección d del juego = giro de -45*d grados."""
import bpy,sys,math,os
from mathutils import Vector as V
OUT,QUE=sys.argv[1],sys.argv[2];MODO=sys.argv[3] if len(sys.argv)>3 else ''
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;col=S.collection
PLOMO=False;PADRE=None;PIV=V((0,0,0))
def vacio(padre=None,loc=(0,0,0),rot=(0,0,0)):
    o=bpy.data.objects.new('v',None);col.objects.link(o);o.parent=padre;o.location=loc;o.rotation_euler=rot;return o
def cuelga(o):o.parent=PADRE;o.location=o.location-PIV
def en(padre,piv=(0,0,0)):
    global PADRE,PIV
    PADRE,PIV=padre,V(piv)
# ---------- materiales ----------
def hexa(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
MATS={}
def mat(n,c,ru=.75,me=0,tex=None,c2=None,esc=40,fu=.25):
    k=(n,c)
    if k in MATS:return MATS[k]
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;b=N.get('Principled BSDF') or N.new('ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value=hexa(c);b.inputs['Roughness'].default_value=ru;b.inputs['Metallic'].default_value=me
    if tex:
        co=N.new('ShaderNodeTexCoord');bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=fu;bu.inputs['Distance'].default_value=.02
        if tex=='malla':
            w=N.new('ShaderNodeTexVoronoi');w.inputs['Scale'].default_value=esc;L.new(co.outputs['Object'],w.inputs['Vector']);L.new(w.outputs['Distance'],bu.inputs['Height'])
            r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=hexa(c2 or c);r.color_ramp.elements[1].color=hexa(c);r.color_ramp.elements[0].position=.15;r.color_ramp.elements[1].position=.6;L.new(w.outputs['Distance'],r.inputs['Fac']);L.new(r.outputs['Color'],b.inputs['Base Color'])
        else:
            w=N.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=esc;w.inputs['Detail'].default_value=6;L.new(co.outputs['Object'],w.inputs['Vector']);L.new(w.outputs['Fac'],bu.inputs['Height'])
            r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=hexa(c2 or c);r.color_ramp.elements[1].color=hexa(c);r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.65;L.new(w.outputs['Fac'],r.inputs['Fac']);L.new(r.outputs['Color'],b.inputs['Base Color'])
        L.new(bu.outputs['Normal'],b.inputs['Normal'])
    MATS[k]=m;return m
# ---------- formas ----------
def obj(n,vs,fs,m,suave=True,sub=0):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(v) for v in vs],[],fs);me.update();o=bpy.data.objects.new(n,me);col.objects.link(o);me.materials.append(m);cuelga(o)
    if suave:
        for p in me.polygons:p.use_smooth=True
    if sub:
        d=o.modifiers.new('s','SUBSURF');d.levels=d.render_levels=sub
    return o
def loft(n,an,m,seg=20,tapa=True,sub=0):
    """anillos: (centro, eje u, eje v, ru, rv)"""
    vs=[];fs=[]
    for c,u,v,ru,rv in an:
        c,u,v=V(c),V(u).normalized(),V(v).normalized()
        for i in range(seg):a=2*math.pi*i/seg;vs.append(c+u*math.cos(a)*ru+v*math.sin(a)*rv)
    for j in range(len(an)-1):
        for i in range(seg):k=(i+1)%seg;fs.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    if tapa:fs.append(tuple(range(seg))[::-1]);fs.append(tuple((len(an)-1)*seg+i for i in range(seg)))
    return obj(n,vs,fs,m,True,sub)
def tubo(n,pts,rs,m,seg=14,ap=1.):
    """tubo suave por una lista de puntos, con extremos redondeados"""
    P=[V(p) for p in pts];an=[];up=V((0,1,0))
    def base(d):
        u=d.cross(up)
        if u.length<.05:u=d.cross(V((0,0,1)))
        u.normalize();return u,d.cross(u).normalized()
    d0=(P[1]-P[0]).normalized();u,v=base(d0)
    for q in(.2,.6,.9):an.append((P[0]-d0*rs[0]*math.sqrt(1-q*q),u,v,rs[0]*q,rs[0]*q*ap))
    for i,p in enumerate(P):
        d=((P[min(i+1,len(P)-1)]-p).normalized()+(p-P[max(i-1,0)]).normalized())
        if d.length<1e-6:d=d0
        u,v=base(d.normalized());an.append((p,u,v,rs[i],rs[i]*ap))
    d1=(P[-1]-P[-2]).normalized();u,v=base(d1)
    for q in(.9,.6,.2):an.append((P[-1]+d1*rs[-1]*math.sqrt(1-q*q),u,v,rs[-1]*q,rs[-1]*q*ap))
    return loft(n,an,m,seg)
def bola(n,c,r,m,rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=18,location=c);o=bpy.context.object;o.scale=r if isinstance(r,(tuple,list)) else(r,r,r)
    if rot:o.rotation_euler=rot
    o.data.materials.append(m);bpy.ops.object.shade_smooth();bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);cuelga(o);return o
def torno(n,perfil,c,m,ax=(1,0,0),ay=(0,1,0),apl=1.):
    """perfil: (radio, altura) alrededor de un eje vertical en c"""
    return loft(n,[((c[0],c[1],c[2]+h),ax,ay,max(r,.001),max(r*apl,.001)) for r,h in perfil],m,28)
# ---------- paleta ----------
C=dict(hierro='#b9bec6',hosc='#6f747d',piel='#d9a076',cuero='#7a4a2a',cosc='#4b2d1a',madera='#a8743f',oro='#e0a93a',rojo='#a52232',rojo2='#8a1a28',crema='#efe2c2',verde='#1f6e48',verde2='#175a3a',blanco='#f4ecd8',azul='#2d5a86',barba='#3a2418',bayo='#8a5230',crin='#2c1a12',tordo='#d9d3c8',negro='#241d1c')
MA=lambda:mat('malla',C['hierro'],.38,.85,'malla','#868c96',52 if not PLOMO else 40,.45)
HI=lambda:mat('acero',C['hierro'],.28,.95,'ruido',C['hosc'],9,.05)
TE=lambda c,c2=None:mat('tela',C[c],.92,0,'ruido',C.get(c2 or c+'2',C[c]),7,.22)
PI=lambda:mat('piel',C['piel'],.6);CU=lambda c='cuero':mat('cuero',C[c],.6,0,'ruido',C['cosc'],14,.2);MD=lambda:mat('madera',C['madera'],.6,0,'ruido',C['cuero'],10,.15);OR=lambda:mat('oro',C['oro'],.35,.8)
def arco(a,b,n):return[a+(b-a)*i/(n-1) for i in range(n)]

C.update(ocre='#c09a5c',ocre2='#a07c44',crema2='#d8c79e',blanco2='#ddd2b4',indigo='#2f3a55',indigo2='#232c42',negro2='#1a1614',teja='#7d3f2c',teja2='#64301f',cielo='#2f5a6e',cielo2='#24495a',camel='#c79b66',oscura='#4a2c1c',morena='#a06a42',castano='#4d3426',paja='#d8b964',paja2='#b8963f',oro2='#b8862a',calza='#7a634a',calza2='#5f4c38',acol='#c9ae78',acol2='#a98c56',gris='#a59a88',palo='#a0744a')
def acolchado(c='acol'):return mat('acolchado'+c,C[c],.95,0,'ruido',C[c+'2'],16,.5)
def dos(a,c,l1,l2,pol):
    """codo o rodilla: dos huesos entre a y c, doblados hacia pol"""
    a,c=V(a),V(c);d=c-a;L=d.length;M=(l1+l2)*.995
    if L>M:c=a+d*(M/L);d=c-a;L=M
    x=(l1*l1-l2*l2+L*L)/(2*L);h=math.sqrt(max(0,l1*l1-x*x));u=d/L;p=V(pol);p=(p-u*p.dot(u));p=p.normalized() if p.length>1e-4 else V((0,0,1))
    return a+u*x+p*h,c
def pal2(a,b,r,m,seg=8):return tubo('palo',[a,b],[r,r],m,seg)
def placa(n,vs,fs,m,g=.012):o=obj(n,vs,fs,m,False);q=o.modifiers.new('g','SOLIDIFY');q.thickness=g;return o
cd=lambda g:(math.cos(math.radians(g)),0,math.sin(math.radians(g)))
# ---------- cabeza ----------
def cabeza(hom,q):
    hz=hom+.2;r=.112;pi=mat('piel',C[q.get('piel','piel')],.6);t=q['casco'];malla=q.get('almofar');oj=mat('ojo','#1c1210',.4)
    tubo('cuello',[(0,0,hom+.0),(.01,0,hz-.06)],[.068,.062],MA() if malla else pi)
    bola('craneo',(.0,0,hz+.015),(r*.98,r*.86,r*1.1),pi);bola('mandibula',(.028,0,hz-.055),(r*.74,r*.66,r*.7),pi)
    cub=t in('litam','yelmoc')
    if not cub:
        tubo('nariz',[(.1,0,hz+.03),(.128,0,hz-.012)],[.012,.021],pi,8)
        for l in(1,-1):bola('ojo',(.093,l*.038,hz+.028),(.011,.015,.009),oj);tubo('ceja',[(.1,l*.016,hz+.05),(.09,l*.06,hz+.05)],[.008,.007],mat('ceja','#2a1a12'),6);bola('oreja',(-.005,l*.098,hz),(.018,.012,.03),pi)
    if q.get('barba') and not cub:
        b=mat('barba',C['barba'],.95,0,'ruido','#1c100a',30,.5);loft('barba',[((x,0,hz+z),(1,0,0),(0,1,0),rx,ry) for x,z,rx,ry in((.05,-.155,.02,.022),(.05,-.13,.05,.05),(.04,-.09,.075,.078),(.022,-.05,.086,.088),(.0,-.02,.09,.094))],b,18)
        for l in(1,-1):tubo('bigote',[(.118,l*.006,hz-.038),(.098,l*.05,hz-.06)],[.012,.008],b,6)
        bola('boca',(.105,0,hz-.055),(.02,.026,.008),mat('labio','#8d4a3a'))
    if malla:
        loft('almofar',[((x,0,hz+z),(1,0,0),(0,1,0),rx,ry) for x,z,rx,ry in((0,-.24,.19,.215),(-.0,-.16,.15,.155),(-.018,-.08,.112,.112),(-.022,.05,.112,.108),(-.01,.11,.09,.085))],MA(),28,False)
        loft('cenefa',[((.03,0,hz-.115),(1,0,0),(0,1,0),.092,.088),((.036,0,hz-.075),(1,0,0),(0,1,0),.082,.08)],MA(),20,False)
    if t in('nasal','rey','casquete','capelina'):
        if t=='capelina':
            torno('capelina',[(.20,.015),(.205,.03),(.135,.07),(.122,.09),(.115,.14),(.08,.19),(.03,.215),(.002,.22)],(0,0,hz),HI())
        else:
            a=1. if t!='casquete' else .8
            torno('casco',[(.124,.04),(.126,.075),(.115,.13),(.083,.13+.06*a),(.04,.13+.105*a),(.004,.13+.13*a)],(.0,0,hz),HI() if t!='casquete' or q.get('cota') else CU(),apl=.92);torno('aro',[(.128,.035),(.133,.05),(.128,.07)],(0,0,hz),OR() if t=='rey' else HI(),apl=.92)
            if t!='casquete':tubo('nasal',[(.13,0,hz+.06),(.142,0,hz-.03)],[.013,.016],HI(),8,1.4)
        if t=='rey':
            torno('corona',[(.136,.055),(.14,.075),(.137,.1)],(0,0,hz),OR(),apl=.92)
            for i in range(8):
                a=2*math.pi*i/8;c=(math.cos(a)*.137,math.sin(a)*.127,hz+.1);tubo('florón',[c,(c[0]*1.05,c[1]*1.05,hz+.165)],[.022,.008],OR(),6);bola('perla',(c[0]*1.06,c[1]*1.06,hz+.17),.012,OR())
    if t=='yelmoc':
        torno('yelmo',[(.118,-.13),(.132,-.05),(.137,.04),(.134,.12),(.12,.165),(.002,.18)],(.008,0,hz),HI(),apl=.92);nn=mat('ojo','#1c1210',.4)
        for l in(1,-1):tubo('visor',[(.146,l*.012,hz+.035),(.112,l*.085,hz+.035)],[.009,.009],nn,6)
        tubo('cruzy',[(.146,0,hz+.12),(.142,0,hz-.11)],[.012,.012],OR(),6);tubo('cruzx',[(.12,.075,hz+.06),(.147,0,hz+.06),(.12,-.075,hz+.06)],[.011]*3,OR(),6)
        for i in range(6):bola('resp',(.128-.008*(i%3),(-.03-.02*(i%3))*(1 if i<3 else -1),hz-.05),.008,nn)
    if t=='tonsura':
        pe=mat('pelo','#4a3020',.95,0,'ruido','#1c100a',30,.5);torno('pelo',[(.118,-.03),(.126,.03),(.12,.075),(.1,.1),(.092,.085)],(-.012,0,hz),pe,apl=.92);c=TE(q.get('capuz','negro'));loft('cogulla',[((x,0,hz+z),(1,0,0),(0,1,0),rx,ry) for x,z,rx,ry in((0,-.27,.21,.25),(-.02,-.19,.16,.18),(-.04,-.12,.125,.13))],c,26,False);tubo('capillo',[(-.12,0,hz-.14),(-.2,0,hz-.2),(-.2,0,hz-.34)],[.07,.075,.02],c,10)
    if t=='capucha':
        c=TE(q.get('capuz','rojo'));loft('capucha',[((x,0,hz+z),(1,0,0),(0,1,0),rx,ry) for x,z,rx,ry in((0,-.25,.2,.235),(-.01,-.16,.14,.15),(-.028,-.07,.112,.118),(-.03,.05,.12,.116),(-.025,.12,.1,.09),(-.04,.165,.04,.04))],c,26);tubo('punta',[(-.06,0,hz+.14),(-.15,0,hz+.09),(-.18,0,hz-.02)],[.06,.035,.015],c,10);tubo('flequillo',[(.088,.06,hz+.075),(.1,0,hz+.082),(.088,-.06,hz+.075)],[.02]*3,mat('barba',C['barba'],.95,0,'ruido','#1c100a',30,.5),8)
    if t=='paja':
        torno('sombrero',[(.26,.045),(.265,.06),(.2,.08),(.125,.095),(.115,.15),(.08,.185),(.002,.195)],(0,0,hz),mat('paja',C['paja'],.95,0,'ruido',C['paja2'],30,.6));torno('cinta',[(.13,.095),(.13,.12)],(0,0,hz),TE('verde'))
    if t in('turbante','litam'):
        cc=q.get('tur','blanco');T=TE(cc,cc+'2');hz0=hz;hz+=.04 if t=='litam' else 0
        torno('casq',[(.108,.03),(.1,.11),(.06,.155),(.002,.17)],(-.005,0,hz),TE('verde') if t=='turbante' and q.get('gorro') else T)
        for i,(z,rr,g) in enumerate([(.05,.1,.036),(.088,.102,.038),(.122,.084,.034)]):
            vs=[(math.cos(a)*rr-.005,math.sin(a)*rr*.94,hz+z+.02*math.sin(a+i*2.1)) for a in arco(0,2*math.pi,21)];tubo('vuelta',vs,[g]*21,T,10)
        tubo('cola',[(-.1,.03,hz+.05),(-.15,.04,hz-.08),(-.14,.05,hz-.24)],[.032,.03,.018],T,10,.5)
        hz=hz0
        if t=='litam':
            loft('velo',[((x,0,hz+z),(1,0,0),(0,1,0),rx,ry) for x,z,rx,ry in((.01,-.24,.15,.17),(.02,-.15,.125,.125),(.026,-.07,.108,.106),(.024,-.03,.108,.104),(.016,-.018,.1,.096))],T,24,False)
            for l in(1,-1):bola('blancoojo',(.09,l*.038,hz+.018),(.012,.021,.012),mat('escl','#e9e0d0'));bola('ojo',(.1,l*.036,hz+.018),(.009,.011,.011),oj)
# ---------- escudo ----------
def escudo(c,nx,tipo,b,cruz=False,color=None):
    c=V(c);nx=V(nx).normalized();lat=V((-nx.y,nx.x,0)).normalized();ar=nx.cross(lat);ar=ar if ar.z>0 else -ar;n=28;co=math.cos;si=math.sin
    if tipo=='cometa':per=lambda a:(.235*si(a)*(1 if co(a)>0 else(1-.62*(-co(a))**1.7)),.26*co(a) if co(a)>0 else .56*co(a))
    elif tipo=='triangular':per=lambda a:(.25*si(a)*(1 if co(a)>0 else(1-.55*(-co(a))**2)),.2*min(1,co(a)*1.6) if co(a)>0 else .42*co(a))
    elif tipo=='adarga':per=lambda a:(.245*si(a),.3*co(a))
    else:per=lambda a:(.25*si(a),.25*co(a))
    def disco(e,off,m,ab=.07):
        vs=[c+nx*(off+ab)];fs=[]
        for q in(.5,.85,1.):
            for i in range(n):x,z=per(2*math.pi*i/n);vs.append(c+lat*x*q*e+ar*z*q*e+nx*(off+ab*(1-q*q)))
        for i in range(n):k=(i+1)%n;fs.append((0,1+i,1+k));fs+=[(1+j*n+i,1+(j+1)*n+i,1+(j+1)*n+k,1+j*n+k) for j in(0,1)]
        o=obj('escudo',vs,fs,m);so=o.modifiers.new('g','SOLIDIFY');so.thickness=.02;so.offset=-1
    if b=='castilla':
        disco(1.,0,CU('cosc') if not cruz else TE('rojo'));disco(.92,.012,TE(color or 'rojo'));H=.2 if tipo=='triangular' else .26;D=.42 if tipo=='triangular' else .56;m=TE('rojo') if cruz else OR()
        for x0,z0,x1,z1 in((0,H*.8,0,-D*.8),(-.19,.03,.19,.03)):
            P=[]
            for u in arco(0,1,9):x=x0+(x1-x0)*u;z=z0+(z1-z0)*u;P.append(c+lat*x+ar*z+nx*(.024+.07*max(0,1-(x/.235)**2-(z/(H if z>0 else D))**2)))
            tubo('banda',P,[.024]*9,m,8)
    elif tipo=='rodela':
        disco(1.,0,HI());disco(.86,.012,TE('verde'));disco(.42,.045,OR(),.03)
    else:
        disco(1.,0,CU('cosc'));disco(.93,.012,mat('ante','#d8b27c',.8,0,'ruido','#b98a52',8,.2))
        for x,z in((.13,0),(-.13,0),(0,.17),(0,-.17)):bola('clavo',c+lat*x+ar*z+nx*.066,.02,OR())
    if b!='castilla':bola('umbo',c+nx*.09,.045,HI())
# ---------- armas ----------
def lanza(p,g,at,ade,pend=None):
    d=V(cd(g));p=V(p);a=p-d*at;q=p+d*ade;tubo('asta',[a,q],[.02,.016],MD(),10);u=V((0,1,0));w=d.cross(u);loft('moharra',[(q+d*z,w,u,rx,ry) for z,rx,ry in((0,.02,.02),(.05,.026,.022),(.1,.05,.014),(.17,.038,.012),(.3,.002,.002))],HI(),12)
    if pend:
        n=9;atr=V((-1,0,0)) if d.z>.5 else V((-.55,0,-.8));baj=-d;vs=[q+atr*(.02+x*.46)+baj*(.05+v*(.24-.17*x)+.03*x)+u*(.06*math.sin(x*7)) for x in arco(0,1,n) for v in(0,1)];placa('pendon',vs,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n-1)],TE(pend),.01)
def espada(p,g,y=0,L=.86):
    d=V(cd(g));d=(d+V((0,y,0))).normalized();p=V(p);u=V((0,1,0));w=d.cross(u);loft('hoja',[(p+d*z,w,u,rx,.011) for z,rx in((.06,.036),(L*.55,.032),(L*.88,.022),(L,.002))],HI(),8);tubo('guarda',[p+d*.055-w*.11,p+d*.055+w*.11],[.016,.016],OR(),8);tubo('puno',[p-d*.07,p+d*.05],[.018,.018],CU('cosc'),8);bola('pomo',p-d*.1,.03,OR())
def jabalina(p,g):
    d=V(cd(g));p=V(p);pal2(p-d*.62,p+d*.7,.013,MD());u=V((0,1,0));loft('punta',[(p+d*(.7+z),d.cross(u),u,rx,.01) for z,rx in((0,.014),(.05,.034),(.2,.002))],HI(),8)
def arcoarma(p,tira,der,alz=0):
    p=V(p);t=.12 if tira else 0;pts=[p+V((x-(t if abs(z)>.4 else t*.4 if abs(z)>.2 else 0),0,z*(1-.12*(t>0)))) for x,z in((-.13,.5),(-.02,.44),(.05,.27),(.03,.08),(.03,-.08),(.05,-.27),(-.02,-.44),(-.13,-.5))]
    tubo('arco',pts,[.01,.015,.02,.021,.021,.02,.015,.01],MD(),8);c=mat('cuerda','#efe6d0');tubo('cuerda',[pts[0],V(der)+V((.05,0,0)),pts[-1]] if tira else [pts[0],pts[-1]],[.005]*(3 if tira else 2),c,6)
    if tira:tubo('flecha',[V(der)+V((.03,0,0)),p+V((.16,0,0))],[.009,.009],MD(),6)
def ballesta(p,g,arm):
    d=V(cd(g));p=V(p);pal2(p-d*.36,p+d*.5,.036,MD());e=p+d*.42;u=V((0,1,0));r=[e+u*y-d*((abs(y)/.44)**2*(.17 if arm else .05)) for y in(-.44,-.24,0,.24,.44)];tubo('verga',r,[.018,.028,.036,.028,.018],mat('cuerno','#5a3c24'),8);c=mat('cuerda','#efe6d0')
    n=p+d*(.08 if arm else .36);tubo('cuerda',[r[0],n,r[-1]],[.006]*3,c,6)
    if arm:pal2(n,e+d*.1,.01,CU('cosc'))
def herramienta(p,g,tipo):
    d=V(cd(g));p=V(p);pal2(p-d*.35,p+d*.55,.017,MD());q=p+d*.5;w=d.cross(V((0,1,0)));w=-w
    if tipo=='hacha':placa('hoja',[q-d*.05,q+d*.05,q+d*.11+w*.17,q-d*.09+w*.17],[(0,1,2,3)],HI(),.03)
    else:placa('azada',[q+V((0,y,0))+w*z-d*z*.25 for z in(0,.22) for y in(-.07,.07)],[(0,1,3,2)],HI(),.016)
# ---------- persona ----------
def persona(q,acc='quieto',k=0,z0=0.,raiz=None):
    """q: ropa y armas; acc y k: gesto y fotograma"""
    b=q.get('b','castilla');mo=z0>0;jin=q.get('jineta');cota=q.get('cota');fa=k/8*2*math.pi;anda=acc=='andar';at=acc in('atacar','trabajar');sn=math.sin(fa) if anda else 0
    bob=abs(math.sin(fa))*.035 if anda and not mo else 0;cad=z0+(.9 if not(at and not mo) else .86)+bob;hom=cad+.5
    a=q.get('arma');lean=0;T=TE(q['tunica'],q.get('tunica2'));man=MA() if cota else acolchado() if q.get('acolcha') else TE(q.get('manga',q['tunica']))
    # manos: der (-y) e izq (+y) relativas al suelo del cuerpo
    H=lambda x,y,z:V((x,y,z+cad-.9));esc=None
    der=H(.10-.2*sn*(not mo),-.30,.93 if not mo else 1.02);izq=H(.22+.2*sn*(not mo),.26,.95 if not mo else 1.02);arm=None
    if q.get('escudo'):izq=H(.27+.05*sn,.27,1.08);esc=[H(.30+.05*sn,.37,1.05 if not mo else 1.12),(.45,1,0)]
    if a=='lanza':
        L=q.get('largol',2.1)
        if at:
            g=([32,10,-7,-9,-2,20] if mo else [40,10,-3,-4,6,30])[k];der=H([.06,-.16,.3,.4,.22,.1][k],-.27,([1.2,1.16,1.1,1.08,1.1,1.12] if mo else [1.12,1.14,1.15,1.13,1.1,1.05])[k]);lean=[0,-5,10,12,6,0][k];arm=lambda:lanza(der,g,L*.38,L*.62,q.get('pend'))
        else:
            g=84 if not anda else(80 if mo else 82+4*sn);der=H(.17,-.30,1.06 if not mo else 1.08);arm=lambda:lanza(der,g,min(L*.45,1.0) if not mo else .55,L-min(L*.45,1.0) if not mo else L-.55,q.get('pend'))
    elif a=='espada':
        if at:
            r=[70,115,62,2,-25,25][k];v=V(cd(r))*.5;der=H(v.x+.02,-.24+[0,0,.02,.08,.12,.02][k],1.4+v.z*.85);g=[95,150,95,8,-32,40][k];lean=[0,-6,4,13,11,3][k];arm=lambda:espada(der,g)
        else:der=H(.26,-.3,1.0+.02*sn);arm=lambda:espada(der,64)
    elif a=='jabalina':
        if at:
            der=H(*[(-.1,-.32,1.55),(-.28,-.3,1.62),(.05,-.28,1.74),(.42,-.22,1.52),(.4,-.2,1.2),(.18,-.28,1.05)][k]);lean=[0,-9,0,14,11,3][k];arm=(lambda:jabalina(der,[24,16,6][k])) if k<3 else None
        else:der=H(.22,-.3,1.1);arm=lambda:jabalina(der,58)
    elif a=='arco':
        if at:
            ti=[.3,.1,-.05,.32,.3,.25][k];izq=H(.56,.06,1.38);der=H(ti,-.06,1.39);tr=k<3;lean=[-1,-3,-4,0,0,0][k];arm=lambda:arcoarma(izq,tr,der)
        else:izq=H(.3+.12*sn*(not mo),.3,1.0);arm=lambda:arcoarma(izq,False,izq)
    elif a=='ballesta':
        if at:
            C0=[(.4,-.04,1.36),(.41,-.04,1.37),(.32,-.04,1.4),(.42,-.02,.86),(.4,-.02,.8),(.4,-.04,1.15)][k];g=[0,0,8,-72,-80,-28][k];ar=k<2 or k>4;lean=[0,0,-5,14,16,4][k]
        else:C0=(.36,-.02,1.12+.02*abs(sn));g=24;ar=True
        c=H(*C0);d=V(cd(g));der=c-d*.18+V((0,-.03,0));izq=c+d*.2+V((0,.03,0));arm=lambda:ballesta(c,g,ar)
    elif a in('baculo','libro'):
        if at:der=H([.2,.24,.3,.34,.3,.24][k],-.24,[1.2,1.45,1.62,1.68,1.6,1.35][k]);izq=H(.34,.2,1.2);lean=[0,2,3,4,3,1][k]
        else:der=H(.2,-.28,1.12);izq=H(.26,.14,1.1)
        def arm():
            if a=='baculo':
                p=der;tubo('asta',[p+V((0,0,-1.05)),p+V((0,0,.72))],[.018,.018],MD(),8);t=p+V((0,0,.72));tubo('cr1',[t+V((0,0,-.03)),t+V((0,0,.32))],[.022,.022],OR(),8);tubo('cr2',[t+V((0,-.12,.18)),t+V((0,.12,.18))],[.022,.022],OR(),8)
            else:
                p=izq+V((.05,0,.03));placa('tapa',[p+V((x,y,z)) for x,y,z in((-.06,-.13,.0),(.1,-.13,.1),(.1,.13,.1),(-.06,.13,.0))],[(0,1,2,3)],CU('cosc'),.05);placa('hojas',[p+V((x,y,z)) for x,y,z in((-.05,-.115,.035),(.09,-.115,.125),(.09,.115,.125),(-.05,.115,.035))],[(0,1,2,3)],mat('papel','#f3ead0',.9),.02)
    elif a=='util':
        tip='azada' if b=='andalus' else 'hacha'
        if at:
            r=[45,80,98,35,-22,-10][k];v=V(cd(r))*.48;der=H(v.x+.06,-.1,1.32+v.z*.85);izq=der+V((.1,.12,-.02));g=[75,115,135,55,-18,-8][k];lean=[2,-4,-7,8,20,14][k];arm=lambda:herramienta(der,g,tip)
        else:der=H(.2,-.24,1.25);arm=lambda:herramienta(der,142,tip)
    if at and q.get('escudo'):izq=H(.34,.14,1.14);esc=[H(.42,.2,1.12),(1,.5,0)]
    # piernas
    cz=MA() if cota else TE(q.get('calza','crema'),q.get('calza2'));bo=CU('cosc')
    for l in(1,-1):
        c=V((0,l*.095,cad-.02))
        if mo:
            r=V((.40,l*.35,cad-.17)) if jin else V((.33,l*.36,cad-.28));t=V((.10,l*.39,cad-.5)) if jin else V((.17,l*.41,cad-.68))
        else:
            ph=fa+(0 if l>0 else math.pi)
            if anda:tx=.33*math.sin(ph);tz=.095+.15*max(0,math.cos(ph))
            elif at:tx,tz=(.27,.095) if l>0 else(-.24,.095)
            else:tx,tz=(.06,.095) if l>0 else(-.05,.095)
            r,t=dos(c,(tx,l*.115,tz),.43,.42,(1,l*.12,0))
        tubo('muslo',[c,r],[.098,.07],cz);tubo('pierna',[r,t],[.068,.047],cz if not(mo and jin) else bo);pu=.02 if not anda else max(0,.1*-math.cos(fa+(0 if l>0 else math.pi)))*0
        tubo('bota',[(t[0]-.03,t[1],t[2]-.02),(t[0]+.05,t[1],t[2]-.055),(t[0]+.17,t[1]+l*.02,t[2]-.06)],[.057,.055,.034],bo)
        if mo:tubo('estribo',[(t[0]+.04,t[1],t[2]-.1),(t[0]+.02,t[1]-l*.05,cad-.05)],[.012,.012],bo,6)
    # tronco: se inclina sobre la cadera
    piv=(0,0,cad);tr=vacio(raiz,piv,(0,math.radians(lean),0));ant=PADRE,PIV;en(tr,piv)
    largo=q.get('largo',.5)
    if mo:largo=min(largo,.42)
    seg=40;abre=.13*abs(sn)*(not mo)+(.1 if at and not mo else .035 if not mo else 0)
    alt=[(cad-largo,.27+abre,.25),(cad-largo*.62,.24+abre*.6,.228),(cad-largo*.25,.2,.205),(cad+.05,.165,.183),(cad+.2,.168,.2),(cad+.36,.172,.222),(cad+.45,.145,.212),(cad+.53,.08,.11)];vs=[];fs=[]
    for j,(z,rx,ry) in enumerate(alt):
        f=max(0,1-j/2.6)
        for i in range(seg):
            u=2*math.pi*i/seg;o=1+.085*f*math.sin(u*9+j*.35)+.03*f*math.sin(u*4);x=math.cos(u)*rx*o;y=math.sin(u)*ry*o;z2=z
            if mo and j<3:y*=1.5-.17*j;x*=1.12;z2=z+.2*(1-j/3)*(1-abs(math.sin(u)))
            vs.append((x+(.02 if j>3 else 0),y,z2))
    for j in range(len(alt)-1):
        for i in range(seg):h=(i+1)%seg;fs.append((j*seg+i,j*seg+h,(j+1)*seg+h,(j+1)*seg+i))
    if q.get('acolcha') and not q.get('sobre'):T=acolchado()
    obj('tunica',vs,fs,T,True,1)
    if not mo:
        if cota:loft('faldon',[((0,0,z),(1,0,0),(0,1,0),rx+abre,ry) for z,rx,ry in((cad-largo-.07,.262,.242),(cad-largo+.1,.24,.225))],MA(),30,False)
        if q.get('orla'):loft('orla',[((0,0,z),(1,0,0),(0,1,0),rx+abre,ry) for z,rx,ry in((cad-largo-.012,.302,.28),(cad-largo+.045,.292,.27))],OR() if q['orla']=='oro' else TE(q['orla']),40,False)
    if q.get('falda'):loft('falda',[((0,0,z),(1,0,0),(0,1,0),rx+abre*.7,ry) for z,rx,ry in((cad-.3,.262,.25),(cad-.12,.215,.222),(cad+.06,.176,.196))],TE(q['falda']),30,False)
    if q.get('cruz'):tubo('cz1',[(.192,0,cad+.4),(.2,0,cad+.12)],[.022,.022],TE('rojo'),6);tubo('cz2',[(.185,.09,cad+.3),(.2,0,cad+.3),(.185,-.09,cad+.3)],[.022]*3,TE('rojo'),6)
    if q.get('banda'):tubo('banda',[(-.12,.17,cad+.47),(.13,.16,cad+.4),(.205,0,cad+.24),(.15,-.16,cad+.08)],[.03]*4,TE(q['banda']) if q['banda']!='oro' else OR(),8,.5)
    loft('cinto',[((.01,0,z),(1,0,0),(0,1,0),.178,.194) for z in(cad+.03,cad+.085)],TE(q['cinto']) if q.get('cinto') else CU('cosc'),28,False);bola('hebilla',(.185,0,cad+.058),(.018,.03,.03),OR())
    pm=mat('piel',C[q.get('piel','piel')],.6)
    for l,m in((-1,der),(1,izq)):
        s=V((.02,l*.205,hom-.035));cdo,m=dos(s,m,.29,.29,(-.55,l*.75,-.8));tubo('brazo',[s,cdo],[.083,.063],man);tubo('ante',[cdo,s+(m-s) if False else m],[.062,.045],man);bola('mano',m,(.05,.046,.05),MA() if cota else pm);bola('hombro',s-V((0,l*.012,.01)),(.09,.088,.092),man if not q.get('sobre') or cota else T)
    cabeza(hom,q)
    if q.get('capa'):
        vs=[];fs=[];n=17;f=9;col0=q['capa'];vu=.16*(1 if anda else 0)*(1.6 if mo else 1)
        for j in range(f):
            e=j/(f-1);z=hom+.03-e*(.98 if not mo else .72)+e*e*vu*.7;R=.17+e*(.17 if not mo else .22)
            for i in range(n):u=math.pi*(.5+1.0*i/(n-1));o=1+.09*e*math.sin(i*1.7+e*2+fa);vs.append((math.cos(u)*R*o*1.05-e*e*(.1+vu if not mo else .22+vu),math.sin(u)*(R+.06)*o,z))
        for j in range(f-1):
            for i in range(n-1):fs.append((j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i))
        o=obj('capa',vs,fs,TE(col0,q.get('capa2')),True,1);so=o.modifiers.new('g','SOLIDIFY');so.thickness=.016
        if q.get('cruz'):tubo('cc1',[(-.27 if not mo else -.27,0,hom-.18),(-.36,0,hom-.5)],[.03,.03],TE('rojo'),6,.6);tubo('cc2',[(-.27,.11,hom-.3),(-.315,0,hom-.3),(-.27,-.11,hom-.3)],[.03]*3,TE('rojo'),6,.6)
    if q.get('carcaj'):
        tubo('carcaj',[(-.16,-.1,hom-.45),(-.2,.08,hom+.05)],[.05,.062],CU(),12)
        for i in range(5):tubo('astil',[(-.2,.08+(i-2)*.018,hom+.02),(-.215,.1+(i-2)*.024,hom+.2)],[.006,.02],mat('pluma','#f1ead8') if i%2 else TE('rojo'),6)
    if a=='jabalina':
        for i in(0,1):pal2((-.16,-.2+i*.05,cad+.0),(-.3,-.16+i*.05,cad+1.0),.012,MD());
    if arm:arm()
    if esc:escudo(esc[0],esc[1],q['escudo'],b,q.get('cruz'),q.get('colesc'))
    en(*ant)
# ---------- monturas ----------
def patas(m,cs,g,anda,fa,reps):
    for x,l,ph,tras in reps:
        y=l*.15;sw=math.sin(fa+ph)*.34 if anda else(.05 if l>0 else -.06);alz=max(0,math.cos(fa+ph))*.22 if anda else 0
        if tras:a=V((x+.09,y,.78));f=V((x-.02+sw,y,.14+alz));kn,f=dos(a,f,.37,.36,(-1,0,.1));pts=[(x,y,1.0),a,kn,f];rs=[.15,.115,.06,.045]
        else:a=V((x+.02,y,.8));f=V((x+.03+sw,y,.14+alz*1.1));kn,f=dos(a,f,.35,.35,(1,0,.1));pts=[(x,y,1.0),a,kn,f];rs=[.12,.09,.058,.044]
        tubo('pata',pts,[r*g for r in rs],m,14);torno('pezuna',[(.066,-.135),(.06,-.07),(.048,-.0)],(f.x+.015,y,f.z),cs)
def caballo(pel,cri,gual=None,manta=None,orla='oro',acc='quieto',k=0):
    m=mat('pelo'+pel,C[pel],.7,0,'ruido',{'tordo':'#b9b2a6','castano':'#33211a','bayo':'#6b3d24'}.get(pel,C['cuero']),5,.12);cr=mat('crin'+cri,C[cri],.9,0,'ruido','#120a06',24,.5);cs=mat('casco2','#2a1c14',.5);anda=acc=='andar';fa=k/8*2*math.pi
    Y=(0,1,0);Z=(0,0,1);g=1.;cb=.035*math.sin(fa*2) if anda else 0
    loft('cuerpo',[((x,0,z),Y,Z,ry,rz) for x,z,ry,rz in((-.80,1.10,.05,.08),(-.76,1.09,.17,.2),(-.62,1.08,.26,.29),(-.38,1.06,.285,.31),(-.1,1.02,.285,.31),(.18,1.02,.27,.31),(.42,1.05,.245,.31),(.58,1.08,.18,.25),(.68,1.1,.08,.13))],m,26,True,1)
    h=lambda x,z:(x+cb*.5*(z-1.1),0,z+cb*(z-1.1)*1.4)
    loft('cuello',[(h(*c),Y,d,ry,rd) for c,d,ry,rd in(((.46,1.16),(.75,0,-.66),.16,.27),((.62,1.36),(.8,0,-.6),.12,.205),((.77,1.56),(.85,0,-.5),.095,.16),((.87,1.7),(.9,0,-.4),.085,.125),((.93,1.78),(1,0,-.1),.07,.09))],m,22,True,1)
    loft('testa',[(h(*c),Y,d,ry,rd) for c,d,ry,rd in(((.86,1.8),(.5,0,.86),.07,.09),((.95,1.75),(.5,0,.86),.088,.125),((1.06,1.64),(.55,0,.83),.075,.1),((1.17,1.5),(.6,0,.8),.058,.075),((1.24,1.41),(.6,0,.8),.056,.066),((1.27,1.37),(.6,0,.8),.03,.04))],m,18,True,1)
    oj=mat('ojo','#1c1210',.3)
    for l in(1,-1):
        e=h(.86,1.86);tubo('oreja',[(e[0],l*.05,e[2]),(e[0]+.01,l*.062,e[2]+.11)],[.032,.008],m,8);e=h(1.0,1.74);bola('ojoc',(e[0],l*.082,e[2]),.02,oj);e=h(1.25,1.42);bola('ollar',(e[0],l*.045,e[2]),.014,cs)
    patas(m,cs,g,anda,fa,[(.44,1,0,0),(.44,-1,math.pi,0),(-.60,1,math.pi,1),(-.60,-1,0,1)])
    tubo('crines',[h(*c) for c in((.90,1.9),(.78,1.84),(.66,1.7),(.54,1.52),(.42,1.38))],[.04,.062,.07,.066,.04],cr,10,.62);tubo('flequillo',[h(.92,1.9),h(1.02,1.8)],[.035,.012],cr,8)
    v=.12 if anda else 0;tubo('cola',[(-.78,0,1.17),(-.93-v*.5,0,1.1),(-1.0-v,.03*math.sin(fa)+.02,.85+v*.5),(-.98-v*1.6,.05*math.sin(fa)+.03,.5+v),(-.95-v*1.8,.05*math.sin(fa),.36+v)],[.045,.07,.085,.07,.02],cr,12)
    O=OR() if orla=='oro' else TE(orla)
    if gual:
        n=30;vs=[];fs=[];xs=arco(-.80,.66,13);on=lambda x:.022*math.sin(x*22+(fa*2 if anda else 0))+(.05*math.sin(x*4+fa) if anda else 0)
        for x in xs:
            for i in range(n):
                a=math.pi*(-.14+1.28*i/(n-1));yy=math.cos(a);zz=math.sin(a)
                if i<6 or i>=n-6:t=(6-i if i<6 else i-(n-7))/6;b=1.08-.12-t*.52;yv=(1 if yy>0 else -1)*(.345+.05*t+on(x)*t)
                else:yv=yy*.345;b=1.08+zz*.35
                vs.append((x,yv,b))
        for j in range(len(xs)-1):
            for i in range(n-1):fs.append((j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i))
        o=obj('gualdrapa',vs,fs,TE(gual),True,1);so=o.modifiers.new('g','SOLIDIFY');so.thickness=.015
        for l in(1,-1):tubo('orlag',[(x,l*(.4+on(x)*(l if False else 1)*(1 if l>0 else -1)*(l)),.45) for x in arco(-.8,.66,24)],[.022]*24,O,8)
        loft('pechera',[(h(*c),Y,d,ry,rd) for c,d,ry,rd in(((.44,1.14),(.75,0,-.66),.185,.3),((.62,1.36),(.8,0,-.6),.14,.232),((.75,1.53),(.85,0,-.5),.115,.19))],TE(gual),22,False,1)
    elif manta:
        n=20;vs=[(x,math.cos(a)*.335,1.05+math.sin(a)*.35) for x in arco(-.42,.24,6) for a in arco(-.35,math.pi+.35,n)];o=obj('manta',vs,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(5) for i in range(n-1)],TE(manta));so=o.modifiers.new('g','SOLIDIFY');so.thickness=.015
        for l in(1,-1):tubo('orlam',[(x,l*.31,.93) for x in arco(-.42,.24,4)],[.018]*4,O,6)
    loft('silla',[((x,0,1.36+z),Y,Z,ry,rz) for x,z,ry,rz in((-.34,.13,.13,.05),(-.28,.06,.2,.06),(-.1,.02,.2,.05),(.08,.04,.18,.06),(.14,.12,.11,.05))],CU(),18)
    e=h(1.16,1.47);f=h(.8,1.38)
    for l in(1,-1):tubo('rienda',[(e[0],l*.07,e[2]),(f[0],l*.17,f[2]),(.28,l*.14,1.5)],[.011]*3,CU('cosc'),6)
    e=h(1.1,1.575);tubo('cabezada',[(e[0],math.cos(a)*.085,e[2]+math.sin(a)*.09) for a in arco(0,2*math.pi,13)],[.012]*13,CU('cosc'),6)
    if not gual:tubo('petral',[(.1,.29,1.1),(.5,.255,1.02),(.7,0,1.0),(.5,-.255,1.02),(.1,-.29,1.1)],[.018]*5,CU('cosc'),8)
def camello(manta='teja',acc='quieto',k=0):
    m=mat('pelocam',C['camel'],.85,0,'ruido','#a87d4c',7,.25);osc=mat('pelocam2','#8f6a40',.9);anda=acc=='andar';fa=k/8*2*math.pi;Y=(0,1,0);Z=(0,0,1);cb=.04*math.sin(fa*2) if anda else 0
    loft('cuerpo',[((x,0,z),Y,Z,ry,rz) for x,z,ry,rz in((-.82,1.38,.05,.08),(-.76,1.38,.17,.2),(-.55,1.4,.25,.27),(-.2,1.42,.29,.32),(.15,1.38,.28,.33),(.45,1.36,.24,.3),(.62,1.38,.16,.2),(.7,1.4,.07,.1))],m,26,True,1)
    loft('giba',[((-.18,0,z),(1,0,0),Y,rx,ry) for z,rx,ry in((1.6,.36,.22),(1.76,.27,.17),(1.9,.15,.1),(1.97,.04,.03))],m,18,True,1)
    tubo('cuello',[(.55,0,1.38),(.86,0,1.24+cb),(1.08,0,1.42+cb),(1.14,0,1.78+cb),(1.17,0,2.05+cb)],[.17,.125,.1,.085,.085],m,16);tubo('testa',[(1.12,0,2.12+cb),(1.3,0,2.1+cb),(1.5,0,2.0+cb),(1.55,0,1.97+cb)],[.095,.095,.07,.055],m,14)
    for l in(1,-1):tubo('oreja',[(1.1,l*.07,2.2+cb),(1.06,l*.1,2.27+cb)],[.03,.01],m,8);bola('ojoc',(1.31,l*.083,2.13+cb),.018,mat('ojo','#1c1210',.3))
    for x,l,ph,tras in((.46,1,0,0),(.46,-1,math.pi,0),(-.58,1,.2,1),(-.58,-1,math.pi+.2,1)):
        y=l*.15;sw=math.sin(fa+ph)*.38 if anda else(.04 if l>0 else -.05);al=max(0,math.cos(fa+ph))*.2 if anda else 0;a=V((x,y,1.12));kn,f=dos(a,(x+sw,y,.1+al),.53,.53,(-1 if tras else 1,0,0));tubo('pata',[(x,y,1.36),a,kn,f],[.14,.1,.065,.048],m,14);bola('pie',(f.x+.03,y,f.z-.05),(.095,.075,.045),osc)
    tubo('cola',[(-.8,0,1.42),(-.9,0,1.2),(-.88,0,.95)],[.03,.025,.05],m,8)
    n=20;vs=[(x,math.cos(a)*.34,1.42+math.sin(a)*(.36 if a>0 else .5)) for x in arco(-.5,.3,6) for a in arco(-.6,math.pi+.6,n)];o=obj('manta',vs,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(5) for i in range(n-1)],TE(manta));so=o.modifiers.new('g','SOLIDIFY');so.thickness=.02
    loft('silla',[((x,0,1.8+z),Y,Z,ry,rz) for x,z,ry,rz in((-.3,.22,.12,.05),(-.22,.1,.19,.07),(0,.02,.2,.07),(.16,.1,.17,.07),(.22,.24,.08,.05))],CU(),18);tubo('rienda',[(1.5,.05,1.98+cb),(1.0,.15,1.7),(.35,.12,1.95)],[.011]*3,CU('cosc'),6)
# ---------- almajaneque ----------
def maquina(b,acc,k,raiz):
    m=MD();m2=mat('madera2','#7f5a34',.7,0,'ruido',C['cuero'],10,.2);roto=[.08,.3,.6,.85,1][k] if acc=='morir' else 0;zt=1.75*(1-roto*.72);gi=k/8*math.pi/2 if acc=='andar' else 0;hc=mat('cuerdag','#e2d3a8',.9)
    for s in(1,-1):
        y=s*.42;pal2((-.95,y,.3),(.95,y,.3),.065,m2);pal2((-.6,y,.3),(roto*.4,s*.28,zt),.055,m);pal2((.6,y,.3),(roto*.4,s*.28,zt),.055,m);pal2((-.33,s*.36,.3+zt*.42),(.33,s*.36,.3+zt*.42),.04,m2)
        for x in(-.72,.72):
            c=V((x,s*.56,.3-roto*.06));torno('rueda',[(.3,-.045),(.3,.045)],(0,0,0),m2,(1,0,0),(0,1,0)).rotation_euler=(math.pi/2,0,0);bpy.context.view_layer.update();o=col.objects[-1];o.location=c-PIV
            for i in range(4):u=gi+i*math.pi/4;d=V((math.cos(u)*.27,0,-math.sin(u)*.27));pal2(c-d+V((0,s*.05,0)),c+d+V((0,s*.05,0)),.022,m)
            bola('cubo',c+V((0,s*.06,0)),.055,HI())
    for x in(-.9,.9):pal2((x,-.5,.3),(x,.5,.3),.055,m2)
    pal2((roto*.4,-.36,zt),(roto*.4,.36,zt),.06,m2);an=-32
    if acc=='atacar':an=[-32,-38,5,70,84,30][k]
    if acc=='andar':an=-26+3*math.sin(k/8*2*math.pi)
    d=V(cd(180-an*(1-roto)));P=V((roto*.4,0,zt+.06));lar=P+d*1.45;cor=P-d*.55;tubo('viga',[cor,P,lar],[.075,.07,.035],m,10)
    if acc=='atacar' and k in(2,3):h=lar+V((-.42,0,-.2) if k==2 else(-.12,0,.45))
    else:h=V((lar.x+.12,0,max(.2,lar.z-.4)))
    pal2(lar,h,.012,hc,6)
    if acc in('quieto','andar') or acc=='atacar' and k<3:bola('piedra',h,.12,mat('piedra',C['gris'],.95,0,'ruido','#7f7567',6,.5))
    if b=='castilla':
        q=cor+V((0,0,-.3));placa('caja',[q+V((x,y,z)) for z in(-.22,.2) for x,y in((-.2,-.2),(.2,-.2),(.2,.2),(-.2,.2))],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m2,.03)
    else:
        pal2(cor+V((0,-.22,0)),cor+V((0,.22,0)),.035,m2)
        for y in(-.18,-.06,.06,.18):pal2(cor+V((0,y,0)),(cor.x+.3,y*2.2,max(.5,cor.z-.95)),.011,hc,6)
    if roto<.5:
        p=P+V((0,.3,0));pal2(p,p+V((0,0,.85)),.018,m);n=8;vs=[p+V((-.02-x*.5,.05*math.sin(x*7),.82-v*(.3-.12*x))) for x in arco(0,1,n) for v in(0,1)];placa('bandera',vs,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n-1)],TE('rojo' if b=='castilla' else 'verde'),.01)
    if acc!='morir':
        q=dict(FIG['aldeano_'+b[0]]);q.update(arma=None,tunica='rojo' if b=='castilla' else 'verde',casco='casquete' if b=='castilla' else 'turbante');ex=vacio(raiz,(-1.0 if b=='castilla' else .95,-.78,0));a=PADRE,PIV;en(ex);persona(q,'andar' if acc=='andar' else 'quieto',k if acc=='andar' else 0,0,ex);en(*a)
def rueda4(m,m2,xs,yy,gi,R=.32,cz=.32):
    for x in xs:
        for s in(1,-1):
            c=V((x,s*yy,cz));torno('rueda',[(R,-.05),(R,.05)],(0,0,0),m2,(1,0,0),(0,1,0)).rotation_euler=(math.pi/2,0,0);bpy.context.view_layer.update();o=col.objects[-1];o.location=c-PIV
            for i in range(4):u=gi+i*math.pi/4;d=V((math.cos(u)*(R-.03),0,-math.sin(u)*(R-.03)));pal2(c-d+V((0,s*.055,0)),c+d+V((0,s*.055,0)),.024,m)
            bola('cubo',c+V((0,s*.07,0)),.06,HI())
def bandera(p,b,m,h=.9):
    pal2(p,p+V((0,0,h)),.018,m);n=8;vs=[p+V((-.02-x*.55,.05*math.sin(x*7),h-.03-v*(.32-.12*x))) for x in arco(0,1,n) for v in(0,1)];placa('bandera',vs,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n-1)],TE('rojo' if b=='castilla' else 'verde'),.01)
def ariete(b,acc,k):
    m=MD();m2=mat('madera2','#7f5a34',.7,0,'ruido',C['cuero'],10,.2);ro=[.05,.25,.55,.8,1][k] if acc=='morir' else 0;gi=k/8*math.pi/2 if acc=='andar' else 0;cu=mat('crudo','#c79f70',.9,0,'ruido','#8d6a44',5,.6);H=1.75*(1-.6*ro)
    for s in(1,-1):pal2((-1.35,s*.55,.42),(1.35,s*.55,.42),.08,m2)
    for x in(-1.2,0,1.2):pal2((x,-.55,.42),(x,.55,.42),.06,m2)
    rueda4(m,m2,(-.95,.95),.68,gi)
    for x in(-1.2,-.4,.4,1.2):
        for s in(1,-1):pal2((x,s*.55,.42),(x+.3*ro,s*.1*(1+4*ro),H),.05,m)
    pal2((-1.45+.3*ro,0,H),(1.45+.3*ro,0,H),.06,m2)
    for s in(1,-1):   # tejadillo de cueros
        n=9
        for i in range(n):
            x0=-1.45+2.9*i/n;x1=x0+2.9/n*1.06;c=cu if i%3 else TE('rojo' if b=='castilla' else 'verde') if i==4 else mat('crudo2','#a97c50',.9,0,'ruido','#7a5636',6,.5);placa('cuero',[(x0+.3*ro,s*.02,H+.05),(x1+.3*ro,s*.02,H+.05),(x1,s*.72,H*.55),(x0,s*.72,H*.55+.03*(i%2))],[(0,1,2,3)],c,.035)
    dx=[0,-.35,-.6,.1,.65,.35][k] if acc=='atacar' else 0
    if ro<.5:
        tubo('viga',[(-1.5+dx,0,.95),(1.7+dx,0,.95)],[.13,.13],m,14);torno('cabeza',[(.15,-.05),(.17,.12),(.13,.26),(.03,.32)],(0,0,0),HI(),(0,1,0),(0,0,1));o=col.objects[-1];bpy.context.view_layer.update();o.rotation_euler=(0,math.pi/2,0);o.location=V((1.7+dx,0,.95))-PIV
        for x in(-.8,.8):pal2((x+dx*.3,0,1.0),(x,0,H-.05),.014,mat('cuerdag','#e2d3a8',.9),6)
        bandera(V((-1.3,0,H)),b,m)
def trueno(b,acc,k,raiz):
    m=MD();m2=mat('madera2','#7f5a34',.7,0,'ruido',C['cuero'],10,.2);ro=[.05,.25,.55,.8,1][k] if acc=='morir' else 0;gi=k/8*math.pi/2 if acc=='andar' else 0;fe=mat('hierroN','#5b5f66',.45,.9,'ruido','#33363b',9,.15);rc=[0,0,-.28,-.2,-.1,-.04][k] if acc=='atacar' else 0;z=.72*(1-.55*ro)
    # lecho de vigas sobre un carretón bajo de ruedas macizas: las cureñas de rueda grande son del siglo XV
    for s in(1,-1):pal2((-1.15+rc,s*.24,.42),(1.0+rc,s*.24,.42),.1,m2)
    for x in(-.95,-.1,.8):pal2((x+rc,-.42,.4),(x+rc,.42,.4),.075,m2)
    for x in(-.45,.55):pal2((x+rc,-.3,z-.12),(x+rc,.3,z-.12),.07,m)
    for x in(-.75,.65):
        for s in(1,-1):
            torno('rueda',[(.2,-.05),(.2,.05)],(0,0,0),m2,(1,0,0),(0,1,0)).rotation_euler=(math.pi/2,0,0);bpy.context.view_layer.update();o=col.objects[-1];o.location=V((x+rc,s*.5,.2))-PIV
    an=math.radians(9);d=V((math.cos(an),0,math.sin(an)));p=V((-.55+rc,0,z));u=V((0,1,0));w=d.cross(u)
    loft('tubo',[(p+d*t,w,u,r,r) for t,r in((-.05,.02),(-.02,.15),(.1,.185),(.5,.18),(.55,.15),(1.45,.14),(1.5,.185),(1.62,.185),(1.63,.1),(1.5,.09))],fe,20)
    for t in(.12,.5,.85,1.2,1.52):loft('aro',[(p+d*(t+q),w,u,r,r) for q,r in((-.03,.19),(0,.205),(.03,.19))],HI() if t in(.12,1.52) else fe,20,False)
    if acc=='atacar' and k in(2,3):
        hu=mat('humo','#e9e2d6' if k==3 else '#ffb24a',1.)
        for i in range(9):bola('h',p+d*(1.75+.1*i)+V((0,.09*math.sin(i*2.1)*(1+i*.2),.05*i*.6+.07*math.cos(i*1.7))),.08+.02*i+(.05 if k==3 else 0),hu)
    for i,(x,y) in enumerate(((-1.0,.55),(-.82,.62),(-.92,.44))):bola('bolano',(x,y,.1),.1,mat('piedra',C['gris'],.95,0,'ruido','#7f7567',6,.5))
    if ro<.5:bandera(V((-.9+rc,-.3,.35)),b,m,1.25)
    if acc!='morir':
        q=dict(FIG['aldeano_'+b[0]]);q.update(arma=None,tunica='rojo' if b=='castilla' else 'verde',casco='casquete' if b=='castilla' else 'turbante');ex=vacio(raiz,(-.95,-.75,0));a=PADRE,PIV;en(ex);persona(q,'andar' if acc=='andar' else 'quieto',k if acc=='andar' else 0,0,ex);en(*a)
# ---------- nave ----------
def nave(acc,k,mo=0):
    G1=(lambda:mat('oroT','#e0ab3a',.9,0,'tela','#c48f28')) if not mo else (lambda:mat('blT','#efe8d4',.9,0,'tela','#cfc6ac'));R1=(lambda:TE('rojo')) if not mo else (lambda:TE('verde'))
    m=MD();m2=mat('madera2','#7f5a34',.7,0,'ruido',C['cuero'],10,.2);cu=mat('cubierta','#c69a63',.8,0,'ruido','#a77c4a',9,.2);n=26;p=14;vs=[];fs=[]
    b=lambda u:1.28*max(.02,1-abs(u)**2.6);q=lambda u:-.35+.55*abs(u)**3;z=lambda u:.95+.75*abs(u)**2.4+(.25 if u<0 else 0)*abs(u)**2
    for i in range(n):
        u=-1+2*i/(n-1)
        for j in range(p):a=-math.pi/2+math.pi*j/(p-1);h=max(0,math.cos(a));vs.append((u*4.4,math.sin(a)*b(u)*(1-.12*h),z(u)-(z(u)-q(u))*h**.75))
    for i in range(n-1):
        for j in range(p-1):fs.append((i*p+j,i*p+j+1,(i+1)*p+j+1,(i+1)*p+j))
    o=obj('casco',vs,fs,m2,True);so=o.modifiers.new('g','SOLIDIFY');so.thickness=.07
    for l in(1,-1):
        for dz,mm,g in((0,OR(),.06),(-.28,R1(),.055)):tubo('regala',[(u*4.4,l*b(u)*(1.02 if dz else 1),z(u)+dz) for u in arco(-.97,.97,24)],[g]*24,mm,6)
    d=[(u*4.4,l*b(u)*.95,z(u)-.3) for u in arco(-.93,.93,16) for l in(-1,1)];placa('cub',d,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(15)],cu,.04)
    # castillo de popa y escudos en la borda
    for x0,x1,w,zz in((-4.0,-2.6,.72,1.75),):
        c=[(x,y,zt) for zt in(zz-.35,zz+.15) for x,y in((x0,-w*.6),(x1,-w),(x1,w),(x0,w*.6))];placa('cast',c,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,.06);placa('castc',[(x0,-w*.6,zz-.1),(x1,-w,zz-.1),(x1,w,zz-.1),(x0,w*.6,zz-.1)],[(0,1,2,3)],cu,.05)
    for l in(1,-1):
        for i,u in enumerate(arco(-.42,.5,7)):
            e=vacio(None);x,y,zz=u*4.4,l*(b(u)+.09),z(u)-.06;torno('esc',[(.25,-.02),(.25,.02),(.12,.07),(.002,.09)],(0,0,0),R1() if i%2 else OR(),(1,0,0),(0,0,1 if l<0 else -1));o=col.objects[-1];o.location=V((x,y,zz))-PIV
            col.objects.unlink(e);bpy.data.objects.remove(e)
        if acc=='andar':
            for u in arco(-.5,.45,9):pal2((u*4.4,l*b(u),z(u)-.4),(u*4.4-.5,l*(b(u)+1.5),.02),.028,m,6)
    # mástiles y velas latinas con las barras de Aragón
    for x,h,L,t in((.9,4.6,5.2,0),(-1.7,3.5,3.7,1)):
        pal2((x,0,.5),(x,0,h),.075,m);A=V((x+L*.42,-.1,h*.55));B=V((x-L*.5,-.1,h+L*.2));tubo('entena',[A,(A+B)/2,B],[.04,.06,.03],m,8)
        if acc=='andar':
            E=V((x-L*.52,-.5,1.35));nb=9
            for i in range(nb):
                f0,f1=i/nb,(i+1)/nb;w=[];
                for f in(f0,f1):
                    P=A+(B-A)*f;Q=A+(E-A)*f
                    for v in arco(0,1,7):r=P+(Q-P)*v;w.append(r+V((0,-.55*math.sin(math.pi*v)*math.sin(math.pi*min(1,f+.1)),0)))
                o=obj('vela',w,[(j,j+1,j+8,j+7) for j in range(6)],G1() if i%2==0 else R1(),True);so=o.modifiers.new('g','SOLIDIFY');so.thickness=.015
        else:tubo('aferrada',[A+(B-A)*f+V((0,-.06,-.1)) for f in arco(.08,.94,9)],[.05]+[.12]*7+[.04],mat('lona','#e9dcbd',.95,0,'tela','#cdbd97'),8)
        g=6;w=[V((x-.05-1.1*f,.08*math.sin(f*6),h+.32-.05*f-v*(.42-.1*f))) for f in arco(0,1,g) for v in(0,1)]
        pal2((x,0,h),(x,0,h+.4),.03,m);
        for i in range(g-1):placa('flam',[w[2*i],w[2*i+1],w[2*i+3],w[2*i+2]],[(0,1,2,3)],G1() if i%2==0 else R1(),.01)
    for u,j in((-.3,0),(.12,1),(.35,2)):
        for l in(1,-1):
            c=V((u*4.4+j*.1,l*.45,z(u)-.28));tubo('gente',[c,c+V((0,0,.75))],[.17,.13],R1() if (j+l)%2 else G1(),8);bola('cab',c+V((0,0,.93)),(.13,.12,.15),HI())
# ---------- barcos de la partida libre ----------
def barco(tipo,acc,mo):
    P={'pesquero':dict(L=2.0,B=.78,H=.62,rem=2,pal=[(.15,2.5,2.9)],gen=2),
       'tarida':dict(L=3.7,B=1.42,H=1.05,rem=7,pal=[(.7,4.1,4.9)],gen=0,pop=1),
       'galera':dict(L=4.7,B=.86,H=.72,rem=15,pal=[(1.1,4.0,5.0),(-1.5,3.2,3.5)],gen=6,pop=1,esp=1,esc=1),
       'coca':dict(L=3.7,B=1.38,H=1.7,rem=0,pal=[(.05,5.4,3.9)] if not mo else [(1.0,4.9,5.4),(-1.5,3.9,3.9)],gen=5,pop=2,pro=1,cua=not mo)}[tipo]
    L,B,H=P['L'],P['B'],P['H'];CL=lambda:mat('blT','#efe8d4',.9,0,'tela','#cfc6ac');R1=(lambda:TE('rojo')) if not mo else (lambda:TE('verde'))
    m=MD();m2=mat('madera2' if tipo!='coca' else 'madera3','#7f5a34' if tipo!='coca' else '#6d4a2b',.7,0,'ruido',C['cuero'],10,.2);cu=mat('cubierta','#c69a63',.8,0,'ruido','#a77c4a',9,.2);n=26;p=14;vs=[];fs=[]
    ex=3.4 if tipo in('coca','tarida') else 2.4;b=lambda u:B*max(.02,1-abs(u)**ex);q=lambda u:-.35+.5*abs(u)**3;z=lambda u:H+(.55 if tipo!='galera' else .42)*abs(u)**2.4*(1.35 if u<0 else 1)
    for i in range(n):
        u=-1+2*i/(n-1)
        for j in range(p):a=-math.pi/2+math.pi*j/(p-1);h=max(0,math.cos(a));vs.append((u*L,math.sin(a)*b(u)*(1-.12*h),z(u)-(z(u)-q(u))*h**.75))
    for i in range(n-1):
        for j in range(p-1):fs.append((i*p+j,i*p+j+1,(i+1)*p+j+1,(i+1)*p+j))
    o=obj('casco',vs,fs,m2,True);so=o.modifiers.new('g','SOLIDIFY');so.thickness=.07
    for l in(1,-1):
        for dz,mm,g in((0,CL() if tipo!='pesquero' else m,.055),(-.26,R1(),.06)):tubo('regala',[(u*L,l*b(u)*(1.02 if dz else 1),z(u)+dz) for u in arco(-.97,.97,24)],[g]*24,mm,6)
        if tipo=='coca':tubo('cinta',[(u*L,l*b(u)*.98,z(u)-.75) for u in arco(-.93,.93,20)],[.05]*20,m,6)
    d=[(u*L,l*b(u)*.95,z(u)-(.3 if tipo!='coca' else .42)) for u in arco(-.93,.93,16) for l in(-1,1)];placa('cub',d,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(15)],cu,.04)
    def caja(x0,x1,w0,w1,z0,z1,alm):
        c=[(x,y,zt) for zt in(z0,z1) for x,y in((x0,-w0),(x1,-w1),(x1,w1),(x0,w0))];placa('cast',c,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,.07);placa('castc',[(x0,-w0,z1-.28),(x1,-w1,z1-.28),(x1,w1,z1-.28),(x0,w0,z1-.28)],[(0,1,2,3)],cu,.05)
        if alm:
            for (ax,ay),(bx,by) in(((x0,-w0),(x1,-w1)),((x1,w1),(x0,w0)),((x0,w0),(x0,-w0)),((x1,-w1),(x1,w1))):
                for i in range(4):f=(i+.5)/4;x=ax+(bx-ax)*f;y=ay+(by-ay)*f;tubo('alm',[(x,y,z1),(x,y,z1+.24)],[.085,.085],R1() if i%2 else CL(),4)
    if P.get('pop')==1:caja(-L*.92,-L*.62,b(-.92)*1.0,b(-.62)*.9,z(-.8)-.3,z(-.8)+.38,0)
    if P.get('pop')==2:caja(-L*.98,-L*.5,B*.62,B*.92,z(-.75)-.2,z(-.75)+.95,1)
    if P.get('pro'):caja(L*.6,L*.99,B*.78,B*.42,z(.8)-.1,z(.8)+.72,1)
    if P.get('esp'):tubo('espolon',[(L*.96,0,H+.2),(L*1.12,0,H+.2),(L*1.24,0,H+.24)],[.1,.07,.03],mat('hierrob','#8d8f93',.4,.8),8)
    if P.get('esc'):
        for l in(1,-1):
            for i,u in enumerate(arco(-.5,.62,11)):
                x,y,zz=u*L,l*(b(u)+.07),z(u)+.02;bola('esc',V((x,y,zz)),(.17,.045,.17),R1() if i%2 else CL())
    if P['rem']:
        for l in(1,-1):
            for u in arco(-.55,.62,P['rem']):
                if acc=='andar':pal2((u*L,l*b(u),z(u)-.25),(u*L-.45,l*(b(u)+(1.35 if tipo!='pesquero' else .8)),.02),.026,m,6)
                elif tipo!='pesquero':pal2((u*L,l*b(u),z(u)-.2),(u*L-.12,l*(b(u)+.55),z(u)+.35),.024,m,6)
    for x,h,Lg,cua in[(a[0],a[1],a[2],P.get('cua')) for a in P['pal']]:
        pal2((x,0,.3),(x,0,h),.07 if tipo!='pesquero' else .045,m)
        if cua: # vela cuadra
            pal2((x+.05,-Lg*.5,h*.9),(x+.05,Lg*.5,h*.9),.06,m)
            if acc=='andar':
                nb=7
                for i in range(nb):
                    w=[]
                    for f in(i/nb,(i+1)/nb):
                        for v in arco(0,1,8):w.append(V((x+.1+.75*math.sin(math.pi*min(1,v*.92+.04))*(.55+.45*math.sin(math.pi*f)),Lg*(f-.5)*(1+.08*v),h*.9-v*2.7)))
                    o=obj('vela',w,[(j,j+1,j+9,j+8) for j in range(7)],CL() if i%2==0 else R1(),True);so=o.modifiers.new('g','SOLIDIFY');so.thickness=.015
            else:tubo('aferrada',[(x+.12,Lg*(f-.5),h*.9-.14) for f in arco(.04,.96,9)],[.05]+[.13]*7+[.05],mat('lona','#e9dcbd',.95,0,'tela','#cdbd97'),8)
            # cofa y jarcia
            torno('cofa',[(.12,-.12),(.34,.0),(.36,.26),(.3,.26)],(x,0,h*.97),m)
            for l in(1,-1):
                for dx in(-.7,-.3):tubo('jar',[(x,0,h*.93),(x+dx,l*b(0)*1.0,H+.05)],[.014,.014],m,4)
        else:
            A=V((x+Lg*.42,-.1,h*.55));Bb=V((x-Lg*.5,-.1,h+Lg*.2));tubo('entena',[A,(A+Bb)/2,Bb],[.04,.055,.03],m,8)
            if acc=='andar' or tipo=='pesquero' and acc!='quieto':
                E=V((x-Lg*.52,-.45,H+.4));nb=9
                for i in range(nb):
                    w=[]
                    for f in(i/nb,(i+1)/nb):
                        Pp=A+(Bb-A)*f;Q=A+(E-A)*f
                        for v in arco(0,1,7):r=Pp+(Q-Pp)*v;w.append(r+V((0,-.11*Lg*math.sin(math.pi*v)*math.sin(math.pi*min(1,f+.1)),0)))
                    k=CL() if i%2==0 or tipo=='pesquero' and i not in(3,) else R1();o=obj('vela',w,[(j,j+1,j+8,j+7) for j in range(6)],k,True);so=o.modifiers.new('g','SOLIDIFY');so.thickness=.015
            else:tubo('aferrada',[A+(Bb-A)*f+V((0,-.06,-.1)) for f in arco(.08,.94,9)],[.05]+[.11]*7+[.04],mat('lona','#e9dcbd',.95,0,'tela','#cdbd97'),8)
        g=6;s=1 if tipo!='pesquero' else .55;w=[V((x-.05-1.1*f*s,.08*math.sin(f*6),h+.32-.05*f-v*(.42-.1*f)*s)) for f in arco(0,1,g) for v in(0,1)];pal2((x,0,h),(x,0,h+.4),.03,m)
        for i in range(g-1):placa('flam',[w[2*i],w[2*i+1],w[2*i+3],w[2*i+2]],[(0,1,2,3)],R1(),.01)
    zc=lambda u:z(u)-(.28 if tipo!='coca' else .4);G=[]
    if tipo=='pesquero':G=[(.45,.0,0),(-.55,.12,0)]
    if tipo=='galera':G=[(u,l*.3,0) for u in(-.3,.05,.42) for l in(1,-1)]
    if tipo=='coca':G=[(-.74,.4,.98),(-.74,-.4,.98),(.78,0,.72),(.3,.6,0),(.3,-.6,0)]
    if tipo=='tarida':
        G=[(-.5,.5,0),(.62,-.4,0)]
        for u in(-.18,.05,.28): # caballos en la bodega abierta
            for l in(1,-1):
                c=V((u*L,l*.5,zc(u)));pel=mat('bayoB' if (l>0)==(u>0) else 'tordoB','#8a5a34' if (l>0)==(u>0) else '#cfc8bb',.8);tubo('cab1',[c+V((-.42,0,.42)),c+V((0,0,.46)),c+V((.36,0,.46))],[.17,.2,.17],pel,8);tubo('cue',[c+V((.32,0,.5)),c+V((.58,0,.86)),c+V((.78,0,.8))],[.12,.09,.06],pel,8)
    for i,(u,y,dz) in enumerate(G):
        c=V((u*L,y,zc(u)+dz));tubo('gente',[c,c+V((0,0,.72))],[.17,.13],(R1() if i%2 else CL()) if tipo!='pesquero' else TE('ocre' if not mo else 'crema'),8);bola('cab',c+V((0,0,.9)),(.13,.12,.15),HI() if tipo!='pesquero' else TE('ocre' if not mo else 'crema'))
    if tipo=='pesquero':
        c=V((-.25*L,0,zc(0)));bola('red',c+V((.1,-.2,.12)),(.5,.32,.2),mat('red','#9c8a5e',1,0,'tela','#6e6040'));tubo('cesto',[c+V((.75,.2,0)),c+V((.75,.2,.26))],[.17,.21],mat('mimbre','#b98d4f',.9,0,'tela','#8a6433'),10)
        for i in range(5):bola('pez',c+V((.68+.05*i,.12+.05*(i%3),.29)),(.09,.035,.035),mat('pez','#c9d3d6',.3,.3))
# ---------- castillo de madera (torre móvil) ----------
def bastida(acc,k):
    m=MD();m2=mat('madera2','#7f5a34',.7,0,'ruido',C['cuero'],10,.2);cu=mat('cubierta','#c69a63',.8,0,'ruido','#a77c4a',9,.2);H=5.3
    e=lambda z:1.12-.055*z   # medio ancho: se estrecha hacia arriba
    P=lambda sx,sy,z:V((sx*e(z),sy*e(z),z))
    for l in(1,-1):   # patines sobre los que resbala
        pal2((-1.75,l*1.12,.16),(1.75,l*1.12,.16),.15,m2);pal2((1.75,l*1.12,.16),(2.0,l*1.12,.4),.14,m2)
    for x in(-1.2,0,1.2):pal2((x,-1.3,.33),(x,1.3,.33),.1,m2)
    Z=[.35,1.9,3.3,4.5]
    for sx in(1,-1):
        for sy in(1,-1):pal2(P(sx,sy,.3),P(sx,sy,H),.105,m)
    for z in Z:
        for a,b in(((1,1),(1,-1)),((1,-1),(-1,-1)),((-1,-1),(-1,1)),((-1,1),(1,1))):pal2(P(*a,z),P(*b,z),.07,m2)
    for z0,z1 in zip(Z[:-1],Z[1:]):   # aspas de los lados y de atrás
        for a,b in(((1,-1),(-1,-1)),((-1,-1),(-1,1)),((-1,1),(1,1))):pal2(P(*a,z0),P(*b,z1),.045,m);pal2(P(*b,z0),P(*a,z1),.045,m)
    for z in(1.9,4.5):   # dos pisos, como en la crónica
        w=e(z)+.12;placa('piso',[(-w,-w,z),(w,-w,z),(w,w,z),(-w,w,z)],[(0,1,2,3)],cu,.08)
        for x in arco(-w,w,7):pal2((x,-w,z+.05),(x,w,z+.05),.012,m2,5)
    for i,y in enumerate(arco(-.96,.96,9)):   # frente de tablas y cueros
        t=mat('cueroB'+str(i%3),('#a97c50','#8f6540','#bb9163')[i%3],.95,0,'ruido',C['cuero'],7,.4);w=.112;x0=e(.5)+.1;x1=e(4.6)+.1
        placa('tabla',[(x0,y-w,.5),(x0,y+w,.5),(x1,y*.8+w*.82,4.45+.06*(i%2)),(x1,y*.8-w*.82,4.45+.06*(i%2))],[(0,1,2,3)],t,.06)
    for y,z,s in((-.5,3.2,.42),(.42,2.3,.5),(-.3,1.2,.46),(.5,3.75,.3)):   # cueros crudos contra el fuego
        x=e(z)+.17;v=[(x,y+s*math.cos(a)*(1+.18*math.sin(3*a)),z+s*.95*math.sin(a)*(1+.12*math.cos(5*a))) for a in arco(0,2*math.pi,15)[:-1]];placa('cuero',v,[tuple(range(14))],mat('crudo','#d9c3a0',.9,0,'ruido','#a98a66',5,.6),.03)
    for y in(-.28,.28):pal2((-e(.4)-.55,y,.25),(-e(4.5)-.08,y,4.75),.04,m2)   # escala trasera
    for t in arco(.04,.96,15):pal2((-1.65+t*.68,-.28,.25+t*4.5),(-1.65+t*.68,.28,.25+t*4.5),.026,m2,5)
    w=e(4.5)+.14   # parapeto almenado
    for a,b,n in(((w,-w),(w,w),7),((-w,-w),(w,-w),7),((-w,w),(w,w),7)):
        A,B=V((*a,4.55)),V((*b,4.55));d=(B-A)/n
        for i in range(n):
            p=A+d*(i+.06);r=A+d*(i+.94);h=.72 if i%2==0 else .4;placa('alm',[p,r,r+V((0,0,h)),p+V((0,0,h))],[(0,1,2,3)],cu if i%2 else m,.05)
    for x,y,c in((.55,-.45,0),(.5,.05,1),(.55,.5,0),(-.25,-.1,1),(-.35,.45,0)):   # ballesteros y honderos arriba
        q=V((x,y,4.55));tubo('gente',[q,q+V((0,0,.78))],[.18,.14],TE('rojo') if c else mat('oroT','#e0ab3a'),8);bola('cab',q+V((0,0,.95)),(.13,.12,.15),HI())
        if x>.4:pal2(q+V((0,.05,.68)),q+V((.55,.05,.76)),.03,m2);pal2(q+V((.5,-.2,.74)),q+V((.5,.3,.74)),.022,m2)
    for y in(-.3,.4):q=V((.2,y,1.95));tubo('gente',[q,q+V((0,0,.78))],[.18,.14],TE('rojo'),8);bola('cab',q+V((0,0,.95)),(.13,.12,.15),HI())
    pal2((-.75,0,4.5),(-.75,0,6.7),.035,m);g=7;w=[V((-.77-1.25*f,.09*math.sin(f*6),6.65-.05*f-v*.62)) for f in arco(0,1,g) for v in arco(0,1,6)]
    for i in range(g-1):
        for j in range(5):placa('pend',[w[6*i+j],w[6*i+j+1],w[6*i+j+7],w[6*i+j+6]],[(0,1,2,3)],mat('oroT','#e0ab3a',.9,0,'tela','#c48f28') if j%2==0 else TE('rojo'),.01)
    if acc=='andar':
        so=mat('soga','#d8c79c',.9)
        for l in(1,-1):tubo('soga',[(1.95,l*1.12,.42),(2.9,l*1.2,.3),(4.2,l*1.35,.75)],[.035]*3,so,6)
# ---------- tropas ----------
A_=dict(b='andalus',piel='morena',barba=1)
FIG={
 'aldeano_c':dict(tunica='ocre',manga='ocre',calza='calza',casco='capucha',arma='util',barba=1,largo=.42),
 'lancero_c':dict(tunica='rojo',cota=1,almofar=1,sobre=1,casco='nasal',escudo='cometa',arma='lanza',orla='oro'),
 'tirador_c':dict(tunica='acol',acolcha=1,falda='rojo',banda='rojo',calza='calza',casco='capelina',arma='ballesta',largo=.4),
 'ligera_c':dict(mont=dict(pel='bayo',cri='crin',manta='rojo'),tunica='acol',acolcha=1,banda='rojo',calza='calza',casco='nasal',barba=1,escudo='cometa',arma='lanza'),
 'pesada_c':dict(mont=dict(pel='bayo',cri='crin',gual='rojo'),tunica='rojo',cota=1,almofar=1,sobre=1,casco='nasal',escudo='cometa',arma='lanza',largol=2.3,pend='rojo'),
 'elite_c':dict(mont=dict(pel='tordo',cri='negro',gual='blanco',orla='rojo'),tunica='blanco',cota=1,almofar=1,sobre=1,cruz=1,casco='yelmoc',capa='blanco',escudo='triangular',colesc='blanco',arma='lanza',largol=2.3,pend='rojo'),
 'rey_c':dict(mont=dict(pel='tordo',cri='negro',gual='rojo'),tunica='rojo',cota=1,almofar=1,sobre=1,banda='oro',casco='rey',capa='oro',capa2='oro2',escudo='triangular',arma='espada'),
 'aldeano_a':dict(A_,tunica='crema',manga='crema',casco='paja',cinto='verde',arma='util',largo=.46),
 'lancero_a':dict(A_,tunica='verde',manga='crema',casco='turbante',escudo='adarga',arma='lanza',orla='oro',cinto='crema'),
 'tirador_a':dict(A_,tunica='crema',manga='verde',casco='turbante',gorro=1,arma='arco',carcaj=1,orla='verde',largo=.44),
 'ligera_a':dict(A_,mont=dict(pel='tordo',cri='negro',manta='azul'),jineta=1,tunica='verde',manga='verde',casco='turbante',capa='blanco',escudo='adarga',arma='jabalina'),
 'pesada_a':dict(A_,mont=dict(pel='tordo',cri='negro',gual='verde'),tunica='verde',cota=1,almofar=1,sobre=1,banda='oro',casco='turbante',escudo='rodela',arma='espada'),
 'elite_a':dict(A_,tunica='blanco',cota=1,sobre=1,almofar=1,casco='turbante',gorro=1,capa='verde',escudo='adarga',arma='lanza',largol=2.5,cinto='verde',orla='verde',largo=.56),
 'velado_a':dict(A_,tunica='crema',casco='litam',tur='indigo',escudo='adarga',arma='lanza',largol=2.5,largo=.6),
 'camello_a':dict(A_,camel=1,jineta=1,tunica='crema',casco='litam',tur='indigo',escudo='adarga',arma='lanza',largol=2.3),
 'guzz_a':dict(A_,mont=dict(pel='bayo',cri='crin',manta='cielo'),jineta=1,tunica='cielo',manga='crema',casco='casquete',cinto='oro',arma='arco',carcaj=1),
 'guardia_a':dict(A_,piel='oscura',tunica='blanco',cota=1,sobre=1,casco='litam',tur='negro',escudo='rodela',arma='espada',largo=.54),
 'acemila_c':dict(mont=dict(pel='bayo',cri='crin',gual='acol',orla='ocre'),tunica='ocre',manga='ocre',calza='calza',casco='capucha',arma='lanza',barba=1),
 'pesquero_c':dict(nave='pesquero',moro=0),'pesquero_a':dict(nave='pesquero',moro=1),'tarida_c':dict(nave='tarida',moro=0),'tarida_a':dict(nave='tarida',moro=1),'galera_c':dict(nave='galera',moro=0),'galera_a':dict(nave='galera',moro=1),'coca_c':dict(nave='coca',moro=0),'coca_a':dict(nave='coca',moro=1),
 'nave_c':dict(nave=1),'nave_a':dict(nave='mora'),'bastida_c':dict(nave='bastida'),
 'peon_c':dict(tunica='acol',cota=1,sobre=1,acolcha=0,almofar=1,banda='rojo',casco='capelina',escudo='triangular',arma='espada',largo=.5,orla='rojo'),
 'peon_a':dict(A_,tunica='verde',cota=1,sobre=1,casco='turbante',gorro=1,escudo='rodela',arma='espada',largo=.5,orla='oro',cinto='crema'),
 'almogavar_c':dict(tunica='acol',manga='ocre',calza='calza',casco='casquete',barba=1,banda='rojo',cinto='rojo',arma='jabalina',largo=.32,carcaj=0),
 'azcona_c':dict(tunica='rojo',manga='crema',calza='calza',casco='capucha',barba=1,escudo='triangular',arma='jabalina',largo=.36),
 'jineta_a':dict(A_,mont=dict(pel='bayo',cri='crin',manta='verde'),jineta=1,tunica='verde',manga='crema',casco='casquete',cota=0,escudo='adarga',arma='lanza',largol=2.2,cinto='oro'),
 'monje_c':dict(tunica='negro',manga='negro',calza='negro',casco='tonsura',arma='baculo',largo=.78,cinto='crema'),
 'monje_a':dict(A_,tunica='blanco',manga='crema',casco='turbante',capa='verde',arma='libro',largo=.78,cinto='verde'),
 'rey_a':dict(A_,mont=dict(pel='tordo',cri='negro',gual='blanco'),tunica='verde',sobre=1,banda='oro',casco='turbante',capa='blanco',arma='espada',orla='oro'),
 'ariete_c':dict(maq='castilla',tipo='ariete'),'ariete_a':dict(maq='andalus',tipo='ariete'),'trueno_c':dict(maq='castilla',tipo='trueno'),'trueno_a':dict(maq='andalus',tipo='trueno'),
 'asedio_c':dict(maq='castilla'),'asedio_a':dict(maq='andalus')}
MATB=None
def monta(nom,acc,k):
    for o in list(col.objects):
        if o.get('fijo'):continue
        d=o.data;bpy.data.objects.remove(o)
        if d and d.users==0:bpy.data.meshes.remove(d)
    q=FIG[nom];r=vacio();cae=vacio(r);en(cae);mo=q.get('mont') or q.get('camel') or q.get('maq') or q.get('nave');bob=abs(math.sin(k/8*2*math.pi))*.05 if acc=='andar' and mo else 0;g='quieto' if acc=='morir' else acc
    if q.get('nave'):
        if q['nave'] in('pesquero','tarida','galera','coca'):barco(q['nave'],g,q['moro'])
        else:bastida(g,k) if q['nave']=='bastida' else nave(g,k,q['nave']=='mora')
    elif q.get('tipo')=='ariete':ariete(q['maq'],acc,k)
    elif q.get('tipo')=='trueno':trueno(q['maq'],acc,k,cae)
    elif q.get('maq'):maquina(q['maq'],acc,k,cae)
    elif q.get('camel'):camello('teja',g,k);persona(q,g,k,.98+bob,cae)
    elif q.get('mont'):caballo(acc=g,k=k,**q['mont']);persona(q,g,k,.52+bob,cae)
    else:persona(q,g,k,0,cae)
    if acc=='morir' and not q.get('maq'):
        if mo:a=[10,32,58,80,88][k];cae.rotation_euler=(math.radians(a),0,0);cae.location=(0,.12*k,.27*math.sin(math.radians(a)))
        else:a=[12,36,64,85,90][k];cae.rotation_euler=(0,-math.radians(a),0);cae.location=(.17*k,0,.16*math.sin(math.radians(a)))
    if acc=='atacar' and q.get('mont'):a=[0,5,3,0,0,0][k];cae.rotation_euler=(0,-math.radians(a),0);cae.location=(0,0,.6*math.sin(math.radians(a)))
    return r
# ---------- cámara, luz y dibujo ----------
PXM=54;LADO=5.8;ZC=1.05
cam=bpy.data.cameras.new('c');cam.type='ORTHO';co=bpy.data.objects.new('c',cam);co['fijo']=1;col.objects.link(co);el=math.radians(30)
def camara(lado,zc):cam.ortho_scale=lado;co.location=V((0,0,zc))+V((0,-math.cos(el),math.sin(el)))*14;co.rotation_euler=(math.pi/2-el,0,0)
S.camera=co
def luz(e,rx,rz,an,c=(1,1,1)):
    l=bpy.data.lights.new('l','SUN');l.energy=e;l.angle=an;l.color=c;o=bpy.data.objects.new('l',l);o['fijo']=1;col.objects.link(o);o.rotation_euler=(math.radians(rx),0,math.radians(rz))
luz(4.2,42,-42,.12,(1,.93,.8));luz(1.1,62,140,.5,(.75,.85,1))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.82,.86,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.72
S.render.engine='CYCLES';S.cycles.use_denoising=False;S.cycles.max_bounces=3;S.cycles.diffuse_bounces=2;S.render.film_transparent=True;S.render.use_persistent_data=True;S.view_settings.view_transform='Standard';S.view_settings.look='Medium High Contrast';S.render.image_settings.color_mode='RGBA';S.render.image_settings.compression=15
def dibuja(f):S.render.filepath=f;bpy.ops.render.render(write_still=True)
N={'quieto':1,'andar':8,'atacar':6,'morir':5}
os.makedirs(OUT,exist_ok=True);L=list(FIG) if QUE=='todas' else QUE.split(',')
for nom in L:
    if MODO=='retrato':
        g=FIG[nom];gr=g.get('mont') or g.get('camel') or g.get('maq');lado=11.5 if g.get('nave') else 4.5 if g.get('camel') else 3.75 if gr else 2.85;camara(lado,3.1 if g.get('nave')=='bastida' else 2.7 if g.get('nave') else 1.65 if g.get('camel') else 1.3 if gr else 1.02);S.render.resolution_x=S.render.resolution_y=560;S.cycles.samples=64;S.cycles.use_denoising=True;r=monta(nom,'andar' if g.get('nave') else 'quieto',0);r.rotation_euler=(0,0,math.radians(-45));dibuja(f'{OUT}/{nom}.png');continue
    NV=FIG[nom].get('nave');LD=13 if NV else LADO;camara(LD,2.2 if NV else ZC);S.render.resolution_x=S.render.resolution_y=round(LD*PXM);S.cycles.samples=24
    P=[('quieto',0,1),('quieto',0,3),('andar',1,1),('andar',5,2),('atacar',1,1),('atacar',3,0),('atacar',4,3),('morir',4,1)] if MODO=='prueba' else [(a,k,d) for a in N for k in range(N[a]) for d in range(8)]+([] if not nom.startswith('ald') else [])
    if NV:P=[(a,0,d) for a in('quieto','andar') for d in(range(8) if MODO!='prueba' else (1,3,6))]
    ant=None
    for a,k,d in P:
        f=f'{OUT}/{nom}-{a}-{k}-{d}.png'
        if os.path.exists(f) and MODO!='prueba':continue
        if (a,k)!=ant:r=monta(nom,a,k);ant=(a,k)
        r.rotation_euler=(0,0,math.radians(-45*d));dibuja(f)
