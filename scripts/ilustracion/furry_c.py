"""“Furry Sings the Blues”: Furry Lewis in pieces that can move, and the people of the Saturday night, pose by pose.
python scripts/ilustracion/furry_c.py public/illustrations/furry [names] [--draft]
The pieces of Furry are put together in components/encounter/furry/him.ts, which has to have the same boxes as HIM.
The sheets of poses are read by components/encounter/furry/crowd.ts: six in each row, from left to right.
A browser keeps every drawing for a day: one that changes its measures or its poses needs a new name."""
from furry_b import *

# ───────── Furry, in the measures of his bed: 460 units are one metre, and the bed is 1180 × 880 ─────────
AT = (250, 170)   # where he is on the bed
IRON, IRONL = '#3b2c36', '#c98f66'
LINEN, LINEND, LINENL = '#efe3cb', '#8d7a88', '#fffaf0'
QUILT = ['#a8473d', '#d9a85a', '#5f7f80', '#e6cfa4', '#6b4a5c', '#b9744a', '#3f5a66']

def patches(a, d, x0, x1, y0, y1, rows, lean=0):
    def f():
        last = None; h = (y1-y0)/rows
        for r in range(rows):
            for i in range(int((x1-x0)/58)+2):
                c = random.choice([q for q in QUILT if q != last]); last = c; x = x0+i*58-r*lean; y = y0+r*h; a.add(fill(poly([(x, y+R(-1, 1)), (x+57, y+R(-1, 1)), (x+56-lean, y+h), (x-lean, y+h)]), c)); st(a, Q(x+3, y+2, x+53, y+2, 3), 1.6, '#f6e6c4', (.9, .9), .5)
                if (i+r) % 3 == 0: a.add(fill(poly([(x+1, y+h), (x+55, y+1), (x+55-lean, y+h)]), random.choice(QUILT)))
    a.add(fill(d, '#8c5a4c')); a.inside(d, f)

def bed_back(a):
    """What is behind him: the iron headboard, the top of the quilt and his pillows"""
    for x in range(900, 1150, 40): st(a, Q(x, 330, x, 800), 9, IRON, (1, 1)); st(a, Q(x+3, 330, x+3, 600), 2, IRONL, (1, 1))
    st(a, [(866, 860), (864, 380), (892, 316), (1000, 296), (1110, 316), (1148, 380), (1150, 870)], 17, IRON, (1, 1)); st(a, [(872, 520), (872, 384), (898, 324), (1000, 303), (1104, 322), (1140, 384)], 4, IRONL, (.4, .8)); [ob(a, E(x, y, 15), '#c99a4c', '#5e3a22', (x+15, y+15), (x-6, y-6)) for x, y in ((866, 344), (1148, 344))]
    tp = poly([(84, 506), (420, 500), (880, 498), (1136, 502), (1146, 600), (50, 610)]); patches(a, tp, 60, 1150, 496, 612, 4, 7); a.shade(tp, '#2c1c2a', (60, 0), (760, 0), .95); a.shade(tp, '#ffdc98', (1140, 500), (820, 590), .6); a.shade(tp, '#2c1c2a', (0, 494), (0, 548), .6)
    def pillows():
        for pts in ([(626, 232), (690, 218), (780, 236), (812, 300), (796, 392), (660, 400), (620, 320)], [(520, 262), (560, 236), (660, 236), (724, 270), (730, 392), (520, 398)]):
            ob(a, curve(pts), '#e9dbc4', '#8c7484', (500, 0), (700, 0), '#fff6dc', (800, 240), (690, 330)); st(a, [(pts[0][0]+40, pts[0][1]+14), (pts[0][0]+70, pts[0][1]+50), (pts[0][0]+60, pts[0][1]+90)], 3, '#b39f9c', (.2, 0))
        a.shade(curve([(640, 236), (720, 250), (744, 320), (730, 396), (640, 396)]), '#5b4358', (640, 0), (748, 0), .75)   # his shadow
    a.group(f'transform="translate({AT[0]} {AT[1]})"', pillows)

def bed_front(a):
    """What covers him: the quilt, the box where the money goes, his bear"""
    mound = curve([(886, 604), (880, 560), (830, 540), (740, 530), (660, 520), (590, 512), (520, 526), (440, 536), (404, 508), (376, 498), (352, 520), (342, 604)]); patches(a, mound, 330, 900, 490, 610, 3, -9); a.shade(mound, '#2c1c2a', (330, 620), (640, 530), .95); a.shade(mound, '#ffe2a4', (0, 494), (0, 556), .75); st(a, [(880, 566), (830, 543), (740, 533), (660, 523), (590, 515), (520, 529), (440, 539), (404, 511), (376, 501), (354, 520)], 4, '#f6e2ba', (.2, .3))
    for q in ([(880, 566), (840, 580), (790, 584)], [(700, 530), (680, 560), (690, 596)], [(520, 530), (508, 562), (520, 598)], [(440, 540), (452, 570), (446, 598)]): st(a, q, 7, '#3a2430', (.1, .1), .6)
    # the quilt. On one side it lies flat: there is only one leg under it.
    top = lambda x: 594-6*math.sin(x/90)
    ed = [(x, top(x)) for x in range(70, 1130, 40)]; qd = curve([(52, 590)]+ed+[(1132, 580), (1130, 720), (1138, 838), (1000, 846), (860, 836), (700, 848), (520, 838), (340, 850), (180, 838), (56, 846), (62, 720)]); a.add(fill(qd, '#8c5a4c'))
    def quilt():
        last = None; z = 62
        for r in range(6):
            for i in range(19):
                x = 40+i*z-r*3; y = top(x+z/2)-8+r*52; c = random.choice([q for q in QUILT if q != last]); last = c; d = poly([(x, y+R(-2, 2)), (x+z-2, y+R(-3, 3)), (x+z-5, y+50), (x-3, y+50)]); a.add(fill(d, c)); k = (i+r) % 4
                if k == 0: a.add(fill(poly([(x+1, y+49), (x+z-4, y+2), (x+z-6, y+49)]), random.choice(QUILT)))
                if k == 2: a.add(fill(poly([(x+z*.46, y+6), (x+z-10, y+25), (x+z*.46, y+45), (x+7, y+25)]), random.choice(QUILT))); a.add(fill(E(x+z*.46, y+25, 5), '#f0dcb4'))
                st(a, Q(x+4, y+5, x+z-7, y+4), 2, '#f6e6c4', (.9, .9), .55); st(a, Q(x+4, y+8, x+2, y+46, 3), 2, '#3a2430', (.8, .8), .4)
        for x in range(90, 1130, 118): st(a, [(x, 604), (x+R(-9, 9), 720), (x+R(-16, 16), 850)], 30, '#3a2430', (.1, .7), .5)
        a.shade(qd, '#2c1c2a', (40, 860), (640, 560), .95); a.shade(qd, '#ffdc98', (1130, 540), (780, 680), .7); a.shade(qd, '#2c1c2a', (0, 870), (0, 610), .85)
    a.inside(qd, quilt); st(a, ed, 5, '#f6e2ba', (.6, .8))
    ob(a, poly([(170, 512), (300, 506), (306, 556), (176, 562)]), '#c98f4e', '#6b3a2c', (160, 0), (280, 0), '#f3c98a', (310, 0), (280, 0)); a.add(fill(poly([(164, 502), (304, 495), (306, 510), (167, 518)]), '#e3b272'), '<g transform="rotate(-2.6 238 540)">'); text(a, 238, 545, 'BUSINESS', 20, '#4a2328', 'font-weight="bold" letter-spacing="1"'); a.add('</g>')
    for c, rx, ry in [((1044, 516), 30, 36), ((1044, 466), 25, 22), ((1024, 448), 9, 9), ((1064, 447), 9, 9), ((1018, 508), 10, 19), ((1072, 508), 10, 19)]: ob(a, E(*c, rx, ry), '#a9713f', '#5b3528', (c[0]-rx, c[1]+ry), (c[0]+rx*.4, c[1]), '#f3c07c', (c[0]+rx, c[1]-ry), (c[0], c[1]))
    a.add(fill(E(1042, 474, 11, 8.4), '#e3bd88'), fill(E(1042, 469.5, 4, 3), '#2b1820'), fill(E(1034, 461, 2.6), '#2b1820'), fill(E(1052, 461, 2.6), '#2b1820')); st(a, [(1020, 488), (1044, 495), (1068, 488)], 7, '#8c3436', (.7, .7))
    for x in (92, 1106): st(a, Q(x, 836, x, 878), 16, IRON, (1, 1))
    st(a, [(76, 850), (74, 600), (84, 520)], 13, IRON, (1, 1)); ob(a, E(84, 512, 13), '#c99a4c', '#5e3a22', (97, 525), (78, 506))

# From here on, in his own measures: the origin is at AT
def his_body(a):
    body = curve([(530, 250), (546, 228), (580, 214), (612, 212), (650, 220), (684, 240), (700, 300), (704, 400), (512, 400), (520, 310)]); ob(a, body, LINEN, LINEND, (506, 0), (620, 0), LINENL, (712, 250), (640, 300))
    for q in ([(560, 300), (570, 330), (566, 370)], [(672, 262), (664, 300), (672, 350)], [(628, 250), (632, 300), (626, 360)]): st(a, q, 2.4, '#b39f9c', (.2, 0))
    st(a, [(560, 224), (566, 300), (562, 390)], 10, '#8c3436', (1, 1)); st(a, [(652, 222), (660, 300), (660, 390)], 10, '#8c3436', (1, 1))
    nk = curve([(576, 170), (628, 160), (634, 214), (606, 232), (580, 218)]); a.add(fill(nk, K)); a.shade(nk, KD, (570, 190), (634, 215), 1); a.add(fill(poly([(574, 208), (603, 234), (588, 250), (560, 222)]), '#fff8e6'), fill(poly([(636, 204), (605, 234), (626, 248), (650, 218)]), '#fff8e6')); st(a, [(604, 236), (603, 300), (604, 390)], 1.8, '#b39f9c')

def his_head(a, eyes, mouth):
    """Three quarters to the left. `eyes` are shut, low (on his hands) or open (on whoever looks); `mouth` goes from 0, shut, to 3"""
    up = {0: 0, 1: 0, 2: 1.2, 3: 2.6}[mouth] if eyes == 'shut' else -1 if eyes == 'open' else 0   # his brows go up when he sings
    a.add('<g transform="rotate(7 606 190)">'); ob(a, E(630, 148, 8, 13), K, KD, (618, 0), (634, 0), KL, (640, 0), (628, 0)); st(a, [(628, 142), (633, 148), (629, 155)], 2, KD, (.2, .2))
    j = [0, 1, 3, 5.5][mouth]   # the jaw goes down
    hd = curve([(596, 86), (570, 90), (553, 106), (547, 126), (544, 143), (541, 158), (545, 177+j*.5), (554, 195+j), (570, 204+j), (590, 201+j*.7), (608, 188), (622, 170), (630, 146), (632, 118), (618, 95)]); ob(a, hd, K, KD, (534, 0), (584, 0), KL, (638, 110), (590, 150)); a.glow((572, 122), 22, '#d99a6a', .6, 10)
    sb = curve([(612, 112), (626, 112), (634, 128), (630, 150), (623, 146), (621, 130)]); a.add(fill(sb, '#b8aca6')); a.shade(sb, '#f3e9da', (640, 110), (618, 134), .8); [a.add(fill(E(R(614, 632), R(114, 144), 1), random.choice(['#efe6da', '#7d7276']))) for _ in range(18)]
    for y in (116, 123): st(a, [(556, y+3-up), (572, y-1-up), (590, y+3-up)], 1.6, '#5b3430', (0, 0))
    st(a, [(549, 135-up), (557, 131-up*1.4), (566, 135-up)], 4, '#cdc3b8', (.4, .5)); st(a, [(576, 135-up), (588, 129-up*1.6), (603, 135-up)], 4.2, '#cdc3b8', (.5, .3))
    for cx, rx in ((556, 10.5), (588, 14)):
        a.add(fill(E(cx, 146, rx, 9.6), '#94603f'))
        if eyes == 'open':
            a.add(fill(curve([(cx-rx*.7, 147), (cx, 142.4), (cx+rx*.7, 147), (cx, 150)]), '#efe2cf'), fill(E(cx-rx*.16, 146.4, 3.2, 3.4), '#2a1820')); st(a, [(cx-rx*.75, 146.6), (cx, 142), (cx+rx*.75, 146.6)], 2.4, '#2a1820', (.4, .4))
        elif eyes == 'low':   # tired lids, and his eyes on the strings
            a.add(fill(curve([(cx-rx*.68, 147.6), (cx, 146.4), (cx+rx*.68, 147.6), (cx, 151.4)]), '#d9c8b4'), fill(E(cx+rx*.08, 149, 2.9, 2.4), '#2a1820')); a.add(fill(curve([(cx-rx*.76, 147.4), (cx-rx*.5, 142.6), (cx, 141), (cx+rx*.5, 142.6), (cx+rx*.76, 147.4), (cx, 148)]), '#7d4d38')); st(a, [(cx-rx*.76, 147.4), (cx, 148.2), (cx+rx*.76, 147.4)], 2.2, '#2a1820', (.4, .4))
        else: st(a, [(cx-rx*.72, 146.5), (cx, 150.4), (cx+rx*.72, 146.8)], 2.6, '#2a1820', (.3, .3)); st(a, [(cx-rx*.6, 142.4), (cx, 141), (cx+rx*.6, 142.6)], 1.4, '#5b3430', (.1, .1))
        a.add(f'<path d="{curve([(cx-rx-1, 138), (cx, 135.4), (cx+rx+1, 137.6), (cx+rx+1.6, 147), (cx+rx*.6, 156), (cx-rx*.6, 156), (cx-rx-1.4, 147)])}" fill="none" stroke="#1f1720" stroke-width="3.2"/>'); st(a, [(cx-rx*.5, 140), (cx-rx*.75, 146)], 1.8, '#ffe9bf', (.4, .1), .8)
    st(a, [(566, 143), (570, 140), (574, 143)], 3.2, '#1f1720', (1, 1)); st(a, [(603, 142), (616, 141), (630, 143)], 3, '#1f1720', (1, .7))
    ns = curve([(567, 146), (561, 157), (557, 165), (562, 170), (572, 170), (578, 166), (575, 158)]); a.add(fill(ns, '#8a573e')); a.shade(ns, KD, (554, 174), (572, 154), .8); st(a, [(558, 166.5), (566, 171), (577, 166.5)], 1.8, '#3a222b', (.3, .3))
    st(a, [(583, 164), (591, 173), (590, 186)], 1.8, '#5a3632', (.2, 0)); a.add(fill(curve([(550, 179), (557, 174), (566, 175), (577, 173.6), (587, 180), (577, 180.4), (566, 179), (557, 180.4)]), '#d5cbc0'))
    if not mouth: st(a, [(556, 186.8), (567, 185.2), (580, 187.4)], 2.8, '#2b1520', (.3, .3)); st(a, [(560, 193), (568, 194.4), (577, 193)], 1.8, '#a8694c', (.2, .2))
    else:
        h, w = ((3.4, .84), (7.6, 1), (11.6, .92))[mouth-1]; m = lambda x: 568+(x-568)*w
        a.add(fill(curve([(m(558), 184), (567, 182), (m(577), 184), (m(578.6), 184+h*.62), (567, 184+h), (m(557.4), 184+h*.62)]), '#2b1520'))
        if mouth > 1: a.add(fill(curve([(m(561), 184+h*.72), (567, 184+h*.56), (m(574.6), 184+h*.72), (567, 184+h*.94)]), '#8c4444'))
        st(a, [(m(558), 185+h*.8), (567, 185.4+h), (m(577.4), 185+h*.8)], 2.3, '#a8694c', (.2, .2)); st(a, [(597, 178), (602, 184), (600, 192)], 1.5, '#5a3632', (0, 0))
    cp = curve([(544, 122), (546, 100), (562, 80), (592, 68), (622, 74), (640, 94), (642, 116), (618, 111), (590, 109), (564, 114)]); ob(a, cp, '#5c4457', '#251a2a', (540, 0), (600, 0), '#d99c80', (648, 80), (606, 104)); rm = curve([(541, 126), (562, 113), (592, 106), (620, 108), (643, 116), (642, 104), (618, 97), (590, 95), (560, 102), (541, 115)]); a.add(fill(rm, '#6d5165')); a.shade(rm, '#2a1d2c', (536, 0), (598, 0), .8); [st(a, [(548+i*8.6, 119-math.sin(i/11*3.1)*11), (549+i*8.6, 109-math.sin(i/11*3.1)*11)], 1.8, '#3a2838', (.8, .8)) for i in range(11)]; [st(a, q, 2, '#3a2838', (.3, .1)) for q in ([(570, 82), (580, 92), (584, 100)], [(604, 72), (606, 84), (604, 96)])]
    a.add('</g>')

def his_guitar(a): a.group('transform="translate(560 336) rotate(-23)"', lambda: guitar_of_his(a))
def his_sleeve(a):
    """His left arm, round to the neck of the guitar"""
    ob(a, curve([(664, 232), (690, 236), (712, 268), (722, 306), (706, 326), (678, 322), (664, 306), (684, 292), (676, 268)]), '#f6ecd6', '#94808a', (660, 310), (712, 270), LINENL, (730, 260), (700, 290)); st(a, [(680, 300), (676, 312), (680, 324)], 6, '#d9c7ae', (.7, .7))
def his_slide(a):
    """The hand on the neck, with the little steel tube"""
    ob(a, curve([(682, 300), (662, 290), (648, 288), (644, 302), (650, 318), (664, 322), (682, 322)]), K, KD, (640, 326), (672, 296), KL, (690, 290), (664, 308))
    for i in range(4): x = 640+i*8; st(a, [(x+3, 284-i*3.4), (x-1, 294-i*3.4), (x+4, 305-i*2)], 7, K, (.8, .7)); st(a, [(x+5, 285-i*3.4), (x+2.4, 294-i*3.4), (x+6, 302-i*2)], 1.6, KD, (0, 0))
    a.add(fill(limb([(667, 270), (664, 281), (666, 292)], [9, 9.6, 9]), '#c9ccd0'), fill(limb([(668.4, 272), (665.8, 281), (667.4, 290)], [2, 2.8, 2]), '#fffdf4'))
def his_upper_arm(a):
    ob(a, curve([(548, 232), (562, 252), (552, 288), (536, 320), (506, 334), (484, 322), (482, 298), (504, 266), (524, 240)]), LINEN, LINEND, (478, 330), (530, 262), LINENL, (566, 230), (530, 270)); st(a, [(520, 270), (508, 290), (512, 304)], 2.2, '#b39f9c', (.2, 0))
def his_hand(a):
    """The forearm and the hand over the strings. It turns at the elbow: 498, 318"""
    ob(a, limb([(494, 318), (524, 328), (556, 330)], [38, 34, 26]), LINEN, LINEND, (0, 350), (0, 312)); st(a, [(500, 306), (514, 314), (530, 312)], 2.2, '#b39f9c', (.2, 0))
    st(a, [(552, 316), (556, 330), (551, 344)], 8, '#d9c7ae', (.8, .8)); ob(a, curve([(556, 318), (576, 312), (590, 320), (594, 332), (582, 342), (556, 342)]), K, KD, (0, 346), (0, 318), KL, (570, 308), (578, 328))
    for i, (x, y) in enumerate(((598, 318), (603, 326), (602, 335), (595, 343))): st(a, [(580, 320+i*6), (591, 317+i*7), (x, y+5)], 7.4, K, (1, .7)); st(a, [(583, 318+i*6), (591, 315+i*7), (x-2, y+2)], 1.6, KL, (.2, .2), .7)
    st(a, [(570, 318), (582, 310), (594, 309)], 7.6, K, (1, .7))
def his_point(a):
    """His right arm up, and the finger that comes at us. It turns at the shoulder: 546, 252"""
    ob(a, limb([(548, 250), (494, 300), (440, 262)], [56, 50, 32]), LINEN, LINEND, (520, 340), (486, 262), LINENL, (470, 236), (490, 280)); [st(a, q, 2.2, '#b39f9c', (.2, 0)) for q in ([(520, 272), (504, 290), (506, 312)], [(486, 290), (474, 288), (468, 298)])]; st(a, [(452, 250), (444, 262), (430, 276)], 9, '#d9c7ae', (.8, .8))
    ob(a, curve([(444, 250), (428, 232), (408, 226), (394, 234), (392, 252), (404, 268), (426, 274)]), K, KD, (430, 280), (408, 234), KL, (400, 218), (412, 244))
    for k, (x, y) in enumerate(((398, 252), (402, 260), (410, 267))): st(a, [(414+k*4, 246+k*6), (x-4, y-3), (x+7, y+4)], 9, K, (.9, .7)); st(a, [(x-3, y+2), (x+6, y+7)], 1.7, KD, (.2, .2))
    st(a, [(420, 236), (396, 226), (366, 222), (338, 224)], 11, K, (1, .62)); st(a, [(414, 231), (390, 222), (362, 217.6), (342, 220)], 2, KL, (.2, .2)); [st(a, [(x, 218), (x-1, 226)], 1.6, KD, (.3, .3)) for x in (392, 367)]; a.add(fill(E(341, 222, 4, 2.6), '#d9a888')); st(a, [(424, 230), (410, 216), (396, 212)], 9, K, (1, .6))

def his_harp(a):
    """His left arm up, and the harmonica against his mouth: 567, 184"""
    ob(a, limb([(686, 246), (700, 322), (624, 236)], [54, 46, 27]), '#f6ecd6', '#94808a', (640, 340), (706, 260), LINENL, (730, 250), (700, 290)); [st(a, q, 2.2, '#b39f9c', (.2, 0)) for q in ([(690, 280), (700, 300), (694, 322)], [(676, 300), (668, 306), (662, 300)])]; st(a, [(634, 226), (626, 236), (614, 246)], 9, '#d9c7ae', (.8, .8))
    ob(a, curve([(628, 232), (622, 208), (606, 192), (588, 186), (576, 196), (578, 214), (594, 232), (612, 242)]), K, KD, (580, 244), (606, 200), KL, (630, 196), (600, 206))
    ob(a, poly([(540, 182), (594, 174), (596, 188), (542, 196)]), '#c9ccd0', '#5b5f6c', (540, 200), (560, 180), '#fffdf4', (0, 172), (0, 186)); st(a, [(544, 189), (568, 185.6), (592, 182)], 1.8, '#3a3440', (.8, .8))
    for i in range(3): st(a, [(606-i*2, 196+i*9), (590-i*2, 193+i*9), (576-i*3, 197+i*8)], 8.6, K, (1, .7)); st(a, [(603-i*2, 192+i*9), (590-i*2, 189.6+i*9), (580-i*3, 192+i*8)], 1.6, KL, (.2, .2), .7)
    st(a, [(612, 200), (602, 184), (588, 178)], 8.4, K, (1, .7)); a.add(fill(E(589, 178.4, 3, 2.4), '#d9a888'))
def his_cup(a):
    """His right arm up, with the hand that opens and closes round the sound. It turns at the elbow: 490, 322"""
    ob(a, limb([(548, 250), (492, 322), (526, 232)], [54, 46, 27]), LINEN, LINEND, (486, 340), (530, 256), LINENL, (566, 236), (530, 280)); [st(a, q, 2.2, '#b39f9c', (.2, 0)) for q in ([(520, 282), (504, 296), (500, 316)], [(512, 300), (520, 308), (528, 302)])]; st(a, [(514, 232), (526, 236), (540, 232)], 9, '#d9c7ae', (.8, .8))
    ob(a, curve([(520, 228), (522, 206), (532, 194), (548, 192), (560, 200), (558, 216), (548, 230), (534, 236)]), K, KD, (518, 236), (544, 200), KL, (560, 188), (544, 208))
    for i in range(4): st(a, [(534+i*2, 220-i*6), (550+i*2, 219-i*6.4), (566+i, 212-i*6)], 8.2, K, (1, .7)); st(a, [(540+i*2, 215.6-i*6), (551+i*2, 215-i*6.4), (562+i, 209.6-i*6)], 1.6, KL, (.2, .2), .65)
    st(a, [(528, 210), (532, 192), (544, 181)], 8.6, K, (1, .7)); a.add(fill(E(544, 181.4, 3, 2.4), '#d9a888'))

#: name: what draws it, and its box in the measures of the bed: x, y, width, height. him.ts has the same.
def of(f): return lambda a: a.group(f'transform="translate({AT[0]} {AT[1]})"', lambda: f(a))
HIM = {
    'bed-back': (bed_back, (40, 280, 1130, 600), 1.1), 'bed-front': (bed_front, (30, 420, 1130, 460), 1.25),
    'him-body': (of(his_body), (740, 310, 230, 270), 1.7), 'him-guitar': (of(his_guitar), (705, 400, 320, 190), 1.7), 'him-sleeve': (of(his_sleeve), (896, 388, 90, 120), 1.7), 'him-slide': (of(his_slide), (876, 430, 70, 72), 1.9),
    'him-arm': (of(his_upper_arm), (718, 392, 106, 122), 1.7), 'him-hand': (of(his_hand), (720, 462, 146, 70), 1.9), 'him-point': (of(his_point), (572, 362, 262, 154), 1.9), 'him-harp': (of(his_harp), (774, 330, 210, 196), 1.9), 'him-cup': (of(his_cup), (700, 334, 136, 186), 1.9),
}
def piece(name):
    f, (x, y, w, h), k = HIM[name]; a = Sheet(w, h, 65); SIZE[name] = k; a.group(f'transform="translate({-x} {-y})"', lambda: f(a)); return a

#: His faces, in the order of him.ts
FACES = [('shut', 0), ('shut', 1), ('shut', 2), ('shut', 3), ('low', 0), ('low', 1), ('open', 0), ('open', 2)]
HEAD = (772, 222, 140, 172)
def him_head():
    a = Sheet(HEAD[2]*4, HEAD[3]*2, 65)
    for i, face_of in enumerate(FACES): random.seed(66); a.group(f'transform="translate({(i % 4)*HEAD[2]+AT[0]-HEAD[0]} {(i//4)*HEAD[3]+AT[1]-HEAD[1]})"', lambda: his_head(a, *face_of))
    return a

# ───────── The Saturday night, pose by pose. In centimetres, with the ground at 232 ─────────
def poses(w, n, seed, f):
    """`f` draws them at that moment of the turn, from 0 to 1. Always with the same dice, so that only what moves changes."""
    a = Sheet(w*6, 244*math.ceil(n/6), seed)
    for i in range(n): random.seed(seed); a.group(f'transform="translate({(i % 6)*w} {(i//6)*244})"', lambda: f(a, i/n))
    return a
turn = lambda t, late=0: math.sin(2*math.pi*(t+late))
def step(t, long=20, high=9):
    """A foot while walking: on the ground it goes back, and in the air it comes forward"""
    t %= 1
    if t < .6: return (long*(1-t/.3), 0)
    u = (t-.6)/.4; return (-long+2*long*(u*u*(3-2*u)), -high*math.sin(math.pi*u))
def walk(t, long=20): return step(t, long), step(t+.5, long)
rise = lambda t: -2.2*abs(math.sin(2*math.pi*(t+.05)))

def strollers2():
    """Arm in arm, in no hurry"""
    def f(a, t):
        y = 232+rise(t); s = turn(t, .1)
        gent(a, 78, y, 1.1, SKINS[1], '#3c3a44', 1, walk(t, 17), ((10, -112), (22, -100)), ((-15-s*5, -112), (-10-s*13, -89)), hat=('#45424e', '#d9cdb8'), tie='#8c3436', smile=.5, tilt=s*1.2, lean=2)
        lady(a, 131, 232+rise(t+.5), 1.1, SKINS[3], '#b04a4a', 1, walk(t+.5, 12), ((13+s*3, -110), (17+s*11, -90)), ((-12, -112), (-22, -102)), swing=4+s*7, long=True, smile=.8, tilt=-3-s*1.5)
    return poses(210, 24, 105, f)
def walker():
    """Alone, with his coat open and somewhere to go"""
    def f(a, t):
        s = turn(t, .1); gent(a, 66, 232+rise(t), 1.1, SKINS[0], '#7a2a30', 1, walk(t, 21), ((-8+s*9, -113), (-2+s*22, -92)), ((-8-s*9, -113), (-2-s*21, -92)), hat=('#8c3a3a', '#f0d9a8'), tie='#f0d9a8', lean=5, tilt=s, smile=.6, coat=True)
    return poses(134, 24, 106, f)
def friends():
    """Two friends arriving, with their furs on"""
    def f(a, t):
        s = turn(t, .1)
        lady(a, 62, 232+rise(t), 1.1, SKINS[1], '#5f3f6a', 1, walk(t, 15), ((8-s*5, -108), (17-s*9, -95)), hat='#7d5688', fur='#a98a72', smile=.5, tilt=3+s*2, swing=s*6)
        lady(a, 128, 232+rise(t+.3), 1.08, SKINS[2], '#2f6a68', 1, walk(t+.3, 15), ((12+s*3, -108), (6+s*6, -92)), hat='#3d8580', fur='#e6d8c0', smile=.9, tilt=-7+s*2, swing=-s*6)
    return poses(196, 24, 107, f)
def dancers2():
    """Two who know how to jitterbug: together, and out to the end of their arms, in two beats"""
    def f(a, t):
        o = .5+.5*math.cos(2*math.pi*t); b = abs(math.sin(2*math.pi*t)); s = turn(t)   # o is 1 when they are far from each other
        gx, lx = 112-o*10, 178+o*22; gy, ly = 232-b*2.4, 232-b*3.4; hx, hy = (gx+lx)/2, 232-128+o*6-(1-o)*16   # where their hands meet
        k1, k2 = 1.1, 1.08; arm = lambda x, y, k, q: ((hx-x)*q/k, (hy-y)/k)
        g, l = arm(gx, gy, k1, 1), arm(lx, ly, k2, -1)
        lady(a, lx, ly, k2, SKINS[2], '#d3a23e', -1, ((-14-s*8, -max(0, s)*17), (9-s*5, -max(0, -s)*13)), ((l[0]*.5+1, -124+(1-o)*4), l), ((-20-o*4, -126+s*5), (-32-o*4, -142-o*14)), swing=-10-s*22, lean=-2-o*9, tilt=-6-s*4, smile=.9)
        gent(a, gx, gy, k1, SKINS[0], '#35506b', 1, ((-20+s*7, -max(0, -s)*9), (16+s*6, -max(0, s)*10)), ((g[0]*.46-1, -119+(1-o)*3), g), ((-23-o*3, -124), (-34-o*6, -104-(1-o)*16)), hat=('#4a5f74', '#1f2a3a'), tie='#e2a93c', lean=-2-o*7, tilt=4+s*4, smile=.9)
    return poses(300, 24, 101, f)
def band2():
    """The music comes out to the door: a trumpet, and a guitar held like a friend"""
    def f(a, t):
        s, c = turn(t), turn(t, .25); b = max(0, turn(t*2))
        gent(a, 84, 232, 1.1, SKINS[3], '#c9bda2', 1, ((-12, 0), (14, -b*3)), ((18, -132-s*3), (22, -157-s*4)), ((6, -128), (28, -152-s*4)), tie='#2a2430', lean=-5-s*3, tilt=-9-s*4, eyes='shut', smile=.1)
        a.add(f'<g transform="translate(-9 25) rotate({-s*4:.2f} 92 30)">'); st(a, [(116, 30), (142, 24), (158, 20)], 3.6, '#f0c65a', (1, 1)); ob(a, curve([(152, 17), (172, 6), (177, 15), (176, 27), (155, 24)]), '#f6d37a', '#8a5c26', (150, 30), (170, 8), '#fff4c8', (180, 4), (166, 16)); st(a, [(122, 32), (128, 39), (144, 35), (148, 26)], 2.6, '#d9a43f', (1, 1)); [st(a, [(130+i*5, 21-i+(1.8 if int(t*8) % 3 == i else 0)), (131+i*5, 30-i)], 2.2, '#ffe9a8', (1, 1)) for i in range(3)]; a.add('</g>')
        x = 206+c*1.5; gent(a, x, 232, 1.1, SKINS[0], '#4f3a5c', -1, ((-10, 0), (12, -max(0, -turn(t*2))*3)), ((16, -108), (4, -96)), ((-24, -116), (-35, -107)), hat=('#5f4a70', '#e2a93c'), tie='#e2a93c', lean=c*2, tilt=8+c*4, eyes='shut', smile=.5)
        guitar(a, x-2, 136, .42, 66, '#c9803f', '#5b2d22'); S = SKINS[0]; P = place(x, 232, 1.1, 0, -1); d = mix('#4f3a5c', '#1a1422', .5); v = s*5; st(a, [P(-11, -139), P(14, -112), P(6, -97+v)], 15, '#4f3a5c', (.9, .6)); st(a, [P(-8, -132), P(16, -110), P(7, -98+v)], 1.6, d, (.2, .2)); hand(a, P, 1.1, S, 3, -94+v); hand(a, P, 1.1, S, -36+c*2, -106-c)
    return poses(286, 18, 104, f)
def deals2():
    """Three men and a deal, under their hats: one offers, another thinks it over, and they shake hands on it"""
    def f(a, t):
        s, c = turn(t), turn(t, .25); g = max(0, s)   # they shake in the first half, and talk in the second
        gent(a, 158, 218, 1.02, SKINS[3], '#6d4a3a', 1, ((-8, 0), (9, 0)), ((6, -112), (18+c*2, -128-g*5)), hat=('#7d5b45', '#2f1f24'), tie='#5f7f80', tilt=4+c*6, smile=.3)
        up = abs(turn(t*2))*g*5; gent(a, 100, 232, 1.1, SKINS[1], '#4a5a3c', 1, ((-9, 0), (12, 0)), ((18, -118), (40, -106-up)), ((-16, -116), (-7-max(0, -s)*16, -92-max(0, -s)*22)), hat=('#5d6e4a', '#f0d9a8'), tie='#f0d9a8', lean=3+s*1.5, tilt=c*4, smile=.8, coat=True)
        gent(a, 216, 232, 1.1, SKINS[2], '#8d8878', -1, ((-10, 0), (11, 0)), ((18, -118), (40, -106-up)), ((-14, -118), (6, -124)), hat=('#a69d86', '#2a2430'), tie='#7a2a30', lean=2-s*1.5, tilt=-c*4, smile=.6)
    return poses(300, 24, 102, f)

MOVING = {**{n: (lambda n=n: piece(n)) for n in HIM}, 'him-head': him_head, 'night-strollers': strollers2, 'night-walker': walker, 'night-friends': friends, 'night-dancers': dancers2, 'night-band': band2, 'night-deals': deals2}
SIZE.update({'him-head': 2, **{f'night-{n}': 1.36 for n in ('strollers', 'walker', 'friends', 'dancers', 'band', 'deals')}})

if __name__ == '__main__': main(MOVING)
