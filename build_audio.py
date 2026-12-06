import asyncio
import json
import os
import subprocess
import time
import urllib.parse
import edge_tts
from gtts import gTTS

VOICES = [
    "en-US-AndrewMultilingualNeural",
    "en-US-ChristopherNeural",
    "en-US-GuyNeural",
]

def get_duration(file_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file_path
    ]
    result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    return float(result.stdout)

async def generate_voice_resilient(text, raw_audio):
    for attempt in range(4):
        voice = VOICES[attempt % len(VOICES)]
        try:
            communicate = edge_tts.Communicate(text, voice, rate="-3%")
            await communicate.save(raw_audio)
            if os.path.exists(raw_audio) and os.path.getsize(raw_audio) > 1000:
                return
        except Exception as e:
            print(f"Edge-TTS attempt {attempt + 1} ({voice}) failed: {e}")
            await asyncio.sleep(2 + attempt * 2)

    # Reliable HTTP fallback if Edge-TTS WebSocket is temporarily blocked
    print("Falling back to gTTS for this scene...")
    tts = gTTS(text=text, lang="en", tld="com", slow=False)
    tts.save(raw_audio)

def master_voice_with_ambient_bed(raw_voice, final_audio):
    cmd = [
        "ffmpeg", "-y",
        "-i", raw_voice,
        "-f", "lavfi", "-i", "sine=frequency=65:sample_rate=44100",
        "-filter_complex",
        "[1:a]volume=0.025,afade=t=in:st=0:d=0.5[bed];[0:a]volume=1.15[vox];[vox][bed]amix=inputs=2:duration=first:dropout_transition=2[out]",
        "-map", "[out]", "-c:a", "libmp3lame", "-q:a", "2", final_audio
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if res.returncode != 0:
        os.replace(raw_voice, final_audio)

def fetch_image_with_fallback(prompt_text, img_path, seed):
    encoded = urllib.parse.quote(
        f"editorial financial documentary photography, {prompt_text}, dramatic architectural lighting, crisp focus, high contrast, 8k, no text, no watermarks"
    )
    img_url = f"https://image.pollinations.ai/prompt/{encoded}?width=1920&height=1080&nologo=true&seed={seed}"

    for attempt in range(3):
        subprocess.run(["curl", "-sL", "--max-time", "30", img_url, "-o", img_path], check=False)
        if os.path.exists(img_path) and os.path.getsize(img_path) > 10000:
            return
        time.sleep(2 + attempt * 2)

    subprocess.run([
        "ffmpeg", "-y", "-f", "lavfi", "-i", "color=c=0x0f172a:s=1920x1080:d=1",
        "-frames:v", "1", img_path
    ], check=True)

async def main():
    os.makedirs("public/assets", exist_ok=True)
    with open("script.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    manifest = {
        "title": data.get("title", "Financial Case Study"),
        "subtitle": data.get("subtitle", "Economic & Corporate Analysis"),
        "scenes": []
    }

    for idx, scene in enumerate(data["scenes"]):
        raw_audio = f"public/assets/raw_{idx}.mp3"
        audio_path = f"public/assets/scene_{idx}.mp3"
        img_path = f"public/assets/scene_{idx}.jpg"

        await generate_voice_resilient(scene["narration"], raw_audio)
        master_voice_with_ambient_bed(raw_audio, audio_path)

        duration = round(get_duration(audio_path) + 0.65, 2)
        fetch_image_with_fallback(scene["visual_prompt"], img_path, 500 + idx)
        time.sleep(1.5)

        manifest["scenes"].append({
            "id": idx,
            "era": scene.get("era", ""),
            "heading": scene.get("heading", ""),
            "visual_type": scene.get("visual_type", "headline"),
            "chart_title": scene.get("chart_title", ""),
            "chart_data": scene.get("chart_data", []),
            "compare_left": scene.get("compare_left", {}),
            "compare_right": scene.get("compare_right", {}),
            "key_quote": scene.get("key_quote", ""),
            "stat_value": scene.get("stat_value", ""),
            "stat_label": scene.get("stat_label", ""),
            "caption": scene["narration"],
            "audio": f"assets/scene_{idx}.mp3",
            "image": f"assets/scene_{idx}.jpg",
            "durationSec": duration
        })

    with open("public/manifest.json", "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

if __name__ == "__main__":
    asyncio.run(main())
