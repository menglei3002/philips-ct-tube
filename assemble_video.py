#!/usr/bin/env python3
"""
飞利浦纳米CT球管视频 — 剪映组装脚本 v3
通过 HTTP 提供本地文件 + capcut-mate API 完整装配

用法:
  python assemble_video.py            # 完整流程
  python assemble_video.py --server   # 仅启动 HTTP 文件服务
  python assemble_video.py --render   # 仅装配+渲染（需先启动 HTTP 服务）
"""
import json, os, sys, time, urllib.request, urllib.error, subprocess, threading, argparse
from http.server import HTTPServer, SimpleHTTPRequestHandler

os.environ["NO_PROXY"] = os.environ.get("NO_PROXY", "") + ",localhost,127.0.0.1"

BASE_API = "http://localhost:30000/openapi/capcut-mate/v1"
PROJ = os.path.dirname(os.path.abspath(__file__))
HTTP_PORT = 8765
HTTP_BASE = f"http://localhost:{HTTP_PORT}"

SEC_TO_US = 1_000_000  # seconds → microseconds

SCENES = [
    ("01-title",    30),
    ("02-anatomy",  90),
    ("03-lmb",     120),
    ("04-imrc",     90),
    ("05-compare",  90),
    ("06-maintain", 60),
    ("07-tfl",      60),
    ("08-outro",    30),
]

def api(method, path, data=None, timeout=120):
    url = f"{BASE_API}{path}"
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(url, data=body, method=method)
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read())
    except urllib.error.HTTPError as e:
        err_body = e.read().decode()
        print(f"  API Error {e.code}: {err_body}", file=sys.stderr)
        return {"code": e.code, "error": err_body}

def run_http_server():
    """Run a simple HTTP file server in the project directory."""
    import os as _os
    _os.chdir(PROJ)

    class CORSHandler(SimpleHTTPRequestHandler):
        def end_headers(self):
            self.send_header("Access-Control-Allow-Origin", "*")
            super().end_headers()
        def log_message(self, format, *args):
            pass  # silent

    server = HTTPServer(("0.0.0.0", HTTP_PORT), CORSHandler)
    print(f"  HTTP server on http://localhost:{HTTP_PORT}")
    server.serve_forever()

# Find ffprobe from Remotion's bundled compositor or known locations
_FFPROBE_PATHS = [
    "D:/AI/mywork/myshipintest/claude-code-video-toolkit/examples/hello-world/node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe",
]

def _find_ffprobe():
    for p in _FFPROBE_PATHS:
        if os.path.exists(p):
            return p
    # Fallback: search in PATH
    for d in os.environ.get("PATH", "").split(os.pathsep):
        fp = os.path.join(d, "ffprobe.exe")
        if os.path.exists(fp):
            return fp
    return "ffprobe"  # hope it's in PATH

FFPROBE = _find_ffprobe()

def get_audio_duration(filepath):
    try:
        result = subprocess.run([
            FFPROBE, "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", filepath
        ], capture_output=True, text=True)
        return float(result.stdout.strip())
    except Exception as e:
        print(f"  ffprobe error: {e}")
        return None

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--server", action="store_true", help="Only start HTTP server")
    parser.add_argument("--render", action="store_true", help="Only assemble and render")
    args = parser.parse_args()

    if args.server:
        run_http_server()
        return

    # === Step 0: Start HTTP server in background ===
    print("=" * 60)
    print("Step 0: Starting HTTP file server...")
    print("=" * 60)
    http_thread = threading.Thread(target=run_http_server, daemon=True)
    http_thread.start()
    time.sleep(1.5)  # wait for server to start

    # === Step 1: Measure actual audio durations ===
    print("\n" + "=" * 60)
    print("Step 1: Measuring audio durations...")
    print("=" * 60)

    audio_dir = os.path.join(PROJ, "audio", "scenes")
    bg_dir = os.path.join(PROJ, "assets", "backgrounds")

    scene_data = []
    for sid, est_dur in SCENES:
        audio_path = os.path.join(audio_dir, f"{sid}.mp3")
        bg_path = os.path.join(bg_dir, f"{sid}.png")
        if not os.path.exists(audio_path):
            print(f"  ERROR: Missing {audio_path}")
            sys.exit(1)
        dur = get_audio_duration(audio_path)
        if dur is None:
            print(f"  ERROR: Cannot read duration for {sid}")
            sys.exit(1)
        has_bg = os.path.exists(bg_path)
        # File URL relative to project root (for HTTP server)
        audio_url = f"{HTTP_BASE}/audio/scenes/{sid}.mp3"
        bg_url = f"{HTTP_BASE}/assets/backgrounds/{sid}.png" if has_bg else None
        scene_data.append({
            "id": sid, "audio_path": audio_path, "audio_url": audio_url,
            "bg_path": bg_path, "bg_url": bg_url,
            "audio_dur_sec": dur, "audio_dur_us": int(dur * SEC_TO_US),
        })
        print(f"  {sid}: audio={dur:.2f}s bg={'OK' if has_bg else 'MISSING'}")

    # === Step 2: Build timelines in microseconds ===
    print("\n" + "=" * 60)
    print("Step 2: Building timelines (microseconds)...")
    print("=" * 60)

    # 0.5s (=500000us) cross-dissolve between scenes
    transition_us = 500_000

    timelines = []
    current_start_us = 0
    for i, sd in enumerate(scene_data):
        end_us = current_start_us + sd["audio_dur_us"]
        timelines.append({
            "id": sd["id"],
            "start_us": current_start_us,
            "end_us": end_us,
        })
        print(f"  {sd['id']}: {current_start_us/1e6:.2f}s → {end_us/1e6:.2f}s ({sd['audio_dur_sec']:.2f}s)")
        current_start_us = end_us

    total_duration_us = current_start_us
    total_duration_sec = total_duration_us / 1e6
    print(f"\n  Total: {total_duration_sec:.1f}s ({total_duration_sec/60:.1f} min)")

    # === Step 3: Create draft ===
    print("\n" + "=" * 60)
    print("Step 3: Creating CapCut draft...")
    print("=" * 60)
    resp = api("POST", "/create_draft", {"width": 1920, "height": 1080, "fps": 30})
    draft_url = resp.get("draft_url", "")
    if not draft_url:
        print(f"  ERROR creating draft: {resp}")
        sys.exit(1)
    draft_id = draft_url.split("draft_id=")[-1] if "draft_id=" in draft_url else draft_url
    print(f"  Draft: {draft_id}")

    # === Step 4: Add background images ===
    print("\n" + "=" * 60)
    print("Step 4: Adding background images...")
    print("=" * 60)

    img_timelines = [{"start": t["start_us"], "end": t["end_us"]} for t in timelines]
    bg_urls = [sd["bg_url"] for sd in scene_data if sd["bg_url"]]

    if len(bg_urls) == len(scene_data):
        img_resp = api("POST", "/imgs_infos", {
            "imgs": bg_urls,
            "timelines": img_timelines,
            "height": 1080,
            "width": 1920,
            "transition": "叠化",
            "transition_duration": transition_us,
        })
        img_infos = img_resp.get("infos", "[]")
        # Parse to verify
        img_list = json.loads(img_infos) if isinstance(img_infos, str) else img_infos
        print(f"  Generated {len(img_list)} image infos")

        add_img_resp = api("POST", "/add_images", {
            "draft_url": draft_url,
            "image_infos": img_infos,
        })
        print(f"  Images: {len(add_img_resp.get('image_ids', []))} added")
    else:
        print(f"  WARNING: Only {len(bg_urls)}/{len(scene_data)} bg images, skipping")

    # === Step 5: Add audio tracks ===
    print("\n" + "=" * 60)
    print("Step 5: Adding audio tracks...")
    print("=" * 60)

    audio_urls = [sd["audio_url"] for sd in scene_data]
    audio_tl = [{"start": t["start_us"], "end": t["end_us"]} for t in timelines]
    audio_resp = api("POST", "/audio_infos", {
        "mp3_urls": audio_urls,
        "timelines": audio_tl,
        "volume": 1.0,
    })
    audio_infos = audio_resp.get("infos", "[]")
    audio_list = json.loads(audio_infos) if isinstance(audio_infos, str) else audio_infos
    print(f"  Generated {len(audio_list)} audio infos")

    add_audio_resp = api("POST", "/add_audios", {
        "draft_url": draft_url,
        "audio_infos": audio_infos,
    })
    print(f"  Audio: {len(add_audio_resp.get('audio_ids', []))} tracks")

    # === Step 6: Add captions (scene titles + subtitles) ===
    print("\n" + "=" * 60)
    print("Step 6: Adding captions...")
    print("=" * 60)

    # Per-scene title texts (appear at start, last 3s)
    titles = [
        ("飞利浦纳米CT球管", "工程深度讲解"),
        ("球管的结构密码", "四大子系统拆解"),
        ("液态金属轴承 LMB", "零摩擦 · 零磨损"),
        ("iMRC 冰球管", "Airglide 气垫轴承升级"),
        ("原厂 vs 替代管", "工程数据双轨对比"),
        ("故障预警与维护实战", "四个关键监控指标"),
        ("Tube for Life", "10年终身质保工程拆解"),
        ("MRC球管的工程哲学", "三十年技术沉淀"),
    ]

    # Title: show for first 3 seconds of each scene
    title_timelines = [{"start": t["start_us"], "end": t["start_us"] + 3_000_000} for t in timelines]
    title_texts = [ti[0] for ti in titles]
    cap_resp = api("POST", "/caption_infos", {
        "texts": title_texts,
        "timelines": title_timelines,
        "font_size": 52.0,
        "in_animation": "typewriter",
        "in_animation_duration": 800_000,
        "out_animation": "fade_out",
        "out_animation_duration": 500_000,
    })
    add_cap_resp = api("POST", "/add_captions", {
        "draft_url": draft_url,
        "captions": cap_resp.get("infos", "[]"),
        "font": "Microsoft YaHei",
        "font_size": 52.0,
        "text_color": "#FFFFFF",
        "alignment": 1,
        "bold": True,
    })
    print(f"  Titles: {len(add_cap_resp.get('text_ids', []))} added")

    # Subtitle: show for first 4 seconds, smaller
    sub_timelines = [{"start": t["start_us"], "end": t["start_us"] + 4_000_000} for t in timelines]
    sub_texts = [ti[1] for ti in titles]
    sub_resp = api("POST", "/caption_infos", {
        "texts": sub_texts,
        "timelines": sub_timelines,
        "font_size": 28.0,
        "in_animation": "fade_in",
        "in_animation_duration": 500_000,
        "out_animation": "fade_out",
        "out_animation_duration": 500_000,
    })
    add_sub_resp = api("POST", "/add_captions", {
        "draft_url": draft_url,
        "captions": sub_resp.get("infos", "[]"),
        "font": "Microsoft YaHei",
        "font_size": 28.0,
        "text_color": "#88aacc",
        "alignment": 1,
    })
    print(f"  Subtitles: {len(add_sub_resp.get('text_ids', []))} added")

    # Scene numbers bottom-right
    num_timelines = [{"start": t["start_us"] + 1_000_000, "end": t["start_us"] + 5_000_000} for t in timelines]
    num_texts = [f"SCENE {i+1}/8" for i in range(len(timelines))]
    num_resp = api("POST", "/caption_infos", {
        "texts": num_texts,
        "timelines": num_timelines,
        "font_size": 20.0,
        "in_animation": "fade_in",
        "in_animation_duration": 500_000,
        "out_animation": "fade_out",
        "out_animation_duration": 500_000,
    })
    add_num_resp = api("POST", "/add_captions", {
        "draft_url": draft_url,
        "captions": num_resp.get("infos", "[]"),
        "font": "Microsoft YaHei",
        "font_size": 20.0,
        "text_color": "#88aacc",
        "alignment": 1,
    })
    print(f"  Scene numbers: {len(add_num_resp.get('text_ids', []))} added")

    # === Step 7: Color filter ===
    print("\n" + "=" * 60)
    print("Step 7: Adding color filter...")
    print("=" * 60)
    filter_resp = api("POST", "/filter_infos", {
        "filters": ["冷白"],
        "timelines": [{"start": 0, "end": total_duration_us}],
        "intensities": [0.5],
    })
    add_filter_resp = api("POST", "/add_filters", {
        "draft_url": draft_url,
        "filter_infos": filter_resp.get("infos", "[]"),
    })
    print(f"  Filter: {add_filter_resp.get('filter_ids', [])}")

    # === Step 8: Save ===
    print("\n" + "=" * 60)
    print("Step 8: Saving draft...")
    print("=" * 60)
    api("POST", "/save_draft", {"draft_url": draft_url})
    print("  Saved.")

    # Save metadata
    with open(os.path.join(PROJ, "draft_info.json"), "w", encoding="utf-8") as f:
        json.dump({
            "draft_id": draft_id,
            "draft_url": draft_url,
            "scenes": [{"id": t["id"], "start_sec": t["start_us"]/1e6, "end_sec": t["end_us"]/1e6} for t in timelines],
            "total_duration_sec": total_duration_sec,
        }, f, ensure_ascii=False, indent=2)

    # === Step 9: Render ===
    print("\n" + "=" * 60)
    print("Step 9: Starting render...")
    print("=" * 60)

    render_resp = api("POST", "/gen_video", {
        "draft_url": draft_url,
        "apiKey": "",
    })
    print(f"  Task: {render_resp.get('task_id', render_resp.get('message', 'N/A'))}")

    print("\n" + "=" * 60)
    print("Step 10: Waiting for render...")
    print("=" * 60)

    while True:
        time.sleep(3)
        status = api("POST", "/gen_video_status", {"draft_url": draft_url})
        st = status.get("status", status.get("code", "unknown"))
        pct = status.get("progress", 0)
        print(f"  [{st}] {pct}%")
        if st == "completed" or st == 0:
            video_url = status.get("video_url", "")
            print(f"\n  Video URL: {video_url}")

            # Download the rendered video
            if video_url:
                output_path = os.path.join(PROJ, "philips_nano_ct_tube.mp4")
                print(f"  Downloading to: {output_path}")
                try:
                    urllib.request.urlretrieve(video_url, output_path)
                    print(f"  Downloaded: {output_path}")
                except Exception as e:
                    print(f"  Download error: {e}")

            # Save result
            with open(os.path.join(PROJ, "render_result.json"), "w", encoding="utf-8") as f:
                json.dump(status, f, ensure_ascii=False, indent=2)
            break
        elif st == "failed" or st == -1:
            print(f"  Render FAILED: {status}")
            sys.exit(1)

    print("\n" + "=" * 60)
    print("DONE!")
    print("=" * 60)

if __name__ == "__main__":
    main()
