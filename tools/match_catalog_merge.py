"""Normalize reviewed candidate windows without treating camera cuts as shot starts."""
import collections
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
first, middle, last = [json.loads(Path(name).read_text()) for name in sys.argv[1:4]]
segments = json.loads((root / "docs/match-analysis/segments.json").read_text())
master = segments["motion_candidates"]
status_map = {
    "live": "shot", "live_shot": "shot", "shot": "shot",
    "preparation": "setup", "setup": "setup", "not_shot": "setup",
    "lag": "lag", "unverified_break": "unresolved", "unclear": "unresolved",
    "replay": "replay", "replay_probable": "replay_probable",
    "partial_shot": "partial", "live_tail": "partial",
}
def first_key(row, *names):
    return next((row[k] for k in names if k in row), None)

rows = {}
for region, group in enumerate([first, middle, last], 1):
    for raw in group.get("episodes", group.get("candidates")):
        w = first_key(raw, "webm_window_s", "original_drive_window_s", "drive_motion_bounds_s")
        index, reference = min(enumerate(master), key=lambda pair:
            abs(pair[1]["start_s"]-w[0])+abs(pair[1]["end_s"]-w[1]))
        if index in rows or abs(reference["start_s"]-w[0])>.010 or abs(reference["end_s"]-w[1])>.010:
            raise ValueError(f"Ambiguous candidate {raw!r}")
        rows[index] = {
            "id": index+1, "region": region, "drive_window_s": w,
            "official_review_samples_s": first_key(raw,"rutube_visual_samples_s","official_hls_review_windows_s","official_reviewed_sample_s"),
            "status": status_map[raw["status"]], "review_label": raw["status"],
            "kind": first_key(raw,"style","kind"), "observation": first_key(raw,"observed","observation","observation_ru"),
            "launch_may_be_cut": not reference["left_edge_visible"],
        }
if set(rows)!=set(range(len(master))):
    raise ValueError("Review does not cover the entire indexed list")
items = [rows[i] for i in sorted(rows)]
print(json.dumps({
    "source_url": "https://rutube.ru/video/52788c288d92851f758bcaa1c45937cd/",
    "description": "All previously indexed overhead motion windows were manually reviewed at sampled frames across the full broadcast. Timestamps delimit motion, not the exact cue strike. This is neither an official shot count nor a claim about all non-overhead action.",
    "counts": dict(collections.Counter(x["status"] for x in items)),
    "items": items,
}, ensure_ascii=False, indent=2))
