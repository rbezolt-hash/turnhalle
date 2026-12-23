# Schneidet, mischt und packt die besten Aufnahmen: voice/<name>.mp3 und index.json
import json,os,subprocess,numpy as np,soundfile as sf
B=json.load(open('/tmp/q/best.json'));o=os.environ.get('OUT','/home/user/site/public/voice/');J={}
def ff(a,sr,flt,out):
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-']+(['-af',flt] if flt else [])+out,input=a.astype('float32').tobytes(),capture_output=True,check=True);return r.stdout
for v,m in B.items():
    b=b'';J[v]={};os.makedirs(f'/tmp/q/mp3/{v}',exist_ok=True);L=[]
    for k,f in sorted(m.items()):
        a,sr=sf.read(f,dtype='float32');n=int(sr*.01);e=np.sqrt(np.convolve(a**2,np.ones(n)/n,'same'));i=np.where(e>.012)[0];a=a[max(0,i[0]-int(.03*sr)):i[-1]+int(.12*sr)].copy()
        q=int(.008*sr);a[:q]*=np.linspace(0,1,q);q=int(.09*sr);a[-q:]*=np.linspace(1,0,q)**1.5
        a=np.frombuffer(ff(a,sr,'highpass=f=75,equalizer=f=220:t=q:w=1:g=-1,equalizer=f=3600:t=q:w=1:g=1.5,acompressor=threshold=0.09:ratio=2.2:attack=8:release=120:makeup=1.5',['-f','f32le','-ar',str(sr),'-']),'float32').copy()
        s=np.sqrt((a[np.abs(a)>.01]**2).mean());a*=.125/s;pk=np.abs(a).max()
        if pk>.93:a=np.tanh(a/pk*1.15)/np.tanh(1.15)*.93
        x=ff(a,sr,None,['-c:a','libmp3lame','-b:a','64k','-f','mp3','-write_xing','0','-id3v2_version','0','-']);J[v][k]=[len(b),len(x)];b+=x;L.append(len(a)/sr)
    J[v]['size']=len(b);open(o+v+'.mp3','wb').write(b);print(v,len(m),len(b),'längste',round(max(L),1))
json.dump(J,open(o+'index.json','w'),separators=(',',':'))
