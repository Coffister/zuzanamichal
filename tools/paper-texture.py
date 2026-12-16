# Generates src/assets/paper.webp and grain.webp: python3 tools/paper-texture.py src/assets
# Both tile seamlessly: the noise is shaped in Fourier space, which is periodic.
import numpy as np, sys
from PIL import Image

def shaped(size, seed, lo, hi, stretch=1.0, angle=0.0):
    """White noise band-passed to wavelengths lo..hi px; stretch > 1 draws it into fibres along angle."""
    rng = np.random.default_rng(seed)
    f = np.fft.fft2(rng.standard_normal((size, size)))
    fy, fx = np.meshgrid(np.fft.fftfreq(size), np.fft.fftfreq(size), indexing="ij")
    c, s = np.cos(angle), np.sin(angle)
    u, v = fx * c + fy * s, (-fx * s + fy * c) * stretch
    r = np.hypot(u, v) * size  # cycles per tile
    band = np.exp(-((np.log(np.maximum(r, 1e-6)) - np.log(size / ((lo + hi) / 2))) ** 2) / 0.5)
    band[r < size / hi / 2] = 0
    n = np.real(np.fft.ifft2(f * band))
    return n / n.std()

out = sys.argv[1]
size = 384
paper = np.array([250, 247, 239], np.float32)  # --paper #FAF7EF
lum = (
    shaped(size, 1, 60, 160) * 2.2           # cloudy mottling
    + shaped(size, 2, 6, 14, 5, 0.4) * 1.6   # fibres, two directions
    + shaped(size, 3, 6, 14, 5, -1.1) * 1.3
    + shaped(size, 4, 1.5, 3) * 1.8          # tooth
)
rgb = np.clip(paper + lum[..., None] * np.array([1, 1, 1.15]), 0, 255).astype(np.uint8)
Image.fromarray(rgb).save(f"{out}/paper.webp", quality=88, method=6)

# Film grain for the whole screen: light and dark specks on transparency.
g = shaped(160, 5, 1.2, 2.5)
a = np.clip(np.abs(g) * 16, 0, 255)
grain = np.zeros((160, 160, 4), np.uint8)
grain[..., :3] = np.where(g[..., None] > 0, [255, 252, 245], [90, 70, 50])  # warm, not grey
grain[..., 3] = a
Image.fromarray(grain).save(f"{out}/grain.webp", quality=60, method=6)
