"""Decode the shipped MP3s and check their loudness and loop boundaries."""
import json
import re
import subprocess
from pathlib import Path
import numpy as np

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
SPECS = [
    ('billiards-beach-lofi.mp3', round(32 * 60 / 84 * 32_000), -19, -17, True),
    ('billiards-tournament-lofi.mp3', round(32 * 60 / 94 * 32_000), -19, -17, True),
    ('pocket-applause.mp3', 88_320, -24, -21, False),
]


def read(*cmd):
    return subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)


for name, frames, lo, hi, loop in SPECS:
    path = ASSETS / name
    assert path.stat().st_size < (170_000 if loop else 22_000), name
    stream = json.loads(read(
        'ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,bit_rate,sample_rate,channels',
        '-of', 'json', str(path)).stdout)['streams'][0]
    assert stream == dict(codec_name='mp3', bit_rate='56000', sample_rate='32000', channels=2), stream
    result = read('ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-')
    y = np.frombuffer(result.stdout, dtype='<f4').reshape(-1, 2)
    assert np.isfinite(y).all() and len(y) == frames, (name, len(y), frames)
    report = read('ffmpeg', '-hide_banner', '-i', str(path), '-af', 'loudnorm=print_format=json',
                  '-f', 'null', '-').stderr.decode()
    stats = json.loads(re.search(r'{[^{}]+}', report).group())
    dbtp, loudness = float(stats['input_tp']), float(stats['input_i'])
    assert lo <= loudness <= hi and dbtp < (-3 if loop else -7), (name, loudness, dbtp)
    if loop:
        cut = np.max(np.abs(y[0] - y[-1]))
        normal = np.percentile(np.abs(np.diff(y, axis=0)), 99)
        assert cut < min(.006, normal / 4), (name, cut, normal)
        assert min(np.sqrt(np.mean(w * w)) for w in np.array_split(y, 64)) > .002, name
    else:
        assert np.max(np.abs(y[:400])) < .001 and np.max(np.abs(y[-800:])) < .001, name
    print(name, f'{frames / 32_000:.3f}s · {loudness:.2f} LUFS · {dbtp:.2f} dBTP')
