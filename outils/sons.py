"""Toute la bande sonore est synthetisee ici (aucun echantillon externe). Melodie : Douce nuit (1818, domaine public)."""
import numpy as np,os,sys,subprocess,wave
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
from multiprocessing import Pool
SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','snd')
r=np.random.default_rng(1)
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,a,b,o=2):
    if a and b: return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x,axis=0)
    return sosfilt(butter(o,b or a,'low' if b else 'high',fs=SR,output='sos'),x,axis=0)
def circ(n,f):  # bruit periodique filtre par une courbe de gain f(freq)
    F=np.fft.rfft(r.normal(size=n));return nrm(np.fft.irfft(F*f(np.fft.rfftfreq(n,1/SR)),n))
def nrm(x,p=1.): return x/(np.abs(x).max()+1e-9)*p
def env(n,a,d,c=4.): t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)*c/d)
def pad(x,d): return np.concatenate([x,np.zeros((int(d*SR),)+x.shape[1:])])
def ir(d,dark=3500,w=2):
    t=T(d);return np.stack([bp(r.normal(size=len(t))*np.exp(-t*6.2/d),60,dark,1) for _ in range(w)],1)
def rev(x,d=2.5,mix=.4,dark=3500):
    x=x if x.ndim==2 else np.stack([x,x],1);x=pad(x,d);h=ir(d,dark);h/=np.sqrt((h**2).sum(0));w=np.stack([fftconvolve(x[:,i],h[:,i])[:len(x)] for i in(0,1)],1);return x*(1-mix)+w*mix*1.0
def put(b,x,t,g=1.):
    i=int(t*SR);n=min(len(x),len(b)-i)
    if n>0: b[i:i+n]+=x[:n]*(g if b.ndim==1 or x.ndim==2 else np.asarray(g))
def save(n,x,p=.9,br=None,fo=.02):
    x=nrm(x,p);k=int(fo*SR)
    if k: x[-k:]=(x[-k:].T*np.linspace(1,0,k)).T
    ch=1 if x.ndim==1 else 2;f=f'/tmp/snd_{n}.wav'
    with wave.open(f,'wb') as w: w.setnchannels(ch);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-b:a',br or('80k' if ch==1 else '128k'),f'{OUT}/{n}.mp3'],check=True);os.remove(f)
def loop(n,x,p=.8,br='112k'): k=int(.3*SR);save(n,np.concatenate([x,x[:k]]),p,br,0)
G=lambda f0,w:(lambda f:np.exp(-(np.log((f+1)/f0)/w)**2))
def per(n,k,s): # modulation lente periodique
    q=np.random.default_rng(s);t=np.arange(n)/n;return nrm(sum(q.normal()/(i**.7)*np.sin(2*np.pi*(i*t+q.random())) for i in range(1,k)))
def vent():
    n=SR*26;x=[]
    for c in(0,1):
        a=circ(n,G(170,1.0))*(.55+.3*per(n,9,1+c));b=circ(n,G(520,.35))*np.clip(per(n,13,3+c)*.8,0,1)**1.3*.55;h=circ(n,G(1150,.10))*np.clip(per(n,11,5)-.15,0,1)**1.6*.30;s=circ(n,G(5200,.6))*(.4+.4*per(n,17,7+c))*.05;x.append(a+b+h+s)
    loop('vent',np.stack(x,1))
def vent_int():
    n=SR*22;x=[circ(n,G(110,.8))*(.6+.35*per(n,9,11+c))+circ(n,G(410,.10))*np.clip(per(n,9,13)-.1,0,1)*.32+circ(n,G(655,.05))*np.clip(per(n,7,14)-.25,0,1)*.2 for c in(0,1)];loop('vent_int',np.stack(x,1),.7)
def nap(n,fs,det,mod,seed,harm=1):
    q=np.random.default_rng(seed);t=np.arange(n)/SR;L=n/SR;o=np.zeros((n,2))
    for f in fs:
        for d in det:
            for h in range(1,harm+1):
                ff=round(f*(1+d)*h*L)/L;p=q.random();am=.6+.4*np.sin(2*np.pi*(round(mod*(1+q.random()*2)*L)/L*t+q.random()));o[:,0]+=np.sin(2*np.pi*(ff*t+p))*am/h**1.6;o[:,1]+=np.sin(2*np.pi*(ff*t+p+.19))*am/h**1.6
    return o
def drone1():
    n=SR*30;o=nap(n,[36.7,55,73.4],[0,.004,-.005],.07,1,5);o=nrm(o)+.35*np.stack([circ(n,G(75,.5))*(.6+.4*per(n,7,c)) for c in(21,22)],1);loop('drone1',o,.85)
def drone2():
    n=SR*28;o=nap(n,[220,233.1,311.1,329.6,466.2],[0,.003,-.004,.007],.11,2,4)*(.35+.65*(np.clip(per(n,9,31),-.4,1)+.4)/1.4)[:,None];o=nrm(o)*.7+.25*np.stack([circ(n,G(2400,.12))*np.clip(per(n,11,c),0,1) for c in(33,34)],1);loop('drone2',o,.7)
def poursuite():
    bt=60/138;n=int(round(bt*32*SR));o=np.zeros((n*2,2));t=T(.30);kick=np.sin(2*np.pi*(46*t+26*(1-np.exp(-t*32))/32*3))*np.exp(-t*11);tk=bp(r.normal(size=int(.05*SR)),1800,6500)*np.exp(-T(.05)*80)
    for b in range(32):
        put(o,np.stack([kick]*2,1),b*bt,1.);put(o,np.stack([kick]*2,1),(b+.5)*bt,.55 if b%2 else .3)
        for s in range(4): put(o,np.stack([tk*(.7 if s%2 else 1),tk],1),(b+s/4)*bt,.16)
    st=T(bt*.23)
    for b in range(128):
        f=[110,116.5,110,103.8][(b//32)%4]*(1 if b%8 not in(3,6) else 1.0595);s=sum(np.sign(np.sin(2*np.pi*f*k*st))*.3 for k in(1,1.007));s=bp(s,0,900)*np.exp(-st*13);put(o,np.stack([s,s*.8],1),b*bt/4,.5)
    o=o[:n]+o[n:];o+=nrm(nap(n,[440,466.2,622.3],[0,.004,-.006],.4,5,3))*.28*(.4+.6*np.linspace(0,1,n))[:,None];loop('poursuite',np.tanh(o*1.1),.85)
def grotte():
    n=SR*24;x=np.zeros((n*2,2))
    for i in range(26):
        f=700+r.random()*1700;t=T(.22);d=np.sin(2*np.pi*f*(t+.9*t*t))*np.exp(-t*34);w=rev(d,1.8,.75,5000);p=r.random();put(x,w*np.array([p,1-p]),r.random()*24,.2+.5*r.random())
    x=x[:n]+x[n:];x=nrm(x)*.6+np.stack([circ(n,G(82,.45))*(.6+.4*per(n,7,41+c)) for c in(0,1)],1)*.7;loop('grotte',x,.75)
def gresille(): n=SR*4;x=circ(n,lambda f:(f>300)/(1+f/5000))*(.8+.2*per(n,60,51))+.12*np.sin(2*np.pi*50*np.arange(n)/SR);loop('gresille',x,.5,'80k')
def courant(): n=SR*4;t=np.arange(n)/SR;loop('courant',sum(np.sin(2*np.pi*50*k*t+k)/k**.7 for k in(1,2,3,4,6,10,14))*(1+.1*per(n,30,61)),.5,'64k')
def grain(d,fa,fb_,dens,dec,seed): # crissement : milliers de micro-ruptures
    q=np.random.default_rng(seed);x=np.zeros(int(d*SR));t0=np.sort(q.beta(1.4,dec,size=dens))*d*.9
    for t in t0:
        l=int((.0015+.006*q.random())*SR);g=q.normal(size=l)*np.exp(-np.arange(l)/l*4);put(x,g,t,q.random()**2)
    return bp(x,fa,fb_)
def pas_neige():
    for i in range(5):
        a=grain(.34,380,3600,260,3.2,70+i);b=grain(.42,250,1500,120,2.2,90+i);x=np.zeros(int(.48*SR));put(x,a,0,1);put(x,b,.055,.8);t=T(.16);put(x,np.sin(2*np.pi*68*t)*np.exp(-t*28),0,.25*np.abs(x).max());save(f'pas_neige{i+1}',x,.8)
def pas_bois():
    for i in range(4):
        t=T(.30);x=sum(np.sin(2*np.pi*f*(1+.05*i*(-1)**i)*t+k)*np.exp(-t*d)*g for k,(f,d,g) in enumerate(((92,24,1),(171,33,.6),(318,48,.35),(610,70,.16))));x+=bp(r.normal(size=len(t)),700,3000)*np.exp(-t*85)*.35
        if i in(1,3): c=T(.24);k=np.sin(2*np.pi*np.cumsum(360+130*np.sin(c*17)+r.normal(size=len(c)).cumsum()*.08)/SR);put(x,k*np.exp(-((c-.1)/.06)**2)*np.sign(np.sin(2*np.pi*46*c)),.04,.16)
        save(f'pas_bois{i+1}',x,.8)
def pas_pierre():
    for i in range(4): t=T(.22);x=np.sin(2*np.pi*(118+9*i)*t)*np.exp(-t*42)*.6+bp(r.normal(size=len(t)),900,4600)*np.exp(-t*65)*.7+grain(.22,1500,7000,40,3,120+i)*.5;save(f'pas_pierre{i+1}',x,.75)
def pas_lui():
    for i in range(3): t=T(.9);x=np.sin(2*np.pi*(41+3*i)*t+3*np.exp(-t*20))*np.exp(-t*7)+.4*bp(r.normal(size=len(t)),60,260)*np.exp(-t*11);put(x,nrm(grain(.6,300,2200,330,2,130+i)),.03,.35);save(f'pas_lui{i+1}',x,.9)
def grelot(f0,d=.7,s=0):
    q=np.random.default_rng(s);t=T(d);return sum(g*np.sin(2*np.pi*f0*m*(1+q.normal()*.004)*t+q.random()*6)*np.exp(-t*k) for m,g,k in((1,1,7),(1.52,.5,9),(2.08,.7,11),(2.74,.45,14),(3.61,.4,17),(5.2,.25,26),(6.9,.12,34)))
def grelots():
    for i in range(4):
        q=np.random.default_rng(150+i);x=np.zeros(int(1.6*SR))
        for g in range(3+i%2):
            t0=g*.16+q.random()*.03
            for b in range(5): put(x,grelot([1870,2090,2240,1760,2510][b]*(1+q.normal()*.006),.8,q.integers(999)),t0+q.random()*.045,(.4+.6*q.random())*(1-g*.17))
        save(f'grelots{i+1}',rev(x,1.6,.22,6000),.75)
def cloche(n,f0):
    t=T(6.5);x=sum(g*np.sin(2*np.pi*f0*m*t+k)*np.exp(-t*d) for k,(m,g,d) in enumerate(((.5,.9,.42),(1,1,.62),(1.003,.5,.6),(1.19,.8,.9),(1.5,.45,1.15),(2,.75,1.4),(2.51,.35,2.1),(2.66,.3,2.4),(3.01,.3,3),(4.17,.2,4.3),(5.43,.12,6))));x+=bp(r.normal(size=len(t)),1200,6000)*np.exp(-t*60)*.6;save(n,rev(np.tanh(x*.6),3,.35,4000),.9)
def cloches(): cloche('cloche1',262);cloche('cloche2',196);cloche('cloche3',147)
MEL=[(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(71,3),(72,2),(72,1),(67,3),(69,2),(69,1),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(64,3)]
hz=lambda m:440*2**((m-69)/12)
def lame(m,s=0): t=T(2.4);f=hz(m+12)*(1+.0022*np.sin(m*3));return (np.sin(2*np.pi*f*t)*np.exp(-t*2.6)+.35*np.sin(2*np.pi*f*2.02*t)*np.exp(-t*5)+.25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*17)+.10*np.sin(2*np.pi*f*9.1*t)*np.exp(-t*34))+.05*bp(r.normal(size=len(t)),2500,9000)*np.exp(-t*160)
def boite():
    x=np.zeros(int(36*SR));t=.4;bt=.46;k=0
    for i,(m,d) in enumerate(MEL):
        sl=1+max(0,i-14)**2*.012;put(x,lame(m),t+r.normal()*.008,.9);
        if d>=2:
            for j,h in enumerate((48,55,60)[:int(d)]): put(x,lame(h+(0 if i%4 else 7)-0),t+j*bt*sl,.30)
        t+=d*bt*sl
    x=x[:int((t+2.5)*SR)];save('boite',rev(x,1.8,.22,6000),.8)
def hautparleur():
    dur=34;n=int(dur*SR);tt=T(dur);sp=np.interp(tt,[0,20,28,34],[1,.97,.72,.22]);ph=np.cumsum(sp)/SR;src=np.zeros(int(36*SR));t=0;bt=.62
    for m,d in MEL:
        q=T(d*bt*1.05)
        for v,g in((m,.8),(m-12,.35),(m-5 if m>66 else m-8,.4)):
            f=hz(v);w=sum(np.sin(2*np.pi*f*k*q+.3*np.sin(2*np.pi*5.3*q))/k**1.1 for k in(1,2,3,4,6))*np.minimum(1,q/.06)*np.minimum(1,(q[-1]-q)/.05);put(src,w,t,g)
        t+=d*bt
    x=np.interp(ph*SR,np.arange(len(src)),src);x=bp(x,420,2600);x=np.tanh(x*2.2)+.07*bp(r.normal(size=n),1500,5000);x*=np.interp(tt,[0,.4,30,34],[0,1,1,0]);save('hautparleur',rev(x,2.6,.42,2600),.8)
def fredonne():
    x=np.zeros(int(16*SR));t=.3;bt=.74
    for m,d in MEL[:8]:
        q=T(d*bt*.96);f=hz(m+5)*(1+.010*np.sin(2*np.pi*5.1*q)*np.minimum(1,q/.5)-.03*np.exp(-q*16));p=2*np.pi*np.cumsum(f)/SR;e=np.minimum(1,q/.09)*np.minimum(1,(q[-1]-q)/.14);w=(np.sin(p)+.22*np.sin(2*p)+.07*np.sin(3*p))*e;w+=bp(r.normal(size=len(q)),900,4200)*.10*e;put(x,w,t);t+=d*bt
    save('fredonne',rev(x[:int((t+.5)*SR)],3.4,.62,3000),.75)
def syll(q,n,f1,f2,f3):
    x=q.normal(size=n);return sum(g*bp(x,f*.86,f*1.16) for f,g in((f1,1),(f2,.9),(f3,.5)))+.25*bp(x,3800,8000)
def murmures():
    for i in range(4):
        q=np.random.default_rng(200+i);x=np.zeros((int(3.6*SR),2))
        for v in range(4):
            t=q.random()*.7;p=q.random()
            while t<2.9:
                n=int((.07+q.random()*.16)*SR);s=syll(q,n,*[(800,1300,2700),(420,2100,2900),(500,1000,2600),(350,1900,3000)][q.integers(4)])*np.hanning(n);put(x,np.stack([s*p,s*(1-p)],1),t,.4+.6*q.random());t+=n/SR*.85+(.22*q.random() if q.random()<.3 else 0)
        save(f'murmure{i+1}',rev(x,1.6,.35,6000),.7)
def coeur(): t=T(.75);b=lambda f,d:np.sin(2*np.pi*(f*t+14*(1-np.exp(-t*40))/40))*np.exp(-t*d);x=b(48,17);put(x,b(56,20),.23,.7);save('coeur',bp(x,0,160),.95)
def respire():
    n=SR*8;x=np.zeros(n)
    for i in range(4):
        for t0,d,f in((i*2+.05,.72,1500),(i*2+.98,.88,950)):
            q=T(d);s=bp(r.normal(size=len(q)),f*.55,f*1.7)*np.sin(np.pi*(q/d)**.8)**1.6*(1+.25*np.sin(2*np.pi*13*q));put(x,s,t0,.8 if f>1000 else 1)
    loop('respire',x,.5,'64k')
def inspire(): q=T(.62);save('inspire',bp(r.normal(size=len(q)),900,3400)*np.sin(np.pi*(q/.62)**1.7)**1.2,.6)
def expire(): q=T(1.3);save('expire',bp(r.normal(size=len(q)),420,1900)*(q/.1).clip(0,1)*np.exp(-q*2.6),.6)
def halete(): q=T(.5);save('sursaute',bp(r.normal(size=len(q)),700,4200)*np.minimum(1,q/.05)*np.exp(-((q-.12)/.14)**2),.7)
def souffle_lui():
    for i in range(3):
        d=2.4+.4*i;q=T(d);e=np.sin(np.pi*(q/d)**.7)**1.3;f=34+5*np.sin(q*3+i)+r.normal(size=len(q)).cumsum()*.004;p=np.cumsum(f)/SR;g=(np.mod(p,1)<.12)*1.;g=bp(g-g.mean(),90,700)*3+bp(g,900,1500)*.8;x=(g+bp(r.normal(size=len(q)),250,1700)*.6)*e;save(f'souffle_lui{i+1}',rev(np.tanh(x),1.2,.25,2500),.85)
def crisse(d,f0,f1,seed,rough=38):
    q=np.random.default_rng(seed);t=T(d);w=q.normal(size=len(t)).cumsum();w=bp(w-w.mean(),.4,6);f=np.linspace(f0,f1,len(t))*(1+.16*nrm(w));p=np.cumsum(f)/SR;s=2*np.mod(p,1)-1;st=(np.mod(np.cumsum(rough*(1+.5*nrm(w)))/SR,1)<.35);return bp(s*(.35+.65*st),260,4200)*np.sin(np.pi*np.clip(t/d,0,1))**.6
def portes():
    x=np.zeros(int(2.2*SR));put(x,crisse(1.5,210,330,1),.1,.6);put(x,crisse(.4,420,300,2),1.35,.3);save('porte_grince',rev(x,1.1,.25),.6)
    t=T(1.1);x=sum(np.sin(2*np.pi*f*t)*np.exp(-t*d)*g for f,d,g in((58,8,1),(97,12,.7),(163,19,.4)))+bp(r.normal(size=len(t)),200,2600)*np.exp(-t*36)*.9;save('porte_claque',rev(np.tanh(x*1.6),1.3,.3),.95)
    x=np.zeros(int(.7*SR))
    for a in(0,.13,.42): k=T(.12);put(x,sum(np.sin(2*np.pi*f*k)*np.exp(-k*55) for f in(940,1720,2650))+bp(r.normal(size=len(k)),1200,6000)*np.exp(-k*110),a,.5+a)
    save('verrou',rev(x,.7,.2),.6)
    x=np.zeros(int(.8*SR))
    for a in(0,.2): k=T(.25);put(x,np.sin(2*np.pi*120*k)*np.exp(-k*26)+bp(r.normal(size=len(k)),500,2600)*np.exp(-k*50)*.8,a,1-a)
    save('porte_fermee',rev(x,.7,.2),.75)
    x=np.zeros(int(3.6*SR))
    for a in(0,.62,1.24): k=T(.6);put(x,np.sin(2*np.pi*(62*k+1.4*np.exp(-k*18)))*np.exp(-k*9)+bp(r.normal(size=len(k)),150,1400)*np.exp(-k*34)*.7,a,1)
    save('coups',rev(np.tanh(x*1.5),1.8,.35,2200),.95)
def craque():
    for i in range(3):
        x=np.zeros(int(1.5*SR));put(x,crisse(.5+.2*i,130+60*i,170+40*i,20+i,24+9*i),.03,.8);k=T(.1);put(x,bp(r.normal(size=len(k)),400,3200)*np.exp(-k*90),.45+.1*i,.7);save(f'craque{i+1}',rev(x,1.0,.3),.6)
def racle():
    x=np.zeros(int(5*SR))
    for a,d in((0,.9),(1.1,.7),(2.0,1.2),(3.5,.9)): q=T(d);put(x,bp(r.normal(size=len(q))*(1+.8*np.sign(np.sin(2*np.pi*(31+9*a)*q))),160,1500)*np.sin(np.pi*q/d)**.7,a,.7);
    for a in(.95,1.85,3.3,4.4): k=T(.35);put(x,np.sin(2*np.pi*64*k)*np.exp(-k*14)+bp(r.normal(size=len(k)),200,1800)*np.exp(-k*30)*.6,a,1)
    save('racle',rev(x,1.4,.4,2000),.85)
def chocs():
    def bang(f,d,seed): q=np.random.default_rng(seed);t=T(d);return np.tanh((np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*24))/24))*np.exp(-t*3.2)*1.6+bp(q.normal(size=len(t)),70,900)*np.exp(-t*7))*1.7)
    def cluster(ms,d,seed,a=.006):
        q=np.random.default_rng(seed);t=T(d);x=0
        for m in ms: f=hz(m)*(1+.012*np.sin(2*np.pi*(6+q.random()*3)*t));p=np.cumsum(f)/SR+q.random();x=x+(2*np.mod(p,1)-1)
        return bp(x,300,6500)*np.minimum(1,t/a)*np.exp(-t*2.3)
    a=nrm(bang(44,2.6,1))+.75*nrm(cluster((74,75,80,81,86.5,87,92.3),2.6,2));save('choc1',rev(np.tanh(a*1.6),2.2,.28,5000),.98)
    a=nrm(bang(38,2.8,3))*1.1+.6*nrm(cluster((62,63,68,69,73.4,75),2.8,4));put(a,nrm(cluster((86,87,93),1.4,5)),.10,.5);save('choc2',rev(np.tanh(a*1.5),2.4,.3,4200),.98)
    t=T(3.2);x=nrm(cluster((50,51,56,57,62.4),3.2,6,1.9))*np.minimum(1,t/2.2)**2*(t<2.6);put(x,nrm(bang(33,.6,7)),2.55,1.);save('montee',rev(x,1.8,.3),.85)
    t=T(3);save('sourd',rev(np.sin(2*np.pi*(31*t+20*(1-np.exp(-t*9))/9))*np.exp(-t*1.5),2,.3,900),.95)
def cri():
    d=2.6;t=T(d);q=np.random.default_rng(9);w=nrm(bp(q.normal(size=len(t)).cumsum()-0,1,14));f=np.interp(t,[0,.12,.7,1.6,2.6],[240,610,540,380,140])*(1+.13*w);x=0
    for k in(1,1.017,1.51,.502): p=np.cumsum(f*k)/SR;x=x+(2*np.mod(p,1)-1)
    x=x*(1+.7*np.sign(np.sin(2*np.pi*67*t)))+q.normal(size=len(t))*1.6;x=bp(x,900,2100)*1.1+bp(x,2600,4300)*.8+bp(x,200,600)*.7;x=np.tanh(x*1.3)*np.minimum(1,t/.02)*np.interp(t,[0,1.5,2.6],[1,.8,0]);save('cri',rev(x,1.8,.25,6500),.98)
def objets():
    k=T(.07);save('clic',np.concatenate([bp(r.normal(size=len(k)),1500,7000)*np.exp(-k*180),np.zeros(600)]),.5)
    x=np.zeros(int(.9*SR))
    for i in range(7): q=T(.12);put(x,bp(r.normal(size=len(q)),1800,9000)*np.hanning(len(q)),i*.085+r.random()*.04,.3+.7*r.random())
    save('papier',x,.45)
    x=np.zeros(int(.5*SR));put(x,grain(.2,600,5000,60,3,301),0,1);k=T(.3);put(x,np.sin(2*np.pi*330*k)*np.exp(-k*30),.05,.1);save('prend',x,.55)
    x=np.zeros(int(3.2*SR));k=T(.5);put(x,np.sin(2*np.pi*88*k)*np.exp(-k*13)+bp(r.normal(size=len(k)),500,5000)*np.exp(-k*38)*.8+.4*np.sin(2*np.pi*760*k)*np.exp(-k*24),0,1);q=T(2.8);f=np.interp(q,[0,1.8,2.8],[18,50,50]);p=np.cumsum(f)/SR;put(x,sum(np.sin(2*np.pi*p*m)/m**.6 for m in(1,2,3,4,6,8))*np.interp(q,[0,.4,1.7,2.8],[0,.5,1,.0]),.3,.25);save('levier',rev(x,1.4,.25),.85)
    x=np.zeros(int(1.0*SR))
    for a in(0,.05,.07,.16,.19,.3): k=T(.05);put(x,r.normal(size=len(k))*np.exp(-k*120),a,.3+.7*r.random())
    save('etincelle',bp(x,1500,11000),.6)
    x=np.zeros(int(1.4*SR));k=T(.4)
    for a,f in((0,1),(.03,1.4),(.09,.8),(.2,1.8),(.33,1.2),(.5,2)): put(x,sum(np.sin(2*np.pi*m*f*k)*np.exp(-k*(16+m/160)) for m in(1450,2310,3170,4720)),a,.3+.5*r.random())
    x+=np.pad(bp(r.normal(size=int(.5*SR)),2500,10000)*np.exp(-T(.5)*11),(0,len(x)-int(.5*SR)));save('verre',rev(x,.9,.2,8000),.7)
    x=np.zeros(int(1.2*SR))
    for i in range(9): k=T(.03);put(x,bp(r.normal(size=len(k)),1600,5500)*np.exp(-k*150),i*.115+r.normal()*.008,.6)
    save('manivelle',x,.55)
    x=np.zeros(int(3.4*SR));
    for i in range(46): f=500+r.random()*3800;k=T(.3);put(x,np.sin(2*np.pi*f*(k-.25*k*k))*np.exp(-k*(18+f/160)),.02+(r.random()**1.8)*2.6,r.random())
    k=T(1.2);put(x,np.sin(2*np.pi*46*k)*np.exp(-k*4),0,3.2);put(x,grain(2.6,300,7000,900,1.7,302)*2,0,3);save('glace',rev(np.tanh(x*.5),2.2,.3,6500),.95)
    n=SR*3;t=np.arange(n)/SR;x=np.zeros(n)
    for a in(0,.42,.84,1.26): q=T(.36);put(x,bp(np.sign(np.sin(2*np.pi*27*q))+r.normal(size=len(q))*.7,60,1100)*np.hanning(len(q)),a,1-a*.3)
    save('moteur',x,.7)
def neige_bouge():
    for i in range(3): x=grain(.95,160,1900,900,1.8,310+i);x+=.6*nrm(grain(.95,90,500,300,1.5,320+i))*np.abs(x).max();save(f'glisse{i+1}',x,.8)
def aube():
    n=SR*32;o=nap(n,[130.8,196,261.6,329.6,392],[0,.002,-.002],.06,9,3);o=nrm(o)*(.6+.4*(per(n,7,77)*.5+.5))[:,None]*.7+.10*np.stack([circ(n,G(900,.5)),circ(n,G(900,.5))],1);loop('aube',o,.7)
def siffle(): # deux notes sifflees entre les dents, la seconde plus basse : le signal des deux joueurs
    t=T(1.25);f=np.where(t<.36,1480+190*np.minimum(1,t/.10),1180-60*np.minimum(1,np.maximum(0,t-.44)/.5))*(1+.006*np.sin(2*np.pi*5.6*t));a=np.interp(t,[0,.04,.28,.36,.44,.50,.80,1.05,1.25],[0,1,.85,0,0,.95,.8,0,0]);p=2*np.pi*np.cumsum(f)/SR
    x=np.sin(p)+.10*np.sin(2*p)+.03*np.sin(3*p);x=(x+.55*bp(r.normal(size=len(t)),1000,3200))*a;save('siffle',rev(x,1.1,.22,5000),.75)
F=[vent,vent_int,drone1,drone2,poursuite,grotte,gresille,courant,pas_neige,pas_bois,pas_pierre,pas_lui,grelots,cloches,boite,hautparleur,fredonne,murmures,coeur,respire,inspire,expire,halete,souffle_lui,portes,craque,racle,chocs,cri,objets,neige_bouge,aube,siffle]
def go(i): globals()['r']=np.random.default_rng(1000+i);F[i]();return F[i].__name__
if __name__=='__main__':
    S=[i for i,f in enumerate(F) if len(sys.argv)<2 or f.__name__ in sys.argv[1:]]
    with Pool(4) as p:
        for n in p.imap_unordered(go,S): print(n,flush=True)
