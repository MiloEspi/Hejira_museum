"""The second half of "Black Crow": the night with its four bright things, the bathroom, the open sky and the frozen lake.
black-crow.py runs it ("late" and "ice"): it lends its tools, and puts these cut-outs in sheets of their own, that are loaded later."""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from __main__ import B, C, E, R, RB, brush, curve, fill, ob, poly
from black_crow_ground import lay, noise, ramp, rgb

CELLS = []
def cell(w, h, seed=3):
    def keep(f): CELLS.append((f.__name__, w, h, seed, f)); return f
    return keep
def cut_out(a, w, h, holes):
    """Holes that let you see what is behind"""
    a.body = [f'<mask id="hole" maskUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><rect width="{w}" height="{h}" fill="#fff"/>' + ''.join(f'<path d="{d}" fill="#000"/>' for d in holes) + '</mask><g mask="url(#hole)">'] + a.body + ['</g>']

# ───────── Lights ─────────
def halo(a, color):
    """Without grain, because it is seen from very near and from very far: the page puts it on"""
    a.defs.append(f'<radialGradient id="halo"><stop stop-color="{color}" stop-opacity=".95"/><stop offset=".3" stop-color="{color}" stop-opacity=".5"/><stop offset=".65" stop-color="{color}" stop-opacity=".14"/><stop offset="1" stop-color="{color}" stop-opacity="0"/></radialGradient>')
    a.add('<circle cx="128" cy="128" r="124" fill="url(#halo)"/>')
@cell(256, 256)
def glow(a): halo(a, '#ffc873')
@cell(256, 256)
def glow_blue(a): halo(a, '#74e0dc')
@cell(256, 256)
def glow_red(a): halo(a, '#ff7a55')
@cell(200, 260)
def spill(a):
    """The light of two windows, lying on the grass"""
    for x in (20, 108): d = poly([(x + 8, 6), (x + 64, 6), (x + 84, 240), (x - 12, 240)]); a.add(fill(d, '#ffcf7e', 'opacity=".25"')); a.shade(d, '#ffe2a0', (x, 0), (x, 236), 1)
@cell(160, 300)
def beam(a):
    for x in (48, 112): a.shade(poly([(x - 8, 292), (x + 8, 292), (x + 42, 6), (x - 42, 6)]), '#fff0c4', (x, 296), (x, 20), .95)
@cell(300, 340)
def skylight(a):
    ob(a, B(10, 10, 280, 320, 2), '#d9cbb0', '#5b4a52', (10, 10, 280, 320), '#fffaea'); a.add(fill(B(34, 34, 232, 272), '#ffdf9a')); a.shade(B(34, 34, 232, 272), '#fffbe8', (60, 40), (220, 300), .95)
    a.add(brush([(150, 30), (151, 170), (150, 310)], 12, '#8a7264', taper=(1, 1)), brush([(30, 170), (150, 171), (270, 170)], 12, '#8a7264', taper=(1, 1)))

# ───────── Four yards, and what shines in them ─────────
LW, LH = 680, 760
def leaves(a, n, tones, edge=70):
    """Bushes all around, so that the yard is a place where you go down"""
    for i in range(n):
        side = i % 4; x, y = [(R(0, LW), R(8, edge)), (R(0, LW), LH - R(8, edge)), (R(8, edge), R(0, LH)), (LW - R(8, edge), R(0, LH))][side]; q = R(16, 40); c = C(tones)
        for k in range(7): t = R(0, 6.28); a.add(brush([(x, y), (x + math.cos(t) * q * .6, y + math.sin(t) * q * .6), (x + math.cos(t + .3) * q, y + math.sin(t + .3) * q)], q * .5, c, taper=(.8, .05)))
@cell(LW, LH, 5)
def yard_song(a):
    """Behind a club: bricks, and a string of bulbs across"""
    a.add(fill(B(8, 8, LW - 16, LH - 16, 3), '#6b4a46'))
    for row in range(24):
        for i in range(12): x = i * 60 - (row % 2) * 30 + 6; y = row * 31 + 10; a.add(fill(B(x, y, 54, 26, 1.6), C(['#8d6156', '#7c544d', '#9a6e5e', '#84594f', '#6f4c49']), f'opacity="{R(.75, 1):.2f}"'))
    a.shade(B(8, 8, LW - 16, LH - 16), '#33222f', (LW, LH), (LW * .2, LH * .2), .9); leaves(a, 42, ['#35544b', '#4d6f58', '#263d3f'], 44)
    for p in ([(20, 150), (230, 214), (450, 190), (664, 96)], [(20, 610), (220, 668), (440, 660), (664, 560)]): a.add(brush(p, 4, '#231b25', taper=(1, 1)))
@cell(LW, LH, 6)
def yard_man(a):
    """A lawn with a blanket for two"""
    a.add(fill(B(8, 8, LW - 16, LH - 16, 3), '#58734f'))
    for _ in range(520): x, y = R(20, LW - 20), R(20, LH - 20); a.add(brush([(x, y), (x + R(-4, 4), y - 9), (x + R(-9, 9), y - R(15, 24))], 3.6, C(['#6d8a5c', '#48634a', '#83a06c', '#3b554a']), taper=(1, .1)))
    d = poly([(122, 108), (566, 90), (584, 664), (140, 684)]); a.add(fill(poly([(132, 122), (578, 104), (596, 680), (152, 700)]), '#26302c', 'opacity=".5"')); ob(a, d, '#a8453c', '#4f2230', (122, 90, 460, 590), '#d8806a', .7, .6)
    for i in range(7): x = 158 + i * 62; a.add(brush([(x, 116), (x + 8, 390), (x + 15, 656)], 15, C(['#efe0bd', '#e0a84c', '#efe0bd']), 'opacity=".92"', taper=(1, 1)))
    for i in range(5): y = 176 + i * 104; a.add(brush([(146, y + 5), (350, y), (560, y - 8)], 10, '#5b2a38', 'opacity=".55"', taper=(1, 1)))
    for x in range(146, 580, 13): a.add(brush([(x, 678), (x + 2, 690), (x + R(-4, 6), 704)], 4, '#efe0bd'))
    # the place beside him is empty: there is only a cushion
    ob(a, curve([(392, 140), (540, 130), (552, 196), (546, 246), (402, 254), (390, 198)]), '#e9dcc0', '#9a7c70', (390, 130, 160, 124), '#fffaea'); leaves(a, 36, ['#35544b', '#4d6f58', '#2b4540'], 48)
@cell(LW, LH, 7)
def yard_prize(a):
    """The side of a pool, lit from under the water"""
    a.add(fill(B(8, 8, LW - 16, LH - 16, 3), '#b3a590'))
    for row in range(8):
        for i in range(7): a.add(fill(B(14 + i * 94, 14 + row * 92, 89, 87, 1.5), C(['#c4b69e', '#b8a992', '#cbbda6', '#ad9e8a']), 'opacity=".9"'))
    a.shade(B(8, 8, LW - 16, LH - 16), '#4f4656', (LW, LH), (LW * .3, LH * .3), .7); d = curve([(40, 300), (60, 90), (200, 40), (360, 76), (420, 190), (372, 330), (388, 480), (330, 660), (180, 716), (56, 620)]); a.add(fill(d, '#f0e6cf', 'stroke="#f0e6cf" stroke-width="26"')); a.add(fill(d, '#3fb0b4')); a.shade(d, '#b9f4e4', (150, 120), (330, 560), .95); a.shade(d, '#1f6f86', (60, 720), (220, 420), .9)
    a.add(f'<clipPath id="pool"><path d="{d}"/></clipPath><g clip-path="url(#pool)">')
    for _ in range(46): x, y = R(40, 400), R(60, 700); q = R(16, 44); a.add(brush([(x - q, y + R(-8, 8)), (x - q * .2, y - R(4, 12)), (x + q * .3, y + R(2, 10)), (x + q, y + R(-10, 6))], R(3, 7), C(['#e6fff2', '#8be0d6', '#d0fbe8']), f'opacity="{R(.45, .95):.2f}"'))
    a.add('</g>')
    leaves(a, 14, ['#35544b', '#4d6f58'], 30)
@cell(LW, LH, 8)
def yard_drug(a):
    """A terrace of boards, when the party is almost over"""
    a.add(fill(B(8, 8, LW - 16, LH - 16, 3), '#4f3a3c'))
    for i in range(17): y = 12 + i * 43.4; ob(a, B(12, y, LW - 24, 39, 1), C(['#806055', '#8d6a5b', '#75574f', '#98745f']), '#4a3438', (12, y, LW, 39), '#b28c70', .5, .35); a.add(brush([(30, y + 20), (340, y + R(14, 26)), (650, y + 20)], 2, '#4f3a3c', 'opacity=".6"'))
    for x, y, c in ((96, 120, '#a8453c'), (586, 240, '#33566a'), (110, 640, '#d09a44')): a.add(fill(E(x + 12, y + 14, 70), '#1f1620', 'opacity=".5"')); ob(a, E(x, y, 70, 68, 12, .03), c, '#2b1b26', (x - 70, y - 70, 140, 140), '#f0d9b0', .8, .5); a.add(fill(E(x - 2, y - 2, 9), '#2b1b26'))
    leaves(a, 30, ['#35544b', '#4d6f58', '#263d3f'], 40)
@cell(360, 900, 5)
def guitar(a):
    """A guitar in its open case, seen from above"""
    case = curve([(180, 12), (222, 24), (232, 120), (234, 330), (290, 372), (318, 450), (298, 540), (334, 640), (340, 760), (290, 862), (180, 888), (70, 862), (20, 760), (26, 640), (62, 540), (42, 450), (70, 372), (126, 330), (128, 120), (138, 24)])
    a.add(fill(case, '#16121b', 'transform="translate(12 14)" opacity=".55"')); ob(a, case, '#2c2632', '#0f0c14', (20, 12, 320, 876), '#6f6680')
    inner = curve([(180, 34), (208, 42), (212, 130), (214, 346), (272, 388), (294, 452), (276, 542), (308, 640), (314, 756), (270, 838), (180, 862), (90, 838), (46, 756), (52, 640), (84, 542), (66, 452), (88, 388), (146, 346), (148, 130), (152, 42)]); ob(a, inner, '#a83a44', '#4f1a30', (46, 34, 270, 828), '#dd7a70')
    body = curve([(180, 384), (238, 396), (268, 452), (250, 540), (286, 638), (290, 742), (246, 812), (180, 828), (114, 812), (70, 742), (74, 638), (110, 540), (92, 452), (122, 396)]); a.add(fill(body, '#4f1a30', 'transform="translate(9 11)" opacity=".6"')); ob(a, body, '#d99a4e', '#8a4a2c', (70, 384, 220, 444), '#ffdf9a')
    for i in range(12): x = 96 + i * 15; a.add(brush([(x, 430), (x + 3, 620), (x - 2, 800)], 2, '#b87a3c', 'opacity=".5"'))
    a.add(fill(E(180, 566, 45), '#7a3f28'), fill(E(180, 566, 37), '#24161c'), fill(E(180, 566, 41), 'none', 'stroke="#fbf0d0" stroke-width="3"'), fill(curve([(214, 590), (252, 612), (258, 680), (226, 690), (206, 640)]), '#4f2a24')); ob(a, RB(126, 712, 108, 22, 6), '#4a2a24', '#1f1016', (126, 712, 108, 22), '#8a5a44')
    ob(a, B(163, 118, 34, 400, 1), '#5b3a30', '#2b1820', (163, 118, 34, 400), '#8a6250')
    for i in range(14): y = 142 + 340 * (1 - .93 ** i) / .64; a.add(brush([(163, y), (180, y), (197, y)], 2.8, '#ead9a8', taper=(1, 1)))
    ob(a, curve([(180, 42), (200, 48), (204, 90), (198, 122), (162, 122), (156, 90), (160, 48)]), '#4a2a24', '#1f1016', (156, 42, 48, 80), '#9a6a50')
    for y in (60, 82, 104):
        for s in (-1, 1): a.add(fill(E(180 + s * 31, y, 8, 6), '#fff3c4'), brush([(180 + s * 24, y), (180 + s * 19, y), (180 + s * 14, y)], 4, '#e0c070', taper=(1, 1)))
    for i in range(6): x = 167 + i * 5.2; a.add(brush([(x, 92), (x, 400), (x - 2 + i * .6, 722)], 1.7, '#fdf3d6', taper=(1, 1)))
@cell(250, 250, 5)
def record(a):
    a.add(fill(E(134, 138, 108), '#0d0a12', 'opacity=".5"'), fill(E(125, 125, 108, n=24), '#1d1922')); a.shade(E(125, 125, 108, n=24), '#8f93ac', (40, 40), (125, 125), .8); a.shade(E(125, 125, 108, n=24), '#8f93ac', (212, 212), (130, 130), .55)
    for q in range(46, 106, 8): a.add(f'<circle cx="125" cy="125" r="{q}" fill="none" stroke="#3f3a4c" stroke-width="1.8"/>')
    a.add(fill(E(125, 125, 37), '#d8654a'), fill(E(125, 125, 25), '#f0c46a'), fill(E(125, 125, 4), '#1d1922'))
@cell(480, 900, 5)
def man(a):
    """A man lying on his back, with his hat on his face: he could be anybody"""
    sh = curve([(210, 60), (300, 110), (320, 300), (300, 560), (310, 860), (160, 870), (120, 560), (110, 300), (130, 120)]); a.add(fill(sh, '#2b1620', 'transform="translate(18 20)" opacity=".45"'))
    for p in ([(176, 470), (160, 640), (150, 812)], [(236, 470), (258, 640), (262, 816)]): a.add(brush(p, 82, '#41566e', taper=(.95, .62))); a.add(brush([(x - 14, y) for x, y in p], 20, '#7d98ac', 'opacity=".7"', taper=(.6, .4)), brush([(x + 22, y) for x, y in p], 16, '#273447', 'opacity=".8"', taper=(.6, .4)))
    for x, s in ((146, -1), (266, 1)): ob(a, curve([(x - 26, 806), (x + 26, 806), (x + 28 + s * 8, 856), (x + 10 + s * 22, 892), (x - 14 + s * 20, 890), (x - 28 + s * 6, 850)]), '#7a4a30', '#33202a', (x - 30, 806, 60, 86), '#c08a5c')
    # one arm under his head, and the other open over the empty place
    a.add(brush([(140, 250), (62, 200), (70, 116), (150, 96)], 52, '#e9e0cb', taper=(.9, .6))); a.add(brush([(266, 252), (352, 292), (420, 262)], 54, '#e9e0cb', taper=(.95, .7)), brush([(408, 268), (440, 250), (470, 226)], 28, '#c98f6c', taper=(.9, .5)))
    for dx, dy in ((8, -12), (12, 0), (6, 12)): a.add(brush([(456, 236), (468 + dx * .5, 224 + dy), (474 + dx * .2, 214 + dy * 1.5)], 9, '#c98f6c', taper=(1, .5)))
    shirt = curve([(206, 190), (286, 214), (304, 300), (284, 420), (290, 500), (206, 512), (124, 500), (130, 420), (110, 300), (126, 214)]); ob(a, shirt, '#e9e0cb', '#8d8496', (110, 190, 194, 320), '#fffdf0'); a.add(fill(poly([(182, 196), (232, 196), (210, 330)]), '#c98f6c'), brush([(184, 200), (198, 270), (210, 334)], 6, '#a89c9c'), brush([(232, 200), (222, 270), (210, 334)], 6, '#a89c9c'))
    for y in (360, 400, 440, 480): a.add(fill(E(210, y, 4), '#8d8496'))
    a.add(brush([(126, 496), (208, 510), (288, 496)], 22, '#5b3a2c', taper=(1, 1))); ob(a, RB(190, 490, 38, 30, 6), '#f4d98c', '#9a6a34', (190, 490, 38, 30), '#fffbe0')
    a.add(fill(E(208, 126, 62, 70), '#4a2f26')); [a.add(brush([(208, 130), (208 + 50 * math.cos(t), 126 + 56 * math.sin(t)), (208 + 70 * math.cos(t + .2), 126 + 78 * math.sin(t + .2))], 15, C(['#5b3d30', '#3b2620']), taper=(1, .1))) for t in [i * .45 for i in range(14)]]
    a.add(fill(E(214, 136, 76, 70), '#2b1620', 'opacity=".5"')); ob(a, E(206, 126, 76, 68, 14, .02), '#c8a468', '#6b4434', (130, 58, 152, 136), '#f6e0a8'); ob(a, E(204, 122, 42, 38), '#d6b578', '#7d5238', (162, 84, 84, 76), '#fff0c4'); a.add(fill(E(204, 122, 43, 39), 'none', 'stroke="#5b2a38" stroke-width="8"'))
    a.add(brush([(398, 282), (409, 264), (404, 244)], 15, '#6b4434', taper=(1, 1)), fill(E(405, 263, 15), '#f4d98c'), fill(E(405, 263, 10), '#fffdf0'))
@cell(380, 620, 5)
def prize(a):
    """A gold cup that has fallen over, on a towel"""
    d = poly([(24, 40), (348, 26), (360, 588), (36, 600)]); a.add(fill(d, '#3b3040', 'transform="translate(10 12)" opacity=".45"')); ob(a, d, '#e9e4d6', '#8f8f9f', (24, 26, 336, 574), '#fffdf4'); [a.add(brush([(40, y), (190, y - 6), (338, y - 10)], 13, '#d8654a', taper=(1, 1))) for y in (78, 104, 560)]
    a.add('<g transform="rotate(-24 190 310)">', fill(curve([(112, 130), (280, 130), (262, 300), (206, 360), (214, 440), (262, 480), (130, 480), (180, 440), (186, 360), (130, 300)]), '#3b3040', 'transform="translate(16 20)" opacity=".5"'))
    for s in (-1, 1): a.add(brush([(190 + s * 66, 150), (190 + s * 128, 150), (190 + s * 118, 232), (190 + s * 54, 274)], 17, '#c8892e', taper=(.9, .7)), brush([(190 + s * 68, 146), (190 + s * 122, 148), (190 + s * 112, 222)], 6, '#ffe9a0', taper=(.8, .4)))
    cup = curve([(108, 122), (190, 112), (272, 122), (268, 220), (240, 300), (206, 336), (174, 336), (140, 300), (112, 220)]); ob(a, cup, '#e9b23e', '#8a5420', (108, 112, 164, 224), '#fff3b0'); a.add(fill(E(190, 124, 80, 20), '#8a5420'), fill(E(190, 121, 80, 17), 'none', 'stroke="#fff3b0" stroke-width="6"'), brush([(138, 160), (146, 230), (170, 296)], 15, '#fffbe0', taper=(.3, .1)), brush([(232, 170), (226, 236), (206, 300)], 8, '#b87424'))
    ob(a, curve([(176, 330), (204, 330), (202, 376), (214, 420), (166, 420), (178, 376)]), '#d99e34', '#7a4a20', (166, 330, 48, 90), '#ffe9a0'); ob(a, RB(140, 416, 100, 60, 8), '#4a3038', '#1f141c', (140, 416, 100, 60), '#8a6468'); a.add(fill(RB(156, 430, 68, 30, 4), '#f0cf7a'), brush([(164, 441), (190, 440), (216, 441)], 3, '#7a4a20'), brush([(168, 450), (190, 450), (212, 450)], 3, '#7a4a20'), '</g>')
@cell(600, 600, 5)
def table(a):
    """A round table. On it there is a small mirror, with white powder, and in the mirror there is the crow"""
    a.add(fill(E(322, 326, 262), '#140d16', 'opacity=".5"')); ob(a, E(300, 300, 262, n=24), '#6b4434', '#2b1820', (40, 40, 520, 520), '#b8805c'); a.add(fill(E(300, 300, 248, n=24), 'none', 'stroke="#d09a6c" stroke-width="5" opacity=".6"')); [a.add(brush([(70 + i * 10, 200 + i * 42), (300, 190 + i * 44), (530 - i * 10, 204 + i * 42)], 3, '#4a2a26', 'opacity=".6"')) for i in range(6)]
    a.add('<g transform="rotate(-11 300 300)">', fill(B(184, 166, 252, 270), '#140d16', 'opacity=".5"')); ob(a, B(170, 150, 252, 270, 1), '#d8c08a', '#6b4a34', (170, 150, 252, 270), '#fff3c4'); m = B(186, 166, 220, 238); ob(a, m, '#7fa6bc', '#33506c', (186, 166, 220, 238), '#eafaf6')
    crow = curve([(296, 214), (304, 236), (322, 246), (360, 232), (392, 252), (376, 262), (384, 276), (360, 274), (362, 288), (336, 282), (312, 286), (306, 318), (316, 336), (296, 332), (276, 336), (286, 318), (280, 286), (256, 282), (230, 288), (232, 274), (208, 276), (216, 262), (200, 252), (232, 232), (270, 246), (288, 236)]); a.add(fill(crow, '#1b1722', 'opacity=".92"'))
    a.add(fill(poly([(190, 220), (246, 168), (276, 168), (190, 250)]), '#fffdf4', 'opacity=".5"'))
    for i, l in enumerate((74, 82, 52)): a.add(brush([(206 + i * 4, 348 + i * 17), (206 + l * .55, 345 + i * 17), (206 + l * 1.3, 347 + i * 17)], 9, '#fffef8', taper=(.5, .3)))
    for _ in range(40): a.add(fill(E(R(200, 330), R(338, 394), R(.8, 2.2)), '#fffef8'))
    a.add(brush([(342, 394), (368, 356), (392, 316)], 15, '#8fae84', taper=(1, 1)), brush([(338, 390), (364, 352), (388, 312)], 4, '#dcebc8', taper=(1, 1)), '</g>')
    for x, y, c in ((470, 214, '#d99a4e'), (452, 418, '#b8503c')): a.add(fill(E(x + 10, y + 12, 40), '#140d16', 'opacity=".5"'), fill(E(x, y, 40), '#dfe9e4', 'opacity=".75"'), fill(E(x, y, 31), c), fill(E(x - 9, y - 9, 11, 8), '#fff6d8')); a.add(f'<circle cx="{x}" cy="{y}" r="39" fill="none" stroke="#fffdf4" stroke-width="4"/>')
    ob(a, E(128, 372, 44), '#8f979c', '#3f4450', (84, 328, 88, 88), '#eef0ea'); a.add(fill(E(128, 372, 32), '#5b5560')); [a.add(brush([(128 + R(-18, 18), 372 + R(-16, 16)), (128 + R(-20, 20), 372 + R(-16, 16)), (128 + R(-24, 24), 372 + R(-20, 20))], 9, C(['#f3ecd9', '#d99a4e']), taper=(1, 1))) for _ in range(5)]

# ───────── The bathroom, at the height of a person ─────────
MIRROR, WINDOW = (330, 190, 660, 800), (1290, 150, 480, 700)
@cell(2042, 1400, 5)
def wall(a):
    a.add(fill(B(0, 0, 2042, 1400), '#9fb5a8'))
    for row in range(12):
        for i in range(17): a.add(fill(B(i * 124 - 20 + 3, row * 118 - 8 + 3, 118, 112, 1.5), C(['#a9bfb1', '#9db4a7', '#b1c5b6', '#a3b9ac', '#96ada2']), f'opacity="{R(.6, 1):.2f}"'))
    a.shade(B(0, 0, 2042, 1400), '#3f5a66', (0, 1400), (900, 300), .85); a.shade(B(0, 0, 2042, 1400), '#33485c', (0, 0), (620, 420), .6); a.glow((1530, 560), 760, '#ffd9a8', .7, 700)
    for _ in range(36): x, y = R(40, 2000), R(40, 1300); a.add(brush([(x, y), (x + R(-3, 3), y + R(20, 50)), (x + R(-5, 5), y + R(60, 120))], R(3, 6), '#dbe8df', f'opacity="{R(.25, .6):.2f}"', taper=(.2, .9)))
    for (x, y, w, h), q in ((MIRROR, 34), (WINDOW, 40)): a.add(fill(B(x - q + 16, y - q + 22, w + 2 * q, h + 2 * q), '#2c3b48', 'opacity=".45"')); ob(a, B(x - q, y - q, w + 2 * q, h + 2 * q, 2), '#ece0c8', '#93807c', (x - q, y - q, w + 2 * q, h + 2 * q), '#fffdf0'); a.add(fill(B(x - 8, y - 8, w + 16, h + 16, 1), '#8f7c74'))
    x, y, w, h = WINDOW; a.add(fill(B(x, y, w, h), '#ece0c8')); ob(a, B(x - 74, y + h + 34, w + 148, 46, 2), '#f3e8d2', '#93807c', (x - 74, y + h + 34, w + 148, 46), '#fffdf0')
    # the lamp over the mirror, that forgives nothing
    ob(a, RB(560, 62, 200, 34, 12), '#a9b0b2', '#4f5866', (560, 62, 200, 34), '#eef0ea'); [(a.glow((q, 118), 120, '#fff3c4', .9), a.add(fill(E(q, 118, 24, 28), '#fffdf0'))) for q in (600, 660, 720)]
    bars = [B(x, y, w / 2 - 9, h * .46), B(x + w / 2 + 9, y, w / 2 - 9, h * .46), B(x, y + h * .46 + 18, w / 2 - 9, h * .54 - 18), B(x + w / 2 + 9, y + h * .46 + 18, w / 2 - 9, h * .54 - 18)]; cut_out(a, 2042, 1400, [B(*MIRROR)] + bars)
@cell(2042, 460, 6)
def sink(a):
    """The shelf and the basin, nearer than the wall"""
    ob(a, B(0, 96, 2042, 66, 2), '#f0e6d2', '#9a8a88', (0, 96, 2042, 66), '#fffdf0'); a.add(fill(B(0, 160, 2042, 26), '#33485c', 'opacity=".4"'))
    d = curve([(300, 150), (660, 136), (1040, 150), (1052, 200), (960, 340), (820, 434), (660, 455), (500, 434), (380, 340), (290, 200)]); ob(a, d, '#ece4d4', '#8a8a96', (290, 136, 760, 328), '#fffef6'); q = curve([(346, 168), (660, 156), (996, 168), (940, 196), (660, 206), (400, 196)]); a.add(fill(q, '#9aa6aa')); a.shade(q, '#4f6070', (660, 150), (660, 210), .8)
    a.add(brush([(660, 132), (658, 60), (676, 24), (720, 20), (738, 54), (736, 84)], 30, '#9aa6ae', taper=(1, .8)), brush([(652, 128), (650, 60), (668, 26), (710, 18)], 8, '#f6faf6', taper=(.7, .4))); [ob(a, curve([(q - 30, 124), (q + 30, 124), (q + 22, 84), (q, 74), (q - 22, 84)]), '#a9b4ba', '#4f5b68', (q - 30, 74, 60, 50), '#f6faf6') for q in (560, 800)]
    for x, c, t in ((1150, '#c04a36', -.2), (1178, '#3f6f96', .16)): a.add(brush([(x, 90), (x + t * 60, 40), (x + t * 110, 6)], 11, c, taper=(1, 1)))
    ob(a, curve([(1122, 34), (1206, 34), (1200, 104), (1128, 104)]), '#bcd6d4', '#5f8590', (1122, 34, 84, 70), '#f6fffa', .8); ob(a, curve([(1264, 52), (1352, 52), (1362, 78), (1350, 104), (1266, 104), (1254, 78)]), '#d8735a', '#7a2f38', (1254, 52, 108, 52), '#ffc0a0'); ob(a, B(1290, 18, 36, 34), '#f3e8d2', '#93807c', (1290, 18, 36, 34), '#fffdf0')
    a.add(brush([(1420, 102), (1500, 90), (1600, 100), (1640, 104)], 26, '#dfe5da', taper=(.5, .5)), brush([(1430, 96), (1510, 84), (1600, 92)], 8, '#a9bfb8')); ob(a, curve([(140, 20), (196, 20), (204, 60), (200, 104), (136, 104), (132, 60)]), '#8a9c6a', '#3f5040', (132, 20, 72, 84), '#dfe6b0')
@cell(900, 1000, 5)
def fogged(a):
    """What the mirror gives back: a tired shape behind the steam, and no face"""
    a.glow((450, 420), 420, '#8fa9b0', .8, 460); coat = curve([(450, 560), (600, 610), (740, 690), (800, 860), (820, 1000), (80, 1000), (100, 860), (160, 690), (300, 610)]); a.add(fill(coat, '#3b3246')); a.shade(coat, '#8d86a0', (140, 620), (430, 860), .7); a.shade(coat, '#17131c', (800, 1000), (440, 760), .8)
    hair = curve([(450, 130), (566, 156), (622, 260), (634, 420), (668, 600), (640, 700), (560, 690), (556, 520), (344, 520), (340, 690), (262, 700), (232, 600), (266, 420), (278, 260), (334, 156)]); ob(a, hair, '#b8955f', '#6b4a3c', (232, 130, 436, 570), '#ecd29c'); ob(a, curve([(398, 480), (502, 480), (516, 590), (450, 626), (384, 590)]), '#b5866e', '#6b4650', (384, 480, 132, 146))
    face = curve([(450, 214), (530, 240), (552, 330), (538, 430), (494, 506), (450, 526), (406, 506), (362, 430), (348, 330), (370, 240)]); ob(a, face, '#d2a58a', '#8a6064', (348, 214, 204, 312), '#f3d6ba')
    # No face: there is steam on the glass
    a.add(brush([(450, 220), (380, 250), (330, 350)], 46, '#c8a56c', taper=(.9, .2)), brush([(450, 220), (520, 250), (570, 350)], 46, '#a98456', taper=(.9, .2)))
@cell(760, 920, 6)
def steam(a):
    """Steam on the glass, with the track of a hand and some drops"""
    a.add(fill(B(0, 0, 760, 920), '#c3d5d3', 'opacity=".34"'))
    for x, y, q, o in ((120, 140, 300, .75), (640, 200, 320, .7), (380, 60, 320, .6), (100, 760, 320, .8), (660, 760, 330, .8), (380, 430, 260, .5), (380, 880, 360, .7)): a.glow((x, y), q, '#dfe9e4', o)
    for x, y0, l in ((210, 420, 300), (300, 560, 250), (452, 540, 330), (560, 330, 420), (640, 470, 260), (150, 260, 220), (520, 700, 190)): a.add(brush([(x, y0), (x + R(-4, 4), y0 + l * .5), (x + R(-6, 6), y0 + l)], 9, '#6f929c', 'opacity=".6"', taper=(.2, 1)), fill(E(x, y0 + l, 8, 11), '#eef6f2'))
    a.shade(poly([(70, 0), (250, 0), (110, 920), (0, 920), (0, 300)]), '#fffdf4', (40, 0), (160, 700), .55)
@cell(1060, 1180, 5)
def her_back(a):
    """Her from behind, with her hands on the basin"""
    coat = curve([(520, 380), (690, 420), (870, 510), (940, 660), (980, 900), (1010, 1180), (40, 1180), (70, 900), (110, 660), (180, 510), (360, 420)]); ob(a, coat, '#2f2738', '#120f17', (40, 380, 970, 800), '#7d7490')
    for x, t in ((300, -40), (420, -14), (640, 16), (770, 44)): a.add(brush([(x, 560), (x + t * .4, 820), (x + t, 1170)], 15, '#1b1622', taper=(.2, .9)), brush([(x - 20, 580), (x - 20 + t * .4, 820), (x - 22 + t, 1170)], 6, '#5f566f', 'opacity=".8"', taper=(.1, .8)))
    a.add(brush([(190, 560), (110, 760), (60, 1000), (40, 1180)], 130, '#30283a', taper=(.35, .9)), brush([(868, 560), (950, 760), (1000, 1000), (1030, 1180)], 130, '#211b28', taper=(.35, .9)), brush([(150, 570), (72, 770), (24, 1000)], 14, '#8d84a0', 'opacity=".7"'))
    hair = curve([(520, 40), (650, 66), (730, 170), (750, 330), (770, 500), (746, 680), (690, 770), (620, 740), (560, 800), (500, 760), (430, 800), (370, 740), (310, 760), (276, 660), (270, 500), (292, 330), (310, 170), (394, 66)]); ob(a, hair, '#c39e68', '#6b4636', (270, 40, 500, 760), '#f6dfa8')
    for i in range(44): x = R(300, 742); t = (x - 520) * .18; a.add(brush([(520 + (x - 520) * .55, R(90, 200)), (x, R(330, 460)), (x + t * .5, R(620, 760))], R(5, 15), C(['#e0bd84', '#a87c4c', '#8a6040', '#efd49a', '#d0aa70']), f'opacity="{R(.5, .95):.2f}"', taper=(.1, .1)))
    a.add(brush([(520, 50), (512, 130), (500, 220)], 7, '#8a6040')); a.shade(hair, '#ffe2b0', (790, 200), (640, 300), .8)
@cell(1000, 900, 5)
def dawn(a):
    """What the window shows: the last dark roofs, and the day"""
    a.add(fill(B(0, 0, 1000, 900), '#f2c08a')); a.shade(B(0, 0, 1000, 900), '#6d9fbe', (500, 0), (500, 560), 1); a.glow((380, 620), 420, '#ffe6b4', .95, 200)
    for y, w, c in ((200, 380, '#f6d9c0'), (300, 300, '#f9e2c2'), (410, 420, '#ffd9a8'), (470, 260, '#f0a884')): x = R(260, 740); a.add(brush([(x - w, y + R(-10, 10)), (x - w * .3, y - 14), (x + w * .3, y + 6), (x + w, y + R(-10, 10))], R(18, 34), c, 'opacity=".85"'))
    for base, c, lit, amp, s in ((640, '#7d8ba4', '#b9b9c0', 60, 1), (700, '#4f6079', '#7d8ba4', 46, 2)): pts = [(x, base - amp * abs(math.sin(x * .008 * s + s)) - R(0, 22)) for x in range(-20, 1040, 52)]; d = poly([(-20, 900)] + pts + [(1020, 900)]); a.add(fill(d, c)); a.shade(d, lit, (500, base - amp), (500, base + 70), .8)
    x = -10
    while x < 1000:
        w = R(90, 150); y = R(740, 800); a.add(fill(poly([(x, 900), (x, y + 40), (x + w / 2, y), (x + w, y + 40), (x + w, 900)]), C(['#33303f', '#3b3646', '#2b2836']))); a.add(fill(B(x + w * .62, y - 12, 14, 40), '#2b2836'))
        if R(0, 1) < .3: a.add(fill(B(x + w * .36, y + 70, 24, 30), '#ffcf7e'))
        x += w * .93

# ───────── The open sky ─────────
def cumulus(a, w, h, seed):
    """A cloud seen from its side: flat below, and heaped up towards the light"""
    random.seed(seed); base = h * .84; tops = []
    for i in range(30): u = -1 + 2 * (i + R(0, 1)) / 30; q = (1 - u * u) ** .6; tops += [(w * (.5 + u * .4), base - R(.2, 1) * h * .5 * q * (.72 + .28 * math.sin(u * 5 + seed)) - h * .03, h * R(.07, .13) * (.5 + q * .7)) for _ in range(3)]
    tops.sort(key=lambda p: p[1]); edge = base + h * .03
    for x, y, r in tops: a.glow((x, y), r * 1.5, '#dfe8e6', .7)
    a.add(f'<clipPath id="flat"><path d="{B(0, 0, w, edge)}"/></clipPath><g clip-path="url(#flat)">')
    for x, y, r in tops: d = E(x, y, r, r * .92, 12, .05); a.add(fill(d, '#dbe5e4')); a.shade(d, '#fffdf4', (x - r, y - r), (x + r * .5, y + r * .5), 1); a.shade(d, '#8fabbc', (x + r, y + r), (x - r * .1, y - r * .1), .75)
    a.shade(B(w * .1, base - h * .3, w * .8, h * .33), '#8fabbc', (w / 2, edge), (w / 2, base - h * .26), 0); a.add('</g>')
    for i in range(18): a.glow((w * R(.14, .86), edge), h * .12, '#a9c0c8', .7, h * .03)
@cell(1000, 560)
def heap0(a): cumulus(a, 1000, 560, 4)
@cell(1000, 560)
def heap1(a): cumulus(a, 1000, 560, 19)
@cell(2042, 380, 5)
def coast_range(a):
    """The mountains of that coast, with snow. At its two ends they go down, so that one piece comes after another"""
    w, h = 2042, 380
    for deep, (rock, dark, snow, tall, n) in enumerate((('#9db6c6', '#86a3b7', '#eef1ea', 1, 9), ('#6f8fa6', '#557891', '#fbf7ec', .74, 11), ('#4f7488', '#3b5f74', '#dfe8e6', .42, 13))):
        x = -60; peaks = []
        while x < w + 60: u = min(1, max(0, 4.2 * min(x / w, 1 - x / w))); peaks.append((x, h - h * .9 * tall * (.16 + .84 * u) * R(.5, 1))); x += w / n * R(.5, 1.45)
        line = []
        for (x, y), (q, z) in zip(peaks, peaks[1:]): low = max(y, z) + (h - max(y, z)) * R(.3, .6); m = x + (q - x) * R(.35, .65); line += [(x, y), (x + (m - x) * .45, y + (low - y) * .36 + R(-6, 6)), (m, low), (m + (q - m) * .5, low + (z - low) * .42 + R(-6, 6))]
        line.append(peaks[-1]); d = poly([(-60, h)] + line + [(w + 60, h)]); a.add(fill(d, rock)); a.shade(d, '#dfe8e6', (0, h), (0, h * .55), .7)
        for i in range(0, len(line) - 4, 4):
            (x, y), p, (m, low) = line[i:i + 3]; left = line[i - 1] if i else (x - 40, y + 30); side = poly([(x, y), p, (m, low), (m - 6, h), (x + R(4, 16), h), (x + R(-4, 16), y + (h - y) * .55), (x + R(6, 22), y + (h - y) * .26)]); a.add(fill(side, dark)); a.shade(side, rock, (x, h), (x, y + (h - y) * .35), .95)
            if h - y < h * .2 * (deep + 1) * .8: continue
            f = R(.24, .42); b = y + (h - y) * f; a.add(fill(poly([(x, y), (x + (p[0] - x) * .95, y + (p[1] - y) * .95), (x + (m - x) * .34, b - 4), (x + (m - x) * .2, b - 16), (x + 4, b + R(4, 18)), (x - 12, b - 18), (x - (x - left[0]) * .6, b + R(-4, 12)), (x - (x - left[0]) * .62, y + (left[1] - y) * .66)]), snow)); a.add(fill(poly([(x, y), (x + (p[0] - x) * .95, y + (p[1] - y) * .95), (x + (m - x) * .34, b - 4), (x + (m - x) * .2, b - 16), (x + 9, y + (b - y) * .6)]), '#9db6ca', 'opacity=".8"'))

# ───────── The lake, and her on it ─────────
@cell(520, 560, 5)
def cape_side(a):
    """Half of her cape, open: fur, with the wind under it. Her shoulder is at the left, and her hand at the right"""
    pts = [(14, 190), (120, 120), (260, 74), (400, 66), (508, 96)]; low = [(486, 168), (470, 150), (444, 250), (420, 226), (384, 330), (352, 300), (306, 396), (274, 362), (214, 440), (186, 402), (118, 462), (90, 430), (14, 470)]; d = poly(pts + low); ob(a, d, '#231e29', '#0f0c13', (14, 66, 490, 400), '#6f6780')
    for i in range(260):
        u = R(0, 1); v = R(0, 1); x = 20 + u * 470; y = (190 - 124 * min(1, u * 1.4)) + v * (270 - 200 * u); t = .9 + u * -.5; l = R(20, 46); a.add(brush([(x, y), (x + l * .25, y + l * .5), (x + l * .4 * t, y + l)], R(4, 8), C(['#3b3446', '#171320', '#5b536a', '#2b2533', '#837a96']), f'opacity="{R(.5, .95):.2f}"', taper=(.7, .05)))
    for x, y in low[::2]: a.add(brush([(x - 20, y - 50), (x - 6, y - 10), (x + 4, y + 26)], 18, '#1b1722', taper=(.9, .05)))
    a.add(brush([(430, 84), (480, 84), (514, 104)], 20, '#1b1722', taper=(1, .7)), fill(E(508, 104, 11, 9), '#e0b494'))
@cell(360, 410, 5)
def skirt(a):
    d = curve([(180, 30), (250, 60), (306, 160), (330, 300), (300, 396), (220, 378), (180, 402), (130, 382), (60, 398), (30, 300), (54, 160), (110, 60)]); ob(a, d, '#1f1b25', '#0d0a11', (30, 30, 300, 380), '#5f5870')
    for i in range(9): t = -1 + i / 4; a.add(brush([(180 + t * 20, 80), (180 + t * 80, 230), (180 + t * 128, 384)], 12, C(['#3f394b', '#100d15', '#4f485e']), taper=(.2, .8)))
@cell(200, 260, 5)
def her_head(a):
    for i in range(16): t = (i - 7.5) / 7.5; a.add(brush([(100 + t * 30, 110), (100 + t * 58, 170), (100 + t * 50 + R(-10, 10), R(210, 250))], 14, C(['#c39e68', '#e6c288', '#a87c4c']), taper=(.9, .1)))
    a.add(fill(E(108, 104, 70, 64), '#0d0a11', 'opacity=".5"')); ob(a, E(100, 94, 70, 62, 12, .03), '#2b2533', '#0f0c13', (30, 32, 140, 124), '#837a96'); a.add(fill(E(98, 92, 9), '#5b536a'))

def ice(out):
    """A frozen lake: blue where the ice is bare, white where the snow has stayed, and its cracks"""
    n = 1536; n1, n2, n3 = (noise((n, n), s, k) for s, k in ((420, 2), (110, 7), (30, 11))); q = n2 * .8 - n1 * .6
    c = np.zeros((n, n, 3), np.float32) + rgb('#a9c3cd'); c = lay(c, '#86a8b8', ramp(.1, 1, n1)); c = lay(c, '#6c93a8', ramp(.5, 1.3, n1 + n2 * .4) * .8); c = lay(c, '#dfe8e6', ramp(.1, .55, q + n3 * .25) * .9); c = lay(c, '#f6f3ea', ramp(.5, 1, q + n3 * .4) * .9); c = lay(c, '#9db6c6', ramp(.12, .2, q + n3 * .25) * (1 - ramp(.2, .42, q + n3 * .25)) * .5)
    im = Image.fromarray(np.uint8(np.clip(c, 0, 255))).resize((n * 2, n * 2), Image.BICUBIC); g = ImageDraw.Draw(im, 'RGBA'); random.seed(8)
    def crack(x, y, t, l, w):
        while l > 0 and w > .5:
            q = R(20, 70); t += R(-.34, .34); u, v = x + math.cos(t) * q, y + math.sin(t) * q; g.line([(x + 2, y + 3), (u + 2, v + 3)], fill=(74, 110, 134, 120), width=max(1, int(w))); g.line([(x, y), (u, v)], fill=(244, 248, 244, 190), width=max(1, int(w))); x, y, l = u, v, l - q; w *= .985
            if R(0, 1) < .13: crack(x, y, t + C([-1, 1]) * R(.5, 1.1), l * .5, w * .6)
    for _ in range(16): crack(R(0, n * 2), R(0, n * 2), R(0, 6.28), R(700, 2200), R(3, 6))
    for _ in range(2600): x, y = R(0, n * 2), R(0, n * 2); q = R(1, 3.4); g.ellipse([(x - q, y - q), (x + q, y + q)], fill=(238, 246, 244, 150))
    im.resize((2048, 2048), Image.LANCZOS).save(out / 'ice.webp', quality=80, method=4); im.resize((1024, 1024), Image.LANCZOS).save(out / 'ice-small.webp', quality=78, method=4); print('ice', (out / 'ice.webp').stat().st_size // 1024, 'KB', flush=True)
