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
- No "ภาพจำลอง 3 มิติ" text anywhere in the clip, cover or metadata: the user asked for it to go.

**English version.** Set `"lang":"en"`, `"voice":9` (British male) and `"speed":1.15`; copy the shots and translate every
`min`, `big.text` and `labels[].text` (see the `-en.json` examples). Chunks are 1–3 words; commas and full stops
inside a chunk make the narrator pause and are not shown. Title, description and tags are in English too.

**Comedy ("troll") version.** The user likes this style: banter script, memes, effects, short real-footage inserts.
Copy `examples/liv-tot-2026-12-19-troll-en.json`. Joke about the miss or the scoreline, never a player's looks, race,
family or injuries. Facts stay facts: gags must be obviously absurd, with no made-up stats. End on a line that sets up line 0.
- Shot extras: `fx: [{k, t (0-1), d (seconds), …}]`. Kinds: `strip` (white meme bar), `emoji`, `rain`, `circle` (red ring +
  arrow, `id`), `shades` (`id`), `zoom`, `fry`, `bw` (rain + sad trombone), `dialog` (error box), `chat`. Each has a sound; `sfx` overrides
  it (vine, sad, horn, error, ping, slide, scratch, boing, crickets, null). `time: [[u, sceneTime]…]` freezes or slows a scene;
  actors take `head` (1.3–1.45) and `spin: [from,to,turns]`. `type:"space"` sends the ball into orbit.
- Real footage: `type:"footage"`, `footage:{src, from, x (0-1 crop), speed, zoom}`; frames at 30 fps in `LIBS/footage/<src>/%04d.jpg`
  (`ffmpeg -ss A -t D -i in.mp4 -vf fps=30,scale=-2:1440 -q:v 3`). About 6 inserts of 0.9–1.8 s, as fan reactions.
  mixkit.co works from here: open the item page, use it **only** if it says "Stock Video Free License" (skip "Restricted License").
  Match footage only when the user supplies a file they may use. Never let a stock clip pass as the real match.

## 4. Build
One-time setup in a scratch folder LIBS:
```bash
npm init -y && npm i three@0.180.0 @fontsource/kanit@5.2.5
pip install numpy soundfile sherpa-onnx==1.12.40   # 2.x cannot read names with the English voice
R=https://github.com/k2-fsa/sherpa-onnx/releases/download
curl -sL $R/tts-models/vits-mms-tha.tar.bz2 | tar xj            # Thai voice
curl -sL $R/tts-models/kokoro-en-v0_19.tar.bz2 | tar xj         # English voice
curl -sL $R/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2 | tar xj   # English caption timing
```
```bash
python3 scripts/voice.py CLIP.json LIBS/vits-mms-tha OUT                       # Thai
python3 scripts/voice.py CLIP.json LIBS/kokoro-en-v0_19 OUT --asr LIBS/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8  # English
node scripts/render.js CLIP.json OUT/timing.json LIBS OUT/st --stills shots
node scripts/render.js CLIP.json OUT/timing.json LIBS OUT --cover "SECONDS|ONE POST|FROM A|COMEBACK!"
bash scripts/build.sh CLIP.json LIBS OUT      # full.mp4, novoice.mp4, check.jpg; about 2.5 min, run in background
```
Cover: SECONDS must fall in the shot that has `cover: <actor id>`. Two or three very short lines, each fills the
width; the last is yellow. Look at every still before the full render: subject in frame, no one blocking, no text on a
face, right score. Look at check.jpg afterwards.

**Voice.** English is Kokoro (Apache 2.0): fine for monetised channels. The Thai guide voice is Meta MMS, licensed CC BY-NC: fine for a preview, not for a monetised channel.
Say so. The user's own voice: one recording per line as `00.wav`, `01.wav`…, then `voice.py … --own DIR`,
and re-render, because captions and cuts follow the voice. Music and effects are synthesised by `mix.py`.

## 5. Deliver
Two MP4s (with guide voice; without voice), cover JPG, title under 70 characters, description, tags, and the
sources used. Studio artifact `d5aa152a-f2ab-420d-998d-790bd199aae5`: upload the files with upload_asset (32 MiB each), then
db_write `clips/<id>` with title, match, date, seconds, at (ISO), video, videoNoVoice, cover (asset ids), lang (ไทย / English), desc, tags,
script, note, sources [{name,url}], posted:false. Orders arrive as a comment on it: write `orders/<id>` {text, status
new|work|ask|done, reply, at} when work starts and ends, then reply in the thread. Tell the user in chat what is reconstructed.
