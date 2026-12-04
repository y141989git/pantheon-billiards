"""Render five distinct snaps from the bundled public-domain three-snap stem.

The stem is produced by render-pocket-snaps.py; no new source recording is used.
Run from the root with NumPy and FFmpeg/libmp3lame.
"""
from pathlib import Path
import subprocess
import numpy as np

RATE = 32000
CENTERS = (.07919, .25019, .49684)
# source, timing of the click, pitch ratio, room pan, relative gain
VOICES = (
    (0, .039, 1.00, -.42, .79),
    (2, .157, 1.00,  .38, .68),
    (1, .279, 1.00, -.17, .61),
    (0, .438,  .92,  .22, .58),
    (2, .623, 1.08, -.04, .52),
)

def render(source, dest):
    raw = subprocess.check_output(["ffmpeg","-v","error","-i",str(source),"-vn","-ac","1","-ar",str(RATE),"-f","f32le","-"])
    stem = np.frombuffer(raw, dtype="<f4")
    out = np.zeros((round(.79 * RATE), 2))
    bounds = np.arange(round(.134 * RATE))
    for sample, at, speed, pan, gain in VOICES:
        x = bounds * speed + round((CENTERS[sample] - .015 * speed) * RATE)
        voice = np.interp(x, np.arange(len(stem)), stem)
        voice *= np.minimum(1, bounds / 85) * np.minimum(1, (len(bounds) - 1 - bounds) / 850) ** 2
        voice *= gain / np.max(np.abs(voice))
        start = round((at - .015) * RATE)
        out[start:start+len(voice)] += voice[:, None] * np.sqrt((np.array([1-pan,1+pan])/2))[None, :]
    out = (.38 * out / np.max(np.abs(out))).astype("<f4")
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(RATE),"-ac","2","-i","-","-map_metadata","-1","-codec:a","libmp3lame","-b:a","64k",str(dest)],input=out.tobytes(),check=True)

if __name__ == "__main__":
    render(Path("assets/pocket-snaps.mp3"), Path("assets/pocket-snaps-five.mp3"))
