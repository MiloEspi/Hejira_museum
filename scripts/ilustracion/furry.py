"""“Furry Sings the Blues”: a street that can be walked, and the room behind one of its doors.
python scripts/ilustracion/furry.py public/illustrations/furry [names] (needs Chrome, Pillow and numpy)
Every picture is one thing of components/encounter/furry/street.ts: a front, a sign, a tree, a bed. One unit is one centimetre,
except for what says otherwise. To look at it quickly: --draft writes PNG.
The street is Beale as the Historic American Buildings Survey photographed it: from Fourth Street, looking west.
So the sun of the afternoon is at the far end: the fronts on the right take it, and those on the left are in the shade."""
import concurrent.futures, os, pathlib, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ref_f import *

INK2 = '#2a2029'
class Sheet(Art):
    """Each shade is only as big as what it shades, or the browser would take minutes"""
    def svg(s):
        out = super().svg(); full = f'<filter id="grain" x="0" y="0" width="{s.w}" height="{s.h}" filterUnits="userSpaceOnUse"'
        assert full in out
        return out.replace(full, '<filter id="grain"')
    def inside(s, d, f):
        s.k += 1; n = f'c{s.k}'; s.defs.append(f'<clipPath id="{n}"><path d="{d}"/></clipPath>'); s.group(f'clip-path="url(#{n})"', f)

def mix(a, b, t):
    p, q = [[int(c[i:i+2], 16) for i in (1, 3, 5)] for c in (a, b)]
    return '#%02x%02x%02x' % tuple(round(x+(y-x)*t) for x, y in zip(p, q))
def Q(x0, y0, x1, y1, n=4, wob=1.4):
    """A straight line that a hand has drawn"""
    return [(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n+(R(-wob, wob) if 0 < i < n else 0)) for i in range(n+1)]
def st(a, p, w, c, t=(.9, .9), o=1): a.add(brush(p, w, c, f'opacity="{o}"' if o < 1 else '', t))
def bx(x, y, w, h, j=0): return poly([(x+R(-j, j), y+R(-j, j)), (x+w+R(-j, j), y+R(-j, j)), (x+w+R(-j, j), y+h+R(-j, j)), (x+R(-j, j), y+h+R(-j, j))])

class Tone:
    """What the light does on one side of the street. `sun` is 0 when it comes from the left of the drawing, and 1 from the right"""
    def __init__(s, lit): s.lit = lit; s.sun = 0 if lit else 1
    def __call__(s, c, k=0):
        """A colour of the street on that side"""
        return mix(c, '#ffd9a6', .1+k) if s.lit else mix(c, '#54506a', .34-k)
    def across(s, x, w): return ((x, 0), (x+w, 0)) if s.sun else ((x+w, 0), (x, 0))
RIGHT, LEFT = Tone(True), Tone(False)
SHADE = '#3c2f3c'

def solid(a, T, x, y, w, h, c, j=0, dark=None, rim=True):
    """A flat thing with its shadow side and the edge that takes the light"""
    d = bx(x, y, w, h, j); p, q = T.across(x, w); a.add(fill(d, T(c))); a.shade(d, dark or mix(T(c), SHADE, .62), p, q, .8)
    if rim: e = x+1.5 if not T.sun else x+w-1.5; st(a, Q(e, y+2, e, y+h-2, 3, .5), min(4, max(2, w*.03)), mix(T(c), '#ffe3b4' if T.lit else '#c3b4b6', .7))
    return d

def bricks(a, T, x, y, w, h, c, some=.34):
    """A brick wall: a tone, its stains, and the few bricks that an eye picks out"""
    d = bx(x, y, w, h); base = T(c); a.add(fill(d, base))
    hues = [mix(base, k, t) for k, t in [('#2f232c', .22), ('#2f232c', .36), ('#f0c69a', .2), ('#b5564a', .2), ('#5e5a70', .2)]]
    for r in range(int(h/11)):
        yy = y+r*11+2; xx = x+(13 if r % 2 else 0)-26
        while xx < x+w:
            if random.random() < some:
                l, e = max(x, xx+1.4), min(x+w, xx+24.4)
                if e-l > 5: a.add(fill(poly([(l, yy+R(-.6, .6)), (e, yy+R(-.6, .6)), (e+R(-1, 1), yy+8.4), (l+R(-1, 1), yy+8.4)]), random.choice(hues)))
            xx += 26
    p, q = T.across(x, w); a.shade(d, mix(base, SHADE, .75), p, (q[0]*.75+p[0]*.25, 0), .75); a.shade(d, mix(base, SHADE, .8), (0, y+h+20), (0, y+h*.62), .7)
    if T.lit: a.shade(d, '#ffd09a', q, ((p[0]+2*q[0])/3, 0), .42)
    for _ in range(int(w/90)):  # what the rain has brought down
        X = R(x+10, x+w-20); W = R(10, 34); a.shade(bx(X, y, W, h*R(.3, .8)), mix(base, SHADE, .8), (0, y), (0, y+h*R(.35, .8)), .5)
    return d

def dentils(a, T, x, y, w, c, h=46, n=26):
    """The cornice, with its little teeth and the shadow it throws"""
    a.shade(bx(x, y+h, w, 60), SHADE, (0, y+h-6), (0, y+h+58), .85); base = T(c); lo = mix(base, SHADE, .6)
    a.add(fill(bx(x, y+h*.36, w, h*.7), lo)); k = w/round(w/n)
    for i in range(round(w/k)): solid(a, T, x+i*k+3, y+h*.4, k*.5, h*.5, c, .7)
    a.add(fill(bx(x-7, y, w+14, h*.42, 1), base)); a.shade(bx(x-7, y, w+14, h*.42), lo, (0, y+h*.44), (0, y), .8); st(a, Q(x-7, y+2, x+w+7, y+2, 8), 4, mix(base, '#ffe9c4' if T.lit else '#cbbcbc', .7))

def grainwood(a, T, x, y, w, h, c, up=True):
    """A sheet of plywood, or a plank: its veins, its nails and the weather"""
    solid(a, T, x, y, w, h, c, 1.6); base = T(c); dk, lt = mix(base, '#4b3436', .45), mix(base, '#fff0d0', .35)
    for _ in range(int((w if up else h)/9)+1):
        o = R(.25, .7); l = random.choice([dk, dk, lt])
        if up: X = R(x+4, x+w-4); y0 = R(y+3, y+h*.6); y1 = min(y+h-3, y0+R(.3, .8)*h); st(a, [(X, y0), (X+R(-3, 3), (y0+y1)/2), (X+R(-2, 2), y1)], R(1.2, 2.4), l, (.1, .1), o)
        else: Y = R(y+3, y+h-3); x0 = R(x+3, x+w*.5); x1 = min(x+w-3, x0+R(.4, .8)*w); st(a, [(x0, Y), ((x0+x1)/2, Y+R(-2, 2)), (x1, Y+R(-1, 1))], R(1.2, 2.2), l, (.1, .1), o)
    if up and w > 50 and h > 70: X, Y = R(x+18, x+w-18), R(y+25, y+h-25); a.add(fill(E(X, Y, 5, 8), dk), fill(E(X, Y, 2.4, 4), mix(dk, INK2, .4)))
    for X in (x+6, x+w-6):
        for Y in (y+6, y+h-6): a.add(fill(E(X, Y, 1.7), mix(dk, INK2, .5)))

def opening(a, T, x, y, w, h, kind, arch=0, frame='#cbbba6', stone='#b7a796'):
    """A window of the upper floor. `arch` is how much it rises in the middle"""
    top = [(x+w*i/8, y-arch*math.sin(math.pi*i/8)) for i in range(9)]; hole = poly(top+[(x+w, y+h), (x, y+h)]); ring = poly([(px+(px-x-w/2)*.2, py-13) for px, py in top]+[(x+w*1.1, y+12), (x+w, y+12)]+top[::-1]+[(x, y+12), (x-w*.1, y+12)])
    a.add(fill(ring, T(stone))); a.shade(ring, mix(T(stone), SHADE, .6), *T.across(x, w), .8)
    if arch: a.add(fill(poly([(x+w*.43, y-arch-17), (x+w*.57, y-arch-17), (x+w*.54, y-arch+4), (x+w*.46, y-arch+4)]), T(stone, .12)))
    a.add(fill(hole, T('#2f2832')))
    def fillin():
        if kind == 'planks':
            n = max(3, int(h/26))
            for i in range(n): j = R(-5, 5); yy = y-arch*.5+(h+arch*.5)*(i+.1)/n; e = (h+arch*.5)/n*.8; d = poly([(x-3, yy+j), (x+w+3, yy-j), (x+w+3, yy+e-j), (x-3, yy+e+j)]); c = T(random.choice(['#b79a7c', '#9d8470', '#c7ae8c', '#8b7567'])); a.add(fill(d, c)); a.shade(d, mix(c, SHADE, .6), *T.across(x, w), .7); st(a, Q(x, yy+j+2, x+w, yy-j+2), 2, mix(c, '#fff0d0', .5)); st(a, Q(x+4, yy+e*.6+j, x+w-8, yy+e*.6-j), 1.4, mix(c, SHADE, .5), (.1, .1))
        elif kind == 'ply':
            m = w*R(.44, .56); grainwood(a, T, x+2, y-arch, m-3, h+arch-2, '#b89d7f'); grainwood(a, T, x+m+1, y-arch, w-m-2, h+arch-2, '#a98f77')
        elif kind == 'bricked':
            bricks(a, T, x, y-arch, w, h+arch, '#8f7a72', .5)
        else:
            # old glass, with the sky in it and one pane gone
            g = bx(x, y-arch, w, h+arch); a.add(fill(g, T('#525a6b'))); a.shade(g, '#e7c7a2' if T.lit else '#8f8c9f', (x, y-arch), (x+w*.7, y+h*.7), .75)
            if kind == 'curtain':
                d = curve([(x+4, y-arch), (x+w*.52, y-arch), (x+w*.4, y+h*.35), (x+w*.2, y+h*.62), (x+4, y+h*.7)]); a.add(fill(d, T('#a86d5c'))); a.shade(d, SHADE, (x+w*.5, 0), (x, 0), .7)
            if kind == 'broken':
                cx, cy = x+w*R(.3, .6), y+h*.28; a.add(fill(poly([(cx+math.cos(t)*w*R(.12, .3), cy+math.sin(t)*w*R(.14, .4)) for t in [i*.7 for i in range(9)]]), T('#241d26')))
                for t in (0.4, 1.9, 3.3, 4.6): st(a, [(cx, cy), (cx+math.cos(t)*w*.24, cy+math.sin(t)*w*.3), (cx+math.cos(t+.1)*w*.42, cy+math.sin(t+.1)*w*.5)], 1.6, T('#d9d2cc'), (.6, 0), .7)
            for p in ([(x+w/2, y-arch), (x+w/2, y+h)], [(x, y+h*.48), (x+w, y+h*.48)]): st(a, Q(*p[0], *p[1]), 6, T(frame), (1, 1))
            for p in ([(x+3, y-arch*.3), (x+3, y+h)], [(x+w-3, y-arch*.3), (x+w-3, y+h)], [(x, y+h-3), (x+w, y+h-3)]): st(a, Q(*p[0], *p[1]), 7, T(frame), (1, 1))
    a.inside(hole, fillin); a.shade(hole, INK2, (0, y-arch-4), (0, y+h*.34), .7)
    solid(a, T, x-w*.1, y+h, w*1.2, 12, stone, 1); a.shade(bx(x-w*.08, y+h+12, w*1.16, 24), SHADE, (0, y+h+10), (0, y+h+36), .8)

def painted(a, x, y, s, size, c, extra='', worn=.5, font='Georgia, serif', wide=None):
    """Letters that somebody painted by hand, and the sun has been eating"""
    a.k += 1; n = f'w{a.k}'; w = wide or len(s)*size*.75
    a.defs.append(f'<filter id="{n}" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".09 .05" numOctaves="3" seed="{a.k}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5 0 0 {-.95-worn*2.1:.2f}" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>')
    fit = f'textLength="{wide}" lengthAdjust="spacingAndGlyphs"' if wide else ''
    a.add(f'<text x="{x}" y="{y}" font-size="{size}" fill="{c}" text-anchor="middle" font-family="{font}" filter="url(#{n})" {fit} {extra}>{s}</text>')

def poster(a, T, x, y, w, h, c, words=(), rot=0):
    a.add(f'<g transform="rotate({rot} {x} {y})">'); d = poly([(x, y), (x+w, y+R(-2, 2)), (x+w-2, y+h*.8), (x+w*.7, y+h), (x+2, y+h-4)]); a.add(fill(d, T(c))); a.shade(d, mix(T(c), SHADE, .6), (x, y+h), (x+w*.4, y), .7)
    for i, (s, z, k) in enumerate(words): text(a, x+w/2, y+z[1], s, z[0], T(k), 'font-weight="bold"')
    a.add('</g>')

def litter(a, T, x0, x1, y, n):
    for _ in range(n):
        x, s = R(x0, x1), R(3, 11); a.add(fill(poly([(x, y), (x+s*.5, y-s*R(.3, .9)), (x+s*1.6, y-s*R(.2, .7)), (x+s*2, y)]), T(random.choice(['#d8cbb8', '#8f7b70', '#6d5f63', '#b9a48f', '#a2664f']))))
    for _ in range(n//2):
        x = R(x0, x1)
        for t in (-.5, 0, .45): h = R(9, 26); st(a, [(x, y+1), (x+t*h*.4, y-h*.6), (x+t*h, y-h)], 2.4, T(random.choice(['#8a8258', '#6f6b4c', '#a99b68'])), (1, 0))

def pipe(a, T, x, y0, y1, c='#8a7d78'):
    solid(a, T, x, y0, 11, y1-y0, c); [solid(a, T, x-3, y, 17, 7, c) for y in range(int(y0)+50, int(y1), 170)]; solid(a, T, x-8, y0-22, 27, 26, c, 1)

def pilaster(a, T, x, y, w, h, c):
    """An iron column of the old shops, with the paint coming off"""
    solid(a, T, x, y, w, h, c, .8); solid(a, T, x-4, y, w+8, 16, c); solid(a, T, x-4, y+h-34, w+8, 34, c)
    for _ in range(5): X, Y = R(x+2, x+w-8), R(y+24, y+h-50); a.add(fill(curve([(X, Y), (X+R(3, 7), Y-4), (X+R(5, 9), Y+R(6, 22)), (X+1, Y+R(8, 20))]), mix(T(c), SHADE, .55)))

def boarded_shop(a, T, x, y, w, h, c, bays, door=None):
    """The ground floor of a closed shop: columns, the band where its name was, and wood where the glass was"""
    a.add(fill(bx(x, y, w, h), T('#3a3038'))); k = w/bays
    for i in range(bays):
        X = x+i*k+13
        if door == i:
            solid(a, T, X, y+52, k-26, h-52, '#4b3b42', 0); solid(a, T, X+10, y+64, k-46, h-80, '#7c6a63', 0); a.add(fill(bx(X+20, y+76, k-66, 92), T('#39323d'))); st(a, Q(X+20, y+180, X+k-46, y+180), 4, T('#b5a08c')); a.add(fill(E(X+k-48, y+h*.58, 5), T('#c9a45e'))); grainwood(a, T, X+6, y+h*.62, k-40, 22, '#a98f77', False)
        else:
            n = 2 if k > 150 else 1
            for j in range(n): grainwood(a, T, X+j*(k-26)/n+1, y+52+R(0, 5), (k-26)/n-2, h-104, random.choice(['#b59a7d', '#a48b76', '#bda588', '#94806f']))
            solid(a, T, X, y+h-50, k-26, 50, '#6a5a5c')
        a.add(fill(bx(X, y+14, k-26, 34), T('#5d5862')))  # the little panes over the glass
        for q in range(4): solid(a, T, X+q*(k-26)/4+2, y+17, (k-26)/4-4, 28, random.choice(['#867f86', '#a59a94', '#4c4650', '#c2ae92']), 0, rim=False)
    for i in range(bays+1): pilaster(a, T, min(x+i*k-10, x+w-20) if i else x, y, 20, h, c)
    a.shade(bx(x, y, w, 90), INK2, (0, y-4), (0, y+86), .75)

def band(a, T, x, y, w, h, c):
    d = solid(a, T, x, y, w, h, c, 1); st(a, Q(x, y+2, x+w, y+2, 8), 4, mix(T(c), '#fff0d0', .55)); st(a, Q(x, y+h-1, x+w, y+h-1, 8), 5, mix(T(c), SHADE, .7)); a.shade(bx(x, y+h, w, 26), SHADE, (0, y+h-2), (0, y+h+26), .85)
    return d

# ───────── The left side, in the shade ─────────

def tailor():
    """Eggleston’s, on the corner of Fourth: in the photograph of the survey the name can still be read, and the shop is an empty hole"""
    a = Sheet(1200, 860, 21); T = LEFT; bricks(a, T, 0, 0, 1200, 500, '#8a6257'); dentils(a, T, 0, 14, 1200, '#9c8578')
    for x, k in [(90, 'planks'), (300, 'ply'), (510, 'planks'), (720, 'broken'), (930, 'ply')]: opening(a, T, x, 150, 150, 200, k, 0)
    st(a, Q(0, 436, 1200, 436, 9), 14, T('#a68f7e')); band(a, T, 0, 470, 1200, 62, '#ab9c86'); boarded_shop(a, T, 0, 532, 640, 328, '#a4998c', 4, 2)
    # his shop: a thin board over the door, with the name, and nobody inside. It is at the far end, next to the shoe shine
    a.add('<g transform="translate(640 0)">')
    a.add(fill(bx(0, 532, 560, 328), T('#93877c'))); d = bx(0, 532, 560, 328); a.shade(d, SHADE, (0, 870), (0, 540), .7)
    for x, w, c in [(14, 104, '#a99a86'), (400, 150, '#b59a7d')]: grainwood(a, T, x, 620, w, 226, c)
    hole = bx(130, 612, 256, 248); a.add(fill(hole, '#1c161e')); a.shade(hole, '#5d4a50', (386, 860), (250, 640), .55)
    # inside: his dummy, with a jacket half made, still pinned
    st(a, [(262, 846), (262, 790), (262, 748)], 7, '#6f5a55'); st(a, [(232, 850), (262, 838), (292, 850)], 6, '#6f5a55')
    ob(a, curve([(236, 758), (228, 716), (222, 684), (238, 664), (254, 658), (270, 658), (286, 664), (302, 684), (296, 716), (290, 758), (262, 766)]), '#8d7a74', '#352a33', (222, 0), (276, 0), '#cbb3a0', (304, 0), (280, 0)); a.add(fill(curve([(254, 660), (256, 644), (268, 644), (270, 660), (262, 664)]), '#c3ab98')); st(a, [(262, 664), (260, 710), (263, 762)], 2.4, '#2a2029')
    for x, y in [(244, 690), (246, 706), (249, 722), (280, 694), (282, 712)]: st(a, [(x-5, y), (x, y-1), (x+5, y+1)], 1.8, '#efe3cf', (.8, .8))
    sh = band(a, T, 6, 548, 548, 60, '#d6c8ad'); painted(a, 280, 592, 'EGGLESTON, THE TAILOR', 40, '#3f3541', 'font-weight="bold"', .24, "'Arial Narrow', Arial, sans-serif", 500)
    solid(a, T, 392, 620, 10, 226, '#6a5a5c'); poster(a, T, 24, 660, 56, 74, '#d9c9a9', [('DANCE', (15, 24), '#7d3336'), ('SAT.', (18, 48), '#3a2f38')], -4)
    a.add('</g>'); pipe(a, T, 636, 60, 850); litter(a, T, 6, 1180, 857, 34)
    return a

def shine():
    """Low and white, with the wall where the shoes were shined"""
    a = Sheet(800, 520, 22); T = LEFT; d = bx(0, 30, 800, 490); a.add(fill(d, T('#c6bcae'))); a.shade(d, SHADE, (0, 540), (0, 200), .7); a.shade(d, SHADE, (0, 0), (560, 0), .55)
    for x in range(0, 800, 100):  # big square tiles of the forties
        st(a, Q(x, 34, x, 210, 3), 2.4, T('#81767b')); [st(a, Q(x, y, x+100, y, 2), 2.4, T('#81767b')) for y in (92, 150)]
        if random.random() < .5: a.add(fill(bx(x+3, 95, 94, 52), T(random.choice(['#b5aca3', '#d2c8b8']))))
    a.add(fill(poly([(400, 150), (497, 152), (494, 208), (430, 206), (404, 186)]), T('#6f6468')))  # one tile has come off
    band(a, T, 0, 14, 800, 26, '#a59a92'); band(a, T, 0, 208, 800, 40, '#8c4a45'); painted(a, 180, 237, 'SHOE SHINE', 28, T('#f1dfbd'), 'font-weight="bold" letter-spacing="3"', .3)
    boarded_shop(a, T, 400, 248, 400, 272, '#b3a79b', 2, 1)
    wall = bx(0, 248, 400, 272); a.add(fill(wall, T('#7e8d87'))); a.shade(wall, SHADE, (0, 540), (0, 270), .75)
    # an old hand painted this shoe on the wall
    sh = curve([(90, 396), (92, 350), (124, 344), (150, 362), (196, 378), (244, 390), (258, 412), (250, 422), (150, 424), (128, 418), (92, 424)]); a.add(f'<path d="{sh}" fill="{T("#4b3338")}" opacity=".8"/>'); st(a, [(118, 352), (150, 372), (206, 392), (246, 402)], 5, T('#d9b98f'), (.1, .1)); st(a, Q(90, 424, 256, 424), 7, T('#2e252d')); st(a, [(126, 362), (142, 356)], 3, T('#e8d6b4')); st(a, [(136, 370), (152, 363)], 3, T('#e8d6b4'))
    for t in (.3, .8, 1.3): st(a, [(270+math.cos(t)*18, 366-math.sin(t)*18), (270+math.cos(t)*30, 366-math.sin(t)*30), (270+math.cos(t)*44, 366-math.sin(t)*44)], 4, T('#f1dfbd'), (.6, .1))
    for _ in range(26): x, y = R(6, 392), R(256, 500); a.add(fill(curve([(x, y), (x+R(4, 12), y-R(2, 6)), (x+R(8, 18), y+R(4, 12)), (x+R(1, 6), y+R(6, 14))]), T(random.choice(['#a7b0a6', '#5c6b69', '#938a84']))))
    litter(a, T, 0, 790, 517, 26)
    return a

def arches(c='#8d5f55', seed=23, T=LEFT, w=1200, name=None):
    """Two floors of brick with round windows, like the ones that were left between Third and Fourth"""
    a = Sheet(w, 920, seed); bricks(a, T, 0, 0, w, 540, c); dentils(a, T, 0, 12, w, '#8d6a60', 54, 30); n = int(w/200); k = w/n
    st(a, Q(0, 128, w, 128, 9), 9, T('#b08c7a')); kinds = ['planks', 'curtain', 'ply', 'bricked', 'broken', 'planks', 'ply']
    for i in range(n): opening(a, T, i*k+k*.24, 226, k*.52, 210, kinds[(i+seed) % 7], 46)
    for i in range(n+1): x = min(max(i*k-13, 0), w-26); solid(a, T, x, 128, 26, 380, '#97685c', 0); solid(a, T, x-5, 126, 36, 20, '#b09080', 1)
    band(a, T, 0, 500, w, 64, '#a3968a')
    if name: painted(a, w/2, 546, name, 38, T('#4a3a45'), 'font-weight="bold" letter-spacing="6"', .42)
    boarded_shop(a, T, 0, 564, w, 356, '#a89c92', n, 1); litter(a, T, 0, w-10, 917, 34)
    return a

def store():
    """A furniture shop with a big window, all of it covered"""
    a = Sheet(1000, 720, 24); T = LEFT; bricks(a, T, 0, 0, 1000, 330, '#7d6a69'); band(a, T, 0, 0, 1000, 26, '#b3a392')
    stairs = poly([(0, 26), (0, 64), (180, 64), (180, 44), (820, 44), (820, 64), (1000, 64), (1000, 26)]); a.add(fill(stairs, T('#a08c80')))
    d = bx(110, 110, 780, 130); a.add(fill(d, T('#4f6a70'))); a.shade(d, SHADE, (0, 250), (0, 100), .7); painted(a, 500, 200, 'FURNITURE', 84, T('#efdcb4'), 'font-weight="bold"', .46, wide=640)
    st(a, Q(110, 112, 890, 112, 8), 6, T('#c9b79c')); st(a, Q(110, 240, 890, 240, 8), 6, T('#c9b79c')); band(a, T, 0, 320, 1000, 44, '#978b83'); boarded_shop(a, T, 0, 364, 1000, 356, '#9f958f', 5, 2); litter(a, T, 0, 990, 717, 30)
    poster(a, T, 620, 500, 62, 84, '#c98f5a', [('WE', (20, 26), '#3a2f38'), ('MOVED', (15, 52), '#3a2f38')], 3)
    return a

GOLD, GOLDD, GOLDL = '#e2a93c', '#8a531f', '#ffe9a0'
def gold_tooth(a, x, y, w, h, up):
    """A tooth with its gold cap. The upper ones hang and the lower ones stand"""
    s = 1 if up else -1; Y = lambda v: y+v if up else y+h-v
    d = curve([(x+3, Y(0)), (x+w*.5, Y(-3)), (x+w-3, Y(0)), (x+w-1, Y(h*.5)), (x+w*.9, Y(h*.86)), (x+w*.72, Y(h)), (x+w*.52, Y(h*.9)), (x+w*.3, Y(h)), (x+w*.1, Y(h*.86)), (x+1, Y(h*.5))])
    ob(a, d, GOLD, GOLDD, (x+w, Y(h)), (x+w*.3, Y(h*.2)), GOLDL, (x, Y(0)), (x+w*.6, Y(h*.6))); st(a, [(x+w*.22, Y(h*.16)), (x+w*.17, Y(h*.42)), (x+w*.24, Y(h*.7))], w*.1, '#fff8d6', (.2, .2))

def pawn(T, seed, w, name, goods):
    """A pawnshop is the only thing that shines: its window is a mouth full of gold teeth, and the grey wall is the face"""
    a = Sheet(w, 800, seed); bricks(a, T, 0, 0, w, 400, '#77696c'); dentils(a, T, 0, 10, w, '#8a7f7e', 44, 26); n = int(w/220); k = w/n
    for i in range(n): opening(a, T, i*k+k*.27, 130, k*.46, 170, ['planks', 'bricked', 'ply', 'broken', 'planks'][(i+seed) % 5])
    d = bx(0, 352, w, 78); a.add(fill(d, '#7a2a30')); a.shade(d, '#41192a', (0, 440), (0, 352), .85); st(a, Q(0, 354, w, 354, 8), 6, '#e2a93c'); st(a, Q(0, 428, w, 428, 8), 6, '#b87a2e')
    for z, c in ((0, '#f6d98a'),): painted(a, w/2, 410, name, 54, c, 'font-weight="bold" letter-spacing="8"', .16, wide=w*.72)
    a.add(fill(bx(0, 430, w, 370), '#3b2f39')); d0 = w*.63; W = d0-50; m = curve([(26, 520), (34, 474), (80, 456), (26+W/2, 450), (W-28, 456), (W+20, 474), (W+28, 520), (W+30, 640), (W+18, 706), (W-30, 730), (26+W/2, 738), (80, 730), (36, 706), (24, 640)])
    a.add(fill(curve([(8, 520), (18, 462), (74, 440), (26+W/2, 434), (W-20, 440), (W+38, 462), (W+46, 520), (W+48, 644), (W+34, 720), (W-24, 748), (26+W/2, 755), (70, 748), (20, 720), (6, 644)]), '#7d3a3c'))  # the gum
    a.shade(curve([(8, 520), (18, 462), (74, 440), (26+W/2, 434), (W-20, 440), (W+38, 462), (W+46, 520), (W+48, 644), (W+34, 720), (W-24, 748), (26+W/2, 755), (70, 748), (20, 720), (6, 644)]), '#3b1c28', (0, 760), (0, 470), .9)
    def window():
        a.add(fill(m, '#b57a3c')); a.shade(m, '#4a2628', (0, 745), (0, 560), .95); a.glow((26+W*.5, 540), W*.5, '#ffe3a0', 1, 150); goods(a, 26, W)
        c = max(6, round(W/84)); z = W/c
        for i in range(c): gold_tooth(a, 28+i*z, 440, z-3, 84+(8 if i in (0, c-1) else 0)+R(-4, 5), True)
        for i in range(c+1): gold_tooth(a, 28+(i-.5)*z, 678+R(-5, 3), z-3, 74, False)
        a.shade(poly([(60, 520), (170, 520), (90, 690), (30, 690)]), '#fff6dc', (60, 520), (130, 680), .3)
    a.inside(m, window)
    # the door, with its grille, and the light behind it
    X = d0+24; L = w-X-26; a.add(fill(bx(X, 456, L, 344), '#5d2830')); g = bx(X+22, 476, L-44, 250); a.add(fill(g, '#d99c4a')); a.shade(g, '#5c3030', (0, 730), (0, 500), .9)
    for i in range(6): st(a, Q(X+22+(L-44)*i/5, 476, X+22+(L-44)*i/5, 726, 3), 5, '#2f2630', (1, 1))
    for i in range(7): st(a, Q(X+22, 486+i*38, X+L-22, 486+i*38, 3), 4, '#2f2630', (1, 1))
    ob(a, bx(X+36, 560, L-72, 46), '#f1e2c0', '#a98a70', (X+L, 0), (X, 0)); text(a, X+L/2, 592, 'OPEN', 25, '#7a2a30', 'font-weight="bold"')
    for x in (0, d0-6, w-22): pilaster(a, T, x, 430, 22, 370, '#8d8280')
    p, q = T.across(0, w); a.shade(bx(0, 0, w, 352), '#4a4352', p, q, .5); litter(a, T, 0, w-10, 797, 16)
    return a

def goods_music(a, x, W):
    """What the musicians left"""
    for X, r, c in [(x+W*.2, 58, '#3d79a8'), (x+W*.33, 40, '#b9c6cc')]:
        ob(a, E(X, 632, r), c, '#1f3350', (X+r, 690), (X-r*.4, 600), '#dff2f6', (X-r, 580), (X, 630)); ob(a, E(X, 632, r*.78), '#f1e6d0', '#a8937f', (X+r, 690), (X-r*.4, 600))
        for _ in range(26): t = R(0, 6.28); a.add(fill(E(X+math.cos(t)*r*.89, 632+math.sin(t)*r*.89, 1.8), '#eefaff'))
    a.add(brush([(x+W*.11, 700), (x+W*.12, 600), (x+W*.12, 566)], 4, '#6d625e', '', (1, 1))); ob(a, E(x+W*.12, 562, 44, 7), '#f0c65a', '#8a6426', (x+W*.18, 570), (x+W*.08, 556))
    for i, (c, d) in enumerate([('#a9512c', '#4f2418'), ('#d59a4c', '#7c4a26'), ('#7c2f2b', '#38161b')]): guitar(a, x+W*(.5+i*.12), 646, .62, -5+i*5, c, d)
    X = x+W*.88; d = curve([(X-34, 610), (X+30, 608), (X+32, 619), (X+4, 622), (X-1, 632), (X-10, 633), (X-16, 654), (X-32, 655), (X-28, 632), (X-36, 620)]); ob(a, d, '#565866', '#22232c', (0, 660), (0, 606)); st(a, [(X-28, 612), (X, 611), (X+28, 611)], 3, '#d5dce0')

def goods_gold(a, x, W):
    """What the others left: watches, rings, a trumpet and a coat"""
    for i in range(7):
        X, Y = x+W*(.12+i*.125), 560+(i % 2)*30; st(a, [(X, 516), (X+2, Y-28), (X, Y-18)], 2.6, '#f7dc92', (1, 1)); ob(a, E(X, Y, 19), '#e9b949', '#8a5c26', (X+18, Y+18), (X-10, Y-10)); a.add(fill(E(X, Y, 13.5), '#fbf3df')); st(a, [(X, Y), (X+1, Y-9)], 2, '#2a2029', (1, 1)); st(a, [(X, Y), (X+6, Y+3)], 2, '#2a2029', (1, 1))
    X, Y = x+W*.3, 648; st(a, [(X-84, Y), (X, Y-3), (X+66, Y-5)], 9, '#e6b84c', (1, .9)); ob(a, curve([(X+54, Y-10), (X+92, Y-33), (X+98, Y-4), (X+92, Y+22), (X+54, Y)]), '#f3cc66', '#8a5c26', (0, Y+24), (0, Y-24)); st(a, [(X-40, Y+3), (X-34, Y+22), (X+10, Y+23), (X+22, Y+4)], 7, '#d9a43f', (1, 1)); [st(a, [(X-20+i*14, Y-20), (X-20+i*14, Y+20)], 6, '#ffe39a', (1, 1)) for i in range(3)]
    for i in range(9): X = x+W*(.55+i*.043); Y = 640+(i % 3)*13; a.add(f'<circle cx="{X:.0f}" cy="{Y}" r="8" fill="none" stroke="#f0c65a" stroke-width="3.4"/>', fill(poly([(X-4, Y-12), (X, Y-18), (X+4, Y-12), (X, Y-7)]), random.choice(['#fffdf4', '#b8453f', '#7fb6c0'])))

def daisy():
    """The old girl, in the shade: her arch is half a sunflower"""
    a = Sheet(1200, 960, 28); T = LEFT; body = [(0, 960), (0, 170), (14, 96), (66, 50), (134, 44), (196, 78), (224, 160), (300, 120), (420, 78), (600, 62), (780, 78), (900, 120), (976, 160), (1004, 78), (1066, 44), (1134, 50), (1186, 96), (1200, 170), (1200, 960)]
    d = poly(body); a.add(fill(d, T('#d2bf9f'))); a.shade(d, SHADE, (0, 980), (0, 300), .75); a.shade(d, SHADE, (0, 0), (900, 0), .55)
    for o, w, c in ((26, 13, '#7a3b41'), (44, 5, '#a78c74')): st(a, [(224+o*.2, 170+o), (300, 128+o), (420, 88+o), (600, 72+o), (780, 88+o), (900, 128+o), (976-o*.2, 170+o)], w, T(c), (1, 1))
    text(a, 600, 236, 'DAISY', 74, T('#4a3740'), 'font-weight="bold" letter-spacing="14"')
    for s in (112, 1088):
        for x in (-74, 74): st(a, Q(s+x, 130, s+x, 560), 8, T('#7a3b41'), (1, 1))
        st(a, [(s-74, 130), (s-40, 84), (s, 72), (s+40, 84), (s+74, 130)], 8, T('#7a3b41'), (1, 1)); opening(a, T, s-28, 270, 56, 160, 'curtain', 20)
        for i in range(12): t = i*math.pi/6; st(a, [(s, 170), (s+math.cos(t)*18, 170+math.sin(t)*18), (s+math.cos(t)*34, 170+math.sin(t)*34)], 7, T('#b3946c'), (.4, .1))
    cx, cy, r = 600, 640, 300; arc = [(cx+math.cos(t)*r, cy-math.sin(t)*r) for t in [math.pi*i/20 for i in range(21)]]; big = [(cx+math.cos(t)*(r+58), cy-math.sin(t)*(r+58)) for t in [math.pi*i/20 for i in range(21)]]
    a.add(fill(poly(big+arc[::-1]), T('#bfa47c'))); half = poly(arc+[(cx-r, cy), (cx+r, cy)]); a.add(fill(half, T('#2c2230'))); a.shade(half, '#7d4a45', (0, cy), (0, cy-r), .75)
    for i in range(21): t = math.pi*i/20; st(a, [(cx, cy-18), (cx+math.cos(t)*r*.5, cy-math.sin(t)*r*.55), (cx+math.cos(t)*r, cy-math.sin(t)*r)], 7, T('#d8b06a'), (.3, .9))
    for i in range(19): t = math.pi*(i+.5)/19; X, Y = cx+math.cos(t)*(r+29), cy-math.sin(t)*(r+29); ob(a, E(X, Y, 14), T('#d9bf92'), T('#5c4746'), (X-10, Y+12), (X+6, Y-6))
    band(a, T, 0, 640, 1200, 44, '#b7a386'); a.add(fill(bx(226, 684, 748, 276), T('#292029')))
    for x, w in ((0, 226), (974, 226)): solid(a, T, x, 684, w, 276, '#7c4a48', 0); grainwood(a, T, x+34, 716, w-68, 220, '#8f6a60')
    ob(a, bx(540, 712, 120, 190), T('#a98f77'), T('#45363f'), (540, 0), (640, 0)); a.add(fill(bx(560, 734, 80, 70), T('#3a303a'))); st(a, [(560, 804), (600, 790), (640, 804)], 5, T('#d9bf92'), (1, 1))
    for x in (300, 720): grainwood(a, T, x, 710, 150, 240, '#8c7a70')
    litter(a, T, 0, 1190, 957, 40)
    return a

# ───────── The right side, in the sun ─────────

def clinic():
    """The corner: a shop that mended watches. It was on the street with that name"""
    a = Sheet(800, 820, 31); T = RIGHT; bricks(a, T, 0, 0, 800, 470, '#97665a'); dentils(a, T, 0, 14, 800, '#9b7566')
    for x, k in [(80, 'broken'), (325, 'ply'), (570, 'curtain')]: opening(a, T, x, 176, 140, 200, k, 34)
    band(a, T, 0, 440, 800, 60, '#d9cbb4'); painted(a, 400, 484, 'THE WATCH CLINIC', 42, '#47506a', 'font-weight="bold"', .3, wide=560); boarded_shop(a, T, 0, 500, 800, 320, '#e0d5c4', 4, 1)
    X, Y = 700, 640; ob(a, E(X, Y, 44), '#efe4cc', '#a38c78', (X+44, Y+44), (X-20, Y-20)); a.add(f'<circle cx="{X}" cy="{Y}" r="44" fill="none" stroke="#5a4a50" stroke-width="7"/>')  # a clock painted on the wood, stopped
    for i in range(12): t = i*math.pi/6; a.add(fill(E(X+math.cos(t)*33, Y+math.sin(t)*33, 2.6), '#5a4a50'))
    st(a, [(X, Y), (X-9, Y-20)], 5, '#3a2f38', (1, .6)); st(a, [(X, Y), (X+24, Y-12)], 4, '#3a2f38', (1, .6)); litter(a, T, 0, 790, 817, 24)
    return a

def sweeties():
    """Sweetie’s Snack Bar, between the clinic and Studio 1"""
    a = Sheet(900, 820, 32); T = RIGHT; bricks(a, T, 0, 0, 900, 400, '#ab7a5e'); band(a, T, 0, 0, 900, 30, '#d3bfa2')
    for x, k in [(90, 'ply'), (375, 'curtain'), (660, 'planks')]: opening(a, T, x, 110, 150, 190, k)
    # the board with its name, pink once
    d = bx(24, 372, 852, 116, 2); a.add(fill(d, '#c98a80')); a.shade(d, '#7d4a50', (900, 0), (240, 0), .75); a.shade(d, '#f6d3b8', (0, 360), (300, 440), .7)
    for q in ([(24, 374), (450, 370), (876, 374)], [(24, 487), (450, 490), (876, 487)]): st(a, q, 9, '#efe0c6', (1, 1))
    painted(a, 300, 456, 'Sweetie’s', 84, '#fff3dc', 'font-style="italic" font-weight="bold"', .22); painted(a, 690, 450, 'SNACK BAR', 44, '#5f3340', 'font-weight="bold"', .28, "'Arial Narrow', Arial, sans-serif", 300)
    wall = bx(0, 488, 900, 332); a.add(fill(wall, '#d8c7ac')); a.shade(wall, '#6d5358', (900, 0), (200, 0), .7); a.shade(wall, '#6d5358', (0, 830), (0, 690), .8)
    for x in range(0, 900, 60):  # little tiles along the bottom, two colours
        for y in (752, 786): a.add(fill(bx(x+(30 if y > 760 else 0)+2, y, 27, 31, 1), random.choice(['#a9564c', '#b7655a', '#8e4a48'])))
    a.add(fill(bx(40, 520, 560, 226), '#362b35'))
    for i, (x, w) in enumerate([(44, 178), (226, 186), (416, 180)]): grainwood(a, T, x, 524+R(0, 5), w, 218, ['#c4a783', '#b2967a', '#cbb08c'][i])
    # two planks nailed across, and a poster that nobody has taken down
    for p, q in (((36, 566), (604, 640)), ((36, 690), (604, 598))):
        dd = poly([(p[0], p[1]), (q[0], q[1]), (q[0], q[1]+30), (p[0], p[1]+30)]); a.add(fill(dd, '#a5876b')); a.shade(dd, '#5f4648', (600, 0), (100, 0), .7); st(a, Q(p[0], p[1]+2, q[0], q[1]+2), 3, '#ecd3a8')
    poster(a, T, 250, 542, 92, 74, '#efdcb4', [('HOT', (26, 32), '#a03b35'), ('LUNCH', (22, 58), '#4b3a44')], -3)
    solid(a, T, 652, 512, 190, 308, '#8c5f58', 0); solid(a, T, 672, 532, 150, 274, '#a97a6c', 0); grainwood(a, T, 664, 560, 166, 150, '#bda080'); a.add(fill(E(806, 730, 6), '#e2bd70')); painted(a, 747, 646, 'CLOSED', 34, '#7a2f35', 'font-weight="bold" transform="rotate(-6 747 646)"', .22)
    litter(a, T, 0, 890, 817, 30)
    return a

def park():
    """What there is at the back of the little park: walls of other streets, very pale"""
    a = Sheet(2600, 900, 33); FULLP = bx(0, 0, 2600, 900)
    for x, w, h, c in [(0, 420, 620, '#b8a69c'), (400, 360, 480, '#c4b1a2'), (740, 520, 700, '#ad9c98'), (1240, 300, 420, '#c9b5a2'), (1520, 480, 560, '#b7a49b'), (1980, 640, 660, '#bfaca0')]:
        d = bx(x, 900-h, w, h); a.add(fill(d, c)); a.shade(d, '#8d7f88', (x+w, 0), (x, 0), .6); a.add(fill(bx(x-8, 894-h, w+16, 16), mix(c, '#7d6f7a', .45)))
        for i in range(int(w/92)):
            for j in range(int((h-120)/130)): a.add(fill(bx(x+34+i*92, 940-h+j*130, 36, 62, 1), mix(c, '#6b6274', R(.3, .62))))
    a.shade(FULLP, '#efd9b8', (0, 920), (0, 640), .9)
    return a

def grass_plot():
    """The ground of the park, seen from above"""
    a = Sheet(2000, 1400, 34); d = bx(0, 0, 2000, 1400); a.add(fill(d, '#a79a6d')); a.shade(d, '#7a7356', (0, 1400), (0, 200), .7)
    for _ in range(1500): x, y = R(0, 2000), R(0, 1400); l = R(8, 26); st(a, [(x, y), (x+R(-4, 4), y-l*.5), (x+R(-9, 9), y-l)], R(2, 4), random.choice(['#c4b27c', '#8b8258', '#d8c48c', '#6f6a4c']), (1, 0))
    p = poly([(880, 1400), (1120, 1400), (1150, 640), (850, 640)]); a.add(fill(p, '#cdbda4')); a.add(fill(E(1000, 600, 260, 220), '#cdbda4')); [st(a, Q(880-i*.5, 1400-i*92, 1120+i*.5, 1400-i*92), 3, '#93847b') for i in range(1, 9)]
    for _ in range(150): x, y = R(0, 2000), R(0, 1400); a.add(fill(curve([(x, y), (x+9, y-5), (x+17, y), (x+8, y+6)]), random.choice(['#a5643f', '#8a5339', '#c98a52'])))
    return a

def tree(seed, w=900, h=1100):
    """It’s February: there are only branches"""
    a = Sheet(w, h, seed)
    def branch(x, y, t, L, W, n):
        X, Y = x+math.cos(t)*L, y-math.sin(t)*L; b = R(-.14, .14); M = ((x+X)/2+math.sin(t)*L*b, (y+Y)/2+math.cos(t)*L*b); c = '#5b4a50' if n > 2 else '#7a676a'
        st(a, [(x, y), M, (X, Y)], W, c, (1, .64))
        if n > 2: st(a, [(x-W*.3, y), (M[0]-W*.3, M[1]), (X-W*.22, Y)], W*.24, '#e2b88c', (.8, .3))
        if n == 0: return
        for d in ((-.46, .38) if n % 2 else (-.55, .02, .5)): branch(X, Y, t+d+R(-.16, .16), L*R(.66, .86), W*.6, n-1)
    a.shade(curve([(w*.5-90, h-6), (w*.5, h-20), (w*.5+120, h-4), (w*.5, h)]), '#4d4438', (w*.5-60, 0), (w*.5+110, 0), .8)
    st(a, [(w*.5, h), (w*.5-8, h*.86), (w*.5+4, h*.72)], w*.055, '#5b4a50', (1.15, .8)); st(a, [(w*.5-14, h-4), (w*.5-22, h*.86), (w*.5-10, h*.73)], w*.012, '#e2b88c', (.8, .4))
    branch(w*.5+2, h*.73, 1.95, h*.17, w*.036, 5); branch(w*.5+4, h*.74, 1.2, h*.17, w*.036, 5)
    return a

def handy():
    """W. C. Handy in bronze: the double-breasted coat, one foot forward, and the bell of the trumpet pointing down. Two units are one centimetre"""
    a = Sheet(560, 1000, 36); Z, ZD, ZL = '#5d6a5e', '#262c33', '#e6c08c'
    # the stone
    ob(a, bx(20, 930, 520, 70, 1), '#a5655a', '#4c2f3a', (560, 0), (100, 0), '#e8b490', (10, 0), (130, 0)); ob(a, bx(66, 560, 428, 372, 1), '#a9685c', '#4c2f3a', (520, 0), (130, 0), '#eeb994', (50, 0), (160, 0))
    st(a, Q(66, 562, 494, 562, 6), 9, '#f2c9a4', (1, 1)); text(a, 280, 690, 'W. C. HANDY', 46, '#ecd2ae', 'letter-spacing="3" font-weight="bold"')
    for i, w in enumerate((250, 300, 280, 310, 220)): st(a, Q(280-w/2, 740+i*32, 280+w/2, 740+i*32, 6), 5, '#d8ab8c', (.5, .4), .55)
    ob(a, curve([(140, 552), (280, 540), (420, 552), (420, 566), (140, 566)]), Z, ZD, (420, 0), (180, 0))
    # legs, with the wide trousers of his time: one foot goes first
    for q, w in (([(306, 330), (316, 430), (320, 528)], [70, 60, 54]), ([(256, 330), (246, 430), (238, 538)], [72, 64, 58])):
        ob(a, limb(q, w), Z, ZD, (q[0][0]+40, 0), (q[0][0]-26, 0), ZL, (q[0][0]-56, 0), (q[0][0]-20, 0)); st(a, [(q[0][0]-4, 350), (q[1][0]-5, 430), (q[2][0]-3, 524)], 3.4, ZD, (.2, .6)); st(a, [(q[2][0]-22, 512), (q[2][0], 520), (q[2][0]+22, 510)], 2.6, ZD, (.1, .1))
    for x, y in ((326, 544), (230, 554)): ob(a, curve([(x-27, y-2), (x-24, y-20), (x-4, y-28), (x+20, y-22), (x+27, y-6), (x+22, y+5), (x-20, y+6)]), mix(Z, ZD, .35), ZD, (x+26, y+4), (x-16, y-18), ZL, (x-34, y-16), (x-8, y-10)); st(a, Q(x-24, y+3, x+24, y+3, 3), 3, ZD, (.5, .5))
    # the coat, with two rows of buttons
    ct = curve([(204, 146), (240, 126), (280, 120), (320, 126), (356, 146), (360, 210), (348, 270), (356, 344), (352, 372), (300, 378), (270, 374), (208, 380), (204, 344), (212, 270), (200, 210)]); ob(a, ct, Z, ZD, (374, 0), (250, 0), ZL, (190, 0), (252, 0))
    a.add(fill(poly([(258, 122), (302, 122), (282, 200)]), '#98a190')); a.add(fill(curve([(276, 134), (286, 134), (289, 176), (282, 194), (275, 176)]), ZD))
    for q, o in (([(256, 118), (240, 140), (234, 164), (250, 170), (246, 180), (282, 236), (270, 180)], .2), ([(304, 118), (320, 140), (326, 164), (310, 170), (314, 180), (282, 236), (292, 180)], .06)): a.add(fill(poly(q), mix(Z, ZL, o))); st(a, [q[1], q[2], q[3], q[4], q[5]], 2.4, ZD, (.4, .4))
    st(a, [(284, 236), (296, 300), (300, 374)], 3.4, ZD, (.6, .8))
    for x, y in ((258, 286), (318, 284), (260, 322), (320, 320)): a.add(fill(E(x, y, 5), ZL))
    for x in (214, 318): st(a, Q(x, 340, x+30, 337, 3), 5, ZD, (.6, .6))
    # neck and head. He looks at the street
    a.add(fill(curve([(262, 122), (264, 88), (298, 88), (300, 122), (281, 132)]), mix(Z, ZD, .5))); a.add(fill(poly([(256, 116), (282, 136), (270, 146), (250, 124)]), '#a7ae9c'), fill(poly([(306, 116), (282, 136), (293, 146), (311, 124)]), '#98a190'))
    hd = curve([(250, 56), (254, 36), (268, 24), (284, 21), (300, 26), (311, 40), (313, 58), (310, 78), (300, 96), (287, 104), (275, 104), (262, 95), (253, 77)]); a.add(fill(E(249, 63, 5, 9), Z), fill(E(314, 63, 5, 9), ZD)); ob(a, hd, Z, ZD, (322, 84), (266, 50), ZL, (242, 36), (274, 64))
    a.add(fill(curve([(251, 52), (253, 35), (268, 22), (285, 18), (302, 24), (312, 40), (312, 52), (304, 42), (290, 35), (270, 36), (257, 44)]), mix(Z, ZD, .62)))
    for x in (267, 297): st(a, [(x-9, 54), (x, 51), (x+9, 54)], 3, ZD, (.3, .3)); a.add(fill(curve([(x-7, 62), (x, 58.6), (x+7, 62), (x, 65)]), '#a7ae9c'), fill(E(x+.6, 61.8, 2.5), ZD)); st(a, [(x-8, 61.4), (x, 57.8), (x+8, 61.4)], 1.9, ZD, (.3, .3))
    st(a, [(284, 60), (287, 74), (281, 79), (276, 77)], 3, mix(Z, ZD, .7), (.1, .4)); st(a, [(270, 89), (282, 90.6), (295, 88)], 3, ZD, (.2, .2)); st(a, [(276, 95), (283, 96.4), (290, 95)], 1.8, mix(Z, ZL, .4), (.2, .2)); st(a, [(262, 78), (265, 86)], 1.6, mix(Z, ZD, .6), (.2, .2))
    # the trumpet, with its bell down, and the arms that hold it
    B2, BD, BL = '#8d8a5c', '#33332f', '#ffe3a4'
    st(a, [(322, 172), (270, 232), (214, 296)], 11, B2, (.9, 1)); ob(a, curve([(226, 272), (210, 288), (184, 304), (168, 316), (176, 338), (198, 348), (214, 332), (230, 298)]), B2, BD, (212, 352), (186, 296), BL, (166, 302), (206, 308)); a.add(fill(E(184, 328, 11, 19), '#26262a')); st(a, [(174, 312), (170, 322), (180, 342)], 2.6, BL, (.4, .4))
    st(a, [(325, 169), (332, 160)], 11, BL, (1, 1)); st(a, [(296, 204), (314, 220), (276, 266), (256, 254)], 6.5, B2, (1, 1)); [st(a, [(266+i*12, 216-i*13.5), (276+i*12, 226-i*13.5)], 7, BL, (1, 1)) for i in range(3)]
    sl = lambda q, w, c, *g: ob(a, limb(q, w), c, ZD, *g)
    sl([(222, 154), (190, 214), (198, 262)], [46, 40, 36], Z, (226, 250), (178, 190), ZL, (160, 190), (196, 210)); sl([(198, 262), (226, 260), (254, 244)], [36, 32, 25], Z, (0, 284), (0, 244), ZL, (190, 236), (222, 262))
    sl([(340, 154), (374, 210), (362, 252)], [46, 40, 36], mix(Z, ZD, .18), (392, 240), (334, 180)); sl([(362, 252), (334, 246), (308, 226)], [36, 32, 25], mix(Z, ZD, .12), (0, 270), (0, 224))
    for q in ([(196, 236), (206, 250), (200, 264)], [(364, 226), (354, 240), (360, 254)]): st(a, q, 2.6, ZD, (.2, .2))
    for x, y, c in ((264, 236, .2), (298, 218, .1)):
        a.add(fill(curve([(x-15, y+8), (x-13, y-9), (x+2, y-15), (x+15, y-7), (x+14, y+9), (x, y+14)]), mix(Z, ZL, c))); [st(a, [(x-9+i*6.6, y-12), (x-6+i*6.6, y-3), (x-9+i*6.6, y+6)], 5.4, mix(Z, ZL, c*.6), (.8, .7)) for i in range(4)]; [st(a, [(x-6+i*6.6, y-10), (x-3+i*6.6, y-2), (x-6+i*6.6, y+6)], 1.6, ZD, (.2, .2)) for i in range(3)]
    return a

def ghost_wall():
    """The side of the house after the park. On its bricks, the last of an old advertisement: a band, and people dancing"""
    a = Sheet(1200, 840, 37); T = RIGHT; bricks(a, T, 0, 0, 1200, 840, '#a0705f', .5); C = '#ecd6ae'
    def old():
        g = bx(120, 110, 860, 560); a.add(f'<path d="{g}" fill="#5e6f78" opacity=".55"/>'); painted(a, 550, 214, 'DANCE TONIGHT', 86, C, 'font-weight="bold"', .42, wide=720)
        def body(x, y, k, coat, arm, skirt=False, legs=(0, 0), flip=1):
            P = place(x, y, k, 0, flip); L = lambda l: [P(*p) for p in l]
            for i, e in enumerate(legs): a.add(fill(limb(L([(-8+i*16, -92), (e*.5-4+i*8, -48), (e, 0)]), [22*k, 15*k, 9*k]), coat))
            a.add(fill(curve(L([(-20, -96), (-24, -150), (-14, -182), (14, -182), (24, -150), (20, -96)])), coat)); [a.add(fill(limb(L([(q*18, -174)]+l), [15*k, 13*k, 9*k]), coat)) for q, l in arm]
            if skirt: a.add(fill(curve(L([(-18, -128), (18, -128), (48, -58), (20, -48), (-10, -54), (-42, -44)])), coat))
            a.add(fill(E(*P(2, -206), 15*k, 19*k), C)); a.add(fill(curve(L([(-24, -214), (-12, -218), (-10, -234), (14, -234), (17, -218), (30, -213), (2, -209)])), coat) if not skirt else fill(curve(L([(-17, -204), (-16, -226), (4, -232), (20, -218), (16, -208), (2, -216)])), coat))
        body(300, 640, 1.5, C, [(1, [(48, -190), (84, -196)]), (-1, [(-40, -150), (-30, -118)])], legs=(-34, 32)); body(470, 640, 1.42, '#e2a878', [(-1, [(-50, -184), (-86, -202)]), (1, [(44, -200), (60, -240)])], True, (-16, 30))
        body(720, 640, 1.5, C, [(1, [(46, -170), (30, -196)]), (-1, [(-6, -150), (26, -190)])], legs=(-18, 20)); st(a, [(756, 352), (800, 340), (836, 326)], 10, '#f2c66c', (.6, 1)); a.add(fill(poly([(832, 306), (874, 286), (878, 344), (836, 338)]), '#f2c66c'))
        body(890, 640, 1.4, '#e2a878', [(1, [(30, -140), (6, -120)]), (-1, [(-30, -140), (-8, -112)])], legs=(-16, 18))
    a.k += 1; n = f'old{a.k}'; a.defs.append(f'<filter id="{n}" x="0" y="0" width="1200" height="840" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".016 .05" numOctaves="4" seed="5"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5 0 0 -2.05" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>')
    a.group(f'filter="url(#{n})" opacity=".85"', old); a.shade(bx(0, 0, 1200, 840), SHADE, (1200, 0), (300, 0), .5); a.shade(bx(0, 0, 1200, 840), SHADE, (0, 860), (0, 640), .8); litter(a, T, 0, 1190, 837, 24)
    return a

DOOR = (443, 114, 226)   # left, width and height of the hole, in centimetres
def his_house(c='#a56d58', seed=38, up=('planks', 'curtain', 'ply', 'planks'), low=('curtain', 'ply')):
    """The house of the door. The real one wasn’t on this street: see the note of the page. The song goes back to it three times, and each time the door is in another wall"""
    a = Sheet(1000, 840, seed); T = RIGHT; bricks(a, T, 0, 0, 1000, 840, c); dentils(a, T, 0, 12, 1000, '#a88470', 50, 28); X, W, H = DOOR
    for x, k in zip((90, 300, 560, 770), up): opening(a, T, x, 180, 140, 200, k, 40)
    band(a, T, 0, 452, 1000, 30, '#c2a88e')
    for x, k in zip((110, 720), low): opening(a, T, x, 570, 170, 170, k)
    # the steps are worn in the middle; over the door, a wire with a bulb
    solid(a, T, X-30, 840-H-34, 30, H+34, '#d8c6a6', 1); solid(a, T, X+W, 840-H-34, 30, H+34, '#d8c6a6', 1); band(a, T, X-40, 840-H-64, W+80, 32, '#dccbab'); a.add(fill(bx(X, 840-H-32, W, 32), '#4a3a42'))
    for i in range(3): solid(a, T, X+4+i*W/3, 840-H-28, W/3-8, 24, '#e6b877', 0, rim=False)
    st(a, [(X+W/2+100, 500), (X+W/2+70, 546), (X+W/2, 520)], 3, '#3a2f38', (1, 1)); a.glow((X+W/2, 532), 40, '#ffe0a0', .9); a.add(fill(E(X+W/2, 532, 8, 11), '#fff3cc')); text(a, X-52, 690, '3', 40, '#efdcb4', 'font-weight="bold"')
    a.shade(poly([(X-120, 840), (X-20, 600), (X+W+20, 600), (X+W+120, 840)]), '#ffd38c', (0, 700), (0, 860), .3); litter(a, T, 0, X-30, 837, 14); litter(a, T, X+W+20, 990, 837, 14)
    hole = f'<path d="{bx(X, 840-H, W, H)}" fill="#ff00ff"/>'
    return a, (X, 840-H, W, H)

def door():
    """Green, with the screen patched"""
    a = Sheet(228, 452, 39); d = bx(0, 0, 228, 452); a.add(fill(d, '#4f7468')); a.shade(d, '#24363c', (240, 0), (60, 0), .85); a.shade(d, '#b7d0a8', (-10, 0), (50, 0), .7)
    g = bx(34, 34, 160, 150); a.add(fill(g, '#e9b25c')); a.shade(g, '#8c4a34', (0, 190), (0, 50), .8); c = curve([(34, 34), (120, 34), (100, 100), (70, 160), (34, 184)]); a.add(fill(c, '#c9705a')); a.shade(c, '#6d2f38', (34, 0), (110, 0), .7)
    for y, h in ((226, 84), (334, 84)): ob(a, bx(34, y, 160, h), '#5d8576', '#24363c', (0, y), (0, y+30)); st(a, Q(34, y+h, 194, y+h), 5, '#a9c6a4')
    for p in ((30, 30, 198, 30), (30, 188, 198, 188), (30, 30, 30, 188), (198, 30, 198, 188), (114, 34, 114, 184)): st(a, Q(*p), 7, '#6d9484', (1, 1))
    ob(a, E(202, 262, 9), '#e2bd70', '#7a5a2c', (210, 270), (198, 256)); [a.add(fill(curve([(x, y), (x+7, y-3), (x+10, y+12), (x+2, y+14)]), '#8d6a50')) for x, y in ((60, 430), (150, 436), (12, 300), (206, 390), (100, 210))]
    return a

def new_daisy():
    """The New Daisy, with a light on"""
    a = Sheet(1200, 900, 40); T = RIGHT; bricks(a, T, 0, 0, 1200, 900, '#c9ab7e', .22); band(a, T, 0, 0, 1200, 30, '#d9c6a2')
    for x in range(90, 1200, 170): solid(a, T, x, 60, 44, 330, '#b08f68', 0)
    b = bx(250, 300, 700, 210, 1); a.add(fill(b, '#2f4c66')); a.shade(b, '#192a40', (960, 0), (350, 0), .8); a.glow((600, 340), 330, '#ffd98c', .6, 90); text(a, 600, 382, 'NEW DAISY', 80, '#ffe3a0', 'font-weight="bold" letter-spacing="7"')
    m = bx(270, 406, 660, 96); a.add(fill(m, '#fbeccb')); [st(a, Q(272, y, 928, y, 6), 2, '#b59c82') for y in (438, 470)]; text(a, 600, 432, 'TONIGHT', 26, '#5a2a30', 'font-weight="bold" letter-spacing="4"'); text(a, 600, 464, 'DOUBLE BILL', 27, '#3a2f38', 'font-weight="bold" letter-spacing="3"'); text(a, 600, 496, 'MURDER  •  MURDER', 25, '#a03b35', 'font-weight="bold" letter-spacing="2"')
    for x in range(256, 950, 22): a.add(fill(E(x, 516, 5), '#ffe9a8'))
    a.add(fill(bx(250, 524, 700, 376), '#4a2c33')); a.glow((600, 560), 340, '#ffcf82', .9, 220)
    for x in (300, 480, 640, 820): solid(a, T, x, 600, 84, 300, '#8c3f3b', 0); a.add(fill(bx(x+16, 624, 52, 170), '#f2c274')); a.shade(bx(x+16, 624, 52, 170), '#8a4a35', (0, 800), (0, 660), .8)
    ob(a, bx(566, 640, 72, 260), '#e6d3ad', '#8d6a58', (640, 0), (570, 0)); a.add(fill(bx(578, 664, 48, 60), '#ffe9b4'))
    for x in (60, 990): opening(a, T, x, 620, 150, 180, 'ply')
    litter(a, T, 0, 1190, 897, 18)
    return a

# ───────── What stands in the street ─────────

def lost_house():
    """The wall that was inside a house: its wallpapers, its stairs and its fireplace, now in the open air"""
    a = Sheet(1300, 900, 41); T = LEFT; bricks(a, T, 0, 0, 1300, 900, '#92675b', .5); P = lambda *q: [(x, y) for x, y in q]
    rooms = [(70, 110, 420, 300, '#b98d86', '#d8b3a2'), (510, 90, 330, 320, '#8fa39a', '#b9c7b6'), (70, 440, 420, 330, '#c2ab7c', '#e2cf9e'), (510, 440, 330, 330, '#a8786c', '#c99c88')]
    for i, (x, y, w, h, c, l) in enumerate(rooms):
        d = poly([(x, y+R(0, 20)), (x+w*.4, y+R(-8, 8)), (x+w, y+R(0, 24)), (x+w-R(0, 16), y+h*.5), (x+w, y+h), (x+w*.3, y+h-R(0, 16)), (x+R(0, 14), y+h)])
        def paper():
            a.add(fill(d, mix(c, '#54506a', .12)))
            for X in range(x-20, x+w+20, 38):
                for Y in range(y-10, y+h+20, 44):
                    X2 = X+(19 if (Y//44) % 2 else 0)
                    if i == 0: [a.add(fill(E(X2+math.cos(t)*6, Y+math.sin(t)*6, 4), l)) for t in (0, 1.57, 3.14, 4.71)]; a.add(fill(E(X2, Y, 3), '#8c4a45'))
                    elif i == 1: st(a, [(X, Y), (X, Y+46)], 12, l, (1, 1), .8)
                    elif i == 2: st(a, [(X2-9, Y+8), (X2, Y-8), (X2+9, Y+8)], 4, l, (.4, .4))
                    else: a.add(fill(poly([(X2, Y-11), (X2+9, Y), (X2, Y+11), (X2-9, Y)]), l))
            for _ in range(7): X, Y = R(x, x+w), R(y, y+h); z = R(20, 60); a.add(fill(poly([(X, Y), (X+z, Y+R(-9, 9)), (X+z*.8, Y+z*.6), (X+z*.2, Y+z*.8)]), T('#92675b')))
            a.shade(d, SHADE, (0, y+h+20), (0, y+h*.3), .6)
        a.inside(d, paper)
    # a calendar and the pale square where a picture was
    a.add(fill(bx(630, 170, 84, 106), '#d5dcc8')); st(a, Q(630, 170, 714, 170), 3, '#6f7f7a'); a.add(fill(bx(150, 180, 100, 76), '#dcbcae'))
    # the fireplaces, one over the other, with their black throat
    for y in (290, 636): a.add(fill(bx(300, y, 120, 122), mix('#8a6a5e', '#54506a', .2))); a.add(fill(bx(322, y+30, 76, 92), '#1f181f')); band(a, T, 286, y-16, 148, 18, '#c8b49a')
    st(a, [(360, 280), (356, 200), (360, 110), (358, 20)], 40, '#3d3039', (.7, .5), .55)
    # the shape of the stairs, that go up to nothing
    z = [(900, 860)]
    for i in range(12): z += [(900+i*28, 860-i*40), (900+i*28, 820-i*40)]
    top = [(1236, 420), (1236, 330)]; saw = poly(z+top+[(870, 770)]); a.add(fill(saw, '#cdb597')); a.shade(saw, SHADE, (0, 900), (0, 500), .6); [st(a, Q(900+i*28, 820-i*40, 928+i*28, 820-i*40, 2, .5), 6, '#7a5c55', (1, 1)) for i in range(12)]
    st(a, [(886, 730), (1060, 480), (1236, 236)], 9, '#6d4c48', (1, 1)); ob(a, bx(1150, 150, 100, 172), mix('#6f8f88', '#54506a', .2), '#2f3a40', (1140, 0), (1230, 0), '#b5c9b8', (1256, 0), (1220, 0)); a.add(fill(E(1166, 240, 5), '#d9b56a'))  # a door in the air
    st(a, Q(40, 424, 880, 428, 8), 22, '#4b383c', (1, 1)); [a.add(fill(bx(x, 412, 26, 26, 2), '#2a2029')) for x in range(80, 880, 62)]
    for x in range(0, 1300, 40): a.add(fill(poly([(x, -5), (x+44, -5), (x+44, R(4, 34)), (x+22, R(10, 46)), (x, R(4, 34))]), '#00000000'))
    a.shade(bx(0, 0, 1300, 900), SHADE, (0, 920), (0, 700), .8)
    return a

def rubble(seed, w=1200, h=230):
    a = Sheet(w, h, seed); ridge = [(x, h-(h*.7)*math.sin(math.pi*x/w)**.7*R(.6, 1.05)) for x in range(0, w+1, 50)]; d = poly([(0, h)]+ridge+[(w, h)]); c = '#7c5f5d'; a.add(fill(d, c)); a.shade(d, SHADE, (0, h+10), (0, h*.35), .8)
    for _ in range(int(w*.36)):
        x = R(10, w-30); top = h-(h*.66)*math.sin(math.pi*x/w)**.7; y = R(top, h-6); z = R(9, 24); t = R(-.6, .6); C, S = math.cos(t), math.sin(t); p = [(x+u*C-v*S, y+u*S+v*C) for u, v in [(0, 0), (z, 0), (z, z*.42), (0, z*.42)]]; k = random.choice(['#a4685a', '#8d5a50', '#b98a78', '#6b5157', '#c9b7a2', '#94867f']); a.add(fill(poly(p), k)); st(a, [p[0], ((p[0][0]+p[1][0])/2, (p[0][1]+p[1][1])/2), p[1]], 2.4, mix(k, '#ffe3b4', .5), (.6, .6))
    for _ in range(int(w/75)):
        x = R(40, w-140); y = h-(h*.6)*math.sin(math.pi*x/w)**.7*R(.5, 1.1); l, t = R(80, 190), R(-.7, .3); q = [(x, y), (x+l*.5*math.cos(t), y+l*.5*math.sin(t)+3), (x+l*math.cos(t), y+l*math.sin(t))]; k = random.choice(['#a08770', '#6f5c58', '#bfa98c']); st(a, q, R(9, 16), k, (1, 1)); st(a, [(X, Y-4) for X, Y in q], 2.6, mix(k, '#ffe9c4', .6), (.9, .9))
    return a

def crane():
    """The wrecker, two streets away"""
    a = Sheet(900, 900, 44); C = '#8d828c'; st(a, [(300, 880), (560, 420), (770, 60)], 13, C, (1, .8)); st(a, [(340, 880), (590, 430), (770, 60)], 8, C, (1, .8))
    for i in range(16): t = i/16; x, y = 300+470*t, 880-820*t; st(a, [(x, y), (x+44*(1-t)+4, y-16)], 4, C, (1, 1)); st(a, [(x+44*(1-t)+4, y-16), (x+30, y-51)], 4, C, (1, 1))
    st(a, [(770, 60), (772, 260), (768, 430)], 3.4, C, (1, 1)); a.add(fill(E(768, 462, 34, 36), '#776c78')); d = curve([(180, 890), (190, 800), (260, 780), (350, 790), (400, 830), (396, 890)]); a.add(fill(d, C)); st(a, [(230, 800), (120, 600), (770, 62)], 2.6, C, (1, 1), .7)
    return a

def pole():
    """A wooden post for the wires, with a lamp of the city on its arm"""
    a = Sheet(420, 1100, 45); st(a, [(120, 1100), (118, 600), (122, 0)], 26, '#5d4a4c', (1.1, .9)); st(a, [(112, 1096), (110, 600), (115, 10)], 6, '#e2b88c', (.9, .8)); [st(a, [(120+R(-8, 8), y), (120+R(-6, 6), y+60)], 2, '#3a2d33', (.2, .2)) for y in range(20, 1050, 40)]
    for y in (70, 118): st(a, Q(20, y, 226, y), 13, '#54434a', (1, 1)); st(a, Q(20, y-4, 226, y-4), 3, '#d9b08a', (1, 1)); [a.add(fill(curve([(x-6, y-8), (x-5, y-24), (x+5, y-24), (x+6, y-8)]), '#8fa8a4')) for x in (32, 74, 170, 214)]
    st(a, [(122, 260), (190, 214), (270, 210), (330, 232)], 9, '#6d6068', (1, 1)); st(a, [(122, 300), (180, 236), (240, 212)], 5, '#6d6068', (1, 1)); ob(a, curve([(296, 240), (312, 222), (348, 222), (364, 240), (330, 250)]), '#7d727a', '#3a313a', (370, 0), (300, 0)); ob(a, curve([(304, 246), (356, 246), (350, 276), (330, 290), (310, 276)]), '#efe2c8', '#a3938c', (360, 290), (312, 246))
    for x, y, w, h, c in ((98, 640, 46, 62, '#e6d4ac'), (102, 716, 40, 50, '#c98f5a')): ob(a, bx(x, y, w, h, 2), c, '#7d6055', (x+w, 0), (x, 0)); [st(a, Q(x+7, y+14+i*13, x+w-7, y+14+i*13), 3, '#5a4048', (.7, .7)) for i in range(3)]
    return a

def blade(words, c, ink, seed, w=150, h=330, balls=False):
    """A sign that sticks out over the pavement"""
    a = Sheet(w+60, h+90, seed); st(a, Q(0, 14, w+56, 14), 8, '#3a2f38', (1, 1)); [st(a, [(x, 14), (x, 36)], 4, '#3a2f38', (1, 1)) for x in (24, w-4)]
    if balls:
        for x, y in ((46, 78), (124, 78), (85, 138)): st(a, [(x, 14), (x, y-26)], 4, '#a87a34', (1, 1)); ob(a, E(x, y, 29), '#e9b440', '#7f4d20', (x+30, y+30), (x-8, y-10), '#ffefad', (x-30, y-26), (x-2, y)); a.add(fill(E(x-10, y-11, 7), '#fff8dc'))
        y0 = 184
    else: y0 = 34
    d = bx(10, y0, w, h-y0+34, 2); ob(a, d, c, mix(c, '#2a1c2a', .7), (w+20, h), (30, y0), mix(c, '#fff0d0', .6), (0, y0), (50, y0+40)); st(a, Q(10, y0, w+10, y0), 7, '#e2c79c', (1, 1)); st(a, Q(10, h+34, w+10, h+34), 7, '#b08f6c', (1, 1))
    n = len(words)
    for i, s in enumerate(words): painted(a, 10+w/2, y0+(h-y0+34)*(i+.5)/n+15, s, 46, ink, 'font-weight="bold"', .22, "'Arial Narrow', Arial, sans-serif", min(w-22, 30*len(s)))
    return a

def shine_chair():
    """The throne of the shoe shine: two brass feet, a rag, and nobody. Two units are one centimetre"""
    a = Sheet(420, 460, 47); W, WD, WL = '#8a5a44', '#38252d', '#e5b283'
    ob(a, poly([(30, 330), (330, 330), (390, 452), (30, 452)]), W, WD, (0, 470), (0, 330), WL, (400, 330), (300, 360)); st(a, Q(28, 330, 332, 330), 9, WL, (1, 1)); [st(a, Q(30, y, 390, y), 4, WD, (.9, .9)) for y in (372, 412)]
    ob(a, bx(62, 214, 190, 116, 1), W, WD, (50, 0), (220, 0)); ob(a, curve([(60, 214), (62, 70), (90, 40), (156, 30), (224, 40), (250, 70), (252, 214)]), W, WD, (50, 0), (200, 0), WL, (262, 0), (228, 0)); s = curve([(84, 204), (86, 92), (110, 70), (156, 64), (204, 70), (226, 92), (228, 204)]); ob(a, s, '#8c3b3e', '#3e1b28', (80, 0), (180, 0), '#d98a6c', (234, 90), (196, 130)); [a.add(fill(E(x, y, 4), '#4a1f2a')) for x, y in ((120, 112), (156, 106), (192, 112), (120, 158), (156, 152), (192, 158))]
    c = curve([(56, 210), (156, 202), (262, 210), (270, 232), (156, 240), (52, 232)]); ob(a, c, '#a24a48', '#4a1f2a', (50, 0), (200, 0), '#eaa080', (276, 0), (230, 0)); st(a, [(110, 218), (128, 224), (120, 234)], 5, '#d9c7a6', (.4, .4))
    for x in (54, 256): st(a, [(x, 330), (x, 160), (x+4, 148)], 13, WD if x < 100 else W, (1, 1)); ob(a, curve([(x-14, 156), (x, 144), (x+18, 152), (x+18, 168), (x-12, 170)]), W, WD, (x-14, 0), (x+10, 0))
    for x in (276, 332): st(a, [(x, 356), (x+2, 318), (x+4, 296)], 8, '#a87830', (1, 1)); ob(a, curve([(x-22, 292), (x-6, 280), (x+18, 282), (x+34, 294), (x+20, 302), (x-16, 302)]), '#e6b84c', '#7a4f20', (0, 306), (0, 280), '#fff0b4', (x-20, 282), (x+10, 292))
    d = curve([(286, 344), (322, 338), (352, 346), (366, 392), (350, 400), (336, 372), (318, 402), (300, 376), (288, 384)]); ob(a, d, '#d8b45c', '#8a5c34', (0, 404), (0, 340)); ob(a, bx(96, 402, 40, 26, 1), '#3f3a48', '#1f1a24', (140, 0), (96, 0)); a.add(fill(E(116, 402, 20, 5), '#8f8a96'))
    return a

def fence():
    """Low iron, with a point on each bar"""
    a = Sheet(1000, 110, 48); C = '#3f3742'
    for y in (30, 92): st(a, Q(0, y, 1000, y, 10, .6), 6, C, (1, 1))
    for x in range(10, 1000, 24): st(a, [(x, 108), (x, 60), (x, 16)], 4.4, C, (1, 1)); a.add(fill(poly([(x-5, 17), (x, 2), (x+5, 17)]), C)); st(a, [(x-1.6, 106), (x-1.6, 60), (x-1.6, 16)], 1.4, '#c9a48c', (1, 1))
    return a

def ground():
    """The road and its two pavements from above. The far end is on the right. A unit is two centimetres: 118 metres by 16"""
    a = Sheet(5900, 800, 49); full = bx(0, 0, 5900, 800); a.add(fill(full, '#a79a93')); S = lambda s: (s+6)*50; L0, R0 = 165, 635
    for _ in range(420): x, y = R(0, 5900), R(L0, R0); w, h = R(40, 300), R(5, 26); a.add(fill(curve([(x, y), (x+w*.5, y-h), (x+w, y+R(-6, 6)), (x+w*.5, y+h)]), random.choice(['#9b8e8a', '#b3a69b', '#948789', '#aea093'])))
    for _ in range(90):  # cracks, and the tar that mended them
        x, y = R(0, 5900), R(L0, R0); q = [(x, y)]; [q.append((q[-1][0]+R(20, 60), q[-1][1]+R(-26, 26))) for _ in range(6)]; st(a, q, R(3, 6), random.choice(['#6b5f66', '#7a6d70', '#5c5159']), (.2, .2))
    for x in range(120, 5900, 300): st(a, Q(x, 397, x+130, 399), 7, '#d6c295', (.8, .8), .6)
    for x, y in ((900, 520), (2500, 300), (4100, 470)): a.add(fill(E(x, y, 26), '#5f545c')); a.add(f'<circle cx="{x}" cy="{y}" r="19" fill="none" stroke="#8f8286" stroke-width="4"/>')
    for y0, y1, k in ((0, L0, 0), (R0, 800, 1)):
        d = bx(0, y0, 5900, y1-y0); a.add(fill(d, '#c4b6a5' if k else '#b1a59f'))
        for x in range(0, 5900, 90): st(a, Q(x, y0, x+R(-4, 4), y1, 3), 3, '#8d7f7d', (1, 1)); a.add(fill(bx(x+3, y0+3, 84, y1-y0-6), random.choice(['#ccbfae', '#bcae9f', '#c4b6a5']), 'opacity=".5"'))
        for _ in range(60): x, y = R(0, 5900), R(y0+8, y1-8); q = [(x, y)]; [q.append((q[-1][0]+R(8, 34), q[-1][1]+R(-16, 16))) for _ in range(4)]; st(a, q, 2.6, '#8a7b7b', (.2, .2))
        for _ in range(170): x, y = R(0, 5900), R(y0+6, y1-6); z = R(3, 9); a.add(fill(poly([(x, y), (x+z, y-z*.6), (x+z*1.7, y+z*.3), (x+z*.6, y+z)]), random.choice(['#efe3d0', '#7d6a66', '#a5643f', '#d8c7ae', '#8b8258'])))
        e = L0-6 if not k else R0+6; st(a, Q(0, e, 5900, e, 40, .8), 13, '#ddd0bd', (1, 1)); st(a, Q(0, e+(11 if not k else -11), 5900, e+(11 if not k else -11), 40, .8), 9, '#6d6068', (1, 1))
        for _ in range(260): x = R(0, 5900); y = (L0+R(10, 34)) if not k else (R0-R(10, 34)); z = R(3, 10); a.add(fill(poly([(x, y), (x+z, y-z*.6), (x+z*1.7, y+z*.3), (x+z*.6, y+z)]), random.choice(['#efe3d0', '#8d6a5a', '#a5643f', '#6f5c58', '#d8c7ae'])))
    # the shadow of the left side. Where the houses are gone, the sun gets in.
    edge = [(-6, 330), (9.6, 330), (10, 230), (17.4, 230), (18, 40), (29.6, 40), (30, 345), (41.8, 345), (42, 285), (51.8, 285), (52, 316), (63, 316), (63.4, 372), (76, 372), (112, 340)]
    d = poly([(S(s)-y*.45, y) for s, y in edge]+[(6100, 0), (-200, 0)]); a.add(f'<path d="{d}" fill="#4c4258" opacity=".5"/>')
    for s in (4, 26, 48, 70, 92): st(a, [(S(s)-0, 128), (S(s)-170, 330), (S(s)-340, 540)], 11, '#4c4258', (1, .5), .5)
    # in front of the door the cement was wet once, and somebody crossed it in high heels
    for i in range(7):
        x, y = S(45.4)+i*31, 716+(9 if i % 2 else -9)+i*2; a.add(fill(curve([(x+3, y-5), (x+13, y-6), (x+22, y), (x+13, y+6), (x+3, y+5)]), '#77696c'), fill(E(x-6, y, 2.8), '#6b5d62')); st(a, [(x+4, y+6), (x+13, y+7), (x+22, y+2)], 1.8, '#efe3d0', (.3, .3))
    return a

def end():
    """The far end: the street goes on towards the river, and the sun is there. The horizon is at 720"""
    a = Sheet(2400, 900, 50); H = 720; vx = 1200
    for s in (-1, 1):
        for i, (x0, x1, h0, h1, c) in enumerate([(900, 640, 300, 250, '#b79c90'), (640, 460, 210, 180, '#c2a798'), (460, 330, 190, 160, '#cbb1a0'), (330, 240, 150, 120, '#d3bba8'), (240, 170, 104, 88, '#dac3ae'), (170, 110, 76, 58, '#e0cbb4')][::-1]):
            X0, X1 = vx+s*x0, vx+s*x1; d = poly([(X0, H-h0), (X1, H-h1), (X1, H+x1*.05), (X0, H+x0*.05)]); k = c if s > 0 else mix(c, '#7d6f80', .4); a.add(fill(d, k)); a.shade(d, mix(k, '#fff0cc' if s > 0 else '#5f5468', .5), (X1, 0), (X0, 0), .7)
            for j in range(4):
                t0, t1 = (j+.25)/4, (j+.65)/4; f = lambda t, v: (X0+(X1-X0)*t, H-(h0+(h1-h0)*t)*v); a.add(fill(poly([f(t0, .84), f(t1, .84), f(t1, .6), f(t0, .6)]), mix(k, '#6b5a66', .5))); a.add(fill(poly([f(t0-.03, .34), f(t1+.05, .34), f(t1+.05, .02), f(t0-.03, .02)]), mix(k, '#6b5a66', .4)))
            st(a, [(X0, H-h0), ((X0+X1)/2, H-(h0+h1)/2), (X1, H-h1)], 7*(x0/900)+2, mix(k, '#fff0d0', .4), (1, 1))
    # a water tower, and the bridge over the Mississippi, very far
    for x in (1290, 1312, 1334): st(a, [(x, H-60), (1312+(x-1312)*.7, H-150)], 4, '#c5b0a8', (1, 1))
    a.add(fill(curve([(1284, H-150), (1284, H-190), (1312, H-206), (1340, H-190), (1340, H-150), (1312, H-142)]), '#c5b0a8')); st(a, [(1100, H-14), (1146, H-44), (1200, H-52), (1254, H-44), (1300, H-14)], 4, '#d3bfb2', (1, 1)); st(a, Q(1080, H-14, 1320, H-14), 4, '#d3bfb2', (1, 1)); [st(a, [(x, H-14), (x, H-46)], 2.4, '#d3bfb2', (1, 1)) for x in range(1130, 1290, 20)]
    return a

def sky():
    """It is stretched all round the street, so it is drawn big: its grain has to be as fine as that of the houses"""
    a = Sheet(4096, 1400, 51); d = bx(-9, -9, 4114, 1420); a.add(fill(d, '#c9c0bd')); a.shade(d, '#93a0b0', (0, -240), (0, 860), .85); a.shade(d, '#f3d3a4', (0, 1430), (0, 560), 1); a.glow((1920, 1290), 1240, '#ffe9bd', 1, 620)
    def cloud(x0, x1, y, h, c, l, k, n=9):
        q = curve([(x0+(x1-x0)*i/n, y-h*math.sin(math.pi*i/n)*R(.4, 1.2)) for i in range(n+1)]+[(x1-(x1-x0)*i/n, y+h*.3*math.sin(math.pi*i/n)) for i in range(1, n)]); a.add(fill(q, c)); a.shade(q, l, (1920, y+h*1.4), (1920, y-h), .9); a.shade(q, k, (0, y-h*1.2), (0, y+h*.3), .6)
    for q in [(80, 620, 210, 40), (520, 980, 130, 26), (1080, 1640, 240, 44), (1500, 2010, 110, 30), (240, 700, 390, 22), (1180, 1560, 420, 18), (760, 1150, 330, 16)]: cloud(*[v*2 for v in q], '#dccbc0', '#fbdfae', '#a5a7b4')
    return a

# ───────── His room ─────────

K, KD, KL = '#80503a', '#422832', '#cf8c5c'
def room_wall():
    """The wall behind the bed: spotted paper, three postcards, a flag, and her shadow. 6 × 2.9 metres; two units are one centimetre"""
    a = Sheet(1200, 580, 61); d = bx(-9, -9, 1220, 600); a.add(fill(d, '#a9764f'))
    for x in range(0, 1200, 46): st(a, Q(x, 0, x+R(-2, 2), 520, 4), 3, '#94613f', (1, 1), .7)
    for i, x in enumerate(range(12, 1200, 46)):
        for y in range(20+(i % 2)*24, 500, 48): a.add(fill(curve([(x, y-8), (x+6, y-1), (x+3, y+7), (x-4, y+6), (x-6, y-2)]), '#8a4f3c')); st(a, [(x, y+6), (x+3, y+13), (x+9, y+16)], 2.4, '#7d7a50', (.7, .1))
    a.shade(d, '#33212d', (-20, 0), (640, 0), .97); a.shade(d, '#33212d', (0, -30), (0, 220), .75); a.glow((938, 250), 460, '#ffd48a', .95, 330); a.glow((938, 250), 200, '#fff0c0', .8, 150)
    # her shadow, thrown by the lamp. The curtain that hangs there gives it two wings.
    def shadow():
        for s, q in ((-1, [(236, 330), (196, 236), (120, 150), (52, 120), (60, 190), (74, 250), (100, 310), (140, 372), (190, 420), (236, 430)]), (1, [(300, 330), (330, 240), (392, 158), (456, 128), (452, 196), (440, 254), (416, 314), (384, 372), (342, 420), (300, 430)])):
            a.add(fill(curve(q), '#4b2c34'))
            for i in range(5): t = i/5; x0, y0 = q[1][0]+(q[3][0]-q[1][0])*t, q[1][1]+(q[3][1]-q[1][1])*t; st(a, [(x0, y0+10), (x0+s*4, y0+90), (268+s*(60+t*60), 392)], 4, '#7a4a3e', (.2, .1))
        a.add(fill(curve([(214, 520), (206, 400), (216, 320), (246, 292), (292, 292), (320, 320), (330, 400), (324, 520)]), '#43262f'), fill(curve([(236, 268), (232, 232), (252, 206), (284, 206), (304, 232), (300, 268), (268, 292)]), '#43262f'))
    a.group('opacity=".72"', shadow)
    # what he has on the wall
    for x, y, c, s, r in ((560, 170, '#7fa3a8', '#d9b56a', -4), (640, 150, '#d98f66', '#5f3a42', 3), (600, 232, '#8fa07a', '#e6cfa4', 2)):
        a.add(f'<g transform="rotate({r} {x} {y})">'); ob(a, bx(x-34, y-24, 68, 48), '#f0e0be', '#a98a68', (x-34, 0), (x+30, 0)); a.add(fill(bx(x-29, y-19, 58, 38), c), fill(curve([(x-29, y+19), (x-29, y+4), (x-8, y-3), (x+10, y+6), (x+29, y), (x+29, y+19)]), s), fill(E(x+13, y-9, 5), '#fff0cc'), fill(E(x, y-25, 2.6), '#8c3436')); a.add('</g>')
    fl = poly([(700, 54), (806, 50), (808, 214), (704, 218)]); a.add(fill(fl, '#efe0c4')); [st(a, Q(712+i*17, 54, 714+i*17, 216), 8.6, '#a63d3c', (1, 1)) for i in range(6)]; a.add(fill(poly([(702, 142), (758, 140), (760, 216), (704, 218)]), '#3f5270')); [a.add(fill(E(712+i*13, 152+j*14, 2.4), '#f3e6cc')) for i in range(4) for j in range(5)]; a.shade(fl, '#4a2830', (690, 0), (800, 0), .5)
    # the skirting board, and the crack that comes down from the corner
    ob(a, bx(-9, 524, 1220, 60), '#8a6148', '#2f1f2a', (0, 0), (900, 0)); st(a, Q(-9, 526, 1210, 526, 8), 5, '#d9a878', (1, 1)); st(a, [(1130, 0), (1112, 60), (1140, 120), (1118, 190), (1130, 250)], 3, '#6d4436', (.9, .1))
    return a

def room_side(seed, lit):
    """The side walls, 4.4 × 2.9 metres, with the light of the lamp from one edge"""
    a = Sheet(880, 580, seed); d = bx(-9, -9, 900, 600); a.add(fill(d, '#8d6047'))
    for i, x in enumerate(range(12, 880, 46)):
        st(a, Q(x+23, 0, x+23+R(-2, 2), 520, 4), 3, '#7a4f3b', (1, 1), .7); [a.add(fill(curve([(x, y-8), (x+6, y-1), (x+3, y+7), (x-4, y+6), (x-6, y-2)]), '#74443a')) for y in range(20+(i % 2)*24, 500, 48)]
    if lit: a.glow((60, 260), 420, '#ffc97c', .8, 320); a.shade(d, '#2c1c28', (900, 0), (260, 0), .97)
    else: a.shade(d, '#2c1c28', (0, 0), (900, 0), .95); a.shade(d, '#2c1c28', (0, -20), (0, 500), .5)
    if not lit:  # a window on this side, with the curtain drawn: outside it’s still day
        w = bx(250, 120, 250, 300); a.add(fill(bx(236, 106, 278, 328), '#c39c74')); a.add(fill(w, '#d9a070')); a.shade(w, '#f7dcae', (0, 120), (0, 420), .7)
        for i in range(9): x = 250+i*28; q = curve([(x, 112), (x+30, 112), (x+27, 280), (x+31, 440), (x+3, 440), (x+5, 280)]); ob(a, q, '#a8514a', '#5a2833', (x, 0), (x+24, 0), '#e59a74', (x+32, 0), (x+14, 0))
        st(a, Q(226, 108, 526, 108), 9, '#5a3c38', (1, 1))
    ob(a, bx(-9, 524, 900, 60), '#7a5443', '#2f1f2a', (900, 0) if lit else (0, 0), (200, 0) if lit else (880, 0)); st(a, Q(-9, 526, 890, 526, 6), 5, '#c08f68', (1, 1))
    return a

def room_floor():
    """Boards, and a rag rug. 6 × 4.4 metres, seen from above: the bed is up"""
    a = Sheet(1200, 880, 64); d = bx(-9, -9, 1220, 900); a.add(fill(d, '#7d5340'))
    for i, y in enumerate(range(0, 880, 34)): a.add(fill(bx(-9, y+1, 1220, 32), random.choice(['#84583f', '#764c3b', '#8d6047', '#7d5340']))); st(a, Q(-9, y, 1210, y, 9), 3, '#4a2f2e', (1, 1)); [st(a, Q(x, y, x, y+34, 2), 3, '#4a2f2e', (1, 1)) for x in (R(0, 600), R(600, 1200))]; [st(a, Q(x, y+R(8, 26), x+R(60, 200), y+R(8, 26)), 1.6, '#5c3a33', (.1, .1)) for x in (R(0, 1000), R(0, 1000))]
    a.glow((900, 160), 560, '#ffc97c', .8, 420); a.shade(d, '#2b1a25', (0, 0), (760, 0), .9); a.shade(d, '#2b1a25', (0, 900), (0, 520), .6)
    C = ['#a8473d', '#d9a85a', '#5f7f80', '#e6cfa4', '#6b4a5c', '#3f5a66']
    for i in range(9): k = 1-i/9.5; a.add(fill(E(640, 560, 270*k, 140*k, 18), C[i % 6])); [st(a, [(640+math.cos(t)*262*k, 560+math.sin(t)*136*k), (640+math.cos(t+.08)*262*k, 560+math.sin(t+.08)*136*k), (640+math.cos(t+.15)*262*k, 560+math.sin(t+.15)*136*k)], 3, '#2f1f2a', (.3, .3), .5) for t in [j*.3 for j in range(21)]]
    a.shade(E(640, 560, 270, 140, 18), '#2b1a25', (370, 700), (760, 500), .7)
    return a

def guitar_of_his(a):
    gb = curve([(-80, 0), (-70, -40), (-36, -51), (-4, -36), (22, -38), (46, -28), (54, 0), (46, 28), (22, 38), (-4, 36), (-36, 51), (-70, 40)]); a.add(fill(curve([(-83, 4), (-72, -38), (-36, -47), (-4, -32), (22, -34), (48, -24), (57, 5), (48, 34), (22, 44), (-4, 42), (-36, 57), (-72, 46)]), '#3f2329')); ob(a, gb, '#c9803f', '#6e3627', (-84, 20), (-6, 0), '#ffd58c', (66, -40), (0, 6))
    for r, w, c in ((21, 2, '#5b2d22'), (17.6, 1.4, '#f0cd92')): a.add(f'<circle cx="18" cy="0" r="{r}" fill="none" stroke="{c}" stroke-width="{w}"/>')
    a.add(fill(E(18, 0, 14), '#24161c'), fill(B(-44, -14, 8, 28), '#43252a'), fill(B(30, -6.5, 132, 13), '#4a2b2c')); [a.add(fill(B(x, -6, 1.4, 12), '#c9a57c')) for x in range(64, 160, 12)]; [a.add(fill(E(x, 0, 1.7), '#efe0c0')) for x in (82, 106, 130)]
    a.add(fill(poly([(160, -7), (198, -11), (200, 10), (160, 7)]), '#5e3330')); [a.add(fill(E(x, y, 3, 3.4), '#e8dcc4')) for x in (170, 181, 192) for y in (-13, 13)]; [a.add(brush([(-40, y), (60, y), (162, y)], .8, '#f3e3c0', taper=(1, 1))) for y in (-4, -1.4, 1.4, 4)]

def bed(point=False):
    """Furry in his bed, singing. He keeps his eyes closed. With `point` he has stopped, and his finger is on whoever looks. 460 units are one metre: 2.56 × 1.91"""
    a = Sheet(1180, 880, 65); X0, Y0 = 250, 170   # where the drawing of the map card was
    # headboard, of iron
    I, IL = '#3b2c36', '#c98f66'
    for x in range(900, 1150, 40): st(a, Q(x, 330, x, 800), 9, I, (1, 1)); st(a, Q(x+3, 330, x+3, 600), 2, IL, (1, 1))
    st(a, [(866, 860), (864, 380), (892, 316), (1000, 296), (1110, 316), (1148, 380), (1150, 870)], 17, I, (1, 1)); st(a, [(872, 520), (872, 384), (898, 324), (1000, 303), (1104, 322), (1140, 384)], 4, IL, (.4, .8)); [ob(a, E(x, y, 15), '#c99a4c', '#5e3a22', (x+15, y+15), (x-6, y-6)) for x, y in ((866, 344), (1148, 344))]
    def him():
        for pts in ([(626, 232), (690, 218), (780, 236), (812, 300), (796, 392), (660, 400), (620, 320)], [(520, 262), (560, 236), (660, 236), (724, 270), (730, 392), (520, 398)]):
            ob(a, curve(pts), '#e9dbc4', '#8c7484', (500, 0), (700, 0), '#fff6dc', (800, 240), (690, 330)); st(a, [(pts[0][0]+40, pts[0][1]+14), (pts[0][0]+70, pts[0][1]+50), (pts[0][0]+60, pts[0][1]+90)], 3, '#b39f9c', (.2, 0))
        body = curve([(530, 250), (546, 228), (580, 214), (612, 212), (650, 220), (684, 240), (700, 300), (704, 400), (512, 400), (520, 310)]); ob(a, body, '#efe3cb', '#8d7a88', (506, 0), (620, 0), '#fffaf0', (712, 250), (640, 300))
        for q in ([(560, 300), (570, 330), (566, 370)], [(672, 262), (664, 300), (672, 350)], [(628, 250), (632, 300), (626, 360)]): st(a, q, 2.4, '#b39f9c', (.2, 0))
        st(a, [(560, 224), (566, 300), (562, 390)], 10, '#8c3436', (1, 1)); st(a, [(652, 222), (660, 300), (660, 390)], 10, '#8c3436', (1, 1))
        nk = curve([(576, 176), (626, 166), (632, 214), (606, 232), (580, 218)]); a.add(fill(nk, K)); a.shade(nk, KD, (570, 190), (634, 215), 1); a.add(fill(poly([(574, 208), (603, 234), (588, 250), (560, 222)]), '#fff8e6'), fill(poly([(636, 204), (605, 234), (626, 248), (650, 218)]), '#fff8e6')); st(a, [(604, 236), (603, 300), (604, 390)], 1.8, '#b39f9c')
        # head, three quarters to the left, a little back, as he sings
        a.add('<g transform="rotate(7 606 190)">'); ob(a, E(630, 148, 8, 13), K, KD, (618, 0), (634, 0), KL, (640, 0), (628, 0)); st(a, [(628, 142), (633, 148), (629, 155)], 2, KD, (.2, .2))
        hd = curve([(596, 86), (570, 90), (553, 106), (547, 126), (544, 143), (541, 158), (545, 177), (554, 195), (570, 204), (590, 201), (608, 188), (622, 170), (630, 146), (632, 118), (618, 95)]); ob(a, hd, K, KD, (534, 0), (584, 0), KL, (638, 110), (590, 150)); a.glow((572, 122), 22, '#d99a6a', .6, 10)
        sb = curve([(612, 112), (626, 112), (634, 128), (630, 150), (623, 146), (621, 130)]); a.add(fill(sb, '#b8aca6')); a.shade(sb, '#f3e9da', (640, 110), (618, 134), .8); [a.add(fill(E(R(614, 632), R(114, 144), 1), random.choice(['#efe6da', '#7d7276']))) for _ in range(18)]
        for y in (116, 123): st(a, [(556, y+3), (572, y-1), (590, y+3)], 1.6, '#5b3430', (0, 0))
        # the glasses, and his eyes closed behind them
        st(a, [(549, 135), (557, 131), (566, 135)], 4, '#cdc3b8', (.4, .5)); st(a, [(576, 135), (588, 129), (603, 135)], 4.2, '#cdc3b8', (.5, .3))
        for cx, rx in ((556, 10.5), (588, 14)):
            a.add(fill(E(cx, 146, rx, 9.6), '#94603f'))
            if point: a.add(fill(curve([(cx-rx*.7, 147), (cx, 142.4), (cx+rx*.7, 147), (cx, 150)]), '#efe2cf'), fill(E(cx-rx*.16, 146.4, 3.2, 3.4), '#2a1820')); st(a, [(cx-rx*.75, 146.6), (cx, 142), (cx+rx*.75, 146.6)], 2.4, '#2a1820', (.4, .4))
            else: st(a, [(cx-rx*.72, 146.5), (cx, 150.4), (cx+rx*.72, 146.8)], 2.6, '#2a1820', (.3, .3)); st(a, [(cx-rx*.6, 142.4), (cx, 141), (cx+rx*.6, 142.6)], 1.4, '#5b3430', (.1, .1))
            a.add(f'<path d="{curve([(cx-rx-1, 138), (cx, 135.4), (cx+rx+1, 137.6), (cx+rx+1.6, 147), (cx+rx*.6, 156), (cx-rx*.6, 156), (cx-rx-1.4, 147)])}" fill="none" stroke="#1f1720" stroke-width="3.2"/>'); st(a, [(cx-rx*.5, 140), (cx-rx*.75, 146)], 1.8, '#ffe9bf', (.4, .1), .8)
        st(a, [(566, 143), (570, 140), (574, 143)], 3.2, '#1f1720', (1, 1)); st(a, [(603, 142), (616, 141), (630, 143)], 3, '#1f1720', (1, .7))
        ns = curve([(567, 146), (561, 157), (557, 165), (562, 170), (572, 170), (578, 166), (575, 158)]); a.add(fill(ns, '#8a573e')); a.shade(ns, KD, (554, 174), (572, 154), .8); st(a, [(558, 166.5), (566, 171), (577, 166.5)], 1.8, '#3a222b', (.3, .3))
        st(a, [(583, 164), (591, 173), (590, 186)], 1.8, '#5a3632', (.2, 0)); a.add(fill(curve([(550, 179), (557, 174), (566, 175), (577, 173.6), (587, 180), (577, 180.4), (566, 179), (557, 180.4)]), '#d5cbc0'))
        if point: st(a, [(556, 186), (567, 184.6), (580, 187)], 2.8, '#2b1520', (.3, .3))
        else: a.add(fill(curve([(558, 184), (567, 182), (577, 184), (578, 191), (567, 195), (558, 191)]), '#2b1520')); st(a, [(558, 192), (567, 196.4), (577, 192.4)], 2.2, '#a8694c', (.2, .2)); st(a, [(597, 178), (602, 184), (600, 192)], 1.5, '#5a3632', (0, 0))
        # his cap: soft wool, pulled down
        cp = curve([(544, 122), (546, 100), (562, 80), (592, 68), (622, 74), (640, 94), (642, 116), (618, 111), (590, 109), (564, 114)]); ob(a, cp, '#5c4457', '#251a2a', (540, 0), (600, 0), '#d99c80', (648, 80), (606, 104)); rm = curve([(541, 126), (562, 113), (592, 106), (620, 108), (643, 116), (642, 104), (618, 97), (590, 95), (560, 102), (541, 115)]); a.add(fill(rm, '#6d5165')); a.shade(rm, '#2a1d2c', (536, 0), (598, 0), .8); [st(a, [(548+i*8.6, 119-math.sin(i/11*3.1)*11), (549+i*8.6, 109-math.sin(i/11*3.1)*11)], 1.8, '#3a2838', (.8, .8)) for i in range(11)]; [st(a, q, 2, '#3a2838', (.3, .1)) for q in ([(570, 82), (580, 92), (584, 100)], [(604, 72), (606, 84), (604, 96)])]
        a.add('</g>')
        # his left arm, round to the neck of the guitar
        ob(a, curve([(664, 232), (690, 236), (712, 268), (722, 306), (706, 326), (678, 322), (664, 306), (684, 292), (676, 268)]), '#f6ecd6', '#94808a', (660, 310), (712, 270), '#fffaf0', (730, 260), (700, 290)); st(a, [(680, 300), (676, 312), (680, 324)], 6, '#d9c7ae', (.7, .7))
        a.group('transform="translate(560 336) rotate(-23)"', lambda: guitar_of_his(a))
        ob(a, curve([(682, 300), (662, 290), (648, 288), (644, 302), (650, 318), (664, 322), (682, 322)]), K, KD, (640, 326), (672, 296), KL, (690, 290), (664, 308))
        for i in range(4): x = 640+i*8; st(a, [(x+3, 284-i*3.4), (x-1, 294-i*3.4), (x+4, 305-i*2)], 7, K, (.8, .7)); st(a, [(x+5, 285-i*3.4), (x+2.4, 294-i*3.4), (x+6, 302-i*2)], 1.6, KD, (0, 0))
        st(a, [(667, 271), (663, 281), (667, 291)], 9.6, '#c9ccd0', (1, 1)); st(a, [(668, 273), (665, 281), (668, 289)], 2.6, '#fffdf4', (.8, .8))   # the little steel tube on his finger
        if point:  # his right arm goes up, and the finger comes at us
            ob(a, limb([(548, 250), (494, 300), (440, 262)], [56, 50, 32]), '#efe3cb', '#8d7a88', (520, 340), (486, 262), '#fffaf0', (470, 236), (490, 280)); [st(a, q, 2.2, '#b39f9c', (.2, 0)) for q in ([(520, 272), (504, 290), (506, 312)], [(486, 290), (474, 288), (468, 298)])]; st(a, [(452, 250), (444, 262), (430, 276)], 9, '#d9c7ae', (.8, .8))
            ob(a, curve([(444, 250), (428, 232), (408, 226), (394, 234), (392, 252), (404, 268), (426, 274)]), K, KD, (430, 280), (408, 234), KL, (400, 218), (412, 244))
            for k, (x, y) in enumerate(((398, 252), (402, 260), (410, 267))): st(a, [(414+k*4, 246+k*6), (x-4, y-3), (x+7, y+4)], 9, K, (.9, .7)); st(a, [(x-3, y+2), (x+6, y+7)], 1.7, KD, (.2, .2))
            st(a, [(420, 236), (396, 226), (366, 222), (338, 224)], 11, K, (1, .62)); st(a, [(414, 231), (390, 222), (362, 217.6), (342, 220)], 2, KL, (.2, .2)); [st(a, [(x, 218), (x-1, 226)], 1.6, KD, (.3, .3)) for x in (392, 367)]; a.add(fill(E(341, 222, 4, 2.6), '#d9a888')); st(a, [(424, 230), (410, 216), (396, 212)], 9, K, (1, .6))
            return
        # his right arm, and the hand over the strings
        ob(a, curve([(548, 232), (562, 252), (552, 288), (536, 320), (506, 334), (484, 322), (482, 298), (504, 266), (524, 240)]), '#efe3cb', '#8d7a88', (478, 330), (530, 262), '#fffaf0', (566, 230), (530, 270)); ob(a, limb([(494, 318), (524, 328), (556, 330)], [38, 34, 26]), '#efe3cb', '#8d7a88', (0, 350), (0, 312)); [st(a, q, 2.2, '#b39f9c', (.2, 0)) for q in ([(520, 270), (508, 290), (512, 304)], [(500, 306), (514, 314), (530, 312)])]
        st(a, [(552, 316), (556, 330), (551, 344)], 8, '#d9c7ae', (.8, .8)); ob(a, curve([(556, 318), (576, 312), (590, 320), (594, 332), (582, 342), (556, 342)]), K, KD, (0, 346), (0, 318), KL, (570, 308), (578, 328))
        for i, (x, y) in enumerate(((598, 318), (603, 326), (602, 335), (595, 343))): st(a, [(580, 320+i*6), (591, 317+i*7), (x, y+5)], 7.4, K, (1, .7)); st(a, [(583, 318+i*6), (591, 315+i*7), (x-2, y+2)], 1.6, KL, (.2, .2), .7)
        st(a, [(570, 318), (582, 310), (594, 309)], 7.6, K, (1, .7))
    C = ['#a8473d', '#d9a85a', '#5f7f80', '#e6cfa4', '#6b4a5c', '#b9744a', '#3f5a66']
    def patches(d, x0, x1, y0, y1, rows, lean=0):
        def f():
            last = None; h = (y1-y0)/rows
            for r in range(rows):
                for i in range(int((x1-x0)/58)+2):
                    c = random.choice([q for q in C if q != last]); last = c; x = x0+i*58-r*lean; y = y0+r*h; a.add(fill(poly([(x, y+R(-1, 1)), (x+57, y+R(-1, 1)), (x+56-lean, y+h), (x-lean, y+h)]), c)); st(a, Q(x+3, y+2, x+53, y+2, 3), 1.6, '#f6e6c4', (.9, .9), .5)
                    if (i+r) % 3 == 0: a.add(fill(poly([(x+1, y+h), (x+55, y+1), (x+55-lean, y+h)]), random.choice(C)))
        a.add(fill(d, '#8c5a4c')); a.inside(d, f)
    tp = poly([(84, 506), (420, 500), (880, 498), (1136, 502), (1146, 600), (50, 610)]); patches(tp, 60, 1150, 496, 612, 4, 7); a.shade(tp, '#2c1c2a', (60, 0), (760, 0), .95); a.shade(tp, '#ffdc98', (1140, 500), (820, 590), .6); a.shade(tp, '#2c1c2a', (0, 494), (0, 548), .6)
    a.group(f'transform="translate({X0} {Y0})"', him)
    mound = curve([(886, 604), (880, 560), (830, 540), (740, 530), (660, 520), (590, 512), (520, 526), (440, 536), (404, 508), (376, 498), (352, 520), (342, 604)]); patches(mound, 330, 900, 490, 610, 3, -9); a.shade(mound, '#2c1c2a', (330, 620), (640, 530), .95); a.shade(mound, '#ffe2a4', (0, 494), (0, 556), .75); st(a, [(880, 566), (830, 543), (740, 533), (660, 523), (590, 515), (520, 529), (440, 539), (404, 511), (376, 501), (354, 520)], 4, '#f6e2ba', (.2, .3))
    for q in ([(880, 566), (840, 580), (790, 584)], [(700, 530), (680, 560), (690, 596)], [(520, 530), (508, 562), (520, 598)], [(440, 540), (452, 570), (446, 598)]): st(a, q, 7, '#3a2430', (.1, .1), .6)
    # the quilt. On one side it lies flat: there is only one leg under it.
    top = lambda x: 594-6*math.sin(x/90)
    ed = [(x, top(x)) for x in range(70, 1130, 40)]; qd = curve([(52, 590)]+ed+[(1132, 580), (1130, 720), (1138, 838), (1000, 846), (860, 836), (700, 848), (520, 838), (340, 850), (180, 838), (56, 846), (62, 720)]); a.add(fill(qd, '#8c5a4c'))
    def quilt():
        last = None; z = 62
        for r in range(6):
            for i in range(19):
                x = 40+i*z-r*3; y = top(x+z/2)-8+r*52; c = random.choice([q for q in C if q != last]); last = c; d = poly([(x, y+R(-2, 2)), (x+z-2, y+R(-3, 3)), (x+z-5, y+50), (x-3, y+50)]); a.add(fill(d, c)); k = (i+r) % 4
                if k == 0: a.add(fill(poly([(x+1, y+49), (x+z-4, y+2), (x+z-6, y+49)]), random.choice(C)))
                if k == 2: a.add(fill(poly([(x+z*.46, y+6), (x+z-10, y+25), (x+z*.46, y+45), (x+7, y+25)]), random.choice(C))); a.add(fill(E(x+z*.46, y+25, 5), '#f0dcb4'))
                st(a, Q(x+4, y+5, x+z-7, y+4), 2, '#f6e6c4', (.9, .9), .55); st(a, Q(x+4, y+8, x+2, y+46, 3), 2, '#3a2430', (.8, .8), .4)
        for x in range(90, 1130, 118): st(a, [(x, 604), (x+R(-9, 9), 720), (x+R(-16, 16), 850)], 30, '#3a2430', (.1, .7), .5)
        a.shade(qd, '#2c1c2a', (40, 860), (640, 560), .95); a.shade(qd, '#ffdc98', (1130, 540), (780, 680), .7); a.shade(qd, '#2c1c2a', (0, 870), (0, 610), .85)
    a.inside(qd, quilt); st(a, ed, 5, '#f6e2ba', (.6, .8))
    # the cigar box where the money goes, and his bear
    ob(a, poly([(170, 512), (300, 506), (306, 556), (176, 562)]), '#c98f4e', '#6b3a2c', (160, 0), (280, 0), '#f3c98a', (310, 0), (280, 0)); a.add(fill(poly([(164, 502), (304, 495), (306, 510), (167, 518)]), '#e3b272'), '<g transform="rotate(-2.6 238 540)">'); text(a, 238, 545, 'BUSINESS', 20, '#4a2328', 'font-weight="bold" letter-spacing="1"'); a.add('</g>')
    for c, rx, ry in [((1044, 516), 30, 36), ((1044, 466), 25, 22), ((1024, 448), 9, 9), ((1064, 447), 9, 9), ((1018, 508), 10, 19), ((1072, 508), 10, 19)]: ob(a, E(*c, rx, ry), '#a9713f', '#5b3528', (c[0]-rx, c[1]+ry), (c[0]+rx*.4, c[1]), '#f3c07c', (c[0]+rx, c[1]-ry), (c[0], c[1]))
    a.add(fill(E(1042, 474, 11, 8.4), '#e3bd88'), fill(E(1042, 469.5, 4, 3), '#2b1820'), fill(E(1034, 461, 2.6), '#2b1820'), fill(E(1052, 461, 2.6), '#2b1820')); st(a, [(1020, 488), (1044, 495), (1068, 488)], 7, '#8c3436', (.7, .7))
    for x in (92, 1106): st(a, Q(x, 836, x, 878), 16, I, (1, 1))
    st(a, [(76, 850), (74, 600), (84, 520)], 13, I, (1, 1)); ob(a, E(84, 512, 13), '#c99a4c', '#5e3a22', (97, 525), (78, 506))
    return a

def lamp():
    """The only light. 460 units are one metre: 0.62 × 1.5"""
    a = Sheet(286, 690, 66); cx = 143; ob(a, bx(28, 330, 230, 26, 1), '#9a6a48', '#3a2430', (20, 0), (230, 0), '#f3c98a', (0, 326), (0, 352)); ob(a, bx(44, 356, 198, 330, 1), '#7d5340', '#2b1a25', (30, 0), (230, 0))
    for y in (376, 484): ob(a, bx(60, y, 166, 92), '#8d6047', '#2f1f2a', (50, 0), (220, 0)); a.add(fill(E(143, y+46, 8), '#d9a85a'))
    st(a, [(cx, 332), (cx-4, 280), (cx, 200)], 26, '#5b7f7c', (.9, .5)); ob(a, curve([(cx-30, 330), (cx-26, 284), (cx-9, 248), (cx+9, 248), (cx+26, 284), (cx+30, 330)]), '#5b7f7c', '#26343e', (cx-32, 0), (cx+16, 0), '#d6e6cc', (cx+34, 0), (cx+14, 0)); a.glow((cx, 150), 140, '#fff0c0', .75, 130)
    sh = poly([(cx-46, 62), (cx+46, 62), (cx+92, 212), (cx-92, 212)]); ob(a, sh, '#ffe9b0', '#e39a52', (0, 226), (0, 110)); st(a, [(cx-92, 212), (cx, 217), (cx+92, 212)], 7, '#b8693c', (1, 1)); st(a, Q(cx-46, 62, cx+46, 62), 6, '#c98f5a', (1, 1)); [st(a, Q(cx+q*.5, 64, cx+q, 210), 2, '#f0b56c', (.8, .8), .7) for q in (-60, -30, 0, 30, 60)]
    return a

def crate():
    """The table beside the bed is a crate: his teeth in a glass, his cigarettes, and a letter. 460 units are one metre: 1 × 0.82"""
    a = Sheet(460, 380, 67); W, WD, WL = '#a5764f', '#3e2730', '#f0c488'
    for x in (60, 372): st(a, Q(x, 200, x, 376), 24, WD if x < 100 else W, (1, 1))
    for y in (214, 270, 326): ob(a, bx(40, y, 366, 44, 1.5), W, WD, (30, 0), (330, 0), WL, (420, 0), (340, 0)); [st(a, Q(R(50, 160), y+R(10, 34), R(240, 390), y+R(10, 34)), 1.8, '#6d4638', (.1, .1)) for _ in range(3)]
    painted(a, 222, 304, 'PEACHES', 34, '#5a2f33', 'font-weight="bold" letter-spacing="4"', .3); tp = poly([(46, 168), (404, 168), (430, 206), (20, 206)]); a.add(fill(tp, '#b98a5c')); a.shade(tp, WD, (20, 0), (300, 0), .8); a.shade(tp, '#ffe0a0', (440, 160), (260, 200), .8); st(a, Q(20, 206, 430, 206, 6), 7, WL, (1, 1))
    # the glass, and the lamp in the water
    g = curve([(228, 92), (280, 92), (276, 184), (270, 194), (238, 194), (232, 184)]); a.add(f'<path d="{g}" fill="#cfe0d6" opacity=".42"/>'); wt = curve([(230, 118), (254, 121), (278, 118), (275, 184), (269, 191), (239, 191), (233, 184)]); a.add(f'<path d="{wt}" fill="#e7c98c" opacity=".5"/>'); a.add(f'<ellipse cx="254" cy="92" rx="26" ry="6" fill="none" stroke="#fff6dc" stroke-width="2.6"/>')
    ob(a, curve([(236, 172), (240, 158), (254, 153), (268, 158), (272, 172), (264, 178), (254, 170), (244, 178)]), '#c9756c', '#7d3a40', (236, 0), (266, 0)); [a.add(fill(curve([(238+i*5.4, 170-3*math.sin(i/5*3.1)), (242+i*5.4, 169-3*math.sin(i/5*3.1)), (242+i*5.4, 178-3*math.sin(i/5*3.1)), (239+i*5.4, 179-3*math.sin(i/5*3.1))]), '#fff8ea')) for i in range(6)]; st(a, [(234, 98), (236, 140), (240, 182)], 3.4, '#ffffff', (.2, .2), .9); st(a, [(276, 100), (274, 150)], 2.4, '#ffe9b0', (.4, .2)); a.glow((262, 128), 24, '#fff3cc', .7)
    # cigarettes and an ashtray with smoke
    ob(a, poly([(108, 128), (150, 124), (154, 186), (112, 190)]), '#b03b38', '#5a1f2a', (106, 0), (146, 0), '#e88a70', (156, 0), (142, 0)); [a.add(fill(B(118+i*9, 112-i*3, 7, 18), '#fbf3e2')) for i in range(3)]; a.add(fill(poly([(114, 146), (152, 143), (153, 160), (115, 163)]), '#f3e3c4'))
    ob(a, curve([(318, 180), (326, 168), (356, 164), (388, 168), (396, 180), (384, 192), (330, 192)]), '#8fa39a', '#33434a', (316, 0), (374, 0), '#e4efdc', (400, 0), (380, 0)); st(a, [(352, 172), (374, 164), (392, 158)], 6, '#fbf3e2', (1, 1)); a.add(fill(E(393, 157, 3.4), '#f08a4a')); st(a, [(394, 150), (384, 118), (398, 84), (386, 44), (396, 8)], 7, '#f3e6d2', (.1, .1), .45)
    return a

def leg():
    """The leg, standing in the corner by itself, with its shoe well polished. 460 units are one metre: 0.44 × 0.93"""
    a = Sheet(200, 430, 68); a.shade(curve([(20, 420), (100, 404), (190, 416), (110, 428)]), '#1f141c', (160, 0), (20, 0), .9); W, WD, WL = '#b98058', '#4a2c30', '#ffd9a0'
    ob(a, curve([(62, 30), (100, 20), (142, 28), (148, 90), (136, 150), (104, 158), (72, 152), (58, 90)]), '#7d4a35', '#33202a', (54, 0), (120, 0), '#d9986a', (152, 0), (126, 0)); a.add(fill(E(102, 28, 38, 9), '#2a1a22'))
    for y in (62, 110): st(a, [(60, y), (102, y+9), (146, y)], 8, '#4a2c30', (1, 1)); ob(a, bx(94, y+1, 17, 15), '#d9b56a', '#7a5a2c', (112, 0), (94, 0))
    [a.add(fill(E(x, 92, 2.6), '#e8cfa0')) for x in (70, 82, 124, 136)]
    st(a, [(70, 142), (72, 176)], 9, '#8f8a90', (1, 1)); st(a, [(136, 142), (134, 176)], 9, '#c9c4c4', (1, 1)); [ob(a, E(x, 170, 9), '#a9a4a6', '#4a454e', (x+8, 178), (x-4, 166)) for x in (73, 134)]
    sh = curve([(70, 166), (104, 158), (138, 166), (140, 220), (128, 290), (120, 346), (90, 346), (80, 290), (66, 220)]); ob(a, sh, W, WD, (62, 0), (120, 0), WL, (146, 0), (120, 0)); st(a, [(118, 180), (122, 230), (114, 300)], 5, '#fff0cc', (.1, .1), .8)
    ob(a, curve([(84, 326), (124, 326), (124, 372), (84, 374)]), '#5f6f80', '#26303e', (80, 0), (120, 0)); [st(a, Q(85, y, 123, y, 2), 2, '#8fa0ac', (.8, .8)) for y in (334, 342, 350)]
    ob(a, curve([(126, 356), (130, 392), (124, 410), (74, 414), (26, 412), (14, 400), (24, 386), (58, 376), (82, 358)]), '#4a2c2c', '#1c1218', (10, 420), (70, 370), '#e59a6c', (134, 350), (104, 384)); st(a, [(28, 390), (50, 383), (72, 378)], 5, '#ffe9c4', (.1, .1)); st(a, Q(14, 413, 128, 413), 6, '#1c1218', (1, 1)); [st(a, [(76+i*8, 366-i*4), (86+i*8, 376-i*4)], 2.6, '#c9a27c', (.8, .8)) for i in range(3)]
    return a

def ginny():
    """Ginny, from behind, on a kitchen chair at the foot of the bed, with a glass of beer. 460 units are one metre: 1.13 × 1.4"""
    a = Sheet(520, 640, 69); a.shade(curve([(60, 624), (260, 600), (480, 622), (260, 638)]), '#1f141c', (300, 0), (60, 0), .8); W, WD, WL = '#7d5340', '#2b1a25', '#e8ae78'
    for q in ([(150, 400), (136, 520), (126, 632)], [(368, 400), (382, 520), (392, 632)]): st(a, q, 19, W, (1, .8)); st(a, [(x+5, y) for x, y in q], 4, WL, (.9, .7))
    st(a, [(140, 530), (260, 538), (384, 530)], 10, WD, (1, 1))
    # skirt over the seat
    ob(a, curve([(146, 392), (200, 372), (320, 372), (382, 394), (398, 452), (390, 500), (330, 512), (256, 506), (180, 512), (132, 498), (128, 448)]), '#4f6a74', '#1f2a38', (120, 0), (300, 0), '#b9ccba', (408, 400), (350, 440)); [st(a, q, 4, '#26343e', (.1, .7)) for q in ([(200, 400), (190, 460), (194, 506)], [(262, 410), (266, 460), (260, 504)], [(326, 400), (340, 450), (336, 508)])]
    # her back, in a cardigan
    ob(a, curve([(164, 400), (156, 320), (150, 240), (172, 196), (222, 172), (290, 170), (344, 192), (368, 236), (364, 320), (356, 402), (260, 412)]), '#b8584a', '#4a2230', (146, 0), (300, 0), '#ffb98a', (380, 200), (318, 280)); [st(a, q, 4, '#7a3438', (.1, .1)) for q in ([(214, 200), (204, 290), (212, 390)], [(300, 200), (312, 290), (302, 390)], [(180, 260), (196, 300), (188, 350)])]; [st(a, Q(168, y, 354, y, 6, 2), 1.8, '#8f4240', (.4, .4), .55) for y in range(216, 400, 15)]
    # the back of the chair in front of her
    st(a, [(166, 408), (160, 300), (166, 262)], 17, W, (1, 1)); st(a, [(352, 408), (358, 300), (352, 262)], 17, W, (1, 1)); st(a, [(358, 404), (364, 300), (358, 264)], 4, WL, (.9, .9)); [ (st(a, [(164, y), (260, y+9), (354, y)], 19, W, (1, 1)), st(a, [(164, y-7), (260, y+2), (354, y-7)], 4, WL, (.3, 1))) for y in (284, 340)]
    # the arm with the beer
    ob(a, limb([(350, 226), (404, 300), (432, 262)], [58, 50, 36]), '#b8584a', '#4a2230', (360, 320), (400, 250), '#ffb98a', (440, 230), (404, 280)); st(a, [(420, 248), (436, 256), (450, 262)], 8, '#8f4240', (1, 1))
    ob(a, curve([(424, 246), (424, 222), (444, 208), (464, 214), (466, 238), (450, 254)]), K, KD, (420, 256), (450, 220), KL, (470, 206), (450, 232)); gl = curve([(434, 160), (480, 158), (474, 236), (442, 238)]); a.add(fill(gl, '#e2a23c')); a.shade(gl, '#8a4f20', (434, 240), (462, 190), .8); a.shade(gl, '#fff0b0', (482, 170), (456, 200), .9); ob(a, curve([(431, 164), (438, 146), (458, 142), (476, 146), (483, 162), (458, 170)]), '#fff6e0', '#c9a88c', (432, 170), (464, 150)); [st(a, [(438+i, 206+i*9), (452, 203+i*9), (466-i, 207+i*9)], 7.6, K, (.8, .8)) for i in range(4)]; [st(a, [(441+i, 210+i*9), (452, 208+i*9), (463-i, 211+i*9)], 1.6, KD, (0, 0)) for i in range(3)]
    # neck, and her hair tied in a scarf with a knot
    a.add(fill(curve([(228, 178), (232, 140), (286, 140), (290, 176), (258, 190)]), K)); a.shade(curve([(228, 178), (232, 140), (286, 140), (290, 176), (258, 190)]), KD, (222, 0), (286, 0), .9); ob(a, E(300, 108, 8, 15), K, KD, (292, 0), (306, 0), KL, (312, 0), (300, 0)); a.add(fill(E(303, 126, 3.6), '#f0c65a'))
    hd = curve([(212, 108), (212, 62), (232, 28), (264, 16), (296, 30), (310, 64), (306, 108), (292, 140), (258, 150), (226, 140)]); ob(a, hd, '#dda34c', '#7a4530', (206, 0), (278, 0), '#ffe9ac', (316, 40), (284, 80)); [st(a, q, 4, '#a5642f', (.2, .2)) for q in ([(226, 48), (252, 72), (262, 122)], [(256, 22), (266, 66), (264, 122)], [(294, 40), (282, 78), (268, 122)])]; [a.add(fill(E(x, y, 5), '#a8473d')) for x, y in ((236, 80), (246, 46), (280, 52), (290, 90), (240, 116), (284, 118))]
    ob(a, curve([(246, 122), (264, 114), (280, 124), (276, 140), (262, 144), (248, 138)]), '#dda34c', '#7a4530', (246, 0), (272, 0)); st(a, [(258, 136), (246, 160), (240, 186)], 13, '#cf9240', (.7, .4)); st(a, [(268, 136), (280, 158), (278, 182)], 13, '#eab765', (.7, .4))
    return a

def room_door():
    """The inside of his door"""
    a = Sheet(228, 452, 70); d = bx(0, 0, 228, 452); a.add(fill(d, '#8d6047')); a.shade(d, '#2b1a25', (0, 0), (200, 0), .8)
    for y, h in ((34, 150), (226, 84), (334, 84)): ob(a, bx(34, y, 160, h), '#7a5140', '#2b1a25', (0, y), (0, y+40)); st(a, Q(34, y+h, 194, y+h), 5, '#c98f66')
    a.add(fill(E(26, 262, 9), '#d9b56a')); st(a, [(114, 34), (112, 70), (140, 140), (120, 200)], 26, '#5c4457', (.4, .9))
    return a

ALL = {
    'tailor': tailor, 'shine': shine, 'arches': arches, 'store': store, 'pawn-left': lambda: pawn(LEFT, 26, 1100, 'LOANS', goods_gold), 'daisy': daisy,
    'clinic': clinic, 'sweeties': sweeties, 'studio': lambda: arches('#a4705c', 34, RIGHT, 900), 'park': park, 'grass': grass_plot, 'ghosts': ghost_wall, 'house': his_house, 'pawn-right': lambda: pawn(RIGHT, 27, 1200, 'PAWN SHOP', goods_music), 'new-daisy': new_daisy,
    'lost-house': lost_house, 'rubble-a': lambda: rubble(42), 'rubble-b': lambda: rubble(43, 1000, 280), 'crane': crane, 'pole': pole, 'tree-a': lambda: tree(35), 'tree-b': lambda: tree(52), 'handy': handy, 'fence': fence, 'shine-chair': shine_chair,
    'sign-snack': lambda: blade(['SNACK', 'BAR'], '#b5574f', '#fff0d2', 71, 150, 190), 'sign-loans': lambda: blade(['LOANS'], '#7a2a30', '#f6d98a', 72, 150, 270, True), 'sign-hotel': lambda: blade(['R', 'O', 'O', 'M', 'S'], '#4f6a70', '#f1dfbd', 73, 74, 400),
    'ground': ground, 'end': end, 'sky': sky, 'door': door, 'room-door': room_door,
    'room-wall': room_wall, 'room-near': lambda: room_side(62, True), 'room-far': lambda: room_side(63, False), 'room-floor': room_floor, 'bed': bed, 'lamp': lamp, 'crate': crate, 'leg': leg, 'ginny': ginny,
}
#: How many dots for each unit. The room is seen from nearer than the street.
SIZE = {'ground': .7, 'sky': 1, 'park': .5, 'grass': .5, 'end': .85, 'crane': .6, 'room-wall': 1.35, 'bed': 1.25, 'lamp': 1.2, 'crate': 1.4, 'leg': 1.4, 'ginny': 1.3, 'handy': 1.2, 'door': 1.4, 'shine-chair': 1.2, 'pole': .9}
SOLID = {'ground', 'sky', 'grass', 'room-wall', 'room-near', 'room-far', 'room-floor'}

def shoot(name, a, out, draft):
    """Chrome draws the grain; what is kept is a picture"""
    import numpy as np
    from PIL import Image, ImageFilter
    hole = None
    if isinstance(a, tuple): a, hole = a
    k = SIZE.get(name, 1); w, h = round(a.w*k), round(a.h*k); clear = name not in SOLID; chrome = os.environ.get('CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t = pathlib.Path(t); (t/'a.html').write_text(f'<meta charset="utf-8"><style>body{{margin:0}}svg{{display:block;width:{w}px;height:{h}px}}</style>{a.svg()}', encoding='utf8')
        subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={t/"p"}', f'--window-size={w},{h}']+(['--default-background-color=00000000'] if clear else [])+[f'--screenshot={t/"a.png"}', (t/'a.html').as_uri()], check=True, capture_output=True, timeout=300)
        im = Image.open(t/'a.png').convert('RGBA' if clear else 'RGB'); im.load()
    if hole: x, y, W, H = (round(v*k) for v in hole); im.paste((0, 0, 0, 0), (x, y, x+W, y+H+4))
    if clear and not draft:  # the colour goes on a little under the edge, so that no pale line shows when it is small
        px = np.asarray(im, np.float32); m = (px[..., 3:] > 8).astype(np.float32); c = px[..., :3]*m; soft = lambda z, r: np.asarray(Image.fromarray(z.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32)
        f, g = c, m
        for r in (2, 8, 30): f2, g2 = soft(c, r), soft(m[..., 0]*255, r)[..., None]/255; f = np.where(g > .03, f, f2); g = np.where(g > .03, g, g2)
        im = Image.merge('RGBA', [*Image.fromarray((f/np.maximum(g, .001)).clip(0, 255).astype(np.uint8)).split(), im.getchannel('A')])
    f = out/f'{name}.{"png" if draft else "webp"}'
    im.save(f) if draft else im.save(f, quality=42 if name == 'sky' else 80, method=5, exact=True)
    print(f'{name} {im.size} {f.stat().st_size//1024} KB', flush=True)

def main(what):
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); draft = '--draft' in sys.argv; names = [n for n in sys.argv[2:] if n in what] or list(what)
    # They share the dice, so they are drawn one by one. The browser paints three at once: the computer has little memory.
    drawn = [(n, what[n]()) for n in names]
    with concurrent.futures.ThreadPoolExecutor(3) as pool: list(pool.map(lambda q: shoot(*q, out, draft), drawn))

if __name__ == '__main__': main(ALL)
