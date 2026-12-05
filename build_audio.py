import asyncio
import json
import os
import subprocess
import urllib.parse
import edge_tts

VOICE = "en-US-AndrewMultilingualNeural"  # Deep, authoritative documentary voice

def get_duration(file_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file_path
    ]
    result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    return float(result.stdout)

async def main():
    os.makedirs("public/assets", exist_ok=True)
    with open("script.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    manifest = {
        "title": data.get("title", "Documentary"),
        "subtitle": data.get("subtitle", ""),
        "scenes": []
    }

    for idx, scene in enumerate(data["scenes"]):
        audio_path = f"public/assets/scene_{idx}.mp3"
        img_path = f"public/assets/scene_{idx}.jpg"
        
        # 1. Generate Neural Voiceover
        communicate = edge_tts.Communicate(scene["narration"], VOICE, rate="-4%")
        await communicate.save(audio_path)
        
        # 2. Measure exact audio duration + 0.6s breathing room
        duration = round(get_duration(audio_path) + 0.6, 2)
        
        # 3. Fetch consistent high-res visual via Pollinations (free, no key)
        prompt = urllib.parse.quote(
            f"cinematic documentary photography, {scene['visual_prompt']}, 8k, dramatic lighting, moody atmosphere, no text"
        )
        img_url = f"https://image.pollinations.ai/prompt/{prompt}?width=1920&height=1080&nologo=true&seed={100 + idx}"
        subprocess.run(["curl", "-sL", img_url, "-o", img_path], check=True)

        manifest["scenes"].append({
            "id": idx,
            "heading": scene.get("heading", ""),
            "caption": scene["narration"],
            "audio": f"assets/scene_{idx}.mp3",
            "image": f"assets/scene_{idx}.jpg",
            "durationSec": duration
        })

    with open("public/manifest.json", "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

if __name__ == "__main__":
    asyncio.run(main())
