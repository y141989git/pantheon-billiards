"""Render three real finger snaps from Cori Samuel's public-domain recording.

Usage: python tools/render-pocket-snaps.py /path/to/Finger_clicks.ogg
Requires ffmpeg, NumPy and SciPy. Audio is decoded, not executed.
"""
from pathlib import Path
import argparse, hashlib, subprocess
import numpy as np
from scipy.signal import butter, sosfiltfilt

SOURCE_SHA1="0b45d038e92bf24f637c70af73088e04222df2e5"
RATE=32000
CUTS=((2.48719,.055,-.36,1.0),(4.95072,.226,.29,.78),(8.72028,.473,-.12,.88))

def render(src,out):
    if hashlib.sha1(Path(src).read_bytes()).hexdigest()!=SOURCE_SHA1:
        raise ValueError("The input is not the verified Wikimedia original.")
    raw=subprocess.check_output(["ffmpeg","-v","error","-i",str(src),"-vn","-ac","1","-ar",str(RATE),"-f","f32le","-"])
    data=np.frombuffer(raw,dtype="<f4")
    stereo=np.zeros((round(.79*RATE),2))
    eq=butter(2,[380,7700],fs=RATE,btype='bandpass',output='sos')
    for peak,at,pan,gain in CUTS:
        segment=data[round((peak-.024)*RATE):round((peak+.137)*RATE)]
        segment=sosfiltfilt(eq,segment)
        segment/=np.max(np.abs(segment))
        segment[:192]*=np.linspace(0,1,192)
        segment[-1120:]*=np.linspace(1,0,1120)**2
        q=round(at*RATE)
        stereo[q:q+len(segment)]+=segment[:,None]*np.sqrt((np.array([1-pan,1+pan])/2))[None,:]*gain
    stereo=(.44*stereo/np.max(np.abs(stereo))).astype("<f4")
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(RATE),"-ac","2","-i","-","-map_metadata","-1","-codec:a","libmp3lame","-b:a","64k",str(out)],input=stereo.tobytes(),check=True)

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("source",type=Path);p.add_argument("--out",type=Path,default=Path("assets/pocket-snaps.mp3"))
    a=p.parse_args();a.out.parent.mkdir(parents=True,exist_ok=True);render(a.source,a.out)
