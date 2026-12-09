# cartoon-fable-reel (Claude skill)

A Claude Code skill for making narrated flat-cartoon story reels (1080×1920, Instagram Reels / YouTube Shorts):
original SVG animal characters animated in code, a narrator voiceover from ElevenLabs (Marathi, Hindi or any
supported language), word-synced gags, synthesized sound effects and music, rendered with headless Edge/Chrome and ffmpeg.

## Install

Copy or clone this folder into your skills directory:

```
git clone <this repo> ~/.claude/skills/cartoon-fable-reel
```

Then ask Claude for a cartoon reel, for example "make a funny Marathi cartoon fable with Mithu the parrot". The skill
walks through characters → story → voiceover → scenes → render, stopping for your approval at each step.

## Requirements
- Node.js 22+ (uses the built-in WebSocket)
- Python 3 with numpy
- ffmpeg and ffprobe
- Microsoft Edge or Google Chrome (or set `BROWSER=/path/to/browser`)
- An ElevenLabs API key in `ELEVENLABS_API_KEY` (or pass `--key-file`)
- yt-dlp (optional, for decoding a reference reel)

## Layout
| Path | What |
|---|---|
| `SKILL.md` | The workflow Claude follows |
| `scripts/characters.js` | The cast rigs (Mithu the parrot, Guruji the owl, Chiu the sparrow) and expressions |
| `scripts/lib.js` | Animation toolkit: placement, timing from the voiceover, scenery and props |
| `scripts/render.js` | Headless-browser renderer (preview stills or full mp4) |
| `scripts/vo.py` | ElevenLabs: credit check, one TTS call, pause tightening, forced alignment |
| `scripts/mix.py`, `scripts/mux.py` | Synthesized SFX + music bed, loudness-normalised mux |
| `scripts/sheet.js` | Character poster and expression sheet |
| `references/` | Style and story guide, toolkit API |
| `assets/new_episode/` | Starter template for a new episode |
| `examples/thirsty-parrot/` | A complete episode (script, scenes, alignment) that renders as is |

## Try the example without spending credits

```
cp -r examples/thirsty-parrot /tmp/tp
node scripts/render.js /tmp/tp preview 5,20,40,52,65,77      # stills -> /tmp/tp/preview/sheet.png
node scripts/render.js /tmp/tp full && python scripts/mix.py /tmp/tp && python scripts/mux.py /tmp/tp /tmp/tp/tp.mp4
```
The example ships its word timings but not the voice audio, so this mix has effects and music only.

Note: the example narration is the adult version of the story and contains strong Marathi swear words (spoken only).
