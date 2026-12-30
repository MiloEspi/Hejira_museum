"""Turns a photo into a line engraving in SVG: line width follows the light."""
import math,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
S=sys.argv[1]; P='public/photos/'
def smooth(pts,n=6):
    out=[];N=len(pts)
    for i in range(N):
        p0,p1,p2,p3=[np.array(pts[(i+k-1)%N],float) for k in range(4)]
        for t in np.linspace(0,1,n,endpoint=False):
            out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    return [(float(a),float(b)) for a,b in out]
def bil(a,x,y):
    h,w=a.shape;x=np.clip(x,0,w-1.001);y=np.clip(y,0,h-1.001);i=x.astype(int);j=y.astype(int);u=x-i;v=y-j
    return a[j,i]*(1-u)*(1-v)+a[j,i+1]*u*(1-v)+a[j+1,i]*(1-u)*v+a[j+1,i+1]*u*v
def engrave(photo,box=None,poly=None,angle=0,gap=6,bend=20,light=True,lo=5,hi=95,gamma=1,cut=.12,blur=1.2,scale=1,fill=.86):
    im=Image.open(P+photo).convert('L')
    if box: im=im.crop(box)
    if box and poly: poly=[(x-box[0],y-box[1]) for x,y in poly]
    im=im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
    w,h=im.size
    a=np.asarray(im.filter(ImageFilter.GaussianBlur(blur*scale)),float)
    b=np.asarray(im.filter(ImageFilter.GaussianBlur(14*scale)),float)/255
    sil=None;mask=np.ones((h,w))
    if poly:
        sil=smooth([(x*scale,y*scale) for x,y in poly]);m=Image.new('L',(w,h));ImageDraw.Draw(m).polygon(sil,fill=255);mask=np.asarray(m.filter(ImageFilter.GaussianBlur(1.5)),float)/255
    q=a[mask>.5];l,r=np.percentile(q,[lo,hi]);t=np.clip((a-l)/(r-l),0,1)**gamma
    if not light:t=1-t
    c,s=math.cos(math.radians(angle)),math.sin(math.radians(angle));D=math.hypot(w,h);out=[]
    u=np.arange(-D/2,D/2,2.0)
    for v in np.arange(-D/2,D/2,gap):
        x=w/2+u*c-v*s;y=h/2+u*s+v*c
        d=(bil(b,x,y)-.5)*-bend; X=x-s*d;Y=y+c*d
        k=bil(t,X,Y);inside=(X>=0)&(X<w)&(Y>=0)&(Y<h)&(bil(mask,X,Y)>.55)
        W=np.where(inside&(k>cut),(k-cut)/(1-cut)*gap*fill/2+.25,0)
        W=np.convolve(W,[.25,.5,.25],'same')*(W>0)
        on=W>0;i=0
        while i<len(u):
            if not on[i]:i+=1;continue
            j=i
            while j<len(u) and on[j]:j+=1
            if j-i>4:
                ww=W[i:j].copy();ww[0]=ww[-1]=0
                A=np.stack([X[i:j]-s*ww,Y[i:j]+c*ww],1);B=np.stack([X[i:j]+s*ww,Y[i:j]-c*ww],1)[::-1]
                out.append('M'+'L'.join(f'{p:.1f} {q:.1f}' for p,q in np.concatenate([A,B]))+'Z')
            i=j
    return w,h,sil,''.join(out)
def svg(name,r,ink,line,bg=None,extra=''):
    w,h,sil,d=r
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">'
    if bg:s+=f'<rect width="{w}" height="{h}" fill="{bg}"/>'
    if sil:s+=f'<path fill="{ink}" d="M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in sil)+'Z"/>'
    s+=f'<path fill="{line}" d="{d}"/>{extra}</svg>'
    open(f'{S}/{name}.svg','w').write(s);print(name,w,h,len(s)//1024,'KB')
POUNCE=[(322,372),(350,352),(392,345),(410,328),(440,312),(500,305),(560,308),(610,322),(660,350),(710,385),(760,408),(800,440),(835,478),(870,492),(900,495),(940,478),(965,445),(975,415),(990,408),(1010,430),(1005,455),(975,465),(950,500),(915,517),(912,545),(916,580),(925,601),(945,610),(960,632),(990,628),(1000,650),(1010,700),(1035,728),(1038,748),(1020,752),(1000,735),(985,700),(965,675),(920,680),(880,692),(840,695),(800,680),(785,650),(780,580),(740,582),(700,565),(650,535),(610,520),(560,522),(510,525),(490,540),(505,565),(528,580),(528,605),(512,598),(490,575),(485,590),(465,575),(445,540),(440,505),(460,490),(520,482),(545,475),(520,450),(490,425),(470,440),(455,470),(440,500),(415,518),(404,510),(405,470),(395,440),(385,405),(360,385)]
STARE=[(450,188),(463,203),(472,222),(490,212),(518,190),(516,215),(505,240),(510,262),(518,280),(508,292),(492,298),(510,300),(530,292),(565,290),(600,300),(625,325),(638,360),(642,410),(648,455),(645,480),(632,478),(632,510),(626,545),(610,552),(600,545),(612,510),(606,475),(590,455),(595,480),(588,520),(575,546),(558,546),(572,510),(568,470),(545,440),(525,415),(505,425),(502,460),(500,520),(496,560),(475,568),(466,560),(474,500),(470,460),(455,430),(435,390),(420,350),(418,300),(428,260),(432,215),(440,192)]
if __name__=='__main__':
    for n,f,p in[('pounce','notes/coyote-jump.webp',POUNCE),('stare','references/coyote.webp',STARE)]:
        i=Image.open(P+f).convert('RGB');ImageDraw.Draw(i).line(smooth(p)+[smooth(p)[0]],fill=(255,0,255),width=2)
        xs=[a for a,_ in p];ys=[b for _,b in p];i.crop((min(xs)-25,min(ys)-25,max(xs)+25,max(ys)+25)).save(f'{S}/ov_{n}.png')
    svg('pounce',engrave('notes/coyote-jump.webp',(300,280,1060,780),POUNCE,angle=28,gap=7.5,bend=36,scale=1.3),'#2E190E','#E1D4C4')
    svg('stare',engrave('references/coyote.webp',(395,170,670,585),STARE,angle=62,gap=7.5,bend=36,scale=2.6,blur=.7),'#2E190E','#E1D4C4')
    svg('elevator',engrave('references/saskatchewan.webp',(330,150,1130,750),None,gap=7,bend=30,light=False,scale=1),None,'#2E190E','#ede1c8')
    svg('horse',engrave('notes/appaloosa.webp',(60,30,1000,860),None,gap=7,bend=40,angle=-20,light=False,lo=2,hi=80),None,'#2E190E','#ede1c8')
    svg('gas',engrave('notes/gas-station.webp',None,None,gap=7,bend=20,angle=0,light=True),None,'#E1D4C4','#2E190E')
    svg('cloud',engrave('notes/thunderhead.webp',(100,40,1050,740),None,gap=7,bend=60,light=True,lo=10),None,'#E1D4C4','#2E190E')
