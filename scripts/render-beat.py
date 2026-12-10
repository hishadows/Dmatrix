import numpy as np, subprocess, os
SR=44100; S='/tmp/snd/s/'
BPM=124; STEP=60/BPM/4; BARS=8; L=int(round(BARS*16*STEP*SR)); TAIL=SR*3
rng=np.random.default_rng(7)
def smp(name):
    a=np.fromfile(S+name+'.raw',dtype=np.float32)
    i=np.argmax(np.abs(a)>0.004); a=a[max(0,i-30):]
    return a/ (np.abs(a).max()+1e-9)
cache={}
def get(n):
    if n not in cache: cache[n]=smp(n)
    return cache[n]
buses={k:np.zeros(L+TAIL) for k in ['drums','bass','lead','pad','fx']}
def place(bus,sig,t,gain=1.0,dur=None,rel=0.08):
    s=sig.copy()
    if dur is not None:
        n=int((dur+rel)*SR); s=s[:n]
        r=int(rel*SR); 
        if len(s)>r: s[-r:]*=np.linspace(1,0,r)
    i=int(t*SR); j=min(len(buses[bus]),i+len(s)); buses[bus][i:j]+=s[:j-i]*gain
def st(bar,step): return (bar*16+step)*STEP
# synth drums
def kick():
    t=np.arange(int(0.4*SR))/SR; f=45+110*np.exp(-t*28); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*7)*1.0 + np.sin(ph*2)*np.exp(-t*40)*0.15
def noise(d): return rng.uniform(-1,1,int(d*SR))
def hp(x,a=0.9):  # one-pole highpass-ish
    y=np.zeros_like(x); p=0; px=0
    for i in range(len(x)): p=a*(p+x[i]-px); px=x[i]; y[i]=p
    return y
HAT=hp(noise(0.06),0.97)*np.exp(-np.arange(int(0.06*SR))/SR*70)
def clap():
    out=np.zeros(int(0.25*SR))
    for k,o in enumerate([0,0.011,0.022]):
        n=hp(noise(0.2),0.85)*np.exp(-np.arange(int(0.2*SR))/SR*(60 if k<2 else 18)); i=int(o*SR); out[i:i+len(n)]+=n[:len(out)-i]
    return out*0.6
K=kick(); C=clap()
chords=['Dm','C','Bb','C','Dm','C','Bb','A']
root={'Dm':('synth_bass_1-D2','synth_bass_1-D3'),'C':('synth_bass_1-C3','synth_bass_1-C3'),'Bb':('synth_bass_1-Bb2','synth_bass_1-Bb2'),'A':('synth_bass_1-A2','synth_bass_1-A2')}
pad={'Dm':['D3','F3','A3'],'C':['C4','E4','G4'],'Bb':['Bb3','D4','F4'],'A':['A3','C4','E4']}
# melody: (bar, step, note, len_steps)
M=[]
hook=[[('A5',0,2),('A5',2,2),('G5',4,1),('F5',5,3),('G5',8,2),('A5',10,6)],
      [('G5',0,2),('F5',2,2),('E5',4,2),('F5',6,2),('E5',8,2),('D5',10,6)],
      [('F5',0,2),('G5',2,2),('A5',4,2),('Bb5',6,2),('A5',8,2),('G5',10,2),('F5',12,4)],
      [('E5',0,4),('G5',4,4),('E5',8,8)]]
ending=[('E5',0,2),('F5',2,2),('E5',4,2),('C6',6,2),('D6',8,8)]
for b in range(8):
    seq = hook[b%4] if b!=7 else ending
    for n,s,l in seq: M.append((b,s,n,l))
for b in range(BARS):
    ch=chords[b]
    for s in range(16):
        t=st(b,s)
        # drums
        if s in (0,4,8,12): place('drums',K,t,0.9)
        if s in (4,12): place('drums',C,t,0.28); place('drums',get('woodblock-C5'),t,0.35,0.12)
        if s in (6,14) and b%2==1: place('drums',get('woodblock-G5'),t,0.25,0.1)
        if s%2==0: place('drums',HAT,t+0.0,0.07 if s%4 else 0.04)
        else: place('drums',HAT,t,0.03)
        # dhol (taiko/tom)
        if s in (0,3,8,11): place('drums',get('taiko_drum-C2'),t,0.75 if s in (0,8) else 0.55,0.35)
        if s in (2,6,7,10,14,15): place('drums',get('melodic_tom-G3'),t,0.32 if s in (6,14) else 0.2,0.15)
        if b in (3,7) and s>=12: place('drums',get('melodic_tom-C4'),t,0.25+0.06*(s-12),0.15)
        # bass
        lo,hi=root[ch]
        if s in (0,3,6,8,11,14): place('bass',get(hi if s in (6,14) else lo),t,0.55,STEP*(2 if s in (0,8) else 1.5),0.05)
    # pad (whole bar)
    for n in pad[ch]: place('pad',get('string_ensemble_1-'+n),st(b,0),0.22,16*STEP,0.3)
    # sitar riff in bars 3 and 7 second half
    if b in (3,7):
        for k,n in enumerate(['D5','C5','A4','G4']): place('fx',get('sitar-'+n),st(b,8+k*2),0.45,STEP*2.5,0.15)
for b,s,n,l in M: place('lead',get('flute-'+n),st(b,s),0.85,l*STEP,0.12)
# wrap tails for a seamless loop
for k in buses:
    x=buses[k]; x[:TAIL]+=x[L:L+TAIL]; buses[k]=x[:L]
# simple reverb via FFT convolution
def verb(x,dec=1.6,mix=0.25):
    n=int(dec*SR); ir=rng.normal(0,1,n)*np.exp(-np.arange(n)/SR*4.5); ir[0]=0
    N=len(x)+n; X=np.fft.rfft(x,N)*np.fft.rfft(ir,N); y=np.fft.irfft(X,N)
    y[:n]+=y[len(x):len(x)+n]; y=y[:len(x)]; y=y/np.abs(y).max()*np.abs(x).max()
    return x+mix*y
mix = buses['drums']*1.0 + buses['bass']*0.9 + verb(buses['lead'],1.8,0.35)*0.85 + verb(buses['pad'],2.2,0.5)*0.8 + verb(buses['fx'],1.5,0.3)*0.8
mix=np.tanh(mix/np.abs(mix).max()*1.6)/np.tanh(1.6)*0.9
mix.astype(np.float32).tofile('/tmp/snd/loop.raw')
# tap one-shots: marimba notes + a dhol hit
taps=[]
for n in ['D5','F5','G5','A5','C6','D6']: taps.append(get('marimba-'+n)[:int(0.7*SR)]*np.linspace(1,0,int(0.7*SR)))
d=np.zeros(int(0.7*SR)); dh=get('taiko_drum-C2')[:int(0.6*SR)]; d[:len(dh)]+=dh*0.9; t2=get('melodic_tom-G3')[:int(0.3*SR)]; i=int(STEP*SR); d[i:i+len(t2)]+=t2*0.5
taps.append(d*np.linspace(1,0,len(d))**0.5)
sprite=np.concatenate([np.pad(x/np.abs(x).max()*0.8,(0,int(0.7*SR)-len(x))) for x in taps])
sprite.astype(np.float32).tofile('/tmp/snd/taps.raw')
print('loop seconds',L/SR,'step',STEP)
