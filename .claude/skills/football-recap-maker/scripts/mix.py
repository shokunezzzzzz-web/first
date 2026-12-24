#!/usr/bin/env python3
"""mix.py EVENTS.json VOICE.wav OUTDIR -> full.wav (voice+music+sfx) and bed.wav (no voice). All sounds are synthesised here."""
import json,sys,numpy as np,soundfile as sf
from pathlib import Path
from numpy.fft import rfft,irfft,rfftfreq
SR=48000;ev=json.load(open(sys.argv[1]));v,_=sf.read(sys.argv[2]);out=Path(sys.argv[3]);D=ev['duration'];N=int(D*SR);g=np.random.default_rng(7)
def band(x,lo,hi):
    X=rfft(x);f=rfftfreq(len(x),1/SR);X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);y=irfft(X,len(x));return y/np.abs(y).max()
T=lambda d:np.arange(int(d*SR))/SR
def add(b,x,t,k):
    i=int(max(0,t)*SR);x=x[:max(0,len(b)-i)];b[i:i+len(x)]+=x*k
kick=lambda:np.sin(2*np.pi*(48*T(.32)+22*(1-np.exp(-T(.32)*28))/2.8))*np.exp(-T(.32)*11)
hat=lambda:band(g.normal(size=int(.07*SR)),6500,15000)*np.exp(-T(.07)*70)
clap=lambda:band(g.normal(size=int(.2*SR)),900,5200)*np.exp(-T(.2)*24)
def whoosh():
    t=T(.36);return band(g.normal(size=len(t)),350,3800)*np.sin(np.pi*t/.36)**3
def hit():
    t=T(.2);return np.sin(2*np.pi*92*t*np.exp(-t*3))*np.exp(-t*26)+.5*band(g.normal(size=len(t)),700,4200)*np.exp(-t*75)
def pop():
    t=T(.11);return np.sin(2*np.pi*(520*t+1900*t*t))*np.exp(-t*34)
def roar():
    t=T(3.2);return band(g.normal(size=len(t)),260,2300)*np.minimum(1,t/.18)*np.exp(-np.maximum(0,t-.9)*1.3)*(1+.18*np.sin(2*np.pi*5.1*t))
def boom():
    t=T(1.1);return np.sin(2*np.pi*(38*t+16*(1-np.exp(-t*12))/1.2))*np.exp(-t*3.8)
# comedy sounds
saw=lambda ph:2*((ph/(2*np.pi))%1)-1
def vine():
    t=T(1.5);return np.tanh(3*np.sin(2*np.pi*(44*t+26*(1-np.exp(-t*18))/18*2.2)))*np.exp(-t*2.6)+.35*band(g.normal(size=len(t)),60,500)*np.exp(-t*7)
def sad():
    o=np.zeros(int(2.3*SR))
    for i,(f,d) in enumerate(((233,.36),(220,.36),(208,.36),(196,1.15))):
        q=T(d);v=1+.022*np.sin(2*np.pi*6*q)*(q>.15);add(o,band(saw(2*np.pi*np.cumsum(f*v*(1-.05*q*(i==3)))/SR),120,1500)*np.minimum(1,q*30)*np.minimum(1,(d-q)*14),i*.38,1)
    return o
def horn():
    o=np.zeros(int(1.1*SR))
    for a,d in((0,.13),(.17,.13),(.34,.62)):
        q=T(d);add(o,band(sum(saw(2*np.pi*f*q) for f in(466,588,698)),350,5200)*np.minimum(1,q*90)*np.minimum(1,(d-q)*30),a,1)
    return o
def error():
    o=np.zeros(int(.7*SR))
    for a,f in((0,622),(.13,466)):q=T(.5);add(o,(np.sin(2*np.pi*f*q)+.4*np.sin(4*np.pi*f*q))*np.exp(-q*7),a,.7)
    return o
def ping():
    q=T(.35);return(np.sin(2*np.pi*1175*q)+np.sin(2*np.pi*1568*q)*(q>.07))*np.exp(-q*12)*.6
def slide():
    q=T(1.5);return np.sin(2*np.pi*np.cumsum(480*2**(1.9*q/1.5)*(1+.012*np.sin(2*np.pi*7*q)))/SR)*np.minimum(1,q*20)*np.minimum(1,(1.5-q)*8)
def scratch():
    q=T(.42);return band(g.normal(size=len(q)),500,5000)*np.abs(np.sin(2*np.pi*(5*q+9*q*q)))*np.exp(-q*3)
def boing():
    q=T(.7);return np.sin(2*np.pi*np.cumsum(170+120*np.sin(2*np.pi*13*q)*np.exp(-q*4)+130*q)/SR)*np.exp(-q*4.5)
def crickets():
    q=T(1.6);return np.sin(2*np.pi*4300*q)*(np.sin(2*np.pi*26*q)>0)*((q*2.2%1)<.45)*.5
MEME=dict(vine=(vine,.8),sad=(sad,.42),horn=(horn,.34),error=(error,.5),ping=(ping,.4),slide=(slide,.3),scratch=(scratch,.6),boing=(boing,.55),crickets=(crickets,.22))
bed=np.zeros(N);t=np.arange(N)/SR;bed+=band(g.normal(size=N),220,1500)*.05*(1+.35*np.sin(2*np.pi*t/7.3))
beats=round(D*132/60/4)*4;b=D/beats;m=np.zeros(N) # whole bars fill the clip, so the loop is seamless
roots=[41.2,41.2,49,36.7]
for i in range(beats):
    x=i*b;add(m,kick(),x,.85 if i%2==0 else .5)
    if i%2:add(m,clap(),x,.34)
    for h in(0,.5):add(m,hat(),x+h*b,.13 if h else .07)
    f=roots[(i//8)%4]*2
    for h in(0,.5,.75):
        q=T(b*.24);add(m,np.tanh(2.4*np.sin(2*np.pi*f*q)+.8*np.sin(4*np.pi*f*q))*np.exp(-q*7),x+h*b,.22)
    if i%4==0:
        q=T(b*3.9);add(m,sum(np.sin(2*np.pi*f*r*q+k)for k,r in enumerate((2,2.4,3)))*np.exp(-q*1.1),x,.045)
for a,k in ev['events']:
    if k=='scratch': # the music stops dead after a record scratch
        i=int(a*SR);j=min(N,i+int(1.1*SR));r=int(.08*SR);m[i:j]*=np.concatenate([np.linspace(1,0,min(r,j-i)),np.zeros(max(0,j-i-r))])
fx=np.zeros(N)
for a,k in ev['events']:
    if k=='whoosh':add(fx,whoosh(),a-.16,.34)
    elif k=='hit':add(fx,hit(),a,.75)
    elif k=='pop':add(fx,pop(),a,.4);
    elif k in MEME:f,q=MEME[k];add(fx,f(),a,q)
    elif k=='goal':add(fx,roar(),a-.05,.42);add(fx,boom(),a,.75)
v=v[:N];v=np.pad(v,(0,N-len(v)));e=np.convolve(np.abs(v),np.ones(4800)/4800,'same');duck=1-.55*np.clip(e/.06,0,1)
B=bed+m*.36
full=np.tanh((v*1.05+B*duck+fx*(1-.35*(1-duck)/.55))*1.05)*.93;nov=np.tanh(B+fx)*.93
sf.write(out/'full.wav',np.stack([full]*2,1),SR);sf.write(out/'bed.wav',np.stack([nov]*2,1),SR);print('mixed',round(D,2),'s, peak',round(np.abs(full).max(),2))
