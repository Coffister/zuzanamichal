# Generates src/assets/wash-{1,2,3}.webp: python3 tools/wash-blobs.py src/assets
# Watercolour washes: a soft lobed outline, uneven pigment inside (mottling and
# pale "blooms" ringed by a little darker pigment), one side fading out.
import numpy as np, sys
from PIL import Image, ImageFilter

def noise(n, size, seed):
    rng = np.random.default_rng(seed)
    g = (rng.random((n, n)) * 255).astype(np.uint8)
    return np.asarray(Image.fromarray(g).resize((size, size), Image.BICUBIC), dtype=np.float32) / 255

def blur(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255

def wash(seed, size=640, lobes=3):
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    field = np.zeros((size, size), np.float32)
    for _ in range(lobes):
        cx, cy = rng.uniform(0.38, 0.62, 2)
        r = rng.uniform(0.2, 0.29)
        sx, sy = rng.uniform(0.85, 1.2, 2)
        field = np.maximum(field, 1 - np.sqrt(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2) / r)
    field += (noise(5, size, seed + 1) - 0.5) * 0.2 + (noise(14, size, seed + 2) - 0.5) * 0.05
    field -= np.clip(np.hypot(x - 0.5, y - 0.5) - 0.3, 0, None) * 6
    m = blur(np.clip((field - 0.1) / 0.05, 0, 1), 2)

    # one side of the wash thins out to nothing, as where the brush ran dry
    ang = rng.uniform(0, 2 * np.pi)
    side = (x - 0.5) * np.cos(ang) + (y - 0.5) * np.sin(ang)
    m *= np.clip(0.75 - side * 2.6, 0, 1) ** 1.2 * 0.6 + 0.4 * np.clip(0.55 - side * 3, 0, 1)

    # uneven pigment: cloudy mottling, coarse and fine
    dens = 0.35 + 0.45 * noise(7, size, seed + 3) + 0.2 * noise(22, size, seed + 4)
    # blooms: irregular pale patches where water pushed the pigment out, the
    # pushed pigment drying as a faint darker rim around them
    bloom = np.clip((noise(9, size, seed + 5) + 0.25 * noise(30, size, seed + 6) - 0.7) / 0.14, 0, 1)
    bloom = blur(bloom, 3)
    rim = np.clip(blur(bloom, 7) - bloom, 0, 1) * 2.2
    dens = dens * (1 - 0.65 * bloom) + 0.3 * rim
    # a little extra pigment where the wash dried at its edge
    edge = np.clip(m - blur(m, 10), 0, 1) * 1.6

    a = np.clip(m * dens + edge * 0.35, 0, 1) * (m > 0.01)
    rgba = np.zeros((size, size, 4), np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 150, 192, 235
    rgba[..., 3] = (blur(a, 1.2) * 255).astype(np.uint8)
    return Image.fromarray(rgba)

out = sys.argv[1]
for i, seed in enumerate([11, 42, 77]):
    wash(seed, lobes=3 + i % 2).save(f"{out}/wash-{i + 1}.webp", quality=80)
