"""Génère les fonds nettoyés et masques des cascades animées (décor 0.30) à partir de l'illustration d'une carte.

Même méthode que les cascades de la Clairière et de la Vallée : pour chaque cascade, un rideau (quadrilatère) et un bassin
(ellipse) mesurés en pixels de l'image native ; le fond est l'intérieur peint adouci par un flou normalisé
(flou(image × masque) / flou(masque)), qui efface les filets figés sans aspirer la couleur des rochers.
Usage : python3 scripts/make-falls.py   (écrit meta/art/engine/decor/fall-<carte>-<id>-*.{webp,png})
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
DECOR = ROOT / 'meta/art/engine/decor'

FALLS = {
    'garden': {
        'image': ROOT / 'meta/art/engine/arena-map.webp',
        'falls': [
            {'id': 'haut-gauche', 'box': [96, 288, 124, 138], 'curtain': [(128, 302), (178, 302), (179, 383), (127, 383)], 'pool': {'impact': (158, 394), 'rx': 40, 'flat': .32}},
            {'id': 'arche', 'box': [36, 592, 84, 116], 'curtain': [(55, 603), (86, 603), (87, 676), (54, 676)], 'pool': {'impact': (80, 688), 'rx': 26, 'flat': .38}},
            {'id': 'droite', 'box': [724, 872, 128, 138], 'curtain': [(783, 888), (833, 888), (834, 963), (782, 963)], 'pool': {'impact': (798, 974), 'rx': 48, 'flat': .32}},
        ],
    },
}


def mask_layer(size, draw_fn, feather):
    m = Image.new('L', size, 0)
    draw_fn(ImageDraw.Draw(m))
    return m.filter(ImageFilter.GaussianBlur(feather))


def normalized_blur(rgb, mask, radius):
    img = np.asarray(rgb, dtype=np.float32) / 255
    a = np.asarray(mask, dtype=np.float32) / 255
    def blur(arr):
        return np.asarray(Image.fromarray(np.uint8(np.clip(arr, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32) / 255
    den = blur(a) + 1e-4
    out = np.stack([blur(img[..., c] * a) / den for c in range(3)], -1)
    return Image.fromarray(np.uint8(np.clip(out, 0, 1) * 255))


def export(board, spec):
    src = Image.open(spec['image']).convert('RGB')
    for f in spec['falls']:
        x0, y0, w, h = f['box']
        crop = src.crop((x0, y0, x0 + w, y0 + h))
        rel = lambda p: (p[0] - x0, p[1] - y0)
        curtain = mask_layer((w, h), lambda d: d.polygon([rel(p) for p in f['curtain']], fill=255), 1.2)
        ix, iy = rel(f['pool']['impact'])
        rx = f['pool']['rx'] * 1.08
        ry = max(4, f['pool']['rx'] * f['pool']['flat'] * 1.35)
        pool = mask_layer((w, h), lambda d: d.ellipse([ix - rx, iy - ry, ix + rx, iy + ry], fill=255), 2)
        pool = ImageChops.subtract(pool, curtain.point(lambda v: v * .6))
        for name, m, radius in (('curtain', curtain, 4), ('pool', pool, 5)):
            base = normalized_blur(crop, m, radius)
            base.putalpha(m)
            stem = f'fall-{board}-{f["id"]}-{name}'
            base.save(DECOR / f'{stem}.webp', quality=88, method=6)
            mk = Image.new('RGBA', (w, h), (255, 255, 255, 0))
            mk.putalpha(m)
            mk.save(DECOR / f'{stem}-mask.png', optimize=True)
            print('écrit', stem, m.getbbox())


if __name__ == '__main__':
    for board, spec in FALLS.items():
        export(board, spec)
