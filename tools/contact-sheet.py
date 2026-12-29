# 从成片 MP4 抽关键帧并拼成联系图（验收用）
# 用法： python tools/contact-sheet.py renders/xiaoyang-newyear-2027-v2.mp4 renders/preview/keyframes-v2.png
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FFMPEG = os.path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe")

# 任务书 11.1 要求的时间点（秒）
TIMES = [
    (0, "0s  opening town + tower"),
    (4, "4s  far tower (same asset)"),
    (5, "5s  lamb appears"),
    (6.5, "6.5s ready to go"),
    (7.5, "7.5s turned / start walk"),
    (8.5, "8.5s walking"),
    (9.5, "9.5s nearing tower"),
    (10.5, "10.5s arriving"),
    (11.5, "11.5s at tower steps"),
    (12.5, "12.5s stopped, looking up"),
    (14, "14s countdown"),
    (15, "15s bell gold -> fireworks"),
    (17, "17s 2027 climax"),
    (22, "22s red envelope"),
    (24, "24s envelope opens"),
    (26, "26s final blessing"),
]


def main():
    video = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "renders", "xiaoyang-newyear-2027-v2.mp4")
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "renders", "preview", "keyframes-v2.png")
    cols = 4
    tw, th = 360, 640
    rows = (len(TIMES) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw, rows * (th + 28)), (10, 14, 30))
    draw = ImageDraw.Draw(sheet)
    tmpdir = tempfile.mkdtemp(prefix="keyframes-")
    for i, (t, label) in enumerate(TIMES):
        png = os.path.join(tmpdir, f"t{t}.png")
        subprocess.run(
            [FFMPEG, "-y", "-v", "error", "-ss", str(t), "-i", video, "-frames:v", "1", "-vf", f"scale={tw}:{th}", png],
            check=True,
        )
        im = Image.open(png).convert("RGB")
        x = (i % cols) * tw
        y = (i // cols) * (th + 28)
        sheet.paste(im, (x, y))
        draw.text((x + 8, y + th + 6), label, fill=(255, 230, 180))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    sheet.save(out)
    print("wrote", out)


if __name__ == "__main__":
    main()
