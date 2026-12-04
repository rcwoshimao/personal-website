"""Cut a large image into Deep Zoom (DZI) tiles for the OpenSeadragon viewer (notes-map.html).

Usage: python3 scripts/make-dzi.py <image> <name>
  e.g. python3 scripts/make-dzi.py scripts/map-sources/cse20.png cse20
Writes public/maps/<name>.dzi and public/maps/<name>_files/<level>/<col>_<row>.webp
"""
import math
import shutil
import sys
from pathlib import Path

from PIL import Image

Image.MAX_IMAGE_PIXELS = None  # concept maps are ~80 MP, above Pillow's bomb warning

TILE = 254
OVERLAP = 1
FMT = "webp"
QUALITY = 85

src, name = sys.argv[1], sys.argv[2]
out = Path(__file__).resolve().parent.parent / "public" / "maps"
tiles_dir = out / f"{name}_files"
if tiles_dir.exists():
    shutil.rmtree(tiles_dir)

img = Image.open(src).convert("RGB")
W, H = img.size
max_level = math.ceil(math.log2(max(W, H)))

level_img = img
for level in range(max_level, -1, -1):
    scale = 2 ** (max_level - level)
    lw, lh = max(1, math.ceil(W / scale)), max(1, math.ceil(H / scale))
    if level_img.size != (lw, lh):
        # halve the previous level rather than resampling from full size each time
        level_img = level_img.resize((lw, lh), Image.LANCZOS)
    d = tiles_dir / str(level)
    d.mkdir(parents=True)
    for col in range(math.ceil(lw / TILE)):
        for row in range(math.ceil(lh / TILE)):
            x0 = col * TILE - (OVERLAP if col else 0)
            y0 = row * TILE - (OVERLAP if row else 0)
            x1 = min(lw, (col + 1) * TILE + OVERLAP)
            y1 = min(lh, (row + 1) * TILE + OVERLAP)
            level_img.crop((x0, y0, x1, y1)).save(d / f"{col}_{row}.{FMT}", quality=QUALITY)

(out / f"{name}.dzi").write_text(
    f'<?xml version="1.0" encoding="UTF-8"?>\n'
    f'<Image xmlns="http://schemas.microsoft.com/deepzoom/2008" Format="{FMT}" '
    f'Overlap="{OVERLAP}" TileSize="{TILE}"><Size Width="{W}" Height="{H}"/></Image>\n'
)
print(f"{name}: {W}x{H}, {max_level + 1} levels")
