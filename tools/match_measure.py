"""Measure manually identified balls in stable overhead intervals of the match."""
import argparse
import json
import subprocess
from pathlib import Path

import numpy as np

from match_index import packet_times


FIELD_SIZE = np.array([3.5, 1.75])
NATIVE_CROP = (1420, 756, 250, 167)


def homography(corners, size=FIELD_SIZE):
    """Map pixel coordinates at cushion nose height to table coordinates in meters."""
    matrix = []
    targets = []
    w, h = size
    for (x, y), (u, v) in zip(corners, [(0, 0), (w, 0), (w, h), (0, h)], strict=True):
        matrix.extend(([x, y, 1, 0, 0, 0, -u*x, -u*y],
                       [0, 0, 0, x, y, 1, -v*x, -v*y]))
        targets.extend((u, v))
    return np.append(np.linalg.solve(matrix, targets), 1).reshape(3, 3)


def project(pixel, transform):
    values = np.c_[pixel, np.ones(len(pixel))] @ transform.T
    return values[:, :2] / values[:, 2:]


def ball_center(frame, prediction, gate, allow_blur=False):
    """Choose the nearest plausible bright, compact component in a native frame."""
    x0, y0 = np.rint(prediction).astype(int)
    extent = 31 if allow_blur else 16
    x1, y1 = max(0, x0 - gate - extent), max(0, y0 - gate - extent)
    x2, y2 = min(frame.shape[1], x0 + gate + extent + 1), min(frame.shape[0], y0 + gate + extent + 1)
    patch = frame[y1:y2, x1:x2]
    mask = patch > 167
    # Cross erosion excludes the narrow, bright cue shaft.
    core = np.zeros_like(mask)
    core[1:-1, 1:-1] = (mask[1:-1, 1:-1] & mask[:-2, 1:-1] & mask[2:, 1:-1]
                        & mask[1:-1, :-2] & mask[1:-1, 2:])
    remaining = set(zip(*np.nonzero(core)))
    candidates = []
    while remaining:
        seed = remaining.pop()
        component = [seed]
        for y, x in component:
            for neighbor in [(y-1, x), (y+1, x), (y, x-1), (y, x+1)]:
                if neighbor in remaining:
                    remaining.remove(neighbor)
                    component.append(neighbor)
        ay, ax = np.array(component).T
        if not 115 <= len(ax) <= (1200 if allow_blur else 645):
            continue
        diameter = np.array([np.ptp(ax) + 1, np.ptp(ay) + 1])
        if np.any(diameter < 12) or np.any(diameter > (63 if allow_blur else 32)):
            continue
        if min(diameter) / max(diameter) < (.25 if allow_blur else .60):
            continue
        if len(ax) / np.prod(diameter) < .57:
            continue
        point = np.array([ax.mean() + x1, ay.mean() + y1])
        distance = np.linalg.norm(point - prediction)
        if distance <= gate:
            candidates.append((distance, point))
    return min(candidates, key=lambda c: c[0])[1] if candidates else None


def read_tracks(video, times, clip, ffmpeg):
    lo = np.searchsorted(times, clip['start_s'] - .00001)
    hi = np.searchsorted(times, clip['end_s'] + .00001)
    times = times[lo:hi]
    if not len(times):
        raise ValueError(f"Empty interval for {clip['id']}")
    width, height, x, y = NATIVE_CROP
    offset = np.array([x, y])
    size = width * height
    positions = {key: [] for key in clip['balls']}
    start = {key: np.array(spec['seed_px']) - offset for key, spec in clip['balls'].items()}
    last = {key: None for key in clip['balls']}
    increments = {key: np.zeros(2) for key in clip['balls']}
    cmd = [ffmpeg, '-nostdin', '-v', 'error', '-ss', f'{times[0]:.3f}', '-i', str(video),
           '-map', '0:v:0', '-an', '-vf', f'crop={width}:{height}:{x}:{y},format=gray',
           '-fps_mode', 'passthrough', '-frames:v', str(len(times)), '-f', 'rawvideo', '-']
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as process:
        for t in times:
            data = process.stdout.read(size)
            if len(data) != size:
                raise ValueError(f"Video ended unexpectedly at {t}")
            frame = np.frombuffer(data, np.uint8).reshape(height, width)
            for key, spec in clip['balls'].items():
                if not spec.get('start_s', times[0]) - .00001 <= t <= spec.get('end_s', times[-1]) + .00001:
                    continue
                frame_seed = spec.get('reseed_px', {}).get(f'{t:.3f}')
                if frame_seed:
                    start[key] = np.array(frame_seed) - offset
                    last[key] = None
                    increments[key] = np.zeros(2)
                state = last[key]
                if state is None:
                    prediction = start[key]
                else:
                    prediction = state[1] + (t - state[0]) * increments[key]
                    # Glancing contacts and cushions can reverse the previous prediction.
                    prediction = np.clip(prediction, [51, 35], [1380, 710])
                point = ball_center(frame, prediction, spec.get('gate_px', 36), spec.get('allow_blur', False))
                if point is None:
                    continue
                if state is not None:
                    increments[key] = (point - state[1]) / (t - state[0])
                last[key] = (t, point)
                positions[key].append([float(t), *map(float, point + offset)])
        if process.stdout.read(1) or process.wait():
            raise ValueError(f"Unexpected decoder output for {clip['id']}")
    return positions


def velocity_fit(track, window, epoch, order=1, cadence=None):
    """Fit position against time with residuals and random regression error."""
    selected = track[(window[0] <= track[:, 0]) & (track[:, 0] <= window[1])]
    if len(selected) < max(5, order + 2):
        raise ValueError(f'Too few visible frames for fit in {window}')
    capture_times = np.round(selected[:, 0] * cadence) / cadence if cadence else selected[:, 0]
    times = capture_times - epoch
    design = np.polynomial.polynomial.polyvander(times, order)
    coeff, _, _, _ = np.linalg.lstsq(design, selected[:, 1:], rcond=None)
    residual = selected[:, 1:] - design @ coeff
    rms = np.sqrt(np.mean(np.sum(residual**2, axis=1)))
    variance = np.sum(residual**2, axis=0) / (len(selected) - order - 1)
    errors = np.sqrt(np.diag(np.linalg.inv(design.T @ design))[:, None] * variance)
    return {'n': len(selected), 'position_m': coeff[0].tolist(), 'velocity_m_s': coeff[1].tolist(),
            'velocity_se_m_s': errors[1].tolist(), 'residual_rms_m': float(rms),
            'acceleration_m_s2': (2 * coeff[2]).tolist() if order >= 2 else None}


def evaluate_features(positions, clip, transform):
    result = {}
    for key, spec in clip['balls'].items():
        raw = np.array(positions[key]).reshape(-1, 3)
        track = np.c_[raw[:, 0], project(raw[:, 1:], transform)]
        fits = {name: velocity_fit(track, v['window_s'], v['epoch_s'], v.get('order', 1), clip.get('source_cadence_hz'))
                for name, v in spec.get('fits', {}).items()}
        result[key] = {'track': np.round(np.c_[raw, track[:, 1:]], 5).tolist(), 'fits': fits}
    return result


def measure_cue_review(review, transform):
    measurements = []
    for row in review:
        samples = np.array(row['tips'])
        xy = project(samples[:, 1:], transform)
        elapsed = float(np.diff(np.round(samples[:, 0] * 50) / 50)[0])
        distance = float(np.linalg.norm(xy[1] - xy[0]))
        tolerance = 2 * row['pixel_marking_tolerance'] * .0028 + .015 * distance
        measurements.append({**row, 'capture_interval_s': elapsed, 'projected_distance_m': distance,
                             'distance_tolerance_m': tolerance,
                             'interval_mean_projected_speed_m_s': distance / elapsed})
    return measurements


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video', type=Path)
    parser.add_argument('annotations', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--ffmpeg', default='ffmpeg')
    parser.add_argument('--ffprobe', default='ffprobe')
    args = parser.parse_args()
    config = json.loads(args.annotations.read_text())
    corners = config['cushion_corners_px']
    transform = homography(corners, config['table_size_m'])
    times = packet_times(args.video, args.ffprobe)
    result = {'track_columns': ['pts_s', 'x_px', 'y_px', 'x_m', 'y_m'],
              'homography_px_to_m': transform.tolist(),
              'cue_review': measure_cue_review(config.get('cue_review', []), transform), 'clips': {}}
    for clip in config['clips']:
        print(clip['id'], flush=True)
        positions = read_tracks(args.video, times, clip, args.ffmpeg)
        result['clips'][clip['id']] = evaluate_features(positions, clip, transform)
    args.output.write_text(json.dumps(result, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main()
