"""Sharon Bell on her farm with the letter. Seen from behind: there is no free photo of her, so no face is invented.
python scripts/ilustracion/sharon_bell.py public/illustrations/ref/sharon-bell.svg"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ref_a import *

def sharon_bell():
    a = Art(800, 600, 23)
    bg(a, '#8d8798', '#ecd0a4', '#f6e3b8', 420)
    a.glow((150, 300), 260, '#fbeec9', 1); a.add(fill(E(150, 292, 34), '#fdf5dc'))
    for x0, x1, y, h, c in [(330, 800, 70, 22, '#d3b395'), (-30, 330, 122, 16, '#dcbd99'), (430, 830, 170, 12, '#e6c79d'), (60, 360, 222, 9, '#e9caa0')]:
        d = curve([(x0+(x1-x0)*i/9, y-h*math.sin(math.pi*i/9)*R(.4, 1.2)) for i in range(10)] + [(x1-(x1-x0)*i/9, y+h*.35) for i in range(1, 9)])
        a.add(fill(d, c)); a.shade(d, '#f8e4bd', (0, y+h*.5), (0, y-h*.7), .9)
    # far edge of town: trees and the elevator the sunset turns pink
    a.add(fill(curve([(-20+i*24, 372-R(4, 20)) for i in range(36)] + [(820, 390), (-20, 390)]), '#a98a86'))
    ob(a, poly([(262, 374), (262, 300), (273, 290), (273, 274), (290, 266), (307, 275), (307, 292), (320, 301), (320, 374)]), '#c98d7e', '#8a5f66', (322, 0), (280, 0))
    # fields
    ob(a, poly([(-9, 372), (809, 368), (809, 609), (-9, 609)]), '#cfa25e', '#8d6a35', (0, 640), (0, 380))
    a.shade(poly([(-9, 372), (809, 368), (809, 430), (-9, 430)]), '#ebcb8d', (0, 372), (0, 428))
    for i in range(-7, 10):
        x = 400+i*130; a.add(brush([(400+i*14, 382), (400+i*62, 470), (x+i*30, 600)], 16, '#b5853f', 'opacity=".75"', taper=(0, 1)))
    # the farmhouse, one window lit
    ob(a, poly([(560, 408), (560, 322), (700, 322), (700, 408)]), '#e4d8be', '#8d7468', (705, 0), (600, 0))
    ob(a, poly([(546, 326), (598, 270), (680, 272), (716, 326)]), '#ab4a32', '#5f2a28', (720, 0), (600, 0))
    a.add(fill(B(664, 262, 16, 34), '#6e5a50'), fill(B(618, 362, 28, 46), '#4a2c26'))
    a.glow((585, 358), 62, '#f6b75e', .9)
    for x in (574, 662): a.add(fill(B(x, 344, 24, 28), '#f3bd68'), brush([(x+12, 344), (x+12, 358), (x+12, 372)], 2.4, '#8d6a35'), brush([(x, 358), (x+12, 358), (x+24, 358)], 2.4, '#8d6a35'))
    a.shade(E(650, 412, 120, 9), '#6b4526', (540, 0), (760, 0), 1, .2)
    # fence running off toward the house
    posts = [(30, 600, 1.0), (156, 532, .78), (246, 486, .6), (306, 456, .46), (348, 434, .36)]
    for k in (.45, .75):
        a.add(brush([(x, y-150*s*k) for x, y, s in posts], 3, '#5b3b22', taper=(1, .3)))
    for x, y, s in posts:
        d = poly([(x-9*s, y), (x-8*s, y-140*s), (x+2*s, y-148*s), (x+10*s, y-139*s), (x+10*s, y)])
        a.add(fill(d, '#7a532f')); a.shade(d, '#3d2414', (x+12*s, 0), (x-5*s, 0)); a.add(brush([(x-6*s, y-136*s), (x-6*s, y-80*s), (x-7*s, y)], 3.4*s, '#e3b877'))
    # Sharon, from behind, looking out at her own place
    skin, skin_d = '#d9a37e', '#a8725c'
    a.shade(poly([(410, 566), (500, 562), (700, 600), (560, 609)]), '#5b3b22', (430, 0), (690, 0), .9)
    for x in (432, 478):
        a.add(brush([(x, 496), (x+1, 530), (x, 562)], 17, skin_d, taper=(1, .7)), brush([(x-9, 564), (x+3, 567), (x+13, 564)], 15, '#43202a', taper=(.7, .7)))
    dress = curve([(424, 334), (458, 330), (490, 336), (484, 380), (502, 430), (536, 506), (488, 520), (452, 510), (414, 522), (386, 504), (414, 430), (430, 382)])
    ob(a, dress, '#4f7078', '#2f4652', (530, 470), (410, 400)); a.shade(dress, '#e3b877', (384, 430), (440, 440), .8)
    for p in [[(446, 392), (434, 450), (412, 508)], [(462, 394), (466, 452), (456, 506)], [(474, 390), (494, 446), (520, 500)]]:
        a.add(brush(p, 6, '#2f4652'))
    cardigan = curve([(418, 268), (440, 256), (474, 256), (498, 270), (500, 310), (488, 356), (492, 380), (456, 388), (422, 380), (428, 352), (414, 310)])
    ob(a, cardigan, '#a4503a', '#5f2a28', (505, 340), (430, 290), '#e08d6a', (410, 290), (450, 300))
    a.add(brush([(424, 376), (456, 384), (490, 376)], 8, '#7d3021', taper=(.8, .8)))
    # left arm hangs; right arm bent, holding the letter out to the evening light
    a.add(brush([(426, 274), (406, 318), (402, 368)], 26, '#a4503a', taper=(1, .6)), brush([(402, 364), (401, 380), (404, 394)], 12, skin, taper=(1, .7)))
    a.add(brush([(488, 274), (520, 328), (516, 342)], 26, '#8c3f30', taper=(1, .7)), brush([(514, 340), (540, 322), (556, 306)], 14, skin, taper=(1, .8)))
    paper = poly([(541, 268), (598, 254), (612, 308), (556, 322)]); a.glow((576, 288), 72, '#fff3d0', .75)
    a.add(fill(paper, '#fbf4e4')); a.shade(paper, '#c4a98f', (612, 320), (560, 280), .9)
    for i in range(5):
        y = 278+i*8; a.add(brush([(551+i*1.6, y), (570+i*1.6, y-4), (592+i*1.4-(14 if i == 4 else 0), y-9+(4 if i == 4 else 0))], 2, '#6e5a50', taper=(.3, .3)))
    a.add(brush([(550, 312), (557, 306), (566, 309)], 7, skin, taper=(1, .5)))
    # neck and hair, the wind taking it toward the house
    a.add(brush([(458, 236), (458, 250), (458, 264)], 20, skin_d, taper=(1, 1)))
    hair = curve([(436, 232), (433, 208), (446, 190), (468, 188), (486, 200), (494, 218), (520, 226), (546, 222), (524, 240), (536, 250), (506, 250), (488, 262), (470, 256), (452, 264), (436, 252)])
    ob(a, hair, '#6b4631', '#3b2420', (540, 260), (450, 210))
    for p in [[(444, 204), (438, 230), (446, 256)], [(456, 196), (462, 228), (484, 252)], [(468, 198), (494, 232), (530, 244)]]:
        a.add(brush(p, 4, '#a8704a'))
    a.add(brush([(444, 196), (438, 212), (437, 240)], 5, '#f0c07c'))
    grass(a, 606, 150, 62, ['#a8793a', '#7c5226', '#4f3118', '#e6c07a'])
    return a

if __name__ == '__main__':
    open(sys.argv[1], 'w').write(sharon_bell().svg())
