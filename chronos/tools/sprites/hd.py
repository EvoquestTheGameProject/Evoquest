import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BAYER=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.0
LIGHT=np.array([-0.55,-0.65,0.52]);LIGHT/=np.linalg.norm(LIGHT)
def C(*a): return np.array(a,dtype=float)
# ramps: dark -> light
BODY=[C(8,9,15),C(15,18,29),C(25,30,47),C(39,47,72),C(62,76,108),C(100,120,162)]
SKIN=[C(34,44,52),C(58,72,82),C(86,102,112),C(116,134,144),C(150,168,176),C(190,206,210)]
VESTY=[C(84,52,8),C(138,90,12),C(194,138,22),C(232,176,36),C(252,210,84),C(255,238,150)]
OVER=[C(10,14,24),C(20,28,44),C(34,46,70),C(50,66,96),C(72,92,126),C(102,126,164)]
STEEL=[C(26,30,36),C(48,54,62),C(78,86,96),C(110,120,132),C(150,160,172),C(200,208,218)]
GOLD=[C(66,40,10),C(116,74,18),C(168,116,30),C(212,158,48),C(242,198,88),C(255,232,150)]
FLESH=[C(52,6,20),C(98,14,38),C(148,26,54),C(194,50,74),C(232,96,108),C(255,152,150)]
BLUE=[C(12,30,60),C(22,54,100),C(38,88,150),C(64,126,194),C(104,164,226),C(160,206,248)]
RUSTC=[C(50,22,10),C(92,40,16),C(140,64,24),C(184,92,36),C(220,130,60),C(246,176,100)]
INK=C(5,6,10)

class Cv:
    def __init__(s,w,h): s.w=w;s.h=h;s.a=np.zeros((h,w,4));s.rng=np.random.RandomState(7)
    def put(s,x,y,c,al=1.0):
        if 0<=x<s.w and 0<=y<s.h:
            p=s.a[y,x];na=al+p[3]*(1-al)
            if na>0: p[:3]=(c*al+p[:3]*p[3]*(1-al))/na
            p[3]=na
    def rect(s,x,y,w,h,c):
        for j in range(int(y),int(y+h)):
            for i in range(int(x),int(x+w)): s.put(i,j,c)
    def img(s):
        a=s.a.copy();a[...,3]*=255
        return Image.fromarray(np.clip(a,0,255).astype(np.uint8),"RGBA")

def quant(ramp,v,x,y,grain=0.0):
    v=min(0.999,max(0.0,v+grain))
    f=v*(len(ramp)-1);i=int(f);fr=f-i
    if i>=len(ramp)-1: return ramp[-1]
    return ramp[i+1] if fr>BAYER[y&3,x&3] else ramp[i]

def shade_cap(cv,p0,p1,r0,r1,ramp,amb=0.18,rim=0.12,grain=0.05,edge=True,alpha=1.0):
    x0,y0=p0;x1,y1=p1;m=max(r0,r1)+2
    xa=int(min(x0,x1)-m);xb=int(max(x0,x1)+m);ya=int(min(y0,y1)-m);yb=int(max(y0,y1)+m)
    dx=x1-x0;dy=y1-y0;L2=dx*dx+dy*dy+1e-9
    for y in range(ya,yb+1):
        for x in range(xa,xb+1):
            t=((x-x0)*dx+(y-y0)*dy)/L2;t=min(1,max(0,t))
            qx=x0+dx*t;qy=y0+dy*t;r=r0+(r1-r0)*t
            ex=x-qx;ey=y-qy;d=math.hypot(ex,ey)
            if d>r: continue
            nz=math.sqrt(max(0.0,1-(d/r)**2));n=np.array([ex/r,ey/r,nz])
            lam=max(0.0,float(n@LIGHT));b=amb+(1-amb)*lam
            b+=rim*max(0.0,float(n@np.array([0.7,0.35,0.0])))
            if edge and d>r-1.1: b*=0.45
            g=(cv.rng.rand()-0.5)*grain
            cv.put(x,y,quant(ramp,b,x,y,g),alpha)

def shade_ell(cv,cx,cy,rx,ry,ramp,amb=0.2,rim=0.12,grain=0.05,pw=2.0,edge=True,clip=None):
    for y in range(int(cy-ry-1),int(cy+ry+2)):
        for x in range(int(cx-rx-1),int(cx+rx+2)):
            ux=(x-cx)/rx;uy=(y-cy)/ry;d=(abs(ux)**pw+abs(uy)**pw)**(1/pw)
            if d>1: continue
            if clip and not clip(x,y): continue
            nz=math.sqrt(max(0.0,1-d*d));n=np.array([ux*0.9,uy*0.9,nz]);n/=np.linalg.norm(n)+1e-9
            lam=max(0.0,float(n@LIGHT));b=amb+(1-amb)*lam
            b+=rim*max(0.0,float(n@np.array([0.7,0.35,0.0])))
            if edge and d>0.88: b*=0.5
            cv.put(x,y,quant(ramp,b,x,y,(cv.rng.rand()-0.5)*grain))

def line(cv,a,b,c,w=1,al=1.0):
    x0,y0=a;x1,y1=b;n=int(max(abs(x1-x0),abs(y1-y0)))+1
    for i in range(n+1):
        t=i/max(1,n);x=round(x0+(x1-x0)*t);y=round(y0+(y1-y0)*t)
        for j in range(w):
            for k in range(w): cv.put(x+k-w//2,y+j-w//2,c,al)

def bloom(cv,cx,cy,r,col,k=0.8):
    for y in range(int(cy-r),int(cy+r+1)):
        for x in range(int(cx-r),int(cx+r+1)):
            d=math.hypot(x-cx,y-cy)/r
            if d>=1: continue
            v=(1-d)**2*k;lv=int(v*5)/5.0
            if lv<=0: continue
            if v*5-int(v*5)>BAYER[y&3,x&3]: lv+=0.2
            if 0<=x<cv.w and 0<=y<cv.h:
                p=cv.a[y,x];add=col*min(1,lv)
                if p[3]<0.5: cv.put(x,y,col,min(0.55,lv*0.6))
                else: p[:3]=np.minimum(255,p[:3]+add*0.45)

def polar(p,ang,L):
    a=math.radians(ang);return (p[0]+math.sin(a)*L,p[1]+math.cos(a)*L)

def vein(cv,a,b,col=FLESH[3],hot=FLESH[5],seed=1,bend=3,w=1):
    r=random.Random(seed);pts=[a]
    n=max(2,int(math.hypot(b[0]-a[0],b[1]-a[1])/4))
    for i in range(1,n+1):
        t=i/n;pts.append((a[0]+(b[0]-a[0])*t+r.uniform(-bend,bend)*(1 if i<n else 0),a[1]+(b[1]-a[1])*t+r.uniform(-bend,bend)*(1 if i<n else 0)))
    for i in range(n):
        line(cv,pts[i],pts[i+1],FLESH[1],w+1,0.9);line(cv,pts[i],pts[i+1],col,w)
    for i in range(1,n,2): cv.put(int(pts[i][0]),int(pts[i][1]),hot)
    # a small branch
    m=pts[len(pts)//2];line(cv,m,(m[0]+r.uniform(-6,6),m[1]+r.uniform(-6,6)),col,1)

def container(cv,x,y,w=64,h=40,ramp=BLUE,ribs=True):
    shade_rect(cv,x,y,w,h,ramp)
    for i in range(4,w-4,4):
        for j in range(3,h-3):
            cv.put(x+i,y+j,ramp[1] if (j&1) else ramp[2])
        for j in range(3,h-3): cv.put(x+i+1,y+j,ramp[4])
    shade_rect(cv,x,y,w,3,STEEL);shade_rect(cv,x,y+h-3,w,3,STEEL)
    for cx,cy in [(x,y),(x+w-8,y),(x,y+h-8),(x+w-8,y+h-8)]: shade_rect(cv,cx,cy,8,8,STEEL)
    for k in range(5): cv.put(x+int(w*(k+1)/6),y+h-6,RUSTC[3])

def shade_rect(cv,x,y,w,h,ramp,grain=0.04):
    for j in range(int(h)):
        for i in range(int(w)):
            u=i/max(1,w-1);v=j/max(1,h-1)
            b=0.55+0.3*(1-u)*0.6+0.3*(1-v)*0.6-0.25*u*v
            if i==0 or j==0: b+=0.2
            if i>=w-1 or j>=h-1: b-=0.3
            cv.put(int(x)+i,int(y)+j,quant(ramp,b,int(x)+i,int(y)+j,(cv.rng.rand()-0.5)*grain))

def backdrop(w,h,gy):
    cv=Cv(w,h)
    for y in range(h):
        k=y/h
        for x in range(w):
            n=((x*7+y*13)%5)/60
            cv.a[y,x]=[48+44*k+n*30,62+46*k+n*30,98+44*k+n*30,255]
    rng=random.Random(5)
    for x in range(-30,w,76):  # distant stacks
        for lv in (0,1):
            if rng.random()<0.8:
                col=[BLUE,RUSTC,STEEL][rng.randint(0,2)]
                c2=Cv(w,h);c2.a=cv.a
                shade_rect(cv,x,gy-40*(lv+1),64,40,[c*0.55 for c in col])
                for i in range(4,64,4):
                    for j in range(3,37): cv.put(x+i,gy-40*(lv+1)+j,col[1]*0.5)
    for y in range(gy,h):
        for x in range(w):
            k=(y-gy)/max(1,h-gy);cv.a[y,x]=[34-10*k,38-10*k,48-10*k,255]
    for x in range(0,w): cv.put(x,gy,C(86,94,112))
    for x in range(0,w,12):
        for j in range(0,2): cv.rect(x,gy+7+j,6,1,C(122,92,20))
    # soft light pooling on the ground
    return cv

def comp(cv,bg):
    base=Image.fromarray(np.clip(bg.a,0,255).astype(np.uint8),"RGBA")
    base.alpha_composite(cv.img());return base
def label(img,text,xy,size=18,col=(255,224,112)):
    d=ImageDraw.Draw(img)
    try: ft=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",size)
    except: ft=ImageFont.load_default()
    d.text(xy,text,fill=col,font=ft)
