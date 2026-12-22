"""Remove baked-in celestial bodies from the time-of-day paintings.

The original animation supplies the palette and scenery. The browser draws a
single moving sun or moon over the resulting frames.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--output", type=Path, required=True)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
source = Image.open(root / "public/ayutthaya-cycle.gif")
frames = []
for i in range(0, 20, 2):
    source.seek(i)
    frames.append(source.convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS))
centers = [(172, 180), (294, 132), (414, 90), (534, 62), (654, 54),
           (772, 62), (894, 90), (1014, 130), (1090, 98), (918, 98)]

def far_from(x, y, center, radius=60):
    return (x-center[0])**2 + (y-center[1])**2 > radius**2

def match_palette(src, dst, a, b):
    # Fit each source color channel to the destination sky outside both discs.
    samples = [(src.getpixel((x,y)), dst.getpixel((x,y)))
               for y in range(3, 330, 7) for x in range(3, 1280, 9)
               if far_from(x,y,a) and far_from(x,y,b)]
    tables = []
    for channel in range(3):
        n = len(samples)
        sx = sum(s[channel] for s, _ in samples)
        sy = sum(d[channel] for _, d in samples)
        sxx = sum(s[channel]**2 for s, _ in samples)
        sxy = sum(s[channel]*d[channel] for s, d in samples)
        slope = (n*sxy-sx*sy) / max(1, n*sxx-sx*sx)
        intercept = (sy-slope*sx)/n
        tables.extend(max(0,min(255,round(slope*v+intercept))) for v in range(256))
    return src.point(tables)

args.output.mkdir(parents=True, exist_ok=True)
for i, frame in enumerate(frames):
    cx, cy = centers[i]
    candidates = [j for j in range(10) if
                  (centers[j][0]-cx)**2+(centers[j][1]-cy)**2 > 120**2]
    j = min(candidates, key=lambda k: abs(k-i))
    replacement = match_palette(frames[j], frame, centers[i], centers[j])
    mask = Image.new("L", frame.size)
    ImageDraw.Draw(mask).ellipse((cx-48,cy-48,cx+48,cy+48),fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(4))
    ImageDraw.Draw(mask).ellipse((cx-34,cy-34,cx+34,cy+34),fill=255)
    Image.composite(replacement, frame, mask).save(args.output / f"{i:02}.webp",
                                                   "WEBP", quality=86, method=6)
