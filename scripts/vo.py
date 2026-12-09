"""Voiceover for a cartoon fable reel (ElevenLabs).

  python vo.py <project> check                       free: credits left + narration size
  python vo.py <project> generate --go [opts]        ONE paid TTS call -> vo/vo_full.mp3 (never overwrites)
  python vo.py <project> tighten [--pause 0.3 --speed 1.25]   free: shorten pauses, speed up -> vo/vo_final.wav
  python vo.py <project> align                       free (0 credits): word timings -> vo/alignment.json (cached)

The narration is the "text" of every scene in <project>/scenes.json, joined with spaces.
API key: env ELEVENLABS_API_KEY, or --key-file <path>. The key is read at runtime and never printed.
"""
import argparse, json, os, re, subprocess, sys, urllib.error, urllib.request, uuid

API = "https://api.elevenlabs.io"


def key_of(a):
    k = os.environ.get("ELEVENLABS_API_KEY")
    if not k and a.key_file:
        k = open(a.key_file, encoding="utf-8").read().strip()
    if not k:
        sys.exit("no API key: set ELEVENLABS_API_KEY or pass --key-file")
    return k


def narration(p):
    return " ".join(s["text"].strip() for s in json.load(open(os.path.join(p, "scenes.json"), encoding="utf-8")))


def get(key, path):
    return json.loads(urllib.request.urlopen(urllib.request.Request(API + path, headers={"xi-api-key": key}), timeout=60).read())


def credits(key):
    s = get(key, "/v1/user/subscription")
    return s["character_limit"] - s["character_count"]


def cmd_check(a):
    key, text = key_of(a), narration(a.project)
    print(f"credits left: {credits(key)}   narration: {len(text)} chars")
    langs = {m["model_id"]: [l["language_id"] for l in m.get("languages", [])] for m in get(key, "/v1/models")}
    if a.model in langs:
        print(f"model {a.model} supports '{a.lang}':", a.lang in langs[a.model])
    bad = [c for c in ("…", "—", "...") if c in text]
    if bad:
        print("warning: narration contains", bad, "(these make long pauses; replace with commas)")


def cmd_generate(a):
    key, text = key_of(a), narration(a.project)
    out = os.path.join(a.project, "vo", "vo_full.mp3")
    left = credits(key)
    print(f"credits left: {left}   narration: {len(text)} chars")
    if os.path.exists(out):
        sys.exit(f"already exists, not regenerating: {out}")
    if not a.go:
        sys.exit("dry run. Add --go to spend credits (only after the user approved this exact text).")
    if len(text) > left:
        sys.exit("not enough credits")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    body = json.dumps({"text": text, "model_id": a.model, "language_code": a.lang, "seed": a.seed,
                       "voice_settings": {"stability": a.stability, "similarity_boost": a.similarity}}).encode()
    req = urllib.request.Request(f"{API}/v1/text-to-speech/{a.voice}?output_format=mp3_44100_128", data=body, method="POST",
                                 headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        data = urllib.request.urlopen(req, timeout=300).read()
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code}: {e.read()[:500].decode('utf-8', 'replace')}")
    open(out, "wb").write(data)
    open(out.replace(".mp3", ".txt"), "w", encoding="utf-8").write(text)
    print("saved", out, duration(out), "s")


def duration(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                capture_output=True, text=True).stdout)


def cmd_tighten(a):
    src, out = os.path.join(a.project, "vo", "vo_full.mp3"), os.path.join(a.project, "vo", "vo_final.wav")
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", f"silencedetect=noise=-40dB:d={a.pause}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", log)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", log)]
    dur = duration(src)
    segs, cur = [], 0.0
    for s, e in zip(st, en):
        if s < 0.05:
            cur = e
            continue
        mid = (s + e) / 2
        segs.append((cur, mid - a.pause / 2))
        cur = mid + a.pause / 2
    segs.append((cur, dur if len(en) == len(st) else min(dur, st[-1] + 0.25)))
    fc = "".join(f"[0:a]atrim={x:.3f}:{y:.3f},asetpts=PTS-STARTPTS[a{i}];" for i, (x, y) in enumerate(segs))
    fc += "".join(f"[a{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1,atempo={a.speed},aresample=48000[o]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", fc, "-map", "[o]", "-ac", "1", out], check=True)
    text = narration(a.project)
    d = duration(out)
    print(f"{out}: {dur:.1f} s raw -> {d:.1f} s  ({len(text) / d:.1f} chars/s)")
    if os.path.exists(os.path.join(a.project, "vo", "alignment.json")):
        print("note: vo/alignment.json is from the previous tighten; delete it and run align again")


def cmd_align(a):
    out = os.path.join(a.project, "vo", "alignment.json")
    if os.path.exists(out):
        sys.exit(f"cached: {out}")
    key, text = key_of(a), narration(a.project)
    audio = open(os.path.join(a.project, "vo", "vo_final.wav"), "rb").read()
    b = uuid.uuid4().hex
    body = (f"--{b}\r\nContent-Disposition: form-data; name=\"text\"\r\n\r\n{text}\r\n--{b}\r\n"
            f"Content-Disposition: form-data; name=\"file\"; filename=\"vo.wav\"\r\nContent-Type: audio/wav\r\n\r\n").encode() \
        + audio + f"\r\n--{b}--\r\n".encode()
    req = urllib.request.Request(f"{API}/v1/forced-alignment", data=body, method="POST",
                                 headers={"xi-api-key": key, "Content-Type": f"multipart/form-data; boundary={b}"})
    try:
        data = urllib.request.urlopen(req, timeout=300).read()
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code}: {e.read()[:400].decode('utf-8', 'replace')}")
    open(out, "wb").write(data)
    words = [w for w in json.loads(data)["words"] if w["text"].strip()]
    sc = json.load(open(os.path.join(a.project, "scenes.json"), encoding="utf-8"))
    i = 0
    for s in sc:
        n = len(s["text"].split())
        seg = words[i:i + n]
        i += n
        print(f"{s['id']:>4} {seg[0]['start']:6.2f} - {seg[-1]['end']:6.2f}  {seg[0]['text']} ... {seg[-1]['text']}")
    print("aligned words", len(words), "script words", i)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("cmd", choices=["check", "generate", "tighten", "align"])
    ap.add_argument("--key-file")
    ap.add_argument("--go", action="store_true")
    ap.add_argument("--voice", default="CwhRBWXzGAHq8TQ4Fs17", help="voice id (default: Roger)")
    ap.add_argument("--model", default="eleven_v4")
    ap.add_argument("--lang", default="mr", help="ISO 639-1 language code, e.g. mr, hi, en")
    ap.add_argument("--seed", type=int, default=1857)
    ap.add_argument("--stability", type=float, default=0.5)
    ap.add_argument("--similarity", type=float, default=0.75)
    ap.add_argument("--pause", type=float, default=0.3)
    ap.add_argument("--speed", type=float, default=1.25)
    a = ap.parse_args()
    a.project = os.path.abspath(a.project)
    {"check": cmd_check, "generate": cmd_generate, "tighten": cmd_tighten, "align": cmd_align}[a.cmd](a)


if __name__ == "__main__":
    main()
