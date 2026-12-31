"""“Song for Sharon”, from the bridge to Bleecker Street (parts 3 to 5).
python scripts/ilustracion/sharon_b.py public/illustrations/sharon [name…]"""
from sharon import *

DENIM,DENIMD='#5a7590','#2c3d55'
def clip(a,d,f):
    """What is drawn by f, only inside d"""
    a.k+=1; i=f'c{a.k}'; a.defs.append(f'<clipPath id="{i}"><path d="{d}"/></clipPath>'); a.add(f'<g clip-path="url(#{i})">'); f(); a.add('</g>')
def beam(a,p,q,w,c='#8d5a48',d='#4f2f34',l='#d99a6c',rivets=True):
    """A steel beam seen from the side: two flanges, the web and the rivets"""
    k=math.hypot(q[0]-p[0],q[1]-p[1]); u,v=(q[0]-p[0])/k,(q[1]-p[1])/k; nx,ny=-v,u; Z=lambda t,s:(p[0]+u*t+nx*s*w,p[1]+v*t+ny*s*w)
    g=lambda s0,s1:poly([Z(0,s0),Z(k,s0),Z(k,s1),Z(0,s1)]); a.add(fill(g(-.5,.5),c)); a.shade(g(-.5,.5),d,Z(0,.7),Z(0,-.4),.9)
    a.add(fill(g(-.5,-.36),l),fill(g(-.36,-.29),d,'opacity=".7"'),fill(g(.34,.5),c),fill(g(.27,.34),d,'opacity=".8"'))
    if rivets: a.add(*[fill(E(*Z(t,s),w*.045,n=7),x) for t in range(14,int(k)-6,int(max(16,w*.55))) for s,x in ((-.43,'#8a5040'),(.42,d))])
def who(a,x,y,k,top,bottom,hair,flip=1,legs=None,arms=None,skirt=None,skin=SKIN,shoe='#2b2028',rim=None,rot=0,cap=None,long=False,stripes=None,sock=None):
    """Somebody whose face isn't seen. 300 high with k=1. (x,y): the ground between the feet.
    top, bottom: (colour, shadow). legs, arms: [near, far], each [knee, foot] or [elbow, hand]"""
    P=place(x,y,k,rot,flip); Q=lambda l:[P(*p) for p in l]; legs=legs or [[(12,-68),(13,-6)],[(-12,-68),(-13,-6)]]; arms=arms or [[(42,-180),(38,-132)],[(-42,-180),(-38,-132)]]
    for i in (1,0):
        L=legs[i]; s=1 if i==0 else -1; a.add(fill(limb(Q([(s*9,-138),L[0],(L[1][0],L[1][1]-4)]),[33*k,25*k,17*k]),(skin if skirt else bottom[0]) if i==0 else (SKIND if skirt else bottom[1])))
        if sock: a.add(fill(limb(Q([((L[0][0]+L[1][0]*2)/3,(L[0][1]+L[1][1]*2)/3),(L[1][0],L[1][1]-4)]),[19*k,17*k]),sock))
        f=L[1]; a.add(fill(curve(Q([(f[0]-9,f[1]-9),(f[0]+8,f[1]-10),(f[0]+24,f[1]+1),(f[0]+20,f[1]+7),(f[0]-10,f[1]+7)])),shoe))
    if len(arms)>1: A=arms[1]; a.add(fill(limb(Q([(-26,-226)]+A),[24*k,19*k,13*k][:len(A)+1]),top[1]),fill(E(*P(*A[-1]),7.6*k),SKIND if skin==SKIN else skin))
    b=curve(Q([(-27,-126),(-31,-172),(-35,-216),(-16,-240),(16,-240),(35,-216),(31,-172),(27,-126),(0,-120)])); ob(a,b,top[0],top[1],P(38,0),P(-18,0),rim,P(-42,0),P(-12,0))
    if stripes: clip(a,b,lambda:a.add(*[brush(Q([(-40,-128-i*17),(0,-122-i*17),(40,-128-i*17)]),6*k,stripes,'opacity=".85"',taper=(1,1)) for i in range(7)]))
    if skirt: s=curve(Q([(-26,-148),(26,-148),(44,-92),(52,-62),(20,-54),(-18,-55),(-52,-63),(-42,-96)])); ob(a,s,skirt[0],skirt[1],P(54,0),P(-24,0),rim,P(-56,0),P(-20,0)); a.add(*[brush(Q([(u*.4,-142),(u*.75,-100),(u,-62)]),3*k,skirt[1],'opacity=".6"') for u in (-30,-8,16,36)])
    else: a.add(fill(curve(Q([(-27,-142),(0,-137),(27,-142),(28,-112),(0,-104),(-28,-112)])),bottom[0]))
    A=arms[0]; ob(a,limb(Q([(26,-226)]+A),[26*k,20*k,14*k][:len(A)+1]),top[0],top[1],P(56,-120),P(20,-230)); a.add(fill(E(*P(*A[-1]),8*k),skin))
    a.add(fill(limb(Q([(0,-232),(1,-254)]),[22*k,20*k]),SKIND if skin==SKIN else skin),fill(E(*P(1,-272),20*k,24*k),skin))
    h=curve(Q([(-22,-262),(-25,-284),(-8,-300),(14,-298),(25,-282),(22,-256),(10,-250),(-12,-250)]+([] if not long else [])) if not long else Q([(-24,-284),(-8,-300),(14,-298),(26,-282),(28,-240),(24,-204),(0,-196),(-24,-204),(-29,-242)])); ob(a,h,hair[0],hair[1],P(30,0),P(-14,0),rim,P(-34,0),P(-14,0))
    if cap: ob(a,curve(Q([(-27,-276),(-24,-298),(0,-311),(24,-298),(28,-276),(0,-270)])),cap[0],cap[1],P(34,0),P(-10,0),rim,P(-34,0),P(-12,0)); a.add(brush(Q([(-33,-275),(0,-269),(33,-275)]),6*k,cap[1],taper=(.8,.8)))
    return P

def bridge_kids():
    """From the river side, close to the steel: three children up on the arch"""
    a=Art(800,600,81); bg(a,'#7fa3b4','#d8d9c4','#f4d7a2',470); a.glow((690,330),330,'#ffe9b0',.95,190)
    for x0,x1,y,h in ((20,330,96,34),(420,760,70,26),(250,560,176,18)): cloud(a,x0,x1,y,h,'#e6dcc8','#fff8e2','#9fb3b6')
    ob(a,curve([(-20,438),(120,412),(260,422),(420,404),(600,418),(820,400),(820,520),(-20,520)]),'#8fa58d','#5f7d78',(0,520),(0,410),'#dcd59a',(820,400),(500,440))
    for _ in range(60): x=R(-5,805); pine(a,x,R(436,452),R(16,34),'#66866f','#4a6a62')
    # the village and its church, on the shore
    for x,c,r_ in ((476,'#efe2c8','#8c4a42'),(520,'#d9c1a0','#6d6a78'),(640,'#efe2c8','#7a5548'),(690,'#cfd2c0','#8c4a42'),(432,'#d9b89a','#6d6a78')): a.add(fill(B(x,430,28,18),c),fill(poly([(x-4,431),(x+14,418),(x+32,431)]),r_),fill(B(x+18,434,10,14),'#8d7a78','opacity=".5"'),fill(B(x+6,436,6,7),'#5b5562'))
    a.add(fill(poly([(566,448),(566,414),(584,400),(602,414),(602,448)]),'#e9dcc2'),fill(B(590,414,12,34),'#ab9a92'),fill(B(576,384,16,30),'#f3e8d0'),fill(B(585,384,7,30),'#b5a398'),fill(poly([(572,385),(584,346),(596,385)]),'#6d6a78'),fill(poly([(562,416),(584,397),(606,416),(600,418),(584,404),(568,418)]),'#5d5866'))
    rv=poly([(-9,450),(809,446),(809,609),(-9,609)]); a.add(fill(rv,'#7ba3aa')); a.shade(rv,'#34586c',(0,612),(0,470),.95); a.shade(poly([(560,448),(809,446),(809,609),(610,609)]),'#ffe6ae',(700,440),(690,600),.95); ripples(a,120,0,800,456,606,['#dfe9dc','#f8e4b2','#4f7c8c','#2f5468'])
    # the arch comes from under us, and goes away over the river
    A=[(-40,660),(40,482),(130,362),(240,282),(360,244),(484,252),(600,300),(700,378),(790,482),(840,556)]; base=lambda x:566-(x+40)*.018
    arc=[p for i in range(len(A)-1) for p in [(A[i][0]+(A[i+1][0]-A[i][0])*t/6,A[i][1]+(A[i+1][1]-A[i][1])*t/6) for t in range(6)]]
    def Y(x):
        for (x0,y0),(x1,y1) in zip(S_,S_[1:]):
            if x0<=x<=x1: return y0+(y1-y0)*(x-x0)/(x1-x0)
        return 600
    S_=[]
    for i in range(len(A)-1):
        p0,p1,p2,p3=A[max(i-1,0)],A[i],A[i+1],A[min(i+2,len(A)-1)]
        for j in range(10): t=j/10; S_.append(tuple(.5*(2*p1[m]+(p2[m]-p0[m])*t+(2*p0[m]-5*p1[m]+4*p2[m]-p3[m])*t*t+(3*p1[m]-p0[m]-3*p2[m]+p3[m])*t**3) for m in (0,1)))
    # the far side of it, paler
    X_=list(range(20,800,97)); a.add('<g opacity=".55" transform="translate(34 -20)">'); [beam(a,(x,Y(x)+10),(x,base(x)),13,'#8f7d80','#6a6474','#d8b89a',False) for x in X_]; a.add(fill(limb(S_,[20]*len(S_)),'#8f7d80'),'</g>')
    for i,x in enumerate(X_):
        beam(a,(x,Y(x)+8),(x,base(x)),19)
        if i<len(X_)-1: x2=X_[i+1]; q=((x,Y(x)+16),(x2,base(x2))) if i<4 else ((x2,Y(x2)+16),(x,base(x))); beam(a,*q,13,'#7d4c42','#432a34','#c98a62',False)
    d=limb(S_,[34]*len(S_)); a.add(fill(d,'#94533f')); a.shade(d,'#4b2832',(0,600),(300,180),.8); a.add(fill(limb([(x,y-13) for x,y in S_],[8]*len(S_)),'#f0b27c'),fill(limb([(x,y-7) for x,y in S_],[2.4]*len(S_)),'#4b2832'),fill(limb([(x,y+9) for x,y in S_],[2.4]*len(S_)),'#4b2832'),*[fill(E(x,y-1,2.6,n=7),'#5a3038') for x,y in S_[::2]],*[fill(E(x-.7,y-1.8,1.1,n=6),'#e8a878') for x,y in S_[::2]])
    beam(a,(-20,570),(820,552),42,'#7d463c','#3c2430','#dc9a6c')
    H=('#2b2028','#15101a'); sk='#b5795a'
    # one walks on the very top, with the arms out
    P=who(a,410,Y(410)-14,.6,('#c94a34','#7a2830'),(DENIM,DENIMD),H,arms=[[(62,-214),(108,-226)],[(-62,-222),(-106,-208)]],legs=[[(20,-72),(34,-8)],[(-8,-68),(-22,-4)]],skin=sk,shoe='#efe4cc',rim='#ffc78a',rot=4,stripes='#f0dcb8')
    # one comes up on hands and feet
    who(a,214,Y(214)+6,.56,('#3f6f72','#21414c'),('#8a6a48','#4b3830'),H,arms=[[(52,-262),(78,-300)],[(22,-262),(50,-318)]],legs=[[(44,-92),(20,-34)],[(-4,-70),(-28,-6)]],skin=sk,shoe='#33293a',rim='#ffc78a',rot=34)
    # and one sits down to look at the river
    x,y=606,Y(606)-10; who(a,x,y+78,.58,('#e0ae48','#94662f'),(DENIM,DENIMD),H,arms=[[(40,-176),(34,-138)],[(-46,-182),(-50,-140)]],legs=[[(38,-122),(44,-56)],[(14,-122),(12,-50)]],skin=sk,shoe='#efe4cc',rim='#ffd9a0',long=True); a.add(brush([(598,y-72),(596,y-48),(600,y-30)],6,'#15101a',taper=(1,.5)))
    gull(a,150,150,.7); gull(a,700,196,.5); gull(a,92,206,.42); return a

def girders():
    """From above: the men on the beam, and the street far below"""
    a=Art(800,600,82); a.add(fill(FULL,'#b9a9a0')); V=(452,392)
    a.shade(FULL,'#f3cd98',(0,-20),(400,420),.95); a.shade(FULL,'#6b6a86',(800,620),(420,330),.9)
    # the street at the bottom of it all
    to=lambda x,y,t:(x+(V[0]-x)*t,y+(V[1]-y)*t)
    a.add(fill(B(300,250,310,300),'#6d6474')); a.glow((452,392),170,'#ffd9a0',.75); a.add(fill(poly([(430,250),(474,250),(486,560),(420,560)]),'#8d8088'),fill(poly([(290,380),(620,372),(620,404),(290,410)]),'#8d8088'))
    for i in range(30):
        s=i%2; y=268+i*9.4; a.add(fill(B(440+s*17+R(-2,2),y,5.4,8),C_t()))
    for i in range(20): x=310+i*15; a.add(fill(B(x,384+(i%2)*12,8,5),C_t())) if abs(x-452)>28 else 0
    a.add(*[fill(E(R(412,500),R(262,550),1.3,n=5),'#33293a') for _ in range(70)])
    # the towers: their roofs are near, their feet are far
    T=[((-60,-70,150,170),.46,0),((110,-90,150,130),.52,1),((292,-60,112,122),.6,2),((496,-80,130,136),.55,0),((650,-60,190,160),.44,1),((-80,130,190,150),.5,2),((690,130,170,150),.5,3),((-70,310,170,130),.56,1),((640,318,200,120),.55,0),((-60,466,220,190),.42,3),((190,490,150,160),.5,0),((566,480,130,170),.5,2),((724,470,150,180),.42,1)]
    W=[('#a5785f','#6b4a52','#e0b78e'),('#9a8f98','#5f5a72','#d8c9b8'),('#b88d6c','#7a5650','#ecc99a'),('#8a7f92','#514c66','#cbbab0')]
    for (x,y,w,h),t,c in sorted(T,key=lambda q:-math.hypot(q[0][0]+q[0][2]/2-V[0],q[0][1]+q[0][3]/2-V[1])):
        m,dk,lt=W[c]; q=[(x,y),(x+w,y),(x+w,y+h),(x,y+h)]; f=[to(*p,t) for p in q]
        for i in range(4):
            j=(i+1)%4; p0,p1,b1,b0=q[i],q[j],f[j],f[i]; n=(p1[1]-p0[1],-(p1[0]-p0[0])); c0=((p0[0]+p1[0])/2,(p0[1]+p1[1])/2)
            if n[0]*(V[0]-c0[0])+n[1]*(V[1]-c0[1])<=0: continue
            g=poly([p0,p1,b1,b0]); side=m if i in (0,3) else dk; a.add(fill(g,side)); a.shade(g,'#453c56',((b0[0]+b1[0])/2,(b0[1]+b1[1])/2),c0,.75)
            N=max(3,int(math.hypot(p1[0]-p0[0],p1[1]-p0[1])/15)); L=[]
            for u in range(N):
                for v in range(11):
                    s0,s1=(u+.25)/N,(u+.72)/N; v0=1-.93**(v*1.5+.8); v1=1-.93**(v*1.5+1.7); Z=lambda s,vv:(lambda e,g_:(e[0]+(g_[0]-e[0])*vv,e[1]+(g_[1]-e[1])*vv))((p0[0]+(p1[0]-p0[0])*s,p0[1]+(p1[1]-p0[1])*s),(b0[0]+(b1[0]-b0[0])*s,b0[1]+(b1[1]-b0[1])*s))
                    L.append((poly([Z(s0,v0),Z(s1,v0),Z(s1,v1),Z(s0,v1)]),random.random()<.22))
            a.add(fill(''.join(z for z,o in L if not o),'#3f3a52','opacity=".55"'),fill(''.join(z for z,o in L if o),'#ffdf9a','opacity=".9"'))
        a.add(fill(poly(q),lt)); a.shade(poly(q),m,(x+w,y+h),(x,y),.9); a.add(f'<path d="{poly([(x+6,y+6),(x+w-6,y+6),(x+w-6,y+h-6),(x+6,y+h-6)])}" fill="none" stroke="{dk}" stroke-width="2.4" opacity=".6"/>')
        X,Y=x+w*.4,y+h*.42; a.add(fill(B(X+7,Y+9,26,20),dk,'opacity=".6"'),fill(B(X,Y,26,20),m),fill(B(X,Y,26,5),lt),fill(E(x+w*.76+4,y+h*.68+5,12),dk,'opacity=".6"'),fill(E(x+w*.76,y+h*.68,12),'#7a5140'),fill(E(x+w*.76-2,y+h*.68-2,7),'#a87554'))
    a.shade(FULL,'#f0d3a8',(400,-10),(400,330),.42,0)
    for x0,x1,y,h in ((560,780,300,22),(20,230,424,20)): d=curve([(x0+(x1-x0)*i/8,y-h*math.sin(math.pi*i/8)*R(.6,1.1)) for i in range(9)]+[(x1-30,y+8),(x0+30,y+8)]); a.add(fill(d,'#f6e6cc','opacity=".5"'))
    # their beam, and the ones that are still to be joined
    beam(a,(642,620),(694,-30),40,'#a04c38','#53262e','#f0a878'); beam(a,(-30,496),(840,372),58,'#b0553c','#5a2830','#ffbd88')
    a.add(fill(poly([(636,360),(704,350),(710,426),(642,436)]),'#8a4030'),*[fill(E(x,y,4.4),'#e8a070') for x,y in ((650,372),(674,369),(696,366),(652,422),(676,418),(700,414))])
    q=lambda x:496-(x+30)*.1425-31
    a.shade(E(262,q(262)+10,64,8),'#2b1a24',(0,q(262)+2),(0,q(262)+22),.8); a.shade(E(470,q(470)+10,60,8),'#2b1a24',(0,q(470)+2),(0,q(470)+22),.8)
    sk='#a86f52'; H=('#2b2028','#15101a')
    def belt(P,k): a.add(brush([P(-29,-134),P(0,-128),P(29,-134)],9*k,'#5a3626',taper=(1,1)),fill(poly([P(18,-134),P(38,-130),P(36,-100),P(20,-102)]),'#7d4e34'),brush([P(30,-132),P(34,-108),P(33,-84)],4*k,'#cfc6b8',taper=(1,1)),brush([P(-26,-130),P(-34,-104),P(-28,-82)],3.4*k,'#e0c898',taper=(1,1)))
    P=who(a,470,q(470),.8,('#c9b48c','#7d6858'),(DENIM,DENIMD),H,arms=[[(58,-196),(86,-150)],[(-52,-200),(-82,-160)]],legs=[[(20,-74),(38,-8)],[(-10,-70),(-26,-2)]],skin=sk,shoe='#5a3626',rim='#ffe2ae',cap=('#8a5a3a','#4b2f2a')); belt(P,.8)
    P=who(a,262,q(262),.92,('#46607a','#253449'),('#6b5a50','#3a2f38'),H,arms=[[(50,-192),(46,-140)],[(-56,-226),(-34,-262)]],legs=[[(18,-72),(30,-8)],[(-12,-70),(-30,-2)]],skin=sk,shoe='#4b2f2a',rim='#ffe2ae',cap=('#c9803e','#7a4530')); belt(P,.92); rope=[P(-34,-262),P(-8,-246),P(34,-214),P(44,-170),P(20,-130)]; a.add(brush(rope,7,'#e6cf9f',taper=(1,1)))
    return a
def C_t(): return random.choice(['#f0b93c','#f0b93c','#c94a34','#f3e6cd','#4d6f8a','#33293a'])

def liberty_deck():
    """Inside the boat, with nobody on the bench: her things, and the light of the Statue"""
    a=Art(800,600,83); a.add(fill(FULL,'#6b4636')); V=(400,250)
    wn=[(70,70,300,250),(418,70,300,250)]
    a.add(fill(B(60,60,680,280),'#26334d')); a.shade(B(60,60,680,280),'#d98a72',(0,345),(0,190),.95); a.shade(B(60,60,680,280),'#16203a',(0,40),(0,190),.9); stars_=[a.add(fill(E(R(60,740),R(62,170),R(.8,1.8),n=6),'#f3e6cd')) for _ in range(46)]
    a.glow((575,300),230,'#e08a78',.9,90); skyline(a,430,298,.62,'#2a2f50','#8a6a80','#ffdf9a'); sea=B(60,296,680,50); a.add(fill(sea,'#2b4560')); a.shade(sea,'#e09a78',(0,292),(0,330),.8); ripples(a,60,60,740,300,340,['#f3c690','#7fa0b0','#1c2d47'],.7)
    a.glow((262,96),230,'#ffe6a4',.95,150); liberty(a,234,308,1.32,c='#86ab9a',d='#35566a',flame='#fff0b8'); a.glow((252,97),44,'#fffbe0',1)
    # the wall of the cabin round the windows
    wall='M-9 -9H809V609H-9Z'+''.join(f'M{x} {y}v{h}h{w}v{-h}z' for x,y,w,h in wn); a.add(f'<path d="{wall}" fill="#a8642f" fill-rule="evenodd"/>'); a.k+=1; a.defs.append(f'<linearGradient id="wl" gradientUnits="userSpaceOnUse" x1="250" y1="120" x2="760" y2="560"><stop stop-color="#e59a4c" stop-opacity=".9"/><stop offset="1" stop-color="#3a1f2a" stop-opacity=".95"/></linearGradient>'); a.add(f'<path d="{wall}" fill="url(#wl)" fill-rule="evenodd" filter="url(#grain)"/>')
    for x,y,w,h in wn:
        a.add(*[fill(poly(p),c) for p,c in (([(x-13,y-13),(x+w+13,y-13),(x+w,y),(x,y)],'#7a4326'),([(x-13,y-13),(x,y),(x,y+h),(x-13,y+h+13)],'#5d3326'),([(x+w,y),(x+w+13,y-13),(x+w+13,y+h+13),(x+w,y+h)],'#e6a860'),([(x,y+h),(x+w,y+h),(x+w+13,y+h+13),(x-13,y+h+13)],'#f0bd78'))],*[fill(E(x+u,y+v,3.4),'#4b2a26') for u in (-6,w+6) for v in (10,h/2,h-10)])
        a.shade(poly([(x+16,y),(x+86,y),(x+20,y+h),(x,y+h),(x,y+60)]),'#fff6e2',(x,y),(x+70,y+140),.3,0)
    a.add(*[brush([(x,-5),(x+1,24),(x,50)],3,'#4b2a26') for x in range(30,800,62)],brush([(-9,34),(400,36),(809,34)],5,'#5d3326',taper=(1,1)))
    # a life ring, and what is written on it
    ob(a,E(760,170,0.1),'#fff','#fff',(0,0),(1,1)); a.add(f'<path d="{E(770,196,34,40)}" fill="none" stroke="#33202a" stroke-width="20" opacity=".4" transform="translate(5 7)"/><path d="{E(770,196,34,40)}" fill="none" stroke="#f3e6cd" stroke-width="18"/>',*[f'<path d="{E(770,196,34,40)}" fill="none" stroke="#c0432f" stroke-width="18" stroke-dasharray="24 34.2" stroke-dashoffset="12"/>'])
    # the light falls on the floor and on the bench
    fl=poly([(-9,470),(809,470),(809,609),(-9,609)]); a.add(fill(fl,'#5a3a34')); a.shade(fl,'#241a28',(809,609),(200,480),.95); a.add(*[brush([(400+(x-400)*.55,470),(400+(x-400)*.9,540),(400+(x-400)*1.35,612)],3,'#33202a','opacity=".7"',taper=(.5,1)) for x in range(-300,1101,90)])
    a.shade(poly([(120,470),(400,470),(560,609),(120,609)]),'#ffd98a',(240,440),(400,620),.8,0)
    for y,h,c in ((372,17,'#b9743a'),(396,17,'#a8642f'),(420,17,'#985a2e')): ob(a,poly([(56,y),(744,y),(746,y+h),(54,y+h)]),c,'#4b2a26',(780,0),(260,0),'#ffce84',(90,0),(420,0))
    for x in (92,404,712): ob(a,poly([(x-9,364),(x+9,364),(x+14,560),(x-14,560)]),'#6b3f2c','#2f1c26',(x+14,0),(x-10,0),'#d9944c',(x-14,0),(x,0))
    a.shade(poly([(60,494),(760,494),(790,540),(110,540)]),'#1f1622',(0,492),(0,545),.9); st=poly([(40,452),(760,452),(780,486),(20,486)]); ob(a,st,'#c98240','#5d3326',(790,0),(260,0),'#ffd890',(60,440),(420,500)); a.add(fill(poly([(20,486),(780,486),(778,500),(22,500)]),'#5d3326'),*[brush([(30,y),(400,y+1),(770,y)],1.8,'#7a4326',taper=(1,1)) for y in (463,474)])
    # the case of the mandocello lies on the bench, with her beret on it and a bingo card
    a.shade(E(300,480,190,12),'#33202a',(0,470),(0,494),.9); cs=curve([(150,474),(140,430),(170,398),(220,392),(262,408),(296,424),(400,430),(448,424),(462,440),(458,466),(440,476),(300,478)]); ob(a,cs,'#4a3140','#1d141f',(300,490),(280,400),'#e8a668',(160,384),(260,452)); a.add(brush([(152,448),(230,456),(300,456),(456,452)],3,'#1d141f',taper=(.6,.6)),*[fill(B(x,448,13,14),'#e0b45c') for x in (196,282,392)],brush([(306,428),(330,412),(356,414),(372,430)],6,'#1d141f',taper=(1,1)))
    beret(a,lambda u,v:(214+u*1.25,398+v*1.05),1.2,'#3d3048','#17101c'); a.add(f'<g transform="rotate(-9 590 456)">',fill(B(552,436,84,38),'#33202a','opacity=".4" transform="translate(5 6)"'),fill(B(552,434,84,38),'#f6e8c8'),fill(B(552,434,84,9),'#8c3436'),*[brush([(552+i*16.8,443),(552+i*16.8,472)],1.2,'#8c3436',taper=(1,1)) for i in range(1,5)],*[brush([(552,443+i*9.6),(636,443+i*9.6)],1.2,'#8c3436',taper=(1,1)) for i in (1,2)],'</g>')
    a.shade(poly([(252,96),(330,96),(620,609),(180,609)]),'#ffe6a4',(256,100),(400,609),.3,0); return a

def bingo():
    """The basement of the church: over the shoulder of the one who is playing, at the table"""
    a=Art(800,600,84); a.add(fill(FULL,'#7d6a5a')); a.shade(FULL,'#f0c98c',(400,40),(400,360),.8); a.shade(FULL,'#3a2a3a',(-20,300),(200,300),.8); a.shade(FULL,'#3a2a3a',(820,300),(600,300),.8)
    # arches, a stage, and the board with the numbers
    for x in (-20,150,560,730): ob(a,poly([(x,-9),(x+44,-9),(x+44,300),(x,300)]),'#a58a70','#5d4648',(x+50,0),(x,0),'#e6c796',(x-10,0),(x+24,0))
    for x0,x1 in ((24,150),(194,560),(604,730)): a.add(f'<path d="{curve([(x0,120),(x0+(x1-x0)*.1,40),((x0+x1)/2,2),(x1-(x1-x0)*.1,40),(x1,120)],False)}" fill="none" stroke="#c9a880" stroke-width="13"/>')
    a.add(fill(B(196,96,362,132),'#33202a'),fill(B(204,102,346,120),'#22303a')); L=set(random.sample(range(75),19))
    for r in range(5):
        a.add(f'<text x="222" y="{124+r*22}" font-size="19" font-family="Georgia, serif" font-weight="700" fill="#f2c46a" text-anchor="middle">{"BINGO"[r]}</text>')
        for c in range(15): on=r*15+c in L; x,y=246+c*20,117+r*22; (a.glow((x,y),12,'#ffd98a',.8) if on and c%2 else None); a.add(fill(B(x-7,y-7,14,14),'#ffe6a0' if on else '#3a4a54'),f'<text x="{x}" y="{y+4}" font-size="9.5" font-family="Georgia, serif" fill="{"#5a2a26" if on else "#8a9aa0"}" text-anchor="middle">{r*15+c+1}</text>')
    st=poly([(150,262),(600,262),(620,296),(130,296)]); ob(a,st,'#9a6240','#4b2c2c',(0,300),(0,258),'#ffd08a',(300,250),(300,280)); a.add(fill(B(130,296,490,30),'#6b3a34'))
    # the cage with the balls, and the one who calls them
    ob(a,E(322,226,27),'#c9b48c','#6b5a50',(350,250),(306,206)); a.add(*[f'<path d="{E(322,226,w,27)}" fill="none" stroke="#5a4038" stroke-width="1.8"/>' for w in (6,14,21,27)],*[fill(E(322+R(-15,15),236+R(-4,10),4.6,n=8),C) for C in ('#c0432f','#f3e6cd','#3f6f72','#e0ae48','#f3e6cd','#c0432f')],brush([(294,262),(300,240),(292,226)],4,'#5a4038',taper=(1,1)),brush([(350,262),(344,240),(352,226)],4,'#5a4038',taper=(1,1)))
    who(a,404,264,.42,('#4a5a6e','#26324a'),('#3a3444','#201b2a'),('#d8d0c4','#8a8290'),arms=[[(48,-190),(34,-150)],[(-54,-196),(-78,-214)]],rim='#ffe2ae'); a.add(fill(E(371,174,6),'#f3e6cd'),brush([(452,262),(452,214),(446,180)],2.6,'#33293a',taper=(1,1)),fill(E(445,177,5,7),'#8a8290'))
    for x in (110,376,650): a.add(brush([(x,-5),(x,22),(x,44)],2.6,'#33202a',taper=(1,1)),fill(poly([(x-34,66),(x-13,42),(x+13,42),(x+34,66)]),'#3f6f60'),fill(E(x,67,33,6),'#fff3c8')); a.glow((x,80),120,'#ffe0a0',.85,70)
    # long tables, one behind the other, with everybody looking down
    HC=[('#3a2a2e','#1f161f'),('#8a6a4a','#4f3a34'),('#c9c0b8','#8a8088'),('#6b3a2e','#3a2028'),('#d9b06a','#8a6440'),('#4a3a3c','#251c28')]; TC=[('#8c3f3c','#4b2030'),('#4d6f78','#283f50'),('#a8804a','#5f4434'),('#6b5a78','#392f4a'),('#7d8a5e','#45503f'),('#c08a6a','#74504c')]
    def bust(x,y,k,h,t,g): P=lambda u,v:(x+u*k*g,y+v*k); ob(a,curve([P(-34,6),P(-36,-24),P(-20,-46),P(0,-50),P(20,-46),P(36,-24),P(34,6)]),t[0],t[1],P(38*g,0),P(-20*g,0),'#ffd8a0',P(0,-60),P(0,-26)); a.add(fill(E(*P(4,-62),15*k,17*k),SKIND)); ob(a,curve([P(-17,-56),P(-19,-74),P(-4,-86),P(12,-83),P(19,-70),P(14,-58),P(0,-54)]),h[0],h[1],P(24*g,-40),P(-8*g,-84),'#ffe6b0',P(0,-92),P(0,-66))
    for y,k,n,x0 in ((338,.62,11,20),(388,.86,8,-6)):
        for i in range(n): x=x0+i*(800/(n-1))*.98+R(-7,7); (bust(x,y,k,C_(HC),C_(TC),C_((1,-1))) if not(k>.8 and 250<x<560) else None)
        t=poly([(-9,y-4),(809,y-4),(809,y+20*k+6),(-9,y+20*k+6)]); ob(a,t,'#d9b27a','#7a5240',(0,y+34*k),(0,y-6),'#fff0c4',(0,y-10),(0,y+14)); a.add(*[fill(poly([(x,y),(x+20*k,y),(x+22*k,y+11*k),(x-1,y+11*k)]),c) for x in range(6,800,int(44*k)) for c in [C_(['#f6e8c8','#f3dcb4','#e9d2c0'])]],fill(B(-9,y+20*k+6,818,14*k),'#6b4438'))
    # our table: her cards, the red beans, a cup of coffee, and her hands
    T=poly([(-9,436),(809,436),(809,609),(-9,609)]); ob(a,T,'#c99a62','#6b4236',(0,640),(0,440),'#ffe4aa',(380,420),(400,560)); a.add(*[brush([(-9,y+R(-2,2)),(400,y+R(-3,3)),(809,y)],1.8,'#a8784a') for y in range(452,600,15)])
    def card(x,y,r,k,win=()):
        a.add(f'<g transform="translate({x} {y}) rotate({r}) scale({k})">',fill(B(-66,-62,140,150),'#4b2c2c','opacity=".35"'),fill(B(-70,-70,140,150),'#fbf0d6'),fill(B(-70,-70,140,27),'#a83f3a'),f'<text y="-49" x="0" font-size="22" font-weight="700" letter-spacing="13" font-family="Georgia, serif" text-anchor="middle" fill="#fbf0d6">BINGO</text>')
        for c in range(5):
            N=random.sample(range(c*15+1,c*15+16),5)
            for q in range(5): X,Y=-56+c*28,-31+q*24; n=N[q]; a.add(fill(B(X-12.6,Y-10.6,25.2,21.4),'#f0dcb4' if (c+q)%2 else '#f8e8c8'),f'<text x="{X}" y="{Y+6}" font-size="15" font-family="Georgia, serif" fill="#4b2c33" text-anchor="middle">{n if (c,q)!=(2,2) else "★"}</text>'); (a.add(fill(E(X+3,Y+3,8.6,7.6),'#5a1f24','opacity=".45"'),fill(E(X,Y,8.6,7.6),'#b8322e'),fill(E(X-2.4,Y-2.4,2.8,2),'#f6a890')) if (c,q) in win or (c,q)==(2,2) else None)
        a.add('</g>')
    card(262,520,-5,.98,((0,0),(1,1),(3,3),(0,3),(4,1),(3,0))); card(436,522,4,.98,((1,4),(3,1),(0,2),(4,4)))
    for _ in range(16): x,y=R(556,650),R(486,524); a.add(fill(E(x+2,y+2,8,6),'#5a3a30','opacity=".5"'),fill(E(x,y,8,6),'#b8322e'),fill(E(x-2,y-2,2.4,1.6),'#f6a890'))
    a.shade(E(700,548,58,15),'#4b2c2c',(0,534),(0,566),.8); ob(a,curve([(652,476),(748,476),(740,540),(720,556),(680,556),(660,540)]),'#e9e0d0','#94807c',(756,0),(676,0),'#fffaf0',(646,0),(690,0)); a.add(fill(E(700,476,48,12),'#f8f0e0'),fill(E(700,478,41,9),'#5a3428'),fill(E(690,476,18,3),'#8a5a40'))
    # the hand holds one bean over the only number that is missing
    hand=curve([(130,640),(150,572),(196,520),(226,484),(250,466),(264,462),(270,472),(256,488),(248,502),(270,494),(284,498),(282,510),(262,522),(246,548),(226,590),(210,640)]); a.shade(poly([(180,600),(250,520),(300,520),(290,609)]),'#4b2c2c',(210,560),(310,560),.6); ob(a,hand,SKIN,SKIND,(250,620),(180,520),'#ffe6c4',(140,560),(214,560)); a.add(brush([(250,502),(238,510),(226,524)],2.4,SKIND),fill(E(272,464,8.6,7.6),'#b8322e'),fill(E(269,461,3,2),'#f6a890'),fill(curve([(90,640),(126,560),(166,540),(232,600),(224,640)]),'#33293a')); a.add(brush([(128,562),(166,544),(230,598)],6,'#6d5568',taper=(.8,.8))); return a
C_=random.choice

def poker():
    """What she sees: her own cards. The Queen of Hearts can't keep the secret"""
    a=Art(800,600,85); a.add(fill(FULL,'#231a2a')); a.glow((400,300),470,'#7a4a3a',.9,330)
    a.add(*[fill(B(x,-9,46,260),C_(['#33233a','#2d1f34','#38283e'])) for x in range(-9,809,48)]); a.shade(B(-9,-9,818,260),'#8a4f3c',(400,230),(400,20),.7)
    # the others: hats, hands and cards, and no faces
    def rival(x,k,c,d,h,g):
        P=lambda u,v:(x+u*k*g,262+v*k); ob(a,curve([P(-108,30),P(-100,-54),P(-58,-96),P(0,-104),P(58,-96),P(100,-54),P(108,30)]),c,d,P(0,-130),P(0,10),'#f0b878',P(0,50),P(0,-40)); a.add(fill(poly([P(-18,-98),P(18,-98),P(4,-30),P(-4,-30)]),'#d9c9b0'),brush([P(0,-94),P(3,-66),P(0,-30)],10*k,d,taper=(.6,1)))
        ob(a,curve([P(-30,-98),P(-34,-132),P(-20,-160),P(20,-160),P(34,-132),P(30,-98),P(0,-84)]),SKIND,'#33202a',P(0,-176),P(0,-96),SKIN,P(0,-80),P(0,-116))
        if h: ob(a,curve([P(-66,-138),P(-34,-150),P(-36,-196),P(0,-204),P(36,-196),P(34,-150),P(66,-138),P(0,-126)]),h[0],h[1],P(0,-210),P(0,-130)); a.add(brush([P(-35,-152),P(0,-144),P(35,-152)],8*k,'#1a121e',taper=(1,1)))
        else: ob(a,curve([P(-36,-118),P(-38,-160),P(-14,-184),P(20,-180),P(40,-154),P(35,-120),P(24,-146),P(-18,-148)]),'#3a2630','#1a121e',P(0,-190),P(0,-130))
        for i in range(4): t=-24+i*15; a.add(f'<g transform="rotate({t*g} {P(-40,12)[0]} {P(-40,12)[1]})">',fill(B(P(-40,0)[0]-15*k,P(0,-50)[1],30*k,46*k),'#f0dcb8'),fill(B(P(-40,0)[0]-12*k,P(0,-47)[1],24*k,40*k),'#8c3436'),'</g>')
        ob(a,curve([P(-72,16),P(-66,-10),P(-44,-20),P(-24,-10),P(-22,14),P(-44,28)]),SKIN,SKIND,P(0,34),P(0,-14)); a.add(*[brush([P(-62+i*10,-12),P(-60+i*10,0),P(-60+i*10,12)],2.2*k,SKIND) for i in range(1,4)])
    rival(152,1,'#4d5a6e','#1f2638',('#8a6a4a','#33232a'),1); rival(648,1,'#7a4a40','#33202a',None,-1); rival(400,.92,'#5f6a52','#262c2c',('#4a4450','#1f1a28'),1)
    tb=curve([(-60,420),(60,300),(230,268),(400,262),(570,268),(740,300),(860,420),(860,700),(-60,700)]); ob(a,tb,'#7a4630','#33202a',(0,640),(0,280),'#ffc480',(400,256),(400,300)); f=curve([(-40,440),(80,322),(240,290),(400,284),(560,290),(720,322),(840,440),(840,700),(-40,700)]); ob(a,f,'#3f7a5c','#173a3c',(0,660),(0,330),'#c8d690',(400,300),(400,480)); a.glow((400,372),250,'#fff0b4',.75,82)
    a.add(brush([(400,-9),(400,10),(400,30)],3,'#120d17',taper=(1,1)),fill(poly([(300,72),(362,26),(438,26),(500,72)]),'#2f5a50'),fill(poly([(420,26),(438,26),(500,72),(450,72)]),'#17302f'),fill(E(400,73,99,12),'#fff3c8')); a.glow((400,86),190,'#ffe6a4',.8,70)
    # the money in the middle
    for x,y,n,c,d in ((352,372,5,'#b8322e','#6b1f26'),(392,360,8,'#f0e2c6','#9c8a80'),(430,374,4,'#33506d','#1a2a42'),(470,364,3,'#b8322e','#6b1f26'),(318,356,2,'#33506d','#1a2a42')):
        a.shade(E(x+8,y+4,28,9),'#173a3c',(0,y-4),(0,y+14),.8)
        for i in range(n): a.add(fill(E(x,y-i*7+4,21,8),d),fill(E(x,y-i*7,21,8),c),*[fill(E(x+math.cos(t)*16,y-i*7+math.sin(t)*6,3,1.6,6),'#fbf0d6') for t in (0,1.2,2.5,3.7,5)])
    for x,y,r in ((250,384,18),(560,388,-24),(520,408,12)): a.add(f'<g transform="translate({x} {y}) rotate({r})">',fill(poly([(-22,-9),(16,-11),(24,9),(-16,12)]),'#8c3436'),fill(poly([(-18,-6),(14,-8),(20,6),(-14,8)]),'#c96a5a'),'</g>')
    ob(a,poly([(634,356),(686,356),(680,412),(640,412)]),'#d9b890','#8a5a44',(690,0),(640,0),'#fff',(632,0),(650,0)); a.add(fill(E(660,356,26,7),'#f3dcb4'),fill(E(660,360,22,5),'#a8623a'))
    # her hand of cards
    HEART=lambda x,y,s:curve([(x,y+s),(x-s*.95,y-s*.05),(x-s*.8,y-s*.75),(x-s*.3,y-s*.8),(x,y-s*.38),(x+s*.3,y-s*.8),(x+s*.8,y-s*.75),(x+s*.95,y-s*.05)])
    SPADE=lambda x,y,s:curve([(x,y-s),(x+s*.9,y+s*.1),(x+s*.62,y+s*.6),(x+s*.14,y+s*.36),(x+s*.3,y+s),(x-s*.3,y+s),(x-s*.14,y+s*.36),(x-s*.62,y+s*.6),(x-s*.9,y+s*.1)])
    for i,(r,n) in enumerate([(-33,'9'),(-22,'9'),(-11,'Q'),(15,'4'),(29,'K')]):
        a.add(f'<g transform="rotate({r} 400 800)">',fill(B(330,398,150,240),'#0f1c22','opacity=".4"'),fill(poly([(324,390),(476,390),(478,640),(322,640)]),'#fdf6e4')); a.shade(poly([(324,390),(476,390),(478,640),(322,640)]),'#c9a894',(484,0),(350,0),.7)
        red=i in (2,3); c='#b8322e' if red else '#2b2434'; a.add(f'<text x="343" y="424" font-size="32" font-weight="700" font-family="Georgia, serif" fill="{c}" text-anchor="middle">{n}</text>',fill((HEART if red else SPADE)(343,440,10),c))
        if i==2:
            a.add(f'<path d="{B(362,404,100,200)}" fill="#f8e6c4" stroke="#b8322e" stroke-width="2"/>'); hair=curve([(384,470),(382,436),(396,420),(412,416),(430,420),(442,438),(440,476),(450,520),(430,530),(394,530),(374,520)]); ob(a,hair,BLOND,BLONDD,(454,0),(390,0)); ob(a,curve([(394,444),(400,430),(414,426),(428,432),(431,456),(424,476),(412,486),(400,476),(393,458)]),'#f3cba4','#c98f74',(434,0),(396,0))
            a.add(fill(poly([(388,428),(384,402),(398,414),(411,398),(424,414),(439,402),(435,428),(411,422)]),'#e8ae3c'),*[fill(E(x,y,3),'#b8322e') for x,y in ((384,402),(411,398),(439,402))],brush([(399,452),(404,455),(409,452)],2.4,'#5a3a34'),brush([(416,452),(421,455),(426,452)],2.4,'#5a3a34'),brush([(407,474),(412,472),(418,475)],2.6,'#b8322e'),brush([(412,456),(414,464),(411,466)],1.6,'#b87a60'))
            a.add(fill(curve([(404,458),(408,467),(404,472),(400,467)]),'#5fa0c0'),fill(E(403,466,1.5,2.2),'#f6fcff')); a.glow((411,548),44,'#ff8a70',.8); ob(a,HEART(411,546,27),'#d23a30','#7a1a26',(440,570),(394,526),'#ff9a80',(388,520),(408,548)); a.add(brush([(394,538),(396,530),(402,527)],3.4,'#ffd8c8'),fill(curve([(362,604),(372,540),(392,520),(384,560),(380,604)]),'#33506d'),fill(curve([(462,604),(452,540),(431,520),(438,560),(444,604)]),'#33506d'))
        elif n=='4': a.add(*[fill(HEART(x,y,15),c) for x in (376,434) for y in (450,560)])
        elif n=='K': a.add(f'<path d="{B(362,404,100,200)}" fill="#f0e2c8" stroke="#2b2434" stroke-width="2"/>',fill(SPADE(410,480,26),c))
        else: a.add(*[fill(SPADE(x,y,13),c) for x in (380,434) for y in (446,494,544)])
        a.add('</g>')
    for g,(x0,y0) in ((1,(196,596)),(-1,(604,596))):
        P=lambda u,v:(x0+u*g,y0+v); ob(a,curve([P(-90,60),P(-60,-6),P(-20,-34),P(30,-40),P(66,-30),P(72,-14),P(44,-4),P(20,10),P(16,60)]),SKIN,SKIND,P(0,70),P(0,-24),'#ffe6c4',P(0,-50),P(0,-14)); a.add(brush([P(30,-38),P(58,-34),P(70,-22)],3,SKIND)); a.add(fill(curve([P(60,-32),P(74,-26),P(70,-16),P(60,-20)]),'#a83f48'))
    return a

def candle():
    """Very close: the candle, two hands, and eighteen dollars that go up in smoke"""
    a=Art(800,600,86); a.add(fill(FULL,'#2a1a30')); a.glow((400,330),430,'#8a3f4a',.95,360); a.glow((400,350),230,'#e98a4a',.85,190)
    for s in (1,-1):
        X=lambda x:x if s==1 else 800-x; d='M'+pt((X(-9),-9))+'L'+pt((X(196),-9))+curve([(X(196),-9),(X(168),150),(X(96),300),(X(30),400),(X(-9),430)],False)[len('M'+pt((X(196),-9))):]+'Z'; ob(a,d,'#6b2a4e','#27122a',(X(-20),0),(X(170),0),'#d9688a',(X(214),0),(X(110),0))
        for k in (.25,.5,.75): a.add(brush([(X(200*k),-9),(X(176*k),150),(X(110*k),300),(X(60*k),390)],11-6*k,'#41183a',taper=(1,.4)),brush([(X(200*k+12),-9),(X(176*k+11),150),(X(110*k+8),290)],4,'#c25a80',taper=(.7,.2)))
    # the smoke, and what it's made of
    sm=[(400,268),(386,226),(412,184),(392,140),(424,96),(404,48),(440,-20)]; L=pts_on([q for q in curve_pts(sm)],40)
    for w,o,c in ((92,.28,'#d9a8a0'),(60,.34,'#ecc8b0'),(26,.5,'#fbe6cc')): d=limb(L,[8+(w-8)*(i/39)**.8 for i in range(40)]); a.add(fill(d,c,f'opacity="{o}" filter="url(#grain)"'))
    def bill(x,y,k,r,n,burn):
        a.add(f'<g transform="translate({x} {y}) rotate({r}) scale({k})">'); T=[(-74,-32),(-30,-37),(20,-29),(74,-34),(72,30),(24,36),(-26,28),(-73,33)]
        if burn: T=T[:3]+[(38,-31),(48,-18),(38,-8),(52,4),(42,14),(50,26),(36,34)]+T[6:]
        d='M'+'L'.join(map(pt,T))+'Z' if burn else curve(T); a.add(f'<path d="{d}" fill="#1f1226" opacity=".4" transform="translate(6 9)"/>'); ob(a,d,'#b9c49a','#5f7a66',(80,40),(-30,-30),'#ffe6a8',(0,48),(0,-10)); a.add(f'<path d="{curve([(-64,-24),(-26,-28),(20,-21),(34,-23),(34,22),(20,27),(-26,20),(-63,24)])}" fill="none" stroke="#4d6b58" stroke-width="2.4"/>',fill(E(-14,-1,14,17),'#dfe2be'),fill(curve([(-22,12),(-20,0),(-14,-10),(-7,-1),(-5,12)]),'#4d6b58'),f'<text x="-50" y="7" font-size="21" font-weight="700" font-family="Georgia, serif" text-anchor="middle" fill="#3f5a4a">{n}</text>',f'<text x="18" y="7" font-size="21" font-weight="700" font-family="Georgia, serif" text-anchor="middle" fill="#3f5a4a">{n}</text>')
        if burn: e=[(20,-29),(38,-31),(48,-18),(38,-8),(52,4),(42,14),(50,26),(36,34),(24,36)]; a.add(brush(e,10,'#3a2028',taper=(.5,.5)),brush([(u+3,v) for u,v in e],5,'#ff9a4a',taper=(.4,.4)),*[fill(E(56+R(0,30),R(-34,30),R(1.4,3),n=6),C_(['#ffb35c','#3a2028','#ffe0a0'])) for _ in range(9)])
        a.add('</g>')
    bill(500,196,.92,-16,10,1); bill(292,150,.84,12,5,1); bill(476,86,.66,20,1,1); bill(330,52,.58,-22,1,0); bill(566,30,.5,14,1,0)
    a.add(*[fill(E(400+R(-120,130),R(30,290),R(1,2.6),n=6),C_(['#ffce7a','#ff9a4a','#fbe6cc']),f'opacity="{R(.5,1):.2f}"') for _ in range(60)])
    tb=curve([(-30,470),(160,446),(400,438),(640,446),(830,470),(830,640),(-30,640)]); ob(a,tb,'#7a3450','#2b1430',(0,640),(0,450),'#ffb070',(400,430),(400,520)); a.glow((400,486),220,'#ffc070',.8,40)
    a.add(*[brush([(400+u*1.1,446+abs(u)*.03),(400+u*1.5,520),(400+u*2,609)],3,'#4b1f3c','opacity=".7"',taper=(.3,1)) for u in range(-360,361,60)],*[brush([(-20,500+i*40),(400,478+i*46),(820,500+i*40)],5,'#d99a5c','opacity=".6"',taper=(1,1)) for i in (0,.35)])
    for x in range(-10,810,17): y=508+math.cos((x-400)/300)*-18+14; a.add(brush([(x,y),(x+R(-2,2),y+10),(x+R(-3,3),y+20)],2.6,'#d99a5c',taper=(1,.3)))
    # the candle, in its dish
    a.shade(E(400,506,110,20),'#1f1226',(0,490),(0,530),.9); ob(a,curve([(304,488),(330,512),(400,520),(470,512),(496,488),(400,498)]),'#c9923e','#5f3a2c',(500,0),(340,0),'#ffe6a0',(296,0),(350,0)); a.add(fill(E(400,488,96,15),'#e0b058'),fill(E(400,489,80,10),'#8a5a34'))
    ob(a,curve([(366,488),(368,340),(376,332),(402,338),(428,332),(434,342),(436,400),(436,488),(400,496)]),'#f8ead0','#b87a5c',(444,480),(380,350),'#fffaf0',(360,0),(388,0)); a.add(fill(E(401,338,30,7),'#ffdf9a'),fill(curve([(372,340),(382,352),(380,392),(374,404),(368,390),(366,350)]),'#fffaf0'),fill(curve([(420,342),(432,344),(434,430),(428,446),(422,428)]),'#ecd2b0'),brush([(401,338),(402,328),(400,318)],3.6,'#33202a',taper=(1,1)))
    a.glow((401,296),120,'#ffd98a',1); ob(a,curve([(401,240),(418,280),(420,306),(401,324),(383,306),(385,280)]),'#ffc24e','#f08a3a',(401,336),(401,280)); a.add(fill(curve([(401,276),(410,300),(401,318),(393,300)]),'#fffbe6'))
    # her hands: a woman at work, plain sleeves and one ring
    for g,ring in ((1,0),(-1,1)):
        P=lambda u,v:(400+(u-400)*g,v); ob(a,curve([P(-30,640),P(20,560),P(110,520),P(170,506),P(196,540),P(170,590),P(90,650)]),'#4d5a6e','#1f2638',P(60,660),P(150,510),'#e0a070',P(200,480),P(140,560)); a.add(fill(curve([P(160,505),P(180,498),P(204,540),P(178,584),P(166,574),P(186,540)]),'#c9b48c'))
        ob(a,curve([P(180,508),P(214,476),P(252,440),P(284,404),P(296,398),P(302,408),P(284,440),P(308,414),P(322,412),P(324,422),P(296,456),P(320,436),P(333,436),P(333,447),P(302,476),P(318,466),P(328,468),P(326,478),P(290,506),P(240,536),P(200,546)]),'#d9a07a','#84504a',P(200,560),P(300,410),'#ffd9a4',P(340,400),P(270,480)); a.add(*[brush([P(*p) for p in l],2.6,'#84504a') for l in ([(284,440),(270,454),(258,462)],[(296,456),(280,470),(268,476)],[(302,476),(286,488),(274,492)])],brush([P(214,476),P(236,452),P(262,446)],3,'#84504a'))
        if ring: a.add(brush([P(288,449),P(294,455),P(299,462)],5,'#f0c860',taper=(1,1)))
    return a
def curve_pts(p,n=12):
    out=[]
    for i in range(len(p)-1):
        a_,b,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for j in range(n): t=j/n; out.append(tuple(.5*(2*b[m]+(c[m]-a_[m])*t+(2*a_[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a_[m]-3*c[m]+d[m])*t**3) for m in (0,1)))
    return out+[p[-1]]

def paint(fs):
    """The names that were asked for, or all of them"""
    out=sys.argv[1]; want=sys.argv[2:]
    for f in fs:
        n=f.__name__.replace('_','-')
        if not want or n in want: s=f().svg(); open(os.path.join(out,n+'.svg'),'w',encoding='utf8').write(s); print(n,len(s)//1024,'KB')
if __name__=='__main__': paint([bridge_kids,girders,liberty_deck,bingo,poker,candle])
