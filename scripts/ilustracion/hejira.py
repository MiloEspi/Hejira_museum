"""“Hejira”: one window, and what there is on the other side of it.
python scripts/ilustracion/hejira.py public/illustrations/hejira (needs Chrome and Pillow)
Each layer is painted on the same sheet of 1600 x 1000 and cut to what it holds. Where each one goes is written to
components/encounter/hejira/layers.json. To look at it quickly: --draft, and the names of the layers that are wanted."""
import concurrent.futures, json, pathlib, subprocess, tempfile
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ref_f import *
W, H = 1600, 1000
INK = '#1f1b25'
SNOW, SNOWD = '#f1f1ee', '#a9b7c5'
ALLP = poly([(-9, -9), (W+9, -9), (W+9, H+9), (-9, H+9)])

def Q(x0, y0, x1, y1, n=4, wob=1.6):
    """A straight line that a hand has drawn"""
    return [(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n+(R(-wob, wob) if 0 < i < n else 0)) for i in range(n+1)]
def line(a, p, w, c, extra='', taper=(1, 1)): a.add(brush(p, w, c, extra, taper))

class Sheet(Art):
    """Each shade is only as big as what it shades, or the browser would take minutes"""
    def __init__(s, seed): super().__init__(W, H, seed)
    def svg(s):
        out = super().svg(); full = f'<filter id="grain" x="0" y="0" width="{s.w}" height="{s.h}" filterUnits="userSpaceOnUse"'
        assert full in out
        return out.replace(full, '<filter id="grain"')
    def inside(s, name, d, f):
        s.defs.append(f'<clipPath id="{name}"><path d="{d}"/></clipPath>'); s.group(f'clip-path="url(#{name})"', f)

def drift(a, y0, y1, n, x0=-40, x1=W, light='#fbfaf6', dark='#b7c3ce'):
    """What the wind has drawn on the snow, bigger the nearer it is"""
    for _ in range(n):
        t = random.random()**1.3; y = y0+(y1-y0)*t; L = R(60, 190)*(.35+t); x = R(x0, x1)
        line(a, [(x+L*i/5, y+R(-2, 2)*(.5+2*t)) for i in range(6)], R(2, 7)*(.4+t), random.choice([light, light, dark]), 'opacity=".85"', (0, 0))

# ─── 1. The windscreen, and the white road ───

VX, VY = 830, 398   # where the road ends

def road_layer(a):
    a.add(fill(ALLP, '#c4ccd3')); a.shade(ALLP, '#7f90a2', (0, -40), (0, 300)); a.shade(ALLP, '#f0e2d6', (0, 470), (0, 250)); a.glow((1010, 372), 380, '#fdeedd', .95, 120)
    for x0, x1, y, h in [(40, 520, 92, 40), (420, 980, 170, 34), (980, 1560, 118, 46), (180, 560, 252, 20), (1080, 1500, 262, 20)]:
        d = curve([(x0+(x1-x0)*k/9, y-h*math.sin(math.pi*k/9)*R(.4, 1.2)) for k in range(10)]+[(x1-60, y+10), (x0+60, y+10)]); a.add(fill(d, '#aab6c1')); a.shade(d, '#e4e2de', (0, y-h), (0, y+4), .8)
    # hills, each one paler than the one before it
    for c, l, y, h, s in [('#b3bfca', '#dfe2e3', 392, 60, 5), ('#9babb9', '#d5dadd', 402, 40, 9), ('#8296a4', '#c8d0d5', 410, 24, 15)]:
        top = [(-20+1640*i/26, y-h*(.45+.55*math.sin(i*.9+s)*math.sin(i*.37+s*2))+R(-4, 4)) for i in range(27)]; d = curve(top, False)+f'L{W+20} 430L-20 430Z'; a.add(fill(d, c)); a.shade(d, l, (0, y-h), (0, y+4), .85)
    for _ in range(70):
        x = R(-10, 1610)
        if abs(x-VX) < 70: continue
        k = R(16, 34)*(1+abs(x-VX)/1400); pine(a, x, 414, k, '#6e8590', '#4f6774', '#e3e7e8')
    ground = poly([(-9, 408), (1609, 404), (1609, 1009), (-9, 1009)]); a.add(fill(ground, '#e6e8e7')); a.shade(ground, '#a5b3c0', (0, 1009), (0, 470), .95); a.shade(poly([(-9, 408), (1609, 404), (1609, 470), (-9, 470)]), '#faf0e4', (0, 404), (0, 466))
    drift(a, 424, 760, 60)
    # the banks that the plough has left, and the road between them
    f = lambda x, t: VX+(x-VX)*t
    for s in (-1, 1):
        X = lambda u, t: VX+s*u*t; pts = []
        for i in range(15): t = (i/14)**1.8; pts.append((X(760, t)+R(-5, 5)*t, VY+8+430*t-(62*t)*R(.7, 1.25)))
        d = curve(pts+[(X(610, 1), 880), (X(300, .5), 640), (X(20, .05), VY+10)]); a.add(fill(d, '#f8f7f3'))
        for i in range(26):   # what the plough threw up: lumps, lit from the far end of the road
            t = R(.06, 1)**1.1; u = R(655, 735); x, y = X(u, t), VY+8+(430+(u-655)*-.3)*t; w, h = 74*t*R(.6, 1.2), 30*t*R(.7, 1.3); c = curve([(x-w, y+h*.5), (x-w*.5, y-h*.5), (x+w*.1, y-h*.8), (x+w*.7, y-h*.3), (x+w, y+h*.6)]); a.add(fill(c, '#fbfaf6')); a.shade(c, '#93a5b6', (x, y+h*.8), (x, y-h*.5), .7)
        e = [(X(645+R(-8, 8), t), VY+9+600*t) for t in (.02, .12, .25, .4, .56, .75, 1)]; line(a, e, 46, '#a3b3c1', 'opacity=".55"', (.02, 1)); line(a, [(x-s*16*i/6, y) for i, (x, y) in enumerate(e)], 12, '#7f92a5', 'opacity=".6"', (.02, 1))
    lane = poly([(VX-3, VY+8), (VX+3, VY+8), (VX+640, 1009), (VX-640, 1009)]); a.add(fill(lane, '#d6dbdf')); a.shade(lane, '#8d9dac', (0, 1009), (0, 520), .8); a.shade(lane, '#f4efe8', (0, VY), (0, VY+90), .9)
    # two cars have been here before her, and nobody else
    for u, w in [(-352, 60), (-122, 54), (150, 50), (392, 64)]:
        d = poly([(VX+u*.004, VY+10), (VX+u*.004+1, VY+10), (VX+u+w/2, 1009), (VX+u-w/2, 1009)]); a.add(fill(d, '#8495a5', 'opacity=".75"')); a.shade(d, '#56687b', (0, 1009), (0, 560), .8)
        for s in (-1, 1): line(a, [(VX+(u+s*w/2)*t, VY+10+(1009-VY-10)*t) for t in (.02, .2, .45, .7, 1)], 5, '#f7f6f2', 'opacity=".8"', (.1, 1))
    for _ in range(80):
        t = R(.06, 1)**1.2; u = random.choice([R(-560, -400), R(-240, -190), R(-60, 60), R(190, 250), R(400, 560)]); x, y = VX+u*t, VY+10+600*t; line(a, [(x, y), (x+R(-9, 9)*t, y+26*t), (x+R(-9, 9)*t+u*.03, y+60*t)], R(3, 8)*t+.6, random.choice(['#f6f5f1', '#f6f5f1', '#a9b6c2']), 'opacity=".8"')

def pole(a, x, y, k):
    """A telegraph pole, with snow on its arms. (x, y) is its foot"""
    P = place(x, y, k, 0); L = lambda l: [P(*p) for p in l]
    a.shade(E(*P(40, 4), 78*k, 9*k), '#8494a4', P(0, -4), P(0, 14), .8); d = poly(L([(-8, 0), (9, 0), (6, -520), (-5, -520)])); ob(a, d, '#5d5150', '#2f2a33', P(-10, 0), P(7, 0))
    for v, w in [(-486, 96), (-440, 78)]:
        ob(a, poly(L([(-w, v-7), (w, v-9), (w, v+5), (-w, v+7)])), '#5d5150', '#2f2a33', P(0, v+8), P(0, v-8)); line(a, L([(-w-2, v-9), (0, v-13), (w+2, v-11)]), 9*k, SNOW, taper=(.6, .6))
        for u in (-w+8, -w*.55, w*.55, w-8): line(a, L([(u, v-8), (u, v-19), (u, v-27)]), 9*k, '#8fa9b4', taper=(1, .7))
    line(a, L([(-8, -486), (-40, -462), (-60, -440)]), 5*k, '#3b343b'); line(a, L([(8, -486), (40, -462), (60, -442)]), 5*k, '#3b343b')
    line(a, L([(-6, -4), (0, -14), (10, -4)]), 22*k, SNOW, taper=(.6, .6)); line(a, L([(-5, -500), (-6, -300), (-7, -60)]), 4*k, '#dfe3e4', 'opacity=".8"', (.3, .3))

def things_layer(a):
    """What goes by on the sides of the road. It is cut into four: pole, pine, sign and fence"""
    pole(a, 160, 980, 1.7)
    pine(a, 560, 960, 640, '#56737a', '#2f4854', '#f3f3ef'); a.shade(E(600, 962, 150, 16), '#8494a4', (0, 950), (0, 980), .8); line(a, [(470, 966), (560, 958), (660, 966)], 16, SNOW)
    P = place(960, 980, 1.5, 0); L = lambda l: [P(*p) for p in l]
    for u in (-52, 52): ob(a, poly(L([(u-6, 0), (u+6, 0), (u+5, -250), (u-5, -250)])), '#6a5a55', '#332c35', P(u-7, 0), P(u+5, 0))
    b = curve(L([(-98, -252), (0, -258), (98, -251), (102, -196), (97, -142), (0, -137), (-97, -143), (-102, -198)])); ob(a, b, '#7d8f86', '#44575a', P(0, -130), P(0, -240)); line(a, L([(-92, -246), (0, -250), (92, -245)]), 3, '#dfe3dc'); line(a, L([(-92, -149), (0, -144), (92, -149)]), 3, '#dfe3dc')
    # the snow has covered the name of the town
    d = curve(L([(-100, -258), (-30, -266), (40, -262), (101, -256), (104, -214), (70, -190), (30, -206), (-14, -178), (-50, -196), (-84, -170), (-104, -200)])); ob(a, d, SNOW, SNOWD, P(0, -165), P(0, -240)); line(a, L([(-66, -164), (-40, -166), (-16, -163)]), 6, '#e9e6d8'); line(a, L([(6, -178), (40, -180), (72, -176)]), 6, '#e9e6d8'); line(a, L([(6, -160), (24, -161), (40, -160)]), 6, '#e9e6d8')
    for u in (-52, 52): line(a, L([(u-22, 2), (u, -9), (u+22, 2)]), 18, SNOW)
    for i, (x, l) in enumerate([(1190, -3), (1330, 2), (1475, 4)]):
        d = poly([(x-10, 980), (x+11, 980), (x+9+l*3, 770), (x-8+l*3, 772)]); ob(a, d, '#6b5f5c', '#332d36', (x-12, 0), (x+9, 0)); line(a, [(x-12+l*3, 770), (x+l*3, 762), (x+13+l*3, 769)], 14, SNOW, taper=(.6, .6)); line(a, [(x-30, 984), (x, 970), (x+34, 984)], 22, SNOW)
    for y in (806, 862, 918): line(a, [(1150, y+4), (1196, y), (1262, y+9), (1334, y+1), (1404, y+10), (1480, y), (1520, y+5)], 4, '#4a434c')
    line(a, [(1440, 806), (1452, 838), (1446, 866)], 5, '#9d4a45'); line(a, [(1446, 806), (1470, 828), (1482, 860), (1476, 884)], 7, '#8c3436')   # a scarf that the wind took from somebody

def glove(a, P, k, s):
    """A hand in a black glove, holding the wheel from above. s is the side"""
    L = lambda l: [P(s*u, v) for u, v in l]
    sl = curve(L([(-30, 60), (44, 40), (88, 150), (110, 330), (-60, 330), (-52, 170)])); ob(a, sl, '#3f3947', '#17131f', P(-60*s, 0), P(70*s, 0), '#8f8494', P(120*s, 60), P(60*s, 100))
    cf = curve(L([(-40, 58), (4, 38), (52, 44), (62, 74), (10, 92), (-44, 92)])); ob(a, cf, '#5b505c', '#241e2a', P(-50*s, 90), P(40*s, 50))
    b = curve(L([(-46, 58), (-54, 14), (-44, -22), (-10, -36), (30, -28), (50, 2), (52, 50), (4, 62)])); ob(a, b, '#2f2935', '#120f18', P(-56*s, 60), P(30*s, -10), '#8d8292', P(40*s, -52), P(8*s, -6))
    for u, v, w in [(-38, -26, 21), (-14, -36, 22), (11, -36, 22), (34, -26, 20)]: line(a, L([(u, v+22), (u-2, v-4), (u-7, v-20), (u-9, v-6)]), w, '#2f2935', taper=(1, .9)); line(a, L([(u+6, v+12), (u+4, v-6), (u-1, v-17)]), 3, '#756b7b')
    line(a, L([(-46, 34), (-66, 18), (-72, -4), (-60, -14)]), 21, '#28222e', taper=(1, .9)); line(a, L([(-50, 24), (-64, 12), (-67, -4)]), 3, '#756b7b')

def dash_layer(a):
    """Some vehicle: what there is around the glass"""
    glass = curve([(128, 118), (460, 86), (800, 78), (1140, 86), (1472, 118), (1512, 300), (1560, 560), (1590, 700), (1200, 716), (800, 720), (400, 716), (10, 700), (40, 560), (88, 300)])
    frame = ALLP+glass; a.add(f'<path d="{frame}" fill="#39343f" fill-rule="evenodd"/>')
    top = poly([(-9, -9), (1609, -9), (1609, 96), (1472, 112), (1140, 84), (800, 76), (460, 84), (128, 112), (-9, 96)]); a.add(fill(top, '#6b6067')); a.shade(top, '#2b2631', (0, -9), (0, 90), .95)
    for i in range(1, 12): line(a, Q(i*134, -9, 800+(i*134-800)*.93, 84, 3, 1), 2.4, '#4a424d')
    line(a, [(120, 116), (460, 88), (800, 80), (1140, 88), (1480, 116)], 11, '#241f2a'); line(a, [(130, 110), (460, 82), (800, 74), (1140, 82), (1470, 110)], 3, '#a7989c', 'opacity=".7"')
    for s in (1, -1):
        X = lambda x: x if s == 1 else W-x
        p = poly([(X(-9), 60), (X(134), 108), (X(92), 300), (X(42), 560), (X(8), 716), (X(-9), 716)]); a.add(fill(p, '#4d4550')); a.shade(p, '#1f1a25', (X(-9), 0), (X(80), 0), .95); line(a, [(X(133), 116), (X(92), 300), (X(44), 558), (X(12), 704)], 7, '#a7989c', 'opacity=".75"')
    # the shelf under the glass, with what she has thrown on it
    sh = curve([(-20, 708), (400, 722), (800, 727), (1200, 722), (1620, 708), (1620, 800), (1200, 806), (800, 812), (400, 806), (-20, 800)]); ob(a, sh, '#5a4a4f', '#2a232d', (0, 812), (0, 722), '#b7a49f', (0, 704), (0, 742))
    body = poly([(-9, 788), (400, 796), (800, 801), (1200, 796), (1609, 788), (1609, 1009), (-9, 1009)]); a.add(fill(body, '#453a45')); a.shade(body, '#1d1822', (0, 1009), (0, 820), .95); line(a, [(-9, 791), (400, 799), (800, 804), (1200, 799), (1609, 791)], 5, '#8d7a7d');
    P = place(1130, 762, 1, 0); L = lambda l: [P(*p) for p in l]   # a road map that will never be folded again
    d = poly(L([(-150, 10), (-96, -34), (-36, -8), (22, -42), (84, -14), (150, -40), (172, 6), (104, 36), (36, 14), (-26, 42), (-86, 20)])); a.shade(E(1140, 800, 190, 16), '#17121d', (0, 786), (0, 812), .9); ob(a, d, '#e9dfc8', '#a48f86', P(-160, 0), P(110, 0))
    for p in ([(-96, -34), (-86, 20)], [(-36, -8), (-26, 42)], [(22, -42), (36, 14)], [(84, -14), (104, 36)]): line(a, L(p), 3, '#a7948a')
    line(a, L([(-124, 6), (-90, -8), (-50, 12), (-4, 0), (40, -14), (90, 10), (144, -10)]), 5, '#a9433c'); line(a, L([(-110, -10), (-60, 20), (10, 10), (60, 4)]), 2.4, '#6f8ba0'); line(a, L([(30, -26), (60, -4), (120, -18), (156, -2)]), 2.4, '#6f8ba0')
    # the radio, the only warm light in here
    rd = curve([(980, 836), (1230, 832), (1486, 836), (1494, 884), (1488, 934), (1230, 940), (984, 934), (974, 884)]); ob(a, rd, '#2c2530', '#141019', (0, 940), (0, 832)); face = curve([(1062, 852), (1240, 849), (1410, 852), (1414, 872), (1410, 892), (1240, 895), (1062, 892), (1058, 872)]); a.add(fill(face, '#f0b765')); a.shade(face, '#b06a3a', (0, 898), (0, 850), .9); a.glow((1236, 872), 220, '#f6c27a', .35, 70)
    for i in range(15): line(a, [(1080+i*22, 856), (1080+i*22, 864), (1080+i*22, 869 if i % 3 else 876)], 2.6, '#5b3326')
    line(a, [(1296, 850), (1297, 872), (1296, 894)], 5, '#a9332e')
    for x in (1018, 1454): ob(a, E(x, 874, 27), '#8d7f80', '#2d2630', (x-20, 900), (x+14, 854)); a.add(fill(E(x, 874, 15), '#4a404a')); line(a, [(x, 862), (x+1, 868), (x, 873)], 3, '#e7d8c6')
    for i in range(5): a.add(fill(B(1090+i*62, 908, 46, 16), '#6f6268')); line(a, [(1092+i*62, 910), (1113+i*62, 909), (1134+i*62, 910)], 3, '#b9a9a6')
    # the clocks behind the wheel
    for x, r in ((420, 66), (640, 66)):
        ob(a, E(x, 868, r+9), '#8f8285', '#2a232d', (x-60, 930), (x+40, 800)); a.add(fill(E(x, 868, r), '#1b1620')); a.glow((x, 868), r, '#f0b765', .28)
        for i in range(11): t = math.pi*(.8+i*.14); line(a, [(x+(r-15)*math.cos(t), 868+(r-15)*math.sin(t)), (x+(r-10)*math.cos(t), 868+(r-10)*math.sin(t)), (x+(r-5)*math.cos(t), 868+(r-5)*math.sin(t))], 3, '#f3e3c4')
    line(a, [(420, 868), (444, 844), (462, 822)], 5, '#e2583f', taper=(1, .3)); line(a, [(640, 868), (620, 838), (612, 820)], 5, '#e2583f', taper=(1, .3))
    # the wheel, and her hands
    cx, cy, r = 530, 1010, 292
    for rad, w, c in ((r, 34, '#241e2a'), (r+7, 11, '#7f7380')): a.add(f'<path d="{E(cx, cy, rad, rad*.93, 28)}" fill="none" stroke="{c}" stroke-width="{w}"/>')
    for i in range(34): t = math.pi*(1.04+i*.0275); line(a, [(cx+(r-15)*math.cos(t), cy+(r-15)*.93*math.sin(t)), (cx+r*math.cos(t+.012), cy+r*.93*math.sin(t+.012)), (cx+(r+15)*math.cos(t), cy+(r+15)*.93*math.sin(t))], 2.6, '#4d4350')
    for s in (-1, 1): d = curve([(cx+s*60, 1000), (cx+s*150, 978), (cx+s*282, 960), (cx+s*286, 990), (cx+s*170, 1009), (cx+s*60, 1030)]); ob(a, d, '#6d626c', '#2a232d', (0, 1009), (0, 958))
    glove(a, place(cx-232, 846, .92, -30), 1, -1); glove(a, place(cx+232, 846, .92, 30), 1, 1)
    # the mirror: the road behind, and the edge of a black beret
    line(a, [(800, 76), (801, 96), (800, 116)], 15, '#2a232d'); m = curve([(664, 124), (700, 110), (800, 106), (900, 110), (938, 124), (940, 160), (916, 186), (800, 191), (684, 186), (660, 160)]); ob(a, m, '#2a232d', '#120f18', (0, 192), (0, 106)); g = curve([(676, 130), (704, 120), (800, 116), (896, 120), (926, 130), (928, 158), (908, 176), (800, 181), (692, 176), (672, 158)]); a.add(fill(g, '#b4c0ca'))
    def behind():
        a.shade(g, '#eee4da', (0, 170), (0, 120)); a.add(fill(poly([(660, 150), (950, 148), (950, 190), (660, 190)]), '#e9eae8')); a.add(fill(poly([(764, 149), (770, 149), (820, 190), (704, 190)]), '#94a4b3')); line(a, [(767, 149), (764, 166), (756, 190)], 3, '#f6f5f1')
        for x, h in ((690, 26), (706, 18), (722, 13), (836, 14)): pine(a, x, 151, h, '#5b737c', '#3b525e', '#eef0ee')
        ob(a, curve([(850, 192), (852, 158), (872, 138), (902, 130), (940, 134), (950, 192)]), '#231e29', '#0f0c14', (0, 192), (0, 130), '#7d7182', (880, 122), (890, 150)); ob(a, curve([(846, 194), (850, 170), (868, 162), (880, 176), (876, 196)]), BLOND, BLONDD, (844, 0), (880, 0))
    a.inside('mirror', g, behind); line(a, [(690, 122), (800, 114), (904, 121)], 3, '#f6f2ea', 'opacity=".7"')

def wiper_layer(a):
    """One wiper, lying down: its axis is at the left end, on (100, 500)"""
    line(a, [(100, 500), (260, 488), (420, 474)], 12, '#241f2a', taper=(1, .7)); line(a, [(100, 497), (260, 485), (420, 471)], 3, '#8f8285'); line(a, [(230, 470), (400, 460), (570, 458)], 9, '#17131c', taper=(.6, .5)); line(a, [(236, 464), (400, 455), (566, 453)], 2.4, '#7c7078'); a.add(fill(E(100, 500, 17), '#241f2a'), fill(E(98, 496, 7), '#8f8285'))

# ─── 2. The café, and the street ───

def roof_snow(a, pts, w=15): line(a, pts, w, SNOW, taper=(.5, .5)); line(a, [(x, y+w*.42) for x, y in pts], w*.3, SNOWD, 'opacity=".9"', (.2, .2))

def pane(a, x, y, w, h, lit=False, bars=(1, 1)):
    a.add(fill(B(x-5, y-6, w+10, h+12), '#ebe6dc')); a.add(fill(B(x, y, w, h), '#42566a')); a.shade(B(x, y, w, h), '#9fb1bd', (x, y), (x+w, y+h), .9)
    for i in range(1, bars[0]+1): line(a, Q(x+w*i/(bars[0]+1), y, x+w*i/(bars[0]+1), y+h, 2, .4), 3, '#ebe6dc')
    for i in range(1, bars[1]+1): line(a, Q(x, y+h*i/(bars[1]+1), x+w, y+h*i/(bars[1]+1), 2, .6), 3, '#ebe6dc')
    line(a, [(x-9, y+h+7), (x+w/2, y+h+3), (x+w+9, y+h+7)], 9, SNOW, taper=(.5, .5))

def boards(a, x, y, w, h, c, step=14):
    for i in range(1, int(h/step)): line(a, Q(x, y+i*step, x+w, y+i*step, 4, .7), 1.8, c, 'opacity=".7"')

def bare_tree(a, x, y, h, c='#4d4752', seed=1, snow=True):
    r = random.Random(seed)
    def limb_(x, y, ang, l, w, n):
        x1, y1 = x+math.cos(ang)*l, y-math.sin(ang)*l; b = r.uniform(-.1, .1)*l; p = [(x, y), ((x+x1)/2+b, (y+y1)/2), (x1, y1)]; line(a, p, w, c, taper=(1, .5 if n else .05))
        if snow and w > 2 and abs(math.cos(ang)) > .3: line(a, [(px, py-w*.42) for px, py in p], w*.42, SNOW, taper=(.2, .2))
        if n:
            for _ in range(r.choice((2, 3, 3))): limb_(x1, y1, ang+r.uniform(-.75, .75), l*r.uniform(.58, .8), w*.6, n-1)
    limb_(x, y, math.pi/2+r.uniform(-.08, .08), h*.34, h*.055, 4)

def street_layer(a):
    """The far side of a main street, after the snow. Two forts of snow stand in the empty lot, and somebody has walked away from one of them"""
    base = 548
    town(a, base)

def sky_layer(a):
    a.add(fill(ALLP, '#c9d0d5')); a.shade(ALLP, '#8b9bab', (0, -40), (0, 330)); a.shade(ALLP, '#f1e4d8', (0, 560), (0, 300)); a.glow((930, 360), 420, '#fbeddd', .8, 190)
    for x0, x1, y, h in [(120, 620, 96, 32), (700, 1220, 74, 30), (1000, 1560, 160, 26), (300, 760, 188, 18)]:
        d = curve([(x0+(x1-x0)*k/9, y-h*math.sin(math.pi*k/9)*R(.4, 1.2)) for k in range(10)]+[(x1-60, y+9), (x0+60, y+9)]); a.add(fill(d, '#b3bec8')); a.shade(d, '#e6e4df', (0, y-h), (0, y+4), .75)

def town(a, base):
    for c, l, y, h, s in [('#b4bfc9', '#dde1e2', 402, 56, 3), ('#9eacb8', '#d3d9dc', 446, 44, 8)]:
        d = curve([(-20+1640*i/22, y-h*(.4+.6*math.sin(i*.8+s)*math.sin(i*.33+s))+R(-3, 3)) for i in range(23)], False)+f'L{W+20} 560L-20 560Z'; a.add(fill(d, c)); a.shade(d, l, (0, y-h), (0, y+20), .8)
    for _ in range(34): pine(a, R(620, 1130), 470+R(-6, 8), R(34, 62), '#7b8f98', '#5b707c', '#e6e9e8')
    # the church, far behind: the candles will be lit there
    ob(a, B(842, 412, 62, 80), '#c9c5bf', '#8d949f', (842, 0), (890, 0)); ob(a, poly([(834, 416), (873, 372), (912, 416)]), '#8a95a1', '#5d6a78', (834, 0), (890, 0)); ob(a, B(860, 336, 26, 52), '#d5d0c8', '#8d949f', (858, 0), (880, 0)); ob(a, poly([(856, 340), (873, 262), (890, 340)]), '#7f8b98', '#55626f', (856, 0), (884, 0)); line(a, [(873, 264), (873, 252), (873, 240)], 2.6, '#55626f'); line(a, [(867, 250), (873, 250), (879, 250)], 2.4, '#55626f'); a.add(fill(curve([(867, 452), (867, 434), (873, 426), (879, 434), (879, 452)]), '#55626f'))
    lot = poly([(-9, 494), (1609, 490), (1609, 1009), (-9, 1009)]); a.add(fill(lot, '#e8eae8')); a.shade(lot, '#aab7c3', (0, 1009), (0, 540), .95)
    # left: a house of boards with a porch, then the shop of bricks
    ob(a, poly([(-9, 300), (118, 196), (262, 306), (262, base), (-9, base)]), '#8fa09b', '#51646a', (262, 0), (40, 0)); boards(a, -9, 310, 262, 238, '#6d807f'); ob(a, poly([(-20, 312), (118, 190), (278, 318), (264, 326), (118, 212), (-20, 330)]), '#5b5863', '#36323d', (0, 326), (0, 200)); roof_snow(a, [(-20, 300), (50, 243), (118, 186)], 20); roof_snow(a, [(118, 186), (200, 250), (280, 314)], 20)
    pane(a, 88, 256, 58, 62); pane(a, 28, 372, 54, 84); pane(a, 176, 372, 54, 84); ob(a, B(108, 394, 50, 154), '#7a4640', '#43272d', (108, 0), (152, 0)); a.add(fill(B(118, 408, 30, 46), '#53687a'))
    ob(a, poly([(-20, 352), (270, 352), (282, 372), (-20, 372)]), '#6a6570', '#3d3843', (0, 374), (0, 350)); roof_snow(a, [(-20, 350), (120, 344), (276, 350)], 17)
    for x in (6, 92, 172, 256): ob(a, B(x, 370, 9, 178), '#e2ddd3', '#9a99a0', (x, 0), (x+8, 0))
    for i in range(3): roof_snow(a, [(98-i*8, base-16+i*12), (134, base-19+i*12), (170+i*8, base-16+i*12)], 10)
    ob(a, B(290, 216, 306, 332), '#93655c', '#56383d', (596, 0), (330, 0))
    for r in range(26):
        for i in range(16):
            if random.random() < .3: a.add(fill(B(292+i*19+(r % 2)*9, 222+r*12.6, 16, 8), random.choice(['#a5766a', '#84574f', '#7b4f4c']), 'opacity=".8"'))
    ob(a, B(282, 200, 322, 24), '#b9aa9b', '#6f6365', (0, 226), (0, 198)); roof_snow(a, [(278, 198), (440, 192), (608, 198)], 18)
    for x in (322, 414, 506): pane(a, x, 252, 54, 82)
    sg = B(306, 362, 274, 38); ob(a, sg, '#3f5663', '#22333f', (0, 402), (0, 360)); text(a, 443, 391, 'HARDWARE', 27, '#eadfc6', 'letter-spacing="9"')
    aw = [(300, 402), (586, 402), (604, 442), (282, 442)]; a.add(fill(poly(aw), '#e6dcca'))
    for i in range(0, 10, 2): a.add(fill(poly([(300+i*28.6, 402), (300+(i+1)*28.6, 402), (282+(i+1)*32.2, 442), (282+i*32.2, 442)]), '#8b4a45'))
    a.shade(poly(aw), '#4a3440', (0, 446), (0, 408), .6); roof_snow(a, [(298, 402), (440, 397), (590, 402)], 13)
    a.add(fill(B(310, 448, 176, 82), '#ebe6dc')); a.add(fill(B(317, 454, 162, 70), '#3d4f61')); a.shade(B(317, 454, 162, 70), '#a3b3bd', (317, 454), (430, 524), .9);
    for p in ([(336, 520), (338, 490), (334, 470)], [(352, 520), (352, 492), (360, 472)], [(374, 522), (372, 500), (376, 480)]): line(a, p, 4, '#c9a574', taper=(1, 1))
    ob(a, curve([(400, 522), (404, 498), (432, 494), (458, 498), (460, 522)]), '#8d3f3a', '#4d2429', (462, 0), (404, 0)); ob(a, B(512, 446, 58, 102), '#4f6159', '#2b3a3a', (572, 0), (514, 0)); a.add(fill(B(522, 458, 38, 50), '#8da0ab')); line(a, [(516, 548), (541, 543), (566, 548)], 9, SNOW)
    bare_tree(a, 1092, 548, 250, seed=5)
    # the empty lot: a small war, and nobody is left in it
    def fort(x, y, k, s):
        P = place(x, y, k, 0, s); L = lambda l: [P(*p) for p in l]
        a.shade(E(*P(20, 6), 112*k, 13*k), '#8294a6', P(0, -8), P(0, 18), .9); d = curve(L([(-86, 6), (-88, -30), (-66, -38), (-62, -58), (-36, -62), (-30, -46), (-8, -48), (-4, -66), (24, -68), (30, -50), (54, -48), (60, -28), (84, -24), (88, 6), (0, 11)])); ob(a, d, '#fbfaf6', '#8ea1b4', P(-96, 0), P(30, 0))
        for v in (-14, -32): line(a, L([(-80, v), (-20, v+2), (40, v), (78, v+3)]), 2.4*k, '#b4c1cd')
        for u, v in ((-50, -8), (-14, -22), (20, -8), (46, -20), (-30, -40), (12, -42)): line(a, L([(u, v-7), (u+1, v), (u, v+7)]), 2.2*k, '#b4c1cd')
        for u, v in ((-128, 4), (-114, 6), (-121, -8)): ob(a, E(*P(u, v), 9*k), '#fbfaf6', '#8ea1b4', P(u-8, v+8), P(u+5, v-5))
    fort(764, 556, .92, -1); fort(996, 562, 1, 1)
    line(a, [(1012, 502), (1016, 462), (1014, 424)], 5, '#5a4a48', taper=(1, .7)); fl = curve([(1015, 426), (1040, 418), (1066, 428), (1092, 420), (1088, 446), (1062, 452), (1040, 444), (1016, 452)]); ob(a, fl, '#a33f3a', '#6a2630', (1096, 452), (1020, 424))
    line(a, [(748, 504), (744, 470), (746, 444)], 5, '#5a4a48', taper=(1, .7)); ob(a, curve([(746, 446), (722, 438), (698, 448), (676, 440), (680, 464), (704, 470), (726, 462), (746, 470)]), '#5c7b8c', '#33495a', (672, 470), (744, 440))
    for _ in range(16): x, y = R(830, 930), R(540, 572); a.add(fill(E(x, y, R(3, 6), R(2, 4)), '#fdfcf8')); line(a, [(x-5, y+4), (x+2, y+5), (x+9, y+4)], 2.4, '#93a5b6')
    ob(a, curve([(912, 566), (920, 556), (940, 556), (948, 566), (930, 571)]), '#3f5663', '#22333f', (0, 572), (0, 554)); line(a, [(926, 556), (930, 550), (935, 556)], 4, '#a33f3a')   # a woollen hat, forgotten
    # right: a picture house that has closed for the winter, and a narrow house
    ob(a, B(1130, 178, 262, 370), '#b3a493', '#6e6064', (1392, 0), (1160, 0)); ob(a, poly([(1130, 178), (1130, 150), (1190, 150), (1206, 122), (1316, 122), (1332, 150), (1392, 150), (1392, 178)]), '#a29384', '#665a60', (1392, 0), (1160, 0)); roof_snow(a, [(1126, 148), (1160, 145), (1196, 148)], 13); roof_snow(a, [(1200, 121), (1261, 115), (1322, 121)], 14); roof_snow(a, [(1328, 148), (1362, 145), (1396, 148)], 13)
    for x in (1156, 1236, 1316): a.add(fill(curve([(x, 312), (x, 236), (x+14, 212), (x+36, 212), (x+50, 236), (x+50, 312)]), '#e6dfd1')); a.add(fill(curve([(x+6, 306), (x+6, 240), (x+17, 220), (x+33, 220), (x+44, 240), (x+44, 306)]), '#4a5c6e')); a.shade(B(x+6, 220, 38, 86), '#9fb0bb', (x, 220), (x+44, 306), .9); line(a, [(x-6, 316), (x+25, 312), (x+56, 316)], 9, SNOW)
    mq = poly([(1112, 344), (1410, 344), (1420, 408), (1102, 408)]); ob(a, mq, '#efe6d3', '#a7978d', (0, 410), (0, 346)); text(a, 1261, 386, 'CLOSED', 32, '#4b3b42', 'letter-spacing="12"'); line(a, [(1104, 409), (1261, 411), (1418, 409)], 7, '#8b4a45'); line(a, [(1112, 346), (1261, 344), (1410, 346)], 6, '#8b4a45'); roof_snow(a, [(1108, 342), (1261, 335), (1414, 342)], 17)
    for x in (1146, 1300): a.add(fill(B(x, 430, 76, 118), '#584a4c')); a.add(fill(B(x+8, 440, 26, 88), '#7f93a0'), fill(B(x+42, 440, 26, 88), '#7f93a0')); a.shade(B(x+8, 440, 60, 88), '#3c4a5a', (0, 528), (0, 446), .8)
    ob(a, B(1236, 436, 50, 74), '#e6dfd1', '#9d918b', (1290, 0), (1236, 0)); ob(a, B(1243, 444, 36, 56), '#8a6a63', '#4a353d', (0, 500), (0, 444))
    ob(a, poly([(1412, 266), (1500, 172), (1609, 280), (1609, base), (1412, base)]), '#a7a08c', '#625f62', (1412, 0), (1560, 0)); boards(a, 1416, 290, 200, 258, '#868074'); ob(a, poly([(1398, 280), (1500, 166), (1620, 290), (1620, 308), (1500, 190), (1408, 294)]), '#5b5863', '#36323d', (0, 300), (0, 180)); roof_snow(a, [(1398, 270), (1448, 214), (1500, 161)], 19); roof_snow(a, [(1500, 161), (1560, 222), (1620, 280)], 19)
    pane(a, 1476, 240, 46, 56); pane(a, 1440, 350, 50, 76); pane(a, 1536, 350, 50, 76); ob(a, B(1480, 446, 50, 102), '#53687a', '#2c3c4c', (1532, 0), (1480, 0)); ob(a, B(1558, 150, 24, 62), '#8a6058', '#50363c', (1582, 0), (1560, 0)); roof_snow(a, [(1554, 149), (1570, 146), (1586, 149)], 10)
    # the pavement over there, the road, and the marks that somebody has left on it
    wk = poly([(-9, base-2), (1609, base-4), (1609, 584), (-9, 588)]); a.add(fill(wk, '#f0f0ec')); a.shade(wk, '#a5b4c2', (0, 590), (0, 548), .8); rd = poly([(-9, 588), (1609, 582), (1609, 706), (-9, 716)]); a.add(fill(rd, '#cfd6db')); a.shade(rd, '#8c9dae', (0, 584), (0, 690), .75)
    for y, w, b in ((612, 9, 5), (632, 11, 6), (664, 12, -7), (694, 14, -8)): m = [(-20, y+5), (260, y+b), (560, y-b*.6), (840, y+b*.4), (1160, y-b), (1620, y-5)]; line(a, m, w, '#8596a6', 'opacity=".6"', (.5, .5)); line(a, [(x, q+w*.62) for x, q in m], 3.4, '#f7f6f2', 'opacity=".9"', (.2, .2))
    near = poly([(-9, 712), (1609, 702), (1609, 1009), (-9, 1009)]); a.add(fill(near, '#eeefec')); a.shade(near, '#9fafbd', (0, 1009), (0, 740), .9); line(a, [(-20, 714), (400, 709), (800, 711), (1200, 704), (1620, 704)], 17, SNOW); drift(a, 730, 900, 26); drift(a, 556, 582, 10)
    lamp(a); car(a)
    # the footsteps: out of the fort with the red flag, across the road, and to the door of this café
    n = 24
    for i in range(n):
        t = i/(n-1); q = t*t*.35+t*.65; x = 966-250*q+44*math.sin(t*3.6); y = 580+(812-580)*q; k = .32+.95*q; s = 1 if i % 2 else -1; X = x+s*11*k
        d = curve([(X-7*k, y-9*k), (X+3*k, y-13*k), (X+9*k, y-3*k), (X+7*k, y+10*k), (X-3*k, y+12*k), (X-9*k, y+3*k)]); a.add(fill(d, '#6f8398')); line(a, [(X-8*k, y+13*k), (X+1*k, y+15*k), (X+10*k, y+11*k)], 4*k, '#fdfcf8', taper=(.3, .3))

def lamp(a):
    x, y = 648, 726; a.shade(E(x+30, y+3, 70, 9), '#8193a5', (0, y-6), (0, y+13), .8); ob(a, poly([(x-9, y), (x+10, y), (x+6, y-40), (x+4, 300), (x-3, 300), (x-5, y-40)]), '#4a4753', '#24212b', (x-9, 0), (x+7, 0)); ob(a, curve([(x-15, y+2), (x-10, y-26), (x+11, y-26), (x+16, y+2)]), '#4a4753', '#24212b', (x-16, 0), (x+10, 0)); line(a, [(x, 304), (x+6, 268), (x+44, 258), (x+66, 274)], 8, '#3b3844', taper=(1, .8)); g = curve([(x+46, 286), (x+52, 272), (x+80, 272), (x+88, 286), (x+78, 312), (x+56, 312)]); ob(a, g, '#efe4cb', '#a99c92', (x+46, 0), (x+80, 0)); line(a, [(x+40, 284), (x+67, 268), (x+94, 284)], 11, '#3b3844', taper=(.5, .5)); roof_snow(a, [(x+42, 276), (x+67, 262), (x+92, 276)], 12); line(a, [(x-18, y+4), (x, y-6), (x+20, y+4)], 14, SNOW)

def car(a):
    """The car of the first window, asleep under the snow"""
    P = place(1286, 716, 1.24, 0); L = lambda l: [P(*p) for p in l]
    a.shade(E(*P(4, 6), 236, 17), '#6d8094', P(0, -10), P(0, 20), .95)
    b = curve(L([(-172, -14), (-178, -44), (-164, -60), (-104, -68), (-70, -104), (-10, -112), (56, -108), (92, -72), (150, -64), (176, -52), (180, -20), (166, -10), (0, -6)])); ob(a, b, '#5f7885', '#2d3c4a', P(0, -4), P(0, -86))
    w = curve(L([(-88, -70), (-62, -98), (-10, -103), (50, -100), (76, -72), (0, -68)])); a.add(fill(w, '#2f3a49')); a.shade(w, '#9fb1bd', P(-70, -100), P(20, -66), .8); line(a, L([(-6, -104), (-4, -86), (-6, -68)]), 7, '#5f7885', taper=(1, 1)); line(a, L([(-170, -40), (0, -36), (174, -42)]), 4, '#b9c5cb'); line(a, L([(-6, -66), (-8, -40), (-4, -14)]), 2.4, '#2d3c4a'); line(a, L([(-56, -52), (-46, -53), (-34, -52)]), 5, '#cfd8dc')
    for u in (-112, 116): ob(a, E(*P(u, -12), 31), '#26222d', '#100d15', P(u, 10), P(u, -20)); ob(a, E(*P(u, -12), 14), '#a7b1b8', '#5a6570', P(u-10, 0), P(u+8, -16)); line(a, L([(u-30, -20), (u-18, -40), (u, -45), (u+18, -40), (u+30, -20)]), 7, '#2d3c4a')
    ob(a, curve(L([(-176, -34), (-168, -40), (-162, -34), (-166, -26), (-174, -27)])), '#f0dcae', '#a88a68', P(-178, 0), P(-164, 0)); ob(a, B(*P(171, -40), 11, 15), '#8d3f3a', '#4d2429', P(182, 0), P(170, 0))
    d = curve(L([(-78, -104), (-60, -119), (-10, -127), (46, -122), (68, -106), (30, -109), (-20, -111)])); ob(a, d, SNOW, SNOWD, P(0, -102), P(0, -122)); d = curve(L([(-172, -58), (-150, -72), (-112, -77), (-96, -70), (-130, -64)])); ob(a, d, SNOW, SNOWD, P(0, -58), P(0, -74)); d = curve(L([(94, -72), (120, -79), (160, -72), (176, -56), (130, -64)])); ob(a, d, SNOW, SNOWD, P(0, -58), P(0, -76)); line(a, L([(-206, 14), (-130, 8), (-60, 15), (40, 8), (120, 14), (206, 12)]), 38, SNOW)

def dusk_layer(a):
    """What the evening lights in that street, to lay over it: some windows and the lamp"""
    def lit(x, y, w, h, o=1): a.glow((x+w/2, y+h/2), max(w, h)*1.5, '#f2b56c', .5*o); a.add(fill(B(x, y, w, h), '#f3c47c', f'opacity="{o}"')); a.shade(B(x, y, w, h), '#c06f40', (0, y+h), (0, y+h*.2), .8*o)
    lit(88, 256, 58, 62); lit(176, 372, 54, 84); lit(414, 252, 54, 82); lit(317, 454, 162, 70, .85); lit(1440, 350, 50, 76); lit(1476, 240, 46, 56, .7)
    for x, y, w, h in ((88, 256, 58, 62), (176, 372, 54, 84), (414, 252, 54, 82), (1440, 350, 50, 76), (1476, 240, 46, 56)): line(a, [(x+w/2, y), (x+w/2, y+h/2), (x+w/2, y+h)], 3, '#5b3d38'); line(a, [(x, y+h/2), (x+w/2, y+h/2), (x+w, y+h/2)], 3, '#5b3d38')
    a.glow((715, 294), 150, '#ffdf9f', .95); a.shade(poly([(688, 306), (742, 306), (950, 760), (520, 760)]), '#ffe0a6', (0, 300), (0, 760), .55, .02); a.glow((735, 742), 260, '#ffdf9f', .75, 42); a.add(fill(E(715, 294, 19, 17), '#fff6dc'))

def clouds_layer(a):
    """The weather that comes in while she sits there"""
    for y, c, d, n, w in ((250, '#8c9bab', '#c9cdd0', 7, 210), (150, '#728396', '#b3bbc3', 7, 240), (40, '#5b6c7f', '#96a3b0', 6, 290)):
        a.add(fill(poly([(-9, -9), (W+9, -9), (W+9, y-10), (-9, y-10)]), c))
        for k in range(n):
            x = -80+(W+160)*(k+.5+R(-.22, .22))/n; q = w*R(.8, 1.25); h = q*R(.34, .5)
            for u, v, z in ((-.62, -.1, .5), (.6, -.06, .52), (-.2, .1, .66), (.26, .14, .6)):
                b = E(x+u*q, y+v*h+R(-8, 8), z*q, z*h*1.25, 9); a.add(fill(b, c)); a.shade(b, d, (0, y+v*h+z*h*1.3), (0, y+v*h-z*h*.1), .8); a.shade(b, '#4c5d70', (x+u*q, y+v*h-z*h*1.4), (x+u*q, y+v*h+z*h*.2), .5)
    a.shade(poly([(-9, -9), (W+9, -9), (W+9, 120), (-9, 120)]), '#46576a', (0, -9), (0, 120), .9)

GLASS = (128, 62, 1344, 700)   # the hole of the café window
BAR = 404                      # where the misted pane ends

def cafe_layer(a):
    x, y, w, h = GLASS; hole = B(x, y, BAR-x, h)+B(BAR+24, y, x+w-BAR-24, h)
    wall = '#5b3f41'; a.add(f'<path d="{ALLP+hole}" fill="{wall}" fill-rule="evenodd"/>'); a.k += 1
    for d, p, q in ((poly([(-9, -9), (112, -9), (112, 1009), (-9, 1009)]), (-9, 0), (112, 0)), (poly([(1488, -9), (1609, -9), (1609, 1009), (1488, 1009)]), (1609, 0), (1488, 0)), (poly([(-9, -9), (1609, -9), (1609, 50), (-9, 50)]), (0, -9), (0, 60))): a.shade(d, '#2b1f2b', p, q, .95)
    for i in range(6):
        for X in (10+i*18, 1498+i*18): line(a, Q(X, -9, X, 790, 5, 1), 1.8, '#74525060'[:7], 'opacity=".5"')
    # the wood around the glass
    def wood(d, p, q): ob(a, d, '#a07455', '#573a3a', p, q)
    wood(B(104, 38, 1392, 26), (0, 38), (0, 66)); wood(B(104, 38, 26, 744), (104, 0), (130, 0)); wood(B(1470, 38, 26, 744), (1496, 0), (1470, 0)); wood(B(BAR, 62, 24, 702), (BAR+24, 0), (BAR, 0))
    line(a, Q(128, 64, 1472, 64, 6, .8), 4, '#d8ab7e'); line(a, Q(BAR+2, 64, BAR+2, 760, 5, .8), 3.4, '#d8ab7e'); line(a, Q(1471, 64, 1471, 760, 5, .8), 3.4, '#d8ab7e'); line(a, Q(129, 64, 129, 760, 5, .8), 3.4, '#d8ab7e')
    # the name, painted for the people outside: from here it reads the wrong way round
    a.add('<g transform="translate(956 0) scale(-1 1)">')
    t = 'font-weight="bold" letter-spacing="26"'; text(a, 4, 186, 'CAFE', 104, '#4d2f33', t+' opacity=".5"'); text(a, 0, 182, 'CAFE', 104, '#d3a558', t); line(a, [(-190, 208), (-60, 203), (60, 205), (184, 208)], 6, '#d3a558', taper=(0, 0)); a.add('</g>')
    # curtains tied to the sides, and a lamp that is not lit
    for s in (1, -1):
        X = lambda u: u if s == 1 else W-u
        d = curve([(X(96), 30), (X(222), 34), (X(214), 150), (X(178), 300), (X(140), 402), (X(112), 420), (X(90), 410), (X(88), 200)]); ob(a, d, '#8c3f3f', '#4a2230', (X(84), 0), (X(214), 0))
        for u, v in ((116, 104), (146, 112), (176, 122), (204, 132)): line(a, [(X(u), 34), (X(u-2), 160), (X((u+v)/2-6), 300), (X(v-8), 408)], 5, '#6a2c37' if u % 4 else '#a85a52')
        line(a, [(X(92), 414), (X(120), 424), (X(148), 402)], 13, '#d3a558', taper=(.8, .8)); d = curve([(X(92), 420), (X(140), 414), (X(162), 520), (X(168), 640), (X(130), 650), (X(94), 644)]); ob(a, d, '#8c3f3f', '#4a2230', (X(84), 0), (X(166), 0))
        for u in (108, 126, 144): line(a, [(X(u), 424), (X(u+4), 520), (X(u+7), 642)], 4, '#6a2c37')
    ob(a, B(70, 18, 1460, 13), '#d3a558', '#7a5530', (0, 32), (0, 18)); [ob(a, E(X, 24, 16), '#d3a558', '#7a5530', (X-10, 40), (X+8, 14)) for X in (66, 1534)]
    # the sill and the table
    sl = poly([(84, 756), (1516, 756), (1536, 792), (64, 792)]); ob(a, sl, '#b98862', '#6a4540', (0, 794), (0, 758), '#f0dcc0', (0, 752), (0, 776)); a.shade(poly([(64, 792), (1536, 792), (1540, 826), (60, 826)]), '#2b1f2b', (0, 790), (0, 826), .9)
    tb = curve([(110, 1009), (150, 906), (330, 862), (800, 846), (1270, 862), (1450, 906), (1490, 1009)]); a.shade(E(800, 868, 700, 34), '#2b1f2b', (0, 840), (0, 890), .9); a.add(fill(tb+'', '#8f5f48')); a.shade(tb, '#4b2d30', (0, 1009), (0, 880), .9); a.shade(curve([(470, 1009), (560, 870), (800, 850), (1060, 866), (1150, 1009)]), '#e9d9c8', (0, 846), (0, 1000), .5)
    for p in ([(180, 940), (460, 908), (800, 900), (1140, 908), (1420, 940)], [(150, 985), (460, 948), (800, 940), (1140, 948), (1450, 985)]): line(a, p, 2.6, '#6f4639')
    a.add(f'<path d="{curve([(150, 907), (330, 863), (800, 847), (1270, 863), (1450, 907)], False)}" fill="none" stroke="#d9a67c" stroke-width="5"/>'); on_the_table(a)

def on_the_table(a):
    # the cup: still hot
    x, y = 1052, 930; a.shade(E(x-30, y+22, 150, 20), '#2b1a20', (0, y+4), (0, y+42), .9); ob(a, E(x, y+12, 122, 27, 20), '#f0ebe0', '#a1938f', (x-120, 0), (x+90, 0)); a.add(fill(E(x, y+7, 84, 15, 20), '#cfc4ba')); c = curve([(x-72, y-76), (x-66, y-34), (x-42, y+4), (x, y+12), (x+42, y+4), (x+66, y-34), (x+72, y-76)]); a.add(f'<path d="{curve([(x+66, y-60), (x+106, y-64), (x+112, y-34), (x+76, y-14), (x+54, y-14)], False)}" fill="none" stroke="#d9d0c5" stroke-width="13"/>'); ob(a, c, '#f7f3ea', '#a1938f', (x-74, 0), (x+30, 0)); ob(a, E(x, y-76, 73, 17, 20), '#fffdf6', '#c4b8ae', (x+70, 0), (x-40, 0)); a.add(fill(E(x, y-73, 62, 12, 20), '#4a2b22')); a.shade(E(x, y-73, 62, 12, 20), '#a8714a', (x+60, 0), (x-10, 0), .9); line(a, [(x-60, y-30), (x, y-20), (x+60, y-30)], 5, '#8b4a45', 'opacity=".85"'); line(a, [(x-130, y+22), (x-40, y+30), (x+40, y+30)], 5, '#d5d0cf', taper=(.6, 1)); a.add(fill(E(x+52, y+28, 17, 7), '#d5d0cf'))
    # her beret and her gloves, thrown down, and a saucer with a cigarette
    P = place(420, 938, 1.5, -5); beret(a, P, 1.5); L = lambda l: [P(*p) for p in l]; line(a, L([(-36, 6), (0, 12), (36, 6)]), 7, '#17111c')
    for ox, r in ((560, 12), (604, -9)):
        P = place(ox, 948, .82, r+68); glv = curve([P(*p) for p in [(-26, 40), (-32, -6), (-24, -20), (24, -20), (32, -4), (30, 40), (0, 46)]]); ob(a, glv, '#2f2935', '#120f18', P(-30, 40), P(26, -10), '#81758a', P(30, -40), P(4, 0))
        for u, l in ((-21, 40), (-7, 52), (8, 50), (22, 38)): line(a, [P(u, -12), P(u*1.12, -12-l*.6), P(u*1.2, -12-l)], 12, '#2f2935', taper=(1, .8)); line(a, [P(u+3, -14), P(u*1.12+3, -12-l*.6), P(u*1.2+2, -8-l)], 2, '#81758a')
        line(a, [P(-28, 14), P(-46, 0), P(-52, -22)], 13, '#28222e', taper=(1, .8))
    x, y = 760, 908; ob(a, E(x, y, 54, 14, 16), '#7f9aa0', '#40565f', (0, y+16), (0, y-10)); a.add(fill(E(x, y-2, 38, 8, 16), '#40565f')); line(a, [(x-6, y-3), (x+30, y-9), (x+62, y-15)], 8, '#f6f0e4', taper=(1, 1)); line(a, [(x-10, y-2), (x-5, y-3), (x, y-4)], 8, '#a7a09c', taper=(1, 1)); a.add(fill(E(x-8, y-3, 4, 4), '#e2683f'))
    # a sugar pot and the salt, by the sill
    ob(a, curve([(1262, 846), (1258, 880), (1270, 902), (1310, 906), (1348, 902), (1360, 880), (1356, 846)]), '#c9d3d3', '#7e8f98', (1256, 0), (1340, 0)); ob(a, curve([(1256, 848), (1268, 826), (1309, 816), (1350, 826), (1362, 848), (1309, 856)]), '#c3c0c0', '#6f6d78', (1256, 0), (1346, 0)); line(a, [(1309, 818), (1312, 806), (1318, 800)], 9, '#9a98a0', taper=(1, .7)); line(a, [(1280, 862), (1278, 880), (1284, 894)], 5, '#f7f9f7')

def reflection(a, x, y, k, who):
    """Somebody sitting on this side, as the glass shows them. Neither of them has a face: she looks down, and he looks the other way. (x, y) is the middle of the neck"""
    P = place(x, y, k, 0); L = lambda l: [P(*p) for p in l]
    if who == 'her':
        ob(a, curve(L([(-196, 420), (-182, 210), (-150, 126), (-66, 84), (62, 78), (142, 112), (184, 200), (200, 420)])), '#6f6878', '#2f2a37', P(-196, 0), P(130, 0), '#ded5d6', P(210, 60), P(120, 130)); [line(a, L(p), 5*k, '#3a3442', taper=(0, .4)) for p in ([(-128, 150), (-120, 260), (-134, 400)], [(120, 150), (128, 270), (118, 400)])]
        ob(a, curve(L([(-34, 96), (-26, 20), (40, 16), (48, 92), (8, 120)])), '#b99f92', '#6a5257', P(-40, 0), P(46, 0))
        f = curve(L([(-52, -92), (-60, -30), (-46, 22), (-16, 52), (14, 46), (44, 10), (58, -50), (44, -110)])); ob(a, f, '#d7bcaa', '#7d6266', P(60, 0), P(-50, 0)); a.shade(f, '#54424f', P(0, -110), P(0, 26), .95)
        # the hair falls over the side that she would rather not show
        ob(a, curve(L([(-66, -40), (-78, -104), (-48, -158), (10, -174), (62, -150), (88, -92), (86, -10), (100, 90), (112, 190), (96, 280), (62, 300), (44, 210), (40, 110), (28, 40), (10, -20), (-22, -84), (-48, -96)])), '#dfbc7e', '#8a6446', P(120, 0), P(10, 0), '#f6e4b8', P(-40, -170), P(20, -60))
        ob(a, curve(L([(-44, -112), (-74, -70), (-80, 20), (-98, 120), (-106, 210), (-84, 278), (-62, 236), (-58, 130), (-52, 40), (-54, -30)])), '#d5b073', '#8a6446', P(-110, 0), P(-50, 0))
        for i in range(9): t = i/8; line(a, L([(-34+t*60, -152+22*abs(t-.4)), (6+t*70, -80), (26+t*66, 60), (46+t*56, 180), (56+t*44, 278-t*20)]), (3+2*(i % 3))*k, ('#a57a4e', '#f4dfae', '#8f6843')[i % 3])
        for i in range(4): line(a, L([(-54-i*4, -92), (-66-i*5, 20), (-76-i*7, 130), (-84-i*4, 240)]), 3.6*k, ('#a57a4e', '#f4dfae')[i % 2])
        # her chin on her hand
        ob(a, curve(L([(-168, 420), (-112, 300), (-62, 204), (-34, 142), (0, 156), (-18, 230), (-52, 330), (-86, 420)])), '#6f6878', '#2f2a37', P(-150, 0), P(-20, 0)); ob(a, curve(L([(-40, 150), (-48, 104), (-40, 62), (-20, 44), (12, 46), (30, 62), (22, 84), (4, 96), (0, 156)])), '#d7bcaa', '#80666a', P(-50, 0), P(24, 0)); [line(a, L([(-34+i*4, 66+i*14), (-6, 62+i*13), (22-i*3, 68+i*12)]), 3*k, '#8d7072') for i in range(3)]
    else:
        ob(a, curve(L([(-236, 430), (-222, 190), (-176, 112), (-70, 76), (64, 72), (166, 104), (214, 184), (230, 430)])), '#5c6675', '#2b303c', P(-236, 0), P(140, 0), '#cfd5d9', P(240, 40), P(140, 120)); [line(a, L(p), 6*k, '#30353f', taper=(0, .4)) for p in ([(-150, 150), (-142, 280), (-158, 420)], [(146, 150), (156, 280), (146, 420)], [(10, 110), (4, 250), (12, 420)])]
        ob(a, curve(L([(-52, 96), (-48, 10), (46, 6), (54, 92), (0, 116)])), '#b2978b', '#604b52', P(-52, 0), P(50, 0))
        # he is looking out of the other side: his ear, a little of his cheek, and nothing else
        ob(a, curve(L([(-30, -110), (30, -120), (84, -86), (96, -44), (110, -22), (94, -8), (92, 20), (70, 44), (26, 52), (-20, 34)])), '#cbae9d', '#735b61', P(-20, 0), P(90, 0)); a.shade(curve(L([(20, -120), (84, -86), (112, -22), (92, 20), (60, 46), (30, 0)])), '#4d3d47', P(120, 0), P(20, 0), .9)
        ob(a, curve(L([(-84, 0), (-98, -70), (-84, -138), (-34, -180), (34, -184), (84, -152), (98, -104), (66, -92), (52, -56), (34, -44), (30, 2), (6, 40), (-34, 52), (-68, 36)])), '#5f4739', '#2b1f22', P(-100, 0), P(40, 0), '#a5846a', P(40, -190), P(0, -110))
        for i in range(9): t = i/8; line(a, L([(30-t*70, -172+t*26), (-10-t*66, -110+t*34), (-22-t*46, -30+t*34)]), 5*k, ('#7d604c', '#3d2c2a')[i % 2])
        ob(a, curve(L([(30, -44), (46, -56), (58, -42), (52, -14), (38, 0), (30, -14)])), '#c5a493', '#735b61', P(26, 0), P(60, 0)); line(a, L([(38, -42), (48, -34), (42, -14)]), 4*k, '#735b61')
        for q in ([(-60, 74), (-104, 106), (-60, 176), (-8, 120)], [(60, 70), (104, 100), (66, 172), (10, 118)]): ob(a, curve(L(q)), '#76808d', '#363c49', P(0, 180), P(0, 70))

def her_layer(a): reflection(a, 676, 420, .98, 'her')
def him_layer(a): reflection(a, 1060, 396, 1.0, 'him')

def walkers_layer(a):
    """Four people going by, close to the glass, wrapped up to the eyes. Their dark coats are where her reflection can be seen"""
    C = '#38323f'
    def coat(x, k, pts, c, d, lt='#7f7888'): P = place(x, 990, k, 0); ob(a, curve([P(*p) for p in pts]), c, d, P(-130, 0), P(60, 0), lt, P(150, -300), P(86, -300)); return P
    def sleeves(P, c, d, w, top, low, glove='#1c1824', only=(-1, 1)):
        for s_ in only:
            b = limb([P(s_*(w-26), top), P(s_*(w+12), (top+low)/2), P(s_*(w-6), low)], [62, 54, 40]); ob(a, b, c, d, P(s_*(w+44) if s_ < 0 else w-40, 0), P(s_*(w-30) if s_ < 0 else w+40, 0)); line(a, [P(s_*(w-46), top+66), P(s_*(w-24), (top+low)/2), P(s_*(w-34), low-10)], 5, d)
            for v in (.34, .5, .66): line(a, [P(s_*(w-26), top+(low-top)*v), P(s_*(w+2), top+(low-top)*v+10), P(s_*(w+26), top+(low-top)*v+2)], 4, d)
            ob(a, curve([P(s_*(w-26), low-6), P(s_*(w+14), low-8), P(s_*(w+16), low+34), P(s_*(w-2), low+52), P(s_*(w-22), low+36)]), glove, '#0f0c14', P(0, low+50), P(0, low))
    def folds(P, d, lt, v0, v1, n=6, w=92):
        for i in range(n): u = -w+2*w*i/(n-1); line(a, [P(u*.72, v0+R(0, 50)), P(u*.9+R(-6, 6), (v0+v1)/2), P(u*1.12, v1)], R(5, 10), d if i % 3 else lt, 'opacity=".75"', (0, .6))
    # a tall man with his collar up
    P = coat(180, 1, [(-128, 6), (-122, -260), (-134, -470), (-104, -560), (-40, -596), (40, -598), (102, -566), (126, -470), (118, -260), (130, 6)], '#38323f', '#17131f'); L = lambda l: [P(*p) for p in l]
    folds(P, '#1c1824', '#5d5566', -400, 0); sleeves(P, '#3d3645', '#17131f', 122, -540, -190)
    ob(a, curve(L([(-52, -690), (-58, -630), (-40, -590), (44, -590), (60, -640), (52, -700)])), '#b58f7a', '#6a4c4a', P(-60, 0), P(40, 0)); ob(a, curve(L([(-84, -574), (-78, -650), (-30, -634), (30, -634), (80, -654), (88, -574), (0, -548)])), '#443d4b', '#1c1824', P(-86, 0), P(60, 0)); ob(a, curve(L([(-62, -690), (-58, -758), (-10, -776), (50, -764), (62, -696)])), '#57505a', '#28232e', P(-66, 0), P(50, 0)); ob(a, curve(L([(-104, -684), (-50, -702), (0, -706), (56, -704), (112, -690), (60, -676), (0, -672), (-56, -672)])), '#57505a', '#28232e', P(0, -668), P(0, -706)); line(a, L([(-62, -702), (0, -712), (62, -704)]), 12, '#28232e', taper=(1, 1)); line(a, L([(-96, -692), (0, -782), (60, -770)]), 9, SNOW, 'opacity=".9"', (0, 0)); line(a, L([(4, -548), (8, -300), (2, 0)]), 4, '#17131f'); line(a, L([(-96, -540), (-112, -380), (-92, -220)]), 7, '#1c1824'); [a.add(fill(E(*P(20, v), 7), '#8d8590')) for v in (-470, -380, -290)]
    # a woman under an umbrella
    P = coat(586, 1, [(-112, 6), (-96, -240), (-78, -420), (-90, -520), (-36, -566), (36, -566), (86, -520), (78, -420), (100, -240), (118, 6)], '#4a3440', '#1f1520', '#94798a'); L = lambda l: [P(*p) for p in l]
    folds(P, '#271a28', '#6d5162', -380, 0, 7, 84); line(a, L([(-84, -404), (0, -392), (84, -404)]), 22, '#2b1c2a', taper=(1, 1)); sleeves(P, '#50394a', '#1f1520', 92, -510, -230, only=(-1,))
    ob(a, curve(L([(-56, -640), (-52, -580), (-60, -540), (0, -520), (62, -544), (56, -600), (52, -660), (0, -688)])), '#6d4a3c', '#3a2426', P(-60, 0), P(50, 0)); ob(a, curve(L([(-64, -566), (-20, -600), (50, -596), (74, -556), (30, -524), (-40, -528)])), '#c9b9a0', '#7f6f6a', P(-66, 0), P(60, 0)); line(a, L([(66, -548), (104, -500), (96, -440), (66, -470)]), 34, '#4a3440', taper=(1, .8)); line(a, L([(74, -470), (62, -650), (44, -830)]), 8, '#2a232d', taper=(1, 1))
    u = curve(L([(-218, -640), (-190, -720), (-116, -798), (0, -832), (54, -834), (150, -800), (226, -724), (256, -640), (214, -656), (170, -634), (112, -656), (50, -636), (-20, -656), (-84, -636), (-150, -658)])); ob(a, u, '#5d4a5a', '#251b28', P(-220, -640), P(120, -800)); [line(a, L([(46, -832), (m, (-832+-640)/2-24), (e, -640)]), 4, '#251b28') for m, e in ((-120, -216), (-40, -84), (40, 50), (112, 170), (180, 254))]; line(a, L([(-196, -716), (-112, -800), (0, -838), (90, -832)]), 15, SNOW, 'opacity=".95"', (0, 0)); line(a, L([(44, -834), (43, -850), (42, -864)]), 7, '#2a232d')
    # a mother and a boy
    P = coat(990, 1, [(-118, 6), (-104, -230), (-88, -430), (-94, -520), (-40, -560), (36, -560), (92, -520), (86, -420), (106, -230), (122, 6)], '#33404c', '#151c26', '#73838f'); L = lambda l: [P(*p) for p in l]
    folds(P, '#1b242e', '#566674', -380, 0, 7, 88); line(a, L([(-92, -396), (0, -384), (92, -396)]), 18, '#1b242e', taper=(1, 1)); sleeves(P, '#384754', '#151c26', 98, -505, -220, only=(-1,))
    ob(a, curve(L([(-64, -556), (-74, -640), (-50, -706), (4, -724), (56, -702), (74, -636), (62, -556), (0, -536)])), '#7a3a3c', '#411d28', P(-76, 0), P(50, 0), '#c07a70', P(80, -700), P(34, -660)); line(a, L([(-52, -552), (0, -538), (58, -552)]), 26, '#8d4847', taper=(.8, .8)); line(a, L([(-30, -540), (-46, -480), (-40, -420)]), 24, '#8d4847', taper=(1, .7)); line(a, L([(88, -500), (128, -400), (142, -300)]), 42, '#33404c', taper=(1, .8))
    Z = place(1180, 990, .72, 0); L2 = lambda l: [Z(*p) for p in l]; ob(a, curve(L2([(-104, 6), (-96, -240), (-104, -390), (-40, -440), (40, -440), (100, -392), (98, -240), (110, 6)])), '#5a5148', '#2a2427', Z(-110, 0), Z(60, 0), '#a4988a', Z(120, 0), Z(70, 0)); ob(a, curve(L2([(-60, -430), (-70, -500), (-50, -560), (0, -580), (52, -560), (70, -500), (60, -430), (0, -410)])), '#3f5663', '#1f2e39', Z(-70, 0), Z(50, 0)); ob(a, E(*Z(0, -590), 20), '#e6dfd1', '#a1938f', Z(-24, 0), Z(16, 0)); line(a, L2([(-58, -470), (0, -456), (62, -470)]), 17, '#e6dfd1', taper=(.8, .8)); line(a, L2([(-90, -370), (-108, -330), (-84, -300)]), 34, '#5a5148', taper=(1, .8))
    # somebody with a guitar on the back
    P = coat(1440, 1, [(-120, 6), (-108, -250), (-106, -440), (-86, -524), (-34, -560), (36, -560), (90, -524), (104, -440), (104, -250), (120, 6)], '#3a3a36', '#171815', '#84837a'); L = lambda l: [P(*p) for p in l]
    folds(P, '#1d1e1a', '#5f5f57', -400, 0, 5); sleeves(P, '#41413c', '#171815', 108, -505, -210)
    ob(a, curve(L([(-58, -552), (-66, -626), (-48, -694), (0, -712), (50, -694), (66, -626), (58, -552), (0, -534)])), '#a5794e', '#5a3a2c', P(-66, 0), P(50, 0)); ob(a, curve(L([(-66, -640), (-60, -706), (0, -736), (62, -706), (68, -640), (0, -662)])), '#6b7168', '#33382f', P(-66, 0), P(50, 0)); ob(a, curve(L([(-50, 0), (-92, -60), (-86, -150), (-54, -196), (-66, -260), (-52, -320), (-18, -346), (-4, -470), (4, -610), (16, -660), (44, -660), (52, -606), (40, -470), (44, -344), (80, -312), (92, -250), (74, -190), (106, -140), (104, -50), (60, 0)])), '#4d3330', '#20141a', P(-96, 0), P(70, 0), '#a7806c', P(120, -100), P(66, -100)); line(a, L([(-84, -510), (-20, -440), (40, -380)]), 15, '#241a1c', taper=(1, 1)); line(a, L([(-60, -140), (10, -128), (84, -144)]), 5, '#20141a')
    for x in (180, 586, 990, 1440):
        for _ in range(9): u = R(-90, 90); a.add(fill(E(x+u, 990-R(440, 590), R(3, 7), R(2, 5)), SNOW, 'opacity=".9"'))

# ─── 3. The snow that turns into lace, and the lace that dances ───

def lace_layer(a):
    """Three ribbons of lace and the bolt they come from, side by side"""
    for i, (x, w, n) in enumerate(((60, 230, 7), (400, 190, 9), (700, 260, 6))):
        L = []; Rr = []; s = H/n/3
        for k in range(n*3+1): y = k*s; L += [(x, y), (x-13, y+s/2)]; Rr += [(x+w, y), (x+w+13, y+s/2)]
        holes = ''; r = random.Random(i)
        for k in range(n*3):   # the scalloped edge, with an eye in each wave
            y = k*s+s/2
            for X in (x+3, x+w-3): holes += E(X, y, 7, 8, 8)
            for X in (x+24, x+w-24): holes += E(X, y-s/4, 3.6, 4.6, 6)+E(X, y+s/4, 3.6, 4.6, 6)
        g = H/n
        for k in range(n):
            y = k*g+g/2; c = x+w/2; q = min(w*.29, g*.36)
            for j in range(8): t = j*math.pi/4+(.39 if i == 1 else 0); u = q*.68; px, py = c+u*math.cos(t), y+u*math.sin(t); holes += curve([(c+q*.24*math.cos(t), y+q*.24*math.sin(t)), (px+q*.17*math.cos(t+1.57), py+q*.17*math.sin(t+1.57)), (c+q*math.cos(t), y+q*math.sin(t)), (px-q*.17*math.cos(t+1.57), py-q*.17*math.sin(t+1.57))])
            for j in range(16): t = j*math.pi/8; holes += E(c+q*1.2*math.cos(t), y+q*1.2*math.sin(t), 3.4, 3.4, 6)
            for sx in (-1, 1):
                for dy in range(-2, 3): holes += E(c+sx*w*.36, y+g*.5+dy*13, 4.6, 4.6, 6) if abs(dy) < 3 else ''
            holes += poly([(c, y+g*.5-13), (c+9, y+g*.5), (c, y+g*.5+13), (c-9, y+g*.5)])
        d = curve(L+Rr[::-1])+holes; a.add(f'<path d="{d}" fill="#f7f6f2" fill-rule="evenodd"/>'); a.k += 1
        for u, o in ((.18, .55), (.62, .45)):
            a.defs.append(f'<linearGradient id="f{i}{int(u*100)}" gradientUnits="userSpaceOnUse" x1="{x+w*u}" x2="{x+w*(u+.24)}" y1="0" y2="0"><stop stop-color="#8fa1b3" stop-opacity="0"/><stop offset=".5" stop-color="#8fa1b3" stop-opacity="{o}"/><stop offset="1" stop-color="#8fa1b3" stop-opacity="0"/></linearGradient>'); a.add(f'<path d="{d}" fill="url(#f{i}{int(u*100)})" fill-rule="evenodd" filter="url(#grain)"/>')
    # the bolt
    x, y, w = 1060, 300, 440; ob(a, curve([(x, y), (x+w/2, y-5), (x+w, y), (x+w+16, y+48), (x+w, y+98), (x+w/2, y+104), (x, y+98), (x-16, y+48)]), '#fbfaf6', '#8fa1b3', (0, y+108), (0, y+18)); [line(a, Q(x+6, y+v, x+w-6, y+v, 5, 1.6), 2.6, '#b7c3ce') for v in (24, 44, 66, 84)]
    for X in (x-10, x+w+10): ob(a, E(X, y+48, 19, 50), '#dfe3e4', '#8395a6', (X-14, y+90), (X+10, y+10)); a.add(fill(E(X, y+48, 8, 19), '#8b6a55'))
    for k in range(20): line(a, [(x+14+k*21.5, y+96), (x+20+k*21.5, y+110), (x+30+k*21.5, y+98)], 4.6, '#fbfaf6', taper=(1, 1))

FRAMES = 12
def dancer(a, ox, oy, th, k=1):
    """A girl of snow, waltzing. th is how far she has turned; there is nobody in her arms. (ox, oy) is the floor under her"""
    c, s = math.cos(th), math.sin(th)
    def J(x, y, z=0): X = x*c+z*s; return (ox+k*(X+.05*y*math.sin(th)), oy-k*(y+(x*s-z*c)*.1)), -x*s+z*c   # where it is on the sheet, and how near
    P = lambda x, y, z=0: J(x, y, z)[0]
    S, D, M = '#fbfaf7', '#8c9fb4', '#c6d0d9'
    arms = [((33, 316, 0), (92, 300, 26), (150, 338, 44)), ((-33, 316, 0), (-74, 292, 62), (-34, 318, 128))]
    def arm(j): p = [P(*q) for q in j]; d = limb(p, [25*k, 19*k, 12*k]); ob(a, d, S, D, (p[0][0], p[0][1]+24*k), (p[0][0], p[0][1]-14*k), None); a.add(fill(E(*p[2], 8.5*k, 7*k), S))
    for v, m in ((300, 1), (286, .8)):   # the scarf goes round behind her
        q = [(ox+k*(u*m+14*math.sin(th+u*.02)), oy-k*(v+34*math.cos(u*.021+th*2)*m-abs(u)*.12)) for u in (-150, -100, -50, 0, 50, 100, 150)]; line(a, q, 15*k*m, M, 'opacity=".8"', (0, .1)); line(a, [(x, y-3) for x, y in q], 5*k*m, S, '', (0, .1))
    far = [j for j in arms if J(*j[1])[1] < 0]; [arm(j) for j in far]
    # the skirt: the hem swings behind the turn
    sw = 20*math.sin(th*2+.6); rx, ry, hy = 176, 36, 28; hem = lambda t: (ox+k*(sw+rx*math.cos(t)*(1+.05*math.sin(3*(t-th)))), oy-k*(hy-ry*math.sin(t)+7*math.sin(5*(t-th))))
    wx, wy = P(0, 214); edge = [hem(math.pi*i/22) for i in range(23)]
    sk = curve([(wx+20*k, wy), (wx+46*k, wy+30*k), (wx+100*k, wy+96*k), edge[0]]+edge[1:-1]+[edge[-1], (wx-100*k, wy+96*k), (wx-46*k, wy+30*k), (wx-20*k, wy)]); ob(a, sk, S, D, (ox-k*190, 0), (ox+k*70, 0), D, (ox, oy+12*k), (ox, oy-80*k))
    for i in range(18):
        t = (i*2*math.pi/18-th) % (2*math.pi)
        if .1 < t < math.pi-.1: q = hem(t); mx = (wx+q[0])/2+(q[0]-wx)*.14; line(a, [(wx+(q[0]-wx)*.09, wy+4*k), (mx-(q[0]-wx)*.1, wy+(q[1]-wy)*.4), (q[0]-(q[0]-wx)*.03, q[1]-16*k)], (4+3*(i % 2))*k, '#93a6b9' if i % 2 else M, taper=(0, 1))
    for u, w in ((0, 6), (.1, 3), (.34, 3)):   # three rows of lace
        for i in range(34):
            t = (i*2*math.pi/34-th) % (2*math.pi)
            if t < math.pi: q = hem(t); X, Y = q[0]+(wx-q[0])*u*.86, q[1]+(wy-q[1])*u; a.add(fill(E(X, Y, (w+4.4)*k, (w+2.6)*k, 8), S)); a.add(fill(E(X, Y, 2.3*k, 2.3*k, 6), '#7f93a8'))
    b = curve([P(-24, 210), P(-32, 262), P(-40, 306), P(-30, 330), P(0, 322), P(30, 330), P(40, 306), P(32, 262), P(24, 210)]) if abs(c) > .45 else curve([(P(0, 0)[0]+k*u, P(0, v)[1]) for u, v in ((-19, 210), (-24, 262), (-27, 306), (-18, 330), (0, 324), (18, 330), (27, 306), (24, 262), (19, 210))])
    ob(a, b, S, D, (ox-k*44, 0), (ox+k*16, 0)); line(a, [(wx-21*k, wy-4*k), (wx, wy+2*k), (wx+21*k, wy-4*k)], 9*k, M, taper=(.8, .8))
    n0, n1 = P(0, 318), P(3, 346, 5); line(a, [n0, ((n0[0]+n1[0])/2, (n0[1]+n1[1])/2), n1], 20*k, S, taper=(1, 1)); hx, hy2 = P(4, 362, 7); bun, z = J(0, 378, -27)
    def knot(): ob(a, E(*bun, 14*k), '#e6ebee', D, (bun[0]-12*k, bun[1]+10*k), (bun[0]+8*k, bun[1]-8*k))
    if z < 0: knot()
    ob(a, E(hx, hy2, 20*k, 25*k), S, D, (hx-22*k, hy2+16*k), (hx+12*k, hy2-12*k)); cap = curve([(hx-21*k, hy2+2*k), (hx-20*k, hy2-20*k), (hx, hy2-29*k), (hx+20*k, hy2-20*k), (hx+21*k, hy2+2*k), (hx+(10*s)*k, hy2-(6 if z < 0 else -14)*k)]); ob(a, cap, '#e6ebee', D, (hx-24*k, 0), (hx+10*k, 0))
    if z >= 0: knot()
    [arm(j) for j in arms if j not in far]

def waltz_layer(a):
    for i in range(FRAMES): dancer(a, 135+(i % 6)*266, 478+(i//6)*500, i*2*math.pi/FRAMES, .7)

LAYERS = {  # name: (what draws it, how it is cut, how big it is saved). Without a cut, the whole sheet
    'road': (road_layer, None, 1), 'dash': (dash_layer, None, 1), 'wiper': (wiper_layer, 'fit', 1), 'sky': (sky_layer, None, .8), 'street': (street_layer, None, 1), 'dusk': (dusk_layer, None, .5), 'clouds': (clouds_layer, None, .6), 'cafe': (cafe_layer, None, 1),
    'her': (her_layer, 'fit', .8), 'him': (him_layer, 'fit', .8), 'walkers': (walkers_layer, None, .8), 'things': (things_layer, None, .8), 'lace': (lace_layer, None, .8), 'waltz': (waltz_layer, None, 1),
}

QUALITY = {'road': 60, 'sky': 60, 'street': 70, 'lace': 60, 'dusk': 55, 'waltz': 68, 'cafe': 72}

def paint(svg, scale):
    from PIL import Image
    chrome = os.environ.get('CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t = pathlib.Path(t); (t/'a.html').write_text(f'<style>body{{margin:0}}svg{{display:block;width:{W}px}}</style>{svg}', encoding='utf-8')
        subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000', f'--user-data-dir={t/"p"}', f'--window-size={W},{H}', f'--force-device-scale-factor={scale}', f'--screenshot={t/"a.png"}', (t/'a.html').as_uri()], check=True, capture_output=True, timeout=300)
        return Image.open(t/'a.png').convert('RGBA').copy()

def stills(out):
    """One small picture of each window, for the row of buttons and for browsers without WebGL"""
    from PIL import Image, ImageEnhance
    S = (1280, 800); boxes = json.loads((pathlib.Path(__file__).parents[2]/'components/encounter/hejira/layers.json').read_text()); k = S[0]/W
    def get(n): b = boxes[n]; im = Image.open(out/f'{n}.webp').convert('RGBA').resize((round(b[2]*k), round(b[3]*k)), Image.LANCZOS); full = Image.new('RGBA', S); full.paste(im, (round(b[0]*k), round(b[1]*k))); return full
    def tint(im, c): r, g, b, a = im.split(); return Image.merge('RGBA', [x.point(lambda v, m=m: int(v*m)) for x, m in zip((r, g, b), c)]+[a])
    def faint(im, o): im = im.copy(); im.putalpha(im.getchannel('A').point(lambda v: int(v*o))); return im
    grey, night = (.77, .83, .91), (.42, .5, .68); sheet = get('walkers'); girl = get('waltz').crop((round(2*k), 0, round(268*k), round(500*k)))
    def scene(light, *more): im = tint(get('sky'), light); [im.alpha_composite(l) for l in more]; im.alpha_composite(get('cafe')); return im
    crowd = Image.new('RGBA', S)
    for x0, x1, x in ((8, 348, 488), (851, 1276, 900)): p = tint(sheet.crop((round(x0*k), 0, round(x1*k), S[1])), grey); p = p.resize((round(p.width*1.15), round(p.height*1.15)), Image.LANCZOS); crowd.alpha_composite(p.crop((0, round(158*k), p.width, p.height)), (round(x*k), 0))
    girl = girl.resize((round(girl.width*1.62), round(girl.height*1.62)), Image.LANCZOS); dance = Image.new('RGBA', S); dance.alpha_composite(girl.crop((0, round(58*k), girl.width, girl.height)), (round((800-133*1.62)*k), 0)); road = get('road'); road.alpha_composite(get('dash')); town = get('street'); dim = tint(town, grey); cloud = tint(get('clouds'), grey)
    done = {'car': road, 'cafe': scene((1, 1, 1), town), 'sky': scene(grey, cloud, dim), 'two': scene(grey, cloud, dim, faint(get('him'), .75), faint(get('her'), .8)), 'everyone': scene(grey, cloud, dim, crowd, faint(get('her'), .5)), 'lace': scene(night, tint(get('clouds'), night), tint(town, night), get('dusk'), dance)}
    for n, im in done.items(): im.convert('RGB').save(out/f'still-{n}.webp', quality=72, method=4)

if __name__ == '__main__':
    from PIL import Image
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); draft = '--draft' in sys.argv; wanted = [n for n in LAYERS if n in sys.argv[2:]] or list(LAYERS); drawn = {}
    for n in wanted: a = Sheet(40+list(LAYERS).index(n)); LAYERS[n][0](a); drawn[n] = a.svg()
    places = pathlib.Path(__file__).parents[2]/'components/encounter/hejira/layers.json'; boxes = json.loads(places.read_text()) if places.exists() else {}
    def save(n):
        _, cut, size = LAYERS[n]; im = paint(drawn[n], 1 if draft else 1.5)
        if draft: return im.save(out/f'{n}.png')
        k = im.width/W; box = [0, 0, W, H]
        if cut: x0, y0, x1, y1 = im.getbbox(); box = [round(v/k, 1) for v in (x0, y0, x1-x0, y1-y0)]; im = im.crop((x0, y0, x1, y1))
        if size != 1: im = im.resize((round(im.width*size), round(im.height*size)), Image.LANCZOS)
        boxes[n] = box; (im.convert('RGB') if im.getextrema()[3][0] == 255 else im).save(out/f'{n}.webp', quality=QUALITY.get(n, 78), method=4); print(n, box, im.size, flush=True)
    with concurrent.futures.ThreadPoolExecutor(3) as pool: list(pool.map(save, wanted))
    if not draft: places.parent.mkdir(parents=True, exist_ok=True); places.write_text(json.dumps(boxes, indent=1)+'\n'); stills(out)
