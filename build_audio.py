import asyncio
import json
import os
import subprocess
import urllib.parse
import edge_tts

VOICE = "en-US-AndrewMultilingualNeural"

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
        "title": data.get("title", "Financial Case Study"),
        "subtitle": data.get("subtitle", ""),
        "scenes": []
    }

    for idx, scene in enumerate(data["scenes"]):
        audio_path = f"public/assets/scene_{idx}.mp3"
        img_path = f"public/assets/scene_{idx}.jpg"

        communicate = edge_tts.Communicate(scene["narration"], VOICE, rate="-3%")
        await communicate.save(audio_path)

        duration = round(get_duration(audio_path) + 0.6, 2)

        prompt = urllib.parse.quote(
            f"editorial financial documentary photography, {scene['visual_prompt']}, moody wall street lighting, dark slate and gold color grading, 8k, no text, no watermarks"
        )
        img_url = f"https://image.pollinations.ai/prompt/{prompt}?width=1920&height=1080&nologo=true&seed={200 + idx}"
        subprocess.run(["curl", "-sL", img_url, "-o", img_path], check=True)

        manifest["scenes"].append({
            "id": idx,
            "era": scene.get("era", ""),
            "heading": scene.get("heading", ""),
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
