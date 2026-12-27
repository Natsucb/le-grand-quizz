"""Règle les chansons de « Chantez la suite » (data/paroles.js). Aucune parole n'est écrite dans le site.

    python3 tools/paroles.py <dossier du modèle> [fr,fr1]

Pour chaque chanson de data/musique.js du style demandé (et pas encore réglée ou refusée) : écoute l'extrait Deezer, cherche les paroles minutées
chez LRCLIB, cale les deux, choisit une ligne de 4 à 9 mots chantée après 15 secondes, et vérifie qu'on ne l'entend pas avant la coupure.
Il faut ffmpeg, numpy et sherpa-onnx, avec le modèle sherpa-onnx-whisper-turbo (github.com/k2-fsa/sherpa-onnx, « asr-models »)."""
import json,os,re,statistics as st,subprocess,sys,time,unicodedata,urllib.parse,urllib.request,numpy as np,sherpa_onnx
from difflib import SequenceMatcher as SM
ICI=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); FIC=os.path.join(ICI,'data/paroles.js'); M=os.path.join(sys.argv[1],'turbo-'); STYLES=(sys.argv[2] if len(sys.argv)>2 else 'fr,fr1').split(',')
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+'encoder.int8.onnx',decoder=M+'decoder.int8.onnx',tokens=M+'tokens.txt',language='fr',num_threads=4,enable_segment_timestamps=True,tail_paddings=300)
def banque(f):
    s=open(f,encoding='utf8').read(); i=s.index('export default [')+15; return s[:i+1],json.loads(s[i:s.rindex(']')+1])
def nu(s): return ''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('œ','oe')) if not unicodedata.combining(c))
W=lambda s:re.findall('[a-z0-9]+',nu(s))
def sig(s):
    n=2166136261
    for c in re.sub('[^a-z0-9]+','',nu(s)): n=((n^ord(c))*16777619)&0xffffffff
    d='0123456789abcdefghijklmnopqrstuvwxyz'; o=''
    while n: n,r=divmod(n,36); o=d[r]+o
    return o or '0'
def lignes(t):
    l=[]
    for x in t.split('\n'):
        T=re.findall(r'\[(\d+):(\d+(?:\.\d+)?)\]',x); s=re.sub(r'\s+',' ',re.sub(r'\[[^\]]*\]','',x)).strip()
        if re.search(r'\w',s): l+=[(int(a)*60+float(b),s) for a,b in T]
    return sorted(l,key=lambda x:x[0])
def cale(seg,L):
    """décalage t (heure de la chanson au début de l'extrait) qui aligne le mieux les phrases entendues"""
    P=[]
    for u,v,w in seg:
        a=W(w)
        if len(a)<3: continue
        for t,s in L:
            b=W(s)
            if len(b)<2: continue
            r=SM(None,a[:max(len(b),4)],b,autojunk=False).ratio()
            if r>=.6: P.append((t-u,r,u))
    if not P: return None
    best=None
    for c,_,_ in P:
        g=[p for p in P if abs(p[0]-c)<.9]; k={}
        for p in g: k[p[2]]=max(k.get(p[2],0),p[1])
        n=sum(k.values())
        if best is None or n>best[0]: best=(n,c,g,len(k))
    m=st.median(p[0] for p in best[2]); g=[p for p in best[2] if abs(p[0]-m)<1]; m=st.median(p[0] for p in g)
    return m,best[3],st.median(abs(p[0]-m) for p in g),sum(1 for s in seg if len(W(s[2]))>=3)
simple=lambda s:' '.join(W(s))
propre=lambda s:re.sub(r'\s*[\(\[].*?[\)\]]','',s).strip()
def ask(**k):
    for i in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://lrclib.net/api/search?'+urllib.parse.urlencode(k),headers={'User-Agent':'lyrics-align/1.0'}),timeout=30))
        except Exception as e: time.sleep(2+4*i)
    return []
def paroles(x):
    """les paroles minutées candidates, sans doublon"""
    w,a=propre(x['w']) or x['w'],re.split(r',|&| feat| ft|/',x['a'])[0].strip(); l=ask(track_name=w,artist_name=a)
    if not any(r.get('syncedLyrics') for r in l): l=ask(q=f'{w} {a}')
    T=simple(w); ok=[r for r in l if r.get('syncedLyrics') and (T in simple(r['trackName']) or simple(r['trackName']) in T) and simple(r['trackName'])]
    vus=set(); out=[]
    for r in ok:
        k=re.sub(r'\W','',r['syncedLyrics'])[:3000]
        if k in vus: continue
        vus.add(k); out.append({'id':r['id'],'w':r['trackName'],'a':r['artistName'],'dur':r['duration'],'lrc':r['syncedLyrics']})
    return out[:12]
def ecoute(a):
    s=R.create_stream(); s.accept_waveform(16000,a[:480000]); R.decode_stream(s); x=s.result
    return x.text,[[round(float(u),2),round(float(v),2),w] for u,v,w in zip(x.segment_timestamps,x.segment_durations,x.segment_texts)]
def audio(d):
    p=json.load(urllib.request.urlopen(f'https://api.deezer.com/track/{d}',timeout=20)).get('preview')
    return p and np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-ac','1','-ar','16000','-f','f32le','-'],input=urllib.request.urlopen(p,timeout=30).read(),capture_output=True).stdout,dtype=np.float32)
def candidats(x,T):
    C=paroles(x); best=None
    for c in C:
        L=lignes(c['lrc']); k=cale(T['seg'],L)
        if k and k[1]>=2 and (best is None or (k[1],-k[2])>(best[1][1],-best[1][2])): best=(c,k,L)
    if not best: return None,'pas calée'
    c,(t,nb,ec,tot),L=best
    if ec>.6 or nb<min(3,tot) and ec>.2: return None,'calage douteux'
    dur=min(T['dur'],30); V=[(a-t,s) for a,s in L]; tt=' '.join(W(re.sub(r'\(.*?\)','',x['w']))); out=[]
    for i,(a,s) in enumerate(V):
        m=[y for y in s.split() if re.search(r'\w',y)]; fin=V[i+1][0] if i+1<len(V) else a+4; b=W(s)
        if not(14.9<=a<=dur-3.2 and 4<=len(m)<=9 and len(s)<=52) or re.search(r'[()\[\]*:"«]',s) or fin-a<1.2 or min(fin,a+6)>dur+.3: continue
        if any(sig(s)==sig(q) for z,q in V[:i] if z>-3) or sum(1 for z,q in V[:i] if z>-1)<2 or len(set(b))<4: continue
        r,u=max(((SM(None,W(w)[:max(len(b),4)],b,autojunk=False).ratio(),u) for u,v,w in T['seg'] if abs(u-a)<1.3),default=(0,a))
        if r<.5: u=a
        out.append((r*2-(1.2 if tt in ' '.join(b) else 0)-(.3 if len(m)>7 else 0)-abs(a-u)*.4,max(15,(a+u)/2-.1),s,fin,len(m),r>=.6 and abs(a-u)<.8))
    return ({'l':c['id'],'t':round(t,2),'dur':dur,'c':sorted(out,reverse=True)[:2]} if out else None),'pas de ligne'
def fuite(a,cut,s):
    """combien de mots de la ligne cachée s'entendent avant la coupure"""
    b=W(s); c=int(cut*16000); x=W(ecoute(a[max(0,c-10*16000):c])[0]); return max([k for k in range(1,min(5,len(b))+1) if x[-k:]==b[:k]] or [0])
def suite(a,cut,fin,s):
    b=W(s); y=W(ecoute(a[int(cut*16000):int((fin+.4)*16000)])[0])[:len(b)+3]; return SM(None,y,b,autojunk=False).ratio()
entete,L=banque(FIC); deja={x['d'] for x in L}
for x in banque(os.path.join(ICI,'data/musique.js'))[1]:
    d=x.get('d')
    if not d or d in deja or not set(STYLES)&{x['s'],*x.get('e',[])}: continue
    deja.add(d)
    try:
        a=audio(d)
        if a is None: print(x['w'],': sans extrait'); continue
        seg=ecoute(a)[1]; o,pq=candidats(x,{'dur':len(a)/16000,'seg':seg})
        if not o: print(x['w'],':',pq,flush=True); continue
        ok=None; essais=[]
        for note,cut,s,fin,m,sur in o['c']:
            for dc in (0,-.35):
                c2=max(15,cut+dc); e=fuite(a,c2,s); r=1 if sur else None
                if e==0 and not sur: r=suite(a,c2,min(max(fin,cut+2.5),o['dur']),s)
                essais.append((round(c2,2),e,r and round(r,2)))
                if e==0 and r>=.6: ok=(c2,s,fin,m); break
                if e==0: break
            if ok: break
        r={'non':'coupure ratée','essais':essais}
        if ok: c2,s,fin,m=ok; r={'s':x['s'],'w':x['w'],'a':x['a'],'d':d,'l':o['l'],'t':o['t'],'cut':round(c2,2),'fin':round(min(o['dur']-.15,max(fin+.6,c2+3)),2),'h':sig(s),'_n':m}
        if not ok: print(x['w'],': coupure ratée',flush=True); continue
        r.pop('_n'); L.append(r); print(x['w'],': gardée',flush=True)
        open(FIC,'w',encoding='utf8').write(entete+'\n'+',\n'.join(json.dumps(k,ensure_ascii=False,separators=(',',':')) for k in L)+'\n];\n')
    except Exception as e: print(x['w'],': erreur',repr(e)[:120],flush=True)
print(len(L),'chansons réglées')
