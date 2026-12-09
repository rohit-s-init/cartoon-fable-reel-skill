# Toolkit reference: characters.js and lib.js

Everything here is a global in the render page, so `scenes.js` can call it directly. All functions return SVG
strings; build a frame by concatenating them back to front (background first).

## Contents
1. Characters (characters.js)
2. Placement and animation (lib.js)
3. Timing helpers
4. Scenery and props
5. Text
6. Sound cues (EVENTS)
7. Adding a new character

## 1. Characters (characters.js)

Each character is drawn in a 300×380 box with its feet at local y≈352, and takes an options object.

| Function | Who | Options (defaults first) |
|---|---|---|
| `mithu(o)` | green parrot, blue sideways cap with `</>` | `eyes` open/happy/shock/half/closed/angry · `look` [x,y] in −1..1 · `beak` closed/open · `wing` down/up (right) · `wingL` down/up · `sweat` · `tears` · `blush` (true) · `tongue` · `pebble` (in the beak) · `dunce` (paper cap "ढ") · `wet` · `cross` (cross-eyed) · `capLift` px (cap rises, straw sticks out) |
| `guruji(o)` | owl, white Gandhi topi, round glasses, cane | `eyes` · `look` · `brows` stern/raised/soft · `beak` · `cane` (true) · `steam` (angry) · `sweat` |
| `chiu(o)` | sparrow, pink bow, purple headphones | `eyes` · `look` · `beak` · `wing` down/up · `bulb` (idea bulb) · `smirk` |

Eye modes: `open` (normal), `happy` (^ ^), `shock` (big whites, tiny pupils), `half` (tired/unimpressed lid),
`closed` (sad or blink), `angry` (slanted lids).

Scenery helpers also in characters.js: `sunburst(w,h,cx,cy,c1,c2,rays=22)`, `ground(w,h,top)`, `title(x,y,txt,size)`,
`chip(x,y,txt,size)`, `place(svg,x,y,s)`.

## 2. Placement and animation (lib.js)

Constants: `WD=1080`, `HT=1920`, `G=1300` (ground line), `OL` (outline colour).

- `put(svg, cx, feetY, scale, {t, rot, bob, ph})`: places a character with its feet centre at (cx, feetY).
  `t` drives a gentle breathing bob (`bob: 0` turns it off, for flying); `rot` rotates around the feet in degrees.
- `popG(t, t0, cx, cy, svg, d=0.32)`: hidden before t0, then pops in with an overshoot around (cx, cy).
- `blinkAt(t, phase)`: true for 0.12 s every 3.3 s → `eyes: blinkAt(t) ? 'closed' : 'open'`.
- `flapOn(t, hz=12)`: alternating true/false for wing flaps.
- Easing: `prog(t,a,b)` (0..1 clamp), `lerp`, `easeIn`, `easeOut`, `easeInOut`, `easeOutBack`, `popK`.
- `hexLerp(c1, c2, k)`: colour blend (for a sky that turns from morning to evening).
- `rnd(i)`: deterministic pseudo-random 0..1. Never use Math.random: every frame must be reproducible.
- `dev(n)`: number in Devanagari digits (१२३).

Head-first into a pot (the example's s3): rotate 180° around the top of the head
(`translate(X Y) rotate(180) scale(s) translate(-150 -90)`) and clip to everything above the pot mouth.

## 3. Timing helpers

- `W(sceneId, word, nth=0)`: start time of a narration word in that scene. It matches an exact word first (punctuation
  ignored), then any word containing the text. Throws if missing, so typos surface at preview time.
- `SC`: `[{id, t0, t1}]` scene spans; `t0` = 0.12 s before the first word, `t1` = the next scene's `t0`.
- `WORDS`, `SCENES`, `END`: raw alignment data (from data.js, written by render.js).
- Each scene function receives `(t, sc)`, where `sc.t0`/`sc.t1` are its own span.

## 4. Scenery and props

| Function | What |
|---|---|
| `sky(top, bottom)` | vertical gradient sky |
| `sun(cx, cy, r, t, angry=false, evening=false)` | rotating rays; an angry face for heat jokes |
| `cloud(cx, cy, s, fill)`, `lightClouds(t)`, `darkClouds(t)` | outlined cartoon clouds |
| `heat(t)` | rising heat-wave squiggles |
| `houses()`, `house(x, s, wall, roof)` | village huts on the horizon (draw before `ground`) |
| `tree(x)` | big neem-style tree, canopy at about G−560 |
| `pot(cx, base, s, {heap, overflow, t})`, `mouthOf(base, s)` | clay pot (matka); heap = pebbles over the rim; overflow = water spilling |
| `inset(cx, cy, r, {water, pebbles, t, label})` | magnifier cut-away: water level and pebbles 0..1 |
| `pile(x, y)` | heap of pebbles |
| `omelette(x, y, t)`, `tap(x, y, dt)` | egg frying on the road; dry tap with a "पाणी बंद" sign |
| `fly(x, y, t)` | buzzing fly |
| `bulbBig(x, y, t)` | glowing idea bulb |
| `crowMini(x, y, s, flapUp)`, `thought(dt)` | small crow; thought cloud with a crow dropping pebbles |
| `rain(t, k)`, `lightning(t, [times])`, `puddles(t)` | storm kit (`k` 0..1 fades the rain in) |
| `branch()` | branch from the left edge at y≈1150 for a perched character |

Add new props to the episode's scenes.js first. Move them into lib.js once a second episode needs them.

## 5. Text

- `header(t, t0, ['line 1', 'line 2'], chipText | null, chipT0?)`: the standard title and chip with pop-in. Passing a
  new `chipT0` makes the chip re-pop when its text changes (morning → noon → evening).
- `label(x, y, txt, size, fill)`: outlined free text (counters, "सुर्रर्र...").
- `bubble(x, y, txt, size)`: white rounded speech/sound bubble ("बुर्रप!", "टाटा 👋").
- Fonts: "Nirmala UI" for Devanagari (Windows), plus "Segoe UI Emoji" for colour emoji. On macOS/Linux, swap in "Noto
  Sans Devanagari" / "Noto Color Emoji".

## 6. Sound cues (EVENTS)

`EVENTS()` in scenes.js returns `[{t, type, dur?, gain?, pan?}]`. Types made by mix.py: `whoosh`, `buzz`, `boing`,
`sizzle`, `drip`, `ding`, `bonk`, `plop`, `tada`, `flutter`, `slurp`, `burp`, `trombone`, `thunder`, `rain`, and
`music` (an oom-pah loop in C: tuba, plucked chords, a xylophone-ish melody). Compute cue times with the same
formulas the visuals use (the example's `s5Times()` / `S5P` period), so a plop lands on the frame where the pebble
enters the pot.

## 7. Adding a new character

Write a function in the same style (or in a project-level `characters.js`, which replaces the default file, so copy
the default and add to it):
- 300×380 box, feet at y≈352, body centre ≈ (150, 200).
- Draw back to front: tail, legs (`stickLegs`), far wing, body, belly, near wing, accessories, eyes (`eye(...)`), beak.
- Reuse `eye`, `blush`, `sweat`, `tears`, `stickLegs` so expressions match the cast.
- Accessories make a character recognisable at a glance (cap, topi, bow, headphones); pick one or two.
- Render a sheet with `node scripts/sheet.js <dir>` (after adding the new character to its rows) and show the user
  before animating.
