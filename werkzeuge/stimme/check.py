# Hört alle Aufnahmen ab, wählt je Ansage die beste und nennt, was neu aufgenommen werden muss
import sys,json,glob,os,re,difflib,numpy as np,soundfile as sf
sys.path[:0]=['/tmp/work','/tmp/q'];import lib;from texts import X
r=lib.asr();CF='/tmp/q/scores.json';C=json.load(open(CF)) if os.path.exists(CF) else {}
def norm(t):
    t=t.lower()
    for a,b in(('geht\'s','geht es'),('gehts','geht es'),('auseinander ziehen','auseinanderziehen'),('kniebeuge ','kniebeugen '),('died bag','dead bug'),('deadbug','dead bug'),('birpies','burpees')):t=t.replace(a,b)
    return re.sub(r'[^a-zäöüß0-9]','',t)
def f0(a,sr):
    n=int(sr*.04);o=[]
    for i in range(0,len(a)-n,n//3):
        x=a[i:i+n]*np.hanning(n)
        if np.sqrt((x**2).mean())<.02:continue
        c=np.fft.irfft(np.abs(np.fft.rfft(x,2*n))**2);lo,hi=int(sr/400),int(sr/65);k=lo+c[lo:hi].argmax()
        if c[k]>.45*c[0]:o.append(sr/k)
    return float(np.median(o)) if o else 0
REF={'frau':229,'mann':118};ok={};best={}
for v in REF:
    ok[v]=[];best[v]={};bad=[]
    for k in X:
        c=[]
        for f in glob.glob(f'/tmp/q/{v}/{k}.*.wav'):
            if f not in C:
                a,sr=sf.read(f,dtype='float32');e=np.abs(a)>.02;i=np.where(e)[0]
                if len(i)<sr*.2:C[f]=[9,'',0,0]
                else:
                    a=a[max(0,i[0]-2400):i[-1]+2400];h=lib.hear(r,np.concatenate([np.zeros(sr//2,'float32'),a,np.zeros(sr//2,'float32')]),sr);C[f]=[1-difflib.SequenceMatcher(None,norm(X[k]),norm(h)).ratio(),h,f0(a,sr),len(a)/sr]
            q=C[f];p=abs(12*np.log2(max(q[2],1)/REF[v]));cps=len(X[k])/max(q[3],.1);pen=max(0,p-3)*.05+(.3 if q[3]>1 and not 7<cps<24 else 0);c.append((q[0]+pen,f,q[1],round(p,1),round(cps,1)))
        if not c:continue
        b=min(c);best[v][k]=b[1]
        if b[0]<.07:ok[v].append(k)
        else:bad.append((k,round(b[0],2),b[2],b[3],b[4]))
    print(v,len(ok[v]),'gut,',len(bad),'offen');[print('  ',*q) for q in bad]
json.dump(C,open(CF,'w'));json.dump(ok,open('/tmp/q/ok.json','w'));json.dump(best,open('/tmp/q/best.json','w'))
