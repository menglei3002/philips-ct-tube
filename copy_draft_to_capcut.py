#!/usr/bin/env python3
"""Copy assembled draft from capcut-mate output to CapCut Desktop draft directory with path fixes."""
import json, os, shutil, sys

DRAFT_DIR = "D:/AI/mywork/myshipintest/claude-code-video-toolkit/_external/capcut-mate/output/draft"
DRAFT_SAVE_PATH = "C:/Users/Administrator/AppData/Local/JianyingPro/User Data/Projects/com.lveditor.draft"

def main():
    draft_id = sys.argv[1] if len(sys.argv) > 1 else None
    if not draft_id:
        # Read from draft_info.json
        with open(os.path.join(os.path.dirname(__file__), "draft_info.json"), "r", encoding="utf-8") as f:
            info = json.load(f)
        draft_id = info["draft_id"]

    src = os.path.join(DRAFT_DIR, draft_id)
    dst = os.path.join(DRAFT_SAVE_PATH, draft_id)

    if not os.path.exists(src):
        print(f"ERROR: Source draft not found: {src}")
        sys.exit(1)

    # Copy entire draft directory
    if os.path.exists(dst):
        shutil.rmtree(dst)
    shutil.copytree(src, dst)
    print(f"Copied draft to: {dst}")

    # Update absolute paths in JSON files
    # JSON files store backslashes as escaped: D:\\path\\to\\file
    # 1. Normalize to Windows backslash form
    src_win = src.replace("/", "\\")
    dst_win = dst.replace("/", "\\")
    # 2. Escape for JSON (double backslashes)
    src_json = src_win.replace("\\", "\\\\")
    dst_json = dst_win.replace("\\", "\\\\")

    for fname in ["draft_content.json", "draft_info.json"]:
        fp = os.path.join(dst, fname)
        with open(fp, "r", encoding="utf-8") as f:
            content = f.read()

        count = content.count(src_json)
        updated = content.replace(src_json, dst_json)

        with open(fp, "w", encoding="utf-8") as f:
            f.write(updated)

        print(f"{fname}: replaced {count} path references")

    # Verify
    with open(os.path.join(dst, "draft_content.json"), "r", encoding="utf-8") as f:
        dc = json.load(f)

    print(f"duration: {dc.get('duration')} us ({dc.get('duration',0)/1e6:.1f}s)")
    print(f"id: {dc.get('id')}")
    print(f"tracks: {len(dc.get('tracks', []))}")

    vpath = dc["materials"]["videos"][0]["path"]
    apath = dc["materials"]["audios"][0]["path"]
    print(f"First video path: {vpath}")
    print(f"First audio path: {apath}")

    # Verify files exist at new paths
    print(f"\nVideo file exists: {os.path.exists(vpath)}")
    print(f"Audio file exists: {os.path.exists(apath)}")

    print(f"\nDraft ready at: {dst}")
    print("Launch CapCut (剪映专业版) to see the draft and export.")

if __name__ == "__main__":
    main()
