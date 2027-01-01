"""The flight of "Black Crow": everything is seen from above, and cut out in layers that stand at different heights.
It writes the sheets of cut-outs (cuts-N.webp) with the place of each one (cuts.json), and the painted ground (ground-N.webp, coast.webp).

    python scripts/ilustracion/black-crow.py public/illustrations/black-crow [cuts|late|ground|ice|scene] [--draft]

It needs Chrome, Pillow and numpy. Up is where the crow flies, and the light comes from the upper left.
The coast is imagined: it is not a map of where her house is."""
import json, math, os, pathlib, random, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from estilo import Art, brush, curve, fill, poly

HERE = pathlib.Path(__file__).resolve().parent
OUT = pathlib.Path(sys.argv[1]); DRAFT = '--draft' in sys.argv
DATA = HERE.parent.parent / 'components' / 'encounter' / 'black-crow' / 'cuts.json'
R = random.uniform; C = random.choice
E = lambda x, y, rx, ry=None, n=14, j=0: curve([(x + rx * math.cos(i * 2 * math.pi / n) * (1 + R(-j, j)), y + (ry or rx) * math.sin(i * 2 * math.pi / n) * (1 + R(-j, j))) for i in range(n)])
B = lambda x, y, w, h, j=0: poly([(x + R(-j, j), y + R(-j, j)), (x + w + R(-j, j), y + R(-j, j)), (x + w + R(-j, j), y + h + R(-j, j)), (x + R(-j, j), y + h + R(-j, j))])
def RB(x, y, w, h, r=8):
    """A box with worn corners"""
    return f'M{x+r:.1f} {y:.1f}L{x+w-r:.1f} {y:.1f}Q{x+w:.1f} {y:.1f} {x+w:.1f} {y+r:.1f}L{x+w:.1f} {y+h-r:.1f}Q{x+w:.1f} {y+h:.1f} {x+w-r:.1f} {y+h:.1f}L{x+r:.1f} {y+h:.1f}Q{x:.1f} {y+h:.1f} {x:.1f} {y+h-r:.1f}L{x:.1f} {y+r:.1f}Q{x:.1f} {y:.1f} {x+r:.1f} {y:.1f}Z'
CELLS = []
def cell(w, h, seed=3):
    def keep(f): CELLS.append((f.__name__, w, h, seed, f)); return f
    return keep
def ob(a, d, base, dark, box, light=None, k=.95, l=.85):
    """Base, a shadow that comes from the lower right, and light from the upper left"""
    x, y, w, h = box; a.add(fill(d, base)); a.shade(d, dark, (x + w, y + h), (x + w * .35, y + h * .3), k)
    if light: a.shade(d, light, (x, y), (x + w * .5, y + h * .45), l)

INK, SOFT, CREAM, PAPER, RED = '#1f1b25', '#37313d', '#f3ecd9', '#fbf5e6', '#c04a36'

# ───────── Trees and shore ─────────
def fir(a, s, tones, arms, seed):
    """A fir seen from the sky: its branches go round, and the lit side is up and to the left"""
    random.seed(seed); dark, mid, lit = tones; c = s / 2
    for ring, (reach, w, n) in enumerate([(1, .15, arms), (.78, .14, arms), (.52, .12, arms - 3)]):
        turn = R(0, 6); order = list(range(n)); random.shuffle(order)
        for i in order:
            t = turn + i * 2 * math.pi / n + R(-.12, .12); r = c * .97 * reach * R(.78, 1); side = math.cos(t + 2.36)      # 1 towards the light
            p = lambda q, o=0: (c + math.cos(t) * r * q - math.sin(t) * o, c + math.sin(t) * r * q + math.cos(t) * o); b = R(-.06, .06) * r
            tone = dark if ring == 0 and side < .5 else mid if side < .35 else lit if ring else mid
            a.add(brush([p(.02), p(.5, b), p(1, b * .4)], s * w, dark, taper=(.8, .05)), brush([p(.05, -s*.008), p(.5, b - s*.012), p(.94, b * .4)], s * w * .62, tone, taper=(.7, .02)))
            for q in (.38, .56, .74):
                for o in (-1, 1): a.add(brush([p(q, b), p(q + .13, b + o * s * w * .34), p(q + .2, b + o * s * w * .6)], s * .02, tone, taper=(1, .1)))
    a.shade(E(c, c, c * .9), dark, (s * .98, s * .98), (s * .42, s * .42), .5)
@cell(300, 300)
def fir0(a): fir(a, 300, ('#22383c', '#3b5c56', '#6d8c6c'), 17, 4)
@cell(300, 300)
def fir1(a): fir(a, 300, ('#24404a', '#446a68', '#83a086'), 15, 9)
@cell(300, 300)
def fir2(a): fir(a, 300, ('#2b3b34', '#52684f', '#9a9c68'), 19, 15)
@cell(320, 320, 6)
def alder(a):
    a.add(fill(E(160, 160, 138, 136, 18, .1), '#4c6148'))
    for r, n, tones in [(112, 26, ['#4c6148', '#5d7450']), (78, 20, ['#6f8655', '#5d7450', '#8b9a5e']), (44, 14, ['#8b9a5e', '#a5ac6c'])]:
        for i in range(n):
            t = i * 6.283 / n + R(-.1, .1); x, y = 156 + r * math.cos(t) * R(.8, 1.05), 154 + r * math.sin(t) * R(.8, 1.05); d = E(x, y, R(19, 30), R(16, 26), 9, .14); a.add(fill(d, C(tones))); a.shade(d, '#33473d', (x + 26, y + 26), (x - 6, y - 6), .8)
    a.shade(E(160, 160, 130), '#2d4238', (300, 300), (150, 150), .6)
def rock(a, s, tones, seed):
    random.seed(seed); base, dark, lit = tones; d = E(s/2, s/2, s*.43, s*.37, 9, .16); ob(a, d, base, dark, (0, 0, s, s), lit)
    for _ in range(4): x, y = R(.25, .6) * s, R(.25, .6) * s; a.add(brush([(x, y), (x + R(.08, .2) * s, y + R(.02, .1) * s), (x + R(.2, .3) * s, y + R(.1, .24) * s)], s * .022, dark))
    for _ in range(10): a.add(fill(E(R(.2, .8) * s, R(.2, .8) * s, s * .01), dark))
@cell(200, 200)
def rock0(a): rock(a, 200, ('#8d8078', '#4a4048', '#c9bda6'), 3)
@cell(200, 200)
def rock1(a): rock(a, 200, ('#a89a8a', '#5b505a', '#e2d6bc'), 5)
@cell(200, 200)
def rock2(a): rock(a, 200, ('#6d6a70', '#393540', '#a9b0ab'), 12)
@cell(120, 420, 8)
def log(a):
    d = curve([(38, 12), (74, 8), (84, 120), (80, 300), (88, 404), (44, 410), (34, 280), (40, 120)]); ob(a, d, '#b3a08a', '#5d4c4a', (30, 0, 60, 420), '#efe2c6')
    for x in (50, 60, 70): a.add(brush([(x, 26), (x + R(-6, 6), 200), (x + R(-4, 4), 396)], 3.4, '#6d5c56'))
    a.add(brush([(78, 150), (104, 128), (114, 104)], 13, '#8d7a6a', taper=(1, .2)), brush([(40, 260), (18, 282), (8, 308)], 11, '#8d7a6a', taper=(1, .2)))
@cell(520, 620, 9)
def raft(a):
    """A raft of logs on its way to the sawmill: that coast lived on wood"""
    for i in range(13):
        for y0 in (22, 222, 420):
            x = 24 + i * 37 + R(-4, 4); y = y0 + R(-12, 12); h = R(162, 184); w = R(25, 34); d = curve([(x, y), (x + w, y + R(-3, 3)), (x + w + R(-3, 3), y + h / 2), (x + w, y + h), (x, y + h), (x + R(-3, 3), y + h / 2)]); ob(a, d, C(['#9c7c5c', '#a98a68', '#8a6a52', '#b49a78']), '#4d3a3a', (x, y, w, h), '#d9bf94'); a.add(brush([(x + w * .6, y + 14), (x + w * .5, y + h * .5), (x + w * .6, y + h - 14)], 3, '#5d4840'))
    for y in (120, 318, 520): a.add(brush([(6, y), (260, y + R(-8, 8)), (512, y)], 7, '#3b3440', taper=(1, 1)))
@cell(200, 260, 4)
def seal(a):
    d = curve([(100, 18), (126, 42), (138, 92), (132, 150), (114, 204), (134, 238), (104, 228), (94, 250), (84, 226), (56, 236), (80, 200), (62, 148), (58, 92), (74, 42)]); ob(a, d, '#6d6a72', '#2f2b36', (50, 10, 100, 240), '#b9bcb6'); a.add(brush([(60, 100), (34, 122), (26, 146)], 17, '#4d4852', taper=(1, .3)), brush([(137, 100), (162, 122), (172, 146)], 17, '#3a3540', taper=(1, .3)))
    for _ in range(26): a.add(fill(E(R(72, 126), R(60, 190), R(1.5, 4)), '#3f3a46'))
@cell(420, 200, 4)
def gull(a):
    for s in (-1, 1):
        X = lambda u: 210 + s * u; d = curve([(X(10), 82), (X(70), 52), (X(128), 66), (X(196), 116), (X(140), 100), (X(80), 100), (X(14), 116)]); ob(a, d, '#e6e4d8', '#8a97a0', (40, 40, 340, 80), '#fffdf4'); a.add(brush([(X(148), 78), (X(174), 96), (X(200), 120)], 16, '#3b3a46', taper=(.3, .1)))
    b = curve([(210, 44), (224, 62), (226, 104), (216, 146), (228, 168), (210, 162), (192, 168), (204, 146), (194, 104), (196, 62)]); ob(a, b, '#fbf5e6', '#a3aeb2', (190, 40, 40, 130)); a.add(brush([(210, 48), (210, 38), (210, 28)], 8, '#e0a24a', taper=(1, .3)))
def cloud(a, w, h, seed):
    """A heap of vapour from above: many small tops, lit from the upper left, that come undone at the edge"""
    random.seed(seed); tops = []
    arms = [(R(.3, .7) * w, R(.32, .68) * h, R(.14, .22) * h) for _ in range(6)]
    for x, y, r in arms: a.glow((x, y), r * 2.3, '#f1f2e8', .8, r * 1.9)
    for x, y, r in arms:
        for _ in range(9): t, q = R(0, 6.283), R(.2, 1.15); tops.append((x + math.cos(t) * r * q * 1.25, y + math.sin(t) * r * q, r * R(.3, .62)))
    for x, y, r in tops: a.glow((x, y), r * 1.55, '#f4f3ea', .95, r * 1.4)
    for x, y, r in sorted(tops, key=lambda p: -p[0] - p[1]): a.glow((x + r * .4, y + r * .45), r * .95, '#a9bcc0', .55); a.glow((x - r * .22, y - r * .25), r * .95, '#fffcf2', 1)
@cell(900, 600)
def cloud0(a): cloud(a, 900, 600, 5)
@cell(900, 520)
def cloud1(a): cloud(a, 900, 520, 18)

# ───────── The ferry: like the old boats of that crossing, with a bow at each end ─────────
FW, FH = 330, 1010
def keel(q, x0=165, y0=505, half=470):
    """The outline of the hull, q times as big"""
    pts = [(0, -1), (.42, -.955), (.76, -.84), (.95, -.62), (1, -.3), (1, .3), (.95, .62), (.76, .84), (.42, .955), (0, 1)]
    return curve([(x0 + 128 * q * x, y0 + half * q * y) for x, y in pts] + [(x0 - 128 * q * x, y0 + half * q * y) for x, y in pts[-2:0:-1]])
@cell(FW, FH, 5)
def ferry_hull(a):
    ob(a, keel(1.03), '#26445e', '#152840', (30, 20, 270, 970), '#5d86a0'); ob(a, keel(.97), CREAM, '#a3a6a6', (40, 30, 250, 950), '#fffdf4'); ob(a, keel(.9), '#7d8486', '#4d5560', (50, 60, 230, 890), '#a3aaa6')
    for x in (108, 165, 222): a.add(brush([(x, 90), (x + 1, 160), (x, 236)], 3.4, '#efe2b0', taper=(1, 1)), brush([(x, 776), (x + 1, 850), (x, 920)], 3.4, '#efe2b0', taper=(1, 1)))
    cars = [(137, 96, '#3f7a78'), (194, 120, '#d8c49a'), (80, 176, '#8c4a44'), (137, 176, '#c9ced2'), (194, 194, '#5b6f8c'), (250, 176, '#e0b25a'), (80, 800, '#e6ddc8'), (137, 790, '#56704f'), (194, 806, '#8c3f3a'), (248, 794, '#4a5670'), (137, 866, '#cfae72'), (194, 872, '#7d8b98')]
    for x, y, c in cars: mini(a, x, y, c)
    for y, s in ((58, 1), (950, -1)): a.add(brush([(120, y + 14 * s), (165, y + s * 5), (210, y + 14 * s)], 9, '#e9c25a', taper=(.8, .8)))
def mini(a, x, y, c):
    a.add(fill(RB(x - 17, y - 32, 40, 68, 9), '#3a3f4a', 'opacity=".55"')); d = RB(x - 19, y - 35, 38, 66, 11); ob(a, d, c, '#2f2b36', (x - 19, y - 35, 60, 110)); a.add(fill(RB(x - 14, y - 15, 28, 10, 3), '#2c3a48'), fill(RB(x - 13, y + 15, 26, 8, 3), '#2c3a48'), fill(RB(x - 13, y - 5, 26, 20, 4), c), brush([(x - 13, y - 30), (x, y - 32), (x + 13, y - 30)], 3, '#fbf5e6', 'opacity=".7"'))
@cell(FW, 760, 5)
def ferry_house(a):
    d = curve([(165, 14), (238, 34), (268, 92), (272, 240), (272, 520), (268, 668), (238, 726), (165, 746), (92, 726), (62, 668), (58, 520), (58, 240), (62, 92), (92, 34)]); ob(a, d, '#e9e1cd', '#8f999e', (50, 10, 230, 740), '#fffdf4')
    e = curve([(165, 40), (222, 56), (248, 104), (252, 240), (252, 520), (248, 656), (222, 704), (165, 720), (108, 704), (82, 656), (78, 520), (78, 240), (82, 104), (108, 56)]); ob(a, e, '#b7a98e', '#7d7468', (70, 30, 190, 700), '#d9ccae')
    for y in range(84, 700, 17): a.add(brush([(84, y), (165, y + R(-1, 1)), (247, y)], 1.8, '#8f8270', taper=(1, 1)))
    for s in (-1, 1):
        for y in (190, 300, 410, 520): x = 165 + s * 76; b = curve([(x, y), (x + 15, y + 22), (x + 13, y + 66), (x, y + 84), (x - 13, y + 66), (x - 15, y + 22)]); a.add(fill(b, '#6b5f5a', 'opacity=".5" transform="translate(5 6)"')); ob(a, b, PAPER, '#8a97a0', (x - 15, y, 30, 84)); a.add(brush([(x, y + 12), (x, y + 42), (x, y + 74)], 7, '#c8843e', taper=(.4, .4)))
    for _ in range(22): x, y = C([R(98, 128), R(200, 230)]), R(110, 660); person(a, x, y, C(['#8c3f3a', '#33485c', '#d8c49a', '#56704f', '#4a3f48', '#c9ced2']), C(['#5b3d30', '#c39e68', '#2c2630', '#a56f3c']))
    for y in (128, 634): [a.add(fill(B(118 + i * 32, y, 24, 9, 1), '#8a5a3c')) for i in range(3)]
def person(a, x, y, coat, hair, k=1):
    a.add(fill(E(x + 5 * k, y + 5 * k, 9 * k, 6 * k), '#3b3440', 'opacity=".5"'), fill(E(x, y, 9 * k, 5.4 * k, 9), coat), fill(E(x - k, y - k, 4.4 * k, 4.6 * k, 9), hair))
@cell(230, 520, 5)
def ferry_top(a):
    d = curve([(115, 10), (166, 28), (184, 76), (186, 260), (184, 444), (166, 492), (115, 510), (64, 492), (46, 444), (44, 260), (46, 76), (64, 28)]); ob(a, d, PAPER, '#9aa5aa', (40, 10, 150, 500), '#fffdf4')
    for y, s in ((26, 1), (442, -1)):   # a bridge at each end
        w = curve([(115, y), (164, y + 9), (178, y + 34), (160, y + 54), (115, y + 58), (70, y + 54), (52, y + 34), (66, y + 9)]); ob(a, w, '#dfe0d2', '#8a97a0', (50, y, 130, 58), PAPER); z = y + (8 if s > 0 else 49); a.add(brush([(64, z + 13 * s), (90, z + 1 * s), (115, z - 1 * s), (140, z + 1 * s), (166, z + 13 * s)], 9, '#2b4256', taper=(.8, .8)))
    for y in (120, 158, 352, 390): a.add(fill(RB(92, y, 46, 24, 4), '#c9c3b2'), brush([(95, y + 12), (115, y + 12), (135, y + 12)], 4, '#8a8f90', taper=(1, 1)))
    a.add(brush([(58, 200), (57, 260), (58, 320)], 10, '#c8843e', taper=(1, 1)), brush([(172, 200), (173, 260), (172, 320)], 10, '#c8843e', taper=(1, 1)))
@cell(120, 190, 5)
def ferry_funnel(a):
    d = E(60, 95, 42, 78, 16); ob(a, d, RED, '#6d2028', (18, 17, 84, 156), '#ee8a66'); ob(a, E(60, 95, 29, 60, 14), '#2c2630', '#17131c', (30, 35, 60, 120)); a.add(brush([(60, 58), (62, 95), (60, 132)], 20, '#4d434c', taper=(.4, .4)))
@cell(520, 1500, 7)
def wake(a):
    for s in (-1, 1):
        for k in range(15): u = k / 14; x = 260 + s * (92 + 130 * u + R(-10, 10)); y = 60 + 1330 * u; a.add(brush([(x - s * 26, y - 70), (x, y), (x + s * 22, y + R(70, 120))], R(12, 24) * (1.1 - u * .7), C(['#f6f1e0', '#dfe9e2']), f'opacity="{.95 - u * .75:.2f}"'))
    for k in range(80): u = random.random() ** .8; y = 640 + 840 * u; x = 260 + R(-1, 1) * (70 + 60 * u); a.add(brush([(x - R(14, 40), y), (x, y + R(-9, 9)), (x + R(14, 40), y + R(-6, 6))], R(5, 13) * (1.2 - u), C(['#f6f1e0', '#cfe0dc', '#a9c6c4']), f'opacity="{.9 - u * .7:.2f}"'))

# ───────── Cars, the seaplane and the train ─────────
def car(a, c, dark, lit, taxi=False, truck=False):
    x, y, w, h = 30, 22, 160, 356
    a.add(*[fill(RB(X, Y, 18, 56, 5), '#17131c') for X in (x - 6, x + w - 12) for Y in (y + 50, y + 246)])
    d = curve([(x + 20, y + 4), (x + 80, y - 5), (x + 140, y + 4), (x + 157, y + 34), (x + 160, y + 170), (x + 157, y + 322), (x + 138, y + 353), (x + 80, y + 359), (x + 22, y + 353), (x + 3, y + 322), (x, y + 170), (x + 3, y + 34)]); ob(a, d, c, dark, (x, y, w, h), lit, .85)
    a.add(brush([(x + 12, y + 8), (x + 80, y), (x + 148, y + 8)], 8, '#dfe3e0', taper=(.8, .8)), brush([(x + 12, y + 350), (x + 80, y + 357), (x + 148, y + 350)], 8, '#b9bfc0', taper=(.8, .8)))
    for X in (x + 24, x + 136): a.add(fill(E(X, y + 14, 12, 7), '#fff3cc'), fill(E(X, y + 346, 12, 5), '#a8322c'))
    for X in (x + 52, x + 108): a.add(brush([(X, y + 20), (X + (80 - X + x) * .06, y + 60), (X, y + 100)], 3.4, dark, 'opacity=".7"'))
    a.add(fill(curve([(x + 14, y + 128), (x + 80, y + 104), (x + 146, y + 128), (x + 134, y + 160), (x + 80, y + 152), (x + 26, y + 160)]), '#2c3a48'), brush([(x + 32, y + 146), (x + 62, y + 122), (x + 84, y + 114)], 7, '#a9c0c8'))
    if truck: a.add(fill(RB(x + 14, y + 214, 132, 128, 6), '#4a3f3c')); [a.add(brush([(x + 26 + i * 22, y + 220), (x + 26 + i * 22, y + 280), (x + 26 + i * 22, y + 336)], 3, '#7d6a5a', taper=(1, 1))) for i in range(6)]
    else: a.add(fill(curve([(x + 27, y + 282), (x + 80, y + 290), (x + 133, y + 282), (x + 143, y + 306), (x + 80, y + 318), (x + 17, y + 306)]), '#2c3a48'))
    for s in (0, 1): X = x + 15 if not s else x + 145; a.add(brush([(X, y + 166), (X + (5 if not s else -5), y + 210), (X, y + 276)], 10, '#33434f', taper=(.8, .8)))
    ob(a, RB(x + 24, y + 150, 112, 60 if truck else 136, 16), c, dark, (x + 24, y + 150, 160, 180), lit, .55)
@cell(220, 400, 4)
def car_hers(a):
    car(a, '#3f7a78', '#1c4148', '#9cc8bb')
    for X in (62, 104, 148): a.add(brush([(X, 190), (X, 236), (X, 286)], 5, '#d5cdc0', taper=(1, 1)))   # her suitcase and the guitar, on the roof
    ob(a, curve([(84, 186), (100, 190), (99, 212), (108, 226), (112, 262), (98, 288), (70, 288), (56, 262), (60, 226), (69, 212), (68, 190)]), '#33293a', '#17131c', (56, 186, 56, 102), '#6d6070'); ob(a, RB(122, 200, 46, 74, 6), '#a8643e', '#5b3030', (122, 200, 46, 74), '#e0a878'); a.add(brush([(124, 222), (145, 222), (166, 222)], 5, '#e9c98e', taper=(1, 1)), brush([(124, 254), (145, 254), (166, 254)], 5, '#e9c98e', taper=(1, 1)))
@cell(220, 400, 4)
def car_cream(a): car(a, '#e2d6bb', '#8d7d6e', '#fffaea')
@cell(220, 400, 4)
def car_wine(a): car(a, '#8c3f3a', '#4a2028', '#cf8470')
@cell(220, 400, 4)
def car_truck(a): car(a, '#5b7286', '#2c3a4c', '#a9c0c8', truck=True)
@cell(220, 400, 4)
def taxi(a):
    car(a, '#f0bd2c', '#a8621c', '#ffe68e')
    for s in (36, 176):
        for i in range(17): a.add(fill(B(s + (i % 2) * 5, 130 + i * 9, 5.5, 9), '#241d2c'))
    a.add(fill(RB(58, 206, 112, 52, 9), '#5b3a1c', 'opacity=".5" transform="translate(5 6)"')); ob(a, RB(54, 200, 112, 52, 9), '#fff6da', '#e0b25a', (54, 200, 112, 52), '#fffdf4', .7); a.add('<text x="110" y="240" font-family="Arial, sans-serif" font-weight="700" font-size="41" fill="#241d2c" text-anchor="middle">TAXI</text>')
@cell(420, 640, 6)
def plane_floats(a):
    for s in (-1, 1):
        x = 210 + s * 88; d = curve([(x, 40), (x + 21, 88), (x + 26, 220), (x + 23, 400), (x + 11, 566), (x - 11, 566), (x - 23, 400), (x - 26, 220), (x - 21, 88)]); ob(a, d, '#dfe0d2', '#76828c', (x - 26, 40, 52, 526), '#fffdf4'); a.add(brush([(x, 70), (x + 1, 300), (x, 540)], 5, '#8a97a0', taper=(.6, .6)))
        for y in (150, 210, 340, 420): a.add(brush([(x - 18, y), (x, y - 3), (x + 18, y)], 4, '#8a97a0', taper=(1, 1)))
    for y in (190, 366): a.add(brush([(122, y), (210, y - 4), (298, y)], 11, '#4a5670', taper=(1, 1)))
    for p in ([(128, 186), (166, 250), (196, 300)], [(292, 186), (254, 250), (224, 300)]): a.add(brush(p, 8, '#4a5670', taper=(1, 1)))
@cell(420, 760, 6)
def plane_body(a):
    t = curve([(210, 612), (290, 616), (352, 636), (356, 678), (284, 690), (210, 686), (136, 690), (64, 678), (68, 636), (130, 616)]); ob(a, t, CREAM, '#a3a6a6', (60, 610, 300, 84), '#fffdf4'); a.add(brush([(72, 668), (210, 664), (348, 668)], 7, '#8a97a0', taper=(1, 1)), brush([(66, 640), (62, 658), (66, 676)], 12, RED, taper=(1, 1)), brush([(354, 640), (358, 658), (354, 676)], 12, RED, taper=(1, 1)))
    d = curve([(210, 34), (246, 50), (262, 92), (266, 170), (264, 330), (244, 480), (226, 620), (220, 712), (210, 726), (200, 712), (194, 620), (176, 480), (156, 330), (154, 170), (158, 92), (174, 50)]); ob(a, d, CREAM, '#9a9a98', (150, 30, 120, 700), '#fffdf4')
    a.add(brush([(178, 160), (176, 330), (199, 640)], 13, RED, taper=(.6, .5)), brush([(242, 160), (244, 330), (221, 640)], 13, '#9c3230', taper=(.6, .5))); ob(a, E(210, 78, 48, 42, 14), '#4a4652', '#211d2c', (160, 36, 100, 84), '#a9a4b4'); [a.add(brush([(210 + 16 * math.cos(t), 78 + 14 * math.sin(t)), (210 + 32 * math.cos(t), 78 + 27 * math.sin(t)), (210 + 44 * math.cos(t), 78 + 37 * math.sin(t))], 9, '#8d8a96', taper=(1, 1))) for t in [i * 6.283 / 9 for i in range(9)]]; ob(a, E(210, 74, 17, 17), RED, '#7d2428', (193, 57, 34, 34), '#ee8a66')
    a.add(fill(curve([(168, 146), (210, 134), (252, 146), (256, 196), (210, 188), (164, 196)]), '#2c3a48'), brush([(178, 180), (196, 152), (212, 146)], 7, '#a9c0c8')); a.add(brush([(210, 570), (212, 650), (210, 724)], 15, RED, taper=(.3, .9)))
@cell(1000, 220, 6)
def plane_wing(a):
    d = curve([(16, 74), (60, 44), (300, 36), (500, 34), (700, 36), (940, 44), (984, 74), (986, 140), (960, 168), (700, 174), (500, 176), (300, 174), (40, 168), (14, 140)]); ob(a, d, CREAM, '#a09a94', (10, 30, 980, 150), '#fffdf4', .9)
    a.add(brush([(30, 136), (270, 142), (440, 142)], 4, '#a3a19a', taper=(1, 1)), brush([(560, 142), (730, 142), (970, 136)], 4, '#a3a19a', taper=(1, 1)))
    for x in range(90, 940, 70): a.add(brush([(x, 48), (x + 1, 100), (x, 166)], 2.4, '#c0b8a8', taper=(1, 1)))
    for x0, x1 in ((16, 116), (884, 984)): e = curve([(x0 + 4, 76), (x0 + 30, 50), (x1, 44), (x1, 168), (x0 + 26, 164), (x0 + 4, 138)]) if x0 < 500 else curve([(x0, 44), (x1 - 34, 46), (x1 - 4, 76), (x1 - 4, 138), (x1 - 26, 164), (x0, 168)]); ob(a, e, RED, '#7d2428', (x0, 44, 100, 124), '#ee8a66')
    a.add(fill(RB(440, 44, 120, 34, 8), '#33485c'), brush([(452, 66), (480, 54), (510, 52)], 6, '#a9c0c8'))
@cell(300, 60, 6)
def plane_prop(a):
    for k, o in ((0, .3), (6, .5)): a.add(fill(E(150, 30, 140 - k * 4, 13 - k), '#e6e4d8', f'opacity="{o}"'))
    a.add(brush([(14, 30), (150, 26), (286, 30)], 9, '#4a4652', 'opacity=".75"', taper=(.1, .1)))
def carriage(a, w, h, seed):
    random.seed(seed); d = RB(18, 10, w - 36, h - 20, 12); ob(a, d, '#a9b0b2', '#4f5866', (18, 10, w - 36, h - 20), '#eef0ea')
    for x in range(34, w - 30, 13): a.add(brush([(x, 16), (x + 1, h / 2), (x, h - 16)], 3, '#7d8890', taper=(1, 1)))
    a.add(brush([(23, 14), (23, h / 2), (23, h - 14)], 9, RED, taper=(1, 1)), brush([(w - 23, 14), (w - 23, h / 2), (w - 23, h - 14)], 9, '#7d2428', taper=(1, 1)))
@cell(150, 620, 6)
def train_car(a):
    carriage(a, 150, 620, 4)
    for y in (60, 170, 290, 410, 520): ob(a, RB(52, y, 46, 40, 6), '#6d7680', '#343b4a', (52, y, 46, 40), '#c9ced2'); [a.add(brush([(56, y + 10 + i * 10), (75, y + 10 + i * 10), (94, y + 10 + i * 10)], 3, '#343b4a', taper=(1, 1))) for i in range(3)]
@cell(150, 640, 6)
def train_engine(a):
    d = curve([(75, 10), (104, 22), (124, 58), (130, 130), (131, 400), (130, 628), (75, 632), (20, 628), (19, 400), (20, 130), (26, 58), (46, 22)]); ob(a, d, '#8c3f3a', '#451c28', (18, 10, 114, 620), '#d98a6c'); a.add(brush([(75, 12), (76, 60), (75, 104)], 26, '#e9c98e', taper=(.3, .8)))
    a.add(fill(curve([(28, 116), (75, 98), (122, 116), (118, 146), (75, 134), (32, 146)]), '#2c3a48'), brush([(40, 134), (56, 118), (72, 112)], 6, '#a9c0c8'), brush([(24, 160), (24, 390), (24, 620)], 7, '#e9c98e', taper=(1, 1)), brush([(126, 160), (126, 390), (126, 620)], 7, '#b08a58', taper=(1, 1)))
    for y in (226, 304, 456, 534): ob(a, E(75, y, 33, 33, 16), '#33293a', '#17131c', (42, y - 33, 66, 66), '#7d7486'); [a.add(brush([(75, y), (75 + 14 * math.cos(t + .4), y + 14 * math.sin(t + .4)), (75 + 28 * math.cos(t), y + 28 * math.sin(t))], 6, '#8d8a96', taper=(1, .5))) for t in [i * 6.283 / 6 for i in range(6)]]
    ob(a, RB(50, 370, 50, 40, 5), '#4a4652', '#211d2c', (50, 370, 50, 40)); a.add(fill(E(75, 390, 12, 8), '#17131c'))

# ───────── Wood, people, boats ─────────
@cell(200, 400, 11)
def planks(a):
    a.add(fill(B(8, 0, 184, 400), '#4a3f3c'))
    for i in range(20): y = i * 20 + 1; d = B(R(2, 9), y, R(182, 190), 17.4, .8); ob(a, d, C(['#a08c74', '#8d7a66', '#b3a088', '#94826e', '#a89680']), '#5b4a48', (0, y, 200, 26), '#ded0b0', .7, .5); a.add(brush([(R(14, 40), y + 9), (100, y + R(7, 11)), (R(160, 186), y + 9)], 1.8, '#5b4a48', 'opacity=".7"')); [a.add(fill(E(x, y + 9, 2), '#3b3034')) for x in (22, 178)]
@cell(90, 90, 3)
def post(a): ob(a, E(45, 45, 34, 34, 12, .04), '#7d6a5a', '#33293a', (10, 10, 70, 70), '#cbb698'); a.add(fill(E(43, 43, 17, 17, 10, .05), '#a89478'), fill(E(43, 43, 7), '#6d5c50'))
@cell(200, 460, 5)
def rowboat(a):
    d = curve([(100, 14), (150, 90), (168, 210), (160, 340), (136, 440), (64, 440), (40, 340), (32, 210), (50, 90)]); ob(a, d, '#d8cfb8', '#7d6a62', (30, 10, 140, 430), '#fffaea'); ob(a, curve([(100, 48), (136, 108), (150, 212), (144, 334), (124, 418), (76, 418), (56, 334), (50, 212), (64, 108)]), '#7a5a44', '#33293a', (50, 40, 100, 380), '#a98a68')
    for y in (150, 252, 352): ob(a, B(52, y, 96, 24, 2), '#b08a5c', '#5b3d30', (52, y, 96, 40), '#e0c090')
    a.add(brush([(120, 120), (96, 250), (66, 392)], 8, '#e0c090', taper=(.8, .8)), brush([(70, 126), (92, 250), (128, 392)], 8, '#cbab7c', taper=(.8, .8)))
@cell(240, 640, 5)
def troller(a):
    d = curve([(120, 14), (176, 90), (206, 220), (208, 420), (190, 600), (120, 622), (50, 600), (32, 420), (34, 220), (64, 90)]); ob(a, d, '#e9e1cd', '#7d8b98', (30, 10, 180, 610), '#fffdf4'); ob(a, curve([(120, 44), (160, 108), (184, 226), (186, 420), (170, 580), (120, 598), (70, 580), (54, 420), (56, 226), (80, 108)]), '#a89078', '#5b4a48', (54, 40, 132, 560), '#d9c8a4')
    a.add(fill(RB(78, 214, 108, 150, 10), '#4a3f48', 'opacity=".5"')); ob(a, RB(68, 200, 104, 150, 12), PAPER, '#8a97a0', (68, 200, 104, 150), '#fffdf4'); a.add(brush([(74, 212), (120, 204), (166, 212)], 12, '#33485c', taper=(.9, .9))); ob(a, RB(80, 430, 80, 110, 6), '#5b7c82', '#2c4650', (80, 430, 80, 110), '#a9c6c4')
    for p in ([(120, 290), (40, 250), (6, 180)], [(120, 290), (200, 250), (234, 180)]): a.add(brush(p, 6, '#6b4631', taper=(1, .5)))
    a.add(fill(E(120, 290, 9), '#3b3034')); person(a, 150, 400, '#e0a23c', '#5b3d30', 1.6)
@cell(260, 300, 5)
def her(a):
    """She looks up at him: from up there, only a coat, some fair hair and the hand over her eyes"""
    coat = curve([(130, 74), (178, 92), (212, 146), (214, 206), (186, 244), (130, 256), (74, 244), (46, 206), (48, 146), (82, 92)]); ob(a, coat, '#33293a', '#17131c', (46, 74, 170, 182), '#6d6078')
    a.add(brush([(72, 140), (56, 180), (72, 224)], 30, '#3f3648', taper=(.6, .4)), brush([(190, 138), (212, 104), (176, 86)], 28, '#443a4e', taper=(.7, .6)))
    ob(a, curve([(130, 70), (176, 84), (192, 134), (180, 188), (158, 212), (130, 218), (102, 212), (80, 188), (68, 134), (84, 84)]), '#c39e68', '#7d5a3c', (68, 70, 124, 148), '#f0d49c'); [a.add(brush([(130, 120), (130 + math.cos(t) * 40, 146 + math.sin(t) * 34), (130 + math.cos(t) * 58, 146 + math.sin(t) * R(60, 80))], 7, C(['#e6c288', '#a87c4c']))) for t in [i * .37 + .2 for i in range(9)]]
    f = curve([(130, 74), (158, 88), (164, 120), (150, 146), (130, 154), (110, 146), (96, 120), (102, 88)]); ob(a, f, '#e6bc9c', '#b07a68', (96, 74, 68, 80), '#fbe4c8'); a.add(brush([(182, 90), (160, 88), (128, 96)], 19, '#dcae8c', taper=(.8, .4)), brush([(178, 98), (156, 97), (128, 104)], 5, '#a56f62', taper=(.6, .2)))
    ob(a, curve([(226, 150), (242, 156), (240, 178), (250, 194), (252, 236), (236, 256), (216, 256), (202, 236), (206, 196), (216, 178), (214, 156)]), '#5b3d38', '#2b1b22', (202, 150, 50, 106), '#a87860')
def folk(a, coat, hair): person(a, 60, 60, coat, hair, 5.4)
@cell(130, 130, 5)
def folk0(a): folk(a, '#8c3f3a', '#5b3d30')
@cell(130, 130, 6)
def folk1(a): folk(a, '#33485c', '#c39e68')
@cell(130, 130, 7)
def folk2(a): folk(a, '#d8c49a', '#2c2630')
@cell(300, 900, 5)
def her_shadow(a):
    """A long morning shadow, and in it there is the whole of her: the hair, the coat, the guitar case"""
    d = curve([(150, 20), (176, 60), (166, 180), (196, 300), (214, 470), (206, 560), (184, 566), (198, 640), (196, 730), (184, 790), (150, 806), (116, 790), (104, 730), (102, 640), (116, 566), (94, 560), (86, 470), (104, 300), (134, 180), (124, 60)]); a.add(fill(d, '#2c3037')); a.add(fill(curve([(218, 210), (258, 230), (262, 330), (240, 380), (250, 440), (232, 500), (210, 440), (220, 380), (200, 320), (200, 230)]), '#2c3037'), brush([(196, 600), (250, 660), (190, 720)], 26, '#2c3037', taper=(1, 1)))
@cell(260, 260, 5)
def foil(a):
    pts = [(130 + 88 * math.cos(i * 6.283 / 13) * R(.72, 1.08), 132 + 78 * math.sin(i * 6.283 / 13) * R(.72, 1.08)) for i in range(13)]; d = poly(pts); a.add(fill(poly([(x + 9, y + 11) for x, y in pts]), '#4a4048', 'opacity=".5"')); ob(a, d, '#c9d2d4', '#5d6e80', (40, 50, 180, 160), '#fffdf4'); c = (126, 126)
    for i in range(13): p, q = pts[i], pts[(i + 1) % 13]; m = (c[0] + R(-34, 34), c[1] + R(-30, 30)); a.add(fill(poly([p, q, m]), C(['#eef3f2', '#9fb0ba', '#fffdf4', '#7d909e', '#dbe3e2', '#f0d9a0']), f'opacity="{R(.55, .95):.2f}"'))
    for _ in range(9): x, y = R(80, 176), R(86, 170); a.add(brush([(x, y), (x + R(-26, 26), y + R(-22, 22)), (x + R(-44, 44), y + R(-36, 36))], 3.4, C(['#fffdf4', '#5d6e80'])))
@cell(400, 400, 5)
def glint(a):
    a.glow((200, 200), 190, '#fff0b8', .75)
    for t, l, w in [(0, 190, 13), (1.571, 190, 13), (.785, 104, 8), (2.356, 104, 8)]: c, s = math.cos(t), math.sin(t); a.add(brush([(200 - c * l, 200 - s * l), (200 - c * l * .3, 200 - s * l * .3), (200, 200), (200 + c * l * .3, 200 + s * l * .3), (200 + c * l, 200 + s * l)], w, '#fffdf4', taper=(0, 0)))
    a.add(fill(E(200, 200, 17), '#fffdf4'))
@cell(256, 256, 5)
def shade_soft(a):
    a.glow((128, 128), 124, '#26303c', 1)
@cell(420, 120, 5)
def foam(a):
    for i in range(9): x = 20 + i * 44; a.add(brush([(x - 24, 60 + R(-14, 14)), (x + 14, 48 + R(-16, 16)), (x + 56, 62 + R(-14, 14))], R(7, 15), C(['#f8f2e2', '#e6ece2']), f'opacity="{R(.6, .95):.2f}"'))
@cell(360, 60, 5)
def stroke_light(a): a.add(brush([(8, 34), (120, 24), (220, 30), (352, 26)], 15, '#a9c6c4'))
@cell(360, 60, 5)
def stroke_warm(a): a.add(brush([(8, 30), (130, 34), (240, 24), (352, 30)], 13, '#f0e2c0'))
@cell(360, 60, 5)
def stroke_dark(a): a.add(brush([(8, 26), (120, 34), (230, 27), (352, 34)], 15, '#2f5568'))

# ───────── The city ─────────
def roof(a, w, h, seed, c, dark, lit, ridge=True, chimney=True):
    random.seed(seed); d = B(16, 16, w - 32, h - 32, 2); ob(a, d, c, dark, (16, 16, w - 32, h - 32), None, .4); m = w / 2
    a.shade(B(16, 16, m - 16, h - 32), lit, (0, h / 2), (m, h / 2), .8, .2); a.shade(B(m, 16, m - 16, h - 32), dark, (w, h / 2), (m, h / 2), .8, .55)
    for y in range(26, h - 20, 12): a.add(brush([(22, y), (m, y + R(-1, 1)), (w - 22, y)], 2, dark, 'opacity=".55"', taper=(1, 1)))
    for _ in range(int(w * h / 420)): x, y = R(20, w - 34), 26 + 12 * int(R(0, (h - 50) / 12)); a.add(fill(B(x, y, R(8, 14), 10), C([c, dark, lit]), f'opacity="{R(.2, .6):.2f}"'))
    a.add(brush([(m, 20), (m + 1, h / 2), (m, h - 20)], 7, lit, taper=(1, 1)))
    if chimney: x, y = m + 22, h * .3; a.add(fill(B(x + 6, y + 8, 30, 34), '#241d2c', 'opacity=".5"')); ob(a, B(x, y, 28, 32, 1), '#a8604a', '#4f2a30', (x, y, 28, 32), '#dc9a7c'); a.add(fill(B(x + 7, y + 8, 14, 16), '#241d2c'))
@cell(260, 330)
def house0(a): roof(a, 260, 330, 4, '#7a6460', '#3f3240', '#b89a86')
@cell(260, 330)
def house1(a): roof(a, 260, 330, 8, '#74625f', '#3b303e', '#b29684')
@cell(260, 330)
def house2(a): roof(a, 260, 330, 21, '#6c6a72', '#363542', '#aba8a4')
def flat(a, w, h, seed, c, dark, lit, what):
    random.seed(seed); ob(a, B(10, 10, w - 20, h - 20, 2), lit, dark, (10, 10, w - 20, h - 20)); ob(a, B(26, 26, w - 52, h - 52, 2), c, dark, (26, 26, w - 52, h - 52), lit, .6, .5); a.shade(B(26, 26, w - 52, h - 52), dark, (26, 0), (62, 0), .8)
    for _ in range(9): x, y = R(40, w - 90), R(40, h - 60); a.add(brush([(x, y), (x + R(20, 60), y + R(-4, 4)), (x + R(40, 90), y + R(-6, 6))], R(3, 8), C([lit, dark]), 'opacity=".35"'))
    def lump(x, y, q, r, c1, d1, l1): a.add(fill(B(x + 9, y + 11, q, r), '#241d2c', 'opacity=".45"')); ob(a, B(x, y, q, r, 1), c1, d1, (x, y, q, r), l1)
    if 'tank' in what: x, y = w * .66, h * .3; a.add(fill(E(x + 12, y + 14, 36), '#241d2c', 'opacity=".45"')); ob(a, E(x, y, 36), '#8a6a52', '#3f2c30', (x - 36, y - 36, 72, 72), '#cba480'); [a.add(brush([(x, y), (x + 17 * math.cos(t), y + 17 * math.sin(t)), (x + 34 * math.cos(t), y + 34 * math.sin(t))], 2.4, '#4f3834')) for t in [i * .785 for i in range(8)]]
    if 'vents' in what: [lump(w * .22 + (i % 3) * 52, h * .56 + (i // 3) * 48, 32, 28, '#a9b0b2', '#4f5866', '#eef0ea') for i in range(5)]
    if 'light' in what: lump(w * .26, h * .2, w * .3, h * .22, '#5b7c8c', '#2c4252', '#c3d8d8'); [a.add(brush([(w * .26 + i * w * .075, h * .2), (w * .26 + i * w * .075, h * .31), (w * .26 + i * w * .075, h * .42)], 3, '#dfe3dc', taper=(1, 1))) for i in range(1, 4)]
    if 'wash' in what:   # somebody hung out the washing
        a.add(brush([(w * .2, h * .74), (w * .5, h * .77), (w * .84, h * .72)], 3, '#efe6d2', taper=(1, 1))); [a.add(fill(B(w * .24 + i * w * .098, h * .74 + 1, w * .07, 24, 2), C(['#f6efe0', '#c04a36', '#a9c6c4', '#e9c25a', '#f6efe0']))) for i in range(6)]
@cell(330, 360)
def flat0(a): flat(a, 330, 360, 3, '#8d857e', '#4a4450', '#c3b8a6', ('tank', 'vents'))
@cell(330, 360)
def flat1(a): flat(a, 330, 360, 9, '#a08a76', '#54444a', '#d6c2a2', ('light', 'wash'))
@cell(330, 460)
def flat2(a): flat(a, 330, 460, 14, '#75787e', '#3b3c4a', '#b3b6b0', ('vents', 'light'))
@cell(300, 620)
def shed(a):
    """A warehouse of the harbour, of corrugated iron"""
    roof(a, 300, 620, 6, '#93594c', '#48282e', '#d0907a', chimney=False)
    for x in range(30, 280, 15): a.add(brush([(x, 20), (x, 310), (x, 600)], 2.6, '#5f343a', 'opacity=".5"', taper=(1, 1)))
    for y in (110, 300, 490): a.add(fill(B(156, y + 8, 40, 36), '#241d2c', 'opacity=".4"')); ob(a, B(133, y, 38, 34, 1), '#a9b0b2', '#4f5866', (133, y, 38, 34), '#eef0ea')

# ───────── The crow, in pieces: a feather, the body, the head, the arm ─────────
def quill(a, w, h, tip, ragged, seed, c=INK, sheen='#5a5470'):
    random.seed(seed); m = w * .42; top = [(m, 6), (m + w * .3, h * .12), (m + w * .42, h * .4), (m + w * .4, h * .72), (m + w * .2, h * (.9 + tip * .05)), (m, h - 6)]; left = [(m - w * .16, h * .9), (m - w * .28, h * .62), (m - w * .3, h * .3), (m - w * .2, h * .1)]; d = curve(top + left)
    a.add(f'<clipPath id="q"><path d="{d}"/></clipPath><g clip-path="url(#q)">'); a.add(fill(d, c)); a.shade(d, sheen, (0, h * .3), (w * .72, h * .42), .9); a.shade(d, '#0f0d14', (w, h * .8), (w * .36, h * .5), .9)
    for i in range(int(h / 13)): y = 14 + i * 13; a.add(brush([(m, y - 8), (m + w * .2, y + 6), (m + w * .42, y + 26)], 1.9, '#474157', 'opacity=".75"'), brush([(m, y - 8), (m - w * .16, y + 4), (m - w * .3, y + 20)], 1.9, '#6a6480', 'opacity=".6"'))
    a.add('</g>', brush([(m, 2), (m + 2, h * .5), (m, h * .97)], 5.4, '#8f88a0', taper=(1, .1)))
    for y, s, l in ragged: a.add(f'<g style="mix-blend-mode:normal">', '</g>'); HOLES.append((m + s * w * .5, y * h, m + s * w * (.5 - l), y * h - h * .03, h))
HOLES = []
def torn(a, w, h):
    """The gaps of a worn feather are cut out of it with a mask"""
    holes = ''.join(f'<path d="{poly([(x, y - H * .016), (q, r), (x, y + H * .02)])}" fill="#000"/>' for x, y, q, r, H in HOLES); HOLES.clear()
    a.body = [f'<mask id="torn" maskUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><rect width="{w}" height="{h}" fill="#fff"/>{holes}</mask><g mask="url(#torn)">'] + a.body + ['</g>']
@cell(110, 640, 3)
def feather0(a): quill(a, 110, 640, 1, [(.56, 1, .34), (.6, 1, .2), (.78, -1, .3)], 3); torn(a, 110, 640)
@cell(110, 640, 3)
def feather1(a): quill(a, 110, 640, 0, [(.42, -1, .26), (.7, 1, .36), (.86, 1, .26)], 7); torn(a, 110, 640)
@cell(110, 640, 3)
def feather2(a): quill(a, 110, 640, .6, [(.33, 1, .2)], 11, '#241f2b', '#6a6480'); torn(a, 110, 640)
@cell(130, 330, 3)
def covert(a): quill(a, 130, 330, 0, [], 5, '#262130', '#6f6986'); HOLES.clear()
@cell(300, 700, 3)
def crow_body(a):
    d = curve([(150, 14), (196, 40), (226, 110), (240, 220), (228, 360), (196, 520), (166, 660), (150, 688), (134, 660), (104, 520), (72, 360), (60, 220), (74, 110), (104, 40)]); a.add(fill(d, INK)); a.shade(d, '#5a5470', (40, 60), (170, 300), .8); a.shade(d, '#0f0d14', (270, 600), (140, 300), .9)
    for row in range(15):
        y = 60 + row * 38; half = 78 * math.sin(math.pi * min(1, (row + 2.4) / 16)) ** .7
        for i in range(-3, 4): x = 150 + i * half / 3 + (row % 2) * half / 7; a.add(brush([(x - 12, y), (x, y + 19), (x + 12, y)], 3.4, C(['#5f5973', '#443e52', '#6f6986']), f'opacity="{.85 if i < 1 else .45}"'))
@cell(240, 380, 3)
def crow_head(a):
    # the beak, long and heavy, and one eye that can be seen at each side
    ob(a, curve([(120, 8), (131, 60), (142, 122), (146, 168), (94, 168), (98, 122), (109, 60)]), '#3f3a48', '#17131c', (94, 8, 52, 160), '#a29cb0'); a.add(brush([(119, 22), (118, 90), (117, 160)], 5, '#b9b4c4', taper=(.1, .7)))
    d = curve([(120, 118), (150, 136), (170, 174), (176, 222), (194, 300), (182, 356), (120, 368), (58, 356), (46, 300), (64, 222), (70, 174), (90, 136)]); a.add(fill(d, INK)); a.shade(d, '#5f5975', (40, 130), (150, 260), .85); a.shade(d, '#0f0d14', (200, 370), (110, 230), .8)
    for x in (75, 165): a.add(fill(E(x, 190, 11, 14), '#0f0d14'), fill(E(x, 188, 7, 9), '#e9b45c'), fill(E(x + (2 if x < 120 else -2), 187, 3.4, 4.4), '#0f0d14'))
    for i in range(24): x = R(70, 170); y = R(170, 330); a.add(brush([(x, y), (x + (x - 120) * .06, y + 14), (x + (x - 120) * .16, y + 30)], 3, C(['#6a6480', '#4a4458'])))
    for x in range(66, 180, 14): a.add(brush([(x, 326), (x + R(-4, 4), 350), (x + R(-6, 6), 376)], 13, INK, taper=(1, .1)))
@cell(200, 420, 3)
def crow_arm(a):
    """The front of the wing: small feathers one over the other"""
    d = curve([(100, 8), (150, 40), (168, 150), (164, 300), (136, 402), (64, 402), (36, 300), (32, 150), (50, 40)]); a.add(fill(d, '#262130')); a.shade(d, '#777190', (20, 100), (150, 220), .9); a.shade(d, '#14111a', (190, 380), (90, 220), .8)
    for row in range(12):
        for i in range(4): x = 52 + i * 32 + (row % 2) * 14; y = 40 + row * 30; a.add(brush([(x - 12, y), (x, y + 15), (x + 13, y - 2)], 3.2, C(['#6f6986', '#575068', '#837c9a']), 'opacity=".8"'))

# ───────── The sheets ─────────
def sheets(cells, first=0, data=DATA, small=False):
    """Puts the cut-outs one beside the other, and Chrome draws them with their grain. `first` is the number of the first sheet."""
    W = 2048; pad = 6; order = sorted(cells, key=lambda c: -c[2]); pages = []; places = {}
    for name, w, h, seed, f in order:
        for n, page in enumerate(pages + [None]):
            if page is None: page = {'rows': [], 'items': []}; pages.append(page)
            row = next((q for q in page['rows'] if q[2] >= h + pad and q[1] + w + pad <= W), None); y = sum(q[2] for q in page['rows'])
            if not row and y + h + pad <= W: row = [y, 0, h + pad]; page['rows'].append(row)      # where it is, how far it is full, and how high
            if row: x, y = row[1], row[0]; row[1] += w + pad; page['items'].append((x + 3, y + 3, name, w, h, seed, f)); places[name] = [first + n, x + 3, y + 3, w, h]; break
    k = .5 if DRAFT else 1
    def shoot(n):
        out = []
        for i, (x, y, name, w, h, seed, f) in enumerate(pages[n]['items']):
            a = DRAWN[name]; s = a.svg().replace('baseFrequency="1.15"', 'baseFrequency=".62"')
            for key in ('id="', 'url(#'): s = s.replace(key, f'{key}c{i}')
            out.append(s.replace('<svg ', f'<svg style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px" ', 1))
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
            t = pathlib.Path(t); (t / 'a.html').write_text('<meta charset="utf-8"><style>body{margin:0}</style>' + ''.join(out), encoding='utf8'); chrome = os.environ.get('CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')
            subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={t / "p"}', f'--window-size={W},{W}', f'--force-device-scale-factor={k}', '--default-background-color=00000000', f'--screenshot={t / "a.png"}', (t / 'a.html').as_uri()], check=True, capture_output=True, timeout=240)
            im = Image.open(t / 'a.png').convert('RGBA'); im.load()
        # the colour goes on a little under the edge, so that no dark line shows when it is small
        q = np.asarray(im, np.float32); m = (q[..., 3:] > 100).astype(np.float32); small = Image.fromarray(np.uint8(np.concatenate([q[..., :3] * m, m * 255], 2)))
        f = q[..., :3].copy(); have = q[..., 3] > 100
        for r in (2, 7, 20):
            b = np.asarray(small.filter(ImageFilter.BoxBlur(r)), np.float32); g = b[..., 3:] / 255; ok = (~have) & (g[..., 0] > .02); f[ok] = (b[..., :3] / np.maximum(g, .001))[ok]; have |= ok
        im = Image.merge('RGBA', [*Image.fromarray(np.uint8(np.clip(f, 0, 255))).split(), im.getchannel('A')])
        q = first + n; im.save(OUT / f'cuts-{q}.webp', quality=84, method=4, exact=True); print(f'cuts-{q}', im.size, (OUT / f'cuts-{q}.webp').stat().st_size // 1024, 'KB', flush=True)
        if small: im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(OUT / f'cuts-{q}-small.webp', quality=82, method=4, exact=True)
    DRAWN = {}
    for name, w, h, seed, f in cells: a = Art(w, h, seed); f(a); DRAWN[name] = a
    with ThreadPoolExecutor(2) as pool: list(pool.map(shoot, range(len(pages))))
    data.write_text(json.dumps(places, separators=(',', ':')) + '\n', encoding='utf8'); print(len(places), 'cuts in', len(pages), 'sheets')

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); what = [w for w in sys.argv[2:] if w[0] != '-'] or ['cuts', 'late', 'ground', 'ice', 'scene']
    if 'cuts' in what: sheets(CELLS)
    import black_crow_ground as g
    import black_crow_late as late
    if 'late' in what: sheets(late.CELLS, 3, DATA.with_name('cuts-late.json'), True)
    if 'ice' in what: late.ice(OUT)
    if 'ground' in what: g.main(OUT)
    if 'scene' in what: g.write_scene()
