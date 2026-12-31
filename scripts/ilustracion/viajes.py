"""The three journeys in one picture, for the way into the map: a crowd, two people, one.
Usage: python viajes.py public/illustrations/three-journeys.webp (needs Chrome and Pillow)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from estilo import *
from canciones_b import E, B, ob, text, line
R = random.uniform
PAPER = '#fbf6e8'
# Two slanted cuts, with a strip of paper between the pictures
CUTS = [poly([(-20,-20),(277,-20),(249,480),(-20,480)]), poly([(286,-20),(543,-20),(515,480),(258,480)]), poly([(552,-20),(820,-20),(820,480),(524,480)])]

def back(a, x, y, s, coat, hair, kind='', lit=1, arm='', carry=''):
    """One of the troupe, from behind, feet at y. `lit` is the side the light comes from"""
    P=lambda *q:[(x+u*s*lit,y+v*s) for u,v in q]; W=lambda u:(x+u*s*lit,0); D='#1d1526'; G='#ffc978'
    a.shade(E(x-6*s*lit,y,34*s,6*s),'#140e1c',(0,y-6*s),(0,y+7*s),.95,.3)
    skirt=kind in ('long','scarf')
    for u in (-10,11): a.add(brush(P((u,-84),(u*1.1,-42),(u*1.05,-3)),(11 if skirt else 16)*s,'#2a2032',taper=(1,.8)),fill(curve(P((u-8,0),(u-6,-8),(u+7,-8),(u+10,0),(u,2))),'#140e1c'))
    b=curve(P((-24,-146),(0,-155),(24,-146),(29,-118),(26,-88),(34,-30) if skirt else (30,-66),(0,-24) if skirt else (0,-60),(-34,-30) if skirt else (-30,-66),(-26,-88),(-29,-118))); ob(a,b,coat,D,W(-30),W(24))
    if arm=='up': a.add(brush(P((22,-142),(42,-166),(44,-204)),12*s,coat,taper=(1,.7)),brush(P((28,-146),(48,-168),(49,-200)),3*s,G),fill(E(*P((45,-210))[0],6*s,7*s),'#e0a77e'))
    else: a.add(brush(P((24,-140),(37,-112),(36,-78)),13*s,coat,taper=(1,.7)),brush(P((29,-139),(42,-112),(41,-80)),3*s,G),fill(E(*P((36,-73))[0],5*s,6*s),'#e0a77e'))
    a.add(brush(P((-24,-140),(-36,-112),(-34,-78)),13*s,D,'opacity=".75"',taper=(1,.7))); a.add(brush(P((27,-118),(25,-88),(33,-34) if skirt else (29,-68)),2.8*s,G,taper=(.3,.5)))
    if carry=='guitar': g=curve(P((-34,-84),(-26,-92),(-20,-84),(-21,-60),(-10,-48),(-13,-34),(-6,-18),(-14,-2),(-34,-1),(-46,-14),(-42,-34),(-46,-50),(-36,-62))); ob(a,g,'#5a3a36','#1d1420',W(-46),W(-14),'#d98f5c',W(-4),W(-16))
    a.add(brush(P((0,-148),(0,-158),(0,-164)),13*s,'#a86a50',taper=(1,1)))
    hd=curve(P((-13,-172),(-14,-184),(-7,-195),(6,-196),(14,-186),(13,-172),(5,-160),(-6,-160))); 
    if skirt: hd=curve(P((-14,-178),(-10,-193),(2,-198),(13,-191),(17,-172),(19,-140),(8,-128),(-8,-130),(-18,-140),(-17,-164)))
    if kind=='curly': hd=curve([(x+(17+R(-2,3))*s*math.cos(q),y+(-177+(18+R(-2,3))*math.sin(q))*s) for q in [k*.45 for k in range(14)]])
    ob(a,hd,hair,D,W(-16),W(8)); a.add(brush(P((6,-196),(14,-187),(14,-170)),2.8*s,G,taper=(.2,.3)))
    if kind=='scarf': ob(a,curve(P((-15,-176),(-13,-192),(0,-200),(13,-193),(16,-177),(0,-171))),'#b8453c',D,W(-16),W(6)); a.add(brush(P((-4,-172),(-10,-156),(-8,-140)),6*s,'#b8453c',taper=(1,.4)))
    if kind=='hat': ob(a,curve(P((-15,-182),(-13,-204),(-4,-201),(4,-205),(13,-202),(15,-182))),hair,D,W(-15),W(8)); a.add(fill(curve(P((-31,-183),(-14,-188),(14,-188),(31,-185),(14,-177),(-14,-177))),hair),brush(P((-14,-187),(0,-184),(14,-187)),4*s,'#a93c2c',taper=(.9,.9)),brush(P((2,-188),(18,-188),(30,-185)),2.8*s,G))

def bulbs(a, p, n, r=2.4):
    """A string of lights, sagging between two points"""
    (x0,y0),(x1,y1),sag=p; q=[(x0+(x1-x0)*t,y0+(y1-y0)*t+sag*4*t*(1-t)) for t in [i/n for i in range(n+1)]]
    a.add(brush(q,1.6,'#1a1428',taper=(1,1)))
    for i,(x,y) in enumerate(q[1:-1]): a.glow((x,y+3),11,random.choice(['#ffd68a','#ffc070']),.8); a.add(fill(E(x,y+3,r,r*1.25,8),['#fff4cc','#ffd98a','#ffb39a'][i%3]))

def circus(a):
    """November 1975: she arrives for one night, and they are all waving at her"""
    f=CUTS[0]; H=306; a.add(fill(f,'#34325a')); a.shade(f,'#161531',(0,-20),(0,210)); a.glow((120,250),230,'#c4705c',.8,170)
    for _ in range(34): a.add(f'<circle cx="{R(0,276):.0f}" cy="{R(0,120):.0f}" r="{R(.6,1.5):.1f}" fill="#efe6d2" opacity="{R(.4,.9):.2f}"/>')
    # the hall, a small one
    w=poly([(22,H+8),(22,92),(74,70),(82,52),(196,52),(204,70),(254,92),(254,H+8)]); ob(a,w,'#6d4250','#2f2140',(0,40),(0,230))
    for y in range(66,200,10):
        for x in range(30 if y>96 else 88,246 if y>96 else 190,26): a.add(brush([(x+(y//10%2)*11,y),(x+8+(y//10%2)*11,y+R(-.5,.5)),(x+17+(y//10%2)*11,y)],1.6,'#4b2e42','opacity=".75"'))
    line(a,[(76,52),(139,50),(202,52)],6,'#c98f78',.9); line(a,[(18,93),(48,80),(76,69)],5,'#a87068',.9); line(a,[(258,93),(230,80),(202,69)],5,'#a87068',.9)
    # the painted cloth they hung at every stop
    a.glow((138,104),130,'#ffcf86',.55,60)
    cl=curve([(34,78),(86,84),(138,86),(190,84),(242,78),(240,106),(243,136),(190,143),(138,145),(86,143),(33,136),(36,106)]); ob(a,cl,'#f3dfb4','#b98a68',(0,150),(0,96)); 
    for p in ([(40,84),(138,92),(236,84)],[(40,131),(138,139),(236,131)]): line(a,p,2.4,'#a93c2c',.8)
    text(a,138,111,'ROLLING',22,'#8c2f3b','font-weight="bold" letter-spacing="5"'); text(a,138,132,'THUNDER REVUE',17,'#8c2f3b','font-weight="bold" letter-spacing="1"')
    # the ones who climbed on the roof to see her come
    for q in [(118,199,.29,'#8c4a3c','#2a2032','hat',-1,'up'),(150,199,.27,'#4f6f74','#6b4030','long',1,'up'),(196,199,.29,'#a9763f','#2a2032','curly',-1,'up'),(228,199,.27,'#6f5080','#c99a56','scarf',-1,'')]: back(a,*q)
    # the bus, side on, every window lit
    a.shade(E(170,H+4,150,9),'#120d1c',(0,H-6),(0,H+13),1,.4)
    b=curve([(34,H-8),(32,262),(36,226),(46,202),(64,194),(150,192),(300,192),(300,H-4),(150,H-3)]); ob(a,b,'#e9dcc0','#927a80',(0,H),(0,226),'#fff4d4',(20,0),(120,0))
    st=poly([(33,250),(300,250),(300,H-14),(34,H-14)]); ob(a,st,'#96323c','#4b1930',(0,H-6),(0,250)); line(a,[(33,250),(160,250),(300,250)],3.4,'#f8e8c2'); line(a,[(34,H-12),(160,H-10),(300,H-11)],4,'#cdbfae',.9)
    wins=[curve([(40,232),(43,214),(52,206),(56,207),(56,240),(40,240)])]+[curve([(x,208),(x+17,207),(x+34,208),(x+34,224),(x+34,241),(x+17,242),(x,241),(x,224)]) for x in (92,132,172,212,252)]
    a.defs.append('<clipPath id="ws"><path d="'+''.join(wins)+'"/></clipPath>'); a.add(*[fill(d,'#f6c36e') for d in wins],'<g clip-path="url(#ws)">'); a.shade(B(30,200,270,46),'#fff2bc',(0,202),(0,240),.9)
    for x,k in [(104,1),(119,.9),(150,1.1),(184,.9),(200,1.05),(226,1),(262,1)]:
        a.add(fill(curve([(x-11*k,246),(x-9*k,235),(x,231),(x+9*k,235),(x+11*k,246)]),'#6b3a40'),fill(E(x,225,5.4*k,6.6*k),'#6b3a40'))
        if k>1: a.add(fill(E(x,220,12*k,2.2),'#6b3a40'),fill(B(x-5.5*k,212,11*k,8),'#6b3a40'))
    a.add(brush([(163,246),(168,232),(166,218)],4,'#6b3a40',taper=(1,.8)),brush([(238,246),(242,232),(240,216)],4,'#6b3a40',taper=(1,.8)),'</g>')
    for x in (52,232): a.add(fill(E(x,H-3,17),'#17111f'),fill(E(x,H-3,8),'#b9a99c'),fill(E(x,H-3,3.4),'#4a3a48'))
    a.glow((36,270),26,'#fff0b0',.95); a.add(fill(E(37,270,5,6),'#fffbe0'))
    # the open door, with the light falling out of it
    dr=curve([(63,206),(74,204),(86,206),(86,250),(87,H-6),(62,H-6),(62,250)]); a.add(fill(dr,'#ffdc8c')); a.shade(dr,'#fff8d8',(0,204),(0,H-20),.95)
    # the street
    g=poly([(-20,H+4),(280,H+4),(280,480),(-20,480)]); a.add(fill(g,'#54405a')); a.shade(g,'#1c1528',(0,480),(0,340),1); a.shade(poly([(62,H+2),(88,H+2),(214,480),(20,480)]),'#ffd488',(76,H),(120,474),1,.12); a.glow((120,H+26),150,'#f0a868',.6,30)
    for _ in range(16): y=R(H+16,452); x=R(-10,250); L=R(14,46); a.add(brush([(x,y),(x+L/2,y+R(-1,1)),(x+L,y)],R(1.2,3),random.choice(['#8a6068','#c98a68','#3a2c44']),'opacity=".55"'))
    # Dylan's hat and an open arm, on the step
    back(a,75,H-2,.40,'#5a4a78','#e9dcc0','hat',-1,'up')
    # strings of light from the hall to the street
    for p in [((139,48),(-14,30),20),((139,48),(292,26),20),((26,92),(-20,150),8),((252,92),(296,140),8)]: bulbs(a,p,8 if p[2]>10 else 4)
    # everybody else
    for q in [(116,344,.44,'#7a4a40','#4a2c30','long',-1),(226,348,.45,'#50708a','#2a2032','curly',-1,'up'),(24,356,.49,'#5f7a5c','#3a2430','hat',1,'','guitar'),(252,384,.58,'#a87038','#6b4030','scarf',-1)]: back(a,*q)
    # and Joni, with a suitcase, for one show
    joni(a,150,450,.86,play=False)

def joni(a, X, Y, s, play=True):
    """From behind, as always in these drawings: singing with her guitar, or arriving with it"""
    P=lambda *q:[(X+u*s,Y+v*s) for u,v in q]; N='#1f1b2b'; W=lambda u:(X+u*s,0)
    if play: g=curve(P((20,-112),(38,-122),(56,-112),(60,-92),(50,-76),(30,-74),(14,-84))); ob(a,g,'#d08a46','#6e3627',W(14),W(50),'#ffd58c',W(64),W(44)); a.add(brush(P((-20,-116),(-48,-130),(-76,-144)),7*s,'#5b3330',taper=(1,.9)),fill(poly(P((-74,-150),(-90,-157),(-94,-147),(-77,-137))),'#7a4a36'))
    for x in (-13,13): a.add(brush(P((x,-60),(x+1,-30),(x,-4)),12*s,N,taper=(1,.8)),fill(curve(P((x-9,-3),(x-5,-11),(x+6,-11),(x+10,-3),(x+8,2),(x-8,2))),'#17121b'))
    d=curve(P((-22,-150),(0,-157),(22,-150),(24,-122),(21,-100),(34,-60),(42,-22),(0,-15),(-42,-22),(-34,-60),(-21,-100),(-24,-122))); ob(a,d,'#3d3450',N,W(-40),W(20)); a.add(brush(P((23,-146),(22,-102),(42,-24)),3.6*s,'#fff0c8',taper=(.5,.6)),brush(P((-21,-148),(-21,-102),(-40,-24)),2.6*s,'#dfe8ee',taper=(.3,.4)))
    for p in [[(-8,-98),(-14,-60),(-18,-20)],[(6,-98),(10,-60),(14,-20)]]: a.add(brush(P(*p),2.6*s,'#5a4f6e',taper=(.2,.8)))
    if not play:
        c=curve(P((50,-92),(57,-96),(63,-91),(65,-62),(77,-46),(73,-30),(83,-10),(74,6),(52,8),(36,-4),(38,-26),(34,-42),(47,-60))); ob(a,c,'#4b3338','#1d1420',W(34),W(62),'#e09a62',W(86),W(68)); line(a,P((55,-72),(60,-76),(65,-72)),3*s,'#d9a978')
        c=curve(P((-80,-50),(-52,-52),(-25,-50),(-23,-28),(-25,-4),(-52,-2),(-80,-4),(-82,-28))); ob(a,c,'#a8623c','#4b2830',W(-84),W(-34),'#e8a868',W(-18),W(-38)); line(a,P((-81,-38),(-52,-39),(-24,-38)),2.6*s,'#5b3030'); a.add(brush(P((-62,-52),(-53,-61),(-44,-52)),4*s,'#3a2028',taper=(.9,.9)))
        a.add(brush(P((-22,-144),(-41,-108),(-51,-68)),13*s,'#352d46',taper=(1,.7)),brush(P((22,-144),(42,-116),(54,-86)),13*s,'#3d3450',taper=(1,.7)),brush(P((27,-142),(47,-116),(58,-90)),2.8*s,'#ffe0a0'),fill(E(*P((-53,-62))[0],5*s),'#dca27a'),fill(E(*P((57,-80))[0],5*s),'#dca27a'))
    if play: a.add(brush(P((-22,-144),(-38,-124),(-46,-128)),12*s,'#352d46',taper=(1,.7)),brush(P((22,-144),(38,-118),(32,-100)),12*s,'#3d3450',taper=(1,.7)),brush(P((27,-142),(43,-118),(37,-101)),2.6*s,'#fff0c8'))
    if play: a.add(fill(E(*P((-49,-131))[0],5*s),'#dca27a'))
    h=curve(P((-17,-182),(-21,-164),(-23,-142),(-17,-126),(-6,-130),(3,-124),(14,-130),(22,-126),(24,-146),(21,-166),(17,-184),(0,-196))); ob(a,h,'#d3ab66','#8a6440',W(-26),W(6),'#fff0c0',W(28),W(8))
    for p in [[(-8,-190),(-13,-162),(-14,-132)],[(1,-192),(0,-160),(0,-130)],[(9,-190),(13,-162),(12,-132)]]: a.add(brush(P(*p),2.6*s,'#f3dca4',taper=(.3,0)))

def drummer(a):
    """January 1976: they play the same songs, every night, a little further apart"""
    f=CUTS[1]; a.add(fill(f,'#33425f')); a.shade(f,'#18203a',(0,-10),(0,200));
    # the hall in front of her, row after row
    for r in range(4):
        y=106+r*20; c=['#2a3652','#25304a','#1f2942','#1a2239'][r]; x=262+r*5
        a.add(fill(B(250,y+9,300,30),c))
        while x<548: w=5+r*1.2; a.add(fill(curve([(x-w*2.1,y+20),(x-w*1.8,y+10),(x-w*.6,y+6),(x+w*.6,y+6),(x+w*1.8,y+10),(x+w*2.1,y+20)]),c),fill(E(x,y,w*1.05,w*1.3),c)); a.add(brush([(x-w*.9,y-w*.7),(x-w*.45,y-w*1.2),(x+w*.1,y-w*1.3),(x+w*.7,y-w*.95)],1.5,'#8ba2c0','opacity=".75"')); x+=R(21,27)+r*2
    # the stage has turned into the frozen lake where the tour ended
    ice=poly([(250,178),(556,174),(556,480),(240,480)]); a.add(fill(ice,'#a9bccb')); a.shade(ice,'#425674',(0,478),(0,236),.95); a.shade(ice,'#e9eef0',(0,176),(0,226),.9); line(a,[(256,179),(400,176),(552,175)],4,'#f7f8f6',.9)
    for _ in range(22): y=R(196,440); x=R(250,520); L=R(20,70); a.add(brush([(x,y),(x+L/2,y+R(-2,2)),(x+L,y)],R(1.5,4),random.choice(['#dfe7ec','#8ba2b6','#c4d2dc']),'opacity=".7"'))
    # her light, and his
    a.shade(poly([(352,-20),(384,-20),(440,262),(300,262)]),'#fff0c8',(366,-60),(366,270),.62,.22); a.glow((368,256),84,'#fff3cf',1,24); a.glow((368,256),50,'#fffbe8',1,14)
    a.shade(poly([(500,-20),(536,-20),(560,430),(330,430)]),'#9fc0dc',(500,-60),(450,430),.36,.12); a.glow((444,420),120,'#c8dcea',.75,46)
    # the crack between the two
    ck=[(252,336),(284,322),(312,328),(342,304),(376,310),(404,290),(438,297),(470,276),(500,284),(548,262)]
    for p in (ck,[(342,304),(332,282),(306,270)],[(404,290),(414,318),(402,336)],[(470,276),(462,254),(480,238)]): a.add(brush(p,6.5 if p is ck else 3.4,'#26364f',taper=(.6,.4)),brush([(x+1,y+4.5) for x,y in p],2.2,'#f7fafa',taper=(.5,.3)))
    # Joni, with the microphone in front of her
    a.shade(E(372,262,54,8),'#22304a',(0,254),(0,272),1,.4); line(a,[(338,146),(338,200),(340,250)],3,'#e6e2d8',.9); a.add(brush([(338,148),(346,140),(352,136)],3,'#e6e2d8',taper=(.9,.9)),fill(E(354,134,5,4),'#e6e2d8')); joni(a,370,260,.78)
    # John, close to us, looking at her back
    M='#dfe3e6'
    def cym(x,y,rx,ry,t,b): line(a,[(x,y),(x+(b[0]-x)*.5,(y+b[1])/2),b],4,'#8d9aab',.9); a.add(f'<g transform="rotate({t} {x} {y})">'); ob(a,E(x,y,rx,ry),'#e0ab4e','#8a5530',(x-rx,0),(x+rx*.4,0),'#fff0b0',(x+rx,y-ry),(x,y)); a.add(brush([(x-rx*.8,y-ry*.3),(x,y-ry*.75),(x+rx*.8,y-ry*.3)],1.8,'#fff6d0'),fill(E(x,y-ry*.35,rx*.2,ry*.5),'#fff0b0'),'</g>')
    cym(330,350,46,9,-9,(338,470)); cym(498,334,42,9,11,(500,470))
    def drum(x,y,rx,ry,h,c='#8c2f3b'): d=curve([(x-rx,y),(x-rx,y+h*.5),(x-rx*.94,y+h),(x,y+h+ry),(x+rx*.94,y+h),(x+rx,y+h*.5),(x+rx,y)]); ob(a,d,c,'#3b1830',(x-rx,0),(x+rx*.5,0),'#d9685a',(x+rx,0),(x+rx*.5,0)); a.add(fill(E(x,y,rx,ry),M)); a.shade(E(x,y,rx,ry),'#8fa2b6',(x-rx,0),(x+rx*.5,0),.9); a.add(f'<path d="{E(x,y,rx,ry)}" fill="none" stroke="#b8c2cc" stroke-width="3"/>')
    drum(388,372,30,9,30); drum(452,368,30,9,30); drum(330,418,38,11,60); drum(502,410,36,11,60)
    X=424; S,SD='#4d6a86','#1f2b45'
    for s in (-1,1):
        E0,H=(X+s*62,434),(X+s*56,378); a.add(brush([(X+s*36,402),(X+s*56,420),E0],25,S if s>0 else '#3a5270',taper=(1,.8)),brush([E0,(X+s*62,408),H],14,'#c98f6c' if s>0 else '#94644f',taper=(1,.7)),fill(E(*H,8.5,9),'#d79c74' if s>0 else '#a87058'))
    a.add(brush([(362,384),(376,352),(394,326)],4.6,'#f0d8a4',taper=(.9,.6)),brush([(486,384),(474,350),(458,320)],4.6,'#f0d8a4',taper=(.9,.6)))
    bk=curve([(X-54,480),(X-52,424),(X-40,400),(X-14,389),(X+14,389),(X+40,400),(X+52,424),(X+54,480)]); ob(a,bk,S,SD,(X-56,0),(X+24,0)); a.add(brush([(X+16,390),(X+42,401),(X+54,428)],4,'#dcebf4',taper=(.3,.4)),brush([(X,398),(X+2,430),(X,476)],2.6,'#2b3b58',taper=(.3,.8)))
    a.add(brush([(X,396),(X,384),(X,374)],20,'#a87058',taper=(1,1)))
    hr=curve([(X-22,344),(X-27,360),(X-24,380),(X-12,388),(X,385),(X+13,388),(X+25,379),(X+27,359),(X+22,342),(X+10,331),(X-9,331)]); ob(a,hr,'#5b3c34','#271c28',(X-26,0),(X+10,0),'#b98a62',(X+32,0),(X+12,0))
    for p in [[(-6,333),(-14,356),(-15,383)],[(2,332),(1,356),(2,382)],[(9,334),(15,356),(15,382)]]: a.add(brush([(X+x,y) for x,y in p],2.6,'#8a604a',taper=(.3,0)))
    # and the snow comes in
    for _ in range(120):
        x,y=R(256,548),R(0,460); r=R(1.1,3.2)
        if (abs(x-370)<20 and 100<y<250) or (abs(x-424)<30 and y>325): r*=.45
        a.add(fill(E(x,y,r,r*R(.8,1.1),6),'#fbfcfa',f'opacity="{R(.6,1):.2f}"'))

def alone(a):
    """Spring 1976: her white car, and nobody for miles"""
    f=CUTS[2]; H=286; V=(690,H-2); a.add(fill(f,'#e9b98a')); a.shade(f,'#5b7f92',(0,-30),(0,190)); a.shade(f,'#fbdfa8',(0,H+6),(0,120)); a.glow((612,H-18),190,'#fff0c4',1,130)
    a.add(fill(E(612,H-34,25,24),'#fffae2'))
    for x0,x1,y,h in [(540,700,92,10),(660,840,138,8),(560,650,176,5),(700,830,204,5)]:
        n=8; d=curve([(x0+(x1-x0)*i/n,y-h*math.sin(math.pi*i/n)*R(.4,1.2)) for i in range(n+1)]+[(x1-(x1-x0)*i/n,y+h*.3*math.sin(math.pi*i/n)) for i in range(1,n)]); a.add(fill(d,'#efc79c')); a.shade(d,'#fff0c8',(0,y+h*.5),(0,y-h*.7),.9)
    a.add(fill(poly([(520,H+4),(520,270),(570,274),(620,268),(680,275),(740,268),(820,272),(820,H+4)]),'#c79a92'))
    for p,c,l,s in [([(732,H+3),(746,262),(752,258),(755,232),(770,229),(800,230),(820,228),(820,H+3)],'#a5604a','#eaa070','#6a3f48'),([(528,H+3),(540,272),(546,254),(556,252),(562,268),(578,H+3)],'#b57a64','#f0b080','#855a5e')]: xs=[q[0] for q in p]; d=poly(p); ob(a,d,c,s,(max(xs),0),(min(xs)+20,0),l,(min(xs),0),(min(xs)+(max(xs)-min(xs))*.5,0))
    g=poly([(515,H),(820,H-1),(820,480),(515,480)]); a.add(fill(g,'#cf8f5a')); a.shade(g,'#f6cb8a',(0,H),(0,H+54)); a.shade(g,'#824a40',(0,480),(0,350),.95)
    for _ in range(34): y=H+7+170*random.random()**1.4; k=(y-H)/170; x=R(510,800); L=R(30,110)*(.35+k); a.add(brush([(x,y),(x+L*.4,y-R(0,4)*k),(x+L,y+R(-2,2))],R(1.5,5)*(.4+k),random.choice(['#eab87e','#b8744a','#a0604a']),'opacity=".7"'))
    # one road, straight to the end
    at=lambda u,y:(V[0]+(u*230-120)*(y-V[1])/(480-V[1]),y)
    a.add(fill(poly([at(-.07,H+1),at(1.07,H+1),at(1.07,480),at(-.07,480)]),'#eabb84')); rd=poly([at(0,H+1),at(1,H+1),at(1,480),at(0,480)]); a.add(fill(rd,'#6f5f66')); a.shade(rd,'#3d3240',(0,480),(0,330),.95); a.shade(rd,'#d3ae90',(0,H),(0,H+36),.8)
    for e in (.05,.95): a.add(fill(poly([at(e-.01,H+4),at(e+.01,H+4),at(e+.014,480),at(e-.014,480)]),'#f3e6cb'))
    y=H+7
    while y<480: n=y+(y-H)*.36; a.add(fill(poly([at(.485,y),at(.515,y),at(.518,n),at(.482,n)]),'#f7e8c4')); y=n+(n-H)*.44
    # her Mercedes, going away
    cx,cy,k=706,363,.45; P=lambda *q:[(cx+x*k,cy+y*k) for x,y in q]
    a.shade(curve(P((-50,-2),(40,-2),(190,14),(200,26),(60,22),(-50,12))),'#2a1f2b',(cx-30,0),(cx+130,0),1,.3)
    for x in (-43,31): a.add(fill(curve(P((x,-10),(x+13,-10),(x+13,8),(x+7,11),(x,9))),'#2a2129'))
    body=curve(P((-52,-8),(-55,-24),(-52,-36),(-40,-41),(0,-43),(40,-41),(52,-36),(55,-24),(52,-8),(44,-2),(0,0),(-44,-2))); roof=curve(P((-40,-39),(-31,-64),(-24,-71),(0,-74),(24,-71),(31,-64),(40,-39)))
    ob(a,roof,'#f6ecd8','#a5928c',(cx+30,0),(cx-10,0)); gl=curve(P((-32,-43),(-25,-62),(0,-66),(25,-62),(32,-43),(0,-41))); a.add(fill(gl,'#4b4854')); a.shade(gl,'#f0c792',(cx-24,cy-44),(cx+8,cy-30),.8)
    a.add(fill(curve(P((-23,-43),(-24,-55),(-19,-63),(-12,-63),(-6,-55),(-6,-43))),'#e6bd72'))
    a.add(fill(body,'#fbf4e2')); a.shade(body,'#978488',(cx+36,0),(cx-14,0),.9); a.shade(body,'#6b5a62',(0,cy+3),(0,cy-11),.6)
    a.add(brush(P((-46,-37),(0,-40),(48,-36)),2.6,'#fffdf4'),brush(P((-54,-12),(0,-9),(54,-12)),4,'#b9b2ad',taper=(.8,.8)))
    for s in (-1,1): a.add(fill(curve(P((s*37,-30),(s*50,-29),(s*51,-18),(s*37,-18))),'#c2402c'))
    a.add(fill(poly(P((-12,-28),(12,-28),(12,-18),(-12,-18))),'#3b5a78'))
    # a little scrub
    C=['#6b6a4a','#55553f','#8b8355','#3f3a34']
    for x,y,s in [(556,318,9),(590,330,11),(770,312,8),(572,372,17),(552,440,30),(610,456,24),(806,350,14)]:
        a.shade(curve([(x-s*.6,y),(x+s*.6,y-s*.2),(x+s*2.4,y+s*.1),(x+s*.5,y+s*.35)]),'#6b4040',(x,0),(x+s*2.4,0),.9)
        for _ in range(int(9+s*.5)): t=R(-1.25,1.25); L=s*R(.6,1.1); a.add(brush([(x+t*s*.25,y),(x+math.sin(t)*L*.6,y-math.cos(t)*L*.6),(x+math.sin(t)*L*1.1,y-math.cos(t)*L)],s*.14,random.choice(C),taper=(1,0)))

def journeys():
    a=Art(800,460,23); a.add(fill(B(-30,-30,860,520),PAPER))
    for i,(d,f) in enumerate(zip(CUTS,(circus,drummer,alone))):
        a.defs.append(f'<clipPath id="cut{i}"><path d="{d}"/></clipPath>'); a.add(f'<g clip-path="url(#cut{i})">'); f(a); a.add('</g>')
    return a.svg()

if __name__=='__main__':
    from canciones import render
    render(journeys(),sys.argv[1]); print(os.path.getsize(sys.argv[1])//1024,'KB')
