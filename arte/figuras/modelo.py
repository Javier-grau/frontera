"""Modela soldados en Blender (pip install bpy) y los dibuja con la cámara del juego.
uso: python3 modelo.py <salida> <estilo: real|plomo|codice> <figura> <giro grados> <tam>"""
import bpy,sys,math,mathutils
from mathutils import Vector as V
OUT,EST,FIG,GIRO,TAM=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]),int(sys.argv[5])
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;col=S.collection
raiz=bpy.data.objects.new('raiz',None);col.objects.link(raiz)
PLOMO=EST!='real';COD=EST=='codice'
# ---------- materiales ----------
def hexa(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
MATS={}
def mat(n,c,ru=.75,me=0,tex=None,c2=None,esc=40,fu=.25):
    k=(n,c)
    if k in MATS:return MATS[k]
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;b=N.get('Principled BSDF') or N.new('ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value=hexa(c);b.inputs['Roughness'].default_value=ru;b.inputs['Metallic'].default_value=me
    if COD:
        # tinta plana con un solo escalón de sombra
        o=N.get('Material Output');d=N.new('ShaderNodeBsdfDiffuse');s=N.new('ShaderNodeShaderToRGB') if False else None
        b.inputs['Roughness'].default_value=1;b.inputs['Metallic'].default_value=0
        if 'Specular IOR Level' in b.inputs:b.inputs['Specular IOR Level'].default_value=0
        N.remove(d)
    elif tex:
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
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(v) for v in vs],[],fs);me.update();o=bpy.data.objects.new(n,me);col.objects.link(o);o.parent=raiz;me.materials.append(m)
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
    o.data.materials.append(m);bpy.ops.object.shade_smooth();bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.parent=raiz;return o
def torno(n,perfil,c,m,ax=(1,0,0),ay=(0,1,0),apl=1.):
    """perfil: (radio, altura) alrededor de un eje vertical en c"""
    return loft(n,[((c[0],c[1],c[2]+h),ax,ay,max(r,.001),max(r*apl,.001)) for r,h in perfil],m,28)
# ---------- paleta ----------
C=dict(hierro='#b9bec6',hosc='#6f747d',piel='#d9a076',cuero='#7a4a2a',cosc='#4b2d1a',madera='#a8743f',oro='#e0a93a',rojo='#a52232',rojo2='#8a1a28',crema='#efe2c2',verde='#1f6e48',verde2='#175a3a',blanco='#f4ecd8',azul='#2d5a86',barba='#3a2418',bayo='#8a5230',crin='#2c1a12',tordo='#d9d3c8',negro='#241d1c')
if COD:C.update(hierro='#a9bccb',hosc='#7c93a6',piel='#f0c9a0',rojo='#c8342c',rojo2='#c8342c',verde='#2f8a5c',verde2='#2f8a5c',azul='#2c5d9c',oro='#e8b23a',madera='#b98a4e',cuero='#8a5a34',bayo='#b06a3a',crema='#f3e6c4')
MA=lambda:mat('malla',C['hierro'],.38,.85,'malla','#868c96',52 if not PLOMO else 40,.45)
HI=lambda:mat('acero',C['hierro'],.28,.95,'ruido',C['hosc'],9,.05)
TE=lambda c,c2=None:mat('tela',C[c],.92,0,'ruido',C.get(c2 or c+'2',C[c]),7,.22)
PI=lambda:mat('piel',C['piel'],.6);CU=lambda c='cuero':mat('cuero',C[c],.6,0,'ruido',C['cosc'],14,.2);MD=lambda:mat('madera',C['madera'],.6,0,'ruido',C['cuero'],10,.15);OR=lambda:mat('oro',C['oro'],.35,.8)
def arco(a,b,n):return[a+(b-a)*i/(n-1) for i in range(n)]
# ---------- persona ----------
def persona(z0=0.,monta=False,b='castilla',tunica='rojo',arma='lanza',casco='nasal',esc='cometa',capa=None,paso=.22,largo=.52,malla=True,barba=False,manga=None):
    k=1.0;H=1.34 if PLOMO else 1.0  # cabeza más grande en los estilos de figurilla
    G=1.16 if PLOMO else 1.0        # miembros más gruesos
    cad=z0+.93;hom=z0+1.43;T=TE(tunica);man=MA() if malla else TE(manga or tunica)
    # piernas
    for l,dx in((1,paso),(-1,-paso)):
        if monta:
            a=(.02,l*.12,cad+.0);r=(.33,l*.36,cad-.26);t=(.14,l*.40,cad-.66)
        else:a=(0,l*.1,cad);r=(dx*.55+.05,l*.125,z0+.5);t=(dx,l*.13,z0+.1)
        tubo('muslo',[a,r],[.105*G,.075*G],TE('crema','cuero') if not malla else MA());tubo('pierna',[r,t],[.072*G,.05*G],MA() if malla else TE('crema','cuero'))
        tubo('bota',[(t[0]-.03,t[1],t[2]-.02),(t[0]+.05,t[1],t[2]-.055),(t[0]+.17,t[1]+l*.02,t[2]-.06)],[.06*G,.058*G,.036*G],CU('cosc'))
    # túnica: falda con pliegues, talle y pecho
    seg=40;an=[];alt=[(cad-largo,.30*G,.26*G),(cad-largo*.62,.262*G,.235*G),(cad-largo*.25,.215*G,.21*G),(cad+.05,.172*G,.185*G),(cad+.2,.172*G,.205*G),(cad+.36,.178*G,.232*G),(cad+.455,.15*G,.225*G),(cad+.53,.085*G,.12*G)]
    vs=[];fs=[]
    for j,(z,rx,ry) in enumerate(alt):
        f=max(0,1-j/2.6)
        for i in range(seg):
            a=2*math.pi*i/seg;o=1+.085*f*math.sin(a*9+j*.35)+.03*f*math.sin(a*4);x=math.cos(a)*rx*o;y=math.sin(a)*ry*o
            if monta and j<3:y*=1.35-.1*j;x*=1.1;z2=z+.12*(1-j/3)
            else:z2=z
            vs.append((x+(.02 if j>3 else 0),y,z2))
    for j in range(len(alt)-1):
        for i in range(seg):q=(i+1)%seg;fs.append((j*seg+i,j*seg+q,(j+1)*seg+q,(j+1)*seg+i))
    obj('tunica',vs,fs,T,True,1)
    if malla:  # faldón de malla que asoma
        loft('faldon',[((0,0,z),(1,0,0),(0,1,0),rx*G,ry*G*(1.3 if monta else 1)) for z,rx,ry in((cad-largo-.07,.285,.25),(cad-largo+.1,.262,.235))],MA(),30,False)
    if tunica=='rojo' or b=='andalus':  # orla
        loft('orla',[((0,0,z+(.12 if monta else 0)),(1,0,0),(0,1,0),rx*G*(1.1 if monta else 1),ry*G*(1.35 if monta else 1)) for z,rx,ry in((cad-largo-.014,.335,.292),(cad-largo+.04,.326,.284))] if not monta else [((0,0,-5),(1,0,0),(0,1,0),.01,.01),((0,0,-5.1),(1,0,0),(0,1,0),.01,.01)],OR(),40,False)
    loft('cinto',[((.01,0,z),(1,0,0),(0,1,0),.182*G,.196*G) for z in(cad+.03,cad+.085)],CU('cosc'),28,False);bola('hebilla',(.19*G,0,cad+.058),(.02,.035,.035),OR())
    # hombros y brazos
    der=dict(lanza=(.30,-.30,hom-.33),espada=(.36,-.31,hom-.2),arco=(.12,-.24,hom-.02),jabalina=(-.12,-.36,hom+.2))[arma]
    izq=(.30,.24,hom-.34) if not monta else(.26,.2,hom-.42)
    if arma=='arco':izq=(.56,.12,hom-.02)
    for l,m in((-1,der),(1,izq)):
        s=V((0.02,l*.215*G,hom-.035));m=V(m);c=(s+m)/2+V((-.09,l*.09,-.12))
        tubo('brazo',[s,c],[.088*G,.066*G],man);tubo('antebrazo',[c,m],[.064*G,.048*G],man);bola('mano',m,(.052*G,.048*G,.052*G),PI() if not malla else MA())
        bola('hombro',s,(.098*G,.098*G,.1*G),man if malla else T)
    # cabeza
    hz=hom+.2*(1 if H==1 else 1.12);r=.112*H
    tubo('cuello',[(0,0,hom+.02),(.01,0,hz-.06)],[.07*G,.066*G],MA() if malla else PI())
    bola('cabeza',(.015,0,hz),(r*.98,r*.86,r*1.16),PI());bola('nariz',(.015+r*.98,0,hz-.004),(r*.2,r*.15,r*.27),PI())
    for l in(1,-1):bola('ojo',(.015+r*.86,l*r*.36,hz+r*.2),(r*.1,r*.13,r*.1),mat('ojo','#1c1210',.4))
    if barba:bola('barba',(.015+r*.42,0,hz-r*.72),(r*.68,r*.68,r*.62),mat('barba',C['barba'],.95,0,'ruido','#1c100a',30,.5))
    if casco in('nasal','conico') and malla:  # almófar
        loft('almofar',[((.0,0,hz+z*H),(1,0,0),(0,1,0),rx*H,ry*H) for z,rx,ry in((-.23,.19,.2),(-.15,.142,.145),(-.06,.126,.118),(.05,.126,.112),(.1,.1,.09))],MA(),28,False)
        bola('cara',(.052*H,0,hz+.005),(r*.78,r*.66,r*.86),PI());bola('nariz2',(.052*H+r*.77,0,hz-.004),(r*.16,r*.13,r*.24),PI())
        for l in(1,-1):bola('ojo2',(.052*H+r*.7,l*r*.3,hz+r*.18),(r*.09,r*.12,r*.09),mat('ojo','#1c1210',.4))
    if casco in('nasal','conico'):
        torno('casco',[(.128*H,.045*H),(.13*H,.075*H),(.118*H,.13*H),(.085*H,.19*H),(.04*H,.235*H),(.008,.262*H)],(.005,0,hz),HI(),apl=.92)
        torno('aro',[(.133*H,.035*H),(.137*H,.05*H),(.133*H,.068*H)],(.005,0,hz),OR() if casco=='conico' else HI(),apl=.92)
        if casco=='nasal':tubo('nasal',[(.137*H,0,hz+.06*H),(.148*H,0,hz-.035*H)],[.015*H,.017*H],HI(),8,1.4)
    if casco=='turbante':
        t=TE('blanco','crema')
        for i,(z,rr,g) in enumerate([(.055,.108,.042),(.095,.104,.046),(.135,.082,.042)]):
            vs=[(math.cos(a)*rr*H,math.sin(a)*rr*.92*H,hz+z*H+.014*H*math.sin(a*2+i*1.7)) for a in arco(0,2*math.pi,19)];tubo('vuelta',vs,[g*H]*19,t,10)
        bola('copete',(0,0,hz+.17*H),(.062*H,.062*H,.05*H),TE('rojo') if tunica!='rojo' else t);tubo('cola',[(-.1*H,.03,hz+.05),(-.15*H,.04,hz-.08),(-.14*H,.05,hz-.22)],[.035*H,.03*H,.018*H],t,10,.5)
    if capa:
        vs=[];fs=[];n=17;f=9
        for j in range(f):
            q=j/(f-1);z=hom+.03-q*(.95 if not monta else .74);R=.19*G+q*(.2 if not monta else .24)
            for i in range(n):
                a=math.pi*(.5+1.0*i/(n-1));o=1+.09*q*math.sin(i*1.7+q*2);vs.append((math.cos(a)*R*o*1.05-q*q*(.10 if not monta else .2),math.sin(a)*(R+.05)*o,z))
        for j in range(f-1):
            for i in range(n-1):fs.append((j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i))
        o=obj('capa',vs,fs,TE(*capa),True,1);so=o.modifiers.new('g','SOLIDIFY');so.thickness=.018
    # armas
    if arma=='lanza':
        d=V((.10,0,1)).normalized();p=V(der);a=p-d*(.95 if not monta else .6);q=p+d*(1.25 if not monta else 1.55)
        tubo('asta',[a,q],[.019*G,.016*G],MD(),10);loft('moharra',[(q+d*z,(1,0,0),(0,1,0),rx,ry) for z,rx,ry in((0,.02,.02),(.05,.026,.022),(.1,.05,.014),(.17,.038,.012),(.3,.002,.002))],HI(),12)
        if monta:
            vs=[];n=9
            for i in range(n):
                u=i/(n-1)
                for v in(0,1):w=V((-.02-u*.42,.05*math.sin(u*7),-.06-v*(.24-.16*u)-.03*u));vs.append(q+w)
            o=obj('pendon',vs,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n-1)],TE('rojo' if b=='castilla' else 'verde'));so=o.modifiers.new('g','SOLIDIFY');so.thickness=.01
    if arma=='espada':
        d=V((.35,0,.94)).normalized();p=V(der);u=V((0,1,0));w=d.cross(u)
        loft('hoja',[(p+d*z,w,u,rx,.011) for z,rx in((.06,.034),(.5,.03),(.78,.022),(.88,.002))],HI(),8);tubo('guarda',[p+d*.055-w*.11,p+d*.055+w*.11],[.016,.016],OR(),8);tubo('puño',[p-d*.07,p+d*.05],[.018,.018],CU('cosc'),8);bola('pomo',p-d*.1,.032,OR())
    if arma=='arco':
        p=V(izq);pts=[p+V((x,0,z)) for x,z in((-.13,.52),(-.02,.46),(.05,.28),(.03,.08),(.03,-.08),(.05,-.28),(-.02,-.46),(-.13,-.52))];tubo('arco',pts,[.008,.013,.018,.02,.02,.018,.013,.008],MD(),8)
        tubo('cuerda',[pts[0],V(der)+V((.06,0,0)),pts[-1]],[.004]*3,mat('cuerda','#efe6d0'),6);tubo('flecha',[V(der)+V((.03,0,0)),p+V((.16,.0,0))],[.007,.007],MD(),6)
        tubo('carcaj',[(-.16*G,-.1,hom-.45),(-.2*G,.08,hom+.05)],[.05,.062],CU(),12)
        for i in range(5):tubo('astil',[(-.2*G,.08+(i-2)*.018,hom+.02),(-.215*G,.1+(i-2)*.024,hom+.2)],[.006,.02],mat('pluma','#f1ead8') if i%2 else TE('rojo'),6)
    # escudo
    if esc:
        c=V((.36*G,.30*G,hom-.36)) if not monta else V((.3,.36,hom-.42));nx=V((.62,.78,.0)).normalized() if not monta else V((.3,.95,0)).normalized();lat=V((-nx.y,nx.x,0));n=26
        if esc=='cometa':per=lambda a:(.235*math.sin(a)*(1 if math.cos(a)>0 else(1-.62*(-math.cos(a))**1.7)),.26*math.cos(a) if math.cos(a)>0 else .56*math.cos(a))
        elif esc=='adarga':per=lambda a:(.27*math.sin(a),.31*math.cos(a)*(1-.26*math.exp(-(math.sin(a)/.3)**2)))
        else:per=lambda a:(.27*math.sin(a),.27*math.cos(a))
        def disco(e,off,m,ab=.075,nom='escudo'):
            vs=[c+nx*(off+ab)];fs=[]
            for j,q in enumerate((.5,.85,1.)):
                for i in range(n):
                    x,z=per(2*math.pi*i/n);vs.append(c+lat*x*q*e+V((0,0,1))*z*q*e+nx*(off+ab*(1-q*q)))
            for i in range(n):k=(i+1)%n;fs.append((0,1+i,1+k));fs+= [(1+j*n+i,1+(j+1)*n+i,1+(j+1)*n+k,1+j*n+k) for j in(0,1)]
            o=obj(nom,vs,fs,m);so=o.modifiers.new('g','SOLIDIFY');so.thickness=.022;so.offset=-1;return o
        cb=TE('rojo') if b=='castilla' else(CU() if esc!='adarga' else mat('ante','#d8b27c' if not COD else '#e9c88e',.8,0,'ruido','#b98a52',8,.2))
        disco(1.,0,HI() if b=='castilla' else CU('cosc'));disco(.9,.012,cb)
        if b=='castilla':
            for x0,z0_,x1,z1 in((0,.2,0,-.44),(-.19,.03,.19,.03)):
                P=[c+lat*(x0+(x1-x0)*u)+V((0,0,z0_+(z1-z0_)*u))+nx*(.03+.075*max(0,1-((x0+(x1-x0)*u)/.235)**2-((z0_+(z1-z0_)*u)/(.26 if z0_+(z1-z0_)*u>0 else .56))**2)) for u in arco(0,1,9)];tubo('banda',P,[.022]*9,OR(),8)
        else:
            for l in(-1,1):
                for q in(.35,-.35):p=c+lat*l*.11+V((0,0,q*.3))+nx*.085;bola('borla',p,.02,OR());tubo('hilo',[p,p+V((0,0,-.12))+nx*.01],[.012,.022],TE('verde' if tunica!='verde' else 'rojo'),6)
        bola('umbo',c+nx*.09,(.05,.05,.05),OR() if b=='castilla' else HI())
    return hom
# ---------- caballo ----------
def caballo(pel='bayo',cri='crin',gual=None):
    m=mat('pelo',C[pel],.7,0,'ruido',C['cuero'] if pel=='bayo' else '#b9b2a6',5,.12);cr=mat('crin',C[cri],.9,0,'ruido','#120a06',24,.5);cs=mat('casco2','#2a1c14',.5)
    X=(1,0,0);Y=(0,1,0);Z=(0,0,1);g=1.1 if PLOMO else 1.
    loft('cuerpo',[((x,0,z),Y,Z,ry*g,rz*g) for x,z,ry,rz in((-.80,1.10,.05,.08),(-.76,1.09,.17,.2),(-.62,1.08,.26,.29),(-.38,1.06,.285,.31),(-.1,1.02,.285,.31),(.18,1.02,.27,.31),(.42,1.05,.245,.31),(.58,1.08,.18,.25),(.68,1.1,.08,.13))],m,26,True,1)
    loft('cuello',[(c,Y,d,ry*g,rd*g) for c,d,ry,rd in(((.46,0,1.16),(.75,0,-.66),.16,.27),((.62,0,1.36),(.8,0,-.6),.12,.205),((.77,0,1.56),(.85,0,-.5),.095,.16),((.87,0,1.7),(.9,0,-.4),.085,.125),((.93,0,1.78),(1,0,-.1),.07,.09))],m,22,True,1)
    loft('testa',[(c,Y,d,ry,rd) for c,d,ry,rd in(((.86,0,1.8),(.5,0,.86),.07,.09),((.95,0,1.75),(.5,0,.86),.088,.125),((1.06,0,1.64),(.55,0,.83),.075,.1),((1.17,0,1.5),(.6,0,.8),.058,.075),((1.24,0,1.41),(.6,0,.8),.056,.066),((1.27,0,1.37),(.6,0,.8),.03,.04))],m,18,True,1)
    for l in(1,-1):
        tubo('oreja',[(.86,l*.05,1.86),(.87,l*.062,1.97)],[.032,.008],m,8);bola('ojoc',(1.0,l*.082,1.74),.02,mat('ojo','#1c1210',.3));bola('ollar',(1.25,l*.045,1.42),.014,cs)
        for x,p,q in((.44,(.52 if l>0 else .40,.60),(.60 if l>0 else .30,.12)),(-.60,(-.52 if l>0 else -.72,.62),(-.56 if l>0 else -.84,.12))):
            y=l*.15;a=(x,y,.98)
            if x<0:pts=[a,(x+.09,y,.78),(p[0]-.1,y,p[1]-.02),(q[0]-.02,y,.32),(q[0],y,q[1])];rs=[.15,.115,.066,.043,.045]
            else:pts=[a,(x+.02,y,.8),(p[0],y,p[1]-.04),(q[0]-.02,y,.3),(q[0],y,q[1])];rs=[.12,.09,.06,.042,.045]
            tubo('pata',pts,[r*g for r in rs],m,14);torno('pezuña',[(.066,-.115),(.06,-.05),(.048,-.0)],(q[0]+.015,y,q[1]),cs)
    pts=[(.90,0,1.9),(.78,0,1.84),(.66,0,1.7),(.54,0,1.52),(.42,0,1.38)];tubo('crines',pts,[.04,.062,.07,.066,.04],cr,10,.62);tubo('flequillo',[(.92,0,1.9),(1.02,0,1.8)],[.035,.012],cr,8)
    tubo('cola',[(-.78,0,1.17),(-.93,0,1.1),(-1.0,.02,.85),(-.98,.03,.5),(-.95,.03,.36)],[.045,.07,.085,.07,.02],cr,12)
    if gual:  # gualdrapa
        n=30;vs=[];fs=[];xs=arco(-.80,.66,13)
        for x in xs:
            for i in range(n):
                a=math.pi*(-.14+1.28*i/(n-1));yy=math.cos(a);zz=math.sin(a);cae=max(0,-0+(abs(yy)-.55))/.45
                r=.33*g;baja=1.08+zz*.345*g
                if i<6 or i>=n-6:t=(6-i if i<6 else i-(n-7))/6;baja=1.08-.12-t*.52+.0;yv=(1 if yy>0 else -1)*(r+.045*t+.022*math.sin(x*22)*t)
                else:yv=yy*r
                vs.append((x*(1.0),yv,baja))
        for j in range(len(xs)-1):
            for i in range(n-1):fs.append((j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i))
        o=obj('gualdrapa',vs,fs,TE(gual),True,1);so=o.modifiers.new('g','SOLIDIFY');so.thickness=.015
        for l in(1,-1):tubo('orlag',[(x,l*(.375*g+.022*math.sin(x*22)),.46) for x in arco(-.8,.66,24)],[.018]*24,OR(),8)
    else:
        n=20;vs=[(x,math.cos(a)*.335*g,1.05+math.sin(a)*.35*g) for x in arco(-.36,.22,6) for a in arco(-.35,math.pi+.35,n)];o=obj('manta',vs,[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(5) for i in range(n-1)],TE('azul' if C['azul'] else 'rojo','azul'));so=o.modifiers.new('g','SOLIDIFY');so.thickness=.015
    loft('silla',[((x,0,1.36*1+z),Y,Z,ry,rz) for x,z,ry,rz in((-.34,.13,.13,.05),(-.28,.06,.2,.06),(-.1,.02,.2,.05),(.08,.04,.18,.06),(.14,.12,.11,.05))],CU(),18)
    tubo('rienda',[(1.16,.07,1.47),(.8,.16,1.38),(.28,.18,1.52)],[.011]*3,CU('cosc'),6);tubo('rienda2',[(1.16,-.07,1.47),(.8,-.16,1.38),(.3,-.1,1.5)],[.011]*3,CU('cosc'),6)
    vs=[(1.1+.0,math.cos(a)*.085,1.575+math.sin(a)*.09) for a in arco(0,2*math.pi,13)];tubo('cabezada',vs,[.012]*13,CU('cosc'),6);tubo('petral',[(.1,.29*g,1.1),(.5,.24*g,1.02),(.69,0,1.0),(.5,-.24*g,1.02),(.1,-.29*g,1.1)],[.018]*5,OR() if gual else CU('cosc'),8)
# ---------- figuras ----------
if FIG=='lancero_c':persona(b='castilla',tunica='rojo',arma='lanza',casco='nasal',esc='cometa')
elif FIG=='lancero_a':persona(b='andalus',tunica='verde',arma='lanza',casco='turbante',esc='adarga',malla=False,manga='crema',barba=True)
elif FIG=='arquero_a':persona(b='andalus',tunica='crema',arma='arco',casco='turbante',esc=None,malla=False,manga='verde',barba=True,largo=.42)
elif FIG=='caballero_c':caballo('bayo','crin','rojo');persona(.52,True,'castilla','rojo','lanza','nasal','cometa')
elif FIG=='jinete_a':caballo('tordo','negro',None);persona(.52,True,'andalus','verde','lanza','turbante','adarga',capa=('blanco','crema'),malla=False,manga='verde',barba=True)
elif FIG=='rey_c':caballo('tordo','negro','rojo');persona(.52,True,'castilla','rojo','espada','conico','cometa',capa=('oro','rojo'))
raiz.rotation_euler=(0,0,math.radians(GIRO))
# ---------- cámara, luz y dibujo ----------
cam=bpy.data.cameras.new('c');cam.type='ORTHO';mont=FIG in('caballero_c','jinete_a','rey_c');cam.ortho_scale=3.7 if mont else 2.75;co=bpy.data.objects.new('c',cam);col.objects.link(co)
el=math.radians(30);obv=V((0,0,1.35 if mont else 1.02));d=V((0,-math.cos(el),math.sin(el)));co.location=obv+d*12;co.rotation_euler=(math.pi/2-el,0,0);S.camera=co
def luz(e,rx,rz,an,c=(1,1,1)):
    l=bpy.data.lights.new('l','SUN');l.energy=e;l.angle=an;l.color=c;o=bpy.data.objects.new('l',l);col.objects.link(o);o.rotation_euler=(math.radians(rx),0,math.radians(rz))
if COD:luz(2.2,38,-38,.02);W=1.15
else:luz(4.2,42,-42,.12,(1,.93,.8));luz(1.1,62,140,.5,(.75,.85,1));W=.62
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.82,.86,1,1) if not COD else(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=W
S.render.engine='CYCLES';S.cycles.samples=48;S.cycles.use_denoising=True;S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=TAM;S.view_settings.view_transform='Standard';S.view_settings.look='Medium High Contrast' if not COD else 'None'
if PLOMO:
    S.render.use_freestyle=True;vl=S.view_layers[0];vl.use_freestyle=True;fs=vl.freestyle_settings;ls=fs.linesets[0] if fs.linesets else fs.linesets.new('l');ls.select_silhouette=True;ls.select_border=True;ls.select_crease=False;ls.select_contour=True
    st=ls.linestyle or bpy.data.linestyles.new('s');ls.linestyle=st;st.thickness=(TAM/384)*(2.6 if COD else 1.5);st.color=(.03,.015,.01) if COD else(.06,.03,.02);st.alpha=1 if COD else .8;S.render.line_thickness_mode='ABSOLUTE'
S.render.image_settings.color_mode='RGBA';S.render.filepath=OUT;bpy.ops.render.render(write_still=True)
