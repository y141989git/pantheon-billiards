"""Check the long-form OnBill playlist, gapless seams, and applause asset."""
import argparse
import json
import re
import subprocess
from pathlib import Path
import numpy as np

MUSIC = [
    ('billiards-beach-lofi.mp3', 216.0, 80),
    ('after-the-break-lofi.mp3', 72 * 4 * 60 / 76, 76),
    ('billiards-tournament-lofi.mp3', 72 * 4 * 60 / 86, 86),
]


def read(*cmd):
    return subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)


def spectral_sections(y, rate, bpm):
    """Fingerprint pitched material in the statement, bridge, break, return."""
    mono=y.mean(axis=1)
    bars_per_section=[4,8,8,8,8,4,8,8,8,8]
    pitch=np.arange(128)[28:93]
    hz=440*np.power(2.0,(pitch-69)/12)
    masks=np.clip(np.round(hz*8192/rate).astype(int),3,4000)
    window=np.hanning(4096)
    features=[];bar=0
    for count in bars_per_section:
        start=round(bar*240/bpm*rate)
        duration=round(count*240/bpm*rate)
        chroma=np.zeros(12)
        for t in range(start,min(len(mono)-4096,start+duration-4096),4096):
            bins=np.abs(np.fft.rfft(window*mono[t:t+4096],n=8192))
            values=np.maximum.reduce([bins[masks-1],bins[masks],bins[masks+1]])
            np.add.at(chroma,pitch%12,np.maximum(0,values-3*np.median(bins))**1.25)
        features.append(chroma/chroma.sum())
        bar+=count
    return np.array(features)


def verify(path,seconds,lo,hi,music,bpm=0):
    assert path.stat().st_size < (940_000 if music else 22_000), path.name
    stream = json.loads(read(
        'ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,bit_rate,sample_rate,channels',
        '-of', 'json', str(path)).stdout)['streams'][0]
    rate=24000 if music else 32000
    assert stream == dict(codec_name='mp3', bit_rate='32000' if music else '56000', sample_rate=str(rate), channels=2), stream
    y = np.frombuffer(read('ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-').stdout,
                      dtype='<f4').reshape(-1, 2)
    assert np.isfinite(y).all() and abs(len(y)/rate-seconds)<.002, (path.name, len(y), seconds)
    report = read('ffmpeg', '-hide_banner', '-i', str(path), '-af', 'loudnorm=print_format=json',
                  '-f', 'null', '-').stderr.decode()
    stats = json.loads(re.search(r'{[^{}]+}', report).group())
    dbtp, loudness, spread = map(float,(stats['input_tp'],stats['input_i'],stats['input_lra']))
    assert lo <= loudness <= hi and dbtp < (-2.8 if music else -7), (path.name, loudness, dbtp)
    if music:
        seam = np.max(np.abs(y[0] - y[-1]))
        normal = np.percentile(np.abs(np.diff(y, axis=0)), 99)
        assert seam < min(.006, normal / 4), (path.name, seam, normal)
        energy=np.sqrt(np.mean(np.lib.stride_tricks.sliding_window_view(y.mean(axis=1),rate)[::rate]**2,axis=1))
        assert np.min(energy)>.004 and np.max(energy)<.27, (path.name,float(np.min(energy)),float(np.max(energy)))
        assert 1<spread<12, (path.name,spread)
        f=spectral_sections(y,rate,bpm)
        bridge_delta=np.linalg.norm(f[3]-f[1])
        break_delta=np.linalg.norm(f[4]-f[1])
        assert max(bridge_delta,break_delta)>.025, (path.name,bridge_delta,break_delta)
    else:
        assert np.max(np.abs(y[:400])) < .001 and np.max(np.abs(y[-800:])) < .001, path.name
    print(path.name, f'{len(y)/rate:.3f}s · {loudness:.2f} LUFS · {dbtp:.2f} dBTP · диапазон {spread:.2f} LU',flush=True)
    return len(y)/rate

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--assets',type=Path,default=Path(__file__).resolve().parents[1]/'assets')
    args=parser.parse_args()
    seconds=sum(verify(args.assets/name,duration,-21,-16,True,bpm) for name,duration,bpm in MUSIC)
    assert seconds>600,seconds
    verify(args.assets/'pocket-applause.mp3',2.76,-24,-21,False)
    print(f'Цикл плейлиста: {seconds:.3f} с')

if __name__=='__main__':
    main()
