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

def leather(a, d, y0, y1, base='#3d3743', dark='#15121b', light='#8b7f8d'):
    """Black padding, with the light of the snow on its upper side"""
    ob(a, d, base, dark, (0, y1), (0, y0+(y1-y0)*.15), light, (0, y0-4), (0, y0+(y1-y0)*.38))

def wood(a, d, x0, x1, y0, y1, n=30):
    """Polished walnut"""
    def grain():
        a.add(fill(B(x0, y0-20, x1-x0, y1-y0+40), '#8a5438')); a.shade(B(x0, y0-20, x1-x0, y1-y0+40), '#c58a58', (0, y0-4), (0, y0+(y1-y0)*.55), .8)
        for _ in range(n):
            x, y, l, s = R(x0-60, x1), R(y0, y1), R(70, 320), R(-9, 9); line(a, [(x+l*i/6, y+s*math.sin(i*1.1)+R(-1.5, 1.5)) for i in range(7)], R(2, 5.5), random.choice(['#5c3427', '#5c3427', '#6b3d2b', '#b87c4e']), 'opacity=".7"', (0, 0))
        for _ in range(int((x1-x0)/190)):   # the eyes of the wood
            x, y = R(x0, x1), R(y0+14, y1-14)
            for k in (15, 9, 4): a.add(f'<path d="{E(x, y, k*1.7, k*.8)}" fill="none" stroke="#54301f" stroke-width="2.4" opacity=".65"/>')
        a.shade(B(x0, y0-20, x1-x0, y1-y0+40), '#2c1718', (0, y1+6), (0, y0+(y1-y0)*.35), .95)
    a.k += 1; a.inside(f'wood{a.k}', d, grain)

def chrome(a, p, w, taper=(1, 1)):
    line(a, p, w, '#5b5763', taper=taper); line(a, [(x, y-w*.16) for x, y in p], w*.62, '#c9ccd0', taper=taper); line(a, [(x, y-w*.28) for x, y in p], w*.24, '#fbf9f4', taper=taper)

def ring(a, d, w, c, extra=''): a.add(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" {extra}/>')

def star(a, x, y, r, c='#e9e8e4', d='#6a6672', w=None):
    """The star on its ring"""
    w = w or r*.16; ring(a, E(x+r*.05, y+r*.06, r), w*1.7, d); ring(a, E(x, y, r), w, c)
    for i in range(3):
        t = -math.pi/2+i*2*math.pi/3; X, Y = x+r*math.cos(t), y+r*math.sin(t); nx, ny = -math.sin(t)*r*.17, math.cos(t)*r*.17
        a.add(fill(poly([(X, Y), (x+nx, y+ny), (x, y)]), c)); a.add(fill(poly([(X, Y), (x-nx, y-ny), (x, y)]), d))

def dial(a, x, y, r, ticks, hands, a0=.78, a1=2.22, small=()):
    """A clock of the dashboard, in its ring of chrome"""
    a.add(fill(E(x, y+3, r+11, n=20), '#0e0c13')); ring(a, E(x, y, r+5, n=20), 8, '#6d6975'); ring(a, E(x-1, y-1, r+5, n=20), 3.4, '#e4e3e0'); a.add(fill(E(x, y, r+1, n=20), '#17141d')); a.glow((x, y+r*.2), r, '#e9b06a', .3)
    for i in range(ticks):
        t = math.pi*(a0+(a1-a0)*i/(ticks-1)); big = i % 2 == 0; q = r*(.74 if big else .83); line(a, [(x+k*math.cos(t), y+k*math.sin(t)) for k in (q, (q+r*.93)/2, r*.93)], 3.4 if big else 2, '#f4e6c9')
    for X, Y, w in small: line(a, [(x+X-w, y+Y), (x+X, y+Y-.5), (x+X+w, y+Y)], 3, '#cdbb9b')
    for t, l, c in hands: t *= math.pi; line(a, [(x-r*.14*math.cos(t), y-r*.14*math.sin(t)), (x+l*r*.5*math.cos(t), y+l*r*.5*math.sin(t)), (x+l*r*math.cos(t), y+l*r*math.sin(t))], r*.075, c, taper=(1, .3))
    a.add(fill(E(x, y, r*.11), '#3a3541')); line(a, [(x-r*.66, y-r*.5), (x-r*.3, y-r*.8), (x+r*.2, y-r*.86)], r*.07, '#ffffff', 'opacity=".28"')

def knob(a, x, y, r):
    a.add(fill(E(x+1, y+4, r+3), '#0e0c13')); ob(a, E(x, y, r), '#c3c5c9', '#4d4956', (x-r, y+r), (x+r*.5, y-r*.4)); ob(a, E(x, y, r*.66), '#2f2a36', '#121018', (x, y+r), (x, y-r*.5)); line(a, [(x, y-r*.55), (x+.5, y-r*.3), (x, y-r*.05)], 2.6, '#efe7d8')

def dash_layer(a):
    """The inside of her car, a Mercedes 280SE: black padding, walnut and chrome, and three clocks under a hood"""
    glass = curve([(128, 118), (460, 86), (800, 78), (1140, 86), (1472, 118), (1512, 300), (1560, 560), (1590, 700), (1200, 716), (800, 720), (400, 716), (10, 700), (40, 560), (88, 300)])
    a.add(f'<path d="{ALLP+glass}" fill="#39343f" fill-rule="evenodd"/>')
    # the ceiling, pale and padded, and the rim of the windscreen
    top = poly([(-9, -9), (1609, -9), (1609, 96), (1472, 112), (1140, 84), (800, 76), (460, 84), (128, 112), (-9, 96)]); a.add(fill(top, '#8b7d7c')); a.shade(top, '#2f2934', (0, -12), (0, 92), .95)
    for i in range(1, 12): line(a, Q(i*134, -9, 800+(i*134-800)*.93, 84, 3, 1), 2.4, '#5d515a')
    line(a, [(120, 116), (460, 88), (800, 80), (1140, 88), (1480, 116)], 12, '#211d27'); chrome(a, [(130, 109), (460, 81), (800, 73), (1140, 81), (1470, 109)], 5)
    for s in (1, -1):
        X = lambda x: x if s == 1 else W-x
        p = poly([(X(-9), 60), (X(134), 108), (X(92), 300), (X(42), 560), (X(8), 716), (X(-9), 716)]); a.add(fill(p, '#574b52')); a.shade(p, '#1f1a25', (X(-9), 0), (X(84), 0), .95)
        line(a, [(X(133), 116), (X(92), 300), (X(44), 558), (X(12), 704)], 10, '#211d27'); chrome(a, [(X(125), 118), (X(84), 300), (X(36), 558), (X(4), 704)], 5)
        # the visor, folded up
        v = curve([(X(196), 70), (X(330), 62), (X(560), 56), (X(606), 62), (X(610), 92), (X(590), 108), (X(420), 118), (X(230), 132), (X(198), 124), (X(190), 92)]); ob(a, v, '#c9bba9', '#6f5f62', (0, 134), (0, 74), '#ece2d2', (0, 54), (0, 92)); line(a, [(X(206), 118), (X(420), 106), (X(596), 96)], 2.4, '#8d7c78', 'opacity=".8"'); line(a, [(X(612), 72), (X(640), 66), (X(664), 70)], 7, '#b9b9bd')
    # the walnut that runs under the glass, and the padding on top of the dashboard
    st = curve([(-20, 700), (400, 714), (800, 719), (1200, 714), (1620, 700), (1620, 728), (1200, 740), (800, 744), (400, 740), (-20, 728)]); wood(a, st, -20, 1620, 700, 744, 26); chrome(a, [(-20, 703), (400, 716), (800, 721), (1200, 716), (1620, 703)], 4)
    pad = curve([(-20, 724), (400, 737), (800, 741), (1200, 737), (1620, 724), (1620, 806), (1200, 814), (800, 818), (400, 814), (-20, 806)]); leather(a, pad, 724, 818)
    line(a, [(-20, 796), (400, 805), (800, 809), (1200, 805), (1620, 796)], 2.4, '#6f6573', 'opacity=".8"')
    for x in (724, 1330):   # the slots that blow on the glass
        d = curve([(x, 751), (x+110, 752), (x+214, 750), (x+218, 757), (x+110, 761), (x-2, 758)]); a.add(fill(d, '#0e0c13')); line(a, [(x, 763), (x+110, 765), (x+216, 762)], 2.2, '#8b7f8d')
    for i in range(6): line(a, Q(736+i*3, 772+i*5, 940-i*2, 772+i*5, 3, .6), 2.6, '#121018'); line(a, Q(736+i*3, 774.6+i*5, 940-i*2, 774.6+i*5, 3, .6), 1.4, '#6f6573')
    # the face of the dashboard: walnut between two lines of chrome, and the padding for the knees
    fc = poly([(-9, 806), (400, 815), (800, 819), (1200, 815), (1609, 806), (1609, 906), (1200, 914), (800, 917), (400, 914), (-9, 906)]); wood(a, fc, -9, 1609, 806, 917, 62)
    low = poly([(-9, 904), (400, 913), (800, 917), (1200, 913), (1609, 904), (1609, 1009), (-9, 1009)]); leather(a, low, 904, 1009, '#37313d', '#131019', '#7d7280')
    chrome(a, [(-20, 808), (400, 816), (800, 820), (1200, 816), (1620, 808)], 6); chrome(a, [(-20, 905), (400, 914), (800, 917), (1200, 914), (1620, 905)], 7)
    line(a, [(-20, 966), (400, 974), (800, 978), (1200, 974), (1620, 966)], 2.6, '#6f6573', 'opacity=".7"')
    # a road map that will never be folded again
    P = place(1130, 760, 1, 0); L = lambda l: [P(*p) for p in l]
    d = poly(L([(-150, 10), (-96, -34), (-36, -8), (22, -42), (84, -14), (150, -40), (172, 6), (104, 36), (36, 14), (-26, 42), (-86, 20)])); a.shade(E(1140, 797, 186, 14), '#0c0a10', (0, 784), (0, 810), .9); ob(a, d, '#e9dfc8', '#a48f86', P(-160, 0), P(110, 0))
    for p, c in (([(-96, -34), (-36, -8), (-26, 42), (-86, 20)], '#cdbfae'), ([(22, -42), (84, -14), (104, 36), (36, 14)], '#cdbfae')): a.shade(poly(L(p)), '#9b8580', P(p[0][0], 0), P(p[2][0], 0), .55)
    for p in ([(-96, -34), (-86, 20)], [(-36, -8), (-26, 42)], [(22, -42), (36, 14)], [(84, -14), (104, 36)]): line(a, L(p), 3, '#a7948a')
    line(a, L([(-124, 6), (-90, -8), (-50, 12), (-4, 0), (40, -14), (90, 10), (144, -10)]), 5, '#a9433c'); line(a, L([(-110, -10), (-60, 20), (10, 10), (60, 4)]), 2.4, '#6f8ba0'); line(a, L([(30, -26), (60, -4), (120, -18), (156, -2)]), 2.4, '#6f8ba0'); line(a, L([(-70, -18), (-60, 2), (-66, 22)]), 2.4, '#b98a4e'); line(a, L([(56, -24), (74, -2), (80, 20)]), 2.4, '#b98a4e')
    for u, v in ((-90, -8), (-4, 0), (90, 10)): a.add(fill(E(*P(u, v), 4.5), '#5d2a2c'))
    # the levers of the heating, and the radio under them
    for y, x0, x1, x in ((832, 912, 1196, 980), (843, 912, 1196, 1122)): line(a, Q(x0, y, x1, y, 3, .5), 5, '#120f17'); line(a, Q(x0, y+3, x1, y+3, 3, .5), 1.8, '#d9b48c'); a.add(fill(B(x, y-6, 30, 12), '#d4d5d6'), fill(B(x, y+2, 30, 4), '#6d6975'))
    fr = curve([(890, 856), (1050, 853), (1216, 856), (1221, 877), (1216, 900), (1050, 903), (890, 900), (885, 877)]); ob(a, fr, '#c6c8cb', '#5b5763', (0, 905), (0, 856)); rd = curve([(896, 860), (1050, 857), (1210, 860), (1214, 877), (1210, 896), (1050, 899), (896, 896), (892, 877)]); a.add(fill(rd, '#191620'))
    face = poly([(948, 863), (1158, 863), (1158, 882), (948, 882)]); a.add(fill(face, '#f0b765')); a.shade(face, '#b06a3a', (0, 886), (0, 862), .9); a.glow((1053, 872), 190, '#f6c27a', .4, 60)
    for i in range(19): line(a, [(954+i*11, 864), (954+i*11, 868), (954+i*11, 870 if i % 3 else 875)], 2, '#5b3326')
    line(a, [(1086, 862), (1086.6, 872), (1086, 883)], 4, '#a9332e')
    for i in range(5): a.add(fill(B(950+i*43, 886, 36, 8), '#d4d5d6'), fill(B(950+i*43, 891, 36, 3), '#6d6975'))
    knob(a, 920, 877, 16); knob(a, 1187, 877, 16)
    # the glove box, with its lock
    for p in ([(1262, 826), (1400, 824), (1560, 820)], [(1262, 896), (1400, 895), (1560, 892)], [(1262, 826), (1260, 860), (1262, 896)]): line(a, p, 4, '#2c1718'); line(a, [(x+2.4, y+2.4) for x, y in p], 1.6, '#d09a68', 'opacity=".8"')
    knob(a, 1412, 842, 12); knob(a, 842, 868, 24); line(a, [(826, 838), (842, 832), (858, 838)], 2.4, '#efe7d8')
    # what there is to the left of the wheel
    ob(a, E(120, 858, 36), '#bfc1c6', '#4d4956', (90, 890), (140, 830)); a.add(fill(E(120, 858, 29), '#1a1721')); [line(a, Q(96, 842+i*8, 144, 842+i*8, 2, .4), 3.6, '#57515f') for i in range(5)]; knob(a, 212, 864, 20)
    # the hood over the clocks
    a.shade(E(500, 822, 300, 20), '#0c0a10', (0, 800), (0, 838), .8)
    hd = curve([(236, 826), (238, 774), (262, 712), (322, 672), (410, 654), (500, 650), (590, 654), (678, 672), (738, 712), (762, 774), (764, 826), (640, 836), (500, 838), (360, 836)]); leather(a, hd, 650, 838, '#443d4a', '#17131d', '#a096a2'); line(a, [(252, 764), (276, 714), (330, 682), (412, 666), (500, 662), (588, 666), (670, 682), (724, 714), (748, 764)], 2.6, '#736877', 'opacity=".8"')
    ins = curve([(262, 828), (266, 776), (290, 728), (346, 698), (420, 684), (500, 680), (580, 684), (654, 698), (710, 728), (734, 776), (738, 828), (620, 836), (500, 838), (380, 836)]); a.add(fill(ins, '#15121b')); a.shade(ins, '#4b4351', (0, 850), (0, 760), .8)
    dial(a, 372, 770, 60, 13, [(1.32, .74, '#e2683f')], small=[(0, 24, 15), (0, 33, 9)]); dial(a, 628, 770, 60, 15, [(1.18, .8, '#e2683f')], small=[(0, 26, 16)]); dial(a, 500, 734, 30, 12, [(1.62, .62, '#f4e6c9'), (.1, .5, '#f4e6c9')], 0, 1.84)
    for x, c in ((470, '#b8433a'), (500, '#6f9a78'), (530, '#d79a4a')): a.add(fill(E(x, 790, 6), c)); a.glow((x, 790), 13, c, .5)
    # the gear lever, on the column
    line(a, [(640, 884), (712, 824), (792, 742)], 15, '#1c1822', 'opacity=".5"'); chrome(a, [(630, 882), (704, 818), (784, 736)], 11); ob(a, curve([(770, 744), (772, 720), (792, 702), (808, 706), (808, 724), (792, 746), (778, 752)]), '#37313d', '#0e0c13', (770, 750), (804, 708), '#a096a2', (796, 698), (786, 722))
    # the mirror: the road behind, and the edge of a black beret
    chrome(a, [(800, 74), (801, 92), (800, 112)], 15); m = curve([(660, 122), (700, 108), (800, 104), (900, 108), (942, 122), (944, 160), (918, 188), (800, 193), (682, 188), (656, 160)]); ob(a, m, '#2a232d', '#120f18', (0, 192), (0, 106)); ring(a, curve([(667, 127), (702, 114), (800, 110), (898, 114), (935, 127), (937, 159), (913, 182), (800, 187), (687, 182), (663, 159)]), 3.2, '#c9ccd0'); g = curve([(676, 130), (704, 120), (800, 116), (896, 120), (926, 130), (928, 158), (908, 176), (800, 181), (692, 176), (672, 158)]); a.add(fill(g, '#b4c0ca'))
    def behind():
        a.shade(g, '#eee4da', (0, 170), (0, 120)); a.add(fill(poly([(660, 150), (950, 148), (950, 190), (660, 190)]), '#e9eae8')); a.add(fill(poly([(764, 149), (770, 149), (820, 190), (704, 190)]), '#94a4b3')); line(a, [(767, 149), (764, 166), (756, 190)], 3, '#f6f5f1')
        for x, h in ((690, 26), (706, 18), (722, 13), (836, 14)): pine(a, x, 151, h, '#5b737c', '#3b525e', '#eef0ee')
        ob(a, curve([(850, 192), (852, 158), (872, 138), (902, 130), (940, 134), (950, 192)]), '#231e29', '#0f0c14', (0, 192), (0, 130), '#7d7182', (880, 122), (890, 150)); ob(a, curve([(846, 194), (850, 170), (868, 162), (880, 176), (876, 196)]), BLOND, BLONDD, (844, 0), (880, 0))
    a.inside('mirror', g, behind); line(a, [(690, 122), (800, 114), (904, 121)], 3, '#f6f2ea', 'opacity=".7"')

UP = 60   # the wheel is painted this much higher than it goes, so that its sleeves don't end at the edge when it turns
def wheel_layer(a):
    """The wheel, big and thin, with its ring of chrome and the star, and her hands on it. It turns around (500, 880)"""
    cx, cy, r, q = 500, 880, 236, .96
    def paint():
        el = lambda k, n=32, a0=0, a1=2: [(cx+k*math.cos(math.pi*(a0+(a1-a0)*i/n)), cy+k*q*math.sin(math.pi*(a0+(a1-a0)*i/n))) for i in range(n+1)]
        # two arms, a little below the middle
        for s in (-1, 1): d = curve([(cx+s*40, cy-22), (cx+s*110, cy-4), (cx+s*(r-4), cy+14), (cx+s*(r-2), cy+46), (cx+s*110, cy+44), (cx+s*40, cy+38)]); ob(a, d, '#3a3440', '#121018', (0, cy+50), (0, cy-8), '#8b7f8d', (0, cy-22), (0, cy+8))
        # the ring that sounds the horn
        h = el(128, 30, -.985, -.015); ring(a, curve([(x, y+3) for x, y in h], False), 10, '#1a1721', 'opacity=".55"'); ring(a, curve(h, False), 9, '#67636f'); ring(a, curve(h, False), 5, '#cfd1d4'); ring(a, curve([(x-1, y-1.6) for x, y in h], False), 1.8, '#ffffff')
        h = el(128, 20, .12, .88); ring(a, curve(h, False), 9, '#67636f'); ring(a, curve(h, False), 5, '#b9bbc1')
        # its padded middle
        a.add(fill(E(cx+2, cy+8, 76, 72, 20), '#0e0c13')); ob(a, E(cx, cy, 73, 69, 20), '#443d4a', '#15121b', (cx-50, cy+70), (cx+30, cy-40), '#a096a2', (cx+30, cy-76), (cx+10, cy-26)); ring(a, E(cx, cy, 58, 55, 20), 2.4, '#1a1721'); a.add(fill(E(cx, cy, 30, 29, 16), '#1e1a25')); star(a, cx, cy, 25, '#efeeea', '#77737f', 3.6)
        # the rim
        ring(a, curve(el(r)[:-1]), 27, '#16131c'); ring(a, curve(el(r+2)[:-1]), 19, '#332d39'); ring(a, curve(el(r+7, 24, -.93, -.07), False), 4.6, '#8f8492'); ring(a, curve(el(r+9, 12, -.74, -.36), False), 3, '#e6e1dc', 'opacity=".75"')
        for i in range(13): t = math.pi*(-.80+i*.05); line(a, [(cx+k*math.cos(t), cy+k*q*math.sin(t)) for k in (r-13, r-9, r-5)], 4, '#4d4653')
        glove(a, place(cx-212, cy-100, .86, -20), 1, -1); glove(a, place(cx+224, cy-58, .86, 14), 1, 1)
    a.group(f'transform="translate(0 {-UP})"', paint)

def hood_layer(a):
    """Her white car from where she sits: the long bonnet, the star at the end of it, and some snow that hasn't blown away"""
    a.shade(curve([(60, 770), (150, 680), (300, 612), (480, 616), (640, 590), (800, 580), (960, 590), (1120, 616), (1300, 612), (1450, 680), (1540, 770)]), '#6d8096', (0, 690), (0, 585), .9)
    b = curve([(96, 760), (150, 700), (226, 652), (316, 630), (392, 636), (470, 634), (590, 612), (700, 602), (800, 599), (900, 602), (1010, 612), (1130, 634), (1208, 636), (1284, 630), (1374, 652), (1450, 700), (1504, 760)]); a.add(fill(b, '#f3ead9')); a.shade(b, '#8193a8', (0, 756), (0, 620), 1)
    # the dips between the bonnet and each wing, and the ridge down the middle
    for s in (-1, 1):
        X = lambda u: 800+s*u
        d = curve([(X(330), 636), (X(408), 637), (X(520), 690), (X(600), 750), (X(470), 750), (X(400), 690)]); a.shade(d, '#6b7e92', (X(330), 0), (X(560), 0), .75); line(a, [(X(324), 634), (X(372), 664), (X(428), 704), (X(478), 752)], 3.6, '#5d6f83'); line(a, [(X(332), 634), (X(382), 664), (X(438), 704), (X(490), 752)], 3, '#fffdf7')
        d = curve([(X(430), 640), (X(486), 632), (X(566), 652), (X(640), 698), (X(560), 676)]); a.add(fill(d, '#fffdf7', 'opacity=".85"'))
        d = curve([(X(30), 606), (X(130), 612), (X(250), 636), (X(330), 690), (X(240), 672), (X(110), 640)]); a.shade(d, '#fffdf7', (X(30), 0), (X(300), 0), .9)
    for s in (-1, 1): line(a, [(800+s*6, 604), (800+s*15, 650), (800+s*30, 744)], 2.6, '#8a9bad', 'opacity=".8"')
    line(a, [(470, 634), (590, 612), (700, 602), (800, 599), (900, 602), (1010, 612), (1130, 634)], 5, '#8d9dad', taper=(.3, .3)); line(a, [(226, 652), (316, 630), (392, 636)], 5, '#8495a6', taper=(.3, .3)); line(a, [(1374, 652), (1284, 630), (1208, 636)], 5, '#8495a6', taper=(.3, .3))
    # the snow, and the slots for the air
    for p in ([(150, 704), (226, 690), (300, 700), (360, 726), (300, 742), (170, 740)], [(1180, 712), (1260, 694), (1360, 690), (1440, 706), (1470, 742), (1230, 742)], [(560, 706), (640, 696), (700, 708), (690, 724), (580, 726)]): d = curve(p); ob(a, d, '#fbfaf7', '#a9b7c5', (0, 744), (0, 700))
    for i in range(8): x = 470+i*84; d = curve([(x, 716-5*math.sin(i*.45)), (x+38, 714-5*math.sin(i*.45+.2)), (x+76, 716-5*math.sin(i*.45+.4)), (x+75, 724-5*math.sin(i*.45+.4)), (x+38, 723-5*math.sin(i*.45+.2)), (x+1, 725-5*math.sin(i*.45))]); a.add(fill(d, '#2a2732'))
    # the star
    chrome(a, [(786, 603), (800, 599), (814, 603)], 9); chrome(a, [(800, 600), (800, 592), (800, 584)], 6); star(a, 800, 560, 26, '#dfe1e3', '#565462', 4.4); line(a, [(782, 548), (790, 539), (802, 535)], 2, '#ffffff')

def wiper_layer(a):
    """One wiper, lying down: its axis is at the left end, on (100, 500). The other one is this one in a mirror"""
    line(a, [(190, 474), (380, 463), (572, 459)], 11, '#15121b', taper=(.6, .5)); line(a, [(196, 468), (380, 457), (566, 453)], 3, '#57515f')
    chrome(a, [(100, 500), (176, 484), (262, 462), (330, 452), (384, 456)], 9, (1, .7)); line(a, [(372, 448), (386, 454), (400, 462)], 10, '#2a2732', taper=(1, 1))
    a.add(fill(E(100, 500, 17), '#5b5763'), fill(E(99, 498, 13), '#c9ccd0'), fill(E(96, 494, 5), '#fbf9f4'))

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
    """The car of the first window, a white Mercedes 280SE, asleep under the snow"""
    P = place(1222, 712, 1.26, 0); L = lambda l: [P(*p) for p in l]; C, D = '#efebe0', '#8294a7'
    a.shade(E(*P(4, 12), 246, 17), '#5f7388', P(0, -6), P(0, 24), .95)
    # roof and glass
    rf = curve(L([(-70, -54), (-52, -72), (-30, -92), (-8, -98), (30, -100), (66, -98), (88, -91), (106, -72), (124, -54), (30, -50)])); ob(a, rf, C, D, P(0, -50), P(0, -92))
    for w in ([(-56, -59), (-44, -73), (-27, -89), (-4, -93), (17, -94), (18, -59)], [(25, -59), (25, -94), (58, -93), (78, -88), (92, -75), (103, -59)]): d = poly(L(w)); a.add(fill(d, '#2f3a49')); a.shade(d, '#a9bac5', P(w[0][0]-6, -96), P(w[0][0]+44, -62), .85); ring(a, d, 2.6, '#d5d9dc')
    line(a, L([(-32, -84), (-32, -72), (-32, -59)]), 3.4, '#d5d9dc'); line(a, L([(84, -84), (84, -72), (84, -59)]), 3, '#d5d9dc')
    # the body: long, straight and low
    b = curve(L([(-186, -14), (-189, -32), (-186, -48), (-174, -54), (-120, -57), (-66, -58), (30, -57), (124, -57), (166, -55), (184, -50), (190, -36), (188, -14), (176, -5), (60, -3), (-60, -3), (-172, -5)])); ob(a, b, C, D, P(0, 0), P(0, -40), '#fffdf6', P(0, -60), P(0, -44))
    a.shade(poly(L([(-188, -30), (188, -30), (186, -3), (-186, -3)])), '#6f8296', P(0, 2), P(0, -28), .7)
    chrome(a, L([(-180, -33), (-60, -34), (60, -34), (184, -33)]), 4); chrome(a, L([(-88, -4), (0, -3), (56, -4)]), 4)
    for l in ([(-62, -57), (-64, -34), (-60, -4)], [(21, -58), (21, -34), (20, -4)], [(98, -58), (94, -38), (84, -30)]): line(a, L(l), 2.2, '#8b98a5')
    for u in (4, 78): chrome(a, L([(u-9, -47), (u, -48), (u+7, -47)]), 5)
    # wheels: the caps are as white as the car
    for u in (-121, 86):
        line(a, L([(u-31, -4), (u-25, -24), (u, -36), (u+25, -24), (u+31, -4)]), 9, '#56677a'); ob(a, E(*P(u, -11), 33), '#2b2733', '#100d15', P(u, 14), P(u, -24)); ring(a, E(*P(u, -11), 20), 4, '#c9ccd0'); ob(a, E(*P(u, -11), 17), '#eeeae0', '#8796a6', P(u-8, 4), P(u+8, -20)); star(a, *P(u, -11), 6.5, '#8d98a4', '#6a7683', 1.6)
    # the face: two round lamps, one over the other, under one glass; the grille and the star
    d = curve(L([(-189, -49), (-181, -53), (-172, -50), (-170, -36), (-173, -24), (-183, -22), (-190, -27)])); ob(a, d, '#dfe2e3', '#77838f', P(-170, 0), P(-188, 0)); [ob(a, E(*P(-181, v), 8.5, 9.5), '#f6e7bd', '#b39a73', P(-174, 0), P(-188, 0)) for v in (-44, -31)]
    chrome(a, L([(-193, -56), (-195, -38), (-193, -18)]), 6); chrome(a, L([(-196, -57), (-189, -60), (-180, -59)]), 5); star(a, *P(-187, -65), 6.5, '#5d6772', '#8d98a4', 2)
    a.add(fill(E(*P(-176, -15), 6, 5), '#d98442')); ob(a, curve(L([(181, -49), (189, -46), (191, -33), (188, -24), (181, -25)])), '#a8433c', '#5c2529', P(192, 0), P(180, 0))
    for s in (-1, 1): chrome(a, L([(s*150, -11), (s*184, -11), (s*198, -16)]), 10, (.4, .9))
    # the mirror on the door
    chrome(a, L([(-44, -56), (-46, -62), (-44, -67)]), 7)
    for l in ([(-40, -95), (-8, -107), (30, -112), (70, -107), (94, -93), (70, -97), (30, -99), (-8, -97)], [(-178, -53), (-150, -63), (-110, -67), (-72, -62), (-66, -57), (-120, -56)], [(122, -57), (136, -64), (166, -62), (184, -52), (160, -54)]): d = curve(L(l)); ob(a, d, SNOW, SNOWD, P(0, min(v for _, v in l)+14), P(0, min(v for _, v in l)+3))
    line(a, L([(-214, 17), (-130, 12), (-60, 18), (40, 12), (120, 18), (214, 15)]), 26, SNOW)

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
    'hood': (hood_layer, 'fit', 1), 'wheel': (wheel_layer, 'fit', 1),
}

QUALITY = {'road': 60, 'sky': 60, 'street': 70, 'lace': 60, 'dusk': 55, 'waltz': 68, 'cafe': 72}

def paint(svg, scale):
    from PIL import Image
    chrome = os.environ.get('CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t = pathlib.Path(t); (t/'a.html').write_text(f'<style>body{{margin:0}}svg{{display:block;width:{W}px}}</style>{svg}', encoding='utf-8')
        subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000', f'--user-data-dir={t/"p"}', f'--window-size={W},{H}', f'--force-device-scale-factor={scale}', f'--screenshot={t/"a.png"}', (t/'a.html').as_uri()], check=True, capture_output=True, timeout=300)
        return Image.open(t/'a.png').convert('RGBA').copy()

def last_stills(out):
    """The same for the windows of hejira_b"""
    from PIL import Image
    S = (1280, 800); here = pathlib.Path(__file__).parents[2]/'components/encounter/hejira'; boxes = json.loads((here/'layers.json').read_text()); know = json.loads((here/'places.json').read_text()); k = S[0]/W
    def lay(im, n, at=None, cut=None, o=1):
        x, y, w, h = at or boxes[n]; p = Image.open(out/f'{n}.webp').convert('RGBA')
        if cut: q = p.width/W; p = p.crop(tuple(round(v*q) for v in (cut[0], cut[1], cut[0]+cut[2], cut[1]+cut[3])))
        p = p.resize((max(1, round(w*k)), max(1, round(h*k))), Image.LANCZOS)
        if o < 1: p.putalpha(p.getchannel('A').point(lambda v: int(v*o)))
        full = Image.new('RGBA', S); full.paste(p, (round(x*k), round(y*k))); im.alpha_composite(full)
    def scene(*ls):
        im = Image.new('RGBA', S, '#c3cbd6')
        for l in ls: lay(im, *((l,) if isinstance(l, str) else l))
        return im
    B_ = know['bits']; bit = lambda n, x, y, s, fx=.5, fy=.5: ('bits', [x-B_[n][2]*s*fx, y-B_[n][3]*s*fy, B_[n][2]*s, B_[n][3]*s], B_[n])
    bx, by, bw, bh = boxes['book']; cafe = scene('sky', 'street', 'back', 'cafe'); first = scene('sky', 'street', 'cafe'); two = Image.new('RGBA', S)
    for im, x in ((first, 0), (cafe, S[0]//2)): two.paste(im.crop((round(560*k), 0, round(1360*k), S[1])), (x, 0))
    done = {'roads': scene('valley', 'door'), 'rock': scene('wood0', 'door'), 'pines': scene('wood1', 'near', 'door'), 'hand': scene(('street', [-160, -640, 1920, 1200]), 'counter', 'hers', 'his'), 'steps': scene('field0', 'steps0', 'sill'), 'stones': scene('field1', 'steps1', 'sill', ('book', [1020, 620, bw*.66, bh*.66])),
        'church': scene('vitral', 'church', *[bit('flame', x, y, .42*s, .5, .78) for i, (x, y, s) in enumerate(know['candles']) if i % 4]), 'planets': scene('space', bit('sun', 800, 318, .6), bit('p4', 1180, 420, .7), bit('earth', 560, 440, .9), bit('p1', 1020, 250, .6), bit('p5', 300, 330, .5)), 'hotel': scene('city', *[bit('flag', x, y, .5*s, 0, .7) for x, y, s in know['stacks']], 'hotel'), 'again': cafe, 'circle': two}
    for n, im in done.items(): im.convert('RGB').save(out/f'still-{n}.webp', quality=72, method=4)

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
    girl = girl.resize((round(girl.width*1.62), round(girl.height*1.62)), Image.LANCZOS); dance = Image.new('RGBA', S); dance.alpha_composite(girl.crop((0, round(58*k), girl.width, girl.height)), (round((800-133*1.62)*k), 0)); road = get('road'); wheel = Image.new('RGBA', S); wheel.paste(get('wheel'), (0, round(UP*k))); [road.alpha_composite(l) for l in (get('hood'), get('dash'), wheel)]; town = get('street'); dim = tint(town, grey); cloud = tint(get('clouds'), grey)
    done = {'car': road, 'cafe': scene((1, 1, 1), town), 'sky': scene(grey, cloud, dim), 'two': scene(grey, cloud, dim, faint(get('him'), .75), faint(get('her'), .8)), 'everyone': scene(grey, cloud, dim, crowd, faint(get('her'), .5)), 'lace': scene(night, tint(get('clouds'), night), tint(town, night), get('dusk'), dance)}
    for n, im in done.items(): im.convert('RGB').save(out/f'still-{n}.webp', quality=72, method=4)

if __name__ == '__main__':
    import hejira_b; LAYERS.update(hejira_b.LAYERS)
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
    if not draft:
        places.parent.mkdir(parents=True, exist_ok=True); places.write_text(json.dumps(boxes, indent=1)+'\n'); know = places.with_name('places.json'); facts = json.loads(know.read_text()) if know.exists() else {}; facts.update(hejira_b.PLACES, **({'bits': hejira_b.BITS} if hejira_b.BITS else {})); know.write_text(json.dumps(facts)+'\n')
        stills(out); last_stills(out)
