"""Musiques, habillage et public du Grand Quizz, entièrement synthétisés. python3 tools/make_sounds.py
Les réponses et les buzzers viennent de tools/sons_doux.py."""
import numpy as np, subprocess, os, wave
SR=44100; rng=np.random.default_rng(7)
OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'sounds')
DOUX={'juste','faux','points','temps','buzz-klaxon','buzz-sonnette','buzz-sirene','buzz-canard','buzz-laser','buzz-gong','buzz-arcade'}
T=lambda d:np.arange(int(SR*d))/SR
def midi(n): return 440*2**((n-69)/12)
def saw(f,t,h=14,det=0): return sum(np.sin(2*np.pi*f*(1+det)*k*t)/k for k in range(1,h) if f*k<16000)*.55
def sq(f,t,h=15): return sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,h,2) if f*k<16000)*.8
def env(t,a=.005,d=.3): return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/d)
def gate(t,a=.01,r=.04): return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(t[-1]-t))/r)
def lp(x,fc):  # filtre passe-bas par FFT
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def bp(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*((f>lo)&(f<hi)),len(x))
def noise(t): return rng.standard_normal(len(t))
def add(b,x,at,g=1):
    i=int(at*SR); n=min(len(x),len(b)-i)
    if n>0: b[i:i+n]+=x[:n]*g
def verb(x,mix=.18,d=.9):
    t=T(d); ir=noise(t)*np.exp(-t*7/d); ir=lp(ir,5000); n=len(x)+len(ir)
    w=np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(ir,n),n); w/=np.abs(w).max()+1e-9
    y=np.zeros(n); y[:len(x)]=x; return y+w*mix*np.abs(x).max()
def save(name,x,peak=.86,br='96k'):
    if name in DOUX: return
    x=x/np.abs(x).max()*peak; w=f'/tmp/_{name}.wav'
    with wave.open(w,'wb') as f:
        f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-b:a',br,f'{OUT}/{name}.mp3'],check=True); os.remove(w)
def bell(n,d=.5): t=T(d*3); f=midi(n); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*6)+.25*np.sin(2*np.pi*f*4.1*t)*np.exp(-t*12))*env(t,.002,d)
def brass(n,d,dr=.0):
    t=T(d); f=midi(n)*(1-.03*np.exp(-t*40)); p=2*np.pi*np.cumsum(f)/SR
    x=sum(np.sin(k*p)/k*np.minimum(1,t*(60/k)) for k in range(1,12)); return x*gate(t,.015,.06)*(.75+.25*np.exp(-t*8))
def bass(n,d=.22): t=T(d); return lp(sq(midi(n),t)+saw(midi(n),t),900)*env(t,.004,d*.6)*gate(t,.003,.02)
def kick(): t=T(.28); return np.sin(2*np.pi*(48*t+ 9*(1-np.exp(-t*32))))*np.exp(-t*13)
def snare(): t=T(.2); return bp(noise(t),900,9000)*np.exp(-t*22)*.6+np.sin(2*np.pi*190*t)*np.exp(-t*30)*.6
def clap(): 
    t=T(.22); e=sum(np.exp(-np.maximum(0,t-o)*70)*(t>=o) for o in(0,.012,.024)); return bp(noise(t),900,5000)*(e*.5+np.exp(-t*25)*.5)
def hat(o=0): t=T(.18 if o else .05); return bp(noise(t),7000,16000)*np.exp(-t*(18 if o else 70))
def chord(ns,d,f=brass): return sum(f(n,d) for n in ns)/len(ns)*1.6
def ep(n,d): t=T(d); f=midi(n); return np.sin(2*np.pi*f*t+1.6*np.exp(-t*5)*np.sin(2*np.pi*f*t))*env(t,.004,d*.7)*gate(t,.003,.03)

def fun(bars,bpm,prog,lead=None,drums=True,brs=True,sw=.0,vol=1):
    b=60/bpm; L=bars*4*b; out=np.zeros(int(SR*L)); s=b/4
    K,S,H,HO,C=kick(),snare(),hat(),hat(1),clap()
    for bar in range(bars):
        root,ch=prog[bar%len(prog)]; o=bar*4*b
        pat=[(0,0),(3,0),(4,12),(6,0),(8,0),(10,7),(11,10),(14,12)]
        for st,iv in pat: add(out,bass(root+iv,s*1.7),o+st*s,.62)
        if drums:
            for st in(0,6,8,11): add(out,K,o+st*s,.85)
            for st in(4,12): add(out,S,o+st*s,.55); add(out,C,o+st*s,.5)
            for st in range(16): add(out,HO if st%8==6 else H,o+st*s+(sw*s if st%2 else 0),.16 if st%2 else .26)
        for st in(2,5,10,13): add(out,chord(ch,s*1.1,ep),o+st*s,.32)
        if brs and bar%2==1:
            for st,d in((8,1),(10,1),(12,3)): add(out,chord([c+12 for c in ch],s*d),o+st*s,.34)
        if lead:
            for st,n,d in lead[bar%len(lead)]: add(out,brass(n,s*d)*.8,o+st*s,.33)
    return out*vol
Cm=(36,[60,63,67,70]);F=(41,[60,65,69,63]);Bb=(34,[58,62,65,69]);Eb=(39,[58,63,67,70]);G=(43,[59,62,65,67]);Am=(33,[57,60,64,67]);Dm=(38,[57,60,62,65]);C=(36,[60,64,67,71])

# --- musiques
lead=[[(0,72,2),(3,75,1),(4,77,2),(8,79,3),(12,77,2),(14,75,2)],[(0,72,3),(4,70,2),(7,72,1)],[(0,72,2),(3,75,1),(4,77,2),(8,82,3),(12,79,2),(14,77,2)],[(0,79,4),(6,77,1)]]
save('musique-accueil',fun(16,112,[Cm,F,Cm,G],lead,sw=.15),.7,'112k')
save('musique-reflexion',fun(8,92,[Am,Dm,Am,G],None,drums=False,brs=False)+0,.5)
x=fun(16,138,[Cm,Cm,F,G],None,sw=0); save('musique-rafale',x,.6)
j=fun(4,126,[C,F,C,G],[[(0,72,2),(2,76,2),(4,79,2),(6,84,4),(12,83,2),(14,81,2)],[(0,79,6),(8,81,2),(10,83,2),(12,84,4)],[(0,84,2),(2,83,2),(4,81,2),(6,79,4)],[(0,76,2),(2,79,2),(4,83,3),(8,84,2)]])
j=np.concatenate([j,np.zeros(SR)]); add(j,chord([60,64,67,72,76,84],1.0),4*4*60/126,.6); add(j,kick(),4*4*60/126,.9); save('jingle',verb(j,.12))

# --- habillage
b=np.zeros(int(SR*1.8)); 
for i,n in enumerate((67,71,74)): add(b,chord([n,n-12],.12),i*.13,.7)
add(b,chord([60,64,67,72,79],.85),.42,1); add(b,kick(),.42,.9); add(b,bp(noise(T(1)),5000,15000)*np.exp(-T(1)*4),.42,.18); save('manche',verb(b))
b=np.zeros(int(SR*1.4)); [add(b,bell(n,.28),i*.085,.8) for i,n in enumerate((76,79,84,91))]; save('juste',verb(b,.15))
t=T(.75); x=(sq(98,t)+sq(103.8,t)+.5*saw(49,t))*gate(t,.005,.08); x[int(.24*SR):int(.31*SR)]*=.05; save('faux',lp(x,2600))
t=T(1.5); x=np.zeros(int(SR*1.7)); [add(x,(sq(220*(1-.0)*2**(-i/12),T(.3))+saw(110*2**(-i/12),T(.3)))*gate(T(.3),.01,.05),i*.32,.8) for i in range(4)]; save('temps',lp(x,3200))
x=np.zeros(SR*2); [add(x,np.sin(2*np.pi*(1500 if i%2==0 else 1100)*T(.05))*np.exp(-T(.05)*90)+.4*bp(noise(T(.05)),2000,7000)*np.exp(-T(.05)*160),i*.5) for i in range(4)]; save('tictac',x,.6)
x=np.zeros(int(SR*2.9)); n=0;tt=0
while tt<2.1: add(x,snare(),tt,.22+.5*(tt/2.1)*rng.uniform(.8,1)); tt+=.036
add(x,bp(noise(T(.75)),3000,15000)*np.exp(-T(.75)*5),2.13,.9); add(x,kick(),2.13,1.3); save('roulement',x)
x=np.zeros(int(SR*1.3)); f=np.linspace(200,1500,int(SR*.35)); add(x,np.sin(2*np.pi*np.cumsum(f)/SR)*np.linspace(0,.5,len(f)),0); [add(x,bell(n,.3),.33,.5) for n in(72,76,79,84)]; save('revele',verb(x))
save('points',np.concatenate([bell(88,.05)[:int(SR*.07)],bell(95,.18)]),.6)
save('tap',np.sin(2*np.pi*np.cumsum(np.linspace(900,500,int(SR*.05)))/SR)*np.exp(-T(.05)*50),.5)
x=np.zeros(int(SR*.5)); f=np.linspace(300,900,int(SR*.12)); add(x,np.sin(2*np.pi*np.cumsum(f)/SR)*gate(T(.12)[:len(f)],.01,.03),0); save('connexion',np.concatenate([x[:int(.1*SR)],bell(79,.15)]),.6)
b=np.zeros(int(SR*5.2)); 
for a,ns,d in((0,(60,64,67),.16),(.2,(60,64,67),.16),(.4,(60,64,67),.16),(.6,(65,69,72),.5),(1.15,(67,71,74),.5),(1.7,(72,76,79,84),1.9)): add(b,chord(ns,d),a,.9); add(b,snare(),a,.4)
[add(b,snare(),1.7+i*.04,.12+.01*i) for i in range(34)]; [add(b,bell(n,.4),3.3+i*.06,.35) for i,n in enumerate((84,88,91,96,91,96,100))]; add(b,kick(),1.7,1); save('fanfare',verb(b,.2))

# --- public
def crowd(d,dens):
    x=np.zeros(int(SR*d)); n=int(dens*d)
    for a in rng.uniform(0,d-.1,n):
        t=T(.05); fc=rng.uniform(800,2600); add(x,bp(noise(t),fc*.6,fc*1.7)*np.exp(-t*rng.uniform(60,130)),a,rng.uniform(.2,1))
    return x
t=T(4); x=crowd(4,420)*np.minimum(1,t*3)*np.minimum(1,(4-t)/1.6); save('applaudissements',verb(x,.25,.6))
def voice(f0,d,vow,wob=0):
    t=T(d); f=f0*(1+.02*np.sin(2*np.pi*5*t+rng.uniform(0,6)))+wob*t; p=2*np.pi*np.cumsum(f)/SR; s=sum(np.sin(k*p)/k**.7 for k in range(1,24)); return sum(bp(s,a*.85,a*1.15)*g for a,g in vow)
O=[(400,1),(800,.7),(2500,.12)];U=[(320,1),(750,.6)];A=[(750,1),(1200,.8),(2600,.25)]
def group(n,lo,hi,d,vow,wob=0):
    x=np.zeros(int(SR*(d+.3))); [add(x,voice(rng.uniform(lo,hi),d,vow,wob)*gate(T(d),.2,.4),rng.uniform(0,.2)) for _ in range(n)]; return x
save('oooh',verb(group(16,150,330,1.6,O,40),.3)); save('huees',verb(group(16,90,170,2.2,U,-14),.3))
x=group(18,180,420,2.0,A,50); y=crowd(2.3,300)[:len(x)]; x=x/np.abs(x).max(); x[:len(y)]+=y/np.abs(y).max()*.7; save('hourra',verb(x,.3))
b=np.zeros(int(SR*2.6))
for i,(n,d) in enumerate(((62,.35),(61,.35),(60,.35),(59,1.2))):
    t=T(d); f=midi(n)*(1+.025*np.sin(2*np.pi*5.5*t)*(i==3)); p=2*np.pi*np.cumsum(f*np.ones(len(t)))/SR; add(b,sum(np.sin(k*p)/k*(1+.6*np.sin(2*np.pi*3*t)) for k in range(1,9))*gate(t,.03,.08),i*.42)
save('trombone',verb(lp(b,1900)))
b=np.zeros(int(SR*1.3)); add(b,snare(),0,.8);add(b,lp(kick(),900),.17,1);add(b,snare(),.17,.3);add(b,bp(noise(T(.9)),4000,15000)*np.exp(-T(.9)*5),.42,.9);add(b,kick(),.42,.8); save('badoumtss',b)
x=np.zeros(int(SR*2.6))
for r in(.1,1.0,1.9):
    for i in range(5): t=T(.04); add(x,np.sin(2*np.pi*4300*t)*np.sin(np.pi*t/.04),r+i*.055)
save('criquets',x,.5)

# --- 8 buzzers d'équipe
t=T(.7); save('buzz-klaxon',lp((saw(349,t)+saw(440,t))*gate(t,.01,.05),4000))
x=np.zeros(int(SR*.9)); [add(x,bell(91,.35)*np.minimum(1,1),i*.12,.9) for i in(0,1,2)]; save('buzz-sonnette',x)
t=T(.8); f=700+500*np.sign(np.sin(2*np.pi*5*t)); p=2*np.pi*np.cumsum(lp(f,60))/SR; save('buzz-sirene',np.sin(p)*gate(t,.01,.05)+.3*np.sin(3*p)*gate(t))
x=np.zeros(int(SR*.6))
for a in(0,.26): t=T(.2); f=520-900*t; p=2*np.pi*np.cumsum(f)/SR; s=sum(np.sin(k*p) for k in range(1,14)); add(x,(bp(s,900,1500)+.7*bp(s,2300,3200))*np.sin(np.pi*t/.2)**.5,a)
save('buzz-canard',x)
t=T(1.0); f=np.interp(t,[0,.15,.7,1],[130,175,150,105]); p=2*np.pi*np.cumsum(f)/SR; s=sum(np.sin(k*p)/k**.5 for k in range(1,26)); m=np.interp(t,[0,.25],[0,1]); save('buzz-vache',(bp(s,200,420)+m*(bp(s,600,1100)*.9))*gate(t,.05,.2))
t=T(.55); f=1800*np.exp(-t*5)+90; save('buzz-laser',sum(np.sin(k*2*np.pi*np.cumsum(f)/SR)/k for k in(1,2,3))*np.exp(-t*4))
t=T(1.6); s=(np.sin(2*np.pi*110*t)+.8*np.sin(2*np.pi*152*t)+.7*np.sin(2*np.pi*223*t)+.6*np.sin(2*np.pi*317*t*(1+.002*np.sin(9*t)))+.5*np.sin(2*np.pi*441*t)); save('buzz-gong',s*env(t,.004,.6)+bp(noise(t),1500,6000)*np.exp(-t*7)*.5)
x=np.zeros(int(SR*.6)); 
for i,n in enumerate((72,76,79,84,88)): t=T(.08); add(x,np.sign(np.sin(2*np.pi*midi(n)*t))*gate(t,.002,.01)*.6,i*.065)
save('buzz-arcade',x)
