"""Render two original OnBill instrumental pieces as MP3 (NumPy + FFmpeg).
No samples or third-party music. The score is reproducible with fixed seeds."""
from functools import lru_cache
from pathlib import Path
import math
import subprocess
import sys
import tempfile
import wave
import numpy as np

SR=32000
# Root MIDI, guide tones and colour notes as intervals.
MAJ=(4,7,11,14); MIN=(3,7,10,14); DOM=(4,10,14,21)
ALT=(4,10,13,20); HALF=(3,6,10,12); SIX=(4,7,9,14)
LO=(
 ((41,MIN),(46,DOM),(39,MAJ),(44,SIX),(36,MIN),(41,MIN),(46,ALT),(39,MAJ)),
 ((44,MAJ),(43,MIN),(36,MIN),(41,DOM),(46,MIN),(39,DOM),(44,MAJ),(46,ALT)),
 ((36,MIN),(41,MIN),(34,DOM),(39,MAJ),(44,MAJ),(45,HALF),(38,ALT),(43,MIN)),
 ((41,MIN),(46,DOM),(39,MAJ),(36,MIN),(44,MAJ),(41,MIN),(46,ALT),(39,SIX)))
SM=(
 ((38,MIN),(43,DOM),(36,MAJ),(45,ALT),(38,MIN),(43,DOM),(36,MAJ),(36,SIX)),
 ((41,MAJ),(40,MIN),(45,ALT),(38,MIN),(34,MAJ),(39,MAJ),(43,DOM),(36,MAJ)),
 ((45,MIN),(38,DOM),(43,MAJ),(40,ALT),(45,MIN),(38,MIN),(43,DOM),(36,MAJ)),
 ((38,MIN),(43,DOM),(36,MAJ),(45,ALT),(41,MAJ),(38,MIN),(43,ALT),(36,SIX)))
# Entries: position in the bar, scale/chord function, beats held. The same
# motif returns on changed voicings, with different answers and articulation.
PHRASES=[
 [(0,1,.69),(1.54,2,.41),(2.54,4,.72),(3.54,3,.26)],
 [(.06,3,1.02),(1.57,2,.39),(2.56,0,.79)],
 [(.56,0,.36),(1.55,1,.81),(2.56,2,1.08)],
 [(0,4,.79),(1.06,5,.34),(1.58,4,.55),(2.62,2,.42),(3.53,1,.34)],
 [(0,2,1.45),(2.57,4,.56),(3.58,5,.27)],
 [(.58,4,.52),(1.55,3,.37),(2.06,2,.80),(3.58,0,.27)],
 [(.02,1,.35),(.55,0,.35),(1.06,2,.44),(2.58,3,1.12)],
 [(.04,4,.76),(1.57,3,.32),(2.05,1,1.25)],
 [(.01,2,.81),(1.57,3,.87),(2.60,5,.54),(3.56,3,.32)],
 [(.53,2,.40),(1.07,0,.69),(2.58,1,.36),(3.06,2,.61)],
 [(0,0,.61),(.56,2,.42),(1.1,3,.68),(2.57,4,.58),(3.56,5,.3)],
 [(.54,5,.40),(1.08,4,.54),(2.09,2,.76),(3.55,1,.35)],
 [(0,3,1.63),(2.55,1,.55),(3.56,0,.29)],
 [(.53,0,.36),(1.12,2,.6),(2.55,4,1.26)],
 [(0,5,.65),(1.56,4,.44),(2.58,2,.71),(3.58,1,.28)],
 [(.03,0,2.38)]]
FORM_LO=[
 (0,'intro',4),(0,'head',8),(1,'answer',8),(0,'head',8),(2,'lift',8),
 (1,'keys',8),(3,'break',4),(2,'solo',8),(1,'lift',8),(3,'answer',8),
 (0,'keys',8),(2,'soft',8),(3,'tail',8)]
FORM_SM=[
 (0,'intro',4),(0,'head',8),(1,'answer',8),(0,'head',8),(2,'lift',8),
 (2,'keys',8),(1,'solo',8),(3,'soft',8),(2,'head',8),(3,'break',4),
 (0,'answer',8),(1,'solo',8),(3,'lift',8),(3,'tail',8),(3,'tail',8)]

def timeline(s): return np.arange(round(s*SR))/SR
def freq(n): return 440*2**((n-69)/12)
def note_near(pc, prev, lo, hi):
 return min((n for n in range(lo,hi+1) if n%12==pc%12),key=lambda n:abs(n-prev))
def taper(t,attack,hold,release):
 return (1-np.exp(-t/attack))*np.exp(-np.maximum(t-hold,0)/release)

@lru_cache(maxsize=384)
def instrument(kind,n,dur):
 f=freq(n)
 t=timeline(dur+(.35 if kind in ('keys','guitar') else .24))
 u=2*np.pi*f*t
 if kind=='keys':
  q=u+.05*np.sin(2*np.pi*4.4*t)
  return (np.sin(q+.82*np.exp(-4.4*t)*np.sin(2.003*u))+.18*np.sin(2.006*u)*np.exp(-1.6*t)+.035*np.sin(6.01*u)*np.exp(-9*t))*taper(t,.011,dur,.09)*np.exp(-t/.95)
 if kind=='guitar':
  harmonics=sum(a*np.sin((i+1)*u)*np.exp(-(i+.4)*t) for i,a in enumerate((.71,.23,.17,.073,.028,.017)))
  return harmonics*taper(t,.006,dur,.064)*np.exp(-t/.63)
 if kind=='bass':
  return (.82*np.sin(u)+.20*np.sin(2.003*u)*np.exp(-1.8*t)+.13*np.sin(3*u)*np.exp(-4.0*t)+.045*np.sin(6*u)*np.exp(-12*t))*taper(t,.014,dur,.045)*np.exp(-t/1.26)
 # Breath/reed and a little pitch movement at the start; no sampled sax.
 vibr=.6*np.maximum(0,1-np.exp(-np.maximum(t-.14,0)*5))*np.sin(2*np.pi*5.2*t)
 q=u+.52*np.exp(-t/.048)+vibr
 grain=.035*(np.sin(2.21*q)+np.sin(3.84*q))*np.exp(-t/2)
 tone=.74*np.sin(q)+.29*np.sin(2*q)+.17*np.sin(3*q)+.092*np.sin(4*q)+.05*np.sin(6*q)
 return (tone+grain)*taper(t,.032,dur,.058)*(.87+.13*np.sin(2*np.pi*2.7*t+.7))*np.exp(-t/2.5)

def render(path,smooth):
 bpm=91 if smooth else 74
 song=FORM_SM if smooth else FORM_LO
 changes=SM if smooth else LO
 sec=60/bpm
 nb=sum(x[2] for x in song)
 length=round((4*nb*sec+1.35)*SR)
 rng=np.random.default_rng(180223 if smooth else 981225)
 mix=np.zeros((length,2),dtype=np.float32)
 def voice(when, y, g, pan=0):
  a=max(0,round(when*sec*SR))
  b=min(length,a+len(y))
  mix[a:b,0]+=y[:b-a]*(g*np.sqrt((1-pan)/2))
  mix[a:b,1]+=y[:b-a]*(g*np.sqrt((1+pan)/2))
 def play(kind,at,n,d,g,pan=0):
  voice(at,instrument(kind,int(n),round(d*sec,3)),g,pan)
 def drums(at,kind,g,pan):
  if kind=='kick':
   t=timeline(.26)
   v=np.sin(2*np.pi*(44*t+30*(1-np.exp(-25*t))/25))*np.exp(-t/.050)
  else:
   t=timeline(.22 if kind=='brush' else .11)
   n=rng.normal(size=len(t)+2)
   bright=.55*(n[2:]-n[1:-1])+.45*(n[1:-1]-.65*n[:-2])
   v=(bright*.43+.21*np.sin(2*np.pi*151*t)*np.exp(-t/.036))*np.exp(-t/(.060 if kind=='brush' else .030))
  voice(at,v*(1-np.exp(-t/.006)),g,pan)
 bar=0; last=72 if smooth else 74
 for section,(progression,role,count) in enumerate(song):
  for i in range(count):
   x=bar*4
   ix=(8-count+i if role in ('break','tail') and count<8 else i)%8
   root,types=changes[progression][ix]
   nextr=changes[progression][(ix+1)%8][0]
   ending=bar==nb-1
   soft=role in ('intro','break','soft','tail')
   # All voicings stay within a small register; bass plays the root.
   voices=sorted(note_near(root+s,61+2*j,51,73) for j,s in enumerate(types))
   comp=((.06,1.65,.16),(2.62,.75,.095)) if not smooth else ((.54,.88,.125),(2.04,1.27,.14),(3.61,.26,.075))
   if i%4==3: comp=((.04,1.16,.145),(1.64,.52,.082),(3.10,.65,.085))
   if role=='break': comp=((.1,2.3,.12),)
   if ending:comp=((0,3.8,.18),)
   for at,d,v in comp:
    for j,n in enumerate(voices):
     play('keys',x+at+.017*j,n,d,v*(1-.09*j)*rng.uniform(.83,1.12),(-.42,-.19,.08,.28)[j])
   bassroot=note_near(root,37,29,44)
   fifth=note_near(root+7,bassroot+4,30,51)
   approach=note_near(nextr+(-1 if i%2 else 1),bassroot,28,47)
   bassnotes=((0,bassroot,1.14,.29),(1.57,fifth,.32,.16),(2.07,bassroot,1.04,.23),(3.61,approach,.32,.15))
   if smooth and not soft:
    bassnotes=((0,bassroot,.83,.26),(1,fifth,.76,.19),(2,voices[1]-24,.66,.20),(3,approach,.72,.19))
   if role=='intro' and i<2:bassnotes=bassnotes[:1]
   if ending:bassnotes=((0,bassroot,2.6,.24),)
   for a,n,d,g in bassnotes:play('bass',x+a,n,d,g,-.04)
   if role!='break' and not ending:
    for a in ((0,2.61) if smooth else (0,2.02)):
     drums(x+a,'kick',.18 if not soft else .12,0)
    if not (role=='intro' and i<2):
     for a in (1,3):drums(x+a+.012,'brush',.16 if smooth else .13,.24)
    for k,a in enumerate((.58,1.56,2.58,3.56)):
     drums(x+a+rng.uniform(-.022,.022),'hat',(.046 if k%2==0 else .03)*(.55 if soft else 1),-.26)
    if i%8==7:
     for a in (3.22,3.76):drums(x+a,'brush',.074,.12)
   if i%4==3 and role in ('break','soft') and not ending:
    for j,n in enumerate(voices[1:]):play('guitar',x+2.18+.34*j,n+12,.53,.105,.29)
   pattern=(i+(0 if role=='head' else section*3+4))%len(PHRASES)
   if i==count-1 and role!='head': pattern=15 if ending or soft else 7
   if i%4==0 and role=='lift':last=79
   if i%4==0 and role in ('keys','soft'):last=70
   pitchset=[root,root+types[0],root+types[1],root+types[2],root+types[3],root+9]
   lead=('guitar' if role in ('keys','break','intro') else 'reed') if smooth else ('guitar' if role in ('solo','lift','answer') else 'keys')
   events=PHRASES[pattern]
   if role=='intro' and i<2:events=events[2:]
   if ending:events=[(.06,0,2.1)]
   for j,(at,tone,d) in enumerate(events):
    if (role in ('break','soft') and j==1) or (section>3 and j==3 and bar%3==0):continue
    pc=pitchset[tone]
    target=last+(4 if j%3==1 and role in ('lift','solo') else (-1 if tone<2 else 0))
    n=note_near(pc,target,64,88)
    if n==last and j>0 and role in ('lift','solo') and n+12<88:n+=12
    last=n
    when=x+max(.015,at+rng.uniform(-.017,.023))
    level=(.24 if lead=='keys' else .21 if lead=='guitar' else .17)*rng.uniform(.83,1.13)
    if soft:level*=.74
    play(lead,when,n,d,level,.22)
    if role!='break':
     play(lead,when+(.33 if smooth else .41),n,d,.15*level,-.39)
    if (j==0 and i%4==2 and role in ('answer','lift')):
     support=note_near(root+types[0],n-5,56,n-1)
     play('keys',when+.012,support,min(.54,d),.085,-.28)
   bar+=1
 def echo(delay,gain,swap):
  n=round(SR*delay)
  mix[n:]+=gain*(mix[:-n,::-1] if swap else mix[:-n])
 echo(.084,.075,True);echo(.153,.032,False);echo(.221,.015,True)
 mix[:round(.09*SR)]*=np.linspace(0,1,round(.09*SR),dtype=np.float32)[:,None]
 mix[-round(1.7*SR):]*=np.linspace(1,0,round(1.7*SR),dtype=np.float32)[:,None]
 mix=np.tanh(.94*mix);mix*=.81/np.max(np.abs(mix))
 with tempfile.TemporaryDirectory() as td:
  wav=Path(td)/'render.wav'
  with wave.open(str(wav),'wb') as f:
   f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR)
   f.writeframes(np.round(mix*32767).astype('<i2').tobytes())
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),
     '-c:a','libmp3lame','-b:a','56k','-metadata','artist=OnBill',
     '-metadata','title='+('Синий бархат' if smooth else 'Мел после полуночи'),str(path)],check=True)

if __name__=='__main__':
 directory=Path(sys.argv[1] if len(sys.argv)>1 else 'assets')
 directory.mkdir(parents=True,exist_ok=True)
 render(directory/'onbill-midnight-chalk.mp3',False)
 render(directory/'onbill-blue-velvet.mp3',True)
