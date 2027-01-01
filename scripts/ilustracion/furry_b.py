"""“Furry Sings the Blues”, from the second visit to the end: what he was brought, the car park, the Saturday night, the limousine, and what he saw from his bed.
python scripts/ilustracion/furry_b.py public/illustrations/furry [names] [--draft]
The tools, and the first part of the street, are in furry.py."""
from furry import *

# ───────── The people of a Saturday night ─────────
# They are made in centimetres, with the origin between their feet, looking right. The light of the lamps comes from in front and above.
SKINS = [('#8a5536', '#3a2028', '#e0a070'), ('#6f4330', '#2c1a24', '#c98a62'), ('#a46a45', '#4a2a2c', '#f0b582'), ('#5f3a2c', '#271620', '#b97d5a')]
def face(a, P, k, S, lips=None, eyes='open', smile=.5):
    """Three quarters to the right. The origin is the middle of the head"""
    K0, KD0, KL0 = S; L = lambda l: [P(*p) for p in l]
    ob(a, curve(L([(-9, -12), (-2, -14.5), (6, -13), (9.4, -7), (9.6, -1.5), (10.4, 2), (9.4, 5), (8.4, 9.6), (4.6, 13), (-.5, 12), (-6, 7), (-9.6, 0), (-10.4, -7)])), K0, KD0, P(-12, 3), P(4, -2), KL0, P(13, -8), P(2, 0))
    a.add(fill(E(*P(-7.4, 1), 1.9*k, 3.2*k), K0)); st(a, L([(-7.8, -.6), (-6.8, 1), (-7.6, 2.6)]), .7*k, KD0)
    for x, w in ((1.2, 2.5), (7.2, 1.8)):
        st(a, L([(x-w, -4.6), (x, -5.6), (x+w, -4.5)]), 1.15*k, '#1d1219', (.4, .3))
        if eyes == 'shut': st(a, L([(x-w*.9, -1.6), (x, -.7), (x+w*.9, -1.6)]), .95*k, '#1d1219', (.4, .4))
        else: a.add(fill(curve(L([(x-w*.85, -1.5), (x, -2.7), (x+w*.85, -1.5), (x, -.7)])), '#f3e4d0'), fill(E(*P(x+.35, -1.7), 1.05*k), '#1d1219')); st(a, L([(x-w, -1.7), (x, -3), (x+w, -1.7)]), .8*k, '#1d1219', (.5, .5))
    st(a, L([(5, -2), (6.9, 2.1), (5.2, 3.4), (3.5, 3)]), 1*k, KD0, (.1, .4)); a.add(fill(E(*P(-1.6, 3.6), 2.7*k, 1.9*k), mix(K0, '#c9553f', .3)))
    if smile > .6: a.add(fill(curve(L([(1, 6), (4.6, 6.5), (8, 5.6), (6.8, 8.8), (4, 9.4), (1.8, 8.4)])), '#3a1420'), fill(curve(L([(1.7, 6.5), (4.6, 7), (7.5, 6.2), (6.8, 7.4), (4.5, 8), (2.4, 7.6)])), '#fff3e2'))
    else: a.add(fill(curve(L([(1.6, 6.6), (4.6, 6.1), (7.5, 6.3), (4.9, 8.5)])), lips or mix(K0, '#5a2430', .5))); st(a, L([(1.1, 6.2-smile), (4.6, 7), (8, 6-smile)]), .75*k, '#2b1520', (.3, .3))
    if lips and smile > .6: st(a, L([(.9, 6), (4.6, 6.3), (8.2, 5.4)]), 1.2*k, lips, (.4, .4)); st(a, L([(1.8, 8.7), (4.2, 9.9), (6.9, 9)]), 1.2*k, lips, (.4, .4))

def fedora(a, P, k, c, band, tip=0):
    """Pulled down a little over one eye"""
    L = lambda l: [P(*p) for p in l]; d = mix(c, '#1d1420', .62); l = mix(c, '#ffe2b0', .5)
    ob(a, curve(L([(-10.4, -9), (-10.6, -18), (-6, -24.6), (-1, -22.8), (4, -24.4), (9.2, -18.6), (10, -9)])), c, d, P(-13, 0), P(4, 0), l, P(13, -20), P(2, -14)); a.add(fill(poly(L([(-10.6, -13.6), (10.2, -13.4), (10.2, -8.8), (-10.6, -8.6)])), band)); st(a, L([(-2, -23), (-1, -18.5), (1, -15)]), 1.5*k, d)
    ob(a, curve(L([(-18, -8.4), (-10, -11), (2, -10.6), (12, -10.4), (18.6, -6.2), (13, -6.2), (2, -7.6), (-9, -6.6)])), c, d, P(-18, -5), P(4, -11), l, P(20, -9), P(4, -8))

def hand(a, P, k, S, x, y): a.add(fill(curve([P(x+u, y+v) for u, v in ((-4, -2), (0, -4.4), (4.4, -2.2), (4.6, 2), (.6, 4.6), (-3.8, 2.6))]), S[0])); st(a, [P(x+.6, y+3.6), P(x+4, y+1)], 1.1*k, S[2], (.3, .3))

def gent(a, x, y, k, S, suit, flip=1, legs=((-9, 0), (10, 0)), arm=((16, -112), (20, -88)), far=((-12, -112), (-8, -88)), hat=None, tie='#a8473d', lean=0, tilt=0, eyes='open', smile=.5, coat=False, back=None):
    """A man in his best suit: wide trousers, long jacket, hat. `legs` are his feet and `arm` the elbow and the hand"""
    P = place(x, y, k, 0, flip); B0 = lambda u, v: P(u+lean*max(0, (-v-84))/62, v); L = lambda l: [B0(*p) for p in l]; d, l = mix(suit, '#1a1422', .66), mix(suit, '#ffe0ac', .5)
    w = [17*k, 14*k, 9*k]; ob(a, limb(L([(-5+lean*.5, -140), *far]), w), mix(suit, d, .5), d, B0(-20, -90), B0(0, -140)); hand(a, B0, k, S, *far[1])
    for i, (fx, fy) in enumerate(legs):
        kx = fx*.62+(4 if fy else 1); hx = -5+i*9; q = limb([P(hx, -92), P(kx, -48+fy*.5), P(fx, -5+fy)], [21*k, 19*k, 17*k]); c = mix(suit, d, .35) if not i else suit; ob(a, q, c, d, P(hx-14, 0), P(hx+8, 0), l, P(hx+18, -40), P(hx+4, -40)); st(a, [P(hx+2, -84), P(kx+2, -48+fy*.5), P(fx+1, -9+fy)], .9*k, d, (.3, .4))
        ob(a, curve([P(fx+u, fy+v) for u, v in ((-7, -5), (2, -7), (9, -4), (15, -1.4), (14, 1), (-7, 1))]), '#3a2228' if i else '#2a1a22', '#160f16', P(fx-8, 2), P(fx+8, -6), '#ffe2b4', P(fx+16, -9), P(fx+6, -3))
    low = -46 if coat else -76; body = [(-17, -138), (-6, -149), (7, -149), (18, -138), (17, -112), (16, -94), (20, low), (2, low+2), (-18, low), (-15, -94), (-17, -114)]; ob(a, curve(L(body)), suit, d, B0(-24, 0), B0(8, 0), l, B0(26, -130), B0(8, -120))
    a.add(fill(poly(L([(0, -149), (10.6, -149), (7.4, -116)])), '#f6ead2')); a.add(fill(curve(L([(5, -146), (8, -146), (9, -126), (7.2, -119), (5.2, -126)])), tie))
    for q in ([(0, -150), (-5, -139), (1, -136), (7, -112)], [(11, -150), (15, -139), (10, -136), (7.6, -112)]): a.add(fill(poly(L(q)), mix(suit, l, .28))); st(a, L(q[1:]), .9*k, d, (.3, .3))
    st(a, L([(7.5, -112), (9, -94), (9, low+2)]), 1*k, d, (.4, .6)); [a.add(fill(E(*B0(9.6, v), 1.1*k), l)) for v in (-106, -96)]; a.add(fill(poly(L([(-10, -130), (-4, -131.4), (-4.4, -126.6), (-10, -125.6)])), '#fff6e4'))
    ob(a, limb(L([(-11, -139), *arm]), [18*k, 15*k, 10*k]), suit, d, B0(-22, -96), B0(0, -130), l, B0(arm[0][0]+10, arm[0][1]-14), B0(arm[0][0]-4, arm[0][1]+4)); q = arm[1]; u = ((q[0]-arm[0][0])*.16, (q[1]-arm[0][1])*.16); a.add(fill(E(*B0(q[0]-u[0]*.3, q[1]-u[1]*.3), 4.6*k, 4*k), '#f6ead2')); hand(a, B0, k, S, q[0]+u[0], q[1]+u[1])
    a.add(fill(poly(L([(-3.6, -160), (6, -160), (8, -147), (2, -144), (-4, -148)])), mix(S[0], S[1], .5))); H = B0(2.5, -164.5); F = place(*H, k, tilt, flip)
    if not hat: a.add(fill(curve([F(*p) for p in ((-10.6, -2), (-11.4, -10), (-7, -16), (0, -17), (7, -15.4), (9.6, -9), (4, -11.6), (-4, -11), (-8, -4))]), '#1d141b'))
    face(a, F, k, S, None, eyes, smile)
    if not hat: a.add(fill(curve([F(*p) for p in ((-10.8, -1), (-11.4, -10), (-7, -16), (0, -17), (7, -15.4), (9.4, -10), (3, -12), (-5, -10), (-7.6, -3))]), '#1d141b'))
    else: fedora(a, F, k, *hat)

def lady(a, x, y, k, S, dress, flip=1, feet=((-5, 0), (7, 0)), arm=((14, -108), (22, -92)), far=((-10, -108), (-4, -90)), swing=0, hat=None, fur=None, lean=0, tilt=0, eyes='open', smile=.7, long=False, lips='#b02f3c'):
    """A woman dressed to go out: the skirt with flight, heels, earrings, and her hair rolled or a little hat"""
    P = place(x, y, k, 0, flip); B0 = lambda u, v: P(u+lean*max(0, (-v-78))/60, v); L = lambda l: [B0(*p) for p in l]; d, l = mix(dress, '#1a1422', .62), mix(dress, '#fff0c8', .55)
    ob(a, limb(L([(-4, -134), *far]), [12*k, 9*k, 6.5*k]), mix(S[0], S[1], .3) if not fur else mix(dress, d, .4), S[1], B0(-16, -90), B0(0, -130)); hand(a, B0, k*.85, S, far[1][0], far[1][1])
    for i, (fx, fy) in enumerate(feet):
        ob(a, limb([P(-4+i*7, -60), P(fx*.9-1, -34+fy*.7), P(fx, -9+fy)], [12*k, 10.4*k, 5.4*k]), S[0], S[1], P(-12, -20), P(8, -20), S[2], P(fx+8, -30), P(fx, -30)); a.add(fill(curve([P(fx+u, fy+v) for u, v in ((-5, -9), (1, -7), (9, -2), (11, .6), (3, .8), (-3, -4), (-4.4, 1), (-6, 1))]), lips if i else mix(lips, '#1a1422', .3)))
    hem = -12 if long else -44; s = swing; sk = [(-9, -104), (9, -104), (14, -86), (19+s*.7, hem-6), (14+s, hem+3), (2+s*.5, hem-1), (-9, hem+4), (-20+s*.35, hem-5), (-14, -84)]; ob(a, curve(L(sk)), dress, d, B0(-22, 0), B0(8, 0), l, B0(26+s, hem-30), B0(6, hem-20))
    for u in (-9, -1, 7, 13): st(a, L([(u*.6, -98), (u+s*.25, (hem-96)/2), (u*1.25+s*.6, hem-3)]), 1.2*k, d, (.1, .6))
    ob(a, curve(L([(-10, -138), (-2, -143), (8, -142), (13, -134), (12.6, -120), (9, -103), (-9, -103), (-11.6, -120)])), dress, d, B0(-16, 0), B0(6, 0), l, B0(18, -130), B0(5, -120)); st(a, L([(-9.4, -103), (0, -101.6), (9.4, -103)]), 3*k, mix(dress, '#1a1422', .5), (.9, .9))
    a.add(fill(curve(L([(-2, -146), (6, -146), (9, -139), (4.6, -130), (-3, -139)])), mix(S[0], S[1], .2))); [a.add(fill(E(*B0(-1.6+i*1.9, -138.6+4*math.sin(i/5*3.14)), 1.05*k), '#fff6e6')) for i in range(6)]
    ob(a, limb(L([(-8, -135), *arm]), [12.6*k, 9.4*k, 6.4*k]), S[0] if not fur else dress, S[1] if not fur else d, B0(-18, -96), B0(2, -130), S[2] if not fur else l, B0(arm[0][0]+8, arm[0][1]-12), B0(arm[0][0]-2, arm[0][1]+2)); hand(a, B0, k*.85, S, *arm[1]); st(a, L([(arm[1][0]-3.4, arm[1][1]-3), (arm[1][0]-2.4, arm[1][1]+3)]), 2*k, '#f3cc66', (1, 1))
    if fur:
        ob(a, curve(L([(-14, -142), (-4, -149), (8, -149), (15, -140), (13, -126), (7, -116), (3, -128), (-8, -126), (-15, -132)])), fur, mix(fur, '#1a1422', .6), B0(-16, -120), B0(6, -140), '#fff0d0', B0(18, -146), B0(6, -134))
        for _ in range(26): u, v = R(-13, 13), R(-146, -128); st(a, L([(u, v), (u+R(-1.5, 2), v+R(3, 6))]), 1*k, random.choice([mix(fur, '#1a1422', .4), mix(fur, '#fff0d0', .5)]))
    a.add(fill(poly(L([(-2.6, -156), (4.6, -156), (5.6, -143), (-3, -143)])), mix(S[0], S[1], .45))); H = B0(2, -159.5); F = place(*H, k*.94, tilt, flip); HR, HL = '#1f151d', '#7d5a55'
    a.add(fill(curve([F(*p) for p in ((-8, -13), (0, -17), (8, -14), (9, -7), (2, -10), (-4, -4), (-6, 6), (-10, 13), (-16, 9), (-15, -1), (-13, -9))]), HR)); face(a, F, k*.94, S, lips, eyes, smile)
    a.add(fill(curve([F(*p) for p in ((-9, -12), (-2, -17.6), (6, -17), (10.4, -12), (9, -7.4), (3, -10.4), (-3, -8), (-6.4, -1), (-9.6, 2))]), HR)); [st(a, [F(*p) for p in q], 1.3*k, HL, (.1, .1)) for q in ([(-7, -11), (0, -15), (7, -14)], [(-13, -4), (-13.4, 4), (-9, 9)])]; a.add(fill(E(*F(-7.2, 5.6), 1.5*k), '#ffe9a0'))
    if hat:
        ob(a, curve([F(*p) for p in ((-11, -10), (-10, -17), (-2, -21.6), (7, -20), (12.6, -14.4), (15, -11), (4, -13), (-4, -10.6))]), hat, mix(hat, '#1a1422', .6), F(-12, -6), F(6, -18), mix(hat, '#fff0c8', .6), F(16, -20), F(4, -14)); st(a, [F(-8, -16), F(-15, -24), F(-21, -25)], 3*k, mix(hat, '#fff0c8', .4), (.9, .1))

def fade_out(a, f):
    """They come out of the bricks: towards the feet they are still a little made of air"""
    a.k += 1; n = f'air{a.k}'; a.defs.append(f'<linearGradient id="{n}g" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient><mask id="{n}"><rect width="{a.w}" height="{a.h}" fill="url(#{n}g)"/></mask>'); a.group(f'mask="url(#{n})"', f)

def dancers():
    """Two who know how to jitterbug"""
    a = Sheet(300, 244, 101)
    def f():
        lady(a, 196, 230, 1.08, SKINS[2], '#d3a23e', -1, ((-16, -16), (9, 0)), ((20, -128), (41, -124)), ((-22, -130), (-34, -152)), swing=-26, lean=-9, tilt=-9, smile=.9)
        gent(a, 104, 230, 1.1, SKINS[0], '#35506b', 1, ((-26, 0), (20, 0)), ((20, -122), (42, -117)), ((-26, -128), (-40, -106)), hat=('#4a5f74', '#1f2a3a'), tie='#e2a93c', lean=-8, tilt=6, smile=.9)
    fade_out(a, f); return a

def deals():
    """Three men and a deal, under their hats"""
    a = Sheet(330, 244, 102)
    def f():
        gent(a, 166, 218, 1.02, SKINS[3], '#6d4a3a', 1, ((-8, 0), (9, 0)), ((6, -112), (18, -128)), hat=('#7d5b45', '#2f1f24'), tie='#5f7f80', tilt=4, smile=.3)
        gent(a, 108, 232, 1.1, SKINS[1], '#7a2a30', 1, ((-9, 0), (12, 0)), ((18, -118), (40, -106)), ((-16, -116), (-7, -92)), hat=('#8c3a3a', '#f0d9a8'), tie='#f0d9a8', lean=3, smile=.8, coat=True)
        gent(a, 224, 232, 1.1, SKINS[2], '#8d8878', -1, ((-10, 0), (11, 0)), ((18, -118), (40, -106)), ((-14, -118), (6, -124)), hat=('#a69d86', '#2a2430'), tie='#7a2a30', lean=2, eyes='open', smile=.6)
    fade_out(a, f); return a

def furs():
    """Two friends arriving, and the one who takes off his hat to them"""
    a = Sheet(330, 244, 103)
    def f():
        lady(a, 74, 230, 1.1, SKINS[1], '#5f3f6a', 1, ((-6, 0), (8, 0)), ((10, -106), (20, -94)), hat='#7d5688', fur='#a98a72', smile=.5, tilt=-3)
        lady(a, 142, 232, 1.08, SKINS[2], '#2f6a68', 1, ((-4, 0), (10, 0)), ((13, -108), (4, -92)), hat='#3d8580', fur='#e6d8c0', smile=.9, tilt=5)
        gent(a, 246, 232, 1.1, SKINS[0], '#39405c', -1, ((-10, 0), (9, 0)), ((24, -126), (39, -144)), tie='#d9a85a', lean=6, tilt=8, eyes='shut', smile=.6); P = place(246, 232, 1.1, 0, -1); q = P(44, -148); fedora(a, place(q[0], q[1]+12, 1.1, -24, -1), 1.1, '#4a5274', '#1c1f30')
    fade_out(a, f); return a

def band_out():
    """The music comes out to the door: a trumpet, and a guitar held like a friend"""
    a = Sheet(300, 244, 104)
    def f():
        gent(a, 92, 232, 1.1, SKINS[3], '#c9bda2', 1, ((-12, 0), (14, 0)), ((18, -132), (22, -157)), ((6, -128), (28, -152)), tie='#2a2430', lean=-5, tilt=-9, eyes='shut', smile=.1)
        a.add('<g transform="translate(0 25)">'); st(a, [(116, 30), (142, 24), (158, 20)], 3.6, '#f0c65a', (1, 1)); ob(a, curve([(152, 17), (172, 6), (177, 15), (176, 27), (155, 24)]), '#f6d37a', '#8a5c26', (150, 30), (170, 8), '#fff4c8', (180, 4), (166, 16)); st(a, [(122, 32), (128, 39), (144, 35), (148, 26)], 2.6, '#d9a43f', (1, 1)); [st(a, [(130+i*5, 21-i), (131+i*5, 30-i)], 2.2, '#ffe9a8', (1, 1)) for i in range(3)]; a.add('</g>')
        gent(a, 222, 232, 1.1, SKINS[0], '#4f3a5c', -1, ((-10, 0), (12, 0)), ((16, -108), (4, -96)), ((-24, -116), (-35, -107)), hat=('#5f4a70', '#e2a93c'), tie='#e2a93c', tilt=8, eyes='shut', smile=.5)
        guitar(a, 220, 136, .42, 66, '#c9803f', '#5b2d22'); S = SKINS[0]; P = place(222, 232, 1.1, 0, -1); d = mix('#4f3a5c', '#1a1422', .5); st(a, [P(-11, -139), P(14, -112), P(6, -97)], 15, '#4f3a5c', (.9, .6)); st(a, [P(-8, -132), P(16, -110), P(7, -98)], 1.6, d, (.2, .2)); hand(a, P, 1.1, S, 3, -94); hand(a, P, 1.1, S, -36, -106)
    fade_out(a, f); return a

def strollers():
    """Arm in arm, in no hurry"""
    a = Sheet(220, 244, 105)
    def f():
        gent(a, 78, 232, 1.1, SKINS[1], '#3c3a44', 1, ((-12, 0), (16, 0)), ((10, -112), (22, -100)), ((-16, -112), (-10, -88)), hat=('#45424e', '#d9cdb8'), tie='#8c3436', smile=.5)
        lady(a, 131, 232, 1.1, SKINS[3], '#b04a4a', 1, ((-8, 0), (12, 0)), ((14, -110), (20, -90)), ((-12, -112), (-22, -102)), swing=8, long=True, smile=.8, tilt=-4)
    fade_out(a, f); return a

def lit_window(a, x, y, w, h, arch, who):
    top = [(x+w*i/8, y-arch*math.sin(math.pi*i/8)) for i in range(9)]; d = poly(top+[(x+w, y+h), (x, y+h)]); a.glow((x+w/2, y+h/2), w*1.05, '#ffc870', .55, h*.8); a.add(fill(d, '#f6c466')); a.shade(d, '#b5602f', (0, y+h+10), (0, y), .8)
    def f():
        a.glow((x+w*.5, y+h*.2), w*.5, '#fff2c0', .9)
        if who % 3: P = place(x+w*(.36+.1*(who % 4)), y+h+52, 1.15, 0, 1 if who % 2 else -1); a.add(fill(curve([P(*p) for p in ((-22, 0), (-24, -60), (-15, -92), (-6, -98), (-9, -112), (-8, -128), (2, -134), (11, -126), (12, -112), (6, -98), (17, -90), (26, -58), (24, 0))]), '#5a2c2e')); who % 3 == 2 and a.add(fill(curve([P(*p) for p in ((-16, -122), (-8, -126), (-7, -140), (9, -140), (11, -126), (20, -121), (2, -119))]), '#4a2428'))
        else: a.add(fill(curve([(x, y-arch), (x+w*.44, y-arch), (x+w*.3, y+h*.5), (x, y+h*.8)]), '#c25a42'), fill(curve([(x+w, y-arch), (x+w*.6, y-arch), (x+w*.74, y+h*.5), (x+w, y+h*.8)]), '#c25a42'))
    a.inside(d, f)
    for p in ((x+w/2, y-arch, x+w/2, y+h), (x, y+h*.48, x+w, y+h*.48)): st(a, Q(*p), 5, '#6d3a30', (1, 1))

def neon(a, x, y, s, size, c, wide=None):
    fit = f'textLength="{wide}" lengthAdjust="spacingAndGlyphs"' if wide else ''; w = wide or len(s)*size*.7; a.glow((x, y-size*.35), w*.72, c, .75, size*1.25)
    for z, q, o in ((size*.17, c, .95), (size*.05, '#fff8e4', 1)): a.add(f'<text x="{x}" y="{y}" font-size="{size}" fill="none" stroke="{q}" stroke-width="{z:.1f}" stroke-linejoin="round" opacity="{o}" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" {fit}>{s}</text>')

def shop_open(a, x, y, w, h, seed):
    """A shop front with its glass back and its light on"""
    a.glow((x+w/2, y+h*.6), w*.62, '#ffc870', .6, h*.7); g = bx(x+16, y+34, w-32, h-96); a.add(fill(bx(x+4, y+20, w-8, h-20), '#5a2a2e'), fill(g, '#f3bd62')); a.shade(g, '#a8552c', (0, y+h-50), (0, y+50), .8)
    def f():
        a.glow((x+w/2, y+60), w*.4, '#fff4c8', 1, 60)
        for i in range(3): P = place(x+w*(.22+.28*i)+R(-8, 8), y+h+30, 1.36+R(-.1, .12), 0, 1 if (i+seed) % 2 else -1); a.add(fill(curve([P(*p) for p in ((-22, 0), (-23, -62), (-14, -98), (-5, -104), (-9, -118), (-7, -134), (3, -140), (12, -131), (12, -117), (6, -104), (18, -96), (27, -84), (40, -96), (42, -90), (26, -66), (24, 0))]), '#63302f'))
    a.inside(g, f); st(a, Q(x+16, y+34, x+w-16, y+34), 7, '#ffdf9a', (1, 1)); ob(a, bx(x+10, y+h-60, w-20, 52), '#7a3436', '#2f1822', (0, y+h), (0, y+h-60)); st(a, Q(x+w/2, y+34, x+w/2, y+h-62), 5, '#6d3a30', (1, 1))

def arches_lit(w, names, seed):
    """What is switched on, over the front of `arches`, on the night of the ghosts"""
    a = Sheet(w, 920, seed); n = int(w/200); k = w/n
    for i in range(n): lit_window(a, i*k+k*.24, 226, k*.52, 210, 46, i+seed)
    for i in range(0, n-1, 2): shop_open(a, i*k+8, 580, 2*k-16, 330, i+seed)
    if n % 2: shop_open(a, (n-1)*k+8, 580, k-16, 330, 1)
    for s, x, c, z in names: neon(a, x, 552, s, 62, c, z)
    return a
def store_lit():
    a = Sheet(1000, 720, 112); neon(a, 500, 206, 'BALLROOM', 92, '#f2584a', 640)
    for i in range(0, 900, 333): shop_open(a, i+8, 380, 316, 332, i)
    for x in range(118, 890, 40): a.glow((x, 110), 13, '#ffe7a0', .9); a.add(fill(E(x, 110, 5), '#fff8dc'))
    return a

# ───────── The street, between the second visit and the last ─────────
def car(a, x, y, k, c, long=1, flip=1, shine='#ffd9a6'):
    """A car of the seventies from the side, looking right. In centimetres"""
    P = place(x, y, k, 0, flip); z = lambda u: u if u < 60 else u+(long-1)*400 if u > 250 else 60+(u-60)*(1+(long-1)*400/190); L = lambda l: [P(z(u), v) for u, v in l]; d, l = mix(c, '#17121c', .7), mix(c, shine, .6)
    a.shade(curve(L([(-250, 2), (0, 12), (260, 2), (0, -8)])), '#1a141c', P(0, 4), P(0, -12), .9)
    top = curve(L([(-132, -84), (-104, -124), (-74, -134), (60, -136), (96, -130), (134, -88)])); a.add(fill(top, mix(c, '#17121c', .2))); gl = curve(L([(-116, -86), (-94, -119), (-70, -127), (58, -129), (90, -123), (120, -88)])); a.add(fill(gl, '#39414f')); a.shade(gl, '#d9c7b4', P(z(60), -132), P(-30, -80), .8)
    for u in (-40, 34): st(a, L([(u, -130), (u+2, -86)]), 7*k, c, (1, 1))
    ob(a, curve(L([(-246, -70), (-232, -84), (-130, -90), (0, -92), (130, -90), (222, -80), (248, -66), (250, -36), (240, -22), (-238, -22), (-250, -40)])), c, d, P(0, -14), P(0, -78), l, P(0, -98), P(0, -66)); st(a, L([(-240, -62), (0, -66), (244, -60)]), 3*k, l, (.5, .5)); st(a, L([(-248, -32), (0, -30), (248, -32)]), 6*k, '#b9b2b0', (1, 1))
    for u in (-38, 36): st(a, L([(u, -88), (u+2, -56), (u, -28)]), 1.8*k, d, (.6, .6))
    for u in (-160, 166): cx, cy = P(z(u), -27); ob(a, E(cx, cy, 31*k), '#241c26', '#120d14', (cx, cy+30*k), (cx, cy-10*k)); ob(a, E(cx, cy, 16*k), '#b9b2b4', '#4f4a56', (cx-14*k, cy+14*k), (cx+6*k, cy-6*k)); a.add(fill(E(cx, cy, 5*k), '#4a4450'))
    ob(a, curve(L([(236, -64), (248, -62), (250, -48), (238, -48)])), '#fff0c4', '#b9a07c', P(z(236), -48), P(z(248), -62)); a.add(fill(poly(L([(-249, -62), (-242, -66), (-241, -48), (-250, -48)])), '#a8332f'))

def parking():
    """Where the houses were, cars. 18 metres"""
    a = Sheet(1800, 260, 121); T = LEFT; a.add(fill(bx(0, 196, 1800, 64), T('#8d8288')));
    for i, c in enumerate(['#6d8078', '#a8604a', '#d0bd9a']): car(a, 310+i*580, 198, .98, T(c), 1, 1 if i != 1 else -1, '#c9b7b0')
    for x in range(20, 1800, 222): solid(a, T, x, 168, 12, 78, '#a89c92', 1)
    for y in (186, 212): st(a, [(20, y), (460, y+13), (900, y+4), (1340, y+14), (1796, y)], 4, T('#7d7078'), (1, 1))
    litter(a, T, 0, 1790, 256, 30); return a

def billboard():
    """The mall is somewhere else, where one goes by car. 7 × 8 metres"""
    a = Sheet(700, 800, 122); T = LEFT
    for x in (150, 530): solid(a, T, x, 340, 24, 460, '#6d5f63', 1)
    for p in ((162, 780, 542, 420), (542, 780, 162, 420)): st(a, Q(*p), 9, T('#6d5f63'), (1, 1))
    d = bx(14, 24, 672, 340, 2); a.add(fill(d, T('#ead9b4'))); a.shade(d, mix(T('#ead9b4'), SHADE, .6), (0, 380), (0, 130), .7); s = poly([(14, 24), (686, 24), (686, 150), (14, 210)]); a.add(fill(s, T('#c9664c'))); painted(a, 350, 128, 'SHOPPING', 82, T('#fff0cf'), 'font-weight="bold"', .2, wide=520); painted(a, 350, 276, 'MALL', 110, T('#35506b'), 'font-weight="bold"', .2, wide=330); text(a, 350, 334, 'EASY PARKING  →', 36, T('#35506b'), 'font-weight="bold" letter-spacing="3"')
    for p in ((14, 24, 686, 24), (14, 364, 686, 364), (14, 24, 14, 364), (686, 24, 686, 364)): st(a, Q(*p, 6), 9, T('#8d7a70'), (1, 1))
    return a

def music_shop():
    """A window with the songs that W. C. Handy put on paper. 4.4 × 2.5 metres"""
    a = Sheet(880, 500, 123); T = LEFT; solid(a, T, 0, 0, 880, 500, '#6d4a4c', 1); painted(a, 440, 62, 'SHEET MUSIC', 50, '#f0d9a8', 'font-weight="bold" letter-spacing="6"', .2, wide=520); g = bx(26, 84, 828, 372); a.add(fill(g, '#8a6a50')); a.shade(g, '#3a2530', (0, 460), (0, 130), .9); a.glow((440, 150), 430, '#ffd898', .9, 200)
    for x, y, w, c, c2, s, yr, r in ((66, 130, 210, '#5f7f88', '#f3dfb4', ('THE', 'MEMPHIS', 'BLUES'), '1912', -3), (334, 112, 226, '#e9cf9a', '#7a2a30', ('BEALE', 'STREET', 'BLUES'), '1917', 1), (614, 132, 210, '#a8533f', '#fbe7c0', ('ST. LOUIS', 'BLUES'), '1914', 4)):
        a.add(f'<g transform="rotate({r} {x+w/2} {y+140})">'); h = w*1.32; ob(a, bx(x, y, w, h, 1), c, mix(c, '#2a1a28', .6), (x, y+h+40), (x+w*.6, y), mix(c, '#fff4d0', .6), (x+w+10, y), (x+w*.5, y+h*.4)); [st(a, Q(*p), 2.6, c2, (1, 1)) for p in ((x+12, y+12, x+w-12, y+12), (x+w-12, y+12, x+w-12, y+h-12), (x+w-12, y+h-12, x+12, y+h-12), (x+12, y+h-12, x+12, y+12))]
        for i, q in enumerate(s): text(a, x+w/2, y+52+i*35, q, 30 if len(q) < 9 else 27, c2, 'font-weight="bold"')
        Y = y+54+len(s)*35; [st(a, Q(x+28, Y+i*9, x+w-28, Y+i*9), 1.5, c2, (1, 1)) for i in range(5)]
        for i in range(6): X = x+44+i*(w-88)/5; v = Y+8+(i*7 % 26); a.add(fill(E(X, v, 6.6, 5), c2)); st(a, [(X+5, v), (X+5, v-25)], 2.2, c2, (1, 1))
        text(a, x+w/2, y+h-44, 'W. C. HANDY', 20, c2, 'letter-spacing="2"'); text(a, x+w/2, y+h-20, yr, 20, c2); a.add('</g>')
    a.shade(poly([(120, 84), (290, 84), (120, 456), (26, 456), (26, 330)]), '#fff6e0', (60, 84), (230, 430), .3); ob(a, bx(0, 456, 880, 44), T('#8d6a5c'), T('#3a2530'), (0, 510), (0, 456)); [st(a, Q(x, 84, x, 456), 10, T('#a58672'), (1, 1)) for x in (26, 854)]; return a

def shack(c, seed, trim):
    """A house of boards, one room wide, with its porch. 6 × 5.4 metres"""
    a = Sheet(600, 540, seed); T = LEFT; rf = poly([(8, 168), (300, 26), (592, 168), (592, 190), (300, 52), (8, 190)]); wall = poly([(40, 500), (40, 176), (300, 50), (560, 176), (560, 500)]); a.add(fill(wall, T(c))); b = T(c)
    def boards():
        for y in range(60, 500, 17): st(a, Q(36, y, 564, y, 9, 1), 2.6, mix(b, SHADE, .55), (1, 1)); random.random() < .5 and st(a, Q(R(40, 300), y+4, R(320, 560), y+4, 5, 1), 1.6, mix(b, '#fff0d4', .4), (.2, .2))
        for _ in range(16): X, Y = R(40, 530), R(180, 480); a.add(fill(bx(X, Y, R(16, 46), 15, 1), mix(b, random.choice(['#b9a48f', '#4b3a40']), .5)))
    a.inside(wall, boards); a.shade(wall, mix(b, SHADE, .8), (20, 0), (520, 0), .7); a.add(fill(rf, T('#7d6a6c'))); [st(a, Q(*p), 7, T('#c0aea4'), (1, 1)) for p in ((8, 170, 302, 27), (298, 27, 592, 170))]
    opening(a, T, 96, 290, 92, 132, 'curtain'); opening(a, T, 412, 290, 92, 132, 'ply'); ob(a, bx(246, 282, 104, 218), T('#5a4048'), T('#2a1f2a'), (240, 0), (350, 0)); g = bx(262, 300, 72, 84); a.add(fill(g, '#e9b25c')); a.glow((298, 344), 74, '#ffdf9a', .7)
    pr = poly([(0, 268), (26, 232), (574, 232), (600, 268)]); a.add(fill(pr, T('#8d7a78'))); a.shade(pr, SHADE, (0, 272), (0, 236), .7); [st(a, Q(x, 236, x+(x-300)*.05, 266), 2, T('#5d4c54'), (1, 1)) for x in range(40, 580, 32)]; a.shade(bx(40, 268, 520, 60), SHADE, (0, 262), (0, 330), .8)
    for x in (22, 196, 390, 564): solid(a, T, x-8, 266, 16, 236, trim, 1)
    for x0, x1 in ((22, 196), (390, 564)): st(a, Q(x0, 420, x1, 420), 8, T(trim), (1, 1)); [st(a, Q(x, 422, x, 498, 2), 4, T(trim), (1, 1)) for x in range(x0+18, x1, 20)]
    solid(a, T, 4, 498, 592, 20, '#9d8a80', 1); a.add(fill(bx(20, 518, 560, 22), T('#3a2f38'))); [solid(a, T, 236-i*9, 510+i*10, 124+i*18, 10, '#b0a094', 0) for i in range(3)]
    st(a, [(440, 496), (436, 452), (446, 404)], 7, T('#b98a5c'), (1, 1)); ob(a, bx(440, 452, 52, 9), T('#b98a5c'), T('#4a2f33'), (430, 0), (480, 0)); [st(a, Q(x, 460, x+2, 496, 2), 5, T('#a5764f'), (1, 1)) for x in (446, 482)]; litter(a, T, 0, 590, 537, 18); return a

def limousine():
    """It shines so much that the street is in its doors: the little houses, upside down, and the light of his window. 7.6 × 1.8 metres; two units are one centimetre"""
    a = Sheet(1520, 360, 131); C, D, W = '#25222e', '#0f0c14', '#ffe9c4'; a.shade(curve([(30, 338), (760, 320), (1490, 338), (760, 358)]), '#15101a', (0, 340), (0, 318), 1)
    roof = curve([(330, 148), (392, 66), (450, 46), (760, 40), (1060, 44), (1120, 62), (1196, 148)]); ob(a, roof, C, D, (0, 150), (0, 50), '#a79aa4', (0, 26), (0, 66)); gl = curve([(362, 146), (412, 78), (456, 62), (760, 56), (1052, 60), (1102, 76), (1160, 146)]); a.add(fill(gl, '#4a5568')); a.shade(gl, '#ecd3b0', (1000, 50), (640, 160), .9); a.shade(gl, '#1b1722', (340, 0), (720, 0), .8)
    for x, s in ((470, -14), (648, 0), (850, 0), (1040, 12)): st(a, [(x, 52), (x+s, 148)], 16, C, (1, 1))
    for q in ([(500, 74), (560, 72), (530, 140), (476, 142)], [(890, 66), (950, 66), (930, 140), (872, 140)]): a.shade(poly(q), '#fff6e2', (q[0][0], 60), (q[2][0], 150), .6)
    bd = curve([(36, 196), (60, 160), (330, 150), (760, 144), (1196, 148), (1400, 158), (1476, 184), (1490, 230), (1482, 276), (1460, 290), (60, 290), (34, 270)]); a.add(fill(bd, C))
    def street():
        a.shade(bx(0, 140, 1520, 60), '#f6d9ae', (0, 138), (0, 190), 1); a.shade(bx(0, 226, 1520, 80), '#6d5f63', (0, 300), (0, 222), .85)
        for x, w, c in ((210, 120, '#8d6a60'), (420, 96, '#a5765c'), (640, 130, '#7d6a70'), (880, 104, '#b08a68'), (1090, 126, '#8a5f58')): a.add(fill(poly([(x, 182), (x+w/2, 166), (x+w, 182), (x+w-4, 226), (x+4, 226)]), c, 'opacity=".72"')); a.add(fill(bx(x+w*.4, 196, w*.2, 30), '#ffce7a', 'opacity=".9"')); a.add(fill(bx(x+w*.12, 194, w*.16, 15), '#3a2c38', 'opacity=".7"'))
        for x in range(160, 1400, 190): st(a, [(x, 232), (x+70, 238), (x+150, 233)], 3, '#f6e2c0', (.1, .1), .6)
    a.inside(bd, street); st(a, [(44, 176), (330, 153), (760, 147), (1196, 151), (1470, 180)], 7, W, (.3, .4)); st(a, [(42, 262), (760, 266), (1484, 258)], 9, '#d0c6c4', (1, 1)); st(a, [(42, 258), (760, 262), (1484, 254)], 2.6, '#fffaf0', (.8, .8))
    for x in (652, 846, 1046): st(a, [(x, 150), (x+2, 210), (x, 284)], 3, D, (.8, .8)); ob(a, bx(x-52, 176, 34, 8), '#e9e0da', '#7d7680', (0, 186), (0, 174))
    for cx in (250, 1262): ob(a, E(cx, 282, 60), '#1b151e', '#0d0a10', (cx, 340), (cx, 250)); a.add(fill(E(cx, 282, 42), '#efe7de')); ob(a, E(cx, 282, 34), '#a9a2aa', '#3f3a46', (cx-30, 316), (cx+10, 262), '#fffaf0', (cx+34, 250), (cx, 280)); [st(a, [(cx, 282), (cx+math.cos(t)*30, 282+math.sin(t)*30)], 3.4, '#6d6670', (1, 1)) for t in [i*.785 for i in range(8)]]; a.add(fill(E(cx, 282, 9), '#fff6e2'))
    ob(a, curve([(1450, 186), (1474, 188), (1482, 214), (1456, 216)]), '#fff2cc', '#c9a87c', (1450, 220), (1476, 190)); a.add(fill(bx(36, 196, 12, 44), '#c23b34')); ob(a, curve([(1440, 262), (1500, 258), (1504, 280), (1440, 284)]), '#e2dad8', '#6d6670', (0, 286), (0, 258)); ob(a, curve([(30, 262), (80, 264), (80, 286), (18, 280)]), '#e2dad8', '#6d6670', (0, 286), (0, 258)); st(a, [(1130, 52), (1140, 20), (1143, -2)], 2.4, '#c9c0c0', (1, .4))
    for x, y, s in ((1290, 152, 26), (470, 148, 20), (900, 44, 18)): st(a, [(x-s, y), (x, y-1), (x+s, y)], 5, '#fffdf4', (0, 0)); st(a, [(x, y-s), (x+1, y), (x, y+s)], 5, '#fffdf4', (0, 0))
    return a

# ───────── The room, again ─────────
def gifts():
    """What one had to bring, on the quilt. 460 units are one metre: 0.52 × 0.44"""
    a = Sheet(240, 202, 141); gifts_in(a); return a
def gifts_in(a):
    a.shade(curve([(12, 190), (120, 178), (232, 188), (120, 200)]), '#241621', (40, 196), (220, 180), .85)
    b = curve([(40, 192), (37, 110), (42, 88), (58, 72), (61, 30), (81, 30), (84, 72), (100, 88), (105, 110), (102, 192), (71, 196)]); a.add(f'<path d="{b}" fill="#7d4a2a"/>'); a.shade(b, '#2b161c', (34, 0), (90, 0), .9); a.shade(b, '#f6b45a', (110, 100), (72, 130), .95); ob(a, bx(59, 10, 24, 24), '#2a2029', '#120c12', (58, 0), (80, 0)); ob(a, bx(40, 108, 62, 62, 1), '#2a2430', '#15101a', (38, 0), (90, 0)); [st(a, Q(*p, 2, .3), 1.8, '#f0e2c8', (1, 1)) for p in ((45, 114, 97, 114), (97, 114, 97, 164), (97, 164, 45, 164), (45, 164, 45, 114))]; text(a, 71, 136, 'WHISKEY', 9.6, '#f6ead2', 'font-weight="bold"'); [st(a, Q(54, y, 88, y, 2), 1.6, '#f0e2c8', (.8, .8)) for y in (146, 154)]; st(a, [(97, 96), (98, 130), (96, 180)], 4, '#fff0c0', (.1, .1))
    d = poly([(118, 142), (222, 130), (230, 176), (126, 190)]); ob(a, d, '#a8332f', '#4f1a24', (116, 0), (210, 0), '#ef8f6c', (236, 120), (190, 160)); tp = poly([(118, 142), (134, 128), (232, 117), (222, 130)]); a.add(fill(tp, '#c9503f')); st(a, [(118, 142), (222, 130)], 3, '#f6b48c', (.6, 1)); a.add(fill(poly([(136, 150), (210, 141), (214, 164), (140, 174)]), '#f6e8cc')); a.add('<g transform="rotate(-7 176 160)">'); text(a, 176, 163, 'CIGARETTES', 9.4, '#7a2a30', 'font-weight="bold"'); a.add('</g>')

def laugh():
    """Two more visitors, laughing at what they take for a joke. We don’t know who they were. 1.8 × 1.9 metres; 3 units are one centimetre"""
    a = Sheet(540, 570, 142); a.shade(curve([(40, 556), (270, 540), (510, 556), (270, 569)]), '#1f141c', (300, 0), (40, 0), .8); LT = '#ffc98c'
    # a man with curls, bent back, with a hand on his stomach
    S = ('#c98d66', '#5f3434', '#ffd0a0')
    for q in ([(150, 330), (138, 440), (132, 548)], [(206, 330), (214, 440), (222, 548)]): ob(a, limb(q, [66, 50, 42]), '#4d5a6c', '#232838', (q[0][0]-40, 0), (q[0][0]+14, 0), '#aebcc0', (q[0][0]+50, 0), (q[0][0]+14, 0)); ob(a, curve([(q[2][0]-24, 540), (q[2][0]+12, 534), (q[2][0]+50, 552), (q[2][0]+46, 560), (q[2][0]-24, 560)]), '#5a3a34', '#22161c', (0, 562), (0, 536))
    ob(a, curve([(116, 350), (104, 250), (92, 180), (120, 136), (170, 126), (216, 146), (236, 200), (236, 280), (240, 352), (180, 362)]), '#7d6a48', '#33282c', (90, 0), (200, 0), LT, (250, 180), (200, 220)); [st(a, q, 4, '#54462f', (.1, .2)) for q in ([(150, 150), (160, 240), (150, 346)], [(206, 170), (196, 250), (206, 350)])]
    ob(a, limb([(126, 168), (110, 250), (186, 276)], [58, 48, 34]), '#8d7850', '#33282c', (90, 300), (140, 190), LT, (190, 240), (140, 250)); ob(a, E(200, 276, 22, 16), S[0], S[1], (186, 290), (206, 262))
    a.add(fill(curve([(136, 140), (140, 100), (182, 104), (186, 146), (160, 158)]), mix(S[0], S[1], .45))); P = place(160, 82, 2.9, -24); face(a, P, 2.9, S, None, 'shut', .95); [a.add(fill(E(*P(u, v), 14, 13), random.choice(['#4a2c26', '#5f3a2c', '#3a2224']))) for u, v in ((-9, -3), (-12, 2), (-10, 8), (-11, -8), (-6, -13), (0, -16), (6, -15), (-3, -14), (-13, -2), (9, -12))]
    # and a woman with her hand over her mouth
    S = SKINS[2]; ob(a, curve([(346, 340), (330, 440), (316, 530), (400, 544), (480, 528), (462, 430), (448, 340)]), '#8c4a5c', '#3a1f30', (310, 0), (430, 0), LT, (490, 420), (440, 440)); [st(a, q, 5, '#5f2f42', (.1, .6)) for q in ([(376, 360), (366, 450), (360, 536)], [(416, 360), (424, 450), (430, 536)])]; [ob(a, curve([(x-16, 540), (x+12, 536), (x+34, 552), (x+30, 560), (x-16, 560)]), '#4a2a30', '#1f141c', (0, 562), (0, 536)) for x in (372, 424)]
    ob(a, curve([(340, 348), (332, 260), (326, 200), (350, 166), (396, 156), (440, 170), (462, 210), (456, 280), (452, 350), (396, 358)]), '#d9b06a', '#6d4434', (322, 0), (430, 0), '#fff0c0', (474, 190), (430, 230)); ob(a, limb([(446, 196), (476, 262), (440, 300)], [44, 36, 26]), '#c99c58', '#6d4434', (430, 310), (470, 220))
    a.add(fill(curve([(376, 170), (378, 132), (414, 132), (418, 170), (396, 184)]), mix(S[0], S[1], .45))); P = place(394, 112, 2.75, 12, -1); [a.add(fill(E(*P(u, v), 17, 16), random.choice(['#241820', '#2f2028', '#1d131a']))) for u, v in ((-10, 2), (-14, -4), (-13, 8), (-11, -12), (-5, -18), (3, -20), (10, -17), (-17, 2), (-3, -14))]; face(a, P, 2.75, S, '#a83a40', 'shut', .95); [a.add(fill(E(*P(u, v), 15, 14), random.choice(['#241820', '#2f2028']))) for u, v in ((-9, -12), (-2, -17), (6, -16), (-13, -5))]
    ob(a, limb([(352, 200), (318, 236), (356, 158)], [44, 36, 24]), '#d9b06a', '#6d4434', (310, 250), (360, 180), '#fff0c0', (372, 190), (336, 210)); ob(a, curve([(346, 158), (350, 136), (364, 122), (382, 126), (380, 142), (366, 160)]), S[0], S[1], (344, 164), (376, 126)); [st(a, [(360+i*6, 138-i*3), (370+i*5, 128-i*2)], 5, S[0], (.8, .8)) for i in range(3)]; return a

def from_his_bed():
    """The same visit, from the pillow. He could hardly see: what is near is sharp, and the visitors have no face. 1800 × 1010, a picture of its own"""
    a = Sheet(1800, 1010, 151); full = bx(-20, -20, 1840, 1050); a.defs.append('<filter id="far" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="8.5"/></filter><filter id="mid" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter>')
    def room():
        a.add(fill(full, '#9a6a48')); [a.add(fill(bx(x, -20, 12, 760), '#875a3d')) for x in range(0, 1800, 74)]
        a.add(fill(poly([(-20, 700), (1820, 700), (1820, 1030), (-20, 1030)]), '#6d4636')); [a.add(fill(bx(-20, y, 1840, 5), '#54332c')) for y in (730, 764, 806, 860)]; a.add(fill(bx(-20, 684, 1840, 22), '#4f3030'))
        # the window, and the door that they left open: the street, and what shines in it
        a.add(fill(bx(1330, 190, 270, 300), '#5b4038'), fill(bx(1350, 210, 230, 260), '#c9b8a8'), fill(bx(1350, 380, 230, 90), '#9a7a70'), fill(curve([(1340, 200), (1450, 200), (1410, 330), (1380, 480), (1340, 490)]), '#a8533f')); a.add(fill(bx(1458, 205, 10, 270), '#5b4038'), fill(bx(1345, 334, 240, 10), '#5b4038'))
        a.add(fill(bx(636, 120, 330, 590), '#4a2f35'), fill(bx(662, 146, 278, 560), '#ead6b8'), fill(bx(662, 146, 278, 190), '#aeb4bd'), fill(bx(662, 300, 90, 200), '#8d6a60'), fill(bx(752, 340, 100, 160), '#a8806a'), fill(bx(852, 318, 90, 180), '#7d6a70'), fill(bx(662, 560, 278, 146), '#a3958c'))
        a.add(fill(curve([(640, 510), (700, 462), (900, 456), (960, 500), (960, 590), (640, 596)]), '#1d1a26'), fill(curve([(690, 500), (716, 472), (880, 468), (930, 500)]), '#8fa0b4'), fill(bx(662, 512, 278, 7), '#fff6e0'), fill(E(742, 592, 30), '#15121a'), fill(E(742, 592, 14), '#e9e2dc'), fill(E(898, 498, 11), '#ffffff'), fill(E(700, 540, 7), '#ffffff'))
        a.add(fill(poly([(940, 130), (1050, 96), (1050, 760), (940, 706)]), '#7a5140'), fill(E(1030, 440, 10), '#e2b85c'))
    a.group('filter="url(#far)"', room); a.shade(full, '#2b1a25', (-40, 0), (760, 0), .9); a.shade(full, '#2b1a25', (0, -60), (0, 300), .8); a.glow((1500, 420), 760, '#ffcf82', .62, 560); a.shade(poly([(662, 706), (940, 706), (1180, 1010), (560, 1010)]), '#f6dfb8', (0, 690), (0, 960), .6)
    def people():
        # the two who laugh, by the window
        for x, y, c, h, sk, k in ((1268, 352, '#857048', '#4a2c26', '#d9a07a', 1), (1444, 380, '#d0a862', '#241820', '#a46a45', .95)):
            a.add(fill(curve([(x-80*k, 740), (x-96*k, 560), (x-78*k, y+104), (x-20*k, y+70), (x+34*k, y+72), (x+86*k, y+110), (x+98*k, 570), (x+84*k, 740)]), c), fill(E(x+4, y, 42*k, 52*k), sk), fill(curve([(x-50*k, y+6), (x-50*k, y-44), (x, y-74), (x+50*k, y-46), (x+50*k, y-2), (x+20, y-34), (x-22, y-34)]), h), fill(E(x+6, y+22, 15*k, 8*k), '#4a1f24'))
        # Ginny, to one side, with her glass
        a.add(fill(curve([(170, 800), (176, 560), (232, 470), (316, 452), (392, 480), (434, 570), (446, 800)]), '#a8503f'), fill(E(314, 372, 50, 62), '#7d4c34'), fill(curve([(256, 386), (258, 314), (312, 288), (368, 316), (372, 384), (346, 330), (286, 330)]), '#dda34c'), fill(limb([(414, 540), (474, 620), (492, 540)], [56, 46, 34]), '#a8503f'), fill(bx(474, 452, 42, 74), '#e8ae4a'), fill(bx(470, 440, 50, 20), '#fff3da'))
        # and her, in the middle, on the other chair. The hair, the beret, the dark coat; where the face was, light
        a.add(fill(bx(906, 640, 16, 200), '#3a2430'), fill(bx(1112, 640, 16, 200), '#3a2430'))
        a.add(fill(curve([(880, 820), (872, 660), (892, 540), (950, 492), (1060, 490), (1122, 536), (1144, 660), (1140, 820)]), '#3b3444'), fill(curve([(936, 400), (918, 470), (906, 560), (930, 620), (966, 600), (1000, 520), (1040, 600), (1082, 618), (1104, 556), (1092, 466), (1074, 398), (1006, 350)]), '#dcb56e'), fill(E(1005, 418, 42, 58), '#e6b894'), fill(curve([(962, 420), (966, 372), (1004, 352), (1046, 374), (1050, 420), (1034, 384), (980, 382)]), '#d0a45c'), fill(curve([(936, 378), (932, 338), (976, 306), (1040, 304), (1086, 332), (1082, 372), (1010, 356)]), '#33232f'), fill(limb([(912, 580), (900, 690), (990, 730)], [64, 54, 40]), '#332c3c'), fill(limb([(1110, 580), (1126, 690), (1040, 732)], [64, 54, 40]), '#443b4e'), fill(E(1014, 736, 42, 22), '#dca884'))
    a.group('filter="url(#far)"', people); a.glow((1030, 440), 210, '#ffe0a8', .5, 220); a.shade(curve([(884, 820), (878, 660), (896, 560), (950, 508), (1010, 560), (1010, 820)]), '#15101a', (860, 0), (1010, 0), .6); a.shade(curve([(176, 800), (182, 560), (236, 476), (316, 458), (388, 486), (428, 570), (440, 800)]), '#2b1a25', (150, 0), (400, 0), .8)
    # the foot of the bed
    I, IL = '#3b2c36', '#d99c6c'
    def rail():
        for x in range(330, 1500, 130): st(a, Q(x, 700, x-(900-x)*.05, 860), 13, I, (1, 1)); st(a, Q(x+4, 704, x+4-(900-x)*.05, 850), 3, IL, (1, 1))
        st(a, [(230, 860), (246, 724), (300, 694), (900, 680), (1500, 694), (1560, 724), (1580, 860)], 24, I, (1, 1)); st(a, [(262, 716), (320, 688), (900, 672), (1490, 688), (1546, 718)], 6, IL, (.4, .8)); [ob(a, E(x, 700, 25), '#d9a552', '#5e3a22', (x-22, 724), (x+8, 692), '#fff0c0', (x+24, 680), (x, 704)) for x in (244, 1566)]
    a.group('filter="url(#mid)"', rail)
    # the quilt: one knee up, and on the other side nothing
    C = ['#a8473d', '#d9a85a', '#5f7f80', '#e6cfa4', '#6b4a5c', '#b9744a', '#3f5a66']; qd = curve([(-40, 1040), (30, 920), (190, 846), (420, 820), (640, 826), (800, 812), (900, 758), (1010, 738), (1110, 772), (1190, 832), (1400, 830), (1640, 856), (1790, 930), (1850, 1040)]); a.add(fill(qd, '#8c5a4c'))
    def patches():
        ys = [738, 776, 818, 866, 922, 986, 1060]; last = None
        for r in range(6):
            z = 74+r*17; n = int(2000/z)+2
            for i in range(-n//2, n//2+1):
                c = random.choice([q for q in C if q != last]); last = c; f0, f1 = z, z+17; h = lambda x, y: y-34*math.exp(-((x-1005)/190)**2)*(1060-y)/320; p = [(900+i*f0, ys[r]), (900+(i+1)*f0, ys[r]), (900+(i+1)*f1, ys[r+1]), (900+i*f1, ys[r+1])]; p = [(x, h(x, y)) for x, y in p]; a.add(fill(poly(p), c)); k = (i*3+r) % 5
                if k == 0: a.add(fill(poly([p[3], p[1], p[2]]), random.choice(C)))
                if k == 2: m = [((p[j][0]+p[(j+1) % 4][0])/2, (p[j][1]+p[(j+1) % 4][1])/2) for j in range(4)]; a.add(fill(poly(m), random.choice(C))); a.add(fill(E(sum(q[0] for q in p)/4, sum(q[1] for q in p)/4, 8, 5), '#f0dcb4'))
                st(a, Q(p[0][0]+5, p[0][1]+4, p[1][0]-5, p[1][1]+4, 3), 2.4, '#f6e6c4', (.9, .9), .6); st(a, Q(p[0][0]+4, p[0][1]+6, p[3][0]+4, p[3][1]-4, 3), 2.4, '#3a2430', (.8, .8), .45)
        a.shade(qd, '#2c1c2a', (-60, 0), (760, 0), .95); a.shade(qd, '#ffdc98', (1860, 760), (1180, 960), .75); a.shade(curve([(760, 860), (880, 776), (960, 760), (900, 900), (820, 1040), (700, 1040)]), '#2c1c2a', (740, 0), (960, 0), .8); a.shade(qd, '#2c1c2a', (0, 1060), (0, 900), .7)
    a.inside(qd, patches); st(a, [(190, 848), (420, 822), (640, 828), (800, 814), (900, 760), (1010, 740), (1110, 774), (1190, 834), (1400, 832), (1640, 858)], 7, '#f6e2ba', (.2, .5))
    # what they have brought, and the box where the money goes
    a.add('<g transform="translate(1236 664) scale(1.02)">'); g = gifts_in(a); a.add('</g>')
    ob(a, poly([(420, 790), (640, 782), (650, 866), (428, 876)]), '#c98f4e', '#4f2a28', (400, 0), (630, 0), '#f3c98a', (660, 0), (610, 0)); a.add(fill(poly([(408, 772), (646, 762), (650, 786), (414, 798)]), '#e3b272')); a.add('<g transform="rotate(-2.4 534 840)">'); text(a, 536, 846, 'BUSINESS', 34, '#4a2328', 'font-weight="bold" letter-spacing="2"'); a.add('</g>')
    # his guitar and his hands, as he sees them: the neck goes up to the left
    a.shade(curve([(980, 1040), (1040, 930), (1300, 860), (1560, 900), (1660, 1040)]), '#1f141c', (0, 1040), (0, 850), .8)
    a.add('<g transform="translate(1270 1000) rotate(190) scale(3.1)">'); guitar_of_his(a); a.add('</g>')
    nk = lambda u: (1270-u*3.05, 1000-u*.54)
    ob(a, curve([(560, 1040), (600, 1000), (690, 960), (760, 980), (800, 1040)]), '#efe3cb', '#8d7a88', (560, 0), (760, 0), '#fffaf0', (800, 940), (720, 1010)); x, y = 830, 926
    ob(a, curve([(x-96, y+70), (x-60, y+20), (x-6, y+8), (x+52, y+20), (x+76, y+56), (x+56, y+100), (x-50, y+112)]), K, KD, (x-100, y+100), (x+20, y+20), KL, (x+80, y), (x+10, y+50))
    for i in range(4): X = x-46+i*34; st(a, [(X-4, y+40), (X-10, y-4), (X+6, y-34), (X+18, y-22)], 27, K, (.9, .7)); st(a, [(X+9, y-22), (X+2, y+4), (X+8, y+34)], 4, KD, (.1, .1)); st(a, [(X-16, y+8), (X-6, y-20), (X+4, y-32)], 4, KL, (.1, .1)); a.add(fill(E(X+15, y-25, 6, 5), '#d9a888'))
    X = x+56; st(a, [(X-14, y+30), (X-20, y-4), (X-8, y-34)], 34, '#aeb4bb', (1, 1)); st(a, [(X-8, y+26), (X-13, y-4), (X-2, y-30)], 8, '#fffdf4', (.8, .8)); st(a, [(X-28, y+22), (X-32, y-2), (X-23, y-26)], 5, '#5d616c', (.8, .8))
    ob(a, curve([(1700, 1040), (1660, 950), (1560, 900), (1470, 906), (1440, 950), (1480, 1000), (1540, 1040)]), '#efe3cb', '#8d7a88', (0, 1050), (0, 920), '#fffaf0', (1700, 900), (1560, 960)); st(a, [(1462, 902), (1440, 938), (1462, 984)], 20, '#d9c7ae', (.8, .8)); ob(a, curve([(1456, 906), (1400, 880), (1348, 884), (1322, 914), (1340, 952), (1400, 972), (1458, 966)]), K, KD, (0, 980), (0, 890), KL, (1420, 860), (1390, 930))
    for i, (u, v) in enumerate(((1296, 934), (1292, 956), (1302, 976), (1322, 992))): st(a, [(1372, 912+i*14), (1330, 908+i*18), (u, v)], 23, K, (1, .66)); st(a, [(1366, 904+i*14), (1332, 900+i*18), (u+8, v-8)], 3.6, KL, (.1, .1)); a.add(fill(E(u+1, v-1, 5.4, 4.4), '#d9a888'))
    # the rim of his glasses, at the very edge of what he sees
    for q in ([(-10, 150), (60, 40), (190, -20)], [(1810, 150), (1740, 40), (1610, -20)]): st(a, q, 30, '#1f1720', (1, 1)); st(a, [(x+10, y+12) for x, y in q], 4, '#7d5a50', (.4, .4))
    return a

NEW = {
    'house-b': lambda: his_house('#8f8a7e', 81, ['curtain', 'planks', 'broken', 'ply'], ['ply', 'curtain']), 'house-c': lambda: his_house('#b58a5c', 82, ['ply', 'bricked', 'planks', 'curtain'], ['planks', 'curtain']), 'house-d': lambda: his_house('#8a5f60', 83, ['broken', 'ply', 'curtain', 'planks'], ['curtain', 'broken']),
    'bed-point': lambda: bed(True), 'gifts': gifts, 'laugh': laugh,
    'dancers': dancers, 'deals': deals, 'furs': furs, 'band': band_out, 'strollers': strollers,
    'arches-lit': lambda: arches_lit(1200, [('CAFE', 200, '#f2a33c', 190), ('BARBER', 600, '#5fc0c4', 260), ('BILLIARDS', 1000, '#f2584a', 330)], 24), 'studio-lit': lambda: arches_lit(900, [('HOT TAMALES', 260, '#f2584a', 400), ('DRUGS', 690, '#6fc28a', 210)], 35), 'store-lit': store_lit,
    'parking': parking, 'billboard': billboard, 'music-shop': music_shop, 'shack-a': lambda: shack('#a99c8c', 124, '#cfc0aa'), 'shack-b': lambda: shack('#7f948c', 125, '#d8c8a8'), 'limousine': limousine, 'from-his-bed': from_his_bed,
}
SOLID.add('from-his-bed'); SIZE.update({'gifts': 2.2, 'laugh': 1.15, 'dancers': 2.2, 'deals': 2.2, 'furs': 2.2, 'band': 2.2, 'strollers': 2.2, 'bed-point': 1.25, 'music-shop': 1, 'limousine': 1, 'shack-a': 1.1, 'shack-b': 1.1, 'billboard': .8, 'parking': .9, 'arches-lit': .8, 'studio-lit': .8, 'store-lit': .8})

if __name__ == '__main__': main(NEW)
