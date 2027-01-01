"""“A Strange Boy”: one long drawing that turns into what he sees, with the song.
python scripts/ilustracion/strange-boy.py public/illustrations/strange-boy

It doesn't paint pictures. It writes panorama.json: the outline, the colour and the grain of every shape, at several seconds of the song.
components/encounter/strange-boy/stage.ts joins them, and that is how a bench becomes a car and a car becomes a wave: it is always the same shape.

Every thing has its layer, that says how far it is: 1 is the pavement where he rides, and 0.44 the houses across the street.
A layer moves with that much of his speed. The horizon is at y=386, and he stands at y=690, out of 760."""
import json, pathlib, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ref_e import *
H = 760
SEA = (101.5, 116)          # from asphalt to water, for what is beside him
MELT = [101.5, 104.6, 107.8, 111.4, 116]
FOAM, WATER, DEEP, PALE = '#f5eedb', '#37798a', '#1d4a5f', '#8fc0b8'
INKY, BLOND, BLONDD = '#2b2233', '#dcb56e', '#8d5f38'

def mix(a, b, t):
    p, q = [[int(c[i:i+2], 16) for i in (1, 3, 5)] for c in (a, b)]
    return '#%02x%02x%02x' % tuple(round(x+(y-x)*min(1, max(0, t))) for x, y in zip(p, q))
def lerp(a, b, t): return a+(b-a)*t
def ramp(a, b, x): t = min(1, max(0, (x-a)/(b-a))); return t*t*(3-2*t)
def blend(A, B, t): return [(lerp(a[0], b[0], t), lerp(a[1], b[1], t)) for a, b in zip(A, B)]
def light(c): return sum(int(c[i:i+2], 16)*w for i, w in ((1, .3), (3, .59), (5, .11)))/255
def sea(t): return min(1, max(0, (t-SEA[0])/(SEA[1]-SEA[0])))
def Q(x0, y0, x1, y1, n=4, wob=1.2): return [(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n+(R(-wob, wob) if 0 < i < n else 0)) for i in range(n+1)]

class Rec(Art):
    """Remembers the shapes instead of writing SVG"""
    def __init__(s): s.body = []; s.k = 0; s.defs = []
    def add(s, *x):
        for v in x:
            if isinstance(v, (list, tuple)): s.add(*v); continue
            d, c = re.search(r' d="([^"]*)"', v).group(1), re.search(r'fill="([^"]*)"', v).group(1)
            o = re.search(r'opacity="([\d.]+)"', v); o = float(o.group(1)) if o else 1
            s.body.append((d, c, o, o, None))
    def shade(s, d, color, a, b, top=1, end=0, mid=None): s.body.append((d, color, top, end, (*a, *b)))
    def glow(s, c, r, color, o=.9, ry=None): s.body.append((E(c[0], c[1], r, ry or r, 16), color, o, 0, (c[0], c[1], r, ry or r, 1)))

def segments(d):
    """The pieces of a path: lines with two points, and curves with four"""
    out, at, start = [], None, None
    for op, nums in re.findall(r'([MLCZ])([^MLCZ]*)', d):
        n = [float(v) for v in nums.split()]; p = list(zip(n[::2], n[1::2]))
        if op == 'M': at = start = p[0]
        elif op == 'L': out.append((at, p[0])); at = p[0]
        elif op == 'C': out.append((at, *p)); at = p[2]
        elif at != start and math.dist(at, start) > .01: out.append((at, start)); at = start
    return out

def wobble(x, y):
    """Edges cut by hand: the same place always moves by the same amount, so that a shade fits its shape"""
    n = lambda k: math.sin(x*.071+k*1.7+math.sin(y*.043+k)*1.9)*.6+math.sin(y*.093-k*2.3+math.sin(x*.057-k)*1.7)*.6+math.sin((x+y)*.19+k)*.25
    return x+n(1), y+n(4)

def outline(ds, step):
    """The same path at every key, with the same number of points"""
    S = [segments(d) for d in ds]; assert len({len(q) for q in S}) == 1, [len(q) for q in S]
    out = [[] for _ in S]
    for i in range(len(S[0])):
        far = max(math.dist(q[i][0], q[i][-1]) for q in S); curved = len(S[0][i]) == 4
        n = min(24, max(1, round(far/(step*(1 if curved else 2.4)))))
        for q, o in zip(S, out):
            g = q[i]
            for j in range(n):
                t = j/n
                if curved: u = 1-t; o.append(tuple(u*u*u*g[0][k]+3*u*u*t*g[1][k]+3*u*t*t*g[2][k]+t*t*t*g[3][k] for k in (0, 1)))
                else: o.append(tuple(lerp(g[0][k], g[1][k], t) for k in (0, 1)))
    return out

THINGS = []
def pack(points):
    flat, px, py = [], 0, 0
    for x, y in points: X, Y = round(x*4), round(y*4); flat += [X-px, Y-py]; px, py = X, Y
    return flat

def thing(f, x, draw, keys=(0,), step=11, seed=None, liquid=None, **more):
    """One thing of the panorama. `draw(a, t)` draws it around x=0 at each of the keys, always with the same strokes.
    `liquid` is the height of its feet: it is drawn once and it melts into the sea by itself."""
    seed = seed if seed is not None else len(THINGS)*7+5; takes = []
    for t in ([keys[0]] if liquid else keys):
        a = Rec(); random.seed(seed); draw(a, t); takes.append(a.body)
    assert len({len(b) for b in takes}) == 1, ('not the same strokes', [len(b) for b in takes])
    shapes = []; reach = [1e9, -1e9]
    if liquid: keys = MELT
    for row in zip(*takes):
        P = outline([r[0] for r in row], step); P = [[wobble(*p) for p in q] for q in P]; C = [r[1] for r in row]; A = [[r[2], r[3]] for r in row]; G = [list(r[4]) if r[4] else None for r in row]
        if liquid:
            P0, C0, A0, G0 = P[0], C[0], A[0], G[0]; ms = [sea(t) for t in MELT]
            P = [[melt(p, m, liquid, x, f) for p in P0] for m in ms]; C = [wet(C0, m, f) for m in ms]; A = [A0]*len(ms)
            G = [None if G0 is None else [v for i in (0, 2) for v in melt((G0[i], G0[i+1]), m, liquid, x, f)] if len(G0) == 4 else [*melt(G0[:2], m, liquid, x, f), *G0[2:]] for m in ms]
        for q in P: reach = [min(reach[0], *(p[0] for p in q)), max(reach[1], *(p[0] for p in q))]
        s = {'p': [pack(q) for q in P], 'c': C if len(set(C)) > 1 else C[:1], 'a': [[round(v, 3) for v in z] for z in (A if len({tuple(z) for z in A}) > 1 else A[:1])]}
        if G[0]: s['g'] = [[round(v, 1) for v in g] for g in G]
        shapes.append(s)
    THINGS.append({'f': f, 'x': x, 'k': list(keys), 'r': [round(v) for v in reach], 's': shapes, **({'w': 1} if set(MELT) <= set(keys) else {}), **more})

def melt(p, m, foot, x0, f=.44):
    """A wall seen in moving water: it trembles, it lies down, and it ends as one more swell"""
    x, y = p; h = foot-y
    if h <= 0: return x, y
    X = x+x0; down = ramp(.12, 1, m); far = min(1, h/90)*min(1, f/.44)
    x += 30*ramp(0, .5, m)*(1-.5*m)*math.sin(h/25+X/190)*far+70*m*m*math.sin(h/71+X/330)*far
    rest = (15+9*math.sin(X/163)+6*math.sin(X/57))*(1-math.exp(-h/150))*1.3
    return x, foot-lerp(h, rest, down)
def wet(c, m, f):
    l = light(c); to = mix(DEEP, WATER, l/.42) if l < .42 else mix(WATER, PALE, (l-.42)/.3) if l < .72 else mix(PALE, FOAM, (l-.72)/.2)
    return mix(c, mix(to, '#c9d2c4', max(0, .5-f)*.9), ramp(.05, .85, m))

# ─── Letters, with a brush ───
GLYPHS = {'S': [[(9, 3), (5, 0), (1, 3), (5, 7), (9, 11), (5, 14), (0, 11)]], 'C': [[(9, 2), (4, 0), (0, 7), (4, 14), (9, 12)]], 'H': [[(0, 0), (0, 7), (0, 14)], [(9, 0), (9, 7), (9, 14)], [(0, 7), (4, 7), (9, 7)]],
 'O': [[(5, 0), (0, 7), (5, 14), (9, 7), (5, 0)]], 'L': [[(0, 0), (0, 7), (0, 14)], [(0, 14), (4, 14), (8, 14)]], 'D': [[(0, 0), (0, 7), (0, 14)], [(0, 0), (8, 3), (9, 7), (8, 11), (0, 14)]], 'I': [[(4, 0), (4, 7), (4, 14)]],
 'N': [[(0, 14), (0, 7), (0, 0)], [(0, 0), (4, 7), (9, 14)], [(9, 14), (9, 7), (9, 0)]], 'E': [[(0, 0), (0, 7), (0, 14)], [(0, 0), (4, 0), (8, 0)], [(0, 7), (3, 7), (7, 7)], [(0, 14), (4, 14), (8, 14)]],
 'R': [[(0, 0), (0, 7), (0, 14)], [(0, 0), (8, 1), (8, 6), (0, 7)], [(2, 7), (5, 10), (9, 14)]], 'U': [[(0, 0), (0, 9), (5, 14), (9, 9), (9, 0)]], 'A': [[(0, 14), (2, 7), (4, 0)], [(4, 0), (7, 7), (9, 14)], [(2, 9), (4, 9), (7, 9)]],
 'Y': [[(0, 0), (2, 4), (4, 7)], [(9, 0), (7, 4), (4, 7)], [(4, 7), (4, 10), (4, 14)]], 'T': [[(0, 0), (4, 0), (9, 0)], [(4, 0), (4, 7), (4, 14)]], 'P': [[(0, 0), (0, 7), (0, 14)], [(0, 0), (8, 1), (8, 7), (0, 8)]], ' ': []}
def word(a, s, x, y, k, color, w=2.4, gap=14):
    """Centred on x, with its top on y"""
    x -= (len(s)*gap-5)*k/2
    for i, ch in enumerate(s):
        for q in GLYPHS[ch]: a.add(brush([(x+(i*gap+u)*k, y+v*k) for u, v in q], w*k, color, taper=(.9, .9)))

# ─── The houses across the street, on y=520 ───
FOOT = 520
def slab(a, x, y, w, h, c, d, l=None, side=1):
    q = B(x, y, w, h); ob(a, q, c, d, (x+w*(1.05 if side > 0 else -.05), 0), (x+w*(.35 if side > 0 else .65), 0), l, (x if side > 0 else x+w, y), (x+w*(.25 if side > 0 else .75), y+h*.3))
def bricks(a, x, y, w, h, n, c):
    for _ in range(n): X, Y = R(x+6, x+w-22), y+8+round(R(0, h-16)/9)*9; a.add(brush([(X, Y), (X+7, Y+.6), (X+R(12, 19), Y)], 5, random.choice(c), 'opacity="0.8"', (1, 1)))
def pane(a, x, y, w, h, g='#5f7480', frame='#efe4cd', bars=(1, 1), blind=0, lit=None):
    a.add(fill(B(x-5, y-5, w+10, h+10), frame), fill(B(x, y, w, h), g)); a.shade(B(x, y, w, h), '#c7d3cf', (x, y), (x+w, y+h*.9), .75)
    if blind: a.add(fill(B(x, y, w, h*blind), '#e6d3ad')); a.shade(B(x, y, w, h*blind), '#a98f72', (0, y+h*blind), (0, y), .7)
    if lit: a.shade(B(x, y, w, h), lit, (x+w/2, y+h), (x+w/2, y), .9)
    for i in range(1, bars[0]+1): a.add(brush(Q(x+w*i/(bars[0]+1), y, x+w*i/(bars[0]+1), y+h, 2, .4), 3, frame, taper=(1, 1)))
    for i in range(1, bars[1]+1): a.add(brush(Q(x, y+h*i/(bars[1]+1), x+w, y+h*i/(bars[1]+1), 2, .4), 3, frame, taper=(1, 1)))
    a.shade(B(x-7, y+h+4, w+14, 6), '#7a5a55', (0, y+h+12), (0, y+h+2), .8)

def school(a, t):
    W0, T = 1560, 96
    slab(a, 0, T, W0, FOOT-T, '#b06a50', '#6d3b3f', '#dc9a72', -1); bricks(a, 0, T+10, W0, FOOT-T-30, 330, ['#9b5846', '#c07f60', '#8d4d42', '#cc9070'])
    a.add(fill(B(-14, T-20, W0+28, 26), '#e6d6bb')); a.shade(B(-14, T-20, W0+28, 26), '#9b8578', (0, T+8), (0, T-18), .9); a.add(fill(B(0, 300, W0, 13), '#d9c4a4'), fill(B(0, 492, W0, 28), '#8f7f7a'))
    a.shade(B(0, T+6, W0, 40), '#4f2c37', (0, T+4), (0, T+46), .7)
    for i in range(9):
        x = 46+i*172
        if 3 < i < 5: continue
        pane(a, x, 136, 104, 128, bars=(2, 2), blind=random.choice([.2, .36, .5, .28])); pane(a, x, 336, 104, 128, bars=(2, 2), blind=random.choice([0, .22, .3]))
        # what the children have stuck on the glass
        for _ in range(3):
            X, Y = x+R(14, 84), R(420, 446); c = random.choice(['#e4694a', '#f3e3b4', '#8ab0a0', '#d98fa0', '#7f9cc0'])
            a.add(fill(curve([(X+math.cos(z*.785)*(11 if z % 2 else 5.5), Y+math.sin(z*.785)*(11 if z % 2 else 5.5)) for z in range(8)]), c))
    x = 46+4*172-26; a.add(fill(B(x-34, 116, 224, FOOT-116), '#c98463')); a.shade(B(x-34, 116, 224, FOOT-116), '#7a4244', (x+200, 0), (x+30, 0), .8); a.add(fill(poly([(x-44, 118), (x+78, 62), (x+200, 118)]), '#e6d6bb')); a.shade(poly([(x-44, 118), (x+78, 62), (x+200, 118)]), '#9b8578', (x+210, 0), (x+50, 0), .9)
    word(a, 'SCHOOL', x+78, 270, 2.1, '#f3e6cc', 2.7); pane(a, x+4, 142, 148, 96, bars=(3, 1), blind=.3)
    a.add(fill(B(x+2, 322, 152, FOOT-322), '#33434c')); a.shade(B(x+2, 322, 152, FOOT-322), '#1d2130', (x+160, 0), (x+10, 0), .8); [a.add(fill(B(u, 350, 58, 74), '#94a9a8'), brush(Q(u+29, 350, u+29, 424, 2, .4), 3, '#33434c', taper=(1, 1))) for u in (x+12, x+86)]; a.add(brush(Q(x+78, 322, x+78, FOOT), 4, '#1d2130', taper=(1, 1)), fill(E(x+66, 452, 4), '#e8c67c'), fill(E(x+90, 452, 4), '#e8c67c'))
    for i in range(4): a.add(fill(B(x-30-i*12, FOOT-24+i*8, 216+i*24, 8), mix('#e2d2b8', '#a89a90', i/4)))
    a.add(brush(Q(1590, 520, 1588, 40, 5), 8, '#e9dfcb', taper=(1, .8)), brush(Q(1593, 520, 1591, 44, 5), 3, '#8c8288', taper=(1, .8)), fill(E(1588, 36, 7), '#e8c67c'))
    fl = curve([(1584, 52), (1540, 46), (1500, 58), (1462, 50), (1464, 104), (1502, 112), (1542, 100), (1584, 106)]); a.add(fill(fl, '#efe4cd')); [a.add(brush([(1584, y), (1542, y-7), (1501, y+5), (1464, y-3)], 6, '#b8443c', taper=(1, 1))) for y in (62, 78, 94)]; a.add(fill(poly([(1584, 53), (1546, 47), (1546, 74), (1584, 79)]), '#3d5272'))

def shadow_kid(a, x, y, k, bag=False, lean=0, arm=None, dark=.62):
    """A shadow on the wall. A child, or one of the big ones"""
    c, o = '#3c2a3c', f'opacity="{dark:.3f}"'; P = lambda u, v: (x+(u+lean*(-v)/100)*k, y+v*k); L = lambda l: [P(*p) for p in l]
    d = curve(L([(-20, 0), (-19, -38), (-25, -64), (-24, -96), (-12, -106), (-9, -112), (-18, -124), (-15, -143), (0, -150), (15, -143), (18, -124), (9, -112), (12, -106), (24, -96), (25, -64), (19, -38), (20, 0), (5, 0), (0, -44), (-5, 0)])); a.add(fill(d, c, o))
    for q, w in arm or [([(-20, -98), (-31, -76), (-29, -50)], 10), ([(20, -98), (31, -76), (29, -50)], 10)]: a.add(fill(limb(L(q), [w*k, w*.8*k, w*.6*k]), c, o))
    if bag: a.add(fill(curve(L([(-24, -90), (-44, -86), (-46, -52), (-24, -50)])), c, o)); [a.add(fill(curve(L([(-10+i*7, -146), (-14+i*8, -158), (-6+i*7, -148)])), c, o)) for i in range(4)]

def shops(a, kind, w, top):
    """One house of the street. No two are the same"""
    P = {'diner': ('#d9c8ac', '#8d7a74', '#f6e9cd'), 'laundry': ('#8fa5a4', '#4f5f6b', '#c4d2c8'), 'record': ('#a45a48', '#5e3440', '#d98a66'), 'flats': ('#c39a6f', '#7a5550', '#ecc794'), 'garage': ('#a9a48a', '#645e5a', '#d6cfae'), 'shed': ('#93a09a', '#566470', '#ccd2c0')}[kind]
    slab(a, 0, top, w, FOOT-top, *P, -1)
    if kind == 'flats':
        bricks(a, 0, top, w, FOOT-top, 90, ['#b0875f', '#d4ad80', '#a57957']); a.add(fill(B(-10, top-16, w+20, 22), '#6d5350')); [a.add(fill(B(x, top-6, 9, 13), '#4f3c42')) for x in range(4, w, 26)]
        for i in range(3):
            for j, y in enumerate((top+34, top+150)): pane(a, 34+i*(w-60)/3, y, 62, 84, bars=(0, 1), blind=random.choice([.3, .6, 0]))
        # the fire escape
        for y in (top+128, top+246): a.add(brush(Q(18, y, w-18, y, 4), 6, '#3b3442', taper=(1, 1)), brush(Q(18, y-30, w-18, y-30, 4), 3, '#3b3442', taper=(1, 1))); [a.add(brush(Q(x, y, x, y-30, 2, .3), 2.4, '#3b3442', taper=(1, 1))) for x in range(20, w-14, 15)]
        a.add(brush(Q(w-70, top+246, w-130, top+130), 4, '#3b3442', taper=(1, 1)), brush(Q(w-54, top+246, w-114, top+130), 4, '#3b3442', taper=(1, 1))); [a.add(brush(Q(w-70-i*10, top+246-i*19.5, w-54-i*10, top+246-i*19.5, 2, .2), 2.6, '#3b3442', taper=(1, 1))) for i in range(6)]
        a.add(fill(B(w*.36, 420, 74, 100), '#4b3a44')); a.shade(B(w*.36, 420, 74, 100), '#211a28', (w*.36+80, 0), (w*.36, 0), .8); a.add(fill(B(w*.36-8, 408, 90, 12), '#e6d6bb'))
        # washing on a line
        a.add(brush([(w-20, top+60), (w+60, top+76), (w+150, top+56)], 2.2, '#5b4a55', taper=(1, 1))); [a.add(fill(curve([(u, v), (u+26, v+3), (u+25, v+44), (u+12, v+40), (u-1, v+45)]), c)) for u, v, c in ((w+8, top+68, '#f3ead6'), (w+44, top+75, '#7f9cb0'), (w+80, top+74, '#d98f78'))]
    elif kind == 'diner':
        a.add(fill(B(-8, top-10, w+16, 18), '#a8443a'), fill(B(-8, top+8, w+16, 5), '#f3e6cc')); r = 74; a.add(fill(curve([(w/2-120, top-16), (w/2-126, top-64), (w/2, top-74), (w/2+126, top-64), (w/2+120, top-16), (w/2, top-10)]), '#a8443a')); word(a, 'DINER', w/2, top-56, 2.3, '#f6e9cd', 3)
        pane(a, 24, 336, w-150, 104, '#6b6a5e', '#e6d6bb', (3, 0), 0, '#f3c987')
        for i in range(5): x = 52+i*(w-190)/4.4; a.add(fill(curve([(x-13, 440), (x-12, 412), (x-5, 402), (x-7, 388), (x, 380), (x+8, 388), (x+6, 402), (x+13, 412), (x+14, 440)]), random.choice(['#4b3a48', '#54404a', '#3f4454'])))
        aw = poly([(12, 316), (w-112, 316), (w-98, 350), (0, 350)]); a.add(fill(aw, '#efe4cd')); [a.add(fill(poly([(12+i*46, 316), (35+i*46, 316), (30+i*47.6, 352), (3+i*47.6, 352)]), '#b8544a')) for i in range(int((w-130)/46))]; a.shade(aw, '#5e3440', (0, 354), (0, 316), .6)
        a.add(fill(B(w-92, 350, 70, 170), '#5f7480')); a.shade(B(w-92, 350, 70, 170), '#d9e0d2', (w-92, 350), (w-30, 470), .7); a.add(brush(Q(w-92, 440, w-22, 440, 2, .3), 5, '#e8c67c', taper=(1, 1)), fill(B(0, 470, w-104, 14), '#a8443a'))
    elif kind == 'laundry':
        a.add(fill(B(-6, top-8, w+12, 16), '#5d7076'), fill(B(20, top+26, w-40, 48), '#e9dfc6')); a.shade(B(20, top+26, w-40, 48), '#a99a86', (0, top+78), (0, top+30), .7); word(a, 'LAUNDRY', w/2, top+38, 1.75, '#38596a', 2.8)
        pane(a, 28, top+104, w-150, 440-top-60, '#7b979a', '#e9dfc6', (1, 0))
        for i in range(3): x = 62+i*(w-190)/2.6; a.add(fill(B(x-30, 414, 62, 66), '#e4ddcb'), fill(E(x, 450, 20), '#5d7076'), fill(E(x-2, 448, 14), random.choice(['#d9a08a', '#a9c0c4', '#e6cf96'])), brush(Q(x-24, 424, x+24, 424, 2, .2), 4, '#a99a86', taper=(1, 1)))
        a.add(fill(B(w-94, top+104, 68, FOOT-top-104), '#46606a')); a.shade(B(w-94, top+104, 68, FOOT-top-104), '#c4d2c8', (w-94, top), (w-30, FOOT-60), .6)
    elif kind == 'record':
        bricks(a, 0, top, w, 120, 60, ['#8f4b40', '#b86d56', '#7c3f3c']); a.add(fill(B(-8, top-14, w+16, 20), '#e6d6bb')); [pane(a, 30+i*(w-50)/3, top+26, 54, 72, bars=(0, 1), blind=random.choice([.4, .7, .2])) for i in range(3)]
        a.add(fill(B(14, top+124, w-28, 44), '#2f3a4e')); word(a, 'RECORDS', w/2, top+134, 1.7, '#f0d9a0', 2.8); pane(a, 26, top+186, w-130, 480-top-190, '#4b4a55', '#e6d6bb', (0, 0), 0, '#e9b87a')
        for i in range(8): x, y = 38+(i % 4)*(w-150)/4, top+198+(i//4)*62; a.add(fill(B(x, y, 46, 46), random.choice(['#d9a56a', '#7f9cb0', '#c9675a', '#e9dfc6', '#5e7a6c']))); a.add(fill(E(x+23, y+23, 15), '#2b2233') if i % 3 else fill(curve([(x+6, y+38), (x+18, y+12), (x+30, y+26), (x+42, y+40)]), '#3f4a5a'))
        a.add(fill(B(w-88, top+186, 62, FOOT-top-186), '#5e3440')); a.shade(B(w-88, top+186, 62, FOOT-top-186), '#2b1a28', (w-20, 0), (w-88, 0), .8)
    elif kind == 'garage':
        a.add(fill(poly([(-10, top+4), (w*.5, top-44), (w+10, top+4)]), P[0])); a.shade(poly([(-10, top+4), (w*.5, top-44), (w+10, top+4)]), P[1], (w+20, 0), (w*.3, 0), .9); a.add(brush([(-14, top+8), (w*.25, top-20), (w*.5, top-46)], 9, '#6d5f5c', taper=(1, 1)), brush([(w*.5, top-46), (w*.75, top-20), (w+14, top+8)], 9, '#574a50', taper=(1, 1)))
        a.add(fill(B(40, top+60, w-150, FOOT-top-60), '#4b4550')); a.shade(B(40, top+60, w-150, FOOT-top-60), '#1d1a26', (0, top+40), (0, FOOT), .9); [a.add(brush(Q(40, y, w-110, y, 3), 5, '#8d8576', taper=(1, 1))) for y in range(int(top)+66, int(top)+130, 14)]
        for i in range(5): a.add(fill(E(w-60, 506-i*19, 32, 12), '#2b2633'), fill(E(w-60, 503-i*19, 17, 5), '#5a5260'))
        pane(a, w-92, top+66, 58, 56, bars=(1, 1))
    else:
        a.add(fill(poly([(-14, top+6), (20, top-52), (w-20, top-56), (w+14, top+6)]), '#5b6470')); a.shade(poly([(-14, top+6), (20, top-52), (w-20, top-56), (w+14, top+6)]), '#a9b8b4', (0, top-60), (w*.7, top), .8); [a.add(brush(Q(x, top+8, x, FOOT, 4), 2.6, '#6d7a7c', taper=(1, 1))) for x in range(16, w, 24)]
        pane(a, 46, top+50, 70, 62, bars=(1, 1)); a.add(fill(B(w-150, top+60, 96, FOOT-top-60), '#5a6a72')); a.add(brush(Q(w-150, top+62, w-54, FOOT-6), 6, '#8fa09a', taper=(1, 1)), brush(Q(w-54, top+62, w-150, FOOT-6), 6, '#8fa09a', taper=(1, 1)))
        # somebody keeps a boat here
        bt = curve([(w+16, 486), (w+60, 482), (w+170, 480), (w+196, 474), (w+176, 510), (w+40, 516)]); ob(a, bt, '#e9dfc6', '#8c8a88', (0, 520), (0, 478)); a.add(brush([(w+16, 485), (w+90, 484), (w+196, 474)], 5, '#4b7f86', taper=(1, 1)))

def tree(a, x, foot, h, c=('#8d8a56', '#5d6244', '#c9bd7c'), n=26, w=1.):
    a.add(brush([(x, foot), (x-3, foot-h*.3), (x+4, foot-h*.62)], 15*w, '#6b5550', taper=(1, .5)), brush([(x, foot-h*.34), (x+22*w, foot-h*.5), (x+40*w, foot-h*.66)], 8*w, '#5b464a', taper=(1, .3)), brush([(x, foot-h*.38), (x-22*w, foot-h*.52), (x-36*w, foot-h*.62)], 7*w, '#6b5550', taper=(1, .3)))
    for i in range(n):
        an, r = R(0, 6.28), R(.1, 1); X, Y = x+math.cos(an)*r*h*.3*w, foot-h*.72+math.sin(an)*r*h*.25; s = R(13, 26)*h/260
        a.add(fill(curve([(X+math.cos(z*1.05)*s*R(.75, 1.2)*1.25, Y+math.sin(z*1.05)*s*R(.7, 1.1)) for z in range(6)]), c[1] if Y > foot-h*.68 else c[2] if (X < x-8 and Y < foot-h*.78) or i % 5 == 0 else c[0]))

def lamp(a, h, foot):
    a.add(brush(Q(0, foot, 1, foot-h, 5), 10, '#5b5a62', taper=(1, .8)), brush(Q(-3, foot, -2, foot-h, 5), 2.6, '#c9bfae', taper=(1, .8)), fill(poly([(-13, foot), (-9, foot-34), (9, foot-34), (13, foot)]), '#4b4a55'), brush([(0, foot-h+4), (18, foot-h-18), (56, foot-h-20)], 7, '#5b5a62', taper=(1, .8)), fill(curve([(44, foot-h-24), (66, foot-h-30), (96, foot-h-20), (90, foot-h-10), (52, foot-h-12)]), '#4b4a55'), fill(curve([(54, foot-h-13), (70, foot-h-9), (88, foot-h-11), (72, foot-h-6)]), '#f6e3b0'))

# ─── How fast he goes ───
FROM, TO = 69, 128.5
def speed(s): return lerp(lerp(150, 6, ramp(89.6, 93, s)), 0, 0)+159*ramp(101.6, 106, s)+30*ramp(109, 114, s)-70*ramp(125, 128.5, s)
ROAD = [0.]
while len(ROAD) <= (TO-FROM)*4+80: ROAD.append(ROAD[-1]+speed(FROM+(len(ROAD)-.5)/4)/4)
def cam(s): q = max(0, (s-FROM)*4); i = min(int(q), len(ROAD)-2); return lerp(ROAD[i], ROAD[i+1], q-i)

# ─── A bench, a car and a wave: always the same strokes ───
CARS = {
 'sedan': dict(body=[(-272,-34),(-280,-62),(-276,-92),(-258,-101),(-160,-106),(-60,-107),(60,-107),(160,-104),(246,-94),(272,-82),(278,-56),(270,-32),(180,-26),(60,-24),(-60,-24),(-180,-27)],
   cabin=[(-172,-102),(-150,-130),(-118,-156),(-60,-164),(40,-164),(84,-156),(118,-130),(150,-102),(60,-96),(-60,-96)], front=[(4,-108),(6,-151),(60,-153),(86,-145),(122,-108)], back=[(-146,-108),(-114,-145),(-76,-153),(-12,-153),(-12,-108)], wheels=(-172, 176)),
 'wagon': dict(body=[(-280,-34),(-288,-62),(-286,-92),(-272,-103),(-160,-108),(-60,-109),(60,-109),(160,-105),(246,-95),(274,-83),(280,-56),(272,-32),(180,-26),(60,-24),(-60,-24),(-180,-27)],
   cabin=[(-276,-102),(-262,-140),(-240,-164),(-100,-170),(40,-169),(84,-160),(118,-132),(150,-102),(60,-96),(-60,-96)], front=[(4,-108),(6,-156),(60,-157),(86,-148),(122,-108)], back=[(-250,-108),(-232,-152),(-160,-158),(-12,-158),(-12,-108)], wheels=(-176, 176)),
 'beetle': dict(body=[(-196,-30),(-212,-50),(-206,-82),(-174,-102),(-110,-106),(-40,-106),(50,-106),(112,-104),(170,-98),(204,-76),(212,-48),(198,-30),(120,-26),(40,-24),(-40,-24),(-120,-27)],
   cabin=[(-156,-98),(-132,-136),(-88,-164),(-34,-177),(26,-174),(66,-154),(90,-128),(108,-98),(40,-96),(-50,-96)], front=[(4,-108),(6,-160),(34,-160),(58,-142),(82,-108)], back=[(-112,-108),(-92,-142),(-60,-160),(-12,-164),(-12,-108)], wheels=(-132, 134)),
 'van': dict(body=[(-262,-34),(-270,-60),(-270,-92),(-262,-112),(-160,-118),(-60,-120),(60,-120),(160,-118),(236,-114),(262,-96),(268,-58),(260,-32),(180,-26),(60,-24),(-60,-24),(-180,-27)],
   cabin=[(-266,-108),(-268,-176),(-248,-222),(-120,-230),(60,-230),(196,-222),(230,-172),(252,-108),(60,-100),(-60,-100)], front=[(118,-132),(118,-208),(172,-208),(204,-172),(222,-132)], back=[(-236,-134),(-234,-206),(-120,-210),(84,-208),(84,-134)], wheels=(-164, 172)),
}
BENCH = dict(body=[(-210,-52),(-216,-58),(-214,-68),(-200,-72),(-140,-73),(-50,-73),(50,-73),(140,-73),(200,-72),(214,-68),(216,-58),(210,-52),(140,-50),(50,-50),(-50,-50),(-140,-50)],
   cabin=[(-206,-100),(-209,-112),(-200,-126),(-70,-128),(60,-128),(196,-126),(209,-112),(206,-100),(60,-98),(-60,-98)], front=[(20,-104),(20,-122),(60,-122),(150,-122),(190,-104)], back=[(-190,-104),(-186,-122),(-110,-122),(-20,-122),(-20,-104)], wheels=(-168, 168))
WAVE = dict(body=[(-352,16),(-338,2),(-300,-14),(-240,-38),(-160,-76),(-70,-114),(26,-124),(104,-96),(186,-46),(270,-14),(346,4),(344,18),(200,26),(60,28),(-60,28),(-200,26)],
   cabin=[(-206,-44),(-124,-102),(-46,-152),(36,-184),(106,-184),(150,-158),(158,-126),(116,-146),(84,-106),(-20,-66)], front=[(58,-98),(48,-146),(88,-166),(126,-158),(108,-118)], back=[(-124,-62),(-64,-112),(-4,-140),(38,-134),(6,-80)])

def ride(kind, c, c2, k=1, high=1., bench=False, extra=None, foot=612, tint=.12):
    """What is drawn at a second of the song. `high` is how big its wave is: the sets have big ones, small ones and spaces"""
    K = CARS[kind]
    def draw(a, t):
        on = 1-ramp(84.5, 91.5, t) if bench else 0; m = sea(t)
        early, mid, late = ramp(0, .62, m), ramp(.12, .82, m), ramp(.3, 1, m)
        Z = lambda l: [(u*k, foot+v*k) for u, v in l]
        def part(name, w): return Z(blend(blend(K[name], BENCH[name], on), [(u, v*(high if v < 0 else 1)) for u, v in WAVE[name]], w))
        col = lambda car, wave, b='#9a7350', w=mid: mix(mix(car, b, on), mix(wave, car, tint), w)
        def line(car, wave, b, w0, w1, wb, car_c, wave_c, bench_c, w=mid, o=(1, 1, 1), tp=(1, .6)):
            pts = blend(blend(car, b, on), [(u, v*high) for u, v in wave], w); a.add(brush(Z(pts), lerp(lerp(w0, wb, on), w1, w)*k, mix(mix(car_c, bench_c, on), wave_c, w), f'opacity="{lerp(lerp(o[0], o[2], on), o[1], w):.3f}"', (tp[0]*(1-late*.8), tp[1]*(1-late*.8))))
        # the shade under it, that ends as the hollow before the wave
        sh = blend([(-300,2),(-150,-10),(0,-12),(160,-10),(310,2),(160,16),(0,18),(-150,16)], [(-360,14),(-170,2),(0,0),(180,2),(380,12),(200,34),(0,38),(-190,34)], mid)
        a.shade(curve(Z(sh)), mix('#33293a', DEEP, mid), (0, foot+20*k), (0, foot-16*k), .85, .35)
        cab, cabd = col(c, WATER), col(c2, DEEP, '#5f4440'); q = curve(part('cabin', mid)); a.add(fill(q, cab)); a.shade(q, cabd, (-190*k, foot), (60*k, foot-120*k), .95)
        for name, cw, o in (('back', '#5c9a9c', .3), ('front', '#a5d3c2', .5)):
            q = curve(part(name, mid)) if kind == 'beetle' else poly(part(name, mid)); g = mix('#4d5f6c', cw, late); a.add(fill(q, g, f'opacity="{(1-on)*lerp(1, o, mid):.3f}"')); a.shade(q, mix('#d5dccf', '#d9efdc', mid), (-120*k, foot-170*k), (60*k, foot-100*k), .8*(1-on), 0)
        # whoever drives: the shadow of something under the water
        for u, s in ((44, 1), (-56, .9)) if kind != 'van' else ((150, 1.2),):
            v = -110 if kind != 'van' else -134; h = [(u-24*s, v), (u-20*s, v-16*s), (u-8*s, v-22*s), (u-11*s, v-34*s), (u, v-42*s), (u+11*s, v-34*s), (u+8*s, v-22*s), (u+19*s, v-15*s), (u+23*s, v)]
            a.add(fill(curve(Z(blend(h, [(x*.8+10, y*high*.8-8) for x, y in h], mid))), mix('#352d3e', '#4d8b8d', early), f'opacity="{(1-on)*(1-late)*(1 if u != -56 or kind == "wagon" else 0):.3f}"'))
        body = curve(part('body', mid)); bc, bd = col(c, mix(WATER, DEEP, .25), '#b58a5e'), col(c2, DEEP, '#6d4c42'); a.add(fill(body, bc)); a.shade(body, bd, (0, foot-10*k), (0, foot-lerp(94, 110*high, mid)*k), .95); a.shade(body, mix('#f3e2c0', '#8fc7bd', mid), (270*k, foot-120*k), (60*k, foot-60*k), .55)
        if kind == 'wagon':
            w1 = [(-276,-46),(-278,-86),(-100,-88),(120,-86),(236,-78),(240,-46),(60,-44),(-100,-44)]; w2 = [(-230,-20),(-200,-58),(-90,-104),(40,-116),(110,-84),(180,-34),(60,-10),(-90,-6)]; q = curve(Z(blend(w1, [(u, v*high) for u, v in w2], mid))); a.add(fill(q, mix('#8a5a36', '#2b6877', mid), 'opacity="0.95"')); a.shade(q, mix('#4f3118', DEEP, mid), (-280*k, 0), (120*k, 0), .8)
            for i in range(4): line([(-270, -54-i*9), (-20, -55-i*9), (232, -52-i*8)], [(-240+i*20, -22-i*16), (-60, -84-i*9), (120-i*8, -66-i*16)], [(-200, -60), (0, -60), (200, -60)], 2.4, 5, 1, '#b98458', '#6fa9a5', '#7a5a45', o=(.8, .7, 0))
            for i in range(3): line([(-236, -176-i*7), (-90, -181-i*7), (40, -176-i*7)], [(-130, -108), (-10+i*12, -170-i*5), (110+i*14, -182+i*16)], [(-180, -112), (0, -112), (180, -112)], (4, 13, 11)[i], 13, 1, ('#4b4550', '#e9dfc6', '#c9675a')[i], FOAM, '#7a5a45', o=(1, .9, 0))
        # wheels sink, and what is left of them is a turn of foam
        for u, ub in zip(K['wheels'], BENCH['wheels']):
            for r, rb, c0, c1, cb, o1, vv in ((41, (8, 30), bd, DEEP, '#4b4550', 0, -32), (34, (7, 29), '#27212e', '#24576a', '#4b4550', .0, -32), (17, (2, 24), '#cfc6b8', FOAM, '#8d8480', .85, -32)):
                x, y = lerp(lerp(u, ub, on), u*1.25, mid), lerp(lerp(vv, -26, on), 8, early); rx, ry = lerp(lerp(r, rb[0], on), r*2.6, mid), lerp(lerp(r, rb[1], on), r*.16, early); a.add(fill(E(x*k, foot+y*k, rx*k, ry*k), mix(mix(c0, cb, on), c1, mid), f'opacity="{lerp(1, o1, late):.3f}"'))
        W = 206 if kind == 'beetle' else 268
        line([(-W, -66), (-90, -70), (90, -70), (W, -62)], [(-262, -26), (-110, -84), (40, -116), (190, -40)], [(-208, -61), (-70, -62), (70, -62), (208, -61)], 5, 8, 3, '#efe6d6', '#a9d3c6', '#7a5a45', o=(.9, .8, .9))
        line([(-W+8, -98), (-90, -104), (90, -103), (W-20, -88)], [(-190, -58), (-70, -122), (50, -142), (128, -96)], [(-206, -71), (-70, -72), (70, -72), (206, -71)], 4, 8, 4, mix(c, '#fff3d6', .6), '#d9ecdc', '#dcb588', o=(.9, .85, .9))
        for u, x in ((-4, 26), (-118 if kind != 'beetle' else 78, -76), (118, 84)): line([(u, -104), (u, -66), (u-3, -30)], [(x+34, -150), (x+6, -84), (x-46, -16)], [(u, -72), (u, -62), (u, -51)], 2.4, 5, 2.4, c2, '#2b6373', '#6d4c42', o=(.8, .7, .8), tp=(1, .8))
        for u in (-22, 96): line([(u-9, -88), (u, -89), (u+9, -88)], [(u-30, -96), (u, -108), (u+34, -88)], [(u-9, -112), (u, -112), (u+9, -112)], 4, 6, 1, '#efe6d6', FOAM, '#7a5a45', o=(1, .8, 0))
        for s in (-1, 1): line([(s*(W-14), -46), (s*(W+8), -46), (s*(W+14), -44)], [(s*200, -30), (s*280, -8), (s*352, 6)], [(s*204, -61), (s*210, -61), (s*216, -61)], 13, 11, 8, '#d9d3ca', FOAM, '#9a7350', tp=(1, .9))
        a.add(fill(E(lerp(W+2, 300, mid)*k, foot+lerp(-72, -14, mid)*k, lerp(8*(1-on), 16, mid)*k, lerp(10*(1-on), 3, mid)*k), mix('#fff0c4', FOAM, mid)), fill(E(-lerp(W+3, 290, mid)*k, foot+lerp(-76, -16, mid)*k, lerp(6*(1-on), 14, mid)*k, lerp(9*(1-on), 3, mid)*k), mix('#b8443c', FOAM, early)))
        # the light on the roof is the lip of the wave
        top = K['cabin']; roof = [top[1], top[2], top[3], top[4], top[5], top[6]]; lip = [(-128,-100),(-46,-154),(36,-190),(108,-190),(156,-160),(162,-122)]; b = [(-204,-124),(-120,-127),(-40,-128),(40,-128),(120,-127),(204,-124)]
        line(roof, lip, b, 5, 25, 4, mix(c, '#fff3d6', .55), FOAM, '#dcb588', tp=(.4, .4))
        line([(u*.96, v+5) for u, v in roof], [(u-10, v+15) for u, v in lip], b, 1.5, 8, 1, c, PALE, '#b58a5e', o=(0, .9, 0), tp=(.4, .4))
        for i in range(9):
            t9 = i/8; j = min(4, int(t9*5)); e = t9*5-j; X, Y = (lerp(lip[j][n], lip[j+1][n], e) for n in (0, 1)); rr = R(5, 13); dx, dy = R(-4, 22), R(-12, 16); u0, v0 = (lerp(roof[j][n], roof[j+1][n], e) for n in (0, 1))
            a.add(fill(E(lerp(u0, X+dx, mid)*k, foot+lerp(v0+4, (Y+dy)*high, mid)*k, lerp(1, rr, late)*k, lerp(1, rr*.8, late)*k, 7), mix(c, FOAM, early), f'opacity="{ramp(.25, .6, m):.3f}"'))
        for i in range(7): X, Y = R(150, 215), -R(60, 175); a.add(fill(E(lerp(W, X, mid)*k, foot+lerp(-40, Y*high, mid)*k, R(1.6, 4)*k, None, 6), FOAM, f'opacity="{ramp(.55, .95, m)*.9:.3f}"'))
        if extra: extra(a, t, Z, m, on, high)
    return draw

def dog(a, t, Z, m, on, high):
    """With its head out of the window. Later on, a seal"""
    e = ramp(.1, .8, m); D = [(-212,-116),(-214,-138),(-222,-156),(-216,-172),(-200,-178),(-186,-172),(-170,-164),(-158,-156),(-162,-148),(-180,-146),(-186,-132),(-186,-116)]; S = [(-300,-4),(-296,-30),(-290,-52),(-280,-68),(-264,-74),(-250,-68),(-240,-58),(-234,-50),(-240,-44),(-254,-40),(-258,-24),(-256,-4)]
    a.add(fill(curve(Z(blend(D, S, e))), mix('#a9744a', '#4b5a66', e))); a.shade(curve(Z(blend(D, S, e))), mix('#5b3426', '#26323f', e), Z([lerp_p((-224, -130), (-306, -20), e)])[0], Z([lerp_p((-176, -160), (-250, -56), e)])[0], .9)
    a.add(brush(Z(blend([(-212,-172),(-222,-158),(-220,-138)], [(-292,-46),(-294,-30),(-296,-14)], e)), 11, mix('#5b3426', '#26323f', e), taper=(.8, .5)), fill(E(*Z([lerp_p((-160, -154), (-236, -51), e)])[0], 4.5), INKY), fill(E(*Z([lerp_p((-190, -164), (-262, -62), e)])[0], 3), INKY))
def lerp_p(p, q, t): return lerp(p[0], q[0], t), lerp(p[1], q[1], t)

def broken(a, t, Z, m, on, high):
    """Her, on the face of the wave: the water breaks her in pieces"""
    o = ramp(113.5, 118, t); w = ramp(116, 122, t)
    rows = [(-196, 20, '#33232f'), (-187, 25, '#33232f'), (-178, 22, BLOND)]+[(-169+i*9, (22, 25, 26, 25, 24)[i], (BLOND, '#c79a58')[i % 2]) for i in range(5)]+[(-124+i*9, 27+i*1.6, ('#2f2838', '#443a4e')[i % 2]) for i in range(10)]
    for i, (v, h, c) in enumerate(rows):
        dx = math.sin(i*1.9)*lerp(3, 17, w)+(9 if i % 4 == 0 else 0)*w; h *= lerp(1, .82+.2*math.sin(i*2.7), w); u = 24+dx-(v+110)*.1; y = (v+30)*high*.6-14; h *= .92
        a.add(brush(Z([(u-h, y+2), (u-h*.3, y-1.5), (u+h*.3, y+1.5), (u+h, y-1)]), 9.4*lerp(1, .8, w), c, f'opacity="{o*.88:.3f}"', (.7, .7)))

# ─── Two figures ───
def bend(p, q, l1, l2, side):
    """Where the knee or the elbow is"""
    d = max(1e-3, math.dist(p, q)); e = min(d, (l1+l2)*.998); x = (l1*l1-l2*l2+e*e)/(2*e); h = math.sqrt(max(0, l1*l1-x*x)); ux, uy = (q[0]-p[0])/d, (q[1]-p[1])/d
    return p[0]+ux*x-uy*h*side, p[1]+uy*x+ux*h*side

SKIN1, SKIN2, VEST, VESTD, TROU, TROUD = '#d79f74', '#b97a58', '#5b6a86', '#262b42', '#4a5670', '#262b42'
STAND = dict(hip=(0, -82), lean=0, l=(-27, -9), r=(28, -9), kl=-1, kr=1, hl=(-34, 44), hr=(34, 44), el=1, er=-1, head=0, tie=(-1, .1), hair=.5, board=(0, 0, 62), wheel=1, spray=0, lift=0, flip=1, spin=1)
# What he does when somebody moves him. These are drawn as if they were later seconds of the song, one after the other:
# play.ts knows their numbers, and stage.ts mixes them with what he does by himself. `flip` and `spin` turn the board, as a cosine.
AIR = dict(hip=(0, -60), lean=3, l=(-27, -12), r=(28, -12), hl=(-50, -30), hr=(52, -32), el=-1, er=1, hair=1.3, tie=(-.8, -.7), board=(0, -4, 62))
TUCK = {**AIR, 'hip': (0, -74), 'l': (-25, -30), 'r': (27, -32), 'hl': (-52, -40), 'hr': (54, -42)}
MOVES = [
  dict(hip=(4, -79), lean=8, hl=(-38, 30), hr=(38, 20)), dict(hip=(10, -76), lean=15, l=(-24, 1), r=(25, -9), hl=(28, 34), hr=(-30, 36), el=-1, er=1), dict(hip=(15, -74), lean=20, l=(-66, 0), r=(25, -9), hl=(-50, 20), hr=(50, 4), hair=.9, tie=(-1, -.1)),
  dict(hip=(11, -77), lean=14, l=(-58, -24), r=(25, -9), hl=(-46, 24), hr=(44, 14), hair=1, tie=(-1, -.1)), dict(hip=(4, -79), lean=8, hl=(-38, 30), hr=(38, 20), hair=.9),                                                   # 0-4 he pushes with one foot
  dict(hip=(-12, -75), lean=-13, l=(-31, -4), r=(25, -22), hl=(-48, -10), hr=(50, 2), el=-1, er=1, board=(-2, -13, 62), hair=.1, tie=(.3, .7)),                                                                                # 5 the tail brakes
  dict(hip=(-2, -52), lean=17, hl=(-46, 30), hr=(34, 40), el=1), dict(hip=(-3, -76), lean=2, l=(-29, -4), r=(26, -24), hl=(-36, -52), hr=(38, -54), el=-1, er=1, board=(0, -19, 62), hair=.1, tie=(-.3, .9)),                     # 6 down, 7 up
  AIR, {**TUCK, 'flip': 0}, {**TUCK, 'flip': -1}, {**TUCK, 'flip': 0}, AIR, {**TUCK, 'spin': .08}, {**TUCK, 'spin': -1}, {**TUCK, 'spin': .08}, AIR,                                                                             # 8 in the air, 8-12 the board rolls over, 12-16 it goes round
  dict(hip=(0, -80), lean=3, hl=(-52, -6), hr=(54, -8), el=-1, er=1, hair=1.2, tie=(-.5, -1)), dict(hip=(-2, -48), lean=13, hl=(-54, 14), hr=(54, 10), el=-1, er=1, hair=.2, tie=(-.6, .6)),                                       # 17 he looks for the ground, 18 he is down
  dict(hip=(-13, -74), lean=-21, l=(-29, -7), r=(24, -24), hl=(-36, -48), hr=(56, -16), el=-1, er=1, head=12, board=(-2, -14, 62), tie=(.5, .6)), dict(hip=(10, -70), lean=23, l=(-27, -20), r=(28, -7), hl=(-58, -14), hr=(30, -50), el=-1, er=1, head=-12, board=(2, 11, 62), tie=(-1, .6)),  # 19, 20 he nearly falls
  dict(hip=(-3, -62), lean=-9, hl=(-58, -18), hr=(56, 6), el=-1, er=1, hair=1, tie=(-1, -.2)), dict(hip=(4, -60), lean=9, hl=(-56, 8), hr=(58, -20), el=-1, er=1, hair=1, tie=(-1, .1))]                                          # 21, 22 along a bench
SEAS = dict(l=(-34, -9), r=(34, -9), wheel=0, spray=.9); WAIR = {**AIR, 'l': (-33, -12), 'r': (34, -12), 'board': (0, -5, 76), 'wheel': 0, 'spray': .25}; WTUCK = {**WAIR, 'hip': (0, -74), 'l': (-30, -30), 'r': (32, -32)}
WATER_MOVES = [
  {**SEAS, 'hip': (-4, -50), 'lean': 14, 'hl': (-50, 26), 'hr': (40, 34), 'board': (0, 2, 76)}, {**SEAS, 'hip': (-4, -74), 'lean': 0, 'l': (-35, -5), 'r': (32, -26), 'hl': (-40, -50), 'hr': (42, -52), 'el': -1, 'er': 1, 'board': (0, -17, 76), 'spray': 1.5},  # 0 down, 1 up
  WAIR, {**WTUCK, 'spin': .08}, {**WTUCK, 'spin': -1}, {**WTUCK, 'spin': .08}, WAIR,                                                                                                                                               # 2 in the air, 2-6 it goes round
  {**SEAS, 'hip': (0, -78), 'lean': 2, 'hl': (-54, -6), 'hr': (56, -8), 'el': -1, 'er': 1, 'board': (0, 0, 76), 'spray': .3, 'tie': (-.5, -1)}, {**SEAS, 'hip': (-4, -46), 'lean': 12, 'hl': (-56, 12), 'hr': (56, 8), 'el': -1, 'er': 1, 'board': (0, 0, 76), 'spray': 1.9},  # 7, 8 down again
  {**SEAS, 'hip': (-14, -72), 'lean': -22, 'r': (30, -24), 'hl': (-38, -48), 'hr': (58, -16), 'el': -1, 'er': 1, 'board': (-2, -13, 76), 'head': 12}, {**SEAS, 'hip': (10, -66), 'lean': 22, 'l': (-33, -20), 'hl': (-60, -14), 'hr': (32, -50), 'el': -1, 'er': 1, 'board': (2, 11, 76), 'head': -12},  # 9, 10 he nearly falls
  {**SEAS, 'hip': (-24, -50), 'lean': -30, 'l': (-38, -3), 'r': (27, -32), 'hl': (-44, 30), 'hr': (58, -26), 'el': 1, 'er': 1, 'board': (-4, -25, 76), 'spray': 2.3, 'head': 16, 'hair': 1.6}, {**SEAS, 'hip': (8, -56), 'lean': 21, 'l': (-34, -22), 'r': (34, -3), 'hl': (-56, -34), 'hr': (48, 18), 'el': -1, 'er': 1, 'board': (2, 15, 76), 'spray': 1.7, 'hair': 1.3}]  # 11, 12 he turns hard, and the foam flies
def boy(pose):
    p = {**STAND, **pose}; K = 1.78
    def draw(a, t=0):
        Z = lambda l: [(u*K, 690+v*K) for u, v in l]; P = lambda u, v: Z([(u, v)])[0]
        hx, hy = p['hip']; an = math.radians(p['lean']); c, s = math.cos(an), math.sin(an)
        T = lambda u, v: (hx+u*c-v*s, hy+u*s+v*c)        # the trunk, from the hips up
        TT = lambda l: Z([T(*q) for q in l])
        # the board, with its tail up. It grows a little in the water, and there the wheels are not seen
        bx, tilt, half = p['board']; ta = math.radians(tilt); fl, sp = p['flip'], p['spin']; BD = lambda l: Z([(bx+u*sp*math.cos(ta)-v*fl*math.sin(ta), -6+u*sp*math.sin(ta)+v*fl*math.cos(ta)) for u, v in l]); o = p['wheel']
        a.shade(curve(Z([(bx-half-8, 2), (bx-20, -3), (bx+34, -3), (bx+half+18, 2), (bx+30, 8), (bx-30, 8)])), mix('#3b2f3e', DEEP, 1-o), P(0, 9), P(0, -6), .9, .35)
        for u in (-half*.58, half*.56):
            a.add(fill(poly(BD([(u-9, -1), (u+9, -1), (u+6, 5), (u-6, 5)])), '#6d6a70', f'opacity="{o:.2f}"')); q = BD([(u, 5)])[0]; a.add(fill(E(*q, 7.4*K*.8), '#b8443c', f'opacity="{o:.2f}"'), fill(E(q[0]-1.5, q[1]-1.5, 2.7*K), '#f3e2c4', f'opacity="{o:.2f}"'))
        wide = 9*math.sqrt(max(0, 1-fl*fl))  # on its edge, it shows its whole face
        bd = curve([BD([(u, v)])[0] if not e else (BD([(u, v)])[0][0], BD([(u, v)])[0][1]+e*wide*K) for u, v, e in ((-half-6, -13, 0), (-half+6, -5, -.9), (-half*.4, -3.4, -1), (half*.4, -3.6, -1), (half-5, -5, -.9), (half+7, -9, 0), (half+3, -2, .7), (half*.5, 2, 1), (-half*.4, 2.2, 1), (-half-1, -1, .7))]); under = (1-fl)/2; a.add(fill(bd, mix('#efbc22', '#c98a1e', under))); a.shade(bd, '#b0761a', BD([(0, 4)])[0], BD([(0, -5)])[0], .95); a.add(brush(BD([(-half-4, -12), (-half*.4, -4.2), (half*.4, -4.4), (half+5, -9)]), 3.4, mix('#fff0a8', '#8d5a1c', under)))
        # legs
        for side, f, kk in (('l', p['l'], p['kl']), ('r', p['r'], p['kr'])):
            sg = -1 if side == 'l' else 1; h = (hx+sg*8, hy+2); kn = bend(h, f, 40, 38, -kk*1.0); q = limb(Z([(hx+sg*7, hy-5), ((h[0]*.45+kn[0]*.55), (h[1]*.45+kn[1]*.55)), kn, ((kn[0]+f[0])/2, (kn[1]+f[1])/2), (f[0], f[1]+1)]), [21*K, 22*K, 17*K, 17*K, 23*K])
            sh = curve(Z([(f[0]-12, f[1]+3), (f[0]-9, f[1]-4), (f[0]+3, f[1]-4), (f[0]+15, f[1]-1), (f[0]+16, f[1]+4), (f[0]+2, f[1]+5)])); a.add(fill(sh, '#3b2c33'), brush(Z([(f[0]-11, f[1]+4.4), (f[0]+2, f[1]+5), (f[0]+15, f[1]+4)]), 3, '#d9c7a8', taper=(.8, .8)))
            a.add(fill(q, TROU)); xs = sorted((h[0], kn[0], f[0])); a.shade(q, TROUD, P(xs[0]-13, 0), P(xs[2]+9, 0), .95); a.add(brush(Z([(h[0]+8, h[1]+4), (kn[0]+8.5, kn[1]), (f[0]+9, f[1]-4)]), 3.4, '#f0d2a0', 'opacity="0.85"', (.1, .7)), brush(Z([(h[0], h[1]+10), (kn[0]-1, kn[1]), (f[0]-2, f[1]-6)]), 2, '#1f2338', 'opacity="0.7"'))
        # arms: sleeves rolled up over the elbow
        for side in 'lr':
            sg = -1 if side == 'l' else 1; S = T(sg*20, -51); u, v = p['h'+side]; hd = (S[0]+u, S[1]+v); e = bend(S, hd, 30, 31, p['e'+side]); w = lerp_p(e, hd, .3); skin = (SKIN2, SKIN1)[side == 'r']; cl, cd = (('#d5ccc4', '#8d8590'), ('#f6ecd8', '#a99b98'))[side == 'r']
            a.add(fill(limb(Z([e, lerp_p(e, hd, .5), hd]), [9.4*K, 8.2*K, 6*K]), skin)); dx, dy = (hd[0]-e[0])/31, (hd[1]-e[1])/31
            for g in (-.55, -.18, .2, .62): fx, fy = dx*math.cos(g)-dy*math.sin(g), dx*math.sin(g)+dy*math.cos(g); a.add(brush(Z([hd, (hd[0]+fx*7, hd[1]+fy*7), (hd[0]+fx*(14-abs(g)*4), hd[1]+fy*(14-abs(g)*4))]), 3.7*K, skin, taper=(1, .3)))
            q = limb(Z([S, lerp_p(S, e, .55), e, w]), [15*K, 14*K, 13*K, 14*K]); a.add(fill(q, cl)); a.shade(q, cd, P(S[0]-14, max(S[1], e[1])+9), P(S[0]+8, min(S[1], e[1])-6), .9); nx, ny = -dy*7, dx*7; a.add(brush(Z([(w[0]+nx, w[1]+ny), (w[0]+dx*1.5, w[1]+dy*1.5), (w[0]-nx, w[1]-ny)]), 4.4, '#fffaf0', taper=(.8, .8)))
        vs = curve(TT([(-16, 3), (-19, -18), (-25, -40), (-25, -53), (-14, -60), (0, -62), (14, -60), (25, -53), (25, -40), (19, -18), (16, 3), (0, 6)])); a.add(fill(vs, VEST)); a.shade(vs, VESTD, TT([(-26, -20)])[0], TT([(15, -26)])[0], .95)
        a.add(brush(TT([(0, -60), (1, -28), (0, 4)]), 2.6, VESTD, taper=(.7, .7)), brush(TT([(-15, -12), (0, -10), (15, -12)]), 6, '#333b56', taper=(.7, .7)), fill(B(*[v-4 for v in TT([(0, -10)])[0]], 9, 7), '#d9b36a'), brush(TT([(25, -52), (24, -30), (17, 2)]), 4.6, '#ffe9b8'), brush(TT([(-12, -52), (-9, -34), (-11, -18)]), 2, '#8a97ac', 'opacity="0.6"'))
        nk = TT([(0, -57), (1, -66), (2+p['head']*.12, -74)]); a.add(brush(nk, 11*K, SKIN2, taper=(1, .9)), brush(TT([(-12, -60), (0, -65), (13, -60)]), 6*K, '#f6ecd8', taper=(.7, .7)))
        # the tie, over his shoulder
        wx, wy = p['tie']; W = [(-4, -63), (-4+wx*18, -68+wy*8), (-4+wx*34, -62+wy*24), (-4+wx*52, -66+wy*40), (-4+wx*64, -60+wy*50)]; nm = (-wy, wx if wx else 1); n = math.hypot(*nm) or 1; tie = limb(TT(W), [5*K, 7*K, 8*K, 11*K, 9*K]); a.add(fill(tie, '#a93c2c')); a.shade(tie, '#5f2430', TT([W[2]])[0], TT([(W[2][0], W[2][1]-9)])[0], .8)
        # head: hair down to the collar, and only the edge of his cheek
        ha = math.radians(p['head']); hc, hs = math.cos(ha), math.sin(ha); hw = p['hair']; HH = lambda l: TT([(2+(u-2)*hc-(v+68)*hs, -68+(u-2)*hs+(v+68)*hc) for u, v in l])
        a.add(fill(curve(HH([(8, -92), (15, -90), (18.5, -82), (17, -73), (10, -69), (4, -78)])), SKIN1), fill(E(*HH([(9, -80)])[0], 4.6, 6.4), SKIN2)); hr = curve(HH([(-11, -72), (-15, -82), (-12, -94), (-2, -101), (8, -99), (13.5, -91), (11, -83), (10, -74), (11, -66), (5, -62), (-1, -65), (-7, -62), (-16-hw*3, -65)])); a.add(fill(hr, '#6f4a35')); a.shade(hr, '#38262d', HH([(-16, -80)])[0], HH([(8, -84)])[0], .95)
        for q in ([(1, -100), (-7, -86), (-11, -67)], [(3, -100), (0, -83), (-2, -66)], [(5, -100), (7, -84), (6, -66)]): a.add(brush(HH(q), 3.6, '#a87548', taper=(.3, 0)))
        a.add(brush(HH([(3, -100.5), (11, -96), (13.6, -89)]), 3.8, '#ffe2a6')); [a.add(brush(HH(q), 7, '#553629', taper=(1, 0))) for q in ([(-10, -75), (-13-hw*8, -73), (-14-hw*15, -78)], [(-9, -86), (-12-hw*8, -87), (-13-hw*13, -92)], [(-11, -68), (-14-hw*6, -65), (-16-hw*12, -68)])]
        # what the board throws up in the water
        sp = p['spray']
        for i in range(16): u, v = -half+R(-70, 26), R(-3, 7); a.add(brush(Z([(u, v), (u-R(14, 30), v-R(4, 15)*sp-1), (u-R(38, 74), v-R(2, 34)*sp)]), R(5, 13), random.choice([FOAM, FOAM, PALE]), f'opacity="{min(1, sp):.2f}"', (.9, .1)))
        for i in range(12): a.add(fill(E(*P(-half-R(6, 92), -R(2, 46)), R(1.8, 5), None, 6), FOAM, f'opacity="{min(1, sp)*.9:.2f}"'))
    return draw

def her(arm, arm2, head=0, lean=0, blow=0.):
    """From behind, looking at him, who is on her left"""
    def draw(a, t=0):
        K = 1.72; an = math.radians(lean); Z = lambda l: [((u*math.cos(an)-v*math.sin(an))*K, 690+(u*math.sin(an)+v*math.cos(an))*K) for u, v in l]; P = lambda u, v: Z([(u, v)])[0]
        a.shade(curve(Z([(-40, 2), (0, -4), (70, 0), (130, 6), (60, 10), (-20, 8)])), '#3b2f3e', P(-30, 0), P(130, 0), .85, .1)
        for s in (-1, 1): a.add(fill(limb(Z([(s*9, -60), (s*10, -34), (s*11, -4)]), [15*K, 13*K, 11*K]), '#2b2230'), fill(curve(Z([(s*11-9, -5), (s*11+6, -7), (s*11+7, 1), (s*11-6, 2), (s*11-19, 1), (s*11-17, -3)])), '#1f1822'))
        for q, near in ((arm2, 0), (arm, 1)):
            S = (18, -130) if near else (-17, -130); L = limb(Z([S]+q), [17*K, 15*K, 10*K]); a.add(fill(L, '#40374a' if near else '#2a2231')); a.shade(L, '#17131f', P(q[0][0], q[0][1]+12), P(q[0][0], q[0][1]-12), .8)
            h = q[-1]; k = q[0]; d = math.dist(h, k) or 1; dx, dy = (h[0]-k[0])/d, (h[1]-k[1])/d; a.add(fill(E(*P(h[0]+dx*3, h[1]+dy*3), 5*K), SKIN1)); [a.add(brush(Z([(h[0]+dx*3, h[1]+dy*3), (h[0]+dx*9-dy*g*4, h[1]+dy*9+dx*g*4), (h[0]+dx*15-dy*g*8, h[1]+dy*15+dx*g*8)]), 3.1*K, SKIN1, taper=(1, .3))) for g in (-.8, -.1, .6)]
        ct = curve(Z([(-17, -140), (-25, -130), (-24, -100), (-28, -66), (-38, -28), (-14, -24), (8, -23), (37+blow*8, -28), (29, -66), (24, -100), (25, -130), (16, -140)])); a.add(fill(ct, '#40374a')); a.shade(ct, '#17131f', P(38, 0), P(-14, 0), .95); a.shade(ct, '#b08f94', P(-36, 0), P(-14, 0), .8)
        [a.add(brush(Z(q), 2.6, c)) for q, c in (([(4, -86), (6, -58), (9, -26)], '#17131f'), ([(-9, -84), (-13, -58), (-19, -28)], '#6d5f74'), ([(17, -84), (20, -58), (26, -30)], '#17131f'))]; a.add(brush(Z([(-24, -90), (0, -86), (25, -91)]), 7, '#2a2231', taper=(.9, .9)))
        ha = math.radians(head); HH = lambda l: Z([(u*math.cos(ha)-(v+146)*math.sin(ha), -146+u*math.sin(ha)+(v+146)*math.cos(ha)) for u, v in l])
        a.add(brush(Z([(0, -134), (0, -142), (-1, -150)]), 11*K, SKIN2, taper=(1, 1)), fill(curve(HH([(-10, -170), (-16, -164), (-17, -154), (-11, -147), (-3, -152)])), SKIN1))
        b = blow*7; hr = curve(HH([(-9, -172), (-13, -158), (-15+b*.3, -138), (-19+b, -112), (-13+b, -97), (-3+b, -92), (8+b, -96), (18+b, -110), (16+b*.4, -136), (15, -158), (10, -172), (0, -178)])); a.add(fill(hr, BLOND)); a.shade(hr, BLONDD, HH([(20, -130)])[0], HH([(-8, -136)])[0], .95)
        for i in range(8): a.add(brush(HH([(-7+i*2.4, -172), (-12+i*3.6+b*.4, -136), (-14+i*4+b, -98)]), 3, ('#8d5f38', '#f3d79c')[i % 2], taper=(.3, .1)))
        bt = curve(HH([(-15, -168), (-20, -177), (-12, -188), (3, -191), (18, -185), (22, -175), (15, -167), (0, -170)])); a.add(fill(bt, '#33232f')); a.shade(bt, '#150e18', HH([(20, -170)])[0], HH([(-6, -184)])[0], .9); a.add(brush(HH([(-17, -178), (-8, -188), (6, -190)]), 3.4, '#a98290'), brush(HH([(2, -190), (3, -195), (6, -197)]), 5, '#33232f', taper=(1, 1)))
    return draw

def kid(a, x, y, k, top, bottom, hair, pose=0, face=1):
    """A child of the school yard, from behind"""
    P = lambda u, v: (x+face*u*k, y+v*k); L = lambda l: [P(*p) for p in l]
    legs = ([(-7, -50), (-9, -26), (-9, -4)], [(7, -50), (9, -26), (9, -4)]) if pose != 1 else ([(-5, -50), (-20, -34), (-30, -14)], [(6, -50), (18, -30), (12, -6)])
    a.shade(E(x+12*k, y, 40*k, 6*k), '#3b2f3e', (x-20*k, 0), (x+54*k, 0), .8, .1)
    for l in legs: a.add(fill(limb(L(l), [15*k, 12*k, 9*k]), bottom), fill(E(*P(l[-1][0]+4, l[-1][1]+2), 9*k, 5*k), '#33293a'))
    b = curve(L([(-14, -48), (-16, -74), (-15, -96), (0, -102), (15, -96), (16, -74), (14, -48)])); ob(a, b, top, mix(top, '#2b2233', .6), P(-18, 0), P(12, 0))
    arms = {0: ([(-14, -94), (-22, -72), (-19, -52)], [(14, -94), (22, -72), (19, -52)]), 1: ([(-14, -94), (-32, -84), (-40, -66)], [(14, -94), (30, -100), (42, -112)]), 2: ([(-14, -94), (-28, -114), (-22, -138)], [(14, -94), (28, -114), (22, -138)])}[pose]
    for l in arms: a.add(fill(limb(L(l), [12*k, 10*k, 7*k]), mix(top, '#2b2233', .18)), fill(E(*P(*l[-1]), 5*k), SKIN1))
    a.add(fill(E(*P(0, -106), 6*k, 8*k), SKIN2)); h = curve(L([(-14, -112), (-16, -126), (-9, -139), (4, -141), (15, -132), (16, -117), (9, -106), (-6, -106)])); ob(a, h, hair, mix(hair, '#1f1822', .7), P(-16, 0), P(12, 0))

# ─── The panorama, from the back to the front ───
def field(f, y0, y1, keys, colors, shades=()):
    """A band that goes from side to side: the sky, the road, the pavement. Each shade: colours, from what height to what height, and how strong"""
    THINGS.append({'f': f, 'y': [y0, y1], 'k': list(keys), 'c': list(colors), 'sh': [{'c': c if isinstance(c, list) else [c], 'y': y, 'a': a if isinstance(a, list) else [a]} for c, y, a in shades]})
def strokes(n, x0, x1, y0, y1, f, street, water, **more):
    """Marks on the ground that end as the lines of the water, a few in each thing so that they can wait their turn"""
    r = random.Random(int(f*100)+n)
    for i in range(n):
        x, y = x0+(x1-x0)*(i+r.random())/n, r.uniform(y0, y1); deep = (y-386)/304
        def draw(a, t, y=y, deep=deep):
            m = sea(t); w = ramp(.15, 1, m); l = R(30, 95)*deep; c, o = random.choice(street); c1 = random.choice(water); up = R(3, 9)*deep; st = random.choice([(1, 0), (.7, .5), (.4, 1.3)])
            a.add(brush(blend([(-l*.45*st[0], y+7*st[1]), (0, y+R(-1, 1)), (l*.45*st[0], y-7*st[1])], [(-l, y+up*.3), (-l*.1, y-up), (l, y+up*.4)], w), lerp(R(1.6, 3), R(4, 9)*max(.5, deep), w), mix(c, c1, ramp(0, .7, m)), f'opacity="{lerp(o, .85, w):.2f}"'))
        thing(f, x, draw, MELT, **more)

SMOKE = [89.5, 91.8, 93.2, 95, 98, 101.5, 105, 109, 114]
def puff(dx, up, size, late=0.):
    def draw(a, t):
        grow = ramp(91.4+late, 94.6+late, t); pale = ramp(94, 102, t); low = ramp(98.5, 107, t); foam = ramp(102, 112, t); n = 11; s = size*lerp(.12, 1, grow)*lerp(1, 1.25, pale)
        ph = R(0, 6); rad = [R(.74, 1.2) for _ in range(n)]; cx, cy = lerp(dx*.35, dx, grow)+low*dx*.5, lerp(664, up, grow); cy = lerp(cy, 668+R(-20, 26), low)
        sx, sy = s*lerp(1.15, 2.1, low), s*lerp(.84, .1, low); pts = [(cx+math.cos(ph+i*2*math.pi/n)*sx*rad[i], cy+math.sin(ph+i*2*math.pi/n)*sy*rad[i]) for i in range(n)]
        o = ramp(89.6+late, 92+late, t)*lerp(.93, .8, pale); c = mix('#b9a8a4', FOAM, max(pale*.45, foam)); d = curve(pts); a.add(fill(d, c, f'opacity="{o:.3f}"')); a.shade(d, mix('#6f5b68', '#7fb5b3', foam), (cx, cy+sy*1.1), (cx-sx*.1, cy-sy*.35), .85*o, 0); a.shade(d, '#fff3d8', (cx-sx*.7, cy-sy), (cx, cy), .8*o, 0)
        for i in range(3):  # the turns of the smoke
            q = ph+i*2.1; r0 = .5; arc = [(cx+math.cos(q+j*.5)*sx*r0, cy+math.sin(q+j*.5)*sy*r0) for j in range(5)]; a.add(brush(arc, size*.055*lerp(.3, 1, grow), mix('#8d7a80', '#a9d3c6', foam), f'opacity="{o*.6:.3f}"', (.1, .1)))
    return draw

def bird(dx, y, k, rise):
    """A pigeon that eats from the ground, flies away when she shouts, and is a gull when there is sea"""
    def draw(a, t):
        fly = ramp(92.5+rise, 94+rise, t); far = ramp(92.5+rise, 100+rise, t); white = ramp(98, 108, t); flap = math.sin(t*2.6+rise*9) if fly else 0; X, Y = lerp(0, dx, far), lerp(y, 150+rise*120, far)+math.sin(t*.7+rise*5)*14*fly; k1 = k*lerp(1, .8, far); Z = lambda l: [(X+u*k1, Y+v*k1) for u, v in l]; c = mix('#6f7486', '#f5eedb', white)
        a.add(fill(curve(Z(blend([(-26, -10), (-12, -20), (4, -22), (14, -32), (22, -32), (26, -26), (18, -16), (8, -8), (-10, -5)], [(-30, -3), (-14, -8), (6, -10), (18, -11), (26, -9), (32, -5), (20, -1), (4, 2), (-14, 2)], fly))), c))
        for s, cc in ((1, mix(c, '#2b2233', .3)), (-1, c)): a.add(fill(limb(Z(blend([(4, -20), (-10, -16), (-24, -8)], [(6, -7), (s*4-10, -26-24*flap-s*4), (s*8-34, -30-46*flap)], fly)), [11*k1, 10*k1, 2*k1]), cc))
        a.add(fill(E(*Z([(30-4*(1-fly), lerp(-27, -5, fly))])[0], 3*k1, 1.6*k1), '#e0954a'))
    return draw
BIRDS = [69, 92.4, 93.2, 94, 95, 96, 97.2, 98.6, 100, 101.6, 103.4, 105, 107, 109, 111.5, 114, 117, 120, 124, 128.5]

def meter_buoy(a, t):
    m = sea(t); w = ramp(.1, .9, m)
    a.shade(E(8, 654, 26, 5), '#3b2f3e', (-12, 0), (34, 0), .8*(1-w), 0)
    q = [(-4, 652), (-4, 600), (-4, 552), (4, 552), (4, 600), (4, 652)]; b = [(-40, 654), (-37, 626), (-9, 566), (9, 566), (37, 626), (40, 654)]; d = poly(blend(q, b, w)); a.add(fill(d, mix('#6d6a70', '#b8544a', w))); a.shade(d, mix('#3b3442', '#6b1f2a', w), (lerp(6, 30, w), 0), (lerp(-4, -14, w), 0), .9)
    a.add(brush(blend([(-4, 610), (0, 611), (4, 610)], [(-40, 630), (0, 634), (40, 630)], w), lerp(3, 10, w), mix('#6d6a70', '#f3e6cc', w), taper=(1, 1)))
    h = [(-15, 552), (-17, 520), (-13, 500), (0, 492), (13, 500), (17, 520), (15, 552)]; g = [(-10, 566), (-9, 554), (-8, 545), (0, 540), (8, 545), (9, 554), (10, 566)]; d = curve(blend(h, g, w)); a.add(fill(d, mix('#7d8088', '#e9dfc6', w))); a.shade(d, '#3b3442', (18, 0), (-6, 0), .85)
    a.add(fill(E(0, lerp(514, 549, w), lerp(9, 5, w), lerp(8, 5, w)), mix('#e9dfc6', '#f3c987', w)), brush(blend([(0, 516), (2, 512), (5, 508)], [(-1, 550), (0, 548), (1, 546)], w), 2, '#b8443c'))
    for i in range(3): a.add(brush([(-44+i*10, 652+i*4), (0, 647+i*4), (46-i*8, 653+i*4)], 6, FOAM, f'opacity="{ramp(.4, .9, m)*.9:.2f}"'))

def lamp_sail(a, t):
    """A street lamp that ends as the mast of a boat, far away"""
    m = sea(t); w = ramp(.12, .92, m); F = 532; L = lambda p, q: blend(p, q, w)
    a.add(brush(L([(0, F), (1, F-140), (0, F-290)], [(0, F-14), (1, F-74), (0, F-136)]), lerp(9, 4, w), mix('#5b5a62', '#7a5a45', w), taper=(1, .7)))
    s1 = L([(0, F-290), (12, F-304), (40, F-306), (62, F-300), (40, F-298), (12, F-292)], [(4, F-134), (20, F-104), (44, F-58), (56, F-30), (30, F-24), (5, F-22)]); a.add(fill(curve(s1), mix('#5b5a62', '#f3e6cc', w))); a.shade(curve(s1), mix('#3b3442', '#c08a72', w), (60, 0), (lerp(20, 10, w), 0), .8)
    s2 = L([(54, F-302), (66, F-306), (84, F-300), (80, F-292), (66, F-290), (54, F-293)], [(-5, F-120), (-12, F-90), (-30, F-46), (-42, F-28), (-22, F-24), (-6, F-22)]); a.add(fill(curve(s2), mix('#f6e3b0', '#dfc9a8', w)))
    hl = L([(-10, F), (-9, F-16), (-7, F-32), (7, F-32), (9, F-16), (10, F), (4, F+2), (-4, F+2)], [(-44, F-6), (-50, F-16), (-30, F-17), (20, F-17), (58, F-20), (42, F-5), (16, F-1), (-22, F-1)]); a.add(fill(curve(hl), mix('#4b4a55', '#8c3b36', w))); a.shade(curve(hl), '#2b2233', (0, F), (0, F-18), .7)
    a.add(brush([(-60, F+1), (0, F-4), (70, F+1)], 5, FOAM, f'opacity="{ramp(.4, .9, m):.2f}"'))

def yard(a, t):
    """The bars where children climb"""
    F = 566; c, l = '#5e7a83', '#a9bdb8'
    a.shade(E(30, F, 190, 14), '#3b2f3e', (-160, 0), (220, 0), .7, .1)
    for i in range(7): an = math.pi*i/6; x = math.cos(an)*150; a.add(brush([(x, F+(6 if i in (2, 3, 4) else 0)), (x*.86, F-78), (x*.44, F-134), (0, F-152)], 6, c if i % 2 else '#4b626c', taper=(1, .8)))
    for r, y in ((146, 42), (124, 84), (80, 126)): a.add(brush([(-r, F-y), (-r*.5, F-y+7), (0, F-y+9), (r*.5, F-y+7), (r, F-y)], 5.5, c, taper=(.9, .9)), brush([(-r, F-y-1.6), (-r*.5, F-y+5), (0, F-y+7), (r*.5, F-y+5)], 1.8, l))
    kid(a, 62, F-96, .86, '#b8443c', '#4a5670', '#3a2a2c', 2); kid(a, 196, F+4, .9, '#e6cf96', '#5e3440', '#8a5a36', 0)
def swings(a, t):
    F = 562; c = '#7a5a55'
    a.shade(E(170, F, 230, 10), '#3b2f3e', (-40, 0), (400, 0), .6, .1)
    for x, s in ((0, 1), (340, -1)): a.add(brush([(x-34, F), (x-6, F-120), (x+4, F-226)], 9, c, taper=(1, .9)), brush([(x+44, F), (x+20, F-120), (x+4, F-226)], 9, '#5b464a', taper=(1, .9)))
    a.add(brush([(-10, F-226), (170, F-224), (354, F-226)], 10, c, taper=(1, 1)), brush([(-10, F-230), (170, F-228), (354, F-230)], 3, '#d9a98a', taper=(1, 1)))
    for x, d in ((90, 26), (176, -4), (262, 0)): a.add(*[brush([(x+o, F-222), (x+o+d*.6, F-130), (x+o+d, F-44)], 2.6, '#4b4550', taper=(1, 1)) for o in (-15, 15)], fill(poly([(x-20+d, F-46), (x+20+d, F-46-d*.1), (x+20+d, F-39-d*.1), (x-20+d, F-39)]), '#8a5a36'))
    kid(a, 262, F-34, .92, '#7f9cb0', '#5b4152', '#c79a58', 2)
def hoop(a, t):
    F = 556; a.add(brush(Q(0, F, 0, F-250, 4), 10, '#6d6a70', taper=(1, 1)), brush([(0, F-210), (24, F-226), (44, F-226)], 7, '#6d6a70', taper=(1, 1))); q = poly([(38, F-286), (52, F-292), (52, F-196), (38, F-202)]); a.add(fill(q, '#efe4cd')); a.shade(q, '#a99a86', (54, 0), (38, 0), .7); a.add(brush([(52, F-216), (76, F-214), (100, F-217)], 5, '#d0603c', taper=(1, 1))); [a.add(brush([(x, F-214), (x*.6+30, F-192), (x*.4+44, F-172)], 1.8, '#f3e6cc', taper=(1, 1))) for x in range(56, 100, 8)]
    kid(a, 150, F+16, .95, '#5e7a6c', '#3f4a5a', '#2f2329', 1, -1); a.add(fill(E(96, F-104, 12), '#d0713f')); a.shade(E(96, F-104, 12), '#7a3430', (106, F-94), (90, F-110), .9)

def school_bag(a, t):
    """What somebody dropped on the pavement. He jumps over it: the places are also in components/encounter/strange-boy/game.ts"""
    a.shade(E(12, 690, 62, 9), '#3b2f3e', (-40, 0), (74, 0), .85, .1)
    a.add(brush([(-14, 634), (-10, 614), (8, 612), (14, 632)], 6, '#5e2830', taper=(1, 1)))
    d = curve([(-36, 688), (-42, 662), (-37, 638), (-18, 628), (12, 627), (34, 636), (42, 662), (37, 688), (0, 691)]); a.add(fill(d, '#b0503f')); a.shade(d, '#5e2830', (-44, 0), (22, 0), .95)
    q = curve([(-38, 646), (-20, 627), (12, 626), (36, 642), (34, 660), (0, 667), (-34, 661)]); a.add(fill(q, '#c9745a')); a.shade(q, '#6f3438', (-40, 668), (10, 634), .8)
    for x in (-15, 15): a.add(brush([(x, 650), (x+1, 664), (x, 677)], 6, '#e6d6bb', taper=(1, .9)), fill(B(x-5, 667, 10, 8), '#d9b36a'))
    a.add(brush([(14, 627), (30, 634), (39, 650)], 3.4, '#ffe2b0'), brush([(38, 680), (58, 686), (66, 680), (56, 674)], 5, '#5e2830', taper=(1, .6)))
def ball(a, t):
    a.shade(E(12, 690, 34, 7), '#3b2f3e', (-20, 0), (44, 0), .85, .1); q = E(0, 666, 24); a.add(fill(q, '#d0713f')); a.shade(q, '#7a3430', (-20, 686), (10, 654), .95)
    a.add(brush([(-22, 660), (0, 668), (23, 662)], 2.6, '#5e2830', taper=(.8, .8)), brush([(3, 642), (-4, 664), (4, 689)], 2.6, '#5e2830', taper=(.8, .8)), brush([(4, 645), (15, 650), (20, 660)], 3.4, '#ffd9a0'))
def lunch_box(a, t):
    a.shade(E(10, 690, 52, 8), '#3b2f3e', (-36, 0), (62, 0), .85, .1); a.add(brush([(-12, 650), (-10, 638), (10, 638), (12, 650)], 5, '#4b4550', taper=(1, 1)))
    q = poly([(-36, 650), (36, 648), (37, 689), (-37, 690)]); a.add(fill(q, '#5e7f86')); a.shade(q, '#314a58', (-40, 0), (26, 0), .95); a.add(brush([(-36, 662), (0, 661), (36, 661)], 3, '#efe4cd', taper=(1, 1)), fill(B(-5, 657, 10, 9), '#d9b36a'), brush([(-20, 650), (10, 649), (35, 649)], 3, '#d5dccf'))
    a.add(fill(curve([(-20, 684), (-16, 670), (-2, 676), (10, 668), (24, 684)]), '#e6cf96'))

def panorama():
    ks = [69, 90, 103, 112, 120, 128.5]
    field(0, -70, 420, ks, ['#c9cfc4', '#dcc9a6', '#e6c594', '#eec78f', '#e9b08a', '#b98a94'], [
        (['#8fa3ad', '#93a1a4', '#8da4ab', '#7fa0ab', '#7d8ea6', '#5b6488'], [-60, 330], [.95, 0]), (['#f3e2c0', '#f3d9a6', '#fbe3b0', '#ffe6ad', '#ffd79a', '#f0b08a'], [430, 190], [.8, 0])])
    def sun(a, t): y = lerp(112, 330, ramp(96, 126, t)); a.glow((560, y), 330, '#fff0c9', .95, 300); a.add(fill(E(560, y, 38, None, 14), '#fffaea'))
    thing(0, 0, sun, [69, 96, 100, 104, 108, 112, 116, 120, 124, 128.5], follow=1, still=1)
    r = random.Random(8)
    for i in range(13):
        x, y, w, h = -900+i*250+r.uniform(-60, 60), r.uniform(34, 236), r.uniform(120, 300), r.uniform(16, 42)
        def cloud(a, t, w=w, y=y, h=h):
            d = curve([(-w, y+4), (-w*.6, y-h*.3), (-w*.25, y-h*.42), (0, y-h), (w*.24, y-h*.8), (w*.42, y-h*.3), (w*.8, y-h*.1), (w*1.1, y+5), (w*.3, y+9), (-w*.4, y+9)]); c = lambda *q: (q[0] if t < 80 else q[1] if t < 112 else q[2]); a.add(fill(d, c('#e9e0cd', '#f0dcb8', '#d9a49a'), 'opacity="0.85"')); a.shade(d, c('#a3b0b0', '#b8aaa4', '#8c7590'), (0, y+12), (0, y-h*.6), .8); a.shade(d, c('#fffaf0', '#fff0d0', '#ffd9a8'), (w*.5, y-h*1.2), (0, y), .8)
        thing(.05, x, cloud, [69, 104, 126], still=1)
    # what is behind the houses: a town first, and then the coast
    r = random.Random(4)
    for i in range(21):
        x, w, h = -960+i*106+r.uniform(-20, 20), r.uniform(60, 120), r.uniform(70, 230); c = r.choice(['#b9bcb2', '#aeb4b0', '#c4bfae', '#b4aea6'])
        def tower(a, t, w=w, h=h, c=c, i=i):
            a.add(fill(B(0, 420-h, w, h), c)); a.shade(B(0, 420-h, w, h), '#8d9aa0', (w, 0), (0, 0), .7)
            if i % 3 == 0: a.add(fill(poly([(w*.3, 420-h), (w*.36, 396-h), (w*.64, 396-h), (w*.7, 420-h)]), mix(c, '#7a7f86', .5)))
            if i % 4 == 1: a.add(brush(Q(w*.5, 420-h, w*.5, 380-h, 2), 3, '#8d9aa0'))
            for X in range(10, int(w)-10, 17):
                for Y in range(int(430-h), 412, 24): a.add(fill(B(X, Y, 8, 12), '#e9dcb8' if (X*Y+i) % 5 == 0 else '#95a3a8', 'opacity="0.75"'))
        thing(.12, x, tower, liquid=420, still=1)
    field(.3, 392, 530, [69, 98, 102, 107, 112, 118, 128.5], ['#c3b9a6', '#cbb797', '#c9b795', '#a9bba9', '#7fafac', '#74a3a8', '#7d8ba4'], [(['#a99a92', '#ab9a88', '#a89c8c', '#6d9a9c', '#46808c', '#3b7488', '#4a5a80'], [540, 400], [.9, .1]), ('#fff0c9', [388, 430], [[0, 0], [0, 0], [0, 0], [.4, 0], [.8, 0], [.8, 0], [.6, 0]])])
    strokes(70, -700, 3800, 398, 512, .3, [('#c3b9a6', 0)], [PALE, '#cfe0d0', '#5f9aa0'])
    def path(a, t):
        m = ramp(107, 116, t); g = ramp(118, 128, t)
        for i in range(30): z = i/29; y = 396+z*z*110; w = lerp(16, 74, z)*R(.6, 1.3); x = 560+R(-1, 1)*lerp(14, 90, z)+math.sin(t*.8+i*2.1)*7; a.add(brush([(x-w, y), (x, y-2-2*z), (x+w, y+1)], lerp(3, 8, z), mix('#fff3cf', '#ffc79a', g), f'opacity="{m*.85:.2f}"'))
    thing(0, 0, path, [105, 107, 109, 111, 113, 115, 117, 119, 121, 123, 125, 127, 128.5], follow=1, still=1)
    def coast(a, t):
        d = curve([(-420, 404), (-300, 388), (-160, 372), (-20, 352), (110, 344), (260, 350), (420, 338), (640, 330), (900, 318), (1300, 306), (1300, 412), (400, 412), (-200, 410)]); a.add(fill(d, '#7d8794')); a.shade(d, '#4f5a72', (0, 416), (0, 330), .9); a.shade(d, '#f0c39a', (-200, 330), (120, 400), .7)
        for i in range(60): x = R(-120, 1250); y = 404-(x+420)*.052-R(0, 16); h = R(14, 30); a.add(fill(poly([(x-6, y+8), (x, y-h), (x+6, y+8)]), random.choice(['#4f5f68', '#5b6b70', '#445366'])))
        a.add(fill(poly([(-196, 372), (-190, 312), (-174, 312), (-168, 372)]), '#f3e6cc')); a.shade(poly([(-196, 372), (-190, 312), (-174, 312), (-168, 372)]), '#9b8578', (-166, 0), (-190, 0), .8); a.add(fill(B(-192, 298, 20, 14), '#4b3a48'), fill(poly([(-194, 298), (-182, 286), (-170, 298)]), '#8c3b36'), fill(E(-182, 305, 5), '#ffe9b0')); a.glow((-182, 305), 50, '#ffe9b0', .8)
        for x, w in ((-130, 40), (-80, 30), (-20, 36)): y = 372-(x+200)*.12; a.add(fill(B(x, y-20, w, 24), '#efe4cd'), fill(poly([(x-4, y-20), (x+w/2, y-38), (x+w+4, y-20)]), '#7a4f4c')); a.add(fill(B(x+8, y-12, 7, 9), '#f3c987'))
    thing(.14, 1890, coast, [0], still=1)

    # the other side of the street
    shops_at = [(-880, 'flats', 340, 150), (1250, 'flats', 350, 132), (1785, 'diner', 470, 262), (2270, 'record', 370, 176), (2650, 'laundry', 420, 246), (3200, 'garage', 400, 300), (3710, 'shed', 320, 356)]
    thing(.44, -390, school, liquid=FOOT, step=16)
    for x, kind, w, top in shops_at: thing(.44, x, lambda a, t, kind=kind, w=w, top=top: shops(a, kind, w, top), liquid=FOOT, step=14)
    for x, h in ((-462, 330), (-1010, 300), (1212, 290), (1750, 240), (3120, 300), (3660, 270), (4130, 250)): thing(.45, x, lambda a, t, h=h: tree(a, 0, FOOT+3, h), liquid=FOOT+3, step=13)
    # the shadows on the wall of the school: his is a child's, with a school bag, and there are three big ones
    KID = [69, 72, 74.5, 77, 79.3, 80.6, 82, 83.6, 85.5, 87.5]
    def small(a, t):
        w = math.sin(t*2.2)*8; duck = ramp(78.4, 79.6, t)*(1-ramp(82.4, 83.8, t)); up = ramp(83, 85, t)
        shadow_kid(a, 0, 524+duck*8, 1.18-.24*duck, True, w-8*duck, [([(-20, -98), (lerp(-40, -24, duck), lerp(-104, -112, duck)-14*up), (lerp(-62, -8, duck), lerp(-112, -146, duck)-34*up)], 10), ([(20, -98), (lerp(40, 24, duck), lerp(-104, -112, duck)-14*up), (lerp(62, 8, duck), lerp(-112, -146, duck)-34*up)], 10)], .66*(1-ramp(85.6, 87.4, t)))
    big = cam(80.8)*.44+230
    def bullies(a, t):
        b = ramp(77, 79.6, t)*(1-ramp(82.6, 85, t))
        for x, s, l in ((-132, 1.72, 16), (128, 1.85, -16), (212, 1.62, -20)):
            f = 1 if x < 0 else -1; near = [(f*20, -98), (f*lerp(30, 46, b), -88), (f*lerp(28, 74, b), lerp(-52, -84, b))]; other = [(-f*20, -98), (-f*31, -76), (-f*lerp(28, 18, b), -56)]; shadow_kid(a, x, 526, s, False, l*b, [(other, 11), (near, 11)], .56*(1-ramp(83.5, 86.5, t)))
    thing(.44, 230, small, KID, follow=1, still=1); thing(.44, big, bullies, [69, 77, 78.4, 79.6, 81, 82.6, 84, 85, 87], still=1)
    field(.6, 518, 740, [69, 82, 92, 100, 103.5, 107.5, 112, 118, 128.5], ['#a99d95', '#a3978f', '#988d88', '#978c86', '#86908a', '#5b8f93', '#418392', '#3a7c8e', '#46658a'], [(['#7d7278', '#7a7078', '#6d6570', '#6a6370', '#5a6672', '#356676', '#2a6276', '#255a70', '#33456e'], [660, 540], [.9, .05]), (['#e6d6bb', '#e6d6bb', '#d9c3a0', '#d9c3a0', '#c9d0b8', '#b4dac6', '#b4dac6', '#c9dcc0', '#e0a99a'], [512, 548], [.75, 0])])
    def kerb(a, t): a.add(brush(Q(-10, 521, 270, 521, 4, .6), 7, '#d9cbb2', taper=(1, 1)), brush(Q(-10, 527, 270, 527, 4, .6), 4, '#6d6570', taper=(1, 1)))
    for i in range(17): thing(.44, -900+i*260, kerb, liquid=528)
    # lines of the games on the yard, that end as the lines of the road, and then as foam
    def dash(a, t):
        m = sea(t); w = ramp(.1, .9, m); a.add(brush(blend([(-64, 583), (0, 583), (64, 583)], [(-104, 586), (-10, 576), (110, 587)], w), lerp(6, 11, w), mix('#efe4cd', FOAM, w), 'opacity="0.92"', (lerp(1, .1, w), lerp(1, .1, w))))
    for i in range(31): thing(.65, -640+i*232, dash, MELT)
    strokes(104, -600, 6600, 534, 640, .65, [('#7d7278', .8), ('#c3b6aa', .6), ('#6d6570', .7)], [PALE, FOAM, '#5f9aa0', '#2f6f80'])
    thing(.56, -330, hoop); thing(.57, 170, yard); thing(.56, 640, swings)
    thing(.6, 1130, lambda a, t: (kid(a, 0, 574, .98, '#d9a56a', '#4a5670', '#5b3426', 1), kid(a, 92, 580, .94, '#7f6a8a', '#5b4a55', '#2f2329', 1, -1), a.add(brush([(-42, 474), (46, 590), (130, 480)], 3, '#efe4cd', taper=(1, 1)))))
    for i, x in enumerate((1590, 2120, 2700, 3260, 3900)): thing(.5, x, lamp_sail, MELT)
    # the far lane
    for x, kind, c, c2, hi in ((1980, 'sedan', '#7d8a94', '#434c60', .8), (2450, 'van', '#c9b48c', '#7a5f55', 1.15), (2930, 'beetle', '#a9584a', '#5e2c36', .7), (3400, 'wagon', '#b3b8a6', '#666a68', 1), (3960, 'sedan', '#6f8a86', '#3b5560', 1.25), (4460, 'beetle', '#d9cdb4', '#8c7f7a', .7), (5000, 'van', '#7a6a78', '#443a50', 1.1), (5560, 'sedan', '#8aa0a0', '#4a606a', .85)):
        thing(.56, x, ride(kind, c, c2, .74, hi, foot=560, tint=.08), MELT, rigid=1)
    # the near lane, with the benches of the yard
    for x, kind, c, c2, hi, bench, extra in ((-300, 'sedan', '#8fa3ad', '#4d5b6c', 1, 1, None), (330, 'sedan', '#8fa3ad', '#4d5b6c', 1, 1, None), (950, 'beetle', '#d9cdb4', '#8d7c74', .8, 1, None), (1570, 'sedan', '#b0503f', '#5e2830', 1, 1, None), (2230, 'wagon', '#5e7f86', '#314a58', 1.2, 1, dog), (2850, 'beetle', '#cfc2a6', '#86756e', .72, 1, None), (3440, 'sedan', '#6b7f96', '#38445e', 1.05, 1, None), (4080, 'van', '#c9745a', '#6f3438', 1.4, 0, None), (4640, 'beetle', '#8fa58f', '#4c6460', .7, 0, None), (5150, 'van', '#8fa3ad', '#4d5b6c', 1.45, 0, broken), (5840, 'sedan', '#a4917c', '#5b4a4c', .8, 0, None), (6420, 'wagon', '#6b7f96', '#38445e', 1.1, 0, None), (7000, 'beetle', '#cfc2a6', '#86756e', .8, 0, None)):
        keys = ([84.5, 86.8, 89.2, 91.5] if bench else [])+MELT+([113.5, 118, 122] if extra is broken else []); thing(.74, x, ride(kind, c, c2, 1, hi, bool(bench), extra), sorted(keys), rigid=1)
    HERE = cam(97)
    for dx, up, s, l in ((150, 560, 92, 0), (210, 470, 104, .5), (95, 500, 84, .8), (260, 590, 86, .3), (180, 400, 84, 1.2), (40, 610, 70, .9), (320, 520, 74, 1.4), (240, 380, 62, 1.8)): thing(.96, HERE*.96, puff(dx, up, s, l), SMOKE)

    # the pavement
    field(1, 640, 960, [69, 90, 100, 103.5, 107.5, 112, 118, 128.5], ['#d6c7ae', '#d2bf9f', '#d2bd9a', '#bfbf9f', '#7fb0a6', '#4a93a0', '#3b8294', '#4d6c92'], [(['#a08f88', '#9d8a80', '#9d8a80', '#7f8c86', '#3f7f88', '#1f5a72', '#1b4f68', '#2b3862'], [800, 660], [.9, 0]), (['#f3e6cc', '#f3e0b8', '#f3e0b8', '#ecebcf', '#cfe9d6', '#bfe3d2', '#c9e0c9', '#e9b4a0'], [636, 676], [.75, 0])])
    def edge(a, t):
        m = sea(t); w = ramp(.05, .9, m); j = R(-7, 7); a.add(brush(blend(Q(-12, 643, 212, 643, 4, .5), [(-30, 645), (40, 638+j), (100, 645), (160, 639-j), (232, 645)], w), lerp(8, 13, w), mix('#efe0c4', FOAM, w), taper=(lerp(1, .5, w), lerp(1, .5, w))), brush(blend(Q(-12, 651, 212, 651, 4, .5), [(-20, 658), (40, 652+j), (100, 660), (160, 653-j), (222, 659)], w), lerp(4, 6, w), mix('#8c7f7c', '#8fcabd', w), taper=(1, 1)))
        if t is not None: a.add(brush(blend([(100, 648), (92, 700), (80, 770)], [(180, 690), (90, 684), (-10, 694)], w), lerp(3, 6, w), mix('#a08f88', '#a9d8c8', w), 'opacity="0.85"', (lerp(1, .1, w), lerp(1, .1, w))))
    for i in range(54): thing(1, -950+i*200, edge, MELT)
    strokes(132, -900, 9900, 664, 756, 1, [('#a08f88', .6), ('#e9dcc2', .6), ('#b8a898', .7)], [PALE, FOAM, '#6fb0ad', '#2b6b7e'])
    def chalk(a, t):
        c = ['#f6efe0', '#e9b0a8', '#f3e2a8']; x = 0
        for i, two in enumerate((0, 0, 1, 0, 1, 0)):
            for y0, y1 in (((664, 698), (698, 734)) if two else ((680, 716),)):
                s = lambda y: x-(y-690)*.32; a.add(*[brush(q, 4.4, c[i % 3], 'opacity="0.8"', (.8, .6)) for q in (Q(s(y0), y0, s(y0)+66, y0, 3, .8), Q(s(y1), y1, s(y1)+70, y1, 3, .8), Q(s(y0), y0, s(y1), y1, 3, .8), Q(s(y0)+66, y0, s(y1)+70, y1, 3, .8))])
            x += 70
    thing(1, 700, chalk, step=8); thing(1, 2050, lambda a, t: [a.add(brush([(math.cos(i*.9)*(34-i*2.2)*1.5, 712+math.sin(i*.9)*(34-i*2.2)*.42), (math.cos(i*.9+.45)*(33-i*2.2)*1.5, 712+math.sin(i*.9+.45)*(33-i*2.2)*.42), (math.cos(i*.9+.9)*(32-i*2.2)*1.5, 712+math.sin(i*.9+.9)*(32-i*2.2)*.42)], 4.4, '#e9b0a8', 'opacity="0.8"', (.9, .9))) for i in range(13)])
    for x in (2790, 3330, 3900, 4470, 5250, 6300, 7500, 8500): thing(.97, x, meter_buoy, MELT, rigid=1)

    # she waits a little further on, and stays there
    arms = {'down': ([(24, -106), (20, -82)], [(-26, -108), (-24, -84)]), 'out': ([(4, -112), (-24, -120)], [(-40, -118), (-62, -128)]), 'up': ([(-2, -138), (-28, -156)], [(-42, -132), (-64, -150)]), 'give': ([(10, -108), (-14, -104)], [(-36, -108), (-54, -102)])}
    SHE = [(69, 'down', 0, 0, .2), (90.6, 'down', 0, 0, .3), (91.4, 'out', -6, -3, .6), (92.5, 'up', -10, -7, 1), (94.4, 'up', -8, -6, .9), (96.6, 'give', -3, -3, .5), (99.8, 'give', -2, -1, .3), (101.4, 'down', 9, 1, .2), (104, 'down', 12, 1, .4), (106, 'down', -4, 0, .8), (112, 'down', -6, 0, 1)]
    look = {t: (*arms[p], h, l, b) for t, p, h, l, b in SHE}
    thing(1, HERE+352, lambda a, t: her(*look[t])(a, t), [q[0] for q in SHE], ease=1, rigid=1, her=1)
    for i, (x, dx, y, k) in enumerate(((60, 420, 712, .95), (128, 640, 700, .9), (196, 300, 726, 1), (252, 780, 706, .85), (420, 560, 722, .95), (470, 900, 698, .85))): thing(.9, HERE*.9+x+110, bird(dx+500, y, k, i*.17), BIRDS, still=1)

    W1, W2 = dict(hl=(-52, -20), hr=(54, -26), el=-1, er=1), dict(hl=(-50, -4), hr=(56, -8), el=-1, er=1)
    ride_l = dict(hip=(-3, -78), lean=-9, l=(-28, -9), r=(28, -9), tie=(-1, -.1), hair=1, board=(0, -2, 62), **W1); ride_r = dict(hip=(4, -72), lean=11, l=(-28, -9), r=(28, -9), tie=(-1, .1), hair=.8, board=(0, 2, 62), head=-6, **W2)
    surf = dict(hip=(-9, -60), lean=0, l=(-34, -9), r=(34, -9), hl=(-54, -22), hr=(50, 6), el=-1, er=1, tie=(-1, -.2), hair=1.2, board=(0, 0, 76), wheel=0, spray=1)
    LIFE = [(69, ride_l), (71.2, ride_r), (73.2, {**ride_l, 'hl': (-44, -38), 'hr': (46, -40)}), (75.2, {**ride_r, 'hip': (0, -66)}),
      (77.2, dict(hip=(0, -76), lean=4, hl=(10, 26), hr=(-12, 24), el=1, er=-1, head=16, hair=.4, tie=(-.7, .3))),                                   # he holds on to himself
      (79.3, dict(hip=(2, -80), lean=-3, hl=(6, -20), hr=(26, 40), el=-1, er=-1, head=-12, hair=.5)), (80.4, dict(hip=(-3, -80), lean=4, hl=(-30, 40), hr=(-4, -24), el=1, er=1, head=12, hair=.5)), (81.6, dict(hip=(3, -78), lean=-4, hl=(8, -22), hr=(28, 38), el=-1, er=-1, head=-8, r=(30, -9), hair=.6)),  # he can't keep still
      (83.2, {**ride_r, 'hip': (2, -62), 'lean': 20}), (85.4, dict(hip=(0, -84), lean=-6, hl=(-40, -44), hr=(42, -46), el=-1, er=1, hair=1.1, board=(0, -9, 62), l=(-27, -7), r=(27, -14), tie=(-1, -.3))), (87.6, ride_l), (89.6, {**ride_r, 'lean': 2}),
      (91.4, dict(hip=(-8, -80), lean=-10, hl=(-46, 6), hr=(48, 0), el=-1, er=1, hair=.2, tie=(-.4, .5), board=(4, -8, 62), l=(-22, -9), r=(28, -14))),
      (93, dict(hip=(-16, -82), lean=-7, l=(-44, -2), r=(16, -9), hl=(-30, 44), hr=(28, 44), el=1, er=-1, hair=0, tie=(-.1, 1), board=(14, 0, 62))), (96.4, dict(hip=(-16, -83), lean=-2, l=(-44, -2), r=(16, -9), hl=(-30, 44), hr=(30, 43), el=1, er=-1, hair=0, tie=(-.1, 1), head=0, board=(14, 0, 62))),
      (97.6, dict(hip=(-15, -82), lean=1, l=(-44, -2), r=(16, -9), hl=(-46, 2), hr=(46, 0), el=1, er=-1, hair=0, tie=(-.1, 1), head=9, board=(14, 0, 62))), (100.6, dict(hip=(-15, -82), lean=0, l=(-44, -2), r=(16, -9), hl=(-45, 4), hr=(45, 2), el=1, er=-1, hair=0, tie=(-.1, 1), head=11, board=(14, 0, 62))),
      (102, dict(hip=(-4, -78), lean=12, l=(-48, -3), r=(14, -9), hl=(-30, 30), hr=(38, 30), el=1, er=-1, hair=.3, tie=(-.7, .5), board=(12, 0, 62))), (103.2, dict(hip=(8, -72), lean=20, l=(-62, -16), r=(16, -9), hl=(-42, 12), hr=(46, 16), el=1, er=-1, hair=.8, tie=(-1, .2), board=(10, 0, 62))),
      (104.8, {**ride_l, 'hip': (0, -74), 'lean': 6}), (107, {**ride_r, 'wheel': .75, 'spray': .15, 'board': (0, 0, 65)}), (109.6, {**surf, 'hip': (2, -66), 'lean': 6, 'wheel': .3, 'spray': .5, 'board': (0, 0, 70)}), (112, surf), (114.4, {**surf, 'hip': (-5, -66), 'lean': -17, 'hl': (-56, -4), 'hr': (52, -34)}), (117, {**surf, 'hip': (-12, -57), 'lean': 3, 'hr': (48, 14)}),
      (119, {**surf, 'hip': (-7, -68), 'lean': -8, 'head': 8, 'hl': (-48, 10), 'hr': (50, -6)}), (121.6, {**surf, 'hip': (2, -72), 'lean': -4, 'spray': .8}), (124.4, {**surf, 'hip': (-2, -76), 'lean': 5, 'spray': .5, 'hl': (-50, -14), 'hr': (52, -18)}), (128.5, {**surf, 'hip': (0, -80), 'lean': -3, 'spray': .35, 'hl': (-46, 6), 'hr': (48, 2)})]
    poses = {**dict(LIFE), **{200+i: m for i, m in enumerate(MOVES)}, **{300+i: m for i, m in enumerate(WATER_MOVES)}}; thing(1, 0, lambda a, t: boy(poses[t])(a, t), list(poses), follow=1, ease=1, rigid=1, me=1, step=9)
    for dx, up, s, l in ((168, 632, 60, .4), (236, 650, 52, 1), (110, 662, 46, 1.5)): thing(1.02, HERE*1.02, puff(dx, up, s, l), SMOKE)
    # On the pavement where he rides. They go at the end so that nothing else changes, and stage.ts puts them in front of him or behind.
    for x, what in ((620, school_bag), (1240, ball), (1700, lunch_box), (2210, ball), (2560, school_bag)): thing(1, x, what, step=8, drop=1)

if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); panorama()
    data = json.dumps({'from': FROM, 'to': TO, 'road': [round(v) for v in ROAD], 'things': THINGS}, separators=(',', ':'))
    (out/'panorama.json').write_text(data, encoding='utf-8'); import gzip
    print(len(THINGS), 'things,', sum(len(t.get('s', [])) for t in THINGS), 'shapes,', len(data)//1024, 'KB,', len(gzip.compress(data.encode()))//1024, 'KB compressed')
