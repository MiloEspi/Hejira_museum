"""“Blue Motel Room”: one room at night, almost dark, and the same room with each thing lit by its own light.
python scripts/ilustracion/blue-motel.py public/illustrations/blue-motel (needs Chrome, Pillow and numpy)
It writes room.webp, the dark room, and one picture per light: only what that light changes, to lay over the dark one.
Where each of them goes is printed at the end, for components/encounter/blue-motel/moments.ts.
To look at it quickly: --draft, and the names of the lights that are wanted."""
import concurrent.futures, pathlib, subprocess, tempfile
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ref_f import *
W, H = 1600, 960
NIGHT = '#0f1731'
LIGHTS = ['blue', 'phone', 'window', 'photo', 'pills', 'keys', 'sign', 'maps', 'river', 'tv', 'table', 'his', 'hers']
# What each of them puts on the table goes over the lit table, and not over the dark room
OVER = {'his': 'table', 'hers': 'table'}

def mix(a, b, t):
    p, q = [[int(c[i:i+2], 16) for i in (1, 3, 5)] for c in (a, b)]
    return '#%02x%02x%02x' % tuple(round(x+(y-x)*t) for x, y in zip(p, q))
def T(c, k=0, dim=.3):
    """A colour with that much light on it: 0 is the dark room, 1 is the colour itself"""
    return mix(NIGHT, c, dim+(1-dim)*min(k, 1))
def warm(c, k, by='#ffc070', most=.3): return mix(c, by, most*k)

class Room(Art):
    """Each shade is only as big as what it shades, or the browser would take minutes"""
    def svg(s):
        out = super().svg(); full = f'<filter id="grain" x="0" y="0" width="{s.w}" height="{s.h}" filterUnits="userSpaceOnUse"'
        assert full in out
        return out.replace(full, '<filter id="grain"')
    def lit(s, d, color, p, q, k, top=.9):
        """Light on a shape, when there is any"""
        if k > 0: s.shade(d, color, p, q, top*k)
    def shine(s, c, r, color, k, ry=None):
        if k > 0: s.glow(c, r, color, k, ry)
    def inside(s, name, d, f):
        s.defs.append(f'<clipPath id="{name}"><path d="{d}"/></clipPath>'); s.group(f'clip-path="url(#{name})"', f)

def solid(a, d, c, dark, p, q, k=0, rim=None, rp=None, rq=None, rk=None):
    """A shape in its three tones: the colour, its shadow, and the edge that takes the light"""
    a.add(fill(d, T(c, k))); a.shade(d, T(dark, k), p, q, .95)
    if rim: a.lit(d, rim, rp or q, rq or p, k if rk is None else rk)
def stroke(a, pts, w, c, k=0, taper=(0, 0), extra=''): a.add(brush(pts, w, T(c, k), extra, taper))
def Q(x0, y0, x1, y1, n=4, wob=1.2):
    """A straight line that a hand has drawn"""
    return [(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n+(R(-wob, wob) if 0 < i < n else 0)) for i in range(n+1)]

def curve_points(p, q, r, s, n=10):
    """Points along a soft S"""
    f = lambda i, t: (1-t)**3*p[i]+3*t*(1-t)**2*q[i]+3*t*t*(1-t)*r[i]+t**3*s[i]
    return [(f(0, i/n), f(1, i/n)) for i in range(n+1)]

def walls(a, L):
    b, p, w = L['blue'], L['phone'], L['window']; wall = poly([(-9, -9), (1400, -9), (1400, 690), (-9, 690)]); side = poly([(1400, -9), (1609, -9), (1609, 812), (1400, 690)])
    a.add(fill(wall, T('#3d74aa', b, .33))); a.add(fill(side, T('#2b558a', b, .3)))
    for i, x in enumerate(range(-10, 1400, 56)):
        if i % 2: a.add(fill(poly([(x, -9), (x+27+R(-2, 2), -9), (x+27+R(-2, 2), 690), (x, 690)]), T('#4681b6', b, .335)))
        stroke(a, Q(x+42, 40, x+42, 672, 5), 2.2, '#2c5a8f', b, (1, 1))
    # the wallpaper: a small star between the stripes, as in 1960
    for i, x in enumerate(range(18, 1400, 112)):
        for j, y in enumerate(range(96, 660, 92)):
            X, Y = x-1+(56 if j % 2 else 0), y
            if X > 1380: continue
            for t in range(4):
                an = t*math.pi/4+.1; l = 13 if t % 2 == 0 else 8; stroke(a, [(X-l*math.cos(an), Y-l*math.sin(an)), (X, Y), (X+l*math.cos(an), Y+l*math.sin(an))], 2.6, '#6ea6d0', b, extra='opacity=".8"')
    a.shade(wall, NIGHT, (0, -40), (0, 330), .8); a.shade(wall, NIGHT, (-40, 0), (300, 0), .75); a.shade(wall, NIGHT, (1410, 0), (1150, 0), .7-.3*p); a.shade(side, NIGHT, (1609, 0), (1400, 0), .8)
    a.shine((960, 236), 660, '#7fc0ea', .85*L['lamp'], 470); a.shine((960, 190), 300, '#d5f0fb', .85*L['lamp'], 230)
    a.shine((1140, 420), 330, '#f0b768', .95*p, 300)
    # what is always there: a little of the sign outside
    a.shine((575, 300), 420, '#3f6c9c', .34, 330)
    a.shine((575, 330), 420, '#d99f5c', .42*w, 330); a.shine((600, 300), 470, '#e0566f', .55*L['sign'], 350); a.shine((1010, 470), 250, '#d9566f', .5*L['sign'], 290)
    ceiling = poly([(-9, -9), (1609, -9), (1609, -4), (1400, 46), (-9, 46)]); a.add(fill(ceiling, T('#24477a', b))); a.shade(ceiling, '#9fd2ee' if b else NIGHT, (960, 60), (960, -20), .8 if b else .5)
    stroke(a, Q(-9, 48, 1402, 47, 8), 8, '#7fb2d8', b, (1, 1)); stroke(a, Q(1400, 47, 1609, -2), 8, '#4b7fae', b, (1, 1)); stroke(a, Q(1400, 46, 1401, 690, 6), 4, '#183055', b, (1, 1))

def floor(a, L):
    b, p, w = L['blue'], L['phone'], L['window']; f = poly([(-9, 684), (1400, 684), (1609, 806), (1609, 969), (-9, 969)])
    a.add(fill(f, T('#284a78', b, .38))); a.shade(f, NIGHT, (0, 980), (0, 700), .85)
    for _ in range(230):
        x, y = R(-10, 1600), R(712, 958); l = R(8, 26); stroke(a, [(x, y), (x+l/2, y-R(1, 3)), (x+l, y)], R(1.6, 3), random.choice(['#3b6699', '#1d3a63', '#4d7dae']), b, extra='opacity=".7"')
    base = poly([(-9, 664), (1400, 664), (1400, 692), (-9, 692)]); solid(a, base, '#6d9cc4', '#2d5583', (0, 694), (0, 664), b); solid(a, poly([(1400, 664), (1609, 778), (1609, 812), (1400, 692)]), '#4d7dac', '#234672', (0, 800), (0, 680), b)
    stroke(a, Q(-9, 665, 1400, 665, 8), 3.4, '#b6d9ee', b, (1, 1))
    a.shine((560, 742), 360, '#e0a860', .85*w, 70); a.shine((560, 742), 360, '#d9566f', .7*L['sign'], 70)

def window(a, L):
    b, w, n = L['blue'], L['window'], L['sign']; x0, y0, x1, y1 = 404, 122, 744, 452; pane = B(x0, y0, x1-x0, y1-y0)
    sky = mix(mix('#131d3a', '#1e3252', w), '#3a2348', n); a.add(fill(pane, sky))
    def out():
        # the sea, far away, and the beach
        a.shade(B(x0, y0, 340, 210), '#0c142c', (0, y0), (0, 330), .9); a.shade(B(x0, 230, 340, 120), '#4a7390', (0, 350), (0, 240), .35+.35*w)
        sea = poly([(x0, 318), (x1, 314), (x1, 372), (x0, 376)]); a.add(fill(sea, mix('#16294a', '#2d5a72', w))); [a.add(brush([(x, y), (x+R(10, 22), y-2.4), (x+R(30, 52), y)], R(1.8, 3.2), mix('#3b5d80', '#a9ccd2', w))) for x, y in [(R(x0-20, x1), R(322, 368)) for _ in range(34)]]
        sand = curve([(x0-20, 372), (500, 366), (620, 374), (x1+20, 364), (x1+20, 480), (x0-20, 480)]); a.add(fill(sand, mix('#101a33', '#3a4250', w))); a.shine((690, 416), 210, '#f3b25c', w, 46)
        # the wing of the motel, with its porch light
        hut = poly([(646, 246), (760, 238), (760, 440), (646, 424)]); a.add(fill(hut, mix('#1a2747', '#6f5a5a', w))); a.shade(hut, '#0f1731', (770, 0), (640, 0), .8); a.lit(hut, '#ffc877', (672, 290), (752, 400), w)
        roof = poly([(622, 250), (654, 206), (760, 194), (760, 240)]); a.add(fill(roof, mix('#0e1630', '#2b2a3f', w)), brush([(620, 252), (690, 246), (762, 238)], 6, mix('#32507a', '#e7a763', w), taper=(1, 1)))
        door = poly([(696, 296), (736, 294), (736, 436), (696, 431)]); a.add(fill(door, mix('#0c132a', '#22304c', w)), fill(E(703, 366, 2.8), mix('#32507a', '#ffd890', w))); text(a, 717, 326, '9', 19, mix('#32507a', '#ffd890', w))
        a.add(brush([(634, 252), (635, 340), (634, 432)], 8, mix('#22355c', '#c98f5e', w), taper=(1, 1))); [a.add(brush([(634, y), (690, y-1), (748, y-2)], 3.4, mix('#22355c', '#c98f5e', w), taper=(1, 1))) for y in (390,)]; [a.add(brush([(x, 391), (x, 410), (x, 427)], 3, mix('#22355c', '#b57f55', w), taper=(1, 1))) for x in range(646, 694, 12)]
        a.shine((674, 276), 128, '#ffd98c', w); a.shine((674, 276), 24, '#4d6f98', .5*(1-w)); a.add(fill(curve([(667, 268), (681, 268), (683, 282), (674, 290), (665, 282)]), mix('#5b7ca2', '#fff6d0', w)), brush([(662, 268), (674, 260), (686, 268)], 5, mix('#0e1630', '#2b2233', w), taper=(1, 1)))
        # the palm trees, as if wrapped in cellophane
        lt = mix(mix('#4a7298', '#ffcf86', w), '#ff8f9c', n); c = mix(mix('#1c3152', '#1d3438', w), '#2b2546', n); d = mix('#0b1228', '#0d1018', w)
        palm(a, 456, 470, 226, 34, c, d, lt); palm(a, 566, 474, 276, -16, c, d, lt); palm(a, 424, 480, 170, -8, mix('#16274a', '#22444a', w), d, mix('#345578', '#9fc4c0', w))
        for px, py in [(566-16, 474-276), (456+34, 470-226)]:
            for i in range(9):
                an = -3.3+i*.42; l = R(46, 74); q = [(px+l*.35*math.cos(an), py+l*.35*math.sin(an)-3), (px+l*.72*math.cos(an), py+l*.6*math.sin(an)+3), (px+l*math.cos(an), py+l*.7*math.sin(an)+20)]
                if w: a.add(brush(q, 4.2, '#fff3cf', f'opacity="{.85*w:.2f}"'))
                else: a.add(brush(q, 2.4, '#5f8bb0', 'opacity=".6"'))
        # the sign of the motel, up on the roof
        for x in (612, 690): a.add(brush([(x, 186), (x, 206), (x+1, 226)], 4.4, mix('#0e1630', '#4b2a4a', n), taper=(1, 1)))
        a.shine((648, 166), 170, '#ff4f70', .95*n, 120); board = curve([(592, 144), (648, 139), (702, 143), (706, 166), (703, 188), (648, 193), (592, 189), (588, 166)]); a.add(fill(board, mix(mix('#16213f', '#2b3352', w), '#4a1c3a', n)), f'<path d="{board}" fill="none" stroke="{mix("#3f5c86", "#8fe6ea", n)}" stroke-width="{2.4+n}"/>')
        for z, c in (((6, '#ff4668'), (2.2, '#ffe3dc')) if n else ((1.8, '#5a7ba4'),)): text(a, 648, 176, 'MOTEL', 27, 'none', f'stroke="{c}" stroke-width="{z}" stroke-linejoin="round" letter-spacing="1" opacity="{.75 if z > 5 else 1}"')
        for _ in range(120):
            x, y = R(x0-10, x1+30), R(y0-30, y1); l = R(20, 46); near = x > 570 and y > 200; a.add(brush([(x, y), (x-l*.1, y+l*.5), (x-l*.2, y+l)], R(1.2, 2.4), mix(mix('#54789f', '#ffe0a6' if near else '#b3d0dc', w), '#ffb9c0', n), 'opacity=".62"'))
        for _ in range(16): x, y = R(x0, x1), R(392, 446); a.add(brush([(x-9, y), (x, y+3), (x+9, y)], 2, mix(mix('#3b5d80', '#ffe0a6', w), '#ff9aa8', n), 'opacity=".8"'))
        a.shade(poly([(x0, y0), (x0+110, y0), (x0, y0+190)]), '#a9cde0', (x0, y0), (x0+80, y0+90), .22)
    a.inside('pane', pane, out)
    for _ in range(30):
        x, y = R(x0+8, x1-8), R(y0+6, y1-16); a.add(fill(curve([(x-1.8, y), (x, y-4), (x+1.8, y), (x, y+2.6)]), mix(mix('#5f87ad', '#ffe6b8', w), '#ffc9cc', n), 'opacity=".75"')); a.add(brush([(x, y+3), (x-1, y+R(12, 26)), (x, y+R(28, 44))], 1.2, mix(mix('#4a7298', '#e9d2a4', w), '#f09aa8', n), 'opacity=".45"'))
    frame, fk = '#a9cbe0', max(b*.9, w*.35, n*.3)
    for q in ([(x0, y0-6), (x0, 300), (x0, y1+6)], [(x1, y0-6), (x1, 300), (x1, y1+6)]): stroke(a, q, 15, frame, fk, (1, 1))
    for y in (y0, y1): stroke(a, Q(x0-6, y, x1+6, y), 15, frame, fk, (1, 1))
    stroke(a, Q(574, y0, 574, y1), 10, frame, fk, (1, 1)); stroke(a, Q(x0, 286, x1, 286), 10, frame, fk, (1, 1))
    for q in ([(579, y0+8), (580, 200), (579, 280)], [(579, 292), (580, 370), (579, y1-8)], [(x0+9, y0+8), (x0+9, 300), (x0+9, y1-8)]): a.add(brush(q, 2.6, mix(mix('#35557f', '#ffd592', w), '#ff8f9c', n), taper=(1, 1)))
    solid(a, poly([(x0-26, y1+6), (x1+26, y1+6), (x1+36, y1+26), (x0-36, y1+26)]), '#c4dfee', '#5b87ae', (0, y1+30), (0, y1), fk, '#ffd592', (600, y1-4), (600, y1+36), w)
    a.add(fill(poly([(x0-32, y1+26), (x1+32, y1+26), (x1+24, y1+36), (x0-24, y1+36)]), T('#24456f', b)))
    # the air conditioner, below it
    solid(a, B(468, 510, 214, 116), '#7f9fb8', '#3f6286', (690, 640), (480, 510), b*.8, '#d8eef8', (480, 505), (520, 560), b); solid(a, B(478, 520, 146, 96), '#557a9b', '#2f4f74', (0, 620), (0, 516), b*.8)
    for y in range(528, 612, 10): stroke(a, Q(482, y, 620, y), 4.4, '#a3c3d8', b*.8, (1, 1))
    for y in (544, 576): a.add(fill(E(654, y, 10), T('#2f4f74', b)), fill(E(653, y-1, 7), T('#c4dfee', b))); stroke(a, [(653, y), (655, y-4), (657, y-7)], 2.6, '#24456f', b, (1, 1))
    stroke(a, Q(634, 600, 672, 600), 5, '#c4dfee', b*.8, (1, 1))
    # curtains, in heavy folds
    rod = Q(350, 88, 798, 86, 6); stroke(a, rod, 10, '#9fbfcb', b, (1, 1)); a.add(fill(E(346, 88, 11), T('#c9e0ea', b)), fill(E(802, 86, 11), T('#c9e0ea', b)))
    for s, xi, xo, xb in ((1, 440, 356, 420), (-1, 712, 796, 732)):
        m = 6; top = [xo+(xi-xo)*i/m for i in range(m+1)]; low = [xo-s*6+(xb-xo)*i/m for i in range(m+1)]
        d = curve([(xo, 90)]+[(top[i]+(top[1]-top[0])/2, 88+R(-3, 3)) for i in range(m)]+[(xi, 92), (xi-s*8, 260), (xb-s*2, 400), (xb+s*6, 520), (xb+s*10, 648)]+[(low[m-i]+R(-2, 2), 660+(7 if i % 2 else -1)) for i in range(m)]+[(xo-s*8, 652), (xo-s*2, 400)])
        solid(a, d, '#4d84b8', '#244a7c', (xo-s*20, 0), (xi, 0), b, '#a6d3ec', (xi+s*6, 200), (xo+s*30, 200), b*.8)
        for i in range(1, m+1):
            t, l = top[i]-s*4, low[i]-s*5; q = [(t, 96), (t+(l-t)*.3, 250), (t+(l-t)*.8+R(-3, 3), 450), (l, 654)]; stroke(a, q, 10, '#214578', b, (.7, .8)); stroke(a, [(x-s*8, y) for x, y in q], 4, '#8fc0de', b, (.3, .4), 'opacity=".75"')
        if w: a.add(brush([(xi+s*1, 118), (xi-s*5, 210), (xi-s*9, 300), (xb-s*3, 390), (xb+s*1, 458)], 11, '#ffcf86', f'opacity="{.85*w:.2f}"', (0, 0)))
        if n: a.add(brush([(xi+s*1, 118), (xi-s*5, 210), (xi-s*9, 300), (xb-s*3, 390), (xb+s*1, 458)], 11, '#ff8496', f'opacity="{.8*n:.2f}"', (0, 0)))
        a.lit(d, '#e9a55c', (xi+s*2, 0), (xi-s*62, 0), w, .8); a.lit(d, '#d9566f', (xi+s*2, 0), (xi-s*62, 0), n, .8)
        for i in range(m+1): a.add(fill(E(xo+(xi-xo)*i/m, 88, 4.6, 7), T('#c9e0ea', b)))

def painting(a, L):
    """The kind of picture that only hangs in motels: a boat in calm weather"""
    b, p = L['blue'], L['phone']; k = max(b*.75, p*.95); d = poly([(1112, 132), (1318, 128), (1320, 270), (1114, 274)]); a.shade(poly([(1120, 142), (1330, 138), (1332, 288), (1122, 290)]), '#0c142c', (0, 290), (0, 200), .8, .3)
    solid(a, d, '#c9a26a', '#6d4f3a', (1330, 0), (1130, 0), k, '#ffe2a8', (0, 290), (0, 250), p); q = poly([(1126, 145), (1305, 142), (1307, 258), (1128, 261)]); a.add(fill(q, T('#9dc4cf', k))); a.shade(q, T('#f0d2a4', k), (0, 212), (0, 150), .9)
    sea = poly([(1127, 208), (1306, 206), (1307, 258), (1128, 261)]); a.add(fill(sea, T('#4b8298', k))); [stroke(a, [(x, y), (x+12, y-2), (x+R(20, 34), y)], 2.4, '#c4e0e0', k) for x, y in [(R(1130, 1274), R(214, 254)) for _ in range(15)]]
    a.add(fill(curve([(1190, 214), (1238, 213), (1230, 226), (1200, 227)]), T('#7d3f3a', k)), fill(poly([(1213, 156), (1214, 208), (1184, 207)]), T('#f6ecd8', k)), fill(poly([(1218, 164), (1240, 207), (1218, 208)]), T('#dcc7a6', k)))

def swag(a, L):
    """The blue glass lamp that hangs from a chain"""
    b = max(L['lamp'], L['blue']*.3); n = 40
    for i in range(n+11):
        x, y = (1092-132*i/n, 44+230*(i/n)*(1-i/n)) if i <= n else (960, 44+(i-n)*5)
        a.add(fill(E(x, y, 2.6, 4.2), T('#a9c4d4', b)))
    a.shine((960, 176), 190, '#c9ecfb', b); d = curve([(940, 112), (980, 112), (1004, 136), (1016, 176), (1002, 212), (960, 226), (918, 212), (904, 176), (916, 136)]); solid(a, d, '#4f98d0', '#1d4b86', (1020, 230), (930, 130), b*.8); a.lit(d, '#f3fcff', (962, 196), (962, 118), b, 1); a.lit(d, '#8fd0f2', (1000, 176), (960, 176), b, .6)
    for i in range(7): x = -44+i*14.6; stroke(a, [(960+x*.5, 116), (960+x*1.16, 170), (960+x*.86, 218)], 3.4, '#2a6aa8' if i % 2 else '#a9dcf4', b, (.6, .6))
    cap = curve([(938, 116), (946, 100), (960, 94), (974, 100), (982, 116), (960, 121)]); solid(a, cap, '#c9a26a', '#5b4436', (984, 0), (946, 0), b); a.add(fill(E(960, 227, 7, 5), T('#c9a26a', b)))

def dresser(a, L):
    b, f, m = L['blue'], L['photo'], L['pills']; k = max(b*.55, f*.2, m*.16)
    # the mirror. What it shows is the other side of the room: the blue lamp, small and far away
    fr = curve([(66, 170), (76, 116), (128, 92), (196, 88), (262, 94), (310, 118), (320, 172), (322, 330), (316, 470), (194, 476), (70, 470), (62, 330)]); solid(a, fr, '#8f6a4c', '#3c2b34', (330, 0), (90, 0), k, '#f3c489', (60, 0), (110, 0), max(b*.5, f*.7))
    gl = curve([(82, 176), (92, 130), (136, 108), (196, 104), (254, 110), (294, 132), (303, 178), (304, 330), (299, 462), (194, 466), (86, 462), (79, 330)]); a.add(fill(gl, T('#3b6690', b, .42))); a.shade(gl, NIGHT, (0, 90), (0, 330), .75)
    def glass():
        a.shine((236, 214), 100, '#a9dcf4', L['lamp']); a.add(fill(E(236, 206, 14, 15), T('#8fcbee', b)), brush([(236, 110), (235, 160), (236, 194)], 2.4, T('#a9c4d4', b), taper=(1, 1)))
        a.shine((126, 440), 130, '#f0a24c', .75*f); a.shine((272, 440), 90, '#f08a34', .8*m)
        a.add(fill(curve([(100, 372), (150, 352), (196, 372), (200, 480), (96, 480)]), T('#1b2c4e', max(f, b)*.6)))
        for q in ([(110, 150), (150, 250), (176, 360)], [(134, 128), (180, 240), (206, 350)]): a.add(brush(q, 13, '#cfe8f3', f'opacity="{.13+.12*b:.2f}"'))
    a.inside('glass', gl, glass)
    # two postcards in the frame, the kind she sends
    for x, y, r, c in ((292, 176, 8, '#e0b98a'), (298, 236, -7, '#a9cbd0')): a.add(f'<g transform="rotate({r} {x} {y})">'); solid(a, B(x-26, y-19, 50, 36), '#f0e6d2', '#9c9088', (x+24, 0), (x-20, 0), k); a.add(fill(B(x-21, y-14, 40, 26), T(c, k)), brush([(x-20, y+4), (x-4, y-3), (x+18, y+5)], 5, T('#4b7a86', k), taper=(1, 1))); a.add('</g>')
    # the front, with its drawers
    front = poly([(18, 540), (352, 540), (352, 706), (18, 706)]); solid(a, front, '#7d543f', '#2c2130', (0, 720), (0, 530), k, '#d99a62', (0, 536), (0, 590), max(f, m)*.7)
    for y in (556, 632):
        for x in (32, 192): solid(a, B(x, y, 146, 66), '#8f6148', '#3c2933', (x+160, y+70), (x+20, y), k); stroke(a, Q(x+3, y+2, x+143, y+2), 3, '#d09a6c', k, (1, 1)); a.add(brush([(x+50, y+30), (x+73, y+38), (x+97, y+30)], 7, T('#d8b06a', k), taper=(.8, .8)), brush([(x+54, y+29), (x+73, y+35)], 2.4, T('#fff0c0', max(f, m)*.8), taper=(.6, .2)))
    top = poly([(30, 498), (340, 498), (366, 526), (2, 526)]); solid(a, top, '#a5704c', '#4b3238', (0, 530), (0, 490), k); a.add(fill(poly([(2, 526), (366, 526), (364, 542), (4, 542)]), T('#5f3f38', k)))
    a.lit(front, '#f0a860', (140, 530), (170, 700), f, .75); a.lit(poly([(180, 540), (352, 540), (352, 700), (180, 700)]), '#f0903c', (274, 534), (274, 640), m, .7); a.shine((136, 512), 170, '#ffc070', .95*f, 20); a.shine((280, 514), 100, '#ff9c40', m, 19)
    stroke(a, Q(2, 527, 366, 527, 6), 3.6, '#e0ab78', max(k, f*.9, m*.9), (.8, .8))
    # reflections of the wood
    for _ in range(12): x = R(30, 320); stroke(a, [(x, R(503, 522)), (x+20, R(503, 522)), (x+R(30, 60), 512)], 2, '#c98f62', k, extra='opacity=".6"')

def photo(a, L):
    """Him and his drums, in a frame. It is a real person, so there is no face to see"""
    b, f = L['blue'], L['photo']; k = max(f, b*.3, .1); a.shade(poly([(70, 514), (226, 514), (246, 524), (96, 526)]), '#0c1022', (0, 526), (0, 508), .9, .3)
    a.shine((140, 420), 250, '#ffb35c', .8*f, 210); a.add('<g transform="rotate(-3.4 140 510)">'); X, Y, w, h = 66, 338, 150, 176
    solid(a, B(X, Y, w, h), '#d8b06a', '#6b4a34', (X+w+10, Y+h), (X+10, Y), k, '#fff0c0', (X-4, Y), (X+40, Y+30), f); a.add(fill(B(X+11, Y+11, w-22, h-22), T('#f3e8cf', k)))
    pic = B(X+17, Y+17, w-34, h-34); a.add(fill(pic, T('#7c2f34', k)))
    def stage():
        cx = X+w/2; a.shade(pic, T('#2b1524', k), (0, Y+10), (0, Y+110), .95); a.shine((cx, Y+66), 78, '#ffc56c', .22+.78*f, 84)
        a.lit(poly([(cx-12, Y+10), (cx+10, Y+10), (cx+54, Y+150), (cx-52, Y+150)]), '#ffe4a8', (cx, Y+8), (cx, Y+140), f, .8)
        for i in range(7): stroke(a, Q(X+20+i*18, Y+14, X+18+i*19, Y+108), 4, '#4b1c28', k, (1, 1), 'opacity=".7"')
        a.add(fill(poly([(X+10, Y+128), (X+w-10, Y+124), (X+w-10, Y+h), (X+10, Y+h)]), T('#6b3b2c', k)))
        # him: dark hair, a pale shirt, both arms up over the drums
        body = curve([(cx-20, Y+118), (cx-25, Y+88), (cx-17, Y+72), (cx, Y+67), (cx+17, Y+72), (cx+25, Y+88), (cx+20, Y+118)]); solid(a, body, '#e3d3b4', '#7d5a58', (cx+28, 0), (cx-14, 0), k)
        a.add(fill(curve([(cx-9, Y+66), (cx-10, Y+50), (cx, Y+42), (cx+10, Y+50), (cx+9, Y+64), (cx, Y+71)]), T('#e0ae88', k)), fill(curve([(cx-11, Y+66), (cx-12, Y+50), (cx-6, Y+41), (cx+5, Y+40), (cx+11, Y+48), (cx+11, Y+66), (cx+8, Y+54), (cx+2, Y+47), (cx-6, Y+50), (cx-9, Y+58)]), T('#6b4630', k)))
        for s, hand, tip in ((-1, (cx-39, Y+80), (cx-52, Y+58)), (1, (cx+38, Y+72), (cx+52, Y+94))): a.add(brush([(cx+s*19, Y+79), (cx+s*33, Y+94), hand], 11, T('#d9c6a4', k), taper=(1, .7)), fill(E(*hand, 4.6), T('#e0ae88', k)), brush([hand, ((hand[0]+tip[0])/2, (hand[1]+tip[1])/2), tip], 2.8, T('#fff0d0', k), taper=(1, .7)))
        for x, y, r in ((cx-50, Y+78, -10), (cx+49, Y+66, 12)): a.add(brush([(x, y), (x, y+30), (x-2, y+62)], 2, T('#c9b48c', k), taper=(1, 1)), f'<g transform="rotate({r} {x} {y})">'); solid(a, E(x, y, 19, 4.6), '#e9bd5c', '#8d5f2c', (x+20, 0), (x-8, 0), k); a.add(brush([(x-14, y-1.6), (x, y-3), (x+12, y-1.8)], 1.6, T('#fff6cf', k)), '</g>')
        for x, y, rx, ry in ((cx-26, Y+104, 15, 12), (cx+25, Y+103, 15, 12)): solid(a, curve([(x-rx, y-ry*.6), (x+rx, y-ry*.6), (x+rx*.94, y+ry), (x, y+ry*1.3), (x-rx*.94, y+ry)]), '#b5403a', '#571f2c', (x+rx, 0), (x-rx*.5, 0), k); a.add(fill(E(x, y-ry*.6, rx, 4), T('#f6ecd8', k)))
        solid(a, E(cx, Y+128, 28, 27, 16), '#b5403a', '#571f2c', (cx+30, 0), (cx-12, 0), k); solid(a, E(cx, Y+128, 23, 22, 16), '#f6ecd8', '#b99a86', (cx+26, Y+146), (cx-12, Y+112), k); a.add(brush([(cx-20, Y+149), (cx-26, Y+157)], 3, T('#c9b48c', k), taper=(1, 1)), brush([(cx+20, Y+149), (cx+26, Y+157)], 3, T('#c9b48c', k), taper=(1, 1)))
    a.inside('stage', pic, stage); a.shade(poly([(X+17, Y+17), (X+66, Y+17), (X+17, Y+96)]), '#ffffff', (X+17, Y+17), (X+50, Y+60), .1+.16*f); a.add('</g>')

def pills(a, L):
    b, m, f = L['blue'], L['pills'], L['photo']; k = max(m, b*.3, .08); a.shade(poly([(250, 512), (318, 512), (344, 522), (262, 525)]), '#0c1022', (0, 526), (0, 506), .85, .2)
    # vitamins and an orange: she had come to get the winter out of her body
    solid(a, curve([(312, 512), (310, 462), (316, 455), (342, 455), (348, 462), (346, 512)]), '#4f7f6c', '#1f3a40', (350, 0), (316, 0), max(m*.8, b*.4)); a.add(fill(B(313, 442, 32, 15), T('#e6dcc4', max(m*.8, b*.4))), fill(B(312, 472, 34, 22), T('#e6dcc4', max(m*.8, b*.4))), fill(E(329, 483, 7), T('#e0903c', max(m*.8, b*.4))))
    g = curve([(246, 512), (243, 432), (248, 420), (300, 420), (305, 432), (302, 512), (274, 515)]); a.shine((274, 456), 190, '#ff9c3c', .85*m, 170); solid(a, g, '#d9792c', '#6d2f22', (310, 0), (248, 0), k); a.lit(g, '#ffd27a', (268, 512), (276, 424), m, 1); a.lit(g, '#fff3c0', (243, 0), (262, 0), m, .7)
    for x, y, c in ((258, 503, '#f6ecd4'), (271, 506, '#e7604c'), (284, 502, '#f6ecd4'), (293, 506, '#f6ecd4'), (264, 494, '#e7604c'), (278, 495, '#f6ecd4'), (290, 494, '#e7604c')): a.add(fill(E(x, y, 7, 4.4), T(c, k)))
    a.add(brush([(252, 434), (251, 460), (253, 504)], 4, T('#ffe9b8', k), 'opacity=".8"', (.4, .3)))
    lb = poly([(245, 446), (303, 446), (302, 488), (246, 488)]); a.add(fill(lb, T('#f6ecd4', k))); a.shade(lb, T('#b59c84', k), (306, 0), (264, 0), .8); text(a, 262, 462, 'Rx', 14, T('#8c3436', k), 'font-weight="700"'); [a.add(brush(Q(x, y, z, y, 3, .5), 2, T('#4a3a40', k), taper=(1, 1))) for x, z, y in ((274, 296, 457), (252, 296, 468), (252, 284, 475), (252, 292, 482))]
    cap = poly([(246, 398), (302, 398), (304, 422), (244, 422)]); solid(a, cap, '#f6f0e2', '#a89a98', (308, 0), (256, 0), k); [stroke(a, Q(x, 402, x, 419, 2, 0), 2.2, '#b5a8a4', k, (1, 1)) for x in range(252, 302, 7)]
    a.add(fill(E(274, 398, 28, 5), T('#fffaf0', k)))
    for x, y, c in ((232, 517, '#f6ecd4'), (244, 521, '#e7604c'), (221, 520, '#e7604c'), (312, 519, '#f6ecd4')): a.add(fill(E(x, y, 7.4, 4.6), T(c, k)), brush([(x-4, y-1.8), (x+3, y-2.8)], 1.8, T('#fffdf4', k)))

def night_table(a, L):
    b, p = L['blue'], L['phone']; k = max(b*.5, p*.9); solid(a, B(1078, 540, 246, 170), '#7d543f', '#2c2130', (0, 700), (0, 530), k); solid(a, B(1094, 556, 214, 58), '#8f6148', '#3c2933', (1320, 0), (1130, 0), k, '#e0a066', (0, 552), (0, 600), p); a.add(brush([(1176, 582), (1201, 590), (1226, 582)], 7, T('#d8b06a', k), taper=(.8, .8)))
    solid(a, poly([(1082, 510), (1318, 510), (1334, 532), (1068, 532)]), '#a5704c', '#4b3238', (0, 534), (0, 502), k); a.add(fill(poly([(1068, 532), (1334, 532), (1332, 545), (1070, 545)]), T('#5f3f38', k))); a.shine((1190, 520), 170, '#ffd38a', p, 20); stroke(a, Q(1068, 533, 1334, 533, 5), 3.6, '#e9b884', max(k, p), (.8, .8))
    # the lamp, that she can reach from the bed
    lx = 1122; a.shine((lx, 400), 210, '#ffd99a', p, 190); solid(a, curve([(lx-27, 518), (lx-31, 486), (lx-15, 458), (lx-9, 436), (lx+9, 436), (lx+15, 458), (lx+31, 486), (lx+27, 518), (lx, 523)]), '#7fb0b8', '#2f5468', (lx+40, 0), (lx-10, 0), k, '#eefaf4', (0, 432), (0, 486), p); [stroke(a, [(lx-28+i*2, 478+i*9), (lx, 484+i*9), (lx+28-i*2, 478+i*9)], 3, '#d5ebe6', k) for i in range(3)]
    sh = poly([(lx-54, 432), (lx-32, 340), (lx+32, 340), (lx+54, 432)]); solid(a, sh, '#e6c894' if p else '#b9c6cc', '#6b5a5c', (lx+60, 0), (lx-20, 0), k); a.lit(sh, '#fff6d6', (lx, 412), (lx, 336), p, 1); a.lit(sh, '#ffe0a0', (lx-54, 0), (lx+54, 0), p, .8)
    [stroke(a, Q(lx-28+i*14, 344, lx-47+i*23.5, 428), 2.4, '#fffaf0' if p else '#8fa3b4', k, (1, 1), 'opacity=".55"') for i in range(5)]; stroke(a, Q(lx-55, 432, lx+55, 432), 6, '#c9824c' if p else '#7d8a98', k, (1, 1)); stroke(a, Q(lx-32, 340, lx+32, 340), 4.4, '#c9824c' if p else '#7d8a98', k, (1, 1)); stroke(a, [(lx+20, 436), (lx+21, 454), (lx+20, 470)], 1.8, '#f6e2b0', k, (1, 1)); a.add(fill(E(lx+20, 473, 3.4), T('#f6e2b0', k)))
    # the phone: black, heavy, and quiet
    x, y = 1240, 526; c, d = '#3a3f52', '#12131f'; kk = max(p, b*.45); a.shade(E(x+16, y-1, 76, 9), '#0a0f22', (0, y-10), (0, y+6), .95, .4)
    body = curve([(x-62, y-3), (x-60, y-18), (x-42, y-46), (x-28, y-60), (x+28, y-60), (x+42, y-46), (x+60, y-18), (x+62, y-3), (x, y+3)]); a.add(fill(body, T(c, kk, .5))); a.shade(body, d, (x+70, y), (x-30, y-40), .95); a.lit(body, '#f3c98a', (x-66, y-30), (x-22, y-24), p)
    for s in (-1, 1): solid(a, curve([(x+s*18, y-58), (x+s*20, y-74), (x+s*29, y-75), (x+s*32, y-58)]), c, d, (x+40, 0), (x-30, 0), kk)
    a.add(fill(E(x, y-27, 27, 23, 16), T('#8b8fa0', kk, .42))); solid(a, E(x, y-28, 24, 20.5, 16), '#e9dfc9', '#8a7f86', (x+28, y), (x-14, y-40), kk)
    for i in range(10): t = -2.2+i*.5; a.add(fill(E(x+16.5*math.cos(t), y-28+14*math.sin(t), 3.7, 3.2, 8), T('#262838', kk, .5)))
    a.add(fill(E(x, y-28, 8, 6.8), T('#c9566a' if p else '#a9b4c4', kk)))
    hs = curve([(x-84, y-60), (x-80, y-82), (x-62, y-88), (x-46, y-84), (x-28, y-92), (x, y-96), (x+28, y-92), (x+46, y-84), (x+62, y-88), (x+80, y-82), (x+84, y-60), (x+66, y-53), (x+48, y-58), (x+36, y-74), (x, y-80), (x-36, y-74), (x-48, y-58), (x-66, y-53)]); a.add(fill(hs, T(c, kk, .5))); a.shade(hs, d, (0, y-48), (0, y-92), .95); a.add(brush([(x-76, y-80), (x-44, y-82), (x, y-93), (x+44, y-82), (x+74, y-81)], 4, mix(T('#8fb3cc', b*.6), '#ffe6b0', p), taper=(.2, .2)))
    path = curve_points((x-62, y-10), (x-84, y-6), (x-92, y+20), (x-78, y+72))+curve_points((x-78, y+72), (x-68, y+104), (x-108, y+116), (x-112, y+84))[1:]
    coil = [(path[i//6][0]+(path[i//6+1][0]-path[i//6][0])*(i%6)/6+5.4*math.cos(i*1.05), path[i//6][1]+(path[i//6+1][1]-path[i//6][1])*(i%6)/6+4.6*math.sin(i*1.05)) for i in range(6*(len(path)-1))]
    a.add(brush([(u+4, v+5) for u, v in coil], 3.4, T('#1d1420', kk), 'opacity=".5"', (1, 1)), brush(coil, 3.2, T('#2a2d40', kk, .55), taper=(1, 1)), *[brush([(u-2, v-2), (u+1, v-3), (u+3, v-2)], 1.3, T('#9fb3c8', kk)) for u, v in coil[4::6]])

def guitar_and_coat(a, L):
    """Her guitar against the wall, and by the door side her coat and her beret on their hooks"""
    b, p = L['blue'], L['phone']; n = L['sign']; k = max(b*.8, p*.55, n*.85); P = place(1016, 560, 1.26, 5); q = lambda l: [P(*z) for z in l]
    a.shade(curve(q([(58, 90), (62, 30), (40, 0), (54, -30), (30, -60), (26, -210), (0, -210), (0, 90)])), '#0c1c40', P(80, 0), P(10, 0), .2, .75)
    body = curve(q([(0, -58), (-24, -62), (-40, -42), (-36, -14), (-30, 0), (-46, 24), (-54, 56), (-40, 90), (0, 102), (40, 90), (54, 56), (46, 24), (30, 0), (36, -14), (40, -42), (24, -62)]))
    solid(a, body, '#c98544', '#5b2f28', P(66, 60), P(-14, -20), k, '#ffd592', P(64, 20), P(26, 20), p); a.lit(body, '#ffe0a8', P(-30, -80), P(10, -10), b, .55); a.lit(body, '#ff8f9c', P(-58, 20), P(6, 26), n, .85)
    a.add(brush(q([(-24, -58), (-38, -40), (-34, -12), (-28, 2), (-44, 26), (-51, 56), (-38, 86), (0, 98)]), 3.6, T('#f3dcae', k), taper=(.5, .5))); a.add(fill(E(*P(0, 2), 21, 20), T('#8c5a34', k)), fill(E(*P(0, 2), 17, 16), T('#1d1420', k)))
    a.add(fill(curve(q([(18, 6), (32, 10), (36, 34), (26, 48), (14, 30)])), T('#4b2a26', k))); a.add(fill(poly(q([(-20, 52), (20, 52), (20, 60), (-20, 60)])), T('#3a2024', k)))
    neck = poly(q([(-7, -198), (7, -198), (9, -14), (-9, -14)])); solid(a, neck, '#5b3a30', '#24141c', P(12, 0), P(-6, 0), k); [a.add(brush(q([(-8, y), (0, y-.6), (8, y)]), 1.8, T('#d5c4a0', k), taper=(1, 1))) for y in (-184, -168, -152, -137, -123, -110, -98, -86, -75, -65, -56, -47, -39)]
    solid(a, poly(q([(-9, -198), (-12, -240), (-8, -248), (8, -248), (12, -240), (9, -198)])), '#6d4534', '#2a1720', P(14, 0), P(-8, 0), k); [a.add(fill(E(*P(s*15, y), 4, 3.4), T('#dfe6e4', k))) for s in (-1, 1) for y in (-236, -223, -210)]
    [stroke(a, q([(v, -206), (v*1.1, -60), (v*1.5, 54)]), 1.3+.5*n, '#ffd9d6' if n else '#f6ead0', k, (1, 1)) for v in (-5, -3, -1, 1, 3, 5)]
    if n: a.add(brush(q([(-9, -196), (-9.6, -100), (-10, -20)]), 3, '#ff9aa6', taper=(.6, .6)))
    # the coat and the beret
    k = max(b*.7, p*.5); solid(a, poly([(1322, 330), (1398, 332), (1398, 346), (1322, 344)]), '#a5704c', '#4b3238', (0, 348), (0, 328), k)
    coat = curve([(1352, 352), (1376, 354), (1394, 374), (1398, 420), (1400, 530), (1360, 536), (1326, 528), (1330, 440), (1332, 380)]); solid(a, coat, '#4b4a68', '#171830', (1410, 0), (1336, 0), k, '#ffcf8c', (1322, 0), (1342, 0), p*.8); [stroke(a, z, 5, '#23233f', k) for z in ([(1360, 362), (1358, 440), (1352, 528)], [(1378, 370), (1384, 450), (1380, 530)])]; stroke(a, [(1364, 340), (1364, 350), (1364, 358)], 5, '#d8b06a', k, (1, 1))
    a.add('<g transform="rotate(-14 1348 322)">'); beret(a, lambda u, v: (1352+u*.92, 330+v*.92), .92, T('#a53a3e', k), T('#4b1a2c', k)); a.add('</g>')

def joni(a, L):
    """On the far side of the bed, with her back to us, looking at the rain"""
    b, p, w = L['blue'], L['phone'], L['window']; n, m = L['sign'], L['maps']; k = max(b*.85, p*.55, w*.4, n*.35, m*.5); S, SD = '#5a6c98', '#1c2548'
    # the hip, on the bed, and the arm she leans on
    hip = curve([(766, 686), (756, 648), (774, 612), (812, 596), (850, 594), (890, 598), (928, 616), (944, 650), (934, 686), (850, 698)]); solid(a, hip, '#4d6a90', '#17223f', (0, 704), (0, 600), k, '#a9d3ea', (0, 590), (0, 650), b*.6)
    [stroke(a, q, 4, '#22345a', k) for q in ([(850, 640), (851, 668), (849, 692)], [(784, 646), (808, 654), (830, 652)], [(872, 652), (896, 654), (920, 644)])]
    arm = curve([(784, 474), (760, 484), (746, 512), (734, 556), (722, 604), (708, 650), (712, 664), (736, 666), (748, 646), (764, 606), (782, 566), (800, 528)]); solid(a, arm, S, SD, (816, 0), (738, 0), k); a.lit(arm, '#ffcf86', (714, 560), (756, 572), w); a.lit(arm, '#a9dcf4', (736, 470), (764, 560), b, .7)
    cuff = curve([(706, 646), (738, 652), (736, 666), (704, 662)]); a.add(fill(cuff, T('#8fa3cc', k)))
    hand = curve([(706, 660), (732, 664), (737, 675), (725, 686), (706, 690), (680, 691), (678, 685), (694, 675)]); solid(a, hand, '#e0ab84', '#8a5650', (744, 0), (700, 0), k); [stroke(a, [(702+i*7, 678+i), (694+i*7, 684), (688+i*8, 689)], 1.8, '#8f5a50', k) for i in range(4)]
    far = curve([(906, 474), (932, 484), (946, 514), (958, 560), (962, 596), (950, 616), (930, 606), (914, 566), (900, 526)]); solid(a, far, S, SD, (896, 0), (956, 0), k); a.lit(far, '#ffd592', (966, 560), (926, 560), p)
    hairshade = curve([(800, 470), (906, 470), (914, 540), (900, 588), (850, 612), (806, 590), (792, 540)])
    back = curve([(782, 474), (806, 462), (832, 452), (858, 452), (884, 462), (908, 474), (922, 500), (920, 548), (908, 588), (914, 616), (898, 632), (848, 638), (796, 632), (782, 616), (790, 586), (776, 546), (770, 502)]); solid(a, back, S, SD, (0, 760), (0, 500), k); a.shade(hairshade, SD, (0, 470), (0, 620), .8, .1); a.shade(back, SD, (850, 0), (930, 0), .5*(1-p)); a.lit(back, '#a9dcf4', (0, 446), (0, 540), b, .8); a.lit(back, '#ffcf86', (766, 540), (806, 546), w, .9); a.lit(back, '#ffd592', (930, 540), (880, 546), p)
    for q, z in (([(784, 560), (800, 580), (796, 606)], 4.4), ([(912, 556), (898, 582), (904, 606)], 4.4), ([(826, 604), (850, 610), (878, 603)], 4)): stroke(a, q, z, '#33427a', k)
    hem = curve([(784, 612), (848, 624), (912, 612), (912, 628), (848, 640), (786, 630)]); a.add(fill(hem, T('#46568a', k))); stroke(a, [(786, 613), (848, 624), (910, 613)], 2.6, '#a9b9dc', k)
    # the hair: long and fair, falling to one side because her head is tilted towards the window
    hair = curve([(822, 346), (848, 344), (872, 356), (886, 382), (888, 414), (893, 448), (904, 480), (906, 512), (898, 538), (893, 560), (882, 570), (872, 572), (862, 584), (849, 585), (838, 592), (824, 584), (813, 572), (803, 564), (795, 548), (795, 526), (788, 500), (790, 466), (796, 436), (788, 404), (792, 372), (804, 354)])
    solid(a, hair, '#dcb872', '#8a6244', (924, 0), (820, 0), k, '#fbe9bc', (0, 336), (0, 420), max(b*.9, p*.4)); a.shade(hair, T('#6d4a3a', k), (0, 610), (0, 500), .6); a.lit(hair, '#ffe2a8', (782, 430), (824, 440), w); a.lit(hair, '#fff0c4', (906, 470), (862, 474), p)
    # locks, in waves that start at the parting
    for x0, y0, x1, y1, x2, y2, x3, y3, z, c in ((836, 350, 806, 392, 812, 460, 804, 548, 9, '#b98f54'), (838, 350, 822, 400, 832, 480, 822, 574, 8, '#c9a05e'), (840, 350, 842, 410, 850, 490, 842, 588, 10, '#b0854c'), (842, 350, 860, 400, 866, 480, 868, 560, 8, '#c39a5a'), (844, 352, 876, 396, 878, 460, 890, 550, 9, '#a97e4a'), (834, 352, 798, 384, 802, 440, 796, 500, 5, '#f3dda4'), (838, 356, 830, 420, 840, 500, 832, 580, 4, '#f3dda4'), (842, 354, 852, 420, 858, 500, 856, 576, 4, '#f3dda4'), (846, 354, 872, 410, 872, 480, 882, 562, 3.6, '#f0d596'), (846, 354, 880, 392, 884, 450, 900, 510, 4, '#e6c480')):
        stroke(a, curve_points((x0, y0), (x1, y1), (x2, y2), (x3, y3)), z, c, k, (.15, .1), 'opacity=".85"')
    a.lit(hair, '#ff8f9c', (782, 430), (830, 440), n, .8); a.lit(back, '#d9566f', (766, 540), (816, 546), n, .8); a.lit(arm, '#ff8f9c', (714, 560), (756, 572), n, .7)
    a.lit(arm, '#ffcf86', (720, 690), (752, 560), m); a.lit(back, '#e0a868', (840, 650), (850, 520), m, .6)
    if w: a.add(brush([(789, 380), (789, 410), (794, 440), (789, 480), (793, 510)], 3.6, '#fff0c8'))
    if p: a.add(brush([(889, 400), (891, 446), (904, 484), (905, 520)], 3.6, '#fff3cf'))

def bed(a, L):
    b, p, w, v = L['blue'], L['phone'], L['window'], L['river']; C, D = '#3f86c9', '#163a70'
    # the head of the bed
    kb = max(b*.7, p*.55); hb = poly([(1322, 500), (1424, 540), (1432, 868), (1328, 690)]); solid(a, hb, '#8f6148', '#3a2632', (0, 860), (0, 560), kb); pad = poly([(1335, 524), (1410, 554), (1414, 800), (1339, 690)]); solid(a, pad, '#5f93bd', '#234a78', (1425, 760), (1335, 560), kb, '#ffd9a0', (1326, 540), (1376, 560), p)
    for t in (.33, .66): stroke(a, [(1335+75*t, 524+30*t), (1337+75*t, 640+30*t), (1339+75*t, 700+90*t)], 4, '#234a78', kb, (.8, .8))
    for t in (.17, .5, .83):
        for h in (.25, .6): x, y = 1336+75*t, 524+30*t+h*(170+60*t); a.add(fill(E(x, y, 3.6, 4.4), T('#c9e0ea', kb)))
    stroke(a, [(1320, 500), (1372, 520), (1426, 541)], 9, '#d09a6c', max(b*.8, p*.7), (1, 1)); stroke(a, [(1427, 541), (1430, 700), (1434, 868)], 9, '#7d543f', kb, (1, 1))
    top = curve([(520, 660), (700, 654), (900, 656), (1120, 652), (1330, 656), (1372, 700), (1398, 764), (1396, 786), (1150, 792), (880, 788), (640, 794), (440, 786), (446, 766), (478, 700)])
    solid(a, top, C, D, (420, 0), (900, 0), b, '#a9dbf4', (960, 640), (960, 800), b); a.shade(top, NIGHT, (0, 640), (0, 690), .35); a.lit(top, '#f6c67e', (1240, 640), (1020, 780), p, .75); a.lit(top, '#e9b26c', (560, 636), (690, 770), w, .85)
    # quilting: rows of small crossed stitches, closer together the further away they are
    for j, y in enumerate((676, 700, 730, 766)):
        x0 = 500-(y-660)*.5; x1 = 1336+(y-660)*.5; n = 17; stroke(a, [(x0+(x1-x0)*i/12, y+3*math.sin(i*2.1+j)) for i in range(13)], 3+j*.7, '#245a98', b, (1, 1), 'opacity=".9"'); stroke(a, [(x0+(x1-x0)*i/12, y-4+3*math.sin(i*2.1+j)) for i in range(13)], 1.8+j*.3, '#8cc4ea', b, (1, 1), 'opacity=".7"')
    for i in range(18):
        u = i/17; stroke(a, [(516+u*812, 662), (490+u*862, 712), (452+u*940, 784)], 3, '#245a98', b, (.3, 1), 'opacity=".75"')
    # where she sits, it sinks
    a.shade(E(846, 678, 150, 26), '#0f2450', (0, 664), (0, 704), .85, .1); [stroke(a, q, 4.4, '#1d4a86', b) for q in ([(716, 690), (680, 706), (636, 712)], [(760, 698), (736, 720), (700, 738)], [(930, 694), (972, 710), (1020, 712)], [(900, 700), (926, 724), (960, 742)])]
    # the pillows
    for pts, r in (([(1176, 664), (1180, 626), (1210, 612), (1290, 610), (1330, 626), (1334, 664), (1300, 682), (1206, 682)], 0), ([(1196, 726), (1194, 684), (1224, 662), (1318, 660), (1362, 682), (1368, 728), (1330, 748), (1226, 748)], 1)):
        d = curve(pts); a.shade(curve([(x-8, y+13) for x, y in pts]), '#0f2450', (0, pts[0][1]+30), (0, pts[0][1]-40), .8, .2); k = max(b*.9, p*.85); solid(a, d, '#dbe8ee', '#6a8cb4', (0, pts[0][1]+22), (0, pts[3][1]-6), k, '#fff3d6', (1290, pts[3][1]-10), (1240, pts[0][1]+6), p)
        x, y = pts[2]; [stroke(a, [(x+u, y+20), (x+u+14, y+34), (x+u+10, y+52)], 3.4, '#8fadcb', k) for u in (8, 60, 100)]; stroke(a, [(pts[1][0]+6, pts[1][1]+10), (pts[2][0]+4, pts[2][1]+8), ((pts[2][0]+pts[3][0])/2, pts[3][1]+4)], 4, '#ffffff', k)
    # the side that falls towards us, in folds
    n = 21; xs = [440+i*(958/(n-1)) for i in range(n)]; low = [(x+(x-900)*.012, 890+(12 if i % 2 else -3)+R(-3, 3)) for i, x in enumerate(xs)]
    fall = curve([(440, 780), (640, 789), (880, 784), (1150, 788), (1398, 780), (1402, 830)]+low[::-1]+[(430, 836)]); solid(a, fall, '#3477ba', '#10305f', (0, 910), (0, 770), b, '#7fbfe8', (900, 770), (900, 860), b*.7)
    a.shade(fall, NIGHT, (420, 0), (620, 0), .5); a.shade(fall, NIGHT, (1410, 0), (1200, 0), .5); a.lit(fall, '#e0aa68', (1240, 780), (1200, 860), p, .35); a.lit(fall, '#6fe0e4', (0, 908), (0, 800), v, .95)
    if v:
        g = random.Random(6).uniform
        for i in range(44): x, y = 450+i*21.6, g(826, 874); a.add(brush([(x, y), (x+g(12, 20), y-g(5, 10)), (x+g(26, 38), y+g(-3, 3)), (x+g(44, 58), y-g(4, 9))], g(2, 4), '#d6fff8', f'opacity="{.25+.6*(y-826)/48:.2f}"', (.1, .1)))
    for i in range(1, n-1): x, y = xs[i], low[i][1]; dk = i % 2 == 0; stroke(a, [(x+(900-x)*.01, 796), (x, 840), (x+R(-3, 3), y-6)], 11 if dk else 7, '#163f78' if dk else '#6fb2e2', b, (.1, .8), 'opacity=".8"')
    stroke(a, [(440, 783)]+[(440+i*106.4, 788+2.6*math.sin(i*1.9)) for i in range(1, 9)]+[(1398, 783)], 7, '#a9d8f3', b, (.8, .8))
    for i in range(n*3): x = 436+i*15.6; y = 893+(6*math.sin(i*2.09+1)); stroke(a, [(x, y-6), (x+R(-2, 2), y+4), (x+R(-3, 3), y+15)], 3.6, '#c9fbf6' if v else '#8fc8ee', max(b, v), (1, .4))

def keys(a, x, y, kk, b, u=0):
    """The car keys. The road is hers as long as she has them"""
    hole = T('#1d3f74', b); a.shade(E(x+10, y+14, 66, 14), '#0c1c44', (0, y), (0, y+30), .8, .1); a.add(brush([(x+19*math.cos(t/9*6.283), y+11*math.sin(t/9*6.283)) for t in range(10)], 4.6, T('#cfd8dc', kk), taper=(1, 1)))
    for q, c in (([(x+16, y+4), (x+44, y+15), (x+70, y+24)], '#e0b765'), ([(x+8, y+10), (x+22, y+26), (x+36, y+40)], '#cfd8dc')):
        dx, dy = q[2][0]-q[0][0], q[2][1]-q[0][1]; l = math.hypot(dx, dy); ux, uy = dx/l, dy/l; a.add(fill(E(q[0][0]+ux*8, q[0][1]+uy*8, 13, 9.4), T(c, kk)), fill(E(q[0][0]+ux*3, q[0][1]+uy*3, 3.6, 2.6), hole), brush(q, 6.4, T(c, kk), taper=(1, .8)), *[brush([(q[2][0]-ux*t, q[2][1]-uy*t), (q[2][0]-ux*t-uy*6, q[2][1]-uy*t+ux*6)], 4, T(c, kk), taper=(1, .8)) for t in (3, 11, 18)]); stroke(a, [(q[0][0]+ux*4, q[0][1]-5), (q[1][0], q[1][1]-2), (q[2][0], q[2][1]-2)], 1.8, '#fff6dc', kk)
    tag = poly([(x-20, y-2), (x-62, y-22), (x-84, y-12), (x-82, y+6), (x-40, y+20)]); solid(a, tag, '#a5342e', '#4b1a2a', (0, y+22), (0, y-20), kk, '#f3b08c', (0, y-24), (0, y), max(b*.6, u)); a.add(fill(E(x-30, y+4, 3.4, 2.6), hole)); stroke(a, [(x-76, y-8), (x-62, y-15), (x-46, y-8)], 2.2, '#f6dcc4', kk)
    if u: a.add(*[brush([(X-d*l, Y-(1-d)*l), (X, Y), (X+d*l, Y+(1-d)*l)], 2.6, '#fffbe6') for X, Y, l in ((x+30, y+4, 13), (x-60, y-16, 10), (x+30, y+34, 9)) for d in (0, 1)])

def maps_and_keys(a, L):
    b, p, m, u = L['blue'], L['phone'], L['maps'], L['keys']; k = max(b*.75, p*.45, m)
    a.shine((756, 764), 380, '#f3c07a', .85*m, 104); a.shine((1052, 746), 240, '#f6c27c', .95*u, 78)
    # the road maps, that nobody can fold again
    a.shade(poly([(610, 710), (916, 706), (972, 788), (600, 788)]), '#0c1c44', (0, 800), (0, 700), .75, .2); a.shade(poly([(590, 790), (768, 792), (764, 852), (596, 846)]), '#0c1c44', (0, 860), (0, 790), .7, .5)
    for i, (q, c) in enumerate([([(604, 704), (676, 694), (668, 776), (574, 786)], '#e9e2cc'), ([(676, 694), (752, 706), (756, 790), (668, 776)], '#d3cfc0'), ([(752, 706), (832, 692), (850, 778), (756, 790)], '#efe8d2'), ([(832, 692), (904, 702), (946, 790), (850, 778)], '#d0ccbe')]):
        d = poly(q); solid(a, d, c, '#8f9aa8', (q[1][0], 0), (q[0][0], 0), k); X = lambda u, v, q=q: ((1-v)*((1-u)*q[0][0]+u*q[1][0])+v*((1-u)*q[3][0]+u*q[2][0]), (1-v)*((1-u)*q[0][1]+u*q[1][1])+v*((1-u)*q[3][1]+u*q[2][1]))
        for t in range(5): u0, v0 = R(0, .3), R(.1, .9); stroke(a, [X(u0, v0), X((u0+1)/2, min(max(v0+R(-.25, .25), .04), .96)), X(R(.7, 1), min(max(v0+R(-.3, .3), .04), .96))], R(1.6, 3), random.choice(['#a5453c', '#4b7f9c', '#7f9a68', '#b98a4c']), k, (.7, .7))
        [a.add(fill(E(*X(R(.1, .9), R(.1, .7)), 2.4, 2), T('#4a3a44', k))) for _ in range(6)]
    # what hangs over the edge
    for q, c in (([(574, 786), (668, 776), (666, 826), (584, 834)], '#cfcaba'), ([(668, 776), (756, 790), (752, 842), (666, 826)], '#b7b6b0')): d = poly(q); solid(a, d, c, '#77869c', (0, 840), (0, 780), k); [stroke(a, [(q[0][0]+8, y), (q[0][0]+44, y+R(-6, 6)), (q[1][0]-6, y+R(-4, 4))], 2.2, random.choice(['#a5453c', '#4b7f9c', '#7f9a68']), k, (.8, .8)) for y in (796, 808, 818)]
    # her route, in red, right across the four sheets
    r = [(592, 758), (640, 744), (690, 742), (730, 762), (776, 754), (822, 730), (866, 738), (912, 764)]; stroke(a, r, 5+2*m, '#e0362c' if m else '#c23a34', k, (.9, .9)); [a.add(fill(E(x, y, 5+2*m, 4+2*m), T('#c23a34', k))) for x, y in (r[0], r[4], r[-1])]
    if not L['hers']: keys(a, 1070, 742, max(b*.7, p*.55, u), b, u)

def rug(a, L):
    b, v = L['blue'], L['river']; cx, cy = 800, 912
    for i, c in enumerate(['#2a5288', '#7fa3bd', '#38689c', '#b9c9cc', '#2a5288', '#5f8fb4', '#1f4272']):
        rx, ry = 470-i*62, 46-i*6.2; d = curve([(cx+rx*math.cos(t*math.pi/12)+R(-3, 3), cy+ry*math.sin(t*math.pi/12)+R(-1, 1)) for t in range(24)]); a.add(fill(d, T(c, b, .4)))
        for t in range(int(rx/7)): an = t/int(rx/7)*2*math.pi; x, y = cx+(rx-15)*math.cos(an), cy+(ry-3)*math.sin(an); stroke(a, [(x-7, y-1.6), (x, y+1.6), (x+7, y)], 2, '#152f58' if i % 2 else '#8fb9d4', b, extra='opacity=".55"')
    d = E(cx, cy, 474, 48, 20); a.shade(d, NIGHT, (0, 970), (0, 890), .5-.5*v); a.shade(E(cx+100, 898, 470, 20), '#0a1024', (0, 880), (0, 920), .9, .2)

def river(a, L):
    """What was only underground: the floor and the rug become clear, and there is water running under them"""
    if not L['river']: return
    g = random.Random(5); u = g.uniform
    a.shine((800, 900), 800, '#3fc0d2', .8, 170)
    bed = curve([(438, 688), (446, 760), (452, 850), (700, 872), (1100, 874), (1392, 862), (1440, 846), (1470, 872), (1480, 969), (900, 975), (180, 975), (226, 926), (262, 880), (268, 836), (306, 796), (356, 758), (398, 716)])
    a.add(fill(bed, '#1d7f9c', 'opacity=".72"')); a.shade(bed, '#9ff3ea', (0, 975), (0, 868), .55); a.shade(bed, '#0f4b74', (200, 0), (520, 0), .7); a.shade(bed, '#0f4b74', (1500, 0), (1250, 0), .6)
    way = [(424, 692), (404, 742), (352, 800), (330, 858), (420, 912), (620, 928), (840, 918), (1060, 930), (1280, 914), (1480, 926)]; reach = [8, 26, 44, 54, 40, 34, 34, 34, 38, 44]
    def at(t, o):
        i = min(int(t), len(way)-2); f = t-i; (x0, y0), (x1, y1) = way[i], way[i+1]; w = reach[i]+(reach[i+1]-reach[i])*f; across = min(1, abs(y1-y0)/60)
        return x0+(x1-x0)*f+o*w*across, y0+(y1-y0)*f+o*w*(1-.7*across)+3*math.sin(t*5+o*9)
    def ripples():
        for _ in range(130):
            t, o, l = u(0, 8.4), u(-1, 1), u(.25, .75); a.add(brush([at(t+l*i/4, o) for i in range(5)], u(1.8, 5.2), g.choice(['#e9fffa', '#86e2e2', '#d0fbf4', '#0f5f86', '#5fcfd8']), f'opacity="{u(.55, .95):.2f}"', (.05, .05)))
        for _ in range(46): x, y = u(250, 1450), u(880, 962); a.add(brush([(x-9, y), (x, y-2.6), (x+9, y)], u(2, 3.6), '#f4fffb', taper=(0, 0)))
    a.inside('river', bed, ripples); a.shade(bed, T('#284a78', 0, .38), (0, 700), (0, 850), 1)

def shoes(a, L):
    """She ran on the beach in the mornings. There is still sand on them"""
    b = L['blue']; k = max(b*.6, L['river']*.7)
    for x, y, r in ((1236, 926, -7), (1312, 938, 5)):
        a.add(f'<g transform="rotate({r} {x} {y})">'); a.shade(E(x+4, y+13, 48, 8), '#0a1024', (0, y+5), (0, y+20), .9, .2); solid(a, curve([(x-42, y+8), (x-43, y-14), (x-34, y-26), (x-14, y-22), (x+4, y-10), (x+28, y-5), (x+42, y+4), (x+40, y+11)]), '#d9d3c4', '#5f6c8a', (0, y+16), (0, y-24), k); a.add(brush([(x-42, y+10), (x, y+13), (x+42, y+10)], 6.4, T('#f3ecdc', k), taper=(1, 1)), fill(curve([(x-39, y-13), (x-31, y-22), (x-16, y-19), (x-22, y-10)]), T('#22304e', k))); [stroke(a, [(x-10+i*8, y-17+i*4), (x-13+i*8, y-10+i*3.6), (x-18+i*8, y-4+i*2)], 2.6, '#a5453c' if i < 3 else '#f3ecdc', k, (.8, .6)) for i in range(4)]; a.add('</g>')
    [a.add(fill(E(x, y, R(1, 2.2)), T('#e0c79c', k))) for x, y in [(R(1200, 1370), R(932, 956)) for _ in range(34)]]

def television(a, L):
    b, p, t = L['blue'], L['phone'], L['tv']; k = max(b*.5, .55*t)
    # its stand, and the shadow
    a.shade(poly([(1430, 800), (1609, 862), (1609, 900), (1440, 830)]), '#0a1024', (0, 800), (0, 890), .8, .1)
    for x, y0, y1 in ((1446, 716, 812), (1594, 730, 886)): stroke(a, [(x, y0), (x-3, (y0+y1)/2), (x-8, y1)], 12, '#5b3f3a', k, (1, .5))
    solid(a, poly([(1424, 706), (1609, 722), (1609, 744), (1424, 722)]), '#7d543f', '#2c2130', (0, 744), (0, 706), k)
    top = poly([(1438, 536), (1500, 514), (1609, 516), (1609, 532)]); solid(a, top, '#9c6c4e', '#4b3238', (1609, 0), (1440, 0), k); box = poly([(1436, 536), (1609, 530), (1609, 718), (1438, 706)]); solid(a, box, '#7d543f', '#2c2130', (1620, 740), (1440, 540), k, '#8fc0de', (1430, 0), (1460, 0), b*.6)
    fr = curve([(1452, 556), (1500, 549), (1556, 550), (1566, 560), (1569, 620), (1566, 684), (1556, 694), (1500, 692), (1454, 684), (1449, 620)]); a.add(fill(fr, T('#d0c5ae', k))); sc = curve([(1461, 566), (1505, 559), (1549, 561), (1557, 570), (1560, 620), (1556, 676), (1548, 684), (1505, 682), (1463, 675), (1458, 620)]); a.add(fill(sc, T('#243a50', b*.5, .5))); a.shade(sc, '#0a1024', (1570, 690), (1470, 570), .9); a.lit(sc, '#9fd0ec', (1456, 556), (1510, 620), b, .5); a.add(brush([(1470, 582), (1484, 572), (1506, 569)], 5, T('#c4dfee', b*.5), 'opacity=".7"'))
    for y in (572, 604): a.add(fill(E(1588, y, 11, 12), T('#d0c5ae', k)), brush([(1588, y), (1592, y-9)], 3, T('#3a2c34', k), taper=(1, 1)))
    [stroke(a, Q(1577, y, 1602, y+1, 2), 3.4, '#33242e', k, (1, 1)) for y in range(636, 696, 9)]
    # rabbit ears
    a.add(fill(curve([(1516, 522), (1526, 506), (1548, 506), (1558, 522)]), T('#33242e', k))); stroke(a, [(1532, 508), (1500, 448), (1474, 386)], 4, '#b9c9d2', b*.6, (1, .5)); stroke(a, [(1542, 508), (1566, 452), (1590, 398)], 4, '#b9c9d2', b*.6, (1, .5)); a.add(fill(E(1474, 385, 4), T('#d5e2e8', b*.6)), fill(E(1590, 397, 4), T('#d5e2e8', b*.6)))

def suitcase(a, L):
    b = L['blue']; k = b*.4; a.shade(poly([(1420, 944), (1609, 950), (1609, 969), (1400, 969)]), '#0a1024', (0, 940), (0, 969), .9, .4); d = curve([(1446, 852), (1456, 838), (1609, 832), (1640, 850), (1640, 969), (1452, 969), (1444, 940)]); solid(a, d, '#8a4a40', '#2b1a2c', (1620, 980), (1470, 840), k, '#8fb9d4', (1440, 830), (1490, 870), b*.6)
    stroke(a, [(1500, 838), (1510, 814), (1566, 810), (1578, 834)], 10, '#4b2c34', k, (1, 1)); [stroke(a, Q(x, 842, x+2, 966), 12, '#6b3836', k, (1, 1)) for x in (1482,)]; a.add(fill(B(1474, 880, 20, 16), T('#d8b06a', k)))
    a.add('<g transform="rotate(-8 1548 900)">'); solid(a, B(1514, 876, 70, 48), '#dcd2b8', '#8a8078', (1590, 0), (1520, 0), k); a.add(fill(B(1519, 881, 60, 25), T('#6fa0b4', k)), brush([(1520, 903), (1546, 893), (1578, 903)], 8, T('#c9a062', k), taper=(1, 1))); a.add('</g>')

def table(a, L):
    """Two chairs, two cups, and nobody sitting there yet"""
    b, f, g = L['blue'], L['photo'], L['table']; k = max(b*.45, g); a.shine((214, 770), 420, '#f0b060', .5*g, 230); W1, W2 = '#8f6148', '#2a1f30'
    # the chair on the far side
    solid(a, curve([(262, 700), (266, 634), (284, 616), (344, 612), (392, 620), (408, 642), (408, 706), (396, 716), (276, 712)]), '#4b7a9c', '#1b2f52', (420, 0), (280, 0), k*1.2, '#a9d3ea', (0, 606), (0, 660), b*.7); [stroke(a, [(300+i*32, 628), (298+i*33, 664), (300+i*32, 706)], 3.6, '#1f3c66', k, (.4, .4)) for i in range(3)]
    for x in (276, 402): stroke(a, [(x, 700), (x+(4 if x > 300 else -3), 790), (x+(10 if x > 300 else -8), 888)], 10, '#5b4040', k, (1, .6))
    # the foot of the table and the top
    a.shade(E(206, 946, 210, 20), '#0a1024', (0, 926), (0, 966), .95, .2); solid(a, curve([(182, 836), (228, 836), (222, 900), (236, 930), (290, 948), (290, 958), (122, 958), (122, 948), (174, 930), (188, 900)]), '#6b4a42', '#1d1828', (260, 0), (170, 0), k)
    solid(a, E(204, 818, 236, 56, 18), '#5b3d38', '#1d1828', (430, 0), (60, 0), k); t = E(204, 806, 236, 54, 18); solid(a, t, '#b07a50', '#4b3038', (400, 850), (200, 760), k, '#a9d3ea', (420, 750), (300, 810), b*.7); a.add(brush([(-10, 832), (90, 853), (206, 860), (320, 852), (430, 824)], 4, T('#e6b682', k), taper=(.3, .2)))
    for _ in range(26): x, y = R(10, 380), R(772, 842); u = ((x-204)/220)**2+((y-806)/48)**2; x0, y0, l = x, y, R(20, 60); (stroke(a, [(x0, y0), (x0+l/2, y0-2), (x0+l, y0)], 2, random.choice(['#d09a6a', '#7d5040']), k, extra='opacity=".6"') if u < .8 and ((x+l-204)/222)**2 < .8 else None)
    # the cups
    for x, y, s in ((128, 806, -1), (292, 798, 1)):
        a.shade(E(x+12, y+9, 58, 15), '#1d1420', (0, y-4), (0, y+22), .8, .1); solid(a, E(x, y+3, 52, 15), '#e3e0d8', '#6f7f9a', (x+56, 0), (x-20, 0), k*1.3); solid(a, curve([(x-31, y-34), (x+31, y-34), (x+27, y-8), (x+14, y+4), (x-14, y+4), (x-27, y-8)]), '#ece8de', '#6f7f9a', (x+36, 0), (x-20, 0), k*1.3, '#c4e4f4', (0, y-40), (0, y-12), b*.5); a.add(brush([(x+s*29, y-28), (x+s*46, y-28), (x+s*44, y-12), (x+s*25, y-7)], 6.4, T('#d5d3cc', k*1.3), taper=(1, 1)), fill(E(x, y-34, 31, 8.4), T('#c9c8c4', k*1.3)), fill(E(x, y-33, 26, 6.2), T('#2a1a20', k, .6)), brush([(x-16, y-35), (x-4, y-37.5), (x+8, y-37)], 1.8, T('#8fa9c4', k)))
    # an ashtray between the two
    solid(a, E(212, 826, 34, 10), '#6fa3a8', '#2a4a60', (246, 0), (190, 0), k); a.add(fill(E(212, 824, 25, 6), T('#1f3448', k)), brush([(216, 824), (236, 818), (254, 813)], 5, T('#f3ecdc', k), taper=(1, .9)))
    if g:
        a.lit(t, '#ffe0a8', (204, 745), (204, 880), g, .5)
        for x, y in ((120, 768), (284, 760)):
            for o, h in ((0, 0), (15, 12)): a.add(brush([(x+o, y-h), (x+o+9, y-22-h), (x+o-5, y-46-h), (x+o+6, y-76-h)], 7, '#fff3da', 'opacity=".42"', (.1, 0)))
    if L['his']: his_side(a)
    if L['hers']: her_side(a)
    # the nearest chair, cut by the edge of the picture
    solid(a, curve([(-20, 700), (18, 694), (52, 706), (66, 740), (70, 830), (60, 846), (-20, 852)]), '#4b7a9c', '#142444', (0, 860), (0, 690), k, '#a9d3ea', (0, 686), (0, 740), b*.6); stroke(a, [(58, 830), (66, 900), (72, 969)], 12, '#5b4040', k, (1, .8)); [stroke(a, [(4+i*24, 712), (8+i*25, 770), (10+i*24, 840)], 3.6, '#1b335a', k, (.4, .4)) for i in range(3)]

def his_side(a):
    """What he would have to give up: a scarf that somebody left, and a telephone number"""
    P1, P2 = '#e0677a', '#8c2c4c'; g = random.Random(8).uniform
    top = curve([(70, 836), (104, 826), (150, 830), (196, 842), (204, 856), (180, 864), (130, 866), (84, 856)]); hang = curve([(84, 850), (130, 860), (190, 858), (188, 884), (168, 912), (150, 946), (134, 920), (112, 896), (92, 880)])
    a.shade(curve([(96, 860), (200, 866), (190, 910), (160, 958), (120, 914)]), '#120c1c', (100, 0), (220, 0), .7, .3); a.add(fill(hang, P1)); a.shade(hang, P2, (0, 950), (0, 856), .85); a.shade(hang, '#ffc0bc', (88, 0), (130, 0), .7); a.add(fill(top, '#ee8290')); a.shade(top, P2, (0, 874), (0, 838), .7)
    for q in ([(118, 862), (126, 888), (146, 934)], [(150, 862), (152, 890), (152, 938)], [(178, 860), (170, 886), (156, 930)], [(92, 842), (124, 846), (160, 842)]): a.add(brush(q, 4.4, P2, 'opacity=".7"', (.6, .1)))
    for x, y in ((104, 836), (128, 840), (154, 838), (178, 850), (108, 872), (134, 878), (162, 874), (128, 902), (152, 906), (176, 876), (148, 928), (92, 850), (142, 856)): a.add(fill(E(x, y, 4.4, 3.8), '#fff0dc'))
    a.add('<g transform="rotate(-6 268 840)">'); a.shade(B(236, 828, 74, 32), '#120c1c', (0, 864), (0, 830), .7, .2); solid(a, B(232, 824, 72, 30), '#fbf3df', '#c9ae94', (310, 0), (240, 0), 1); text(a, 268, 845, '555-0142', 15, '#3b4a86', 'font-style="italic" font-weight="700"'); a.add(brush([(242, 849), (266, 847), (294, 849)], 1.8, '#c23a4c')); a.add('</g>')

def her_side(a):
    """What she would have to give up: the road. A map that is folded for once, and the car keys"""
    d = poly([(316, 826), (404, 812), (430, 838), (336, 854)]); a.shade(poly([(320, 834), (410, 820), (438, 846), (340, 864)]), '#120c1c', (0, 866), (0, 820), .7, .2); a.add(fill(poly([(316, 826), (336, 854), (337, 860), (315, 831)]), '#a9a08c'), fill(poly([(336, 854), (430, 838), (431, 844), (337, 860)]), '#b8ae98')); solid(a, d, '#efe6cc', '#b7a890', (440, 0), (330, 0), 1)
    [a.add(brush(q, w, c)) for q, w, c in (([(322, 832), (360, 832), (396, 820), (410, 818)], 3, '#4b7f9c'), ([(334, 850), (352, 836), (368, 818)], 2.4, '#7f9a68'), ([(326, 838), (356, 842), (388, 832), (424, 836)], 4, '#c23a34'))]
    a.add('<g transform="translate(386 812) scale(.72)">'); keys(a, 0, 0, 1, 0, 1); a.add('</g>')

def two_sides(a, t):
    """The television cuts the room in two: his half is cold and blue, and hers is red. The line goes where the curtain ends and round her arm"""
    if not t: return
    cut = [(812, -9), (806, 250), (792, 344), (783, 400), (784, 466), (738, 492), (676, 690), (640, 792), (600, 969)]
    a.add('<g style="mix-blend-mode:color">', fill(poly([(-9, -9)]+cut+[(-9, 969)]), '#2f74c8', 'opacity=".75"'), fill(poly(cut+[(1609, 969), (1609, -9)]), '#c8302c', 'opacity=".86"'), '</g>')
    a.shine((1505, 620), 230, '#ffd9cc', .5, 200)
    # on the screen, the two of them keeping score
    def score():
        a.add(fill(B(1440, 540, 66, 160), '#3f86d6'), fill(B(1505, 540, 70, 160), '#d8443a')); a.shade(B(1440, 540, 140, 160), '#ffffff', (1505, 540), (1505, 640), .45); a.add(brush(Q(1505, 552, 1506, 692), 4, '#fff6e0', taper=(1, 1)))
        for x, n in ((1470, 8), (1518, 7)):
            for i in range(n):
                X, Y = x+(i % 5)*7, 588+(i//5)*42
                a.add(brush([(X, Y), (X+1, Y+14), (X-.6, Y+28)], 3.4, '#fffaf0', taper=(1, .8)) if i % 5 < 4 else brush([(X-32, Y+22), (X-16, Y+14), (X+1, Y+5)], 3.4, '#fffaf0', taper=(1, .8)))
    sc = curve([(1461, 566), (1505, 559), (1549, 561), (1557, 570), (1560, 620), (1556, 676), (1548, 684), (1505, 682), (1463, 675), (1458, 620)]); a.inside('score', sc, score)

def shadows(a, L):
    """The corners of the room, where no light gets"""
    a.shade(poly([(-9, -9), (260, -9), (-9, 420)]), '#0a1024', (-9, -9), (170, 170), .75); a.shade(poly([(1609, -9), (1330, -9), (1609, 420)]), '#0a1024', (1609, -9), (1430, 170), .75); two_sides(a, L['tv'])

def room(on=()):
    L = {name: 1. if name in on else 0. for name in LIGHTS}; L['lamp'] = L['blue']; L['blue'] = max(L['blue'], .55*L['tv']); a = Room(W, H, 41)
    for i, part in enumerate((walls, floor, painting, window, swag, dresser, photo, pills, night_table, guitar_and_coat, television, rug, river, bed, joni, maps_and_keys, shoes, table, suitcase, shadows)):
        # The same hand for each thing whatever the light is, or the strokes would jump when it comes on
        random.seed(700+i); part(a, L)
    return a.svg()

def paint(svg, scale):
    from PIL import Image
    chrome = os.environ.get('CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t = pathlib.Path(t); (t/'a.html').write_text(f'<style>body{{margin:0}}svg{{display:block;width:{W}px}}</style>{svg}', encoding='utf-8')
        subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={t/"p"}', f'--window-size={W},{H}', f'--force-device-scale-factor={scale}', f'--screenshot={t/"a.png"}', (t/'a.html').as_uri()], check=True, capture_output=True, timeout=300)
        return Image.open(t/'a.png').convert('RGB').copy()

def over(dark, light, scale):
    """What this light changes, with soft edges, and where it goes in percent of the room"""
    import numpy as np
    from PIL import Image, ImageFilter
    d = np.abs(np.asarray(light, int)-np.asarray(dark, int)).max(2); m = Image.fromarray(((d > 9)*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(7*scale))
    m = m.point(lambda v: min(255, int(v*1.5))); x0, y0, x1, y1 = m.point(lambda v: 255 if v > 6 else 0).getbbox(); out = light.copy(); out.putalpha(m)
    return out.crop((x0, y0, x1, y1)), [round(v, 3) for v in (x0/dark.width*100, y0/dark.height*100, (x1-x0)/dark.width*100, (y1-y0)/dark.height*100)]

def rain():
    """Drops to fall behind the glass. What goes out at one side comes in at the other, so it can be repeated"""
    from PIL import Image, ImageDraw, ImageFilter
    random.seed(9); w, h, z = 340, 330, 3; im = Image.new('RGBA', (w*z, h*z)); d = ImageDraw.Draw(im)
    for _ in range(74):
        x, y, l = R(0, w), R(0, h), R(22, 52); c = random.choice([(255, 226, 170), (190, 214, 226), (190, 214, 226)])+(int(R(110, 210)),); t = R(1, 2)
        for dx in (-w, 0, w):
            for dy in (-h, 0, h): d.polygon([((x+dx)*z, (y+dy)*z), ((x+dx-l*.1+t)*z, (y+dy+l*.5)*z), ((x+dx-l*.2)*z, (y+dy+l)*z), ((x+dx-l*.1)*z, (y+dy+l*.5)*z)], fill=c)
    return im.resize((w*3//2, h*3//2), Image.LANCZOS)

if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); draft = '--draft' in sys.argv; scale = 1 if draft else 1.5
    wanted = [n for n in LIGHTS if n in sys.argv[2:]] if set(LIGHTS) & set(sys.argv[2:]) else ([] if draft else LIGHTS)
    # One at a time, because they share the dice; the browser can then paint four at once
    drawn = [room()]+[room((n, OVER.get(n))) for n in wanted]
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        images = list(pool.map(lambda svg: paint(svg, scale), drawn))
        if draft: [image.save(out/f'{n}.png') for n, image in zip(['room']+wanted, images)]
        else:
            def save(n, image):
                if n == 'room': return image.save(out/'room.webp', quality=78, method=4)
                piece, box = over(images[1+wanted.index(OVER[n])] if n in OVER else images[0], image, scale); piece.save(out/f'{n}.webp', quality=76, method=4); print(f'  {n}: {box},', flush=True)
            list(pool.map(save, ['room']+wanted, images)); rain().save(out/'rain.webp', quality=80)
