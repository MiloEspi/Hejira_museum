"""The letter of “Song for Sharon”, unfolded as a map: New York harbour from a plane, at sunset, and behind it the way to the prairie.
python scripts/ilustracion/sharon_mapa.py public/illustrations/sharon/letter-view.webp [--draft]
It is a view, not a chart: everything is on its own side of the water, but nothing is to scale, and the page says so.
What can be tapped on it is in components/encounter/sharon/places.ts: if something moves here, it moves there.
The quiet things (houses, trees, fields) are close in tone, so that the eleven places stand out.
What moves on the page (boats, the ferry, the skaters, the children) is not painted into the map: each one is a
cut-out of its own in public/illustrations/sharon/map/, and where it goes is written in components/encounter/sharon/loose.json.
Gulls and the train aren't painted at all: the page draws them, as they cross the map (LetterLife.tsx)."""
from sharon import *
import json, pathlib, subprocess, tempfile
from PIL import Image
W,H=1120,1280; SHEET=B(-9,-9,W+18,H+18)
INK_='#33293a'; WIN='#ffdf9a'

JERSEY=[(-30,392),(300,372),(640,384),(618,440),(592,515),(572,590),(556,650),(544,705),(522,752),(496,790),(462,822),(436,858),(398,892),(352,922),(306,934),(274,920),(270,886),(290,838),(314,790),(318,762),(300,750),(274,782),(244,840),(214,888),(178,918),(110,936),(-30,948)]
STATEN=[(-30,992),(60,980),(150,966),(240,962),(330,966),(396,982),(434,1008),(450,1050),(464,1100),(494,1156),(512,1210),(500,1310),(-30,1310)]
MANHATTAN=[(846,384),(806,392),(770,424),(736,474),(706,532),(682,600),(658,670),(644,732),(642,792),(662,836),(702,858),(748,852),(792,822),(824,782),(838,732),(844,680),(852,620),(866,560),(882,500),(894,450),(884,404)]
BROOKLYN=[(774,1310),(716,1256),(700,1206),(718,1156),(704,1106),(718,1064),(764,1036),(786,1002),(806,966),(838,936),(866,900),(892,866),(904,806),(908,744),(920,682),(938,620),(960,558),(986,506),(1016,470),(1066,446),(1150,430),(1150,1310)]
BRONX=[(872,372),(906,400),(914,446),(944,470),(990,462),(1040,432),(1150,404),(1150,330),(860,330)]
PARK=[(757,512),(858,512),(876,424),(800,424)]

def inside(p,x,y):
    r=False
    for (x0,y0),(x1,y1) in zip(p,p[1:]+p[:1]):
        if (y0>y)!=(y1>y) and x<(x1-x0)*(y-y0)/(y1-y0)+x0: r=not r
    return r
def bez(*p,n=14):
    """A smooth line through points, as points"""
    out=[]
    for i in range(len(p)-1):
        a_,b,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for j in range(n):
            t=j/n; out.append(tuple(.5*(2*b[m]+(c[m]-a_[m])*t+(2*a_[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a_[m]-3*c[m]+d[m])*t**3) for m in (0,1)))
    return out+[p[-1]]
def far(p,x,y): return min(math.hypot(x-u,y-v) for u,v in p)
def near(y): return .56+.62*max(0,min(1,(y-400)/850))
C_=random.choice
def rects(L): return ''.join(f'M{x:.1f} {y:.1f}h{w:.1f}v{h:.1f}h{-w:.1f}z' for x,y,w,h in L)

# ── what moves ──
LOOSE={}
def loose(a,name,f,*x):
    """Paints it as always, so that nothing else changes, and keeps it off the map"""
    n=len(a.body); f(a,*x); LOOSE.setdefault(name,[]).extend(a.body[n:]); del a.body[n:]
# The corner and size of each cut-out, with room to spare: it is trimmed after painting
ROOM={'ferry':(425,890,325,145),
 **{f'ship-{i}':(x-80*k,y-80*k,160*k,95*k) for i,(x,y,k) in enumerate(((408,948,.62),(600,1102,.86),(588,742,.4)),1)},
 **{f'tug-{i}':(x-55*k,y-32*k,110*k,46*k) for i,(x,y,k) in enumerate(((606,842,.8),(520,1062,1.0),(664,556,.55)),1)},
 **{f'sail-{i}':(x-24*k,y-42*k,48*k,52*k) for i,(x,y,k) in enumerate(((742,922,.85),(772,948,.7),(606,640,.5),(560,1150,1),(640,1158,.86)),1)},
 **{f'kid-{i}':(p-26,q-48,52,56) for i,(p,q) in enumerate(((884,161),(925,151),(1024,149)),1)},
 **{f'skaters-{i}':(766,436,120,60) for i in (1,2,3)},
 'skater-gold':(340,140,60,60),'skater-blue':(304,144,66,62)}

# ── small things ──
TREES=[('#4f6a4c','#7d9460','#b4bd7c'),('#5b6d45','#8f9a5a','#c6c37e'),('#46614f','#6d8a66','#a5b884'),('#7c5a35','#b98544','#e8bd6d'),('#6d4433','#a9603e','#dd9a5c')]
def tree(a,x,y,s,t=None):
    d,c,l=t or random.choices(TREES,[4,4,4,1.6,1])[0]; w=R(.85,1.15); g=lambda *p:curve([(x+u*s*w,y+v*s) for u,v in p])
    a.add(fill(E(x+4*s,y+1*s,9*s,2.6*s,8),'#2f2a3a','opacity=".34"'),brush([(x,y+1.5*s),(x+.4*s,y-4*s),(x,y-9*s)],2.4*s,'#4b3830',taper=(1,.7)),
      fill(g((-8,-6),(-9,-12),(-4,-19),(2,-21),(8,-16),(9,-9),(4,-4),(-3,-4)),d),fill(g((-8,-8),(-8,-13),(-4,-18.5),(2,-20),(5,-16),(3,-10),(-3,-8)),c),brush([(x-6*s*w,y-12*s),(x-3.4*s*w,y-16.6*s),(x+1*s*w,y-18*s)],2.6*s,l))
def house(a,x,y,s,c=None,r_=None):
    """From the south, with the sun on its left: a gable, a lit slope and a dark one"""
    c=c or C_([('#ead9bd','#b79f90'),('#d9b795','#a07f70'),('#c79275','#8b5c52'),('#cfd0b8','#949a90')]); r0,r1=r_ or C_([('#9c5a48','#6d3b3a'),('#7d7380','#544d60'),('#8f6a50','#614640')]); P=lambda *p:poly([(x+u*s,y+v*s) for u,v in p])
    a.add(fill(P((-6,1),(16,1),(20,4),(-3,4)),'#2f2a3a','opacity=".3"'),fill(P((-7,0),(-7,-8),(0,-15),(7,-8),(7,0)),c[0]),fill(P((7,0),(7,-8),(17,-10.5),(17,-3)),c[1]),fill(P((0,-16.6),(8.6,-7.6),(18.6,-10.4),(10,-19.4)),r1),brush([(x-9*s,y-7*s),(x-4*s,y-11.6*s),(x+.4*s,y-16.2*s)],2.4*s,r0,taper=(1,1)),fill(P((11,-18),(11,-23),(14,-23),(14,-15)),r0))
    a.add(fill(rects([(x-5*s,y-6.6*s,3*s,3.4*s)]),C_([WIN,WIN,'#5b4a58'])),fill(rects([(x+1*s,y-6.4*s,3*s,6.4*s)]),'#5b3a38'))
FACES=[('#c9ab90','#77606c','#ead6b2'),('#b8967f','#6b5263','#dcc3a0'),('#d8c09c','#86707a','#f3e3c0'),('#a88a88','#5d4c62','#cdb5a4'),('#bd8268','#6f4650','#dfb48f'),('#9b91a0','#544c68','#c6bcbc')]
def block(a,x,y,w,h,f=None,lit=.42,tank=False,dep=.5):
    """A building: front, dark side, roof, and its windows"""
    c,d,t=f or C_(FACES); u,v=w*dep*.62,w*dep*.46
    a.add(fill(poly([(x+w,y),(x+w+u,y-v),(x+w+u,y-v-h),(x+w,y-h)]),d),fill(B(x,y-h,w,h),c),fill(poly([(x,y-h),(x+w,y-h),(x+w+u,y-h-v),(x+u,y-h-v)]),t),fill(B(x,y-h,1.3,h),'#fff0cf','opacity=".75"'))
    L,D=[],[]; n=max(1,int((w-2.4)/3.6)); g=(w-2)/n
    for r_ in range(int((h-3)/5.4)):
        for q in range(n): (L if random.random()<lit else D).append((x+1.6+q*g,y-h+3+r_*5.4,1.9,2.8))
    a.add(fill(rects(D),'#5a4a5c','opacity=".62"'),fill(rects(L),WIN))
    if tank: q=x+w*.55; z=y-h-v*.4; a.add(brush([(q-2,z),(q-2,z-4)],.9,INK_,taper=(1,1)),brush([(q+2,z),(q+2,z-4)],.9,INK_,taper=(1,1)),fill(B(q-3,z-9,6,5.4),'#7a5140'),fill(poly([(q-3.8,z-9),(q,z-12.4),(q+3.8,z-9)]),'#4f3638'))
def row(a,x,y,n,s):
    """Houses of Brooklyn, wall against wall"""
    L=[]; D=[]; c0=x
    a.add(fill(poly([(x-2,y+1.5*s),(x+n*11*s+7*s,y+1.5*s),(x+n*11*s+13*s,y+5*s),(x+2,y+5*s)]),'#3a2d3c','opacity=".32"'))
    for i in range(n):
        w=11*s; h=R(15,20)*s; c,r_=C_([('#a9634f','#c98e6e'),('#8f5148','#b57a62'),('#b9795c','#d9a47c'),('#c79f7f','#e6c69c'),('#7f5560','#ad8480'),('#a3705c','#cf9f80')])
        if i==n-1: a.add(fill(poly([(x+w,y),(x+w+7*s,y-5*s),(x+w+7*s,y-5*s-h),(x+w,y-h)]),'#5b3c46'))
        a.add(fill(poly([(x,y-h),(x+w,y-h),(x+w+7*s,y-h-5*s),(x+7*s,y-h-5*s)]),r_),fill(B(x,y-h,w+.3,h),c),fill(B(x,y-h,w,1.8*s),'#f0d3a6','opacity=".7"'))
        for r2 in range(2): [(L if random.random()<.5 else D).append((x+(1.7+q*3.2)*s,y-h+(4+r2*6)*s,1.9*s,3.4*s)) for q in range(3)]
        a.add(fill(poly([(x+6.6*s,y),(x+6.6*s,y-4.4*s),(x+9.4*s,y-4.4*s),(x+10.6*s,y+1.6*s),(x+7.4*s,y+1.6*s)]),'#e2c7a4')); x+=w
        if random.random()<.4: a.add(fill(B(x-5*s,y-h-8*s,2.4*s,5*s),'#6b4146'))
    a.add(fill(rects(D),'#4b3547','opacity=".7"'),fill(rects(L),WIN))
def steeple(a,x,y,s,c='#efe2c8',d='#a48f90'):
    a.add(fill(poly([(x,y),(x,y-14*s),(x+7*s,y-21*s),(x+14*s,y-14*s),(x+14*s,y)]),c),fill(poly([(x+14*s,y),(x+14*s,y-14*s),(x+28*s,y-18*s),(x+28*s,y-4*s)]),d),fill(poly([(x+7*s,y-22*s),(x+15*s,y-13*s),(x+29*s,y-17*s),(x+21*s,y-26*s)]),'#6d5a6b'),fill(B(x-6*s,y-26*s,8*s,26*s),c),fill(B(x+0*s,y-26*s,2.4*s,26*s),d),fill(poly([(x-7*s,y-26*s),(x-2*s,y-46*s),(x+3*s,y-26*s)]),'#6d5a6b'),fill(B(x-3.4*s,y-22*s,2.6*s,5*s),'#5b4a58'))
def pine2(a,x,y,h,t):
    c,d,l=t; w=h*.27
    a.add(fill(E(x+w*.5,y,w*1.1,h*.05,8),'#2c3040','opacity=".34"'))
    for i in range(4):
        z=y-h*.06-h*.2*i; q=w*(1-i*.21); k=lambda f:poly([(x-q*f,z+R(-1,1)),(x,z-h*.36),(x+q,z+R(-1,1)),(x+q*.4,z-h*.02),(x,z+h*.015),(x-q*.4*f,z-h*.02)]); a.add(fill(k(1),c),fill(poly([(x+q*.05,z-h*.35),(x+q,z),(x+q*.3,z-h*.02),(x+q*.1,z)]),d))
    a.add(brush([(x-w*.75,y-h*.09),(x-w*.35,y-h*.4),(x-w*.02,y-h*.9)],h*.03,l,'opacity=".8"',taper=(.2,.2)))
def track(a,p,w0,w1):
    """A railway line: gravel, sleepers and two rails, thinner when it is far"""
    n=int(sum(math.hypot(x1-x0,y1-y0) for (x0,y0),(x1,y1) in zip(p,p[1:]))/7); q=pts_on(p,n); W_=[w0+(w1-w0)*i/(n-1) for i in range(n)]
    N=[]
    for i in range(n): x0,y0=q[max(i-1,0)]; x1,y1=q[min(i+1,n-1)]; k=math.hypot(x1-x0,y1-y0); N.append((-(y1-y0)/k,(x1-x0)/k))
    a.add(fill(limb([(x+1,y+3) for x,y in q],[w*2.7 for w in W_]),'#5b4636','opacity=".45"'),fill(limb(q,[w*2.3 for w in W_]),'#c9a878'))
    a.add(*[brush([(x-u*w*.85,y-v*w*.85),(x+u*w*.85,y+v*w*.85)],2.6,'#5f3f33',taper=(1,1)) for (x,y),(u,v),w in zip(q,N,W_)])
    for s in (-1,1): a.add(brush([(x+u*w*.45*s,y+v*w*.45*s) for (x,y),(u,v),w in zip(q,N,W_)],2.2,'#2c2433',taper=(1,1)),brush([(x+u*w*.45*s-.4,y+v*w*.45*s-.9) for (x,y),(u,v),w in zip(q,N,W_)],.9,'#ffe7b8','opacity=".8"',taper=(1,1)))
def suspension(a,p,q,h,c,d,stone=False,sag=.75,t=(.2,.8),n=22,wet=(.1,.9)):
    """A bridge hanging from two towers. p, q: the ends of its road"""
    at=lambda k:(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k-h*.16*math.sin(math.pi*k)); a0,a1=at(t[0]),at(t[1])
    def cab(k):
        if t[0]<=k<=t[1]: z=(k-t[0])/(t[1]-t[0]); return h*(1-sag*4*z*(1-z))
        z=k/t[0] if k<t[0] else (1-k)/(1-t[1]); return h*z**1.3
    a.add(brush([(at(wet[0]+(wet[1]-wet[0])*i/12)[0]+5,at(i/12)[1]+h*.42) for i in range(13)],h*.1,'#2d5262','opacity=".4"',taper=(.8,.8)))
    for x,y in (a0,a1):
        w=h*(.15 if stone else .1)
        if stone: a.add(fill(B(x-w,y-h,w*2,h*1.32),c),fill(B(x+w*.35,y-h,w*.75,h*1.32),d),fill(rects([(x-w*.62,y-h*.62,w*.42,h*.5),(x+w*.2,y-h*.62,w*.42,h*.5)]),'#5a4a5c'),fill(B(x-w*1.2,y-h*1.04,w*2.4,h*.07),'#f2dcb4'))
        else: a.add(*[fill(B(x+u*w-w*.26,y-h,w*.52,h*1.3),k) for u,k in ((-.8,c),(.8,d))],*[fill(B(x-w,y-h*z,w*2,h*.06),c) for z in (.98,.55,.1)])
    K=[(at(i/n),cab(i/n)) for i in range(n+1)]
    a.add(*[brush([(x,y),(x,y-z)],.9,d,'opacity=".8"',taper=(1,1)) for (x,y),z in K if z>3]); a.add(brush([(x,y-z) for (x,y),z in K],2.4,c,taper=(1,1)))
    a.add(brush([(x,y+1.6) for (x,y),_ in K],h*.09+2,d,taper=(1,1)),brush([(x,y-.6) for (x,y),_ in K],h*.03+1.4,'#f6dcae',taper=(1,1)))
def ship(a,x,y,k,hull='#7a3a36',flip=1):
    """A freighter, with its containers and its smoke"""
    P=lambda *p:poly([(x+flip*u*k,y+v*k) for u,v in p])
    a.add(fill(P((-52,2),(54,2),(48,6),(-46,6)),'#24465a','opacity=".5"'),fill(P((-50,-9),(-46,2),(46,2),(56,-12),(-20,-9)),hull),fill(P((-48,-2),(-46,2),(46,2),(49,-2)),'#2c2433'),fill(P((-44,-9),(-44,-25),(-28,-25),(-28,-9)),'#f3e6cd'),fill(P((-40,-25),(-40,-33),(-34,-33),(-34,-25)),'#d08a3e'),*[fill(P((-22+i*11,-9),(-22+i*11,-15-(i%3)*3),(-12+i*11,-15-(i%3)*3),(-12+i*11,-9)),['#b0523e','#d3a25a','#4f7682','#8a7f8a'][i%4]) for i in range(6)])
    a.add(brush([(x+flip*56*k,y+1*k),(x+flip*30*k,y+5*k),(x-flip*60*k,y+4*k)],3*k,'#eef2e6')); [a.add(fill(E(x-flip*(38+i*9)*k,y-(38+i*6)*k,(4+i*2)*k,(3+i*1.2)*k),'#f1ddc4',f'opacity="{.6-i*.13:.2f}"')) for i in range(4)]
def tug(a,x,y,k,flip=1):
    P=lambda *p:poly([(x+flip*u*k,y+v*k) for u,v in p]); a.add(fill(P((-16,-6),(-14,2),(14,2),(19,-9),(4,-6)),'#8c3436'),fill(P((-6,-6),(-6,-14),(8,-14),(8,-6)),'#f3e6cd'),fill(P((-3,-14),(-3,-22),(2,-22),(2,-14)),'#33293a'),fill(P((3,-11),(3,-8),(6,-8),(6,-11)),'#5a4a5c'),brush([(x+flip*22*k,y+1*k),(x,y+4*k),(x-flip*40*k,y+3*k)],2.6*k,'#eef2e6'))
def sail(a,x,y,k): a.add(fill(curve([(x-11*k,y-4*k),(x+12*k,y-5*k),(x+7*k,y+1*k),(x-8*k,y+1*k)]),'#6b3b34'),fill(poly([(x+1*k,y-34*k),(x+1*k,y-6*k),(x+13*k,y-7*k)]),'#fff6e2'),fill(poly([(x-1*k,y-30*k),(x-1*k,y-6*k),(x-10*k,y-6*k)]),'#e3cfb4'),brush([(x-16*k,y+2*k),(x,y+3.4*k),(x+17*k,y+2*k)],1.6*k,'#eef2e6'))
def pier(a,x,y,dx,dy,w,shed=True,c='#b08a6c'):
    k=math.hypot(dx,dy); nx,ny=-dy/k*w/2,dx/k*w/2; q=[(x+nx,y+ny),(x+dx+nx,y+dy+ny),(x+dx-nx,y+dy-ny),(x-nx,y-ny)]; a.add(fill(poly([(u+1,v+5) for u,v in q]),'#2d4a58','opacity=".6"'),fill(poly(q),'#8a6a58'))
    if shed: a.add(fill(poly([(u,v-4) for u,v in q]),c),fill(poly([(q[0][0],q[0][1]-4),(q[1][0],q[1][1]-4),q[1],q[0]]),'#6b4c4c'),brush([(x,y-5.4),(x+dx/2,y+dy/2-5.4),(x+dx,y+dy-5.4)],1.3,'#f3dcb2',taper=(1,1)))
def tankfarm(a,x,y,s):
    for u,v in ((0,0),(24,-5),(48,1),(13,13),(38,15)): X,Y=x+u*s,y+v*s; a.add(fill(E(X+5*s,Y+1*s,11*s,4*s,10),'#2f2a3a','opacity=".32"'),fill(B(X-9*s,Y-10*s,18*s,10*s),'#d9cbb2'),fill(B(X+2*s,Y-10*s,7*s,10*s),'#9c8a88'),fill(E(X,Y,9*s,3.2*s,10),'#a89890'),fill(E(X,Y-10*s,9*s,3.2*s,10),'#f4e8cc'))
def elevator(a,x,y,k,c,d,l):
    P=lambda u,v:(x+u*k,y-v*k); G=lambda *p:poly([P(*q) for q in p])
    a.add(fill(G((20,0),(74,-6),(80,-1),(38,6)),'#4b3440','opacity=".4"')); ob(a,G((-20,0),(-20,66),(-11,76),(-11,94),(0,102),(11,94),(11,76),(20,66),(20,0)),c,d,P(26,0),P(-6,0),l,P(-26,0),P(-6,0)); a.add(fill(G((20,0),(20,66),(30,62),(30,3)),d),fill(G((11,76),(20,66),(30,62),(19,74)),'#4a3038'),fill(G((0,102),(11,94),(19,91),(8,99)),'#4a3038'),fill(G((11,94),(11,76),(19,73),(19,91)),d))
    a.add(*[brush([P(u,2),P(u,34),P(u,64)],.9*k,d,'opacity=".45"',taper=(1,1)) for u in (-14,-8,-2,4,10,15)],fill(G((-5,40),(-5,50),(5,50),(5,40)),'#f1dfba'),fill(G((-3,82),(-3,89),(3,89),(3,82)),WIN),fill(G((30,3),(30,24),(50,16),(50,-1)),c),fill(G((26,25),(31,29),(54,18),(50,14)),'#4a3038'),fill(G((36,0),(36,13),(46,10),(46,-1)),'#4a3038'))
def ridge(a,p,y1,c,d,l,texture=0,T='#5f7a5c'):
    dd=poly(p+[(p[-1][0],y1),(p[0][0],y1)]); a.add(fill(dd,c)); m=min(v for _,v in p); a.shade(dd,d,(0,y1),(0,m+(y1-m)*.25),.75); a.shade(dd,l,(0,m-6),(0,m+(y1-m)*.45),.8)
    for _ in range(texture):
        i=random.randrange(len(p)-1); t=random.random(); x=p[i][0]+(p[i+1][0]-p[i][0])*t; y=p[i][1]+(p[i+1][1]-p[i][1])*t+R(0,1)**1.6*(y1-m)*.7; h=R(5,9); a.add(fill(poly([(x-h*.42,y+2),(x,y-h),(x+h*.42,y+2)]),T,f'opacity="{R(.45,.9):.2f}"'))

def letter_map():
    a=Art(W,H,71); a.add(fill(SHEET,'#f4e8cf')); a.shade(SHEET,'#e0c79e',(0,H+60),(0,H-260),.55); a.shade(SHEET,'#e6d0aa',(-20,0),(160,0),.5)
    sheet=curve([(26,150),(30,52),(120,28),(420,24),(760,28),(1010,24),(1092,52),(1096,420),(1090,860),(1096,1180),(1066,1252),(700,1256),(330,1251),(64,1256),(26,1206),(30,760),(24,430)]); a.defs.append(f'<clipPath id="sheet"><path d="{sheet}"/></clipPath>')
    S=[]
    def put(y,f,*x,soft=None):
        """Whatever stands on the ground waits here, and is painted from the farthest to the nearest. `soft`: it is only company"""
        n=len(a.body); f(a,*x); it=a.body[n:]; del a.body[n:]; S.append((y,[f'<g opacity="{soft}">',*it,'</g>'] if soft else it))
    a.add('<g clip-path="url(#sheet)">')
    # ── the sky, and the sun behind Maidstone ──
    HZ=128; sky=B(-9,-9,W+18,HZ+30); a.add(fill(sky,'#eebb84')); a.shade(sky,'#6f86a0',(W,-20),(420,150),.95); a.shade(sky,'#c98a80',(0,0),(0,96),.55); a.glow((300,HZ-6),330,'#ffe9ae',1,120); a.add(fill(E(300,HZ-8,31,31,16),'#fff6d2'))
    for x0,x1,y,h,c,l,d in [(60,240,62,13,'#d99a86','#ffdca2','#a5707c'),(380,640,54,14,'#cf9a90','#ffdca2','#8d7488'),(560,820,84,10,'#dba993','#ffe2b0','#9a8090'),(800,1110,58,15,'#a69aa6','#f0c9a4','#6f7690')]: cloud(a,x0,x1,y,h,c,l,d)
    # ── the prairie: fields as far as the sun ──
    ground=B(-9,HZ,W+18,H); a.add(fill(ground,'#c9b577')); vx,vy=330,86; ys=[HZ+(262)*(i/9)**1.75 for i in range(10)]; xs=[vx+u*(1) for u in (-1500,-1180,-900,-690,-500,-340,-200,-70,60,190,330,480,650,850,1080)]
    X=lambda u,y:vx+(u-vx)*(y-vy)/(300)
    GOLD=['#e6bd62','#d8a849','#f0cf7e','#c9913f','#dcb35c','#b98a45','#a9a05a','#e9c878','#94683c','#cfae5c']
    for r_ in range(9):
        y0,y1=ys[r_],ys[r_+1]
        for i in range(len(xs)-1):
            q=[(X(xs[i],y0),y0),(X(xs[i+1],y0),y0),(X(xs[i+1],y1),y1),(X(xs[i],y1),y1)]
            if q[1][0]<-20 and q[2][0]<-20 or q[0][0]>760: continue
            c=C_(GOLD); a.add(fill(poly(q),c)); lt,dk=C_(['#ffe6a2','#f6d78c']),'#8a5f34'
            if y1-y0>7:
                n=C_([5,7,9])
                if random.random()<.68: a.add(*[brush([(X(xs[i]+(xs[i+1]-xs[i])*(j+.5)/n,y),y) for y in (y0+1,(y0+y1)/2,y1-1)],1+(y1-y0)*.03,lt if j%2 else dk,'opacity=".5"',taper=(.5,1)) for j in range(n)])
                else: m=max(2,int((y1-y0)/6)); a.add(*[brush([(X(xs[i],y)+2,y),(X((xs[i]+xs[i+1])/2,y),y+1),(X(xs[i+1],y)-2,y)],1.6,lt if j%2 else dk,'opacity=".5"',taper=(.8,.8)) for j in range(m) for y in [y0+(y1-y0)*(j+.6)/m]])
        a.add(brush([(-20,y1),(300,y1),(740,y1)],1+r_*.3,'#f7e3ae','opacity=".85"',taper=(1,1)))
    a.add(*[brush([(X(u,y),y) for y in (HZ+1,ys[6],ys[9])],2.2,'#f7e3ae','opacity=".7"',taper=(.2,1)) for u in xs])
    a.shade(B(-9,HZ,760,270),'#fff0b4',(300,HZ-10),(340,HZ+120),.75); a.shade(B(-9,HZ,760,290),'#8a5a3c',(0,430),(0,270),.55)
    for x,y,r_ in [(505,166,20),(40,238,17),(560,238,17),(268,318,20)]: d=E(x,y,r_*1.6,r_*.36); a.add(f'<path d="{d}" fill="#7d6a3c" transform="translate(1 2.4)"/>',fill(d,'#f8dda6')); a.shade(d,'#6f9aa8',(x+r_*1.8,0),(x-r_,0),.95)
    # ── the woods of Quebec, the great river and its bridge ──
    lk=curve([(566,140),(610,133),(700,131),(770,136),(742,146),(690,152),(620,151)]); wood=curve([(596,HZ-1),(700,HZ-2),(860,HZ-2),(1150,HZ-2),(1150,460),(-40,460),(-40,372),(120,352),(300,356),(450,336),(560,306),(600,262),(574,214),(610,176)])
    ridge(a,[(700,130),(770,114),(830,120),(900,100),(970,113),(1040,94),(1090,108),(1150,98)],140,'#8894a4','#7687a0','#dcb6a0'); a.add(fill(wood,'#8d9a68')); a.shade(wood,'#4d6652',(W,200),(520,300),.8); a.shade(wood,'#dcc47e',(-30,300),(520,350),.7,.0); a.add(fill(lk,'#f3d3a2')); a.shade(lk,'#7f9aa8',(770,0),(600,0),.9)
    rv=[(724,132),(760,141),(790,154),(800,176),(812,200),(900,196),(1000,190),(1150,180),(1150,262),(1040,268),(930,262),(830,248),(770,222),(742,186),(736,156)]; d=curve(rv); a.add(f'<path d="{d}" fill="#4b5a4c" transform="translate(0 -5)"/>',f'<path d="{d}" fill="#e4e0b8" opacity=".8" transform="translate(0 4)"/>',fill(d,'#7da3a8')); a.shade(d,'#3f7083',(0,275),(0,186),.85); a.shade(d,'#ffdca0',(760,130),(850,230),.9); 
    for _ in range(46):
        x,y=R(800,1100),R(200,256); 
        if inside(rv,x-16,y) and inside(rv,x+16,y): a.add(brush([(x-R(8,20),y),(x,y-1),(x+R(8,20),y)],1.6,C_(['#dfe8d6','#ffe0a8','#335f73']),'opacity=".7"'))
    PN=[('#4f7058','#2f4a4a','#9fb077'),('#5f7d58','#39564c','#b7bd7c'),('#44635a','#2b4348','#8ba57c')]
    for _ in range(330):
        x,y=R(590,1110),R(134,330); h=8+30*((y-126)/204)**.8
        if inside(rv,x,y+4) or inside(rv,x,y-h*.5) and y<300 and y>262 and random.random()<.8 or not inside([(620,130),(1130,130),(1130,340),(560,340),(620,262),(600,214)],x,y) or 628<x<756 and 180<y<304 or 750<x<835 and 226<y<312: continue
        if 805<x<1100 and 262<y<276: continue
        put(y,pine2,x,y,h*R(.85,1.2),C_(PN))
    # ── hills, one behind the other, and the Hudson between them ──
    # ── water ──
    sea=poly([(630,404),(690,398),(806,398),(910,384),(1150,420),(1150,1310),(-30,1310),(-30,900),(300,740),(560,600)]); a.add('<g id="harbour">')
    n0=len(a.body); a.add(fill(sea,'#6299a2')); a.shade(sea,'#264f66',(0,1300),(0,820),.9); a.shade(sea,'#ffd9a0',(560,360),(640,760),.85); a.shade(sea,'#9fc4bd',(540,760),(620,1010),.4,0)
    for _ in range(560):
        y=400+850*random.random()**.75; x=R(30,1090); k=near(y)
        if any(inside(q,x+e,y) for q in (JERSEY,STATEN,MANHATTAN,BROOKLYN) for e in (-16*k,16*k)): continue
        L=R(7,26)*k; a.add(brush([(x-L,y+R(-1,1)),(x,y-1.6*k),(x+L,y+R(-1,1))],2.6*k,C_(['#ffe2ae','#ffd08c','#f6e6c4'] if random.random()<.5-(y-400)/1300 else ['#a9cdca','#3f7488','#2e6077','#cfe2d6','#7fb0b4']),'opacity=".7"'))
    for d_,c,dk,lt in [(BRONX,'#a9a372','#7b7a5c','#dcc68c'),(JERSEY,'#bfae74','#86794f','#efd591'),(BROOKLYN,'#cda884','#8d6664','#e9c795'),(STATEN,'#8f9c62','#4f6850','#cdbf7e'),(MANHATTAN,'#d6bd98','#94798a','#f2d9ac')]:
        p=curve(d_); a.add(f'<path d="{p}" fill="none" stroke="#cfe6d8" stroke-width="15" opacity=".34" transform="translate(0 5)"/>',f'<path d="{p}" fill="none" stroke="#fdf0cf" stroke-width="5" opacity=".6" transform="translate(0 8)"/>',f'<path d="{p}" fill="#5b4848" transform="translate(0 6)"/>',fill(p,c)); xs_=[q[0] for q in d_]; x0,x1=max(min(xs_),0),min(max(xs_),W); a.shade(p,dk,(x1+20,0),(x0+(x1-x0)*.25,0),.75); a.shade(p,lt,(x0-10,0),(x0+(x1-x0)*.5,0),.75)
    it=a.body[n0:]; del a.body[n0:]; S.append((352,it)); a.body.pop()
    hud=bez((700,450),(716,408),(742,384),(738,362),(706,350),(696,336),(716,326),(728,318)); n1=len(a.body)
    a.add(fill(limb([(x,y+4) for x,y in hud],[118-112*(i/(len(hud)-1))**.5 for i in range(len(hud))]),'#5b5a48'),fill(limb(hud,[112-107*(i/(len(hud)-1))**.5 for i in range(len(hud))]),'#8fb3ae')); a.shade(limb(hud,[112-107*(i/(len(hud)-1))**.5 for i in range(len(hud))]),'#ffdfa6',(700,310),(720,440),.9); it=a.body[n1:]; del a.body[n1:]; S.append((351,it))
    HILL=[('#a3a860','#5f7a50','#efd98a'),('#8c9f60','#4f6e4e','#d9cc80'),('#b0ab66','#75804f','#f6df94'),('#7f9762','#48684e','#cdc47c')]
    def hill(a,x,y,w,h,t):
        c,d_,l=t; e=R(-.18,.18); g=curve([(x-w,y+3),(x-w*.72,y-h*.34),(x-w*(.36+e),y-h*.86),(x+w*e,y-h),(x+w*(.4+e),y-h*.7),(x+w*.76,y-h*.26),(x+w,y+4),(x+w*.4,y+10),(x-w*.4,y+10)]); ob(a,g,c,d_,(x+w,y),(x-w*.25,y-h*.6),l,(x-w,y-h),(x-w*.05,y-h*.4))
        for _ in range(int(w*.34)):
            u=R(-.85,.8); q=y-h*(1-abs(u)**1.7)*R(.05,.92); z=R(6,10); a.add(fill(E(x+u*w,q-z*.45,z*.42,z*.5,8),C_(['#4f6a4a','#5f7a4e','#7f9458','#8a7a45'])),fill(E(x+u*w-z*.1,q-z*.6,z*.24,z*.28,8),'#c9c47c','opacity=".7"'))
    for x,y,w,h in [(80,366,120,34),(240,372,130,30),(400,366,120,36),(560,362,120,34),(850,352,90,30),(960,350,120,40),(1070,358,110,36),(20,392,100,34),(160,400,120,36),(320,396,120,34),(480,398,120,40),(610,392,66,40),(656,372,60,30),(800,384,56,30),(900,382,90,36),(1010,384,110,42),(1110,392,80,34),(822,408,60,24),(944,408,64,22)]: S.append((353+y/1000,(lambda n:(hill(a,x,y,w,h,C_(HILL)),a.body[n:],a.body.__delitem__(slice(n,None)))[1])(len(a.body))))
    # ── New Jersey ──
    # the cliffs over the Hudson
    cl=bez((632,398),(612,450),(588,520),(570,590),(556,640))
    def cliffs(a):
        for x,y in cl: h=22*near(y)*1.3; a.add(brush([(x-8,y-h),(x-4,y-h*.4),(x-3+R(-1,1),y+7)],7,C_(['#a67a5a','#8d6452','#c39468']),taper=(.9,.8)),brush([(x-3,y-h*.9),(x,y-h*.3),(x+1,y+6)],2.6,'#5f4348','opacity=".7"'))
    put(396,cliffs)
    # the marshes, with a slow river
    mk=bez((300,752),(322,706),(384,684),(360,640),(410,606),(392,560),(430,524),(420,486),(452,452),(446,424)); marsh=limb(mk,[92-58*i/(len(mk)-1) for i in range(len(mk))])
    def marshes(a):
        a.add(fill(marsh,'#a3a263')); a.shade(marsh,'#d9b264',(280,0),(440,0),.8); a.add(fill(limb(mk,[17-12*i/(len(mk)-1) for i in range(len(mk))]),'#e9cd98'),fill(limb([(x+2,y+1) for x,y in mk],[10-7*i/(len(mk)-1) for i in range(len(mk))]),'#7fa7a6'))
        for x,y in mk[8:60:16]: a.add(brush([(x-34,y+6),(x-16,y+9),(x,y)],3,'#7fa7a6',taper=(.1,1)))
        for _ in range(150):
            i=random.randrange(len(mk)); x,y=mk[i][0]+R(-38,38),mk[i][1]+R(-6,6)
            if 9<abs(x-mk[i][0])<44*(1-i/len(mk)*.6): h=R(5,10); a.add(brush([(x,y),(x+1,y-h*.6),(x+3,y-h)],1.7,C_(['#6f7a45','#e6c676','#8a6a3c']),taper=(1,.1)))
    put(398,marshes)
    # fields, roads
    roads=[bez((-20,560),(120,540),(260,560),(380,540),(560,520)),bez((60,402),(110,520),(90,660),(150,790),(120,930)),bez((-20,740),(120,716),(240,700),(360,650),(550,642)),bez((250,392),(280,480),(240,600),(214,720),(214,860)),bez((336,920),(390,840),(450,760),(500,660),(540,560),(580,440))]
    def lanes(a):
        for x,y,w,h,c in [(40,436,96,44,'#d8bb6c'),(150,430,90,50,'#a9a763'),(150,590,74,52,'#d9b765'),(36,596,70,70,'#a6a260'),(34,800,86,50,'#cfae66'),(160,470,70,40,'#c99d58')]:
            q=[(x,y),(x+w,y-6),(x+w+8,y+h),(x-6,y+h+6)]; a.add(fill(poly(q),c)); a.add(*[brush([(x+w*j/8,y+2),(x+w*j/8,y+h*.5),(x-4+(w+12)*j/8,y+h)],1.6,'#7a6a40' if j%2 else '#f3dc9a','opacity=".5"',taper=(.6,.8)) for j in range(1,8)])
        for r_ in roads: a.add(brush([(x,y+1.6) for x,y in r_],7,'#6d5a48','opacity=".5"',taper=(.7,.9)),brush(r_,5,'#f0dcb0',taper=(.7,.9)))
    put(399,lanes)
    for x,y in ((540,700),(531,724),(520,746),(505,768),(486,790)): put(y,pier,x,y,27,9,9)
    put(806,block,466,800,34,17,('#b0604a','#6d3b42','#e0a878'),.6)
    put(806,block,480,785,9,34,('#d9a46c','#8a5a52','#f3d7a0'),.2)
    for x,y in ((96,876),(214,812)): put(y,tankfarm,x,y,.82)
    def stack(a,x,y,h): a.add(fill(poly([(x-3.4,y),(x-2,y-h),(x+2,y-h),(x+3.4,y)]),'#b06a50'),fill(poly([(x+.6,y),(x+.6,y-h),(x+2,y-h),(x+3.4,y)]),'#6d3b42'),*[fill(B(x-2.4,y-h+6+j*9,4.8,3.4),'#f3e2c4') for j in range(2)],*[fill(E(x+8+i*12,y-h-6-i*4,5+i*3.4,3.6+i*1.6),'#f6dfc2',f'opacity="{.62-i*.12:.2f}"') for i in range(5)])
    for x,y,h in ((170,868,52),(182,872,62),(196,868,46),(56,872,50)): put(y,stack,x,y,h)
    put(872,block,150,880,60,15,('#a5705a','#6b4146','#d6a680'),.4)
    # the bridge of Bayonne, an arch of steel
    def bayonne(a):
        x0,x1,y=262,340,948; at=lambda t:(x0+(x1-x0)*t,y-44*4*t*(1-t)); a.add(*[brush([(at(i/12)[0],y-10),at(i/12)],1.2,'#5d6a78',taper=(1,1)) for i in range(1,12)],brush([at(i/14) for i in range(15)],4.4,'#5d6a78',taper=(1,1)),brush([(u,v-3) for u,v in [at(i/14) for i in range(15)]],1.6,'#f3d8a8',taper=(1,1)),brush([(x0-26,y-8),(300,y-13),(x1+30,y-6)],4,'#d9c09a',taper=(1,1)))
    put(962,bayonne)
    # towns: houses that keep together, and woods between them
    M=[]; hold=[(438,770,46),(110,1082,46),(560,700,20)]; clear=lambda x,y:all(math.hypot(x-p,y-q)>r_ for p,q,r_ in hold)
    onroad=lambda x,y,m:min(far(r_[::3],x,y) for r_ in roads)<m
    towns=[(120,480,60),(80,694,54),(210,664,42),(330,560,50),(520,470,40),(480,590,48),(250,470,40),(392,800,46),(410,870,34),(320,860,26),(60,900,26),(30,520,36),(520,560,34),(340,450,44),(150,760,34)]
    for tx,ty,tr in towns:
        for _ in range(int(tr*1.3)):
            u,v=random.gauss(0,tr*.62),random.gauss(0,tr*.36); x,y=tx+u,ty+v; s=near(y)*1.02
            if not all(inside(JERSEY,x+e*s,y+f*s) for e,f in ((-14,0),(24,0),(0,6),(6,-18))) or far(mk[::3],x,y)<26 or onroad(x,y,7) or not clear(x,y) or any(abs(x-p)<21*s and abs(y-q)<12*s for p,q in M): continue
            if 80<x<250 and 780<y<890: continue
            M.append((x,y)); put(y,house,x,y,s,soft=.86)
        if tx in (120,330,392,480,80): put(ty+2,steeple,tx+8,ty+2,near(ty)*.95)
    k=t=0
    while k<150 and t<6000:
        t+=1; x,y=R(30,620),R(404,940); s=near(y)*.98
        if inside(JERSEY,x-9*s,y) and inside(JERSEY,x+10*s,y+3) and far(mk[::3],x,y)>34 and not onroad(x,y,8) and clear(x,y) and all(abs(x-p)>13*s or abs(y-q)>8*s for p,q in M) and not(80<x<260 and 790<y<890): M.append((x,y)); k+=1; put(y,tree,x,y,s,soft=.86)
    # ── the harbour ──
    way=bez((436,1016),(500,1010),(590,960),(650,890),(690,866)); W2=pts_on(way,30)
    put(860,lambda a:a.add(*[brush([p,q],3.4,'#fff3d6','opacity=".9"',taper=(1,1)) for p,q in list(zip(W2,W2[1:]))[::2]]))
    def isle(a,x,y,rx,ry): d=curve([(x-rx,y),(x-rx*.5,y-ry),(x+rx*.4,y-ry*.9),(x+rx,y-ry*.1),(x+rx*.6,y+ry*.8),(x-rx*.5,y+ry)]); a.add(f'<path d="{d}" fill="none" stroke="#fdf0cf" stroke-width="5" opacity=".6" transform="translate(0 5)"/>',f'<path d="{d}" fill="#5b4848" transform="translate(0 5)"/>',fill(d,'#a8a668')); a.shade(d,'#5f7752',(x+rx,0),(x-rx*.4,0),.8)
    put(790,isle,574,790,25,8); put(792,block,558,793,26,11,('#c98e6e','#7d4a4c','#e9c49a'),.5); [put(793,lambda a,x=x:a.add(fill(B(x,770,5,14),'#d9a878'),fill(E(x+2.5,770,4,4),'#5f8f80'))) for x in (560,578)]
    put(846,isle,500,850,50,13); 
    for x,y in ((462,850),(536,848),(526,858),(470,859)): put(y,tree,x,y,.75)
    put(853,liberty,500,853,1.02)
    put(880,isle,800,886,34,14)
    for x,y in ((778,884),(822,882),(812,892),(788,893)): put(y,tree,x,y,.85)
    put(888,lambda a:(block(a,794,888,14,8,('#c07a5e','#6d3b42','#e6b58c'),.5)))
    put(1017,lambda a:loose(a,'ferry',ferry,582,1016,.37))
    put(1018,lambda a:loose(a,'ferry',lambda a:(a.add(fill(curve([(446,1015),(520,1011),(712,1013),(716,1018),(600,1024),(500,1022)]),'#fffaf0')),a.add(*[brush([(440+i*12,1018+i%3*3),(456+i*12,1015+i%2*2),(476+i*12,1019+i%3*2)],3.4,C_(['#ffffff','#dcebe2'])) for i in range(21)]),a.add(''))))
    def adrift(y,name,f,*x): put(y,lambda a:loose(a,name,f,*x))
    adrift(925,'ship-1',ship,408,948,.62,'#7a3a36',1); adrift(1100,'ship-2',ship,600,1102,.86,'#3f5a6b',-1); adrift(842,'tug-1',tug,606,842,.8,-1); adrift(1056,'tug-2',tug,520,1062,1.0); adrift(912,'sail-1',sail,742,922,.85); adrift(935,'sail-2',sail,772,948,.7); adrift(690,'sail-3',sail,606,640,.5); adrift(560,'tug-3',tug,664,556,.55); adrift(700,'ship-3',ship,588,742,.4,'#33506d',-1); adrift(1160,'sail-4',sail,560,1150,1); adrift(1142,'sail-5',sail,640,1158,.86)
    for x,y,k in ((452,905,.4),(706,930,.42),(560,1060,.5),(660,1064,.42),(480,680,.32),(612,600,.26)): adrift(1300,'gulls',gull,x,y,k)
    # ── Manhattan ──
    for x,y,w,h in ((822,412,12,16),(842,410,13,20),(862,413,12,15),(790,430,11,16),(778,446,11,15)): put(y,block,x,y,w,h)
    for y in range(596,800,17): x=min(q[0] for q in bez(*MANHATTAN[2:9]) if abs(q[1]-y)<12); put(y,pier,x+4,y,-24*near(y),3,8*near(y)+1,True,C_(['#c08a68','#a8776a','#8fa39a']))
    for y in range(640,800,26): x=max(q[0] for q in bez(*MANHATTAN[11:18]) if abs(q[1]-y)<14); put(y,pier,x-4,y,17,3,7)
    pk=poly(PARK)
    def park(a): a.add(fill(pk,'#7f945a')); a.shade(pk,'#48644c',(880,0),(770,0),.85); a.shade(pk,'#d0c077',(750,0),(820,0),.7); d=E(840,437,15,5); a.add(fill(d,'#efcf98')); a.shade(d,'#5f93a0',(856,0),(826,0),.95); a.add(brush([(770,508),(800,470),(806,428)],2.6,'#efdcae',taper=(1,.7)),brush([(768,470),(815,462),(866,474)],2.4,'#efdcae',taper=(1,1)))
    put(424,park); shop5=(754,758); hotel=(724,612)
    def free(x,y,w,h):
        if inside(PARK,x,y) or inside(PARK,x+w,y) or inside(PARK,x+w/2,y-h*.6) and y<560: return False
        (p,q),(u,v)=shop5,hotel
        if p-40<x+w*1.3 and x<p+50 and (q-88<y<=q+4 or q<y-h*1.12<q+3 or q<y<q+h*1.12+3): return False
        if u-44<x+w*1.3 and x<u+58 and (v-118<y<=v+4 or v<y<v+h*1.12+3): return False
        return True
    for r_ in range(27):
        y=852-r_*17.4*(.72+.28*near(852-r_*17)); s=near(y)
        x=600+R(0,8)
        while x<905:
            w=R(12,19)*s; down=y>775; mid=560<y<680; h=(R(34,72) if down else R(26,56) if mid else R(16,30) if y>680 else R(13,26))*s
            if inside(MANHATTAN,x-2,y+3) and inside(MANHATTAN,x+w+7,y+2) and inside(MANHATTAN,x+w/2,y-4) and free(x,y,w,h): put(y,block,x,y,w,h,None,.45,random.random()<.28)
            x+=w*1.42+R(0,2)
    # towers with a name: the twins, Empire State, Chrysler
    def twin(a,x,y,h):
        a.add(fill(B(x,y-h,19,h),'#dcc7ae'),fill(poly([(x+19,y),(x+28,y-6),(x+28,y-h-6),(x+19,y-h)]),'#6f6480'),fill(poly([(x,y-h),(x+19,y-h),(x+28,y-h-6),(x+9,y-h-6)]),'#fff0cc')); a.add(*[brush([(x+2.6+i*2.8,y-h+2),(x+2.6+i*2.8,y-h/2),(x+2.6+i*2.8,y)],1,'#8d7a88',taper=(1,1)) for i in range(6)],fill(rects([(x+1.2+C_(range(6))*2.8,y-R(6,h-6),1.8,2.6) for _ in range(34)]),WIN),*[fill(B(x,y-h*z,19,2),'#8d7a88') for z in (.34,.68)],fill(B(x,y-h,1.6,h),'#fff3d2'))
    put(818,twin,656,818,142); put(832,twin,682,832,140); put(832,lambda a:a.add(brush([(669,670),(669,656),(669,640)],2,'#5d5068',taper=(1,.2))))
    def spire(a,x,y,k,c,d,t,tip): 
        for w,h,z in ((22,40,0),(17,34,38),(12,20,70)): block(a,x-w/2*k,y-z*k,w*k,h*k,(c,d,t),.6,dep=.34)
        a.add(fill(poly([(x-4*k,y-90*k),(x-2*k,y-104*k),(x+3*k,y-104*k),(x+5*k,y-90*k)]),t),fill(poly([(x-1.4*k,y-104*k),(x+.4*k,y-(126 if tip else 134)*k),(x+2.2*k,y-104*k)]),d))
    put(700,spire,690,706,.95,'#e0cba8','#7d6a7c','#fbe9c2',1); put(650,spire,822,652,.86,'#c9c0b4','#6a6480','#f3ead2',0)
    for x,y,w,h in ((716,838,15,62),(738,848,16,50),(764,846,15,56),(788,828,14,44),(732,818,16,46),(772,820,14,48)): put(y,block,x,y,w,h,None,.55)
    put(856,lambda a:(a.add(fill(B(688,853,24,8),'#7fa08c'),fill(B(688,853,24,2.4),'#f6e2b4'),fill(rects([(691+i*5,857,3,4) for i in range(4)]),'#33293a'))))
    for x,y in ((672,848),(720,856),(734,855),(660,836)): put(y+2,tree,x,y,.72)
    for _ in range(62):
        x,y=R(756,878),R(426,512)
        if inside(PARK,x-3,y) and inside(PARK,x+4,y) and math.hypot((x-826)/62,(y-475)/27)>1 and math.hypot(x-840,(y-437)*2)>20: put(y,tree,x,y,R(.62,.8))
    # ── across the East River ──
    put(600,suspension,(856,588),(954,602),26,'#9a8e90','#5d5468',False,.55,(.24,.76),16)
    put(792,suspension,(812,792),(926,806),38,'#6f8f9c','#46606f',False,.8,(.2,.8),20)
    put(842,suspension,(784,834),(910,868),44,'#d9b48c','#8a6668',True,.8,(.2,.8),22)
    def lawns(a):
        for d in (curve([(930,1010),(990,990),(1040,1004),(1030,1048),(970,1062),(924,1046)]),curve([(1010,556),(1060,540),(1110,552),(1100,588),(1030,592)])): a.add(fill(d,'#8f9c60')); a.shade(d,'#566f50',(1060,0),(940,0),.8)
    put(400,lawns); av=[bez((880,892),(950,872),(1040,840),(1150,820)),bez((742,1064),(860,1070),(1000,1090),(1150,1080)),bez((960,566),(1000,700),(960,860),(900,1000),(860,1180),(850,1300)),bez((1150,640),(1040,650),(930,690)),bez((1060,440),(1090,640),(1060,860),(1080,1080),(1050,1300))]
    put(401,lambda a:[a.add(brush([(x,y+1.6) for x,y in r_],8,'#6d4f52','opacity=".5"',taper=(.8,1)),brush(r_,5.6,'#f3dcb4',taper=(.8,1))) for r_ in av])
    y=486
    while y<1254:
        s=near(y)*.92; x=690+R(0,20)
        while x<1110:
            n=C_([3,4,5,6]); w=n*11*s; ok=lambda n:all(inside(BROOKLYN,x+e,y+f) for e in (-3,n*5.5*s,n*11*s+9*s) for f in (4,-18*s)) and min(far(r_[::2],x+q*11*s,y-6*s) for r_ in av for q in range(0,n+1))>9 and not any(math.hypot((x+q*11*s-p)/u,(y-6-v)/z)<1 for q in range(n+1) for p,v,u,z in ((980,1026,66,46),(1060,567,64,36),(745,1090,1,1),(930,480,40,40)))
            while n>1 and not ok(n): n-=1
            if n>1:
                if random.random()<.13 and n>2: put(y,block,x,y,24*s,R(30,46)*s,C_(FACES[:5]),.5,True,soft=.8); x+=34*s
                else: put(y,row,x,y,n,s,soft=.8); x+=n*11*s+R(9,20)*s
                if random.random()<.8: put(y+2,tree,x-4*s,y+3,s*.72)
            else: x+=9*s
        y+=31*near(y)
    for _ in range(40):
        x,y=C_([(R(930,1036),R(996,1058)),(R(1014,1106),R(548,590))]); 
        if math.hypot(x-985,(y-1030)*1.6)>16: put(y,tree,x,y,near(y)*.8)
    put(1032,lambda a:(a.add(fill(E(985,1030,21,6),'#efcf98')),a.shade(E(985,1030,21,6),'#4f8494',(1008,0),(970,0),.95)))
    for x,y in ((905,960),(1046,760),(960,1168),(1020,690),(812,1130)): put(y+1,steeple,x,y,near(y)*1.02,'#e0bf9c','#8f6464')
    put(910,lambda a:(a.add(fill(B(1070,872,30,34),'#8d7a80'),fill(B(1086,872,14,34),'#5d5068'),fill(E(1085,872,15,5),'#d9c4aa'),*[brush([(1070+i*7.5,874),(1070+i*7.5,890),(1070+i*7.5,906)],1.1,'#4f4458',taper=(1,1)) for i in range(5)])))
    for x,y in ((768,1040),(792,1002),(816,964),(712,1108),(720,1068),(846,934)): put(y,pier,x+4,y,-26,7,10,True,C_(['#b9785c','#9c8a88']))
    # the bridge over the Narrows, the last thing before the open sea
    put(1262,suspension,(452,1222),(790,1216),88,'#c3d0c4','#3f5a6c',False,.82,(.2,.72),34,(.22,.66))
    # ── the north shore: the Bronx ──
    for _ in range(60):
        x,y=R(900,1106),R(392,462)
        if inside(BRONX,x-4,y+3) and inside(BRONX,x+16,y+2) and math.hypot(x-930,y-480)>40: put(y,*((block,x,y,R(9,13),R(10,20)) if random.random()<.5 else (tree,x,y,.6)))
    # ── Staten Island ──
    lane=bez((436,1012),(380,1046),(330,1100),(372,1160),(330,1206),(180,1216),(60,1236),(-20,1240)); lane2=bez((330,1100),(200,1036),(90,1034),(-20,1060)); lane3=bez((180,1216),(140,1150),(60,1130),(-20,1140))
    def lanes2(a):
        for x,y,r0,r1 in ((90,1180,150,60),(380,1120,90,70),(170,1050,170,46)): d=curve([(x-r0,y+r1*.4),(x-r0*.5,y-r1*.5),(x,y-r1*.7),(x+r0*.6,y-r1*.35),(x+r0,y+r1*.5),(x,y+r1*.8)]); a.shade(d,'#4f6c4c',(x+r0,y+r1*.3),(x-r0*.3,y-r1*.3),.7); a.shade(d,'#ddc983',(x-r0,y-r1*.4),(x-r0*.1,y),.6)
        for r_ in (lane3,lane2,lane): a.add(brush([(x,y+2) for x,y in r_],10,'#4b4a3c','opacity=".5"',taper=(.8,1)),brush(r_,7.4,'#f0dcb0',taper=(.8,1)))
    put(960,lanes2)
    def terminal(a):
        a.add(fill(poly([(396,1012),(446,1012),(452,1006),(404,1004)]),'#5b4848')); block(a,398,1012,44,17,('#c98a5e','#7d4a4c','#e9c090'),.7,dep=.3); block(a,404,995,12,34,('#e0bf94','#8f6a68','#f7e0b2'),.0,dep=.6); a.add(fill(poly([(402,961),(413,944),(421,956)]),'#5f8f80'),fill(E(410,971,4,4),'#fff6dc'),brush([(410,971),(410,968.4)],1,INK_,taper=(1,1)),brush([(410,971),(412.4,972)],1,INK_,taper=(1,1)))
    put(1013,terminal)
    M2=[]; nl=lambda x,y,m:min(far(r_[::2],x,y) for r_ in (lane,lane2,lane3))<m; sh=lambda x,y,m=0:148-m<x<322+m and 1026<y<1206+m*.4
    k=t=0
    while k<34 and t<5000:
        t+=1; x,y=R(30,480),R(986,1246); s=near(y)*1.16
        if all(inside(STATEN,x+e,y+f) for e,f in ((-14,0),(30,3),(0,-16))) and not nl(x,y-2,13) and not nl(x+12,y-2,11) and nl(x,y,40) and not sh(x,y,16) and clear(x,y) and all(abs(x-p)>34 or abs(y-q)>19 for p,q in M2) and not(385<x<470 and y<1030): M2.append((x,y)); k+=1; put(y,house,x,y,s)
    k=t=0
    while k<150 and t<9000:
        t+=1; x,y=R(28,500),R(976,1252); s=near(y)*R(.95,1.2)
        if inside(STATEN,x-9,y) and inside(STATEN,x+11,y+4) and not nl(x,y,11) and not sh(x,y,8) and all(abs(x-p)>15 or abs(y-q)>7 for p,q in M2) and not(385<x<470 and y<1026) and math.hypot(x-110,y-1082)>30: M2.append((x,y)); k+=1; put(y,tree,x,y,s)
    put(1092,steeple,352,1092,1.05); 
    # ── the places ──
    def dress_shop(a,x,y):
        K=1.42; P=lambda *p:[(x+u*K,y+v*K) for u,v in p]; r4=lambda u,v,w,h:poly(P((u,v),(u+w,v),(u+w,v+h),(u,v+h)))
        a.shade(poly(P((-50,2),(54,2),(96,16),(-20,16))),'#262033',(0,y),(0,y+22*K),.9); a.add(fill(poly(P((50,0),(50,-106),(70,-118),(70,-10))),'#5f3a42'),fill(poly(P((-50,-106),(50,-106),(70,-118),(-28,-118))),'#caa07a'))
        ob(a,r4(-50,-106,100,106),'#b0644c','#6d3340',(x+56*K,0),(x-20*K,0),'#e39a68',(x-54*K,0),(x-10*K,0)); a.add(*[brush(P((R(-48,30),v),(0,v+.3),(R(0,48),v)),1,'#7d4040','opacity=".4"') for v in range(-102,-68,4)],fill(r4(-52,-109,104,5),'#f3dcae'))
        for u in (-36,-7,22): a.add(fill(r4(u-1.4,-99.4,16.8,20.8),'#f3dcae'),fill(r4(u,-98,14,18),WIN if u!=22 else '#5a4458'),fill(r4(u+6.3,-98,1.4,18),'#f3dcae'),fill(r4(u,-90,14,1.3),'#f3dcae'),fill(poly(P((u,-98),(u+5,-98),(u+2,-88),(u,-82))),'#f3ead8','opacity=".8"'))
        a.add(fill(r4(-50,-72,100,72),'#24504a'),fill(r4(-42,-56,62,48),'#f4c57c')); a.glow(P((-10,-34))[0],56,'#fff6d8',1,46); a.add(fill(poly(P((-42,-56),(-34,-56),(-36,-30),(-40,-8),(-42,-8))),'#a83f48'),fill(poly(P((20,-56),(12,-56),(14,-30),(18,-8),(20,-8))),'#8c3040'),fill(r4(25,-54,18,54),'#8c3436'),fill(r4(28,-50,12,26),'#ffe0a0'),fill(E(*P((40,-20))[0],1.8),'#f6dca6'))
        d=curve(P((-15,-36),(-20,-24),(-29,-12),(-31,-8),(-11,-6.5),(9,-8),(7,-12),(-2,-24),(-7,-36))); ob(a,d,'#fffdf6','#cbb2ac',(x+10*K,0),(x-14*K,0)); a.add(fill(curve(P((-17,-51),(-11,-47),(-5,-51),(-4,-43),(-7,-35),(-15,-35),(-18,-43))),'#fffdf6'),brush(P((-17,-50),(-21,-42),(-20,-34)),4.4*K*.8,'#fffdf6',taper=(1,.8)),brush(P((-5,-50),(-1,-42),(-2,-34)),4.4*K*.8,'#f0e2dc',taper=(1,.8)),*[brush(P((-13+i*2.4,-33),(-17+i*4.4,-20),(-24+i*7.4,-9)),1.3,'#d6bfb8') for i in range(4)],brush(P((-11,-55),(2,-44),(13,-8)),2,'#ffffff','opacity=".8"'),fill(E(*P((-11,-54))[0],3.4),'#caa07a'))
        a.add(*[fill(E(*P((-30+i*7.4,-8.4))[0],2.4),'#fff6e4') for i in range(6)],*[fill(poly(P((-54+i*12,-72),(-42+i*12,-72),(-43.4+i*12.3,-56),(-56+i*12.3,-56))),'#a83f48' if i%2 else '#fbeccb') for i in range(9)],*[fill(E(*P((-49.6+i*12.3,-56))[0],6.1*K,3.2*K,8),'#a83f48' if i%2 else '#fbeccb') for i in range(9)],fill(r4(-54,-76,108,5),'#7fa492'),brush(P((-44,-4),(-10,-4),(20,-4)),2.6,'#7fa492',taper=(1,1)))
        a.add(fill(E(*P((62,1))[0],9,3),'#262033','opacity=".5"'),brush(P((62,0),(62,-24),(62,-50)),3.4,'#2b2433',taper=(1,.8)),fill(poly(P((58,-50),(66,-50),(64.6,-61),(59.4,-61))),WIN)); a.glow(P((62,-55))[0],26,'#ffe6a4',.9)
    put(1202,dress_shop,234,1194)
    def fortune(a):
        x,y=shop5; a.shade(poly([(x-30,y+2),(x+34,y+2),(x+56,y+12),(x-10,y+12)]),'#262033',(0,y),(0,y+14),.9); a.add(fill(poly([(x+34,y),(x+34,y-92),(x+48,y-101),(x+48,y-8)]),'#2b1c38'),fill(poly([(x-34,y-92),(x+34,y-92),(x+48,y-101),(x-19,y-101)]),'#b98a9a')); ob(a,B(x-34,y-92,68,92),'#7a4a70','#3d2348',(x+38,0),(x-14,0),'#b5738a',(x-38,0),(x-8,0))
        a.add(fill(B(x-36,y-95,72,6),'#e2b79c'),*[fill(B(x-27.6+i*20,y-84.6,15.2,19.2),'#e2b79c') for i in range(3)],*[fill(B(x-26+i*20,y-83,12,16),'#ffd98a' if i==1 else '#33213f') for i in range(3)],fill(B(x-38,y-61,76,6),'#e2b79c'),fill(B(x-28,y-54,56,50),'#2b1730')); a.glow((x,y-28),38,'#ff9fb0',1); a.add(fill(B(x-4,y-28,8,22),'#fff6e2'),fill(curve([(x,y-48),(x+6,y-37),(x,y-29),(x-6,y-37)]),'#ffce62'),fill(curve([(x,y-42),(x+3,y-36),(x,y-31),(x-3,y-36)]),'#fff8dc'),*[brush([(x+s*27,y-54),(x+s*17,y-32),(x+s*26,y-5)],10,c,taper=(1,1)) for s,c in ((-1,'#cf5f86'),(1,'#a8456f'))],brush([(x-28,y-52),(x,y-46),(x+28,y-52)],7,'#cf5f86',taper=(1,1)),brush([(x-14,y-6),(x,y-7),(x+14,y-6)],3,'#e2b79c',taper=(1,1)))
    put(764,fortune)
    def plaza(a):
        x,y=hotel; a.shade(poly([(x-40,y+2),(x+42,y+2),(x+66,y+13),(x-10,y+13)]),'#262033',(0,y),(0,y+15),.9); a.add(fill(poly([(x+36,y),(x+36,y-86),(x+54,y-97),(x+54,y-9)]),'#7d6a80')); ob(a,B(x-36,y-86,72,86),'#f6e9cf','#bda193',(x+42,0),(x-8,0),'#fffaf0',(x-40,0),(x-10,0))
        a.add(fill(poly([(x+40,y-85),(x+30,y-118),(x+46,y-126),(x+57,y-97)]),'#2b5150')); ob(a,poly([(x-41,y-85),(x-29,y-118),(x+30,y-118),(x+41,y-85)]),'#6fa390','#2f625c',(x+42,0),(x-14,0),'#c4d6a4',(x-44,0),(x-12,0)); a.add(*[fill(poly([(x+u-9,y-112),(x+u,y-138),(x+u+9,y-112)]),c) for u,c in ((-28,'#6fa390'),(29,'#3f766c'))],*[fill(poly([(x+u-5,y-93),(x+u-5,y-102),(x+u,y-108),(x+u+5,y-102),(x+u+5,y-93)]),'#fbeccb') for u in (-15,0,15)],*[fill(B(x+u-2.4,y-101,4.8,7),WIN) for u in (-15,0,15)])
        for r_ in range(6): a.add(*[fill(B(x-31+i*10.6,y-80+r_*12.6,5.6,8.2),C_(['#6c6484','#6c6484','#867a94','#e6bd84'])) for i in range(6)])
        a.add(fill(B(x-38,y-85,76,3.4),'#fffaf0'),fill(B(x-38,y-21,76,2.6),'#fffaf0'),fill(B(x-9,y-14,18,14),'#5b3a38')); a.glow((x+15,y-63),32,'#ffd36e',1); a.add(fill(B(x+9.6,y-69,10,12.4),'#fff7cc'),fill(B(x+14,y-69,1.2,12.4),'#c78a3e'),brush([(x-34,y-138),(x-28,y-144),(x-20,y-141)],0.1,'#fff'))
    put(618,plaza)
    def wollman(a):
        x,y=826,476; rk=curve([(x-54,y),(x-40,y-16),(x-4,y-21),(x+38,y-16),(x+54,y-1),(x+38,y+15),(x-2,y+20),(x-42,y+14)]); a.add(f'<path d="{rk}" fill="#2f4840" transform="translate(3 6)"/>',f'<path d="{rk}" fill="none" stroke="#f3dcae" stroke-width="5"/>'); ob(a,rk,'#f7faf4','#a5c3d2',(x+60,0),(x-14,0),'#ffe8bd',(x-60,0),(x-10,0)); a.add(*[brush([(x+R(-40,-6),y+R(-10,10)),(x+R(-5,5),y+R(-12,12)),(x+R(6,40),y+R(-10,10))],1,'#9ab6c4','opacity=".8"') for _ in range(9)])
        P=[]
        while len(P)<22:
            u,v=R(-44,44),R(-13,14)
            if (u/48)**2+(v/16)**2<1 and all(abs(u-p)>6 or abs(v-q)>7 for p,q in P): P.append((u,v))
        for i,(u,v) in enumerate(sorted(P,key=lambda p:p[1])): n=len(a.body); c=C_(['#a83f48','#33405a','#3f5f64','#c0793e','#5b3a5a','#d9a03c']); f=C_((-1,1)); a.add(brush([(x+u-3*f,y+v+1),(x+u,y+v-3),(x+u,y+v-6)],2,INK_,taper=(.7,1)),brush([(x+u,y+v-4),(x+u+.6*f,y+v-7),(x+u+1*f,y+v-10)],4.6,c,taper=(.9,.9)),fill(E(x+u+1.4*f,y+v-12.4,2.1,2.3,8),'#e3ae84')); loose(a,f'skaters-{i%3+1}',lambda a,it=a.body[n:]:a.add(*it)); del a.body[n:]
        for u,v in ((-58,2),(58,-2),(-22,-20),(26,-19)): a.add(brush([(x+u,y+v),(x+u,y+v-10),(x+u,y+v-20)],1.6,INK_,taper=(1,1)),fill(E(x+u,y+v-21,2.6),'#fff0c0')); a.glow((x+u,y+v-21),11,'#ffe6a4',.9)
    put(502,wollman)
    # the railway: along the Hudson, over the hills, to the prairie
    main=bez((806,404),(822,366),(792,330),(700,314),(610,304),(536,284),(470,258),(376,234),(284,219)); br=bez((470,258),(372,268),(210,254),(90,270),(-20,274)); put(396.5,lambda a:(track(a,main,8,4.4),track(a,br,6,7)))
    def poles(a):
        L=[(x+4,y-7) for x,y in pts_on(br,11)][:10]; T=[(x,y-25) for x,y in L]
        for (x,y),(u,v) in zip(L,T): a.add(brush([(x,y),(x,y-14),(x,y-29)],1.9,'#5b4030',taper=(1,.8)),brush([(x-5,y-25.6),(x+5,y-25)],1.6,'#5b4030',taper=(1,1)))
        for (x0,y0),(x1,y1) in zip(T,T[1:]): a.add(brush([(x0,y0),((x0+x1)/2,(y0+y1)/2+5),(x1,y1)],.9,'#4a3a40','opacity=".8"',taper=(1,1)))
    put(396.4,poles)
    def train(a):
        q=pts_on(bez((700,314),(610,304),(536,284)),22); 
        for i,c,d in [(3,'#6f7f86','#454f60'),(5,'#6f7f86','#454f60'),(7,'#6f7f86','#454f60'),(9,'#8c3436','#5a2230')]:
            (x0,y0),(x1,y1)=q[21-i-2],q[21-i]; x0,x1=x0+1,x1-1; X0,X1,Y0,Y1=x0,x1,y0,y1
            if X0>X1: X0,X1,Y0,Y1=X1,X0,Y1,Y0
            a.add(fill(poly([(X0,Y0),(X1,Y1),(X1,Y1-12),(X0,Y0-12)]),c),fill(poly([(X0,Y0),(X1,Y1),(X1,Y1-3),(X0,Y0-3)]),d),fill(poly([(X0,Y0-12),(X1,Y1-12),(X1+2,Y1-16),(X0+2,Y0-16)]),'#f0dcb4'),*[fill(B(X0+2+j*(X1-X0-3)/4,(Y0+Y1)/2-9.6,2.6,3.4),WIN) for j in range(4)])
    put(396.6,lambda a:loose(a,'train',train))
    def signal(a):
        x,y=484,258; a.add(fill(E(x+3,y,9,3),'#4b3440','opacity=".5"'),brush([(x,y),(x,y-42),(x,y-84)],5.4,INK_,taper=(1,.8)),*[brush([(x-4,y-8-j*9),(x+4,y-8-j*9)],1.4,INK_,taper=(1,1)) for j in range(7)],fill(poly([(x+1,y-79),(x+38,y-91),(x+40,y-81),(x+3,y-69)]),'#d2442f'),fill(poly([(x+27,y-87.4),(x+31,y-88.7),(x+33,y-78.6),(x+29,y-77.4)]),'#fff3da'),fill(poly([(x-1,y-55),(x-36,y-55),(x-36,y-45),(x-1,y-45)]),'#fbeccb'),fill(poly([(x-29,y-55),(x-25,y-55),(x-25,y-45),(x-29,y-45)]),INK_),fill(E(x,y-88,5),'#ffce62')); a.glow((x,y-88),22,'#ffe08c',1)
        a.add(fill(B(x+17,y-15,20,14),'#a5553f'),fill(poly([(x+14,y-14),(x+27,y-24),(x+40,y-14)]),'#54383e'),fill(B(x+21,y-11,5,5),WIN),fill(B(x+30,y-11,5,10),'#54383e'))
    put(396.7,signal)
    # Maidstone: its elevators, its church, a wedding coming out of it, and the rink
    def town(a):
        a.shade(E(150,218,150,16),'#7a5232',(0,206),(0,236),.8); [house(a,x,y,.8) for x,y in ((40,196),(152,190),(262,192),(286,200))]; elevator(a,72,214,1.12,'#b04a38','#5f2630','#f0905a'); elevator(a,132,212,.9,'#ead2ac','#8f7272','#fff2cc'); [tree(a,x,y,.8) for x,y in ((172,208),(276,216),(28,216))]
        x,y=222,218; K=1.16; P=lambda *p:[(x+u*K,y+v*K) for u,v in p]; a.add(fill(poly(P((24,0),(24,-34),(46,-42),(46,-8))),'#a08a94'),fill(poly(P((0,-54),(27,-33),(50,-41),(22,-62))),'#5d5068')); ob(a,poly(P((-24,0),(-24,-34),(0,-53),(24,-34),(24,0))),'#fffaf0','#c4aea6',(x+30*K,0),(x-6*K,0)); a.add(brush(P((-27,-32),(-12,-44),(0,-54)),5,'#7d7088',taper=(1,1)),fill(poly(P((-7,-48),(-7,-78),(7,-78),(7,-48))),'#fffaf0'),fill(poly(P((2,-48),(2,-78),(7,-78),(7,-48))),'#c4aea6'),fill(poly(P((-10,-77),(0,-108),(10,-77))),'#5d5068'),fill(poly(P((-10,-77),(0,-108),(-2,-77))),'#8d7f94'),fill(curve(P((-3,-60),(-3,-68),(0,-71),(3,-68),(3,-60))),'#4a3a40'),fill(curve(P((-7,0),(-7,-18),(0,-25),(7,-18),(7,0))),'#ffce7a'),*[fill(curve(P((u-2.4,-10),(u-2.4,-21),(u,-25),(u+2.4,-21),(u+2.4,-10))),'#7fa0a8') for u in (-15.5,15.5)])
        a.add(fill(curve(P((-3,15),(3,0),(6,-8),(10,-8),(13,0),(20,15),(8,17))),'#ffffff'),brush(P((8,-14),(16,-3),(30,13)),4.4,'#ffffff','opacity=".9"',taper=(.6,1)),fill(E(*P((8,-12))[0],4),'#e3ae84'),brush(P((5,-15),(8,-17),(12,-13)),3.4,'#fff'),brush(P((-6,15),(-6,3),(-5,-7)),8.6,INK_,taper=(.9,1)),fill(E(*P((-5,-12))[0],4),'#e3ae84'),brush(P((-9,-14),(-5,-17),(-1,-14)),3.2,'#5b3a2a',taper=(1,1)),*[fill(E(x+R(-34,36),y+R(-26,14),1.5,1.5,6),C_(['#fff','#ffd9c4'])) for _ in range(16)])
        for u,c in ((-26,'#a83f48'),(-34,'#4f7682'),(36,'#d9a03c')): a.add(brush(P((u,14),(u,6),(u,-1)),7,c,taper=(1,.8)),fill(E(*P((u,-5))[0],3.2),'#e3ae84'),brush(P((u-3,-6),(u,-9),(u+3,-6)),2.6,'#5b3a2a',taper=(1,1)))
    put(236,town)
    def rink(a):
        x,y=350,180; K=1.0; P=lambda *p:[(x+u*K,y+v*K) for u,v in p]; rk=curve(P((-62,0),(-46,-19),(0,-25),(48,-19),(64,0),(46,19),(0,25),(-48,18))); a.add(f'<path d="{rk}" fill="#6d4a30" transform="translate(3 7)"/>',f'<path d="{rk}" fill="#c79a62" stroke="#c79a62" stroke-width="8"/>'); ob(a,rk,'#fbfbf2','#9fc0d0',(x+70,0),(x-20,0),'#ffe6b0',(x-70,0),(x-14,0)); a.add(*[brush(P((R(-46,-20),R(-9,12)),(R(-10,10),R(-14,14)),(R(20,48),R(-9,12))),1.3,'#8fb0c0','opacity=".8"') for _ in range(8)])
        a.add(*[brush(P((p,2),(p+1,-28),(p,-58)),4,'#5b4030',taper=(1,1)) for p in (-66,68)],brush(P((-66,-56),(0,-40),(68,-56)),1.7,'#5b4030',taper=(1,1))); L=[P((-55+i*18.6,-54+13.4*math.sin((i+.6)/7*math.pi)))[0] for i in range(7)]; [a.glow(q,11,'#ffe6a4',.8) for q in L[::2]]; a.add(*[fill(E(*q,3.4),'#ffdf8c') for q in L])
        for u,v,c,c2,hr in [(16,8,'#d99a3c','#8a5a2a','#c98a4a'),(-18,11,'#3f5f7c','#24384e','#4a3028')]: n=len(a.body); a.add(brush(P((u-1,v-8),(u-9,v-1),(u-17,v+1)),3.8,c2,taper=(1,.7)),brush(P((u,v-8),(u+4,v-3),(u+3,v+5)),4,c2,taper=(1,.7)),brush(P((u-1,v-6),(u+2,v-15),(u+6,v-23)),9.6,c,taper=(.8,.9)),brush(P((u+5,v-20),(u+13,v-16),(u+20,v-18)),3.4,c,taper=(1,.7)),brush(P((u+3,v-19),(u-6,v-15),(u-13,v-18)),3.4,c,taper=(1,.7)),fill(E(*P((u+8,v-28))[0],4.6),'#e8bd96'),brush(P((u+12,v-31),(u+6,v-34),(u+1,v-29)),4.4,hr,taper=(.7,.8))); loose(a,'skater-gold' if u>0 else 'skater-blue',lambda a,it=a.body[n:]:a.add(*it)); del a.body[n:]
    put(206,rink)
    # farms of the plain
    def farm(a,x,y,s):
        a.add(fill(poly([(x,y),(x,y-13*s),(x+5*s,y-20*s),(x+12*s,y-23*s),(x+19*s,y-20*s),(x+24*s,y-13*s),(x+24*s,y)]),'#b04a38'),fill(poly([(x+24*s,y),(x+24*s,y-13*s),(x+42*s,y-17*s),(x+42*s,y-5*s)]),'#6d2f36'),fill(poly([(x+12*s,y-24*s),(x+25*s,y-13*s),(x+43*s,y-17*s),(x+30*s,y-28*s)]),'#6d5a6b'),fill(B(x+8*s,y-9*s,8*s,9*s),'#f3dcae'),fill(B(x+46*s,y-22*s,8*s,21*s),'#d9c9ae'),fill(E(x+50*s,y-22*s,4*s,4*s),'#8d7f8c')); [tree(a,x+u*s,y+1,.7*s) for u in (-9,-16,60)]
    for x,y,s in ((520,150,.5),(18,158,.5),(330,322,.95),(90,332,.95),(200,300,.8)): put(y,farm,x,y,s)
    def windmill(a,x,y,k): a.add(*[brush([(x+u*k,y),(x+u*.5*k,y-20*k),(x,y-42*k)],1.6,'#5b4030',taper=(1,1)) for u in (-7,7)],*[brush([(x-5*k+j*k,y-8*k-j*9*k),(x+5*k-j*k,y-8*k-j*9*k)],1.1,'#5b4030',taper=(1,1)) for j in range(4)],*[brush([(x,y-42*k),(x+math.cos(t*.785)*13*k,y-42*k+math.sin(t*.785)*13*k)],4*k,'#fbeccb' if t%2 else '#d9b98c',taper=(.2,1)) for t in range(8)])
    put(326,windmill,404,330,.95); put(168,windmill,556,172,.6)
    for x,y in ((470,316),(488,320),(440,326),(150,322),(166,326),(276,336)): put(y,tree,x,y,.85)
    # the bridge at Kahnawake, over the great river, with the children on it
    def bridge(a):
        x0,x1,y=836,1086,206
        for p in (858,961,1066): ob(a,poly([(p-9,y+46),(p-7,y),(p+7,y),(p+10,y+46)]),'#d3bd9e','#74646e',(p+12,0),(p-4,0)); a.add(brush([(p-16,y+47),(p,y+49),(p+20,y+47)],3,'#eef2e6'))
        mid=961
        for s0,s1 in ((x0+4,mid),(mid,x1)):
            m=(s0+s1)/2; tp=bez((s0,y-8),(s0+22,y-40),(m,y-58),(s1-22,y-40),(s1,y-8),n=8); q=pts_on(tp,10); 
            for o,c,c3 in ((5,'#5a2f36','#5a2f36'),(0,'#a5503c','#8d4438')):
                a.add(brush([(u+o,v-o*.7) for u,v in tp],6.4,c,taper=(1,1)))
                for i in range(9): b0=s0+(s1-s0)*(i+.5)/9; a.add(brush([(q[i][0]+o,q[i][1]-o*.7),(b0+o,y-o*.7)],2.5,c3,taper=(1,1)),brush([(b0+o,y-o*.7),(q[i+1][0]+o,q[i+1][1]-o*.7)],2.5,c3,taper=(1,1)))
            a.add(brush([(u,v-2.4) for u,v in tp],1.7,'#ffc58c',taper=(.6,.6)))
        a.add(brush([(x0-30,y+1),(961,y),(x1+40,y+1)],10,'#4b2a34',taper=(1,1)),brush([(x0-30,y-4),(961,y-5),(x1+40,y-4)],2,'#f0b07c',taper=(1,1)))
        for i,(p,q,c,t) in enumerate([(884,161,'#d2442f',1),(925,151,'#33506d',-1),(1024,149,'#e6ac3e',1)],1): loose(a,f'kid-{i}',lambda a:a.add(brush([(p-5,q),(p-3,q-8),(p,q-15)],4.6,'#3a2f38',taper=(1,1)),brush([(p+6,q+1),(p+3,q-8),(p,q-15)],4.6,'#3a2f38',taper=(1,1)),brush([(p,q-13),(p,q-20),(p,q-28)],10,c,taper=(1,1)),brush([(p-16,q-26-3*t),(p,q-26),(p+16,q-26+3*t)],4,c,taper=(.7,.7)),fill(E(p,q-34,5.2),'#a86f52'),brush([(p-5,q-35),(p,q-40),(p+5,q-36)],4.8,'#241c22',taper=(.9,.9))))
    put(268,bridge)
    # everything that stands, from the farthest to the nearest
    for _,x in sorted(S,key=lambda t:t[0]): a.add(*x)
    # the letter itself, on its way
    x,y=690,244; a.add(f'<g transform="rotate(-8 {x} {y})">',fill(B(x-46,y-24,104,66),'#262033','opacity=".34"')); ob(a,B(x-53,y-34,106,68),'#fffaf0','#dcc4a4',(x+58,y+44),(x-10,y-16)); a.add(*[fill(poly([(x-53+i*11.8,y+e),(x-46+i*11.8,y+e),(x-47.5+i*11.8,y+e+6),(x-53+i*11.8,y+e+6)]),['#c0432f','#4d6f8a'][i%2]) for i in range(9) for e in (-34,28)],fill(B(x+24,y-23,20,24),'#fff'),fill(B(x+26,y-21,16,20),'#8c3436'),fill(curve([(x+29,y-4),(x+34,y-17),(x+39,y-4)]),'#f3dcae'),*[f'<path d="{E(x+16,y-10,r_)}" fill="none" stroke="#4d5a78" stroke-width="1.5" opacity=".7"/>' for r_ in (9,12)],*[brush([(x+22,y-15+j*4),(x+32,y-17+j*4),(x+42,y-14+j*4)],1.3,'#4d5a78','opacity=".7"') for j in range(3)],*[brush([(x-40+j*2,y+j*8-2),(x-30+j*2,y+j*8-6),(x-22,y+j*8-1),(x-10,y+j*8-5),(x+6-j*6,y+j*8-2)],2.2,'#33395a') for j in range(3)],'</g>')
    n=len(a.body); light(a); LOOSE['light']=a.body[n:]; del a.body[n:]; light(a)
    a.add('</g>')
    # the folds of a sheet that has been in an envelope
    n=len(a.body); folds(a); LOOSE['light']+=a.body[n:]
    return a

def light(a):
    """One light over it all: warm from where the sun goes down, blue from the sea"""
    a.shade(SHEET,'#ffc873',(120,60),(620,700),.2); a.shade(SHEET,'#1f3050',(1180,1330),(640,700),.3)
def folds(a):
    for y in (430,852): a.shade(poly([(0,y-18),(W,y-18),(W,y),(0,y)]),'#33293a',(0,y),(0,y-18),.24); a.shade(poly([(0,y),(W,y),(W,y+15),(0,y+15)]),'#fff3d6',(0,y),(0,y+15),.4)
    a.shade(poly([(544,0),(560,0),(560,H),(544,H)]),'#33293a',(560,0),(544,0),.18); a.shade(poly([(560,0),(574,0),(574,H),(560,H)]),'#fff3d6',(560,0),(574,0),.32)

def shoot(chrome,t,svg,k,size,name):
    (t/f'{name}.svg').write_text(svg,encoding='utf8'); w,h=size
    subprocess.run([chrome,'--headless=new','--disable-gpu','--hide-scrollbars','--default-background-color=00000000',f'--force-device-scale-factor={k}',f'--user-data-dir={t/"p"}',f'--window-size={max(w,600)},{max(h,600)}',f'--screenshot={t/(name+".png")}',(t/f'{name}.svg').as_uri()],check=True,capture_output=True,timeout=420)
    return Image.open(t/f'{name}.png')

if __name__=='__main__':
    out=pathlib.Path(sys.argv[1]); k=1 if '--draft' in sys.argv else 2; chrome=os.environ.get('CHROME',r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    cuts=out.parent/'map'; cuts.mkdir(exist_ok=True); where={}
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t=pathlib.Path(t); art=letter_map(); whole=art.svg(); print(len(whole)//1024,'KB svg')
        with shoot(chrome,t,whole,k,(W,H),'a') as im: im.crop((0,0,W*k,H*k)).convert('RGB').save(out,quality=80,method=6)
        head=whole[:whole.index('<g filter="url(#cut)">')]
        def only(name): return head+'<g filter="url(#cut)">'+''.join(LOOSE[name])+'</g></svg>'
        light_=shoot(chrome,t,only('light'),k,(W,H),'light').convert('RGBA')
        for name,(x,y,w,h) in ROOM.items():
            x,y,w,h=int(x),int(y),int(w)+1,int(h)+1
            part=only(name).replace(f'viewBox="0 0 {W} {H}"',f'viewBox="{x} {y} {w} {h}" width="{w}" height="{h}"')
            im=shoot(chrome,t,part,k,(w,h),name).convert('RGBA').crop((0,0,w*k,h*k))
            left,top,right,bottom=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); im=im.crop((left,top,right,bottom))
            tint=light_.crop((x*k+left,y*k+top,x*k+right,y*k+bottom)); lit=Image.alpha_composite(im,tint); lit.putalpha(im.getchannel('A'))
            lit.save(cuts/f'{name}.webp',quality=86,method=6)
            where[name]=[round(x+left/k,1),round(y+top/k,1),round((right-left)/k,1),round((bottom-top)/k,1)]
    (pathlib.Path(__file__).resolve().parents[2]/'components/encounter/sharon/loose.json').write_text(json.dumps(where)+'\n',encoding='utf8')
    print(os.path.getsize(out)//1024,'KB,',len(where),'cut-outs')
