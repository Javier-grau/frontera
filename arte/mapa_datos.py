"""Costa y ríos reales de Natural Earth 1:10m (dominio público) simplificados para src/mapas.js.
uso: python3 arte/mapa_datos.py <carpeta con ne_10m_land.geojson y ne_10m_rivers_*.geojson>"""
import json,sys,math
d=sys.argv[1];W,S,E,N=-10.6,34.4,5.4,45.2
def dp(P,t):
    if len(P)<3:return P
    a,b=P[0],P[-1];m=0;k=0;L=math.hypot(b[0]-a[0],b[1]-a[1]) or 1e-9
    for i in range(1,len(P)-1):
        p=P[i];q=abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/L if L>1e-6 else math.hypot(p[0]-a[0],p[1]-a[1])
        if q>m:m=q;k=i
    return dp(P[:k+1],t)[:-1]+dp(P[k:],t) if m>t else [a,b]
def clip(P):
    for ax,v,s in((0,W,1),(0,E,-1),(1,S,1),(1,N,-1)):
        o=[]
        for i in range(len(P)):
            a,b=P[i-1],P[i];ia=(a[ax]-v)*s>=0;ib=(b[ax]-v)*s>=0
            if ia!=ib:
                t=(v-a[ax])/(b[ax]-a[ax]);o.append([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
            if ib:o.append(b)
        P=o
        if not P:return P
    return P
sys.setrecursionlimit(20000);T=[]
for f in json.load(open(d+'/ne_10m_land.geojson'))['features']:
    g=f['geometry']
    for p in(g['coordinates'] if g['type']=='MultiPolygon' else[g['coordinates']]):
        r=p[0];xs=[c[0] for c in r];ys=[c[1] for c in r]
        if max(xs)<W or min(xs)>E or max(ys)<S or min(ys)>N:continue
        q=clip([c[:2] for c in r])
        if len(q)<3:continue
        A=abs(sum(q[i-1][0]*q[i][1]-q[i][0]*q[i-1][1] for i in range(len(q))))/2
        if A<.004:continue
        k=max(range(len(q)),key=lambda i:math.hypot(q[i][0]-q[0][0],q[i][1]-q[0][1]));T.append(dp(q[:k+1],.011)[:-1]+dp(q[k:]+[q[0]],.011)[:-1])
Q={'Duero':0,'Douro':0,'Tajo':0,'Tejo':0,'Tagus':0,'Guadiana':0,'Guadalquivir':0,'Ebro':0,'Júcar':1,'Segura':1,'Miño':1,'Minho':1,'Genil':1,'Segre':1,'Sil':1,'Pisuerga':1,'Esla':1,'Turia':1,'Tormes':1,'Alagón':1};RI=[]
for n in('ne_10m_rivers_lake_centerlines','ne_10m_rivers_europe'):
    for f in json.load(open(f'{d}/{n}.geojson'))['features']:
        nm=f['properties'].get('name') or f['properties'].get('NAME') or '';g=f['geometry']
        if not g:continue
        for l in(g['coordinates'] if g['type']=='MultiLineString' else[g['coordinates']]):
            x=[c for c in l if W<c[0]<3.4 and 36<c[1]<43.6]
            if len(x)<4 or nm not in Q:continue
            RI.append([Q[nm]]+[c for p in dp([c[:2] for c in x],.016) for c in p])
r=lambda v:round(v,3)
print('tierras',[len(t) for t in T],'ríos',len(RI),sum(len(x) for x in RI))
open('/tmp/geo/datos.js','w').write('const TIERRA='+json.dumps([[r(v) for c in t for v in c] for t in T],separators=(',',':'))+',\n RIOS='+json.dumps([[x[0]]+[r(v) for v in x[1:]] for x in RI],separators=(',',':'))+';\n')
