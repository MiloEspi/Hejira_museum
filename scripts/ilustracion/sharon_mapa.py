"""The letter of “Song for Sharon”, unfolded as a map: New York harbour, and by the railway the prairie.
python scripts/ilustracion/sharon_mapa.py public/illustrations/sharon/letter-map.webp
The harbour is true to shape, traced by hand from real coordinates: the outlines in public/maps are too coarse to have rivers here.
What is above it is not to scale, and the page says so. What can be tapped on it is in components/encounter/sharon/places.ts: if something moves here, it moves there."""
from sharon import *
import pathlib, subprocess, tempfile
from PIL import Image
W,H=1120,1280

def G(lon,lat): return ((lon+74.205)*3221,1250-(lat-40.588)*4250)
def GG(s): v=[float(t) for t in s.split()]; return [G(-74-v[i]/1e3,40+v[i+1]/1e3) for i in range(0,len(v),2)]
# west of 74° and north of 40°, in thousandths of a degree
MANHATTAN=GG('17.5 704.5 19 711 13.5 726.5 11.5 740 9.5 751.5 .5 764 -8.5 775.5 -20 792.5 -36 816 -46 833 -54 850 -68 868 -77 878 -89 873 -82 860 -72 848 -65.5 834 -66 818 -71.5 802 -64 790 -58 777 -44 761 -38 750 -29 740 -26.5 728 -26 713 -23.5 710.5 -10 709 1 705 10 701')
LONG_ISLAND=GG('-160 800 -120 792 -88 786 -65 780 -63 777 -52 760 -40 744 -38 737.5 -37 730 -30 713 -26 703 -5 704 1 695 12 684 19 677 12 669 1 665 23 650 39 638 41 623 34 608 14 599 0 590 12 577 -20 572 -90 575 -160 580')
STATEN=GG('72 644 90 647 115 642 140 642 160 644 184 645 200 630 200 610 205 590 220 557 250 520 255 500 230 500 190 512 150 530 110 548 85 570 60 593 54 603 62 620 71 632')
JERSEY=GG('140 648 110 651 80 654 62 664 55 665 68 680 50 696 41 704 33 715 24 740 23 753 17 768 0 785 -20 810 -38 850 -55 870 -80 910 330 910 330 640 200 646 170 651 150 675 135 700 116 716 110 712 115 695 125 670')
BRONX=GG('-80 880 -91 872 -84 858 -74 846 -69 834 -69 818 -76 803 -90 806 -120 812 -160 815 -160 910 -80 910')
GOVERNORS=GG('20 687 14 693 10 691 13 685 19 684'); LIBERTY=GG('47.5 688.5 44 691 41.5 689.5 44 687.5'); ELLIS=GG('42 699.5 39 700.5 37.5 698.5 40 697.5'); ROOSEVELT=GG('-41 772 -45 768 -54 754 -51 753 -42 765')

def inside(p,x,y):
    r=False
    for (x0,y0),(x1,y1) in zip(p,p[1:]+p[:1]):
        if (y0>y)!=(y1>y) and x<(x1-x0)*(y-y0)/(y1-y0)+x0: r=not r
    return r

def tree(a,x,y,s,c):
    a.add(brush([(x,y+2*s),(x,y-3*s),(x,y-8*s)],2.4*s,'#5b4636',taper=(1,.6))); d=curve([(x-8*s,y-6*s),(x-7*s,y-14*s),(x-1*s,y-20*s),(x+6*s,y-15*s),(x+8*s,y-7*s),(x,y-3*s)]); a.add(fill(d,c),brush([(x-5*s,y-12*s),(x-2*s,y-17*s),(x+3*s,y-17*s)],2.4*s,'#dfe0b0','opacity=".7"'))
def house(a,x,y,s,c,r_):
    a.add(fill(B(x-6*s,y-9*s,12*s,9*s),c),fill(B(x+1*s,y-9*s,5*s,9*s),'#5b4152','opacity=".28"'),fill(poly([(x-8*s,y-8*s),(x,y-16*s),(x+8*s,y-8*s)]),r_),fill(B(x-3.6*s,y-6*s,3*s,3.4*s),'#5b4a4c'))
def block(a,x,y,w,h,c,lit='#f6dca6'):
    a.add(fill(B(x,y-h,w,h),c),fill(B(x+w*.62,y-h,w*.38,h),'#33293a','opacity=".22"'),fill(B(x-.6,y-h-1.6,w+1.2,2.6),'#f6ead0','opacity=".8"')); [a.add(fill(B(x+2+q*4.6,y-h+4+r_*6.4,2.2,3),lit if random.random()<.4 else '#4a4456')) for q in range(int((w-3)/4.6)) for r_ in range(int((h-4)/6.4))]
def elevator(a,x,y,k,c,d):
    P=lambda u,v:(x+u*k,y-v*k); f=poly([P(-20,0),P(-20,66),P(-11,76),P(-11,92),P(0,100),P(11,92),P(11,76),P(20,66),P(20,0)]); ob(a,f,c,d,P(24,0),P(-10,0),'#ffe6b8',P(-26,0),P(-8,0)); a.add(brush([P(-21,65),P(-11,76)],3*k,'#4a3a38',taper=(1,1)),brush([P(11,76),P(21,65)],3*k,'#4a3a38',taper=(1,1)),fill(poly([P(20,0),P(20,28),P(38,20),P(38,0)]),d),fill(B(x-5*k,y-50*k,10*k,10*k),d))

def track(a,p,w=9):
    """A railway line on the map: sleepers and two rails"""
    q=pts_on(p,int(sum(math.hypot(x1-x0,y1-y0) for (x0,y0),(x1,y1) in zip(p,p[1:]))/9))
    for i,(x,y) in enumerate(q):
        x0,y0=q[max(i-1,0)]; x1,y1=q[min(i+1,len(q)-1)]; k=math.hypot(x1-x0,y1-y0); nx,ny=-(y1-y0)/k*w*.8,(x1-x0)/k*w*.8; a.add(brush([(x-nx,y-ny),(x,y),(x+nx,y+ny)],3,'#6b4631',taper=(1,1)))
    for s in (-1,1):
        L=[]
        for i,(x,y) in enumerate(q): x0,y0=q[max(i-1,0)]; x1,y1=q[min(i+1,len(q)-1)]; k=math.hypot(x1-x0,y1-y0); L.append((x-(y1-y0)/k*w*.42*s,y+(x1-x0)/k*w*.42*s))
        a.add(brush(L,2.4,'#33293a',taper=(1,1)))
def bez(*p,n=14):
    """A smooth line through points, as points"""
    out=[]
    for i in range(len(p)-1):
        a_,b,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for j in range(n):
            t=j/n; out.append(tuple(.5*(2*b[m]+(c[m]-a_[m])*t+(2*a_[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a_[m]-3*c[m]+d[m])*t**3) for m in (0,1)))
    return out+[p[-1]]

def letter_map():
    a=Art(W,H,71); full=B(-9,-9,W+18,H+18); a.add(fill(full,'#f4e8cf')); a.shade(full,'#e0c79e',(0,H+60),(0,H-260),.55); a.shade(full,'#e6d0aa',(-20,0),(160,0),.5)
    a.defs.append(f'<clipPath id="sheet"><path d="{curve([(26,150),(30,60),(120,30),(420,24),(760,30),(1010,24),(1092,60),(1096,420),(1090,860),(1096,1180),(1060,1252),(700,1256),(330,1250),(70,1256),(26,1200),(30,760),(24,430)])}"/></clipPath>'); a.add('<g clip-path="url(#sheet)">')
    sea=B(0,380,W,900); a.add(fill(sea,'#8fb3b4')); a.shade(sea,'#5f8d9a',(0,H),(0,700),.8);
    ripples(a,150,20,W-20,640,1250,['#c9dcd2','#6f9aa4','#dfe8da','#4f7f90'],.42)
    # the land, all of it under one light from the west
    top=curve([(-20,-20),(W+20,-20),(W+20,560),(980,470),(600,400),(-20,560)])
    a.add(fill(top,'#d2c795')); 
    for d,c,dk in [(JERSEY,'#cdbb8a','#9a8560'),(BRONX,'#c3bd8c','#8f8a62'),(LONG_ISLAND,'#dcc095','#a5805e'),(STATEN,'#b5b983','#7a8259'),(MANHATTAN,'#e6d3ac','#a98c70')]:
        p=curve(d) if d not in (MANHATTAN,) else poly(d); a.add(f'<path d="{p}" fill="#3f6b7c" opacity=".45" transform="translate(5 7)"/>',f'<path d="{p}" fill="none" stroke="#dbe6d6" stroke-width="13" opacity=".7"/>',fill(p,c)); x0,x1=min(q[0] for q in d),max(q[0] for q in d); a.shade(p,dk,(x1+30,0),(x0+(x1-x0)*.35,0),.7); a.add(f'<path d="{p}" fill="none" stroke="#6b5038" stroke-width="2.6" opacity=".75"/>')
    for d in (GOVERNORS,LIBERTY,ELLIS,ROOSEVELT): p=curve(d); a.add(f'<path d="{p}" fill="none" stroke="#dbe6d6" stroke-width="7" opacity=".7"/>',fill(p,'#b9b983'),f'<path d="{p}" fill="none" stroke="#6b5038" stroke-width="2" opacity=".75"/>')
    # going north the harbour becomes hills, and the hills become the prairie
    up=curve([(-20,-20),(W+20,-20),(W+20,350),(1000,372),(860,330),(760,352),(640,330),(500,372),(330,352),(170,392),(-20,372)]); a.add(fill(up,'#b9b483')); a.shade(up,'#dfe0b0',(0,140),(0,400),.2,.8)
    wh=curve([(-20,-20),(560,-20),(600,90),(520,190),(560,270),(440,330),(250,318),(90,350),(-20,330)]); a.add(fill(wh,'#dcb866')); a.shade(wh,'#f3dc9c',(0,-20),(520,200),.95); a.shade(wh,'#b5853f',(0,360),(0,230),.6)
    for i in range(9): x=-60+i*78; a.add(brush([(x+90,30),(x+40,150),(x-30,330)],7,'#c79a4a','opacity=".45"',taper=(.2,1)))
    for _ in range(150):
        x,y=R(20,540),R(40,326)
        if not(110<x<460 and 60<y<200): h=R(8,15); a.add(brush([(x,y),(x+1,y-h*.6),(x+4,y-h)],2.6,random.choice(['#b07f35','#f6e3a6','#96692c']),taper=(1,.2)))
    for x0,x1,y,h,c,l in [(560,800,300,60,'#9aa77a','#d3d6a0'),(690,960,268,72,'#8c9c74','#c9cf9a'),(880,1140,318,64,'#97a578','#d3d6a0'),(1010,1160,250,60,'#8c9c74','#c9cf9a')]:
        d=curve([(x0,y)]+[(x0+(x1-x0)*i/6,y-h*math.sin(math.pi*i/6)*R(.75,1.1)) for i in range(1,6)]+[(x1,y),((x0+x1)/2,y+22)]); ob(a,d,c,'#64785e',(x1,0),(x0+(x1-x0)*.3,0),l,(x0-10,0),(x0+(x1-x0)*.5,0))
    # the Hudson, up between the hills, as far as the great river of the north
    hud=bez((664,450),(696,388),(728,332),(752,290),(778,250),(812,214),(850,178)); n=len(hud); a.add(fill(limb(hud,[40-26*(i/(n-1)) for i in range(n)]),'#8fb3b4')); a.add(brush([(x-3,y) for x,y in hud[30:]],4,'#dbe6d6',taper=(1,.3)))
    stl=bez((560,40),(660,86),(770,150),(880,176),(990,140),(1130,96)); ob(a,limb(stl,[26+22*math.sin(math.pi*i/(len(stl)-1)) for i in range(len(stl))]),'#8fb3b4','#5f8d9a',(0,210),(0,90)); a.add(brush([(x,y-12) for x,y in stl],3.4,'#dbe6d6',taper=(.6,.6)))
    for _ in range(95):
        x,y=R(560,1100),R(60,372)
        if min(math.hypot(x-p[0],y-p[1]) for p in hud+stl)>30 and not(850<x<1070 and 90<y<230) and not(540<x<730 and 290<y<400): (pine(a,x,y,R(26,40),'#6f8a68','#46604f') if y<240 else tree(a,x,y,R(.9,1.4),random.choice(['#7f9564','#94a56c','#6d8659'])))
    # streets, houses and trees on the three shores
    keep=[(306,1064,92),(745,540,64),(735,425,60),(655,668,60),(600,742,60)]
    def clear(x,y): return all(math.hypot(x-p,y-q)>d for p,q,d in keep)
    for i in range(26): y=470+i*30; a.add(brush([(792+i*3,y+30),(950,y+4+i),(W,y-20)],2,'#f3e3c4','opacity=".7"',taper=(.7,.7))) if y<1080 else 0
    for i in range(9): x=850+i*34; a.add(brush([(x,470),(x-10+i*3,760),(x-30+i*4,1070)],2,'#f3e3c4','opacity=".6"',taper=(.7,.7)))
    L=[]
    for P_,m in ((LONG_ISLAND,64),(STATEN,30),(JERSEY,46)):
        k=t=0
        while k<m and t<4000:
            t+=1; x,y=R(30,1092),R(400,1240)
            if inside(P_,x,y) and inside(P_,x-18,y) and inside(P_,x+18,y+6) and inside(P_,x,y-16) and clear(x,y) and all(math.hypot(x-p,(y-q)*1.4)>(25 if P_ is STATEN else 34) for p,q,_ in L): L.append((x,y,P_)); k+=1
    a.add('<g opacity=".78">')
    for x,y,P_ in sorted(L,key=lambda t:t[1]):
        z=random.random()
        if P_ is STATEN: (tree(a,x,y,R(1,1.5),random.choice(['#7f9564','#94a56c','#6d8659'])) if z<.6 else house(a,x,y,R(1.1,1.4),random.choice(['#f3ead8','#e9d3b0','#d9b9a0']),random.choice(['#a4503a','#6f6266','#8c5a4a'])))
        elif P_ is LONG_ISLAND: (house(a,x,y,R(1.1,1.45),random.choice(['#c98d6e','#e3c6a0','#b5715a','#efe2c4']),random.choice(['#7d4a42','#6f6266','#8c5a4a'])) if z<.62 else block(a,x-8,y,R(14,20),R(22,36),random.choice(['#b98a72','#cfae8c','#a5786a'])) if z<.82 else tree(a,x,y,1.1,'#94a56c'))
        else: (tree(a,x,y,R(1,1.4),random.choice(['#8f9c68','#a5ab74'])) if z<.45 else house(a,x,y,1.2,random.choice(['#d9b9a0','#efe2c4']),'#8c5a4a') if z<.8 else a.add(fill(B(x-9,y-12,18,12),'#b9a08c'),fill(E(x,y-12,9,3.4),'#efe2c4')))
    a.add('</g>')
    # piers
    for P_ in ([(-30,713),(-33,722),(1,696),(6,691),(18,676),(28,645),(35,640)]): x,y=G(-74-P_[0]/1e3,40+P_[1]/1e3); a.add(brush([(x+8,y),(x-6,y+1),(x-18,y+2)],7,'#8d7060',taper=(1,1)))
    for la in range(712,760,6): x,y=G(-74-(16-(la-712)*.14)/1e3,40+la/1e3); a.add(brush([(x+3,y),(x-8,y-2),(x-19,y-4)],6,'#8d7060',taper=(1,1)))
    # Manhattan
    pk=poly(GG('-26.5 764.5 -18.5 768 -42 800 -50 796.5')); a.add(fill(pk,'#8ea368')); a.shade(pk,'#5f7d4c',(800,0),(700,0),.8)
    M=[]; t=0
    while len(M)<74 and t<9000:
        t+=1; x,y=R(600,870),R(360,775)
        if inside(MANHATTAN,x-3,y) and inside(MANHATTAN,x+15,y) and clear(x+7,y-10) and not inside(GG('-24 760 -14 768 -40 802 -54 796.5'),x+7,y-6) and all(abs(x-p)>15 or abs(y-q)>19 for p,q in M): M.append((x,y))
    for x,y in sorted(M,key=lambda t:t[1]): block(a,x,y,R(12,16),R(20,44) if y<610 or y>705 else R(14,22),random.choice(['#b9a08c','#cdb394','#a58a80','#d9c3a0','#97818a']))
    skyline(a,607,754,.265,'#6f7690','#9a9aa8','#f6dca6')
    # ── the places ──
    # the ferry and its way
    r0,r1=G(-74.071,40.646),G(-74.0135,40.7005); wy=bez(r0,(505,935),(572,840),r1); a.add(*[brush([p,((p[0]+q[0])/2,(p[1]+q[1])/2),q],4,'#fbf4e2',taper=(1,1)) for p,q in list(zip(pts_on(wy,34),pts_on(wy,34)[1:]))[::2]]); a.add(fill(B(r0[0]-26,r0[1]-6,26,15),'#8c5a4a'),fill(B(r1[0]-6,r1[1]-10,22,12),'#7fa08c'))
    ferry(a,560,924,.235); a.add(*[brush([(476+i*9,934+i%2*3),(490+i*9,931),(506+i*9,934)],3.4,'#ffffff') for i in range(17)])
    liberty(a,484,836,.68)
    # the shop with the dress
    x,y=306,1112; a.shade(E(x+4,y+3,62,8),'#33293a',(0,y-6),(0,y+12),.9); ob(a,B(x-50,y-92,100,92),'#2f5a50','#17302f',(x+56,0),(x-20,0)); g=B(x-41,y-62,82,54); a.add(fill(g,'#e6b06a')); a.glow((x,y-34),44,'#fff3cf',1,34); aw=[fill(poly([(x-54+i*12,y-90),(x-42+i*12,y-90),(x-43+i*12.4,y-66),(x-56+i*12.4,y-66)]),'#8c3436' if i%2 else '#efe0c8') for i in range(9)]; a.add(*aw)
    ob(a,curve([(x-7,y-42),(x-15,y-26),(x-28,y-10),(x,y-8),(x+28,y-10),(x+15,y-26),(x+7,y-42)]),'#fffdf6','#cdb6a4',(x+34,0),(x-6,0)); a.add(fill(curve([(x-9,y-60),(x,y-55),(x+9,y-60),(x+10,y-50),(x+7,y-41),(x-7,y-41),(x-10,y-50)]),'#fffdf6'),brush([(x-9,y-58),(x-15,y-48),(x-15,y-38)],5,'#fffdf6'),brush([(x+9,y-58),(x+15,y-48),(x+15,y-38)],5,'#fffdf6'),fill(B(x-54,y-98,108,8),'#6f9483'))
    # the fortune teller of Bleecker Street
    x,y=655,700; a.shade(E(x+2,y+2,38,6),'#33293a',(0,y-5),(0,y+9),.9); ob(a,B(x-31,y-74,62,74),'#5b3a5a','#2b1c38',(x+36,0),(x-18,0)); a.add(fill(B(x-34,y-79,68,7),'#8a5a78'),*[fill(B(x-23+i*18,y-68,10,13),'#f6d08a' if i==1 else '#2b1c38') for i in range(3)],fill(B(x-23,y-47,46,38),'#2b1730')); a.glow((x,y-26),32,'#ff8fae',.9); a.add(fill(B(x-3.4,y-27,6.8,17),'#f6efe0'),fill(curve([(x,y-42),(x+5,y-33),(x,y-27),(x-5,y-33)]),'#ffce62')); a.add(brush([(x-22,y-47),(x-15,y-28),(x-22,y-9)],7,'#b5527c',taper=(1,1)),brush([(x+22,y-47),(x+15,y-28),(x+22,y-9)],7,'#b5527c',taper=(1,1)))
    # her hotel, one window lit
    x,y=752,574; a.shade(E(x+2,y+2,40,6),'#33293a',(0,y-5),(0,y+9),.9); ob(a,B(x-33,y-72,66,72),'#efe2c8','#a58c86',(x+38,0),(x-16,0)); ob(a,poly([(x-37,y-71),(x-26,y-98),(x+26,y-98),(x+37,y-71)]),'#5f8f80','#2f5a58',(x+38,0),(x-20,0)); a.add(brush([(x-30,y-96),(x-26,y-104),(x-22,y-112)],6,'#5f8f80',taper=(1,.2)),brush([(x+30,y-96),(x+26,y-104),(x+22,y-112)],6,'#5f8f80',taper=(1,.2)))
    for r_ in range(4): a.add(*[fill(B(x-27+i*11.4,y-65+r_*15.5,6,9),'#6f6a80') for i in range(5)])
    a.glow((x+10,y-60),26,'#ffd98a',1); a.add(fill(B(x+6.2,y-66,8,11),'#fff0b8'))
    # the ice in the park
    x,y=742,440; rk=curve([(x-44,y),(x-32,y-14),(x,y-19),(x+34,y-13),(x+45,y),(x+30,y+14),(x-2,y+18),(x-34,y+12)]); a.add(f'<path d="{rk}" fill="#46604f" transform="translate(2 5)"/>'); ob(a,rk,'#eef4f2','#a9c4d2',(x+50,0),(x-20,0)); a.add(f'<path d="{rk}" fill="none" stroke="#7f98a4" stroke-width="2.4"/>')
    for _ in range(17):
        u,v=R(-32,32),R(-10,12); c=random.choice(['#6b1f2a','#33293a','#3f5064','#a4503a']); a.add(brush([(x+u,y+v),(x+u+1,y+v-5),(x+u+1,y+v-9)],4,c,taper=(.6,1)),fill(E(x+u+1,y+v-11,1.9),'#d79f74'))
    # the railway
    main=bez((806,392),(808,340),(752,300),(640,322),(540,300),(430,268),(330,232),(236,196)); track(a,main); br=bez((430,268),(340,284),(230,276),(110,304),(10,296)); track(a,br)
    # the switch in North Dakota
    x,y=446,262; a.add(brush([(x,y),(x,y-38),(x,y-74)],5,'#33293a',taper=(1,.8)),brush([(x,y-68),(x+14,y-74),(x+30,y-80)],8,'#c0432f',taper=(1,1)),brush([(x,y-46),(x-14,y-46),(x-29,y-46)],8,'#f3ead8',taper=(1,1)),fill(E(x,y-78,5),'#f3bd68')); a.glow((x,y-78),16,'#ffd98a',.9)
    # Maidstone: the elevators, the church and the bride; and the town rink
    a.shade(E(160,190,120,12),'#8d6a35',(0,180),(0,206),.8); elevator(a,86,186,1.02,'#a4503a','#5f2a28'); elevator(a,132,182,.8,'#d8b79c','#8a6a66')
    x,y=206,186; ob(a,poly([(x-24,y),(x-24,y-34),(x,y-52),(x+24,y-34),(x+24,y)]),'#fbf6ea','#b7a5a0',(x+28,0),(x-14,0)); a.add(brush([(x-27,y-32),(x,y-54),(x+27,y-32)],6,'#6f6266',taper=(1,1)),fill(B(x-7,y-74,14,26),'#fbf6ea'),fill(poly([(x-10,y-73),(x,y-100),(x+10,y-73)]),'#6f6266'),fill(E(x,y-60,4),'#4a3a38'),fill(curve([(x-7,y),(x-7,y-16),(x,y-23),(x+7,y-16),(x+7,y)]),'#7a3a2f')); a.add(fill(curve([(x+16,y+14),(x+22,y-2),(x+26,y-8),(x+30,y-2),(x+38,y+14)]),'#ffffff'),fill(E(x+26,y-11,3.6),'#d79f74'),brush([(x+26,y-15),(x+33,y-6),(x+44,y+10)],3.4,'#ffffff'),brush([(x+12,y+13),(x+12,y+2),(x+12,y-6)],7,'#33293a',taper=(1,1)),fill(E(x+12,y-10,3.6),'#d79f74'))
    x,y=352,128; rk=curve([(x-60,y),(x-44,y-20),(x,y-27),(x+46,y-20),(x+62,y),(x+44,y+20),(x,y+26),(x-46,y+18)]); ob(a,rk,'#f3f7f5','#a9c4d2',(x+66,0),(x-30,0)); a.add(f'<path d="{rk}" fill="none" stroke="#9c7a50" stroke-width="4"/>',*[brush([(x-34,y+4),(x-8,y-8),(x+22,y+2)],1.8,'#a9c4d2'),brush([(x-20,y+12),(x+10,y+6),(x+36,y+10)],1.8,'#a9c4d2')])
    for u,v,c in [(18,6,'#d99a3c'),(-14,10,'#4d6072')]: a.add(brush([(x+u,y+v),(x+u+2,y+v-10),(x+u+4,y+v-18)],8,c,taper=(.6,1)),fill(E(x+u+5,y+v-23,4),'#e8bd96'),brush([(x+u,y+v),(x+u-6,y+v+4),(x+u-11,y+v+5)],4,'#33293a',taper=(1,.6)))
    a.add(*[brush([(p,q),(p+1,q-26),(p,q-50)],4,'#5b4030',taper=(1,1)) for p,q in ((x-58,y-6),(x+60,y-6))],brush([(x-58,y-54),(x,y-40),(x+60,y-54)],1.8,'#5b4030',taper=(1,1)),*[fill(E(x-40+i*20,y-49+6*math.sin((i+1)/6*math.pi),3.4),'#ffd98a') for i in range(5)])
    # the bridge at Kahnawake, over the great river, with the children on it
    x0,x1,y=846,1076,150; a.add(*[ob(a,poly([(p-8,y+52),(p-6,y),(p+6,y),(p+9,y+52)]),'#b9a894','#6f6266',(p+10,0),(p-6,0)) or '' for p in (866,962,1056)])
    for s0,s1 in ((x0,962),(962,x1)):
        m=(s0+s1)/2; tp=[(s0,y-8),(s0+22,y-36),(m,y-50),(s1-22,y-36),(s1,y-8)]; a.add(brush(tp,7,'#6b3a34',taper=(1,1))); q=pts_on(tp,8)
        for i in range(7): b0=s0+(s1-s0)*(i+.5)/7; a.add(brush([q[i],((q[i][0]+b0)/2,(q[i][1]+y)/2),(b0,y)],3.4,'#8a4d3e',taper=(1,1)),brush([(b0,y),((q[i+1][0]+b0)/2,(q[i+1][1]+y)/2),q[i+1]],3.4,'#8a4d3e',taper=(1,1)))
    a.add(brush([(x0-20,y),(962,y-1),(x1+30,y)],8,'#4b2a2c',taper=(1,1)))
    for p,q,c,t in [(905,103,'#c0432f',1),(935,111,'#3f5064',-1),(1012,100,'#d9a03c',1)]: a.add(brush([(p-3,q),(p-2,q-7),(p,q-13)],4,'#3a2f38',taper=(1,1)),brush([(p+4,q),(p+2,q-7),(p,q-13)],4,'#3a2f38',taper=(1,1)),brush([(p,q-12),(p,q-18),(p,q-24)],8,c,taper=(1,1)),brush([(p-13,q-22-2*t),(p,q-22),(p+13,q-22+2*t)],3.4,c,taper=(.7,.7)),fill(E(p,q-29,4.4),'#a86f52'),brush([(p-4,q-30),(p,q-34),(p+4,q-31)],4,'#241c22',taper=(.9,.9)))
    # the letter itself, on its way
    x,y=636,300; a.add(f'<g transform="rotate(-9 {x} {y})">'); ob(a,B(x-37,y-25,74,50),'#fffaf0','#d9c3a0',(x+40,y+30),(x-10,y-16)); a.add(*[fill(poly([(x-37+i*11,y-25),(x-31+i*11,y-25),(x-34+i*11,y-20),(x-40+i*11,y-20)]) if 0 else B(x-37+i*10.6,y-25,5.4,4.4),['#c0432f','#4d6f8a'][i%2]) for i in range(7)],*[fill(B(x-37+i*10.6,y+20.6,5.4,4.4),['#c0432f','#4d6f8a'][i%2]) for i in range(7)],fill(B(x+17,y-17,14,17),'#8c3436'),brush([(x-24,y+2),(x-8,y),(x+10,y+2)],2,'#33395a'),brush([(x-24,y+10),(x-10,y+8),(x+4,y+10)],2,'#33395a')); a.add('</g>')
    a.add('</g>')
    # the folds of a sheet that has been in an envelope
    for y in (426,852): a.shade(poly([(0,y-26),(W,y-26),(W,y),(0,y)]),'#4b3a30',(0,y),(0,y-26),.34); a.shade(poly([(0,y),(W,y),(W,y+22),(0,y+22)]),'#fffaf0',(0,y),(0,y+22),.6)
    a.shade(poly([(538,0),(560,0),(560,H),(538,H)]),'#4b3a30',(560,0),(538,0),.22); a.shade(poly([(560,0),(580,0),(580,H),(560,H)]),'#fffaf0',(560,0),(580,0),.45)
    return a

if __name__=='__main__':
    out=sys.argv[1]; chrome=os.environ.get('CHROME',r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        t=pathlib.Path(t); (t/'a.svg').write_text(letter_map().svg(),encoding='utf8')
        subprocess.run([chrome,'--headless=new','--disable-gpu','--hide-scrollbars',f'--user-data-dir={t/"p"}',f'--window-size={W},{H}',f'--screenshot={t/"a.png"}',(t/'a.svg').as_uri()],check=True,capture_output=True,timeout=90)
        with Image.open(t/'a.png') as im: im.convert('RGB').save(out,quality=86,method=6)
    print(os.path.getsize(out)//1024,'KB')
