"""“Song for Sharon”, from the weddings to the two lives (parts 8 to 11).
python scripts/ilustracion/sharon_d.py public/illustrations/sharon [name…]"""
from sharon_c import *
from ref_g import bulbs

def lace(a,x,y,r,o=1,c='#fffdf4'):
    """A flower of lace"""
    a.add(f'<g fill="none" stroke="{c}" opacity="{o}">',f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*.3:.1f}" stroke-width="{r*.13:.1f}"/>',*[f'<circle cx="{x+math.cos(t*math.pi/4)*r*.68:.1f}" cy="{y+math.sin(t*math.pi/4)*r*.68:.1f}" r="{r*.25:.1f}" stroke-width="{r*.1:.1f}"/>' for t in range(8)],'</g>')
def scallop(a,L,r,c='#fffdf4',o=1):
    a.add(*[f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="none" stroke="{c}" stroke-width="{r*.34:.1f}" opacity="{o}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{r*.3:.1f}" fill="{c}" opacity="{o}"/>' for x,y in L])

def wedding():
    """At the height of a child, between the coats: the bride comes out of the church"""
    a=Art(800,600,101); bg(a,'#6fa0b4','#cfdccb','#f6dfa8',430); a.glow((640,120),260,'#fff0b8',.95,170)
    for x0,x1,y,h in ((20,250,110,34),(560,820,84,30)): cloud(a,x0,x1,y,h,'#e9e2cf','#fffaea','#9cb4ba')
    ob(a,poly([(-9,412),(809,406),(809,609),(-9,609)]),'#c9a052','#7a5a34',(0,620),(0,420)); a.add(fill(poly([(700,408),(700,352),(708,340),(728,340),(736,352),(736,408)]),'#a4503a'),fill(poly([(744,408),(744,364),(752,354),(766,354),(774,364),(774,408)]),'#5d7d72'))
    # the wooden church
    ob(a,poly([(196,420),(196,196),(400,92),(604,196),(604,420)]),'#f6efdc','#a8a2a4',(180,420),(560,160),'#fffaf0',(620,150),(500,240)); a.add(*[brush([(200,y),(400,y+1),(600,y)],1.6,'#b8b0ac','opacity=".7"',taper=(1,1)) for y in range(206,420,13)]); a.add(fill(poly([(176,206),(400,82),(624,206),(616,218),(400,102),(184,218)]),'#8c4238'),fill(poly([(400,82),(624,206),(616,218),(400,102)]),'#b55a44'))
    ob(a,poly([(352,120),(352,4),(448,4),(448,120)]),'#f3ead4','#a49ea2',(340,0),(440,0),'#fffaf0',(456,0),(410,0)); a.add(*[brush([(354,y),(446,y)],1.6,'#b8b0ac','opacity=".7"',taper=(1,1)) for y in range(10,118,13)],fill('M374 84V40Q400 8 426 40V84Z','#4b3a48'),fill(curve([(384,72),(388,56),(394,46),(406,46),(412,56),(416,72),(400,76)]),'#d9a540'),fill(E(400,77,4),'#8a5a30'),brush([(389,66),(393,54),(398,49)],3,'#ffe9a8'),fill(poly([(340,8),(460,8),(452,-10),(348,-10)]),'#8c4238'))
    a.add(*[brush([(x,y),(x+s*9,y-6),(x+s*16,y-2)],2.6,'#fff6dc',taper=(.3,.3)) for x,y,s in ((436,50,1),(440,66,1),(364,50,-1),(360,66,-1))])
    for x in (238,520): a.add(fill(f'M{x} 350V270Q{x+21} 232 {x+42} 270V350Z','#5d5a6e'),fill(f'M{x+5} 346V272Q{x+21} 242 {x+37} 272V346Z',C_(['#d98a5a','#c97a5e'])),brush([(x+21,246),(x+21,346)],3,'#5d5a6e',taper=(1,1)),brush([(x+5,300),(x+37,300)],3,'#5d5a6e',taper=(1,1)))
    a.add(fill('M330 420V262Q400 176 470 262V420Z','#8a5a40'),fill('M342 420V266Q400 194 458 266V420Z','#33222c')); a.glow((400,330),74,'#ffce7a',.8)
    for i in range(4): w=92+i*22; y=412+i*13; ob(a,poly([(400-w,y),(400+w,y),(400+w+4,y+14),(400-w-4,y+14)]),'#d9cdb8','#8d8488',(0,y+18),(0,y),'#fffaf0',(0,y-3),(0,y+6))
    # the two who got married
    def groom():
        P=lambda u,v:(446+u*.72,428+v*.72); ob(a,curve([P(-32,0),P(-34,-90),P(-38,-170),P(-20,-214),P(20,-214),P(40,-170),P(34,-90),P(30,0)]),'#33303f','#14111b',P(-40,0),P(30,0),'#8d8aa0',P(48,0),P(20,0)); a.add(fill(poly([P(-10,-212),P(12,-212),P(2,-150)]),'#f6efe0'),fill(curve([P(-9,-203),P(0,-206),P(11,-203),P(10,-194),P(0,-198),P(-8,-194)]),'#33222c'),fill(E(*P(1,-242),14,17.5),SKIN)); a.shade(E(*P(1,-242),14,17.5),SKIND,P(-20,0),P(16,0),.8); a.add(fill(curve([P(-21,-240),P(-22,-262),P(0,-274),P(21,-264),P(22,-244),P(14,-256),P(-12,-256)]),'#4a2f2a'),fill(E(*P(20,-184),4.6),'#c8362c'))
    groom(); P=lambda u,v:(366+u*.82,440+v*.82)
    a.add(fill(curve([P(-20,-256),P(-52,-180),P(-88,-80),P(-124,8),P(-60,16),P(40,10),P(60,-60),P(38,-180),P(20,-256)]),'#fffdf6','opacity=".5"')); ob(a,curve([P(-22,-146),P(22,-146),P(44,-90),P(66,-30),P(84,8),P(20,16),P(-50,16),P(-90,8),P(-66,-34),P(-42,-90)]),'#fbf6e8','#a9a0b4',P(-90,20),P(40,-120),'#fffdf6',P(96,0),P(30,-60)); ob(a,curve([P(-25,-206),P(-10,-212),P(10,-212),P(25,-206),P(24,-176),P(20,-144),P(-20,-144),P(-24,-176)]),'#fbf6e8','#a9a0b4',P(-32,0),P(24,0)); a.add(fill(limb([P(-22,-202),P(-40,-168),P(-6,-148)],[13,12,9]),'#f3ead9'),fill(limb([P(22,-202),P(40,-168),P(6,-148)],[13,12,9]),'#fffdf6'))
    for v,w in ((-6,82),(-34,62)): scallop(a,[P(-w+i*(2*w/(w//6)),v+6*math.cos((i/(w//6)-.5)*2.4)) for i in range(w//6+1)],4.2)
    a.add(*[fill(E(*P(R(-20,20),-146+R(-14,14)),R(6,9)),C_(['#d9604a','#f0b8a0','#c8362c','#f6e0b8'])) for _ in range(13)],*[fill(E(*P(R(-30,30),-138+R(-8,16)),R(3,5)),'#5f8a50') for _ in range(8)])
    a.add(fill(E(*P(0,-236),14.5,17.5),SKIN)); a.shade(E(*P(0,-236),14.5,17.5),SKIND,P(-22,0),P(14,0),.7); a.add(fill(curve([P(-19,-230),P(-22,-254),P(0,-266),P(22,-254),P(19,-230),P(12,-248),P(-12,-248)]),'#6b3a2a')); vl=curve([P(-24,-258),P(0,-272),P(24,-258),P(34,-226),P(38,-184),P(0,-172),P(-38,-184),P(-34,-226)]); a.add(fill(vl,'#fffdf6','opacity=".52"')); scallop(a,[P(-38+i*7.7,-183+8*math.sin(i/10*math.pi)) for i in range(11)],3.1); a.add(*[fill(E(*P(-20+i*8,-258-7*math.sin(i/5*math.pi)),4.4),'#fffdf6') for i in range(6)])
    for _ in range(120): x,y=R(210,600),R(200,470); a.add(f'<g transform="translate({x:.0f} {y:.0f}) rotate({R(0,180):.0f})">',fill(E(0,0,R(2,4.4),R(1.4,2.4),n=6),C_(['#fffdf4','#f6d0b8','#ffe39a','#e8886a','#fffdf4'])),'</g>')
    # the guests close the view at both sides; one of them cries into a handkerchief
    who(a,232,560,.86,('#5f7a86','#2b3d50'),('#3a3444','#1a1522'),('#c9c0b8','#847a82'),arms=[[(46,-196),(24,-250)],[(-44,-184),(-40,-140)]],skirt=('#5f7a86','#2b3d50'),rim='#ffe9b8',cap=('#d9a24a','#8a5a34')); a.add(fill(curve([(246,346),(262,334),(274,346),(268,364),(250,362)]),'#fffdf6'))
    who(a,592,566,.9,('#a86a48','#5a3436'),('#5a3436','#2b1a22'),('#4a2f2a','#1f1418'),flip=-1,arms=[[(50,-230),(66,-280)],[(-44,-184),(-40,-140)]],rim='#ffe9b8',cap=('#6b4a38','#33222a')); a.add(fill(E(533,308,8),SKIN))
    ob(a,curve([(-40,640),(-30,300),(-20,90),(40,40),(104,70),(134,170),(142,330),(150,480),(162,640)]),'#5a3a48','#1d1420',(-20,0),(120,0),'#f0c08a',(172,0),(110,0)); a.add(brush([(104,96),(112,280),(124,609)],4,'#241824',taper=(.6,1)),*[fill(E(118+i*5,220+i*110,8),'#c9954a') for i in range(4)],fill(limb([(60,150),(96,330),(112,452)],[80,70,52]),'#4b303f'),fill(E(116,474,26,30),SKIND)); a.shade(limb([(60,150),(96,330),(112,452)],[80,70,52]),'#f0c08a',(150,0),(92,0),.8)
    ob(a,curve([(840,640),(836,120),(780,96),(724,130),(700,230),(684,400),(664,520),(650,640)]),'#7d8a5e','#2b3334',(840,0),(700,0),'#ffe9b0',(660,0),(720,0)); a.add(*[brush([(740+i*24,140),(728+i*24,380),(716+i*26,612)],5,'#454f42',taper=(.4,1)) for i in range(4)],brush([(690,330),(730,322),(812,328)],12,'#33303a',taper=(1,1)))
    # and she, small, in the first row
    x,y,k=420,640,1.0; Q=lambda *p:[(x+u*k,y+v*k) for u,v in p]
    ob(a,curve(Q((-66,20),(-64,-70),(-46,-112),(-20,-124),(20,-124),(46,-112),(64,-70),(68,20))),'#c8463a','#5d1f30',(330,0),(450,0),'#ffc890',(500,0),(456,0)); a.add(fill(curve(Q((-34,-112),(0,-124),(34,-112),(28,-98),(0,-104),(-28,-98))),'#fbf3df')); ob(a,curve(Q((-47,-150),(-52,-186),(-36,-220),(0,-232),(36,-220),(52,-186),(48,-150),(40,-120),(0,-112),(-40,-120))),BLOND,BLONDD,(360,0),(440,0),'#fff0c4',(486,0),(446,0)); a.add(*[brush(Q((u*.4,-228),(u*.96,-180),(u*.9,-122)),4,BLONDD if u<12 else '#f3dba4',taper=(.2,.1)) for u in (-42,-30,-17,-4,10,24,38)])
    a.add(*[fill(curve(Q((0,-222),(s*14,-246),(s*44,-250),(s*42,-222),(s*14,-212))),'#fffdf6' if s>0 else '#d9d0d0') for s in (-1,1)],fill(E(x,y-226,8,9),'#e9dfd4')); return a

def swing():
    """What she sees at the top of the swing: her shoes, and a cloud that has put on a dress"""
    a=Art(800,600,102); a.add(fill(FULL,'#7fb0c0')); a.shade(FULL,'#3f6f92',(800,-60),(330,280),.95); a.shade(FULL,'#ffe6b0',(120,640),(220,260),.95); a.glow((150,150),230,'#fff3c4',.95,190)
    # far below, and leaning with her: the town
    a.add('<g transform="rotate(-11 400 560)">'); ld=curve([(-160,520),(100,500),(400,492),(700,500),(980,522),(980,800),(-160,800)]); ob(a,ld,'#d9ab56','#8d6a3a',(0,740),(0,500),'#fff0b4',(200,470),(300,540)); a.add(*[fill(poly([(400+(x-400)*.7,500+abs(x-400)*.02),(400+(x+46-400)*.7,500+abs(x-400)*.02),(400+(x+90-400)*1.8,760),(400+(x-400)*1.8,760)]),c,'opacity=".5"') for x,c in ((-260,'#a8b060'),(-60,'#b98a44'),(180,'#e9c678'),(520,'#a8b060'),(760,'#b98a44'))])
    for x,k,c,d in ((560,1,'#a4503a','#5f2a28'),(600,.84,'#e4d8be','#9c8a7a')): a.add(fill(poly([(x,502),(x,502-50*k),(x+9*k,502-60*k),(x+19*k,502-60*k),(x+28*k,502-50*k),(x+28*k,502)]),c)); a.shade(poly([(x,502),(x,502-50*k),(x+9*k,502-60*k),(x+19*k,502-60*k),(x+28*k,502-50*k),(x+28*k,502)]),d,(x+34,0),(x,0),.9)
    a.add(*[t for x,c in ((250,'#e9dcc2'),(280,'#c8705a'),(312,'#e9dcc2'),(356,'#8fb0a8'),(640,'#e9dcc2'),(672,'#c8705a')) for t in (fill(B(x,489,19,13),c),fill(poly([(x-3,490),(x+9.5,479),(x+22,490)]),'#6b4a48'))],fill(B(210,484,20,18),'#f6efdc'),fill(B(214,464,10,22),'#f6efdc'),fill(poly([(212,465),(219,444),(226,465)]),'#8c4238'),brush([(-160,508),(400,497),(980,510)],3,'#6b5a50','opacity=".7"',taper=(1,1)),'</g>')
    # the cloud: a dress with its veil, but still a cloud
    for x0,x1,y,h in ((560,820,330,40),(-30,170,376,30)): cloud(a,x0,x1,y,h,'#e3e6dc','#fffaea','#9cb8c0')
    puff=lambda L,c:a.add(*[fill(E(x,y,r*R(1,1.15),r),c) for x,y,r in L])
    sk=[(x+R(-6,6),y+R(-5,5),R(22,31)) for y,w in ((218,20),(246,46),(276,80),(306,112),(334,144)) for x in range(int(430-w),int(431+w),27)]; bod=[(430,204,20),(430,186,23),(424,166,24),(438,166,24),(410,150,17),(450,150,17),(396,154,14),(464,154,14),(386,170,12),(474,170,12),(382,188,10),(478,188,10),(430,134,12)]; hd=[(430,108,17),(423,99,13),(438,99,13)]
    vw=lambda k:curve([(424,84),(452,86),(494,112+k),(556,150+k),(618,210+k),(668,286+k),(690,344+k),(640,352),(590,330),(540,262),(490,196),(452,140),(430,118)]); a.add(fill(vw(0),'#eef2ee','opacity=".5"')); a.shade(vw(0),'#ffffff',(470,90),(620,320),.95,.1); a.add(*[brush(q,7,'#fffef6','opacity=".75"',taper=(.2,.5)) for q in ([(436,96),(520,170),(600,270),(640,346)],[(446,92),(556,166),(630,250),(676,340)],[(434,104),(492,186),(556,280),(596,330)])]); scallop(a,[(456+(p[0]-456),p[1]) for p in curve_pts([(452,86),(494,112),(556,150),(618,210),(668,286),(690,344)],5)],4.6,'#fffef6',.95)
    a.add('<g opacity=".97">'); puff([(x+4,y+8,q) for x,y,q in sk+bod+hd],'#a9c0cc'); puff(sk+bod+hd,'#fbf8ec'); a.add('</g>'); sil=''.join(E(x,y,q) for x,y,q in sk+bod+hd); a.shade(sil,'#fff3d0',(200,120),(440,300),.95,0); a.shade(sil,'#8fa9bc',(640,420),(470,220),.75)
    scallop(a,[(286+i*18.2,352+math.sin(i/16*math.pi)*17) for i in range(17)],6.4,'#fffdf4',.95); scallop(a,[(318+i*17.4,308+math.sin(i/13*math.pi)*13) for i in range(14)],4.6,'#fffdf4',.85); [lace(a,x,y,r,.8) for x,y,r in ((372,274,14),(430,284,17),(490,274,14),(400,232,10),(462,232,10),(572,170,11),(612,212,10),(526,142,9))]
    a.add(*[brush([(x,y),(x+w*.5,y-4),(x+w,y)],4,'#fffaea','opacity=".6"',taper=(.1,.1)) for x,y,w in ((240,392,120),(500,398,150),(330,410,200))]); [gull(a,*g) for g in ((690,90,.6),(740,130,.44),(230,250,.4))]
    # the chains, her hands, the skirt and the shoes
    for s in (-1,1):
        X=lambda u:400+s*u
        for i in range(24): t=i/24; x=X(330-t*66); y=-10+t*540; r=4.6+t*3.4; a.add(f'<path d="{E(x,y,r*.56 if i%2 else r*.9,r*1.7)}" fill="none" stroke="#5a5460" stroke-width="{2.4+t*1.6:.1f}"/><path d="{E(x-1.4,y-1.4,r*.56 if i%2 else r*.9,r*1.7)}" fill="none" stroke="#e9dfc8" stroke-width="1"/>')
        ob(a,curve([(X(420),640),(X(380),560),(X(330),470),(X(300),424),(X(262),434),(X(268),480),(X(300),560),(X(330),640)]),'#c8463a','#5d1f30',(X(430),620),(X(290),440),'#ffa880',(X(250),400),(X(290),450)); ob(a,curve([(X(306),434),(X(308),402),(X(292),382),(X(266),380),(X(252),394),(X(252),424),(X(268),444),(X(290),446)]),'#f0bd92','#a8604e',(X(312),450),(X(262),390)); a.add(*[brush([(X(252),392+i*13),(X(270),390+i*13),(X(290),396+i*13)],2.4,'#a8604e') for i in (1,2,3)])
    ob(a,curve([(216,640),(236,560),(290,520),(360,512),(400,520),(440,512),(510,520),(564,560),(584,640)]),'#c8463a','#5d1f30',(400,680),(400,520),'#ffc890',(200,480),(330,570)); a.add(*[brush([(400+u*.7,518),(400+u,560),(400+u*1.3,612)],4,'#7a2434','opacity=".8"',taper=(.2,1)) for u in (-130,-84,-40,0,42,86,132)])
    for s in (-1,1):
        X=lambda u:400+s*u; ob(a,curve([(X(92),530),(X(98),490),(X(82),452),(X(76),426),(X(40),426),(X(36),456),(X(28),492),(X(26),528)]),'#f0bd92','#a8604e',(X(110),540),(X(36),430),'#ffe9c8',(210,400),(330,480)); ob(a,curve([(X(80),446),(X(80),412),(X(76),398),(X(42),398),(X(37),412),(X(38),446),(X(58),452)]),'#fffaf0','#a8a4b4',(X(92),440),(X(40),404)); ob(a,curve([(X(38),420),(X(30),390),(X(30),354),(X(42),330),(X(60),324),(X(78),332),(X(88),356),(X(88),392),(X(80),420),(X(60),428)]),'#8c2f34','#33141f',(X(98),430),(X(40),330),'#ffb890',(220,300),(330,390)); a.add(brush([(X(34),392),(X(60),384),(X(86),392)],7,'#5d1a28',taper=(1,1)),fill(E(X(84),391,4.6),'#e9c060'),brush([(X(44),348),(X(56),337),(X(68),338)],4,'#ffc8a8',taper=(.2,.2)))
    a.shade(poly([(-9,-9),(300,-9),(520,609),(60,609)]),'#fff3c4',(120,100),(300,560),.3,0); return a

def skater(a,x,y,k,top,bottom,hair,f=1,lean=14,cap=None,skirt=None,long=False,arms=None,scarf=None,legs=None):
    """Somebody on skates, leaning ahead"""
    P=who(a,x,y,k,top,bottom,hair,flip=f,rot=lean,cap=cap,skirt=skirt,long=long,arms=arms or [[(50,-196),(82,-168)],[(-50,-206),(-86,-190)]],legs=legs or [[(30,-78),(16,-10)],[(-26,-72),(-70,-34)]],shoe='#2b2028',rim='#fff0c0')
    for (u,v),(u2,v2) in (((2,4),(46,6)),((-84,-24),(-46,-24))) if not legs else (((legs[0][1][0]-14,legs[0][1][1]+12),(legs[0][1][0]+30,legs[0][1][1]+13)),((legs[1][1][0]-14,legs[1][1][1]+12),(legs[1][1][0]+30,legs[1][1][1]+13))): a.add(brush([P(u,v),P((u+u2)/2,(v+v2)/2+2),P(u2,v2)],4.4*k,'#dfe8ec',taper=(1,.8)))
    if scarf: a.add(brush([P(-14,-236),P(4,-230),P(18,-238)],15*k,scarf,taper=(1,1)),brush([P(-12,-234),P(-50,-240),P(-84,-222),P(-112,-236)],13*k,scarf,taper=(1,.7)))
    return P

def town_rink():
    """The rink of a small town at night: he goes ahead, and what his skates leave in the ice is lace"""
    a=Art(800,600,103); a.add(fill(FULL,'#2f4468')); a.shade(FULL,'#121a36',(0,-20),(0,240),.95); stars(a,70,190) if 'stars' in globals() else None; a.glow((560,300),420,'#6f7fa8',.6,150)
    ob(a,E(662,78,26),'#f6efd4','#b8b4b0',(690,100),(650,60)); a.glow((662,78),80,'#f6efd4',.5)
    for x,w,h,c,d in ((70,44,124,'#5a3a4c','#251a30'),(122,38,100,'#4d4058','#231d34'),(26,38,92,'#46506a','#1f2440')): q=poly([(x,300),(x,300-h),(x+w*.3,300-h-20),(x+w*.7,300-h-20),(x+w,300-h),(x+w,300)]); ob(a,q,c,d,(x-6,0),(x+w,0)); a.add(brush([(x+w*.28,300-h-20),(x+w*.5,300-h-24),(x+w*.72,300-h-20)],7,'#dfe8f0',taper=(.6,.6)))
    for x,w,h in ((190,58,40),(262,50,34),(326,70,46),(420,54,36),(488,62,42),(566,52,34),(632,66,44),(712,60,38)): a.add(fill(B(x,300-h,w,h),C_(['#5a4a60','#4b4660','#63505c'])),fill(curve([(x-7,300-h+3),(x+w*.25,300-h-15),(x+w*.5,300-h-24),(x+w*.75,300-h-15),(x+w+7,300-h+3)]),'#dfe6ee'),fill(B(x+w*.2,300-h+11,10,12),'#ffd888'),fill(B(x+w*.62,300-h+11,10,12),'#ffd888' if random.random()<.6 else '#2b2844')); a.glow((x+w*.2+5,300-h+17),20,'#ffd888',.7)
    sn=curve([(-20,292),(120,284),(300,296),(480,286),(660,296),(820,286),(820,360),(-20,360)]); ob(a,sn,'#dfe6ee','#7f8fb0',(0,360),(0,290))
    # the boards, the ice
    ice=curve([(-60,400),(120,348),(400,334),(680,348),(860,400),(860,700),(-60,700)]); a.add(fill(curve([(-60,372),(120,320),(400,306),(680,320),(860,372),(860,430),(-60,430)]),'#8a5a44')); a.shade(curve([(-60,372),(120,320),(400,306),(680,320),(860,372),(860,430),(-60,430)]),'#33233a',(0,400),(500,320),.8); a.add(brush([(-60,374),(120,322),(400,308),(680,322),(860,374)],6,'#f3f0e6',taper=(1,1)),*[brush([(x,313+((x-400)/400)**2*38),(x,342+((x-400)/400)**2*46)],3,'#4b2f38',taper=(1,1)) for x in range(20,800,42)])
    a.add(fill(ice,'#bcd4e0')); a.shade(ice,'#54709c',(0,640),(0,380),.95); a.glow((420,410),330,'#fff0c4',.95,62)
    clip(a,ice,lambda:(a.add(*[brush([(x,y),(x+w*.5,y+R(-10,10)),(x+w,y+R(-14,14))],1.6,'#f4fafa','opacity=".55"',taper=(.1,.1)) for _ in range(46) for x,y,w in [(R(-40,780),R(350,600),R(50,180))]])))
    # a string of bulbs from pole to pole
    for x in (60,404,752): a.add(brush([(x,352),(x+1,240),(x,150)],8,'#241c30',taper=(1,.7)))
    for x0,x1 in ((60,404),(404,752)): pts=[(x0+(x1-x0)*i/9,152+math.sin(i/9*math.pi)*42) for i in range(10)]; bulbs(a,pts)
    a.add(brush([(-20,196),(20,170),(60,152)],3,'#241c30',taper=(1,1)),brush([(752,152),(790,172),(820,190)],3,'#241c30',taper=(1,1)))
    # some people at the boards, with steam from their cups
    for x,k,t,h in ((196,.34,('#8c3f3c','#4b2030'),('#3a2a2e','#1f161f')),(228,.32,('#4d6f78','#283f50'),('#c9b48c','#7a5a3c')),(560,.34,('#7d8a5e','#45503f'),('#6b3a2e','#3a2028'))): who(a,x,352,k,t,('#2b2836','#17131f'),h,cap=(C_(['#d9a24a','#c8463a']),'#5a3038'),rim='#ffe2ae')
    a.add(fill(curve([(-60,374),(120,322),(400,308),(680,322),(860,374),(860,388),(680,338),(400,324),(120,338),(-60,388)]),'#7a4a3c'))
    # the trail of lace, from her to him
    T=curve_pts([(236,556),(340,580),(450,556),(520,500),(560,452),(604,430)],14); n=len(T); W=lambda i:46-30*i/n
    lo=[(T[i][0],T[i][1]+W(i)*.36) for i in range(n)]; up=[(T[i][0],T[i][1]-W(i)*.36) for i in range(n)]; a.add(fill('M'+'L'.join(map(pt,up))+'L'+'L'.join(map(pt,lo[::-1]))+'Z','#fffdf4','opacity=".5"'))
    a.add('<g>'); [a.add(f'<g transform="translate({T[i][0]:.0f} {T[i][1]:.0f}) scale(1 .5)">') or lace(a,0,0,W(i)*.62) or a.add('</g>') for i in range(2,n-2,5)]; scallop(a,lo[::3],4.4); scallop(a,up[::3],3.6); a.add('</g>')
    a.shade(E(650,440,60,9),'#2b3a5e',(0,430),(0,452),.8); a.shade(E(210,570,96,14),'#22305a',(0,556),(0,586),.9)
    skater(a,640,436,.6,('#c8463a','#5d1f30'),('#33303f','#17131f'),('#f0c458','#b07a2c'),1,16,scarf='#f3e6cd')
    a.add(brush([(690,370),(716,400),(742,432)],5,'#a8703e',taper=(1,1)),brush([(738,432),(756,436),(772,434)],8,'#6b4028',taper=(1,.8)))
    skater(a,206,566,1.12,('#4d7f86','#1f3a4a'),(DENIM,DENIMD),(BLOND,BLONDD),1,15,long=True,scarf='#fbf3df',arms=[[(58,-214),(112,-226)],[(-50,-196),(-88,-170)]],cap=('#f3e6cd','#a89a94'))
    for _ in range(90): a.add(fill(E(R(0,800),R(0,600),R(1,3.4),n=8),'#fffdf8',f'opacity="{R(.5,1):.2f}"'))
    return a

def nylons():
    """On the bench by the rink: the hem of the jeans, and what shows underneath"""
    a=Art(800,600,104); a.add(fill(FULL,'#43587e')); a.shade(FULL,'#1c2546',(0,-20),(400,300),.95); a.glow((640,120),260,'#ffe0a0',.85,170); a.add(*[fill(E(x,y,r),'#ffe9b8',f'opacity="{o}"') for x,y,r,o in ((560,70,17,.55),(624,96,22,.7),(696,108,20,.6),(764,96,24,.7),(500,52,12,.4))])
    a.add(*[t for x,k,c in ((470,.36,'#6b4a6a'),(560,.4,'#8c4a50'),(690,.34,'#4d6a80')) for t in (fill(curve([(x-30*k,250),(x-34*k,190),(x-26*k,150),(x,140),(x+26*k,150),(x+36*k,190),(x+30*k,250),(x+50*k,300),(x-10*k,262),(x-46*k,296)]),c,'opacity=".75"'),fill(E(x,128,18*k+4),c,'opacity=".75"'))])
    ic=poly([(-9,286),(809,270),(809,609),(-9,609)]); a.add(fill(ic,'#b9d2de')); a.shade(ic,'#5a76a2',(-40,620),(420,340),.95); a.shade(ic,'#fff0c4',(660,270),(560,440),.95); a.add(*[brush([(x,y),(x+w*.5,y+R(-9,9)),(x+w,y+R(-12,12))],2.2,'#f6fbfb','opacity=".6"',taper=(.1,.1)) for _ in range(30) for x,y,w in [(R(-40,760),R(300,600),R(80,230))]])
    # the bench
    bn=poly([(-9,250),(300,236),(330,264),(330,300),(-9,322)]); ob(a,bn,'#a8703e','#4b2f34',(0,330),(260,240),'#ffdca0',(330,230),(200,280)); a.add(fill(poly([(-9,290),(330,270),(330,300),(-9,322)]),'#6b4234'),*[brush([(-9,y),(300,y-13)],2.4,'#7a4c34',taper=(1,1)) for y in (264,276)],fill(poly([(250,300),(286,297),(296,470),(256,474)]),'#5a3830'))
    ob(a,curve([(36,238),(34,160),(44,148),(88,148),(98,160),(96,236),(66,242)]),'#c8463a','#5d1f30',(24,0),(90,0),'#ffc890',(106,0),(80,0)); a.add(fill(B(35,176,62,9),'#f3e6cd'),fill(B(35,192,62,5),'#f3e6cd'),fill(curve([(42,150),(44,122),(88,122),(90,150),(66,154)]),'#d9d4c8'),*[brush([(66+u,112),(60+u*1.3,84),(72+u,56),(64+u,28)],8,'#f6efe0','opacity=".4"',taper=(.4,0)) for u in (-9,9)])
    # two legs: jeans, nylons, skates
    def leg(dx,dy,far):
        Q=lambda *p:[(u+dx,v+dy) for u,v in p]; c,d=(DENIM,DENIMD) if not far else ('#41587a','#22304a')
        ny=curve(Q((330,330),(424,322),(420,372),(408,424),(338,430),(334,380))); a.add(fill(ny,'#d9a486')); a.shade(ny,'#8a5046',(320+dx,0),(400+dx,0),.9); clip(a,ny,lambda:a.add(*[f'<path d="M{310+dx+i*9} {318+dy}l40 122M{440+dx-i*9} {318+dy}l-40 122" stroke="#6b3a3c" stroke-width="1" opacity=".55" fill="none"/>' for i in range(-3,15)])); a.shade(ny,'#fff0d8',(430+dx,0),(384+dx,0),.85,0)
        bt=curve(Q((322,414),(326,396),(420,390),(426,410),(430,452),(470,474),(540,490),(566,512),(562,540),(440,548),(330,546),(316,500))); ob(a,bt,'#fbf6ea' if not far else '#d9d8dc','#8d8aa4',(310+dx,560+dy),(440+dx,400+dy),'#fffdf6',(480+dx,430+dy),(420+dx,480+dy)); a.add(fill(curve(Q((322,414),(326,396),(420,390),(426,410),(374,418))),'#c9a48c'),fill(curve(Q((318,520),(330,546),(440,548),(562,540),(566,520),(440,530))),'#5a3a34'))
        for i in range(6): x0,y0=(424+i*17,424+i*11+(6 if i>2 else 0)); a.add(brush(Q((x0-26,y0+14),(x0-8,y0+4),(x0+7,y0-3)),4.6,'#f0c860' if not far else '#c9a45a',taper=(.8,.8)),brush(Q((x0-22,y0+3),(x0-6,y0+8),(x0+10,y0+8)),4,'#d9a840' if not far else '#b08a4a',taper=(.8,.8)),fill(E(x0-27+dx,y0+15+dy,2.8),'#6b5a58'))
        a.add(fill(poly(Q((342,546),(372,547),(366,572),(350,572))),'#8a93a4'),fill(poly(Q((490,545),(520,543),(514,571),(498,571))),'#8a93a4')); bl=curve(Q((312,570),(330,568),(560,566),(594,560),(604,566),(580,586),(330,588),(314,582))); ob(a,bl,'#dfe8ee','#6d7a94',(0,594+dy),(0,564+dy),'#ffffff',(640+dx,550+dy),(520+dx,580+dy))
        j=curve(Q((206,-40),(400,-40),(428,120),(440,240),(446,334),(384,350),(306,346),(296,240),(262,120))); ob(a,j,c,d,(270+dx,300),(430+dx,60),'#9fb8c8' if not far else '#5f7a98',(470+dx,60),(420+dx,120)); a.add(brush(Q((352,-20),(388,150),(398,330)),3,'#d9a24a','stroke-dasharray="7 5"',taper=(1,1)),*[brush(Q((290+i*14,110+i*46),(330+i*10,120+i*46),(372,104+i*46)),4,d,'opacity=".7"',taper=(.1,.1)) for i in range(4)])
        cf=curve(Q((292,306),(372,316),(450,296),(454,340),(380,360),(296,350))); ob(a,cf,'#a9c0cc' if not far else '#7f98ae','#4d6680',(290+dx,350+dy),(450+dx,300+dy),'#e6f0f0',(470+dx,290+dy),(430+dx,340+dy)); a.add(brush(Q((294,342),(376,352),(452,332)),2,'#d9a24a','stroke-dasharray="6 5"',taper=(1,1)))
    a.shade(E(560,560,220,22),'#33486f',(0,545),(0,585),.85); leg(150,-34,True); a.shade(E(440,592,240,16),'#2b3d66',(0,580),(0,606),.9); leg(0,0,False)
    # her hands pull the knot
    for s in (0,1):
        P=(lambda u,v:(560+u,404+v)) if s==0 else (lambda u,v:(300-u*.95,470+v)); a.add(brush([(470,470),P(-30,6),P(-6,2)] if s==0 else [(398,446),(350,456),P(-10,2)],4.6,'#f0c860',taper=(1,1)))
        ob(a,curve([P(300,-150),P(120,-70),P(60,-46),P(40,-10),P(60,34),P(110,20),P(320,-40)]),'#4d7f86','#1f3a4a',P(200,40),P(100,-90),'#ffe0a8',P(180,-170),P(140,-60)); a.add(fill(curve([P(72,-52),P(46,-40),P(36,-6),P(54,36),P(74,28),P(60,-6)]),'#fbf3df')); ob(a,curve([P(48,-34),P(16,-30),P(-10,-16),P(-16,0),P(-6,8),P(-12,18),P(2,24),P(20,28),P(50,28),P(44,-4)]),SKIN,SKIND,P(40,40),P(0,-30),'#ffe6c4',P(0,-46),P(10,-6)); a.add(*[brush([P(-10,-2+i*12),P(6,-4+i*12),P(22,0+i*11)],2.6,SKIND) for i in (0,1)])
    for _ in range(60): a.add(fill(E(R(0,800),R(0,600),R(1.4,4.4),n=8),'#fffdf8',f'opacity="{R(.4,.95):.2f}"'))
    return a

def veil():
    """She looks through it: the bells, the lit aisle, the kisses and the tears, all behind lace"""
    a=Art(800,600,105); a.add(fill(FULL,'#6b4a5a')); a.shade(FULL,'#251a35',(0,-20),(400,260),.95); a.glow((420,330),340,'#ffcf86',.98,290); a.glow((420,320),130,'#fff6d4',1,150)
    # the aisle and its arches, one inside the other
    for i,(w,t,c,d) in enumerate(((330,20,'#5a3f58','#2b1f3a'),(250,80,'#7a5460','#43304a'),(180,132,'#a0705e','#6b4854'),(118,178,'#d09a68','#96685c'))):
        x0,x1=420-w,420+w; b=560-i*42; a.add(f'<path d="M{x0} {b}V{t+w*.62}Q{420} {t-w*.5} {x1} {t+w*.62}V{b}" fill="none" stroke="{c}" stroke-width="{48-i*10}"/><path d="M{x0+18-i*4} {b}V{t+w*.64}Q{420} {t-w*.42} {x1-18+i*4} {t+w*.64}V{b}" fill="none" stroke="#ffdf9c" stroke-width="{5-i}" opacity=".75"/>')
    fl=poly([(330,430),(510,430),(860,640),(-20,640)]); a.add(fill(fl,'#8a5a58')); a.shade(fl,'#ffe0a0',(420,420),(420,600),.95); a.add(fill(poly([(396,430),(444,430),(540,640),(300,640)]),'#b8423c')); a.shade(poly([(396,430),(444,430),(540,640),(300,640)]),'#5d1f34',(420,640),(420,450),.8)
    # two little figures who kiss, far away
    for x,c,f in ((408,'#3a2b40',1),(434,'#fff6e2',-1)): a.add(fill(curve([(x-11,430),(x-9,392),(x-7,374),(x+7,374),(x+9,392),(x+(11 if f>0 else 24),432)]),c),fill(E(x+f*4,365,7.4,9),'#8a5a4a' if f>0 else '#e0b088'),fill(curve([(x-8+f*2,364),(x-7+f*2,354),(x+f*2,350),(x+8+f*2,355),(x+7+f*2,361)]),'#33222c' if f>0 else '#fffaf0'))
    # the bells
    def bell(x,y,k,r):
        P=place(x,y,k,r); q=curve([P(-18,-96),P(18,-96),P(40,-64),P(48,-10),P(74,30),P(0,42),P(-74,30),P(-48,-10),P(-40,-64)]); a.glow((x,y),150*k,'#ffd98a',.5); a.add(brush([P(0,-96),P(4,-170),P(0,-300)],7*k,'#c99a6a',taper=(1,1)),fill(E(*P(0,52),14*k),'#7a4a30')); ob(a,q,'#e0a83e','#7a4030',P(-80,40),P(30,-90),'#fff3b8',P(60,-110),P(0,0)); a.add(brush([P(-70,28),P(0,40),P(70,28)],7*k,'#9c6030',taper=(1,1)),brush([P(-46,-12),P(0,-4),P(46,-12)],4*k,'#a86c34',taper=(1,1)),brush([P(14,-86),P(28,-54),P(34,-14)],6*k,'#fff6cc',taper=(.2,.2)))
    bell(300,150,.94,16); bell(520,120,1.1,-13)
    # the veil hangs in front of everything, with the border of lace at the bottom
    vl=curve([(-20,-20),(400,-20),(820,-20),(820,470),(690,520),(560,484),(420,540),(280,490),(140,528),(-20,476)]); a.add(fill(vl,'#fffdf6','opacity=".16"')); a.defs.append('<pattern id="tul" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H13M0 0V13" stroke="#fffdf6" stroke-width="1.5" fill="none" opacity=".42"/></pattern>'); a.add(f'<path d="{vl}" fill="url(#tul)"/>')
    for x0,x1,x2,w,o in ((40,70,30,64,.26),(170,140,160,40,.2),(262,300,268,26,.18),(590,560,600,30,.18),(690,720,676,54,.24),(780,760,790,60,.3)): a.add(brush([(x0,-20),(x1,240),(x2,506)],w,'#fffdf6',f'opacity="{o}"',taper=(.6,1)),brush([(x0+w*.4,-20),(x1+w*.4,240),(x2+w*.4,500)],5,'#fffdf6',f'opacity="{min(.9,o*2.4):.2f}"',taper=(.4,.8)))
    E_=curve_pts([(-20,476),(140,528),(280,490),(420,540),(560,484),(690,520),(820,470)],12); n=len(E_); bd='M'+'L'.join(pt((x,y-56)) for x,y in E_)+'L'+'L'.join(pt((x,y+6)) for x,y in E_[::-1])+'Z'; a.add(fill(bd,'#fffdf6','opacity=".5"'),*[brush([(x,y-r) for x,y in E_[::4]],3,'#fffdf6',taper=(1,1)) for r in (56,48)])
    [lace(a,E_[i][0],E_[i][1]-24,21) for i in range(1,n,4)]; [lace(a,(E_[i][0]+E_[min(i+4,n-1)][0])/2,(E_[i][1]+E_[min(i+4,n-1)][1])/2-46,9,.9) for i in range(1,n-3,4)]; scallop(a,[(x,y+7) for x,y in curve_pts([(-20,476),(140,528),(280,490),(420,540),(560,484),(690,520),(820,470)],8)],8.6)
    [lace(a,x,y,r,.62) for x,y,r in ((92,130,17),(206,300,14),(120,392,18),(330,380,12),(640,300,17),(726,180,15),(690,410,18),(566,250,12),(420,30,14),(226,64,13),(642,52,14),(46,268,12),(772,322,13),(540,420,13))]
    # two tears that stayed in the net, and her hand that could lift it
    for x,y,r in ((250,420,10),(268,444,7),(604,452,9)): ob(a,curve([(x,y-r*1.9),(x+r*.9,y),(x,y+r),(x-r*.9,y)]),'#a9d4e4','#4d86a8',(x+r,y+r),(x-r,y-r)); a.add(fill(E(x-r*.3,y+r*.1,r*.22,r*.32),'#ffffff'))
    ob(a,curve([(830,640),(806,560),(770,520),(748,512),(706,520),(676,506),(664,514),(676,530),(700,538),(668,534),(660,544),(676,556),(706,560),(680,562),(678,573),(700,582),(728,590),(760,612),(786,660)]),SKIN,SKIND,(800,660),(700,510),'#ffeccb',(660,480),(720,560)); a.add(brush([(704,539),(724,544),(742,548)],2.6,SKIND),brush([(708,561),(728,566),(744,572)],2.6,SKIND),*[fill(curve([(x,y),(x+11,y-3),(x+12,y+7),(x+3,y+9)]),'#c8463a') for x,y in ((662,507),(657,536),(676,563))]); return a

RINK=(404,330,330,150)
def places():
    """Where each of the twenty-nine is: nine on their own and ten pairs, in three rings that turn the same way"""
    r=random.Random(29); out=[]; cx,cy,rx,ry=RINK; k=[1,2,1,2,2,1,2,2,1,2,2,1,2,1,2,1,2,1,1]; assert sum(k)==29,(sum(k))
    for i,m in enumerate(k):
        ring=(.84,.52,.8,.24)[0] if i<10 else .53 if i<16 else .2; n=10 if i<10 else 6 if i<16 else 3; j=i if i<10 else i-10 if i<16 else i-16; t=(j+(.2 if ring<.6 else 0)+(.5 if ring<.3 else 0)+r.uniform(-.12,.12))/n*2*math.pi-1.9
        x,y=cx+math.cos(t)*rx*ring,cy+math.sin(t)*ry*ring; f=1 if math.sin(t)<0 else -1
        for q in range(m): out.append((x+(q*2-1)*(m-1)*13,y+(q*3 if m>1 else 0),f,m,q))
    return out
def wollman():
    """From a high window on the Park: the lit rink, with everybody going round"""
    a=Art(800,600,106); a.add(fill(FULL,'#22304f')); a.shade(FULL,'#0f1530',(0,640),(300,330),.9); a.glow((404,330),520,'#6d7aa8',.75,340)
    # Central Park South, behind the trees
    for x in range(-10,810,46): h=R(50,128); g=B(x,96-h,44,h+30); a.add(fill(g,C_(['#3d4468','#343a5e','#474c70']))); a.add(fill(''.join(B(x+6+u*10,100-h+v*11,4,5.4) for u in range(4) for v in range(int(h/11)+1) if random.random()<.36),'#ffe09a'))
    sn=curve([(-20,112),(200,100),(420,108),(640,98),(820,112),(820,640),(-20,640)]); a.add(fill(sn,'#8fa3c4')); a.shade(sn,'#33466f',(0,640),(0,200),.95); a.glow((404,330),430,'#e6ecf0',.95,240)
    def tree(x,y,k):
        a.shade(E(x+16*k,y+2,34*k,8*k),'#22335a',(0,y-8),(0,y+12),.7); a.add(brush([(x,y),(x+R(-3,3)*k,y-34*k),(x+R(-5,5)*k,y-62*k)],9*k,'#2b2238',taper=(1,.5)))
        for i in range(8): s=-1 if i%2 else 1; y0=y-(30+i*6)*k; l=(46-i*3.4)*k; a.add(brush([(x,y0),(x+s*l*.45,y0-l*.55),(x+s*l*.8,y0-l*1.15)],4.4*k,'#2b2238',taper=(.9,.1)),brush([(x+s*l*.4,y0-l*.5),(x+s*l*.78,y0-l*.62),(x+s*l,y0-l*.9)],2.4*k,'#3a3048',taper=(.9,.1)),brush([(x+s*3*k,y0-3),(x+s*l*.45,y0-l*.55-3),(x+s*l*.76,y0-l*1.08)],1.4*k,'#e9eef2',taper=(.4,.1)))
    [tree(x+R(-8,8),138+R(-10,14),R(.6,.86)) for x in range(0,810,52)]; [tree(*p) for p in ((30,250,1),(62,330,1.1),(20,420,1.2),(776,240,1),(752,300,1.05),(788,390,1.2))]
    # the rink: edge, ice, marks
    cx,cy,rx,ry=RINK; a.add(fill(E(cx,cy+9,rx+21,ry+17),'#33304c'),fill(E(cx,cy,rx+20,ry+16),'#7d5a58'),fill(E(cx,cy-3,rx+15,ry+12),'#f3e9d4')); ice=E(cx,cy,rx+6,ry+6); a.add(fill(ice,'#cfe0e8')); a.shade(ice,'#7f9cc4',(cx+300,cy+200),(cx-80,cy-60),.95); a.glow((cx-60,cy-30),250,'#fffaea',.95,100)
    clip(a,ice,lambda:a.add(*[f'<path d="{E(cx+R(-14,14),cy+R(-8,8),rx*k,ry*k)}" fill="none" stroke="#f6fbfb" stroke-width="{R(1,2.6):.1f}" opacity="{R(.4,.85):.2f}" stroke-dasharray="{R(60,260):.0f} {R(20,120):.0f}"/>' for k in [.96,.9,.84,.8,.72,.64,.56,.5,.42,.3,.2] for _ in range(2)]))
    for i in range(10): t=i/10*2*math.pi+.3; x,y=cx+math.cos(t)*(rx+16),cy+math.sin(t)*(ry+13); a.add(brush([(x,y),(x,y-24),(x,y-48)],3.4,'#1f1a30',taper=(1,.8))); a.glow((x,y-50),40,'#ffdf9c',1); a.add(fill(E(x,y-50,5),'#fffbe0'))
    a.add('<g transform="translate(30 -62)">')
    ob(a,poly([(624,196),(700,178),(744,204),(744,240),(668,250),(624,228)]),'#8a5548','#3d2c40',(760,250),(630,190)); a.add(fill(poly([(612,196),(696,166),(758,202),(668,222)]),'#eef2f4'),*[fill(B(636+i*15,208+i*1.4,8,14),'#ffdc90') for i in range(6)]); a.add('</g>')
    # the skaters, with their shadows
    C=[('#c8463a','#5d1f30'),('#e0a840','#8a5a2c'),('#3f7a80','#1f3f50'),('#6b5a88','#33284f'),('#5f8a58','#2f4a38'),('#d9785a','#7a3440'),('#33405f','#171d36'),('#f3e6cd','#a4908c')]; HR=[('#3a2a2e','#1f161f'),('#8a6a4a','#4f3a34'),('#d9b06a','#8a6440'),('#6b3a2e','#3a2028'),('#c9c0b8','#8a8088')]
    for x,y,f,m,q in sorted(places(),key=lambda p:p[1]):
        k=.15+.075*(y-190)/270; a.shade(E(x+10,y+2,17,3.6),'#33507f',(0,y-3),(0,y+6),.9); ar=[[(50,-196),(82,-172)],[(-50,-204),(-84,-188)]] if m==1 else ([[(44,-190),(60,-160)],[(-50,-204),(-80,-186)]] if q==0 else [[(50,-196),(82,-172)],[(-44,-190),(-60,-160)]])
        skater(a,x,y,k,C_(C),('#2b2a40','#151424') if random.random()<.6 else (DENIM,DENIMD),C_(HR),f,9,cap=C_([None,('#d9a24a','#8a5a34'),('#c8463a','#5d1f30'),None]),skirt=C_([None,None,C_(C)]),long=random.random()<.4,arms=ar if f==1 else ar)
    # the window we look from: the sill, with snow, and the frame
    a.add(*[brush([(x,y),(x+w,y+2)],2,'#f6fafa','opacity=".5"',taper=(.1,.1)) for x,y,w in ((60,520,70),(560,524,120),(300,528,90))]); ob(a,poly([(-9,540),(809,532),(809,609),(-9,609)]),'#4b3340','#1a1320',(0,620),(0,536),'#ffd8a0',(300,524),(300,560)); ob(a,curve([(-20,546),(80,532),(240,540),(420,530),(600,538),(740,526),(820,536),(820,552),(400,556),(-20,560)]),'#eef3f6','#8fa3c4',(0,564),(0,532)); a.add(fill(poly([(-9,-9),(24,-9),(20,609),(-9,609)]),'#2b1f30'),fill(poly([(778,-9),(809,-9),(809,609),(782,609)]),'#3d2a38'),brush([(22,-9),(20,300),(20,540)],3,'#d9a070',taper=(1,1)))
    a.shade(poly([(60,-9),(240,-9),(90,540),(24,540),(24,120)]),'#fffaf0',(60,0),(190,260),.22,0); return a

def blank_face():
    """The same window, from the street side: the rink goes on in the glass, and nobody can read the face"""
    a=Art(800,600,107); a.add(fill(FULL,'#6d5560'))
    for r in range(19): [a.add(fill(B(i*92+(r%2)*46-60+R(-1,1),r*33-6,89,30.4),C_(['#8a6c70','#7d6068','#957678','#745a64']))) for i in range(11)]
    a.shade(FULL,'#1f1a30',(-40,640),(300,140),.95); a.shade(FULL,'#ffcf9a',(820,620),(560,330),.6)
    x,y,w,h=196,54,408,440; a.add(fill(B(x-34,y-34,w+68,h+62),'#cdb8a8')); a.shade(B(x-34,y-34,w+68,h+62),'#5d4a5a',(x-40,y+h),(x+w,y),.9); a.add(fill(B(x-14,y-14,w+28,h+28),'#2b2030')); g=B(x,y,w,h)
    def room():
        a.add(fill(g,'#4b3a58')); a.shade(g,'#1b1730',(x,y),(x+300,y+300),.95); a.glow((560,170),200,'#ffcf8a',.98,220); a.add(fill(poly([(528,150),(548,96),(590,96),(610,150)]),'#ffe6a8'),brush([(568,150),(568,260),(568,360)],6,'#2b2030',taper=(1,1)),fill(B(500,356,120,150),'#33243a'))
        # she, with no face
        P=lambda u,v:(388+u,500+v); a.add(fill(curve([P(-58,-222),P(-70,-270),P(-62,-330),P(-24,-362),P(24,-362),P(62,-330),P(70,-270),P(66,-190),P(72,-100),P(40,-80),P(-40,-80),P(-74,-100),P(-66,-180)]),BLONDD)); ob(a,curve([P(-128,20),P(-122,-70),P(-84,-124),P(-28,-144),P(28,-144),P(84,-124),P(122,-70),P(128,20)]),'#3b3444','#14101c',P(-140,0),P(70,-40),'#e0a878',P(140,-100),P(80,-50)); a.add(fill(curve([P(-22,-190),P(22,-190),P(26,-138),P(0,-118),P(-26,-138)]),SKIND)); fc=curve([P(-44,-262),P(-40,-312),P(-18,-336),P(18,-336),P(42,-312),P(45,-262),P(34,-212),P(12,-184),P(-10,-184),P(-34,-212)]); ob(a,fc,'#e6b896','#8d5a5a',P(-60,0),P(30,0),'#ffe9cc',P(62,0),P(26,0))
        for s in (-1,1): X=lambda u:u*s; ob(a,curve([P(0,-352),P(X(26),-350),P(X(52),-318),P(X(62),-262),P(X(58),-190),P(X(66),-110),P(X(46),-92),P(X(36),-150),P(X(42),-226),P(X(38),-292),P(X(16),-326)]),BLOND,BLONDD,P(-70,0),P(50,0),'#fff0c0',P(76,0),P(40,0)); a.add(*[brush([P(X(20+i*7),-334+i*8),P(X(46+i*4),-262),P(X(46+i*5),-120)],3,BLONDD,taper=(.2,.1)) for i in range(3)])
        ob(a,curve([P(-64,-318),P(-74,-346),P(-52,-378),P(0,-390),P(54,-376),P(74,-344),P(62,-318),P(0,-334)]),'#33293a','#120d18',P(-80,0),P(50,0),'#c98a6c',P(80,-390),P(20,-340))
    clip(a,g,room)
    # the reflection: trees, lamps and the ones who go round
    def refl():
        a.add('<g opacity=".78">',f'<path d="{E(390,410,240,62)}" fill="none" stroke="#dff0f6" stroke-width="3" opacity=".8"/>',f'<path d="{E(390,410,180,42)}" fill="none" stroke="#dff0f6" stroke-width="2" opacity=".6"/>'); [a.glow((390+math.cos(t)*246,398+math.sin(t)*62),26,'#ffe9b0',.95) for t in [i*.52 for i in range(12)]]
        for i in range(11): t=i/11*2*math.pi+.2; X,Y=390+math.cos(t)*205,414+math.sin(t)*50; skater(a,X,Y,.14+.03*math.sin(t),(C_(['#e8f2f6','#cfe4ee','#f6e6cc']),'#8fb4cc'),('#a9c8dc','#6d94b4'),('#b8d0e0','#86a8c4'),1 if math.sin(t)<0 else -1,9)
        for X,s in ((216,1),(590,-1)): a.add(*[brush([(X,420),(X+s*u*.4,300-abs(u)),(X+s*u,190-abs(u)*.6)],4,'#a9c4dc','opacity=".6"',taper=(.9,.1)) for u in (-20,8,34,58)])
        a.add('</g>')
    clip(a,g,refl); a.add(fill(g,'#9fc0dc','opacity=".13"')); a.shade(poly([(x+20,y),(x+150,y),(x+40,y+h),(x,y+h),(x,y+90)]),'#f0faff',(x,y),(x+150,y+200),.55,0); a.shade(poly([(x+210,y),(x+250,y),(x+130,y+h),(x+90,y+h)]),'#f0faff',(x+230,y),(x+110,y+h),.3,0)
    a.add(brush([(x,y+214),(x+w/2,y+213),(x+w,y+214)],10,'#33263a',taper=(1,1)),brush([(x,y+210),(x+w/2,y+209),(x+w,y+210)],2,'#c99a86',taper=(1,1)))
    # on the sill: books on one side, flowers on the other
    ob(a,poly([(x-52,508),(x+w+52,508),(x+w+60,540),(x-60,540)]),'#e0cbb4','#6d5866',(x-60,546),(x+w,504),'#fffaf0',(x+w+70,496),(400,530)); a.shade(poly([(x-44,540),(x+w+44,540),(x+w+20,566),(x-20,566)]),'#1f1a30',(0,538),(0,570),.9)
    for i,(w_,h_,c,d,o) in enumerate(((112,19,'#8c3f3c','#43202e',0),(100,16,'#4d6f78','#22384a',8),(106,21,'#c99a4e','#7a5230',-3),(84,14,'#5f7a52','#2f4236',10))): yy=508-sum((19,16,21,14)[:i+1]); X=x-36+o; ob(a,B(X,yy,w_,h_),c,d,(X-6,0),(X+w_,0)); a.add(fill(B(X+w_-8,yy+3,8,h_-5),'#f3e9d4'),brush([(X+12,yy+h_/2),(X+w_*.5,yy+h_/2)],2.4,'#f0d8a0',taper=(1,1)))
    for u,v,t,c in ((-26,-74,-30,'#c8362c'),(-4,-98,-8,'#e8886a'),(20,-82,20,'#c8362c'),(38,-60,42,'#f0b8a0'),(-42,-48,-50,'#e8886a'),(6,-62,4,'#a82a38')):
        X,Y=x+w-20,452; a.add(brush([(X,Y),(X+u*.4,Y+v*.5),(X+u,Y+v)],3.4,'#4a6b48',taper=(1,.8)),fill(curve([(X+u*.5,Y+v*.5),(X+u*.5+14,Y+v*.5-10),(X+u*.5+24,Y+v*.5-2),(X+u*.5+12,Y+v*.5+4)]),'#5f8a50'),*[fill(E(X+u+math.cos(z)*7,Y+v+math.sin(z)*6.4,8.4,7.6),c) for z in (0,1.26,2.5,3.77,5)],fill(E(X+u,Y+v,5),'#7a1c28'))
    X=x+w-20; ob(a,curve([(X-26,450),(X-14,462),(X-30,488),(X-22,508),(X+22,508),(X+30,488),(X+14,462),(X+26,450)]),'#7fb0b8','#2f5568',(X-36,0),(X+20,0),'#f6fffa',(X+40,0),(X+14,0))
    for _ in range(80): a.add(fill(E(R(0,800),R(0,600),R(1.2,4),n=8),'#fffdf8',f'opacity="{R(.4,.95):.2f}"'))
    return a

def two_lands():
    """Both at the same hour: Sharon sings for her people, and Joni looks at the land. One sky for the two"""
    a=Art(800,600,108); bg(a,'#54618c','#d98f7c','#ffd992',430); a.glow((420,334),330,'#fff0b4',.98,130)
    for x0,x1,y,h,c in ((-20,260,96,30,'#8f6f8c'),(300,640,64,22,'#8a6c8e'),(560,830,130,30,'#c98a86'),(120,420,166,18,'#e0a08a')): cloud(a,x0,x1,y,h,c,'#ffe0ae','#5a5480')
    a.add(fill(E(424,328,29),'#fffbe0'))
    ld=curve([(-20,352),(200,338),(420,344),(620,322),(820,336),(820,640),(-20,640)]); a.add(fill(ld,'#c99a4c')); a.shade(ld,'#5a4038',(-20,640),(260,380),.9)
    # Joni's side: green pastures, and a road that goes over them
    gp=curve([(424,346),(520,326),(620,318),(720,328),(820,318),(820,640),(470,640),(430,520),(450,430)]); a.add(fill(gp,'#7d9a50')); a.shade(gp,'#2b4a44',(800,640),(560,350),.95); a.shade(gp,'#ffe9a0',(430,330),(560,400),.9)
    for p,c in (([(440,420),(560,384),(700,392),(820,372),(820,440),(600,452)],'#93ac5a'),([(450,520),(600,478),(820,500),(820,560),(600,560)],'#5f8250')): a.add(fill(curve(p),c,'opacity=".7"'))
    rd=[(640,332,2.4),(626,346,4),(650,368,8),(690,396,15),(668,440,25),(604,500,42),(560,620,74)]; L=along(rd); g='M'+'L'.join(pt((x-w,y)) for x,y,w in L)+'L'+'L'.join(pt((x+w,y)) for x,y,w in L[::-1])+'Z'; a.add(fill(g,'#d9c09a')); a.shade(g,'#6d5a58',(600,620),(650,380),.9)
    for x,y,k in ((742,372,.5),(772,384,.62),(716,366,.42)): a.add(fill(curve([(x-24*k,y-8*k),(x-22*k,y-26*k),(x+14*k,y-28*k),(x+26*k,y-32*k),(x+34*k,y-26*k),(x+26*k,y-18*k),(x+20*k,y-8*k)]),C_(['#5a3a34','#f3e9d4'])),*[brush([(x+u*k,y-12*k),(x+u*k,y+2*k)],4*k,'#33252c',taper=(1,1)) for u in (-18,-10,10,17)])
    # Sharon's side: the farm and its rows
    for i in range(12): x=-520+i*78; a.add(brush([(300+(x-300)*.16,352),(300+(x-300)*.6,440),(x,620)],7,'#8d6234','opacity=".6"',taper=(.1,1)))
    for x,k,c,d in ((60,1,'#a4503a','#4b2630'),(108,.8,'#e4d8be','#8a7880')): q=poly([(x,352),(x,352-84*k),(x+13*k,352-100*k),(x+31*k,352-100*k),(x+44*k,352-84*k),(x+44*k,352)]); ob(a,q,c,d,(x-6,0),(x+44*k,0),'#ffd9a0',(x+56*k,0),(x+30*k,0))
    hs=poly([(150,430),(150,320),(330,320),(330,430)]); ob(a,hs,'#f3e6cd','#8d7478',(130,430),(330,330),'#fff6d8',(350,0),(270,0)); ob(a,poly([(132,326),(176,262),(306,262),(350,326)]),'#8c3f38','#3f1f2c',(140,330),(330,260),'#ffb080',(360,250),(290,310)); a.add(fill(B(200,240,20,34),'#7a4a48'),brush([(210,240),(204,218),(214,196),(206,170)],9,'#f3dcc8','opacity=".5"',taper=(.4,0)))
    for x in (166,268): a.add(fill(B(x,344,40,40),'#5a3a38'),fill(B(x+4,348,32,32),'#ffdf8a'),brush([(x+20,348),(x+20,380)],3,'#5a3a38',taper=(1,1)),brush([(x+4,364),(x+36,364)],3,'#5a3a38',taper=(1,1))); a.glow((x+20,364),40,'#ffd98a',.8)
    a.add(fill(B(220,346,36,84),'#5a3430'),fill(poly([(130,430),(350,430),(362,446),(118,446)]),'#b98a5c'),fill(B(118,446,244,9),'#6b4638'),*[fill(B(x,326,7,106),'#fbf3df') for x in (136,206,264,338)]); bulbs(a,[(138,330),(170,342),(206,332),(236,344),(266,332),(300,343),(340,330)])
    # her people sit on the grass: we see them from behind
    who(a,240,440,.42,('#c8463a','#5d1f30'),('#4d6f78','#22384a'),('#6b3f28','#2f1a18'),arms=[[(56,-206),(92,-232)],[(-56,-206),(-88,-226)]],skirt=('#4d6f78','#22384a'),long=True,rim='#ffe2ae')
    HR=[('#3a2a2e','#1f161f'),('#8a6a4a','#4f3a34'),('#d9b06a','#8a6440'),('#c9c0b8','#8a8088'),('#6b3a2e','#3a2028')]
    for x,y,k,i in ((70,528,.92,0),(142,508,.72,2),(200,536,.98,1),(268,512,.62,2),(326,534,.9,3),(24,494,.7,4),(382,510,.7,4)):
        P=lambda u,v:(x+u*k,y+v*k); a.shade(E(x,y+12*k,44*k,9*k),'#33252c',(0,y),(0,y+20*k),.8); ob(a,curve([P(-36,14),P(-38,-24),P(-22,-52),P(0,-58),P(22,-52),P(38,-24),P(36,14)]),*C_([('#4d6f78','#22384a'),('#a8604a','#532c34'),('#7d7a52','#3a3d38'),('#6b5a78','#332a48')]),P(-36,20),P(16,-50),'#ffd9a0',P(46,-60),P(10,-24)); a.add(fill(E(*P(0,-70),16*k,19*k),SKIND)); ob(a,curve([P(-19,-62),P(-21,-84),P(-6,-96),P(10,-95),P(21,-82),P(18,-62),P(0,-56)]),*HR[i],P(-24,0),P(12,0),'#ffe6b0',P(26,0),P(6,0))
    # Joni, on the road, seen from the side, with the case in her hand
    a.shade(curve([(596,588),(700,570),(790,574),(720,598),(610,604)]),'#2b2a30',(600,580),(780,590),.85); P=who(a,612,592,.98,('#3b3444','#14101c'),(DENIM,DENIMD),(BLOND,BLONDD),long=True,arms=[[(44,-188),(46,-136)],[(-46,-196),(-14,-262)]],legs=[[(18,-72),(24,-8)],[(-14,-68),(-26,-4)]],rim='#ffe2ae'); beret(a,lambda u,v:P(2+u*.8,-282+v*.8),.8,'#33293a','#120d18'); a.add(brush([P(30,-224),P(8,-190),P(-24,-150)],0.1,'#000'))
    cx_,cy_=P(48,-128); ob(a,curve([(cx_-12,cy_),(cx_+12,cy_),(cx_+14,cy_+34),(cx_+34,cy_+58),(cx_+32,cy_+92),(cx_,cy_+102),(cx_-32,cy_+92),(cx_-34,cy_+58),(cx_-14,cy_+34)]),'#5a3a3c','#1d141c',(cx_+30,cy_+90),(cx_-20,cy_+20),'#ffc890',(cx_-40,cy_),(cx_-10,cy_+50))
    # one thread, from her voice to the other's hand
    th=[(278,350),(330,392),(396,404),(452,372),(520,392),(574,352),(596,338)]; d=curve(th,False); a.add(f'<path d="{d}" fill="none" stroke="#6b3a48" stroke-width="5" opacity=".35" transform="translate(2 5)"/><path d="{d}" fill="none" stroke="#fffdf4" stroke-width="3.6" stroke-linecap="round"/>'); T=curve_pts(th,8); scallop(a,T[2:-1:3],4)
    for _ in range(80): x=C_((R(-5,440),R(730,805))); h=R(20,52); a.add(brush([(x,612),(x+R(-4,6),612-h*.6),(x+R(-8,14),612-h)],R(2,4),C_(['#3a2a30','#8d6234','#e0b060']) if x<440 else C_(['#24403c','#5f8250','#a8bf68']),taper=(1,.1)))
    return a

def moth():
    """Love's a repetitious danger: a moth with wings of lace goes back to the lamp, again"""
    a=Art(800,600,109); a.add(fill(FULL,'#28304e')); a.shade(FULL,'#0f1228',(-20,620),(340,260),.95); a.glow((560,250),470,'#e8a85a',.95,400); a.glow((560,250),210,'#ffe6a0',1)
    # the night window behind, with the city turned off
    a.add(fill(B(36,-9,250,430),'#141830')); a.add(*[fill(B(x,y,w,430-y),'#20274a') for x,y,w in ((44,250,50),(98,200,44),(146,280,56),(206,226,40),(248,270,40))],*[fill(B(R(48,276),R(240,410),5,7),'#c99a5c','opacity=".7"') for _ in range(14)],fill(E(96,82,19),'#d9d4c4'),fill(E(104,77,17),'#141830')); a.add(brush([(161,-9),(160,200),(161,430)],11,'#4a3c50',taper=(1,1)),brush([(30,206),(160,205),(292,206)],10,'#4a3c50',taper=(1,1)),brush([(36,-9),(36,210),(35,430)],14,'#4a3c50',taper=(1,1)),brush([(287,-9),(288,210),(287,430)],15,'#8a6250',taper=(1,1))); ob(a,B(16,424,292,18),'#8a6250','#33283f',(0,446),(0,420),'#ffcf8a',(330,420),(200,440))
    # the lamp
    a.add(brush([(560,604),(562,480),(560,372)],20,'#8a5a34',taper=(1,.9)),brush([(566,600),(567,480),(565,376)],4,'#ffd890',taper=(.7,.7))); sh=curve([(470,120),(500,104),(560,100),(620,104),(650,120),(700,250),(724,330),(660,356),(560,364),(460,356),(396,330),(420,250)]); ob(a,sh,'#f6c46a','#c9713a',(560,60),(560,280),'#fff6d0',(560,390),(560,240)); a.add(*[brush([(560+u*.62,108),(560+u*1.05,230),(560+u*1.5,350-abs(u)*.12)],5,'#d9893f','opacity=".55"',taper=(.3,1)) for u in (-96,-66,-34,0,34,66,96)],brush([(472,118),(560,102),(648,118)],7,'#a8563a',taper=(.8,.8)),brush([(398,332),(460,357),(560,365),(660,357),(722,332)],9,'#a8563a',taper=(.8,.8))); a.glow((560,372),120,'#fffbe0',1,40)
    tb=poly([(-9,520),(809,508),(809,609),(-9,609)]); ob(a,tb,'#7a4a38','#1f1726',(-40,560),(420,540),'#ffd48a',(560,480),(480,600)); a.add(fill(E(560,528,74,15),'#5d3426'),fill(E(560,522,72,13),'#a86c3e')); a.add(f'<g transform="rotate(-5 260 552)">',fill(poly([(140,526),(360,526),(384,596),(120,596)]),'#f6e8c8'),*[brush([(158-i*3,538+i*11),(250,537+i*11),(R(320,358),538+i*11)],2.2,'#5d5a78',taper=(.8,.8)) for i in range(5)],'</g>')
    # how many times it has come round: the path, that gets tighter
    path=[]
    for i in range(150): t=i/149; g=-2.5+t*math.pi*5.1; ra=1-t*.42; path.append((548+math.cos(g)*300*ra,262+math.sin(g)*168*ra))
    a.add(*[fill(E(x,y,1.4+1.9*i/150),'#fff2cc',f'opacity="{.25+.6*i/150:.2f}"') for i,(x,y) in enumerate(path) if i%2==0 and not(x>640 and i<60)])
    # an old burn, on the shade, and the ones who didn't leave
    a.add(fill(curve([(640,270),(656,262),(666,276),(658,294),(644,290)]),'#8a4a30'),fill(curve([(646,274),(656,270),(660,280),(652,286)]),'#3a2028'))
    for x,y,r in ((474,540,20),(650,536,-14)): a.add(f'<g transform="translate({x} {y}) rotate({r})">',fill(curve([(0,0),(-22,-9),(-26,2),(-8,6)]),'#c9a882'),fill(curve([(0,0),(22,-9),(26,2),(8,6)]),'#c9a882'),brush([(0,-7),(0,8)],5,'#4b3034',taper=(.6,.4)),'</g>')
    # the moth
    P=place(330,238,1.24,34); Q=lambda l:[P(*p) for p in l]
    for g in (-1,1):
        lw=[(6*g,10),(40*g,18),(74*g,44),(80*g,76),(56*g,98),(28*g,84),(8*g,48)]; up=[(6*g,-14),(34*g,-56),(84*g,-90),(128*g,-92),(134*g,-66),(112*g,-22),(74*g,14),(36*g,22),(8*g,12)]
        for q in (lw,up):
            d=curve(Q(q)); a.add(fill(d,'#fff8e6','opacity=".82"')); a.shade(d,'#b89a94',P(-150,60) if g<0 else P(20,90),P(40,-60),.8); a.shade(d,'#ffe09a',P(150,-60),P(30,0),.75,0); a.add(f'<path d="{d}" fill="none" stroke="#fffdf4" stroke-width="3"/>')
        [lace(a,*P(x*g,y),z,.95,c) for x,y,z,c in ((102,-66,20,'#8a5a5a'),(66,-44,15,'#8a5a5a'),(84,-16,13,'#a8786a'),(40,-14,11,'#a8786a'),(54,62,17,'#8a5a5a'),(34,36,10,'#a8786a'))]; scallop(a,[P(x*g,y) for x,y in ((132,-88),(136,-72),(130,-54),(121,-36),(110,-20),(96,-6),(82,40),(86,56),(84,74),(74,88),(60,97))],4.2); a.add(brush(Q([(5*g,-40),(22*g,-66),(36*g,-74)]),3.4,'#4b3034',taper=(1,.4)),*[brush(Q([(12*g+i*6*g,-52-i*5),(18*g+i*6*g,-46-i*5)]),1.6,'#4b3034') for i in range(4)])
    ob(a,curve(Q([(-9,-38),(0,-46),(9,-38),(12,-12),(9,24),(4,56),(0,66),(-4,56),(-9,24),(-12,-12)])),'#a8745a','#3a2430',P(-20,20),P(12,0),'#ffdf9c',P(26,0),P(4,0)); a.add(*[brush(Q([(-9+i*.8,4+i*11),(0,8+i*11),(9-i*.8,4+i*11)]),2.6,'#4b3034',taper=(.6,.6)) for i in range(5)])
    return a

def tray():
    """Reason and feeling, served on silver. Look at the shadow"""
    a=Art(800,600,110); a.add(fill(FULL,'#b8624a')); a.shade(FULL,'#4b1f36',(820,-20),(300,300),.95); a.glow((150,470),560,'#ffd08a',.95,470)
    a.add(*[brush([(x,-9),(x+1,300),(x,609)],2,'#d98a62','opacity=".35"',taper=(1,1)) for x in range(20,800,40)]); [a.add(f'<g opacity=".22" transform="translate({x} {y})">',fill(curve([(0,-14),(8,0),(0,14),(-8,0)]),'#ffd8a0'),'</g>') for r in range(8) for x,y in [(40+c*80+(r%2)*40,40+r*76) for c in range(10)]]
    # the shadow of a book and some flowers should not look like this
    sn=along([(300,470,40),(420,440,44),(560,430,42),(640,380,38),(600,316,34),(500,292,30),(440,244,27),(470,176,24),(550,140,21),(610,118,18)]); L='M'+'L'.join(pt((x,y)) for x,y in [(p[0]+(q[1]-p[1])/max(.1,math.hypot(q[0]-p[0],q[1]-p[1]))*p[2],p[1]-(q[0]-p[0])/max(.1,math.hypot(q[0]-p[0],q[1]-p[1]))*p[2]) for p,q in zip(sn,sn[1:])])+'L'+'L'.join(pt((x,y)) for x,y in [(p[0]-(q[1]-p[1])/max(.1,math.hypot(q[0]-p[0],q[1]-p[1]))*p[2],p[1]+(q[0]-p[0])/max(.1,math.hypot(q[0]-p[0],q[1]-p[1]))*p[2]) for p,q in list(zip(sn,sn[1:]))[::-1]])+'Z'
    hd=curve([(590,142),(596,102),(628,74),(676,68),(716,84),(738,108),(728,126),(690,134),(650,146),(616,152)]); a.add(f'<g opacity=".8">',fill(L,'#3a1630'),fill(hd,'#3a1630'),'</g>'); a.add(fill(curve([(664,92),(678,88),(688,97),(676,103)]),'#e08a5c'),brush([(728,116),(760,122),(778,112)],4.4,'#3a1630',taper=(1,.7)),brush([(756,121),(772,130),(786,132)],3.6,'#3a1630',taper=(1,.5)))
    # a candle at the left makes that shadow
    ob(a,curve([(52,540),(54,408),(64,398),(88,400),(98,408),(100,540)]),'#fbeccb','#c98a62',(40,560),(76,410),'#fffaf0',(112,0),(84,0)); a.glow((76,360),150,'#ffe09a',1); ob(a,curve([(76,316),(90,348),(90,370),(76,384),(62,370),(63,348)]),'#ffc24e','#f08a3a',(76,392),(76,344)); a.add(fill(curve([(76,342),(83,362),(76,378),(70,364)]),'#fffbe6')); ob(a,curve([(22,540),(40,556),(76,562),(112,556),(130,540),(76,546)]),'#c9923e','#5f3a2c',(134,0),(30,0)); ob(a,poly([(-9,552),(200,546),(236,609),(-9,609)]),'#6b3a34','#2b1626',(0,620),(60,550),'#ffd08a',(60,530),(80,590))
    # the arm of the waiter, and the tray
    ob(a,curve([(820,640),(820,520),(700,528),(600,548),(560,566),(566,600),(620,640)]),'#33293f','#120c1a',(700,650),(640,530),'#d9785a',(560,520),(620,570)); ob(a,curve([(604,540),(572,548),(556,566),(566,604),(596,612),(622,600)]),'#fbf3e4','#a8909a',(600,620),(580,540)); a.add(fill(E(606,574,5),'#e0b04a'))
    ob(a,curve([(566,552),(520,540),(470,532),(420,530),(392,536),(396,548),(440,552),(420,560),(424,572),(470,578),(530,588),(570,598)]),'#fffaf0','#a8909a',(500,610),(460,530),'#ffffff',(380,540),(430,552)); a.add(brush([(440,552),(470,554),(500,560)],2.6,'#a8909a'),brush([(426,572),(470,574),(506,580)],2.4,'#a8909a'))
    ob(a,curve([(230,498),(250,526),(330,544),(440,548),(550,542),(630,524),(650,496),(440,520)]),'#c9ccd8','#5a5670',(660,0),(300,0),'#ffffff',(210,0),(330,0)); a.add(fill(E(440,498,212,27),'#e9ebf0')); a.shade(E(440,498,212,27),'#8d8aa4',(660,500),(300,490),.95); a.add(f'<path d="{E(440,498,196,22)}" fill="none" stroke="#fffdf4" stroke-width="2.4" opacity=".9"/>',brush([(250,494),(290,482),(350,476)],5,'#ffe6b0',taper=(.2,.2))); a.shade(E(470,502,150,16),'#5a5670',(0,490),(0,520),.8)
    # the book, open, with a rule and numbers; the flowers lean on it
    for f,c in ((-1,'#fbf0d8'),(1,'#f0dfc2')): X=lambda u:372+u*f; d=curve([(X(0),494),(X(0),372),(X(40),356),(X(92),362),(X(104),368),(X(104),486),(X(60),480)]); a.add(fill(curve([(X(0),500),(X(0),380),(X(110),366),(X(112),492),(X(60),490)]),'#4d6f78')); ob(a,d,c,'#a8806e',(X(-10) if f>0 else X(120),0),(X(50),0),'#fffdf4',(180,0),(290,0)); a.add(*[brush([(X(16),392+i*15-3),(X(50),384+i*15),(X(88),388+i*15)],2.4,'#7a5a5a',taper=(.8,.8)) for i in range(6) if not(f<0 and i<3)])
    a.add(f'<path d="M296 432L340 388L340 432Z" fill="none" stroke="#7a5a5a" stroke-width="3"/><path d="M331 432v-9h9" fill="none" stroke="#7a5a5a" stroke-width="2"/>',brush([(372,374),(373,430),(372,494)],5,'#8a6a5a',taper=(1,1)))
    for u,v,z,c,d in ((-10,-168,27,'#c8362c','#6b1626'),(44,-150,24,'#e8886a','#8a3a3c'),(-52,-134,22,'#f0b8a0','#a85a58'),(84,-108,22,'#c8362c','#6b1626'),(18,-110,26,'#e0566a','#7a1f3a'),(66,-66,18,'#f0b8a0','#a85a58')):
        X,Y=528+u,494+v; a.add(brush([(500,496),(512+u*.4,494+v*.5),(X,Y)],5,'#3f6048',taper=(1,.7)))
    for u,v,r in ((-30,-70,-150),(40,-40,-20),(70,-90,10),(-20,-104,190),(20,-60,-60)): a.add(f'<g transform="translate({520+u*.7} {494+v*.8}) rotate({r})">',fill(curve([(0,0),(16,-12),(42,-9),(56,0),(40,9),(16,10)]),'#5f8a50'),brush([(2,0),(30,-1),(50,0)],1.8,'#c8d890'),'</g>')
    for u,v,z,c,d in ((-52,-134,22,'#f0b8a0','#a85a58'),(84,-108,22,'#c8362c','#6b1626'),(44,-150,24,'#e8886a','#8a3a3c'),(-10,-168,27,'#c8362c','#6b1626'),(66,-66,18,'#f0b8a0','#a85a58'),(18,-110,26,'#e0566a','#7a1f3a')):
        X,Y=528+u,494+v; b=''.join(E(X+math.cos(t*1.257-.3)*z*.55,Y+math.sin(t*1.257-.3)*z*.5,z*.62,z*.57) for t in range(5)); a.add(fill(b,c)); a.shade(E(X,Y,z*1.15,z*1.05),d,(X+z,Y+z),(X-z*.5,Y-z*.6),.85); a.add(*[brush([(X+math.cos(g)*z*q,Y+math.sin(g)*z*q*.9) for g in [h+k*.7 for k in range(4)]],2.6,d,taper=(.3,.3)) for q,h in ((.7,.4),(.48,2.6),(.26,4.4))])
    a.add(fill(curve([(452,498),(462,490),(474,494),(464,503)]),'#e0566a'),fill(curve([(590,506),(602,500),(610,507),(598,512)]),'#c8362c')); return a

if __name__=='__main__':
    if '--places' in sys.argv: print([[round(x/8,1),round(y/6,1)] for x,y,*_ in places()])
    else: paint([wedding,swing,town_rink,nylons,veil,wollman,blank_face,two_lands,moth,tray])
