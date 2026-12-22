"""Six bonhommes de neige. Sous la neige, on devine un visage d'enfant."""
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from sdf import *
OUT=os.path.join(os.path.dirname(__file__),'..','assets','models')
VAR=[ # nom, echelle, echarpe, coiffe, nez, bouche
 ('elise',1.00,(.27,.010,.014),'tresse',None,'fermee'),
 ('a',1.12,(.05,.12,.10),'bonnet','carotte','pierres'),
 ('b',.96,(.30,.20,.05),'seau','branche','fente'),
 ('c',1.22,(.06,.07,.16),'feutre','carotte','pierres'),
 ('d',1.05,(.20,.05,.12),'bonnet','branche','ouverte'),
 ('e',.90,(.16,.15,.13),None,'carotte','fente')]
SEL=sys.argv[1:]
for vi,(nm,sc,scarf,hat,nose,mouth) in enumerate(VAR):
    if SEL and nm not in SEL: continue
    reset();s=vi*3.3+1
    lean=np.sin(vi*2.1)*.03;H=(lean,1.42,.02)
    def body(p):
        d=ell(p,(0,.36,0),(.47,.42,.46));d=smin(d,ell(p,(lean*.4,.95,0),(.345,.33,.335)),.07);d=smin(d,ell(p,H,(.235,.25,.24)),.045)
        # visage enfoui : front, joues, menton, arete du nez
        d=smin(d,ell(p,(lean,1.52,.17),(.13,.05,.07)),.05);d=smin(d,sph(p,(lean-.085,1.375,.175),.06),.05);d=smin(d,sph(p,(lean+.085,1.375,.175),.06),.05)
        d=smin(d,sph(p,(lean,1.275,.19),.05),.05);d=smin(d,cap(p,(lean,1.47,.22),(lean,1.41,.25),.018,.026),.035)
        for x in(-.082,.082): d=smax(d,-ell(p,(lean+x,1.46,.255),(.042,.036,.05)),.025)
        if mouth=='fente': d=smax(d,-ell(p,(lean,1.325,.25),(.10,.012,.05)),.012)
        if mouth=='ouverte': d=smax(d,-ell(p,(lean,1.315,.25),(.042,.055,.06)),.02)
        if mouth=='fermee': d=smax(d,-ell(p,(lean,1.325,.25),(.05,.007,.035)),.012)
        d=smin(d,ell(p,(0,.0,0),(.62,.10,.60)),.10)
        d=d+.026*fbm(p,3.2,2,s)+.011*fbm(p,11,3,s+3)+.004*fbm(p,42,2,s+5)
        return smax(d,-(p[:,1]+.06),.01)
    v,t=mesh(body,(-.72,-.08,-.72),(.72,1.75,.72),.0125)
    A=ao(body,v,pw=.9);g=fbm(v,5,3,s+9)
    c=np.array([.80,.845,.90])*(.42+.58*A)[:,None]
    dirt=np.clip((.5-v[:,1])*1.2,0,1)*np.clip(g*2+.2,0,1)*.35;c=c*(1-dirt[:,None])+np.array([.23,.20,.17])*dirt[:,None]
    sock=np.minimum(sph(v,(lean-.082,1.46,.235),.0),sph(v,(lean+.082,1.46,.235),.0));k=np.clip(1-sock/.085,0,1)[:,None]*.75
    c=c*(1-k)+np.array([.10,.11,.14])*k
    obj('neige',v,t,c,'neige',ratio=9500/len(t))
    P=[]
    def blob(cn,r,col,seed,res=None):
        f=lambda p:ell(p,cn,r)+min(r)*.35*fbm(p,1.1/min(r),2,seed);m=max(r)*1.5;cn=np.array(cn)
        v,t=mesh(f,cn-m,cn+m,res or min(r)/2.6);P.append((v,t,np.array(col)))
    for x in(-.082,.082): blob((lean+x,1.458,.222),(.030,.029,.026),(.012,.012,.014),x*50+s)
    if mouth=='pierres':
        for i in range(6):
            u=(i-2.5)/2.5;blob((lean+u*.095,1.335-.018*(1-u*u)*(1 if vi!=3 else -1),.262-.055*u*u),(.013,.011,.012),(.02,.02,.022),i+s)
    for i in range(3): blob((lean*.4,1.13-i*.135,.315+.02*np.sin(i*2)),(.021,.021,.017),(.02,.02,.022),i*3+s)
    if nose=='carotte':
        pts=[(lean+.006*np.sin(i),1.405-.012*i-.0016*i*i,.225+.030*i) for i in range(8)];r=[.024,.026,.023,.020,.016,.012,.008,.003]
        a,b=tube(pts,r,9);P.append((a,b,np.array([.30,.105,.03])))
    if nose=='branche':
        a,b=tube([(lean,1.405,.22),(lean+.01,1.41,.30),(lean+.03,1.39,.37)],[.013,.010,.005],6);P.append((a,b,np.array([.07,.05,.04])))
    if scarf:
        def sf(p):
            q=rotz(p,(lean*.7,1.215,0),.06*np.sin(vi));d=torus(q,(lean*.7,1.20,.0),.235,.052,1.15);d=smin(d,torus(rotx(q,(0,1.2,0),.12),(lean*.7,1.245,.01),.222,.042,1.1),.02)
            ang=np.arctan2(p[:,2],p[:,0]);d=d+.007*np.sin(ang*26+p[:,1]*40)
            for x,l,z in((.10,.46,.30),(.17,.34,.27)):
                pp=p.copy();pp[:,2]-=.03*np.sin(p[:,1]*7);e=box(rotz(pp,(x,1.18,z),.10),(x+.01,1.18-l/2,z+.03),(.052,l/2,.014),.012);d=smin(d,e,.03)
            return d+.005*fbm(p,30,2,s)+.012*fbm(p,6,2,s+1)
        a,b=mesh(sf,(-.38,.62,-.36),(.38,1.36,.48),.0125);k=(.35+.65*ao(sf,a,(.015,.04,.08)))[:,None]
        st=(np.sin(a[:,1]*55)>.55)[:,None]*(.55 if vi%2 else .0);cc=np.array(scarf)*k*(1-st)+np.array([.36,.33,.28])*k*st
        fr=np.clip(fbm(a,9,3,s)*1.6-.1,0,1)[:,None];cc=cc*(1-fr*.8)+np.array([.62,.66,.70])*fr*.8;P.append((a,b,cc))
    if hat in('bonnet','tresse'):
        hc=scarf if hat=='tresse' else tuple(np.array(scarf)*.9+.02)
        def hf(p):
            q=rotx(p,H,-.16);d=smax(ell(q,(lean,1.50,.0),(.252,.255,.258)),-(q[:,1]-1.545),.01);d=smin(d,torus(q,(lean,1.55,.0),.235,.034,1.3),.012)
            ang=np.arctan2(q[:,2],q[:,0]-lean);d=d+.006*np.sin(ang*34);d=smin(d,sph(q,(lean,1.785,-.01),.052)+.016*fbm(p,38,2,s),.02);return d+.010*fbm(p,7,2,s)
        a,b=mesh(hf,(-.34,1.42,-.36),(.34,1.92,.36),.0125);k=(.35+.65*ao(hf,a,(.015,.04,.08)))[:,None];cc=np.array(hc)*k
        fr=np.clip((a[:,1]-1.62)*4+fbm(a,8,3,s)*1.4,0,1)[:,None]*.85;P.append((a,b,cc*(1-fr)+np.array([.70,.74,.79])*fr))
    if hat=='seau':
        def hf(p):
            q=rotx(rotz(p,H,.16),H,-.10);r=np.hypot(q[:,0]-lean,q[:,2]);y=q[:,1];R=.215-(y-1.58)*.22
            d=np.maximum(np.abs(r-R)-.007,np.abs(y-1.70)-.13);d=np.minimum(d,np.maximum(r-R,np.abs(y-1.825)-.007));d=np.minimum(d,torus(q,(lean,1.575,0),.217,.010));return d+.006*fbm(p,7,2,s)
        a,b=mesh(hf,(-.34,1.46,-.34),(.34,1.95,.34),.009);g=fbm(a,14,3,s)[:,None];P.append((a,b,np.array([.13,.135,.14])*(1+g*.5)+np.clip(g*2-.1,0,1)*np.array([.16,.06,.02])))
    if hat=='feutre':
        def hf(p):
            q=rotx(rotz(p,H,-.12),H,-.08);r=np.hypot(q[:,0]-lean,q[:,2]);y=q[:,1]
            brim=np.maximum(r-.335,np.abs(y-1.60-.05*np.sin(np.arctan2(q[:,2],q[:,0])*2)*r)-.010);crown=np.maximum(r-(.205-.05*(y-1.6)),np.abs(y-1.70)-.115);crown=smax(crown,-ell(q,(lean,1.85,0),(.05,.07,.16)),.03)
            return smin(brim,crown,.02)+.008*fbm(p,6,2,s)
        a,b=mesh(hf,(-.42,1.48,-.42),(.42,1.90,.42),.0115);k=(.4+.6*ao(hf,a,(.02,.05)))[:,None];fr=np.clip((fbm(a,7,3,s)-.05)*3,0,1)[:,None]*(a[:,1:2]>1.6)*.8
        P.append((a,b,np.array([.028,.025,.024])*k*(1-fr)+np.array([.7,.74,.79])*fr))
    v,t,c=join(P);obj('objets',v,t,c,'objets',ratio=min(1,7500/len(t)))
    r=np.random.default_rng(vi+5)
    for side,sx in(('brasG',1),('brasD',-1)):
        parts=[];bark=np.array([.055,.042,.034]);y=0;pts=[np.zeros(3)];d=np.array([sx*.62,-.60,.30]);d/=np.linalg.norm(d)
        for i in range(8): d=d+r.normal(0,.11,3);d/=np.linalg.norm(d);pts.append(pts[-1]+d*.072)
        parts.append((*tube(pts,np.linspace(.019,.010,9),7),bark))
        for f in range(5):
            q=[pts[-1-(f==4)*2]];e=d+np.array([sx*(.55-f*.27)*.8,-.25,.35-(f%2)*.3])+r.normal(0,.12,3);e/=np.linalg.norm(e)
            for i in range(4): e=e+r.normal(0,.16,3)+np.array([0,-.16,.05]);e/=np.linalg.norm(e);q.append(q[-1]+e*(.034 if f!=4 else .026))
            parts.append((*tube(q,[.008,.0075,.006,.0045,.002],5),bark))
        for f in(2,4):
            q=[pts[f]];e=np.array([sx*.4,.5,r.normal()*.8]);e/=np.linalg.norm(e)
            for i in range(3): e=e+r.normal(0,.2,3);e/=np.linalg.norm(e);q.append(q[-1]+e*.04)
            parts.append((*tube(q,[.008,.006,.004,.002],5),bark))
        v,t,c=join(parts);o=obj(side,v,t,c,'objets');p=(sx*.30+lean*.4,1.04,.06);o.location=(p[0],-p[2],p[1])
    for o in bpy.data.objects: o.scale=(1,1,1)
    export(os.path.join(OUT,f'bonhomme_{nm}.glb'));print(nm,{o.name:len(o.data.polygons) for o in bpy.data.objects})
