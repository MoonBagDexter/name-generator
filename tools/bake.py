"""Turn the green-sleeve jacket photos into one cut-out WebP per sleeve colour, plus a fold-shading layer.
Usage: bake.py <art folder with raw/ and ref/> <assets folder>"""
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ART, OUT = sys.argv[1], sys.argv[2]
COLOURS = {'burgundy': (112, 22, 42), 'white': (240, 238, 231), 'navy': (27, 39, 84), 'black': (34, 35, 40), 'gray': (132, 135, 143)}
GLOSS = {'black': .85, 'navy': .7, 'burgundy': .62, 'gray': .5, 'white': .3}

def view(name):
    im = np.asarray(Image.open(f'{ART}/raw/{name}.png').convert('RGB')).astype(float)
    h, w = im.shape[:2]
    ref = np.asarray(Image.open(f'{ART}/ref/{name}.png').convert('RGB').resize((w, h))).astype(float)
    # Background = near-white area touching the border. The drawing's silhouette protects white stripes at the edge.
    lab, _ = nd.label(im.min(2) > 228)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    rl, _ = nd.label(ref.min(2) > 250)
    solid = nd.binary_erosion(rl != rl[0, 0], iterations=9)
    fg = ~np.isin(lab, list(edge)) | solid
    fg = nd.binary_closing(np.pad(fg, 12), np.hypot(*np.ogrid[-9:10, -9:10]) <= 9)[12:-12, 12:-12]
    # Closing must not fill the gap between sleeve and body
    fg &= ~(np.isin(lab, list(edge)) & (rl == rl[0, 0]))
    fg = nd.binary_opening(fg, iterations=2)
    fl, n = nd.label(fg)
    fg = fl == 1 + np.argmax(nd.sum(fg, fl, range(1, n + 1)))
    core = nd.binary_erosion(fg, iterations=2)
    # Edge pixels take the colour of the cloth just inside, so no white halo is left
    idx = nd.distance_transform_edt(~core, return_distances=False, return_indices=True)
    im = np.where(core[..., None], im, im[idx[0], idx[1]])
    alpha = np.clip(nd.gaussian_filter(nd.binary_erosion(fg).astype(float), .9), 0, 1)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    m = np.clip((g - np.maximum(r, b)) / (g + 1) / .3, 0, 1)
    shade, spec = np.clip((g - r) / 165, 0, 1.3), r
    base = np.stack([r, np.minimum(g, np.maximum(r, b)), b], 2)
    a8 = (alpha * 255).astype(np.uint8)
    for c, rgb in COLOURS.items():
        sleeve = np.array(rgb) * (shade ** (.6 if c == 'white' else .85))[..., None] + GLOSS[c] * spec[..., None]
        out = np.clip(base * (1 - m[..., None]) + sleeve * m[..., None], 0, 255).astype(np.uint8)
        Image.fromarray(np.dstack([out, a8])).save(f'{OUT}/{name}-{c}.webp', quality=84, method=6)
    # Folds, as see-through black and white, laid over the patches at run time
    lum = nd.gaussian_filter(np.where(m > .5, g / 177, base.mean(2) / np.median(base.mean(2)[core & (m < .1)])), 5)
    loc = lum / np.maximum(nd.gaussian_filter(lum, 90), .2)
    k = np.clip((loc - 1) * .75, -.38, .3) * alpha
    Image.fromarray(np.dstack([np.repeat(np.where(k > 0, 255, 0)[..., None], 3, 2).astype(np.uint8), (np.abs(k) * 255).astype(np.uint8)])).resize((627, 627)).save(f'{OUT}/{name}-folds.webp', quality=70)

def texture(name):
    # Threads as see-through black and white, so they can be laid over any colour
    t = np.asarray(Image.open(f'{ART}/raw/{name}.png').convert('L')).astype(float)
    k = np.clip((t - t.mean()) / t.std() * (.11 if name == 'chenille' else .15), -.4, .3)
    Image.fromarray(np.dstack([np.repeat(np.where(k > 0, 255, 0)[..., None], 3, 2).astype(np.uint8), (np.abs(k) * 255).astype(np.uint8)])).save(f'{OUT}/{name}.webp', quality=80)

if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex:
        list(ex.map(view, ['front', 'back', 'right']))
        list(ex.map(texture, ['chenille', 'satin']))
