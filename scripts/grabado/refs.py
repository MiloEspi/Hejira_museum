import sys;S=sys.argv[1];sys.path.insert(0,S)
from engrave import *
import base64,io
def crop45(f,cx=.5,cy=.5,z=1):
    w,h=Image.open(P+f).size;ch=min(h,w*1.25)/z;cw=ch*.8;x=min(max(cx*w-cw/2,0),w-cw);y=min(max(cy*h-ch/2,0),h-ch);return tuple(map(int,(x,y,x+cw,y+ch)))
def poster(n,f,ink,line,cx=.5,cy=.5,z=1,**k):
    b=crop45(f,cx,cy,z);k.setdefault('gap',9);r=engrave(f,b,None,scale=1000/(b[3]-b[1]),**k);svg(n,r,None,line,ink)
def uri(m):
    a=Image.new('LA',m.size,255);a.putalpha(m);b=io.BytesIO();a.save(b,'PNG');return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def place(m,H=880):
    m=m.crop(m.getbbox());k=min(H/m.height,700/m.width);m=m.resize((int(m.width*k),int(m.height*k)),Image.LANCZOS);c=Image.new('L',(800,1000));c.paste(m,((800-m.width)//2,(1000-m.height)//2));return c
def blob(f,thr,seed,box=None,dark=True):
    i=Image.open(P+f).convert('L').filter(ImageFilter.GaussianBlur(2));i=i.crop(box) if box else i
    seed=(seed[0]-(box[0] if box else 0),seed[1]-(box[1] if box else 0))
    m=i.point(lambda v:255 if (v<thr)==dark else 0);ImageDraw.floodfill(m,seed,128);m=m.point(lambda v:255 if v==128 else 0)
    o=Image.new('L',(m.width+2,m.height+2));o.paste(m,(1,1));ImageDraw.floodfill(o,(0,0),64);return o.point(lambda v:0 if v==64 else 255).filter(ImageFilter.GaussianBlur(1))
poster('r_amelia','notes/clouds.webp','#1c2a38','#e6e2d6',.6,.5,1,bend=70,lo=4)
poster('r_furry','furry/beale-empty.webp','#2b1a12','#ead9b8',.5,.5,1,bend=25,fill=.6,lo=8,hi=100)
poster('r_boy','notes/doll.webp','#33202e','#ecd9cf',.52,.45,1.15,bend=60,angle=-24,lo=6,hi=96)
poster('r_hejira','notes/candles.webp','#0d0b0a','#e3e8ea',.5,.5,1.3,bend=70,lo=8,hi=99.3,gamma=1.25)
svg('r_sharon',engrave('references/saskatchewan.webp',(472,0,872,500),None,scale=2,gap=9,bend=50,lo=2,hi=99,fill=.7),None,'#efdfb4','#3a2d14')
poster('r_crow','notes/sunshine-coast.webp','#0f1216','#dfe3df',.5,.5,1,bend=40,fill=.62)
poster('r_motel','notes/tybee.webp','#163a5c','#cfe0e6',.57,.5,1,bend=30,angle=78,lo=3,hi=99)
poster('r_gas','notes/gas-station.webp','#0b0c12','#e6e0cd',.42,.5,1,bend=20,lo=8)
r=engrave('notes/blue-marble.webp',None,None,gap=10,bend=70,angle=-14,lo=30,hi=99.5);svg('r_earth',r,None,'#e6e0cd')
print(Image.open(P+'notes/crow.webp').size,Image.open(P+'notes/mandolin.webp').size)
crow=place(blob('notes/crow.webp',95,(560,560)),760);crow.save(S+'/m_crow.png')
mh=[(0,50),(38,56),(44,90),(34,190),(20,215),(20,450),(48,500),(120,610),(178,740),(172,850),(105,930),(0,955)]
mp=[(400+x,y) for x,y in mh]+[(400-x,y) for x,y in mh[-2:0:-1]]
man=Image.new('L',(800,1000));dm=ImageDraw.Draw(man);dm.polygon(smooth(mp),fill=255);dm.ellipse((355,650,445,725),fill=0)
for y in (85,115,145,175):dm.ellipse((338,y-9,358,y+9),fill=255);dm.ellipse((442,y-9,462,y+9),fill=255)
man=man.rotate(12,Image.BICUBIC)
# guitar: a symmetrical outline around x=400
half=[(24,40),(40,44),(42,150),(21,168),(23,440),(90,448),(150,500),(148,580),(120,635),(142,695),(202,770),(200,870),(122,945),(0,962)]
g=[(400+x,y) for x,y in half]+[(400-x,y) for x,y in half[-2::-1]]
q=Image.new('L',(800,1000));ImageDraw.Draw(q).polygon(smooth(g),fill=255);ImageDraw.Draw(q).ellipse((350,570,450,670),fill=0);gui=q.rotate(-14,Image.BICUBIC)
cards=[('Amelia','Las seis estelas cortan el cielo y forman el hexagrama',f'<img src=r_amelia.svg><svg viewBox="0 0 400 500" class=o>'+''.join(f'<path d="M-10 {y+34}L410 {y-34}" stroke="#f6f1e2" stroke-width="7" {d}/>' for y,d in zip(range(120,300,30),['']*6))+'</svg>'),
('Furry Sings the Blues','Beale Street vacía, adentro de la guitarra',f'<div class=m style="background:#2b1a12;-webkit-mask-image:url({uri(gui)})"><img src=r_furry.svg></div>'),
('A Strange Boy','La muñeca del sótano, demasiado cerca','<img src=r_boy.svg>'),
('Hejira','Las velas: todo negro salvo la llama','<img src=r_hejira.svg>'),
('Song for Sharon','La mandolina, con la pradera adentro',f'<div class=m style="-webkit-mask-image:url({uri(man)})"><img src=r_sharon.svg></div>'),
('Black Crow','El cuervo lleva adentro la costa que ella cruza',f'<div class=m style="-webkit-mask-image:url({uri(crow)})"><img src=r_crow.svg></div>'),
('Blue Motel Room','Savannah: las líneas caen como lluvia, en azul','<img src=r_motel.svg>'),
('Refuge of the Roads','La Tierra sobre la estación de servicio','<div style="background:#0b0c12;height:100%"><img src=r_gas.svg style="position:absolute;top:27%;-webkit-mask:linear-gradient(#0000 10%,#000 30%)"><img src=r_earth.svg style="position:absolute;width:74%;left:13%;top:5%"></div>')]
h='<style>body{margin:0;background:#ede1c8;color:#2b1d10;font:17px/1.35 Georgia;width:1400px;padding:44px 0;display:grid;grid-template-columns:repeat(4,310px);gap:36px 24px;justify-content:center}.p{position:relative;height:388px;overflow:hidden}.p img{width:100%;display:block}.o{position:absolute;inset:0}.m{height:100%;-webkit-mask-size:100% 100%}h3{font-size:22px;font-weight:400;margin:12px 0 2px}</style>'
for t,c,b in cards:h+=f'<div><div class=p>{b}</div><h3>{t}</h3>{c}</div>'
open(S+'/refs.html','w',encoding='utf-8-sig').write(h)
