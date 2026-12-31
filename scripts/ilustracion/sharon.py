"""“Song for Sharon”, moment by moment. The dress in the window is dress_window(), in ref_b.
python scripts/ilustracion/sharon.py public/illustrations/sharon [name…]
The map of the letter is painted by sharon_mapa.py."""
from ref_f import *

CREAM_W='#f6efe0'

def pts_on(p, n):
    """n points at the same distance along a line of points"""
    L=[0]
    for (x0,y0),(x1,y1) in zip(p,p[1:]): L.append(L[-1]+math.hypot(x1-x0,y1-y0))
    out=[]
    for i in range(n):
        d=L[-1]*i/(n-1); k=max(j for j in range(len(L)) if L[j]<=d+1e-6); k=min(k,len(p)-2); t=(d-L[k])/((L[k+1]-L[k]) or 1)
        out.append((p[k][0]+(p[k+1][0]-p[k][0])*t,p[k][1]+(p[k+1][1]-p[k][1])*t))
    return out

def cloud(a,x0,x1,y,h,base,light,dark,n=9):
    d=curve([(x0+(x1-x0)*i/n,y-h*math.sin(math.pi*i/n)*R(.4,1.2)) for i in range(n+1)]+[(x1-(x1-x0)*i/n,y+h*.3*math.sin(math.pi*i/n)) for i in range(1,n)])
    a.add(fill(d,base)); a.shade(d,light,(x0,y-h),(x1,y+h*.2),.9); a.shade(d,dark,(0,y+h*.4),(0,y-h*.7),.5)

def ripples(a,n,x0,x1,y0,y1,C,w=1):
    for _ in range(n):
        y=y0+(y1-y0)*random.random()**1.2; k=(y-y0)/(y1-y0); x=R(x0,x1); L=R(12,50)*(.45+k)*w
        a.add(brush([(x-L,y+R(-1,1)),(x,y-2),(x+L,y+R(-1,1))],1.4+3.2*k,random.choice(C),'opacity=".85"'))

def gull(a,x,y,k,c='#f4efe4',d='#6d7486'):
    a.add(brush([(x-26*k,y-7*k),(x-13*k,y-13*k),(x,y)],5*k,c,taper=(0,.9)),brush([(x,y),(x+14*k,y-12*k),(x+29*k,y-3*k)],5*k,c,taper=(.9,0)),brush([(x-7*k,y+1*k),(x+1*k,y+1*k),(x+10*k,y+4*k)],6*k,c),brush([(x-24*k,y-7*k),(x-27*k,y-5*k),(x-31*k,y-3*k)],4*k,d),brush([(x+26*k,y-4*k),(x+30*k,y-1*k),(x+33*k,y+2*k)],4*k,d))

def skyline(a,x,y,k,c,c2,lit=None,towers=True):
    """The tip of Manhattan in 1976, from the south: the two towers on the left"""
    B1=[(56,30,96),(84,22,70),(104,26,128),(132,20,96),(150,30,150),(182,18,112),(198,26,84),(222,22,168),(246,30,122),(276,26,142),(304,34,104),(340,22,74),(364,30,52)]
    for u,w,h in B1:
        h*=.8; q=[(x+(u-8)*k,y),(x+(u-8)*k,y-h*.72*k),(x+(u+w*.5)*k,y-h*.72*k),(x+(u+w*.5)*k,y)]; a.add(fill(poly(q),c2))
    for i,(u,w,h) in enumerate(B1):
        top=[(x+u*k,y-h*k),(x+(u+w)*k,y-h*k)]
        if i in (2,7): top=[(x+u*k,y-h*.8*k),(x+(u+w*.28)*k,y-h*.84*k),(x+(u+w*.36)*k,y-h*k),(x+(u+w*.5)*k,y-(h+22)*k),(x+(u+w*.64)*k,y-h*k),(x+(u+w*.72)*k,y-h*.84*k),(x+(u+w)*k,y-h*.8*k)]
        d=poly([(x+u*k,y)]+top+[(x+(u+w)*k,y)]); a.add(fill(d,c))
        if lit:
            for _ in range(int(w*h/420)): a.add(fill(B(x+(u+R(3,w-5))*k,y-R(8,h*.76)*k,2.4*k,3*k),lit,'opacity=".8"'))
    if towers:
        for u,h in ((0,262),(27,250)):
            d=poly([(x+u*k,y),(x+u*k,y-h*k),(x+(u+22)*k,y-h*k),(x+(u+22)*k,y)]); a.add(fill(d,c)); a.add(fill(B(x+u*k,y-h*k,6*k,h*k),lit or c2,'opacity=".55"'))
            for v in range(3): a.add(brush([(x+(u+9+v*5)*k,y-(h-4)*k),(x+(u+9+v*5)*k,y-h*.5*k),(x+(u+9+v*5)*k,y-6*k)],1.2*k,c2,taper=(.8,.8)))
        a.add(brush([(x+11*k,y-262*k),(x+11*k,y-276*k),(x+11*k,y-292*k)],2.4*k,c,taper=(1,.3)))

def liberty(a,x,y,k,c='#7fa393',d='#456a69',st='#b5a294',std='#6f6266',flame='#ffe29a'):
    """Small, and far away. (x,y): the ground under her"""
    Q=lambda *p:[(x+u*k,y+v*k) for u,v in p]
    a.add(fill(curve(Q((-52,2),(-40,-7),(0,-10),(40,-7),(52,2),(0,5))),'#5d6b5a'))
    ob(a,poly(Q((-26,-6),(-24,-18),(24,-18),(26,-6))),std,'#4d4552',(x-30*k,0),(x+20*k,0)); ob(a,poly(Q((-13,-18),(-10,-58),(10,-58),(13,-18))),st,std,(x+16*k,0),(x-6*k,0))
    ob(a,curve(Q((-10,-58),(-12,-82),(-9,-106),(-2,-117),(6,-113),(11,-96),(12,-74),(10,-58))),c,d,(x+16*k,0),(x-6*k,0))
    for u in (-5,1,6): a.add(brush(Q((u,-104),(u+1,-84),(u-1,-60)),1.8*k,d))
    a.add(fill(E(*Q((0,-122))[0],5*k,6*k),c)); a.add(*[brush(Q((0,-126),(math.cos(t)*8,-126+math.sin(t)*7),(math.cos(t)*13,-126+math.sin(t)*11)),1.6*k,c,taper=(1,.1)) for t in (-2.7,-2.1,-1.57,-1,-.45)])
    a.add(brush(Q((6,-110),(13,-126),(14,-146)),5*k,c,taper=(1,.8)),brush(Q((-8,-104),(-14,-94),(-11,-84)),5*k,d,taper=(1,.8)),fill(poly(Q((9,-147),(19,-147),(16,-154),(12,-154))),d)); a.glow(Q((14,-160))[0],13*k,flame,1); a.add(fill(curve(Q((10,-155),(14,-168),(18,-155),(14,-152))),flame))

def car(a,x,y,k,c,d,kind='sedan',flip=1,lit=None):
    """A car of the seventies, from the side. (x,y): the ground under its middle"""
    Q=lambda *p:[(x+flip*u*k,y+v*k) for u,v in p]
    roof={'sedan':[(-34,-22),(-24,-38),(14,-39),(28,-23)],'wagon':[(-46,-23),(-42,-39),(12,-40),(28,-23)],'beetle':[(-36,-18),(-26,-38),(2,-44),(24,-32),(32,-19)],'van':[(-46,-22),(-46,-54),(30,-54),(40,-28)]}[kind]
    body=curve(Q((-50,-8),(-51,-20),(-44,-24),(30,-24),(48,-20),(52,-9),(46,-5),(-44,-5))) if kind!='beetle' else curve(Q((-42,-8),(-42,-20),(-26,-26),(20,-26),(38,-20),(42,-8),(36,-5),(-36,-5)))
    a.add(fill(curve(Q(*roof)+Q((roof[-1][0],-18),(roof[0][0],-18))) if kind=='beetle' else poly(Q(*roof)+Q((roof[-1][0],-18),(roof[0][0],-18))),c))
    g=lit or '#3a3f4e'
    if kind=='van': a.add(fill(poly(Q((14,-46),(29,-46),(35,-30),(14,-30))),g)); a.add(brush(Q((-40,-36),(-14,-37),(8,-36)),3*k,d,taper=(.8,.8)))
    elif kind=='wagon': [a.add(fill(poly(Q(*p)),g)) for p in ([(-40,-25),(-38,-36),(-22,-36),(-22,-25)],[(-18,-25),(-18,-36),(-3,-36),(-3,-25)],[(1,-25),(1,-36),(11,-36),(22,-25)])]
    elif kind=='beetle': [a.add(fill(curve(Q(*p)),g)) for p in ([(-24,-26),(-19,-36),(-6,-39),(-5,-26)],[(0,-26),(0,-39),(12,-35),(20,-26)])]
    else: [a.add(fill(poly(Q(*p)),g)) for p in ([(-28,-25),(-21,-35),(-6,-35),(-6,-25)],[(-2,-25),(-2,-35),(12,-35),(21,-25)])]
    ob(a,body,c,d,(0,y),(0,y-20*k)); a.add(brush(Q((-46,-22),(0,-23),(46,-19)),2.2*k,CREAM_W,'opacity=".75"',taper=(.4,.2)))
    if kind=='wagon': a.add(fill(poly(Q((-46,-18),(40,-17),(40,-10),(-46,-10))),'#8a5a36','opacity=".9"'))
    for u in (-29,30) if kind!='beetle' else (-25,25): a.add(fill(E(*Q((u,-5))[0],9*k),'#211b24'),fill(E(*Q((u,-5))[0],4*k),'#b9b1a6'))
    a.add(fill(E(*Q((50 if kind!='beetle' else 40,-15))[0],2.6*k),'#fff0c4'),fill(E(*Q((-50 if kind!='beetle' else -41,-15))[0],2.6*k),'#c23a30'))

def ferry(a,x,y,k,belly=False):
    """A boat of the Kennedy class, going to the right. (x,y): the water under its middle; 700 wide with k=1"""
    L=30 if belly else 0; P0=lambda u,v:(x+u*k,y+v*k); P=lambda u,v:P0(u,v-(L if v<-60 else 0)); Q=lambda *p:[P(*q) for q in p]; O,OD,OL='#dd7f33','#8f3f27','#f6ab5c'; BL,BLD='#33506d','#1c2a41'
    lx=dict(p=P(-360,0),q=P(120,0))
    # funnel and vents
    ob(a,poly(Q((-34,-206),(-30,-262),(30,-262),(36,-206))),BL,BLD,P(-40,0),P(26,0),'#6f8ea6',P(44,0),P(16,0)); a.add(brush(Q((-32,-262),(0,-266),(32,-262)),7*k,BLD,taper=(1,1)),fill(poly(Q((-15,-252),(15,-252),(13,-226),(-13,-226))),'#ece2cf'),fill(poly(Q((-13,-250),(13,-250),(0,-228))),'#c0432f'))
    for u in (-126,-86,88,128): ob(a,poly(Q((u-9,-200),(u-8,-228),(u+8,-228),(u+10,-200))),BL,BLD,P(u-10,0),P(u+8,0)); a.add(fill(poly(Q((u-6,-228),(u-3,-240),(u+4,-240),(u+7,-228))),BL))
    # the open deck at the top, with people at the rail
    ob(a,poly(Q((-214,-168),(-210,-196),(210,-196),(216,-168))),'#8d3f27','#4b2229',P(0,-160),P(0,-200))
    for i in range(23):
        u=-200+i*18+R(-5,5); h=R(17,22); c=random.choice(['#33293a','#5b4152','#6b1f2a','#3f5064','#c9a36b','#ece2cf']); a.add(brush(Q((u,-168),(u,-168-h*.5),(u,-168-h)),9*k,c,taper=(1,.8)),fill(E(*P(u,-172-h),3.8*k),random.choice(['#d79f74','#8a5a45','#e8bd96'])))
    a.add(fill(poly(Q((-236,-204),(-232,-210),(232,-210),(238,-204))),BL),brush(Q((-218,-182),(0,-183),(218,-182)),3*k,OL,taper=(1,1)),brush(Q((-218,-174),(0,-175),(218,-174)),2.4*k,OL,taper=(1,1))); a.add(*[brush(Q((u,-168),(u,-178),(u,-206)),2.6*k,OL,taper=(1,1)) for u in range(-214,218,33)])
    # a wheelhouse at each end: it never turns round
    for s in (-1,1):
        ob(a,poly(Q((s*232,-166),(s*230,-206),(s*284,-206),(s*290,-166))),'#efe6d6','#9c8c8a',P(s*300 if s<0 else 226,0),P(s*230 if s<0 else 292,0)); a.add(fill(poly(Q((s*237,-184),(s*236,-200),(s*281,-200),(s*284,-184))),'#26334a'),*[brush(Q((s*u,-183),(s*u,-192),(s*u,-201)),2.6*k,'#efe6d6',taper=(1,1)) for u in (251,266)],fill(poly(Q((s*224,-205),(s*230,-214),(s*288,-214),(s*294,-205))),BL),brush(Q((s*258,-214),(s*258,-236),(s*258,-262)),3*k,BLD,taper=(1,.4)),brush(Q((s*246,-240),(s*258,-243),(s*270,-240)),3*k,BLD))
    # two decks of windows
    ob(a,poly(Q((-318,-116),(-314,-164),(314,-164),(320,-116))),O,OD,lx['p'],lx['q'],OL,P(360,0),P(150,0)); ob(a,poly(Q((-340,-62),(-336,-114),(336,-114),(342,-62))),O,OD,lx['p'],lx['q'],OL,P(380,0),P(180,0))
    a.add(fill(poly(Q((-330,-164),(-324,-172),(324,-172),(332,-164))),BL),fill(poly(Q((-346,-112),(-342,-118),(342,-118),(348,-112))),'#ece2cf'))
    # the porches at both ends
    for s in (-1,1):
        a.add(fill(poly(Q((s*266,-122),(s*266,-158),(s*312,-158),(s*314,-122))),'#4b2229')); a.add(brush(Q((s*264,-136),(s*290,-137),(s*318,-136)),3*k,OL,taper=(1,1)),brush(Q((s*290,-120),(s*290,-140),(s*290,-160)),3.4*k,O,taper=(1,1)))
        for u in (274,284,301): h=R(18,23); a.add(brush(Q((s*u,-120),(s*u,-120-h/2),(s*u,-120-h)),9*k,random.choice(['#33293a','#3f5064','#ece2cf']),taper=(1,.8)),fill(E(*P(s*u,-124-h),3.8*k),'#d79f74'))
    for v0,v1,n,m in ((-154,-134,40,254),(-103,-82,50,318)):
        a.add(fill(poly(Q((-m,v0),(m,v0),(m,v1),(-m,v1))),'#2c3a50'))
        for i in range(n):
            u=-m+(2*m)*i/n+3; w=2*m/n-5; a.add(fill(poly(Q((u,v0+2),(u+w,v0+2),(u+w,v1-2),(u,v1-2))),random.choice(['#f3cd8a','#f6dca6','#8fa7b5','#6f8aa0','#f3cd8a'])))
    text(a,*P(0,-67),'STATEN ISLAND FERRY',13*k,'#33293a',f'letter-spacing="{7*k}" font-weight="bold"')
    # hull
    hull=curve(Q((-352,-14),(-330,-16),(0,-17),(330,-16),(352,-14),(336,8),(300,22),(0,26),(-300,22),(-336,8)))
    side=poly(Q((-352,-10),(-346,-62),(346,-62),(354,-10)))
    if not belly: ob(a,side,O,OD,lx['p'],lx['q'],OL,P(380,0),P(180,0)); a.add(*[fill(poly(Q((s*300,-12),(s*300,-54),(s*346,-54),(s*350,-12))),'#33202a') for s in (-1,1)])
    else:
        # the side opened with scissors, and the cars inside
        a.add(fill(side,'#3a2028')); a.shade(side,'#f0b765',(0,y-96*k),(0,y-14*k),.9,.25)
        for i in range(12): u=-322+i*58; a.add(brush([P0(u,-92),P0(u+2,-50),P0(u,-10)],5*k,'#6b3a30',taper=(1,1)))
        for i in range(7): a.glow(P0(-282+i*94,-80),40*k,'#fff0c0',.9,18*k)
        for i,(c,kd) in enumerate([('#5b4152','sedan'),('#41566a','wagon'),('#6b3a30','sedan'),('#5b5a4a','beetle'),('#4b3a50','sedan'),('#41566a','sedan')]): car(a,*P0(-250+i*102,-20),.86*k,c,'#2a1c26',kd)
        for i,(c,d,kd) in enumerate([('#c0432f','#6b1f2a','sedan'),('#e9bf4b','#94692a','sedan'),('#7fa393','#456a69','beetle'),('#ece2cf','#9c8c8a','van'),('#8aa9bd','#456178','wagon'),('#e9e0cf','#9c8c8a','beetle'),('#a8794a','#5b3426','sedan')]): car(a,*P0(-292+i*98,-5),(1.0 if kd!='van' else 1.06)*k,c,d,kd,lit='#ffe9b8' if i in (1,4) else None)
        up=[P0(-344+i*24.6,-92+(R(-3,6) if i%2 else R(4,12))) for i in range(29)]; a.add(fill(poly([P0(-346,-96),P0(346,-96)]+up[::-1]),O)); a.add(brush(up,3.4*k,'#fff3dc',taper=(1,1)))
    ob(a,hull,'#27364d','#141c2e',P(0,26),P(0,-16)); a.add(brush(Q((-346,-13),(0,-16),(346,-13)),6*k,OL if belly else '#ece2cf',taper=(.9,.9)),brush(Q((-318,4),(0,6),(318,4)),3*k,'#b0452f',taper=(.6,.6)))

def ferry_belly():
    a=Art(800,600,61); bg(a,'#8fa9b8','#e8cfa8','#f3dcb0',460); a.glow((190,300),330,'#fff0c8',.95,210); a.add(fill(E(196,262,26),'#fff8e2'))
    for q in [(-40,260,92,26),(300,560,64,18),(520,840,136,30),(90,330,168,12)]: cloud(a,*q,'#e3d3bd','#fff6de','#a89aa0')
    # far shore of New Jersey, Liberty, and Manhattan ahead of the boat
    d=curve([(-20+i*30,330-R(2,10)) for i in range(20)]+[(580,344),(-20,344)]); a.add(fill(d,'#a9a3a6')); a.add(*[brush([(x,330),(x,318),(x,300-R(0,12))],3,'#a9a3a6',taper=(1,.7)) for x in (66,82,98,330,346)])
    skyline(a,548,344,.86,'#8a93a5','#aab0ba','#f3dcb0'); liberty(a,58,346,1.02)
    w=poly([(-9,340),(809,340),(809,609),(-9,609)]); ob(a,w,'#6f97a3','#2f5066',(0,620),(0,370)); a.shade(w,'#f6dca6',(0,336),(0,410),.85); a.shade(poly([(120,342),(270,342),(350,609),(40,609)]),'#fff0c8',(0,342),(0,600),.7,.05)
    ripples(a,46,-10,810,350,440,['#a9c4c6','#f6e3bc','#4f7a8c'],.7)
    # smoke, gulls, and the boat
    for i in range(9): t=i/8; a.glow((398-t*250,196-t*78+R(-6,6)),22+t*36,'#6d6472',.55-.35*t,14+t*20)
    a.shade(E(400,500,372,17),'#1f3448',(0,488),(0,520),1,.2); ferry(a,418,488,.95,True)
    # foam at the bow and all along
    for t,c in ((0,'#9dbdc4'),(1,'#f4f1e6')):
        for i in range(7): x=722+i*9-t*4; h=26-i*2.6; a.add(brush([(x-16,510),(x+2,500-h*.7),(x+16+i,500-h),(x+30+i*2,506-h*.7),(x+30+i*2,512-h*.3)],11-i*.8-t*3,c,taper=(1,.1)))
    a.add(*[fill(E(R(736,800),R(462,492),R(1.4,3.4)),'#ffffff') for _ in range(16)])
    for _ in range(30): x=R(20,740); a.add(brush([(x-R(20,60),508+R(-2,5)),(x,505+R(-2,4)),(x+R(20,60),509+R(-2,5))],R(3,7),random.choice(['#f4f1e6','#cfe0df','#9dbdc4'])))
    for i in range(7): y=512+i*4; a.add(brush([(20-i*14,y),(-10+i*24,y+4),(80+i*30,y+2)],4,'#e3ebe6','opacity=".8"'))
    ripples(a,60,-10,810,526,606,['#8fb4ba','#3d6276','#f3dcb0','#25445a'])
    for q in [(318,132,.9),(262,166,.62),(620,60,.7),(716,250,.56),(560,190,.5)]: gull(a,*q)
    return a

def mandocello(a,x,y,k,rot,c='#b0622f',d='#4d241c',light='#f0b06a'):
    """The big brother of the mandolin: a body like a teardrop, eight strings in four pairs. The origin is the middle of the body"""
    a.add(f'<g transform="translate({x} {y}) rotate({rot}) scale({k})">'); b=curve([(0,-86),(-22,-78),(-46,-50),(-70,-6),(-72,40),(-46,80),(0,94),(46,80),(72,40),(70,-6),(46,-50),(22,-78)])
    a.add(f'<path d="{b}" fill="{d}" transform="translate(5 6)"/>'); ob(a,b,c,d,(80,90),(-20,-20),light,(-70,-50),(10,30)); a.add(brush([(-22,-76),(-46,-48),(-69,-6),(-70,38),(-46,78),(0,91),(46,78),(70,38)],3.4,'#f6e3b8',taper=(.6,.6)))
    a.add(fill(E(0,-12,19,13),'#24130f'),f'<path d="{E(0,-12,24,18)}" fill="none" stroke="#f0dcb0" stroke-width="2.6"/>'); a.add(fill(curve([(12,-40),(34,-30),(38,6),(26,34),(14,30),(20,0)]),'#3a1f1a'))
    a.add(fill(poly([(-9,-232),(9,-232),(12,-40),(-12,-40)]),'#33201c'),*[brush([(-10,v),(0,v),(10,v)],1.6,'#d9c08a',taper=(1,1)) for v in range(-222,-44,15)],*[fill(E(0,v,2.4),'#f6efe0') for v in (-184,-154,-124,-94)])
    ob(a,curve([(-10,-230),(-17,-252),(-18,-286),(-8,-296),(0,-290),(8,-296),(18,-286),(17,-252),(10,-230)]),'#3a231c','#1d1216',(20,0),(-10,0)); a.add(*[fill(E(s*21,-246-i*12,4.4,3.4),'#e9dcc0') for s in (-1,1) for i in range(4)])
    a.add(fill(poly([(-22,40),(22,40),(20,47),(-20,47)]),'#24130f'),fill(poly([(-13,66),(13,66),(9,92),(-9,92)]),'#c9b078'),*[brush([(q,-244),(q*1.1,-60),(q*1.3,72)],1.3,'#fff3d4',taper=(1,1)) for q in (-7,-5,-2.6,-.6,1.8,3.8,6,8)]); a.add('</g>')

def oldguitar(a,x,y,k,rot,c,d,light):
    a.add(f'<g transform="translate({x} {y}) rotate({rot}) scale({k})">'); b=curve([(0,-62),(-26,-66),(-44,-44),(-36,-10),(-58,26),(-56,72),(-24,96),(24,96),(56,72),(58,26),(36,-10),(44,-44),(26,-66)])
    a.add(f'<path d="{b}" fill="#2b1719" transform="translate(5 6)"/>'); ob(a,b,c,d,(66,90),(-20,-20),light,(-60,-60),(20,40)); a.add(f'<path d="{b}" fill="none" stroke="#f3e3bd" stroke-width="3" stroke-dasharray="5 2.4"/>'); a.add(fill(E(0,-2,17),'#24130f'),f'<path d="{E(0,-2,22)}" fill="none" stroke="#e9d3a0" stroke-width="2.4"/>',fill(B(-24,48,48,8),'#24130f'))
    a.add(fill(B(-8,-196,16,184),'#33201c'),fill(poly([(-13,-242),(13,-242),(10,-194),(-10,-194)]),'#241512'),*[brush([(-8,v),(0,v),(8,v)],1.4,'#d9c08a',taper=(1,1)) for v in range(-188,-60,13)],*[brush([(q,-236),(q,-80),(q,52)],1.2,'#fff3d4',taper=(1,1)) for q in (-6,-3.6,-1.2,1.2,3.6,6)],*[fill(E(s*16,-206-i*13,4,3),'#d9cdb0') for s in (-1,1) for i in range(3)]); a.add('</g>')

def mando(a,x,y,k,rot,c,d,light):
    """A small one, with a round back"""
    a.add(f'<g transform="translate({x} {y}) rotate({rot}) scale({k})">'); b=curve([(0,-52),(-18,-36),(-36,-2),(-34,32),(0,50),(34,32),(36,-2),(18,-36)])
    a.add(f'<path d="{b}" fill="#2b1719" transform="translate(4 5)"/>'); ob(a,b,c,d,(40,50),(-12,-10),light,(-40,-40),(10,20)); a.add(brush([(-17,-35),(-34,-2),(-32,30),(0,47)],2.6,'#f6e3b8',taper=(.6,.4)),fill(E(0,-4,11,8),'#24130f'),fill(B(-14,20,28,5),'#24130f'),fill(B(-5,-124,10,84),'#33201c'),fill(poly([(-9,-160),(9,-160),(7,-122),(-7,-122)]),'#241512'),*[brush([(q,-154),(q,-60),(q,24)],1.1,'#fff3d4',taper=(1,1)) for q in (-3.6,-1.2,1.2,3.6)],*[fill(E(s*12,-130-i*9,3,2.4),'#d9cdb0') for s in (-1,1) for i in range(3)]); a.add('</g>')

def beret_her(a,x,y,k,coat='#33293a',dark='#17131f',rim='#f0bc74'):
    """Her from behind, from the waist up. (x,y): the middle of her back at the lower edge"""
    P=lambda u,v:(x+u*k,y+v*k); Q=lambda *p:[P(*q) for q in p]
    ob(a,curve(Q((-92,20),(-96,-60),(-84,-128),(-48,-158),(0,-166),(48,-158),(84,-128),(98,-60),(96,20))),coat,dark,P(-104,0),P(50,0)); a.add(brush(Q((50,-157),(85,-126),(98,-58),(97,14)),7*k,rim,taper=(.3,.6)),brush(Q((-2,-110),(2,-50),(-1,18)),3*k,'#4a4050'),brush(Q((-62,-120),(-56,-60),(-60,10)),4*k,'#4a4050'),brush(Q((60,-116),(66,-60),(62,10)),4*k,dark))
    hr=curve(Q((-40,-236),(-52,-196),(-54,-140),(-46,-92),(-26,-78),(-8,-86),(10,-76),(30,-88),(48,-96),(54,-142),(52,-196),(40,-238),(0,-254))); ob(a,hr,BLOND,BLONDD,P(-60,0),P(16,0),'#ffe9b8',P(64,0),P(28,0))
    for u,w in [(-36,-6),(-24,-4),(-12,-2),(0,0),(12,2),(24,4),(36,5)]: a.add(brush(Q((u,-234),(u*1.18+w*.4,-168),(u*.98+w,-92)),4.4*k,BLONDD if u<12 else '#f3dba4',taper=(.4,0)))
    ob(a,curve(Q((-56,-226),(-68,-250),(-52,-280),(-8,-296),(40,-286),(68,-258),(62,-232),(30,-220),(-20,-218))),'#2b2430','#120e17',P(-70,0),P(36,0),'#6d5568',P(70,-300),P(10,-240)); a.add(brush(Q((6,-292),(10,-304),(18,-310)),7*k,'#2b2430',taper=(1,1)),brush(Q((8,-293),(42,-284),(66,-256)),4.6*k,rim,taper=(.1,.3)))

def mandolin_shop():
    a=Art(800,600,62); bg(a,'#4a2f33','#7a4a3a','#5b3530'); wall=B(-9,-9,818,430)
    for i in range(17): x=-6+i*49; a.add(fill(B(x,-9,46,430),random.choice(['#8a5540','#83503e','#925b43']))); a.add(brush([(x+R(8,38),-5),(x+R(8,38),200),(x+R(8,38),415)],3,'#6f4234',taper=(.6,.6)))
    a.shade(wall,'#fbd58d',(820,60),(260,300),.95); a.shade(wall,'#33202c',(-10,0),(230,0),.95); a.shade(wall,'#33202c',(0,-10),(0,110),.75)
    # the window on Forest Avenue: the light comes from there
    a.add(fill(B(640,34,170,308),'#4b2a26')); a.add(fill(B(654,48,160,280),'#cfe0dc')); a.shade(B(654,48,160,280),'#fff3cf',(0,340),(0,120),1)
    a.add(fill(poly([(654,250),(690,250),(690,196),(712,176),(734,196),(734,250),(754,250),(754,176),(809,176),(809,328),(654,328)]),'#a9b3ab'),fill(poly([(684,198),(712,172),(740,198)]),'#94827c'),*[fill(B(x,y,11,16),'#74848a') for x,y in [(698,206),(716,206),(764,192),(784,192),(764,224),(784,224)]]); a.add(brush([(780,330),(776,250),(784,170),(778,96)],8,'#6d5a50',taper=(1,.4)),*[brush([(780,190-i*18),(780+(-1)**i*18,172-i*18),(780+(-1)**i*34,150-i*16)],3.4,'#6d5a50',taper=(1,0)) for i in range(5)],*[fill(E(R(738,809),R(74,164),R(4,8),R(4,7)),random.choice(['#a9b98a','#c3cda0','#8fa577'])) for _ in range(34)])
    for i,ch in enumerate(['MANDOLINS','&amp; GUITARS']): a.add(f'<g transform="translate(728 {82+i*24}) scale(-1 1)">'); text(a,0,0,ch,15.5,'#7a2c2c','letter-spacing="1.6" font-weight="bold"'); a.add('</g>')
    a.add(fill(B(730,48,6,280),'#4b2a26'),fill(B(640,328,170,14),'#6b3f30'),brush([(642,329),(720,328),(809,329)],5,'#ffe2a6',taper=(1,1)))
    a.shade(poly([(640,48),(640,328),(200,600),(60,420)]),'#fff0c0',(660,180),(170,470),.6)
    # a wall of old instruments, no two alike
    a.add(brush([(-6,40),(300,37),(628,40)],9,'#4b2a26',taper=(1,1)),brush([(-6,37),(300,34),(628,37)],3,'#d99a5c',taper=(1,1)))
    W=[('m',62,170,.86,-3,'#8a3a2a','#3f1a1e','#d9845a'),('g',164,206,.9,2,'#c98a45','#6b3a24','#f6cf86'),('m',262,160,.9,-2,'#d9a050','#7a4526','#fbe0a0'),('m',348,176,.84,3,'#3a2426','#17101a','#8a5a4a'),('g',450,204,.94,-2,'#a5522f','#4d241c','#f0a864'),('m',552,166,.92,2,'#b8733a','#5b2f20','#f6c47c'),('m',612,250,.6,-4,'#d9b06a','#7a4c2a','#fff0c0')]
    for t,x,y,k,r_,c,d,l in W:
        a.add(brush([(x,40),(x+1,y-130*k),(x,y-120*k)],2.6,'#e4cda0',taper=(1,1))); (oldguitar if t=='g' else mando)(a,x,y+(20 if t=='g' else 0),k,r_,c,d,l)
        a.add(fill(poly([(x+16,y+42*k),(x+38,y+40*k),(x+40,y+52*k),(x+18,y+54*k)]),'#f6efe0'),brush([(x+20,y+47*k),(x+28,y+46*k),(x+36,y+46*k)],1.4,'#6b1f2a')) if t=='m' else 0
    # the counter, with an open case and what was inside
    ct=poly([(-9,436),(809,424),(809,609),(-9,609)]); ob(a,ct,'#6d4030','#2f1a20',(0,620),(0,440)); a.add(fill(poly([(-9,422),(809,410),(809,432),(-9,446)]),'#a5673f')); a.shade(poly([(-9,422),(809,410),(809,432),(-9,446)]),'#ffe0a0',(809,0),(240,0),.95); a.add(*[brush([(x,452),(x+2,520),(x,606)],4,'#44262a',taper=(.8,.8)) for x in range(30,809,96)])
    a.add(fill(curve([(420,418),(414,392),(452,376),(540,372),(660,352),(734,350),(742,372),(730,404),(640,412),(520,420)]),'#241a22')); ob(a,curve([(432,412),(430,396),(460,386),(542,382),(660,362),(724,360),(730,374),(720,396),(640,404),(520,412)]),'#8c3436','#4b1a26',(430,420),(700,360))
    a.shade(E(560,414,180,8),'#2a161c',(0,406),(0,420),.8)
    # she holds it up to the window
    beret_her(a,250,604,1.0); mandocello(a,452,300,1.16,24)
    for p,w in [([(334,484),(392,462),(428,404),(430,372)],38),([(170,500),(196,440),(214,430)],1)]:
        if w>2: ob(a,limb(p,[46,42,34,26]),'#33293a','#17131f',(330,500),(440,380),'#6d5568',(440,380),(400,460)); a.add(brush([(352,462),(396,440),(420,392)],5,'#f0bc74'))
    a.add(fill(curve([(418,378),(420,356),(432,344),(450,342),(454,350),(444,356),(456,356),(456,364),(446,368),(454,372),(448,380),(434,386)]),SKIN),brush([(434,356),(446,354),(454,356)],2,SKIND),brush([(434,366),(446,365),(454,366)],2,SKIND))
    a.glow((520,240),150,'#fff0c0',.35); return a

def wave_lace(a,cx,y0,y1,w0,w1,C=('#fffaf0','#e6ebe4')):
    """The wake of a boat, seen from the stern, that is also a strip of lace: fans, eyelets and a scalloped edge"""
    X=lambda y:w0+(w1-w0)*((y-y0)/(y1-y0))**1.08; M=lambda y:cx+26*math.sin((y-y0)/(y1-y0)*math.pi)*((y1-y)/(y1-y0)); s=5; y=y0; rows=[]
    while y<y1: rows.append(y); y+=s; s*=1.3
    rows.append(y1); d=curve([(M(v)-X(v),v) for v in rows]+[(M(v)+X(v),v) for v in rows[::-1]]); a.add(fill(d,'#7fa7af')); a.shade(d,'#fffaf0',(0,y0-10),(0,y1),1,.2); a.shade(d,'#4f7a8c',(0,y1+20),(0,y0+90),.6)
    n=7
    for i,(v0,v1) in enumerate(zip(rows,rows[1:])):
        h=v1-v0; t=max(1.1,h*.085); Z=lambda u,q: (M(v0+h*q)+u*X(v0+h*q),v0+h*q); off=(i%2)/n
        for j in range(n+(i%2)):
            u0=-1+2*j/n-off; u1=u0+2/n; um=(u0+u1)/2; u0,u1=max(u0,-1),min(u1,1); c=random.choice(C)
            a.add(brush([Z(u0,0),Z(u0+(um-u0)*.18,.55),Z(um,.98),Z(u1-(u1-um)*.18,.55),Z(u1,0)],t*1.5,c,taper=(.7,.7)))
            if h>9:
                a.add(brush([Z(u0+(um-u0)*.34,.02),Z(u0+(um-u0)*.46,.45),Z(um,.74),Z(u1-(u1-um)*.46,.45),Z(u1-(u1-um)*.34,.02)],t*.8,c,taper=(.6,.6))); a.add(*[brush([Z(um,.02),Z(um+(z-um)*.5,.24),Z(z,.46)],t*.6,c,taper=(.9,.5)) for z in (um-(u1-u0)*.18,um,um+(u1-u0)*.18)])
            if h>14: a.add(*[fill(E(*Z(um+(u1-u0)*z,.98 if z else .56),h*.05+.6,h*.045+.6,8),C[0]) for z in (-.3,0,.3)])
        a.add(brush([Z(-1,0),Z(0,.03),Z(1,0)],t*1.1,C[0],taper=(.9,.9)))
        for g in (-1,1):
            for q in (.25,.75):
                x,y=Z(g,q); k=h*.27; a.add(fill(E(x+g*k*.5,y,k,k*.86,9),C[0])); a.add(fill(E(x+g*k*.6,y,k*.46,k*.4,8),'#5f8794')) if h>9 else 0
                if h>16: a.add(*[fill(E(x+g*(k*.5+k*1.25*math.cos(z)),y+k*1.1*math.sin(z),k*.2),C[0]) for z in (-.8,0,.8)])

def ferry_wake():
    a=Art(800,600,63); bg(a,'#6f8399','#d9a98a','#f0c79a',430); a.glow((676,236),300,'#ffe0a8',1,190); a.add(fill(E(676,232,27),'#fff3cf'))
    for q in [(-50,250,70,24),(330,640,52,16),(480,860,150,24),(40,360,146,14),(560,760,96,10)]: cloud(a,*q,'#c79a94','#ffe2b4','#86788f')
    # Staten Island left behind: hills, houses, the harbour lights; one window is brighter
    d=curve([(-20,262),(60,250),(150,232),(250,214),(340,206),(430,212),(520,228),(610,244),(700,254),(820,260),(820,292),(-20,292)]); ob(a,d,'#5f5a72','#474a63',(0,300),(0,210),'#c9948a',(820,200),(420,260))
    for i in range(58):
        x=R(20,700); top=262-46*math.exp(-((x-350)/170)**2); y=R(top+6,284); w=R(6,13); a.add(fill(poly([(x,y),(x,y-w*.8),(x+w*.5,y-w*1.3),(x+w,y-w*.8),(x+w,y)]),random.choice(['#8b7486','#74687f','#a07f86'])))
        if i%2: a.add(fill(B(x+w*.32,y-w*.62,w*.34,w*.34),'#ffdf9a'))
    a.add(fill(B(300,274,96,16),'#8b7486'),fill(poly([(296,274),(348,262),(400,274)]),'#6b5a72'),fill(B(342,244,12,22),'#a08a90'),fill(E(348,250,4.4),'#fff0c0'))
    a.glow((452,270),30,'#fff6dc',1); a.add(fill(B(443,262,18,18),'#fffdf2'),fill(curve([(449,265),(455,265),(456,270),(460,279),(444,279),(448,270)]),'#d9c4b4'))
    # the Verrazzano, very pale, to the left
    a.add(*[fill(B(x,196,7,66),'#a5929a') for x in (62,150)],brush([(-20,246),(20,232),(65,198)],2.4,'#a5929a',taper=(1,1)),brush([(66,198),(108,238),(153,198)],2.4,'#a5929a',taper=(1,1)),brush([(154,198),(190,232),(236,246)],2.4,'#a5929a',taper=(1,1)),brush([(-10,248),(100,244),(240,250)],3.4,'#a5929a',taper=(1,1)),*[brush([(x,246),(x,230-abs(x-108)*.2),(x,238-abs(x-108)*.72)],1.1,'#a5929a',taper=(1,1)) for x in range(74,146,9)])
    w=poly([(-9,286),(809,286),(809,609),(-9,609)]); ob(a,w,'#5f8794','#2a4660',(0,600),(0,320)); a.shade(w,'#f6c998',(0,282),(0,372),.9); a.shade(poly([(610,288),(740,288),(809,470),(560,470)]),'#ffe6b4',(0,288),(0,470),.8,.05)
    ripples(a,70,-10,810,296,520,['#9dbdc0','#f3c796','#3d6276','#25445a'],.8)
    wave_lace(a,452,284,540,4,176)
    # the stern: the folding gate, the chain, the orange deck
    dk=poly([(-9,520),(809,520),(809,609),(-9,609)]); ob(a,dk,'#a5502f','#5b2a28',(0,620),(0,520),'#f0a55c',(820,540),(420,560)); a.add(brush([(-9,522),(400,518),(809,522)],11,'#f0a55c',taper=(1,1)),*[brush([(x,532),(x+(x-400)*.1,570),(x+(x-400)*.24,609)],3,'#6b3028',taper=(.6,1)) for x in range(-60,880,76)])
    # the gate, folded back against its posts, and the chain across
    for x0,sx in ((238,7),(688,24)):
        for i in range(5): x=x0+i*sx; a.add(brush([(x,400),(x+sx,462),(x+sx*2,524)],5.4,'#2b2f3f',taper=(1,1)),brush([(x+sx*2,400),(x+sx,462),(x,524)],5.4,'#2b2f3f',taper=(1,1)),brush([(x+2,399),(x+sx+2,461),(x+sx*2+1,521)],1.6,'#f0b07a',taper=(1,1)))
    ob(a,poly([(674,384),(692,384),(694,540),(672,540)]),'#dd7f33','#7a3626',(670,0),(692,0),'#ffc27c',(698,0),(686,0)); a.add(fill(E(683,382,13,7),'#33506d'))
    for v,sg in ((408,30),(456,24)): a.add(*[fill(E(288+q*12.6,v+sg*math.sin(q/31*math.pi),6.6,3.6 if q%2 else 2.4,8),'#2b2f3f' if q%2 else '#d99a62') for q in range(32)])
    ob(a,poly([(212,378),(236,378),(238,540),(210,540)]),'#dd7f33','#7a3626',(208,0),(236,0),'#ffc27c',(244,0),(228,0)); a.add(fill(E(224,376,16,8),'#33506d'))
    for q in [(560,120,.95),(610,166,.62),(250,96,.6),(508,74,.5)]: gull(a,*q)
    # her at the rail, and the case beside her
    a.shade(E(130,590,150,14),'#33161c',(0,578),(0,604),.9)
    cs=curve([(262,352),(282,346),(300,354),(304,440),(334,474),(340,524),(322,566),(282,576),(242,566),(224,524),(230,474),(258,440)]); ob(a,cs,'#4b3436','#1d1418',(224,0),(320,0),'#c98a5c',(346,0),(312,0)); a.add(brush([(284,372),(284,440),(284,560)],2.4,'#7a5648'),*[fill(B(x,y,11,8),'#e3b56a') for x,y in [(302,420),(326,500),(318,546)]],brush([(334,466),(350,486),(338,506)],6,'#1d1418',taper=(1,1)))
    beret_her(a,120,606,1.02,rim='#ffc88a'); a.add(brush([(206,520),(224,470),(246,424)],1,'#33293a'))
    return a

def street_girl(a,x,y,k):
    """The next one: a coat, a bicycle left anyhow, her nose almost on the glass. From behind"""
    P=lambda u,v:(x+u*k,y+v*k); Q=lambda *p:[P(*q) for q in p]
    a.shade(E(x-6*k,y+2*k,70*k,8*k),'#17131f',(0,y-7*k),(0,y+10*k),1,.4)
    for s in (-1,1): a.add(brush(Q((s*13,-70),(s*13,-36),(s*(12),-6)),15*k,'#e0ac86' if s>0 else '#b57d62',taper=(1,.8)),brush(Q((s*12,-30),(s*12,-18),(s*12,-8)),13*k,'#f3ead8',taper=(1,1)),fill(curve(Q((s*12-11,-6),(s*12-7,-14),(s*12+8,-14),(s*12+12,-5),(s*12+9,2),(s*12-9,2))),'#3a2426'))
    ob(a,curve(Q((-34,-196),(-14,-208),(14,-208),(34,-196),(42,-150),(52,-92),(56,-66),(0,-58),(-56,-66),(-52,-92),(-42,-150))),'#c0432f','#5f1f2a',P(-60,0),P(26,0),'#f39a5c',P(62,0),P(34,0))
    a.add(brush(Q((0,-200),(1,-130),(0,-62)),3*k,'#7d2a2a',taper=(.6,.8)),brush(Q((-22,-140),(-26,-100),(-30,-64)),3.4*k,'#7d2a2a'),brush(Q((24,-140),(28,-100),(32,-64)),3.4*k,'#7d2a2a'),brush(Q((-38,-140),(0,-134),(38,-140)),5*k,'#8c2f2c',taper=(.8,.8)))
    # one hand on the glass, the other behind her back with a satchel
    ob(a,limb(Q((28,-192),(56,-206),(66,-244)),[24*k,21*k,16*k]),'#c0432f','#7d2a2a',P(20,-180),P(70,-230)); a.add(fill(curve(Q((58,-244),(56,-262),(62,-272),(66,-262),(70,-274),(74,-260),(80,-266),(77,-250),(72,-242))),'#e0ac86'))
    a.add(brush(Q((-30,-190),(-50,-150),(-46,-108)),21*k,'#8c2f2c',taper=(1,.7)),fill(E(*P(-46,-104),7*k),'#c98f6e')); ob(a,poly(Q((-78,-94),(-20,-90),(-22,-46),(-76,-50))),'#7a5334','#3d2520',P(-80,0),P(-24,0)); a.add(brush(Q((-78,-80),(-50,-68),(-20,-76)),3*k,'#d9a55c',taper=(1,1)),brush(Q((-60,-94),(-46,-108),(-36,-92)),4*k,'#3d2520',taper=(1,1)))
    ob(a,curve(Q((-20,-252),(-26,-222),(-24,-186),(-12,-164),(0,-152),(12,-166),(23,-188),(26,-222),(20,-252),(0,-262))),'#5b3826','#2a1a1c',P(-28,0),P(14,0),'#c98a4c',P(32,0),P(14,0)); a.add(*[brush(Q((u,-250),(u*1.2,-210),(u*.4,-162)),2.8*k,'#2f1c1c') for u in (-14,-7,0,7,14)],brush(Q((-16,-196),(0,-190),(16,-196)),7*k,'#f3ead8',taper=(.6,.6)))

def next_girl():
    a=Art(800,600,64); bg(a,'#2c3350','#5a5270','#8a6474',470)
    # the street at dusk, going off to the left, with the harbour at the end of it
    a.glow((86,330),200,'#f2a878',.9,120); a.add(fill(poly([(-9,352),(150,352),(150,372),(-9,372)]),'#7f95a8')); a.add(*[brush([(R(0,130),R(354,370)),(R(60,140),R(354,370)),(R(80,150),362)],2,'#f6cf9c') for _ in range(5)]); a.add('<g opacity=".95">'); ferry(a,64,360,.12); a.add('</g>')
    for x0,x1,t0,t1,c,d in [(-9,40,206,250,'#4a3f58','#2f2a42'),(118,212,196,96,'#584860','#33304a')]:
        f=poly([(x0,t0),(x1,t1),(x1,470),(x0,400)]); ob(a,f,c,d,(x0,0),(x1,0))
        for r_ in range(4):
            for q in range(3): u=x0+8+(x1-x0-8)*q/3; a.add(fill(B(u,max(t0,t1)+24+r_*46,9,17),random.choice(['#f3bd68','#2b2740','#2b2740','#f6d79a'])))
    a.add(brush([(170,470),(168,330),(170,214)],6,'#1f1b2c',taper=(1,.8)),brush([(170,216),(160,204),(140,208)],5,'#1f1b2c',taper=(1,.7)),fill(E(138,212,9,6),'#ffe9b0')); a.glow((138,218),58,'#ffd98a',.85)
    # the shop
    ob(a,B(212,-9,600,500),'#6d4a52','#33283c',(200,0),(420,0))
    for y in range(4,60,15): a.add(*[brush([(x+(y%2)*17,y),(x+16+(y%2)*17,y),(x+31+(y%2)*17,y)],9,random.choice(['#74505a','#64444e','#7d5860']),taper=(.9,.9)) for x in range(214,809,35)])
    ob(a,B(224,58,580,426),'#2f5a50','#17302f',(220,0),(470,0)); aw=poly([(232,60),(809,60),(809,122),(216,122)]); a.add(fill(aw,'#8c3436'))
    for i in range(10): x=232+i*60; a.add(fill(poly([(x,60),(x+30,60),(x+28,122),(x-6,122)]),'#efe0c8')); a.add(fill(curve([(x-6,120),(x+28,120),(x+24,136),(x+10,141),(x-3,136)]),'#efe0c8'),fill(curve([(x+28,120),(x+58,120),(x+55,136),(x+42,141),(x+31,136)]),'#8c3436'))
    a.shade(aw,'#241a2c',(200,0),(520,0),.8)
    g=B(262,146,552,292); a.add(fill(g,'#e6b06a')); a.shade(g,'#fff0c8',(540,150),(540,420),1,.1); a.shade(g,'#8a4a44',(258,0),(400,0),.95); a.shade(g,'#8a4a44',(812,0),(716,0),.8)
    for x in list(range(268,390,20))+list(range(700,809,20)): a.shade(curve([(x,146),(x+7,240),(x+2,330),(x+6,430),(x+16,430),(x+13,300),(x+17,146)]),'#8a4a4a',(0,140),(0,440),.75,.35)
    a.add(fill(B(262,424,552,16),'#a5673f')); a.glow((544,426),190,'#fff3cf',.95,16)
    # the dress
    W,S='#fdf8ec','#cdb6a4'; c=560; D=lambda *p:[(c+u*1.12,150+v*1.12) for u,v in p]
    a.add(fill(E(c,164,9,8),'#a87a52'),brush([(c,170),(c,178),(c,188)],9,'#a87a52',taper=(1,1)))
    ob(a,curve(D((-22,104),(-48,150),(-80,206),(-112,240),(-40,250),(40,250),(118,240),(82,206),(48,150),(22,104))),W,S,(c-130,0),(c+10,0),'#ffffff',(c+80,0),(c+10,0))
    for p in [((-10,108),(-34,170),(-66,244)),((-3,108),(-8,180),(-18,246)),((6,108),(16,180),(28,246)),((14,108),(42,170),(80,242))]: a.add(brush(D(*p),5,S,taper=(0,1)))
    ob(a,curve(D((-26,32),(-13,40),(0,48),(13,40),(26,32),(33,44),(27,74),(22,104),(0,110),(-22,104),(-27,74),(-33,44))),W,S,(c-40,0),(c+12,0))
    for s in (-1,1): a.add(brush(D((s*29,42),(s*46,78),(s*50,122)),20,W if s>0 else '#e9dccb',taper=(1,.55)))
    for v,w_ in ((236,106),(214,86),(192,68)): a.add(*[fill(E(*D((-w_+j*7.6,v+5*math.cos(j)))[0],4.6),'#fffdf6') for j in range(int(w_*2/7.6)+1)],*[fill(E(*D((-w_+j*7.6,v+5*math.cos(j)))[0],1.6),'#bfa594') for j in range(int(w_*2/7.6)+1)])
    a.add(brush(D((-22,104),(0,111),(22,104)),6,'#e3b9a0',taper=(1,1)))
    # in the glass, the girl has it on
    r0=432; G=lambda *p:[(r0+u,424+v) for u,v in p]; a.add('<g opacity=".62">'); a.add(fill(curve(G((-14,-150),(-24,-110),(-44,-50),(-58,-2),(58,-2),(44,-50),(24,-110),(14,-150))),'#fffaf0'),fill(curve(G((-18,-196),(-8,-190),(8,-190),(18,-196),(22,-176),(15,-148),(-15,-148),(-22,-176))),'#fffaf0'),fill(curve(G((-16,-232),(-19,-214),(-10,-198),(10,-198),(19,-214),(16,-232),(0,-240))),'#d79f74'),fill(curve(G((-20,-236),(-24,-206),(-18,-190),(-14,-216),(0,-230),(14,-216),(18,-190),(24,-206),(20,-236),(0,-248))),'#5b3826'),fill(curve(G((-18,-246),(0,-254),(18,-246),(38,-190),(58,-100),(40,-104),(24,-190),(0,-240),(-24,-190),(-40,-104),(-58,-100),(-38,-190))),'#ffffff','opacity=".7"')); a.add('</g>')
    for p in [[(276,300),(330,220),(372,152)],[(292,330),(360,230),(406,152)],[(720,430),(764,330),(800,250)]]: a.add(brush(p,8,'#fffdf4','opacity=".32"'))
    a.add(fill(B(253,138,561,9),'#7fa08c'),fill(B(253,146,9,300),'#7fa08c'),fill(B(253,438,561,10),'#7fa08c')); ob(a,B(253,448,561,38),'#2f5a50','#17302f',(240,0),(600,0)); a.add(*[brush([(x,452),(x+60,451),(x+118,452)],3,'#5b8a78',taper=(1,1)) for x in range(266,809,136)])
    # the pavement and the light on it
    pv=poly([(-9,470),(809,484),(809,609),(-9,609)]); ob(a,pv,'#5a5064','#231d30',(0,609),(0,470)); a.shade(poly([(268,482),(809,486),(809,609),(150,609)]),'#f6c27a',(540,476),(540,612),1,.12); a.add(*[brush([(x,484),(x-(420-x)*.12,540),(x-(420-x)*.3,609)],3,'#3a3246','opacity=".8"',taper=(.4,1)) for x in range(30,809,110)],brush([(-9,540),(400,538),(809,544)],3,'#3a3246','opacity=".8"',taper=(1,1)))
    # her bicycle, let go in a hurry
    wh=lambda x,y,r_: a.add(f'<path d="{E(x,y,r_)}" fill="none" stroke="#1d1826" stroke-width="6"/><path d="{E(x,y,r_-1.6)}" fill="none" stroke="#c9b9a4" stroke-width="1.6"/>',*[brush([(x,y),(x+r_*.5*math.cos(t),y+r_*.5*math.sin(t)),(x+(r_-2)*math.cos(t),y+(r_-2)*math.sin(t))],1.4,'#b9aa9c',taper=(1,1)) for t in [i*math.pi/6 for i in range(12)]])
    a.shade(E(690,566,130,10),'#17131f',(0,556),(0,578),1,.3); wh(634,524,40); wh(748,524,40)
    fr='#e0b14c'; a.add(*[brush(p,7,fr,taper=(1,1)) for p in ([(634,524),(650,488),(664,462)],[(664,462),(700,464),(728,466)],[(728,466),(710,498),(692,530)],[(664,462),(678,496),(692,530)],[(634,524),(664,527),(692,530)])],brush([(748,524),(736,490),(724,452)],7,'#c9b9a4',taper=(1,1)),brush([(724,452),(736,440),(754,444),(758,454)],6,'#c9b9a4',taper=(1,.8)),fill(curve([(644,456),(666,448),(686,454),(674,462),(654,464)]),'#33202a'),fill(E(692,530,9),'#c9b9a4'))
    bk=poly([(744,446),(790,446),(784,480),(750,480)]); ob(a,bk,'#a87a45','#5b3a28',(740,0),(780,0)); a.add(*[brush([(746,452+i*8),(766,453+i*8),(788,452+i*8)],2,'#5b3a28',taper=(1,1)) for i in range(4)],fill(curve([(752,446),(758,428),(774,424),(784,434),(786,446)]),'#f3ead8'))
    street_girl(a,436,580,1.14); return a

def letter_desk():
    a=Art(800,600,65); bg(a,'#1b2036','#2b2f4c','#33293f')
    # the window of the hotel: the park at night, and the ice, lit, far below
    w=B(52,-9,420,330); a.add(fill(w,'#1f2744')); a.shade(w,'#4d5578',(0,330),(0,60),.95); [a.add(f'<circle cx="{R(60,466):.0f}" cy="{R(0,70):.0f}" r="{R(.7,1.6):.1f}" fill="#efe6d2" opacity="{R(.3,.8):.2f}"/>') for _ in range(24)]
    for x,ww,h,c in [(58,34,128,'#33395a'),(94,26,170,'#2b3152'),(122,40,110,'#3a4062'),(166,24,150,'#2f3557'),(194,46,92,'#3a4062'),(244,30,140,'#2b3152'),(276,40,100,'#33395a'),(320,26,158,'#2f3557'),(348,44,112,'#3a4062'),(396,30,146,'#2b3152'),(428,44,98,'#33395a')]:
        a.add(fill(B(x,196-h,ww,h+10),c)); a.add(*[fill(B(x+4+q*8,196-h+8+r_*11,4,5),'#f6d08a') for q in range(int((ww-4)/8)) for r_ in range(int(h/11)) if random.random()<.32])
    a.add(fill(curve([(40,204)]+[(52+i*22,196-R(2,14)) for i in range(20)]+[(490,206),(490,330),(40,330)]),'#1d2a38')); a.shade(B(52,196,420,130),'#36505a',(300,200),(300,330),.8)
    a.glow((268,262),170,'#cfe4ea',.85,58); rk=curve([(178,262),(200,242),(268,234),(340,242),(362,262),(338,284),(266,292),(196,284)]); ob(a,rk,'#e9f0ee','#9fb9c9',(180,290),(300,240)); a.add(f'<path d="{rk}" fill="none" stroke="#51697a" stroke-width="3"/>',*[brush([(R(200,300),R(248,278)),(R(230,320),R(246,282)),(R(240,340),R(248,278))],1.3,'#a9c0cc') for _ in range(9)])
    n=0
    while n<29:
        x,y=R(192,348),R(243,284)
        if ((x-268)/84)**2+((y-263)/24)**2<1: a.add(fill(curve([(x-1.8,y),(x-1.4,y-5),(x,y-8),(x+1.6,y-5),(x+2,y)]),random.choice(['#33293a','#6b1f2a','#3f5064','#7a5334']))); n+=1
    a.add(*[(fill(E(x,y,2.6),'#fff3cf')) for x,y in [(172,232),(226,218),(312,218),(366,232)]],*[brush([(x,y),(x,y+14),(x,y+28)],1.6,'#51697a',taper=(1,1)) for x,y in [(172,232),(226,218),(312,218),(366,232)]])
    for _ in range(26): x=R(56,470); y=R(296,326) if 150<x<390 else R(214,326); a.add(fill(curve([(x-11,y),(x-7,y-11),(x+1,y-15),(x+9,y-9),(x+12,y)]),random.choice(['#16222f','#1d2e38','#243a42'])))
    a.add(fill(B(255,-9,8,332),'#5b4038'),fill(B(44,318,436,14),'#7a5546'),fill(B(44,-9,10,336),'#7a5546'),fill(B(470,-9,10,336),'#7a5546'),brush([(46,320),(260,318),(478,320)],4,'#f3bd78',taper=(.4,1)))
    ob(a,B(-9,332,580,90),'#5d3d42','#33233a',(0,430),(560,330),'#a86f58',(570,330),(330,400)); a.add(brush([(-9,350),(260,349),(570,350)],4,'#7d5450',taper=(1,1)))
    for s,x in ((1,-9),(-1,560)):
        d=curve([(x,-20),(x+s*86,-20),(x+s*78,140),(x+s*92,330),(x+s*70,420),(x,420)]); ob(a,d,'#7a3440','#381a2a',(x,0),(x+s*90,0)) if s>0 else ob(a,d,'#8c3e46','#4b1f30',(560,0),(470,0),'#f0a06c',(570,300),(500,120)); a.add(*[brush([(x+s*q,-10),(x+s*(q-5),160),(x+s*(q+4),410)],6,'#4b1f30',taper=(.8,.8)) for q in (22,44,66)])
    # wall, lamp
    wl=B(560,-9,250,430); ob(a,wl,'#8a5a4c','#4a2f3c',(560,0),(660,0)); a.add(*[brush([(x,-9),(x+1,200),(x,420)],7,'#7a4d44',taper=(1,1)) for x in range(576,809,34)]); a.glow((682,214),330,'#ffd98e',.95,270)
    # the desk
    ds=poly([(-9,410),(809,398),(809,609),(-9,609)]); ob(a,ds,'#8a5236','#3f2228',(-10,609),(620,420),'#f0b06a',(809,400),(330,560)); a.add(brush([(-9,411),(400,404),(809,399)],7,'#e8a869',taper=(.4,1)),*[brush([(R(-20,300),y),(R(300,520),y+R(-3,3)),(R(560,809),y+R(-4,2))],2.6,'#6b3a2a') for y in range(432,606,17)])
    a.shade(E(682,420,96,13),'#33191e',(0,408),(0,434),.8); ob(a,curve([(650,412),(644,376),(656,344),(674,332),(692,332),(710,344),(722,376),(716,412),(683,420)]),'#4d7a78','#1f3c48',(724,0),(660,0),'#b9dccb',(640,0),(662,0)); a.add(fill(B(678,300,10,36),'#c9a05e'))
    sh=poly([(628,206),(738,206),(774,306),(592,306)]); a.add(fill(sh,'#fbe2a6')); a.shade(sh,'#d98f4c',(0,310),(0,214),.8); a.add(brush([(592,304),(683,310),(774,304)],7,'#e0a05c',taper=(1,1)),brush([(628,207),(683,204),(738,207)],5,'#e0a05c',taper=(1,1)),*[brush([(683+u*.6,208),(683+u*.8,256),(683+u,304)],2,'#f0bd74',taper=(1,1)) for u in (-66,-40,-14,14,40,66)])
    a.shade(poly([(592,310),(774,310),(809,600),(170,600)]),'#fff0c0',(684,310),(500,610),.75,0)
    # the letter, and the pages already written
    def page(q,c='#fbf4e2'): d=poly(q); a.add(f'<path d="{d}" fill="#33191e" opacity=".45" transform="translate(5 8)"/>'); a.add(fill(d,c)); a.shade(d,'#d9bd97',q[3],q[1],.7)
    page([(352,436),(556,424),(620,552),(384,574)],'#f0e4c9'); page([(300,446),(512,428),(566,566),(322,592)])
    def L(u,v): x0=300+212*u; y0=446-18*u; x1=322+244*u; y1=592-26*u; return (x0+(x1-x0)*v,y0+(y1-y0)*v)
    def written(v,u0,u1,w=2.3): n=int((u1-u0)*30); a.add(brush([(lambda p:(p[0],p[1]+(3.1 if i%2 else -3.1)*R(.35,1.15)))(L(u0+(u1-u0)*i/n,v)) for i in range(n+1)],w,'#33395a',taper=(.8,.8)))
    for i in range(7):
        v=.2+i*.092; u=.09
        while u<(.9 if i<6 else .5): e=min(u+R(.09,.24),.92); written(v,u,e); u=e+.035
    ob(a,limb([(588,424),(520,494),(486,527)],[11,10,7]),'#24304a','#121829',(600,430),(480,520),'#8fa7c4',(570,430),(540,500)); a.add(fill(poly([(490,520),(483,535),(476,541),(480,523)]),'#d9b25c'),brush([(575,428),(560,442),(550,452)],3,'#e9c46c',taper=(1,1)))
    # what she had in her pockets that day: matches, a quarter for the boat, a card from the shop
    a.shade(E(176,524,84,12),'#33191e',(0,512),(0,540),.7); ob(a,poly([(118,488),(196,474),(218,522),(136,540)]),'#e9dcc0','#a98c70',(120,540),(210,480)); text(a,166,502,'MANDOLINS',12.5,'#7a2c2c','font-weight="bold" transform="rotate(-10 166 502)"'); a.add(fill(curve([(158,526),(152,516),(158,508),(166,506),(176,507),(182,515),(176,523),(166,527)]),'#b0622f'),brush([(180,508),(192,503),(205,499)],4,'#33201c',taper=(1,1)))
    for x,y in [(254,498),(236,520)]: a.shade(E(x+3,y+5,17,8),'#33191e',(0,y),(0,y+12),.8); ob(a,E(x,y,17,10),'#cfccc6','#77757f',(x-16,y+8),(x+10,y-6),'#ffffff',(x+18,y-8),(x+2,y+2)); a.add(brush([(x-4,y+4),(x-3,y-3),(x+3,y-6)],4,'#8d8a92'))
    ob(a,poly([(60,548),(128,560),(120,592),(50,580)]),'#7a2c4a','#3f1730',(50,590),(120,550)); a.add(fill(E(89,569,9,8),'#f0c46a'),brush([(62,549),(94,555),(127,561)],3,'#e8a0b0',taper=(1,1)))
    # the case, leaning on the chair by the window
    cs=curve([(14,214),(32,206),(48,214),(52,308),(84,344),(94,398),(88,428),(-20,436),(-20,330),(10,306)]); ob(a,cs,'#4b3436','#1d1418',(-10,0),(70,0),'#c98a5c',(104,0),(74,0)); a.add(brush([(34,228),(36,320),(38,428)],2.4,'#7a5648'),*[fill(B(x,y,11,8),'#e3b56a') for x,y in [(50,290),(84,364)]])
    # smoke from an ashtray
    ob(a,E(738,470,38,13),'#7fa0a4','#36505a',(700,480),(770,462),'#dff0ea',(776,460),(740,470)); a.add(fill(E(738,467,26,7),'#36444e'),brush([(752,464),(768,457),(782,452)],5,'#f6efe0',taper=(1,1)),fill(E(752,464,3.4),'#f08a4a')); a.add(brush([(752,460),(744,420),(760,384),(746,340),(756,300)],7,'#fff6e0','opacity=".35"',taper=(.4,0)))
    return a

ALL=[letter_desk,mandolin_shop,ferry_belly,ferry_wake,next_girl]
if __name__=='__main__':
    o=sys.argv[1]; save([f for f in ALL if len(sys.argv)<3 or f.__name__.replace('_','-') in sys.argv[2:]],o)
