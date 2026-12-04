"""Generate two original bossa/jazz lo-fi loops and a synthetic applause cue."""
import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR = 32_000
TAU = np.pi * 2


def time(seconds):
    return np.arange(round(seconds * SR)) / SR


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def filtered_noise(rng, n, lo, hi):
    u = rng.normal(size=n)
    return sosfilt(butter(2, (lo, hi), btype='bandpass', fs=SR, output='sos'), u)


def mix_voice(mix, start, sound, gain, pan=0, circular=True):
    ids = round(start * SR) + np.arange(len(sound))
    if circular:
        ids %= len(mix)
    else:
        mask = (ids >= 0) & (ids < len(mix))
        ids, sound = ids[mask], sound[mask]
    np.add.at(mix, ids, (gain * sound[:, None]) * np.sqrt((1 + np.array([-pan, pan])) / 2))


def key(note, hold, kind, rng):
    t = time(hold + .39)
    f = hz(note)
    p = TAU * f * t
    rel = np.maximum(0, t - hold)
    if kind == 'guitar':
        a = (1 - np.exp(-1050 * t)) * np.exp(-5.3*t - 16*rel)
        body = np.sin(p) + .36*np.sin(2.004*p) + .20*np.sin(3.005*p)*np.exp(-5*t)
        rattle = .12*(np.sin(5.97*p)+.56*np.sin(7.01*p))*np.exp(-41*t)
        return a*(body+rattle) + .035*filtered_noise(rng,len(t),650,4400)*np.exp(-78*t)
    if kind == 'vibes':
        a = (1 - np.exp(-650*t)) * np.exp(-3.9*t - 11*rel)
        body = np.sin(p) + .24*np.sin(4*p)*np.exp(-16*t) + .09*np.sin(9.12*p)*np.exp(-32*t)
        return a * body * (.89+.11*np.cos(TAU*4.8*t))
    a = (1 - np.exp(-260*t)) * np.exp(-2.1*t - 15*rel)
    body = np.sin(p + (.23 + 1.2*np.exp(-11*t))*np.sin(2.006*p)) + .15*np.sin(2*p)
    tine = .15*np.sin(6.96*p)*np.exp(-27*t) + .06*np.sin(10.03*p)*np.exp(-44*t)
    return a * (body+tine)


def bass(note, hold, brisk, rng):
    t = time(hold+.12)
    f = hz(note)
    p = TAU*f*t + .13*(1-np.exp(-21*t))
    a = (1-np.exp(-225*t))*np.exp(-(3.5 if brisk else 2.4)*t-37*np.maximum(0,t-hold))
    body = np.sin(p)+.31*np.sin(2*p)+.15*np.exp(-8*t)*np.sin(3*p)
    click = .11*filtered_noise(rng,len(t),430,1600)*np.exp(-32*t)
    return a*(body+click)


def drum(name, rng):
    if name == 'kick':
        t = time(.34)
        phase = TAU*(44*t+34*(1-np.exp(-28*t))/28)
        tap = .09*filtered_noise(rng,len(t),260,2200)*np.exp(-78*t)
        return (np.sin(phase)+tap)*(1-np.exp(-780*t))*np.exp(-15.5*t)
    if name in ('rim','brush'):
        t = time(.22)
        p = TAU*t
        body = (.30*np.sin(184*p)+.24*np.sin(432*p)+.19*np.sin(856*p))*np.exp(-43*t)
        air = filtered_noise(rng,len(t),510 if name=='brush' else 1050, 5300)
        return (body + .79*air*np.exp(-(23 if name=='brush' else 46)*t))*(1-np.exp(-650*t))
    t = time(.16 if name=='shaker' else .095)
    a = (1-np.exp(-(125 if name=='shaker' else 690)*t))*np.exp(-(31 if name=='shaker' else 54)*t)
    return a*filtered_noise(rng,len(t),2500,8300)


# Upper chord voicings, bass notes and a separately composed melody in each bar.
BEACH_CHORDS = [(52,56,59,66),(54,57,61,64),(51,56,59,66),(51,57,61,66),
                (52,56,59,66),(54,57,61,68),(54,59,64,69),(51,57,61,66)]
BEACH_BASS = [(40,47,44,49),(42,49,45,50),(44,51,47,45),(47,42,45,39),
              (40,47,44,40),(42,49,52,54),(47,54,52,45),(47,42,45,39)]
BEACH_LEAD = [
    [(0.51,71,.34),(1.54,76,.32),(2.29,78,.39),(3.04,80,.64)],
    [(0.49,76,.72),(1.77,73,.52),(2.78,76,.38),(3.46,78,.29)],
    [(0,75,.45),(0.76,71,.47),(2.03,68,.66),(3.15,71,.48)],
    [(0.22,73,.61),(1.56,69,.36),(2.76,66,.5)],
    [(0.51,71,.32),(1.54,76,.31),(2.29,78,.36),(3.04,83,.57)],
    [(0.50,80,.55),(1.48,78,.46),(2.25,76,.39),(3.11,73,.53)],
    [(0.25,76,.67),(1.59,78,.54),(2.77,74,.51)],
    [(0.21,73,.52),(1.42,71,.40),(2.48,69,.39),(3.34,66,.45)],
]
TOURNAMENT_CHORDS = [(53,57,60,64),(55,58,62,65),(55,58,62,69),(55,58,61,65),
                     (53,57,60,64),(52,55,59,62),(53,58,62,69),(55,58,61,65)]
TOURNAMENT_BASS = [(38,45,41,43),(43,50,46,48),(46,53,50,52),(45,52,49,37),
                   (38,45,41,39),(36,43,47,45),(46,53,50,48),(45,52,43,37)]
TOURNAMENT_LEAD = [
    [(0,69,.40),(0.61,72,.25),(1.28,74,.39),(2.18,77,.53),(3.51,76,.31)],
    [(0.33,74,.47),(1.25,70,.36),(2.55,67,.53),(3.54,69,.29)],
    [(0,70,.60),(1.11,74,.38),(2.42,77,.62),(3.58,79,.28)],
    [(0,77,.56),(1.53,73,.31),(2.03,70,.50),(3.56,69,.31)],
    [(0,69,.42),(0.62,72,.27),(1.27,74,.37),(2.18,81,.50),(3.51,77,.32)],
    [(0.32,76,.55),(1.16,74,.36),(2.42,71,.43),(3.57,67,.28)],
    [(0,70,.45),(0.57,72,.26),(1.27,74,.44),(2.53,69,.53)],
    [(0.04,70,.61),(1.19,73,.38),(2.53,77,.36),(3.31,73,.38)],
]


def compose(beach):
    bpm = 84 if beach else 94
    beat = 60 / bpm
    rng = np.random.default_rng(108607 if beach else 272504)
    mix = np.zeros((round(32*beat*SR),2))
    chords, notes, lead = ((BEACH_CHORDS, BEACH_BASS, BEACH_LEAD) if beach else
                          (TOURNAMENT_CHORDS, TOURNAMENT_BASS, TOURNAMENT_LEAD))
    for bar, chord in enumerate(chords):
        t = bar*4
        def put(when, s, gain, pan=0):
            mix_voice(mix, (t+when)*beat, s, gain, pan)
        stabs = ([(.02,1.05,.17),(1.77,.44,.106),(2.58,.85,.13)] if beach else
                 [(.025,.68,.175),(1.47,.48,.12),(2.68,.78,.15)])
        for when, hold, gain in stabs:
            for j, n in enumerate(chord):
                put(when+j*(.014 if beach else .004), key(n,hold,'guitar' if beach else 'rhodes',rng),
                    gain*(1-.09*j), [-.46,-.28,-.05,.20][j])
        for j, (when, hold, gain) in enumerate(
            [(0,.64,.27),(1.63,.32,.165),(2.28,.51,.22),(3.60,.23,.13)] if beach else
            [(0,.58,.31),(1.02,.43,.20),(2.03,.49,.25),(3.53,.27,.15)]):
            put(when,bass(notes[bar][j],hold,not beach,rng),gain)
        kicks = [(0,.23),(2.45,.18)] if beach else [(0,.29),(2.02,.22),(2.72,.10)]
        if bar in (3,7):
            kicks.append((3.58,.092))
        for when, gain in kicks:
            put(when,drum('kick',rng),gain)
        for when in [1.035,3.019]:
            put(when,drum('rim' if beach else 'brush',rng),.13 if beach else .157,.16)
        for j,when in enumerate([0,.52,1,1.55,2,2.52,3,3.55]):
            put(when+rng.uniform(-.026,.028),
                drum('shaker' if beach else 'hat',rng),
                [.022,.072,.028,.052][j%4] if beach else [.039,.067,.028,.044][j%4],
                -.29 if beach else -.22)
        if beach and bar in (0,2,4,6):
            put(3.32,drum('rim',rng),.075,-.25)
        for when,n,hold in lead[bar]:
            kind = 'vibes' if beach else ('guitar' if when > 3.2 else 'rhodes')
            sound = key(n,hold,kind,rng)
            put(when,sound,.18 if beach else .158,.34)
            put(when+(.43 if beach else .35),sound,.03,-.39)
    # A circular room tail is mixed into the prior/next bar using wrapping delays.
    mix += .077*np.roll(mix[:,::-1],round(.073*SR),axis=0)
    mix += .037*np.roll(mix,round(.142*SR),axis=0)
    mix += .018*np.roll(mix[:,::-1],round(.219*SR),axis=0)
    hiss = rng.normal(0,.0013,mix.shape)
    mix += .65*hiss+.35*np.roll(hiss,1,axis=0)
    return np.tanh(mix*1.12)


def applause():
    rng = np.random.default_rng(201087)
    duration = 2.76
    mix = np.zeros((round(duration*SR),2))
    for k in range(25):
        start = rng.uniform(.03,.45)
        rate = rng.uniform(3.0,5.3)
        pan = rng.uniform(-.86,.86)
        scale = np.exp(rng.uniform(-1.6,-.05))
        stop = rng.uniform(1.44,2.43)
        clap_pitch = rng.uniform(1.32,3.8)*1000
        while start < stop:
            t = time(rng.uniform(.037,.068))
            n = len(t)
            width = rng.uniform(.004,.012)
            # Uneven double impact from fingers and palm, followed by a short hand cavity.
            pressure = filtered_noise(rng,n,120,min(clap_pitch*1.09,4600))
            edge = filtered_noise(rng,n,clap_pitch*.65, min(clap_pitch*2.7,8900))
            body = .68*pressure*np.exp(-t/width) + .41*edge*np.exp(-t/.0041)
            offset = round(rng.uniform(.0014,.0042)*SR)
            body[offset:] += .51*edge[:-offset]*np.exp(-t[:-offset]/.0038)
            body *= (1-np.exp(-t/.00030))
            crowd = min(1.0,.62+1.6*start) * (1-.28*max(0,start-1.42))
            mix_voice(mix,start,body,crowd*scale*rng.uniform(.48,1.16),pan,False)
            start += 1/rate + rng.uniform(-.055,.052)
    reflections = mix.copy()
    for delta,gain,swap in [(.013,.18,1),(.029,.125,0),(.046,.075,1),(.071,.058,0),(.105,.024,1)]:
        n = round(delta*SR)
        mix[n:] += gain*reflections[:-n, ::-1 if swap else 1]
    return np.tanh(.92*mix)


def ffmpeg(*args):
    return subprocess.run(['ffmpeg','-hide_banner','-nostdin',*map(str,args)],
                          check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)


def measure(path):
    report = ffmpeg('-i',path,'-af','loudnorm=print_format=json','-f','null','-').stderr.decode()
    return json.loads(re.search(r'{[^{}]+}',report).group())


def encode(mix, name, title, integrated, limit, destination):
    with tempfile.TemporaryDirectory() as tmp:
        raw = Path(tmp)/'track.f32'
        test = Path(tmp)/'test.wav'
        def write(samples):
            raw.write_bytes(np.asarray(samples,dtype='<f4').tobytes())
        input_args = ('-f','f32le','-ar',SR,'-ac',2,'-i',raw)
        write(mix)
        ffmpeg('-y',*input_args,'-c:a','pcm_f32le',test)
        peak = np.max(np.abs(mix))
        lufs = float(measure(test)['input_i'])
        gain = 10 ** ((integrated - lufs) / 20)
        limiter = 10 ** ((limit - .26) / 20)
        if gain*peak > limiter:
            # Transparent under the musical baseline; soften only the very loudest peaks.
            mix = limiter * np.tanh(mix*gain/limiter)
        else:
            mix = mix*gain
        write(mix)
        output = destination/name
        ffmpeg('-y',*input_args,'-c:a','libmp3lame','-b:a','56k','-write_xing',1,
               '-metadata',f'title={title}','-metadata','artist=OnBill',output)
        stats = measure(output)
        print(f'{name}: {len(mix)/SR:.3f}s · {output.stat().st_size/1024:.1f} KiB · {stats["input_i"]} LUFS · {stats["input_tp"]} dBTP')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,default=Path(__file__).resolve().parents[1]/'assets')
    dest = parser.parse_args().out
    dest.mkdir(parents=True,exist_ok=True)
    encode(compose(True),'billiards-beach-lofi.mp3','Бильярд на пляже',-17.5,-2.8,dest)
    encode(compose(False),'billiards-tournament-lofi.mp3','Бильярд на соревнованиях',-17.5,-2.8,dest)
    encode(applause(),'pocket-applause.mp3','Аплодисменты',-22.0,-7.0,dest)


if __name__ == '__main__':
    main()
