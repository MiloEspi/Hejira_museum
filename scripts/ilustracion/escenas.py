import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from estilo import *
R = random.uniform

def grass(a,C):
    # grass, in clumps
    for c,x0,x1,n,h in [(C[0],-10,810,150,34),(C[1],-10,810,120,42),(C[2],-10,810,95,46)]:
        for _ in range(n):
            x=R(x0,x1); k=.35+.65*abs(math.sin(x*.013+n)); y=466; H=h*k*R(.6,1.35); l=R(3,15); a.add(brush([(x,y),(x+l*.25,y-H*.55),(x+l,y-H)],R(2,4),c,taper=(1,0)))
    for _ in range(26):
        x=R(0,800); H=R(40,66); a.add(brush([(x,466),(x+3,466-H*.6),(x+10,466-H)],1.8,C[3],taper=(1,.5)), fill(curve([(x+9,466-H+3),(x+8,466-H-5),(x+14,466-H-14),(x+14,466-H-3)]),C[4]))

def farm(song=False):
    a = Art(800, 460, 5); full = poly([(-9,-9),(809,-9),(809,470),(-9,470)])
    a.add(fill(full, '#ecd0a4')); a.shade(full, '#b9a08d', (0,0), (0,230)); a.shade(full, '#f6e3b8', (0,300), (0,150))
    a.glow((128,262), 210, '#fbeec9', 1); a.add(fill(curve([(128+31*math.cos(t),246+30*math.sin(t)) for t in [i*.63 for i in range(10)]]), '#fdf5dc'))
    for y,x0,x1,h,c in [(70,300,800,20,'#d3b395'),(104,-20,360,15,'#dcbd99'),(136,420,830,13,'#e6c79d'),(182,40,300,9,'#e9caa0'),(214,330,640,7,'#efd6aa')]:
        n=9; top=[(x0+(x1-x0)*i/n, y-h*math.sin(math.pi*i/n)*R(.4,1.2)) for i in range(n+1)]; bot=[(x1-(x1-x0)*i/n, y+h*.35*math.sin(math.pi*i/n)) for i in range(1,n)]
        d=curve(top+bot); a.add(fill(d,c)); a.shade(d,'#f8e4bd',(0,y+h*.5),(0,y-h*.7),.9)
    # far shore of the prairie: trees, an elevator
    a.add(fill(curve([(560+i*13, 288-R(4,15)) for i in range(20)]+[(815,300),(550,300)]), '#b79a7c'))
    a.add(fill(poly([(708,290),(708,246),(715,240),(715,230),(726,226),(737,231),(737,241),(746,248),(746,290)]),'#a98a72'), fill(poly([(727,227),(737,231),(737,241),(746,248),(746,290),(727,290)]),'#8d7263'))
    a.add(fill(poly([(-9,288),(809,290),(809,470),(-9,470)]),'#cfa25e')); a.shade(poly([(-9,288),(809,290),(809,350),(-9,350)]),'#ebcb8d',(0,288),(0,345))
    v=(420,276)
    for i in range(-9,14):
        x=i*88+R(-8,8); w=R(30,46); q=lambda x,y:(v[0]+(x-v[0])*((y-v[1])/194)**1.18, y)
        L=[q(x,y) for y in (296,320,350,390,430,472)]; M=[q(x+w,y) for y in (472,430,390,350,320,296)]
        d=curve(L,False)+'L'+curve(M,False)[1:]+'Z'; a.add(fill(d,'#b5853f')); a.shade(d,'#8a5c2b',(0,470),(0,325),.95)
        a.add(brush([q(x+w+5,y) for y in (310,350,400,460)],4,'#e7c07c'))
    # long evening shadow
    d=poly([(196,317),(470,307),(536,304),(700,322),(560,336),(330,334)]); a.shade(d,'#6b4526',(260,0),(700,0),1,.15)
    # silo
    sil='M492 306V186C494 162 534 162 537 186V304Z'; a.add(fill(sil,'#d9c8ab')); a.shade(sil,'#85705f',(541,0),(500,0)); a.add(fill('M492 188C494 162 534 162 537 188Q514 196 492 188Z','#a3978b')); a.shade('M492 188C494 162 534 162 537 188Q514 196 492 188Z','#5f5652',(538,0),(505,0))
    for y in range(204,300,15): a.add(brush([(493,y),(514,y+4),(536,y)],1.8,'#8d7868'))
    # barn
    front=poly([(190,319),(189,236),(208,197),(260,171),(312,197),(331,236),(331,319)]); side=poly([(331,236),(471,243),(471,308),(331,319)])
    a.add(fill(side,'#6f2c22')); a.shade(side,'#43190f',(471,0),(345,0),.95)
    a.add(fill(front,'#ab4a32')); a.shade(front,'#d0764c',(186,300),(290,215),1); a.shade(front,'#7d3021',(334,190),(262,215),.95)
    for x in range(200,331,11): a.add(brush([(x,236-max(0,34-abs(x-260)*.62)),(x+R(-1,1),270),(x,318)],R(1,2),'#7d3021','opacity=".75"'))
    for x in range(345,471,13): a.add(brush([(x,240),(x,275),(x,316-(x-331)*.07)],1.5,'#43190f'))
    a.add(fill(poly([(260,166),(422,182),(462,206),(312,193)]),'#8c7768'), fill(poly([(312,193),(462,206),(478,247),(336,241)]),'#6e5a50')); a.shade(poly([(260,166),(422,182),(462,206),(312,193)]),'#b7a189',(262,0),(420,0)); a.shade(poly([(312,193),(462,206),(478,247),(336,241)]),'#443532',(470,0),(340,0))
    for i in range(1,11): a.add(brush([(312+i*14,195+i*1.2),(336+i*13,242+i*.5)],1.6,'#4d3d38'))
    a.add(poly and brush([(184,240),(206,196),(260,167)],7,'#f0dcbb',taper=(.8,.8)), brush([(260,167),(314,196),(337,241)],7,'#d2b594',taper=(.8,.8)))
    a.add(fill(poly([(232,319),(232,262),(289,262),(289,319)]),'#3a1a12'), fill(poly([(214,319),(214,261),(234,261),(234,319)]),'#c26b45')); a.shade(poly([(232,319),(232,262),(289,262),(289,319)]),'#eeb35c',(260,322),(262,276),.95)
    for p in [[(214,261),(234,319)],[(234,261),(214,319)]]: a.add(brush(p,3,'#f0dcbb',taper=(.8,.8)))
    a.add(brush([(228,261),(260,260),(293,261)],4,'#f0dcbb',taper=(.9,.9)), fill(poly([(246,236),(246,209),(274,209),(274,236)]),'#3a1a12')); a.add(fill(curve([(246,236),(250,226),(259,229),(268,224),(274,236)]),'#dcae5e'))
    # windmill
    for p in [[(598,303),(610,196)],[(626,303),(612,196)]]: a.add(brush(p,3,'#5c4335',taper=(.8,.7)))
    for y in (222,248,276): a.add(brush([(610-(y-196)*.11,y),(612+(y-196)*.13,y+1)],2,'#5c4335',taper=(.8,.8)), brush([(610-(y-196)*.11,y),(612+(y-170)*.13,y+24)],1.3,'#5c4335',taper=(.8,.8)))
    for i in range(11):
        t=i*.571; a.add(fill(poly([(611+5*math.cos(t),194+5*math.sin(t)),(611+24*math.cos(t-.13),194+24*math.sin(t-.13)),(611+24*math.cos(t+.13),194+24*math.sin(t+.13))]),'#7b5c48' if i%3 else '#dcc5a2'))
    a.add(fill(poly([(613,193),(642,186),(646,199)]),'#ab4a32'))
    if song:
        a.add(fill(full,'#8a76a6','style="mix-blend-mode:multiply"')); a.shade(full,'#3a3054',(0,-60),(0,250),.75,0)
        a.glow((262,292),150,'#f6b75e',.95,74); a.add(fill(poly([(234,319),(234,263),(289,263),(289,319)]),'#f3bd68'))
        a.shade(poly([(196,319),(320,319),(420,392),(110,392)]),'#f0b25c',(258,316),(262,396),.9)
        a.add(fill(curve([(256,319),(254,300),(255,288),(262,283),(269,288),(271,300),(274,319)]),'#43202a'),fill(curve([(257,281),(257,272),(263,268),(269,273),(268,281),(263,284)]),'#43202a'),brush([(249,276),(249,298),(249,319)],2,'#43202a',taper=(.9,.9)),fill(curve([(246,277),(249,270),(252,277),(249,280)]),'#43202a'))
        rope=[(189,238),(150,262),(104,250),(66,228)]; rope2=[(331,238),(384,268),(440,258),(494,200),(550,232),(611,205)]
        for r in (rope,rope2):
            a.add(brush(r,1.8,'#3b2a35',taper=(.9,.9)))
            for (x,y),(X,Y) in zip(r,r[1:]):
                for k in (.25,.6,.92):
                    x1,y1=x+(X-x)*k,y+(Y-y)*k+3; a.glow((x1,y1+4),17,'#ffce7a',.85); a.add(fill(curve([(x1-3,y1+1),(x1,y1-1),(x1+3,y1+1),(x1+3.4,y1+7),(x1,y1+10),(x1-3.4,y1+7)]),'#fff0c2'))
        a.add(brush([(66,228),(64,270),(63,326)],4,'#3b2a35',taper=(.9,.9)))
        for x,y,w in [(146,358,11),(178,366,12),(213,372,10),(300,372,12),(334,364,10),(362,370,12),(394,358,9)]:
            g=1 if x<258 else -1
            a.add(fill(curve([(x-w*1.5,y+20),(x-w*1.1,y+2),(x-w*.4,y-5),(x+w*.4,y-5),(x+w*1.1,y+2),(x+w*1.5,y+20)]),'#33202e'),fill(curve([(x+w*.62*math.cos(q),y-13+w*.78*math.sin(q)) for q in [k*1.05 for k in range(6)]]),'#33202e'),brush([(x+g*w*.35,y-20),(x+g*w*.68,y-12),(x+g*w*.4,y-5)],2,'#f2ac5e'),brush([(x+g*w*.6,y-3),(x+g*w*1.2,y+5),(x+g*w*1.4,y+16)],2,'#d98a50'))
    # fence, and the veil the wind has left on it
    posts=[(58,372),(262,384),(470,392),(676,398)]
    for k in (.3,.62):
        for (x,y),(X,Y) in zip([(-150,366)]+posts,posts+[(890,404)]): a.add(brush([(x,y-0+58*k-6),((x+X)/2,(y+Y)/2+58*k+2),(X,Y+58*k-6)],1.9,'#5b3b22',taper=(.8,.8)))
    for x,y in posts:
        d=poly([(x-6,y+72),(x-5,y-6),(x+2,y-10),(x+7,y-5),(x+7,y+72)]); a.add(fill(d,'#7a532f')); a.shade(d,'#3d2414',(x+9,0),(x-4,0)); a.add(brush([(x-4,y-3),(x-4,y+30),(x-5,y+66)],2.4,'#e3b877'))
    if song: grass(a,('#6d4a3e','#4a2f36','#2f1f2b','#a87a52','#c99a62')); return a.svg()
    vd=curve([(670,390),(684,384),(706,372),(734,376),(757,360),(786,366),(777,384),(754,390),(738,408),(712,404),(696,424),(680,414)]); a.add(fill(vd,'#fbf4e4','opacity=".88"')); a.shade(vd,'#c4a98f',(700,424),(730,366),.9)
    for p in [[(678,394),(712,386),(748,378),(780,368)],[(682,402),(710,398),(736,396),(752,388)],[(684,410),(696,412),(706,406)]]: a.add(brush(p,2,'#fffdf6'))
    grass(a,('#a8793a','#7c5226','#4f3118','#e6c07a','#f0d596'))
    return a.svg()

def stage(land=False):
    a = Art(800,460,9); full=poly([(-9,-9),(809,-9),(809,470),(-9,470)])
    a.add(fill(full,'#33293a')); a.shade(full,'#1d1726',(0,0),(0,250)); a.glow((400,190),330,'#6b5059',.85,230)
    # painted backdrop: the hall's own prairie, half in the dark
    d=curve([(210,268),(280,250),(350,262),(430,244),(520,258),(600,248),(600,312),(210,312)]); a.add(fill(d,'#4b3b47')); a.shade(d,'#7a5d5c',(400,250),(400,300),.6)
    # back curtain folds
    for i in range(20):
        x=150+i*26; d=curve([(x,-10),(x+9,120),(x+4,240),(x+7,312),(x+17,312),(x+16,200),(x+20,90),(x+15,-10)]); a.shade(d,'#1d1726',(0,-10),(0,310),.8,.15)
    if land:
        w=poly([(150,24),(650,24),(650,312),(150,312)]); a.add(fill(w,'#a9c3cb')); a.shade(w,'#6f98aa',(0,20),(0,190)); a.shade(w,'#f3dcb0',(0,262),(0,130)); a.glow((560,214),120,'#fdf0cb',1,90)
        for x0,x1,y,h in [(165,350,112,26),(420,640,92,30),(300,500,160,16),(170,300,186,11),(480,640,178,10)]:
            n=8; d=curve([(x0+(x1-x0)*k/n,y-h*math.sin(math.pi*k/n)*R(.5,1.2)) for k in range(n+1)]+[(x1-(x1-x0)*k/n,y+h*.22) for k in range(1,n)]); a.add(fill(d,'#d8dcd2')); a.shade(d,'#fdf4dc',(x1,y-h),(x0,y),.95); a.shade(d,'#8fa6ac',(0,y+h*.3),(0,y-h*.4),.7)
        a.add(fill(poly([(150,236),(650,232),(650,312),(150,312)]),'#c3a052')); a.shade(poly([(150,236),(650,232),(650,312),(150,312)]),'#7f8a48',(0,314),(0,244)); a.add(fill(curve([(150,238),(190,230),(240,234),(300,227),(350,236),(250,242)]),'#6f7f5c'))
        a.add('<g transform="translate(-86 0)">'); road=poly([(397,234),(402,234),(486,312),(300,312)]); a.add(fill(road,'#6d625e')); a.shade(road,'#3f363c',(0,314),(0,240))
        for y in (240,248,259,274,294): k=(y-234)/78; a.add(fill(poly([(399.5-3*k-.4,y),(399.5+3*k+.4,y),(399-1+4*k,y+3+11*k),(399-4*k,y+3+11*k)]),'#f4ecd6'))
        a.add('</g>')
        for y in (30,): a.add(brush([(150,y),(152,170),(150,312)],9,'#1d1726',taper=(.8,.8)),brush([(650,y),(648,170),(650,312)],9,'#1d1726',taper=(.8,.8)))
    floor=poly([(-9,310),(809,310),(809,470),(-9,470)]); a.add(fill(floor,'#6b4631')); a.shade(floor,'#33202a',(0,308),(0,372)); 
    for i in range(-10,24):
        x=i*70; a.add(brush([(400+(x-400)*.42,311),(400+(x-400)*.7,372),(400+(x-400)*1.15,470)],2.4,'#3f2822',taper=(.4,1)))
    a.glow((404,372),190,'#f2cd8b',1,38); a.glow((404,372),105,'#fbe7b8',1,22)
    cone='M388 -10L262 372Q404 412 546 372L424 -10Z'; a.shade(cone,'#f0cf98',(400,-60),(400,420),.24 if land else .62,.14 if land else .30)
    for _ in range(46): a.add(f'<circle cx="{R(320,486):.0f}" cy="{R(50,340):.0f}" r="{R(.7,1.7):.1f}" fill="#fdeecb" opacity=".7"/>')
    # stool with a glass
    for p in [[(492,300),(482,376)],[(528,300),(540,374)],[(504,300),(504,384)],[(518,300),(524,383)]]: a.add(brush(p,5,'#7a4a2e',taper=(.8,.7)))
    a.add(brush([(488,340),(510,345),(535,339)],3,'#a86c42',taper=(.8,.8)), fill(curve([(482,297),(510,290),(538,297),(537,305),(510,311),(483,305)]),'#b77a4a')); a.shade(curve([(482,297),(510,290),(538,297),(537,305),(510,311),(483,305)]),'#5f3625',(540,0),(495,0))
    a.add(fill('M503 270L506 296Q513 299 520 296L522 270Z','#dfe2d6','opacity=".55"'), fill('M504 281L506 296Q513 299 520 296L521 281Z','#f8f1dc','opacity=".7"'), brush([(505,272),(507,284),(508,294)],2,'#fffaf0'))
    # microphone
    a.shade(curve([(404,376),(470,384),(560,402),(556,408),(460,394),(400,384)]),'#3a2426',(404,0),(560,0),.9)
    a.add(brush([(401,150),(401,260),(402,372)],7,'#a69a94',taper=(.9,.9)), brush([(399,152),(399,260),(400,370)],2.4,'#fbf1dc',taper=(.9,.9)), brush([(404,152),(404,260),(405,370)],2,'#4b3f48',taper=(.9,.9)))
    a.add(fill(curve([(396,238),(408,238),(409,258),(395,258)]),'#cbbfb2'))
    base=curve([(366,376),(384,367),(404,364),(424,367),(441,376),(424,386),(402,389),(380,386)]); a.add(fill(base,'#8d827f')); a.shade(base,'#3f3440',(440,388),(400,368)); a.add(brush([(372,374),(390,368),(408,366)],3,'#fff6e2'))
    head=curve([(378,92),(384,70),(402,62),(421,70),(427,92),(426,122),(418,142),(402,149),(387,142),(379,122)]); a.add(fill(head,'#b9ada3')); a.shade(head,'#4a3e49',(431,0),(394,0)); a.shade(head,'#fff3da',(374,60),(404,110),.95)
    for x,w in [(384,3.4),(393,4),(402.5,4.4),(412,4),(421,3.4)]: a.add(brush([(402.5+(x-402.5)*.8,72),(x,100),(402.5+(x-402.5)*.85,138)],w,'#40343f',taper=(.3,.3)))
    a.add(brush([(377,107),(402,113),(428,107)],8,'#d9cdbd',taper=(.8,.8)), brush([(379,105),(396,110),(408,110)],2.4,'#fffaf0'), brush([(388,146),(402,152),(417,146)],8,'#6c6068',taper=(.7,.7)))
    # side curtains: each fold is a dark plane, a middle one and a lit edge
    for s in (1,-1):
        X=lambda x:x if s==1 else 800-x
        edge=[(176,-10),(170,80),(150,170),(118,240),(112,262),(128,330),(142,412)]
        d='M'+pt((X(-10),-10))+'L'+curve([(X(x),y) for x,y in edge],False)[1:]+f'L{X(-10)} 416Z'; a.add(fill(d,'#8c3436')); a.shade(d,'#4b1a26',(X(-10),0),(X(130),0),.95)
        for k in (.14,.31,.47,.63,.79,.93):
            line=[(X(x*k-4),y) for x,y in edge]; w=17-6*k
            a.add(brush(line,w,'#5a1f29',taper=(.8,.9)), brush([(p[0]+s*w*.72,p[1]) for p in line],5,'#b9524a',taper=(.6,.7)))
        a.add(brush([(X(x-3),y) for x,y in edge],4.5,'#e08d6a',taper=(.5,.7)))
        a.add(brush([(X(-10),268),(X(50),276),(X(117),254)],13,'#c08a45',taper=(.9,.8)), brush([(X(0),265),(X(52),272),(X(114),251)],3,'#f3cf8c'))
        for i in range(8): a.add(brush([(X(100+i*2.6),258),(X(101+i*2.8),278),(X(99+i*3.2),298+R(-4,4))],2.6,'#d9a65c' if i%2 else '#9c6a35',taper=(1,.5)))
    val=curve([(-20,-20),(-20,34),(60,52),(133,36),(200,54),(267,37),(334,55),(400,38),(467,55),(533,37),(600,54),(667,36),(740,52),(820,34),(820,-20)]); a.add(fill(val,'#7d2d32')); a.shade(val,'#3f1622',(0,-12),(0,50))
    for i in range(24): x=i*35; a.add(brush([(x+12,-10),(x+8,18),(x+10,44)],6,'#54202a'))
    # the first row, from behind, lit on the side that faces the stage
    for x,w,t in [(40,30,'hat'),(128,26,'bun'),(214,29,'short'),(300,25,'curl'),(388,30,'short'),(476,26,'bun'),(566,31,'hat'),(652,25,'curl'),(738,29,'short')]:
        y=424+R(-7,8); D='#1c1420'
        r=w*.62; hy=y+4; g=1 if x<400 else -1
        sh=curve([(x-w*1.9,485),(x-w*1.5,y+40),(x-w*.5,y+27),(x+w*.5,y+27),(x+w*1.5,y+40),(x+w*1.9,485)]); hd=curve([(x-r,hy),(x-r*.72,hy-r*.95),(x,hy-r*1.3),(x+r*.72,hy-r*.95),(x+r,hy),(x+r*.6,hy+r*1.1),(x+r*.5,hy+r*1.7),(x-r*.5,hy+r*1.7),(x-r*.6,hy+r*1.1)])
        a.add(fill(sh,D),fill(hd,D))
        if t=='hat': a.add(fill(curve([(x-r*2,hy-r*.35),(x-r,hy-r*.75),(x+r,hy-r*.75),(x+r*2,hy-r*.4),(x+r,hy-r*.12),(x-r,hy-r*.12)]),D),fill(poly([(x-r*.95,hy-r*.5),(x-r*.8,hy-r*1.65),(x-r*.25,hy-r*1.85),(x,hy-r*1.7),(x+r*.3,hy-r*1.87),(x+r*.82,hy-r*1.62),(x+r*.95,hy-r*.5)]),D),brush([(x+g*r*.85,hy-r*1.55),(x+g*r*.95,hy-r*.8),(x+g*r*1.9,hy-r*.45)],2.4,'#d58f62'))
        if t=='bun': a.add(fill(curve([(x+r*.55*math.cos(q),hy-r*1.45+r*.45*math.sin(q)) for q in [k*1.05 for k in range(6)]]),D))
        if t=='curl': a.add(*[fill(curve([(x+r*1.05*math.cos(q)+7*math.cos(u),hy-1+r*1.1*math.sin(q)+7*math.sin(u)) for u in (0,1.25,2.5,3.8,5)]),D) for q in [2.6+k*.45 for k in range(10)]])
        if t!='hat': a.add(brush([(x+g*r*.25,hy-r*(1.26 if t!='curl' else 1.4)),(x+g*r*.8,hy-r*(.9 if t!='curl' else 1.1)),(x+g*r*(1.02 if t!='curl' else 1.36),hy)],2.4,'#d58f62'))
        a.add(brush([(x+g*w*.6,y+29),(x+g*w*1.4,y+39),(x+g*w*1.75,y+58)],2.4,'#a9664d'))
    return a.svg()

def cape(t):
    """t: 0 the skater, 1 the crow"""
    a=Art(1060,450,12); full=poly([(-9,-9),(1069,-9),(1069,460),(-9,460)])
    a.add(fill(full,'#c9ced2')); a.shade(full,'#98a5b2',(0,-20),(0,190)); a.shade(full,'#efe3da',(0,262),(0,120))
    a.glow((770,196),260,'#fbeee0',.95,110)
    # frosted far shore, three depths
    for c,l,y,h,x0,x1 in [('#b9c0c7','#dfe2e4',238,20,-20,1080),('#98a2ac','#d5dadd',243,36,-20,430),('#77838f','#e6e8e8',249,58,-30,235)]:
        x=x0; crowns=[]
        while x<x1:
            f=min(1,(x1-x)/140) if x1<1000 else R(.4,1); H=h*R(.55,1.05)*f+3; W=H*.55+7; crowns.append((x,H,W)); x+=W*R(.6,1)
        for x,H,W in crowns:
            d=curve([(x-W*.7,y),(x-W*.8,y-H*.45),(x-W*.35,y-H*.9),(x+W*.2,y-H),(x+W*.7,y-H*.62),(x+W*.75,y)]); a.add(fill(d,c)); a.shade(d,l,(x+W*.7,y-H),(x-W*.1,y-H*.3),.95)
            if h>30:
                for k in (-.4,0,.4): a.add(brush([(x,y),(x+W*k*.5,y-H*.5),(x+W*k,y-H*.86)],1.8,'#5f6b77',taper=(1,0)))
    ice=poly([(-9,246),(1069,240),(1069,460),(-9,460)]); a.add(fill(ice,'#e3e6e6')); a.shade(ice,'#a9b6c1',(0,470),(0,300),.95); a.shade(poly([(-9,246),(1069,240),(1069,290),(-9,290)]),'#f7f1ea',(0,244),(0,286))
    for _ in range(34):
        y=258+190*random.random()**1.5; k=(y-240)/200; x=R(-60,1040); L=R(60,250)*(.4+k); d=[(x+L*i/5,y+R(-2,2)*(1+2*k)) for i in range(6)]; a.add(brush(d,R(2,8)*(.4+k),random.choice(['#f8f6f1','#f3f0eb','#c3ccd3','#b4c0ca']),'opacity=".85"'))
    for p in [[(60,452),(180,396),(262,384),(392,340),(520,330)],[(262,384),(300,420),(372,452)],[(1060,392),(930,366),(846,372),(740,338),(690,334)],[(846,372),(800,410),(812,452)]]: a.add(brush(p,3.2,'#8797a5'), brush([(x+1,y+3) for x,y in p],1.8,'#fbfaf6'))
    if t is None:
        return a.svg()
    # figure
    cx,cy=530,232-22*t; N,B,S='#1f1b25','#2e2833','#4d4652'
    f=min(1,(1-t)*3)
    a.add('<g transform="translate(530 384) scale(.84) translate(-530 -384)">')
    a.shade(curve([(cx-110-60*t,384),(cx,374),(cx+70+60*t,382),(cx+10,396)]),'#6d7c8b',(cx,376),(cx,402),.95*(1-t*.6),.1)
    wing=lambda s:(lambda sh,A1,A2,L1,L2:(sh,(sh[0]+s*L1*math.cos(A1),sh[1]+L1*math.sin(A1)),(sh[0]+s*(L1*math.cos(A1)+L2*math.cos(A2)),sh[1]+L1*math.sin(A1)+L2*math.sin(A2))))((cx+s*15,cy-58),*( [1.12-1.5*t*(1.0 if s<0 else .86), 1.35-1.72*t*(1 if s<0 else .9)]),44+22*t,42+58*t)
    lean=lambda x,y:(cx+x+(y+60)*-.05*(1-t),cy+y)
    # legs, skates
    for x,k in [(-9,-13),(11,17)]:
        a.add(brush([lean(x,70),lean(x+k*.4,108),lean(x+k*.7,137)],13,N,taper=(1,.8)))
        q=lean(x+k*.7,137); d=curve([(q[0]-8,q[1]-10),(q[0]+7,q[1]-10),(q[0]+10,q[1]+1),(q[0]+22,q[1]+6),(q[0]+20,q[1]+11),(q[0]-8,q[1]+10)]); a.add(fill(d,N),brush([(q[0]-13,q[1]+15),(q[0]+6,q[1]+15.5),(q[0]+28,q[1]+12)],3.6,'#5d6f7e',taper=(.8,.4)),brush([(q[0]-7,q[1]-6),(q[0]-7,q[1]+6)],2,S))
    sk=curve([lean(*p) for p in [(-19,-22),(19,-22),(25,30),(36,82),(44,112),(24,106),(8,116),(-12,106),(-36,113),(-52,102),(-36,50),(-25,10)]]); a.add(fill(sk,B)); a.shade(sk,N,(cx-46,0),(cx+14,0)); 
    for p in [[(-8,0),(-16,50),(-30,104)],[(5,0),(8,55),(6,108)],[(14,0),(24,50),(38,104)]]: a.add(brush([lean(*q) for q in p],4,S,taper=(0,1)))
    for s in (-1,1):
        sh,el,ha=wing(s); hip=(cx+s*20,cy+18-14*t)
        def on(u): return (sh[0]+(el[0]-sh[0])*u*2,sh[1]+(el[1]-sh[1])*u*2) if u<.5 else (el[0]+(ha[0]-el[0])*(u-.5)*2,el[1]+(ha[1]-el[1])*(u-.5)*2)
        a.add(fill(curve([(cx,cy-66),sh,on(.25),el,on(.75),ha,((ha[0]*2+hip[0])/3,(ha[1]*2+hip[1])/3+16*t),(cx+s*30,cy+6),(cx,cy+14)]),N))
        for rows,LL,col,ed in [(17,1,N,S),(13,.62,B,S),(9,.36,'#37313d','#6b6270')]:
            for i in range(rows):
                u=i/(rows-1); r=on(u); ang=1.62-(1.62-(math.atan2(ha[1]-el[1],abs(ha[0]-el[0]))+.22))*u**1.7
                if t<.3: ang=1.45+.25*(1-u)
                L=LL*((44+30*t)+(20+62*t)*math.sin(u*2.3))*R(.86,1.08); e=(r[0]+s*L*math.cos(ang),r[1]+L*math.sin(ang)); m=((r[0]+e[0])/2+s*L*.09,(r[1]+e[1])/2-L*.05)
                a.add(brush([r,m,e],15+3*t,col,taper=(1,.12)), brush([(r[0]+s*4,r[1]+2),(m[0]+s*4,m[1]),e],1.9,ed,taper=(0,0)))
        a.add(brush([(cx+s*4,cy-64),sh,el,ha],15,B,taper=(1,.5)), brush([(cx+s*10,cy-70),(sh[0],sh[1]-5),(el[0],el[1]-6),(ha[0],ha[1]-3)],4,'#8b8290',taper=(.2,0)))
    a.add(fill(curve([(cx-17,cy-66),(cx,cy-74),(cx+17,cy-66),(cx+19,cy-20),(cx,cy-6),(cx-19,cy-20)]),N))
    for k,(yy,ww) in enumerate([(-68,25),(-60,30),(-52,27)]):
        for n in range(9): u=n/4-1; a.add(brush([(cx+u*ww*.7,cy+yy),(cx+u*ww,cy+yy+9),(cx+u*ww*1.12,cy+yy+17)],7,[S,B,'#37313d'][k],taper=(1,0)))
    # hair in the wind, seen from behind, and the beret
    if t<.95:
        a.add(f'<g opacity="{min(1,(1-t)*2.6):.2f}">')
        hr=curve([(cx+15,cy-95),(cx+17,cy-80),(cx+10,cy-62),(cx-8,cy-58),(cx-30,cy-62),(cx-58,cy-54),(cx-82,cy-60),(cx-56,cy-70),(cx-76,cy-78),(cx-44,cy-80),(cx-16,cy-94)]); a.add(fill(hr,'#c39e68')); a.shade(hr,'#8a6741',(cx+16,cy-56),(cx-10,cy-88))
        for y0,y1,x1 in [(-90,-76,-70),(-86,-70,-60),(-80,-62,-78),(-74,-60,-52),(-86,-84,-52)]: a.add(brush([(cx+8,cy+y0),(cx-22,cy+(y0+y1)/2+4),(cx+x1,cy+y1)],3.6,'#ecd3a0',taper=(.3,0)))
        a.add('</g>')
    else: a.add(fill(curve([(cx-13,cy-98),(cx+13,cy-98),(cx+16,cy-74),(cx,cy-60),(cx-16,cy-74)]),N))
    a.add(fill(curve([(cx-20,cy-92),(cx-17,cy-108),(cx-2,cy-116),(cx+17,cy-110),(cx+23,cy-97),(cx+14,cy-89),(cx-6,cy-87)]),N), brush([(cx-10,cy-111),(cx+4,cy-113),(cx+17,cy-104)],3.4,'#8b8290'))
    if t>.8: a.add(fill(curve([(cx+12,cy-98),(cx+30,cy-95),(cx+50,cy-84),(cx+30,cy-85),(cx+12,cy-82)]),'#37313d'), f'<circle cx="{cx+13}" cy="{cy-97}" r="2.4" fill="#e9b45c"/>')
    a.add('</g>')
    for _ in range(20):
        y=R(20,430); x=random.choice([R(-40,240),R(700,1000)]); L=R(40,150); a.add(brush([(x,y),(x+L*.4,y-R(1,6)),(x+L,y-R(-2,7))],R(1.2,3.4),'#fffdf8','opacity=".75"'))
    return a.svg()

def intro():
    """The lake for the opening screen. The middle stays clear, so it can be cropped to a phone."""
    a=Art(1600,1000,21); full=poly([(-9,-9),(1609,-9),(1609,1010),(-9,1010)]); H=590
    a.add(fill(full,'#c9ced2')); a.shade(full,'#7f90a1',(0,-60),(0,400)); a.shade(full,'#f2e2d5',(0,H+20),(0,290)); a.glow((1010,H-60),430,'#fdeedd',1,190)
    for x0,x1,y,h in [(-60,520,150,26),(980,1660,110,30),(240,760,270,16),(1080,1500,300,15),(560,1000,70,18)]:
        n=9; d=curve([(x0+(x1-x0)*k/n,y-h*math.sin(math.pi*k/n)*R(.4,1.2)) for k in range(n+1)]+[(x1-(x1-x0)*k/n,y+h*.3) for k in range(1,n)]); a.add(fill(d,'#bcc4cb')); a.shade(d,'#eceae6',(x1,y-h),(x0,y+h),.9)
    for c,l,y,h,x0,x1 in [('#b9c0c7','#dfe2e4',H-6,32,-30,1640),('#98a2ac','#d5dadd',H-1,58,-30,560),('#98a2ac','#d5dadd',H-2,44,1290,1640),('#77838f','#e6e8e8',H+6,104,-40,330)]:
        x=x0; crowns=[]
        while x<x1:
            f=min(1,abs(x1-x)/200) if x0<0 and x1<1000 else min(1,abs(x-x0+30)/200) if x0>0 else R(.4,1); T=h*R(.55,1.05)*f+4; W=T*.55+9; crowns.append((x,T,W)); x+=W*R(.6,1)
        for x,T,W in crowns:
            d=curve([(x-W*.7,y),(x-W*.8,y-T*.45),(x-W*.35,y-T*.9),(x+W*.2,y-T),(x+W*.7,y-T*.62),(x+W*.75,y)]); a.add(fill(d,c)); a.shade(d,l,(x+W*.7,y-T),(x-W*.1,y-T*.3),.95)
            if h>40:
                for k in (-.5,-.2,.1,.4): a.add(brush([(x,y),(x+W*k*.5,y-T*.5),(x+W*k,y-T*.86)],2.2,'#5f6b77',taper=(1,0)))
    ice=poly([(-9,H),(1609,H-6),(1609,1010),(-9,1010)]); a.add(fill(ice,'#e3e6e6')); a.shade(ice,'#93a4b3',(0,1040),(0,690),.95); a.shade(poly([(-9,H),(1609,H-6),(1609,H+80),(-9,H+80)]),'#f9f1e8',(0,H),(0,H+76))
    for _ in range(58):
        y=H+14+400*random.random()**1.5; k=(y-H)/410; x=R(-90,1560); L=R(80,340)*(.4+k); a.add(brush([(x+L*i/5,y+R(-3,3)*(1+2*k)) for i in range(6)],R(3,11)*(.4+k),random.choice(['#f8f6f1','#f3f0eb','#c3ccd3','#b4c0ca']),'opacity=".8"'))
    for q in [[(-10,960),(170,880),(300,866),(480,790),(690,772)],[(300,866),(360,930),(520,1010)],[(1610,850),(1400,820),(1270,826),(1110,770),(950,764)],[(1270,826),(1200,900),(1230,1010)]]: a.add(brush(q,4.4,'#7f91a1'), brush([(x+1,y+4) for x,y in q],2.4,'#fbfaf6'))
    return a.svg()

if __name__=='__main__':
    o=sys.argv[1]
    for n,s in [('farm',farm()),('farm-song',farm(True)),('stage',stage()),('stage-land',stage(True)),('lake',cape(None)),('intro',intro())]:
        open(f'{o}/{n}.svg','w').write(s); print(n,len(s)//1024,'KB')
