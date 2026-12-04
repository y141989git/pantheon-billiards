"""Render OnBill's original After the Break instrumental; no third-party stems."""
import math, sys, wave
import numpy as np

sr=32000; beat=60/76; length=round(8*4*beat*sr)
rng=np.random.default_rng(412162)
mix=np.zeros((length,2),dtype=float)

def voice(start, samples, gain, pan=0):
    idx=(round(start*beat*sr)+np.arange(len(samples)))%length
    np.add.at(mix[:,0],idx,gain*samples*math.sqrt((1-pan)*.5))
    np.add.at(mix[:,1],idx,gain*samples*math.sqrt((1+pan)*.5))

def timed(sec):
    return np.arange(round(sec*sr))/sr

def hz(n): return 440*2**((n-69)/12)

def keys(n,sec,soft=1):
    t=timed(sec+.32);f=hz(n);phase=2*np.pi*f*t+.06*np.sin(2*np.pi*4.3*t)
    e=(1-np.exp(-t/.012))*np.exp(-t/(1.0 if soft else .67))*np.exp(-18*np.maximum(0,t-sec))
    s=np.sin(phase+.85*np.exp(-6*t)*np.sin(2.01*phase))+.10*np.sin(2.003*phase)+.027*np.sin(4.07*phase)*np.exp(-9*t)
    return e*s*(.97+.03*np.sin(2*np.pi*3.5*t))

def bass(n,sec):
    t=timed(sec+.11);p=2*np.pi*hz(n)*t
    return (1-np.exp(-t/.009))*np.exp(-3.1*t-31*np.maximum(t-sec,0))*(.85*np.sin(p)+.12*np.sin(2*p)+.04*np.sin(5*p)*np.exp(-13*t))

def drum(kind):
    if kind=='kick':
        t=timed(.28);return np.sin(2*np.pi*(46*t+26*(1-np.exp(-26*t))/26))*(1-np.exp(-t/.002))*np.exp(-t/.066)
    duration=.21 if kind=='brush' else .095
    t=timed(duration);n=rng.normal(size=len(t)+2)
    s=.55*(n[2:]-n[1:-1])+.45*(n[1:-1]-.65*n[:-2])
    if kind=='brush':return (.53*s+.32*np.sin(2*np.pi*163*t)*np.exp(-t/.033))*(1-np.exp(-t/.013))*np.exp(-t/.055)
    return s*(1-np.exp(-t/.003))*np.exp(-t/.032)

# Dm9 · G13 · Cmaj9 · A7sus, with a darker turnaround on the second pass.
chords=[[53,57,60,64],[53,57,59,64],[52,55,59,62],[55,57,62,64],
        [53,57,60,65],[53,56,59,63],[52,55,59,64],[55,58,61,65]]
basslines=[[38,45,48,42],[43,50,53,47],[36,43,47,44],[45,52,55,37],
           [38,45,48,44],[43,50,47,37],[36,43,47,44],[45,52,46,37]]
melodies=[
 [(1.58,69,.40),(2.58,72,.60),(3.34,74,.31)],
 [(0,76,.90),(1.60,74,.36),(2.60,71,.65)],
 [(0,67,.82),(1.56,69,.44),(2.57,71,.57),(3.56,67,.27)],
 [(1.08,64,.43),(2.03,67,.55),(3.55,69,.33)],
 [(0,72,.87),(1.60,74,.46),(2.63,77,.64)],
 [(0,75,.67),(1.58,74,.35),(2.54,71,.74),(3.55,68,.30)],
 [(0,67,1.05),(2.57,64,.52),(3.61,67,.29)],
 [(0,65,.74),(1.62,61,.43),(2.57,64,.47),(3.61,65,.30)]]
for bar in range(8):
    x=bar*4
    for when,dur,level in [(0,1.53,.22),(2.61,.96,.16)]:
        for i,n in enumerate(chords[bar]):
            voice(x+when+i*.014,keys(n,dur),level*(1-.105*i),[-.32,-.11,.16,.27][i])
    for j,(at,n) in enumerate(zip([0,1.60,2.04,3.55],basslines[bar])):
        voice(x+at,bass(n,[.93,.25,.81,.23][j]),[.34,.18,.27,.15][j],-.07)
    for at in [0,2.02]+([3.58] if bar%2==1 else []):
        voice(x+at,drum('kick'),.23 if at<3 else .10)
    for at in [1.015,3.018]:
        voice(x+at,drum('brush'),.145,.15)
    for idx,at in enumerate([.57,1.59,2.57,3.60]):
        voice(x+at+rng.uniform(-.022,.022),drum('hat'),.042 if idx%2==0 else .026,-.23)
    for at,n,dur in melodies[bar]:
        timbre=keys(n,dur,.0)
        voice(x+at,timbre,.16,.22)
        voice(x+at+.385,timbre,.024,-.43)

# Quiet circular stereo room and tape warmth, not a recorded noise sample.
mix+=.07*np.roll(mix[:,::-1],round(.103*sr),axis=0)
mix+=.022*np.roll(mix,round(.186*sr),axis=0)
hiss=rng.normal(0,.0018,(length,2));mix+=.60*hiss+.40*np.roll(hiss,1,axis=0)
mix=np.tanh(.92*mix)
peak=np.max(np.abs(mix));mix*=.77/peak
with wave.open(sys.argv[1],'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(sr)
    f.writeframes(np.round(mix*32767).astype('<i2').tobytes())
