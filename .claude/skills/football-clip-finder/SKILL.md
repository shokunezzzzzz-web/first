---
name: football-clip-finder
description: >
  Find the right video for each event in a football match recap (goal, penalty, save, post, red card, celebration)
  and match it to the script. Use this skill whenever the user asks to find, source or match football clips or footage
  ("หาคลิป", "หาฟุตเทจ", "หาคลิปต้นทาง", "หาช็อตให้ตรงบท"), asks for a recap clip of a team or match
  ("ทำคลิปแมนยูนัดล่าสุดให้หน่อย"), or hands over a long match/highlights file and wants the moments cut out of it.
  Covers searching official sources, checking a result is the right match and moment, recording usage rights,
  and cutting supplied files into one shot per event card.
---

# Football clip finder

Output: one **event card** per moment, each with either a cut file or a link to the right official video,
and a rights label. Reply in the user's language (usually Thai).

## 1. Fix the match first

Resolve "latest match" with a web search using today's date. Record competition, date, home/away, score and
the shirt colours worn. Then list events: minute, score after, scorer, assist, how it was scored.
Confirm each event in two sources. Where they differ (often by one minute), keep both values and flag it.

## 2. Search per event, not per match

For each event run these searches in parallel, English first:

- `<home> <score> <away> highlights <date>` for the full official package
- `<scorer> goal <opponent> <month year>` for the single moment
- the club names with `official`, then the league and the broadcaster

Prefer, in order: league or club channel/site, rights-holding broadcaster, reputable news page with an embedded
player. Skip re-uploads, fan mirrors, "full match" streams, gaming footage (EA FC, eFootball) and AI-made scenes.

## 3. Check it is on topic

A result is accepted only if **all** hold. Say which ones you could not check.

1. Same date, or the same season **and** the same score. Clubs meet several times; old meetings rank high.
2. Same men's/women's/youth team.
3. The moment itself is in it (title, description, chapters or the frames), not only an interview or preview.
4. Shirt numbers, colours and scoreboard agree with step 1 when frames are available.

Label it `ตรง` (all checked), `น่าจะตรง` (link looks right, moment not seen) or `ไม่เจอ`. Never present
`น่าจะตรง` as confirmed, and never invent a URL or a timestamp.

## 4. Rights decide what happens next

| Label | Meaning | Action |
|---|---|---|
| `ใช้ได้` | The user's own recording, a licence the user holds, or an open licence that allows editing and the intended use | Download from the source if it offers a download; keep licence and credit |
| `ลิงก์อ้างอิง` | Broadcast, league, club or news video | Give the link and what to look for. Do not download it |
| `ไม่ใช้` | Pirate stream, re-upload, unknown owner | Drop it |

Do not rip or screen-record streams or video sites, bypass logins, geo-blocks or DRM, or alter footage
(mirror, speed, crop, pitch) to get past Content ID. If the user supplies a file, ask once where it came from
if they have not said, record the answer on the card, and carry on.

## 5. Cut files the user supplies

One long file is enough. From the skill folder:

```bash
python3 scripts/find_moments.py scan INPUT.mp4 OUTDIR            # candidates.json + sheet_*.jpg
python3 scripts/find_moments.py cut INPUT.mp4 OUT.mp4 START END  # seconds; exact cut
```

`scan` lists hard cuts and loud peaks (crowd or commentator), and draws contact sheets with times. Look at the
sheets and match shots to cards by scoreboard, shirt number and order of events. Loud peaks are hints only:
near misses and music are loud too. For more detail around one moment, add `--start S --end E --step 0.5`.

Give each goal card up to four shots: build-up, strike, ball in net, celebration. Include 0.5 s either side.
Keep each file under 32 MB, the studio's upload limit. Look at a frame of every cut before calling it `ตรง`.

## 6. Fill gaps

An event with no usable file still gets told: use the tactics board or a 3D insert and lengthen it.
State which cards are footage and which are graphics.

## Report

A short table: card, minute, match label, rights label, file or link. Then the one thing needed from the user,
usually which files to supply.
