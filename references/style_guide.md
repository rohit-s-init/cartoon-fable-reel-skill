# Style and story guide

What makes these reels work, and the decisions behind the pipeline's defaults.

## Contents
1. The look
2. The story formula
3. Language and swear words
4. Timing and pace
5. Sound
6. Decoding a reference reel

## 1. The look

The format comes from a popular Marathi Instagram cartoon reel (a crow learning a Java loop). Keep this frame layout,
because it reads instantly on a phone:

| Zone | y range (1080×1920) | What goes there |
|---|---|---|
| Title | 120–420 | Big yellow title (Nirmala UI 700, ~96 px, dark outline), 1–2 short lines, pops in with a bounce. Under it a black pill **chip** with 1–3 words + an emoji |
| Stage | 420–1300 | The scene: background, props, characters, a magnifier inset or a bubble |
| Ground | 1300–1920 | Cracked brown earth with grass bumps on the horizon. Characters stand with their feet at about G+40. The bottom ~350 px sit under Instagram's caption overlay, so nothing important goes there |

- **Backgrounds alternate** between a sunburst (two shades of one colour, rays from the centre) for "emotional" beats
  (hook, idea, sadness, moral) and a real scene (village, tree with a pot, rain) for story beats. A colour change per
  scene marks the cut, so cuts are hard cuts with a whoosh, never fades.
- **Flat vector, thick dark outlines** (#161616, 5–6 px), bright fills, pink blush, big cartoon eyes. No gradients on
  characters. Sky gradients are fine.
- **Something moves in every frame**: idle bob, blinking, a fly, clouds drifting, sun rays turning, a counter ticking.
  A still frame longer than ~2 s feels dead.
- **Show the joke, don't caption it.** Each narrated gag gets a visual beat on the word: a sign pops up, the cap lifts to
  show straw in the head, a counter jumps, a dunce cap drops. Use `W(scene, word)` to place it.
- **Insets** (a magnifier circle) show what can't be seen: the water level inside the pot, rising and draining.
- Character size: a lead at scale 1.5–1.75 (≈ 450–520 px wide); two characters plus a prop at 1.15–1.35.

## 2. The story formula

The user's direction for this format: **not educational; a small funny fable** in the spirit of the classic
thirsty-crow story, **told by a narrator in the third person**. The characters never speak; the narrator teases them.

Shape (60–80 s, 7–9 scenes):
1. **Hook (≈5 s):** introduce the hero by their flaw ("the dumbest parrot in the world").
2. **Setup:** the situation and the need (heat, thirst, no water).
3. **First failure:** physical comedy (head stuck in the pot).
4. **The silly idea:** often borrowed from a famous fable or proverb.
5. **The effort montage:** time passing, a counter, escalating exhaustion.
6. **The twist:** someone smarter or luckier wins with no effort (the sparrow with a straw).
7. **The low point:** the hero's misery, with one ironic line.
8. **The topper:** a second twist that makes it worse (it starts pouring with rain).
9. **The moral:** one teasing line that repeats the hook's words, so the reel loops.

Good parodies take a story everyone knows (thirsty crow, hare and tortoise, the fox and the grapes, the monkey and
the crocodile, Birbal tales) and break it with one modern or silly detail.

## 3. Language and swear words

- Write the narration in the language the user asks for (so far Marathi), in a colloquial storyteller voice.
- Funny swear words: playful village insults by default (ढ, टोणगा, बावळट, येडं, बिनडोक, च्यायला, आयला, हलकट, डोक्यात भुसा).
  Add stronger words only when the user asks; the thirsty-parrot example has them because the user asked.
- Keep strong words **spoken only**: on-screen titles, chips and the caption stay clean, because Instagram reads them
  when deciding reach. Tell the user this, and that cartoon animals plus strong language may also limit reach.
- No "…" or "—" in the narration: TTS turns them into long pauses. Use commas and full stops.

## 4. Timing and pace

- Roger on `eleven_v4` reads Marathi at about 11 characters/second raw. `vo.py tighten` shortens every pause to 0.3 s
  and speeds up 1.25× (pitch kept), which lands at about 16 characters/second: snappy, still clear. 1,234 characters
  ran 108 s raw → 78 s final.
- Target 60–80 s; about 900–1,100 characters of narration. Longer needs a stronger story.
- A scene starts 0.12 s before its first word (`SC[i].t0`) and runs until the next scene starts.
- The video ends 0.35 s after the last word: no fade, so the loop restarts instantly.

## 5. Sound

- Voice at full level; effects at about 0.32; music bed at about 0.085 (≈14 dB under the voice).
- Music off for the sad and rain scenes, back on for the moral, which makes the low point land.
- A whoosh on every cut, and one effect per visual gag (a plop per pebble, slurp, burp, sad trombone, thunder).
- `mux.py` normalises to −14 LUFS, −1.5 dBTP.

## 6. Decoding a reference reel

When the user shares a reel to copy the format of:
```
yt-dlp -o "reference/reel.%(ext)s" --write-info-json <url>
ffmpeg -i reference/reel.mp4 -vf "fps=1/3,scale=216:384,tile=9x4" -frames:v 1 reference/sheet.png
ffmpeg -i reference/reel.mp4 -af silencedetect=noise=-35dB:d=0.4 -f null -     # speech rhythm = voiceover?
```
On Windows, print the caption with `python -X utf8` (the console code page breaks Devanagari).
Write `DECODE.md` covering: cast, look, beat-by-beat timeline, why it works. Then design **original** characters in the same
genre; never copy the creator's characters.
