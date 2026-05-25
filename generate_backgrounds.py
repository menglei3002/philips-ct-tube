#!/usr/bin/env python3
"""
生成视频场景背景图 — 医疗科技深蓝风格
每个场景一张 1920x1080 的背景图，含场景标题和科技元素
"""
import os, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import colorsys

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "backgrounds")
os.makedirs(OUTPUT_DIR, exist_ok=True)

W, H = 1920, 1080

# Scene backgrounds — each with a title and color theme
SCENES = [
    ("01-title",    "飞利浦纳米CT球管",       "工程深度讲解",     (10, 25, 60),   (0, 120, 200)),
    ("02-anatomy",  "球管的结构密码",          "四大子系统拆解",   (15, 30, 55),   (0, 100, 180)),
    ("03-lmb",      "液态金属轴承 LMB",        "零摩擦·零磨损",   (20, 35, 50),   (0, 140, 210)),
    ("04-imrc",     "iMRC冰球管",              "Airglide气垫升级",(10, 28, 58),   (20, 130, 220)),
    ("05-compare",  "原厂 vs 替代管",          "工程数据双轨对比",(25, 30, 45),   (0, 110, 190)),
    ("06-maintain", "故障预警与维护实战",       "四个关键监控指标", (12, 32, 52),  (10, 125, 200)),
    ("07-tfl",      "Tube for Life",           "10年终身质保拆解",(18, 28, 55),  (0, 135, 215)),
    ("08-outro",    "MRC球管的工程哲学",       "三十年技术沉淀",  (8, 22, 62),   (0, 115, 195)),
]

def create_gradient_bg(draw, w, h, top_color, bottom_color):
    """Draw vertical gradient."""
    for y in range(h):
        ratio = y / h
        r = int(top_color[0] + (bottom_color[0] - top_color[0]) * ratio)
        g = int(top_color[1] + (bottom_color[1] - top_color[1]) * ratio)
        b = int(top_color[2] + (bottom_color[2] - top_color[2]) * ratio)
        draw.line([(0, y), (w, y)], fill=(r, g, b))

def draw_grid(draw, w, h, color, spacing=80, alpha=20):
    """Draw subtle tech grid."""
    c = (*color, alpha) if len(color) == 3 else color
    for x in range(0, w, spacing):
        draw.line([(x, 0), (x, h)], fill=c, width=1)
    for y in range(0, h, spacing):
        draw.line([(0, y), (w, y)], fill=c, width=1)

def draw_circuit_pattern(draw, w, h, color, alpha=8):
    """Draw circuit-like horizontal lines with dots."""
    c = (*color, alpha)
    import random
    random.seed(42)
    for i in range(8):
        y = int(h * 0.2 + i * h * 0.08)
        # Horizontal main line
        draw.line([(0, y), (w, y)], fill=c, width=2)
        # Branch points
        for j in range(6):
            x = int(w * 0.1 + j * w * 0.15)
            branch_len = random.randint(20, 60)
            direction = 1 if random.random() > 0.5 else -1
            draw.line([(x, y), (x, y + direction * branch_len)], fill=c, width=1)
            # Dot at junction
            r = 3
            draw.ellipse([(x-r, y-r), (x+r, y+r)], fill=c)

def draw_hex_pattern(draw, w, h, color, alpha=5):
    """Draw subtle hexagon pattern (medical/tech feel)."""
    c = (*color, alpha)
    hex_w, hex_h = 60, 52
    for row in range(0, int(h / hex_h) + 2):
        for col in range(0, int(w / hex_w) + 2):
            x = col * hex_w + (row % 2) * (hex_w / 2)
            y = row * hex_h * 0.75
            if 0 <= x <= w and 0 <= y <= h:
                # Simplified hex (horizontal line with diamonds)
                draw.line([(x-15, y), (x+15, y)], fill=c, width=1)

def create_scene_bg(scene_id, title, subtitle, dark_color, accent_color):
    """Create a background image for a scene."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    draw = ImageDraw.Draw(img, "RGBA")

    # Gradient background
    create_gradient_bg(draw, W, H, dark_color, (max(0, dark_color[0]-8), max(0, dark_color[1]-15), min(255, dark_color[2]+10)))

    # Tech grid
    grid_color = (accent_color[0], accent_color[1], accent_color[2])
    draw_grid(draw, W, H, grid_color, spacing=100, alpha=6)

    # Circuit pattern (subtle)
    draw_circuit_pattern(draw, W, H, grid_color, alpha=5)

    # Hex medical pattern
    draw_hex_pattern(draw, W, H, (accent_color[0]+80, accent_color[1]+80, min(255, accent_color[2]+60)), alpha=5)

    # Glow circle — focus element
    cx, cy = W // 2, H // 2 - 60
    for r in range(300, 50, -20):
        alpha = max(1, 12 - r // 30)
        draw.ellipse([(cx-r, cy-r), (cx+r, cy+r)],
                     outline=(accent_color[0], accent_color[1], accent_color[2], alpha), width=2)

    # Thin accent line at top
    draw.line([(0, 3), (W, 3)], fill=(accent_color[0], accent_color[1], min(255, accent_color[2]+60), 120), width=3)
    draw.line([(0, H-3), (W, H-3)], fill=(accent_color[0], accent_color[1], min(255, accent_color[2]+60), 40), width=1)

    # Corner accents
    corner_len = 80
    corner_alpha = 80
    for (cx_c, cy_c) in [(60, 60), (W-60, 60), (60, H-60), (W-60, H-60)]:
        draw.line([(cx_c-corner_len//2, cy_c), (cx_c+corner_len//2, cy_c)],
                  fill=(*accent_color, corner_alpha), width=2)
        draw.line([(cx_c, cy_c-corner_len//2), (cx_c, cy_c+corner_len//2)],
                  fill=(*accent_color, corner_alpha), width=2)

    # Try to load font
    title_font = None
    subtitle_font = None
    font_paths = [
        "C:/Windows/Fonts/msyhbd.ttf",   # Microsoft YaHei Bold
        "C:/Windows/Fonts/msyh.ttf",     # Microsoft YaHei
        "C:/Windows/Fonts/simhei.ttf",   # SimHei
        "C:/Windows/Fonts/simsun.ttc",   # SimSun
    ]
    for fp in font_paths:
        if os.path.exists(fp):
            try:
                title_font = ImageFont.truetype(fp, 72)
                subtitle_font = ImageFont.truetype(fp, 36)
                break
            except Exception:
                continue

    if title_font is None:
        title_font = ImageFont.load_default()
        subtitle_font = ImageFont.load_default()

    # Title text
    bbox = draw.textbbox((0, 0), title, font=title_font)
    tw = bbox[2] - bbox[0]
    tx = (W - tw) // 2
    ty = H // 2 - 30
    # Shadow
    draw.text((tx+3, ty+3), title, font=title_font, fill=(0, 0, 0, 100))
    # Main text
    draw.text((tx, ty), title, font=title_font, fill=(255, 255, 255, 240))

    # Subtitle
    if subtitle:
        bbox2 = draw.textbbox((0, 0), subtitle, font=subtitle_font)
        sw = bbox2[2] - bbox2[0]
        sx = (W - sw) // 2
        sy = ty + 90
        draw.text((sx, sy), subtitle, font=subtitle_font, fill=(*accent_color, 180))

    # Scene number watermark (bottom right)
    scene_num = scene_id.split("-")[0]
    try:
        num_font = ImageFont.truetype(font_paths[0] if font_paths and os.path.exists(font_paths[0]) else "", 24)
    except Exception:
        num_font = ImageFont.load_default()
    watermark = f"SCENE {scene_num} / 08"
    draw.text((W-250, H-50), watermark, font=num_font, fill=(255, 255, 255, 40))

    # Save
    output_path = os.path.join(OUTPUT_DIR, f"{scene_id}.png")
    # Convert to RGB for MP4 compatibility
    img_rgb = Image.new("RGB", (W, H), (0, 0, 0))
    img_rgb.paste(img, mask=img.split()[3])
    img_rgb.save(output_path, "PNG")
    print(f"  Created: {output_path}")
    return output_path


def main():
    print("Generating scene backgrounds...")
    print("=" * 50)
    paths = []
    for sid, title, subtitle, dark, accent in SCENES:
        path = create_scene_bg(sid, title, subtitle, dark, accent)
        paths.append(path)
    print(f"\nGenerated {len(paths)} backgrounds in: {OUTPUT_DIR}")
    return paths

if __name__ == "__main__":
    main()
