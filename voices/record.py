"""Records missing lines with Kokoro (Apache-2.0) into audio/<key>.mp3 and writes audio/index.json."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from kokoro import KPipeline

lines = json.load(open(sys.argv[1], encoding="utf-8"))
os.makedirs("audio", exist_ok=True)
pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")  # "a" is American English
index = {}
for n, l in enumerate(lines, 1):
    out = f"audio/{l['key']}.mp3"
    if not os.path.exists(out):
        takes = list(pipe(l["text"], voice=l["voice"], speed=1.05))
        print("   says:", " ".join(r.phonemes for r in takes))
        parts = [np.asarray(r.audio) for r in takes]
        sf.write("/tmp/line.wav", np.concatenate(parts), 24000)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/line.wav",
                        "-af", "loudnorm=I=-17:TP=-1.5", "-ar", "24000", "-ac", "1", "-b:a", "56k", out], check=True)
    secs = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out])
    index[l["key"]] = round(float(secs), 2)
    print(n, "of", len(lines), l["voice"], index[l["key"]], l["text"][:60], flush=True)
for f in os.listdir("audio"):
    if f.endswith(".mp3") and f[:-4] not in index:
        os.remove("audio/" + f)
json.dump(index, open("audio/index.json", "w"))
