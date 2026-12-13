# Generates src/assets/wash-{1,2,3}.webp: python3 tools/wash-blobs.py src/assets
# Watercolour blobs: irregular lobed shape, pigment pooled at the edges, faint granulation.
import numpy as np, sys
from PIL import Image, ImageFilter

def noise(n, size, seed):
    rng = np.random.default_rng(seed)
    g = (rng.random((n, n)) * 255).astype(np.uint8)
    return np.asarray(Image.fromarray(g).resize((size, size), Image.BICUBIC), dtype=np.float32) / 255

def blob(seed, size=640, lobes=3):
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    field = np.zeros((size, size), np.float32)
    for _ in range(lobes):
        cx, cy = rng.uniform(0.35, 0.65, 2)
        r = rng.uniform(0.2, 0.3)
        sx, sy = rng.uniform(0.8, 1.25, 2)
        d = np.sqrt(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2)
        field = np.maximum(field, 1 - d / r)
    # wobbly, soft-ish edge
    field += (noise(5, size, seed + 1) - 0.5) * 0.28 + (noise(16, size, seed + 2) - 0.5) * 0.07
    field -= np.clip(np.hypot(x - 0.5, y - 0.5) - 0.3, 0, None) * 6  # nothing reaches the image edge
    m = np.clip((field - 0.1) / 0.06, 0, 1)
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2)), np.float32) / 255
    # pigment pools at the edge: band just inside the border
    inner = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14)), np.float32) / 255
    edge = np.clip(m - inner, 0, 1) * 2.2
    body = 0.55 + 0.25 * noise(5, size, seed + 3) + 0.12 * noise(40, size, seed + 4)
    a = np.clip(m * body + edge * 0.5, 0, 1) * m
    rgba = np.zeros((size, size, 4), np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 165, 200, 236
    rgba[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(rgba)

out = sys.argv[1]
for i, seed in enumerate([11, 42, 77]):
    blob(seed, lobes=3 + i % 2).save(f"{out}/wash-{i + 1}.webp", quality=80)
