"""The land behind the journeys map, in the house style. Called by scripts/build-journey-map.mjs, which knows the shapes.
Everything is placed by longitude and latitude. The light comes from the west."""
import json, pathlib, subprocess, sys, tempfile, time, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from concurrent.futures import ThreadPoolExecutor
from estilo import *
from PIL import Image
R = random.uniform
W, H = 1400, 900

# ── the same projection as lib/routes-coords.ts ──
_s = [math.sin(math.radians(q)) for q in (29, 50)]
_n = (_s[0] + _s[1]) / 2; _c = 1 - _s[0] ** 2 + 2 * _n * _s[0]
_rho = lambda lat: math.sqrt(_c - 2 * _n * math.sin(math.radians(lat))) / _n
def P(lon, lat):
    r, t = _rho(lat), _n * math.radians(lon + 96)
    return (W / 2 + 1430 * r * math.sin(t), H / 2 - 1430 * (_rho(39.4) - r * math.cos(t)))
def PP(*q): return [P(*p) for p in q]

# ── what has to stay readable (as in JourneyMap.tsx and map-stops.ts): the markers of the songs, their names, and the names of the regions ──
# where, the side of the title, and the size and the step aside of the figure: the same as in SongCut.tsx
SONGS = [(-107.535,52.321,'s','Coyote',71,100,0,0),(-111,35,'s','Amelia',102,92,0,0),(-90.05,35.14,'w','Furry Sings the Blues',84,101,0,0),(-69.519,44.033,'n','A Strange Boy',92,85,8,-16),(-89.416,43.1,'s','Hejira',102,85,0,0),(-74.116,40.633,'e','Song for Sharon',94,87,-2,18),(-123.833,49.5,'s','Black Crow',102,77,0,0),(-80.85,32,'s','Blue Motel Room',88,97,0,0),(-105.27,40.015,'n','Refuge of the Roads',90,90,0,0)]
REGIONS = [(-105.6,45.2,'the Rockies'),(-96.3,41.3,'the plains'),(-99.6,31.6,'Texas'),(-86.4,31.9,'the South'),(-91.6,53.4,'Canada'),(-86.5,50.6,'Ontario'),(-107.2,31.2,'the desert'),(-106,55.5,'Saskatchewan')]
KEEP = []
for lon, lat, side, name, fw, fh, dx, dy in SONGS:
    # on a wide screen a unit of the map is about .78 pixels
    x, y = P(lon, lat); x += dx/.78; y += dy/.78; w = len(name)*12.5; a, b = fw/1.56+4, fh/1.56+4; KEEP.append((x-a, y-b, x+a, y+b))
    KEEP.append({'s':(x-w/2,y+b,x+w/2,y+b+40),'n':(x-w/2,y-b-40,x+w/2,y-b),'e':(x+a,y-20,x+a+12+w,y+20),'w':(x-a-12-w,y-20,x-a,y+20)}[side])
for lon, lat, name in REGIONS: x, y = P(lon, lat); KEEP.append((x-len(name)*6.2, y-15, x+len(name)*6.2, y+15))
def free(x, y, w, h): return not any(x+w/2 > a and x-w/2 < c and y > b and y-h < d for a, b, c, d in KEEP)

def ring(x, y, rx, ry, n=9, j=.12, turn=0): return [(x+rx*math.cos(turn+i*2*math.pi/n)*R(1-j,1+j), y+ry*math.sin(turn+i*2*math.pi/n)*R(1-j,1+j)) for i in range(n)]
def along(pts, step):
    out, rest = [], 0
    for (x0,y0),(x1,y1) in zip(pts, pts[1:]):
        L = math.hypot(x1-x0, y1-y0); d = rest
        while d < L: out.append((x0+(x1-x0)*d/L, y0+(y1-y0)*d/L, -(y1-y0)/L, (x1-x0)/L)); d += step
        rest = d - L
    return out
def inside(poly_, x, y):
    r = False
    for (x0,y0),(x1,y1) in zip(poly_, poly_[1:]+poly_[:1]):
        if (y0 > y) != (y1 > y) and x < (x1-x0)*(y-y0)/(y1-y0)+x0: r = not r
    return r

# ───────── The ground ─────────

BIOMES = [ # colour, strength, blur, outline
 ('#c9c7a4', .75, 26, [(-136,62),(-52,62),(-52,46),(-68,46.5),(-80,45),(-90,48),(-97,50),(-112,54.5),(-122,56)]),   # the north
 ('#dfe0d6', .8, 24, [(-104,62),(-60,62),(-62,54.5),(-80,54),(-92,55.5),(-104,57)]),                              # snow
 ('#93a583', .85, 16, [(-134,58),(-126,55),(-121,51),(-120,48.6),(-121,45),(-121.8,42),(-122.6,39.5),(-126,39),(-132,50)]), # rain forest
 ('#b7ab98', .8, 18, [(-128,58),(-121,58),(-116.5,53.5),(-113.6,50),(-111.5,47),(-108,45),(-105,41),(-104.4,37),(-106,35),(-109,37),(-112.5,40),(-114.5,43.5),(-118,46.5),(-120.5,51)]), # Rockies
 ('#dcbf74', .85, 18, [(-115,54.4),(-108,54.3),(-101,52.4),(-97,50.4),(-96.6,46),(-96.6,42),(-96.2,37),(-98.6,35.6),(-102.4,36),(-103.6,40),(-104.6,45),(-111,48.4),(-113.6,50.6)]), # wheat
 ('#ddc49c', .8, 18, [(-120.6,45.6),(-116.6,45),(-113,42),(-112,39.6),(-115,37.4),(-118.4,38),(-120.5,41)]),      # sage
 ('#cbb77c', .75, 14, [(-123.8,40),(-121.4,40),(-119,36.6),(-117.4,34.4),(-117.4,32.6),(-121,34),(-123.6,37.6)]),  # California
 ('#d08f62', .95, 18, [(-117.6,36.4),(-114.6,37.6),(-111.4,38.9),(-108.4,38),(-106.6,35.4),(-104.4,33),(-105.6,30.6),(-109,30),(-113,30.2),(-116.4,32.4)]), # red desert
 ('#d6b27c', .8, 20, [(-104.6,33.6),(-100.4,35),(-97.6,33.4),(-97,29.6),(-98,26.4),(-101,26.6),(-105,30)]),       # Texas
 ('#d8b98a', .75, 22, [(-117,32.4),(-109,30.4),(-104,29),(-99,26),(-96,18),(-116,18)]),                           # Mexico
 ('#b9bd86', .8, 22, [(-96.4,46.6),(-88,46.6),(-83.5,45),(-82.4,42),(-80.6,40.6),(-84,38.4),(-90,36.8),(-96,37)]),# corn
 ('#e4e6de', .9, 14, [(-93,46),(-88.4,46.2),(-86.8,44.4),(-88,42.2),(-91.4,42.2),(-93,44)]),                      # the ice storm
 ('#a0a975', .85, 20, [(-96,36.6),(-89,37),(-82,36),(-76.6,37.6),(-75,35.6),(-80.6,31),(-85,29.6),(-95.6,28.8)]),  # the South
 ('#8f9b76', .85, 14, [(-86,34),(-82,37.4),(-79,40.4),(-76,42),(-74.6,41),(-78,38),(-82,34.8)]),                   # Appalachians
 ('#c69a68', .85, 14, [(-79.4,42.4),(-75,45),(-71,47),(-67,47.6),(-66,44.4),(-69.8,42),(-73.6,40.2),(-77,40.6)]),  # New England, in the autumn
 ('#8fa878', .85, 12, [(-83.4,30.6),(-80.6,30.6),(-79.6,26.6),(-80.6,24.8),(-82.4,26.6)]),                        # Florida
]
RIVERS = [ # traced by hand
 (2.3,[(-111.5,45.9),(-111,47.6),(-107,47.8),(-103.9,48),(-101,46.8),(-100.4,44.4),(-97.4,42.8),(-95.9,41.2),(-94.7,39.1),(-92.2,38.6),(-90.2,38.7)]),
 (2.2,[(-80,40.4),(-81.7,39),(-84.5,39.1),(-86.6,37.9),(-89.1,37)]),
 (3.2,[(-95.2,47.2),(-93.4,45),(-91.2,43.4),(-90.4,41.6),(-91.4,40.2),(-90.2,38.6),(-89.3,37),(-89.9,35.4),(-91.1,33.4),(-91.4,31.4),(-90.4,30),(-89.3,29.1)]),
 (2.4,[(-106.4,40.2),(-108.6,39.1),(-110,38.2),(-111.5,36.9),(-113.6,36.2),(-114.7,36),(-114.5,34.2),(-114.8,32.4)]),
 (2.2,[(-106.6,37.6),(-106,36),(-106.9,34),(-106.5,31.8),(-104.4,29.6),(-102.6,29.7),(-100.5,28.6),(-99.2,26.4),(-97.3,25.95)]),
 (2.4,[(-116.4,51.2),(-118.2,50.4),(-117.7,49),(-119.4,47.9),(-119.4,46.4),(-121.2,45.7),(-123.8,46.2)]),
 (2.6,[(-76.4,44.3),(-73.6,45.5),(-71.2,46.8),(-69.4,48.2)]),
]
LAKES = [[(-112.9,41.6),(-112.2,41.3),(-112.1,40.8),(-112.7,40.9)], [(-100.9,51.6),(-99.6,51.2),(-98.9,50.6),(-99.5,51.6)]]

def ground(S, full):
    a = []; region = f'x="0" y="0" width="{W}" height="{H}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"'
    defs = [Art(W, H).svg().split('<defs>')[1].split('</defs>')[0],
        f'<mask id="ms" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}"><rect width="{W}" height="{H}"/><path d="{S["north"]}{S["south"]}" fill="#fff"/><path d="{S["lakes"]}" fill="#000"/><path d="{S["land"]}" fill="#fff"/></mask>',
        f'<filter id="mist" {region}><feTurbulence type="fractalNoise" baseFrequency=".008" numOctaves="4" seed="11"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .84  1.8 0 0 0 -.76"/></filter>']
    # the grain of the drawings, over an edge that has first been spread out
    def spread(b):
        i = f'b{b}'
        if not any(f'id="{i}"' in d for d in defs):
            defs.append(f'<filter id="{i}" {region}><feGaussianBlur in="SourceGraphic" stdDeviation="{b}" result="s"/><feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.6 0 0 0 -.8" result="n"/><feComposite in="s" in2="n" operator="arithmetic" k2="1.25" k3=".8" k4="-.8"/><feComponentTransfer result="m"><feFuncA type="linear" slope="1.7"/></feComponentTransfer><feComponentTransfer in="s" result="c"><feFuncA type="linear" slope="400"/></feComponentTransfer><feComposite in="c" in2="m" operator="in"/></filter>')
        return f'url(#{i})'
    a.append(f'<rect width="{W}" height="{H}" fill="#e6dcc3"/>')
    # water: dark against the land, then paper
    a.append(f'<g fill="none" stroke-linejoin="round"><path d="{full}" stroke="#c8d2c8" stroke-width="80" filter="{spread(15)}"/><path d="{full}" stroke="#a3bdbc" stroke-width="26" filter="{spread(9)}"/></g>')
    for lon, lat, n, dx, dy in [(-127,43,5,30,150),(-123,33.4,4,40,60),(-69,39,6,90,60),(-77,31,5,40,90),(-91,26.8,7,150,30)]:
        cx, cy = P(lon, lat)
        for _ in range(n):
            x, y, L = cx+R(-dx,dx), cy+R(-dy,dy), R(14,40)
            a.append(brush([(x,y),(x+L*.3,y-R(1,3)),(x+L*.7,y+R(0,2)),(x+L,y-1)], R(1.4,2.6), random.choice(['#b3c4be','#f3ebd7'])))
    a.append(f'<path d="{full}" fill="#e8d9b6"/>')
    a.append(f'<g filter="url(#cut)"><path d="{S["lakes"]}" fill="#aac2bf" stroke="#4d3a2a" stroke-opacity=".6" stroke-width="1.2"/></g>')
    # deeper in the middle
    a.append(f'<path d="{S["land"]}" fill="none" stroke="#94b2b4" stroke-width="16" filter="{spread(5)}" opacity=".6" mask="url(#lk)"/>')
    defs.append(f'<mask id="lk" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{H}"><path d="{S["lakes"]}" fill="#fff"/><path d="{S["land"]}" fill="#000"/></mask>')
    a.append('<g mask="url(#lk)">')
    for lon, lat, n, dx, dy in [(-87,43.4,9,14,60),(-88,47.6,10,60,12),(-82.4,44.8,9,30,26),(-81,42.2,5,40,8),(-78,43.6,4,30,5),(-97.8,52.4,5,14,30)]:
        cx, cy = P(lon, lat)
        for _ in range(n): x, y, L = cx+R(-dx,dx), cy+R(-dy,dy), R(10,22); a.append(brush([(x,y),(x+L*.5,y-1.5),(x+L,y)], 1.8, '#eef0e4'))
    a.append('</g>')
    a.append(f'<path d="{S["land"]}" fill="#e8d9b6"/>')
    a.append('<g mask="url(#ms)">')
    for c, o, b, q in BIOMES: a.append(f'<path d="{curve(PP(*q))}" fill="{c}" opacity="{o*.9:.2f}" filter="{spread(b)}"/>')
    a.append(f'<rect width="{W}" height="{H}" filter="url(#mist)" opacity=".5"/>')
    # a worn edge, on the inside of the coast
    a.append(f'<path d="{S["coast"]}" fill="none" stroke="#8a6a48" stroke-width="7" filter="{spread(4)}" opacity=".35"/>')
    for w, q in RIVERS:
        p = [(x, y) for x, y, *_ in along(PP(*q), 9)] + [P(*q[-1])]
        p = [(x+R(-2,2), y+R(-2,2)) if 0 < i < len(p)-1 else (x, y) for i, (x, y) in enumerate(p)]
        a.append(brush(p, w*.9, '#96b4b3', taper=(.35,1)))
    for q in LAKES: a.append(fill(curve(PP(*q)), '#aac2bf', 'stroke="#6d6a5c" stroke-width=".8"'))
    a.append('</g>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><defs>{"".join(defs)}</defs>{"".join(a)}</svg>'

# ───────── What stands on it ─────────

class Relief(Art):
    """Many small things: each one is a group with its own foot, and what is further south stands in front"""
    def __init__(s, land): super().__init__(W, H, 7); s.things = []; s.land = land; s.taken = []
    def dry(s, x, y): return 0 <= x < W and 0 <= y < H and s.land.getpixel((int(x), int(y))) > 128
    def put(s, x, y, f, *q, **k): s.body = []; f(s, x, y, *q, **k); s.things.append((y, ''.join(s.body))); s.body = []
    def try_put(s, x, y, w, h, gap, f, *q, sea=False, **k):
        """Only on dry land, off the names, and not on top of the last one"""
        if not free(x, y, w, h) or (not sea and not all(s.dry(x+u*w/2, y) for u in (-1,0,1))): return False
        if any(math.hypot(x-u, (y-v)*1.5) < (gap+g)/2 for u, v, g in s.taken): return False
        s.taken.append((x, y, gap)); s.put(x, y, f, *q, **k); return True
    def finish(s):
        s.body = [b for _, b in sorted(s.things, key=lambda t: t[0])]
        # Each shade is small: keep its filter small too
        return s.svg().replace(f'<filter id="grain" x="0" y="0" width="{W}" height="{H}" filterUnits="userSpaceOnUse"', '<filter id="grain" x="-10%" y="-10%" width="120%" height="120%"')

def peak(a, x, y, w, h, C, snow=0., haze='#e8d9b6'):
    """A mountain: lit from the west, a broken ridge down the middle, snow on top"""
    base, light, dark = C; ax = x+w*R(-.08,.08); ay = y-h
    L = [(ax,ay)]; Q = [(ax,ay)]
    for i in range(1,5):
        t = i/5; L.append((ax+(x-w/2-ax)*t+w*R(-.035,.035), ay+h*t**.92+h*R(-.03,.03))); Q.append((ax+(x+w/2-ax)*t+w*R(-.035,.035), ay+h*t**.92+h*R(-.03,.03)))
    L.append((x-w/2,y)); Q.append((x+w/2,y)); foot = [(x+w*.25,y+h*.05),(x,y+h*.02),(x-w*.25,y+h*.06)]
    ridge = [(ax,ay),(ax+w*.05,y-h*.8),(ax-w*.01,y-h*.62),(ax+w*.08,y-h*.42),(ax+w*.02,y-h*.22),(ax+w*.1,y+h*.02)]
    a.add(fill(poly(L+foot[::-1]+Q[::-1][:-1]), light)); a.shade(poly(L+foot[::-1]+ridge[::-1]), base, (x-w*.1,y), (x-w*.3,y-h*.5), .9)
    east = poly(ridge+[(x+w*.25,y+h*.05)]+Q[::-1][:-1]); a.add(fill(east, base)); a.shade(east, dark, (x+w*.05,y-h), (x+w*.3,y+h*.1), 1, .35)
    if snow:
        cut = lambda E, t: (E[0][0]+(E[-1][0]-E[0][0])*t, ay+h*t**.92)
        l, r = cut(L, snow*R(.85,1.1)), cut(Q, snow*R(.85,1.15)); m = (ax+w*.03, ay+h*snow*.95)
        a.add(fill(poly([(ax,ay-.6), (l[0]-.6,l[1]), ((l[0]*2+m[0])/3, l[1]-h*.09), ((l[0]+m[0]*2)/3, m[1]+h*.06), m, (ax+w*.05,ay+h*snow*.5)]), '#fbf6e9'),
              fill(poly([(ax,ay-.6), (ax+w*.05,ay+h*snow*.5), m, ((r[0]+m[0]*2)/3, m[1]-h*.1), ((r[0]*2+m[0])/3, r[1]+h*.05), (r[0]+.6,r[1])]), '#c3c9cb'))
    for k in range(3):
        u = R(.1,.36); q = x-w*u; a.add(brush([(q+w*.1,y-h*(.62-u)),(q+w*.05,y-h*(.4-u*.6)),(q+w*.06,y-h*.08)], 1.5, dark, 'opacity=".55"', taper=(.2,0)))
    for k in range(2): u = R(.16,.34); a.add(brush([(x+w*(u-.06),y-h*(.6-u*.9)),(x+w*(u-.01),y-h*(.34-u*.4)),(x+w*u,y-h*.06)], 1.4, light, 'opacity=".5"', taper=(.2,0)))
    a.shade(poly([(x-w*.6,y+h*.08),(x+w*.6,y+h*.08),(x+w*.44,y-h*.24),(x-w*.44,y-h*.24)]), haze, (x,y+h*.06), (x,y-h*.24), 1)

def hill(a, x, y, w, h, C, haze):
    """An old round mountain, covered in woods"""
    base, light, dark = C; top = [(x-w/2,y),(x-w*.36,y-h*.55),(x-w*.12,y-h*.98),(x+w*.12,y-h*.92),(x+w*.36,y-h*.5),(x+w/2,y)]
    d = curve(top+[(x+w*.2,y+h*.08),(x-w*.2,y+h*.08)]); a.add(fill(d, base)); a.shade(d, light, (x-w*.45,y-h), (x+w*.1,y), .95); a.shade(d, dark, (x+w*.5,y), (x-w*.05,y-h*.5), 1)
    for _ in range(int(w*.42)):
        t = R(-.42,.42); v = R(0,.86)*(1-(t/.5)**2); s = R(2.4,4.2); u = x+t*w; q = y-v*h
        a.add(brush([(u-s*.7,q),(u,q-s),(u+s*.7,q)], 1.3, dark if t > -.05 else light if random.random() < .5 else dark, 'opacity=".7"'))
    a.shade(poly([(x-w*.56,y+h*.12),(x+w*.56,y+h*.12),(x+w*.44,y-h*.2),(x-w*.44,y-h*.2)]), haze, (x,y+h*.1), (x,y-h*.2), 1)

PINE = ('#5f7a63','#8ea382','#364f49'); SNOWPINE = ('#6f857b','#eef0e6','#465c59'); NORTH = ('#7b8a6c','#a5ad86','#526051')
def pine(a, x, y, h, C=PINE):
    base, light, dark = C; w = h*R(.26,.32); a.add(brush([(x,y+1),(x,y-h*.3)], h*.09+.5, '#5a4236', taper=(1,1)))
    L = []; Q = []
    for i in range(4):
        t = i/4; u = (i+1)/4; L += [(x-w*u*.55,y-h*(1-u*.8)-h*.03),(x-w*u*R(.92,1.1),y-h*(1-u*.86)+h*.03)]; Q += [(x+w*u*.55,y-h*(1-u*.8)-h*.03),(x+w*u*R(.92,1.1),y-h*(1-u*.86)+h*.03)]
    a.add(fill(poly([(x,y-h)]+L+[(x,y-h*.1)]+Q[::-1]), base), fill(poly([(x,y-h),(x+w*.06,y-h*.6),(x-w*.05,y-h*.4),(x+w*.12,y-h*.1)]+Q[::-1]), dark))
    for i in range(1,4): u = i/4; a.add(brush([(x-w*u*.95,y-h*(1-u*.86)+h*.01),(x-w*u*.5,y-h*(1-u*.84)-h*.04),(x-w*.03,y-h*(1-u*.8)-h*.06)], h*.05+.4, light, taper=(.2,.1)))

GREEN = ('#83915d','#b3b97d','#55643f'); RUST = ('#b8693c','#e2a35c','#7c3f2c'); WINE = ('#9c4a38','#cf7f56','#642c2b'); GOLD = ('#cf9a43','#efc878','#96652f')
def tree(a, x, y, h, C=GREEN):
    base, light, dark = C; r = h*.36; cy = y-h*.62; a.add(brush([(x,y+1),(x+.4,y-h*.25),(x,y-h*.5)], h*.1+.6, '#5a4236', taper=(1,.8)))
    a.add(fill(curve(ring(x, cy, r, h*.4, 8, .13)), base), fill(curve([(x+r*.1,cy-h*.32),(x+r*.75,cy-h*.2),(x+r*.98,cy+h*.06),(x+r*.6,cy+h*.33),(x-r*.1,cy+h*.36),(x+r*.3,cy+h*.1)]), dark, 'opacity=".75"'))
    for _ in range(3): t = R(-.7,.1); v = R(-.24,.12); a.add(brush([(x+r*t-2,cy+h*v),(x+r*t,cy+h*v-1.6),(x+r*t+2.4,cy+h*v)], 1.7, light))

def palm(a, x, y, h):
    l = h*R(-.15,.2); X, Y = x+l, y-h; a.add(brush([(x,y+1),(x+l*.2,y-h*.4),(X,Y)], h*.09+.6, '#7a5a3e', taper=(1,.7)))
    for i in range(8):
        an = -3.5+i*.56; L = h*R(.38,.48); a.add(brush([(X,Y),(X+L*.55*math.cos(an),Y+L*.5*math.sin(an)-h*.06),(X+L*math.cos(an),Y+L*.6*math.sin(an)+h*.14)], h*.1+.5, '#4f6b48' if i % 2 else '#7f9a62', taper=(.6,0)))

def mesa(a, x, y, w, h, spire=False):
    """Red rock with a flat top, and the rubble at its feet"""
    c, l, s = '#b3603f', '#e39a66', '#74393a'; t = .1 if spire else .33; k = .24 if spire else .4
    pts = [(x-w/2,y),(x-w*(t+.06),y-h*k),(x-w*t,y-h*(k+.04)),(x-w*t*.96,y-h*.96),(x-w*t*.4,y-h),(x+w*t*.5,y-h*.98),(x+w*t*.95,y-h*.94),(x+w*t,y-h*(k+.05)),(x+w*(t+.07),y-h*k),(x+w/2,y)]
    a.add(fill(poly(pts), c)); a.shade(poly(pts), l, (x-w*.45,0), (x+w*.12,0), 1); a.shade(poly(pts), s, (x+w*.42,0), (x-w*.02,0), 1)
    a.add(brush([(x-w*t*.98,y-h*.93),(x,y-h*.97),(x+w*t*.9,y-h*.92)], 2, '#f3c08a'))
    for v in (.78,.6): a.add(brush([(x-w*t,y-h*v),(x,y-h*(v+.02)),(x+w*t,y-h*v)], 1.3, s, 'opacity=".55"', taper=(.5,.5)))
    for i in range(1 if spire else 5): u = x+w*t*(-.7+.35*i); a.add(brush([(u,y-h*.9),(u+R(-1,1),y-h*.6),(u+R(-1,1),y-h*(k+.03))], 1.3, s, 'opacity=".6"'))
    for i in range(5): u = -.4+.2*i; a.add(brush([(x+w*u*.8,y-h*k*.8),(x+w*u*.95,y-h*.05)], 1.2, s, 'opacity=".5"'))
    a.shade(poly([(x-w*.6,y+3),(x+w*.6,y+3),(x+w*.44,y-h*.16),(x-w*.44,y-h*.16)]), '#d08f62', (x,y+2), (x,y-h*.16), 1)

def cactus(a, x, y, h):
    for d, c, o in ((0,'#5c7550',1),(-h*.045,'#9db07a',.42)):
        for p, w in [([(x,y),(x,y-h*.5),(x,y-h)],.17),([(x-h*.03,y-h*.36),(x-h*.26,y-h*.4),(x-h*.28,y-h*.7)],.13),([(x+h*.03,y-h*.5),(x+h*.23,y-h*.54),(x+h*.25,y-h*.84)],.13)]:
            a.add(brush([(u+d,v) for u, v in p], h*w*o+.4, c, taper=(.9,.8)))
    a.add(brush([(x-h*.1,y+1),(x+h*.2,y+1.5),(x+h*.6,y+1)], 2, '#8d5140', 'opacity=".6"'))

def scrub(a, x, y, s, C=('#7d7a4e','#a39a62','#5f5d42')):
    for i in range(7): t = -1.2+i*.4; a.add(brush([(x,y),(x+math.sin(t)*s*.6,y-math.cos(t)*s*.6),(x+math.sin(t)*s,y-math.cos(t)*s*R(.7,1))], 1.7, C[i % 3], taper=(1,0)))

def wheat(a, x, y, s):
    for i in range(6):
        t = -.55+i*.22+R(-.06,.06); X = x+t*s*.9+s*.12; Y = y-s*R(.8,1.05)
        a.add(brush([(x+t*s*.35,y),(x+t*s*.5,y-s*.5),(X,Y)], 1.3, '#a87c34', taper=(1,.5)))
        for k in range(3): v = Y+k*s*.13; a.add(brush([(X-1.8-k*.3,v+1.2),(X,v-2.4),(X+.6,v-3.4)], 1.7, '#f1cf7c' if i % 2 else '#c8923c'), brush([(X+2-.2*k,v+1),(X+.8,v-2)], 1.6, '#8f6528'))

def furrows(a, x, y, w, n=5):
    """A ploughed field, running away to the north"""
    d = poly([(x-w*.5,y),(x+w*.5,y-2),(x+w*.34,y-w*.3),(x-w*.28,y-w*.31)]); a.add(fill(d, '#e6c677')); a.shade(d, '#b98a3e', (x,y+2), (x,y-w*.3), .8)
    for i in range(n+1): t = i/n; a.add(brush([(x-w*.5+w*t,y-2*t),(x-w*.4+w*.8*t,y-w*.15),(x-w*.28+w*.62*t,y-w*.31)], 1.7, '#9c6f30' if i % 2 else '#f6e0a2', taper=(1,.4)))

def elevator(a, x, y, h):
    """The red grain elevators of Saskatchewan"""
    w = h*.42; k = x+w*.1
    a.add(fill(poly([(x-w/2,y),(x-w/2,y-h*.62),(x-w*.28,y-h*.76),(x-w*.28,y-h*.9),(x,y-h),(x+w*.28,y-h*.9),(x+w*.28,y-h*.76),(x+w/2,y-h*.62),(x+w/2,y)]), '#b0452f'), fill(poly([(k,y),(k,y-h*.95),(x+w*.28,y-h*.9),(x+w*.28,y-h*.76),(x+w/2,y-h*.62),(x+w/2,y)]), '#742b28'))
    a.add(fill(poly([(x+w/2,y),(x+w/2,y-h*.26),(x+w*.85,y-h*.36),(x+w*1.2,y-h*.26),(x+w*1.2,y)]), '#8f3629'), brush([(x-w*.55,y-h*.62),(x-w*.28,y-h*.77),(x-w*.3,y-h*.9),(x,y-h),(x+w*.3,y-h*.9)], 2, '#ecc08a', taper=(.8,.4)), fill(poly([(x-w*.14,y-h*.7),(x+w*.04,y-h*.7),(x+w*.04,y-h*.58),(x-w*.14,y-h*.58)]), '#f3dca6'), brush([(x-w,y+1),(x,y+2),(x+w*1.7,y+1)], 2.6, '#9c6f30'))

def barn(a, x, y, h):
    w = h*1.1; a.add(fill(poly([(x-w*.5,y),(x-w*.5,y-h*.5),(x-w*.36,y-h*.85),(x-w*.12,y-h),(x+w*.12,y-h*.85),(x+w*.24,y-h*.5),(x+w*.24,y)]), '#a9432f'), fill(poly([(x+w*.24,y),(x+w*.24,y-h*.5),(x+w*.8,y-h*.5),(x+w*.8,y-h*.02)]), '#742b28'), fill(poly([(x-w*.12,y-h),(x+w*.12,y-h*.85),(x+w*.27,y-h*.48),(x+w*.85,y-h*.48),(x+w*.7,y-h*.84),(x+w*.46,y-h*.98)]), '#6f625c'))
    a.add(fill(poly([(x-w*.26,y),(x-w*.26,y-h*.4),(x,y-h*.4),(x,y)]), '#3f2422'), brush([(x-w*.53,y-h*.48),(x-w*.36,y-h*.86),(x-w*.12,y-h*1.02),(x+w*.12,y-h*.86),(x+w*.26,y-h*.48)], 1.8, '#f0d9b0', taper=(.9,.9)), brush([(x-w*.8,y+1),(x,y+2),(x+w,y)], 2.4, '#8d6a35'))

def lighthouse(a, x, y, h, band='#a9432f'):
    w = h*.2; rock = ring(x, y+h*.02, h*.42, h*.12, 9, .2); a.add(fill(poly(rock), '#8a7a70'), fill(poly([(x,y-h*.06),(x+h*.38,y-h*.02),(x+h*.3,y+h*.12),(x+h*.05,y+h*.12)]), '#5d5257'))
    b = lambda t, u: (x+u*w*(1-.36*t)/2, y-h*.8*t)
    a.add(fill(poly([b(0,-1),b(1,-1),b(1,1),b(0,1)]), '#fbf5e6'), fill(poly([b(.36,-1),b(.64,-1),b(.64,1),b(.36,1)]), band), fill(poly([b(0,.15),b(1,.15),b(1,1),b(0,1)]), '#40333e', 'opacity=".36"'))
    a.add(fill(poly([(x-w*.42,y-h*.8),(x+w*.42,y-h*.8),(x+w*.42,y-h*.84),(x-w*.42,y-h*.84)]), '#3f2f2e'), fill(poly([(x-w*.22,y-h*.84),(x+w*.22,y-h*.84),(x+w*.22,y-h*.94),(x-w*.22,y-h*.94)]), '#ffdf8e'), fill(poly([(x-w*.32,y-h*.94),(x,y-h*1.05),(x+w*.32,y-h*.94)]), '#3f2f2e'))
    a.add(brush([(x-h*.5,y+h*.14),(x,y+h*.17),(x+h*.5,y+h*.13)], 2.2, '#fbf6e9'))

def sail(a, x, y, h):
    a.add(fill(poly([(x-h*.4,y-h*.12),(x+h*.46,y-h*.14),(x+h*.3,y+h*.04),(x-h*.26,y+h*.04)]), '#6b3f33'), brush([(x,y-h*.1),(x+1,y-h)], 1.3, '#4a3030', taper=(1,1)), fill(curve([(x+2,y-h),(x+h*.3,y-h*.56),(x+h*.42,y-h*.2),(x+2,y-h*.2)]), '#fbf5e6'), fill(poly([(x-1,y-h*.92),(x-h*.34,y-h*.2),(x-1,y-h*.2)]), '#d9cdb8'), brush([(x-h*.7,y+h*.08),(x,y+h*.12),(x+h*.8,y+h*.07)], 2, '#fbf6e9'))

def ferry(a, x, y, w, stripe):
    h = w*.3; a.add(fill(poly([(x-w*.5,y-h*.42),(x+w*.5,y-h*.46),(x+w*.42,y+2),(x-w*.42,y+2)]), stripe), fill(poly([(x-w*.4,y-h*.42),(x-w*.38,y-h*.86),(x+w*.38,y-h*.86),(x+w*.41,y-h*.45)]), '#fbf5e6'), fill(poly([(x-w*.18,y-h*.86),(x-w*.16,y-h*1.16),(x+w*.2,y-h*1.16),(x+w*.22,y-h*.86)]), '#e4d8c2'), fill(poly([(x-w*.03,y-h*1.16),(x-w*.02,y-h*1.6),(x+w*.08,y-h*1.6),(x+w*.09,y-h*1.16)]), '#b0452f'))
    for i in range(7): u = x-w*.32+i*w*.105; a.add(fill(poly([(u,y-h*.72),(u+w*.055,y-h*.72),(u+w*.055,y-h*.56),(u,y-h*.56)]), '#48606a'))
    a.add(brush([(x-w*.66,y+4),(x,y+5),(x+w*.7,y+3)], 2.4, '#fbf6e9'), brush([(x+w*.04,y-h*1.66),(x-w*.12,y-h*1.95),(x-w*.36,y-h*2)], 3, '#d8d2c2', 'opacity=".8"'))

def relief(land):
    a = Relief(land); random.seed(41)
    ROCK = ('#94806f','#d6c2a2','#5b4a4c'); COLD = ('#8b8a86','#d3cdbb','#4f5258'); DRY = ('#b48a63','#e6c597','#7c5647'); SIERRA = ('#a08a70','#dcc8a2','#66544c')
    def chain(q, step, rows, h, C, snow, haze, wide=1.25, off=17):
        for r in range(rows):
            for x, y, nx, ny in along(PP(*q), step):
                o = (r-(rows-1)/2)*off+R(-7,7); H1 = h*R(.72,1.14)*(1-.16*abs(r-(rows-1)/2)); X, Y = x+nx*o+R(-4,4), y+ny*o+(step*.45 if r % 2 else 0)
                a.try_put(X, Y, H1*wide*.8, H1, H1*.62, peak, H1*wide*R(.9,1.15), H1, C, snow and snow*R(.8,1.15), haze)
    # The mountains first, since the rest makes room for them
    chain([(-126.5,56.6),(-122.6,54.4),(-118.8,52.6),(-116,50.9),(-114.2,49.2),(-113.2,47.4)], 34, 2, 47, COLD, .42, '#b7ab98', off=22)
    chain([(-112.4,46.6),(-110.6,44.8),(-109.6,43.2),(-107.4,41.6),(-106.7,39.6),(-106.4,37.6),(-105.7,35.8)], 33, 2, 44, ROCK, .36, '#b7ab98', off=22)
    chain([(-130.4,56.4),(-127,53),(-124.6,51.2),(-122,49.8)], 34, 1, 42, COLD, .4, '#93a583')
    chain([(-121.4,48.8),(-121.6,46.8),(-121.8,44.4),(-122,42.2)], 36, 1, 35, ROCK, .36, '#93a583')
    chain([(-120.6,40),(-119.6,38.2),(-118.4,36.2)], 27, 1, 35, SIERRA, .3, '#ddc49c')
    chain([(-115.4,44.8),(-114.2,43.8)], 34, 1, 32, ROCK, .28, '#b7ab98')
    for q in [((-117.2,41),(-117,39.8)),((-115,39.6),(-114.8,38.8))]: chain(q, 40, 1, 19, DRY, 0, '#ddc49c', 1.7)
    chain([(-108.6,29.6),(-107,27),(-105.4,24.6),(-104,22)], 38, 1, 31, DRY, 0, '#d8b98a')
    chain([(-101,25.8),(-100,24),(-99.4,22)], 44, 1, 27, DRY, 0, '#d8b98a')
    # the old eastern ones
    BLUE = ('#7e8c70','#b0b68a','#4e5e55'); FALL = ('#a2714a','#d9a566','#6b4438')
    def hills(q, step, rows, h, C, haze):
        for r in range(rows):
            for x, y, nx, ny in along(PP(*q), step): X, Y = x+nx*(r*17-8)+R(-4,4), y+ny*(r*17-8)+(15 if r else 0); a.try_put(X, Y, h*1.7, h, h*1.25, hill, h*R(2.1,2.6), h*R(.8,1.15), C, haze)
    hills([(-84.4,34.8),(-82.4,36.2),(-80.4,37.9),(-78.8,39.6),(-77.4,41.2)], 36, 2, 22, BLUE, '#8f9b76')
    hills([(-74.8,43.6),(-74,44.4)], 24, 1, 21, FALL, '#c69a68'); hills([(-72.4,43.4),(-71,44.8)], 32, 1, 20, FALL, '#c69a68')
    hills([(-94,35.9),(-92.4,36.6)], 28, 1, 14, ('#93995f','#c0bf85','#626b45'), '#a0a975')
    # the desert of "Amelia"
    for lon, lat, w, h, s in [(-112.6,37.7,38,24,0),(-109.4,37.9,34,30,1),(-106.9,36.2,40,22,0),(-116.1,36.4,32,20,0),(-115.3,34.3,28,18,0)]:
        x, y = P(lon, lat); print('' if a.try_put(x, y, w*.8, h, w*.7, mesa, w, h, bool(s)) else f'  no room: mesa {lon} {lat}', end='')
    for lon, lat, h in [(-114.3,31.9,24),(-111.4,29.6,20),(-106,32.8,18)]: x, y = P(lon, lat); print('' if a.try_put(x, y, h*.6, h, 16, cactus, h) else f'  no room: cactus {lon} {lat}', end='')
    # wheat, and what stands in it
    for lon, lat, f, h in [(-111.6,51.5,elevator,30),(-101.6,51.9,elevator,34),(-99.6,48,barn,20),(-97.8,39,barn,20),(-93,42,barn,19)]:
        x, y = P(lon, lat); a.try_put(x, y, h*.9, h, h*1.25, f, h)
    for lon, lat, w in [(-103,53,54),(-110.6,53.2,46),(-102.3,50.2,50),(-101,45.4,46),(-98.2,44,38),(-101.4,39.2,46),(-88.4,40.2,34)]:
        x, y = P(lon, lat); a.try_put(x, y, w, w*.32, w*.8, furrows, w)
    def scatter(q, n, w, h, gap, f, *args, group=(3, 8), apart=46):
        """In groves, with clearings between them: evenly spread it looks like wallpaper"""
        Z = PP(*q); xs = [p[0] for p in Z]; ys = [p[1] for p in Z]; groves = []
        for _ in range(900):
            if n <= 0: break
            X, Y = R(min(xs),max(xs)), R(min(ys),max(ys))
            if not inside(Z, X, Y) or any(math.hypot(X-u, (Y-v)*1.3) < apart for u, v in groves): continue
            m = random.randint(*group); before = n
            for _ in range(m*4):
                x, y = random.gauss(X, gap*.32*m**.5+3), random.gauss(Y, gap*.2*m**.5+2)
                if m > 0 and inside(Z, x, y) and a.try_put(x, y, w, h, gap, f, *[v() if callable(v) else v for v in args]): m -= 1; n -= 1
            if n < before: groves.append((X, Y))
    size = lambda l, u: (lambda: R(l, u)*1.18); pick = lambda *c: (lambda: random.choice(c))
    # Every region keeps its own plant, in groves with bare ground between them
    scatter([(-114,54.2),(-103,53.6),(-98,50),(-97,45),(-97,37.4),(-101.6,37),(-103.4,43),(-105,47.4),(-112.6,50)], 42, 12, 17, 16, wheat, size(12,16), group=(3,4), apart=62)
    scatter([(-133,57),(-128,56),(-121.6,50.8),(-121.4,49.2),(-125,48.4),(-132,53)], 26, 7, 24, 12, pine, size(17,26), group=(3,5), apart=44)
    scatter([(-124.6,48.4),(-122.4,48.6),(-122.6,42),(-123.4,39),(-124.4,40)], 20, 7, 22, 12, pine, size(15,23), group=(3,5), apart=50)
    scatter([(-120.8,54.6),(-117,52),(-114.8,49.6),(-119,48.4),(-121,50)], 11, 7, 20, 12, pine, size(14,20), group=(3,4), apart=56)
    scatter([(-117.6,48.6),(-114,48.6),(-111,45.4),(-107,43.6),(-104.6,38),(-107.6,37),(-109.8,41),(-115.6,45)], 16, 7, 18, 11, pine, size(13,18), group=(3,4), apart=64)
    scatter([(-122,58),(-98,58),(-96,54),(-112,55)], 20, 7, 20, 11, pine, size(13,19), pick(NORTH, PINE), group=(3,5), apart=74)
    scatter([(-96,57),(-95,49.4),(-84,47.6),(-80.4,46.6),(-78,52),(-86,57)], 40, 7, 20, 11, pine, size(13,20), pick(NORTH, PINE), group=(4,6), apart=78)
    scatter([(-79,53),(-79,46.8),(-73.6,46.4),(-66,49.6),(-58,53),(-66,57)], 32, 7, 20, 11, pine, size(13,20), pick(NORTH, PINE), group=(4,6), apart=78)
    scatter([(-95,48.6),(-90,47.4),(-84.8,46.4),(-83.6,44.4),(-86,44),(-88,44.6),(-92.6,43.6),(-94.6,46)], 20, 7, 18, 11, pine, size(13,19), pick(SNOWPINE), group=(3,5), apart=48)
    scatter([(-70.8,47),(-67.8,47.2),(-67,45),(-70,44)], 7, 7, 18, 11, pine, size(13,19), group=(3,4), apart=44)
    scatter([(-79.4,42.6),(-76,44),(-73,45),(-70.6,44.6),(-70.4,42.2),(-72.4,41.4),(-75,41),(-79,41.8)], 26, 9, 15, 13, tree, size(13,17), pick(RUST, GOLD, WINE, RUST), group=(3,5), apart=34)
    scatter([(-66,48),(-60.4,46.6),(-61,45),(-66,43.6),(-68.6,46.6)], 8, 8, 15, 14, pine, size(12,18), group=(2,3), apart=40)
    scatter([(-84.6,46),(-82.6,43),(-86.4,41.8),(-90.6,41.6),(-91,38.8),(-84,38.4),(-80.8,40.6),(-81.4,41.4)], 20, 9, 15, 13, tree, size(12,16), pick(GREEN, GOLD), group=(3,5), apart=62)
    scatter([(-95,36),(-89.6,37.4),(-84,37.4),(-79,37.4),(-76.4,37),(-77.6,34.4),(-81.6,31.4),(-85.4,30.4),(-90,30.6),(-94.4,30.4)], 48, 9, 16, 13, tree, size(13,17), group=(4,6), apart=62)
    scatter([(-82.8,30),(-81.2,29.8),(-80.2,27),(-80.6,25.2),(-82,26.8)], 9, 9, 20, 13, palm, size(17,23), group=(2,4), apart=36)
    scatter([(-81.8,31.6),(-81,32.6),(-80.4,32.8),(-81.2,30.6)], 3, 9, 20, 12, palm, size(15,20)); scatter([(-97.8,28.4),(-97.2,27.8),(-97.4,26.2),(-98.2,26.2)], 3, 9, 20, 14, palm, size(14,19))
    scatter([(-123.4,38.6),(-121.4,38.4),(-118,34.2),(-117.4,33),(-120.6,35)], 8, 9, 14, 15, tree, size(12,15), pick(GREEN, GOLD), group=(2,4)); scatter([(-119,34.4),(-117.2,33.2),(-117.2,32.7),(-118.6,34)], 2, 8, 20, 13, palm, size(15,20))
    scatter([(-120.4,45.6),(-117,44.6),(-113.4,42),(-113,38.6),(-116.6,37.6),(-119.6,41)], 14, 10, 9, 16, scrub, size(7,10), group=(2,3), apart=56); scatter([(-117,35.6),(-108,36.6),(-104.4,34.6),(-105,31.4),(-112,31),(-116,33)], 14, 10, 9, 16, scrub, size(7,10), group=(2,3), apart=56)
    scatter([(-103.4,34.4),(-98.4,34),(-97.6,28.6),(-100.4,28.4),(-104,30.6)], 12, 10, 9, 16, scrub, size(7,10), group=(2,3), apart=56); scatter([(-112,30),(-100,27),(-97.6,22),(-106,22)], 10, 10, 9, 16, scrub, size(7,10), group=(2,3), apart=60)
    # the coasts
    for lon, lat, f, *q in [(-65.2,42.2,lighthouse,36),(-77.4,30.6,lighthouse,32,'#3a3138'),(-126.4,44.6,lighthouse,30),(-63.6,40.2,sail,23),(-89.6,27.7,sail,21),(-124.4,36,sail,21),(-129.6,50.6,ferry,40,'#2f5266')]:
        x, y = P(lon, lat); print('' if a.try_put(x, y, 18, q[0], 12, f, *q, sea=True) else f'  no room: {f.__name__} {lon} {lat}', end='')
    print(f'{len(a.things)} things on the map'); return a.finish()

DRAFT = '--draft' in sys.argv  # half the size and a quick file, to try things out
FADE = .13  # how much paper there is in the drawings: they are the background, the songs are not
def shoot(svg, out, w, clear):
    t0 = time.time(); w = w // 2 if DRAFT else w
    """Chrome draws the grain; the file is a fixed picture, because grain is slow to draw"""
    chrome = os.environ.get('CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t = pathlib.Path(t); (t/'a.html').write_text(f'<style>body{{margin:0}}svg{{display:block;width:{W}px;height:{H}px}}</style>{svg}', encoding='utf8')
        subprocess.run([chrome,'--headless=new','--disable-gpu','--hide-scrollbars',f'--user-data-dir={t/"p"}',f'--window-size={W},{H}',f'--force-device-scale-factor={w/W}']+(['--default-background-color=00000000'] if clear else [])+[f'--screenshot={t/"a.png"}',(t/'a.html').as_uri()], check=True, capture_output=True, timeout=300)
        t1 = time.time()
        with Image.open(t/'a.png') as im:
            im = im.convert('RGBA' if clear else 'RGB')
            if clear: alpha = im.getchannel('A'); im = Image.blend(im, Image.new('RGBA', im.size, '#e8dcc0'), FADE); im.putalpha(alpha)
            im.save(out, quality=80 if clear else 70, method=0 if DRAFT else 4)
            # Phones get the relief at half the size
            if clear and not DRAFT: im.resize((im.width//2, im.height//2), Image.LANCZOS).save(str(out).replace('.webp', '-small.webp'), quality=80, method=4)
    print(out, os.path.getsize(out)//1024, 'KB', f'drawn in {t1-t0:.0f}s, saved in {time.time()-t1:.0f}s')

if __name__ == '__main__':
    work, out, *only = [v for v in sys.argv[1:] if v != '--draft']; S = json.load(open(f'{work}/shapes.json')); full = S['north']+S['south']+S['land']
    jobs = []
    if not only or 'ground' in only: random.seed(5); jobs.append((ground(S, full), f'{out}/journey-ground.webp', 2400, False))
    if not only or 'relief' in only: jobs.append((relief(Image.open(f'{work}/land.png').convert('L')), f'{out}/journey-relief.webp', 3600, True))
    with ThreadPoolExecutor() as pool: list(pool.map(lambda job: shoot(*job), jobs))
