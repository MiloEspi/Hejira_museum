"""“Amelia”: a small drawing for some of the stops of the last flight.
From Gao on, they are in amelia_b.py.
python scripts/ilustracion/amelia.py public/illustrations/amelia [name…] (needs Chrome and Pillow; --draft for a quick look)"""
import concurrent.futures, importlib, pathlib, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ref_c import palm
from ref_f import *
from sharon_b import cloud, clip
motel = importlib.import_module('blue-motel')
W, H = 960, 640
motel.W, motel.H = W, H
ALL = B(-9, -9, W+18, H+18)

class Scene(motel.Room):
    def __init__(s, seed): super().__init__(W, H, seed)
def wob(pts, e=2): return [(x+R(-e, e), y+R(-e, e)) for x, y in pts]
def ring(x, y, r, ry=None, n=22): return E(x, y, r, ry, n)
def puff(x, y, r, e=.16):
    return curve([(x+r*R(1-e, 1+e)*math.cos(i*math.pi/5.5), y+r*.82*R(1-e, 1+e)*math.sin(i*math.pi/5.5)) for i in range(11)])

def tucson():
    """From the ground, close to the left engine, late in the afternoon. The sun is on the left"""
    a = Scene(11)
    a.add(fill(ALL, '#a9bdb8')); a.shade(ALL, '#5f8496', (0, -20), (0, 330), .98); a.shade(ALL, '#f8dcab', (0, 480), (0, 200), .98); a.glow((60, 400), 420, '#fff0c4', .85, 220)
    cloud(a, 560, 900, 96, 13, '#c4c9bd', '#f6dfb4', '#7d98a0'); cloud(a, 690, 980, 150, 9, '#d3cdb8', '#f8e2b8', '#8ba0a2')
    # the mountains of Tucson, in two rows
    for pts, c, d in (([(-20, 452), (60, 418), (150, 426), (250, 396), (350, 420), (450, 402), (560, 430), (690, 394), (780, 410), (880, 384), (990, 410), (990, 500), (-20, 500)], '#b79aa0', '#96808f'),
                      ([(-20, 470), (90, 452), (200, 462), (330, 440), (470, 466), (620, 446), (760, 462), (860, 436), (990, 452), (990, 510), (-20, 510)], '#a06a5c', '#6f4a50')):
        g = curve(pts); a.add(fill(g, c)); a.shade(g, d, (W, 0), (120, 0), .9)
    gr = B(-9, 478, W+18, 180); a.add(fill(gr, '#d49a62')); a.shade(gr, '#8a5140', (0, 660), (0, 490), .9); a.shade(gr, '#f8d79c', (-20, 480), (520, 540), .8)
    for _ in range(34): x, y = R(-20, W), R(490, 636); k = (y-470)/170; a.add(brush([(x-90*k, y+R(-2, 2)), (x, y), (x+90*k, y+R(-2, 2))], 1.5+4*k, random.choice(['#b87a4e', '#e8b67a', '#a5673f']), 'opacity=".7"'))
    # saguaros
    for x, y, k in ((716, 480, 1), (820, 474, .7), (40, 474, .55)):
        for p, w in (([(x, y), (x, y-46*k), (x, y-92*k)], 15*k), ([(x, y-38*k), (x+22*k, y-42*k), (x+23*k, y-72*k)], 9*k), ([(x, y-50*k), (x-19*k, y-54*k), (x-20*k, y-78*k)], 9*k)): a.add(brush(p, w, '#4f6350', taper=(.95, .7)))
        a.add(brush([(x-4*k, y-4), (x-4*k, y-46*k), (x-4*k, y-86*k)], 3*k, '#a9ab78'))
    # the shadow of the plane, and its wheel
    a.shade(curve([(-20, 560), (200, 548), (520, 552), (800, 572), (760, 600), (420, 612), (-20, 606)]), '#4d2c34', (300, 550), (860, 600), .85, .1)
    a.add(brush([(514, 420), (520, 480), (522, 548)], 17, '#5d6470', taper=(1, 1)), brush([(509, 420), (515, 480), (517, 540)], 5, '#d9d4c4', taper=(1, 1)), brush([(560, 420), (545, 480), (530, 540)], 8, '#4d535f', taper=(1, 1)))
    ob(a, ring(526, 556, 38, 47), '#3a3138', '#17131a', (570, 590), (500, 520), '#9a7f74', (480, 540), (512, 552)); ob(a, ring(520, 556, 17, 22), '#b9b4a8', '#5d5a62', (540, 570), (508, 545))
    # the smoke goes behind the engine, and up to the right
    for x, y, r in ((596, 214, 40), (640, 176, 58), (704, 132, 72), (640, 104, 56), (776, 84, 82), (704, 48, 74), (860, 40, 94), (800, -10, 90), (940, 10, 90)):
        d = puff(x, y, r); a.add(fill(d, '#5b4d55')); a.shade(d, '#2b2229', (x+r, y+r), (x-r*.3, y-r*.4), .95); a.shade(d, '#d8a98a', (x-r*1.1, y-r*.3), (x+r*.1, y+r*.1), .8)
    # the wing goes away to the right; behind the smoke it gets dark
    w = curve([(150, 330), (330, 330), (520, 322), (760, 344), (930, 366), (985, 376), (985, 396), (900, 402), (700, 404), (330, 410), (150, 410)]); ob(a, w, '#c3c5bf', '#4d5764', (0, 410), (0, 340), '#fff3d4', (300, 326), (640, 368)); a.add(brush([(420, 326), (700, 338), (975, 374)], 6, '#fff6de', taper=(1, .3)))
    for x in (720, 800, 880): a.add(brush([(x, 346+(x-700)*.12), (x+4, 372), (x+2, 402)], 2, '#7d858c', taper=(1, 1)))
    # and somebody with the extinguisher
    sh = curve([(868, 602), (912, 598), (985, 612), (985, 622), (900, 612)]); a.shade(sh, '#4d2c34', (860, 600), (985, 620), .85)
    man(a, 872, 602, .72, -1, legs=16, arm=[(28, -150), (56, -140)])
    X, Y = 826, 494; ob(a, curve([(X-9, Y-22), (X+9, Y-22), (X+11, Y+20), (X-11, Y+20)]), '#c8372c', '#6b1a22', (X+13, Y), (X-6, Y), '#ff9a74', (X-14, Y), (X-3, Y)); a.add(brush([(X, Y-22), (X-8, Y-32), (X-20, Y-28)], 5, '#2b2028', taper=(1, .7)))
    # the body: a round nose with its two windows, as big as a house from down here
    bd = curve([(-40, 190), (30, 132), (120, 122), (206, 160), (258, 232), (274, 316), (252, 396), (190, 448), (90, 470), (-40, 474)]); ob(a, bd, '#cdccc2', '#46505e', (120, 490), (110, 270), '#fff7e0', (-20, 150), (180, 300)); a.shade(bd, '#8fb0ba', (150, 100), (150, 230), .75)
    a.shade(bd, '#d89c66', (150, 480), (150, 392), .6)
    for q in ([(24, 160), (92, 148), (98, 206), (16, 222)], [(108, 147), (166, 164), (204, 214), (112, 206)]): d = poly(wob(q)); ob(a, d, '#2f4450', '#141a24', (100, 230), (90, 160), '#cfe4e2', (10, 150), (80, 196))
    a.add(brush([(-20, 250), (120, 240), (262, 262)], 2.6, '#7d858c', taper=(1, .6)), brush([(-20, 384), (120, 386), (262, 372)], 2.6, '#59616c', taper=(1, .6)), brush([(150, 236), (166, 310), (150, 440)], 2.4, '#838a90', taper=(.8, .5)))
    a.add(*[fill(E(x, 246-abs(x-110)*.02, 1.8, n=6), '#6f777f') for x in range(-4, 250, 13)])
    # the engine: a big ring of metal, nine cylinders in the dark, and the propeller, still
    na = curve([(520, 214), (610, 214), (690, 262), (742, 320), (746, 366), (690, 408), (600, 430), (520, 428)]); ob(a, na, '#b8bbb6', '#38404c', (640, 440), (620, 270), '#e9d9b8', (560, 206), (610, 300))
    cx, cy = 498, 322; ob(a, ring(cx+14, cy, 122, 127), '#8d949a', '#38404c', (620, 420), (450, 240)); co = ring(cx, cy, 122, 127); ob(a, co, '#d5d4ca', '#4d5764', (600, 440), (450, 270), '#fffae8', (376, 220), (480, 330)); a.shade(co, '#d08a58', (500, 456), (500, 400), .7)
    inn = ring(cx-2, cy, 94, 99); a.add(fill(inn, '#1f1a22'))
    def cylinders():
        for i in range(9):
            t = i*2*math.pi/9-math.pi/2; u, v = math.cos(t), math.sin(t); p = [(cx+u*q, cy+v*q) for q in (26, 60, 92)]; a.add(brush(p, 35, '#4b474f', taper=(1, 1)))
            for q in range(44, 92, 8): a.add(brush([(cx+u*q-v*16, cy+v*q+u*16), (cx+u*q, cy+v*q), (cx+u*q+v*16, cy+v*q-u*16)], 2.6, '#8a8078' if u < .3 else '#6a6068', taper=(1, 1)))
        a.glow((548, 252), 92, '#ff8a2a', .95)
    clip(a, inn, cylinders)
    # the fire is small: it licks the top of the ring
    a.glow((584, 218), 120, '#ff9a3c', .85, 96)
    for pts, c in (([(536, 226), (540, 194), (560, 172), (562, 140), (586, 160), (596, 118), (618, 152), (622, 178), (644, 164), (642, 204), (620, 236), (576, 240)], '#e2562c'), ([(552, 228), (556, 200), (574, 184), (578, 162), (594, 180), (604, 156), (614, 184), (626, 190), (622, 214), (606, 234), (576, 236)], '#ffa23c'), ([(570, 230), (572, 212), (584, 200), (592, 186), (600, 204), (610, 212), (604, 230), (586, 235)], '#fff0b0')): a.add(fill(curve(pts), c))
    for _ in range(9): x, y = R(560, 690), R(90, 190); a.add(fill(E(x, y, R(1.6, 3.4), n=6), '#ffc060'))
    ob(a, ring(cx-4, cy, 33, 34), '#8f9298', '#33303c', (520, 350), (480, 300), '#f3ead2', (464, 296), (494, 318))
    for s in (-1, 1):
        P = lambda u, v: (cx-8+s*(u*.42+v*.91), cy+s*(-u*.91+v*.42)); bl = curve([P(12, -11), P(70, -19), P(140, -17), P(186, -8), P(196, 3), P(180, 13), P(120, 15), P(60, 12), P(12, 10)]); ob(a, bl, '#59606c', '#262a36', P(100, 26), P(100, -8), '#e9e2cd', P(100, -28), P(100, 0)); tip = [P(172, -12), P(188, -7), P(196, 3), P(180, 13), P(168, 13)]; a.add(fill(curve(tip), '#e0a63a'))
    ob(a, ring(cx-10, cy, 17, 18), '#d9d4c4', '#59606c', (506, 340), (478, 308), '#fffae8', (470, 308), (490, 320))
    return a

def paramaribo():
    """From the plane: the hole in the jungle where she has to land, and the smoke that says where the wind comes from"""
    a = Scene(23); G = ['#2f5a48', '#3b6a4e', '#28503f', '#4a7a52', '#356048']
    a.add(fill(ALL, '#2f5a48')); a.shade(ALL, '#16332f', (W, H), (300, 120), .9)
    # the river, with the sky in it
    rv = [(-30, 120, 60), (90, 146, 52), (200, 118, 44), (310, 62, 36), (440, 44, 28), (560, 10, 22), (640, -30, 18)]; d = limb([p[:2] for p in rv], [p[2] for p in rv]); river = d
    fl = curve([(206, 398), (246, 350), (318, 322), (372, 276), (452, 262), (520, 222), (604, 214), (650, 184), (742, 200), (798, 232), (790, 284), (732, 318), (708, 368), (618, 396), (566, 446), (470, 468), (408, 516), (318, 508), (262, 520), (222, 470)])
    def crowns(n, y0, y1, big):
        for _ in range(n):
            y = y0+(y1-y0)*_/n+R(-8, 8); x = R(-20, W+20); r = big*(.55+.75*y/H)*R(.75, 1.25); c = random.choice(G)
            a.add(fill(puff(x+r*.22, y+r*.3, r, .1), '#12302b')); q = puff(x, y, r); a.add(fill(q, c)); a.add(fill(puff(x-r*.26, y-r*.26, r*.55), random.choice(['#6f9a5c', '#84a862', '#5b8a58'])))
            for _j in range(3): u, v = R(-.6, .5), R(-.6, .5); a.add(brush([(x+u*r, y+v*r), (x+u*r+r*.12, y+v*r-r*.1), (x+u*r+r*.28, y+v*r)], r*.1, '#1d4338', 'opacity=".7"'))
    crowns(760, -10, 665, 29)
    a.add(fill(river, '#12302b', 'transform="translate(0 7)"'), fill(river, '#a9bdb0')); a.shade(river, '#6b7f6a', (0, 180), (500, 0), .9); a.shade(river, '#fbe6b8', (60, 90), (300, 160), .85)
    # the field: the trees throw their shadow on its edge
    a.add(fill(fl, '#9fae62')); a.shade(fl, '#d9cf86', (400, 250), (640, 420), .8); a.shade(fl, '#4f7048', (240, 540), (380, 420), .8)
    def grassland():
        for i in range(46): t = R(0, 1); x, y = 230+R(0, 560), R(210, 510); a.add(brush([(x, y), (x+26, y-11), (x+58, y-26)], R(2, 5), random.choice(['#83985a', '#c4c07a', '#8c8f52']), 'opacity=".6"'))
        a.add(brush([(214, 380), (420, 276), (640, 210), (770, 222)], 22, '#2c4f3e', 'opacity=".8"', taper=(.7, .7)))
        # where others have landed, the grass is gone
        a.shade(limb([(270, 462), (480, 370), (740, 258)], [44, 40, 30]), '#c08a54', (260, 460), (760, 260), .75, .45)
        for s in (-1, 1): a.add(brush([(272, 460+s*7), (480, 368+s*6), (738, 257+s*5)], 3, '#8d6140', 'opacity=".8"', taper=(.8, .8)))
    clip(a, fl, grassland)
    # the strips of cloth, so that she can see them from far away
    for x, y in ((296, 414), (384, 370), (472, 328), (560, 290), (648, 256), (366, 478), (456, 440), (546, 398), (634, 354), (716, 308)):
        k = 1.25-(480-y)/600; q = [(x-20*k, y+8*k), (x+13*k, y-8*k), (x+20*k, y-3*k), (x-13*k, y+13*k)]; a.add(fill(poly([(u+2, v+5) for u, v in q]), '#4f6040'), fill(poly(q), '#fdf4de'), brush([q[3], ((q[3][0]+q[2][0])/2, (q[3][1]+q[2][1])/2), q[2]], 2, '#c9b78e', taper=(1, 1)))
    # the people who are waiting, and a hut
    hx, hy = 306, 356; a.add(fill(poly([(hx-24, hy), (hx-24, hy-18), (hx+16, hy-24), (hx+16, hy-4)]), '#7d5a3e'), fill(poly([(hx-32, hy-14), (hx-14, hy-40), (hx+28, hy-46), (hx+24, hy-20)]), '#d9b06c'), fill(poly([(hx-14, hy-40), (hx+28, hy-46), (hx+24, hy-20), (hx+2, hy-26)]), '#a97a48'))
    for x, y, c in ((492, 262, '#f6ecd6'), (505, 257, '#c8443a'), (517, 262, '#f6ecd6'), (344, 372, '#f6ecd6'), (356, 366, '#4d6f8a'), (532, 254, '#e8b04a')): a.add(brush([(x+2, y+2), (x+10, y+5), (x+20, y+9)], 5, '#4a5f3c', taper=(1, .3)), brush([(x, y), (x, y-6), (x, y-11)], 6.5, c, taper=(1, .8)), fill(E(x, y-14, 3.1, n=8), '#4d2c24'))
    # the bonfire: all its smoke goes to one side
    fx, fy = 566, 246; a.glow((fx, fy), 60, '#ffb050', .95, 40)
    sm = [(fx, fy-4, 10), (fx+34, fy-40, 26), (fx+92, fy-76, 44), (fx+172, fy-104, 64), (fx+270, fy-122, 88), (fx+372, fy-128, 112), (fx+470, fy-126, 130)]
    a.shade(limb([(x+10, y+74+i*7) for i, (x, y, _) in enumerate(sm)], [w for *_, w in sm]), '#0f2a28', (fx, fy), (W, fy), .15, .6)
    L = [(x+(u-x)*j/3, y+(v-y)*j/3, w+(z-w)*j/3) for (x, y, w), (u, v, z) in zip(sm, sm[1:]) for j in range(3)]
    for x, y, w in L[::-1]: q = puff(x+R(-4, 4), y+R(-5, 5), w*.62); a.add(fill(q, '#d9d3c2')); a.shade(q, '#77827e', (x+w*.3, y+w*.6), (x-w*.1, y-w*.2), .85); a.shade(q, '#fff5dc', (x-w*.6, y-w*.5), (x, y), .85)
    for u in (-9, 0, 9): a.add(brush([(fx+u, fy+7), (fx, fy), (fx-u, fy-7)], 5, '#4b2c24', taper=(1, 1)))
    a.add(fill(curve([(fx-11, fy+3), (fx-7, fy-12), (fx+1, fy-24), (fx+8, fy-10), (fx+13, fy+2), (fx, fy+7)]), '#f0692e'), fill(curve([(fx-5, fy+3), (fx-1, fy-12), (fx+6, fy-3), (fx+5, fy+4)]), '#ffe08a'))
    # the shadow of her plane, on the grass already
    P = place(318, 440, 4.6, -27); a.add(fill(poly([P(*p) for p in ((13, 0), (9, -2), (4, -2.2), (3.4, -5.4), (.6, -5.4), (0, -13), (-3, -13), (-2.6, -2.2), (-9, -1.4), (-10, -5), (-12.4, -5), (-11.6, 0), (-12.4, 5), (-10, 5), (-9, 1.4), (-2.6, 2.2), (-3, 13), (0, 13), (.6, 5.4), (3.4, 5.4), (4, 2.2), (9, 2))]), '#0b1f20', 'opacity=".66"'))
    return a

def fortaleza():
    """The window of the hotel, at night. She thinks of the runway"""
    a = Scene(37); a.add(fill(ALL, '#232c46')); wall = ALL
    out = B(120, -9, 700, 452)
    def night():
        a.add(fill(out, '#3a4a68')); a.shade(out, '#161d36', (0, -10), (0, 260), .98); a.shade(out, '#6d7f92', (0, 330), (0, 180), .7)
        cloud(a, 100, 430, 62, 26, '#2a3553', '#53658a', '#141a30'); cloud(a, 380, 850, 104, 30, '#2f3c5a', '#5f7290', '#161d36'); cloud(a, 180, 620, 150, 16, '#405272', '#7488a0', '#232c46')
        a.add(fill(B(100, 214, 740, 40), '#51667d')); a.add(*[brush([(x-26, y), (x, y-2), (x+26, y)], 2, '#8ea3b0') for x, y in ((R(120, 820), R(220, 248)) for _ in range(20))])
        # the roofs go down to the sea, and only one window has a light on
        for x, y, w, h, c, d in ((110, 236, 150, 40, '#5d4a5c', '#33304a'), (300, 230, 120, 36, '#64505f', '#363149'), (460, 240, 170, 40, '#5d4a5c', '#33304a'), (660, 232, 180, 44, '#64505f', '#363149'), (190, 278, 200, 60, '#7a5058', '#3a2c42'), (420, 288, 190, 60, '#74505a', '#372b42'), (620, 282, 230, 62, '#7d525a', '#3a2c42'), (90, 336, 250, 120, '#94585a', '#432c42'), (360, 350, 230, 110, '#8d5558', '#402b42'), (600, 344, 260, 120, '#985a5a', '#432c42')):
            wa = B(x+10, y+h*.55, w-20, h*1.2); a.add(fill(wa, '#8d93a0' if h < 100 else '#a4a5a8')); a.shade(wa, '#343d58', (x+w, 0), (x, 0), .95)
            for u in range(int(x+26), int(x+w-24), 40): a.add(fill(B(u, y+h*.72, 11+h*.05, 13+h*.14), '#20283f'))
            rf = poly(wob([(x-6, y+h*.62), (x+w*.16, y), (x+w*.84, y-2), (x+w+6, y+h*.62)], 1.5)); ob(a, rf, c, d, (x+w, y+h), (x+w*.2, y), '#c4a6a4', (x+w*.3, y-8), (x+w*.4, y+h*.45))
            for i in range(int(w/11)): t = i*11/w; a.add(brush([(x+w*(.16+.68*t), y+2), (x+w*(.08+.84*t), y+h*.3), (x+w*t, y+h*.6)], 1.2+h*.015, d, 'opacity=".8"', taper=(.6, 1)))
            a.add(brush([(x-6, y+h*.63), (x+w*.5, y+h*.65), (x+w+6, y+h*.63)], 1.6+h*.03, '#d0b6ac', 'opacity=".75"', taper=(.6, .6)))
        a.add(fill(B(506, 322, 20, 24), '#ffd27a')); a.glow((516, 334), 70, '#ffc46a', .85)
        ob(a, poly([(250, 262), (250, 176), (264, 150), (278, 176), (278, 262)]), '#8d93a0', '#3a4460', (282, 0), (250, 0)); a.add(fill(E(264, 194, 6, 9), '#20283f'), brush([(264, 150), (264, 140), (264, 128)], 3, '#8d93a0', taper=(1, 1)), brush([(258, 137), (264, 136), (270, 137)], 3, '#8d93a0', taper=(1, 1)))
        # the wind pushes the palm and the rain to the same side
        tr = [(722, 460), (716, 360), (724, 270), (706, 186)]; a.add(brush(tr, 17, '#1a2136', taper=(1, .7)), brush([(x-4, y) for x, y in tr], 4, '#77879a', taper=(1, .5)))
        for x1, y1, bx, by in ((-44, -40, -110, -8), (-60, -12, -128, 40), (-34, 30, -84, 92), (10, 34, -18, 104), (-10, -52, -66, -62), (30, -36, 40, -30), (36, 0, 58, 40)):
            m = (706+x1, 186+y1); e = (706+bx, 186+by); a.add(brush([(706, 186), m, e], 11, '#1a2136', taper=(.8, .1)))
            for j in range(9): t = .2+j*.09; q = ((1-t)**2*706+2*t*(1-t)*m[0]+t*t*e[0], (1-t)**2*186+2*t*(1-t)*m[1]+t*t*e[1]); a.add(brush([q, (q[0]-7, q[1]+13), (q[0]-17, q[1]+30-j*1.6)], 4.6, random.choice(['#1a2136', '#27314c', '#3c4c66']), taper=(1, .1)))
        for _ in range(230): x, y, l = R(120, 860), R(-20, 440), R(26, 64); k = R(.5, 1); a.add(brush([(x, y), (x-l*.16, y+l*.5), (x-l*.32, y+l)], 1.2+1.6*k, random.choice(['#c4d4dc', '#93a9ba', '#dfe8e6']), f'opacity="{.35+.45*k:.2f}"'))
    clip(a, out, night)
    # the wall and the shutters, with the light of a lamp that isn't seen
    for d in (B(-9, -9, 130, 470), B(818, -9, 160, 470)): a.add(fill(d, '#8a7a6c')); a.shade(d, '#2b2c42', (0, -20), (0, 440), .95)
    a.shade(B(818, -9, 160, 470), '#ffcf8a', (930, 470), (850, 150), .85)
    for x0, x1, s in ((26, 124, 1), (816, 912, -1)):
        d = poly(wob([(x0, -9), (x1, -9), (x1, 424), (x0, 424)], 1.5)); ob(a, d, '#3f6a68', '#182c3c', (0, -10), (0, 420), '#a9c39c' if s < 0 else '#5f8a80', (0, 440), (0, 240))
        for y in range(6, 414, 19): a.add(brush([(x0+12, y), ((x0+x1)/2, y+1), (x1-12, y)], 6, '#1b3040', taper=(.9, .9)), brush([(x0+12, y+6), ((x0+x1)/2, y+7), (x1-12, y+6)], 2.6, '#8fb09a' if s < 0 else '#5b8480', f'opacity="{.3+y/700:.2f}"', taper=(.9, .9)))
    a.add(brush([(124, -9), (126, 210), (124, 430)], 12, '#c2ab8c', taper=(1, 1)), brush([(816, -9), (814, 210), (816, 430)], 12, '#d9b88a', taper=(1, 1)))
    si = poly([(96, 420), (846, 420), (866, 450), (76, 450)]); ob(a, si, '#cdb491', '#6a5a5e', (80, 0), (500, 0), '#ffe6b4', (860, 420), (560, 440)); a.add(*[brush([(x-20, y), (x, y-2), (x+24, y)], 4, '#f4efe0', 'opacity=".7"') for x, y in ((240, 428), (330, 432), (470, 427), (590, 431))])
    # the table: a map with the coast of Brazil, and the two keys, each with its number
    tb = B(-9, 448, W+18, 210); a.add(fill(tb, '#7d4c36')); a.shade(tb, '#2b1c2a', (-10, 560), (620, 540), .95); a.shade(tb, '#f0a95e', (900, 520), (520, 600), .85)
    for y in (470, 497, 530, 566, 606): a.add(brush([(-9, y+R(-3, 3)), (460, y+R(-3, 3)), (970, y+R(-3, 3))], 2.6, '#4b2a28', 'opacity=".6"', taper=(1, 1)))
    a.shade(poly([(60, 520), (560, 486), (650, 656), (10, 656)]), '#1f1420', (300, 660), (320, 500), .9, .5)
    mp = [(70, 510), (232, 490), (392, 502), (548, 478), (640, 640), (440, 662), (240, 646), (20, 664)]; ob(a, poly(mp), '#e6d5ac', '#8d7a70', (20, 560), (460, 540), '#fff3cc', (660, 560), (480, 560))
    for q, c in (([mp[1], mp[2], mp[5], mp[6]], '#b59f80'),): a.shade(poly(q), c, (240, 0), (420, 0), .75)
    ld = curve([(100, 660), (116, 600), (90, 548), (150, 530), (236, 540), (300, 566), (386, 582), (440, 612), (430, 670), (250, 690)]); clip(a, poly(mp), lambda: (a.add(fill(ld, '#b9a068')), a.shade(ld, '#7f7a58', (100, 660), (360, 560), .7), a.add(*[brush([(p, 480), (p+R(-6, 6)+(p-300)*.12, 570), (p+(p-300)*.2, 670)], 1.6, '#a08d74', 'opacity=".7"', taper=(1, 1)) for p in range(70, 640, 62)], *[brush([(20, y), (300, y-10), (640, y-16)], 1.6, '#a08d74', 'opacity=".7"', taper=(1, 1)) for y in (546, 592, 640)])))
    a.add(*[brush([(p[0], p[1]), ((p[0]+q[0])/2, (p[1]+q[1])/2), (q[0], q[1])], 5, '#b5392e', taper=(.9, .9)) for p, q in zip([(74, 530), (132, 536), (190, 540), (250, 552), (308, 566), (366, 578)], [(110, 534), (168, 538), (228, 547), (286, 560), (344, 572), (394, 584)])], fill(E(404, 588, 10), '#b5392e'), fill(E(402, 586, 4), '#ffd9b0'))
    for x, y, r, num in ((700, 520, -14, '7'), (806, 578, 12, '8')):
        P = place(x, y, 1.35, r); Q = lambda l: [P(*p) for p in l]; a.shade(curve([(u-16, v+13) for u, v in Q([(-46, -16), (90, -12), (92, 14), (-46, 18)])]), '#1f1420', (x-60, y+30), (x+90, y), .9, .4)
        a.add(brush(Q([(36, 0), (64, 2), (92, 0)]), 8, '#a9772f', taper=(1, 1)), brush(Q([(36, -2), (64, 0), (92, -2)]), 3, '#ffe39a', taper=(1, 1)), *[fill(poly(Q([(u, 2), (u+8, 2), (u+8, 15), (u, 15)])), '#a9772f') for u in (72, 84)])
        a.add(f'<path d="{ring(*P(24, 0), 17, 15)}" fill="none" stroke="#a9772f" stroke-width="8"/>', f'<path d="{ring(*P(24, -1.5), 17, 15)}" fill="none" stroke="#ffdf92" stroke-width="2.6"/>')
        tg = curve(Q([(-62, -20), (-30, -23), (0, -20), (8, 0), (0, 20), (-30, 23), (-62, 20), (-68, 0)])); ob(a, tg, '#c14a34', '#5d1f28', P(-60, 26), P(-20, -16), '#ffb07a', P(20, -26), P(-20, 4)); a.add(brush(Q([(2, 0), (12, -4), (20, -6)]), 3.4, '#f3dcae', taper=(1, 1))); X, Y = P(-32, 13); a.add(f'<text x="{X:.0f}" y="{Y:.0f}" font-size="46" font-family="Georgia, serif" font-weight="700" fill="#fff0cc" text-anchor="middle" transform="rotate({r} {X:.0f} {Y:.0f})">{num}</text>')
    a.shade(ALL, '#141a30', (-60, 700), (330, 380), .5)
    return a

SCENES = {'tucson': tucson, 'paramaribo': paramaribo, 'fortaleza': fortaleza}
if __name__ == '__main__':
    import amelia_b as late
    SCENES |= {n.replace('_', '-'): getattr(late, n) for n in ('gao', 'el_fasher', 'khartoum', 'karachi', 'akyab', 'singapore', 'bandoeng', 'koepang', 'lae', 'howland') if hasattr(late, n)}
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); draft = '--draft' in sys.argv
    names = [n for n in SCENES if n in sys.argv[2:]] or list(SCENES); drawn = [SCENES[n]().svg() for n in names]
    with concurrent.futures.ThreadPoolExecutor(2) as pool:
        for n, image in zip(names, pool.map(lambda svg: motel.paint(svg, 1), drawn)):
            image.save(out/(f'{n}.png' if draft else f'{n}.webp'), **({} if draft else dict(quality=82, method=5))); print(n, image.size)
