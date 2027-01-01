"""The ground under "Black Crow": water, two wooded coasts and a city, painted from above, and the list of what stands on it.
One unit is about a metre, but nothing is to scale: a journey of a day goes by in one minute. x goes to the right, y goes forward."""
import json, math, pathlib, random
import numpy as np
from PIL import Image, ImageDraw
HERE = pathlib.Path(__file__).resolve().parent
SCENE = HERE.parent.parent / 'components' / 'encounter' / 'black-crow' / 'scene.json'
X0, X1, Y0, Y1 = -240, 240, -120, 1416      # the painted ground, in three sheets
rgb = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], np.float32)
R = random.uniform

def smooth_line(p, n=10):
    """More points along a line, with round corners"""
    out = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i-1, 0)], p[i], p[i+1], p[min(i+2, len(p)-1)]
        for k in range(n): t = k / n; out.append(tuple(.5 * (2*b[q] + (c[q]-a[q])*t + (2*a[q]-5*b[q]+4*c[q]-d[q])*t*t + (3*b[q]-a[q]-3*c[q]+d[q])*t**3) for q in (0, 1)))
    return out + [p[-1]]
def island(x, y, rx, ry, seed):
    r = random.Random(seed); return smooth_line((lambda q: q + q[:1])([(x + rx * math.cos(i * .698) * r.uniform(.72, 1.1), y + ry * math.sin(i * .698) * r.uniform(.72, 1.1)) for i in range(9)]), 5)
SHORE = smooth_line([(34,-160),(26,-60),(20,0),(33,48),(24,84),(15,112),(30,152),(36,186),(24,216),(21,240),(25,262),(20,290),(12,312),(17,336),(2,358),(-34,372),(-62,404),(-118,416),(-160,452),(-300,470)])
NORTH = smooth_line([(-300,628),(-190,640),(-140,620),(-92,652),(-46,646),(-20,660),(0,657),(22,661),(48,644),(90,654),(130,628),(190,646),(300,632)])
SOUTH = smooth_line([(300,770),(200,752),(150,768),(96,744),(52,756),(24,741),(0,744),(-28,739),(-60,754),(-110,740),(-170,762),(-300,748)])
CITY = [(-300,839),(-74,839),(-70,832),(-30,832),(-26,840),(40,840),(44,834),(110,834),(116,842),(300,842)]
LAND = [SHORE + [(-300,-160)], NORTH + SOUTH, CITY + [(300,1500),(-300,1500)],
        island(84,46,17,24,3), island(124,150,24,34,5), island(66,206,7,10,8), island(-74,520,26,20,2), island(82,476,24,34,11), island(52,428,6,8,4), island(-128,566,30,22,9), island(140,566,34,24,6), island(-38,470,5,4,1)]
ROADS = {   # width, points
    'first': (7.4, smooth_line([(-150,-40),(-96,30),(-58,84),(-24,122),(-10,152),(-7,186),(-17,220),(-42,252),(-56,296),(-50,340),(-70,384),(-130,404),(-230,420)])),
    'ferry': (8.6, smooth_line([(0,655),(0,668),(5,684),(4,702),(-4,718),(-4,734),(-2,741)])),
    'side': (6, smooth_line([(4,694),(40,700),(92,694),(150,706),(240,700)])),
    'taxi': (9, smooth_line([(-2,842),(-1,858),(1,880),(2,904),(2,933)])) }
RAIL = [(15, 846), (15, 1500)]

def dist(X, Y, P, closed=True):
    d = np.full(X.shape, 1e9, np.float32); inside = np.zeros(X.shape, bool); Q = P[1:] + P[:1] if closed else P[1:]
    for (x0, y0), (x1, y1) in zip(P, Q):
        dx, dy = x1 - x0, y1 - y0; L = dx * dx + dy * dy
        if L == 0: continue
        t = np.clip(((X - x0) * dx + (Y - y0) * dy) / L, 0, 1); d = np.minimum(d, (X - x0 - t * dx) ** 2 + (Y - y0 - t * dy) ** 2)
        if closed and dy: inside ^= ((y0 > Y) != (y1 > Y)) & (X < dx * (Y - y0) / dy + x0)
    d = np.sqrt(d); return np.where(inside, d, -d) if closed else d
_GRID = []
def coast(X, Y):
    """How far inland a place is; under 0, out at sea. It is worked out once, for each unit, and then only looked up."""
    if not _GRID: gx, gy = np.meshgrid(np.arange(X0 - 2, X1 + 3, dtype=np.float32), np.arange(Y0 - 2, Y1 + 3, dtype=np.float32)); _GRID.append(np.max([dist(gx, gy, p) for p in LAND], 0))
    g = _GRID[0]; u = np.clip(np.asarray(X) - X0 + 2, 0, g.shape[1] - 1.001); v = np.clip(np.asarray(Y) - Y0 + 2, 0, g.shape[0] - 1.001); i, j = u.astype(int), v.astype(int); f, h = u - i, v - j
    return ((g[j, i] * (1 - f) + g[j, i + 1] * f) * (1 - h) + (g[j + 1, i] * (1 - f) + g[j + 1, i + 1] * f) * h).astype(np.float32)
def noise(shape, step, seed, octaves=4):
    r = np.random.default_rng(seed); out = np.zeros(shape, np.float32); g = 1; tot = 0
    for _ in range(octaves):
        n = Image.fromarray(r.random((max(2, int(shape[0] / step) + 2), max(2, int(shape[1] / step) + 2))).astype(np.float32)); out += g * (np.asarray(n.resize((shape[1], shape[0]), Image.BICUBIC)) - .5) * 2; tot += g * g; g *= .55; step = max(2, step / 2)
    return out / math.sqrt(tot)
def ramp(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lay(c, tone, k): return c + (rgb(tone) - c) * np.clip(k, 0, 1)[..., None]

def near(p, x, y): return min(math.hypot(x - a, y - b) for a, b in p)
def scene():
    """What stands on the ground: [name, x, y, size, turn]. Trees are apart, because there are thousands: [kind, x, y, size]."""
    random.seed(77); trees = []; things = []; cells = {}
    n = 60000; x = np.array([R(X0, X1) for _ in range(n)], np.float32); y = np.array([R(Y0, 760) for _ in range(n)], np.float32); s = coast(x, y); patch = np.sin(x * .05 + 1) * np.sin(y * .043 + 2) + .5 * np.sin(x * .13 + y * .11)
    for i in range(n):
        a, b, q = float(x[i]), float(y[i]), float(s[i])
        if q < 3.4: continue
        beach = 236 < b < 296 and a > -9 + 4 * math.sin(b * .3); pier = math.hypot(a - 10, b - 318) < 11
        if beach or pier or patch[i] < -.92: continue
        if any(near(p, a, b) < w * .5 + (3.1 if q > 6 else 2.6) for w, p in ROADS.values()) or (abs(a) < 30 and (b < 668 and b > 640 or 728 < b < 760)): continue
        size = R(6.5, 11.5) * (.72 if q < 7 else 1); gap = size * .47; k = (int(a // 6), int(b // 6))
        if any(math.hypot(a - u, b - v) < gap + g for du in (-1, 0, 1) for dv in (-1, 0, 1) for u, v, g in cells.get((k[0] + du, k[1] + dv), ())): continue
        cells.setdefault(k, []).append((a, b, gap)); trees.append([3 if patch[i] > .95 and R(0, 1) < .6 else random.choice([0, 0, 1, 2]), round(a, 1), round(b, 1), round(size, 1)])
    # the rocks of the shore, with some logs that the sea has brought
    for p in LAND[:2] + LAND[3:]:
        for (u0, v0), (u1, v1) in zip(p, p[1:]):
            L = math.hypot(u1 - u0, v1 - v0)
            for _ in range(int(L / 2.6)):
                t = R(0, 1); a, b = u0 + (u1 - u0) * t + R(-2.2, 2.2), v0 + (v1 - v0) * t + R(-2.2, 2.2)
                if abs(a) > 235 or not Y0 < b < 780 or (abs(a) < 13 and 640 < b < 760) or math.hypot(a - 12, b - 316) < 7: continue
                if 238 < b < 290 and R(0, 1) < .55: continue
                things.append([f'rock{random.randrange(3)}', round(a, 1), round(b, 1), round(R(1.1, 1.7) * random.choice([1, 1, 1.9, 2.7]), 1), round(R(0, 6.28), 2)])
    for a, b, t in [(15,246,.5),(17.6,252,-.3),(2,270,1.1),(12,281,2.2),(18,276,.2),(-2,254,1.7),(8,240,1.3),(24,-20,.4),(26,150,.2),(6,356,1.2),(-30,656,1.4),(60,650,1.9)]: things.append(['log', a, b, R(1.3, 2.3), t])
    # the beach, seen from very near: stones of every size
    for _ in range(330):
        a, b = R(-7, 23), R(242, 288)
        if math.hypot(a - 9.4, b - 264) < 1.5: continue
        things.append([f'rock{random.randrange(3)}', round(a, 2), round(b, 2), round(R(.28, .9) * random.choice([1, 1, 1.5]), 2), round(R(0, 6.28), 2)])
    # the city: two streets of warehouses and offices, and then houses, houses, houses
    def block(names, x0, x1, y0, y1, w, h, gap):
        b = y0
        while b + h < y1:
            a = x0
            while a + w < x1:
                if not (-7 < a + w / 2 < 25 and b < 936) and abs(a + w / 2 - 15) > w / 2 + 6 and not (abs(a + w / 2 - 1) < w / 2 + 5.4 and b < 934): things.append([random.choice(names), round(a + w / 2 + R(-.5, .5), 1), round(b + h / 2 + R(-.5, .5), 1), round(w * R(.93, 1.04), 1), random.choice([0, 0, 3.14]) + round(R(-.02, .02), 3)])
                a += w + gap
            b += h + gap
    for a in (-66, -49, -32, 40, 57, 74, 91, 108): things.append(['shed', a, 851, 12.5, R(-.02, .02)])
    block(['flat0', 'flat1', 'flat2'], -236, 236, 868, 930, 15, 17, 3.4)
    for row in range(19):       # streets go across, with a line of roofs at each side
        b = 938 + row * 24.6
        for side in (0, 1):
            a = -238
            while a < 236:
                if abs(a - 15) > 11: things.append([random.choice(['house0', 'house0', 'house1', 'house2']), round(a + R(-.3, .3), 1), round(b + (0 if side == 0 else 11.4) + R(-.4, .4), 1), 7.6, 1.571 * 0 + R(-.02, .02)])
                if R(0, 1) < .55: trees.append([3, round(a + 5.3, 1), round(b + R(-4, 4) + (0 if side == 0 else 11.4), 1), round(R(3, 5), 1)])
                a += 10.6
    return trees, things

def main(out):
    out = pathlib.Path(out); W, H = X1 - X0, Y1 - Y0
    xs = (np.arange(W * 2) + .5) / 2 + X0; ys = Y1 - (np.arange(H * 2) + .5) / 2; X, Y = np.meshgrid(xs.astype(np.float32), ys.astype(np.float32)); s = coast(X, Y); Image.fromarray(np.uint8(np.clip(128 + s * 4, 0, 255))).convert('RGB').save(out / 'coast.webp', quality=92, method=4)
    n1, n2, n3 = noise(s.shape, 150, 3), noise(s.shape, 42, 8), noise(s.shape, 16, 12)
    d = -s + n2 * 5; c = np.zeros(s.shape + (3,), np.float32) + rgb('#94b7b0'); c = lay(c, '#6c979c', ramp(2, 16, d)); c = lay(c, '#4c7a88', ramp(12, 46, d)); c = lay(c, '#386378', ramp(38, 110, d + n1 * 30)); c = lay(c, '#6f9ba0', ramp(.35, 1.1, n1 + n3 * .3) * ramp(12, 40, d) * .5); c = lay(c, '#2f566b', ramp(.3, 1.2, -n1 + n2 * .3) * ramp(12, 40, d) * .6)
    l = np.zeros_like(c) + rgb('#41594f'); l = lay(l, '#5d7257', ramp(-.1, .9, n2)); l = lay(l, '#8f8c60', ramp(.75, 1.5, n1 + n2 * .6) * .8); l = lay(l, '#2f4644', ramp(.2, 1.2, -n2 - n3 * .4)); shore = ramp(9, 2.5, s + n3 * 2); l = lay(l, '#a3957c', shore)
    beach = ramp(232, 244, Y) * ramp(298, 286, Y) * ramp(-13, -5, X + n3 * 3) * (Y < 320); l = lay(l, '#b9a987', beach); l = lay(l, '#d3c5a0', beach * ramp(.1, 1, n3)); l = lay(l, '#94846f', beach * ramp(.3, 1.2, -n2 - n3 * .5) * .8)
    town = ramp(836, 842, Y); t = np.zeros_like(c) + rgb('#8e897e'); t = lay(t, '#a59d8c', ramp(0, 1, n2)); t = lay(t, '#7a7672', ramp(.2, 1.2, n3) * .7); garden = ramp(930, 940, Y); t = lay(t, '#7d8560', garden); t = lay(t, '#94966a', garden * ramp(0, 1, n2)); l = l + (t - l) * town[..., None]
    c = np.where((s > 0)[..., None], l, c); im = Image.fromarray(np.uint8(np.clip(c, 0, 255))).resize((W * 4, H * 4), Image.BICUBIC); g = ImageDraw.Draw(im, 'RGBA'); at = lambda x, y: ((x - X0) * 4, (Y1 - y) * 4)
    def stroke(pts, w, color, o):
        L, Q = [], []
        for i, (x, y) in enumerate(pts):
            a, b = pts[max(i-1, 0)], pts[min(i+1, len(pts)-1)]; k = math.hypot(b[0]-a[0], b[1]-a[1]) or 1; h = w / 2 * math.sin(math.pi * min(max(i / (len(pts)-1), .04), .96)) ** .6; nx, ny = -(b[1]-a[1])/k*h, (b[0]-a[0])/k*h; L.append(at(x+nx, y+ny)); Q.append(at(x-nx, y-ny))
        g.polygon(L + Q[::-1], fill=tuple(int(v) for v in rgb(color)) + (int(255 * o),))
    random.seed(9); px = np.array([R(X0, X1) for _ in range(7000)]); py = np.array([R(Y0, 836) for _ in range(7000)]); ps = coast(px, py)
    for x, y, q in zip(px, py, ps):       # the tide, in long strokes, and the moss
        if q < -4: L = R(4, 15) * (1 if q < -20 else .6); b = R(-1.6, 1.6); a = .18 * math.sin(y * .02); stroke([(x - L, y - a * L), (x - L*.3, y + b*.6), (x + L*.4, y + b), (x + L, y + a * L)], R(.4, 1.3), random.choice(['#9dbfbb', '#2f566b', '#7ea6a8', '#2f566b', '#e4dcc0'] if q < -14 else ['#c3d5ca', '#7ea6a8', '#dfe3d0']), R(.22, .55))
        elif q > 6 and not (232 < y < 300 and x > -14): r = R(.8, 2.6); stroke([(x - r, y), (x, y + r * .5), (x + r, y - r * .2)], r, random.choice(['#2c4240', '#6d7f5c', '#4f6652', '#8b8a5e']), R(.3, .6))
    for w, p in list(ROADS.values())[:3]:       # a pale verge at each side
        for k in range(0, len(p) - 1): (x0, y0), (x1, y1) = p[k], p[k+1]; g.line([at(x0, y0), at(x1, y1)], fill=(158, 146, 118, 235), width=int((w + 3) * 4)); g.ellipse([at(x1, y1)[0] - (w+3)*2, at(x1, y1)[1] - (w+3)*2, at(x1, y1)[0] + (w+3)*2, at(x1, y1)[1] + (w+3)*2], fill=(158, 146, 118, 235))
    street = (66, 61, 74, 255)
    for y in (866,): g.rectangle([at(X0, y + 4), at(X1, y - 3)], fill=street)
    for y in (886, 906.6, 932): g.rectangle([at(X0, y + 1.8), at(X1, y - 1.8)], fill=street)
    for row in range(20): y = 938 + row * 24.6 - 6.6; g.rectangle([at(X0, y + 2.4), at(X1, y - 2.4)], fill=street); [g.rectangle([at(x, y + .22), at(x + 2.6, y - .22)], fill=(170, 150, 112, 190)) for x in range(X0, X1, 7)]
    for x in (-164, -84, 78, 158): g.rectangle([at(x - 2.4, 1416), at(x + 2.4, 860)], fill=street)
    g.rectangle([at(8.6, 1416), at(21.4, 850)], fill=(122, 108, 100, 255))        # the bed of the railway
    for _ in range(9000): x, y = R(8.8, 21.2), R(850, 1416); g.ellipse([at(x, y), (at(x, y)[0] + 2, at(x, y)[1] + 2)], fill=random.choice([(94, 80, 80, 255), (158, 142, 124, 255), (76, 66, 72, 255)]))
    for n in range(3): p = im.crop((0, n * 2048, W * 4, (n + 1) * 2048)); p.save(out / f'ground-{n}.webp', quality=80, method=4); p.resize((W * 2, 1024), Image.LANCZOS).save(out / f'ground-{n}-small.webp', quality=78, method=4); print(f'ground-{n}', p.size, (out / f'ground-{n}.webp').stat().st_size // 1024, 'KB', flush=True)
    im.resize((W * 4 // 6, H * 4 // 6), Image.LANCZOS).save(pathlib.Path(__import__('tempfile').gettempdir()) / 'crow-ground.png')

def write_scene():
    trees, things = scene(); q = lambda p: [[round(a, 1), round(b, 1)] for a, b in p]
    SCENE.write_text(json.dumps({'trees': [v for t in trees for v in t], 'things': [[a, round(b, 2), round(c, 2), round(d, 2), round(e, 2)] for a, b, c, d, e in things], 'roads': {k: [w, q(p)] for k, (w, p) in ROADS.items()}}, separators=(',', ':')) + '\n', encoding='utf8'); print(len(trees), 'trees', len(things), 'things', SCENE.stat().st_size // 1024, 'KB')
