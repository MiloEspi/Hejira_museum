"""The ground of "Refuge of the Roads": one place on the Gulf coast painted at seven sizes, and the whole Earth.
Every size has the same geography and the same light, and the middle of each one is made from the size before it,
so that the camera can go from one to the next without anybody noticing.

    python scripts/ilustracion/refuge.py public/illustrations/refuge [--draft] [earth|clouds|ground]

The coasts are those of public/maps. What is smaller than them (the beach, the town, the pier) is imagined."""
import json, math, os, random, sys, time
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
DRAFT = '--draft' in sys.argv
SIZE = 1024 if DRAFT else 2048
RADIUS = 6371008.0
SHORE = 85.0                                  # metres from the door of the station to the water
WIDTHS = [220 * 5 ** n for n in range(7)]     # metres that each painting covers: 220 m to 3,400 km

rgb = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], np.float32) / 255
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * (t[..., None] if isinstance(t, np.ndarray) and t.ndim == 2 else t)

# ───────── Geography ─────────

def topo(name, key):
    T = json.load(open(os.path.join(ROOT, 'public', 'maps', name), encoding='utf8')); s, t = T['transform']['scale'], T['transform']['translate']; arcs = []
    for a in T['arcs']:
        x = y = 0; out = []
        for d in a: x += d[0]; y += d[1]; out.append((x * s[0] + t[0], y * s[1] + t[1]))
        arcs.append(out)
    def ring(ix):
        r = []
        for i in ix: a = arcs[i] if i >= 0 else arcs[~i][::-1]; r += a[1:] if r else a
        return r
    polys = []
    def geo(g):
        if g['type'] == 'GeometryCollection': [geo(q) for q in g['geometries']]
        elif g['type'] == 'Polygon': polys.append([ring(r) for r in g['arcs']])
        elif g['type'] == 'MultiPolygon': polys.extend([ring(r) for r in p] for p in g['arcs'])
    geo(T['objects'][key]); return polys

# The middle of a straight piece of the coast of Mississippi. The station stands behind it.
_a, _b = (-88.89454254752548, 30.393454012030112), (-88.97350701537015, 30.390876832958327)
_mid = ((_a[0] + _b[0]) / 2, (_a[1] + _b[1]) / 2)
LON0, LAT0 = _mid[0], _mid[1] + SHORE / RADIUS * 180 / math.pi
_sa, _ca = math.sin(math.radians(LAT0)), math.cos(math.radians(LAT0))

def to_metres(lon, lat):
    """East and north of the station, as the camera sees them from straight above"""
    lo, la = np.radians(np.asarray(lon, float) - LON0), np.radians(np.asarray(lat, float)); c = np.cos(la)
    return RADIUS * c * np.sin(lo), RADIUS * (np.sin(la) * _ca - c * np.cos(lo) * _sa), np.sin(la) * _sa + c * np.cos(lo) * _ca
def to_lonlat(x, y):
    x, y = x / RADIUS, y / RADIUS; z = np.sqrt(np.maximum(0, 1 - x * x - y * y))
    return LON0 + np.degrees(np.arctan2(x, z * _ca - y * _sa)), np.degrees(np.arcsin(np.clip(y * _ca + z * _sa, -1, 1)))

# The water behind the town, traced by hand
BAY = [(-88.852,30.398),(-88.875,30.4035),(-88.9,30.4065),(-88.93,30.4115),(-88.96,30.4125),(-88.995,30.419),(-89.04,30.4215),(-89.045,30.427),(-89.0,30.431),(-88.965,30.428),(-88.93,30.4265),(-88.9,30.42),(-88.87,30.4185),(-88.84,30.408),(-88.822,30.39),(-88.812,30.366),(-88.838,30.366),(-88.846,30.387)]
CITIES = [(-90.08,29.96,15,1),(-89.09,30.385,6,.8),(-88.94,30.398,4.5,.7),(-88.55,30.38,5,.7),(-88.08,30.68,11,.95),(-87.22,30.44,8,.9),(-89.78,30.29,4,.6),(-91.15,30.45,10,.9),(-89.29,31.32,5,.7),(-90.19,32.3,9,.9),(-86.3,32.36,8,.9),(-86.8,33.52,14,1),(-84.39,33.75,20,1),(-95.37,29.76,24,1),(-96.8,32.8,24,1),(-90.05,35.14,14,1),(-82.46,27.95,14,1),(-81.66,30.33,12,.9),(-80.2,25.85,18,1),(-84.28,30.44,6,.7),(-92.02,30.22,6,.7),(-93.75,32.5,8,.8),(-92.29,34.74,9,.8),(-86.78,36.16,11,.9),(-81.38,28.54,12,.9),(-90.2,38.63,18,1),(-98.49,29.42,16,1),(-84.51,39.1,14,.9),(-94.58,39.1,16,.9),(-87.65,41.85,28,1)]
ROADS = [[(-91.15,30.45),(-90.6,30.1),(-90.08,29.98),(-89.78,30.28),(-89.4,30.36),(-89.09,30.43),(-88.9,30.452),(-88.55,30.43),(-88.08,30.66),(-87.6,30.62),(-87.22,30.49),(-86.5,30.72),(-85.3,30.74),(-84.28,30.47),(-83,30.4),(-81.7,30.32)],
         [(-89.09,30.385),(-89.12,30.8),(-89.29,31.32),(-89.7,31.8),(-90.19,32.3),(-90,33.6),(-90.05,35.1)], [(-88.08,30.7),(-87.8,31.2),(-86.9,31.8),(-86.3,32.36),(-86.7,33),(-86.8,33.5),(-85.6,33.6),(-84.4,33.75)],
         [(-89.78,30.28),(-89.65,30.7),(-89.29,31.32),(-88.7,32.36),(-87.55,33.2),(-86.8,33.5)], [(-88.08,30.7),(-88.4,31.4),(-88.7,32.36)]]
RIVERS = [ # width in metres
 (900,[(-90.05,35.15),(-90.6,34.5),(-91.1,33.4),(-90.95,32.4),(-91.4,31.5),(-91.6,31.0),(-91.2,30.5),(-91.0,30.1),(-90.5,30.03),(-90.2,29.93),(-90.0,29.95),(-89.95,29.8),(-89.75,29.62),(-89.45,29.35),(-89.25,29.05)]),
 (260,[(-88.6,30.36),(-88.62,30.5),(-88.73,30.7),(-88.77,30.98),(-88.75,31.2),(-88.9,31.6)]), (260,[(-89.55,30.19),(-89.62,30.35),(-89.72,30.5),(-89.82,30.75),(-89.85,31.1),(-90.1,31.8),(-89.9,32.4)]),
 (420,[(-88.0,30.68),(-87.95,30.9),(-87.98,31.15),(-87.8,31.4),(-87.5,31.8),(-87,32.35),(-86.5,32.4),(-86.2,32.6)]), (300,[(-87.98,31.15),(-88.1,31.6),(-87.9,32.3),(-87.85,33)]),
 (240,[(-88.93,30.42),(-88.98,30.5),(-89.05,30.62),(-89.1,30.8)]), (300,[(-87.05,30.55),(-87.25,31),(-87.1,31.4)]), (300,[(-85.0,29.75),(-85.05,30.3),(-84.9,30.7),(-85.1,31.6),(-85,32.4)]) ]

# ───────── Noise, the same at every size ─────────

def lattice(ix, iy, seed):
    h = (ix[None, :] * 374761393 + iy[:, None] * 668265263 + seed * 1442695041) & 0xFFFFFFFFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFFFFFFFFF; h = ((h ^ (h >> 16)) * 2246822519) & 0xFFFFFFFFFFFFFFF
    return ((h ^ (h >> 15)) % 65536).astype(np.float32) / 32767.5 - 1
def weights(u):
    i = np.floor(u).astype(np.int64); f = (u - i).astype(np.float32); lo = i.min() - 1; n = i.max() + 3 - lo; A = np.zeros((len(u), n), np.float32); r = np.arange(len(u))
    for k, w in enumerate(((1-f)**3/6, (3*f**3-6*f**2+4)/6, (-3*f**3+3*f**2+3*f+1)/6, f**3/6)): A[r, i - lo - 1 + k] = w
    return A, np.arange(lo, lo + n)
class Sheet:
    """A square of ground: x to the east, y to the north, in metres from the station"""
    def __init__(s, width, size):
        s.w, s.n, s.px = width, size, width / size; s.xs = (np.arange(size) + .5) * s.px - width / 2; s.ys = -s.xs; s.X, s.Y = np.meshgrid(s.xs.astype(np.float32), s.ys.astype(np.float32)); s.r = np.hypot(s.X, s.Y)
    def noise(s, lam, seed):
        A, ix = weights(s.xs / lam + seed * .37); B, iy = weights(s.ys / lam + seed * .71); return 2.1 * (B @ lattice(ix, iy, seed) @ A.T)
    def fbm(s, lam, seed, octaves=6, gain=.5, least=2.4):
        out = np.zeros((s.n, s.n), np.float32); g = 1; tot = 0
        for k in range(octaves):
            l = lam / 2.03 ** k; tot += g * g
            if l > s.px * least and l < s.w * 40: out += g * s.noise(l, seed + k)
            g *= gain
        return out / math.sqrt(tot)
    def pts(s, xy, k=1): return [((x / s.px + s.n / 2) * k, (s.n / 2 - y / s.px) * k) for x, y in xy]

def edt(inside, reach):
    """Distance in pixels to the nearest False, up to `reach`"""
    n = inside.shape[1]; idx = np.arange(n, dtype=np.float32)[None, :]; z = np.where(inside, -1e6, idx); left = idx - np.maximum.accumulate(z, 1); z = np.where(inside, 1e6, idx); right = np.minimum.accumulate(z[:, ::-1], 1)[:, ::-1] - idx
    g = np.minimum(np.minimum(left, right), reach + 1).astype(np.float32) ** 2; out = g.copy()
    for d in range(1, reach + 1): np.minimum(out[d:], g[:-d] + d * d, out=out[d:]); np.minimum(out[:-d], g[d:] + d * d, out=out[:-d])
    return np.sqrt(np.minimum(out, reach * reach))
def polydist(X, Y, P, sign=True):
    """Metres to a polygon, positive inside"""
    d = np.full(X.shape, 1e18); ins = np.zeros(X.shape, bool)
    for (x0, y0), (x1, y1) in zip(P, P[1:] + P[:1]):
        dx, dy = x1 - x0, y1 - y0; L = dx * dx + dy * dy
        if L == 0: continue
        t = np.clip(((X - x0) * dx + (Y - y0) * dy) / L, 0, 1); d = np.minimum(d, (X - x0 - t * dx) ** 2 + (Y - y0 - t * dy) ** 2)
        c = (y0 > Y) != (y1 > Y)
        if dy: ins ^= c & (X < dx * (Y - y0) / dy + x0)
    return np.sqrt(d) * np.where(ins, 1, -1)
def linedist(X, Y, P):
    d = np.full(X.shape, 1e18)
    for (x0, y0), (x1, y1) in zip(P, P[1:]): dx, dy = x1 - x0, y1 - y0; t = np.clip(((X - x0) * dx + (Y - y0) * dy) / (dx * dx + dy * dy), 0, 1); d = np.minimum(d, (X - x0 - t * dx) ** 2 + (Y - y0 - t * dy) ** 2)
    return np.sqrt(d)
def near_line(S, P, reach):
    """Metres to a line, up to `reach`, without losing the thin ones"""
    out = np.full((S.n, S.n), reach, np.float32); at = lambda v: int(np.clip(v, 0, S.n))
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        i0, i1, j0, j1 = at((min(x0, x1) - reach + S.w / 2) / S.px), at((max(x0, x1) + reach + S.w / 2) / S.px), at((S.w / 2 - max(y0, y1) - reach) / S.px), at((S.w / 2 - min(y0, y1) + reach) / S.px)
        if i1 <= i0 or j1 <= j0: continue
        X, Y = S.X[j0:j1, i0:i1], S.Y[j0:j1, i0:i1]; dx, dy = x1 - x0, y1 - y0; t = np.clip(((X - x0) * dx + (Y - y0) * dy) / (dx * dx + dy * dy), 0, 1); out[j0:j1, i0:i1] = np.minimum(out[j0:j1, i0:i1], np.hypot(X - x0 - t * dx, Y - y0 - t * dy))
    return out
def bend(P, step=9):
    """The same points, with the corners rounded"""
    out = []; Q = [P[0]] + list(P) + [P[-1]]
    for a, b, c, d in zip(Q, Q[1:], Q[2:], Q[3:]):
        n = max(1, int(math.dist(b, c) / step))
        for i in range(n): t = i / n; out.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return out + [tuple(P[-1])]

def crooked(P, seed, by, step):
    """A line traced by hand, with the bends that the hand left out"""
    out = []; r = random.Random(seed); ph = [r.uniform(0, 6.3) for _ in range(8)]; L = 0
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        d = math.hypot(x1 - x0, y1 - y0); n = max(1, int(d / step))
        for i in range(n):
            q = (L + d * i / n) / step; b = by * (math.sin(q * .9 + ph[0]) + .7 * math.sin(q * .43 + ph[1]) + .5 * math.sin(q * 1.9 + ph[2]) + 1.2 * math.sin(q * .17 + ph[3])); out.append((x0 + (x1 - x0) * i / n - (y1 - y0) / d * b, y0 + (y1 - y0) * i / n + (x1 - x0) / d * b))
        L += d
    return out + [P[-1]]
def winding(P, seed, by, wave):
    """A river: the points of the hand, rounded, and the bends that no hand would draw"""
    out = []; r = random.Random(seed); ph = [r.uniform(0, 6.3) for _ in range(6)]; L = 0; P = bend(P, wave / 6)
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        d = math.dist((x0, y0), (x1, y1)) or 1; q = L / wave * 6.283; k = .55 + .45 * math.sin(q * .13 + ph[4]); b = by * k * (math.sin(q + 1.6 * math.sin(q * .31 + ph[0]) + ph[1]) + .5 * math.sin(q * 1.7 + ph[2]) + .8 * math.sin(q * .37 + ph[3])); out.append((x0 - (y1 - y0) / d * b, y0 + (x1 - x0) / d * b)); L += d
    return out + [P[-1]]
def grow(a, n): return np.asarray(Image.fromarray(a.astype(np.float32)).resize((n, n), Image.BICUBIC))
def blur(a, r):
    """Works with floats, one channel or three"""
    if a.ndim == 3: return np.stack([blur(a[..., i], r) for i in range(3)], -1)
    n = a.shape; k = max(1, int(r / 3)); im = Image.fromarray(a.astype(np.float32)); s = im.resize((max(4, n[1] // k), max(4, n[0] // k)), Image.BOX); q = np.asarray(s); R = max(1, int(round(r / k)))
    for _ in range(3):
        for ax in (0, 1): c = np.cumsum(np.pad(q, [(R + 1, R) if i == ax else (0, 0) for i in (0, 1)], 'edge'), ax, dtype=np.float64); q = ((np.take(c, range(2*R+1, c.shape[ax]), ax) - np.take(c, range(0, c.shape[ax]-2*R-1), ax)) / (2*R+1)).astype(np.float32)
    return np.asarray(Image.fromarray(q).resize((n[1], n[0]), Image.BICUBIC))
def bilinear(img, u, v):
    h, w = img.shape[:2]; u = np.mod(u, w); v = np.clip(v, 0, h - 1.001); i, j = np.floor(u).astype(int), np.floor(v).astype(int); f, g = (u - i).astype(np.float32), (v - j).astype(np.float32); i1 = (i + 1) % w; i %= w
    if img.ndim == 3: f, g = f[..., None], g[..., None]
    return (img[j, i] * (1-f) + img[j, i1] * f) * (1-g) + (img[j+1, i] * (1-f) + img[j+1, i1] * f) * g

def tones(col, h, px, dark, light, strength=1, soft=.12):
    """The three planes of the house style: a height becomes base, shadow and an edge of light. The light comes from the west."""
    slope = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * px) + .35 * (np.roll(h, 1, 0) - np.roll(h, -1, 0)) / (2 * px); slope = slope * strength
    return mix(mix(col, dark, .85 * smooth(.28 - soft, .28 + soft, -slope)), light, .8 * smooth(.34 - soft, .34 + soft, slope))

# ───────── The whole Earth ─────────

EW, EH = (2048, 1024) if DRAFT else (4096, 2048)
SEA = [rgb(c) for c in ('#143a5c', '#1d5075', '#2f7290', '#64a3a4')]
BIOMES = [ # colour, blur in degrees, outline. From back to front.
 ('#e9ebe6',3,[(-180,-62),(180,-62),(180,-90),(-180,-90)]), ('#8d9a6d',4,[(-170,72),(180,74),(180,50),(-170,50)]), ('#a9a284',4,[(-170,75),(-60,75),(-60,64),(-110,62),(-170,66)]), ('#a9a284',4,[(30,78),(180,78),(180,67),(60,67),(30,68)]), ('#e6e8e3',2.5,[(-75,84),(-10,84),(-20,70),(-43,59),(-55,66),(-73,77)]),
 ('#6f8c55',4,[(-130,52),(-60,52),(-60,30),(-130,30)]), ('#93a583',2.5,[(-134,58),(-126,55),(-121,51),(-120.6,45),(-122.6,39.5),(-126,39),(-132,50)]), ('#b7a583',3,[(-128,58),(-116.5,53.5),(-111.5,47),(-105,41),(-104.4,34),(-112.5,37),(-114.5,43.5),(-120.5,51)]), ('#d2b46a',4,[(-115,54),(-100,52),(-96.6,46),(-96,36),(-98.6,33),(-103.6,34),(-104.6,45)]),
 ('#cf8f5c',3.5,[(-119,37),(-111.4,39),(-106,36),(-103,31),(-101,25),(-106,23),(-113,28),(-116.4,32)]), ('#c7a566',3,[(-103,33),(-98,34),(-97.6,27),(-100,22),(-104,24)]), ('#829a58',3,[(-96,36.6),(-82,37),(-76,37),(-80.6,30),(-80,25),(-84,29),(-95.6,28.8)]), ('#6f9150',3,[(-106,21),(-97,21),(-87,22),(-83,8),(-77,8),(-92,14)]), ('#6d9450',3,[(-86,24),(-65,20),(-60,10),(-75,17)]),
 ('#4f8250',5,[(-79,9),(-60,9),(-49,1),(-46,-8),(-56,-14),(-68,-15),(-78,-6)]), ('#a59b5a',5,[(-72,11),(-62,10),(-62,6),(-72,5)]), ('#b0994f',5,[(-46,-3),(-35,-5),(-39,-18),(-50,-22),(-60,-18),(-56,-13)]), ('#93a05c',4,[(-65,-20),(-48,-22),(-54,-36),(-64,-38)]), ('#c79f68',3,[(-71,-36),(-63,-38),(-66,-52),(-73,-52)]), ('#cc9a63',2,[(-81,-4),(-76,-8),(-69,-18),(-68,-28),(-71,-29),(-73,-17),(-80,-8)]),
 ('#d8ae6c',4,[(-18,32),(10,36),(35,31),(36,18),(20,13),(-18,15)]), ('#d3a368',4,[(35,32),(48,31),(60,24),(52,13),(42,13)]), ('#b39a55',3.5,[(-17,15),(37,14),(44,8),(35,7),(-10,9)]), ('#4c8050',4,[(-14,9),(10,7),(30,5),(30,-6),(12,-7),(7,3)]), ('#a89a56',5,[(12,-8),(38,-3),(41,-18),(33,-26),(14,-16)]), ('#cb9560',3.5,[(12,-17),(25,-20),(26,-29),(17,-32)]), ('#8ba05a',3,[(43,-13),(51,-14),(48,-26),(43,-24)]),
 ('#7f9a5e',4,[(-11,60),(40,60),(50,50),(30,44),(-9,42)]), ('#b7a05e',3,[(-9,42),(-1,42),(20,40),(40,40),(36,35),(-6,36)]), ('#c5a566',4,[(45,52),(85,52),(82,42),(55,36),(48,44)]), ('#cfa468',4,[(48,38),(75,38),(74,26),(56,25)]), ('#c99f69',4,[(75,48),(118,47),(110,38),(78,36)]), ('#c9b79b',3,[(75,37),(102,37),(100,29),(80,29)]), ('#a59c56',4,[(70,30),(88,26),(82,10),(75,9)]), ('#7f9a55',4,[(100,38),(123,41),(122,24),(105,20)]), ('#5a8a50',4,[(92,26),(110,22),(108,8),(98,5)]), ('#4f8350',4,[(94,7),(120,8),(152,-3),(150,-10),(105,-9)]),
 ('#c9874f',5,[(114,-20),(142,-17),(147,-28),(138,-33),(116,-31)]), ('#98985a',4,[(118,-12),(146,-12),(153,-26),(150,-38),(142,-38),(146,-24),(130,-16)]), ('#7d9a63',3,[(166,-34),(179,-37),(172,-47),(166,-46)]) ]
RANGES = [ # how high, how wide in degrees, and the crest
 (1,3.4,[(-150,62),(-138,60),(-126,54),(-117,50),(-113,46),(-108,42),(-106,38),(-105.6,35)]),(.8,2,[(-122,49),(-121.6,44),(-120,39),(-118,36)]),(.8,3,[(-108,31),(-105,26),(-102,21),(-97,18)]),(.45,2,[(-86,34),(-82,36.6),(-79,39.6),(-75,42),(-71,45)]),(1.2,2.6,[(-73,9),(-76,3),(-78,-3),(-76,-11),(-70,-17),(-67,-24),(-70,-33),(-72,-44),(-73,-50)]),
 (.8,2.4,[(-8,31.6),(0,34),(8,36)]),(.9,2.4,[(37,12),(39,8),(36,0),(34,-8)]),(.6,2.5,[(29,-31),(28,-28)]),(.9,2,[(-1,43),(2,42.6)]),(1,2.2,[(6,45),(10,46.6),(15,47),(20,44)]),(.9,2.6,[(30,38),(42,40),(48,36),(56,32)]),(1.5,3.2,[(70,36),(76,34),(84,29),(92,28),(98,28)]),(1,4.5,[(72,40),(84,43),(94,48),(108,53),(122,56),(140,62)]),(.6,2.2,[(60,52),(60,64)]),(.5,2.2,[(149,-37),(152,-30),(147,-20)]),(.9,1.6,[(138,-4),(146,-7)]),(.8,1.2,[(168,-45),(172,-42)]),(.8,1.6,[(100,24),(104,30)]) ]

def lonlat_noise(lam_deg, seed, octaves, gain=.5, warp=None):
    """Noise on the sphere: no seam and no pinched poles"""
    lo = np.radians((np.arange(EW) + .5) / EW * 360 - 180)[None, :]; la = np.radians(90 - (np.arange(EH) + .5) / EH * 180)[:, None]
    p = [np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la) + 0 * lo]
    if warp is not None: p = [a + b for a, b in zip(p, warp)]
    out = 0; g = 1; tot = 0
    for k in range(octaves):
        f = 57.3 / lam_deg * 2.03 ** k; q = [(a * f + 100.3 + seed * 3.1 + i * 17).astype(np.float32) for i, a in enumerate(p)]; c = [np.floor(a).astype(np.int64) for a in q]; t = [(a - b).astype(np.float32) for a, b in zip(q, c)]; t = [a * a * (3 - 2 * a) for a in t]
        T = np.random.default_rng(seed * 100 + k).random((64, 64, 64), np.float32) * 2 - 1; v = 0
        for dx in (0, 1):
            for dy in (0, 1):
                for dz in (0, 1): v = v + T[(c[0]+dx) & 63, (c[1]+dy) & 63, (c[2]+dz) & 63] * (t[0] if dx else 1-t[0]) * (t[1] if dy else 1-t[1]) * (t[2] if dz else 1-t[2])
        out = out + g * v; tot += g * g; g *= gain
    return out / math.sqrt(tot) * 1.7

def lonlat_draw(f, ss=1, blur_deg=0):
    im = Image.new('L', (EW * ss, EH * ss)); d = ImageDraw.Draw(im); f(d, lambda pts: [((lo + 180) / 360 * EW * ss, (90 - la) / 180 * EH * ss) for lo, la in pts]); im = im.resize((EW, EH), Image.BOX) if ss > 1 else im
    a = np.asarray(im, np.float32) / 255
    if blur_deg: k = int(blur_deg * EW / 360); a = blur(np.concatenate([a[:, -4*k:], a, a[:, :4*k]], 1), k)[:, 4*k:-4*k]
    return a

def earth():
    """Colours of the whole planet, without clouds, by longitude and latitude. Returns also what the smaller paintings need."""
    def fill(d, P):
        for poly in topo('countries-50m.json', 'land'):
            for i, r in enumerate(poly):
                q = [r[0]]
                for lo, la in r[1:]: q.append((lo - 360 * round((lo - q[-1][0]) / 360), la))
                if abs(q[-1][0] - q[0][0]) > 180: q = [(-540, -90), (-540, q[0][1])] + sorted(q) + [(540, q[0][1]), (540, -90)] if i == 0 else q
                for turn in (-360, 0, 360): d.polygon(P([(lo + turn, la) for lo, la in q]), fill=0 if i else 255)
        for lk in ([(-92,46.7),(-88,48.6),(-84.8,46.7),(-88,46.6)],[(-87.6,45.6),(-86,45.8),(-86.4,42.4),(-87.6,41.8)],[(-84,45.8),(-80.6,45.6),(-82,43.2),(-83.6,44)],[(-83.2,41.8),(-79,42.8),(-81.6,41.6)],[(-79.6,43.4),(-76.4,44),(-77,43.3)],[(31.8,.3),(34,.3),(33.6,-2.4),(31.9,-2.4)],[(104,51.6),(109.6,55.6),(108.6,53),(105,51.4)]): d.polygon(P(lk), fill=0)
    land = lonlat_draw(fill, 2); n1, n2, fine = lonlat_noise(26, 1, 6, .55), lonlat_noise(9, 2, 6, .6), lonlat_noise(2.4, 3, 4, .65)
    col = np.broadcast_to(rgb('#93995c'), (EH, EW, 3)).copy()
    lat = (90 - (np.arange(EH) + .5) / EH * 180)[:, None] + 0 * land
    for c, b, P_ in BIOMES:
        m = lonlat_draw(lambda d, P: d.polygon(P(P_), fill=255), 1, b * .8); col = mix(col, rgb(c), smooth(.36, .6, m + .13 * n2))
    # Patches of a second tone, cut by hand
    col = mix(col, col * .84, smooth(.28, .46, n2)); col = mix(col, col * .55 + rgb('#f0cf8e') * .45, smooth(.5, .7, -n2) * .8)
    high = sum(h * lonlat_draw(lambda d, P: d.line(P(L), fill=255, width=max(2, int(w * EW / 360 * .55)), joint='curve'), 1, w * .5) for h, w, L in RANGES)
    ridge = 1 - np.abs(lonlat_noise(3.4, 9, 5, .6)); H = (high * ridge * 1.5 + .10 * fine + .08 * n2) * 5
    col = tones(col, H, 1, col * rgb('#6d5f72') * 1.05, col * .5 + rgb('#f5dcae') * .5, 1.15 * EW / 4096, .16); snow = smooth(.95, 1.2, high * ridge + (np.abs(lat) / 90) ** 2 * .7 - .12); col = mix(col, rgb('#eceae2'), snow * .85)
    near = blur(land, 5 * EW / 4096) * .55 + blur(land, 15 * EW / 4096) * .45; far = blur(land, 48 * EW / 4096)
    sea = mix(SEA[0], SEA[1], smooth(-.35, .4, n1 + 1.6 * far - .1)); sea = mix(sea, SEA[2], smooth(.12, .3, near + .08 * n2)); sea = mix(sea, SEA[3], smooth(.42, .56, near + .1 * fine) * .8)
    sea = mix(sea, sea * .86, smooth(.4, .55, lonlat_noise(14, 21, 7, .72))); ice = smooth(72, 77, lat + 3 * n2) + smooth(63, 67, -lat + 3 * n2); sea = mix(sea, rgb('#e4e9e8'), np.clip(ice, 0, 1))
    return np.clip(mix(sea, col, smooth(.4, .6, land)), 0, 1), high

def clouds():
    """Veins of white, stirred like marble: bands of noise carried round by whirlpools"""
    rng = random.Random(11); lo = (np.arange(EW) + .5) / EW * 360 - 180; la = 90 - (np.arange(EH) + .5) / EH * 180; LO, LA = np.meshgrid(lo.astype(np.float32), la.astype(np.float32)); u, v = LO.copy(), LA.copy()
    eyes = [(-52,34,17,1.9),(-140,42,20,2.1),(-28,52,18,2),(-98,51,15,1.7),(-120,-46,20,-2.2),(-60,-52,18,-2.1),(-8,-46,20,-2),(50,-50,18,-2.1),(110,-48,20,-2.1),(170,-52,18,-2),(165,44,20,2),(20,62,14,1.6),(92,58,15,1.6),(-68,20.5,7,2.6),(-128,14,8,2.4),(135,20,9,2.6),(70,-14,8,-2.4),(-20,-22,14,-1.2),(-100,-24,16,-1.3),(178,-20,10,-1.8)] + [(rng.uniform(-180,180), rng.choice((-1,1))*rng.uniform(28,60), rng.uniform(5,9), 1.5) for _ in range(16)]
    for x, y, r, s in eyes:
        k = np.cos(np.radians(y)); dx = (u - x + 540) % 360 - 180; dy = v - y; q = np.hypot(dx * k, dy * 1.15) / r; a = (abs(s) * (1 if y > 0 else -1)) * 1.7 * np.exp(-q * 1.7) * (q < 4); c, sn = np.cos(a), np.sin(a); ex = dx * k; u, v = x + (ex * c - dy * sn) / k, y + (ex * sn + dy * c)
    # Noise, long along the parallels, read where the whirlpools have taken it
    base = lonlat_noise(20, 41, 7, .56); wisps = lonlat_noise(7, 43, 6, .62); vein = lonlat_noise(16, 47, 6, .52)
    U = lambda s: (u * s + 180) / 360 * EW; V = (90 - np.clip(v, -90, 90)) / 180 * EH
    # Longer along the wind than across it
    V2 = (90 - np.clip(v * 1.0 , -90, 90)) / 180 * EH; b = bilinear(base, U(1), V2); w = bilinear(wisps, U(1), V); n = bilinear(vein, U(1), V)
    sheet = b * .5 + w * .32; veins = 1 - np.abs(n * 1.5 + w * .35)
    band = .30 * np.exp(-((LA - 7) / 6) ** 2) + .32 * np.exp(-((np.abs(LA) - 52) / 15) ** 2) - .30 * np.exp(-((np.abs(LA) - 24) / 11) ** 2) + .25 * smooth(68, 84, -LA)
    x, y, z = to_metres(LO, LA); d = np.hypot(x, y) / 1000; clear = np.where(z > 0, 1 - smooth(250, 1500, d * (1 + .25 * b)), 0)
    c = smooth(.12, .75, sheet + band + .1) * .75 + smooth(.62, .98, veins + band * .55) * .75; c = np.clip(c, 0, 1) * (1 - clear * .97)
    return c

# ───────── The smaller paintings ─────────

INK = rgb('#33394a')
PINE, PINE_D, PINE_L = rgb('#677b50'), rgb('#41574a'), rgb('#94995d'); GRASS = rgb('#a8a567'); SAND, WET = rgb('#efdfba'), rgb('#d2bd94')
WATER = [rgb(c) for c in ('#a3c0a6', '#74a9a0', '#4a8c97', '#34748c', '#295f7c')]
FIELDS = [rgb(c) for c in ('#c9b070', '#b39c5c', '#9aa062', '#cda66e', '#d8c38c', '#8a955a')]
ROOFS = ['#b8583f', '#8f8a8a', '#ddd2bd', '#80594b', '#a3aaa8', '#eae1ce', '#a86a50', '#6f7580']
ROAD_Y = SHORE - 24                           # the coast road, measured from the water
SLOPE = .0378                                 # the coast goes up a little towards the east
CARS = ['#c9b99a', '#7f3f3a', '#4f6f86', '#e6dfcf', '#8b7a4e', '#56685a', '#b8863e', '#a9b3b6']; SHADES = ['#c2553f', '#e6c069', '#f3ead6', '#4f7f8a', '#d98a5a', '#8aa58a']
STATION = [(-5, 0, 5, 6, 5.4), (.3, -8.85, .8, -8.55, 2.5), (-4.6, -7.2, -4, -6.6, 2.6), (-2.8, -7.2, -2.2, -6.6, 2.6), (1.7, -10.2, 6.3, -8.4, 2.1), (-13.1, -11.1, -12.9, -10.9, 11)]  # what stands there: west, south, east, north, and how long its shadow is
def town_of(x, s): return smooth(1.25, .8, np.hypot(x / 1500, (s - 420) / 620))   # 1 in the town

# ───────── The town, laid out by hand: x to the east and y to the north of the door of the station ─────────

inland = lambda x, y: y + SHORE - SLOPE * x                      # metres from the water
# The creek that comes down to the harbour: how wide, and where
CREEK = [(40, [(252,-150),(246,-95),(244,-50),(258,-5),(292,40)]), (62, [(270,14),(290,38),(296,62)]), (24, [(292,40),(312,88),(300,130),(262,172),(262,232),(322,288),(410,326)]), (15, [(410,326),(468,410),(456,520),(530,640),(690,750),(760,900),(720,1100),(820,1400)])]
RAIL = [(-2700,560),(-1500,520),(-900,478),(-400,446),(-100,430),(200,452),(480,470),(900,520),(1600,560),(2700,660)]
# c: the paved streets of the middle. r: streets of houses, of crushed shell. d: tracks.
MAIN = [(-62,-26),(-65,30),(-72,78),(-86,150),(-96,202),(-112,262),(-118,330),(-116,430),(-98,520),(-90,640),(-60,800),(-120,1000),(-80,1300),(0,1600)]
STREETS = [
 ('c', 9, MAIN[:7]), ('r', 7, MAIN[6:]), ('c', 7.5, [(-86,150),(-24,152)]), ('c', 7.5, [(-24,152),(-27,206)]), ('c', 7.5, [(-96,202),(-27,206)]),
 ('r', 7, [(-420,68),(-330,56),(-230,62),(-150,73),(-72,78),(-8,80),(48,74),(130,58),(206,46)]),
 ('r', 6.5, [(48,-22),(50,30),(48,74),(30,118),(12,158),(4,215),(26,290),(74,350),(128,400),(200,430),(262,560),(330,700),(300,900),(420,1100)]),
 ('r', 6.5, [(-430,232),(-380,190),(-270,168),(-160,150),(-86,150)]), ('r', 6.5, [(-24,152),(12,158),(110,152),(190,138),(236,146)]),
 ('r', 6.5, [(-430,232),(-300,240),(-180,216),(-96,202)]), ('r', 6.5, [(-118,330),(-30,304),(26,290),(110,268),(180,232),(228,236)]),
 ('r', 7, [(-230,62),(-248,118),(-270,168),(-300,240),(-306,330),(-345,442),(-420,560),(-560,700),(-700,820),(-900,900),(-1300,950)]),
 ('r', 6, [(-420,-38),(-424,68),(-430,232),(-470,330),(-530,450)]), ('r', 6, [(-150,-29),(-150,73),(-160,150),(-180,216),(-192,300),(-198,400)]), ('r', 6, [(-306,330),(-192,300),(-118,330)]),
 ('r', 6, [(-470,330),(-306,330)]), ('r', 6, [(130,-18),(130,58),(110,152),(110,268),(122,340),(128,400)]),
 ('r', 6.5, [(385,-8),(376,58),(392,138),(400,225),(372,268)]), ('r', 6, [(520,-3),(532,110),(562,220),(640,330),(660,480)]), ('r', 6, [(346,104),(440,94),(532,110),(660,132),(820,110)]), ('r', 6, [(400,225),(480,214),(562,220),(700,262),(840,250)]), ('r', 6, [(660,3),(660,132),(700,262)]), ('r', 6, [(820,8),(820,110),(840,250),(800,380)]),
 ('r', 6, [(-600,-46),(-590,80),(-560,190),(-430,232)]), ('r', 6, [(-424,68),(-590,80),(-760,60)]), ('r', 6, [(-760,-52),(-760,60),(-700,200),(-560,190)]),
 ('d', 5, [(-90,640),(80,662),(262,560)]), ('d', 5, [(-420,560),(-250,600),(-98,520)]), ('d', 4.5, [(190,-14),(196,20),(206,46)]) ]
_r = random.Random(31)
for _side in (-1, 1):   # further along the coast, short streets that go in and get lost among the trees
    _x = 930
    while _x < 2500:
        _l = _r.uniform(150, 560); _b = _r.uniform(-60, 60); _y = lambda t, x=_side * _x: ROAD_Y - SHORE + SLOPE * x + t; STREETS.append(('r' if _r.random() < .7 else 'd', 5.5, [(_side * _x, _y(0)), (_side * _x + _b * .3, _y(_l * .5)), (_side * _x + _b, _y(_l))]))
        if _r.random() < .55: STREETS.append(('d', 5, [(_side * _x + _b * .3, _y(_l * .5)), (_side * _x + _b * .3 + _r.uniform(70, 150), _y(_l * .5 + _r.uniform(-30, 30)))]))
        _x += _r.uniform(110, 260)
STREETS = [(k, w, bend(P)) for k, w, P in STREETS]; CREEK = [(w, bend(P)) for w, P in CREEK]; RAIL = bend(RAIL, 30)
GREEN = [(-80,155),(-29,157),(-32,201),(-89,197)]   # the square

COTTAGE, SHOTGUN, ELL, GALLERY, TALL, SHOP, SHED, MOTEL, CHURCH, SCHOOL, TRAILER = range(11)
LANDMARKS = [ # x, y, width, depth, turn, roof, kind, wall
 [-60, 229, 11, 24, .03, 7, CHURCH, 5], [68, 206, 40, 15, -.05, 2, SCHOOL, 7], [148, 6, 44, 9, .03, 0, MOTEL, 3], [212, 14, 15, 30, .06, 4, SHED, 6], [226, 62, 26, 12, -.35, 1, SHED, 1], [-62, 418, 26, 8, -.03, 0, SHED, 4], [336, 20, 12, 22, .2, 3, SHED, 0], [-190, -4, 26, 11, .03, 0, SHOP, 4], [-112, -6, 16, 13, .03, 6, GALLERY, 5]]
TOWER = (-214, 372)      # of the water
LIGHT = (212, -43)       # a small lighthouse at the mouth of the creek

def away_from(P, x, y):
    """Metres from some places to a line"""
    A = np.array(P, float); d = np.diff(A, axis=0); x, y = np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(y, float)); t = np.clip(((x[:, None] - A[:-1, 0]) * d[:, 0] + (y[:, None] - A[:-1, 1]) * d[:, 1]) / np.maximum(1e-9, (d ** 2).sum(1)), 0, 1)
    return np.hypot(x[:, None] - A[:-1, 0] - t * d[:, 0], y[:, None] - A[:-1, 1] - t * d[:, 1]).min(1)
def free(x, y):
    """Metres to the nearest street, creek or railway"""
    return np.minimum.reduce([away_from(P, x, y) - w / 2 for _, w, P in STREETS] + [away_from(P, x, y) - w / 2 - 3 for w, P in CREEK] + [away_from(RAIL, x, y) - 5])

def things():
    """Where every house, tree and boat stands. The same list paints the ground and builds the models."""
    rng = random.Random(76); houses = [list(h) for h in LANDMARKS]; trees, boats, cars, people = [], [], [], []
    def corners(x, y, w, d, a, more=0): c, s = math.cos(a), math.sin(a); w, d = w / 2 + more, d / 2 + more; return [(x + u * c - v * s, y + u * s + v * c) for u, v in ((-w, -d), (0, -d), (w, -d), (w, 0), (w, d), (0, d), (-w, d), (-w, 0))]
    def fits(x, y, w, d, a, gap):
        for h in houses:
            if math.hypot(x - h[0], y - h[1]) > (w + d + h[2] + h[3]) / 2 + 6: continue
            for A, B in (((x, y, w, d, a), h), (h, (x, y, w, d, a))):
                c, s = math.cos(-B[4]), math.sin(-B[4])
                for u, v in corners(*A[:5]) + [(A[0], A[1])]:
                    p, q = (u - B[0]) * c - (v - B[1]) * s, (u - B[0]) * s + (v - B[1]) * c
                    if abs(p) < B[2] / 2 + gap and abs(q) < B[3] / 2 + gap: return False
        C = np.array(corners(x, y, w, d, a)); 
        if free(C[:, 0], C[:, 1]).min() < 1.6 or min(inland(*c) for c in C) < ROAD_Y + 9: return False
        return not any((abs(u) < 19 and v < 27) or polydist(np.array([u]), np.array([v]), GREEN)[0] > -5 or math.dist((u, v), TOWER) < 14 for u, v in C)
    def build(P, kind, first, last):
        L = 0; at = {-1: first, 1: first}
        for (x0, y0), (x1, y1) in zip(P, P[1:]):
            l = math.dist((x0, y0), (x1, y1)); ux, uy = (x1 - x0) / l, (y1 - y0) / l
            for side in (-1, 1):
                while at[side] < L + l:
                    x, y = x0 + ux * (at[side] - L), y0 + uy * (at[side] - L); near = float(town_of(np.float64(x), np.float64(inland(x, y))))
                    if kind == 'c': w, d, k = rng.uniform(8, 13), rng.uniform(14, 20), SHOP; back = 9 + d / 2; gap = .15; step = w + .5
                    else:
                        k = rng.choices((COTTAGE, SHOTGUN, ELL, GALLERY, TALL, TRAILER), (34, 20, 17, 12, 9, 8 if near < .8 else 1))[0]; w, d = {COTTAGE: (rng.uniform(10, 14), rng.uniform(8, 10)), SHOTGUN: (rng.uniform(5, 6.4), rng.uniform(13, 17)), ELL: (rng.uniform(12, 15), rng.uniform(11, 13)), GALLERY: (rng.uniform(13, 17), rng.uniform(12, 14)), TALL: (rng.uniform(9, 11), rng.uniform(10, 12)), TRAILER: (rng.uniform(13, 16), 3.6)}[k]
                        back = 6 + d / 2 + rng.uniform(1, 9); gap = 2.6; step = w + rng.uniform(5, 15)
                    if kind == 'c' or rng.random() < .10 + .86 * near:
                        hx, hy = x - uy * side * back, y + ux * side * back; turn = math.atan2(uy, ux) + (0 if side > 0 else math.pi) + (0 if kind == 'c' else rng.gauss(0, .045)); turn = math.atan2(math.sin(turn), math.cos(turn))
                        if fits(hx, hy, w, d, turn, gap): houses.append([round(hx, 1), round(hy, 1), round(w, 1), round(d, 1), round(turn, 3), rng.randrange(8), k, rng.randrange(8)])
                        elif kind == 'c': step = 3
                    at[side] += step if kind == 'c' or True else 0
            L += l
    for k, w, P in STREETS:
        if k == 'c': build(P, 'c', 32 if P[0][1] < 0 else 4, 0)
    for k, w, P in STREETS:
        if k != 'c': build(P, k, 10, 0)
    # What looks at the sea, along the coast road
    build([(x, ROAD_Y - SHORE + SLOPE * x) for x in range(-1900, 1901, 20)], 'r', 0, 0)
    H = np.array([h[:5] for h in houses], float)
    def inside(x, y, more, front=0):
        c, s = np.cos(-H[:, 4]), np.sin(-H[:, 4]); p, q = (x - H[:, 0]) * c - (y - H[:, 1]) * s, (x - H[:, 0]) * s + (y - H[:, 1]) * c
        return bool((((np.abs(p) < H[:, 2] / 2 + more) & (np.abs(q) < H[:, 3] / 2 + more)) | ((np.abs(x - H[:, 0]) < H[:, 2] / 2 + more * .7) & (y < H[:, 1]) & (y > H[:, 1] - H[:, 3] / 2 - front))).any())
    # Cars at the door, and people
    for x, y, w, d, a, c, k, _ in houses:
        if rng.random() > (.75 if k == SHOP else .34): continue
        c, s = math.cos(a), math.sin(a); u, v = (rng.uniform(-w / 3, w / 3), -d / 2 - 5.2) if k == SHOP else (w / 2 + 2.2, rng.uniform(-d / 2, 0)); cx, cy = x + u * c - v * s, y + u * s + v * c
        if not inside(cx, cy, 1) and free(cx, cy)[0] > (-3.4 if k == SHOP else .5) and (abs(cx) > 24 or cy > 14): cars.append([round(cx, 1), round(cy, 1), round(a + (0 if k == SHOP else math.pi / 2) + rng.gauss(0, .06), 2), rng.randrange(8)])
    cars += [[126 + i * 5.1, -1.5 + i * .2, 1.57, i * 3 % 8] for i in range(8) if i not in (2, 5)]
    for x0, y0, dx, dy, n in ((-62, -120, 1.2, 60, 11), (-63, -196, 17, 1.2, 9), (-58, 176, 20, 18, 13), (-78, 110, 9, 34, 12), (-40, -47, 90, 8, 16), (120, -47, 70, 8, 11), (226, 30, 7, 26, 9), (-57, 212, 8, 3, 6), (72, 188, 22, 5, 14), (-180, -14, 14, 3, 5)):
        for _ in range(n): x, y = x0 + rng.uniform(-dx, dx), y0 + rng.uniform(-dy, dy) + (SLOPE * x0 if y0 < 0 else 0); people.append([round(x, 1), round(y, 1), rng.randrange(8)]) if not inside(x, y, .4) else None
    shade = [[round(x, 1), round(-46 + SLOPE * x + rng.uniform(-6, 6), 1), rng.randrange(6)] for x in [rng.uniform(-150, 205) for _ in range(26)] if not -74 < x < -50]
    # Trees: the old oaks of the yards and the streets, then the wood
    N = 90000; X, Y = np.array([rng.uniform(-2100, 2100) for _ in range(N)]), np.array([rng.uniform(-14, 1500) for _ in range(N)]); F = free(X, Y); kept = []
    for x, y, f in zip(X, Y, F):
        x, y = float(x), float(y); r = rng.choice((2.4, 3, 3.6, 4.4, 5.4)); s = inland(x, y); near = float(town_of(np.float64(x), np.float64(s)))
        if f < r * .55 + 1 or s < ROAD_Y + 9 + r or (abs(x) < 26 + r and y < 24) or (abs(x) < 9 and y < 40) or math.dist((x, y), TOWER) < 12 + r: continue
        q = math.hypot(x / 1500, (s - 420) / 700) + .16 * math.sin(x / 170) + .12 * math.sin(y / 120 + x / 310)
        if rng.random() > (.30 if near > .9 else .5 if near > .4 else 1.25 - q): continue
        if inside(x, y, r * .7, 11) or (-24 < x < 26 and y < 38) or polydist(np.array([x]), np.array([y]), GREEN)[0] > -r: continue
        trees.append([round(x, 1), round(y, 1), r, rng.randrange(3)])
    trees += [[-31, 40, 5.4, 0], [-19, 57, 4.4, 2], [17, 47, 3.6, 0], [-38, 20, 4.4, 1], [31, 55, 5.4, 2], [-44, 58, 3, 1], [-76, 193, 4.4, 2], [-42, 191, 5.4, 0], [18, 29, 5.4, 0], [-27, 30, 4.4, 1], [27, 38, 4.4, 2], [-14, 47, 4.4, 2], [6, 52, 3.6, 0], [-31, 14, 3.6, 2], [-38, 166, 4.4, 0], [-72, 163, 5.4, 2]]
    for x, y, a, k in [(-74,-128,1.62,1),(-52,-150,1.5,1),(-74,-178,1.6,1.15),(-190,-330,.3,1.1),(150,-420,-.2,1.1),(420,-300,.2,1),(-520,-640,.5,1.2),(330,-900,2.9,1.2),(-900,-1100,.1,1.2),(900,-760,.4,1.2),(1500,-1500,-.4,1.3),(-1700,-900,.2,1.3),(100,-1900,.3,1.3),(262,34,1.05,.9),(274,58,1.2,.85),(312,40,1.9,.9),(250,-34,1.5,.95)]: boats.append([x, y, a, k])
    return dict(houses=houses, trees=trees, boats=boats, cars=cars, people=people, shade=shade)

def level(n):
    """One painting of the ground, before it receives the smaller one in its middle"""
    S = Sheet(WIDTHS[n], SIZE); px, N = S.px, S.n; X, Y = S.X, S.Y; D = np.load(os.path.join(TMP, 'earth.npz')); T = json.load(open(os.path.join(TMP, 'things.json')))
    # The coast: real where the map knows it, broken up by hand below that
    if n <= 3:
        q = 420; c = (np.arange(q) + .5) / q * S.w - S.w / 2; gx, gy = np.meshgrid(c, -c); main = max((p[0] for p in topo('us-states-10m.json', 'nation')), key=len); M = np.array(to_metres(*np.array(main).T)[:2]).T; keep = np.hypot(*M.T) < 260e3
        k = np.nonzero(keep)[0]; seq = [tuple(M[i]) for i in range(k.min(), k.max() + 1) if keep[i]]; d = np.full(gx.shape, 1e18); near = [(a, b) for a, b in zip(seq, seq[1:]) if min(math.hypot(*a), math.hypot(*b)) < 60e3 and math.dist(a, b) < 60e3]
        for (x0, y0), (x1, y1) in near: dx, dy = x1 - x0, y1 - y0; t = np.clip(((gx - x0) * dx + (gy - y0) * dy) / max(1e-9, dx * dx + dy * dy), 0, 1); d = np.minimum(d, (gx - x0 - t * dx) ** 2 + (gy - y0 - t * dy) ** 2)
        lo, la = to_lonlat(gx, gy); P = [tuple(p) for p in main]; box = [p for p in zip(P, P[1:]) if min(p[0][1], p[1][1]) < la.max() + .2]; ins = np.zeros(gx.shape, bool)
        for (x0, y0), (x1, y1) in box:
            if y0 != y1: ins ^= ((y0 > la) != (y1 > la)) & (lo < (x1 - x0) * (la - y0) / (y1 - y0) + x0)
        real = grow(np.sqrt(d) * np.where(ins, 1, -1), N)
        for p in topo('us-states-10m.json', 'nation'):
            m = np.array(to_metres(*np.array(p[0]).T)[:2]).T
            if len(p[0]) < 60 and np.hypot(*m.mean(0)) < 60e3: real = np.maximum(real, grow(polydist(gx, gy, [tuple(v) for v in m]), N))
    else:
        def draw(size):
            im = Image.new('L', (size, size)); dr = ImageDraw.Draw(im)
            for f, key in (('countries-50m.json', 'land'), ('us-states-10m.json', 'nation')):
                for poly in topo(f, key):
                    for i, ring in enumerate(poly):
                        a = np.array(ring); x, y, z = to_metres(a[:, 0], a[:, 1])
                        if z.max() < .3 or (np.abs(x) > S.w * 3).all() or (np.abs(y) > S.w * 3).all(): continue
                        x = np.where(z < 0, x * 4, x); y = np.where(z < 0, y * 4, y)
                        if f[0] == 'c' and n < 6 and i == 0 and len(ring) > 3000: pass
                        dr.polygon(list(zip((x / S.w + .5) * size, (.5 - y / S.w) * size)), fill=0 if i else 255)
                if key == 'land':  # the finer map of the United States replaces the other
                    pass
            return np.asarray(im) > 127
        m = draw(N); real = (edt(m, 60) - edt(~m, 60)) * px; m = np.asarray(Image.fromarray(m).resize((N // 8, N // 8))); wide = grow((edt(m, 100) - edt(~m, 100)) * px * 8, N); real = np.where(np.abs(real) > 50 * px, wide, real)
    lo_x = to_metres(*np.array(BAY).T); bay = polydist(*[grow(a, 420) for a in (X[::4, ::4], Y[::4, ::4])], list(zip(lo_x[0], lo_x[1]))) if n < 6 else None
    calm = .10 + .9 * smooth(500, 4000, S.r); rough = 0
    for k, lam in enumerate((9000, 4400, 2100, 1000, 480, 230, 110, 52, 25)):
        if lam > px * 2.2: rough = rough + S.noise(lam, 60 + k) * lam * (.10 if lam > 300 else .05)
    sd = real + rough * calm * (1 + 1.3 * smooth(7000, 22000, S.r))
    if bay is not None: sd = np.minimum(sd, -grow(bay, N) + (rough * 1.3 + 90 * S.noise(1500, 345) + 60 * S.noise(620, 346)) * smooth(900, 2200, S.r))
    for w, L in RIVERS:
        if n >= 3: x, y, _ = to_metres(*np.array(L).T); sd = np.minimum(sd, np.maximum(-w, near_line(S, winding(list(zip(x, y)), w, 460 + w * 1.3, 2500 + 6 * w), max(3000, 6 * px)) - max(w / 2, px * .6)))
    coast = sd; creek = None
    if n <= 3:  # the creek, and the lines of the streets
        lines = lambda L, reach: near_line(S, L, reach); creek = np.full_like(sd, -1e3)
        for w, L in CREEK: creek = np.maximum(creek, max(w / 2, px * .55) - lines(L, 90 + 4 * px) + (1.2 * S.noise(14, 340) if px < 3 else 0))
        sd = np.minimum(sd, -creek); ways = {k: np.min([lines(L, 60 + 3 * px) - w / 2 for q, w, L in STREETS if q == k], 0) for k in 'crd'}
    land = smooth(-.6 * px, .6 * px, sd)
    lon, lat = to_lonlat(X, Y); E = bilinear(D['earth'], (lon + 180) / 360 * EW - .5, (90 - lat) / 180 * EH - .5)

    # ── what grows ──
    patch = S.fbm(5200, 100, 9, .62); clump = S.fbm(900, 120, 8, .6); leaf = S.fbm(34, 140, 5, .6)
    town = town_of(X, coast) if n <= 4 else np.zeros_like(X)
    col = np.broadcast_to(GRASS, X.shape + (3,)).copy(); col = mix(col, rgb('#bdb277'), smooth(.1, .3, clump)); col = mix(col, rgb('#929a5c'), smooth(.2, .4, -clump))
    # Fields: crooked cells between the pines
    if 2 <= n <= 5:
        size = 640 if n < 4 else 1500 if n == 4 else 5200; wx, wy = X + 200 * S.noise(2600, 150) + .16 * Y, Y + 200 * S.noise(2900, 151) - .1 * X; cx, cy = np.floor(wx / size), np.floor(wy / (size * .7)); half_ = np.floor(((cx * 53.7 + cy * 97.3) * 7919.13) % 1 * 2); fx, fy = wx / size - cx, wy / (size * .7) - cy; fx = np.where(half_ > 0, (fx * 2) % 1, fx)
        h = ((cx * 127.1 + cy * 311.7 + half_ * np.floor((wx / size - cx) * 2) * 57.3) * 43758.5453 % 1 + 1) % 1; F = np.stack(FIELDS)[(h * 5.999).astype(int)]; rows = .5 + .5 * np.sin(np.where(h > .5, wx, wy) / (15 if n == 2 else 40)) if px < 16 else np.full_like(X, .5); F = F * (1 - .1 * rows[..., None])
        inx = lambda v: np.clip(((v + S.w / 2) / px).astype(int), 0, N - 1); mid = patch[inx(-((cy + .5) * size * .7 - (wy - Y))), inx((cx + .5) * size - (wx - X))]   # one answer for the whole piece
        edge = np.minimum(np.minimum(fx, 1 - fx) * size * np.where(half_ > 0, .5, 1), np.minimum(fy, 1 - fy) * size * .7); field = smooth(.10, .16, mid + (h - .5) * .55) * smooth(0, 1.2 * px + 9, edge) * (1 - town)
    else: F, field = col, 0
    woods = smooth(-.10, .06, .75 * -patch + .45 * clump + .28 + .1 * leaf) * smooth(60, 420, coast - 90) * (1 - town * .82)
    if n >= 5: woods = woods * .7
    if n >= 3:
        lam = 15000 if n < 5 else 52000 if n == 5 else 210000; vein = 1 - np.abs(S.fbm(lam, 370, 9, .56)) * 2.2; bottom = smooth(.66, .86, vein + .10 * clump) * (1 - town) * smooth(0, 900, coast); brook = smooth(.965, .985, vein) * (1 - town) * (n < 6)
        woods = np.maximum(woods * (1 if n < 5 else .75), bottom * .9); field = field * (1 - bottom) if isinstance(field, np.ndarray) else 0
    H = woods * (6 + 6 * clump + 5 * leaf) if px < 40 else woods * (px * .5) * (1 + 1.0 * clump + .9 * patch)
    pine = tones(np.broadcast_to(PINE, col.shape).copy(), H, px, PINE_D, PINE_L, 1.0 if px < 5 else 1.4)
    field = field * (.5 if n == 5 else 1); col = mix(mix(col, F, field), pine, woods * (1 - .92 * (field if isinstance(field, np.ndarray) else 0)))
    if n <= 4: # the edge of the wood throws its shadow to the east
        sh = np.roll(woods, max(1, int(16 / px)), 1) * (1 - woods); col = mix(col, col * rgb('#7d7a88'), smooth(.2, .7, sh) * .7 * (px < 30))
    if n >= 4:  # the big stains of the land, that are still seen from a thousand kilometres
        big = S.fbm(150000, 101, 11, .66); col = mix(col, rgb('#5f7a4e'), smooth(.05, .22, big) * .42); col = mix(col, rgb('#c2b06f'), smooth(.12, .3, -big) * .42)
    if n >= 3: col = mix(col, rgb('#48634c'), bottom * (.62 if n < 5 else .5)); col = mix(col, WATER[2], brook * (.75 if n < 5 else .5))
    # Marsh, where the rivers get to the sea
    marsh = smooth(.0, .22, S.fbm(16000, 170, 7, .55) + 1.1 * np.exp(-((lon + 89.6) / .55) ** 2 - ((lat - 29.75) / .55) ** 2) + .8 * np.exp(-((lon + 91) / 1.1) ** 2 - ((lat - 29.5) / .3) ** 2) + .5 * np.exp(-((lon + 88.55) / .06) ** 2 - ((lat - 30.42) / .06) ** 2) - .55) * (1 - town)
    col = mix(col, mix(rgb('#a79c5c'), rgb('#7f8a55'), smooth(-.1, .2, clump)), marsh * .9); ponds = marsh * smooth(.24, .34, S.fbm(2600, 180, 7, .6) - .3 * smooth(29.9, 30.5, lat)) if n >= 3 else 0
    # Cities, pale and full of little blocks
    city = np.zeros_like(X); grain = S.noise(140, 190) if px < 60 else 0
    if n >= 3:
        for lo, la, r, k in CITIES: x, y, z = to_metres(lo, la); city = np.maximum(city, k * np.exp(-((X - x) ** 2 + (Y - y) ** 2) / (r * 820) ** 2 / 1.6) * (z > 0))
        city = smooth(.30, .52, city + .13 * S.fbm(5200, 200, 7, .6) + .05 * S.fbm(1000, 210, 5, .6)) * smooth(0, 200, sd)
        b = 190.; dk = np.floor((X + 500 * S.noise(2400, 216)) / 2100) * 3.1 + np.floor((Y + 500 * S.noise(2400, 217)) / 1700) * 5.7; tw = np.sin(dk * 12.9) * .45; a1, a2 = X * np.cos(tw) - Y * np.sin(tw), X * np.sin(tw) + Y * np.cos(tw); c1, c2 = np.floor(a1 / b), np.floor(a2 / b); hh = ((c1 * 269.5 + c2 * 183.3) * 43758.5453 % 1 + 1) % 1
        tint = np.stack([rgb(c) for c in ('#d9cdb6', '#c0b39c', '#aa9a86', '#dccfb4', '#8f9a68', '#c39f86', '#76895a')])[(hh * 6.999).astype(int)] if px < 90 else np.broadcast_to(rgb('#c6b9a2'), col.shape)
        if px < 90: st = np.minimum(np.abs(a1 / b - c1 - .5), np.abs(a2 / b - c2 - .5)); tint = mix(tint, rgb('#a3978c'), (np.minimum(np.minimum(a1 / b - c1, 1 - a1 / b + c1), np.minimum(a2 / b - c2, 1 - a2 / b + c2)) * b < max(8, px * .45)) * .45); tint = mix(tint, rgb('#7f9160'), smooth(.16, .3, S.fbm(900, 218, 6, .6)) * .75)
        col = mix(col, tint, city * .9)
    # The town of the drawing, seen from too high for its houses
    if n in (3, 4): col = mix(col, mix(rgb('#b9b088'), rgb('#7d8a5a'), smooth(-.2, .25, clump)), town * .8)
    # Roads
    def road(dist, w, c, k=1): return mix(col, rgb(c) if isinstance(c, str) else c, smooth(w / 2 + px * .6, w / 2 - px * .6, dist) * k)
    if n >= 3:
        for L in ROADS: x, y, _ = to_metres(*np.array(L).T); col = road(near_line(S, crooked(list(zip(x, y)), len(L), 260, 5200), max(400, 4 * px)), max(34, px * .9), '#d8c9ab', .8 if n < 5 else .3)
    if n <= 3:
        ink = lambda dist, w, c, k=1: mix(col, rgb(c), smooth(w + px * .6, w - px * .6, dist) * k); inn = smooth(ROAD_Y, ROAD_Y + 6, coast)
        if creek is not None: banks = smooth(16, 2, -creek + 3 * clump) * (creek < 0) * smooth(ROAD_Y - 7, ROAD_Y, real); col = mix(col, mix(rgb('#8f9860'), rgb('#6f8355'), smooth(-.1, .2, leaf)), banks * .9)
        if n <= 2: worn = .5 + .5 * smooth(-.2, .3, S.fbm(22, 360, 5, .6)); col = ink(ways['r'], 1.6, '#b3aa78', .5 * inn); col = ink(ways['c'], 2.6, '#cfc4ae', .9 * inn)
        col = ink(ways['d'], 0, '#c9b68e', .75 * inn); col = ink(ways['r'], 0, '#d2c3a0', .92 * inn); col = ink(ways['c'], 0, '#8c8481', inn)
        if n <= 2: col = mix(col, col * .9, (worn * smooth(.5, -.5, np.minimum(ways['r'], ways['d'])) * inn)[..., None] if False else worn * smooth(.5, -.5, np.minimum(ways['r'], ways['d'])) * inn * .8)
        rail = lines(RAIL, 60 + 3 * px); col = ink(rail, 3.2, '#a4968a', .9)
        if px < 1.2: col = mix(col, rgb('#6a5a55'), smooth(1.6, 1.2, rail) * (np.mod(X, 1.9) < .8) * .7); col = ink(np.abs(rail - .75), .12, '#5b5560', .9)
        elif px < 4: col = ink(rail, .9, '#6a5f63', .8)
        verge = np.abs(real - ROAD_Y); fade = 1 - smooth(9000, 13000, S.r); col = road(verge, 15, '#cdbd98', fade); col = road(verge, 10.4, '#857b7a', fade)
        if px < .6: col = road(np.abs(verge - 4.5), .22, '#e8dcc0', .85); dash = (np.mod(X, 9) < 3.6); col = road(np.abs(real - ROAD_Y), .2, '#f0d48a', .9 * dash)
        if px < 1:  # worn asphalt, and the yard of the station
            wear = S.fbm(6, 240, 5, .6); on = smooth(5.2, 4.8, verge); col = mix(col, col * .9, on * smooth(.1, .4, wear)); yard = smooth(1.5, -1.5, np.maximum(np.abs(X) - 21 - 1.4 * S.noise(9, 250), np.abs(Y + 7.5) - 11.5)); con = mix(rgb('#cfc2ab'), rgb('#bcae99'), smooth(0, .35, S.fbm(5, 260, 5, .6))); con = mix(con, rgb('#8f857f'), .5 * smooth(.35, .6, S.fbm(2.6, 270, 4, .6))); col = mix(col, con, yard)
    # The beach
    beach = smooth(46, 40, coast + 4 * clump) if n <= 3 else smooth(90 + px * .8, 0, sd) * .55 * (marsh < .3); beach = beach * (1 if creek is None else np.maximum(smooth(-1, -9, creek - 3 * clump), smooth(ROAD_Y, ROAD_Y - 7, real))); sand = mix(SAND, SAND * .94, smooth(.1, .3, S.fbm(30, 280, 5, .6)))
    if n <= 2: sand = mix(sand, WET, smooth(9, 5, sd + 1.5 * S.noise(17, 290))); tufts = smooth(.28, .4, leaf) * smooth(30, 38, sd) * smooth(48, 42, sd); sand = mix(sand, rgb('#a7a468'), tufts)
    col = mix(col, sand, beach * (np.abs(real - ROAD_Y) > 8))
    if n >= 5:  # the same mountains as the whole Earth, with more folds
        col = mix(col, E, .5 if n == 6 else .4); high = bilinear(D['high'], (lon + 180) / 360 * EW - .5, (90 - lat) / 180 * EH - .5); fold = 1 - np.abs(S.fbm(190000, 400, 8, .58)) * 1.5
        col = tones(col, (high * 60000 * fold + 5200 * S.fbm(120000, 420, 8, .6) * (.25 + high)) * (1 if n == 6 else .5), px, col * rgb('#73667a') * 1.1, col * .55 + rgb('#f0dcae') * .45, 1.5, .2)

    # ── the water ──
    deep = -sd + (700 * S.fbm(9000, 305, 7, .55) * smooth(0, 2500, -sd) + 190 * S.fbm(2600, 300, 7, .55) + 30 * S.noise(300, 310)) * smooth(0, 300, -sd); deep = deep if creek is None else np.maximum(deep, np.clip(creek, 0, 9) * 24 * (coast > 0)); sea = np.broadcast_to(WATER[0], col.shape).copy()
    for c, d0, b in ((WATER[1], 34, 14), (WATER[2], 190, 26), (WATER[3], 1500, 160), (WATER[4], 9000, 900)): sea = mix(sea, c, smooth(d0 - b - px, d0 + b + px, deep))
    if n >= 3:  # long tongues of current, and banks of sand between the islands and the coast
        k = 1 if n < 5 else 4 if n == 5 else 12; turnx = X + 2600 * k * S.noise(9000 * k, 350); turny = Y * 3.4 + 2600 * k * S.noise(8000 * k, 351) - .5 * X; g = lambda lam, seed: bilinear(S.fbm(lam, seed, 6, .55), np.clip((turnx / S.w * .5 + .5) * N, 0, N - 2), np.clip((.5 - turny / S.w * .28) * N, 0, N - 2))
        flow = g(4200 * k, 352); off = smooth(60, 900, -sd); sea = mix(sea, sea * rgb('#b9cfdc') * .98, smooth(.10, .24, flow) * off * .55); sea = mix(sea, sea * .74 + WATER[1] * .26, smooth(.14, .3, -flow) * off * .6)
        if n <= 4: shoal = S.fbm(5200, 356, 8, .6) + .35 * smooth(9000, 1500, -sd) - .25; near_shore = smooth(150, 1100, -sd) * smooth(15000, 7000, -sd); sea = mix(sea, WATER[2], smooth(.16, .3, shoal) * near_shore * .5); sea = mix(sea, WATER[1], smooth(.36, .44, shoal) * near_shore * .32)
    if n <= 3:  # swell, coming in to the beach
        lam = 7 if n == 0 else 16 if n == 1 else 60 if n == 2 else 300; ph = ((sd if n < 2 else Y - .12 * X) + lam * .55 * S.noise(lam * 7, 320) + lam * .8 * S.noise(lam * 23, 321)) / lam; br = smooth(.0, .4, S.noise(lam * 2.6, 322) + .4 * S.noise(lam * 9, 323)) * (.35 if n == 3 else 1) * smooth(9, 0, coast); wave = np.abs((ph % 1) - .5) * 2
        sea = mix(sea, sea * .4 + rgb('#d9e6d6') * .6, smooth(.86, .96, wave) * br * .5); sea = mix(sea, sea * .84, smooth(.80, .9, np.abs(((ph + .22) % 1) - .5) * 2) * br * .55)
    if n <= 2: foam = (coast < 6) * np.maximum(smooth(3.2, 1.6, np.abs(-sd - 2 - 1.5 * S.noise(12, 330))), .8 * smooth(2, .8, np.abs(-sd - 13 - 4 * S.noise(26, 331))) * smooth(-.1, .2, S.noise(18, 332))); foam = foam if creek is None else foam * smooth(-3, -16, creek); sea = mix(sea, rgb('#f7f2e2'), foam)
    if n >= 5: sea = mix(sea, E, smooth(4000, 60000, -sd) if n == 5 else smooth(0, 60000, -sd) * .7 + .3)
    silt = np.exp(-((lon + 89.2) / .5) ** 2 - ((lat - 29.1) / .35) ** 2) + .5 * np.exp(-((lon + 91.4) / 1) ** 2 - ((lat - 29.2) / .3) ** 2); swirl = silt * (.8 + 1.7 * S.fbm(90000, 380, 9, .62)) + .2 * S.fbm(20000, 390, 8, .62) * smooth(.05, .5, silt); sea = mix(sea, rgb('#7fa08f'), smooth(.12, .5, swirl) * .45); sea = mix(sea, rgb('#b3ad86'), smooth(.5, 1, swirl) * .4)
    col = mix(sea, col, land); col = mix(col, WATER[2], (ponds if isinstance(ponds, np.ndarray) else 0) * land * .8)

    # ── what is drawn one by one ──
    if n <= 2:
        k = 2 if N <= 2048 else 1; im = Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8)).resize((N * k, N * k), Image.BILINEAR); base = im.copy(); sh = Image.new('L', im.size); ds = ImageDraw.Draw(sh); d = ImageDraw.Draw(im); P = lambda xy: S.pts(xy, k); half = S.w / 2 + 60; Hx = lambda c: '#%02x%02x%02x' % tuple(int(v * 255) for v in np.clip(c, 0, 1))
        # the light is low: a shadow is one and a half times as long as what throws it, towards the east
        def rect(x, y, w, h, a): c, s = math.cos(a), math.sin(a); return [(x + u * w / 2 * c - v * h / 2 * s, y + u * w / 2 * s + v * h / 2 * c) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        # The yards: a lawn of its own for each house, a path to the door, and something growing
        near_ = lambda x, y: abs(x) < half and abs(y) < half; yard = Image.new('RGBA', im.size, (0, 0, 0, 0)); dy = ImageDraw.Draw(yard); tone = lambda c, a: tuple(int(v * 255) for v in rgb(c)) + (a,)
        dy.polygon(P(GREEN), fill=tone('#8fa35c', 235))
        for a_, b_ in (((-80, 155), (-32, 201)), ((-29, 157), (-89, 197))): dy.line(P([a_, b_]), fill=tone('#d9cba8', 255), width=max(1, int(2.4 / px * k)))
        dy.ellipse(sum(map(tuple, P([(-63, 184), (-51, 172)])), ()), fill=tone('#d9cba8', 255))
        for i, (x, y, w, h, a, c, kd, _) in enumerate(T['houses']):
            if not near_(x, y): continue
            rng = random.Random(i); at = lambda u, v, a_, b_: P(rect(x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a), a_, b_, a))
            if kd in (SHOP, SCHOOL, MOTEL, SHED): dy.polygon(at(0, -h / 2 - 4 if kd != SHED else 0, w + 1 + 7 * (kd != SHOP), 9 if kd != SHED else h + 12), fill=tone('#cbbfa8', 220)); continue
            dy.polygon(at(rng.uniform(-1, 1), -1, w + rng.uniform(6, 11), h + rng.uniform(11, 17)), fill=tone(rng.choice(('#8fa05a', '#9fa660', '#b1ab68', '#86985a', '#a9a05c')), rng.randint(120, 215)))
            dy.polygon(at(w / 2 + 2.4, -h * .3 - 2, 2.6, h * .8 + 5), fill=tone('#d3c4a0', 230)); dy.polygon(at(rng.uniform(-1, 1), -h / 2 - 4, 1.3, 8), fill=tone('#dccfae', 235))
            if rng.random() < .3: dy.polygon(at(-w * .2, h / 2 + 5.5, 6, 4), fill=tone('#8a6d50', 230)); [dy.line(at(-w * .2, h / 2 + 4.2 + q, 5.6, .1)[:2], fill=tone('#6f8a4e', 255), width=max(1, int(.6 / px * k))) for q in (0, 1.3, 2.6)]
        open_ = smooth(.2, 1, np.minimum.reduce([ways['r'], ways['c'], ways['d'], -creek - 3, np.abs(real - ROAD_Y) - 8])); alpha = Image.fromarray((open_ * 255).astype(np.uint8)).resize(im.size, Image.BILINEAR); yard = yard.filter(ImageFilter.GaussianBlur(max(.4, .28 / px * k)))
        yard.putalpha(ImageChops.multiply(yard.getchannel('A'), alpha)); im.paste(yard, (0, 0), yard); d = ImageDraw.Draw(im)
        shade = lambda pts, e, dark=170: [ds.polygon(P(q), fill=dark) for q in [[(a_[0], a_[1]), (b_[0], b_[1]), (b_[0] + e, b_[1] + e * .24), (a_[0] + e, a_[1] + e * .24)] for a_, b_ in zip(pts, pts[1:] + pts[:1])] + [pts, [(u + e, v + e * .24) for u, v in pts]]]
        for x, y, r, _ in T['trees']:
            if abs(x) < half and abs(y) < half: ds.ellipse(sum(map(tuple, P([(x - r + r * 1.6, y + r * .8), (x + r * 2.6, y - r * .8)])), ()), fill=150)
        for x, y, w, h, a, _, kd, _ in T['houses']:
            if near_(x, y): shade(rect(x, y, w, h, a), {TALL: 9.5, SHOP: 9, CHURCH: 13, SCHOOL: 11, TRAILER: 4, SHED: 8}.get(kd, 6.5))
            if kd == CHURCH and near_(x, y): shade(rect(x - h * .42 * -math.sin(a) * 1, y - h * .42 * math.cos(a), 4, 4, a), 32)
        for q in ((-22, 20.4, .3, .3, 2), (-17, 20.4, 9, .3, 2), (-17, 21.6, 9, .3, 2), (14, 24, 2.2, 1.6, 1), (24, 17, 4.6, 1.8, 2)): shade(rect(*q[:4], 1.2 if q[0] == 24 else .1), q[4], 130) if S.w < 3000 else None
        shade(rect(*TOWER, 8, 8, .4), 44, 150); shade(rect(*LIGHT, 3.4, 3.4, 0), 24, 150)
        for x, y, a, _ in T['cars']:
            if near_(x, y): shade(rect(x, y, 4.6, 1.8, a), 2.1)
        im = Image.composite(Image.fromarray((np.asarray(im) * rgb('#66627a')).astype(np.uint8)), im, sh.filter(ImageFilter.GaussianBlur(.5 * k))); d = ImageDraw.Draw(im)
        for x, y, w, h, a, c, kd, wl in T['houses']:
            if abs(x) > half or abs(y) > half: continue
            C = rgb(ROOFS[c]); R = rect(x, y, w, h, a); m = lambda p, q: ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
            if kd in (SHOP, SCHOOL, MOTEL, TRAILER): C = rgb(('#b5aa9c', '#a39c98', '#c9bfae', '#948b88')[c % 4]) if kd != MOTEL else rgb('#e6dcc6'); d.polygon(P(R), fill=Hx(C * 1.12)); d.polygon(P(rect(x + .1, y, w - .9, h - .9, a)), fill=Hx(C)); continue
            long = h > w; r1, r2 = (m(R[0], R[1]), m(R[2], R[3])) if long else (m(R[0], R[3]), m(R[1], R[2]))
            west, east = ([R[0], r1, r2, R[3]], [r1, R[1], R[2], r2]) if long else ([R[3], R[2], r2, r1], [R[0], R[1], r2, r1]); d.polygon(P(west), fill=Hx(C * 1.08)); d.polygon(P(east), fill=Hx(C * rgb('#a294a6') * 1.1))
        for x, y, a, c in T['cars']:
            if near_(x, y): d.polygon(P(rect(x, y, 4.6, 1.8, a)), fill=CARS[c]); d.polygon(P(rect(x, y, 2.1, 1.5, a)), fill='#3c4452')
        for x, y, c in T['shade']:
            if near_(x, y): d.ellipse(sum(map(tuple, P([(x - 1.3 + 1.2, y + 1), (x + 1.3 + 2, y - 1)])), ()), fill='#b3a184'); d.ellipse(sum(map(tuple, P([(x - 1.4, y + 1.4), (x + 1.4, y - 1.4)])), ()), fill=SHADES[c])
        # The bridges: that of the coast road, and that of the railway
        by = ROAD_Y - SHORE + SLOPE * 251; d.polygon(P([(222, by - 6.5), (282, by - 4.5), (282, by + 6.5), (222, by + 4.5)]), fill='#cfc4ae'); d.polygon(P([(222, by - 5.2), (282, by - 3.2), (282, by + 5.2), (222, by + 3.2)]), fill='#857b7a')
        d.line(P([(440, 465), (486, 472)]), fill='#6a5a55', width=max(1, int(5 / px * k)))
        for x, y, r, t in T['trees']:
            if abs(x) > half or abs(y) > half: continue
            rng = random.Random(int(x * 91 + y * 7)); blob = lambda cx, cy, q: P([(cx + q * math.cos(i * math.pi / 4) * rng.uniform(.8, 1.12), cy + q * math.sin(i * math.pi / 4) * rng.uniform(.8, 1.12)) for i in range(8)]); C = [PINE, rgb('#7d8a52'), rgb('#587255')][t]
            d.polygon(blob(x, y, r), fill=Hx(C * .72))
            if r / px > 1.5: d.polygon(blob(x - r * .14, y + r * .04, r * .8), fill=Hx(C))
            if r / px > 3: [d.polygon(blob(x - r * rng.uniform(.1, .5), y + r * rng.uniform(-.4, .5), r * .24), fill=Hx(C * .55 + PINE_L * .55)) for _ in range(4)]
        flat = lambda pts, c: d.polygon(P(pts), fill=c)
        for x0, y0, x1, y1, e in STATION: flat([(x0, y0), (x1, y0), (x1 + e, y0 + e * .16), (x1 + e, y1 + e * .16), (x0 + e, y1 + e * .16), (x0, y1)], Hx(rgb('#bcae99') * rgb('#6b667c')))
        flat([(-8.6, 24.6), (7.2, 25.4), (6.8, 35), (-9, 34.2)], '#8a6d50'); [flat([(-8.3, 25.5 + q * 1.5), (6.9, 26.3 + q * 1.5), (6.9, 26.8 + q * 1.5), (-8.3, 26 + q * 1.5)], '#76593f') for q in range(6)]
        flat([(5, 7), (6.6, 7), (13.6, 22.4), (12.4, 23)], '#cbb98f'); flat([(-5.6, 7), (-4.4, 7), (-12.6, 19), (-14, 18.6)], '#cbb98f')
        flat([(-5, 0), (5, 0), (5, 6), (-5, 6)], '#cfc6b4'); flat([(-4.7, .3), (4.7, .3), (4.7, 5.7), (-4.7, 5.7)], '#a79f97')
        # the pier, and the boats with their nets out
        for q in ([(-62, -36), (-62, -196)], [(-82, -196), (-44, -196)]):
            d.line(P([(a + 3, b - 1) for a, b in q]), fill='#3d6f7c', width=max(1, int(4.4 / px * k))); d.line(P(q), fill='#a58a6c', width=max(1, int(4.4 / px * k))); d.line(P([(a - 1.6, b + (1.6 if q[0][1] == q[1][1] else 0)) for a, b in q]), fill='#d8c09a', width=max(1, int(.7 / px * k)))
        for x, y, a, s in T['boats']:
            if abs(x) > half or abs(y) > half: continue
            c, z = math.cos(a), math.sin(a); L = lambda pts: P([(x + s * (u * c - v * z), y + s * (u * z + v * c)) for u, v in pts])
            if y < -200: d.polygon(L([(-7, 0), (-46, 9), (-40, 2), (-44, -2), (-46, -10)]), fill='#8fbab6')
            for v in (-1, 1): d.polygon(L([(0, v * 3), (-3, v * 13), (-13, v * 15), (-15, v * 7), (-8, v * 4)]), fill='#6f9a94'); d.line(L([(1, v * 2), (-2, v * 14)]), fill='#5f4a44', width=max(1, int(.5 / px * k)))
            d.polygon(L([(9, 0), (5, 2.6), (-7, 2.4), (-8, 0), (-7, -2.4), (5, -2.6)]), fill='#f3ead6'); d.polygon(L([(9, 0), (5, -2.6), (-7, -2.4), (-8, 0)]), fill='#b9aeb0'); d.polygon(L([(4, 1.5), (0, 1.5), (0, -1.5), (4, -1.5)]), fill='#b0483a')
        col = np.asarray(im.resize((N, N), Image.BOX), np.float32) / 255
    if n == 3:  # where the lamps are lit in the evening: along the coast road, and in the towns
        rng = np.random.default_rng(5); w = (city * .8 + town * .6 * (np.min([ways[q] for q in 'cr'], 0) < 9) * 2.4 + .9 * (np.abs(real - ROAD_Y) < 14) * (S.r < 12000)) * land; i = rng.choice(w.size, 1700, False, (w / w.sum()).ravel()); json.dump([int(round(float(v))) for k in i for v in (X.ravel()[k], Y.ravel()[k])], open(os.path.join(ROOT, 'components', 'encounter', 'refuge', 'lamps.json'), 'w'), separators=(',', ':'))
    np.save(os.path.join(TMP, f'raw{n}.npy'), np.clip(col, 0, 1).astype(np.float32)); return n

def window(S): return smooth(.98, .62, 2 * np.maximum(np.abs(S.X), np.abs(S.Y)) / S.w)  # the same as in the shader

def join():
    """From the biggest to the smallest, each takes the mood of the one around it. Then, from the smallest to the biggest, each receives the one inside it."""
    P = [np.load(os.path.join(TMP, f'raw{n}.npy')) for n in range(7)]; q = SIZE // 5
    D = np.load(os.path.join(TMP, 'earth.npz'))['earth']; S = Sheet(WIDTHS[6], SIZE); lon, lat = to_lonlat(S.X, S.Y); outer = bilinear(D, (lon + 180) / 360 * EW - .5, (90 - lat) / 180 * EH - .5)
    for n in range(6, -1, -1):
        S = Sheet(WIDTHS[n], SIZE)
        if n < 6: a = (SIZE - SIZE / 5) / 2; outer = np.stack([np.asarray(Image.fromarray(P[n+1][..., i]).resize((SIZE, SIZE), Image.BICUBIC, box=(a, a, SIZE - a, SIZE - a))) for i in range(3)], -1)
        r = SIZE / 26; edge = 1 - window(S); P[n] = np.clip(P[n] + (blur(outer, r) - blur(P[n], r)) * (.25 + .75 * edge)[..., None], 0, 1)
    for n in range(1, 7):
        S = Sheet(WIDTHS[n], SIZE); w = window(Sheet(WIDTHS[n-1], SIZE)); a = SIZE / 5; i0 = int((SIZE - a) // 2); m = int(math.ceil((SIZE + a) / 2)) - i0
        put = lambda im: np.asarray(Image.fromarray(im).resize((m, m), Image.BOX, box=tuple(np.clip([(i0 - (SIZE - a) / 2) * 5, (i0 - (SIZE - a) / 2) * 5, (i0 + m - (SIZE - a) / 2) * 5, (i0 + m - (SIZE - a) / 2) * 5], 0, SIZE))))
        W = put(w); inner = np.stack([put(P[n-1][..., c]) for c in range(3)], -1); P[n] = P[n].copy(); P[n][i0:i0+m, i0:i0+m] = mix(P[n][i0:i0+m, i0:i0+m], inner, W)
    return P

def save(a, name, q=82):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); f = os.path.join(OUT, name + '.webp'); im.save(f, quality=q, method=2 if DRAFT else 5); print(f'{name} {im.size} {os.path.getsize(f) // 1024} KB')
    s = im.resize((im.width // 2, im.height // 2), Image.LANCZOS); s.save(os.path.join(OUT, name + '-small.webp'), quality=q, method=2 if DRAFT else 5)

# ───────── What is drawn for the models: the wall with the calendar, the front of the station, trees and clouds ─────────

from estilo import Art, brush, curve, fill, poly
def shoot(svg, w, h, name, clear=False, q=84):
    """Chrome draws the grain; what is kept is a picture"""
    import pathlib, subprocess, tempfile
    chrome = os.environ.get('CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t = pathlib.Path(t); (t / 'a.html').write_text(f'<meta charset="utf-8"><style>body{{margin:0}}svg{{display:block;width:{w}px;height:{h}px}}</style>{svg}', encoding='utf8')
        subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={t / "p"}', f'--window-size={w},{h}'] + (['--default-background-color=00000000'] if clear else []) + [f'--screenshot={t / "a.png"}', (t / 'a.html').as_uri()], check=True, capture_output=True, timeout=120)
        im = Image.open(t / 'a.png').convert('RGBA' if clear else 'RGB'); im.load()
    if clear:  # the colour goes on a little under the edge, so that no dark line shows when it is small
        a = np.asarray(im, np.float32); c, m = a[..., :3], (a[..., 3:] > 8).astype(np.float32); f, g = c * m, m
        for r in (2, 6, 18, 60): f2, g2 = blur(c * m, r), blur(m[..., 0], r)[..., None]; f = np.where(g > .02, f, f2); g = np.where(g > .02, g, g2)
        im = Image.merge('RGBA', [*Image.fromarray(np.clip(f / np.maximum(g, .001), 0, 255).astype(np.uint8)).split(), im.getchannel('A')])
    f = os.path.join(OUT, name + '.webp'); im.save(f, quality=q, method=5, exact=True); print(name, im.size, os.path.getsize(f) // 1024, 'KB')
def text(a, x, y, s, size, color, extra=''): a.add(f'<text x="{x}" y="{y}" font-family="Georgia, serif" font-size="{size}" fill="{color}" text-anchor="middle" {extra}>{s}</text>')
box = lambda x, y, w, h, j=0: poly([(x, y + j), (x + w, y - j), (x + w + j, y + h), (x - j, y + h + j)])
oval = lambda x, y, rx, ry, n=14: curve([(x + rx * math.cos(i * 2 * math.pi / n), y + ry * math.sin(i * 2 * math.pi / n)) for i in range(n)])
def solid(a, d, c, dark, p, q, light=None, l0=None, l1=None):
    a.add(fill(d, c)); a.shade(d, dark, p, q, .95)
    if light: a.shade(d, light, l0, l1, .9)

def calendar():
    """The month of June, and the Earth printed on it. Nobody knows which photograph it was: this one is drawn."""
    a = Art(900, 1260, 7); W = 900; a.add(fill(box(0, 0, 900, 1260), '#f4ecda')); a.shade(box(0, 0, 900, 1260), '#cdb996', (1000, 1300), (250, 500), .8); a.add(fill(box(48, 50, 804, 700, 1.5), '#12162c')); a.shade(box(48, 50, 804, 700), '#2c3357', (450, 60), (450, 700), .7)
    r = random.Random(4); [a.add(f'<circle cx="{r.uniform(60, 840):.0f}" cy="{r.uniform(62, 740):.0f}" r="{r.choice((1.4, 1.8, 2.6)):.1f}" fill="#e9e0cf"/>') for _ in range(60)]
    X, Y, K = 450, 400, 292; e = oval(X, Y, K, K, 24); a.glow((X, Y), K * 1.22, '#6fa3b8', .7); a.add(fill(e, '#2f6d92')); a.add(f'<clipPath id="e"><path d="{e}"/></clipPath><g clip-path="url(#e)">'); a.shade(e, '#5b9db0', (X - 290, Y - 120), (X + 60, Y + 60), .8)
    # Africa and Arabia, as the astronauts saw them, with the south full of ice
    q = lambda *p: [(X + u * K, Y + v * K) for u, v in p]
    AF = q((-.52,-.56),(-.40,-.72),(-.18,-.79),(.02,-.74),(.16,-.70),(.27,-.58),(.36,-.40),(.52,-.33),(.44,-.17),(.30,-.03),(.29,.14),(.20,.30),(.12,.45),(-.01,.52),(-.09,.38),(-.13,.18),(-.18,.02),(-.20,-.13),(-.33,-.19),(-.48,-.24),(-.56,-.38)); AR = q((.22,-.74),(.40,-.80),(.56,-.66),(.62,-.52),(.50,-.40),(.38,-.46),(.30,-.60)); MA = q((.44,.12),(.51,.06),(.52,.20),(.45,.36),(.38,.30))
    for P_ in (AF, AR, MA): d = curve(P_); a.add(fill(d, '#c58f55')); a.shade(d, '#e8c184', (X - 200, Y - 230), (X + 60, Y - 20), .9)
    d = curve(q((-.34,-.20),(-.10,-.24),(.16,-.18),(.27,-.06),(.24,.12),(.02,.16),(-.14,.06),(-.2,-.1))); a.add(fill(d, '#76854c')); a.shade(d, '#4e6b48', (X + 80, Y + 40), (X - 40, Y - 60), .8)
    a.shade(curve(AF), '#6d4038', (X + 170, Y + 60), (X, Y - 30), .7); a.add(fill(curve(q((-.8,.86),(-.4,.78),(0,.82),(.5,.76),(.9,.84),(.6,1.1),(-.6,1.1))), '#f5f1e4'))
    for P_, w in [(((-1,-.30),(-.7,-.14),(-.42,-.06),(-.16,-.10),(.1,.0)),17),(((-.9,.10),(-.6,.24),(-.3,.22),(-.02,.36),(.3,.34),(.66,.18)),30),(((-.8,.42),(-.5,.46),(-.2,.62),(.2,.58),(.5,.62),(.8,.46)),38),(((.2,-.12),(.42,-.02),(.62,-.08),(.9,.06)),20),(((-.5,.62),(-.2,.76),(.2,.72),(.56,.74)),26),(((-.3,-.5),(-.1,-.46),(.1,-.52)),9),(((.5,.5),(.62,.36),(.8,.34)),15),(((-.7,.6),(-.62,.7),(-.44,.72)),15),(((-.1,-.86),(.2,-.9),(.5,-.8)),14),(((-.86,-.05),(-.7,.04),(-.5,.03)),10)]:
        L_ = q(*P_); a.add(brush([(x + 5, y + 11) for x, y in L_], w * .8, '#8fb4c0', 'opacity=".7"'), brush(L_, w, '#fbf7ea')); a.add(brush([(x + 24, y - w * .8) for x, y in L_[1:]], w * .32, '#fbf7ea'), brush([(x - 30, y + w * 1.1) for x, y in L_[:-1]], w * .26, '#fbf7ea'))
    a.shade(e, '#0d1230', (X + K * 1.05, Y + K * .5), (X + 20, Y - 40), 1); a.shade(e, '#0d1230', (X + K * 1.1, Y + K * .55), (X + 110, Y + 10), 1); a.add('</g>', brush([(X - K * math.cos(t), Y - K * math.sin(t)) for t in [-.5 + i * .17 for i in range(12)]], 10, '#e9f3ee', taper=(.1, .1)))
    text(a, 462, 872, 'JUNE', 104, '#a63a2e', 'letter-spacing="26"'); [text(a, 114 + i * 112, 936, s, 32, '#8d7f70') for i, s in enumerate('SMTWTFS')]
    for i in range(30): c, w = (i + 2) % 7, (i + 2) // 7; text(a, 114 + c * 112, 996 + w * 58, i + 1, 46, '#a63a2e' if c == 0 else '#453d44')
    a.add(brush([(0, 24), (450, 21), (900, 24)], 15, '#8d3a30', taper=(1, 1))); return a.svg(), 900, 1260, 'calendar'

def wall():
    """The wall that the calendar hangs on: 5.6 by 3 metres, 300 to a metre"""
    a = Art(1680, 900, 9); w = box(0, 0, 1680, 900); a.add(fill(w, '#a3b5a5')); a.glow((560, 330), 760, '#f3e6bd', .75, 560); a.shade(w, '#5f7874', (1800, 200), (900, 420), .9); a.shade(w, '#5f7874', (840, -80), (840, 160), .7)
    d = box(0, 560, 1680, 340); solid(a, d, '#e2d8c4', '#8f8790', (1750, 900), (700, 600)); [a.add(brush([(x, 562), (x + .6, 900)], 2.6, '#b7ad9f', taper=(1, 1))) for x in range(8, 1680, 52)]; [a.add(brush([(0, y), (840, y + 1), (1680, y)], 2.6, '#b7ad9f', taper=(1, 1))) for y in (612, 664, 716, 768, 820, 872)]; a.add(brush([(-9, 558), (840, 556), (1690, 558)], 13, '#46706c', taper=(1, 1)))
    # the light of the door, on the wall
    s = poly([(300, 900), (380, 250), (735, 215), (820, 900)]); a.shade(s, '#fdf0c6', (400, 900), (640, 180), .8, .25)
    # the shadow of the calendar, a sink, a mirror, the keys, a shelf with cans of oil
    a.shade(box(745, 292, 232, 316), '#39504c', (1000, 0), (740, 0), .9); a.add(f'<circle cx="840" cy="262" r="6" fill="#4a4048"/>', brush([(790, 292), (840, 262), (890, 292)], 3, '#4a4048', taper=(1, 1)))
    b = curve([(1080, 640), (1330, 640), (1324, 690), (1286, 728), (1124, 728), (1086, 690)]); a.shade(box(1100, 660, 270, 100), '#6b6670', (1370, 0), (1090, 0), .7); solid(a, b, '#fbf5e6', '#a59ca0', (1340, 700), (1120, 640)); solid(a, oval(1205, 640, 126, 13), '#e9dfcd', '#a39aa0', (1330, 0), (1090, 0)); a.add(brush([(1205, 636), (1205, 604), (1222, 598), (1232, 616)], 9, '#9aa1a8', taper=(1, .9))); [a.add(brush([(x - 12, 612), (x + 12, 611)], 6, '#b9bec2', taper=(1, 1)), brush([(x, 614), (x, 634)], 7, '#8d9298', taper=(1, 1))) for x in (1164, 1246)]; a.add(brush([(1205, 728), (1204, 800), (1205, 900)], 16, '#b9b0ac', taper=(1, 1)))
    a.shade(box(1118, 330, 210, 230), '#40565a', (1330, 0), (1110, 0), .8); solid(a, box(1106, 318, 206, 232, 1), '#7d5a48', '#4a3434', (1320, 0), (1100, 0)); m = box(1118, 330, 182, 208); solid(a, m, '#9fbcc0', '#5c7c8a', (1310, 560), (1120, 330)); a.shade(poly([(1130, 538), (1218, 330), (1262, 330), (1176, 538)]), '#f3f0dc', (1130, 330), (1250, 540), .8)
    a.shade(box(1424, 420, 150, 34), '#40565a', (0, 470), (0, 410), .7); tw = poly([(1420, 398), (1500, 396), (1504, 560), (1462, 566), (1418, 558)]); solid(a, tw, '#c9604c', '#7d3436', (1510, 0), (1420, 0)); a.add(brush([(1410, 396), (1460, 392), (1512, 395)], 7, '#8d9298', taper=(1, 1)), brush([(1424, 536), (1460, 540), (1500, 536)], 6, '#f3e2c0', taper=(1, 1)))
    solid(a, box(96, 470, 400, 15), '#8a6248', '#4d3632', (520, 0), (100, 0)); a.shade(box(104, 485, 396, 36), '#46605b', (0, 485), (0, 525), .8)
    for i, c in enumerate(['#c2452f', '#2f6480', '#e0b04e', '#c2452f', '#efe6d0', '#2f6480', '#e0b04e']): x = 112 + i * 53; d = box(x, 400 + (i % 3 == 2) * 12, 40, 70 - (i % 3 == 2) * 12); solid(a, d, c, '#3b2d3a', (x + 46, 0), (x + 12, 0)); a.add(fill(box(x + 3, 426, 34, 18), '#f6eeda' if i != 4 else '#a63a2e'), brush([(x, 402 + (i % 3 == 2) * 12), (x + 20, 404 + (i % 3 == 2) * 12), (x + 40, 402 + (i % 3 == 2) * 12)], 4, '#f3ead8', taper=(.4, .4)))
    solid(a, box(196, 236, 178, 104, 1), '#7a5442', '#4a3130', (380, 0), (196, 0)); [a.add(f'<circle cx="{214 + i * 24}" cy="258" r="3.4" fill="#e7c987"/>', brush([(214 + i * 24, 260), (213 + i * 24, 288 + (i * 37 % 17))], 5, ['#d7a65a', '#c3c6c6', '#b98d5a'][i % 3], taper=(.6, 1)), fill(box(208 + i * 24, 290 + (i * 37 % 17), 11, 15), ['#b8432f', '#f0e6d0', '#3a7088'][i % 3])) for i in range(7) if i != 4]
    a.shade(w, '#4b5f60', (0, 940), (0, 800), .5); return a.svg(), 1680, 900, 'wall'

def front():
    """The front of the station: 10 by 3.4 metres, 160 to a metre. The door is a hole in the model."""
    a = Art(1600, 544, 12); w = box(0, 0, 1600, 544); a.add(fill(w, '#f1e6cf')); a.shade(w, '#c2a994', (1700, 600), (500, 120), .85); r = random.Random(3)
    solid(a, box(0, 0, 1600, 74), '#b8452f', '#6f2830', (0, 90), (0, 6)); a.add(brush([(0, 78), (800, 80), (1600, 78)], 9, '#fbf3df', taper=(1, 1)), brush([(0, 6), (800, 4), (1600, 6)], 8, '#e58a5c', taper=(1, 1))); a.shade(box(0, 84, 1600, 54), '#8d7480', (0, 84), (0, 142), .9); [text(a, x, 57, s, 50, '#fdf4e0', 'letter-spacing="14" font-weight="bold"') for x, s in ((420, 'GASOLINE'), (1200, 'COLD DRINKS'))]
    solid(a, box(0, 470, 1600, 74), '#7f9a92', '#4c6468', (0, 560), (0, 470)); a.add(brush([(0, 468), (800, 470), (1600, 468)], 6, '#dfe6d6', taper=(1, 1)))
    # a big window: the low sun in the glass, and what is for sale
    a.shade(box(120, 170, 520, 270), '#8d7480', (0, 440), (0, 170), .5); solid(a, box(104, 158, 512, 264, 1), '#4c6a68', '#2f4249', (620, 0), (100, 0)); g = box(120, 174, 480, 232); solid(a, g, '#3f5a66', '#22303f', (600, 420), (240, 170)); a.shade(poly([(120, 406), (230, 174), (330, 174), (222, 406)]), '#f6c98a', (130, 174), (320, 420), .95); a.shade(poly([(260, 406), (366, 174), (396, 174), (292, 406)]), '#f6c98a', (270, 174), (390, 420), .8)
    for i in range(9): x = 380 + i * 24; a.add(fill(box(x, 352 - (i * 31 % 26), 19, 54 + (i * 31 % 26)), ['#c2452f', '#e0b04e', '#e9dcc0', '#3a7a8a'][i * 7 % 4])); a.shade(box(x, 330, 19, 76), '#22303f', (0, 410), (0, 340), .8)
    [a.add(brush([(x, 172), (x + .5, 290), (x, 408)], 8, '#dfe6d6', taper=(1, 1))) for x in (280, 440)]; solid(a, box(96, 422, 528, 17), '#f3ead6', '#a08e8c', (0, 442), (0, 420)); solid(a, box(150, 196, 92, 60, 1), '#f3e4bc', '#c9a878', (250, 270), (150, 190)); text(a, 196, 238, 'OPEN', 30, '#a63a2e', 'font-weight="bold"')
    # to the right, the restrooms, a machine of cold drinks and a bench
    a.shade(box(1040, 176, 150, 300), '#8d7480', (1200, 0), (1040, 0), .8); solid(a, box(1022, 164, 132, 306, 1), '#5c8a86', '#35565c', (1170, 0), (1020, 0)); [solid(a, box(1038, y, 100, 116), '#6b9a94', '#406468', (1140, y + 120), (1040, y)) for y in (184, 330)]; a.add(f'<circle cx="1138" cy="322" r="6" fill="#f0cf8a"/>'); solid(a, box(1040, 128, 98, 30, 1), '#f6ecd6', '#c9ae8e', (1140, 160), (1040, 130)); text(a, 1089, 150, 'RESTROOM', 17, '#453d44', 'font-weight="bold"')
    a.shade(box(1262, 236, 150, 240), '#8d7480', (1430, 0), (1250, 0), .9); solid(a, box(1236, 224, 142, 252, 1), '#c2412f', '#6b2430', (1400, 0), (1230, 0), '#f08a5e', (1236, 0), (1262, 0)); a.add(fill(box(1254, 244, 106, 44), '#f8efdc')); text(a, 1307, 276, 'ICE COLD', 20, '#a63a2e', 'font-weight="bold"'); solid(a, box(1262, 304, 60, 112), '#2f3b48', '#1f2733', (0, 420), (0, 300)); [a.add(brush([(1272 + i * 13, 402), (1272 + i * 13, 350)], 9, ['#8fb7a6', '#d8a35a', '#a9543e', '#8fb7a6'][i], taper=(1, .4))) for i in range(4)]
    for _ in range(36): x, y = r.uniform(0, 1600), r.uniform(100, 460); a.add(brush([(x, y), (x + r.uniform(-4, 4), y + r.uniform(18, 60))], r.uniform(2, 5), '#d2bfa3', 'opacity=".55"'))
    a.shade(box(640, 110, 330, 400), '#a68c88', (0, 80), (0, 260), .5); return a.svg(), 1600, 544, 'front'

def sprites():
    """Three trees, a palm and three clouds, on nothing. 512 each, in two rows of four."""
    a = Art(2048, 1024, 21); r = random.Random(8)
    def crown(cx, cy, w, h, lobes, c, dark, light):
        for back in (1, 0):
            for i in range(lobes):
                t = math.pi * (1.06 * i / (lobes - 1) - .03); R = r.uniform(.30, .40) * w; x = cx - math.cos(t) * w * (.62 if back else .44); y = cy - math.sin(t) * h * (.62 if back else .28) + (0 if back else h * .12); d = curve([(x + R * math.cos(k * math.pi / 5) * r.uniform(.86, 1.1), y + R * .82 * math.sin(k * math.pi / 5) * r.uniform(.86, 1.1)) for k in range(10)])
                a.add(fill(d, dark if back else c)); a.shade(d, dark, (x + R, y + R * .9), (x - R * .2, y - R * .1), .95); a.shade(d, light, (x - R, y - R), (x, y), .95 if not back else .5)
                for _ in range(7): u, v = x + r.uniform(-.7, .5) * R, y + r.uniform(-.7, .5) * R; a.add(brush([(u, v), (u + 9, v - 6), (u + 19, v - 2)], 5, light if u < x else dark, 'opacity=".8"'))
    # a live oak, wide and low, with moss hanging
    for x, q in ((-90, -120), (0, -190), (100, -130)): a.add(brush([(256, 506), (256 + x * .35, 420), (256 + x, 400 + q * .5)], 40 if not x else 26, '#5a4340', taper=(1, .4)))
    crown(256, 300, 252, 250, 7, '#62774b', '#3c5146', '#a2a85e'); [a.add(brush([(x, y), (x + 3, y + 30), (x - 2, y + r.uniform(44, 74))], 7, '#a3a87c', 'opacity=".85"')) for x, y in [(r.uniform(130, 380), r.uniform(330, 375)) for _ in range(16)]]
    # a pine
    a.add(brush([(768, 508), (772, 300), (766, 90)], 24, '#74503f', taper=(1, .5)), brush([(762, 500), (766, 320), (762, 200)], 6, '#c08a5e', taper=(1, .5)))
    for i in range(9): y = 330 - i * 34; w = 128 - i * 9 + r.uniform(-14, 14); x = 768 + r.uniform(-16, 16); d = curve([(x - w, y + 14), (x - w * .5, y - 26), (x, y - 40), (x + w * .5, y - 26), (x + w, y + 16), (x + w * .4, y + 26), (x - w * .4, y + 24)]); a.add(fill(d, '#4f6a4c')); a.shade(d, '#34493f', (x + w, y + 20), (x - w * .1, y - 10), .95); a.shade(d, '#98a45e', (x - w, y - 40), (x - w * .1, y), .9)
    # a round tree
    a.add(brush([(1280, 508), (1282, 420), (1278, 330)], 30, '#5a4340', taper=(1, .5))); crown(1280, 250, 230, 290, 6, '#7d8a50', '#4c6149', '#bdb768')
    # a palm
    a.add(brush([(1800, 508), (1786, 360), (1796, 200)], 24, '#8a6a52', taper=(1, .7)), brush([(1792, 500), (1779, 360), (1789, 210)], 7, '#d0a678', taper=(1, .7)))
    for i in range(13): t = math.pi * (i / 12 * 1.5 - .25); L_ = r.uniform(120, 158); x, y = 1796 - math.cos(t) * L_, 200 - math.sin(t) * L_ * .62 + 40; mx, my = 1796 - math.cos(t) * L_ * .55, 176 - math.sin(t) * L_ * .7; lit = x < 1796; a.add(brush([(1796, 200), (mx, my), (x, y)], 30, ['#5f7c4e', '#7d9155'][lit], taper=(.4, .1)), brush([(1796, 197), (mx, my - 5), (x, y - 4)], 6, ['#8fa05c', '#c3c072'][lit]))
    # clouds with a flat base, lit from the west
    for i in range(3):
        cx, cy = 256 + i * 512, 850; w = 180 + i * 18; puffs = [(cx + u * w, cy - v * w, q * w) for u, v, q in [(-.72,.02,.24),(-.42,.18,.34),(-.05,.36,.42),(.34,.22,.36),(.70,.04,.26),(-.2,.02,.36),(.2,.0,.38),(-.5,-.03,.26),(.5,-.03,.28)]]; r.shuffle(puffs)
        base = poly([(-9e3, -9e3), (9e3, -9e3), (9e3, cy + 40), (-9e3, cy + 40)]); a.add(f'<clipPath id="k{i}"><path d="{base}"/></clipPath><g clip-path="url(#k{i})">')
        for x, y, R in sorted(puffs, key=lambda p: p[1]): d = curve([(x + R * math.cos(k * math.pi / 6) * r.uniform(.9, 1.07), y + R * math.sin(k * math.pi / 6) * r.uniform(.88, 1.05)) for k in range(12)]); a.add(fill(d, '#f0e7d8')); a.shade(d, '#8d9db0', (x + R, y + R), (x - R * .1, y - R * .1), .95); a.shade(d, '#fffaf0', (x - R, y - R), (x - R * .1, y), .95)
        a.shade(box(cx - w * 1.1, cy - 40, w * 2.2, 90), '#7f90a6', (0, cy + 44), (0, cy - 60), 0); a.add('</g>')
    return a.svg(), 2048, 1024, 'sprites'

def draw(what): svg, w, h, name = globals()[what](); shoot(svg, w, h, name, what == 'sprites')

def moon():
    """The ground of the Moon, for the end: craters over craters, with the light from the west"""
    n, m = (2048, 1024); S = Sheet(200.0, n); H = (S.fbm(60, 500, 8, .55) * 2.2)[:m]; r = np.random.default_rng(9); X, Y = S.X[:m], S.Y[:m] - S.Y[:m].mean()
    for i in range(900):
        R = min(20, .55 / (r.random() ** .62 + .012)); x, y = r.uniform(-100, 100), r.uniform(-50, 50); a, b = int((x + 100 - R * 1.8) / S.px), int((x + 100 + R * 1.8) / S.px); c, e = int((50 - y - R * 1.8) / S.px), int((50 - y + R * 1.8) / S.px); a, c, b, e = max(a, 0), max(c, 0), min(b, n), min(e, m)
        if b <= a or e <= c: continue
        q = np.hypot(X[c:e, a:b] - x, Y[c:e, a:b] - y) / R * (1 + .025 * np.sin(3 * np.arctan2(Y[c:e, a:b] - y, X[c:e, a:b] - x) + i)); bowl = np.where(q < 1, (q * q - 1) * .9 + .32, .32 * np.exp(-((q - 1) / .28) ** 2)); H[c:e, a:b] = H[c:e, a:b] * (1 - .8 * (q < 1)) + bowl * R * .42
    sea = smooth(.0, .3, S.fbm(90, 520, 5, .5)[:m]); col = mix(np.broadcast_to(rgb('#b3aaa0'), H.shape + (3,)).copy(), rgb('#8b8585'), sea * .8); return tones(col, H, S.px, rgb('#4a4758'), rgb('#eae1d0'), 1.5, .22)

LEVELS = next(([int(c) for c in a[9:]] for a in sys.argv if a.startswith('--levels=')), range(7))  # --levels=45 paints only those two again
args = [a for a in sys.argv[1:] if a[0] != '-']; OUT = args[0] if args else 'public/illustrations/refuge'; ONLY = args[1:]
TMP = os.path.join(os.environ.get('TEMP', '/tmp'), 'refuge-draft' if DRAFT else 'refuge-paint'); os.makedirs(TMP, exist_ok=True)
if __name__ == '__main__':
    t0 = time.time(); jobs = {'clouds': clouds}
    with ProcessPoolExecutor(5 if DRAFT else 2) as pool:
        cl = pool.submit(clouds) if not ONLY or 'clouds' in ONLY else None
        if not ONLY or 'earth' in ONLY: E, L = pool.submit(earth).result(); np.savez(os.path.join(TMP, 'earth.npz'), earth=E.astype(np.float32), high=L.astype(np.float32)); print('earth', round(time.time() - t0)); save(E, 'earth')
        if not ONLY or 'ground' in ONLY:
            T = json.load(open(os.path.join(TMP, 'things.json'))) if '--same' in sys.argv else things(); json.dump(T, open(os.path.join(TMP, 'things.json'), 'w'));   # --same: the town has not changed
            within = lambda L, R_: [v for v in L if math.hypot(v[0], v[1] * .8) < R_]; near = dict(houses=within(T['houses'], 620), trees=within(T['trees'], 640), boats=within(T['boats'], 700), cars=within(T['cars'], 520), people=T['people'], shade=T['shade'], roofs=ROOFS, tower=TOWER, light=LIGHT, rail=[[round(a), round(b)] for a, b in RAIL])
            json.dump(near, open(os.path.join(ROOT, 'components', 'encounter', 'refuge', 'things.json'), 'w'), separators=(',', ':')); print({k: len(v) for k, v in near.items()})
            list(pool.map(level, LEVELS)); print('levels', round(time.time() - t0))
            for n, a in enumerate(join()): save(a, f'ground-{n}')
        if not ONLY or 'moon' in ONLY: save(moon(), 'moon', 80)
        if not ONLY or 'art' in ONLY: list(pool.map(draw, ('calendar', 'wall', 'front', 'sprites')))
        if cl: save(cl.result(), 'clouds', 78)
    print('done in', round(time.time() - t0), 's, the station is at', LON0, LAT0)
