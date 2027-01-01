"""The section on Sharon Bell: the two girls when they were small, and the record that Sharon made.
python scripts/ilustracion/sharon_e.py public/illustrations/sharon [name…]"""
from sharon_d import *

def steam_train(a,x,y,k):
    """Coming round the bend: the engine nearly head-on, its lamp lit, the carriages behind it. (x,y): the rail under its nose"""
    for i,(dx,dy,s) in enumerate(((-214,-25,.36),(-168,-20,.44),(-112,-13,.56),(-52,-6,.72))):
        X,Y=x+dx*k,y+dy*k; w,h=62*s*k*1.5,92*s*k
        b=poly([(X-w*.5,Y-h*.1),(X-w*.5,Y-h),(X+w*.5,Y-h*1.04),(X+w*.5,Y-h*.04)]); ob(a,b,'#7a3a3c','#3d2030',(X+w*.5,0),(X-w*.4,0),'#f0a070',(X-w*.6,Y-h),(X,Y-h*.5)); a.add(fill(poly([(X-w*.54,Y-h*.98),(X-w*.44,Y-h*1.1),(X+w*.48,Y-h*1.14),(X+w*.54,Y-h*1.02)]),'#3a2c38'),*[fill(B(X-w*.42+j*w*.24,Y-h*.78,w*.15,h*.26),'#ffe0a0') for j in range(4)],fill(B(X-w*.5,Y-h*.14,w,h*.12),'#2b2028'))
    P=lambda u,v:(x+u*k,y+v*k)
    a.shade(E(*P(0,3),58*k,9*k),'#3a2433',(0,y-8*k),(0,y+12*k),.9)
    ob(a,poly([P(-36,-14),P(-36,-112),P(-26,-126),P(26,-126),P(36,-112),P(36,-14)]),'#3a3446','#1b1724',P(40,0),P(-30,0),'#d98a70',P(-42,0),P(-16,0)); a.add(*[fill(B(*P(u,-106),15*k,20*k),'#ffd98c') for u in (-31,16)])
    a.add(fill(curve([P(-13,-112),P(-10,-142),P(-17,-154),P(17,-154),P(10,-142),P(13,-112)]),'#221d2b'))
    face=E(*P(0,-68),33*k,34*k); ob(a,face,'#4a4356','#1f1a28',P(34,-50),P(-20,-90),'#f0a582',P(-36,-90),P(-6,-70)); a.add(f'<path d="{E(*P(0,-68),25*k,26*k)}" fill="none" stroke="#857a90" stroke-width="{2*k:.1f}"/>')
    a.add(fill(B(*P(-40,-32),80*k,13*k),'#8c2f34'),fill(poly([P(-34,-20),P(34,-20),P(44,0),P(-44,0)]),'#2b2430'),*[brush([P(u*.8,-19),P(u*1.05,-1)],3.2*k,'#9a8694',taper=(1,1)) for u in (-32,-19,-6,6,19,32)])
    a.glow(P(0,-92),96*k,'#fff0b8',.95); a.add(fill(E(*P(0,-92),11*k),'#fffbe6'))

def two_girls():
    """Maidstone: the evening train, the elevators that the sun turns pink, and two small girls who wave"""
    W,H=1200,620; a=Art(W,H,131); F=poly([(-9,-9),(W+9,-9),(W+9,H+9),(-9,H+9)])
    a.add(fill(F,'#eeb48e')); a.shade(F,'#6f7fa0',(0,-60),(0,250),.95); a.shade(F,'#ffe2a6',(0,430),(0,210),.95); a.glow((150,352),330,'#fff2c0',1,210); a.add(fill(E(150,346,40),'#fffae0'))
    for x0,x1,y,h in ((560,1010,86,30),(820,1260,150,22),(40,420,124,24),(330,640,196,14),(930,1230,226,12)): cloud(a,x0,x1,y,h,'#dd9a92','#ffdcb0','#93809e')
    # the far edge of town
    far=curve([(-20,378)]+[(i*60,372+math.sin(i*1.3)*4) for i in range(21)]+[(1220,378),(1220,420),(-20,420)]); a.add(fill(far,'#b98d76'))
    for x,k,c,d,l in ((770,1.0,'#e58d80','#8f4a5c','#ffd0b4'),(862,.86,'#eba692','#9c5a68','#ffdcc0'),(942,1.08,'#d97a72','#84424f','#ffc4a6')):
        p=lambda u,v:(x+u*k,396+v*k); b=poly([p(0,0),p(0,-150),p(12,-166),p(12,-196),p(34,-212),p(56,-196),p(56,-166),p(68,-150),p(68,0)]); ob(a,b,c,d,p(76,0),p(14,0),l,p(-8,0),p(26,0)); a.add(*[brush([p(u,-146),p(u,-4)],1.5,d,'opacity=".35"',taper=(1,1)) for u in (12,24,36,48,58)],fill(B(*p(26,-188),15*k,15*k),'#6b3a4a'),fill(poly([p(68,-44),p(100,-34),p(100,0),p(68,0)]),d),fill(poly([p(64,-46),p(104,-34),p(104,-29),p(64,-40)]),'#5d3346')); a.shade(b,'#ffe0c0',p(-10,-200),p(40,-80),.55)
    def house(x,w,h,c,rf,lit=True):
        b=B(x,396-h,w,h); ob(a,b,c,'#7a6070',(x+w+6,0),(x+w*.3,0)); a.add(fill(poly([(x-5,398-h),(x+w*.22,396-h-w*.4),(x+w*.78,396-h-w*.4),(x+w+5,398-h)]),rf)); a.add(*[fill(B(x+w*q,396-h*.72,w*.15,h*.34),'#ffdb8a' if lit else '#5a4c60') for q in (.16,.66)],fill(B(x+w*.42,396-h*.5,w*.16,h*.5),'#5d3a3a'))
    house(1044,40,30,'#f0e0c6','#7d4a50'); house(1096,64,44,'#d9c0a8','#5f4458'); house(1170,40,28,'#eed0b0','#8a4a4a')
    for x,r in ((1036,15),(1090,13),(1166,17),(700,12),(722,16),(676,10)): ob(a,E(x,386,r*1.1,r*1.2),'#7f8a62','#4d5648',(x+r,392),(x-r*.5,376),'#f0c88a',(x-r*1.4,380),(x,384)); a.add(brush([(x,398),(x,386)],3,'#5b3f3a'))
    # the church, the only one
    ob(a,poly([(604,398),(604,354),(630,332),(656,354),(656,398)]),'#fbf0da','#9c8490',(662,0),(616,0)); a.add(fill(poly([(597,356),(630,327),(663,356),(657,360),(630,337),(603,360)]),'#6f4c60'),fill(B(620,306,20,30),'#f4e6d0'),fill(poly([(616,308),(630,266),(644,308)]),'#6f4c60'),brush([(630,268),(630,252)],2.4,'#5d3f52',taper=(1,1)),brush([(624,259),(636,259)],2.4,'#5d3f52',taper=(1,1)),fill(curve([(622,398),(622,378),(630,369),(638,378),(638,398)]),'#8c4238'),fill(E(630,352,5),'#ffdb8a'))
    # the fields
    land=curve([(-30,398),(300,392),(700,396),(1230,394),(1230,660),(-30,660)]); ob(a,land,'#d6a452','#8a5c38',(0,720),(0,420),'#ffe6a4',(120,380),(330,520))
    clip(a,land,lambda:a.add(*[fill(poly([(x0,y0),(x1,y0-2),(x1+s2,y1),(x0+s1,y1)]),c,'opacity=".55"') for x0,x1,y0,y1,s1,s2,c in ((-20,230,398,436,-130,-60,'#a9a05a'),(240,420,397,430,-60,-20,'#e9c272'),(700,960,398,440,60,150,'#b98544'),(960,1240,398,452,130,200,'#a9a05a'))],*[brush([(600+(i-14)*26,404),(600+(i-14)*58,480),(600+(i-14)*120,640)],5,'#a8743c','opacity=".38"',taper=(0,1)) for i in range(29)]))
    # the line comes round from the left
    L=bed(a,[(1010,650,84),(906,566,48),(770,500,25),(620,460,14),(496,438,9.5),(392,424,7),(330,414,5)]); rails(a,L,'#ffd6a0')
    for x,y,s in ((1146,560,1.5),(946,474,.9),(796,440,.56),(688,424,.36)): a.add(brush([(x,y),(x+1,y-128*s)],6*s+1,'#6b4440',taper=(1,.8)),brush([(x-20*s,y-118*s),(x+20*s,y-120*s)],4*s+.8,'#6b4440',taper=(1,1)))
    for d in (-17,17): a.add(brush([(1146+d*1.5,384),(1040,400),(946+d*.9,366)],1.5,'#6b4440','opacity=".7"',taper=(1,1)),brush([(946+d*.9,366),(866,384),(796+d*.56,372)],1.2,'#6b4440','opacity=".7"',taper=(1,1)))
    # smoke
    S=[(548+(-250*t),306-92*math.sin(min(1,t*1.5)*math.pi/2)+22*max(0,t-.55),10+26*math.sin(math.pi*min(1,.12+t*.95))) for t in [i/17 for i in range(18)]]; puffs=[(x+R(-5,5),y+R(-9,9)*(1 if i>2 else .2),r*R(.72,1.15),i/17) for i,(x,y,r) in enumerate(S) for _ in range(2)]
    sm=''.join(E(x,y,r*1.15,r*.86) for x,y,r,_ in puffs); a.add('<g opacity=".95">',fill(sm,'#e9c0ae'),'</g>'); a.shade(sm,'#8a7394',(270,240),(520,250),.95,0); a.shade(sm,'#fff3d2',(560,330),(400,200),1,0)
    a.add(*[fill(E(x-r*.15,y-r*.25,r*.62,r*.42),'#fff0d8','opacity=".4"') for x,y,r,t in puffs[::2]])
    steam_train(a,548,448,.96)
    # the two of them, on the grass beside the line
    near=curve([(-30,566),(120,538),(330,532),(520,552),(700,596),(800,650),(-30,660)]); ob(a,near,'#8a8448','#4b4a34',(0,690),(0,540),'#f3cf7c',(60,500),(260,620))
    for x in (230,392): a.shade(curve([(x-20,594),(x+40,590),(x+230,622),(x+190,640),(x+20,606)]),'#3b3328',(x,0),(x+220,0),.75)
    P=who(a,246,600,.92,('#c8463a','#7a2434'),('#3f5f80','#26364f'),('#f0cf7e','#b07f3c'),1,arms=[[(50,-184),(70,-146)],[(-58,-262),(-70,-322)]],skirt=('#3f6a8a','#253f5a'),rim='#ffe2a0',skin='#dfa47c',shoe='#7a4030',sock='#fff0d8',long=True)
    a.add(*[fill(curve([P(0,-298),P(s*22,-316),P(s*26,-292)]),'#c8463a') for s in (-1,1)],fill(E(*P(0,-300),5),'#7a2434'))
    Q=who(a,246+.92*140,602,.92,('#f4e2c0','#b0907a'),('#3f5f80','#26364f'),('#7a4a30','#40241f'),-1,arms=[[(50,-184),(70,-146)],[(-60,-258),(-78,-316)]],skirt=('#d98a48','#8a4a30'),rim='#ffe2a0',skin='#dfa47c',shoe='#33262c',sock='#fff0d8')
    for s in (-1,1): a.add(*[fill(E(*Q(s*(21+j*1.6),-252+j*15),7.6-j*.5,8.6),c) for j,c in enumerate(('#7a4a30','#68402c','#7a4a30','#68402c'))],fill(E(*Q(s*27,-194),6,5),'#c8463a'))
    for _ in range(190): x=R(-10,760); y=616-max(0,(x-520))*-.14+R(-6,14); h=R(12,38)*(1 if x<640 else .7); a.add(brush([(x,y+8),(x+R(-3,5),y-h*.5),(x+R(-4,14),y-h)],R(2,4),C_(['#6f6a3a','#a89a50','#d9b85e','#4f4d32']),taper=(1,0)))
    a.add(*[fill(E(x,y,4.4),c) for x,y,c in ((96,576,'#fff0c8'),(118,588,'#fff0c8'),(60,594,'#e8735a'),(470,590,'#fff0c8'),(500,600,'#e8735a'),(540,598,'#fff0c8'),(156,596,'#fff0c8'))]); return a

def her_record():
    """The kitchen on the farm, in the evening: her own record goes round, and nobody has come in yet"""
    a=Art(800,600,137); a.add(fill(FULL,'#c98f62')); a.shade(FULL,'#5b3040',(860,40),(300,260),.95); a.shade(FULL,'#ffd896',(0,120),(330,260),.9)
    a.add(*[fill(E(x+(r%2)*26,y,4.6,6.4),'#f0bd84','opacity=".5"') for r,y in enumerate(range(26,400,40)) for x in range(20,810,52)])
    # the window: the barn, the fields, and clouds
    a.add(fill(B(66,34,372,300),'#8a5238')); G=B(82,50,340,268); a.add(fill(G,'#93b4bc')); a.shade(G,'#ffdca0',(0,330),(0,120),1)
    def out():
        a.glow((150,236),150,'#fff4c8',1); a.add(fill(E(150,238,19),'#fffbe4'))
        for x0,x1,y,h in ((180,420,106,34),(70,250,146,22),(300,450,180,16)): cloud(a,x0,x1,y,h,'#e9c4b4','#fff4da','#8c9cb4')
        ld=curve([(70,256),(200,248),(330,252),(440,246),(440,330),(70,330)]); ob(a,ld,'#d9a850','#96683a',(0,350),(0,256),'#ffeaa8',(100,240),(200,290)); a.add(*[brush([(250+(i-8)*9,254),(250+(i-8)*26,290),(250+(i-8)*50,326)],3,'#a8743c','opacity=".6"',taper=(0,1)) for i in range(17)])
        ob(a,poly([(318,262),(318,216),(330,194),(352,184),(374,194),(386,216),(386,262)]),'#b8402f','#5f2430',(392,0),(330,0),'#ff9c70',(312,0),(338,0)); a.add(fill(poly([(312,218),(327,191),(352,179),(377,191),(392,218),(385,220),(372,197),(352,187),(332,197),(319,220)]),'#6b4654'),fill(B(340,228,24,34),'#4d1f2a'),brush([(340,228),(364,262)],2.4,'#f0d8b8',taper=(1,1)),brush([(364,228),(340,262)],2.4,'#f0d8b8',taper=(1,1))); ob(a,curve([(394,262),(394,200),(402,188),(412,188),(420,200),(420,262)]),'#cfc4bc','#7d7284',(424,0),(398,0))
    clip(a,G,out); a.add(fill(B(246,50,11,268),'#f6e6c8'),fill(B(82,172,340,10),'#f6e6c8'),fill(B(54,324,398,18),'#f0d6a8'),fill(B(54,340,398,7),'#8a5238'))
    for s,x in ((1,44),(-1,460)): X=lambda u:x+u*s; d=curve([(X(0),22),(X(106),22),(X(92),96),(X(50),190),(X(12),262),(X(0),264)]); ob(a,d,'#f6ead0','#b08a7c',(X(0),0),(X(110),0),'#fffdf0',(X(110),40),(X(40),130)); a.add(*[brush([(X(u),24),(X(u*.8),104),(X(u*.3),214)],3.4,'#c8a48c','opacity=".7"') for u in (26,54,82)]); scallop(a,[(X(106-i*9.6),96+i*18) for i in range(1,9)],5.4,'#fffaf0',.95)
    a.add(brush([(30,24),(250,20),(474,24)],10,'#6b3f34',taper=(.9,.9)))
    # wheat in a jar on the sill
    a.add('<g transform="translate(-124 0)">')
    for i in range(9): u=(i-4)*9; x1,y1=404+u*1.25,212+abs(u)*.55; a.add(brush([(400+u*.16,318),(401+u*.6,268),(x1,y1)],2.8,'#c89a48',taper=(1,.6)),*[fill(curve([(x1+d*2+u*.02*j,y1+j*6.4),(x1+d*8,y1-5+j*6.4),(x1+d*4,y1-10+j*6.4)]),C_(['#e9c060','#f6d98a','#c8943e'])) for j in range(5) for d in (-1,1)])
    jar=curve([(380,278),(378,322),(386,330),(416,330),(424,322),(422,278)]); a.add(fill(jar,'#cfe4dc','opacity=".72"')); a.shade(jar,'#ffffff',(376,0),(396,0),.8,0); a.shade(jar,'#4f7a80',(428,0),(404,0),.7,0); a.add(f'<path d="{E(401,279,21,5)}" fill="none" stroke="#f4fff8" stroke-width="2.4"/>')
    a.add('</g>')
    # the table
    tb=curve([(-20,420),(400,410),(820,420),(820,640),(-20,640)]); ob(a,tb,'#a8653c','#4d2830',(820,640),(200,400),'#ffcf8a',(0,380),(300,520)); a.add(*[brush([(-20,y),(300,y-5+R(-3,3)),(820,y+R(-3,5))],R(2,4),'#6f3c30','opacity=".5"',taper=(.5,.5)) for y in (446,472,504,538,570)])
    # the record player: lid up, the record going round
    a.shade(E(512,560,250,28),'#33182a',(0,536),(0,592),.9)
    lid=poly([(330,402),(344,232),(714,232),(728,402)]); ob(a,lid,'#3f6f78','#1b3444',(730,240),(400,400),'#bfe0d0',(326,230),(430,330)); a.add(fill(poly([(350,388),(361,250),(697,250),(708,388)]),'#2b4c58')); a.shade(poly([(350,388),(361,250),(697,250),(708,388)]),'#14242f',(700,240),(420,390),.8)
    box=poly([(318,402),(740,402),(768,528),(290,528)]); ob(a,box,'#e9d6b0','#a07a62',(770,520),(380,410),'#fffbe8',(300,390),(440,470)); a.add(fill(poly([(290,528),(768,528),(762,572),(296,572)]),'#3f6f78')); a.shade(poly([(290,528),(768,528),(762,572),(296,572)]),'#14293a',(770,0),(330,0),.95)
    a.add(*[fill(B(312+i*11,540,5,22),'#1b3444') for i in range(13)],*[t for x in (670,718) for t in (fill(E(x,550,13),'#e9d6b0'),fill(E(x-2,548,9),'#fff6de'),brush([(x,550),(x+6,542)],2.4,'#8a5238'))])
    cx,cy=486,464; a.add(fill(E(cx+5,cy+9,154,52,18),'#7a5548','opacity=".75"'),fill(E(cx,cy,152,50,20),'#221a28')); a.add(*[f'<path d="{E(cx,cy,152*q,50*q,20)}" fill="none" stroke="#5a4a60" stroke-width="1.5" opacity=".75"/>' for q in (.94,.87,.79,.71,.63,.55,.47,.4)])
    for g0,g1 in ((2.55,2.95),(5.7,6.1)): w=poly([(cx,cy)]+[(cx+math.cos(g0+(g1-g0)*i/6)*150,cy+math.sin(g0+(g1-g0)*i/6)*49) for i in range(7)]); a.shade(w,'#ffdca8',(cx+math.cos(g0)*150,cy+math.sin(g0)*49),(cx,cy),.8,.1)
    a.add(fill(E(cx,cy,49,16.5,16),'#c8463a'),fill(E(cx,cy,49,16.5,16),'none','stroke="#7a2434" stroke-width="1.6"'),*[brush([(cx-w,cy+v),(cx,cy+v+.6),(cx+w,cy+v)],2,'#ffe6c0',taper=(.7,.7)) for w,v in ((22,-8),(30,8),(17,12))],fill(E(cx,cy,5,2),'#fff6de'))
    # the arm
    a.add(fill(E(690,436,26,11),'#a88a72'),fill(E(690,431,20,9),'#d8ccc0'),brush([(690,428),(678,452),(600,476)],8,'#8a7a80',taper=(1,.8)),brush([(689,425),(676,449),(600,473)],3,'#fff6e4',taper=(1,.8)),fill(poly([(608,464),(614,480),(584,491),(579,478)]),'#33293a'),fill(E(694,424,10,7),'#8c2f34'))
    # the paper sleeve, leaning, and a letter with its airmail edge
    a.shade(curve([(20,520),(200,500),(262,520),(230,548),(40,552)]),'#33182a',(0,500),(0,552),.8)
    sl=poly([(34,344),(208,330),(222,512),(44,528)]); ob(a,sl,'#f8ecd0','#b08a72',(226,520),(60,360),'#fffdf0',(20,330),(120,420)); hole=E(130,430,30,31); a.add(fill(hole,'#221a28'),fill(E(130,430,22,23),'#c8463a'),fill(E(130,430,3.4),'#fff6de')); a.add(brush([(42,347),(122,340),(202,334)],3,'#fffdf0',taper=(.4,.4)))
    P=place(130,556,1,-7); lt=poly([P(-84,-22),P(84,-22),P(92,26),P(-92,26)]); a.shade(poly([P(-88,-10),P(100,-12),P(104,36),P(-90,36)]),'#33182a',(0,546),(0,592),.8); a.add(fill(lt,'#fffaf0')); clip(a,lt,lambda:a.add(*[fill(poly([P(-96+i*16,v),P(-87+i*16,v),P(-91+i*16,v+7),P(-100+i*16,v+7)]),'#c8463a' if i%2 else '#3f6a8a') for i in range(14) for v in (-23,20)])); a.add(*[brush([P(-46,v),P(0,v-1),P(w,v)],2.6,'#4d4a68',taper=(.5,.5)) for v,w in ((-6,34),(3,22),(12,30))],fill(poly([P(58,-14),P(78,-14),P(79,8),P(59,8)]),'#e9a24a'))
    # music, drawn as light
    a.shade(poly([(90,60),(420,60),(640,600),(210,600)]),'#fff0b8',(160,120),(480,560),.34,0); return a

if __name__=='__main__':
    paint([two_girls,her_record])
    # the same town for the small card of its name: the left part of the drawing, 4 by 3
    if len(sys.argv)<3 or 'two-girls' in sys.argv: open(os.path.join(sys.argv[1],'../ref/maidstone.svg'),'w').write(two_girls().svg().replace('viewBox="0 0 1200 620"','viewBox="32 0 826 620"'))
