"""Prépare les musiques de fond (sounds/fond-*.mp3, sounds/doux-*.mp3) : python3 tools/fonds.py <dossier des morceaux d'origine>
Le morceau part de son vrai début ; la reprise se fait à l'endroit qui ressemble le plus, avec un fondu. Affiche les repères à recopier dans js/audio.js (BOUCLES)."""
import subprocess,numpy as np,os,sys
from concurrent.futures import ProcessPoolExecutor
SR=44100; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sounds'); GARDE=.06; H=2048; N=4096
M={'fond-hall':'Lobby Time','fond-bossa':'Bossa Antigua','fond-piano':'Backbay Lounge','fond-swing':'George Street Shuffle','fond-ascenseur':'Local Forecast - Elevator','fond-guitare':'Easy Lemon','fond-veranda':'Porch Swing Days','fond-lounge':'Airport Lounge','fond-reve':'Dreamy Flashback','fond-noel':'Nouvelle Noel','doux-pensif':'Deliberate Thought','doux-enquete':'Cool Vibes'}
def lire(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
def traits(y):
    w=np.hanning(N); fr=np.fft.rfftfreq(N,1/SR); b=np.clip(np.floor(12*np.log2(np.maximum(fr,1)/55)).astype(int),-1,83); k=(len(y)-N)//H; A=np.zeros((k,84)); 
    for i in range(k): s=np.abs(np.fft.rfft(y[i*H:i*H+N]*w)); A[i]=np.bincount(b[b>=0],s[b>=0],84)
    A=np.log1p(A); d=np.maximum(0,np.diff(A,axis=0,prepend=A[:1])); z=lambda v:(v-v.mean(0))/(v.std()+1e-9); return np.hstack([z(A),1.6*z(d)])
def faire(k):
    x=lire(os.path.join(SRC,M[k]+'.mp3')); x=x[int(np.argmax(np.abs(x).max(1)>.004)):][:int(150*SR)]; mono=x.mean(1); T=traits(mono).astype(np.float32); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-6; f=SR/H; w=int(9*f); best=(-9,)
    for e in range(int(62*f),int(112*f)): # tous les écarts possibles : neuf secondes comparées de part et d'autre de la reprise
        n=min(int(30*f),len(T)-e)
        if n<=w: break
        c=np.cumsum(np.r_[0,(T[:n]*T[e:e+n]).sum(1)]); m=(c[w:]-c[:-w])/w; o=int(4*f); m[:o]=-9; i=int(m.argmax()); best=max(best,(float(m[i]),i+w//2,i+w//2+e))
    q,i,j=best; I,J=i*H,j*H; L=int(1.5*SR)
    def env(y): a=np.abs(np.diff(y,prepend=y[:1])); n=len(a)//64; a=a[:n*64].reshape(n,64).mean(1); a=np.convolve(a,np.ones(3)/3,'same'); return np.maximum(0,np.diff(a,prepend=a[:1]))
    r=env(mono[I-L:I+L]); z=env(mono[J-L-64*50:J+L+64*50]); g=np.correlate(z,r,'valid'); J+=(int(g.argmax())-50)*64 # les attaques tombent ensemble
    r=mono[I-L:I+L]; g=[np.dot(r,mono[J+v-L:J+v+L]) for v in range(-90,91)]; J+=int(np.argmax(g))-90
    F=int(.12*SR); w=np.linspace(0,np.pi/2,F)[:,None]; y=x[:J].copy(); y[J-F:J]=y[J-F:J]*np.cos(w)+x[I-F:I]*np.sin(w); y=np.vstack([y,x[I:I+SR//3]])
    y*=10**(-19/20)/np.sqrt((y**2).mean()); p=np.abs(y).max()
    if p>.95: y=np.tanh(y/p*1.3)/np.tanh(1.3)*.95
    y=np.vstack([np.zeros((int(GARDE*SR),2)),y]); s=os.path.join(OUT,k+'.mp3'); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','80k',s],input=y.astype(np.float32).tobytes(),check=True)
    return f"'{k}': [{I/SR:.4f}, {(J-I)/SR:.4f}],  // {M[k]}, ressemblance {q:.2f}, {os.path.getsize(s)//1024} Ko"
if __name__=='__main__':
    SRC=sys.argv[1]
    with ProcessPoolExecutor(4) as e: print('\n'.join(e.map(faire,sys.argv[2:] or M)))
