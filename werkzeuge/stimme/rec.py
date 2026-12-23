import sys,time,os,re,difflib,json,torch,numpy as np,soundfile as sf
sys.path[:0]=['/tmp/q'];from texts import X
torch.set_num_threads(4)
from qwen_tts import Qwen3TTSModel
T='Hallo, schön, dass du da bist. Mach dich bereit, wir starten mit Kniebeugen. Atme ruhig weiter, halte den Rücken lang, und los geht es. Sehr gut, gleich hast du es geschafft!'
m=Qwen3TTSModel.from_pretrained('/tmp/q/Qwen3-TTS-12Hz-1.7B-Base',device_map='cpu',dtype=torch.bfloat16)
R={'frau':'a_f2_1','mann':'a_m1_2'};P={v:m.create_voice_clone_prompt(ref_audio=f'/tmp/q/{r}.wav',ref_text=T,x_vector_only_mode=False) for v,r in R.items()}
B=8
for take in range(2,int(sys.argv[1])+1):
    for v in R:
        d=f'/tmp/q/{v}';os.makedirs(d,exist_ok=True);ok=set(json.load(open('/tmp/q/ok.json')).get(v,[])) if os.path.exists('/tmp/q/ok.json') else set()
        K=sorted([k for k in X if k not in ok and not os.path.exists(f'{d}/{k}.{take}.wav')],key=lambda k:len(X[k]))
        for i in range(0,len(K),B):
            q=K[i:i+B];t=time.time();torch.manual_seed(take*1000+i)
            w,sr=m.generate_voice_clone(text=[X[k] for k in q],language=['German']*len(q),voice_clone_prompt=P[v]*len(q) if len(P[v])==1 else P[v],max_new_tokens=140)
            for k,a in zip(q,w):sf.write(f'{d}/{k}.{take}.wav',a,sr)
            print(v,take,i,len(K),f'{sum(map(len,w))/sr:.0f}s in {time.time()-t:.0f}s',flush=True)
print('ENDE')
