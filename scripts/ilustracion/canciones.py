"""One scene per song, for the cards on the map. Usage: python canciones.py public/illustrations [amelia] (needs Chrome and Pillow)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from estilo import *
R = random.uniform
FULL = poly([(-9,-9),(809,-9),(809,470),(-9,470)])

def cloud(a, x0, x1, y, h, base, light, dark, n=9):
    d = curve([(x0+(x1-x0)*i/n, y-h*math.sin(math.pi*i/n)*R(.4,1.2)) for i in range(n+1)] + [(x1-(x1-x0)*i/n, y+h*.3*math.sin(math.pi*i/n)) for i in range(1,n)])
    a.add(fill(d,base)); a.shade(d,light,(x1,y+h*.4),(x0,y-h*.6),.9); a.shade(d,dark,(0,y-h),(0,y+h*.3),.5)

def bush(a, x, y, s, C):
    for _ in range(int(9+s*.5)):
        t=R(-1.25,1.25); L=s*R(.6,1.1); a.add(brush([(x+t*s*.25,y),(x+math.sin(t)*L*.6,y-math.cos(t)*L*.6),(x+math.sin(t)*L*1.1,y-math.cos(t)*L)],s*.13,random.choice(C),taper=(1,0)))

def amelia():
    """Six white trails over the desert road, and the shadow of a plane that isn't there"""
    a=Art(800,460,12); H=292; V=(436,H-2)
    a.add(fill(FULL,'#a9bcc0')); a.shade(FULL,'#5f8496',(0,-30),(0,215)); a.shade(FULL,'#f3d3a2',(0,H+6),(0,120)); a.glow((716,H-16),270,'#fdeac0',1,150)
    a.add(fill(curve([(706+25*math.cos(i*.63),258+24*math.sin(i*.63)) for i in range(10)]),'#fff6dc'))
    for q in [(-30,170,262,9),(210,420,250,7),(500,660,226,8),(610,830,204,9)]: cloud(a,*q,'#e6c9a4','#fbe6bf','#b99f92')
    # the trails: six strings, drawn by six jets
    for i in range(6):
        x0,y0=-14,96+i*31; x1,y1=742-i*37,17+i*15.5
        P=[(x0+(x1-x0)*t, y0+(y1-y0)*t+math.sin(t*5+i)*.8) for t in [k/12 for k in range(13)]]
        L=[];Q=[]
        for k,(x,y) in enumerate(P):
            t=k/12; h=(7.4-i*.55)*(1-t)**.8+1.1; L.append((x,y-h*R(.75,1.15))); Q.append((x,y+h*R(.75,1.15)))
        d=curve(L+Q[::-1]); a.add(fill(d,'#fbf5e6')); a.shade(d,'#a9b7bb',(0,y0+9),(0,y0-16),.55)
        k=1-i*.05; J=lambda u,v:(x1+10+(u*.985+v*.12)*k,y1-1+(-u*.12+v*.985)*k)
        a.add(fill(poly([J(-6,-1.8),J(-1,-2.4),J(-7,-9),J(-3.5,-9),J(5,-2.3),J(15,0),J(5,2.3),J(-3.5,9),J(-7,9),J(-1,2.4),J(-6,1.8)]),'#43505c'), brush([J(-5,-1),J(4,-1.2),J(13,-.4)],1.6,'#fff3d4'))
    # far range, then the mesas
    a.add(fill(poly([(-9,300),(-9,271),(40,266),(86,272),(150,262),(214,272),(300,268),(352,277),(420,272),(500,279),(590,272),(660,280),(809,274),(809,300)]),'#c3a7a0'))
    def mesa(pts,c,l,s,xl,xr):
        d=poly(pts); a.add(fill(d,c)); a.shade(d,l,(xr,0),(xl+(xr-xl)*.35,0),.95); a.shade(d,s,(xl,0),(xl+(xr-xl)*.6,0),.8)
    mesa([(96,298),(118,276),(130,272),(134,236),(150,232),(212,231),(262,234),(268,262),(286,274),(322,298)],'#b06e50','#eaa870','#754a4c',96,322)
    mesa([(-9,300),(-9,206),(22,203),(66,205),(72,240),(88,250),(104,272),(140,300)],'#9c5840','#d98d5c','#5f3a42',-9,140)
    mesa([(520,298),(538,282),(544,262),(552,260),(554,244),(562,242),(566,261),(580,264),(588,283),(604,298)],'#b98068','#eeb583','#8a6060',520,604)
    for x,y0,y1 in [(146,236,266),(164,234,268),(183,235,262),(204,234,270),(226,236,264),(247,237,266),(6,208,252),(24,206,248),(44,208,256),(60,209,246)]: a.add(brush([(x,y0),(x+R(-2,2),(y0+y1)/2),(x+R(-3,3),y1)],R(1.6,3),'#6d4142','opacity=".7"'))
    for y,x0,x1 in [(244,136,264),(256,135,266),(222,-9,70),(238,-9,72)]: a.add(brush([(x0,y),((x0+x1)/2,y+R(-1,2)),(x1,y)],1.8,'#e3a577','opacity=".7"'))
    # desert floor
    g=poly([(-9,H+3),(300,H),(809,H+2),(809,470),(-9,470)]); a.add(fill(g,'#cd9360')); a.shade(g,'#f0c78c',(0,H),(0,H+64)); a.shade(g,'#8a5342',(0,478),(0,352),.95)
    for _ in range(46):
        y=H+8+165*random.random()**1.4; k=(y-H)/170; x=R(-60,780); L=R(40,170)*(.35+k); a.add(brush([(x,y),(x+L*.4,y-R(0,4)*k),(x+L,y+R(-2,2))],R(1.5,5)*(.4+k),random.choice(['#e8b67e','#b87a50','#a56a4a']),'opacity=".7"'))
    # road
    road=[(V[0]-2.4,V[1]+3),(V[0]+2.4,V[1]+3),(690,470),(300,470)]; d=poly(road); 
    sh=poly([(V[0]-4,V[1]+3),(V[0]+4,V[1]+3),(726,470),(262,470)]); a.add(fill(sh,'#e2b27c'),fill(d,'#6f6266')); a.shade(d,'#42363f',(0,472),(0,330),.95); a.shade(d,'#c9ab91',(0,H),(0,H+40),.8)
    at=lambda u,y:(V[0]+(u-(V[0]-300)/390)*390*(y-V[1])/(470-V[1]),y)
    for e in (.045,.955): a.add(fill(poly([at(e-.008,H+6),at(e+.008,H+6),at(e+.012,470),at(e-.012,470)]),'#f0e3c8'))
    y=H+8
    while y<470:
        n=y+(y-H)*.34; a.add(fill(poly([at(.492,y),at(.508,y),at(.51,n),at(.49,n)]),'#f3e6c6')); y=n+(n-H)*.42
    # telephone poles walking to the horizon
    prev=None
    for k in (1,.56,.33,.2,.125,.08):
        x=V[0]-(V[0]-74)*k; b=V[1]+3+118*k; t=b-250*k
        col='#4e3438' if k>.5 else '#6b4a48' if k>.2 else '#927069'
        a.add(brush([(x-1*k,b),(x,(b+t)/2),(x+1.5*k,t)],9*k+.8,col,taper=(.9,.8)), brush([(x-32*k,t+21*k),(x,t+18*k),(x+34*k,t+20*k)],6*k+.6,col,taper=(.8,.8)))
        if k>.3: a.add(brush([(x+3*k,b),(x+4*k,(b+t)/2),(x+4*k,t+4)],2*k,'#e9ac72',taper=(.8,.8)))
        c=[(x-29*k,t+17*k),(x+31*k,t+16*k)]
        for o,(px,py) in enumerate(prev or [(-120,t-42),(-70,t-52)]): a.add(brush([(px,py),((px+c[o][0])/2,(py+c[o][1])/2+15*k+2),c[o]],1.5*k+.5,'#5a4348','opacity=".8"',taper=(.8,.8)))
        prev=c
    # the shadow of her Electra on the sand: two engines, two tails, and no plane above it
    def S(u,v): X=u*.94+v*.34; Y=(-u*.40+v*.92)*.40; return (222+X*.96,398+Y*.96)
    wing=[(8,-6),(16,-30),(9,-104),(2,-112),(-8,-104),(-22,-30),(-24,0),(-22,30),(-8,104),(2,112),(9,104),(16,30),(8,6)]
    parts=[curve([S(*p) for p in wing]), curve([S(*p) for p in [(66,0),(56,-9),(20,-12),(-40,-8),(-84,-4),(-84,4),(-40,8),(20,12),(56,9)]]),
      curve([S(*p) for p in [(38,-38),(34,-46),(-6,-46),(-14,-38),(-6,-30),(34,-30)]]), curve([S(*p) for p in [(38,38),(34,46),(-6,46),(-14,38),(-6,30),(34,30)]]),
      curve([S(*p) for p in [(-70,-40),(-78,-44),(-90,-40),(-90,40),(-78,44),(-70,40)]]), curve([S(*p) for p in [(-62,-44),(-96,-46),(-100,-40),(-62,-38)]]), curve([S(*p) for p in [(-62,44),(-96,46),(-100,40),(-62,38)]])]
    for p in parts: a.add(fill(p,'#5d3a44'))
    # her car: a pale Mercedes, seen from behind
    cx,cy=538,414; P=lambda *q:[(cx+x*.92,cy+y*.92) for x,y in q]
    a.shade(curve(P((-60,-2),(-150,6),(-168,14),(-60,20),(40,14),(56,4))),'#2f2530',(cx+40,0),(cx-190,0),1,.35)
    for x in (-43,31): a.add(fill(curve(P((x,-10),(x+13,-10),(x+13,8),(x+7,11),(x,9))),'#2a2129'))
    body=curve(P((-52,-8),(-55,-24),(-52,-36),(-40,-41),(0,-43),(40,-41),(52,-36),(55,-24),(52,-8),(44,-2),(0,0),(-44,-2)))
    roof=curve(P((-40,-39),(-31,-64),(-24,-71),(0,-74),(24,-71),(31,-64),(40,-39)))
    a.add(fill(roof,'#e9dfc9')); a.shade(roof,'#9c8a88',(cx-42,0),(cx+22,0),.9)
    gl=curve(P((-32,-43),(-25,-62),(0,-66),(25,-62),(32,-43),(0,-41))); a.add(fill(gl,'#4b4854')); a.shade(gl,'#f0c792',(cx+34,cy-60),(cx-10,cy-44),.9)
    a.add(fill(curve(P((-25,-42),(-24,-49),(-15,-52),(-6,-49),(-5,-42))),'#2f2832')); hd=curve(P((-22,-44),(-22,-55),(-18,-61),(-13,-61),(-8,-55),(-8,-44),(-15,-46))); a.add(fill(hd,'#d9b06a')); a.shade(hd,'#8a6741',P((-22,0))[0],P((-9,0))[0],.9)
    a.add(fill(body,'#efe6d2')); a.shade(body,'#8d7c80',(cx-54,0),(cx+20,0),.95); a.shade(body,'#6b5a62',(0,cy+4),(0,cy-18),.75)
    a.add(brush(P((-46,-37),(0,-40),(48,-36)),2.4,'#fffaf0'), brush(P((-54,-12),(0,-9),(54,-12)),5.5,'#b9b2ad',taper=(.8,.8)), brush(P((-20,-13),(20,-13),(52,-15)),1.8,'#fffaf0'))
    for s in (-1,1): a.add(fill(curve(P((s*38,-29),(s*50,-28),(s*51,-19),(s*38,-19))),'#a93c2c')); a.add(brush(P((s*39,-26),(s*49,-26)),2,'#e58a5c',taper=(.6,.6)))
    a.add(fill(poly(P((-12,-27),(12,-27),(12,-19),(-12,-19))),'#3b4f68'), brush(P((-9,-23),(9,-23)),2,'#e8c46c',taper=(.8,.8)), brush(P((36,-40),(29,-62),(22,-70)),2.6,'#fff4d8'))
    # near scrub
    C=['#6b6a4a','#55553f','#8b8355','#3f3a34']
    for x,y,s in [(330,322,9),(290,334,12),(604,322,9),(660,336,13),(730,330,11),(772,350,18),(30,352,18),(352,350,12),(745,398,30)]: a.shade(curve([(x-s*2.2,y),(x-s*.4,y-s*.2),(x+s*.6,y),(x-s*.5,y+s*.35)]),'#6b4040',(x,0),(x-s*2.4,0),.9); bush(a,x,y,s,C)
    for x,y,s in [(16,466,54),(76,474,40),(742,474,56),(792,462,60)]: bush(a,x,y,s,C)
    return a.svg()

def strange_boy():
    """He weaves down to the river on a yellow skateboard, while the inn sleeps"""
    a=Art(800,460,31); H=196
    a.add(fill(FULL,'#e9cfae')); a.shade(FULL,'#8fa3ad',(0,-50),(0,170)); a.glow((566,150),250,'#fdeecb',1,140)
    a.add(fill(curve([(566+24*math.cos(i*.63),128+23*math.sin(i*.63)) for i in range(10)]),'#fffaea'))
    for q in [(250,450,64,13),(600,840,52,15),(420,560,102,7),(650,800,112,8)]: cloud(a,*q,'#ecd5b8','#fdf0d2','#a9a6a8')
    # hills and the town across the water
    def hill(pts,c,l): d=curve(pts+[(840,H+30),(-40,H+30)]); a.add(fill(d,c)); a.shade(d,l,(600,H-60),(300,H+20),.9)
    hill([(-40,158),(90,146),(210,152),(330,140),(450,151),(590,143),(700,150),(840,136)],'#b5b3a8','#e6d4b4')
    hill([(-40,178),(120,170),(260,176),(390,166),(500,174),(620,165),(720,172),(840,158)],'#95997f','#d6c294')
    for x in range(300,800,9): 
        h=R(6,15); x+=R(-3,3); a.add(fill(curve([(x-6,H),(x-6,H-h*.6),(x,H-h),(x+6,H-h*.6),(x+6,H)]),random.choice(['#7d8468','#8c8d6c','#a08458','#727a66'])))
    for x,y,w,h in [(330,186,17,9),(362,190,20,11),(398,187,15,9),(424,191,20,11),(470,189,18,10),(512,190,21,11),(640,190,20,11),(672,187,16,9),(706,191,21,11),(748,188,18,10)]:
        a.add(fill(poly([(x,y+h-5),(x,y),(x+w,y),(x+w,y+h-5)]),'#f4e6cb'),fill(poly([(x-1.5,y),(x+w*.3,y-6),(x+w+1.5,y)]),'#8b6a60'),fill(poly([(x+w*.6,y),(x+w,y),(x+w,y+h-5),(x+w*.6,y+h-5)]),'#c9b39c'))
    a.add(fill(poly([(448,194),(448,170),(461,170),(461,194)]),'#f9efd9'),fill(poly([(447,170),(454.5,138),(462,170)]),'#f3e4c6'),fill(poly([(455,170),(455,140),(462,170)]),'#b39f90'))
    # river
    w=poly([(-9,H),(809,H-2),(809,330),(-9,330)]); a.add(fill(w,'#a9b9b8')); a.shade(w,'#6f8a93',(0,318),(0,214),.9); a.glow((566,H+30),170,'#fdf0cf',1,60)
    for _ in range(60):
        y=H+5+95*random.random(); k=(y-H)/95; x=(R(500,640) if random.random()<.45 else R(200,800)); L=R(14,60)*(.4+k); a.add(brush([(x,y),(x+L*.5,y-1.5),(x+L,y)],1.2+2.4*k,'#fdf3d6' if 470<x<650 else random.choice(['#c9d2cb','#7f979d']),'opacity=".85"'))
    # schooners at anchor, as in the old view of the town
    def boat(x,y,s,c='#fbf2de'):
        P=lambda *q:[(x+u*s,y+v*s) for u,v in q]
        for q in (P((-4,-4),(-5,-46),(-20,-9)),P((-1,-5),(0,-56),(18,-7)),P((20,-7),(4,-48),(33,-6))): d=poly(q); a.add(fill(d,c)); a.shade(d,'#b79f8d',(x-20*s,0),(x+14*s,0),.8)
        a.add(fill(curve(P((-26,-6),(0,-3),(36,-8),(26,3),(0,5),(-20,3))),'#5a4448'), brush(P((-22,8),(4,10),(28,8)),3*s,'#e9dcc2','opacity=".8"'))
    boat(654,232,.8); boat(748,216,.5,'#efe0c6'); boat(392,214,.42,'#efe0c6')
    # the bank, and the street going down to the water
    bank=curve([(-40,262),(180,262),(330,268),(470,262),(620,276),(840,292),(840,500),(-40,500)]); a.add(fill(bank,'#8d8a56')); a.shade(bank,'#cdb574',(600,262),(520,340),.9); a.shade(bank,'#4d5040',(0,474),(0,330),.95)
    st=curve([(452,263),(486,264),(524,300),(612,366),(760,474),(180,474),(300,378),(402,306)]); a.add(fill(st,'#bda48d')); a.shade(st,'#f2d7ab',(480,262),(470,344),1); a.shade(st,'#77626a',(0,474),(0,352),.95)
    for y,x0,x1 in [(290,428,506),(314,396,536),(346,348,578),(392,282,642)]: a.add(brush([(x0,y),((x0+x1)/2,y+4),(x1,y+1)],1.6+(y-280)*.016,'#8f7874','opacity=".7"'))
    # pavement edge
    for p,c,t in [([(448,264),(398,306),(296,378),(170,476)],'#e8d3b2',9),([(490,264),(530,300),(620,366),(772,476)],'#e8d3b2',9)]: a.add(brush([(x,y+4) for x,y in p],t,'#6b5558',taper=(.1,1)),brush(p,t*.8,c,taper=(.1,1)))
    # the line he has just drawn
    tr=[(690,470),(560,446),(380,440),(306,424),(352,404),(440,398)]
    for o in (0,7): a.add(brush([(x,y+o) for x,y in tr],3.2,'#5f4b55','opacity=".55"',taper=(1,.2)))
    # the inn: white boards, porch, and the cellar window with its dolls
    f=poly([(-9,470),(-9,60),(60,64),(180,104),(252,128),(252,350),(210,378),(120,440),(90,470)])
    top=[(-9,40),(252,124)]; 
    a.add(fill(f,'#ebe0ca')); a.shade(f,'#8f8a92',(-9,0),(200,0),.95); a.shade(f,'#fdf0cf',(258,0),(196,0),.95)
    ln=lambda x,v:(x, 60+(x+9)*.262+v*((470-(x+9)*.46)-(60+(x+9)*.262)))
    a.defs.append(f'<clipPath id="inn"><path d="{f}"/></clipPath>'); a.add('<g clip-path="url(#inn)">')
    for k in range(1,34):
        v=k/34; a.add(brush([ln(-9,v),ln(120,v),ln(251,v)],1.5,'#a59c9a','opacity=".75"',taper=(.9,.8)))
    a.add('</g>')
    a.add(fill(poly([(-9,-9),(70,-9),(208,58),(270,130),(262,138),(-9,66)]),'#5b545c')); a.shade(poly([(-9,-9),(70,-9),(208,58),(270,130),(262,138),(-9,66)]),'#a28a7e',(270,0),(90,0),.9)
    for k in range(1,6): a.add(brush([(-9,-4+k*12),(110,18+k*13),(214+k*9,66+k*11)],1.4,'#3f3a45','opacity=".7"'))
    a.add(brush([(-9,66),(130,102),(266,138)],7,'#fbf1da',taper=(.9,.9)))
    def win(x0,x1,v0,v1,lit=False):
        q=[ln(x0,v0),ln(x1,v0),ln(x1,v1),ln(x0,v1)]; mx=(x0+x1)/2
        a.add(fill(poly([ln(x0-10,v0-.005),ln(x0-1,v0),ln(x0-1,v1),ln(x0-10,v1)]),'#4c5f58'),fill(poly([ln(x1+1,v0),ln(x1+8,v0),ln(x1+8,v1),ln(x1+1,v1)]),'#5f7468'))
        a.add(fill(poly(q),'#56606c')); a.shade(poly(q),'#e9c794',q[1],q[3],.85); a.add(brush([ln(mx,v0),ln(mx,(v0+v1)/2),ln(mx,v1)],2.4,'#f9efd9',taper=(.9,.9)),brush([ln(x0,(v0+v1)/2),ln(mx,(v0+v1)/2),ln(x1,(v0+v1)/2)],2.4,'#f9efd9',taper=(.9,.9)))
        for p in ((0,1),(1,2),(2,3),(3,0)): a.add(brush([q[p[0]],q[p[1]]],3,'#fdf5e2',taper=(.9,.9)))
    win(18,58,.12,.32); win(108,142,.12,.32); win(188,216,.12,.32); win(18,58,.44,.64); win(108,142,.44,.64); win(188,216,.44,.64)
    c=[ln(66,.79),ln(168,.79),ln(168,.94),ln(66,.93)]; d=poly(c); a.add(fill(d,'#3d2a30')); a.shade(d,'#e8a552',(118,ln(118,.95)[1]),(118,ln(118,.76)[1]),1,.25)
    for x,s,h in [(84,.95,'#6b3b33'),(108,1.1,'#d9b36c'),(132,1,'#33262e'),(153,.85,'#9a5a3c')]:
        y=ln(x,.935)[1]; Q=lambda *q:[(x+u*s,y+v*s) for u,v in q]
        a.add(fill(curve(Q((-11,0),(-8,-13),(0,-17),(8,-13),(11,0))),'#8c4a4a' if x in (84,132) else '#5d6f78'),fill(curve(Q((-9,-16),(-9,-28),(0,-35),(9,-28),(9,-16),(0,-13))),h),fill(curve(Q((-6,-17),(-6,-26),(0,-29),(6,-26),(6,-17),(0,-13))),'#f3dcc0'))
        for e in (-2.7,2.7): a.add(f'<circle cx="{x+e*s:.1f}" cy="{y-21.5*s:.1f}" r="{1.5*s:.1f}" fill="#27404c"/>')
    for p in ((0,1),(1,2),(2,3),(3,0)): a.add(brush([c[p[0]],c[p[1]]],4.5,'#fbf1da',taper=(.9,.9)))
    # an elm on the other side: it's April in Maine, so only buds
    def branch(x,y,t,L,w,n):
        X,Y=x+math.cos(t)*L,y-math.sin(t)*L; b=R(-.12,.12); M=((x+X)/2+math.sin(t)*L*b,(y+Y)/2+math.cos(t)*L*b)
        a.add(brush([(x,y),M,(X,Y)],w,'#54434a' if n>2 else '#6d5a5c',taper=(1,.62)))
        if n>3: a.add(brush([(x-w*.3,y),(M[0]-w*.3,M[1]),(X-w*.2,Y)],w*.2,'#d9ad80',taper=(.8,.3)))
        if n==0:
            for _ in range(2): a.add(fill(curve([(X+R(-4,4)+u,Y+R(-4,4)+v) for u,v in [(-2,0),(0,-2.4),(2,0),(0,2)]]),random.choice(['#b9714e','#c98d5c','#9a8f58'])))
            return
        for d in ((-.42,.36) if n%2 else (-.5,.04,.5)): branch(X,Y,t+d+R(-.13,.13)+(.05 if t<1.6 else -.03),L*R(.68,.84),w*.6,n-1)
    a.shade(curve([(690,420),(760,408),(790,440),(700,474),(560,474)]),'#4d4438',(790,0),(560,0),.8)
    a.add(brush([(764,480),(754,410),(756,350),(752,296)],38,'#54434a',taper=(1.1,.66)), brush([(748,474),(741,404),(745,350),(742,300)],5,'#d9ad80',taper=(.8,.5)))
    branch(752,304,1.98,74,22,5); branch(752,312,1.30,70,22,5)
    # him, from behind, arms out like a surfer
    a.shade(curve([(410,402),(470,396),(530,404),(500,420),(420,440),(330,452),(350,430)]),'#4a3844',(500,396),(350,450),1,.2)
    a.add('<!--cut--><g transform="translate(470 392) rotate(-5)">')
    # board
    bd=curve([(-58,-8),(-50,-1),(-30,2),(28,2),(50,-2),(60,-11),(56,-13),(44,-7),(24,-5),(-28,-5),(-46,-7),(-54,-13)]); a.add(*[fill(curve([(x-6,4),(x,-1),(x+6,4),(x+5,11),(x,13),(x-5,11)]),'#a93c2c') for x in (-34,33)]); a.add(fill(bd,'#f0b72f')); a.shade(bd,'#b8741f',(0,3),(0,-8),.9); a.add(brush([(-44,-7),(0,-5.5),(50,-9)],1.8,'#fff0b0'))
    # his work trousers, knees bent
    lg=curve([(-17,-84),(-27,-66),(-37,-46),(-35,-28),(-38,-9),(-17,-9),(-19,-28),(-20,-44),(-9,-58),(1,-68),(11,-58),(22,-44),(20,-28),(18,-9),(40,-9),(36,-28),(39,-46),(29,-66),(17,-84)]); a.add(fill(lg,'#4a5670')); a.shade(lg,'#262b42',(-38,0),(20,0),.95)
    for p in [[(27,-66),(37,-46),(34,-28),(37,-12)],[(-10,-58),(-21,-44),(-20,-28),(-18,-12)]]: a.add(brush(p,2.6,'#f3d9a6'))
    a.add(brush([(-12,-76),(-24,-58),(-30,-44),(-28,-30)],1.6,'#1f2338'),brush([(12,-76),(24,-60),(31,-44)],1.6,'#1f2338'))
    for x in (-27,28): q=curve([(x-13,-6),(x-10,-12),(x+2,-13),(x+13,-9),(x+14,-5),(x,-4)]); a.add(fill(q,'#3b2c33'),brush([(x-8,-11),(x+3,-12),(x+12,-8)],1.8,'#d9a978'))
    # white sleeves, rolled up, and bare arms
    for q,wd,c in [([(-22,-134),(-42,-130),(-60,-137)],15,'#cfc6c2'),([(22,-134),(42,-139),(60,-151)],15,'#f6ecd8'),([(-56,-136),(-74,-144),(-90,-159)],8.6,'#bd8361'),([(56,-149),(76,-156),(95,-152)],8.6,'#d9a077')]: a.add(brush(q,wd,c,taper=(.98,.66)))
    for q in [[(-57,-143),(-61,-137),(-60,-130)],[(56,-156),(61,-151),(62,-143)]]: a.add(brush(q,4,'#fffaf0',taper=(.8,.8)))
    for q in [[(-90,-159),(-95,-166),(-95,-174)],[(-91,-160),(-99,-164),(-103,-170)],[(-90,-157),(-99,-158),(-106,-160)],[(95,-152),(102,-154),(110,-159)],[(95,-152),(104,-151),(112,-151)],[(94,-150),(102,-146),(108,-143)]]: a.add(brush(q,3.8,'#cb946e',taper=(1,.3)))
    a.add(brush([(26,-141),(44,-146),(58,-156)],2.4,'#fffdf2'),brush([(64,-157),(78,-160),(94,-155)],2,'#ffe9b8'),brush([(-30,-128),(-46,-125),(-58,-131)],3,'#8d8590'))
    # waistcoat of the uniform, leaning into the turn
    vs=curve([(-17,-80),(-20,-100),(-25,-122),(-25,-134),(-14,-142),(0,-144),(14,-142),(25,-134),(25,-122),(20,-100),(17,-80),(0,-76)])
    a.add(fill(vs,'#5b6a86')); a.shade(vs,'#262b42',(-26,0),(14,0),.95)
    a.add(brush([(0,-142),(1,-110),(0,-78)],1.6,'#262b42',taper=(.7,.7)),brush([(-15,-94),(0,-92),(15,-94)],3.4,'#333b56',taper=(.7,.7)),brush([(25,-134),(23,-112),(17,-82)],2.8,'#ffe9b8'))
    # neck, collar, and the tie the wind has thrown over his shoulder
    a.add(brush([(1,-140),(1,-149),(2,-156)],11,'#b97a58',taper=(1,.9)), brush([(-11,-143),(0,-147),(12,-143)],6,'#f6ecd8',taper=(.7,.7)))
    tie=curve([(-9,-145),(-22,-151),(-34,-147),(-47,-154),(-60,-152),(-58,-162),(-46,-163),(-33,-157),(-21,-160),(-8,-150)]); a.add(fill(tie,'#a93c2c')); a.shade(tie,'#5f2430',(-34,-144),(-34,-160),.9)
    # head, with the hair of 1976 down to the collar
    hr=curve([(-11,-154),(-14,-164),(-11,-176),(-2,-182),(9,-180),(15,-171),(15,-160),(17,-150),(11,-147),(6,-144),(0,-147),(-6,-144),(-15,-148)]); a.add(fill(hr,'#6f4a35')); a.shade(hr,'#38262d',(-15,0),(8,0),.95)
    for q in [[(2,-181),(-6,-168),(-10,-149)],[(4,-181),(1,-164),(-1,-148)],[(6,-181),(9,-166),(7,-147)]]: a.add(brush(q,2.1,'#a87548',taper=(.3,0)))
    a.add(brush([(6,-181),(15,-171),(16,-160),(18,-150)],2.4,'#ffe2a6'))
    for q in [[(-10,-158),(-20,-155),(-27,-160)],[(-9,-168),(-18,-168),(-25,-174)]]: a.add(brush(q,4,'#553629',taper=(1,0)))
    a.add('</g><!--/cut-->')
    # pickets, right in front
    for i in range(9):
        x=560+i*31; b=474; t=436-i*5-((i*7)%3); d=poly([(x,b),(x,t+8),(x+8,t-3),(x+17,t+7),(x+17,b)]); a.add(fill(d,'#e9dcc4')); a.shade(d,'#7d7280',(x-2,0),(x+14,0),.9)
    a.add(brush([(545,455),(680,440),(820,424)],8,'#d6c5ae',taper=(.9,.9)))
    return a.svg()

def render(svg, out, w=1600, h=920):
    """A fixed picture, not an SVG: in a small card the browser would draw the grain too big"""
    import pathlib, subprocess, tempfile
    from PIL import Image
    chrome=os.environ.get('CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        # Room on every side for the figures drawn around their own centre
        svg=svg.replace('x="0" y="0" width="800" height="460" filterUnits','x="-400" y="-400" width="1700" height="1300" filterUnits')
        t=pathlib.Path(t); (t/'a.svg').write_text(svg,encoding='utf8')
        subprocess.run([chrome,'--headless=new','--disable-gpu','--hide-scrollbars',f'--user-data-dir={t/"p"}',f'--window-size={w},{h}',f'--screenshot={t/"a.png"}',(t/'a.svg').as_uri()],check=True,capture_output=True,timeout=60)
        with Image.open(t/'a.png') as im: im.convert('RGB').save(out,quality=84,method=6)

if __name__=='__main__':
    o=sys.argv[1]
    import canciones_b as b
    for n,f in [('coyote',b.coyote),('amelia',amelia),('furry-room',b.furry),('strange-boy',strange_boy),('hejira',b.hejira),('sharon',b.sharon),('black-crow',b.black_crow),('blue-motel',b.blue_motel),('refuge',b.refuge)]:
        if len(sys.argv)>2 and n not in sys.argv[2:]: continue
        render(f(),f'{o}/{n}.webp'); print(n,os.path.getsize(f'{o}/{n}.webp')//1024,'KB')
