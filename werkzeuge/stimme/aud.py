import torch,time,soundfile as sf
torch.set_num_threads(4)
from qwen_tts import Qwen3TTSModel
t=time.time();m=Qwen3TTSModel.from_pretrained('/tmp/q/Qwen3-TTS-12Hz-1.7B-VoiceDesign',device_map='cpu',dtype=torch.bfloat16)
print('load',time.time()-t,flush=True)
T='Hallo, schön, dass du da bist. Mach dich bereit, wir starten mit Kniebeugen. Atme ruhig weiter, halte den Rücken lang, und los geht es. Sehr gut, gleich hast du es geschafft!'
V={'f1':'Native German female speaker, early thirties, standard High German without accent. Warm, friendly fitness coach. Natural conversational tone, clear, smiling, relaxed energy, medium-low pitch, studio recording.',
'f2':'Muttersprachlich deutsche Frau, Ende zwanzig, Hochdeutsch. Sympathische Personal Trainerin, spricht natürlich und locker wie zu einem Freund, motivierend aber ruhig, klare weiche Stimme, Studioqualität.',
'm1':'Native German male speaker, mid thirties, standard High German without accent. Warm, calm and confident personal trainer. Natural conversational tone, deep pleasant voice, encouraging, studio recording.',
'm2':'Muttersprachlich deutscher Mann, Anfang dreißig, Hochdeutsch. Sympathischer Fitnesstrainer, spricht natürlich und locker wie zu einem Freund, motivierend, warme klare Stimme, Studioqualität.'}
for k,i in V.items():
    for s in(1,2):
        torch.manual_seed(s);t=time.time();w,sr=m.generate_voice_design(text=T,language='German',instruct=i);sf.write(f'/tmp/q/a_{k}_{s}.wav',w[0],sr);print(k,s,len(w[0])/sr,time.time()-t,flush=True)
