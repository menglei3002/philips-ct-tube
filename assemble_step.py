#!/usr/bin/env python3
"""One-shot assembly — no threads, no HTTP server (assumes it's already running on :8765)"""
import json, os, sys, time, urllib.request, urllib.error, subprocess

os.environ["NO_PROXY"] = os.environ.get("NO_PROXY", "") + ",localhost,127.0.0.1"
BASE = "http://127.0.0.1:30000/openapi/capcut-mate/v1"
HTTP = "http://127.0.0.1:8765"
FFPROBE = "D:/AI/mywork/myshipintest/claude-code-video-toolkit/examples/hello-world/node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe"
PROJ = r"D:\AI\mywork\PHILIPSCTtube"

SCENES = [
    ("01-title",    "飞利浦纳米CT球管",      "工程深度讲解"),
    ("02-anatomy",  "球管的结构密码",         "四大子系统拆解"),
    ("03-lmb",      "液态金属轴承 LMB",       "零摩擦 · 零磨损"),
    ("04-imrc",     "iMRC 冰球管",            "Airglide气垫轴承升级"),
    ("05-compare",  "原厂 vs 替代管",         "工程数据双轨对比"),
    ("06-maintain", "故障预警与维护实战",      "四个关键监控指标"),
    ("07-tfl",      "Tube for Life",          "10年终身质保工程拆解"),
    ("08-outro",    "MRC球管的工程哲学",      "三十年技术沉淀"),
]

def api(method, path, data=None, timeout=120):
    url = f"{BASE}{path}"
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(url, data=body, method=method)
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read())
    except urllib.error.HTTPError as e:
        err_body = e.read().decode()
        print(f"  API ERROR {e.code}: {err_body}", file=sys.stderr)
        return {"error": True, "code": e.code, "body": err_body}

def main():
    print("=" * 60)
    print("Philips Nano CT Tube — CapCut Assembly")
    print("=" * 60)

    # Step 1: Measure audio
    print("\nStep 1: Audio durations...")
    scene_data = []
    for sid, title, sub in SCENES:
        result = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration",
                                 "-of", "default=noprint_wrappers=1:nokey=1",
                                 f"{PROJ}/audio/scenes/{sid}.mp3"], capture_output=True, text=True)
        dur_s = float(result.stdout.strip())
        dur_us = int(dur_s * 1_000_000)
        scene_data.append({"id": sid, "title": title, "sub": sub,
                          "audio_url": f"{HTTP}/audio/scenes/{sid}.mp3",
                          "bg_url": f"{HTTP}/assets/backgrounds/{sid}.png",
                          "dur_s": dur_s, "dur_us": dur_us})
        print(f"  {sid}: {dur_s:.1f}s")

    total = sum(s["dur_s"] for s in scene_data)
    print(f"  TOTAL: {total:.1f}s ({total/60:.1f} min)")

    # Step 2: Build timelines (microseconds)
    print("\nStep 2: Timelines...")
    timelines = []
    cur = 0
    for sd in scene_data:
        end = cur + sd["dur_us"]
        timelines.append({"start": cur, "end": end})
        cur = end
    total_us = cur
    print(f"  Total: {total_us/1e6:.1f}s ({len(timelines)} scenes)")

    # Step 3: Create draft
    print("\nStep 3: Creating draft...")
    r = api("POST", "/create_draft", {"width": 1920, "height": 1080, "fps": 30})
    if r.get("error"):
        print(f"  FAILED: {r}")
        return
    draft_url = r.get("draft_url", "")
    draft_id = draft_url.split("draft_id=")[-1] if "draft_id=" in draft_url else draft_url
    print(f"  OK: {draft_id}")

    # Step 4: Add background images
    print("\nStep 4: Adding images...")
    img_urls = [sd["bg_url"] for sd in scene_data]
    r = api("POST", "/imgs_infos", {
        "imgs": img_urls,
        "timelines": timelines,
        "height": 1080, "width": 1920,
    })
    img_infos = r.get("infos", "[]")
    r = api("POST", "/add_images", {"draft_url": draft_url, "image_infos": img_infos})
    print(f"  Result: track={r.get('track_id','?')}, images={len(r.get('image_ids',[]))}")

    # Step 5: Add audio
    print("\nStep 5: Adding audio...")
    audio_urls = [sd["audio_url"] for sd in scene_data]
    r = api("POST", "/audio_infos", {"mp3_urls": audio_urls, "timelines": timelines, "volume": 1.0})
    audio_infos = r.get("infos", "[]")
    r = api("POST", "/add_audios", {"draft_url": draft_url, "audio_infos": audio_infos})
    print(f"  Result: track={r.get('track_id','?')}, audios={len(r.get('audio_ids',[]))}")

    # Step 6: Add title captions
    print("\nStep 6: Adding captions...")
    title_tl = [{"start": t["start"], "end": t["start"] + 3_000_000} for t in timelines]
    r = api("POST", "/caption_infos", {
        "texts": [sd["title"] for sd in scene_data],
        "timelines": title_tl, "font_size": 52.0,
    })
    r = api("POST", "/add_captions", {
        "draft_url": draft_url, "captions": r.get("infos", "[]"),
        "font": "Microsoft YaHei", "font_size": 52.0,
        "text_color": "#FFFFFF", "alignment": 1, "bold": True,
    })
    print(f"  Titles: {len(r.get('text_ids',[]))}")

    # Subtitles
    sub_tl = [{"start": t["start"], "end": t["start"] + 4_000_000} for t in timelines]
    r = api("POST", "/caption_infos", {
        "texts": [sd["sub"] for sd in scene_data],
        "timelines": sub_tl, "font_size": 28.0,
    })
    r = api("POST", "/add_captions", {
        "draft_url": draft_url, "captions": r.get("infos", "[]"),
        "font": "Microsoft YaHei", "font_size": 28.0,
        "text_color": "#88aacc", "alignment": 1,
    })
    print(f"  Subtitles: {len(r.get('text_ids',[]))}")

    # Scene numbers
    num_tl = [{"start": t["start"] + 1_000_000, "end": t["start"] + 5_000_000} for t in timelines]
    r = api("POST", "/caption_infos", {
        "texts": [f"SCENE {i+1}/8" for i in range(len(timelines))],
        "timelines": num_tl, "font_size": 20.0,
    })
    r = api("POST", "/add_captions", {
        "draft_url": draft_url, "captions": r.get("infos", "[]"),
        "font": "Microsoft YaHei", "font_size": 20.0,
        "text_color": "#88aacc", "alignment": 1,
    })
    print(f"  Scene numbers: {len(r.get('text_ids',[]))}")

    # Step 7: Filter
    print("\nStep 7: Adding filter...")
    r = api("POST", "/filter_infos", {
        "filters": ["冷白"], "timelines": [{"start": 0, "end": total_us}], "intensities": [0.5],
    })
    r = api("POST", "/add_filters", {"draft_url": draft_url, "filter_infos": r.get("infos", "[]")})
    print(f"  Filter: {r.get('filter_ids', [])}")

    # Step 8: Save
    print("\nStep 8: Saving...")
    api("POST", "/save_draft", {"draft_url": draft_url})
    print("  Saved.")

    # Save info
    with open(f"{PROJ}/draft_info.json", "w", encoding="utf-8") as f:
        json.dump({"draft_id": draft_id, "draft_url": draft_url, "total_s": total}, f, ensure_ascii=False, indent=2)

    # Step 9: Render
    print("\nStep 9: Starting render...")
    r = api("POST", "/gen_video", {"draft_url": draft_url, "apiKey": ""})
    print(f"  Result: {r}")

    # Step 10: Wait
    print("\nStep 10: Waiting for render...")
    while True:
        time.sleep(3)
        status = api("POST", "/gen_video_status", {"draft_url": draft_url})
        st = status.get("status", "?")
        pct = status.get("progress", "?")
        print(f"  [{st}] {pct}%")
        if st in ("completed", 0):
            video_url = status.get("video_url", "")
            print(f"\n  VIDEO URL: {video_url}")
            # Download
            if video_url:
                out = f"{PROJ}/philips_nano_ct_tube.mp4"
                print(f"  Downloading to {out}...")
                urllib.request.urlretrieve(video_url, out)
                print(f"  Downloaded!")
            with open(f"{PROJ}/render_result.json", "w", encoding="utf-8") as f:
                json.dump(status, f, ensure_ascii=False, indent=2)
            break
        elif st in ("failed", -1):
            print(f"  FAILED: {status}")
            break

    print("\nDONE!")

if __name__ == "__main__":
    main()
