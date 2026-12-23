#!/usr/bin/env python3
"""Find candidate moments in a football video, or cut one out. Needs ffmpeg only."""
import argparse, json, re, subprocess, sys
from pathlib import Path


def ff(*args):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", "-y", *map(str, args)],
                       capture_output=True, text=True, errors="replace")
    if r.returncode:
        sys.exit("ffmpeg failed:\n" + r.stderr[-1500:])
    return r


def duration(src):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)],
                       capture_output=True, text=True)
    try:
        return float(r.stdout)
    except ValueError:
        sys.exit(f"cannot read {src}: {r.stderr.strip()}")


def has_audio(src):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index",
                        "-of", "csv=p=0", str(src)], capture_output=True, text=True)
    return bool(r.stdout.strip())


def hard_cuts(src, start, end, threshold):
    r = ff("-ss", start, "-t", end - start, "-i", src, "-an", "-vf",
           f"fps=10,scale=320:-2,select='gt(scene,{threshold})',showinfo", "-f", "null", "-")
    cuts = []
    for m in re.finditer(r"pts_time:([\d.]+)", r.stderr):
        t = start + float(m.group(1))
        if not cuts or t - cuts[-1] > 0.6:
            cuts.append(round(t, 2))
    return cuts


def loud_peaks(src, start, end, count, gap):
    r = ff("-ss", start, "-t", end - start, "-i", src, "-vn", "-af",
           "aresample=8000,asetnsamples=8000:p=0,astats=metadata=1:reset=1,"
           "ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-", "-f", "null", "-")
    levels, t = [], 0.0
    for line in r.stdout.splitlines():
        if m := re.search(r"pts_time:([\d.]+)", line):
            t = start + float(m.group(1))
        elif m := re.search(r"RMS_level=(-?[\d.]+)", line):
            levels.append((float(m.group(1)), round(t, 1)))
    peaks = []
    for db, t in sorted(levels, reverse=True):
        if all(abs(t - p["t"]) >= gap for p in peaks):
            peaks.append({"t": t, "db": round(db, 1)})
        if len(peaks) == count:
            break
    return sorted(peaks, key=lambda p: p["t"])


def scan(a):
    total = duration(a.input)
    end = min(a.end or total, total)
    if not 0 <= a.start < end:
        sys.exit("start must be before end")
    out = Path(a.outdir)
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("sheet_*.jpg"):
        old.unlink()
    span = end - a.start
    step = a.step or max(1.0, span / 240)
    ff("-ss", a.start, "-t", span, "-i", a.input, "-an", "-vf",
       f"fps=1/{step}:round=up,scale=240:-2,"
       f"drawtext=text='%{{pts\\:flt\\:{a.start}}}':x=6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.7,"
       "tile=8x5", "-q:v", 4, out / "sheet_%02d.jpg")
    result = {"input": str(a.input), "duration": round(total, 2), "step": round(step, 2),
              "cuts": hard_cuts(a.input, a.start, end, a.threshold),
              "loud": loud_peaks(a.input, a.start, end, a.peaks, a.gap) if has_audio(a.input) else [],
              "sheets": sorted(p.name for p in out.glob("sheet_*.jpg"))}
    (out / "candidates.json").write_text(json.dumps(result, indent=1))
    print(json.dumps(result))


def cut(a):
    total = duration(a.input)
    if not 0 <= a.start < a.end <= total + 0.05:
        sys.exit(f"range must lie inside 0-{total:.2f} s")
    if Path(a.input).resolve() == Path(a.output).resolve():
        sys.exit("output would overwrite the input")
    ff("-ss", a.start, "-i", a.input, "-t", a.end - a.start, "-c:v", "libx264", "-crf", 18, "-preset", "fast",
       "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.output)
    mb = Path(a.output).stat().st_size / 2**20
    print(f"{a.output}: {duration(a.output):.2f} s, {mb:.1f} MB" + ("  OVER 32 MB LIMIT" if mb > 32 else ""))


p = argparse.ArgumentParser(description=__doc__)
sub = p.add_subparsers(required=True)
s = sub.add_parser("scan")
s.add_argument("input"); s.add_argument("outdir")
s.add_argument("--start", type=float, default=0); s.add_argument("--end", type=float)
s.add_argument("--step", type=float, help="seconds between thumbnails")
s.add_argument("--threshold", type=float, default=0.3); s.add_argument("--peaks", type=int, default=12)
s.add_argument("--gap", type=float, default=4, help="minimum seconds between loud peaks")
s.set_defaults(run=scan)
k = sub.add_parser("cut")
k.add_argument("input"); k.add_argument("output"); k.add_argument("start", type=float); k.add_argument("end", type=float)
k.set_defaults(run=cut)
a = p.parse_args()
a.run(a)
