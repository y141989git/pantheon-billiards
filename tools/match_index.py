"""Index an AV recording of the Volodin–Mironova match for manual review."""
import argparse
import json
import subprocess
from tempfile import TemporaryDirectory
from pathlib import Path

import numpy as np


WIDTH, HEIGHT = 480, 270
SAMPLE_RATE = 16000
# Fixed overhead view, in the downscaled 480x270 coordinate system.
CLOTH_X = np.tile([90, 110, 170, 235, 275, 335, 385], 4) // 2
CLOTH_Y = np.repeat([65, 102, 154, 204], 7) // 2
OUTSIDE_X = np.tile([70, 100, 195, 255, 335, 410], 2) // 2
OUTSIDE_Y = np.repeat([34, 223], 6) // 2


def packet_times(video, ffprobe):
    result = subprocess.run(
        [ffprobe, '-v', 'error', '-select_streams', 'v:0', '-show_entries',
         'packet=pts_time', '-of', 'csv=p=0', str(video)],
        capture_output=True, text=True, check=True,
    )
    times = np.array([float(line.split(',')[0]) for line in result.stdout.splitlines() if line])
    if not len(times) or np.any(np.diff(times) <= 0):
        raise ValueError('Expected one monotonically ordered timestamp per video frame')
    return times


def balls_in_frame(y, v):
    cloth = v[CLOTH_Y, CLOTH_X]
    outside = v[OUTSIDE_Y, OUTSIDE_X]
    if np.count_nonzero(cloth < 106) < 24 or np.count_nonzero(outside > 108) < 10:
        return None

    # The five-pixel cross rejects cue shafts, table markings and isolated noise.
    bright = y[48:223, 72:410] > 150
    core = bright[1:-1, 1:-1] & bright[:-2, 1:-1] & bright[2:, 1:-1]
    core &= bright[1:-1, :-2] & bright[1:-1, 2:]
    yy, xx = np.nonzero(core)
    xx += 73
    yy += 49
    detections = []
    while len(xx) and len(detections) < 24:
        near = (np.abs(xx - xx[0]) <= 4) & (np.abs(yy - yy[0]) <= 5)
        x, y0 = int(round(xx[near].mean())), int(round(yy[near].mean()))
        xx, yy = xx[~near], yy[~near]
        patch = y[y0 - 5:y0 + 6, x - 5:x + 6]
        py, px = np.nonzero(patch > 150)
        if not 12 <= len(px) <= 50 or not .60 <= (1 + np.ptp(px)) / (1 + np.ptp(py)) <= 1.65:
            continue
        bx, by = x + px.mean() - 5, y0 + py.mean() - 5
        if any((bx - a)**2 + (by - b)**2 < 15 for a, b, _ in detections):
            continue
        detections.append((bx, by, float(v[round(by / 2), round(bx / 2)])))
    return detections


def scan_video(video, output, ffmpeg, ffprobe):
    times = packet_times(video, ffprobe)
    balls = np.full((len(times), 24, 3), np.nan, dtype=np.float32)
    overhead = np.zeros(len(times), dtype=bool)
    frame_change = np.zeros(len(times), dtype=np.float32)
    previous = None
    pixels = WIDTH * HEIGHT
    frame_bytes = pixels * 3 // 2
    cmd = [ffmpeg, '-nostdin', '-v', 'error', '-i', str(video), '-map', '0:v:0',
           '-vf', f'scale={WIDTH}:{HEIGHT}:flags=area', '-pix_fmt', 'yuv420p',
           '-fps_mode', 'passthrough', '-an', '-f', 'rawvideo', '-']
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as process:
        for n, timestamp in enumerate(times):
            data = process.stdout.read(frame_bytes)
            if len(data) != frame_bytes:
                raise ValueError(f'Video ended at frame {n} of {len(times)}')
            raw = np.frombuffer(data, np.uint8)
            y = raw[:pixels].reshape(HEIGHT, WIDTH)
            v = raw[pixels * 5 // 4:].reshape(HEIGHT // 2, WIDTH // 2)
            thumbnail = y[::8, ::8].astype(np.int16)
            if previous is not None:
                frame_change[n] = np.mean(np.abs(previous - thumbnail))
            previous = thumbnail
            found = balls_in_frame(y, v)
            if found is not None:
                overhead[n] = True
                if found:
                    balls[n, :len(found)] = found
            if n % 9000 == 0:
                print(f'Video {timestamp:.1f}s / {times[-1]:.1f}s', flush=True)
        if process.stdout.read(1) or process.wait():
            raise ValueError('Video decoder output does not match the timestamp index')
    output.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(output, times=times, balls=balls, overhead=overhead, frame_change=frame_change)


def audio_candidates(samples):
    """Find impulsive mix peaks. Event types require verification against video."""
    hop = SAMPLE_RATE // 200
    count = len(samples) // hop
    levels = np.empty(count)
    peak_offset = np.empty(count, dtype=int)
    broadband = np.empty(count)
    block = 12000
    for i in range(0, count, block):
        stop = min(i + block, count)
        signal = np.asarray(samples[i * hop:stop * hop], dtype=np.float64)
        high = np.abs(np.diff(signal, prepend=samples[max(0, i * hop - 1)]))
        windows = high.reshape(-1, hop)
        levels[i:stop] = windows.max(axis=1)
        peak_offset[i:stop] = windows.argmax(axis=1)
        broadband[i:stop] = np.max(np.abs(signal.reshape(-1, hop)), axis=1)

    offsets = np.arange(0, count, 200)
    floor = np.array([np.quantile(levels[max(0, i - 400):i + 600], .85) for i in offsets])
    ratio = levels / np.maximum(np.interp(np.arange(count), offsets, floor), .0015)
    local = np.ones(count, dtype=bool)
    for lag in range(1, 7):
        local[lag:] &= levels[lag:] > levels[:-lag]
        local[:-lag] &= levels[:-lag] >= levels[lag:]
    result = []
    for i in np.flatnonzero(local & (ratio >= 4.0) & (levels >= .006)):
        result.append({'time_s': round((i * hop + peak_offset[i]) / SAMPLE_RATE, 5),
                       'peak_dbfs': round(float(20 * np.log10(broadband[i])), 2),
                       'attack_ratio': round(float(ratio[i]), 2)})
    return result


def local_audio_candidates(samples, windows):
    result = []
    for row in windows:
        lo, hi = [int(t * SAMPLE_RATE) for t in row['window_s']]
        padding = int(.6 * SAMPLE_RATE)
        region_start = max(0, lo - padding)
        region = samples[region_start:min(len(samples), hi + padding)]
        diff = np.abs(np.diff(region))
        first, last = lo - region_start, hi - region_start
        maximum = first + int(np.argmax(diff[first:last]))
        background = np.r_[diff[:first], diff[last:]]
        texture = np.quantile(background, .995)
        attack = float(diff[maximum] / max(texture, 1e-8))
        pulse = region[maximum:maximum + int(.020 * SAMPLE_RATE)]
        spectrum = np.abs(np.fft.rfft(pulse * np.hanning(len(pulse))))**2
        hz = np.fft.rfftfreq(len(pulse), 1 / SAMPLE_RATE)
        centroid = float(np.dot(hz, spectrum) / max(spectrum.sum(), 1e-12))
        result.append({**row, 'candidate_time_s': round((region_start + maximum) / SAMPLE_RATE, 5),
                       'attack_over_background': round(attack, 2),
                       'mixed_signal_peak_dbfs': round(float(20 * np.log10(max(np.max(np.abs(pulse)), 1e-8))), 2),
                       'mixed_signal_centroid_hz': round(centroid, 1)})
    return result


def scan_audio(video, output, ffmpeg, windows=()):
    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as directory:
        raw = Path(directory) / 'audio.f32'
        subprocess.run([ffmpeg, '-nostdin', '-v', 'error', '-i', str(video), '-map', '0:a:0',
                        '-af', f'aresample={SAMPLE_RATE}:async=1:first_pts=0', '-ac', '1',
                        '-f', 'f32le', '-y', str(raw)], check=True)
        samples = np.memmap(raw, dtype='<f4', mode='r')
        result = audio_candidates(samples)
        detail = local_audio_candidates(samples, windows)
        duration = len(samples) / SAMPLE_RATE
        del samples
        output.write_text(json.dumps({'audio_duration_s': duration, 'sample_rate_hz': SAMPLE_RATE,
                                      'unclassified': result, 'review_windows': detail}, indent=2) + '\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=['video', 'audio'])
    parser.add_argument('video', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--ffmpeg', default='ffmpeg')
    parser.add_argument('--ffprobe', default='ffprobe')
    parser.add_argument('--annotations', type=Path)
    args = parser.parse_args()
    if args.mode == 'video':
        scan_video(args.video, args.output, args.ffmpeg, args.ffprobe)
    else:
        windows = json.loads(args.annotations.read_text()).get('audio_review', []) if args.annotations else []
        scan_audio(args.video, args.output, args.ffmpeg, windows)


if __name__ == '__main__':
    main()
