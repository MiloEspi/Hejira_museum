"""One figure per song, cut out with a paper edge, to stand on the map. Most of them come out of the scenes in
canciones.py, between <!--cut--> and <!--/cut-->, so the map and the cards show the same coyote.
And the four things lying around the map, which are real things and have no paper edge.
Usage: python recortes.py public/illustrations (needs Chrome and Pillow): it writes cut/ and objects/"""
import os, pathlib, re, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import canciones as c, canciones_b as b
from canciones_b import *
from PIL import Image, ImageChops, ImageFilter
CELL = 480; EDGE = 9

def figure(scene):
    """What the scene has between its two marks, and the gradients it uses"""
    s = scene(); return s[s.index('<!--cut-->')+10:s.index('<!--/cut-->')], ''.join(re.findall(r'<(?:linearGradient|radialGradient|clipPath) .*?</(?:linearGradient|radialGradient|clipPath)>', s))
def add_to(scene, before=None, after=None):
    body, defs = figure(scene); out = []
    for f in (before, after):
        a = Art(800, 460, 5); a.k = 9000 if f is before else 9500
        if f: f(a)
        out.append(''.join(a.body)); defs += ''.join(a.defs)
    return out[0] + body + out[1], defs
def alone(f): a = Art(800, 460, 5); f(a); return ''.join(a.body), ''.join(a.defs)

def in_the_wheat(a):
    for i in range(46):
        x = 104+i*4.6+R(-3,3); h = R(34,62)*(1.25 if abs(x-206) > 62 else .8); l = R(-9,12); q = random.choice(['#c3913c','#e9c46c','#a5762f','#f6dc98'])
        a.add(brush([(x,500),(x+l*.3,500-h*.6),(x+l,500-h)], 4.4, q, taper=(1,.5)), *[brush([(x+l,500-h+z*6),(x+l+(6 if z%2 else -6),493-h+z*6)], 4.6, q, taper=(1,.2)) for z in range(5)])

def strumming(a):
    K, KD = '#80503a', '#422832'
    ob(a, curve([(550,230),(532,238),(516,266),(512,300),(524,322),(546,326),(556,308),(556,276),(566,250)]), '#efe3cb', '#8d7a88', (506,330), (548,262), '#fffaf0', (560,226), (534,276))
    ob(a, curve([(520,314),(540,318),(562,322),(580,328),(586,340),(574,346),(552,342),(526,334)]), K, KD, (540,350), (548,318))
    for i in range(3): a.add(brush([(572+i*4,330+i*4),(582+i*3,335+i*4),(588+i*2,344+i*2)], 6, K, taper=(.9,.6)))
    a.add(brush([(514,318),(528,326),(546,327)], 7, '#d9c7ae', taper=(.8,.8)))

def electra(a):
    """Amelia Earhart's Lockheed Electra from above: two engines, two tails"""
    a.add('<g transform="translate(400 230) rotate(38)">'); M, D, L, O = '#cfd3d1', '#7b8790', '#fbf8ec', '#d4622f'
    for s in (-1,1):
        w = poly([(s*10,-34),(s*196,-2),(s*204,8),(s*196,18),(s*10,30)]); ob(a, w, M, D, (0,40), (0,-14), L, (0,-40), (0,-4)); a.add(brush([(s*12,-33),(s*104,-17),(s*197,-1)], 7, O, taper=(1,.8)), brush([(s*196,-3),(s*204,8),(s*196,19)], 8, O, taper=(1,1)))
        a.add(brush([(s*60,24),(s*120,20),(s*186,15)], 2.4, D, taper=(.6,.6)), brush([(s*110,-14),(s*112,4),(s*110,20)], 1.8, D, taper=(.6,.6)))
        e = curve([(s*58-13,-52),(s*58,-62),(s*58+13,-52),(s*58+13,0),(s*58,22),(s*58-13,0)]); ob(a, e, M, D, (s*58+16,0), (s*58-4,0), L, (s*58-15,0), (s*58+2,0)); a.add(fill(E(s*58,-57,10,5),'#39424c'), brush([(s*58-34,-66),(s*58,-64),(s*58+34,-66)], 5, '#39424c', taper=(.2,.2)))
        ob(a, poly([(s*6,132),(s*62,138),(s*64,154),(s*6,158)]), M, D, (0,160), (0,136)); f = curve([(s*60-5,124),(s*60,118),(s*60+5,124),(s*60+5,164),(s*60,170),(s*60-5,164)]); a.add(fill(f, O)); a.shade(f, '#7d2f22', (s*60+6,0), (s*60-3,0), .9)
    h = curve([(-17,-84),(-10,-112),(0,-120),(10,-112),(17,-84),(18,10),(13,90),(7,158),(0,172),(-7,158),(-13,90),(-18,10)]); ob(a, h, M, D, (20,0), (-4,0), L, (-19,0), (4,0))
    a.add(fill(curve([(-13,-74),(-9,-88),(0,-92),(9,-88),(13,-74),(0,-68)]), '#2c3843'), brush([(-8,-82),(-3,-87),(3,-87)], 2.6, '#dfeef0'), brush([(0,-66),(1,30),(0,150)], 1.8, D, taper=(.6,.4)))
    for y in (-30,-6,18,42): a.add(fill(E(-12.5,y,2.6,5),'#39424c'), fill(E(12.5,y,2.6,5),'#39424c'))
    a.add('</g>')

def motel(a):
    sg = poly([(186,104),(342,94),(342,226),(186,232)]); line(a, [(268,372),(268,300),(268,220)], 15, '#1b2240', 1); line(a, [(263,370),(263,300),(263,230)], 3, '#7fb0c8', .9)
    palm(a, 330, 374, 190, 40, '#3f6f62', '#1c2e38', '#8fc09a')
    ob(a, sg, '#26386c', '#121a36', (0,236), (0,96))
    for p in [[(190,108),(264,103),(338,98)],[(190,228),(264,225),(338,222)],[(190,108),(190,168),(190,228)],[(338,98),(338,160),(338,222)]]: line(a, p, 6, '#9fe0ff', .9)
    text(a, 264, 156, 'Blue', 54, '#e4f8ff', 'font-style="italic" font-weight="bold" transform="rotate(-3 264 156)"'); text(a, 265, 206, 'MOTEL', 30, '#7fd0ff', 'font-weight="bold" letter-spacing="1.5" transform="rotate(-2 264 204)"')
    ob(a, curve([(214,372),(268,360),(330,362),(396,374),(330,386),(250,386)]), '#e3c58f', '#a5764c', (0,390), (0,362))

def road_under_earth(a):
    g = curve([(424,214),(470,176),(500,196),(540,168),(584,200),(626,178),(674,216),(664,262),(600,284),(500,284),(434,262)]); ob(a, g, '#5d5274', '#2b2444', (0,290), (0,190), '#c79ab0', (640,160), (560,230))
    rd = poly([(556,204),(562,204),(552,220),(586,234),(560,254),(598,284),(502,284),(526,252),(554,235),(538,221)]); a.add(fill(rd, '#e9dcc8')); a.shade(rd, '#8d7a88', (0,286), (0,216), .8)
    P = lambda *q: [(550+x*.44,268+y*.44) for x, y in q]
    ob(a, curve(P((-38,-38),(-30,-62),(0,-70),(30,-62),(38,-38))), '#dcd6d2', '#6b6480', (530,0), (562,0)); a.add(fill(curve(P((-28,-42),(-22,-58),(0,-62),(22,-58),(28,-42))), '#33304c'))
    ob(a, curve(P((-52,-6),(-55,-26),(-42,-40),(0,-43),(42,-40),(55,-26),(52,-6),(0,0))), '#fbf5ea', '#7d7490', (526,0), (568,0)); a.add(fill(B(529,256,8,5), '#e0483a'), fill(B(564,256,8,5), '#e0483a'))

# what each one shows, and the part of the drawing to look at: centre and width
FIGURES = {
    'coyote': (lambda: add_to(b.coyote, after=in_the_wheat), (208,344,336)), 'amelia': (lambda: alone(electra), (400,232,440)),
    'furry': (lambda: add_to(b.furry, after=strumming), (606,238,360)), 'strange-boy': (lambda: figure(c.strange_boy), (470,296,260)),
    'hejira': (lambda: figure(b.hejira), (300,262,380)), 'sharon': (lambda: figure(b.sharon), (490,226,330)),
    'black-crow': (lambda: alone(lambda a: crow(a,400,230,1.05,28)), (400,230,440)), 'blue-motel': (lambda: alone(motel), (292,240,330)),
    'refuge': (lambda: add_to(b.refuge, after=road_under_earth), (548,160,290)),
}

BRASS = '#c99a4a', '#6b4526', '#f8e0a0'; STEEL = '#b9bcbb', '#5f6770', '#f6f4ea'
def key(a, x, y, rot, k, metal, bow):
    """A key with its ring hole at x, y, pointing right before it turns"""
    M, D, L = metal; a.add(f'<g transform="translate({x} {y}) rotate({rot}) scale({k})">')
    blade = poly([(52,-10),(176,-10),(190,0),(176,9),(166,9),(160,17),(150,9),(140,9),(134,19),(122,9),(112,9),(106,15),(96,9),(52,10)])
    ob(a, blade, M, D, (0,20), (0,-6), L, (0,-14), (0,2)); a.add(brush([(58,-2),(110,-3),(172,-2)], 3, D, taper=(.7,.4)))
    hole = E(4,0,9); d = (E(24,0,38,34) if bow == 'round' else curve([(-14,-22),(10,-36),(44,-30),(58,-12),(58,12),(44,30),(10,36),(-14,22)]))
    a.add(f'<path d="{d} {hole}" fill="{M}" fill-rule="evenodd"/>'); a.shade(d+' '+hole, D, (0,40), (0,-8), .95); a.shade(d+' '+hole, L, (0,-40), (0,0), .9)
    a.add(brush([(24,-22),(42,-14),(47,2)], 3, L, taper=(.2,.2)), '</g>')
def ring(a, x, y, r, metal):
    M, D, L = metal; q = lambda k, u, v: [(x+k*math.cos(t/10), y+k*math.sin(t/10)) for t in range(u, v, 4)]
    a.add(brush(q(r,0,66), 7, D, taper=(1,1)), brush(q(r-.8,0,66), 4.6, M, taper=(1,1)), brush(q(r+.6,30,52), 2.2, L, taper=(.2,.2)))

def feather(a):
    P = lambda u: (178+444*u, 282-92*u-30*math.sin(math.pi*u)); N, B, S1, S2 = '#1c1923', '#2e2a38', '#4b4759', '#7f7a90'
    side = lambda u, s: (.92 if s < 0 else .62)*56*max(0, math.sin(math.pi*min(1, max(0, (u-.14)/.88))))**.66
    def barb(u, s, k=1, lean=.62):
        x, y = P(u); w = side(u, s)*k; an = math.atan2(-92-30*math.pi*math.cos(math.pi*u), 444) + s*lean; return (x, y), (x+w*1.5*math.cos(an), y+w*1.5*math.sin(an))
    for s in (-1, 1):
        d = curve([P(.16+.84*i/16) for i in range(17)]+[barb(u, s, .93)[1] for u in (.96,.88,.8,.7,.6,.5,.4,.3,.22)]); a.add(fill(d, N if s > 0 else B)); a.shade(d, S1 if s < 0 else B, (0,140), (0,262), .8)
        for i in range(120):
            u = .16+.82*i/120; p, e = barb(u, s, R(.9,1.05)); m = ((p[0]+e[0])/2+4, (p[1]+e[1])/2+s*3)
            if abs(u-(.46 if s < 0 else .66)) < .012: continue
            a.add(brush([p, m, e], 5.4, random.choice([N, B, N, '#262231']), taper=(1,.25)))
            if i % 4 == 0: a.add(brush([p, m, e], 1.5, S2 if s < 0 else S1, taper=(.1,.1)))
    for i in range(26):
        u = R(.1,.2); s = random.choice((-1,1)); x, y = P(u); a.add(brush([(x,y), (x+R(4,16), y+s*R(10,20)), (x+R(-8,14), y+s*R(20,34))], 2.4, random.choice(['#6b6678','#8d889b','#4b4759']), taper=(.8,0)))
    a.add(brush([P(i/14*.97) for i in range(15)], 8, '#d9cdb4', taper=(1,.12)), brush([(P(i/14*.6)[0], P(i/14*.6)[1]+1.6) for i in range(15)], 2.4, '#8d7b66', taper=(1,.1)))

def motel_key(a):
    """Room 8: "Blue Motel Room" is the eighth song of the record"""
    key(a, 478, 196, -24, .98, BRASS, 'round')
    a.add('<g transform="translate(318 262) rotate(-20)">'); d = curve([(-128,0),(-118,-11),(-14,-66),(0,-70),(14,-66),(118,-11),(128,0),(118,11),(14,66),(0,70),(-14,66),(-118,11)])
    a.add(f'<path d="{d} {E(106,0,8)}" fill="#2c6f8f" fill-rule="evenodd"/>'); a.shade(d+' '+E(106,0,8), '#173a58', (0,76), (0,-10), .95); a.shade(d+' '+E(106,0,8), '#8fd0dc', (-60,-80), (0,-10), .8)
    line(a, [(-108,-2),(-54,-30),(0,-58),(54,-30),(88,-11)], 2.4, '#e9dcbc'); line(a, [(-108,2),(-54,30),(0,58),(54,30),(88,11)], 2.4, '#e9dcbc')
    text(a, 0, 9, '8', 64, '#f8efd8', 'font-weight="bold"'); text(a, 0, 27, 'BLUE MOTEL', 11.5, '#f8efd8', 'font-weight="bold" letter-spacing="1.5"'); a.add('</g>')
    ring(a, 450, 210, 31, STEEL)

def car_keys(a):
    key(a, 404, 170, 62, 1, STEEL, 'square'); key(a, 392, 172, 100, .9, STEEL, 'round')
    d = curve([(376,148),(358,162),(328,204),(296,262),(284,304),(298,332),(328,334),(354,306),(374,250),(388,196),(392,160)]); ob(a, d, '#9a5a2c', '#4a2820', (300,350), (370,200), '#dd9a5c', (270,200), (340,260))
    p = [(372,166),(346,204),(316,262),(302,304),(314,320),(334,312),(352,282),(368,234),(380,180)]
    for (x0,y0),(x1,y1) in zip(p, p[1:]):
        n = max(1, int(math.hypot(x1-x0,y1-y0)//11))
        for i in range(n): u, v = (i+.2)/n, (i+.75)/n; a.add(brush([(x0+(x1-x0)*u,y0+(y1-y0)*u),(x0+(x1-x0)*(u+v)/2,y0+(y1-y0)*(u+v)/2),(x0+(x1-x0)*v,y0+(y1-y0)*v)], 2.4, '#f0d3a0', taper=(.8,.8)))
    a.add(fill(E(376,164,7), '#e8c87c'), fill(E(376,164,3.4), '#3b2420')); ring(a, 394, 140, 34, STEEL)

def postcard(a):
    """The back of it. "Song for Sharon" is a letter to a friend"""
    a.add('<g transform="translate(400 230) rotate(-5)">'); W, H = 168, 108; I = '#3a4668'
    d = poly([(-W,-H+2),(W-1,-H),(W,H-1),(-W+2,H)]); ob(a, d, '#f7ecd2', '#c9ae82', (0,H+60), (0,-20), '#fffaea', (-W,-H), (20,20))
    text(a, 0, -84, 'POST CARD', 17, '#7a4a3a', 'letter-spacing="5"'); line(a, [(4,-70),(5,0),(4,92)], 1.8, '#a07a62')
    for i in range(8):
        y = -58+i*18; e = -14 if i < 7 else -84; x = -150; p = []
        while x < e: p.append((x, y+R(-4.4,3.4))); x += R(4,8)
        if len(p) > 3:
            cut = random.randrange(5, len(p)-3); a.add(brush(p[:cut], 2.2, I, taper=(.8,.6)), brush(p[cut+1:], 2.2, I, taper=(.8,.6)))
    a.add(f'<text x="24" y="28" font-size="27" fill="{I}" font-family="Segoe Script, cursive" transform="rotate(-3 24 28)">Sharon</text>')
    for y in (36, 60, 84): line(a, [(22,y),(86,y+.6),(152,y)], 1.5, '#a07a62')
    a.add(fill(poly([(104,-96),(154,-97),(155,-36),(105,-35)]), '#fffaea')); st = poly([(109,-91),(149,-92),(150,-41),(110,-40)]); ob(a, st, '#4f86a0', '#234a68', (0,-36), (0,-80), '#f0c88c', (0,-34), (0,-56))
    for x in range(108, 154, 6): a.add(fill(E(x,-97,1.7), '#d9c39a'), fill(E(x,-35,1.7), '#d9c39a'))
    for y in range(-92, -36, 6): a.add(fill(E(104,y,1.7), '#d9c39a'), fill(E(155,y,1.7), '#d9c39a'))
    a.add(brush([(130,-66),(120,-76),(112,-72)], 5, '#1c1923', taper=(1,.1)), brush([(130,-66),(138,-78),(147,-76)], 5, '#1c1923', taper=(1,.1)), brush([(124,-62),(131,-65),(139,-64)], 5, '#1c1923', taper=(.4,.5)))
    for r in (25, 17): a.add(f'<circle cx="84" cy="-58" r="{r}" fill="none" stroke="#4b3a44" stroke-width="2" opacity=".75"/>')
    text(a, 84, -54, '1976', 11, '#4b3a44', 'font-weight="bold" opacity=".85"')
    for i in range(4): a.add(brush([(108+j*8, -72+i*9+3*math.sin(j*1.3)) for j in range(7)], 1.9, '#4b3a44', 'opacity=".7"', taper=(.8,.6)))
    a.add('</g>')

OBJECTS = {'feather': (lambda: alone(feather), (408,232,500)), 'motel-key': (lambda: alone(motel_key), (418,222,480)), 'car-keys': (lambda: alone(car_keys), (384,232,300)), 'postcard': (lambda: alone(postcard), (400,230,380))}
ALL = {**FIGURES, **OBJECTS}

def sheet(names):
    head = Art(800,460).svg(); flt = head[head.index('<defs>')+6:head.index('</defs>')]
    flt = re.sub(r'(<filter id="grain") x="0" y="0" width="\d+" height="\d+" filterUnits="userSpaceOnUse"', r'\1 x="-15%" y="-15%" width="130%" height="130%"', flt)
    flt = re.sub(r'(<filter id="cut") x="0" y="0" width="\d+" height="\d+"', r'\1 x="-200" y="-200" width="1200" height="1000"', flt); cells = []
    for i, n in enumerate(names):
        make, (x, y, w) = ALL[n]; body, defs = make(); own = lambda s: re.sub(r'(id="|url\(#)(g\d+|k\d+|earth|quilt)\b', rf'\g<1>{n}-\2', s)
        cells.append(f'<svg x="{i%3*CELL}" y="{i//3*CELL}" width="{CELL}" height="{CELL}" viewBox="{x-w/2} {y-w/2} {w} {w}"><defs>{own(defs)}</defs><g filter="url(#cut)">{own(body)}</g></svg>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{CELL*3}" height="{CELL*5}"><defs>{flt}</defs>{"".join(cells)}</svg>'

if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1]); [(out/f).mkdir(parents=True, exist_ok=True) for f in ('cut', 'objects')]; names = list(ALL)
    chrome = os.environ.get('CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t = pathlib.Path(t); (t/'a.html').write_text(f'<meta charset="utf8"><style>body{{margin:0}}svg{{display:block}}</style>{sheet(names)}', encoding='utf8')
        subprocess.run([chrome,'--headless=new','--disable-gpu','--hide-scrollbars',f'--user-data-dir={t/"p"}',f'--window-size={CELL*3},{CELL*5}','--default-background-color=00000000',f'--screenshot={t/"a.png"}',(t/'a.html').as_uri()], check=True, capture_output=True, timeout=50)
        im = Image.open(t/'a.png').convert('RGBA')
    for i, n in enumerate(names):
        p = im.crop((i%3*CELL, i//3*CELL, i%3*CELL+CELL, i//3*CELL+CELL)); box = p.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
        if min(box[0], box[1], CELL-box[2], CELL-box[3]) < 1: print(f'{n} touches the edge of its cell: {box}')
        q = Image.new('RGBA', (box[2]-box[0]+EDGE*4, box[3]-box[1]+EDGE*4)); q.paste(p.crop(box), (EDGE*2, EDGE*2)); size = 440
        if n in FIGURES:
            # paper: the same shape, a little bigger and rounder
            m = q.getchannel('A').point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.GaussianBlur(EDGE*.8)).point(lambda v: min(255, max(0, (v-22)*9)))
            paper = Image.new('RGBA', q.size, '#fbf4e2'); paper.putalpha(ImageChops.lighter(m, q.getchannel('A'))); paper.alpha_composite(q); q = paper; size = 300
        f = out/('cut' if n in FIGURES else 'objects')/f'{n}.webp'; q = q.crop(q.getbbox()); q.thumbnail((size, size), Image.LANCZOS); q.save(f, quality=86, method=5); print(n, q.size, os.path.getsize(f)//1024, 'KB')
