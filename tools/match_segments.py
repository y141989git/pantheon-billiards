"""Group coherent overhead ball motion and align it with audio peak candidates."""
import argparse
import json
from pathlib import Path

import numpy as np


def runs(mask):
    cuts = np.diff(np.r_[False, mask, False].astype(np.int8))
    return list(zip(np.flatnonzero(cuts == 1), np.flatnonzero(cuts == -1), strict=True))


def movement(balls, overhead):
    result = np.zeros(balls.shape[:2], dtype=bool)
    pts = balls[:, :, :2]
    for lo in range(2, len(pts) - 2, 600):
        hi = min(lo + 600, len(pts) - 2)
        center = pts[lo:hi, :, None, :]
        earlier = center - pts[lo - 2:hi - 2, None, :, :]
        later = pts[lo + 2:hi + 2, None, :, :] - center
        nearest = []
        magnitudes = []
        for offset in [earlier, later]:
            d2 = np.nan_to_num(np.sum(offset**2, axis=-1), nan=np.inf)
            ids = np.argmin(d2, axis=-1)[:, :, None]
            magnitudes.append(np.take_along_axis(d2, ids, axis=2)[:, :, 0])
            nearest.append(np.take_along_axis(offset, ids[:, :, :, None], axis=2)[:, :, 0])
        d0, d1 = magnitudes
        flags = (d0 > .85**2) & (d1 > .85**2) & (d0 < 26**2) & (d1 < 26**2)
        flags &= np.sum(nearest[0] * nearest[1], axis=-1) > .60 * np.sqrt(np.minimum(d0, 26**2) * np.minimum(d1, 26**2))
        flags &= np.all([overhead[lo + j:hi + j] for j in range(-2, 3)], axis=0)[:, None]
        result[lo:hi] = flags
    return result


def summarize(index, audio):
    times, balls, overhead = (index[k] for k in ('times', 'balls', 'overhead'))
    moved = movement(balls, overhead)
    mask = np.convolve(np.any(moved, axis=1), np.ones(5, dtype=int), mode='same') >= 3
    for lo, hi in runs(~mask):
        if 0 < lo and hi < len(times) and times[hi] - times[lo] <= .60 and np.all(overhead[lo:hi]):
            mask[lo:hi] = True
    audio_times = np.array([e['time_s'] for e in audio])
    motion = []
    for lo, hi in runs(mask):
        if hi - lo < 9:
            continue
        start, end = float(times[lo]), float(times[hi - 1])
        first, last = np.searchsorted(audio_times, [start - .18, end + .20])
        motion.append({'start_s': start, 'end_s': end, 'first_frame': int(lo), 'last_frame': int(hi - 1),
                       'max_balls_moving': int(np.sum(moved[lo:hi], axis=1).max()),
                       'left_edge_visible': bool(lo >= 14 and np.all(overhead[lo - 14:lo])),
                       'right_edge_visible': bool(np.all(overhead[hi:min(hi + 12, len(times))])),
                       'audio_candidate_indices': list(range(first, last))})
    cuts = times[np.flatnonzero(index['frame_change'] >= 13.)].tolist()
    views = [[float(times[lo]), float(times[hi - 1])] for lo, hi in runs(overhead) if hi - lo >= 15]
    return {'frames': len(times), 'overhead_frames': int(np.count_nonzero(overhead)),
            'overhead_intervals_s': views, 'cut_candidates_s': cuts, 'motion_candidates': motion}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video_index', type=Path)
    parser.add_argument('audio_events', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    audio = json.loads(args.audio_events.read_text())['unclassified']
    with np.load(args.video_index) as index:
        result = summarize(index, audio)
    args.output.write_text(json.dumps(result, indent=2) + '\n')


if __name__ == '__main__':
    main()
