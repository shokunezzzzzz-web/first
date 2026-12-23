#!/usr/bin/env python3
"""voice.py CLIP.json MODEL_DIR OUTDIR [--own LINE_WAV_DIR] -> voice.wav + timing.json
--own uses your recordings 00.wav, 01.wav, ... (one per line) in place of the guide voice."""
import json, sys, subprocess
from pathlib import Path
import numpy as np, soundfile as sf
clip=json.load(open(sys.argv[1])); M=Path(sys.argv[2]); out=Path(sys.argv[3]); out.mkdir(parents=True,exist_ok=True)
own=Path(sys.argv[sys.argv.index('--own')+1]) if '--own' in sys.argv else None
SR=48000
import sherpa_onnx as so
tts=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=so.OfflineTtsVitsModelConfig(
  model=str(M/'model.onnx'),lexicon='',tokens=str(M/'tokens.txt'),noise_scale=.5,noise_scale_w=.6),num_threads=4)))
def trim(a,sr,thr=.012):
    i=np.flatnonzero(np.abs(a)>thr); return a[max(0,i[0]-int(.02*sr)):i[-1]+int(.05*sr)] if len(i) else a
def say(t,speed=1.0):
    t=t.replace('ำ','\u0e4d\u0e32').replace('ๆ','')  # the model has no token for sara am
    r=tts.generate(t,sid=0,speed=speed); return trim(np.array(r.samples),r.sample_rate),r.sample_rate
def up(a,sr):
    n=int(len(a)*SR/sr); return np.interp(np.arange(n)*sr/SR,np.arange(len(a)),a)
track=[];t=.15;track.append(np.zeros(int(t*SR)));L=[]
for i,line in enumerate(clip['lines']):
    ch=[c.partition('=') for c in line.split('|')]; spoken=[c[0] for c in ch]; caps=[c[2] or c[0] for c in ch]
    if own:
        a,sr=sf.read(own/f'{i:02}.wav'); a=a.mean(1) if a.ndim>1 else a; a=trim(a,sr)
    else: a,sr=say(''.join(spoken),clip.get('speed',1.12))
    a=up(a,sr); a=a/np.abs(a).max()*.85; d=len(a)/SR
    w=np.array([len(say(s)[0]) for s in spoken],float)**.9; w/=w.sum(); e=np.concatenate([[0],np.cumsum(w)])*d+t
    L.append({'start':round(t,3),'end':round(t+d,3),'words':[[round(e[k],3),round(e[k+1],3),caps[k]] for k in range(len(caps))]})
    track+= [a,np.zeros(int(.1*SR))]; t+=d+.1
v=np.concatenate(track); sf.write(out/'raw.wav',v,SR)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',out/'raw.wav','-af','highpass=f=90,equalizer=f=3200:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=4,alimiter=limit=0.9','-ar',str(SR),out/'voice.wav'],check=True)
json.dump({'duration':round(len(v)/SR,3),'lines':L},open(out/'timing.json','w'),ensure_ascii=False,indent=1); print(round(len(v)/SR,2),'s')
