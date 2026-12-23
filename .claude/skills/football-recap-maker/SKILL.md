---
name: football-recap-maker
description: >
  Make a complete, ready-to-post vertical football recap (MP4 1080x1920, cover, title, description, tags) from one
  order such as "ทำคลิปแมนยูนัดล่าสุดให้หน่อย", "แมนซินัดล่าสุด 1 คลิป" or "make a recap of Arsenal v Chelsea".
  Use it whenever the user orders a football clip, recap, highlight-style Short/Reel/TikTok, or asks to re-voice,
  re-cut or fix one made earlier. Works with no footage by rebuilding each moment as a 3D scene with name tags,
  glow outline, fire trail, tactics board, score bug and word-by-word Thai captions.
---

# Football recap maker

The user orders once and waits. Do every step without checking back; stop only if the match itself is ambiguous
and a wrong guess wastes the clip. "Latest" means the men's first team's last finished match unless told otherwise.

## 1. Facts
Search for the result, then for each goal separately. Need: minute, scorer, assist, how it was scored, score after,
the turning point, what the result means. Two sources per event. If minutes differ by one, use the majority.
Leave out what no source states: shirt numbers, pitch side, distances, records. A shirt number goes in `cast.no`
only when confirmed; otherwise the name alone. Use `football-clip-finder` if the user supplies footage.

## 2. Script
9–10 lines, 35–42 s. Open on the most surprising moment, go back to the first event, end on a clause that runs
into the first line so the clip loops. Short spoken Thai. No claim beyond the facts.
Each line is chunks split by `|`, one chunk on screen at a time. `spoken=caption` when they differ
(`สองศูนย์=2-0!`); a trailing `!` makes it a yellow impact word. Spell foreign names as they sound.

## 3. Shots
Copy `examples/mci-hul-2026-12-19.json` and edit it. About 2 shots per line. Rules that matter:
- `at: [line, fraction]` is the start; every other time inside a shot runs 0–1 over that shot.
- Metres. The goal being attacked is at z=0, x from -3.66 to 3.66; the field runs toward +z; y is up.
- `actors[].keys` = `[t,x,z]`; `ball` = `[t,x,y,z,arc]`; `cam` = `[t, x,y,z, lookX,lookY,lookZ, fov]`.
- `acts` = `[name,start,seconds,hold]`: kick, pass, head, slide, diveL, diveR, divehead, fall, joy, arms, despair, appeal.
- `type: "board"` draws the same actors from above; `star:1` gives a portrait, `path:1` a trail.
- Portrait framing is narrow: keep the subject within 2 m of the look line, camera 5–8 m away, nobody between.
- Text sits at y 520 and captions at y 1330 (of 1920), so aim the camera a little above the head (lookY 1.75).
- The board comes before a strike, 1–2 s. A penalty needs none.
- Kits: use the colours worn that day. No club crests, league logos or sponsor names.
- Keep the "ภาพจำลอง 3 มิติ" label: the scenes are reconstructions.

## 4. Build
One-time setup in a scratch folder LIBS:
```bash
npm init -y && npm i three@0.180.0 @fontsource/kanit@5.2.5
pip install sherpa-onnx numpy soundfile
curl -sL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-mms-tha.tar.bz2 | tar xj
```
```bash
python3 scripts/voice.py CLIP.json LIBS/vits-mms-tha OUT          # voice.wav, timing.json
node scripts/render.js CLIP.json OUT/timing.json LIBS OUT/st --stills shots
node scripts/render.js CLIP.json OUT/timing.json LIBS OUT/fr      # about 2 min for 37 s; run in background
python3 scripts/mix.py OUT/fr/events.json OUT/voice.wav OUT       # full.wav, bed.wav
```
Cover: `render.js … --cover "36.4|small line|big line"` writes cover.jpg (shot key `cover` = actor to glow).
Then encode with ffmpeg (30 fps, crf 23, yuv420p, loudnorm I=-14). Look at every still before the full render:
subject in frame, no one blocking, no text on a face, right score. Afterwards check duration, loudness and a contact
sheet of the finished MP4.

**Voice.** The guide voice is Meta MMS Thai, licensed CC BY-NC: fine for a preview, not for a monetised channel.
Say so. The user's own voice: one recording per line as `00.wav`, `01.wav`…, then `voice.py … --own DIR`,
and re-render, because captions and cuts follow the voice. Music and effects are synthesised by `mix.py`.

## 5. Deliver
Two MP4s (with guide voice; without voice), cover JPG, title under 70 characters, description, tags, and the
sources used. Studio artifact `d5aa152a-f2ab-420d-998d-790bd199aae5`: upload the files with upload_asset (32 MiB each), then
db_write `clips/<id>` with title, match, date, seconds, at (ISO), video, videoNoVoice, cover (asset ids), desc, tags,
script, note, sources [{name,url}], posted:false. Orders arrive as a comment on it: write `orders/<id>` {text, status
new|work|ask|done, reply, at} when work starts and ends, then reply in the thread. Say plainly what is reconstructed.
