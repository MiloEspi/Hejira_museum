import sys;S=sys.argv[1];sys.path.insert(0,S)
from engrave import *
D,C='#2E190E','#E1D4C4';N='#120b07'
svg('pounce',engrave('notes/coyote-jump.webp',(300,280,1060,780),POUNCE,angle=28,gap=7.5,bend=36,scale=1.3),D,C)
svg('stare',engrave('references/coyote.webp',(395,170,670,585),STARE,angle=62,gap=7.5,bend=36,scale=2.6,blur=.7),D,C,extra='<ellipse cx="211" cy="221" rx="9" ry="7" fill="#f0a92e"/><circle cx="213" cy="221" r="3.6" fill="#120b07"/>')
# Game frame: the whole photo cut in light lines on black, seen only through the headlights
svg('night',engrave('references/coyote.webp',(170,90,1070,640),None,angle=0,gap=5.2,bend=26,scale=1.5,blur=.8,lo=12,hi=97),None,'#E9DCC2',N)
# "Take off": the road inside the animal
w,h=988,650;sil=smooth([((x-300)*1.3,(y-280)*1.3) for x,y in POUNCE]);p='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in sil)+'Z'
hz,vx=150,450;s=''
for i,y in enumerate(np.arange(10,hz,8)):s+=f'<path d="M0 {y}H{w}" stroke="{C}" stroke-width="{.6+5.6*(y/hz)**2.2:.2f}"/>'
y=hz+6;g=3.
while y<h:
    e=(y-hz)*1.05
    s+=f'<path d="M0 {y:.0f}H{vx-e:.0f}M{vx+e:.0f} {y:.0f}H{w}" stroke="{C}" stroke-width="{g*.33:.2f}" opacity=".75"/>';y+=g*1.6;g*=1.07
s+=f'<path d="M{vx} {hz}L{vx+525} {h}H{vx-525}Z" fill="{N}"/>'
y=hz+8;l=7.
while y<h:
    a,b=(y-hz)*.06,(y+l-hz)*.06;s+=f'<path d="M{vx-a:.1f} {y:.1f}H{vx+a:.1f}L{vx+b:.1f} {y+l:.1f}H{vx-b:.1f}Z" fill="#F6EFDF"/>';y+=l*1.8;l*=1.45
open(f'{S}/road.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><clipPath id="a"><path d="{p}"/></clipPath><path d="{p}" fill="{N}"/><g clip-path="url(#a)">{s}</g></svg>')
svg('elevator',engrave('references/saskatchewan.webp',(330,110,1130,710),None,gap=7,bend=30,light=False,lo=2,hi=99,gamma=.9,cut=.02),None,D,'#ede1c8')
svg('crow',engrave('notes/crow.webp',(100,100,1120,1120),None,gap=8,bend=60,angle=35,light=False,lo=2,hi=55,cut=.3),None,D,'#ede1c8')
svg('gas',engrave('notes/gas-station.webp',(0,60,1060,791),None,gap=6,bend=20,light=True),None,C,D)
svg('cloud',engrave('notes/thunderhead.webp',(100,40,1050,700),None,gap=7,bend=60,light=True,lo=10),None,C,D)
