"""Two-pass loudnorm (-14 LUFS, -1.5 dBTP) on out/audio_mix.wav, then mux with out/video_noaudio.mp4.
Usage: python mux.py <project> <output.mp4>"""
import json, os, re, subprocess, sys

if len(sys.argv) < 3:
    sys.exit(__doc__)
P, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
aud, vid = os.path.join(P, "out", "audio_mix.wav"), os.path.join(P, "out", "video_noaudio.mp4")
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", aud, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", log, re.S).group(0))
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000,aformat=channel_layouts=stereo")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", aud, "-af", af, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", OUT], check=True)
print("saved", OUT)
