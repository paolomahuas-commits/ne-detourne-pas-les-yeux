"""Textures PBR repetables : _c couleur, _n normales, _a (occlusion, rugosite, metal)."""
import numpy as np,os,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter,map_coordinates,distance_transform_edt
from multiprocessing import Pool
N=1024;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','tex')
Y,X=np.mgrid[0:N,0:N]/N
def R(s): return np.random.default_rng(s)
def vn(fx,fy,seed):
    g=R(seed).random((fy,fx))*2-1;c=np.stack([Y*fy,X*fx]);i=np.floor(c);f=c-i;f=f*f*f*(f*(f*6-15)+10);return map_coordinates(g,i+f,order=1,mode='grid-wrap')
def fb(f,o,seed,ay=1,ax=1):
    s=0;a=1;t=0
    for k in range(o): s=s+a*vn(int(f*ax*2**k),int(f*ay*2**k),seed+k*13);t+=a;a*=.5
    return s/t
def n01(a): return (a-a.min())/(np.ptp(a)+1e-9)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def lerp(a,b,t): return np.array(a)*(1-t[...,None])+np.array(b)*t[...,None]
def save(name,c,h,rough,k=6.,aok=5.,metal=0.):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*N/512*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*N/512*k
    n=np.stack([-gx,gy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    ao=np.clip(1-aok*np.maximum(gaussian_filter(h,14,mode='wrap')-h,0)-aok*.6*np.maximum(gaussian_filter(h,4,mode='wrap')-h,0),.1,1)
    c=np.clip(c,0,1)*(.45+.55*ao[...,None]);arm=np.stack([ao,np.clip(rough,0.03,1),np.broadcast_to(metal,ao.shape)],-1)
    for s,im,q in(('c',c**(1/2.2),88),('n',n*.5+.5,90),('a',arm,84)): Image.fromarray((np.clip(im,0,1)*255+.5).astype('u1')).save(f'{OUT}/{name}_{s}.jpg',quality=q,subsampling=0 if s=='n' else 2)
def neige():
    h=.55*fb(3,5,1)+.18*fb(24,4,5)+.05*R(1).random((N,N));g=gaussian_filter(R(2).random((N,N)),1.1,mode='wrap');h=h+.9*(g-.5)*.35
    c=lerp((.62,.70,.80),(.86,.89,.93),n01(gaussian_filter(h,2,mode='wrap')));save('neige',c,h,.78-.25*(g>.62),2.6,1.2)
def bois_base(seed,cols,gap,k,rows=1,noeud=6,contraste=1.):
    r=R(seed);u=X*cols;i=np.floor(u).astype(int)%cols;f=u-np.floor(u);off=r.random(cols)[i];tone=r.random(cols)[i];h0=r.random(cols)[i]
    yy=(Y+off*0);y2=np.floor((Y*rows+off)%rows)if rows>1 else 0
    if rows>1: seam=np.abs(((Y*rows+off)%1)-.5)*2;tone=r.random((rows+1,cols))[np.clip(np.floor((Y*rows+off)%rows).astype(int),0,rows),i]
    d=np.zeros((N,N))
    for q in range(noeud*cols):
        cx=(r.integers(cols)+.25+.5*r.random())/cols;cy=r.random();dx=np.abs(X-cx);dy=np.abs(Y-cy);dy=np.minimum(dy,1-dy);same=(np.floor(cx*cols)==i);e=np.hypot(dx*cols*4.2,dy*22);d+=same*np.exp(-e*e*1.2)
    w=fb(4,3,seed+1,1,cols*1.0)*.06;g=vn_line((X*cols*7+off*17+d*1.6+fb(3,3,seed+2,1,3)*1.4),seed);fine=fb(4,4,seed+3,1,40)
    grain=.62*g+.38*n01(fine);crack=ss(.80,.93,n01(fb(3,4,seed+4,1,34)));edge=ss(0,gap,np.minimum(f,1-f))
    if rows>1: edge=np.minimum(edge,ss(0,.012,1-seam))
    h=(h0*.18+grain*.16-crack*.35-d.clip(0,1)*.05+.05*np.cos((f-.5)*3))*edge-(1-edge)*.65;return h,grain,tone,crack,edge,d.clip(0,1)
def vn_line(u,seed):
    g=R(seed+77).random(4096);i=np.floor(u).astype(int);f=u-i;f=f*f*(3-2*f);return g[i%4096]*(1-f)+g[(i+1)%4096]*f
def planches():
    h,g,t,c,e,d=bois_base(3,8,.045,1);col=lerp((.055,.042,.034),(.235,.190,.150),g*.75+t*.3);gr=ss(.35,.75,n01(fb(3,4,9)));col=lerp1(col,(.17,.17,.165),gr*.45);col*=(1-.75*c-.55*d)[...,None]*(.15+.85*e)[...,None];save('planches',col,h,.86-.1*g,7)
def lerp1(a,b,t): return a*(1-t[...,None])+np.array(b)*t[...,None]
def plancher():
    h,g,t,c,e,d=bois_base(21,7,.02,1,rows=2);col=lerp((.085,.045,.024),(.27,.155,.082),g*.55+t*.5);us=ss(.4,.8,n01(fb(3,5,31)));col=lerp1(col,(.11,.082,.062),us*.5);col*=(1-.6*c-.5*d)[...,None]*(.12+.88*e)[...,None];save('plancher',col,h,.42+.38*us+.15*c,4)
def bois():
    h,g,t,c,e,d=bois_base(41,3,.012,1,noeud=3);col=lerp((.040,.020,.011),(.165,.085,.043),g*.8+t*.25);col*=(1-.5*c-.45*d)[...,None]*(.3+.7*e)[...,None];save('bois',col,h*.8,.48+.2*n01(fb(5,4,43)),3.4)
def voronoi(nx,ny,seed,jit=.42,ax=1.):
    r=R(seed);P=[((i+.5+(j%2)*.5+(r.random()-.5)*2*jit)/nx%1,(j+.5+(r.random()-.5)*2*jit)/ny%1) for j in range(ny) for i in range(nx)];d1=np.full((N,N),9.);d2=d1.copy();id_=np.zeros((N,N),int);wx=fb(9,3,seed+3)*.012;wy=fb(9,3,seed+4)*.012
    for k,(x,y) in enumerate(P):
        dx=np.abs(X+wx-x);dx=np.minimum(dx,1-dx)*nx/ny*ax;dy=np.abs(Y+wy-y);dy=np.minimum(dy,1-dy);d=np.hypot(dx,dy);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));id_=np.where(m,k,id_);d1=np.where(m,d,d1)
    return d1*ny,d2*ny,id_,len(P)
def pierre():
    a,b,i,n=voronoi(6,9,5,.34,.62);e=ss(.03,.22,b-a+.05*fb(20,3,8));r=R(6);t=r.random(n)[i];h=e*(.55+.35*t+.22*fb(10,5,7))+.05*fb(40,2,9);col=lerp((.115,.108,.10),(.30,.285,.26),t*.7+.4*n01(fb(8,5,10)));col=lerp1(col,(.20,.15,.10),(t>.72)*.5*np.ones((N,N)));mo=ss(.55,.8,n01(fb(4,5,12)));col=lerp1(col,(.055,.062,.045),mo*.45);col=lerp1(col,(.135,.128,.118),1-e);save('pierre',col,h,.88-.1*e,6)
def platre():
    st=ss(.45,.95,n01(fb(3,6,51)));cr=np.minimum(1,np.exp(-np.abs(fb(3,5,55))*95)+.6*np.exp(-np.abs(fb(5,5,59))*120));h=.16*fb(6,5,52)+.05*fb(50,3,53)-.20*cr*ss(.3,.7,n01(fb(2,3,60)));col=lerp((.42,.385,.32),(.30,.265,.21),st);co=ss(.72,.95,n01(fb(2,5,61,1,2)));col=lerp1(col,(.13,.105,.078),co*.6);col*=(1-.45*cr*ss(.3,.7,n01(fb(2,3,60))))[...,None];save('platre',col,h,.9*np.ones((N,N)),4,2.5)
def papier():
    im=Image.new('L',(N,N),0);d=ImageDraw.Draw(im);
    def fleur(cx,cy,s):
        for k in range(6):
            a=k*np.pi/3;x=cx+np.cos(a)*s*.55;y=cy+np.sin(a)*s*.55;d.ellipse([x-s*.36,y-s*.36,x+s*.36,y+s*.36],fill=170)
        d.ellipse([cx-s*.26,cy-s*.26,cx+s*.26,cy+s*.26],fill=255)
        for g in(-1,1):
            for q in range(9): x=cx+g*s*(.3+.12*q*np.sin(q*.4));y=cy+s*(1.0+q*.26);d.ellipse([x-s*.12,y-s*.07,x+s*.12,y+s*.07],fill=110)
    for j in range(4):
        for i in range(4): fleur(((i+.5+(j%2)*.5)%4)*256,(j+.35)*256,58)
    f=np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)))/255.;stripe=.5+.5*np.sign(np.sin(X*2*np.pi*8));col=lerp((.135,.165,.135),(.155,.185,.148),stripe);col=lerp1(col,(.32,.255,.165),f*.75);ta=ss(.5,.95,n01(fb(3,5,71)));col=lerp1(col,(.10,.080,.055),ta*.55);v=ss(.60,.95,n01(fb(2,6,75,1,3)));col=lerp1(col,(.055,.048,.040),v*.6);h=.05*fb(40,3,72)+.05*f+.10*fb(4,3,73);save('papier',col,h,.82*np.ones((N,N)),2.5,1)
def tuile():
    r=R(81);rows=8;v=Y*rows;j=np.floor(v).astype(int);fy=v-j;cols=14;u=X*cols+(j%2)*.5+.13*(j%3);i=np.floor(u).astype(int)%cols;fx=u-np.floor(u);t=r.random((rows,cols))[j%rows,i];L=r.random((rows,cols))[j%rows,i]*.12
    e=ss(0,.055,np.minimum(fx,1-fx));fy2=fy+L*0;h=(.25+.75*fy2)*e*.8+.12*t+.12*n01(fb(4,4,82,1,30));col=lerp((.045,.038,.033),(.165,.14,.118),t*.6+.4*n01(fb(4,4,83,1,24)));col*=(.2+.8*e)[...,None]*(.25+.75*ss(0,.14,fy2))[...,None];save('tuile',col,h,.88*np.ones((N,N)),6)
def roche():
    q=np.abs(fb(3,6,91));w=np.abs(fb(5,6,95));h=1.0-q*1.5-.5*w+.10*fb(40,3,97);ic=ss(.45,.8,n01(fb(3,5,98)));col=lerp((.045,.050,.058),(.17,.18,.195),n01(h)*.8+.2*n01(fb(30,3,99)));col=lerp1(col,(.24,.31,.38),ic*.55);save('roche',col,h*.8,.75-.5*ic,7,2.2)
def ecorce():
    a=fb(3,5,101,1,7);b=1-np.abs(fb(3,5,104,1.4,6))*2.6;pl=ss(.1,.9,n01(b));h=pl*.8+.2*a+.12*fb(30,3,107);col=lerp((.030,.024,.020),(.155,.125,.102),pl*.7+.3*n01(a));li=ss(.62,.85,n01(fb(4,5,109)));col=lerp1(col,(.13,.145,.12),li*.35);save('ecorce',col,h,.93*np.ones((N,N)),8)
def metal():
    ru=ss(.38,.72,n01(fb(4,7,111)));sc=ss(.86,.97,n01(fb(4,4,115,30,1)));col=lerp((.10,.108,.112),(.155,.062,.024),ru);col*=(.75+.5*n01(fb(20,4,117)))[...,None];h=.25*ru*fb(24,5,113)+.06*fb(6,4,112)-.05*sc;save('metal',col,h,.38+.5*ru,4,2,metal=.75*(1-ru))
def tissu():
    f=128;a=np.sin(X*2*np.pi*f);b=np.sin(Y*2*np.pi*f);ch=np.sign(np.sin(X*np.pi*f)*np.sin(Y*np.pi*f));h=.5*np.where(ch>0,np.abs(a),np.abs(b))+.25*fb(5,4,121);c=lerp((.42,.42,.42),(.66,.66,.66),n01(h)*.6+.4*n01(fb(5,5,123)));save('tissu',c,h*.5,.95*np.ones((N,N)),2.2,1)
def dalles():
    r=R(131);n=4;v=Y*n;j=np.floor(v).astype(int);u=X*n+(j%2)*.5;i=np.floor(u).astype(int)%n;fx=u-np.floor(u);fy=v-j;m=np.minimum(np.minimum(fx,1-fx),np.minimum(fy,1-fy))+.012*fb(12,4,134);e=ss(.010,.035,m);t=r.random((n,n))[j%n,i];cr=np.exp(-np.abs(fb(3,5,135))*70)*(t>.5);h=e*(.6+.12*t)+.07*fb(7,5,136)-.12*cr;us=n01(fb(4,5,137));col=lerp((.095,.090,.082),(.225,.21,.19),t*.4+.6*us);col*=(.25+.75*e)[...,None]*(1-.6*cr)[...,None];save('dalles',col,h,.42+.4*us,4)
def carrelage():
    n=8;fx=(X*n)%1;fy=(Y*n)%1;i=np.floor(X*n).astype(int);j=np.floor(Y*n).astype(int);m=np.minimum(np.minimum(fx,1-fx),np.minimum(fy,1-fy));e=ss(.012,.04,m);k=((i+j)%2);t=R(141).random((n,n))[j,i];col=lerp((.30,.285,.245),(.060,.070,.062),k*1.);col*=(.8+.3*t)[...,None];sa=ss(.45,.9,n01(fb(4,6,143)));col=lerp1(col,(.10,.078,.052),sa*.55);col*=(.22+.78*e)[...,None];save('carrelage',col,e*.5+.03*t+.02*fb(8,4,144),.22+.5*sa+.3*(1-e),3)
def terre():
    h=.6*fb(5,7,151)+.25*np.abs(fb(16,4,155));col=lerp((.032,.025,.020),(.115,.092,.072),n01(h));gl=ss(.62,.85,n01(fb(4,5,157)));col=lerp1(col,(.34,.39,.45),gl*.5);save('terre',col,h,.92-.4*gl,5,2.5)
def branche():
    S=1024;im=np.zeros((S,S,4));r=R(161);W=Image.new('RGBA',(S*2,S*2),(18,26,18,0));d=ImageDraw.Draw(W);H=Image.new('L',(S*2,S*2),0);dh=ImageDraw.Draw(H)
    def aig(x,y,a,L,sh):
        x2=x+np.cos(a)*L;y2=y+np.sin(a)*L;c=(int(16+26*sh),int(33+38*sh),int(20+20*sh),255);d.line([x,y,x2,y2],fill=c,width=4);dh.line([x,y,x2,y2],fill=int(90+160*sh),width=4)
    def rameau(x,y,a,L,ep,dens,g=0):
        n=int(L/7);px,py=x,y
        for k in range(n):
            t=k/n;a+=r.normal(0,.018);px+=np.cos(a)*7;py+=np.sin(a)*7+.02*k*.2
            d.line([px-np.cos(a)*8,py-np.sin(a)*8,px,py],fill=(44,32,24,255),width=max(2,int(ep*(1-t*.8))))
            for s in(-1,1):
                for _ in range(dens): aig(px,py,a+s*(.55+r.random()*.55),(62 if g else 48)*(1-t*.45)*(.7+.5*r.random()),r.random())
            if g==0 and k%9==4 and t<.90:
                for s in(-1,1): rameau(px,py,a+s*(.75+.15*r.random()),L*.50*(1-t)**.75+70,8,2,1)
        for _ in range(12): aig(px,py,a+r.normal(0,.5),44,r.random())
    rameau(S,S*2-10,-np.pi/2,S*2-150,22,2);im=np.asarray(W.resize((S,S),Image.LANCZOS)).astype(float)/255;hh=np.asarray(H.resize((S,S),Image.LANCZOS)).astype(float)/255
    al=im[...,3];col=(im[...,:3])**2.2;f=n01(fb(6,5,165));sn=ss(.52,.80,f*.55+gaussian_filter(al,14)*.35+.12*hh)*ss(.25,.7,al);col=col*(1-sn[...,None])+np.array([.68,.74,.82])*sn[...,None]
    dt=distance_transform_edt(al<.2,return_indices=True)[1];col=col[dt[0],dt[1]];out=np.dstack([np.clip(col,0,1)**(1/2.2),ss(.12,.55,al)]);Image.fromarray((out*255).astype('u1')).save(f'{OUT}/branche.png',optimize=True)
def flocon():
    n=128;y,x=np.mgrid[0:n,0:n]/(n-1)*2-1;r=np.hypot(x,y);a=np.exp(-r*r*5.5)*(1-ss(.8,1,r));Image.fromarray((np.dstack([np.ones((n,n,3)),a])*255).astype('u1')).save(f'{OUT}/flocon.png')
def lampe():
    n=512;y,x=np.mgrid[0:n,0:n]/(n-1)*2-1;r=np.hypot(x,y);a=np.arctan2(y,x);v=.42*np.exp(-(r*1.35)**4)+.75*np.exp(-(r*2.7)**4)+.12*np.exp(-((r-.60)*17)**2)+.05*np.sin(r*46)*np.exp(-r*2.2);v*=1+.05*np.sin(a*5+1)+.06*np.sin(a*2);v*=1-ss(.86,.99,r);c=np.dstack([v,v*.955,v*.86]);Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype('u1')).save(f'{OUT}/lampe.jpg',quality=92)
A=[neige,planches,plancher,bois,pierre,platre,papier,tuile,roche,ecorce,metal,tissu,dalles,carrelage,terre,branche,flocon,lampe]
def go(i):
    A[i]();return A[i].__name__
if __name__=='__main__':
    S=[i for i,f in enumerate(A) if len(sys.argv)<2 or f.__name__ in sys.argv[1:]]
    with Pool(4) as p:
        for n in p.imap_unordered(go,S): print(n,flush=True)
