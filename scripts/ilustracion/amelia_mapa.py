"""The world that the last flight of “Amelia” crosses, painted: deserts, jungles, mountains and sea. And the clouds that pass over it.
python scripts/ilustracion/amelia_mapa.py public/illustrations/amelia [--draft] (needs Chrome, Pillow and public/maps/flight-land.svg)
The coast and the projection are those of scripts/build-flight-land.mjs and lib/last-flight.ts: if they change, paint it again.
It has no names, no lines and no light: the page draws them on top (components/encounter/amelia/)."""
import importlib, math, os, pathlib, random, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ref_f import *
from sharon_b import clip
motel = importlib.import_module('blue-motel')
Z = 3; W, H = 1000*Z, 460*Z
motel.W, motel.H = W, H
ALL = B(-9, -9, W+18, H+18)
class Scene(motel.Room):
    def __init__(s, seed): super().__init__(W, H, seed)
merc = lambda lat: math.log(math.tan(math.pi/4+math.radians(lat)/2))
def at(lon, lat):
    """From longitude and latitude to the painting"""
    return (500+171*math.radians((lon-32.5+180) % 360-180))*Z, (230-171*(merc(lat)-merc(13)))*Z
def ll(*p): return [at(*q) for q in p]

def coast():
    d = re.search(r'id="l" d="([^"]+)"', pathlib.Path('public/maps/flight-land.svg').read_text(encoding='utf8')).group(1)
    return re.sub(r'-?\d+(?:\.\d+)?', lambda m: f'{float(m[0])*Z:.0f}', d)

# Where each kind of country is, by longitude and latitude. Painted in this order, the last on top.
LANDS = [
  # the cold north, and the grass
  ('#8c9a62', '#5f7350', [(-170, 75), (190, 75), (190, 48), (100, 46), (60, 46), (0, 44), (-60, 42), (-100, 44), (-170, 50)]),
  ('#6f8f5c', '#45674e', [(-10, 58), (20, 62), (45, 60), (48, 50), (25, 46), (-2, 42), (-10, 48)]),
  ('#6a8a58', '#42624b', [(-95, 47), (-70, 47), (-72, 40), (-80, 30), (-92, 30), (-97, 38)]),
  ('#c8a45c', '#93703f', [(-106, 48), (-96, 48), (-97, 32), (-104, 31), (-108, 40)]),
  ('#d8955a', '#96533f', [(-122, 40), (-110, 42), (-103, 34), (-102, 24), (-108, 22), (-117, 30), (-120, 34)]),
  ('#5c8452', '#35604a', [(-105, 21), (-95, 20), (-86, 22), (-82, 10), (-78, 7), (-84, 8), (-95, 14)]),
  # South America: jungle, then grass
  ('#3f7550', '#1f4c42', [(-79, 8), (-62, 9), (-50, 3), (-44, -4), (-50, -14), (-62, -17), (-74, -14), (-80, -3)]),
  ('#a79a58', '#6f6d44', [(-64, -18), (-44, -6), (-34, -7), (-38, -18), (-50, -30), (-62, -42), (-72, -42)]),
  ('#d39a5e', '#8f5a42', [(-46, -3), (-36, -4), (-36, -9), (-44, -12)]),
  # Africa: sand, grass, jungle, grass, sand
  ('#e2ae68', '#b06a48', [(-20, 34), (10, 36), (36, 33), (40, 17), (20, 15), (-20, 15)]),
  ('#c9a255', '#8f7040', [(-20, 15.5), (15, 15), (40, 16), (52, 12), (44, 2), (20, 8), (-14, 8)]),
  ('#7f9452', '#4f6c45', [(-16, 10), (10, 10), (34, 8), (40, -4), (36, -18), (14, -14), (6, 5)]),
  ('#3c7250', '#1e4a42', [(-10, 7), (8, 7), (28, 5), (30, -5), (14, -7), (8, 2)]),
  ('#c98c55', '#8a4f3d', [(10, -16), (26, -18), (26, -30), (17, -32)]),
  # Arabia, Persia and the Indus
  ('#e0a05f', '#a25d45', [(34, 32), (48, 31), (57, 25), (60, 20), (52, 12), (43, 12), (36, 24)]),
  ('#cf9257', '#8d5340', [(46, 38), (64, 38), (72, 30), (70, 23), (60, 25), (50, 30)]),
  # India and the east
  ('#b89b52', '#7a6a42', [(69, 28), (80, 30), (88, 25), (84, 18), (78, 7), (72, 18)]),
  ('#d3a968', '#946448', [(76, 46), (112, 46), (108, 38), (90, 36), (76, 38)]),
  ('#b9977c', '#7a5d62', [(74, 37), (100, 36), (100, 29), (88, 28), (78, 32)]),
  ('#5f8b55', '#38634b', [(100, 36), (124, 36), (124, 24), (108, 20), (98, 27)]),
  ('#3d7a54', '#1d4f46', [(91, 27), (110, 22), (112, 8), (128, 14), (152, 0), (155, -12), (120, -11), (94, 0), (90, 18)]),
  # Australia
  ('#cc7447', '#873c38', [(112, -18), (130, -14), (142, -18), (146, -30), (130, -33), (112, -36)]),
  ('#8f9a55', '#5c6e46', [(128, -10), (146, -9), (155, -26), (150, -40), (143, -34), (143, -18), (132, -14)]),
]
# The great ranges: a line along the top, and how high they stand
RANGES = [(1.5, [(-123, 50), (-117, 46), (-112, 42), (-106, 38), (-105, 33), (-104, 26), (-99, 19)]), (1, [(-122, 42), (-119, 37), (-116, 32)]), (.6, [(-84, 34), (-78, 39), (-73, 44)]),
  (1.7, [(-76, 7), (-78, -2), (-76, -10), (-69, -17), (-68, -26), (-71, -36)]), (.9, [(-8, 31), (0, 34), (9, 36)]), (1, [(6, 45), (11, 47), (16, 47)]), (.9, [(40, 42), (48, 41)]),
  (1.1, [(36, 5), (39, 10), (39, 15)]), (.8, [(30, -3), (35, -3), (36, -8)]), (.7, [(6, 23), (10, 24)]), (.6, [(17, 21), (20, 20)]), (.9, [(44, 15), (43, 20), (39, 26)]), (1.1, [(46, 35), (52, 31), (58, 28)]),
  (1, [(67, 26), (69, 31), (72, 35)]), (2.1, [(74, 35), (80, 31), (87, 28), (95, 29)]), (1.3, [(76, 42), (86, 43)]), (1, [(94, 24), (95, 20), (94, 17)]), (.9, [(98, 19), (99, 13), (102, 5)]),
  (.8, [(97, 4), (101, -2), (104, -5)]), (.7, [(106, -7), (111, -8), (115, -8.4)]), (.8, [(114, 4), (116, 1)]), (1.4, [(134, -3.6), (140, -4.8), (146, -7)]), (.8, [(146, -19), (151, -28), (148, -36)])]

def ragged(q, e):
    """No country changes along a ruler: its edge goes in and out"""
    return [(x0+(x1-x0)*t+R(-e, e), y0+(y1-y0)*t+R(-e, e)) for (x0, y0), (x1, y1) in zip(q, q[1:]+q[:1]) for n in [max(1, int(math.dist((x0, y0), (x1, y1))/46))] for t in [i/n for i in range(n)]]

def world():
    a = Scene(7); land = coast(); X = lambda c, e='': f'<path d="{land}" {e} fill="{c}"/>'
    # the sea: lighter where the sun comes from, and near every coast
    a.add(fill(ALL, '#2f6a7b')); a.shade(ALL, '#16405a', (W*.1, H), (W*.55, H*.1), .95); a.shade(ALL, '#174660', (W, H*.1), (W*.72, H*.5), .9); a.shade(ALL, '#5f9a9a', (W*.5, -60), (W*.5, H*.55), .55)
    for c, k in ((at(-45, 15), '#4d8f95'), (at(65, 10), '#4f9790'), (at(165, 5), '#27607a'), (at(85, -22), '#1c4a62')): a.glow(c, 420, k, .8, 240)
    for w, o in ((52, .07), (36, .09), (20, .14), (8, .3)): a.add(f'<path d="{land}" fill="none" stroke="#8fc4b4" stroke-width="{w}" stroke-linejoin="round" opacity="{o}"/>')
    for _ in range(620):
        x, y, l = R(0, W), R(0, H), R(12, 34); a.add(brush([(x-l, y), (x-l*.4, y-R(2, 4)), (x+l*.3, y+R(0, 2)), (x+l, y-R(1, 3))], R(1.4, 2.8), random.choice(['#a8d0c2', '#7fb5b4', '#123a52', '#123a52', '#5fa0a4']), f'opacity="{R(.16, .42):.2f}"'))
    # its shadow on the water, and the land
    a.add(X('#0f3348', 'transform="translate(5 9)" opacity=".7"'), X('#a89658'))
    def country():
        for c, d, p in LANDS:
            q = ll(*p) if p[0][0] != -170 else [(-20, -20), (W+20, -20), (W+20, at(0, 47)[1]), (at(100, 46)[0], at(0, 45)[1]), (at(40, 46)[0], at(0, 47)[1]), (at(-60, 44)[0], at(0, 43)[1]), (at(-110, 47)[0], at(0, 47)[1]), (-20, at(0, 50)[1])]
            q = ragged(q, 15); g = curve(q); xs = [x for x, _ in q]; ys = [y for _, y in q]; m = (sum(xs)/len(q), sum(ys)/len(q))
            # the edges dissolve in grain, like everything in the house style
            for k, o in ((58, .38), (36, .5), (17, .62)):
                e = curve([(x+(x-m[0])/(math.dist((x, y), m) or 1)*k+R(-8, 8), y+(y-m[1])/(math.dist((x, y), m) or 1)*k+R(-8, 8)) for x, y in q]); a.shade(e, c, (min(xs), m[1]), (max(xs), m[1]), o, o)
            a.add(fill(g, c)); a.shade(g, d, (max(xs), max(ys)), ((min(xs)+max(xs))/2, (min(ys)+max(ys))/2), .8)
        # dunes
        for x0, x1, y0, y1, n, c in ((-16, 35, 17, 31, 190, ('#f4cf8e', '#b9774d', '#c98a55')), (42, 56, 15, 28, 60, ('#f2c484', '#a9644a')), (116, 140, -31, -19, 90, ('#e59a62', '#93443a')), (-117, -105, 27, 37, 36, ('#efb878', '#9f5b43')), (68, 73, 24, 29, 14, ('#eec183', '#9a6244')), (80, 108, 38, 44, 40, ('#edcb92', '#a3714f'))):
            for _ in range(n):
                x, y = at(R(x0, x1), R(y0, y1)); l = R(13, 32); a.add(brush([(x-l, y+4), (x-l*.3, y-5), (x+l*.4, y-3), (x+l, y+5)], R(2.4, 5), random.choice(c), 'opacity=".62"', taper=(.1, .1)))
        # trees, seen from very high
        for x0, x1, y0, y1, n in ((-77, -50, -13, 6, 260), (9, 29, -5, 5, 130), (-12, 4, 5, 8, 20), (92, 108, 10, 25, 90), (95, 105, -5, 5, 34), (109, 118, -3, 5, 40), (132, 150, -9, -2, 64), (-92, -76, 32, 45, 60), (-5, 40, 48, 60, 80), (105, 118, 23, 32, 44), (-98, -84, 9, 19, 24), (-98, 40, 52, 60, 50)):
            for _ in range(n):
                x, y = at(R(x0, x1), R(y0, y1)); r = R(6, 13); a.add(fill(E(x+2.5, y+3.5, r, r*.8, 7), '#1b4038', 'opacity=".55"'), fill(E(x, y, r, r*.8, 7), random.choice(['#4b8257', '#3c704d', '#5c9160'])), fill(E(x-r*.25, y-r*.25, r*.5, r*.38, 6), '#8cb56c', 'opacity=".75"'))
        # bushes of the savannah
        for x0, x1, y0, y1, n in ((-14, 36, 9, 14, 120), (26, 38, -20, -6, 50), (72, 84, 12, 25, 60), (-60, -40, -28, -12, 70), (-104, -97, 34, 46, 30)):
            for _ in range(n): x, y = at(R(x0, x1), R(y0, y1)); a.add(fill(E(x, y, R(3, 6), R(2, 4), 6), random.choice(['#6e7f48', '#7f8a4c', '#5d7145']), 'opacity=".8"'))
        # the rivers that she writes about
        for p, w in (([(31.5, 31), (31, 27), (33, 24), (31, 20), (32.5, 15.6), (32, 9), (31, 4)], 8), ([(36, 11), (34, 13), (32.5, 15.6)], 5), ([(-11, 10), (-6, 13), (-3, 16.6), (0, 16.3), (3, 12), (6, 5)], 7), ([(-73, -4), (-64, -3), (-56, -2.4), (-50, 0)], 12), ([(-62, 7), (-64, 7.6), (-61, 9)], 6), ([(18, -4), (22, 1), (26, 1), (27, -6)], 8), ([(67.5, 24), (69, 28), (72, 32)], 7), ([(78, 29), (84, 25.6), (88, 23), (89, 22)], 8), ([(95, 16), (95, 21), (97, 25)], 6), ([(105.5, 10), (105, 15), (101, 20)], 6), ([(-89.5, 29), (-91, 34), (-90, 39), (-94, 45)], 7)):
            q = ll(*p); a.add(brush(q, w+4, '#2a5a60', 'opacity=".45"', taper=(.9, .3)), brush(q, w*.7, '#79b9b4', taper=(.9, .3)))
        x, y = at(14.3, 13.2); a.add(fill(E(x, y, 17, 12, 9), '#79b9b4'))
        # mountains: the left side has the light
        for s, line in RANGES:
            q = ll(*line); P = [((1-t)*u[0]+t*v[0], (1-t)*u[1]+t*v[1]) for u, v in zip(q, q[1:]) for t in [i/max(1, int(math.dist(u, v)/(15*s+5))) for i in range(max(1, int(math.dist(u, v)/(15*s+5))))]]
            for x, y in sorted(((x+R(-16, 16)*s, y+R(-11, 11)*s) for x, y in P+P), key=lambda p: p[1]):
                h = R(13, 25)*s**.7; b = h*.72; t = (x+R(-2, 2), y-h)
                a.add(fill(curve([(x-b*.6, y+3), (x+b*1.5, y+2), (x+b*.7, y+h*.3)]), '#4a3540', 'opacity=".3"'), fill(poly([(x-b, y+2), t, (x+b*.1, y+4)]), random.choice(['#d8b890', '#c9a07c', '#dcc4a2'])), fill(poly([(x+b*.1, y+4), t, (x+b, y+2)]), random.choice(['#7a5458', '#6b4a54'])))
                if s > 1.25 and h > 20: a.add(fill(poly([(t[0]-h*.22, t[1]+h*.32), t, (t[0]+h*.2, t[1]+h*.3), (t[0]+h*.02, t[1]+h*.42)]), '#fff6e2'))
        a.add(f'<path d="{land}" fill="none" stroke="#4b3a3c" stroke-width="5" opacity=".5"/>', f'<path d="{land}" fill="none" stroke="#f6e0b0" stroke-width="2" opacity=".75"/>')
    clip(a, land, country)
    return a

def clouds(out):
    """Four clouds, with nothing behind them: the page makes them pass"""
    from PIL import Image
    w, h = 480, 260; motel.W, motel.H = w*2, h*2
    for n, seed in enumerate((3, 8, 15, 26), 1):
        pictures = []
        for back in ('#ffffff', '#000000'):
            a = motel.Room(w*2, h*2, seed); a.add(fill(B(-9, -9, w*2+18, h*2+18), back)); L = []
            for i in range(11): x = 120+i*72+R(-20, 20); k = math.sin(math.pi*(i+.8)/12.6); L.append((x, h*1.22-R(10, 60)*k, R(50, 84)*(.45+.75*k)))
            for x, y, r in sorted(L, key=lambda p: p[1]): d = curve([(x+r*R(.9, 1.1)*math.cos(i*math.pi/5), y+r*.72*R(.9, 1.1)*math.sin(i*math.pi/5)) for i in range(10)]); a.add(fill(d, '#f3ead8')); a.shade(d, '#8fa3ac', (x+r*.4, y+r), (x-r*.1, y-r*.1), .9); a.shade(d, '#fffdf2', (x-r*.5, y-r), (x, y), .9)
            pictures.append(motel.paint(a.svg(), 1))
        # the same cloud on white and on black: the difference is what lets the light through
        import numpy as np
        u, v = (np.asarray(p, float) for p in pictures); al = 1-np.clip((u-v).mean(2)/255, 0, 1); c = np.where(al[..., None] > .02, v/np.maximum(al[..., None], .02), 0)
        im = Image.fromarray(np.dstack([np.clip(c, 0, 255), al*255]).astype('uint8'), 'RGBA'); im = im.crop(im.getbbox()); im.thumbnail((420, 420)); im.save(out/f'cloud-{n}.webp', quality=80, method=5); print('cloud', n, im.size)

if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); draft = '--draft' in sys.argv
    if 'clouds' not in sys.argv: im = motel.paint(world().svg(), 1); im.save(out/('world.png' if draft else 'world.webp'), **({} if draft else dict(quality=74, method=5)))
    if not draft or 'clouds' in sys.argv: clouds(out)
