"""Les deux joueurs du mode a deux : Adrien (caban, bonnet gris) et Lucie (doudoune, bonnet moutarde, cheveux longs).
python outils/heros.py adrien|lucie   ->  assets/models/heros_<nom>.glb  (un seul maillage a squelette)"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sdf import *
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','models')
NOM=sys.argv[1] if len(sys.argv)>1 else 'adrien';L=NOM=='lucie'
reset()
B=[('racine',None,(0,0,0),(0,.2,0),.01),('bassin','racine',(0,.98,0),(0,1.12,0),.15),('dos','bassin',(0,1.12,0),(0,1.30,0),.15),('torse','dos',(0,1.30,0),(0,1.47,0),.16),('cou','torse',(0,1.47,-.005),(0,1.56,.01),.06),('tete','cou',(0,1.56,.01),(0,1.76,.02),.10)]
sh=.172 if L else .190
for s,x in(('G',1),('D',-1)):
    B+=[('bras'+s,'torse',(x*sh,1.405,0),(x*(sh+.050),1.15,-.012),.060),('avant'+s,'bras'+s,(x*(sh+.050),1.15,-.012),(x*(sh+.066),.905,.045),.050),('main'+s,'avant'+s,(x*(sh+.066),.905,.045),(x*(sh+.070),.79,.075),.045),
        ('cuisse'+s,'bassin',(x*.092,.96,0),(x*.102,.53,.012),.080),('tibia'+s,'cuisse'+s,(x*.102,.53,.012),(x*.108,.10,-.015),.060),('pied'+s,'tibia'+s,(x*.108,.10,-.015),(x*.118,.03,.14),.05)]
TH=.66 # bras ecartes au repos (radians) : la manche et le flanc ne se touchent pas, donc ne se soudent pas ; js/partenaire.js les rabat (ECART)
def ecarte(q,x):
    c,s=np.cos(x*TH),np.sin(x*TH);u,v=q[0]-x*sh,q[1]-1.405;return(x*sh+u*c-v*s,1.405+u*s+v*c,q[2])
B=[(n,pa,ecarte(a,1 if n[-1]=='G' else -1),ecarte(b,1 if n[-1]=='G' else -1),r) if n[:4] in('bras','avan','main') else (n,pa,a,b,r) for n,pa,a,b,r in B]
P={b[0]:b for b in B}
def corps(p):
    y=p[:,1];W=np.interp(y,[.6,.8,.98,1.12,1.28,1.40,1.47,1.52],[.205,.200,.188,.168 if L else .182,.180 if L else .196,.150 if L else .166,.098,.070]);Dp=np.interp(y,[.6,.8,.98,1.12,1.28,1.40,1.47,1.52],[.165,.160,.150,.140,.150,.136,.105,.080])
    return(np.hypot(p[:,0]/W,(p[:,2]+.004)/Dp)-1)*np.minimum(W,Dp)*.9
def long_(p,s): # distance parcourue le long du bras, depuis l'epaule
    a=np.array(P['bras'+s][2]);u=np.array(P['avant'+s][3])-a;return(p-a)@(u/np.linalg.norm(u))
def seg(p,n,ra,rb): return cap(p,P[n][2],P[n][3],ra,rb)
HEM=.70 if L else .74
def veste(p):
    y=p[:,1];a=np.arctan2(p[:,2],p[:,0]);W=np.interp(y,[.6,.8,.98,1.12,1.28,1.40,1.47,1.52],[.205,.200,.188,.168 if L else .182,.180 if L else .196,.150 if L else .166,.098,.070]);Dp=np.interp(y,[.6,.8,.98,1.12,1.28,1.40,1.47,1.52],[.165,.160,.150,.140,.150,.136,.105,.080])
    r=np.hypot(p[:,0]/W,(p[:,2]+.004)/Dp);d=(r-1)*np.minimum(W,Dp)*.9
    pli=.006*np.sin(a*7+3*np.sin(y*9)+4*fbm(p,2.2,2,2))*np.interp(y,[.7,1.0,1.3],[1.6,.9,.3])
    d=d-pli
    if L: # doudoune : bourrelets
        q=np.abs(np.sin((y+.012*np.sin(a*2))*np.pi/.068));d=d+.013*np.power(1-q,2.2)-.004
    for x in(1,-1):
        s='G' if x>0 else 'D';e=smin(seg(p,'bras'+s,.060 if L else .064,.062),cap(p,P['avant'+s][2],np.array(P['avant'+s][2])+.90*(np.array(P['avant'+s][3])-np.array(P['avant'+s][2])),.064,.054),.03)
        l=long_(p,s);e=e-.004*np.sin(l*52+p[:,2]*16+3*fbm(p,5,2,4))*(0 if L else 1)-.006*fbm(p,9,2,5)
        if L:e=e+.011*np.power(1-np.abs(np.sin(l*np.pi/.062)),2.2)-.003
        d=smin(d,e,.050)
    d=smax(d,(HEM+.008*np.sin(a*5))-y,.012);d=smax(d,y-1.50,.02);bas=np.maximum((np.hypot(p[:,0]/.165,p[:,2]/.125)-1)*.13,y-(HEM+.10));d=smax(d,-bas,.01)
    # fermeture, rabat et poches
    f=np.stack([p[:,0],y-1.10,p[:,2]-Dp-.004],1);d=smin(d,box(f,(0,0,0),(.014 if L else .030,.36,.010),.006),.006)
    for x in(1,-1): d=smin(d,box(roty(p,(x*.105,.93,.13),x*.55),(x*.105,.93,.137),(.055,.012 if L else .030,.010),.006),.008)
    return d+.0022*fbm(p,34,2,3)
def col(p):
    y=p[:,1]
    if L: # col remonte et capuche rabattue bordee de fourrure
        a=np.hypot(np.hypot(p[:,0]/1.08,p[:,2]+.005)-.098,(y-1.475)*.75)-.030
        c=smax(ell(p,(0,1.44,-.115),(.135,.115,.085)),-ell(p,(0,1.52,-.09),(.095,.085,.060)),.015);return smin(a,c,.03)+.004*fbm(p,16,3,6)
    a=np.hypot(np.hypot(p[:,0]/1.12,p[:,2]+.010)-.104,(y-1.470+.10*np.clip(p[:,2],0,1))*.55)-.017
    for x in(1,-1): a=smin(a,box(rotz(p,(x*.075,1.36,.125),x*-.42),(x*.075,1.36,.128),(.045,.085,.007),.006),.012)
    return a+.002*fbm(p,30,2,6)
def fourrure(p):
    t=np.clip((p[:,2]+.20)/.20,0,1);l=np.hypot(np.hypot(p[:,0]/1.18,(p[:,2]+.085)/.78)-.112,p[:,1]-(1.545-.045*t))-.019
    return l+.012*fbm(p,42,3,5)
def jambes(p):
    d=np.full(len(p),9.)
    for s,x in(('G',1),('D',-1)):
        e=smin(seg(p,'cuisse'+s,.094,.068),seg(p,'tibia'+s,.066,.054),.03);d=smin(d,e,.03)
    d=smin(d,ell(p,(0,.93,0),(.155,.12,.118)),.04);d=smax(d,.16-p[:,1],.01);return d+.005*np.sin(p[:,1]*44+p[:,0]*30+5*fbm(p,5,2,3))*np.clip((.62-p[:,1])*4,.15,1)+.002*fbm(p,30,2,4)
def bottes(p):
    d=np.full(len(p),9.)
    for x in(1,-1):
        c=x*.110;e=smin(cap(p,(c,.27,-.016),(c,.09,-.018),.066,.054),ell(p,(c+x*.004,.066,.055),(.050,.052,.118)),.045);e=smax(e,-(p[:,1]-.012),.006)
        s=box(p,(c+x*.004,.018,.042),(.046,.016,.112),.014);e=smin(e,s,.004);e=smin(e,np.hypot(np.hypot(p[:,0]-c,p[:,2]+.017)-.064,p[:,1]-.275)-.012,.008);d=np.minimum(d,e)
        for k in range(4): d=smin(d,cap(p,(c-.028,.115+k*.036,.052-k*.010),(c+.028,.125+k*.036,.052-k*.010),.0045),.003)
    return d+.0016*fbm(p,30,2,5)
def gants(p):
    d=np.full(len(p),9.)
    for s,x in(('G',1),('D',-1)):
        a=np.array(P['main'+s][2]);b=np.array(P['main'+s][3]);u=(b-a)/np.linalg.norm(b-a);d=np.minimum(d,cap(p,a-u*.045,a+u*.004,.045,.040));c=a+u*.055;d=smin(d,ell(p,c,(.026,.050,.044)),.02)
        for f in range(4):
            z=(f-1.5)*.021;q=c+u*.036+np.array([0,0,z]);m=q+u*.038+np.array([-x*.008,0,.004]);
            if s=='D': m=q+u*.020+np.array([-x*.026,0,0]);e=m-u*.030+np.array([-x*.014,0,0])
            else: e=m+u*.026+np.array([-x*.018,0,.004])
            d=smin(d,cap(p,q,m,.0135,.0125),.008);d=smin(d,cap(p,m,e,.0120,.0105),.006)
        t=c+np.array([-x*.006,.018,.040]);d=smin(d,cap(p,t,t+u*.034+np.array([-x*.016,0,.010]),.0145,.0120),.01)
    return d+.0015*fbm(p,50,2,6)
T=np.array([0,1.655,.018])
def tete(p):
    q=p;d=ell(q,T+(0,.018,-.012),(.072,.092,.088));d=smin(d,ell(q,T+(0,-.050,.020),(.052 if L else .057,.056,.058)),.035);d=smin(d,ell(q,T+(0,-.086,.040),(.020 if L else .025,.018,.018)),.022)
    for x in(1,-1):
        d=smin(d,ell(q,T+(x*.040,-.026 if not L else -.022,.050),(.020,.016,.018)),.022);d=smax(d,-ell(q,T+(x*.030,.004,.088),(.019,.012,.018)),.012)
        d=smin(d,cap(q,T+(x*.012,.020,.082),T+(x*.044,.020,.066),.0072,.0050),.010)
        d=smin(d,cap(q,T+(x*.018,.0082,.0745),T+(x*.043,.0062,.0650),.0050,.0040),.004);d=smin(d,cap(q,T+(x*.019,-.0065,.0755),T+(x*.041,-.0065,.0665),.0038,.0032),.004)
        d=smin(d,ell(q,T+(x*.0095,-.034,.090),(.0062,.0056,.0075) if L else (.0080,.0070,.0090)),.008)
    d=smin(d,cap(q,T+(0,.012,.078),T+(0,-.026,.095 if L else .102),.0056 if L else .0070,.0080 if L else .0105),.012)
    d=smin(d,ell(q,T+(0,-.058,.080),(.021,.0070,.0090)),.007);d=smin(d,ell(q,T+(0,-.067,.078),(.018,.0068,.0085)),.006)
    d=smin(d,cap(p,(0,1.60,-.010),(0,1.46,-.012),.050 if L else .056,.058),.03);return d+.0009*fbm(p,60,3,7)
def yeux(p):
    d=np.full(len(p),9.)
    for x in(1,-1): d=np.minimum(d,sph(p,T+(x*.0305,.0000,.0620),.0128))
    return d
def bonnet(p):
    a=np.arctan2(p[:,2]-.004,p[:,0]);c=T+(0,.040,-.014);d=ell(p,c,(.088,.108 if L else .100,.101));d=smax(d,(T[1]+.040-.16*(p[:,2]-.0))-p[:,1],.006)
    d=d+.0024*np.sin(a*34)
    r=np.hypot(p[:,0]/.088,(p[:,2]-.004)/.101);h=T[1]+.057-.16*p[:,2];b=np.maximum(np.abs((r-1)*.095-.001)-.0085,np.abs(p[:,1]-h)-.020);d=smin(d,b+.0028*np.sin(a*44),.006)
    return d+.0014*fbm(p,40,2,8)
def pompon(p): return sph(p,T+(0,.158,-.020),.040)+.016*fbm(p,60,2,9)
def echarpe(p):
    d=np.full(len(p),9.)
    for k,(y,R,r) in enumerate(((1.505,.090,.030),(1.545,.081,.027),(1.572,.076,.021))):
        q=rotx(p,(0,y,0),.16-.10*k);q=rotz(q,(0,y,0),.07*(k-1));d=smin(d,np.hypot(np.hypot(q[:,0]/1.02,(q[:,2]-.014)/1.10)-R,(q[:,1]-y)*.80)-r,.010)
    d=smin(d,cap(p,(.045,1.50,.110),(.062,1.24,.176 if not L else .168),.026,.030),.02);d=smin(d,cap(p,(.036,1.50,.118),(.020,1.33,.180 if not L else .170),.022,.026),.02)
    a=np.arctan2(p[:,2],p[:,0]);return d+.0030*np.sin(p[:,1]*190+a*3)+.006*fbm(p,13,3,10)
def cheveux(p):
    if L:
        d=np.full(len(p),9.);rr=np.random.default_rng(5)
        for i in range(34):
            a=np.pi*(-.06-.88*i/33);x,z=np.cos(a),np.sin(a);h=.0+.02*rr.random();b=T+(x*.078,.010+h,z*.090-.004);m=T+(x*(.098+.01*rr.random()),-.085,z*.108-.010);e=T+(x*(.112+.02*rr.random()),-.215-.05*rr.random()-.03*abs(z),z*.125-.012)
            d=smin(d,cap(p,b,m,.015,.017),.007);d=smin(d,cap(p,m,e,.016,.005),.007)
        for x in(1,-1): d=smin(d,cap(p,T+(x*.070,.030,.040),T+(x*.082,-.060,.034),.010,.008),.008);d=smin(d,cap(p,T+(x*.082,-.060,.034),T+(x*.094,-.190,.050),.009,.004),.008)
        return d+.0030*np.sin(np.arctan2(p[:,2],p[:,0])*60+p[:,1]*20)+.003*fbm(p,30,2,11)
    d=smax(ell(p,T+(0,.012,-.018),(.079,.096,.094)),p[:,2]-.028+.4*(p[:,1]-T[1]),.01);d=smax(d,(T[1]-.055+.35*p[:,2])-p[:,1],.012);return d+.0035*fbm(p,70,2,11)
def lampe(p): # lampe torche dans la main droite
    a=np.array(P['mainD'][2]);b=np.array(P['mainD'][3]);u=(b-a)/np.linalg.norm(b-a);c=a+u*.085+np.array([.014,0,0]);f=np.array([0,0,1.])
    d=cap(p,c-f*.070,c+f*.072,.0165);d=smin(d,cap(p,c+f*.076,c+f*.098,.020,.029),.006);d=np.maximum(d,p[:,2]-(c[2]+.098));return d+.0008*np.sin(p[:,2]*600)
def verre(p):
    a=np.array(P['mainD'][2]);b=np.array(P['mainD'][3]);u=(b-a)/np.linalg.norm(b-a);c=a+u*.085+np.array([.014,0,0]);q=p-c-np.array([0,0,.100]);return np.maximum(np.hypot(q[:,0],q[:,1])-.0245,np.abs(q[:,2])-.004)
M=[]
def add(f,lo,hi,res,col,name,n,ds=(.01,.03,.07,.14),k=.30,mod=None,mt='heros',var=.35):
    v,t=mesh(f,lo,hi,res);A=(k+(1-k)*ao(f,v,ds))[:,None];c=np.broadcast_to(np.array(col),(len(v),3))*A*(1+var*fbm(v,9,3,11)[:,None])
    if mod is not None:c=mod(v,c)
    o=obj(name,v,t,c,mt,ratio=min(1,n/len(t)));M.append(o);print(name,len(t),len(o.data.polygons),flush=True)
def neige(v,c): # neige accrochee aux epaules et aux bottes
    f=np.clip(fbm(v,7,3,13)*2.0-.10,0,1)[:,None]*np.clip((v[:,1:2]-1.38)*9,0,1);b=np.clip(fbm(v,9,3,15)*1.6+.35,0,1)[:,None]*np.clip((HEM+.10-v[:,1:2])*4,0,1)*.55;k=np.maximum(f*.8,b);return c*(1-k)+np.array([.46,.50,.55])*k
def nj(v,c):
    k=np.clip((.40-v[:,1:2])*3.4,0,1)*np.clip(fbm(v,11,3,15)*1.8+.30,0,1)[:,None]*.55;return c*(1-k)+np.array([.46,.50,.55])*k
def nb(v,c):
    k=np.clip((.085-v[:,1:2])*12+fbm(v,14,3,2)[:,None]*.9,0,1)*.7;return c*(1-k)+np.array([.50,.54,.60])*k
def peau(v,c):
    q=v-T;r=np.zeros(len(v));l=np.zeros(len(v));o=np.zeros(len(v))
    for x in(1,-1): r=np.maximum(r,np.exp(-(((q[:,0]-x*.040)/.018)**2+((q[:,1]+.028)/.016)**2)));o=np.maximum(o,np.exp(-(((q[:,0]-x*.030)/.018)**2+((q[:,1]-.001)/.011)**2))*(q[:,2]>.04))
    r=np.maximum(r,np.exp(-((q[:,0]/.012)**2+((q[:,1]+.030)/.016)**2+((q[:,2]-.098)/.02)**2)));l=np.exp(-((q[:,0]/.021)**2+((q[:,1]+.062)/.009)**2))*(q[:,2]>.06)
    s=np.maximum.reduce([np.exp(-(((q[:,0]-x*.029)/.019)**2+((q[:,1]-.0215-.002*0)/.0042)**2))*(q[:,2]>.045) for x in(1,-1)])
    c=c*(1-.45*r[:,None])+np.array([.46,.15,.11])*.45*r[:,None];c=c*(1-.6*l[:,None])+np.array([.33,.10,.09])*.6*l[:,None];c=c*(1-.42*o[:,None]);c=c*(1-.8*s[:,None])+np.array([.05,.03,.02])*.8*s[:,None]
    if not L:
        b=np.clip((-.030-q[:,1])/.02,0,1)*np.clip((q[:,2]+.02)/.03,0,1)*(1-l)*np.clip((q[:,1]+.115)/.02,0,1);c=c*(1-.38*b[:,None])+np.array([.05,.040,.035])*.38*b[:,None]
    return c
def iris(v,c):
    r=np.full(len(v),9.)
    for x in(1,-1): r=np.minimum(r,np.hypot(v[:,0]-T[0]-x*.0300,v[:,1]-T[1]-.0002)+np.clip(.066-(v[:,2]-T[2]),0,1)*9)
    c=np.broadcast_to(np.array([.50,.48,.45]),c.shape).copy();c[r<.0064]=(.10,.16,.10) if L else (.12,.075,.04);c[(r<.0070)&(r>=.0058)]=(.03,.03,.03);c[r<.0030]=(.004,.004,.004);return c
if L: CV,CP,CB,CE,CG,CF=(.030,.085,.070),(.035,.040,.055),(.42,.245,.035),(.36,.33,.27),(.10,.035,.03),(.42,.36,.28)
else: CV,CP,CB,CE,CG,CF=(.032,.040,.062),(.050,.043,.036),(.115,.120,.125),(.19,.055,.035),(.030,.026,.024),(.2,.2,.2)
add(veste,(-.62,HEM-.05,-.26),(.62,1.55,.26),.0078,CV,'veste',11000,mod=neige)
add(col,(-.24,1.24,-.24),(.24,1.60,.22),.0062,CV,'col',3000,mod=neige)
if L: add(fourrure,(-.20,1.42,-.24),(.20,1.62,.10),.0062,CF,'fourrure',3500,ds=(.006,.015))
add(jambes,(-.24,.12,-.16),(.24,1.08,.16),.0085,CP,'jambes',4200,mod=nj)
add(bottes,(-.22,-.01,-.12),(.22,.32,.20),.0062,(.060,.036,.020) if L else (.028,.022,.018),'bottes',4200,mod=nb)
add(gants,(-.70,.82,-.06),(.70,1.12,.18),.0050,CG,'gants',4600,ds=(.006,.015,.03))
add(tete,(-.12,1.44,-.13),(.12,1.79,.15),.0034,(.43,.285,.215) if L else (.40,.262,.190),'tete',7500,ds=(.006,.014,.03),k=.42,mod=peau,mt='heros_peau',var=.10)
add(yeux,(-.05,1.63,.055),(.05,1.68,.10),.0016,(.5,.48,.45),'yeux',1800,ds=(.004,.008),k=.8,mod=iris,mt='heros_oeil',var=0)
add(bonnet,(-.13,1.66,-.15),(.13,1.84,.14),.0036,CB,'bonnet',6500,ds=(.006,.015,.03))
if L: add(pompon,(-.07,1.75,-.10),(.07,1.89,.06),.0045,(.50,.44,.33),'pompon',2200,ds=(.006,.015))
add(echarpe,(-.17,1.16,-.14),(.17,1.64,.26),.0050,CE,'echarpe',7000,ds=(.006,.015,.03))
add(cheveux,(-.16,1.34,-.18),(.16,1.76,.10),.0040,(.085,.034,.016) if L else (.030,.020,.014),'cheveux',8000 if L else 3000,ds=(.006,.015,.03))
LC=np.array(P['mainD'][3]);add(lampe,tuple(LC+(-.10,-.09,-.13)),tuple(LC+(.10,.09,.14)),.0030,(.045,.046,.050),'lampe',2600,ds=(.006,.015),mt='heros_lampe',var=.1)
add(verre,tuple(LC+(-.10,-.09,.05)),tuple(LC+(.10,.09,.14)),.0030,(1,1,1),'verre',500,ds=(.006,),k=1,mt='heros_verre',var=0)
bpy.ops.object.select_all(action='DESELECT')
for o in M:o.select_set(True)
bpy.context.view_layer.objects.active=M[0];N=[(o.name,len(o.data.vertices)) for o in M];bpy.ops.object.join();O=bpy.context.object;O.name='Heros'
z=lambda p:(p[0],-p[2],p[1])
ar=bpy.data.armatures.new('sq');A=bpy.data.objects.new('Squelette',ar);bpy.context.collection.objects.link(A);bpy.context.view_layer.objects.active=A;bpy.ops.object.mode_set(mode='EDIT')
for n,pa,a,b,r in B:
    e=ar.edit_bones.new(n);e.head=z(a);e.tail=z(b)
    if pa:e.parent=ar.edit_bones[pa]
bpy.ops.object.mode_set(mode='OBJECT')
co=np.empty(len(O.data.vertices)*3);O.data.vertices.foreach_get('co',co);co=co.reshape(-1,3);V=np.stack([co[:,0],co[:,2],-co[:,1]],1);ix={b[0]:i for i,b in enumerate(B)}
W=np.zeros((len(V),len(B)))
for i,(n,pa,a,b,r) in enumerate(B): W[:,i]=1/(np.maximum(cap(V,a,b,r*.6),.004)**(4 if n[:4] in('main','avan','bras','pied') else 3.0))
W[:,ix['racine']]=0;deb={};i0=0
for n,k in N: deb[n]=(i0,i0+k);i0+=k
def tout(n,os_):
    if n in deb: a,b=deb[n];W[a:b]=0;W[a:b,ix[os_]]=1
for n in('yeux','bonnet','pompon'): tout(n,'tete')
for n in('lampe','verre'): tout(n,'mainD')
a,b=deb['tete'];h=V[a:b,1];W[a:b]=0;k=np.clip((h-1.52)/.05,0,1);W[a:b,ix['tete']]=k;W[a:b,ix['cou']]=1-k
a,b=deb['cheveux'];h=V[a:b,1];W[a:b]=0;k=np.clip((h-1.44)/.10,0,1);W[a:b,ix['tete']]=k;W[a:b,ix['torse']]=1-k
a,b=deb['echarpe'];h=V[a:b,1];W[a:b]=0;k=np.clip((h-1.47)/.05,0,1);W[a:b,ix['cou']]=k;W[a:b,ix['torse']]=1-k
a,b=deb['col'];W[a:b]=0;W[a:b,ix['torse']]=1
if 'fourrure' in deb: tout('fourrure','torse')
a,b=deb['bottes'];w=W[a:b].copy();W[a:b]=0
for s,x in(('G',1),('D',-1)):
    m=V[a:b,0]*x>0;k=np.clip((.16-V[a:b,1])/.07,0,1);W[a:b,ix['pied'+s]]=m*k;W[a:b,ix['tibia'+s]]=m*(1-k)
a,b=deb['gants']
for s,x in(('G',1),('D',-1)):
    m=V[a:b,0]*x>0;W[a:b][m]=0;W[a:b,ix['main'+s]]=np.where(m,1,W[a:b,ix['main'+s]])
    for n in ix:
        if n!='main'+s: W[a:b,ix[n]]=np.where(m,0,W[a:b,ix[n]])
a,b=deb['jambes']
for n in ix:
    if n[:4] in('bras','avan','main','tors','cou','tete'): W[a:b,ix[n]]=0
for s,x in(('G',1),('D',-1)):
    m=np.clip(.5+V[a:b,0]*x/.05,0,1)
    for n in('cuisse','tibia','pied'): W[a:b,ix[n+s]]*=m
a,b=deb['veste']
for n in ix:
    if n[:4] in('main','pied','tibi','tete','bras','avan'): W[a:b,ix[n]]=0
for s in'GD': W[a:b,ix['cuisse'+s]]*=.30
W[a:b]/=W[a:b].sum(1,keepdims=True)+1e-12;db=corps(V[a:b]);doux=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
for s,x in(('G',1),('D',-1)): # manche : elle ne suit que le bras ; le raccord se fait sur l'epaule
    da=np.minimum(seg(V[a:b],'bras'+s,.062,.062),seg(V[a:b],'avant'+s,.062,.056));m=doux((db-da+.030)/.075)*(V[a:b,0]*x>.05);l=long_(V[a:b],s);k=doux((l-.205)/.10)
    W[a:b]*=(1-m)[:,None];W[a:b,ix['bras'+s]]+=m*(1-k);W[a:b,ix['avant'+s]]+=m*k
idx=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,idx,1);w/=w.sum(1,keepdims=True)+1e-12
vg=[O.vertex_groups.new(name=b[0]) for b in B]
for vi in range(len(V)):
    for k in range(4):
        if w[vi,k]>.004: vg[idx[vi,k]].add([vi],float(w[vi,k]),'REPLACE')
O.parent=A;m=O.modifiers.new('a','ARMATURE');m.object=A
export(os.path.join(OUT,f'heros_{NOM}.glb'),export_skins=True,export_animations=False);print('total',len(O.data.polygons))
