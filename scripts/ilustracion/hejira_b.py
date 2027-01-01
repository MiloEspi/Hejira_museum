"""“Hejira”, from the second minute to the end: the windows that come after the lace. hejira.py paints them with the others."""
from hejira import *

PLACES = {}   # what the page has to know of each drawing: where the candles burn, where the chimneys are

def wide(a, off, f):
    """A landscape as wide as two windows. Both halves throw the same dice, so that they meet"""
    a.group(f'transform="translate({-off} 0)"', f)

def far_hills(a, x1, sets):
    for c, l, y, h, s in sets:
        n = int(x1/62); top = [(-20+(x1+40)*i/n, y-h*(.45+.55*math.sin(i*.9+s)*math.sin(i*.37+s*2))+R(-4, 4)) for i in range(n+1)]; d = curve(top, False)+f'L{x1+20} {y+50}L-20 {y+50}Z'; a.add(fill(d, c)); a.shade(d, l, (0, y-h), (0, y+6), .85)

def soft(pts, r=18):
    """A polygon whose corners have been rounded"""
    d = ''; n = len(pts)
    for i in range(n):
        (x0, y0), (x, y), (x1, y1) = pts[i-1], pts[i], pts[(i+1) % n]; k0, k1 = math.hypot(x0-x, y0-y), math.hypot(x1-x, y1-y); q0, q1 = min(r, k0/2)/k0, min(r, k1/2)/k1
        d += f'{"L" if d else "M"}{pt((x+(x0-x)*q0, y+(y0-y)*q0))}Q{pt((x, y))} {pt((x+(x1-x)*q1, y+(y1-y)*q1))}'
    return d+'Z'

def snow_lump(a, p, dark=SNOWD, light='#fbfaf6'):
    d = curve(p); y0, y1 = min(v for _, v in p), max(v for _, v in p); ob(a, d, light, dark, (0, y1+4), (0, y0+(y1-y0)*.3))

# ─── 4. Two roads, seen from the other window of the car ───

VP = (1000, 239.5)   # where both of them end
def ground(X, Z): return (VP[0]+X/Z, VP[1]+766.5/Z)
def winding(Z): return -240+560*math.sin(2.35*(Z-1)+3.5)
def ribbon(f, w, z0=.9, z1=9.9, n=150):
    """A road on the ground, as it is seen from up here"""
    L, Rr = [], []
    for i in range(n+1):
        Z = z0*(z1/z0)**(i/n); X = f(Z); dx = (f(Z+.01)-f(Z-.01))/.02/766.5; k = math.hypot(dx, 1); nx, nz = w/k, -w*dx/k/766.5; L.append(ground(X+nx, Z+nz)); Rr.append(ground(X-nx, Z-nz))
    return L, Rr

def valley_layer(a):
    """The plain from a hill: a straight road and another that goes round everything, and they end in the same place"""
    a.add(fill(ALLP, '#c3cad4')); a.shade(ALLP, '#7c8ba3', (0, -40), (0, 250)); a.shade(ALLP, '#f3d9c6', (0, 360), (0, 130)); a.glow((1010, 250), 460, '#ffe6c9', .95, 110)
    for x0, x1, y, h in [(470, 900, 90, 26), (1020, 1500, 62, 32), (700, 1240, 150, 18), (90, 380, 130, 20)]:
        d = curve([(x0+(x1-x0)*k/9, y-h*math.sin(math.pi*k/9)*R(.4, 1.2)) for k in range(10)]+[(x1-60, y+8), (x0+60, y+8)]); a.add(fill(d, '#a5afc0')); a.shade(d, '#ecd9cf', (0, y-h), (0, y+4), .8)
    # the mountains, with the last light on one side
    for c, l, y, h, pk in (('#a9b4c6', '#e9d8d2', 322, 1, [(40, 90), (210, 128), (330, 74), (520, 112), (700, 150), (812, 92), (980, 64), (1130, 118), (1290, 158), (1420, 96), (1570, 124)]), ('#8f9db3', '#d9d1d5', 330, 1, [(-20, 60), (140, 52), (300, 84), (455, 40), (610, 70), (770, 44), (905, 30), (1080, 36), (1215, 74), (1360, 50), (1500, 88), (1640, 60)])):
        top = [(-40, y)]
        for i, (x, q) in enumerate(pk):
            top += [(x-q*.42, y-q*.66+R(-5, 5)), (x-q*.16, y-q*.86), (x, y-q), (x+q*.2, y-q*.74), (x+q*.5, y-q*.52)]
            if i+1 < len(pk): top.append(((x+pk[i+1][0])/2+R(-14, 14), y-min(q, pk[i+1][1])*R(.24, .4)))
        a.add(fill(poly(top+[(1660, y+30), (-40, y+30)]), c))
        for x, q in pk:
            a.shade(poly([(x, y-q), (x+q*.2, y-q*.74), (x+q*.5, y-q*.52), (x+q*1.1, y-q*.2), (x+q*.9, y+10), (x+q*.1, y+10), (x-q*.1, y-q*.4), (x+q*.06, y-q*.66)]), l, (x+q, y-q), (x-q*.1, y-q*.1), .95)
            a.add(fill(poly([(x-q*.3, y-q*.76), (x-q*.16, y-q*.86), (x, y-q), (x+q*.2, y-q*.74), (x+q*.34, y-q*.63), (x+q*.2, y-q*.66), (x+q*.1, y-q*.56), (x-q*.02, y-q*.72), (x-q*.14, y-q*.6), (x-q*.18, y-q*.74)]), '#f7f3ef'))
    g = poly([(-9, 318), (1609, 314), (1609, 1009), (-9, 1009)]); a.add(fill(g, '#e9eaea')); a.shade(g, '#9dabbf', (0, 1009), (0, 420), .95); a.shade(poly([(-9, 314), (1609, 314), (1609, 400), (-9, 400)]), '#fbe7d6', (0, 314), (0, 396))
    # fields under the snow: fences and hedges that nobody can walk straight through
    for z0, x0, x1 in ((1.5, -900, -300), (2.1, 420, 1900), (2.9, -2400, -500), (3.7, 700, 3600), (4.8, -4200, -900), (6, 900, 5200), (7.6, -6000, 6400)):
        p = [ground(x0+(x1-x0)*i/8, z0+.12*math.sin(i*1.3)) for i in range(9)]; line(a, p, 16/z0**.7, '#8c9bb0', 'opacity=".55"', (.3, .3)); line(a, [(x, y-4/z0) for x, y in p], 6/z0**.7, '#fbfaf6', taper=(.3, .3))
        for i in range(8 if z0 < 4 else 4): x, y = ground(R(x0, x1), z0); pine(a, x, y+3, R(95, 150)/z0, '#6a7f8d', '#465968', '#eff1f0')
    # a river that has stopped
    rv = lambda Z: 900+500*math.sin(.9*Z+.4)
    L, Rr = ribbon(rv, 60, 1.9); d = curve(L, False)+'L'+curve(Rr[::-1], False)[1:]+'Z'; a.add(fill(d, '#b9c9d6')); a.shade(d, '#7f97ad', (0, 700), (0, 380), .7); line(a, L, 5, '#fbfaf6', 'opacity=".9"', (1, .1))
    for p in range(46):
        Z = R(1.15, 7)**1.0; X = R(-1500, 1500)*(.5+Z*.5); x, y = ground(X, Z)
        if min(abs(X-240), abs(X-winding(Z)), abs(X-rv(Z))) > 150: pine(a, x, y, R(130, 230)/Z, '#5d7480', '#3a4f5e', '#f3f3ef')
    # the roads
    def road(f, w, c, d2, marks):
        L, Rr = ribbon(f, w+16); d = curve(L, False)+'L'+curve(Rr[::-1], False)[1:]+'Z'; a.add(fill(d, '#fbfaf6')); a.shade(d, '#90a1b6', (0, 1009), (0, 330), .55)
        L, Rr = ribbon(f, w); d = curve(L, False)+'L'+curve(Rr[::-1], False)[1:]+'Z'; a.add(fill(d, c)); a.shade(d, d2, (0, 1009), (0, 420), .85); a.shade(d, '#f3d3ba', (0, 318), (0, 480), .7)
        for u in marks: l, r = ribbon(lambda Z: f(Z)+u, 6); a.add(fill(curve(l, False)+'L'+curve(r[::-1], False)[1:]+'Z', '#65778d', 'opacity=".75"'))
    road(winding, 58, '#c2ccd6', '#7a8ca2', (-26, 24)); road(lambda Z: 240, 52, '#ccd3da', '#8192a6', (-22, 22))
    for i in range(15): Z = 1.05*1.19**i; x, y = ground(330, Z); h = 120/Z; line(a, [(x, y), (x+.4, y-h*.5), (x, y-h)], 9/Z+.8, '#4f4a58', taper=(1, .8)); line(a, [(x-16/Z, y-h*.93), (x, y-h*.95), (x+16/Z, y-h*.93)], 6/Z+.6, '#4f4a58', taper=(1, 1)); line(a, [(x-17/Z, y-h*.97), (x, y-h), (x+17/Z, y-h*.97)], 5/Z+.5, SNOW)
    # a farm that one of them goes by, and the other doesn't; its light is on
    x, y = ground(-980, 2.35); P = place(x, y, 1.05, 0); L = lambda l: [P(*p) for p in l]
    a.shade(E(x+30, y+4, 120, 10), '#8193a8', (0, y-8), (0, y+16), .9); ob(a, poly(L([(-60, 0), (-60, -46), (34, -46), (34, 0)])), '#8d4f47', '#53303a', P(-60, 0), P(30, 0)); ob(a, poly(L([(-70, -42), (-48, -82), (22, -82), (44, -42)])), SNOW, SNOWD, P(0, -36), P(0, -80)); ob(a, poly(L([(44, 0), (44, -70), (66, -84), (88, -70), (88, 0)])), '#a2604f', '#5b333a', P(44, 0), P(88, 0)); line(a, L([(40, -68), (66, -88), (92, -68)]), 9, SNOW); a.glow(P(-10, -22), 44, '#ffcf87', .9); a.add(fill(poly(L([(-18, -32), (-2, -32), (-2, -14), (-18, -14)])), '#ffe2a0')); line(a, L([(-34, -82), (-34, -104)]), 9, '#6b4a48', taper=(1, 1)); line(a, L([(-34, -108), (-28, -126), (-38, -146), (-20, -170)]), 13, '#f3eeea', 'opacity=".85"', (.3, .1))
    # the hill where the car is now
    h = curve([(-40, 1040), (-40, 820), (240, 838), (520, 900), (820, 968), (1100, 1040)]); a.add(fill(h, '#f4f4f1')); a.shade(h, '#90a2b8', (200, 1040), (420, 850), .95); line(a, [(-40, 818), (240, 836), (520, 898), (820, 966)], 6, '#fffdf8', taper=(.4, .1))
    bare_tree(a, 560, 912, 330, '#4a4452', 11)
    for i in range(40): x = R(0, 700); y = 850+x*.16+R(0, 120); line(a, [(x, y), (x+R(-7, 7), y-R(12, 26)), (x+R(-14, 14), y-R(26, 46))], R(2, 4), '#8d7c70', taper=(1, 0))

def door_layer(a):
    """The other window of her car, and the seat where nobody sits"""
    vent = soft([(110, 709), (150, 560), (236, 300), (330, 84), (395, 83), (395, 709)], 15); main = soft([(429, 86), (800, 78), (1180, 81), (1424, 90), (1464, 400), (1486, 708), (960, 713), (429, 712)], 24)
    a.add(f'<path d="{ALLP+vent+main}" fill="#564843" fill-rule="evenodd"/>')
    top = poly([(-9, -9), (1609, -9), (1609, 74), (1180, 52), (800, 48), (330, 56), (270, 120), (-9, 560)]); a.add(fill(top, '#a99784')); a.shade(top, '#4b3d40', (0, -12), (0, 60), .9); a.shade(poly([(-9, -9), (330, 50), (270, 120), (-9, 560)]), '#3c3138', (-9, 200), (240, 260), .9)
    for i in range(1, 10): line(a, Q(300+i*140, -9, 320+i*134, 48, 3, 1), 2.4, '#7d6b61')
    for hole in (vent, main): a.add(f'<path d="{hole}" fill="none" stroke="#1d1922" stroke-width="17"/>', f'<path d="{hole}" fill="none" stroke="#77737d" stroke-width="7"/>', f'<path d="{hole}" fill="none" stroke="#d9d9da" stroke-width="3.4"/>')
    ob(a, B(398, 70, 29, 650), '#c9cbd0', '#5b5763', (428, 0), (400, 0)); line(a, Q(404, 76, 404, 712, 5, .4), 4, '#ffffff'); line(a, Q(421, 76, 421, 712, 5, .4), 5, '#1d1922')
    knob(a, 384, 640, 15); line(a, [(384, 640), (366, 622), (350, 596)], 11, '#c9ccd0', taper=(1, .8))   # what opens the little pane
    # walnut, chrome and leather
    w1 = poly([(-9, 724), (430, 730), (960, 733), (1609, 724), (1609, 792), (960, 802), (430, 799), (-9, 790)]); wood(a, w1, -9, 1609, 724, 802, 60); chrome(a, [(-20, 722), (430, 727), (960, 730), (1620, 721)], 7); chrome(a, [(-20, 792), (430, 800), (960, 804), (1620, 793)], 6)
    pn = poly([(-9, 796), (430, 804), (960, 808), (1609, 797), (1609, 1009), (-9, 1009)]); leather(a, pn, 796, 1009, '#9b6b4f', '#3e272a', '#d8a67e')
    for i in range(26): x = 30+i*44; line(a, [(x, 862), (x-4, 930), (x-6, 1009)], 3, '#6a4438', taper=(.2, 1)); line(a, [(x+4, 864), (x, 930), (x-2, 1009)], 1.8, '#cb9a75', 'opacity=".7"', (.2, 1))
    line(a, [(-20, 852), (500, 858), (1100, 860)], 5, '#6a4438', taper=(1, 1)); line(a, [(-20, 857), (500, 863), (1100, 865)], 2, '#dcae88', taper=(1, 1))
    ar = curve([(470, 884), (520, 872), (840, 872), (1010, 880), (1030, 908), (1010, 934), (840, 940), (520, 938), (472, 920)]); a.shade(E(760, 942, 300, 18), '#2b191d', (0, 926), (0, 962), .9); leather(a, ar, 872, 940, '#8a5b44', '#3e272a', '#e3b48b')
    x, y = 300, 900; a.add(fill(E(x+3, y+6, 27), '#2b191d')); knob(a, x, y, 22); chrome(a, [(x, y), (x+44, y+28), (x+92, y+58)], 13, (1, .8)); knob(a, x+98, y+56, 17); chrome(a, [(560, 842), (620, 838), (690, 842), (722, 838)], 15, (.5, 1))
    # the seat beside her: a shawl, and the road map
    st = curve([(1094, 1030), (1110, 900), (1150, 812), (1230, 772), (1380, 758), (1520, 764), (1640, 800), (1640, 1030)]); a.shade(E(1130, 930, 70, 130), '#2b191d', (1180, 0), (1070, 0), .9); leather(a, st, 758, 1030, '#a87759', '#4a2e2e', '#eec39a')
    for i in range(8): x = 1190+i*56; line(a, [(x+14, 790+abs(i-4)*5), (x, 890), (x-6, 1009)], 4, '#744b3c', taper=(.2, 1)); line(a, [(x+19, 792+abs(i-4)*5), (x+5, 890), (x-1, 1009)], 2, '#dba982', taper=(.2, 1))
    # her guitar travels there, in its case
    a.shade(curve([(1230, 1030), (1240, 860), (1290, 760), (1330, 800), (1330, 1030)]), '#2b191d', (1330, 0), (1236, 0), .85)
    cs = curve([(1262, 1030), (1290, 966), (1322, 900), (1338, 800), (1330, 724), (1312, 660), (1318, 628), (1352, 614), (1410, 616), (1440, 632), (1444, 664), (1424, 726), (1424, 800), (1444, 900), (1484, 966), (1520, 1030)]); ob(a, cs, '#2f2a35', '#100d15', (1500, 0), (1330, 0), '#8f8796', (1290, 640), (1356, 700))
    line(a, [(1290, 1024), (1342, 912), (1356, 800), (1348, 724), (1332, 660), (1340, 640), (1376, 632), (1420, 642), (1424, 664), (1406, 726), (1406, 800), (1424, 906), (1484, 1016)], 3, '#857d8c', 'opacity=".8"', (1, 1))
    for y in (740, 862): ob(a, B(1318 if y < 800 else 1322, y, 20, 30), '#d9d9da', '#77737d', (0, y+30), (0, y)); line(a, [(1322, y+15), (1332, y+15), (1340, y+15)], 3, '#4d4956', taper=(1, 1))
    a.add('<g transform="rotate(-9 1384 960)">'); ob(a, B(1346, 936, 84, 48), '#e9dfc8', '#a48f86', (0, 990), (0, 940)); line(a, [(1356, 952), (1390, 950), (1420, 952)], 5, '#a9433c'); line(a, [(1358, 968), (1380, 966), (1408, 969)], 4, '#6f8ba0'); a.add('</g>')

# ─── 5. A man and a woman on a rock, and the music behind the pines ───

def sitter(a, x, y, k, flip, coat, dark, lt, who, rot=0):
    """Somebody sitting on the rock, from behind"""
    P = place(x, y, k, rot, flip); L = lambda l: [P(*p) for p in l]
    ob(a, curve(L([(-70, 8), (-82, -50), (-78, -130), (-60, -186), (-22, -208), (26, -206), (60, -182), (74, -120), (84, -40), (78, 10), (0, 18)])), coat, dark, P(70, 0), P(-50, 0), lt, P(-96, -150), P(-44, -130))
    ob(a, limb(L([(-60, -176), (-92, -96), (-58, -34)]), [46*k, 42*k, 32*k]), coat, dark, P(-60, 0), P(-110, -100), lt, P(-120, -120), P(-84, -110)); ob(a, limb(L([(58, -172), (88, -96), (66, -30)]), [44*k, 40*k, 32*k]), coat, dark, P(104, 0), P(50, 0))
    for p in ([(-20, -196), (-26, -110), (-18, 0)], [(22, -196), (30, -110), (24, 2)], [(-50, -120), (-46, -60), (-54, -4)]): line(a, L(p), 4.4*k, dark, 'opacity=".8"', (.1, .7))
    if who == 'him':
        ob(a, curve(L([(-26, -200), (-24, -238), (20, -238), (26, -200)])), '#a27e6c', '#5d4143', P(28, 0), P(-20, 0)); ob(a, curve(L([(-38, -214), (-40, -262), (-26, -300), (4, -310), (34, -296), (44, -258), (36, -224), (0, -214)])), '#5a4438', '#291d20', P(44, 0), P(-30, 0), '#a5846a', P(-50, -290), P(-20, -270)); ob(a, curve(L([(-52, -272), (-30, -284), (4, -288), (38, -282), (58, -268), (30, -262), (0, -260), (-32, -262)])), '#4d4a52', '#23212a', P(0, -256), P(0, -290)); ob(a, curve(L([(-38, -278), (-34, -320), (0, -332), (36, -318), (40, -276), (0, -284)])), '#5c5861', '#2b2833', P(44, 0), P(-30, 0)); ob(a, curve(L([(-46, -196), (-40, -222), (0, -210), (40, -222), (50, -194), (0, -178)])), coat, dark, P(0, -176), P(0, -216)); line(a, L([(-36, -316), (0, -336), (36, -314)]), 13*k, SNOW, taper=(.2, .2))
    else:
        ob(a, curve(L([(-46, -120), (-54, -190), (-52, -262), (-30, -306), (4, -318), (38, -302), (54, -256), (54, -184), (44, -116), (0, -104)])), '#7d4a35', '#3a2024', P(54, 0), P(-30, 0), '#c98b5e', P(-60, -280), P(-26, -240)); [line(a, L([(-30+i*12, -296), (-38+i*14, -210), (-34+i*13, -122)]), 4*k, ('#4e2c28', '#a86d4a')[i % 2], taper=(0, .2)) for i in range(6)]; ob(a, curve(L([(-50, -258), (-42, -310), (0, -336), (42, -310), (52, -258), (0, -274)])), '#b9a78e', '#6b5d58', P(54, 0), P(-30, 0)); a.add(fill(E(*P(4, -338), 15*k), '#d6c7ae')); line(a, L([(-38, -312), (-6, -330), (18, -328)]), 9*k, SNOW, taper=(.2, .2))
    line(a, L([(-72, -170), (-48, -196), (-20, -208)]), 17*k, SNOW, taper=(.2, .2)); line(a, L([(24, -206), (50, -194), (72, -166)]), 15*k, SNOW, taper=(.2, .2))

def wood_scene(a):
    X1 = 3200; all_ = poly([(-9, -9), (X1+9, -9), (X1+9, 1009), (-9, 1009)]); a.add(fill(all_, '#bcc6d0')); a.shade(all_, '#74869c', (0, -30), (0, 300)); a.shade(all_, '#f0dccb', (0, 480), (0, 200)); a.glow((900, 380), 560, '#ffe7cf', .9, 150)
    far_hills(a, X1, [('#aab7c6', '#e3dcd9', 392, 96, 5), ('#8fa0b2', '#cfd3d8', 420, 62, 9)])
    for i in range(190): x = R(-10, X1); pine(a, x, 446+R(-8, 10), R(44, 96)*(1.35 if x > 1500 else 1), '#7c919e', '#566b7a', '#e6eaeb')
    gr = poly([(-9, 438), (X1+9, 434), (X1+9, 1009), (-9, 1009)]); a.add(fill(gr, '#e8ebec')); a.shade(gr, '#95a6ba', (0, 1009), (0, 520), .95)
    # the lake: half of it is still ice
    lk = curve([(300, 486), (620, 468), (1100, 466), (1500, 478), (1640, 510), (1540, 560), (1200, 590), (760, 592), (420, 566), (280, 524)]); a.add(fill(lk, '#c6d6df')); a.shade(lk, '#8aa2b6', (0, 596), (0, 470), .8); a.shade(curve([(1000, 470), (1500, 480), (1640, 510), (1540, 556), (1200, 588), (980, 580), (1060, 530)]), '#3f5f78', (1400, 0), (1000, 0), .95); line(a, [(1004, 470), (1066, 498), (1016, 532), (1070, 560), (1010, 590)], 7, '#f7f9f8', taper=(.6, .6))
    for i in range(9): x, y = R(1060, 1480), R(486, 566); line(a, [(x, y), (x+R(30, 70), y-2), (x+R(80, 130), y+1)], 4, '#a9c3d2', 'opacity=".8"', (0, 0))
    for i in range(7): x, y = R(380, 940), R(490, 570); line(a, [(x, y), (x+R(20, 50), y+R(-9, 9)), (x+R(60, 130), y+R(-14, 14))], 3, '#f7f9f8', 'opacity=".9"', (0, 0))
    for p in ([(290, 484), (620, 464), (1100, 461), (1500, 474), (1644, 508)], [(1560, 566), (1200, 598), (760, 600), (410, 574)]): line(a, p, 15, '#fbfaf6', taper=(.3, .3))
    drift(a, 610, 980, 90, -40, X1)
    # the rock. On one side the snow is melting
    a.add('<g transform="translate(0 -104)">')
    a.shade(E(975, 786, 400, 34), '#7388a0', (0, 760), (0, 822), .95)
    rk = curve([(610, 786), (604, 716), (648, 662), (742, 634), (860, 626), (1000, 630), (1130, 626), (1236, 650), (1318, 700), (1346, 760), (1330, 796), (960, 806)]); ob(a, rk, '#87858d', '#3d3b49', (0, 812), (0, 650), '#c9bfb9', (560, 640), (760, 720))
    for p in ([(700, 660), (730, 720), (700, 790)], [(880, 640), (862, 706), (900, 790)], [(1090, 640), (1116, 716), (1080, 796)], [(1230, 664), (1210, 730), (1250, 790)], [(760, 730), (830, 744), (880, 730)], [(1120, 734), (1180, 722), (1230, 740)]): line(a, p, 5, '#45434f', taper=(0, 0)); line(a, [(x+4, y+2) for x, y in p], 2, '#b8b3b4', 'opacity=".7"', (0, 0))
    snow_lump(a, [(990, 640), (1040, 612), (1140, 606), (1250, 634), (1326, 690), (1300, 706), (1240, 690), (1200, 712), (1140, 682), (1080, 694), (1020, 668)])
    for i, x in enumerate((1030, 1062, 1100, 1148, 1180, 1216, 1262, 1290)): l = (44, 70, 38, 84, 56, 92, 50, 34)[i]; y = 684+abs(x-1120)*.06; ob(a, poly([(x-8, y), (x+8, y), (x+1, y+l)]), '#e6f0f4', '#7f9db2', (x+8, 0), (x-5, 0))
    snow_lump(a, [(630, 700), (650, 672), (690, 656), (726, 660), (700, 684), (668, 712)]); [a.add(fill(curve([(x, y), (x+6, y+12), (x, y+19), (x-6, y+12)]), '#cfe2ea')) for x, y in ((700, 712), (742, 742), (672, 742), (790, 700))]
    wet = curve([(560, 810), (640, 792), (760, 798), (850, 806), (800, 832), (680, 842), (580, 832)]); a.add(fill(wet, '#6f6a5e')); a.shade(wet, '#3f4038', (0, 846), (0, 790), .8)
    for i in range(22): x, y = R(590, 810), R(806, 832); line(a, [(x, y), (x+R(-5, 5), y-R(10, 18)), (x+R(-10, 10), y-R(20, 34))], 4, random.choice(['#7d8c50', '#98a35c', '#5f7044']), taper=(1, 0))
    for x, y in ((640, 806), (720, 812), (772, 808)): line(a, [(x, y+8), (x+1, y-8), (x-1, y-18)], 3, '#6c7d48'); a.add(fill(curve([(x-7, y-20), (x-4, y-34), (x, y-26), (x+4, y-35), (x+8, y-20), (x, y-15)]), '#9a7fae'))   # the first flowers, on his side or on hers
    sitter(a, 838, 660, 1.0, 1, '#4b5561', '#20262f', '#aab5bd', 'him', -5); sitter(a, 1096, 654, .96, -1, '#7d3d40', '#3d1c28', '#d08a78', 'her', 7)
    # two lines of steps have come here, a little apart
    for s in (-1, 1):
        for i in range(13): t = i/12; x = 968+s*(46+40*t+8*(i % 2)); y = 826+190*t; k = .5+.7*t; a.add(fill(E(x, y, 9*k, 14*k), '#7186a0')); line(a, [(x-9*k, y+15*k), (x, y+18*k), (x+9*k, y+15*k)], 4*k, '#fdfcf8')
    a.add('</g>')
    # ── the pines, and a dance hall far behind them
    hx, hy = 2520, 560; a.glow((hx, hy-50), 330, '#ffc77f', .75, 190); P = place(hx, hy, 1.15, 0); L = lambda l: [P(*p) for p in l]
    ob(a, poly(L([(-150, 0), (-150, -84), (150, -84), (150, 0)])), '#6d4539', '#3a252c', P(0, 6), P(0, -80)); [line(a, L(Q(-150, -74+i*12, 150, -74+i*12, 5, .8)), 2.4, '#4a2e2e') for i in range(6)]; ob(a, poly(L([(-174, -78), (-118, -146), (118, -146), (174, -78)])), SNOW, '#98a9bd', P(0, -74), P(0, -146)); ob(a, poly(L([(-34, 0), (-34, -96), (0, -126), (34, -96), (34, 0)])), '#7d5040', '#43292e', P(40, 0), P(-30, 0)); line(a, L([(-44, -92), (0, -134), (44, -92)]), 13, SNOW)
    for u in (-128, -88, 58, 98):
        a.glow(P(u+15, -40), 50, '#ffd894', .9); a.add(fill(poly(L([(u, -62), (u+30, -62), (u+30, -20), (u, -20)])), '#ffdf9c')); a.shade(poly(L([(u, -62), (u+30, -62), (u+30, -20), (u, -20)])), '#d8824a', P(0, -18), P(0, -50), .7)
        for d_ in ((7, 19) if u != 58 else (13,)): a.add(fill(curve(L([(u+d_-5, -20), (u+d_-5, -38), (u+d_-2, -47), (u+d_+2, -47), (u+d_+5, -38), (u+d_+6, -20)])), '#5b3330'))   # somebody is dancing
        line(a, L([(u+15, -62), (u+15, -20)]), 2.6, '#4a2e2e', taper=(1, 1))
    a.add(fill(poly(L([(-16, 0), (-16, -58), (16, -58), (16, 0)])), '#ffe9b4')); a.shade(poly(L([(-16, 0), (16, 0), (74, 110), (-74, 110)])), '#ffd391', P(0, 0), P(0, 110), .8); line(a, L([(-104, -140), (-104, -176)]), 14, '#5b4544', taper=(1, 1)); line(a, L([(-104, -178), (-92, -206), (-110, -236), (-86, -270)]), 18, '#f4ece4', 'opacity=".8"', (.3, .1))
    for i in range(64):
        x = R(1640, 3200)
        y = R(520, 640)
        if abs(x-hx) > 215+(y-520)*.3: pine(a, x, y, (y-430)*R(1.15, 1.6), '#5f7685', '#3b5060', '#eef1f1')
    for x, y, h in ((1700, 742, 470), (1856, 700, 360), (2030, 770, 560), (2196, 690, 330), (2290, 742, 430), (2790, 724, 400), (2900, 790, 600), (3040, 716, 380), (3150, 772, 540)): a.shade(E(x+30, y+4, h*.3, h*.035), '#7388a0', (0, y-12), (0, y+20), .9); pine(a, x, y, h, '#4c6672', '#263c4a', '#f5f5f2'); line(a, [(x-h*.16, y+5), (x, y-4), (x+h*.18, y+5)], 13, SNOW)
    for i in range(18): t = i/17; x = hx+90*math.sin(t*3)-60*t; y = 600+380*t; k = .3+.9*t; X = x+(1 if i % 2 else -1)*12*k; a.add(fill(E(X, y, 8*k, 13*k), '#7186a0')); line(a, [(X-9*k, y+14*k), (X, y+17*k), (X+9*k, y+14*k)], 4*k, '#fdfcf8')

def wood0_layer(a): wide(a, 0, lambda: wood_scene(a))
def wood1_layer(a): wide(a, 1600, lambda: wood_scene(a))

def near_layer(a):
    """The trunks that are closest, to pass before the others. They hide where the two halves meet"""
    def trunk(x, w, seed):
        r = random.Random(seed); d = poly([(x-w*.5, 1009), (x-w*.42, 500), (x-w*.36, -9), (x+w*.36, -9), (x+w*.44, 500), (x+w*.56, 1009)]); ob(a, d, '#57474d', '#211b27', (x+w*.6, 0), (x-w*.3, 0), '#a08f90', (x-w*.6, 0), (x-w*.2, 0))
        for i in range(34): y = r.uniform(-10, 1000); u = r.uniform(-.34, .3)*w; line(a, [(x+u, y), (x+u+r.uniform(-5, 5), y+40), (x+u+r.uniform(-4, 4), y+r.uniform(60, 120))], r.uniform(3, 7), '#2c232e', taper=(0, 0))
        line(a, [(x-w*.36, -9), (x-w*.4, 400), (x-w*.5, 1009)], w*.2, SNOW, 'opacity=".92"', (.5, .9))
        for i in range(9):
            y = 40+i*84+r.uniform(-20, 20); s = -1 if i % 2 else 1; l = r.uniform(190, 330); p = [(x+s*w*.3, y), (x+s*l*.5, y+r.uniform(10, 34)), (x+s*l, y+r.uniform(50, 100))]; line(a, p, 15, '#33272f', taper=(1, .1))
            for j in range(13): t = .2+.8*j/12; q = (p[0][0]+(p[2][0]-p[0][0])*t, p[0][1]+(p[2][1]-p[0][1])*t**1.4); line(a, [q, (q[0]+s*14, q[1]+18), (q[0]+s*20, q[1]+r.uniform(34, 64))], 10, r.choice(['#2f4853', '#233843', '#3f5b66']), taper=(.8, 0))
            line(a, [(px, py-7) for px, py in p], 17, SNOW, taper=(.3, .1)); line(a, [(px, py+2) for px, py in p], 5, '#a5b5c6', taper=(.3, .1))
    trunk(330, 96, 3); trunk(1260, 120, 8)

# ─── 6. Somebody's hand, on the table ───

def hand(a, P, k, c, d, lt, sleeve, sdark, curl=1, nails='#f0d3c2', cuff=None):
    """The back of a hand that rests on a table, seen from above. The fingers point to -y; the origin is the middle of the knuckles"""
    L = lambda l: [P(*p) for p in l]
    ob(a, curve(L([(-62, 190), (-58, 150), (58, 150), (64, 190), (96, 420), (110, 640), (-112, 640), (-92, 420)])), sleeve, sdark, P(-110, 0), P(70, 0)); [line(a, L(p), 7*k, sdark, 'opacity=".7"', (0, .5)) for p in ([(-40, 200), (-56, 360), (-60, 600)], [(34, 210), (44, 380), (40, 620)], [(-6, 230), (-2, 330), (-16, 460)])]
    a.shade(curve(L([(-66, 20), (-60, 150), (60, 150), (84, 20), (20, -20)])), '#241a1f', P(-90, 0), P(40, 0), .35)
    fingers = [((-46, 6), (-62, -56*curl-10), (-66, -112*curl), 27), ((-17, -8), (-22, -84*curl), (-22, -150*curl), 29), ((14, -6), (18, -80*curl), (20, -142*curl), 28), ((42, 8), (54, -52*curl), (60, -104*curl), 25)]
    th = limb(L([(56, 96), (92, 44), (100, -6), (92, -40)]), [44*k, 36*k, 29*k, 22*k]); ob(a, th, c, d, P(120, 0), P(60, 0), lt, P(60, -40), P(90, 0)); a.add(fill(curve(L([(84, -36), (92, -52), (102, -42), (100, -22), (88, -22)])), nails))
    bk = curve(L([(-60, 18), (-34, -12), (0, -20), (34, -12), (58, 14), (64, 70), (52, 140), (46, 176), (-46, 176), (-54, 130), (-64, 70)])); 
    for (p0, p1, p2, w) in fingers:
        ob(a, limb(L([p0, p1, p2]), [w*k*1.12, w*k, w*k*.8]), c, d, P(p0[0]+w*.7, 0), P(p0[0]-w*.3, 0), lt, P(p0[0]-w, 0), P(p0[0], 0))
        x, y = p1; line(a, L([(x-w*.3, y+2), (x, y+6), (x+w*.3, y+2)]), 2.6*k, d); line(a, L([(x-w*.26, y-6), (x, y-3), (x+w*.26, y-6)]), 2*k, d, 'opacity=".7"')
        x, y = p2; a.add(fill(curve(L([(x-w*.27, y-2), (x-w*.25, y-w*.5), (x, y-w*.64), (x+w*.25, y-w*.5), (x+w*.27, y-2), (x, y+4)])), nails))
    ob(a, bk, c, d, P(80, 60), P(0, 40), lt, P(-80, 0), P(-20, 30))
    for u in (-44, -15, 15, 42): line(a, L([(u, 0), (u*.8, 40), (u*.6, 92)]), 4*k, d, 'opacity=".4"', (.4, 0)); a.add(fill(E(*P(u, -2), 9*k, 7*k), lt, 'opacity=".5"'))
    cf = curve(L([(-68, 150), (0, 140), (70, 150), (74, 190), (0, 184), (-72, 192)])); ob(a, cf, cuff or sleeve, sdark, P(0, 196), P(0, 150), None)

def counter_layer(a):
    """The same table, from much nearer: a cup, the change of a coffee, and the bottom of the window"""
    hole = B(-9, -9, 196, 214)+B(226, -9, 1383, 214); a.add(f'<path d="{ALLP+hole}" fill="#8f5f48" fill-rule="evenodd"/>')
    ob(a, B(187, -9, 39, 222), '#a07455', '#573a3a', (226, 0), (190, 0)); line(a, Q(222, -9, 222, 204, 4, .6), 4, '#d8ab7e')
    sl = poly([(-9, 200), (1609, 200), (1609, 272), (-9, 272)]); ob(a, sl, '#b98862', '#6a4540', (0, 276), (0, 204), '#f0dcc0', (0, 196), (0, 236)); line(a, Q(-9, 203, 1609, 203, 7, .8), 5, '#f0dcc0')
    tb = poly([(-9, 268), (1609, 268), (1609, 1009), (-9, 1009)]); a.add(fill(tb, '#93634a')); a.shade(tb, '#472a2e', (0, 1009), (0, 440), .9); a.shade(poly([(-9, 268), (1609, 268), (1609, 330), (-9, 330)]), '#2b1a20', (0, 268), (0, 330), .9); a.glow((760, 430), 620, '#f0cfa8', .5, 330)
    for i in range(54): x, y = R(-60, 1500), R(300, 1000); l = R(160, 520); line(a, [(x+l*j/6, y+7*math.sin(j*1.1+i)+R(-2, 2)) for j in range(7)], R(2, 5), random.choice(['#6f4639', '#6f4639', '#b8835f']), 'opacity=".55"', (0, 0))
    for y in (470, 742): line(a, [(-20, y), (500, y-4), (1100, y+3), (1620, y)], 4.5, '#4d2f33', taper=(1, 1)); line(a, [(-20, y+5), (500, y+1), (1100, y+8), (1620, y+5)], 2, '#c48f69', taper=(1, 1))
    # the ring that another cup has left
    ring(a, E(300, 860, 104, 62, 24), 6, '#5d3930', 'opacity=".65"')
    # her cup, from above
    x, y = 1068, 470; a.shade(E(x-46, y+52, 262, 150, 22), '#2b1a20', (x-60, y+190), (x+60, y-90), .95); ob(a, E(x, y+14, 226, 138, 26), '#efe9dd', '#a1938f', (x-230, y+130), (x+120, y-60)); ring(a, E(x, y+14, 196, 118, 26), 5, '#8b4a45', 'opacity=".8"'); a.shade(E(x-16, y+34, 140, 84, 22), '#5d4a4d', (x-130, y+110), (x+40, y), .9)
    a.add(f'<path d="{curve([(x+112, y-8), (x+186, y-30), (x+204, y+18), (x+160, y+46), (x+104, y+40)], False)}" fill="none" stroke="#a1938f" stroke-width="30"/>', f'<path d="{curve([(x+112, y-12), (x+186, y-34), (x+204, y+12), (x+160, y+40), (x+104, y+34)], False)}" fill="none" stroke="#f7f3ea" stroke-width="22"/>')
    bw = curve([(x-132, y-30), (x-122, y+34), (x-84, y+82), (x, y+98), (x+84, y+82), (x+122, y+34), (x+132, y-30)]); ob(a, bw, '#f7f3ea', '#a1938f', (x-140, 0), (x+40, 0)); ob(a, E(x, y-34, 134, 80, 26), '#fffdf6', '#c4b8ae', (x+130, 0), (x-80, 0)); cf = E(x, y-28, 118, 68, 26); a.add(fill(cf, '#4a2b22')); a.shade(cf, '#a8714a', (x+110, y+30), (x-40, y-40), .9); a.shade(E(x-30, y-52, 62, 20), '#dfe6ea', (x-90, y-60), (x+20, y-40), .55); line(a, [(x-118, y+30), (x-60, y+68), (x, y+78), (x+60, y+68), (x+118, y+30)], 8, '#8b4a45', 'opacity=".85"', (.8, .8))
    # the spoon, the bill and three coins
    line(a, [(x-220, y+120), (x-120, y+150), (x-20, y+156), (x+60, y+150)], 11, '#77737d', taper=(.6, 1)); line(a, [(x-220, y+116), (x-120, y+146), (x-20, y+152), (x+60, y+146)], 7, '#e4e3e0', taper=(.6, 1)); ob(a, E(x+92, y+142, 40, 20), '#e4e3e0', '#77737d', (x+60, y+160), (x+110, y+130))
    a.add('<g transform="rotate(-11 1330 800)">'); a.shade(poly([(1214, 706), (1452, 706), (1452, 930), (1214, 930)]), '#2b1a20', (1214, 930), (1330, 800), .8); ob(a, poly([(1224, 690), (1456, 690), (1456, 912), (1224, 912)]), '#f3ecda', '#b7a598', (1224, 920), (1400, 720)); line(a, Q(1250, 726, 1400, 726, 4, 1), 7, '#8b4a45', taper=(1, 1))
    for i, w in enumerate((120, 96, 132, 74)): line(a, Q(1250, 762+i*30, 1250+w, 762+i*30, 5, 2.4), 4, '#5d5566', taper=(.5, .2)); line(a, Q(1400, 762+i*30, 1432, 762+i*30, 2, 2), 4, '#5d5566', taper=(.5, .2))
    a.add('</g>')
    for cx, cy, q, c in ((1216, 842, 30, '#c7a06a'), (1268, 884, 24, '#c9ccd0'), (1180, 898, 22, '#b87c4e')): a.shade(E(cx-5, cy+9, q*1.1, q*.8), '#2b1a20', (cx, cy+q), (cx, cy-4), .9); ob(a, E(cx, cy, q, q*.74, 18), c, '#5b4a48', (cx-q, cy+q), (cx+q*.4, cy-q*.4)); ring(a, E(cx, cy, q*.76, q*.55, 18), 2, '#f3e6cf', 'opacity=".7"')
    # the sugar, and her beret by the sill
    ob(a, curve([(520, 300), (510, 372), (530, 410), (590, 420), (648, 410), (668, 372), (660, 300)]), '#c9d3d3', '#6d7f8a', (506, 0), (640, 0)); ob(a, E(590, 300, 72, 32, 20), '#f7f6f2', '#a9b7c5', (540, 330), (610, 286)); line(a, [(604, 296), (650, 252), (694, 214)], 9, '#c9ccd0', taper=(1, 1)); line(a, [(534, 320), (530, 364), (544, 396)], 7, '#f7f9f7')
    P = place(1400, 330, 2.7, -4); a.shade(E(1410, 342, 150, 26), '#2b1a20', (0, 320), (0, 366), .9); beret(a, P, 2.7)

def hers_layer(a): hand(a, place(800, 640, 1.16, -14, -1), 1.16, '#e2c0ab', '#93696a', '#f8e6d8', '#2c2632', '#110e16', .9, '#f6ded2', '#3a3342')
def his_layer(a): hand(a, place(548, 604, 1.34, 72, 1), 1.34, '#b98464', '#6a4038', '#e2b48f', '#5d6b57', '#2c362d', 1, '#dcb196', '#d9cdb8')

# ─── 7. Steps across the snow, from one edge to the other ───

def steps_path(x): return 628+62*math.sin(x*.0052+.6)+30*math.sin(x*.0127)-(x-470)*.012

def field_scene(a):
    X1 = 3200; all_ = poly([(-9, -9), (X1+9, -9), (X1+9, 1009), (-9, 1009)]); a.add(fill(all_, '#c3cbd6')); a.shade(all_, '#8191a9', (0, -30), (0, 250)); a.shade(all_, '#f2dcc9', (0, 380), (0, 130)); a.glow((2500, 300), 620, '#ffdcb8', .9, 130)
    far_hills(a, X1, [('#b0bac9', '#e6dcd9', 318, 70, 4), ('#98a6b8', '#d0d4da', 338, 44, 11)])
    for i in range(80): x = R(-10, X1); pine(a, x, 352+R(-4, 6), R(20, 44), '#8496a4', '#62747f', '#e6eaeb')
    gr = poly([(-9, 344), (X1+9, 340), (X1+9, 1009), (-9, 1009)]); a.add(fill(gr, '#eceeee')); a.shade(gr, '#95a5ba', (0, 1009), (0, 430), .95); a.shade(poly([(-9, 340), (X1+9, 340), (X1+9, 420), (-9, 420)]), '#fbe9da', (0, 340), (0, 416))
    for y, h in ((420, 9), (470, 12), (548, 16)):
        for x0 in range(-100, X1, 640): p = [(x0+j*80, y+h*math.sin((x0+j*80)*.006+y)) for j in range(9)]; line(a, p, h*1.5, '#a9b7c8', 'opacity=".6"', (.1, .1)); line(a, [(x, q-h*.7) for x, q in p], h*.8, '#fdfcf8', taper=(.1, .1))
    drift(a, 440, 960, 90, -40, X1)
    # a hospital at one end, with one window lit
    P = place(470, 470, 1.0, 0); L = lambda l: [P(*p) for p in l]; a.shade(E(500, 476, 250, 14), '#8193a8', (0, 462), (0, 490), .9)
    ob(a, poly(L([(-190, 0), (-190, -116), (40, -116), (40, 0)])), '#b9a596', '#6f6268', P(-190, 0), P(30, 0)); ob(a, poly(L([(40, 0), (40, -166), (128, -166), (128, 0)])), '#a98f82', '#64565f', P(40, 0), P(140, 0)); ob(a, poly(L([(-202, -112), (-182, -142), (40, -142), (40, -112)])), SNOW, SNOWD, P(0, -108), P(0, -144)); line(a, L([(34, -168), (84, -174), (134, -168)]), 13, SNOW)
    for i in range(5):
        for v in (-92, -48): w = poly(L([(-168+i*40, v), (-146+i*40, v), (-146+i*40, v+30), (-168+i*40, v+30)])); a.add(fill(w, '#5a6b7e')); a.shade(w, '#a3b3bf', P(-168+i*40, v), P(-146+i*40, v+30), .8)
    a.glow(P(3, -77), 60, '#ffcf87', .95); a.add(fill(poly(L([(-8, -92), (14, -92), (14, -62), (-8, -62)])), '#ffe2a0')); a.add(fill(poly(L([(70, 0), (70, -50), (98, -50), (98, 0)])), '#4d3d47')); line(a, L([(84, -146), (84, -130), (84, -114)]), 7, '#a33f3a', taper=(1, 1)); line(a, L([(68, -130), (84, -130), (100, -130)]), 7, '#a33f3a', taper=(1, 1)); a.add(fill(E(*P(84, -82), 13), '#e6dfd1')); line(a, L([(84, -90), (84, -82), (90, -78)]), 2.4, '#3a3342', taper=(1, 1))
    for x, y, h in ((214, 486, 150), (262, 500, 120), (700, 462, 96), (1010, 448, 84), (1060, 454, 110), (1390, 470, 130), (1440, 462, 92), (1700, 480, 150), (1760, 470, 104)): pine(a, x, y, h, '#6a8290', '#43596a', '#f3f3ef'); line(a, [(x-16, y+3), (x, y-2), (x+20, y+3)], 7, SNOW)
    bare_tree(a, 1216, 500, 230, '#5a5361', 4)
    # a school bench, a pond, a fallen fence: what there is on the way
    for x in range(0, 9): X = 1500+x*52; line(a, [(X, 560), (X+2, 534), (X+1, 508)], 9, '#6b5f66', taper=(1, 1)); line(a, [(X-7, 508), (X+1, 503), (X+9, 508)], 7, SNOW)
    for v in (520, 542): line(a, [(1490, v), (1700, v+5), (1930, v)], 5, '#6b5f66', taper=(1, 1))
    # ── the churchyard
    for i in range(42): x = 2200+i*26; line(a, [(x, 540), (x, 504), (x, 462)], 5, '#4a4551', taper=(1, 1)); a.add(fill(poly([(x-5, 464), (x, 448), (x+5, 464)]), '#4a4551'))
    for v in (478, 530): line(a, [(2190, v), (2700, v+2), (3240, v)], 5, '#4a4551', taper=(1, 1))
    bare_tree(a, 3050, 560, 400, '#4a4452', 21); bare_tree(a, 2350, 500, 210, '#6a6370', 15)
    def stone(x, y, k, kind, tilt=0, c='#8f8d96', d='#45434f', blank=False):
        P = place(x, y, k, tilt); L = lambda l: [P(*p) for p in l]; a.shade(E(x+36*k, y+2, 100*k, 13*k), '#7c8fa6', (0, y-12*k), (0, y+16*k), .95)
        top = {0: [(-52, 8), (-54, -96), (-46, -128), (-24, -146), (0, -151), (24, -146), (46, -128), (54, -96), (52, 8)], 1: [(-58, 8), (-58, -112), (-52, -118), (52, -118), (58, -112), (58, 8)], 2: [(-44, 8), (-46, -104), (-52, -122), (-30, -128), (-22, -150), (0, -160), (22, -150), (30, -128), (52, -122), (46, -104), (44, 8)]}
        if kind == 3: sh = poly(L([(-15, 8), (-13, -96), (-50, -96), (-50, -126), (-13, -126), (-12, -170), (12, -170), (13, -126), (50, -126), (50, -96), (13, -96), (15, 8)]))
        else: sh = (poly if kind == 1 else curve)(L(top[kind]))
        ob(a, sh, c, d, P(66, 0), P(-30, 0), '#d8cfcc', P(-76, -80), P(-26, -70)); a.k += 1
        def specks():
            for _ in range(int(60*k)): q = P(R(-56, 56), R(-160, 4)); a.add(fill(E(*q, R(1, 3), R(1, 2.4), 6), random.choice(['#c9c4c8', '#5d5a66', '#5d5a66', '#a98f92']), 'opacity=".8"'))
        a.inside(f'st{a.k}', sh, specks)
        if kind in (0, 1, 2) and not blank:
            for v, w in ((-92, 30), (-72, 22), (-54, 27)): line(a, L([(-w, v), (-w*.3, v+1.5), (w*.3, v-1), (w, v+.6)]), 5*k, '#55525e', 'opacity=".8"', (1, 1)); line(a, L([(-w, v+4), (0, v+4.6), (w, v+4)]), 2*k, '#c5bfc4', 'opacity=".7"', (1, 1))
        cap = {0: [(-50, -122), (-24, -148), (0, -154), (24, -148), (50, -122)], 1: [(-62, -118), (0, -125), (62, -118)], 2: [(-32, -130), (-22, -153), (0, -164), (22, -153), (32, -130)], 3: [(-50, -129), (-16, -131), (0, -173), (16, -131), (50, -129)]}[kind]; line(a, L(cap), 20*k, SNOW, taper=(.4, .4))
        snow_lump(a, L([(-80, 14), (-62, -10), (-24, -20), (20, -14), (58, -20), (84, 12), (0, 20)]))
    for x, y, k, kind, t in ((2630, 570, .44, 0, 0), (2736, 574, .4, 3, 3), (2846, 568, .48, 1, -2), (2950, 574, .42, 0, 4), (3040, 570, .46, 2, 0)): stone(x, y, k, kind, t, '#a5a5b0', '#656576')
    for x, y, k, kind, t in ((2640, 686, .92, 2, -4), (2800, 668, .84, 3, 3), (2960, 690, .96, 1, 2)): stone(x, y, k, kind, t)
    stone(2490, 654, .86, 0, 1, '#b9b3b5', '#6b6674', True)   # the one that has no name yet
    stone(2120, 776, .98, 1, -2); stone(2300, 790, 1.06, 0, 4)
    # somebody with thin feet has been writing among the stones
    def scratch(x, y, k, t):
        for da in (-.6, 0, .6): line(a, [(x, y), (x+k*9*math.sin(t+da), y-k*6*math.cos(t+da)), (x+k*17*math.sin(t+da), y-k*11*math.cos(t+da))], 3.4*k, '#5d7088', taper=(1, .1))
        line(a, [(x, y), (x-k*4*math.sin(t), y+k*3*math.cos(t)), (x-k*9*math.sin(t), y+k*6*math.cos(t))], 3*k, '#5d7088', taper=(1, .1))
    for r_ in range(3):
        x = 2392+r_*12
        for i in range(8): x += R(15, 30); scratch(x, 706+r_*21+R(-4, 4), R(.7, .95), R(.6, 2.3))
    P = place(2636, 520, 1.1, 0); L = lambda l: [P(*p) for p in l]   # the writer
    ob(a, curve(L([(-58, 10), (-34, -12), (-8, -34), (14, -52), (34, -50), (40, -36), (34, -14), (12, 2), (-16, 6), (-40, 16)])), '#33303f', '#100d16', P(0, 12), P(0, -40), '#8f93ad', P(10, -56), P(16, -30)); line(a, L([(38, -42), (52, -38), (62, -33)]), 7, '#1c1924', taper=(1, 0)); [line(a, L([(u, 0), (u+2, 12), (u+1, 22)]), 3, '#1c1924', taper=(1, 1)) for u in (2, 12)]; a.add(fill(E(*P(33, -43), 2.6), '#e8e0d0'))

def field0_layer(a): wide(a, 0, lambda: field_scene(a))
def field1_layer(a): wide(a, 1600, lambda: field_scene(a))

def steps_scene(a):
    """A whole life, in steps: somebody carries it, it walks holding a hand, it jumps, it goes beside another one, it goes alone, and at the end it needs a stick"""
    def foot(x, y, k, side, ang=0, c='#64798f'):
        P = place(x, y+side*9*k, k, ang); L = lambda l: [P(*p) for p in l]; a.add(fill(curve(L([(-3, -3.4), (5, -5.4), (13, -4), (16, 0), (12, 4), (4, 4.6), (-3, 3)])), c), fill(curve(L([(-14, -3), (-8, -3.6), (-6, 0), (-8, 3.6), (-14, 3)])), c)); line(a, L([(-13, 6), (0, 7.4), (15, 5.6)]), 2.4*k, '#fdfcf8', taper=(.3, .3))
    def along(x0, x1, step, k, dy=0, f=None, c='#64798f'):
        x, i = x0, 0
        while x < x1: y = steps_path(x)+(f(x) if f else dy); an = math.degrees(math.atan2(steps_path(x+20)+(f(x+20) if f else dy)-y, 20)); foot(x, y, k, 1 if i % 2 else -1, an, c); x += step; i += 1
    for i in range(7): t = i/6; foot(562+12*t, 486+(steps_path(590)-500)*t, .6+.3*t, 1 if i % 2 else -1, 84)
    along(590, 850, 30, 1.0); along(672, 850, 15, .46, 27)
    for i in range(6): x = 884+i*30; [foot(x, steps_path(x)+18, .6, s, 0) for s in (-1, 1)]   # both feet at once: it is jumping
    for s, q in ((-1, 3.4), (1, 3.4)): line(a, [(1086+i*13, steps_path(1086+i*13)+16+s*3+5*math.sin(i*.9)) for i in range(11)], q, '#64798f', taper=(.3, .3))   # a bicycle
    along(1240, 2440, 30, .95, 12)
    # the other one comes from far away, walks beside her for a while, and goes
    along(1290, 1640, 31, 1.05, f=lambda x: (-22 if 1390 < x < 1540 else -22-((1390-x)*.9 if x <= 1390 else (x-1540)*1.0)), c='#8b6f78')
    for i in range(18): x = 2030+i*23; a.add(fill(E(x, steps_path(x)+32, 3.6, 2.8), '#64798f'))

def steps0_layer(a): wide(a, 0, lambda: steps_scene(a))
def steps1_layer(a): wide(a, 1600, lambda: steps_scene(a))

def sill_layer(a):
    """A plain window in a rented room, and her notebook against the glass"""
    hole = B(128, 62, 276, 690)+B(428, 62, 1044, 690); a.add(f'<path d="{ALLP+hole}" fill="#8c95a0" fill-rule="evenodd"/>')
    for d, p, q in ((poly([(-9, -9), (100, -9), (100, 1009), (-9, 1009)]), (-9, 0), (110, 0)), (poly([(1500, -9), (1609, -9), (1609, 1009), (1500, 1009)]), (1609, 0), (1490, 0)), (poly([(-9, -9), (1609, -9), (1609, 40), (-9, 40)]), (0, -9), (0, 50))): a.shade(d, '#3b4050', p, q, .95)
    for i in range(4):   # wallpaper: small branches
        for j in range(9):
            for X in (26+i*22 if i % 2 else 26+i*22, 1514+i*24):
                y = 40+j*104+(i % 2)*52; line(a, [(X, y+22), (X+2, y+8), (X, y-8)], 2.4, '#6d7787', taper=(.6, 0)); [a.add(fill(curve([(X, y+v), (X+s*7, y+v-9), (X+s*3, y+v-12)]), '#6d7787')) for s, v in ((-1, 14), (1, 8), (-1, 2))]
    W_, D_ = '#e4dfd3', '#9a9298'
    for d, p, q in ((B(100, 34, 1400, 30), (0, 34), (0, 66)), (B(100, 34, 30, 740), (100, 0), (130, 0)), (B(1470, 34, 30, 740), (1500, 0), (1472, 0)), (B(404, 60, 24, 696), (428, 0), (404, 0)), (B(100, 748, 1400, 26), (0, 776), (0, 748))): ob(a, d, W_, D_, p, q)
    for i in range(30): x = random.choice([R(104, 126), R(1474, 1496), R(407, 424)]); y = R(60, 740); line(a, [(x, y), (x+R(-2, 2), y+R(8, 20)), (x+R(-2, 2), y+R(22, 40))], R(2, 4), '#a58a74', 'opacity=".8"')   # the paint is coming off
    sl = poly([(70, 770), (1530, 770), (1600, 872), (0, 872)]); ob(a, sl, '#eee8db', '#a59ca1', (0, 880), (0, 776), '#fffdf6', (0, 764), (0, 800)); ob(a, poly([(0, 870), (1600, 870), (1609, 906), (-9, 906)]), '#b9b1ac', '#6d6872', (0, 908), (0, 870)); wl = poly([(-9, 904), (1609, 904), (1609, 1009), (-9, 1009)]); a.add(fill(wl, '#6f7884')); a.shade(wl, '#2f3340', (0, 900), (0, 1009), .95)
    for i in range(19): line(a, [(20+i*88, 912), (20+i*88, 960), (20+i*88, 1009)], 3, '#4a5160', 'opacity=".7"', (1, 1))
    line(a, [(1330, 846), (1400, 828), (1478, 806)], 11, '#26304a', taper=(1, 1)); line(a, [(1318, 849), (1326, 847), (1334, 845)], 8, '#d8b27a', taper=(.1, 1)); line(a, [(1360, 836), (1400, 825), (1440, 814)], 3, '#8fa3c9')
    # the key of the room, and a glass of water with a branch of pine
    ob(a, poly([(560, 800), (650, 786), (672, 812), (654, 838), (566, 842), (548, 822)]), '#8c3f3f', '#4a2230', (0, 846), (0, 790)); a.add(fill(E(570, 821, 6, 5), '#eee8db')); text(a, 618, 826, '8', 28, '#f5e3c0', 'font-weight="bold"'); line(a, [(566, 820), (530, 832), (500, 828)], 4, '#c9ccd0', taper=(1, 1)); ring(a, E(478, 828, 20, 11), 6, '#c7a06a'); line(a, [(462, 834), (420, 846), (388, 850)], 7, '#c7a06a', taper=(1, 1)); [line(a, [(x, 847), (x+1, 856), (x, 862)], 6, '#c7a06a', taper=(1, 1)) for x in (394, 408)]
    gl = curve([(232, 700), (236, 790), (246, 836), (284, 842), (322, 836), (332, 790), (336, 700)]); line(a, [(282, 830), (276, 700), (262, 600)], 6, '#4d4038', taper=(1, .5)); [line(a, [(262+(i*1.2), 600+i*13), (262+i*1.2+s*26, 590+i*13), (262+i*1.2+s*46, 596+i*14)], 7, ('#3f5b66', '#5d7c80')[i % 2], taper=(1, 0)) for i in range(11) for s in (-1, 1)]; a.add(fill(gl, '#c3d3da', 'opacity=".55"')); a.shade(gl, '#6d8796', (340, 0), (260, 0), .8); ring(a, E(284, 700, 52, 10, 20), 3, '#f7f9f8'); ring(a, E(284, 742, 50, 9, 20), 2.4, '#f7f9f8', 'opacity=".7"'); line(a, [(244, 712), (248, 780), (254, 822)], 6, '#ffffff', 'opacity=".8"')

def book_layer(a):
    """Her notebook. What begins as handwriting ends as the marks of a hen"""
    # the notebook, open against the glass
    a.shade(E(1110, 846, 250, 20), '#4a4450', (0, 830), (0, 872), .95)
    for s in (-1, 1):
        X = lambda u: 1100+s*u
        pg = curve([(X(0), 574), (X(60), 556), (X(150), 556), (X(214), 568), (X(232), 700), (X(246), 838), (X(150), 830), (X(60), 834), (X(0), 850)]); cv = curve([(X(0), 566), (X(120), 544), (X(226), 558), (X(246), 700), (X(262), 850), (X(140), 844), (X(0), 864)]); ob(a, cv, '#3f3a52', '#1b1828', (0, 870), (0, 560)); ob(a, pg, '#f5eedd', '#b9a79b', (X(0), 0), (X(110), 0))
        for j in range(9):
            y = 592+j*27; x0, x1 = (18, 196+j*3) if s == 1 else (18, 200+j*3); m = R(.55, 1); pts = []; n = 26
            if s == 1 and j > 4:   # what begins as handwriting ends as the marks of a hen
                for i in range(7): u = x0+14+i*25; v = y+R(-4, 4); t = R(-.6, .6); [line(a, [(X(u), v), (X(u)+13*math.sin(t+q), v-13*math.cos(t+q))], 3.4, '#3a3450', taper=(1, .2)) for q in (-.6, 0, .6)]; line(a, [(X(u), v), (X(u)-6*math.sin(t), v+7*math.cos(t))], 3, '#3a3450', taper=(1, .2))
                continue
            u = x0
            while u < x0+(x1-x0)*m:
                w = R(16, 40); q = [(X(u+w*i/7) if s == 1 else X(u+w*(7-i)/7), y+R(-6, 5)*(1 if i % 2 else -1)) for i in range(8)]; line(a, q, 2.6, '#3a3450', taper=(.6, .6)); u += w+9
            if j == 3 and s == -1: line(a, [(X(30), y), (X(90), y-3), (X(160), y+2)], 4, '#8b4a45')
    line(a, [(1100, 570), (1099, 700), (1100, 852)], 5, '#8d7a76', taper=(1, 1))

# ─── 8. A church, and what is further up ───

ROSE = (800, 318)
LANCETS = [(196, 128), (372, 128), (1100, 128), (1276, 128)]
def lancet(x, w, y0=196, y1=700): c = x+w/2; return curve([(x, y0+150), (x+6, y0+84), (c-20, y0+18), (c, y0), (c+20, y0+18), (x+w-6, y0+84), (x+w, y0+150)], False)+f'L{x+w} {y1}L{x} {y1}Z'

def vitral_layer(a):
    """Coloured glass, with the snow light behind it"""
    a.add(fill(ALLP, '#2a2633')); lead = '#26212c'
    cx, cy = ROSE; cols = ['#3f6c8c', '#8c3a44', '#d09a4a', '#4f7a63', '#6a5a8c', '#c9784a']
    def piece(d, c, p, q): a.add(fill(d, c)); a.shade(d, '#fbe9c4', p, q, .6); a.add(f'<path d="{d}" fill="none" stroke="{lead}" stroke-width="5"/>')
    pol = lambda r, t: (cx+r*math.cos(t), cy+r*math.sin(t))
    for ring_, (r0, r1, n) in enumerate(((150, 222, 24), (84, 152, 12), (46, 86, 12))):
        for i in range(n):
            t0, t1 = 2*math.pi*i/n, 2*math.pi*(i+1)/n; m = (t0+t1)/2
            d = poly([pol(r0, t0), pol(r1, t0), pol(r1*1.012, m), pol(r1, t1), pol(r0, t1), pol(r0*1.01, m)]) if ring_ != 1 else curve([pol(r0, m), pol((r0+r1)/2, t0+.05), pol(r1-8, m-.12), pol(r1-3, m), pol(r1-8, m+.12), pol((r0+r1)/2, t1-.05)])
            if ring_ == 1: piece(poly([pol(r0, t0), pol(r1, t0), pol(r1, t1), pol(r0, t1)]), '#33506e', pol(r1, m), pol(r0, m))
            piece(d, cols[(i*(2 if ring_ else 1)+ring_) % 6], pol(r0, m), pol(r1, m))
    for i in range(24): t = 2*math.pi*i/24; line(a, [pol(44, t), pol(58, t+.05), pol(70 if i % 2 else 84, t)], 8, '#f6d791', taper=(1, 0))
    ob(a, E(cx, cy, 46, n=24), '#f2c26a', '#c9784a', (cx-40, cy+40), (cx+10, cy-20)); ring(a, E(cx, cy, 46, n=24), 5, lead)
    # four windows: a bird, a boat, a road and a flake of snow
    for k, (x, w) in enumerate(LANCETS):
        a.k += 1; c = x+w/2
        def inside():
            for r_ in range(-1, 15):
                for q in range(-1, 4):
                    X = x+q*43+(r_ % 2)*21.5; Y = 200+r_*37; d = poly([(X, Y), (X+21.5, Y+37), (X, Y+74), (X-21.5, Y+37)]); piece(d, random.choice(['#4f7d98', '#5f8fa6', '#3f6c8c', '#7aa0ac', '#4f7a63', '#6a5a8c'] if k % 2 else ['#8c4a4c', '#a8604e', '#c08a52', '#7d4560', '#6a5a8c', '#b9775a']), (X, Y), (X, Y+70))
            m = E(c, 452, 52, 66, 20); a.add(fill(m, '#f0dba8')); a.shade(m, '#c9784a', (0, 520), (0, 420), .8); ring(a, m, 7, lead)
            if k == 0: a.add(fill(curve([(c-40, 440), (c-16, 434), (c-2, 452), (c+18, 426), (c+40, 420), (c+22, 446), (c+14, 470), (c-8, 482), (c-26, 474), (c-12, 462)]), '#33303f'))
            if k == 1: a.add(fill(curve([(c-34, 470), (c+34, 470), (c+22, 490), (c-22, 490)]), '#6b3a34')); a.add(fill(poly([(c-2, 412), (c-2, 464), (c-28, 464)]), '#fbf6ea'), fill(poly([(c+4, 420), (c+4, 464), (c+26, 464)]), '#8c3a44')); line(a, [(c-44, 494), (c-14, 490), (c+14, 495), (c+44, 490)], 6, '#3f6c8c', taper=(1, 1))
            if k == 2: a.add(fill(poly([(c-3, 420), (c+3, 420), (c+30, 508), (c-30, 508)]), '#5d5566')); line(a, [(c, 426), (c, 470), (c, 506)], 4, '#fbf6ea', taper=(.3, 1)); a.add(fill(poly([(c-46, 440), (c-24, 408), (c-4, 436)]), '#4f7a63'), fill(poly([(c+4, 436), (c+26, 404), (c+46, 440)]), '#4f7a63'))
            if k == 3:
                for i in range(6): t = i*math.pi/3; u = (math.sin(t), -math.cos(t)); line(a, [(c, 452), (c+u[0]*20, 452+u[1]*20), (c+u[0]*40, 452+u[1]*40)], 6, '#3f6c8c', taper=(1, .6)); [line(a, [(c+u[0]*24, 452+u[1]*24), (c+u[0]*30+s*u[1]*7, 452+u[1]*30-s*u[0]*7), (c+u[0]*35+s*u[1]*12, 452+u[1]*35-s*u[0]*12)], 4, '#3f6c8c', taper=(1, .4)) for s in (-1, 1)]
        a.inside(f'lan{k}', lancet(x, w), inside)

def church_layer(a):
    """The inside of a church in the dark, thirty candles, and the colours that the windows leave on the wall"""
    cx, cy = ROSE; hole = E(cx, cy, 222, n=40)+''.join(lancet(x, w) for x, w in LANCETS); a.add(f'<path d="{ALLP+hole}" fill="#4f4754" fill-rule="evenodd"/>')
    hw = f'<path d="{ALLP+hole}" fill="%s" fill-rule="evenodd" filter="url(#grain)"/>'
    for i, (c, o, x0, y0, x1, y1) in enumerate((('#1b1722', 1, 0, -60, 0, 420), ('#1b1722', .9, -60, 0, 300, 0), ('#1b1722', .9, 1660, 0, 1300, 0), ('#a8714a', .75, 0, 1000, 0, 620))): a.defs.append(f'<linearGradient id="ch{i}" gradientUnits="userSpaceOnUse" x1="{x0}" y1="{y0}" x2="{x1}" y2="{y1}"><stop stop-color="{c}" stop-opacity="{o}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></linearGradient>'); a.add(hw % f'url(#ch{i})')
    for r_ in range(15):   # the stones of the wall
        y = 20+r_*52; x = -60+(r_ % 2)*70
        while x < 1640:
            w = R(110, 170); xm = x+w/2
            if math.hypot(xm-cx, y+26-cy) > 300 and all(not (lx-70 < xm < lx+lw+70 and 170 < y+26 < 720) for lx, lw in LANCETS): line(a, Q(x+4, y+50, x+w-4, y+50, 4, 1.6), 3, '#332c3a', 'opacity=".75"', (.4, .4)); line(a, Q(x+w, y+4, x+w, y+48, 2, 1), 3, '#332c3a', 'opacity=".7"', (.4, .4)); line(a, Q(x+6, y+3, x+w*.7, y+3, 3, 1.2), 2, '#85798a', 'opacity=".45"', (.1, .1))
            x += w
    for r0, w, c in ((236, 24, '#8d8090'), (250, 7, '#2a2431'), (224, 7, '#1b1722'), (262, 16, '#6a6070')): ring(a, E(cx, cy, r0, n=40), w, c)
    for i in range(24): t = 2*math.pi*i/24; line(a, [(cx+k*math.cos(t), cy+k*math.sin(t)) for k in (227, 237, 247)], 3, '#4a4150', taper=(1, 1))
    for x, w in LANCETS:
        c = x+w/2
        for g, wd, col in ((15, 20, '#8d8090'), (4, 7, '#1b1722'), (28, 6, '#2a2431')): d = curve([(x-g, 700), (x-g, 340), (x-g+6, 274), (c-22-g*.4, 212-g*.8), (c, 194-g), (c+22+g*.4, 212-g*.8), (x+w+g-6, 274), (x+w+g, 340), (x+w+g, 700)], False); ring(a, d, wd, col)
        ob(a, B(x-34, 698, w+68, 22), '#9a8c9a', '#4a4150', (0, 722), (0, 698))
    # what the coloured light does on the wall, and the beam that comes down from the round window
    for i in range(20): x, y = R(560, 1040), R(590, 760); a.shade(E(x, y, R(16, 40), R(8, 18)), random.choice(['#d09a4a', '#5f8fa6', '#a8484e', '#6a9a7a']), (x-30, y), (x+40, y), .6)
    a.shade(poly([(620, 470), (980, 470), (1130, 800), (470, 800)]), '#f3cf8e', (0, 440), (0, 800), .42)
    # the iron stand, with its three rows of candles
    a.shade(poly([(-9, 760), (1609, 760), (1609, 1009), (-9, 1009)]), '#1b1722', (0, 1009), (0, 760), 1); wax = []
    for r_, (y, n, x0, x1, k) in enumerate(((812, 11, 300, 1300, .8), (884, 10, 262, 1338, .95), (970, 9, 250, 1350, 1.12))):
        line(a, [(x0-60, y+4), (800, y+8), (x1+60, y+4)], 13*k, '#1b1722', taper=(1, 1)); line(a, [(x0-60, y+1), (800, y+4), (x1+60, y+1)], 4, '#8d7a6a', taper=(1, 1))
        for i in range(int((x1-x0)/56)): X = x0+i*56; line(a, [(X, y+8), (X+14, y+22*k), (X+28, y+8)], 3.4, '#3a3038', taper=(1, 1))
        for i in range(n):
            x = x0+(x1-x0)*(i+.5)/n+R(-14, 14); h = R(34, 96)*k; w = R(21, 28)*k; t = y-h; ob(a, curve([(x-w/2-4*k, y+2), (x-w/2, y-h*.4), (x-w/2, t+3), (x-w*.2, t-2), (x+w*.25, t), (x+w/2, t+5), (x+w/2+1, y-h*.4), (x+w/2+4*k, y+2), (x, y+6)]), '#efe2c8', '#9a7a66', (x+w*.7, 0), (x-w*.3, 0)); a.shade(B(x-w/2, t, w, h*.5), '#ffd48a', (0, t), (0, t+h*.5), .9)
            for s, l in ((-.42, R(.3, .8)), (.1, R(.2, .6)), (.44, R(.3, .9))): X = x+s*w; line(a, [(X, t+3), (X+R(-1.5, 1.5), t+h*l*.6), (X, t+h*l)], 7*k, '#f7ecd6', taper=(.6, 1)); a.add(fill(E(X, t+h*l, 4.6*k, 6*k), '#fbf3e2')); line(a, [(X+3*k, t+6), (X+3*k, t+h*l*.9)], 1.6, '#a98a72') if k > .9 else None
            line(a, [(x, t+2), (x+1, t-5*k), (x-1, t-11*k)], 3.4*k, '#2a2024', taper=(1, .8)); wax.append([round(x, 1), round(t-9*k, 1), k])
    PLACES['candles'] = wax

ORBITS = [(150, 50), (222, 76), (312, 108), (420, 146), (560, 196), (720, 250)]
def space_layer(a):
    """Everything else, seen from very far away"""
    a.add(fill(ALLP, '#1f2240')); a.shade(ALLP, '#12132a', (0, -60), (0, 520)); a.shade(ALLP, '#3b3560', (0, 1060), (0, 480), .9)
    a.add('<g transform="rotate(-17 800 560)">')
    for i in range(90): t = random.gauss(0, .34); x = 800+t*1500; y = 640+random.gauss(0, 60); a.shade(E(x, y, R(60, 170), R(14, 44)), random.choice(['#6a5f8c', '#4f5a8c', '#8c7a9a', '#5f4f7d']), (x-120, y), (x+120, y), .24)
    a.add('</g>')
    for i in range(520): x, y = R(0, 1600), R(0, 1000); q = random.random()**7*3.4+.7; a.add(fill(E(x, y, q, q, 7), random.choice(['#f6ead2', '#dfe6ee', '#f2cfa2', '#a9b4d6']), f'opacity="{R(.5, 1):.2f}"'))
    for i in range(9): x, y = R(60, 1540), R(60, 940); [line(a, [(x-l*c, y-l*s_), (x, y), (x+l*c, y+l*s_)], 2.4, '#fbf3df', taper=(0, 0)) for l, c, s_ in ((15, 1, 0), (15, 0, 1))]
    cx, cy = ROSE
    a.add(f'<g transform="rotate(-9 {cx} {cy})">')
    for rx, ry in ORBITS:
        n = 44
        for i in range(n): t0 = 2*math.pi*i/n; line(a, [(cx+rx*math.cos(t0+j*.05), cy+ry*math.sin(t0+j*.05)) for j in range(3)], 2.6+1.4*math.sin(t0), '#c9a98a', f'opacity="{.55+.3*math.sin(t0):.2f}"', (.2, .2))
    a.add('</g>'); a.glow((cx, cy), 330, '#f2a65c', .55, 250)

BITS = {}
def bits_layer(a):
    """Small things that the song moves, each in its own place on the sheet"""
    def at(n, x, y, w, h): BITS[n] = [x, y, w, h]
    at('flame', 0, 0, 120, 220); a.glow((60, 120), 58, '#ffb45c', .75, 100); ob(a, curve([(60, 20), (76, 70), (86, 116), (80, 156), (60, 172), (40, 156), (34, 116), (46, 72)]), '#ffd27a', '#e8803a', (0, 176), (0, 60)); a.add(fill(curve([(60, 76), (70, 112), (72, 142), (60, 162), (48, 142), (50, 112)]), '#fff6d6')); a.add(fill(curve([(60, 146), (67, 158), (60, 172), (53, 158)]), '#6f8ba8'))
    at('thread', 130, 20, 440, 80); line(a, [(140, 60), (210, 44), (290, 70), (370, 42), (450, 70), (560, 56)], 7, '#b8403f', taper=(1, 1)); line(a, [(140, 58), (210, 42), (290, 68), (370, 40), (450, 68), (560, 54)], 2, '#e88a78', taper=(1, 1))
    at('mote', 130, 110, 60, 60); a.glow((160, 140), 29, '#ffdf9f', .8); a.add(fill(E(160, 140, 8), '#fff3cf'))
    at('puff', 200, 110, 300, 220)
    for x, y, q in ((270, 250, 52), (330, 210, 66), (400, 240, 56), (350, 270, 60), (440, 262, 36)): a.glow((x, y), q*1.25, '#f6f4f2', .85, q)
    at('sun', 600, 0, 400, 400); a.glow((800, 200), 196, '#ffb35c', .85); ob(a, E(800, 200, 88, n=24), '#ffd988', '#e8863f', (730, 280), (830, 160)); [line(a, [(800+k*math.cos(t), 200+k*math.sin(t)) for k in (100, 122, 146+22*(i % 2))], 9, '#ffcf7d', taper=(1, 0)) for i, t in enumerate([i*math.pi/10 for i in range(20)])]; a.glow((790, 186), 66, '#fff6da', .95)
    def ball(n, x, y, q, c, d, lt, f=None):
        at(n, x-q-10, y-q-10, 2*q+20, 2*q+20); s = E(x, y, q, n=22); a.add(fill(s, c)); a.inside('b'+n, s, lambda: (f and f(), a.shade(s, lt, (x-q, y-q), (x, y), .85), a.shade(s, d, (x+q*.95, y+q*.8), (x-q*.1, y-q*.15), 1)))
    def bands(x, y, q, cs): return lambda: [line(a, [(x-q, y-q+i*q*.3+6), (x, y-q+i*q*.3+13), (x+q, y-q+i*q*.3+4)], q*.17, cs[i % len(cs)], 'opacity=".8"', (1, 1)) for i in range(7)]
    def lands(): [a.add(fill(curve([(1390+u*58+R(-9, 9)+w*math.cos(t), 200+v*58+h*math.sin(t)) for t in [j*1.05 for j in range(6)]]), c)) for u, v, w, h, c in ((-.5, -.4, 24, 17, '#7d8a5c'), (.1, .3, 20, 24, '#8d7a56'), (.5, -.3, 18, 15, '#7d8a5c'), (0, -.95, 40, 12, '#f6f4ee'), (0, .96, 34, 11, '#f6f4ee'))]; line(a, [(1330, 190), (1380, 180), (1446, 198)], 7, '#f6f4ee', 'opacity=".8"')
    ball('p0', 1090, 90, 34, '#a89a92', '#3c3448', '#e9dccb'); ball('p1', 1270, 90, 50, '#d7a75e', '#5b3540', '#fbe3b0', bands(1270, 90, 50, ['#e6c285', '#b97f48'])); ball('earth', 1390, 200, 60, '#4f86a6', '#1c2444', '#bfe0e6', lands); ball('p3', 1090, 290, 42, '#b85f42', '#45243a', '#f0b08a', bands(1090, 290, 42, ['#9a4a3a', '#cc7a55'])); ball('p4', 1290, 400, 76, '#c9a07a', '#4b3044', '#f7e0bd', bands(1290, 400, 76, ['#a8714f', '#e3c49d', '#8f5a48']))
    at('p5', 600, 420, 300, 180); x, y = 750, 510; rg = [(x+128*math.cos(t), y+34*math.sin(t)-26*math.cos(t)) for t in [i*math.pi/16 for i in range(33)]]; line(a, rg[16:], 15, '#9a8468', taper=(1, 1)); s = E(x, y, 60, n=22); a.add(fill(s, '#d9c08c')); a.inside('bp5', s, lambda: (bands(x, y, 60, ['#c2a06c', '#ead8ab'])(), a.shade(s, '#4b3044', (x+56, y+50), (x-6, y-10), 1))); line(a, rg[:17], 17, '#ecd9b0', taper=(1, 1)); line(a, rg[:17], 4, '#9a8468', taper=(1, 1))
    ball('moon', 1480, 420, 46, '#d9d6d0', '#4a4660', '#fbf8ee', lambda: [a.add(fill(E(1480+u, 420+v, q), '#a9a5ab')) for u, v, q in ((-14, -8, 9), (10, 12, 12), (16, -18, 6), (-8, 20, 6))])
    # the other one: a small red world, as near to ours as that
    ball('other', 1480, 600, 48, '#9a4a5c', '#2c1c38', '#e8a09a', bands(1480, 600, 48, ['#7d3a50', '#b56a70']))
    # a car from behind, a long way off
    at('away', 0, 260, 170, 140); a.add('<g transform="translate(85 380)">'); a.shade(E(0, 2, 76, 10), '#5f7388', (0, -6), (0, 12), .9); [a.add(fill(B(u-10, -26, 20, 28), '#1f1b25')) for u in (-44, 44)]; ob(a, curve([(-64, -14), (-66, -50), (-56, -62), (56, -62), (66, -50), (64, -14), (0, -10)]), '#f4efe4', '#8796a6', (0, -6), (0, -56)); ob(a, curve([(-46, -60), (-36, -92), (-20, -99), (20, -99), (36, -92), (46, -60)]), '#f4efe4', '#8796a6', (-46, 0), (30, 0)); a.add(fill(poly([(-36, -62), (-29, -88), (29, -88), (36, -62)]), '#33414f')); [a.add(fill(B(u-8, -46, 16, 16), '#c0392f')) for u in (-50, 50)]; a.glow((-50, -38), 22, '#ff7a5c', .7); a.glow((50, -38), 22, '#ff7a5c', .7); chrome(a, [(-66, -20), (0, -18), (66, -20)], 9); line(a, [(-34, -98), (0, -106), (34, -98)], 12, SNOW, taper=(.3, .3)); a.add('</g>')
    # smoke, as if it were cloth
    at('flag', 0, 420, 560, 200); d = curve([(10, 545), (60, 500), (130, 478), (210, 498), (290, 520), (370, 492), (450, 462), (540, 470), (520, 508), (544, 548), (460, 560), (380, 584), (290, 606), (200, 584), (120, 566), (60, 572)]); a.add(fill(d, '#f4f2f2', 'opacity=".92"')); a.shade(d, '#7d8bb0', (0, 612), (0, 500), .8); [line(a, p, 7, '#9aa6c4', 'opacity=".7"', (0, 0)) for p in ([(60, 528), (150, 506), (260, 540), (380, 524), (500, 494)], [(90, 550), (200, 548), (300, 574), (420, 548), (520, 528)])]
    # a ring on the coffee
    at('ring', 940, 660, 260, 160); ring(a, E(1070, 740, 110, 64, 26), 7, '#d9a878', 'opacity=".8"')

# ─── 9. The window of a hotel, at night ───

STACKS = [(520, 486, 1.0), (668, 530, .8), (820, 448, .9), (1352, 470, .85), (236, 500, .7)]
def city_layer(a):
    """The roofs of a city in winter, and a new bank that is nothing but mirrors"""
    a.add(fill(ALLP, '#39426a')); a.shade(ALLP, '#171a38', (0, -40), (0, 430)); a.shade(ALLP, '#7a6f96', (0, 640), (0, 260), .9)
    for i in range(120): x, y = R(0, 1600), R(0, 380); q = random.random()**5*2.6+.7; a.add(fill(E(x, y, q, q, 7), '#f3ead8', f'opacity="{R(.4, 1):.2f}"'))
    mx, my = 720, 190; a.glow((mx, my), 250, '#cfd3ea', .6); ob(a, E(mx, my, 56, n=24), '#f6f0dd', '#b9b0b8', (mx+56, my+50), (mx-10, my-10)); [a.add(fill(E(mx+u, my+v, q, q*.8), '#d3ccc6')) for u, v, q in ((-16, -14, 11), (12, 8, 15), (20, -22, 7), (-22, 20, 8))]
    def block(x, w, y, c, d, lit=.25, cols=None, top=None):
        ob(a, B(x, y, w, 1009-y), c, d, (x+w, 0), (x+w*.2, 0)); roof_snow(a, [(x-5, y), (x+w/2, y-3), (x+w+5, y)], 11); n = cols or max(2, int(w/30)); g = w/n
        for i in range(n):
            for j in range(int((900-y)/40)):
                X, Y = x+g*i+g*.24, y+24+j*40; on = random.random() < lit; a.add(fill(B(X, Y, g*.52, 22), '#f3c47c' if on else '#1c2040', 'opacity=".95"'))
                if on: a.shade(B(X, Y, g*.52, 22), '#c06f40', (0, Y+24), (0, Y+4), .8)
                line(a, [(X-2, Y+24), (X+g*.26, Y+22.6), (X+g*.52+2, Y+24)], 3, '#aeb6cc', taper=(.6, .6))
    for x, w, y in ((-20, 90, 400), (80, 70, 360), (160, 100, 420), (270, 80, 340), (360, 60, 392), (430, 90, 330), (540, 70, 372), (620, 110, 404), (760, 70, 350), (850, 90, 388), (1290, 80, 344), (1380, 110, 380), (1490, 130, 336)): block(x, w, y, '#4b527c', '#2b3058', .16)
    ob(a, poly([(455, 330), (455, 290), (475, 290), (475, 250), (484, 196), (493, 250), (493, 290), (512, 290), (512, 330)]), '#4b527c', '#2b3058', (514, 0), (460, 0))
    # the bank
    bx, by, bw = 930, 92, 330; ob(a, B(bx, by, bw, 920), '#7f97b6', '#2c3a62', (bx+bw, 900), (bx, 100)); rows, cols = 15, 6; cw, ch = bw/cols, 46
    def mirrors():
        a.shade(B(bx, by, bw, 400), '#1f2650', (0, by-20), (0, by+380), .9); a.shade(B(bx, by+300, bw, 420), '#a893ae', (0, by+700), (0, by+300), .6)
        # what it has in front of it, bent a little in each pane
        for r_ in range(rows):
            for c in range(cols):
                x, y = bx+c*cw, by+r_*ch; ox, oy, sk = R(-7, 7), R(-5, 5), R(-.05, .05); a.k += 1
                def part():
                    X = lambda u, v: (u+ox+sk*(v-y), v+oy)
                    a.add(fill(E(*X(1120, 246), 44, n=20), '#f6f0dd')); a.glow(X(1120, 246), 110, '#cfd3ea', .4)
                    for q, w, t, col in ((940, 70, 560, '#2b3058'), (1006, 60, 500, '#353b66'), (1068, 84, 590, '#272b50'), (1150, 54, 470, '#353b66'), (1196, 74, 540, '#2b3058')): a.add(fill(poly([X(q, t), X(q+w, t), X(q+w, 1009), X(q, 1009)]), col)); line(a, [X(q-3, t), X(q+w/2, t-3), X(q+w+3, t)], 9, '#dfe4ee')
                    for q, t in ((962, 560), (1030, 500), (1100, 590), (1214, 540)): a.add(fill(poly([X(q, t-46), X(q+20, t-46), X(q+20, t), X(q, t)]), '#6a4450')); line(a, [X(q-3, t-47), X(q+10, t-50), X(q+23, t-47)], 7, '#dfe4ee')
                a.inside(f'm{a.k}', B(x+1.5, y+1.5, cw-3, ch-3), part)
                if random.random() < .3: a.shade(B(x, y, cw, ch), random.choice(['#dfe6f2', '#141838']), (x, y), (x+cw, y+ch), .5)
        for c in range(1, cols): line(a, Q(bx+c*cw, by, bx+c*cw, 1000, 5, .5), 3.4, '#1c2244', taper=(1, 1))
        for r_ in range(1, rows+5): line(a, Q(bx, by+r_*ch, bx+bw, by+r_*ch, 4, .5), 3, '#1c2244', taper=(1, 1))
        line(a, [(bx+4, by), (bx+4, 500), (bx+4, 1000)], 5, '#dfe6f2', 'opacity=".8"', (1, 1))
    a.inside('bank', B(bx, by, bw, 910), mirrors); roof_snow(a, [(bx-4, by), (bx+bw/2, by-4), (bx+bw+4, by)], 13); line(a, [(bx+bw/2, by-4), (bx+bw/2, by-40), (bx+bw/2, by-74)], 5, '#1c2244', taper=(1, .4)); a.glow((bx+bw/2, by-74), 22, '#ff7a5c', .9); a.add(fill(E(bx+bw/2, by-74, 4), '#ffb09a'))
    # the old roofs, nearer, with the chimneys
    for x, w, y, c, d, l in ((-20, 170, 620, '#6a4a5c', '#33263c', .3), (150, 190, 566, '#5b4a66', '#2c2541', .34), (340, 130, 640, '#75505a', '#38283c', .25), (470, 190, 560, '#6a4a5c', '#33263c', .36), (660, 120, 610, '#54486a', '#2a2441', .3), (780, 170, 540, '#75505a', '#38283c', .3), (1240, 210, 556, '#6a4a5c', '#33263c', .34), (1450, 170, 610, '#54486a', '#2a2441', .3)): block(x, w, y, c, d, l); line(a, [(x, y+12), (x+w/2, y+11), (x+w, y+12)], 6, d, taper=(1, 1))
    for x, y, k in STACKS:
        h = 120*k; P = lambda u, v: (x+u*k, y+v*k); ob(a, poly([P(-24, 0), P(24, 0), P(24, 130), P(-24, 130)]), '#8d5a54', '#40293a', P(26, 0), P(-16, 0)); ob(a, poly([P(-30, -4), P(30, -4), P(30, 12), P(-30, 12)]), '#a06c60', '#4b3040', P(30, 0), P(-20, 0)); [ob(a, B(*P(u-7, -24), 14*k, 22*k), '#b9806a', '#5b3a42', P(u+8, 0), P(u-4, 0)) for u in (-15, 13)]; line(a, [P(-32, -4), P(-22, -9), P(-12, -5)], 9*k, SNOW); line(a, [P(20, -5), P(26, -9), P(32, -4)], 8*k, SNOW)
        for i in range(5): line(a, [P(-22, 26+i*20), P(0, 27+i*20), P(22, 26+i*20)], 2, '#40293a', 'opacity=".7"', (1, 1))
    PLACES['stacks'] = [[x, round(y-22*k, 1), k] for x, y, k in STACKS]
    # a tank for water, on its legs
    P = place(1470, 560, 1.0, 0); L = lambda l: [P(*p) for p in l]; [line(a, L([(u, 50), (u*.9, 0), (u*.8, -40)]), 6, '#2c2541', taper=(1, 1)) for u in (-34, 0, 34)]; line(a, L([(-32, 30), (0, 0), (30, -30)]), 3, '#2c2541', taper=(1, 1)); ob(a, poly(L([(-42, -38), (-40, -112), (40, -112), (42, -38)])), '#7d5a56', '#3a283a', P(44, 0), P(-26, 0)); ob(a, poly(L([(-48, -108), (0, -152), (48, -108)])), SNOW, '#8b93b4', P(40, 0), P(-20, 0)); [line(a, L([(-42, v), (0, v+4), (42, v)]), 3, '#3a283a', taper=(1, 1)) for v in (-92, -62)]

def hotel_layer(a):
    """A hotel room with the light off, a radiator and a telephone"""
    hole = B(128, 62, 276, 690)+B(428, 62, 1044, 690); a.add(f'<path d="{ALLP+hole}" fill="#443a52" fill-rule="evenodd"/>')
    for d, p, q in ((poly([(-9, -9), (110, -9), (110, 1009), (-9, 1009)]), (-9, 0), (120, 0)), (poly([(1490, -9), (1609, -9), (1609, 1009), (1490, 1009)]), (1609, 0), (1480, 0)), (poly([(-9, -9), (1609, -9), (1609, 40), (-9, 40)]), (0, -9), (0, 50))): a.shade(d, '#171426', p, q, .95)
    W_, D_ = '#b9a58c', '#54455a'
    for d, p, q in ((B(100, 30, 1400, 34), (0, 30), (0, 66)), (B(100, 30, 30, 740), (100, 0), (130, 0)), (B(1470, 30, 30, 740), (1500, 0), (1472, 0)), (B(404, 60, 24, 696), (428, 0), (404, 0)), (B(100, 746, 1400, 28), (0, 776), (0, 748))): ob(a, d, W_, D_, p, q)
    for x in (131, 426, 1468): line(a, Q(x, 66, x, 744, 5, .6), 3, '#d9dcec', 'opacity=".8"')
    # long curtains, with the moon on their edges
    for s in (1, -1):
        X = lambda u: u if s == 1 else W-u
        d = curve([(X(-20), -20), (X(206), -20), (X(212), 160), (X(190), 420), (X(204), 700), (X(226), 1020), (X(-20), 1020)]); ob(a, d, '#56684f', '#1f2733', (X(-20), 0), (X(190), 0), '#c3cfc0', (X(232), 300), (X(186), 300))
        for u, v in ((20, 14), (56, 50), (92, 88), (128, 120), (160, 150), (186, 176)): line(a, [(X(u), -20), (X(u+6), 300), (X(v), 620), (X(u+10), 1020)], 9, '#2c3a3c' if u % 3 else '#7d8f74', taper=(1, 1))
        for i in range(12):
            for u in (38, 108, 172): y = 20+i*86+(u % 7)*9; x = X(u+4*math.sin(i)); line(a, [(x-s*12, y+12), (x, y), (x+s*9, y-15)], 4, '#a5934f', 'opacity=".75"', (0, 0)); a.add(fill(E(x+s*5, y-6, 5, 7), '#a5934f', 'opacity=".75"'))
    ob(a, B(-9, -9, 1620, 26), '#a5804a', '#3f2d34', (0, 20), (0, -9))
    sl = poly([(70, 770), (1530, 770), (1570, 842), (30, 842)]); ob(a, sl, '#a8927c', '#4b3d50', (0, 848), (0, 776), '#dfe0ea', (0, 764), (0, 800)); ob(a, poly([(30, 840), (1570, 840), (1570, 866), (30, 866)]), '#6d5a64', '#2f2639', (0, 868), (0, 840))
    a.add(fill(poly([(-9, 864), (1609, 864), (1609, 1009), (-9, 1009)]), '#2c2639')); a.add(fill(B(300, 884, 1000, 130), '#1b1826'))
    for i in range(20): x = 316+i*49; ob(a, curve([(x, 1020), (x, 912), (x+6, 894), (x+20, 888), (x+34, 894), (x+40, 912), (x+40, 1020)]), '#8f8796', '#3a3348', (x+42, 0), (x+8, 0), '#dfe0ea', (x-4, 0), (x+12, 0)); line(a, [(x+20, 912), (x+20, 960), (x+20, 1009)], 4, '#4b4358', taper=(1, 1))
    a.add('<g transform="translate(0 0)">')
    # the telephone. It isn't ringing
    P = place(640, 822, 1.25, 0); L = lambda l: [P(*p) for p in l]; a.shade(E(646, 828, 130, 15), '#1b1826', (0, 812), (0, 846), .95); ob(a, curve(L([(-78, 8), (-72, -18), (-44, -62), (-34, -74), (34, -74), (44, -62), (72, -18), (78, 8), (0, 14)])), '#2f2a3c', '#0f0d17', P(70, 0), P(-30, 0), '#a9aecb', P(-70, -80), P(-26, -40)); ring(a, E(*P(0, -30), 34, 30, 20), 11, '#171421'); ring(a, E(*P(0, -30), 34, 30, 20), 3, '#8f93b0'); a.add(fill(E(*P(0, -30), 15, 13), '#d9d0c0')); [a.add(fill(E(*P(27*math.cos(t), -30+24*math.sin(t)), 4.4), '#0f0d17')) for t in [i*.58-2.4 for i in range(9)]]
    ob(a, curve(L([(-96, -84), (-92, -108), (-62, -112), (-46, -100), (46, -100), (62, -112), (92, -108), (96, -84), (78, -74), (54, -80), (40, -88), (-40, -88), (-54, -80), (-78, -74)])), '#2f2a3c', '#0f0d17', P(0, -72), P(0, -106), '#a9aecb', P(0, -116), P(0, -98)); [line(a, L([(-84+i*3, -72+i*9), (-94+i*2, -66+i*9), (-88+i*4, -62+i*9)]), 5, '#171421', taper=(1, 1)) for i in range(8)]; line(a, L([(-70, -104), (0, -98), (70, -104)]), 3, '#c3c7df', 'opacity=".8"')
    # a glass, and the letter paper of the hotel
    ob(a, poly([(1010, 800), (1180, 790), (1214, 830), (1030, 838)]), '#e6dfd6', '#8d8296', (1000, 0), (1180, 0)); [line(a, Q(1036+i*4, 808+i*7, 1120+i*9, 803+i*7, 5, 1.6), 2.6, '#54455a', taper=(.5, .3)) for i in range(4)]; line(a, [(1150, 838), (1210, 814), (1262, 796)], 8, '#26304a', taper=(.3, 1))
    gl = curve([(838, 740), (842, 800), (850, 824), (880, 828), (910, 824), (918, 800), (922, 740)]); a.add(fill(gl, '#9fb0cf', 'opacity=".45"')); a.add(fill(curve([(841, 786), (880, 790), (919, 786), (914, 820), (880, 826), (847, 820)]), '#a8624a', 'opacity=".8"')); ring(a, E(880, 740, 42, 9, 20), 3, '#dfe6f4'); line(a, [(848, 750), (851, 790), (856, 814)], 5, '#ffffff', 'opacity=".7"'); a.add('</g>')

# ─── 10. Back ───

def back_layer(a):
    """The other steps: from the door of the café to the fort that she had left. They are laid on the street of the first verse"""
    n = 24
    for i in range(n):
        t = i/(n-1); q = t*t*.35+t*.65; k = .32+.95*q; x = 938-250*q+44*math.sin(t*3.6)-16-62*q; y = 582+(816-582)*q; s = 1 if i % 2 else -1; X = x+s*11*k
        d = curve([(X-7*k, y+9*k), (X+3*k, y+13*k), (X+9*k, y+3*k), (X+7*k, y-10*k), (X-3*k, y-12*k), (X-9*k, y-3*k)]); a.add(fill(d, '#a4494a')); line(a, [(X-8*k, y+15*k), (X+1*k, y+17*k), (X+10*k, y+13*k)], 4*k, '#fdfcf8', taper=(.3, .3))

LAYERS = {
    'valley': (valley_layer, None, .8), 'door': (door_layer, None, .9), 'wood0': (wood0_layer, None, .8), 'wood1': (wood1_layer, None, .8), 'near': (near_layer, None, .7),
    'counter': (counter_layer, None, .9), 'hers': (hers_layer, 'fit', .8), 'his': (his_layer, 'fit', .8), 'field0': (field0_layer, None, .8), 'field1': (field1_layer, None, .8), 'steps0': (steps0_layer, 'fit', .8), 'steps1': (steps1_layer, 'fit', .8), 'sill': (sill_layer, None, .9), 'book': (book_layer, 'fit', .8),
    'vitral': (vitral_layer, None, .8), 'church': (church_layer, None, .9), 'space': (space_layer, None, .8), 'bits': (bits_layer, None, .8),
    'city': (city_layer, None, .9), 'hotel': (hotel_layer, None, .9), 'back': (back_layer, 'fit', .8),
}
