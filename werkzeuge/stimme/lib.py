import sherpa_onnx as s,numpy as np,soundfile as sf
def sup():
    m='/tmp/st/m/';c=s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(duration_predictor=m+'duration_predictor.onnx',text_encoder=m+'text_encoder.onnx',vector_estimator=m+'vector_estimator.onnx',vocoder=m+'vocoder.onnx',tts_json=m+'tts.json',unicode_indexer=m+'unicode_indexer.bin',voice_style=m+'voice.bin'),num_threads=2));return s.OfflineTts(c)
def tho():
    m='/tmp/pv/vits-piper-de_DE-thorsten-high/';return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=m+'de_DE-thorsten-high.onnx',tokens=m+'tokens.txt',data_dir=m+'espeak-ng-data'),num_threads=2)))
def say(t,x,sid=0,steps=12,speed=1.0,lang='de'):
    g=s.GenerationConfig();g.sid=sid;g.num_steps=steps;g.speed=speed;g.extra={'lang':lang};a=t.generate(x,g);return np.array(a.samples,dtype=np.float32),a.sample_rate
def asr():
    import glob;d='/tmp/pv/sherpa-onnx-whisper-small/';return s.OfflineRecognizer.from_whisper(encoder=d+'small-encoder.int8.onnx',decoder=d+'small-decoder.int8.onnx',tokens=d+'small-tokens.txt',language='de',num_threads=2)
def hear(r,a,sr):
    st=r.create_stream();st.accept_waveform(sr,a);r.decode_stream(st);return st.result.text.strip()
