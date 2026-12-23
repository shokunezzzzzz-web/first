#!/usr/bin/env python3
"""voice.py CLIP.json MODEL_DIR OUTDIR [--own LINE_WAV_DIR] [--asr PARAKEET_DIR, English only] -> voice.wav + timing.json
--own uses your recordings 00.wav, 01.wav, ... (one per line) in place of the guide voice."""
import json, sys, subprocess
from pathlib import Path
import numpy as np, soundfile as sf
clip=json.load(open(sys.argv[1])); M=Path(sys.argv[2]); out=Path(sys.argv[3]); out.mkdir(parents=True,exist_ok=True)
own=Path(sys.argv[sys.argv.index('--own')+1]) if '--own' in sys.argv else None
SR=48000
import sherpa_onnx as so
EN=clip.get('lang')=='en'
tts=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=str(M/'model.onnx'),
  voices=str(M/'voices.bin'),tokens=str(M/'tokens.txt'),data_dir=str(M/'espeak-ng-data')),num_threads=4))) if EN else so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=so.OfflineTtsVitsModelConfig(
  model=str(M/'model.onnx'),lexicon='',tokens=str(M/'tokens.txt'),noise_scale=.5,noise_scale_w=.6),num_threads=4)))
def trim(a,sr,thr=.012):
    i=np.flatnonzero(np.abs(a)>thr); return a[max(0,i[0]-int(.02*sr)):i[-1]+int(.05*sr)] if len(i) else a
def say(t,speed=1.0):
    t=t.replace('ำ','\u0e4d\u0e32').replace('ๆ','')  # the model has no token for sara am
    r=tts.generate(t,sid=clip.get('voice',9) if EN else 0,speed=speed); return trim(np.array(r.samples),r.sample_rate),r.sample_rate
def up(a,sr):
    n=int(len(a)*SR/sr); return np.interp(np.arange(n)*sr/SR,np.arange(len(a)),a)
def align(a,chunks,d):
    """Caption edges from recognised word times; words the recogniser misses are interpolated by length."""
    import difflib,re
    s=asr.create_stream(); s.accept_waveform(SR,np.concatenate([a,np.zeros(SR//2)]).astype('float32')); asr.decode_stream(s); r=s.result
    print('  heard:',r.text)
    H=[]
    for tok,tt in zip(r.tokens,r.timestamps):
        if tok[:1] in(' ','\u2581') or not H: H.append([tok.strip(' \u2581'),tt])
        else: H[-1][0]+=tok
    n=lambda x:re.sub(r'[^a-z0-9]','',x.lower()); W=[(n(w),k) for k,c in enumerate(chunks) for w in c.split()]
    pos=np.cumsum([0]+[len(w)+1 for w,_ in W]); X=[0];Y=[0]
    for m in difflib.SequenceMatcher(None,[w for w,_ in W],[n(h[0]) for h in H],False).get_matching_blocks():
        for j in range(m.size):
            tm=max(0,H[m.b+j][1]-.04)
            if pos[m.a+j]>X[-1] and Y[-1]<tm<d: X.append(pos[m.a+j]);Y.append(tm)
    X.append(pos[-1]);Y.append(d); first=[next(i for i,(_,k) in enumerate(W) if k==q) for q in range(len(chunks))]
    return np.append(np.interp([pos[i] for i in first],X,Y),d)
if EN:
    A=Path(sys.argv[sys.argv.index('--asr')+1]); asr=so.OfflineRecognizer.from_transducer(encoder=str(A/'encoder.int8.onnx'),decoder=str(A/'decoder.int8.onnx'),joiner=str(A/'joiner.int8.onnx'),tokens=str(A/'tokens.txt'),model_type='nemo_transducer',num_threads=4)
track=[];t=.15;track.append(np.zeros(int(t*SR)));L=[]
for i,line in enumerate(clip['lines']):
    ch=[c.partition('=') for c in line.split('|')]; spoken=[c[0] for c in ch]; caps=[c[2] or c[0].rstrip(',.') for c in ch]
    if own:
        a,sr=sf.read(own/f'{i:02}.wav'); a=a.mean(1) if a.ndim>1 else a; a=trim(a,sr)
    else: a,sr=say((' ' if EN else '').join(spoken),clip.get('speed',1.12))
    a=up(a,sr); a=a/np.abs(a).max()*.85; d=len(a)/SR
    if EN: e=align(a,spoken,d)+t
    else: w=np.array([len(say(s)[0]) for s in spoken],float)**.9; w/=w.sum(); e=np.concatenate([[0],np.cumsum(w)])*d+t
    L.append({'start':round(t,3),'end':round(t+d,3),'words':[[round(e[k],3),round(e[k+1],3),caps[k]] for k in range(len(caps))]})
    track+= [a,np.zeros(int(.1*SR))]; t+=d+.1
v=np.concatenate(track); sf.write(out/'raw.wav',v,SR)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',out/'raw.wav','-af','highpass=f=90,equalizer=f=3200:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=4,alimiter=limit=0.9','-ar',str(SR),out/'voice.wav'],check=True)
json.dump({'duration':round(len(v)/SR,3),'lines':L},open(out/'timing.json','w'),ensure_ascii=False,indent=1); print(round(len(v)/SR,2),'s')
