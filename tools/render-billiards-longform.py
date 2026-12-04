"""Render three original, structured OnBill jazz/lo-fi compositions."""
import argparse
import importlib.util
import json
from pathlib import Path
import tempfile
import numpy as np
from scipy.signal import butter, sosfilt

spec = importlib.util.spec_from_file_location('onbill_synth', Path(__file__).with_name('render-billiards-audio.py'))
synth = importlib.util.module_from_spec(spec)
spec.loader.exec_module(synth)
SR = synth.SR
TAU = np.pi * 2

# (bass note, independent four-note upper voicing). Original arrangement and
# pitch motifs; no audio samples, MIDI files, or downloaded material.
CHORD = {
 'Emaj9':(40,(56,59,63,66)), 'F#m9':(42,(57,61,64,68)), 'C#m9':(37,(52,56,59,63)),
 'B13':(35,(57,61,63,68)), 'Amaj9':(45,(56,59,61,64)), 'G#m7':(44,(54,59,63,68)),
 'G7#11':(43,(53,59,61,64)), 'F#13':(42,(52,58,61,63)), 'Am9':(45,(55,59,60,64)),
 'Dm9':(38,(53,57,60,64)), 'G13':(43,(53,57,59,64)), 'Cmaj9':(36,(52,55,59,62)),
 'Fmaj9':(41,(52,55,57,60)), 'E7b9':(40,(50,53,56,59)), 'Bm7b5':(47,(53,57,62,65)),
 'Ebmaj9':(39,(53,55,58,62)), 'Abmaj9':(44,(55,58,60,63)), 'Bb13':(46,(56,60,62,67)),
 'Gm9':(43,(53,57,58,62)), 'A7b9':(45,(55,58,61,64)), 'Cm9':(36,(51,55,58,62)),
 'C7#9':(36,(52,55,58,63)), 'D7alt':(38,(54,58,60,63)), 'Fm9':(41,(51,55,56,60)),
 'Bbm9':(46,(56,60,61,65)), 'Bbmaj9':(46,(55,57,60,65)), 'Dbmaj9':(37,(53,56,60,63)),
 'Db13':(37,(53,56,59,63)), 'F#m11':(42,(52,57,59,64)), 'Dmaj9':(38,(54,57,61,64)),
}

# Every key has a distinct harmony form, rhythm section and instrument palette.
SCORES = {
 'beach': {
  'bpm':80,'file':'billiards-beach-lofi.mp3','title':'Бильярд на пляже','seed':70156,
  'a':('Emaj9','F#m9','C#m9','B13','Amaj9','G#m7','F#m9','B13'),
  'b':('Amaj9','Am9','Emaj9','G7#11','F#m9','F#13','Amaj9','B13'),
  'c':('C#m9','Amaj9','F#m11','B13','C#m9','Amaj9','Dmaj9','B13'),
  'chord_voice':'guitar','lead_voice':'vibes','second_voice':'guitar',
  'groove':'bossa',
 },
 'bar': {
  'bpm':76,'file':'after-the-break-lofi.mp3','title':'Бильярд в баре','seed':94532,
  'a':('Am9','Dm9','G13','Cmaj9','Fmaj9','Bm7b5','E7b9','Am9'),
  'b':('Fmaj9','Fm9','Cmaj9','G7#11','Am9','D7alt','Dm9','G13'),
  'c':('Dm9','G13','Cmaj9','Am9','Fmaj9','Dm9','Bm7b5','E7b9'),
  'chord_voice':'rhodes','lead_voice':'flute','second_voice':'vibes',
  'groove':'swing',
 },
 'tournament': {
  'bpm':86,'file':'billiards-tournament-lofi.mp3','title':'Бильярд на соревнованиях','seed':17116,
  'a':('Dm9','Gm9','Bbmaj9','A7b9','Dm9','Cm9','Gm9','A7b9'),
  'b':('Ebmaj9','Abmaj9','Dbmaj9','Bb13','Ebmaj9','Cm9','Fm9','A7b9'),
  'c':('Gm9','Cm9','Fm9','Db13','Gm9','C7#9','Gm9','A7b9'),
  'chord_voice':'rhodes','lead_voice':'guitar','second_voice':'rhodes',
  'groove':'brush',
 },
}

# (section name, harmonic phrases, lead treatment, density); 72 bars.
FORM = [
 ('intro','a',4,'hint',.62), ('verse','a',8,'theme',.85),
 ('answer','a',8,'answer',.93), ('bridge','b',8,'bridge',.91),
 ('break','c',8,'break',.62), ('turn','b',4,'hint',.70),
 ('variation','b',8,'answer',.89), ('return','a',8,'theme-return',.98),
 ('late','c',8,'late',.79), ('outro','a',8,'outro',.68),
]

# The lead moves in interior chord colors and neighboring scale tones; short
# pickups and longer cadences give each theme its own recognizable rhythm.
# Each tuple: beat within measure, chosen chord voice, pitch offset, note length.
MOTIFS = {
 'beach':[
  [(0.48,1,0,.50),(1.54,2,0,.29),(2.18,3,0,.64),(3.34,2,0,.46)],
  [(0.30,1,0,.67),(1.51,0,0,.46),(2.53,1,0,.47),(3.28,1,2,.52)],
  [(0,2,0,.72),(1.05,3,0,.40),(2.56,2,0,.31),(3.22,1,0,.61)],
  [(0.53,1,0,.48),(1.57,2,0,.50),(2.56,0,0,.90)],
 ],
 'bar':[
  [(0,3,-12,.72),(1.33,2,-12,.48),(2.63,1,-12,.84)],
  [(0.62,0,0,.58),(1.70,2,0,.34),(2.17,3,0,.59),(3.59,2,0,.31)],
  [(0.16,1,0,.42),(1.09,0,0,.68),(2.71,2,0,.53),(3.53,1,0,.33)],
  [(0.65,2,0,.86),(2.13,1,0,.46),(2.85,0,0,.96)],
 ],
 'tournament':[
  [(0,0,0,.29),(0.62,2,0,.48),(1.67,3,0,.34),(2.58,2,0,.57),(3.66,1,0,.23)],
  [(0.35,1,0,.66),(1.39,3,0,.36),(2.14,2,0,.58),(3.28,3,0,.34)],
  [(0,3,0,.36),(0.56,1,0,.38),(1.65,0,0,.52),(2.30,2,0,.83)],
  [(0.05,2,0,.53),(1.01,1,0,.40),(1.99,0,0,.48),(2.73,2,0,.71)],
 ],
}
BRIDGE = [
 [(0.06,2,0,1.02),(1.58,3,0,.45),(2.56,2,0,.72)],
 [(0.63,1,0,.40),(1.32,2,0,.95),(3.19,3,0,.31)],
 [(0.17,2,0,.46),(1.08,0,0,.59),(2.17,1,0,1.13)],
 [(0.39,2,0,.81),(2.09,1,0,.53),(3.05,0,0,.65)],
]

def voice(note,hold,instrument,rng):
    if instrument!='flute':
        return synth.key(note,hold,instrument,rng)
    t=synth.time(hold+.32)
    f=synth.hz(note)
    p=TAU*f*t+(.17*(1-np.exp(-6*t)))*np.sin(TAU*4.7*t)
    env=(1-np.exp(-48*t))*np.exp(-.95*t-14*np.maximum(0,t-hold))
    air=.085*synth.filtered_noise(rng,len(t),640,3300)
    return env*(.85*np.sin(p)+.21*np.sin(2*p)+.075*np.sin(3*p)+air)

def put(mix,start,sound,gain,pan=0,circular=True):
    # Fast contiguous accumulation, with a circular room seam if needed.
    i=round(start*SR); n=len(mix)
    sound=(gain*sound[:,None])*np.sqrt((1+np.array([-pan,pan]))/2)
    if circular:
        i%=n
        end=min(len(sound),n-i)
        mix[i:i+end]+=sound[:end]
        if end<len(sound):mix[:len(sound)-end]+=sound[end:]
    else:
        start=max(0,i);stop=min(n,i+len(sound))
        if start<stop:mix[start:stop]+=sound[start-i:stop-i]

def build(style,cfg):
    beat=60/cfg['bpm'];rng=np.random.default_rng(cfg['seed'])
    n=round(SR*beat*4*sum(n for _,_,n,_,_ in FORM))
    mix=np.zeros((n,2),dtype=np.float32)
    bars=0
    cues=[]
    bass_cache={}
    drum_cache={name:[synth.drum(name,rng) for _ in range(7)] for name in ['kick','rim','brush','shaker','hat']}
    groove=cfg['groove']
    for section,label,count,lead_type,volume in FORM:
        cues.append(dict(name=section,seconds=round(bars*4*beat,3)))
        progression=cfg[label]
        for local in range(count):
            bar=bars+local
            root,chord=CHORD[progression[local%len(progression)]]
            next_root=CHORD[progression[(local+1)%len(progression)]][0]
            soft=section in ('break','intro','outro','turn')
            section_gain=volume*(1+.045*np.sin(TAU*(bar%8)/8))
            if section=='outro' and local>=4:section_gain*=1-(local-3)*.10
            if section=='intro' and local<2:section_gain*=.85+.08*local
            def emit(when,sound,gain,pan=0):
                put(mix,(4*bar+when)*beat,sound,gain*section_gain,pan)
            def hit(when,name,gain,pan=0):
                emit(when,drum_cache[name][int(rng.integers(0,7))],gain,pan)
            stabs= ([(.03,.86,.51),(1.77,.33,.32),(2.54,.56,.45)] if groove=='bossa' else
                    [(.13,.74,.57),(1.62,.50,.30),(2.65,.91,.42)] if groove=='swing' else
                    [(.02,.55,.49),(1.31,.32,.33),(2.35,.53,.44),(3.49,.22,.29)])
            if soft:
                stabs=[(stabs[0][0],1.22,stabs[0][2]*.94),(2.36,.74,.33)]
            if local%4==3:
                stabs=stabs[:-1]+[(3.03,.39,.39)]
            instrument=cfg['chord_voice'] if section not in ('break','late') else cfg['second_voice']
            for when,hold,level in stabs:
                for j,note in enumerate(chord):
                    play=note+12 if (section=='variation' and j==0 and local%2==0) else note
                    emit(when+j*(.012 if instrument=='guitar' else .006),
                         voice(play,hold,instrument,rng),.228*level*(1-.12*j),
                         [-.42,-.24,.04,.22][j])
            # Bass threads through rather than doubling every key attack.
            approach=next_root+(1 if root<next_root else -1)
            if groove=='bossa':
                low=[(0,root,.58,.25),(1.65,root+7,.31,.152),(2.46,root+12,.51,.19),(3.66,approach,.18,.108)]
            elif groove=='swing':
                low=[(.04,root,.63,.235),(1.15,root+7,.49,.162),(2.16,chord[1]-12,.48,.175),(3.28,approach,.38,.123)]
            else:
                low=[(.01,root,.51,.275),(1.02,root+7,.43,.162),(2.31,chord[-1]-12,.34,.166),(3.16,approach,.43,.127)]
            if soft:low=[(0,root,.77,.23),(2.39,root+7,.60,.145)]
            for when,note,dur,level in low:
                x=(note,dur)
                if x not in bass_cache:bass_cache[x]=synth.bass(note,dur,groove=='brush',rng)
                emit(when,bass_cache[x],level,-.04)
            if not (section=='intro' and local==0 or section=='outro' and local>=6):
                hits=[(0,.15),(2.35,.126)] if groove=='bossa' else [(0,.18),(2.05,.107)] if groove=='swing' else [(0,.19),(1.73,.087),(2.66,.142)]
                if soft:hits=hits[:1]
                for when,level in hits:hit(when,'kick',level)
                for i,when in enumerate([1.025,3.012]):
                    hit(when,'rim' if groove=='bossa' else 'brush',(.077 if soft else .12)*(1-.13*i),.12)
                if not soft or local%2==0:
                    delay=.65 if groove=='swing' else .53
                    for i,when in enumerate([0,delay,1,1+delay,2,2+delay,3,3+delay]):
                        hit(when+rng.uniform(-.021,.020),'shaker' if groove=='bossa' else 'hat',
                            [.024,.053,.034,.064][i%4],-.27)
                if local%4==3 and not soft:
                    hit(3.49,'rim',.062,.22)
                    hit(3.71,'brush',.055,-.26)
            if lead_type=='bridge':
                line=BRIDGE[local%4]
            else:
                row=local%4
                if lead_type in ('answer','late'):row=(row+2)%4
                line=MOTIFS[style][row]
            if lead_type in ('hint','outro'):
                line=line[::2] if local%2==0 else ()
            if lead_type=='break':
                line=BRIDGE[local%4][:1] if local<4 else BRIDGE[local%4][::2]
            lead=cfg['second_voice'] if lead_type in ('bridge','answer','theme-return') else cfg['lead_voice']
            for i,(when,degree,offset,hold) in enumerate(line):
                pitch=chord[degree]+12+offset
                if lead_type in ('break','late','outro'):pitch-=12
                if lead_type=='theme-return' and i==len(line)-1 and local%4 in (0,2):pitch+=12
                if pitch>86:pitch-=12
                sound=voice(pitch,hold*beat,lead,rng)
                emit(when,sound,.154 if lead!='flute' else .124,.32)
                if i==0 or i==len(line)-1:
                    emit(when+(.47 if groove=='bossa' else .34),sound,.026,-.36)
            # Counter phrases are pocketed in open space, not another loop.
            if section in ('variation','late') and local in (1,3,4,6):
                emit(2.84,voice(chord[(local+1)%4]+12,.27,cfg['lead_voice'],rng),.071,-.41)
        bars+=count
    for delay,level,flip in [(.071,.077,True),(.137,.032,False),(.218,.017,True)]:
        mix+=level*np.roll(mix[:,::-1] if flip else mix,round(delay*SR),axis=0)
    mix+=rng.normal(0,.00060,mix.shape).astype(np.float32)
    # A desk-friendly pass: remove sub rumble and brittle top, then tame peaks.
    mix=sosfilt(butter(2,(48,7950),btype='bandpass',fs=SR,output='sos'),mix,axis=0).astype(np.float32)
    mix=np.tanh(1.13*mix)
    # Gentle loop seam: no step or pop across gapless decode; musical material
    # remains audible through both the ending and the first measure.
    edge=round(.018*SR)
    blend=np.sin(np.linspace(0,np.pi/2,edge))[:,None]**2
    mix[:edge]*=blend;mix[-edge:]*=blend[::-1]
    return mix,cues

def encode(mix,name,title,dest):
    with tempfile.TemporaryDirectory() as working:
        src=Path(working)/'audio.f32'
        def write(raw): raw.astype('<f4',copy=False).tofile(src)
        args=('-f','f32le','-ar',SR,'-ac',2,'-i',src)
        write(mix)
        wav=Path(working)/'levels.wav'
        synth.ffmpeg('-y',*args,'-c:a','pcm_f32le',wav)
        lu=float(synth.measure(wav)['input_i'])
        gain=10**((-18.4-lu)/20)
        mix=mix*gain
        # Apply a soft knee only to transients; retain the musical body's
        # loudness rather than scaling the whole song for an isolated peak.
        knee=.43
        hot=np.abs(mix)>knee
        mix[hot]=np.sign(mix[hot])*(knee+.22*np.tanh((np.abs(mix[hot])-knee)/.22))
        write(mix)
        file=dest/name
        synth.ffmpeg('-y',*args,'-ar',24000,'-c:a','libmp3lame','-b:a','32k','-write_xing',1,
                     '-metadata',f'title={title}','-metadata','artist=OnBill',file)
        measurement=synth.measure(file)
        return {'seconds':round(len(mix)/SR,3),'bytes':file.stat().st_size,
                'lufs':float(measurement['input_i']),'peak_dbtp':float(measurement['input_tp'])}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,default=Path(__file__).resolve().parents[1]/'assets')
    parser.add_argument('--track',choices=list(SCORES)+['all'],default='all')
    args=parser.parse_args();args.out.mkdir(parents=True,exist_ok=True)
    for style,cfg in SCORES.items():
        if args.track not in (style,'all'):continue
        samples,cues=build(style,cfg)
        report=encode(samples,cfg['file'],cfg['title'],args.out)
        print(json.dumps({'file':cfg['file'],**report,'sections':cues},ensure_ascii=False),flush=True)

if __name__=='__main__':
    main()
