"""Rochers, arbres morts, souches, racines et voiture."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sdf import *
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','models')
# rochers
reset()
for i in range(3):
    def f(p):
        d=ell(p,(0,.25,0),(.75,.5+.1*i,.6));
        for k in range(9):
            n=np.random.default_rng(i*20+k).normal(size=3);n/=np.linalg.norm(n);d=smax(d,p@n-(.42+.05*(k%3))-n[1]*.2,.03)
        return d+.05*fbm(p,2.3,4,i)+.012*fbm(p,14,3,i)
    v,t=mesh(f,(-1,-.3,-1),(1,1.2,1),.035);c=np.array([.17,.17,.18])*(.35+.65*ao(f,v,(.04,.1,.2)))[:,None]*(1+.5*fbm(v,5,3)[:,None]);obj(f'rocher{i}',v,t,c,'roche',ratio=1500/len(t))
export(os.path.join(OUT,'rochers.glb'))
# arbres morts
reset()
for i in range(3):
    r=np.random.default_rng(40+i);P=[];bk=np.array([.075,.062,.054])
    def br(p,d,L,R,g):
        n=7 if g==0 else 5;q=[p];rr=[R]
        for k in range(n):
            d=d+r.normal(0,.10+.07*g,3)+np.array([0,.05 if g else .02,0]);d/=np.linalg.norm(d);q.append(q[-1]+d*L/n);rr.append(R*(1-(k+1)/n*(.72 if g==0 else .85)))
            if g<3 and k>=(2 if g==0 else 1):
                for _ in range(2 if g<2 else 1):
                    a=r.random()*6.28;s=np.array([np.cos(a),.35+r.random()*.5,np.sin(a)]);e=d*.45+s;br(q[-1],e/np.linalg.norm(e),L*(.42+r.random()*.2),rr[-1]*.62,g+1)
        P.append((*tube(q,rr,(10,7,5,4)[g]),bk*(.75+.5*r.random())))
    br(np.array([0,-.2,0]),np.array([.05*i,1,.03]),6.2+i,.19+.03*i,0)
    v,t,c=join(P);c=c*(1+.5*fbm(v,7,3)[:,None]);obj(f'mort{i}',v,t,c,'ecorce');print('mort',len(t))
export(os.path.join(OUT,'arbres_morts.glb'))
# arbre creux geant (entree de l'antre) et tronc-cachette
reset()
def creux(p,R=1.55,open_=.62,h=2.35,top=6.5):
    a=np.arctan2(p[:,0],p[:,2]);y=p[:,1];rr=R*(1+1.1*np.exp(-np.clip(y,0,9)*1.35))*(1-.055*np.clip(y,0,9));ro=.16*R*np.sin(a*7+np.sin(y*.8)*1.5)*np.exp(-np.clip(y,0,9)*.35)+.05*np.sin(a*19+y)
    r=np.hypot(p[:,0],p[:,2]);d=(r-rr-ro)*.6;inn=(r-R*.62)*.8;d=smax(d,-smax(inn,y-top*.72,.2),.05)
    o=ell(p,(0,h*.46,R*1.1),(open_,h*.55,R*1.0));d=smax(d,-o,.08);d=smax(d,y-top-.8*noise(p,1.3,3),.1);return d+.07*fbm(p*np.array([3,.7,3]),1.2,4,2)+.015*fbm(p*np.array([3,.8,3]),6,2,4)
f=lambda p:creux(p);v,t=mesh(f,(-3.6,-.4,-3.6),(3.6,7.6,3.6),.075);c=np.array([.068,.056,.048])*(.25+.75*ao(f,v,(.06,.15,.3,.6)))[:,None]*(1+.6*fbm(v*np.array([4,.6,4]),2,3)[:,None]);obj('geant',v,t,c,'ecorce',ratio=16000/len(t))
f=lambda p:creux(p,.62,.33,2.15,3.4);v,t=mesh(f,(-1.6,-.3,-1.6),(1.6,4.2,1.6),.04);c=np.array([.075,.062,.052])*(.25+.75*ao(f,v,(.04,.1,.2,.3)))[:,None]*(1+.6*fbm(v*np.array([6,.8,6]),2,3)[:,None]);obj('cachette',v,t,c,'ecorce',ratio=7000/len(t))
export(os.path.join(OUT,'arbre_creux.glb'))
# voiture : break des annees 90, avant vers +Z
reset()
def prof(z,pts): return np.interp(z,[a for a,_ in pts],[b for _,b in pts])
Zc=[(-2.3,.92),(-2.22,1.0),(-1.9,1.02),(.75,.98),(1.55,.92),(2.15,.82),(2.3,.70)];Zr=[(-2.25,.95),(-2.05,1.34),(-1.85,1.44),(-1.2,1.47),(.0,1.46),(.35,1.38),(1.05,.96),(2.3,.6)]
def bas(p):
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];w=.86-.05*np.clip((z-1.5)/.8,0,1)**2-.05*np.clip((-z-1.7)/.6,0,1)**2-.10*np.clip((y-.62)/.4,0,1)**2-.05*np.clip((.45-y)/.25,0,1)
    d=smax(smax(x-w,y-prof(z,Zc),.07),.24-y,.05);d=smax(d,np.abs(z)-2.3,.09)
    for q in(1.42,-1.38): d=smax(d,-np.maximum(np.hypot(y-.34,z-q)-.385,.52-x),.02)
    for q in(-1.02,.02,.92): d=smax(d,-np.maximum(np.maximum(np.abs(z-q)-.005,.74-x),.40-y),.006)
    return smax(d,-np.maximum(np.abs(y-.70)-.006,.80-x),.006)
def hab(p):
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];w=.80-.42*np.clip(y-.93,0,1);d=smax(smax(x-w,y-prof(z,Zr),.09),.85-y,.02);return d
def vitre(p):
    x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];m=np.full(len(p),9.)
    for a,b in((-1.92,-1.12),(-1.02,-.06),(.04,.78)): m=np.minimum(m,np.maximum(np.maximum(a-z,z-b),np.maximum(1.0-y,np.maximum(y-1.37,y-(1.60-.62*np.clip(z+.02,0,2))))))
    side=np.maximum(m,.40-x);fr=np.maximum(np.maximum(x-.60,1.0-y),np.maximum(y-1.38,.25-z));bk=np.maximum(np.maximum(x-.58,1.02-y),np.maximum(y-1.34,z+1.95));return np.minimum(side,np.minimum(fr,bk))
def coq(p): return smax(hab(p),-np.maximum(vitre(p),-(hab(p)+.022)),.006)
v,t=mesh(bas,(-1,.1,-2.45),(1,1.15,2.45),.026);c=np.array([.055,.075,.085])*(.35+.65*ao(bas,v,(.03,.08,.2)))[:,None];rs=np.clip(fbm(v,6,4,3)*2.4-.6+np.clip(.45-v[:,1],0,1),0,1)[:,None];c=c*(1-rs)+np.array([.085,.045,.028])*rs;obj('caisse',v,t,c,'carrosserie',ratio=17000/len(t))
v,t=mesh(coq,(-.95,.8,-2.4),(.95,1.55,1.3),.022);c=np.broadcast_to(np.array([.055,.075,.085]),(len(v),3))*(.6+.4*ao(hab,v,(.03,.08)))[:,None];obj('habitacle',v,t,c,'carrosserie',ratio=9000/len(t))
f=lambda p:hab(p)+.016;v,t=mesh(f,(-.95,.93,-2.4),(.95,1.5,1.3),.045);obj('vitres',v,t,np.full((len(v),3),.012),'verre',ratio=2500/len(t))
P=[]
for x in(.76,-.76):
    for q in(1.42,-1.38):
        def f(p):
            r=np.hypot(p[:,1]-.33,p[:,2]-q);d=smax(r-.325,np.abs(p[:,0]-x)-.095,.03);d=smax(d,-np.maximum(r-.205,.068-np.abs(p[:,0]-x)),.01);a=np.arctan2(p[:,1]-.33,p[:,2]-q);return d+.006*np.sign(np.sin(a*44))*(r>.29)
        v,t=mesh(f,(x-.13,-.02,q-.36),(x+.13,.68,q+.36),.022);r=np.hypot(v[:,1]-.33,v[:,2]-q)[:,None];P.append((v,t,np.where(r<.207,np.array([.20,.20,.21]),np.array([.018,.018,.019]))))
def bx(c,b,col,r=.015):
    v,t=mesh(lambda p:box(p,c,b,r),np.array(c)-np.array(b)-.03,np.array(c)+np.array(b)+.03,.016);P.append((v,t,np.array(col)))
for z in(2.27,-2.29): bx((0,.46,z),(.84,.075,.07),(.03,.03,.032),.03)
bx((0,.66,2.215),(.42,.065,.04),(.022,.022,.024))
for x in(.94,-.94): bx((x*1.0,1.03,.72),(.095,.06,.045),(.05,.07,.08),.03)
v,t,c=join(P);obj('pieces',v,t,c,'pieces',ratio=11000/len(t));P=[]
for x in(.61,-.61): bx((x,.67,2.215),(.15,.070,.045),(.85,.86,.82))
v,t,c=join(P);obj('phares',v,t,c,'phares',ratio=.35);P=[]
for x in(.68,-.68): bx((x,.78,-2.275),(.10,.13,.035),(.25,.012,.012))
v,t,c=join(P);obj('feux',v,t,c,'feux',ratio=.35)
export(os.path.join(OUT,'voiture.glb'));print('voiture ok')
