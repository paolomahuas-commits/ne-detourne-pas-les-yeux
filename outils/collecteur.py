"""Le Collecteur : immense, voute, maigre. Un seul maillage a squelette."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sdf import *
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','models')
reset()
# --- squelette (Y haut, face vers +Z) : nom, parent, tete, queue, rayon d'influence
B=[('racine',None,(0,0,0),(0,.2,0),.01),('bassin','racine',(0,1.28,-.02),(0,1.55,.0),.26),('dos','bassin',(0,1.55,.0),(0,1.98,.08),.26),('torse','dos',(0,1.98,.08),(0,2.34,.24),.27),
('cou','torse',(0,2.34,.24),(0,2.44,.42),.10),('tete','cou',(0,2.44,.42),(0,2.62,.62),.20)]
for s,x in(('G',1),('D',-1)):
    B+=[('bras'+s,'torse',(x*.27,2.27,.16),(x*.50,1.62,.10),.085),('avant'+s,'bras'+s,(x*.50,1.62,.10),(x*.47,.98,.42),.07),('main'+s,'avant'+s,(x*.47,.98,.42),(x*.46,.80,.50),.07),('doigts'+s,'main'+s,(x*.46,.80,.50),(x*.45,.42,.58),.10),
        ('cuisse'+s,'bassin',(x*.14,1.30,.0),(x*.17,.72,.12),.10),('tibia'+s,'cuisse'+s,(x*.17,.72,.12),(x*.16,.08,-.04),.08),('pied'+s,'tibia'+s,(x*.16,.08,-.04),(x*.17,.03,.24),.07)]
def manteau(p):
    y=p[:,1];cz=np.interp(y,[.4,1.3,1.9,2.3,2.5],[-.03,-.02,.06,.18,.22]);cx=.02*np.sin(y*3)
    a=np.arctan2(p[:,2]-cz,p[:,0]-cx);R=np.interp(y,[.35,.9,1.5,1.95,2.2,2.36,2.5],[.46,.37,.27,.26,.30,.24,.10])
    fold=.030*np.sin(a*9+2.2*np.sin(y*1.7)+fbm(p,1.4,2,2)*4)+.014*np.sin(a*23+y*3)
    fold*=np.interp(y,[.4,1.6,2.3],[1.5,.9,.35]);r=np.hypot((p[:,0]-cx)/1.12,(p[:,2]-cz));d=(r-R-fold)*.72
    hem=.62+.16*noise(np.stack([a*2.2,a*0,a*0],1),1.6,3)+.07*np.sin(a*17);d=smax(d,hem-y,.02);d=smax(d,y-2.44,.05)
    # ouverture : cage thoracique visible
    o=ell(p,(0,1.88,.40),(.085,.33,.20));d=smax(d,-o,.03)
    # manches en lambeaux
    for x in(1,-1):
        e=cap(p,(x*.26,2.26,.16),(x*.50,1.63,.10),.115,.092)+.012*np.sin(y*38+p[:,2]*14);d=smin(d,e,.09)
        e=cap(p,(x*.50,1.62,.10),(x*.48,1.22,.31),.088,.098)+.012*np.sin(a*30+y*30);e=smax(e,-(y-(1.22+.07*noise(p,13,4))),.01);d=smin(d,e,.04)
    d=d+.010*fbm(p,8,3,1)+.004*fbm(p,30,2,2);return d
def os_(p):
    d=np.full(len(p),9.)
    for i in range(6):
        y=1.70+i*.085;q=p-np.array([0,y,.10+i*.012]);l=np.hypot(q[:,0]/1.0,q[:,2]/1.05)-.165;d=np.minimum(d,np.hypot(l,q[:,1]+.25*q[:,2]*.3)-.013)
    d=smin(d,cap(p,(0,1.64,.265),(0,2.16,.335),.018),.02);d=np.minimum(d,ell(p,(0,1.95,.10),(.14,.36,.13)))
    for n,pa,a,b,r in B:
        if n[:5]=='avant': d=np.minimum(d,cap(p,a,b,.036,.026))
        if n[:5]=='cuiss': d=np.minimum(d,cap(p,a,b,.062,.045))
        if n[:5]=='tibia': d=smin(d,cap(p,a,b,.044,.030),.03)
        if n[:4]=='pied': d=smin(d,cap(p,a,b,.038,.022),.03)
    return d+.006*fbm(p,16,3,4)
def mains(p):
    d=np.full(len(p),9.)
    for x in(1,-1):
        d=np.minimum(d,cap(p,(x*.47,1.05,.38),(x*.47,.98,.42),.027));d=smin(d,ell(p,(x*.463,.885,.462),(.024,.095,.052)),.03)
        for f in range(4):
            z=.425+f*.030;a=(x*.46,.81,z+.005);b=(x*(.485),.655,z+.04+(f-1.5)*.018);c=(x*(.462),.52,z+.055+(f-1.5)*.024);e=(x*.43,.385+abs(f-1.4)*.025,z+.035+(f-1.5)*.027)
            d=smin(d,cap(p,a,b,.0135,.0115),.012);d=smin(d,cap(p,b,c,.0125,.0095),.008);d=smin(d,cap(p,c,e,.0100,.0022),.006)
            for q in(b,c): d=smin(d,sph(p,q,.0145),.008)
        a=(x*.45,.90,.50);b=(x*.42,.80,.575);c=(x*.405,.69,.585);d=smin(d,cap(p,a,b,.015,.011),.015);d=smin(d,cap(p,b,c,.011,.0025),.006)
    return d+.0022*fbm(p,40,2,6)
T=np.array([0,2.55,.56])
def tete(p):
    q=rotx(p,T,-.10);d=ell(q,T+(0,.045,-.035),(.108,.135,.130));d=smin(d,ell(q,T+(0,-.10,.03),(.070,.150,.075)),.05)          # crane, longue machoire
    for x in(1,-1):
        d=smin(d,ell(q,T+(x*.066,-.015,.065),(.022,.015,.030)),.03);d=smin(d,cap(q,T+(x*.022,.046,.092),T+(x*.066,.034,.062),.011),.024)
        d=smax(d,-ell(q,T+(x*.043,.012,.110),(.030,.030,.060)),.014);d=smax(d,-ell(q,T+(x*.068,-.095,.075),(.020,.050,.045)),.02)  # orbites, joues creuses
        d=smax(d,-ell(q,T+(x*.009,-.035,.112),(.007,.016,.03)),.006)
    # bouche : une entaille trop large, relevee aux coins
    u=q[:,0]-T[0];my=T[1]-.108+3.6*u*u;m=np.maximum(np.abs(q[:,1]-my)-(.030*np.clip(1-(u/.078)**2,0,1)+.0015),np.abs(u)-.078);m=np.maximum(m,-(q[:,2]-T[2]-.015));d=smax(d,-m,.006)
    d=smin(d,cap(p,T+(0,-.03,-.07),(0,2.30,.24),.046,.058),.05)
    return d+.0035*fbm(p,26,3,7)+.0016*np.sin(q[:,1]*210+4*fbm(p,14,2,8))
def dents(p):
    q=rotx(p,T,-.10);d=np.full(len(p),9.)
    for i in range(17):
        u=(i-8)*.0082;y=T[1]-.108+3.6*u*u;z=T[2]+.078-6.6*u*u;L=(.013*(1-(u/.082)**2)+.004)*(1+.45*np.sin(i*5.3));r=.0036
        d=np.minimum(d,cap(q,(u,y+.030*(1-(u/.078)**2)+.004,z),(u+.001*np.sin(i*3),y+.030*(1-(u/.078)**2)-L,z+.003),r,.0010));d=np.minimum(d,cap(q,(u+.004,y-.030*(1-(u/.078)**2)-.004,z-.004),(u+.004,y-.030*(1-(u/.078)**2)+L*.8,z-.001),r,.0010))
    return d
def capuche(p):
    q=rotx(p,T,.05);a=ell(q,T+(0,.055,-.055),(.185,.235,.230));b=ell(q,T+(0,.030,-.010),(.150,.205,.215));d=smax(a,-b,.012)
    d=smax(d,-ell(q,T+(0,-.03,.19),(.135,.225,.135)),.015)
    c=cap(q,T+(0,.23,-.12),T+(.03,.21,-.40),.075,.012);d=smin(d,smax(c,-b,.01),.05)                                          # pointe tombante
    s=smax(ell(p,(0,2.36,.26),(.27,.13,.23)),-ell(p,(0,2.40,.36),(.13,.16,.20)),.02);d=smin(d,s,.05)
    ang=np.arctan2(p[:,0],p[:,1]-2.5);return d+.010*np.sin(ang*13+p[:,2]*22)*np.clip((.75-p[:,2])*3,0,1)+.009*fbm(p,9,3,9)
def fourrure(p):
    q=rotx(p,T,.05);l=ell(q,T+(0,.0,.125),(.150,.225,.05));e=np.abs(l)-.004;r=np.hypot(np.hypot((q[:,0])/.150,(q[:,1]-T[1]-.0)/.225)-1,(q[:,2]-T[2]-.115)/.19)*.19
    return r-.017+.022*fbm(p,30,3,5)
def hotte(p):
    c=np.array([0,1.98,-.36]);q=rotx(p,c,-.13)-c;y=q[:,1];R=.215+.075*(y+.42)/.84;r=np.hypot(q[:,0],q[:,2]*1.1);a=np.arctan2(q[:,2],q[:,0])
    w=.010*np.sin(a*22)*np.sin(y*62);d=np.maximum(np.abs(r-R+w)-.017,np.abs(y)-.42);d=np.minimum(d,np.maximum(r-R,np.abs(y+.40)-.02));d=smin(d,np.hypot(r-R-.0,y-.42)-.028+.006*np.sin(a*40+y*50),.01)
    return d+.004*fbm(p,20,2,3)
def sac(p):
    c=np.array([0,2.40,-.42]);d=ell(p,c,(.235,.17,.225));d=d+.020*np.sin(p[:,0]*31+3*np.sin(p[:,2]*9))+.03*fbm(p,6,3,8);return d
def sangles(p):
    d=np.full(len(p),9.)
    for x in(1,-1):
        P=[(x*.20,2.38,-.14),(x*.235,2.43,.10),(x*.20,2.25,.36),(x*.17,1.95,.34),(x*.20,1.70,.15),(x*.17,1.64,-.12)]
        for a,b in zip(P,P[1:]): d=smin(d,cap(p,a,b,.021),.01)
    return d
def ceinture(p):
    q=p-np.array([0,1.52,-.01]);return np.hypot(np.hypot(q[:,0]/1.12,q[:,2])-.305,(q[:,1]+.04*np.sin(np.arctan2(q[:,2],q[:,0])*2))/1.4)-.017
M=[]
def add(f,lo,hi,res,col,name,ratio_t,ds=(.02,.05,.11,.2),k=.25,mod=None):
    v,t=mesh(f,lo,hi,res);A=(k+(1-k)*ao(f,v,ds))[:,None];c=np.broadcast_to(np.array(col),(len(v),3))*A*(1+.45*fbm(v,6,3,11)[:,None])
    if mod is not None: c=mod(v,c)
    o=obj(name,v,t,c,'collecteur',ratio=min(1,ratio_t/len(t)));M.append(o);print(name,len(t),len(o.data.polygons),flush=True)
def usure(v,c):
    fr=np.clip(fbm(v,4,4,13)*1.8-.25,0,1)[:,None]*np.clip((v[:,1:2]-1.8)*1.6,0,1);c=c*(1-fr*.75)+np.array([.42,.45,.48])*fr*.75   # givre
    b=np.clip((1.05-v[:,1:2])*1.4,0,1);return c*(1-b*.7)+np.array([.016,.012,.011])*b*.7
def visage(v,c):
    q=rotx(v,T,-.10);k=np.zeros(len(v))
    for x in(1,-1): k=np.maximum(k,np.clip(1-ell(q,T+(x*.043,.012,.100),(.026,.024,.030))/.03,0,1))
    m=np.clip(1-np.abs(q[:,1]-(T[1]-.108+3.6*q[:,0]**2))/.05,0,1)*np.clip(1-np.abs(q[:,0])/.095,0,1)*(q[:,2]>T[2]);k=np.maximum(k*.96,m*.85)[:,None];return c*(1-k)+np.array([.018,.008,.008])*k
add(manteau,(-.78,.34,-.62),(.78,2.52,.74),.0165,(.060,.010,.012),'manteau',22000,mod=usure)
add(os_,(-.62,-.02,-.22),(.62,2.32,.48),.0125,(.115,.105,.10),'os',9000)
add(mains,(-.54,.35,.32),(.54,1.09,.68),.0052,(.13,.12,.12),'mains',10000,ds=(.006,.015,.03,.05))
add(tete,(-.17,2.22,.20),(.17,2.80,.80),.0046,(.150,.142,.138),'tete',12000,ds=(.008,.02,.04,.07),k=.15,mod=visage)
add(dents,(-.09,2.38,.52),(.09,2.56,.72),.0019,(.17,.135,.085),'dents',3500,ds=(.004,.01))
add(capuche,(-.34,2.18,-.06),(.34,2.98,.86),.0115,(.060,.010,.012),'capuche',8000,mod=usure)
add(fourrure,(-.24,2.24,.52),(.24,2.86,.80),.0085,(.085,.075,.068),'fourrure',6000,ds=(.01,.025))
add(hotte,(-.36,1.44,-.80),(.36,2.50,.02),.0115,(.105,.066,.038),'hotte',11000,ds=(.015,.04))
add(sac,(-.32,2.16,-.74),(.32,2.66,-.10),.0125,(.13,.11,.085),'sac',5000,mod=usure)
add(sangles,(-.30,1.60,-.20),(.30,2.48,.42),.0105,(.05,.032,.022),'sangles',3500)
add(ceinture,(-.40,1.42,-.36),(.40,1.62,.34),.0095,(.05,.032,.022),'ceinture',2500)
# moufles d'enfants qui depassent de la hotte
for i,(x,z,c) in enumerate(((.13,-.30,(.34,.03,.03)),(-.15,-.36,(.05,.12,.22)),(.02,-.24,(.30,.22,.06)))):
    a=np.array([x,2.56,z]);b=a+(x*.5,.10,.05);add(lambda p:smin(smin(cap(p,a,b,.026,.031),cap(p,b,b+(.0,.045,.01),.034,.026),.02),cap(p,b,b+(.045,.028,0),.014),.012)+.003*fbm(p,40,2,i),a-.11,b+.13,.0065,c,f'moufle{i}',900,ds=(.01,.02))
# clochettes
rr=np.random.default_rng(3)
def grelot(c,r,i):
    c=np.array(c);f=lambda p:np.minimum(smax(sph(p,c,r),-np.maximum(np.abs(p[:,2]-c[2])-r*.11,p[:,1]-c[1]+r*.1),r*.05),torus(p,c+(0,r*1.12,0),r*.2,r*.07));add(f,c-r*1.5,c+r*1.6,r/9,(.33,.21,.065),f'grelot{i}',700,ds=(r*.2,r*.5))
g=0
for a in np.linspace(.35,2.8,6): grelot((np.cos(a)*.355,1.455+.02*rr.random(),np.sin(a)*.315),.030+.010*rr.random(),g);g+=1
for x in(1,-1):
    for k in range(3): grelot((x*(.478+.035*np.cos(k*2.1)),1.06-.012*k,.375+.040*np.sin(k*2.1)),.020,g);g+=1
grelot((.03,2.60,.12),.032,g)
bpy.ops.object.select_all(action='DESELECT')
for o in M:o.select_set(True)
bpy.context.view_layer.objects.active=M[0];bpy.ops.object.join();O=bpy.context.object;O.name='Collecteur'
# armature + poids par distance aux os
z=lambda p:(p[0],-p[2],p[1])
ar=bpy.data.armatures.new('sq');A=bpy.data.objects.new('Squelette',ar);bpy.context.collection.objects.link(A);bpy.context.view_layer.objects.active=A;bpy.ops.object.mode_set(mode='EDIT')
for n,pa,a,b,r in B:
    e=ar.edit_bones.new(n);e.head=z(a);e.tail=z(b)
    if pa:e.parent=ar.edit_bones[pa]
bpy.ops.object.mode_set(mode='OBJECT')
co=np.empty(len(O.data.vertices)*3);O.data.vertices.foreach_get('co',co);co=co.reshape(-1,3);V=np.stack([co[:,0],co[:,2],-co[:,1]],1)
W=np.zeros((len(V),len(B)))
for i,(n,pa,a,b,r) in enumerate(B): W[:,i]=1/(np.maximum(cap(V,a,b,r*.55),.004)**(5 if 'main' in n or 'doigt' in n or 'avant' in n else 3.2))
ix={b[0]:i for i,b in enumerate(B)};W[:,ix['racine']]=0
hd=(V[:,1]>2.40)&(V[:,2]>.18);W[hd]=0;W[hd,ix['tete']]=1
nk=(~hd)&(V[:,1]>2.30)&(V[:,2]>.12)&(np.abs(V[:,0])<.12);W[nk]=0;W[nk,ix['cou']]=1
ho=(V[:,2]<-.115)&(V[:,1]>1.42);W[ho]=0;W[ho,ix['torse']]=1
low=(V[:,1]<1.45)&(np.abs(V[:,0])<.42)&(V[:,2]<.36)&(np.hypot(V[:,0]/1.1,V[:,2])>.20)
for s in 'GD': # la jupe suit surtout le bassin, un peu les cuisses
    W[low,ix['cuisse'+s]]*=.25;W[low,ix['tibia'+s]]*=.04;W[low,ix['pied'+s]]=0
    for n in('avant','main','doigts'):W[low&(np.abs(V[:,0])<.38),ix[n+s]]*=.02
idx=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,idx,1);w/=w.sum(1,keepdims=True)
vg=[O.vertex_groups.new(name=b[0]) for b in B]
for vi in range(len(V)):
    for k in range(4):
        if w[vi,k]>.004: vg[idx[vi,k]].add([vi],float(w[vi,k]),'REPLACE')
O.parent=A;m=O.modifiers.new('a','ARMATURE');m.object=A
export(os.path.join(OUT,'collecteur.glb'),export_skins=True,export_animations=False);print('total',len(O.data.polygons))
