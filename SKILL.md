---
name: cartoon-fable-reel
description: Makes narrated flat-cartoon story reels (vertical 1080×1920 Instagram Reels / YouTube Shorts) like the popular Marathi crow cartoons, with original animal characters drawn as SVG and animated in code, a narrator voiceover (ElevenLabs, any language incl. Marathi/Hindi), word-synced gags, synthesized sound effects and music, rendered with headless Edge/Chrome and ffmpeg. Use it whenever the user wants a cartoon reel, an animated funny story or fable, a "video like this reel" from an Instagram/YouTube link, new cartoon characters for a reel, a Mithu/parrot/crow style episode, or a funny narrated short in Marathi or Hindi, even if they don't say "skill" or name the tools.
---

# Cartoon fable reels

Make a 60–80 s vertical cartoon reel: a funny fable told by a narrator, with flat SVG characters animated in code.
No image or video generator is involved, so nothing is spent except one voiceover call, and every frame is
reproducible and editable.

```
reference reel (optional) ─► characters ─► story ─► voiceover ─► scenes.js ─► render ─► mix ─► mux
        DECODE.md         ⛔ show       ⛔ show    (1 paid call)   ⛔ preview stills        ⛔ show video
```

Scripts live in `scripts/` (call them by absolute path from the user's project). Read `references/style_guide.md`
before writing a story or designing scenes, and `references/toolkit.md` before writing `scenes.js`. A complete,
working episode is in `examples/thirsty-parrot/`; read its `scenes.js` the first time, because it shows every
technique (walk-ins, head-first dive, flying loop, counters, insets, rain, word-synced pops).

Requirements: Node 22+ (built-in WebSocket), Python 3 with numpy, ffmpeg/ffprobe, Edge or Chrome, and an ElevenLabs
key (env `ELEVENLABS_API_KEY`, or `--key-file`). `yt-dlp` only for decoding a reference reel.

## The checkpoints and why

The user steers this format closely, and each later step is costlier to redo, so stop at each ⛔, show the result,
and wait for their answer:
1. **Characters** before any story: a wrong look would mean redrawing every scene.
2. **Script** before the voiceover: the voiceover is the only paid step, and it is often someone's free quota.
   Regenerating costs again.
3. **Preview stills** before the full render: four minutes of rendering to find a misplaced prop is waste.
4. **Final video** before anything is posted. Never upload or post without being asked.

When you show something, open it on the user's screen and give a short second-by-second description of what happens.

## Workflow

Make a project folder (for example `<workdir>/<episode>/`) and copy `assets/new_episode/` into it as the starting point.

### 1. Decode the reference (if the user sent a reel)
Download it, make a contact sheet, read the caption, and check for a voiceover; the commands are in
`references/style_guide.md` §6. Write `DECODE.md` (cast, look, beat timeline, why it works). Use it for format and
pacing only. The characters and story must be original.

### 2. Characters ⛔
The default cast, in `scripts/characters.js`, is मिठू (parrot, the dim hero), घुबड गुरुजी (owl, the elder) and चिऊ
(sparrow, the clever one). If the user wants others, write new rig functions (toolkit.md §7). Render with
`node <skill>/scripts/sheet.js <project>/characters` (poster + expression sheet), view the PNGs yourself, fix
anything that reads wrong (for example a stripe that looks like a second mouth), then show the user.

### 3. Story ⛔
Follow the formula in style_guide.md §2: narrator only, third person, a small funny fable (often a parody of a
famous one), 7–9 scenes, a hook that names the hero's flaw, a twist, a topper, and a moral that echoes the hook so
it loops. Write it in the user's language. Put swear words in only at the level the user asks for, and keep them out
of on-screen text (§3). Save it as `script.md` with, for each scene, the title, chip, visuals and narration, and
show it in chat too.

Once approved, write `scenes.json`: `[{"id": "s1", "title": "...", "text": "<narration>"}, ...]`. The `text` fields,
joined, are exactly what gets voiced, so proofread them now (no "…" or "—").

### 4. Voiceover (one paid call)
```
python <skill>/scripts/vo.py <project> check                 # free: credits, chars, language support
python <skill>/scripts/vo.py <project> generate --go         # one call, only after the script is approved
python <skill>/scripts/vo.py <project> tighten               # free: pauses to 0.3 s, 1.25× speed
python <skill>/scripts/vo.py <project> align                 # free: word timings, cached
```
Defaults: Roger voice, `eleven_v4`, `--lang mr`. Pass `--lang hi`, `--voice <id>` and so on as needed. The user's
"go ahead" on the approved script is the go for this call; show the character count and credits in the same message.
Make one call: never test lines, never retry in a loop, never regenerate an existing file. To fix pace, re-run
`tighten` with another `--speed` (free), then delete `vo/alignment.json` and run `align` again. Credit "Voiceover:
ElevenLabs" in the caption, because the free tier requires it.

### 5. Scenes
Write `<project>/scenes.js`: one `S.<id> = (t, sc) => svg` per scene, plus `EVENTS()` for sounds. For each scene:
- choose a background (a sunburst for emotional beats, a real place for story beats; style_guide.md §1);
- give every gag in the narration a visual beat timed with `W(sceneId, word)`;
- keep something moving all the time;
- keep characters large (scale 1.3–1.75) and inside the stage zone.

### 6. Preview ⛔
```
node <skill>/scripts/render.js <project> preview 3,10,18,24,31,40,50,58,65,74
```
Pick one or two times per scene, on the gags. Look at `preview/sheet.png` and at full-size crops of the busy
frames. Check for overlaps, things hidden behind others (draw order), text clipping off the edge, and props on the
wrong word. Fix, re-preview, and show the user the sheet if they want to see it.

### 7. Render, mix, mux ⛔
```
node   <skill>/scripts/render.js <project> full            # ~4 min for 78 s at 30 fps; run in the background
python <skill>/scripts/mix.py    <project>                 # effects + music under the voice
python <skill>/scripts/mux.py    <project> <project>/<name>_v1.mp4
```
Check the result: `ffprobe` for length and size, ebur128 for about −14 LUFS, and a contact sheet
(`fps=1/3,scale=180:320,tile=9x3`). Save the version (mp4 + scenes.js + scenes.json) in `versions/v1_<what>/`
before changing anything. Open the video for the user and list what to judge: voice pace, music level, length.

## Changing things later
- Visual tweak: edit scenes.js → preview → full render → mix → mux. Free.
- Voice pace or pauses: `tighten` with new values, delete alignment.json, `align`, then render. Free.
- Music or effects level: change `gain` in EVENTS (or the defaults in mix.py), then run mix + mux only. Free.
- Narration wording: needs a new paid voiceover, so ask first and say what it costs.

## Captions for posting
Suggest a short caption: a tag-a-friend line in the reel's language, a one-line hook, a comment question, plus
"Voiceover: ElevenLabs". Keep it clean even when the narration isn't.
