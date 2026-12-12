from hd import *

def hook(cv,p,a=0):
    # a steel cargo hook: a shank and a curved barb
    shade_cap(cv,p,(p[0]+2,p[1]+6),1.8,1.6,STEEL,grain=0.1)
    pts=[(p[0]+2,p[1]+6),(p[0]+5,p[1]+10),(p[0]+4,p[1]+14),(p[0],p[1]+15),(p[0]-2,p[1]+12)]
    for i in range(len(pts)-1): shade_cap(cv,pts[i],pts[i+1],1.6,1.3,STEEL,grain=0.1)
    cv.put(int(pts[-1][0]),int(pts[-1][1]),STEEL[5])

def patrol(cv,ox,gy,pose="idle"):
    L={"idle":8,"walkA":10,"walkB":10,"lunge":20}[pose]
    leg={"idle":((-8,6),(10,-4)),"walkA":((-32,-10),(30,6)),"walkB":((30,6),(-32,-10)),"lunge":((-42,-22),(58,30))}[pose]
    arm={"idle":((-6,-2),(14,8)),"walkA":((34,18),(-24,-10)),"walkB":((-26,-12),(36,20)),"lunge":((84,96),(70,84))}[pose]
    hip=(ox,gy-27);sh=(ox+L,gy-46+(3 if pose=="lunge" else 0));hd=(ox+L+9+(3 if pose=="lunge" else 0),gy-55+(5 if pose=="lunge" else 0))
    def lg(angs,back):
        k=polar(hip,angs[0],13);an=polar(k,angs[1],13);an=(an[0],min(an[1],gy-3))
        ramp=[c*0.7 for c in OVER] if back else OVER
        shade_cap(cv,hip,k,5.6,4.6,ramp);shade_cap(cv,k,an,4.6,3.4,ramp)
        # knee patch and a torn cuff
        shade_ell(cv,k[0]+1,k[1],3,3.4,ramp[3:]+[OVER[5]],amb=0.3)
        toe=(an[0]+6,an[1]+3);shade_cap(cv,(an[0],an[1]),toe,3.4,3.0,[c*(0.8 if back else 1) for c in BODY]);
        shade_cap(cv,(toe[0]-1,toe[1]),(toe[0]+2,toe[1]),2.2,2.0,STEEL,grain=0.08)   # steel toe cap
    def ar(angs,back,front=False):
        s2=(sh[0]+(-2 if back else 1),sh[1]+(2 if back else 0))
        el=polar(s2,angs[0],15);wr=polar(el,angs[1],15)
        ramp=[c*0.72 for c in SKIN] if back else SKIN
        shade_cap(cv,s2,el,3.5,2.8,ramp,grain=0.08);shade_cap(cv,el,wr,2.8,2.0,ramp,grain=0.08)
        vein(cv,((s2[0]+el[0])/2,(s2[1]+el[1])/2),(wr[0],wr[1]),seed=int(wr[0]),bend=1.2)
        for k in (-1,0,1):
            tip=polar(wr,angs[1]+k*24,5);line(cv,wr,tip,ramp[3],1);cv.put(int(tip[0]),int(tip[1]),INK)
        if front: hook(cv,wr)
    ar(arm[0],True);lg(leg[0],True)
    # overalls torso
    chest=(ox+L*0.92,gy-42)
    shade_cap(cv,(hip[0],hip[1]+1),chest,8.5,9.5,OVER)
    # belt with a buckle and a rope coil
    shade_cap(cv,(hip[0]-7,hip[1]-3),(hip[0]+8,hip[1]-3),2.2,2.2,[c*0.8 for c in BODY],grain=0.06)
    shade_rect(cv,hip[0]+1,hip[1]-6,5,5,GOLD)
    shade_ell(cv,hip[0]-6,hip[1]+1,4.5,4.5,GOLD,amb=0.28);shade_ell(cv,hip[0]-6,hip[1]+1,2.2,2.2,OVER,amb=0.3)
    # the hi-vis vest, torn at the hem, with reflective strips
    vtop=chest;vbot=(hip[0]+1,hip[1]-6)
    shade_cap(cv,vbot,vtop,8.8,9.8,VESTY)
    for t in (0.34,0.66):
        c=(vbot[0]+(vtop[0]-vbot[0])*t,vbot[1]+(vtop[1]-vbot[1])*t)
        for k in range(-9,10):
            x=int(c[0]+k);y=int(c[1]+k*0.05)
            for j in range(3): cv.put(x,y+j,quant(STEEL,0.78+0.2*math.sin(k*0.5),x,y+j,0))
    for k in range(7):  # ragged hem
        hx=int(vbot[0]-8+k*2.6);hh=2+((k*5)%4)
        for j in range(hh): cv.put(hx,int(vbot[1]+7+j),OVER[2]);cv.put(hx+1,int(vbot[1]+7+j),OVER[1])
    for q in [(-5,-4),(4,-12),(-2,8)]: line(cv,(chest[0]+q[0],chest[1]+q[1]),(chest[0]+q[0]+3,chest[1]+q[1]+6),VESTY[1],1)  # folds
    # the rip across the vest showing the sickly flesh underneath
    line(cv,(chest[0]-3,chest[1]-1),(chest[0]+4,chest[1]+7),FLESH[1],2);line(cv,(chest[0]-3,chest[1]-1),(chest[0]+4,chest[1]+7),FLESH[3],1)
    lg(leg[1],False)
    # neck and head
    shade_cap(cv,sh,(hd[0]-2,hd[1]+4),4.2,3.6,SKIN,grain=0.08)
    vein(cv,(sh[0]+1,sh[1]-2),(hd[0]+3,hd[1]+1),seed=3,bend=1.5)
    shade_ell(cv,hd[0],hd[1],7.4,8.4,SKIN,amb=0.2,grain=0.09,pw=2.3)
    jaw=2 if pose!="lunge" else 6
    shade_ell(cv,hd[0]+2,hd[1]+7+jaw*0.4,5,3+jaw*0.5,[c*0.82 for c in SKIN],amb=0.15)
    # mouth, teeth
    cv.rect(hd[0]-1,hd[1]+5,7,1+jaw*0.5,INK)
    for i in range(0,7,2): cv.rect(hd[0]-1+i,hd[1]+5,1,1+jaw//3,C(228,224,208))
    for i in range(1,7,2): cv.rect(hd[0]-1+i,hd[1]+6+jaw*0.5-1,1,1,C(214,208,190))
    # sunken eyes with a red glow
    for ex,ey in [(hd[0]+3,hd[1]-1),(hd[0]-2,hd[1]-1)]:
        shade_ell(cv,ex,ey,2.8,2.2,[INK,BODY[0],BODY[1],BODY[1],BODY[2],BODY[2]],amb=0.3,edge=False);cv.put(int(ex),int(ey),C(255,70,80));cv.put(int(ex+1),int(ey),C(255,150,140))
        bloom(cv,ex+0.5,ey,5,C(255,60,60),0.7)
    line(cv,(hd[0]-5,hd[1]-4),(hd[0]+6,hd[1]-3),SKIN[1],1)  # brow
    # dented hard hat, cracked, with a dead head-lamp
    shade_ell(cv,hd[0]-0.5,hd[1]-6.5,9.6,6.2,VESTY,amb=0.25,pw=2.0,clip=lambda x,y:y<hd[1]-3)
    shade_rect(cv,hd[0]-10,hd[1]-4,22,2,VESTY)
    line(cv,(hd[0]-2,hd[1]-12),(hd[0]+1,hd[1]-6),VESTY[0],1);line(cv,(hd[0]+1,hd[1]-6),(hd[0]+0,hd[1]-4),VESTY[0],1)
    shade_ell(cv,hd[0]+6,hd[1]-7,2.6,2.2,STEEL,amb=0.3);cv.put(int(hd[0]+7),int(hd[1]-7),C(60,90,120))
    ar(arm[1],False,True)

def elite(cv,ox,gy,pose="stalk",t=0):
    lean={"stalk":3,"runA":10,"runB":10,"vuln":0,"throw":-4}[pose]
    legs={"stalk":((-12,10),(14,-12)),"runA":((-52,-30),(44,-8)),"runB":((46,-4),(-50,-30)),"vuln":((-9,8),(10,-9)),"throw":((-16,8),(26,-14))}[pose]
    arms={"stalk":((14,8),(-10,-4)),"runA":((-48,-34),(52,36)),"runB":((54,38),(-46,-32)),"vuln":((118,160),(-118,-160)),"throw":((172,178),(-34,-22))}[pose]
    bob=2 if pose in("runA","runB") else 0
    hip=(ox,gy-41-bob);ch=(ox+lean,gy-60-bob);sh=(ox+lean,gy-67-bob);hd=(ox+lean+(5 if pose in("runA","runB") else 1),gy-84-bob-(1 if pose=="vuln" else 0))
    def leg(a,back):
        r=[c*(0.6 if back else 1) for c in BODY]
        k=polar(hip,a[0],20);an=polar(k,a[1],20);an=(an[0],min(an[1]+0,gy-3))
        shade_cap(cv,hip,k,6.8,4.6,r);shade_cap(cv,k,an,4.6,2.8,r)
        shade_ell(cv,k[0]+1,k[1],3.6,3.6,[c*(0.6 if back else 1) for c in BODY[2:]]+[BODY[5]],amb=0.3)
        line(cv,(k[0]+3,k[1]-1),(k[0]+7,k[1]+1),STEEL[4],1);line(cv,(k[0]+3,k[1]+1),(k[0]+7,k[1]+1),STEEL[2],1)   # knee spike
        toe=(an[0]+10,gy-1);shade_cap(cv,(an[0],an[1]),toe,2.8,2.4,r)
        line(cv,(an[0]-1,an[1]),(an[0]-5,an[1]+4),STEEL[3],1)
    def arm(a,back,hold=False):
        s2=(sh[0]+(-5 if back else 5),sh[1]+(2 if back else 0))
        r=[c*(0.62 if back else 1) for c in BODY]
        el=polar(s2,a[0],26);wr=polar(el,a[1],26)
        shade_cap(cv,s2,el,3.6,2.8,r);shade_cap(cv,el,wr,2.8,1.9,r)
        shade_ell(cv,el[0],el[1],3.5,3.5,[c*(0.62 if back else 1) for c in BODY[2:]]+[BODY[5]],amb=0.3)
        mid=((s2[0]+el[0])/2,(s2[1]+el[1])/2);vein(cv,mid,wr,seed=int(wr[0]*3),bend=1.0)
        line(cv,(s2[0]+1,s2[1]),(el[0]+1,el[1]),FLESH[2],1)                 # tendon
        shade_ell(cv,wr[0],wr[1],2.6,3.2,r,amb=0.3)
        for k,off in enumerate((-30,0,30)):
            seg=polar(wr,a[1]+off,6);tip=polar(seg,a[1]+off*1.6,6)
            shade_cap(cv,wr,seg,1.3,1.0,r,grain=0.0,edge=False);shade_cap(cv,seg,tip,1.0,0.7,r,grain=0.0,edge=False)
            cv.put(int(tip[0]),int(tip[1]),STEEL[5])
        return wr
    arm(arms[1],True);leg(legs[0],True)
    # spine ridge and the back of the carapace
    for i in range(7):
        by=gy-70-bob+i*5.5;bx=ox+lean*(1-i/8)-9.5
        shade_ell(cv,bx,by,2.4,2.4,BODY[2:]+[BODY[5]],amb=0.3)
    # pelvis, abdomen, chest
    shade_ell(cv,ox,hip[1]+1,9.5,6.5,BODY,amb=0.2)
    shade_cap(cv,(ox,hip[1]-2),(ox+lean*0.7,gy-52-bob),6.5,7.8,BODY)
    shade_ell(cv,ch[0],ch[1],12.5,14,BODY,amb=0.22,pw=2.2)
    for k in range(5):                                                      # rib lamellae
        y=ch[1]-9+k*4.6;w=int(11-abs(k-2)*1.6)
        for i in range(-w,w):
            cv.put(int(ch[0]+i),int(y),BODY[0]);cv.put(int(ch[0]+i),int(y+1),BODY[4] if i<2 else BODY[3])
    # chest: closed plate with a faint seam, or open with the core showing
    if pose=="vuln":
        shade_ell(cv,ch[0],ch[1],7,10.5,[FLESH[0]]*6,amb=0.3,edge=False)
        shade_ell(cv,ch[0],ch[1]+0.5,5.8,9,FLESH,amb=0.28,grain=0.12)
        pulse=0.5+0.5*math.sin(t/3)
        for ang in range(0,360,45): vein(cv,(ch[0],ch[1]),(ch[0]+math.cos(math.radians(ang))*7,ch[1]+math.sin(math.radians(ang))*10),seed=ang,bend=1.2)
        shade_ell(cv,ch[0],ch[1],4.2,4.6,[FLESH[3],FLESH[4],FLESH[5],C(255,214,170),C(255,244,220),C(255,255,255)],amb=0.5,edge=False)
        bloom(cv,ch[0],ch[1],22,C(255,90,80),0.95)
        for sgn in(-1,1):                                                   # the two plates swung open
            shade_cap(cv,(ch[0]+sgn*10.5,ch[1]-9),(ch[0]+sgn*12.5,ch[1]+9),3.8,3.4,BODY)
            line(cv,(ch[0]+sgn*10,ch[1]-8),(ch[0]+sgn*12,ch[1]+8),BODY[4],1)
        for i in range(5): cv.put(int(ch[0]-6+i*3+(t%3)),int(ch[1]-16-(t*0.7+i*3)%8),C(200,200,210),0.5)   # steam
    else:
        shade_rect(cv,ch[0]-4,ch[1]-8,8,12,[c for c in BODY])
        line(cv,(ch[0],ch[1]-8),(ch[0],ch[1]+4),FLESH[3],1);bloom(cv,ch[0],ch[1]-2,7,C(255,50,60),0.35)
    # a grown-in rusted chain hanging off the shoulder, ending in a crane hook
    if pose!="throw":
        cx0=sh[0]+9;cy0=sh[1]+3
        for i in range(9):
            lx=cx0+math.sin(i*0.4)*2.5+i*0.3;ly=cy0+i*4.6
            shade_ell(cv,lx,ly,2.4,3.0 if i%2 else 1.8,RUSTC,amb=0.25,edge=True)
        hook(cv,(cx0+2.5,cy0+9*4.6-3))
    leg(legs[1],False)
    # shoulders with grown-in container twist-locks
    for sgn,back in((-1,True),(1,False)):
        px=sh[0]+sgn*10.5;py=sh[1]
        shade_ell(cv,px,py,7,6,[c*(0.7 if back else 1) for c in BODY],amb=0.25,pw=2.2)
        shade_rect(cv,px-2.5,py-8,5,4,GOLD);cv.put(int(px),int(py-7),GOLD[5])
        for rv in (-3,3): cv.put(int(px+rv),int(py+1),STEEL[4])
    # neck: tendons and cables
    for k,off in enumerate((-4,-1,2)):
        line(cv,(sh[0]+off,sh[1]-3),(hd[0]+off*0.7,hd[1]+8),FLESH[2] if k!=1 else STEEL[2],2)
    # head: smooth black helmet, brow plate, chin guard, vents, ONE wide red visor
    shade_ell(cv,hd[0]+1,hd[1]+6.5,6.2,4.6,[c*0.9 for c in BODY],amb=0.2)
    shade_ell(cv,hd[0],hd[1],8.6,10.6,BODY,amb=0.2,pw=2.5)
    for i in range(3): line(cv,(hd[0]-6,hd[1]-8+i*2),(hd[0]-1,hd[1]-9+i*2),BODY[4],1)   # crest ridges
    shade_rect(cv,hd[0]-9,hd[1]-5,19,3,BODY)                                              # brow plate
    cv.rect(hd[0]-7,hd[1]-2,16,5,INK)                                                     # visor recess
    vc=[C(150,10,24),C(220,24,44),C(255,60,70),C(255,130,120),C(255,200,190)] if pose!="vuln" else [C(255,160,120),C(255,210,170),C(255,244,224),C(255,255,255),C(255,255,255)]
    for i in range(15):
        u=abs(i-7)/7.0
        cv.put(int(hd[0]-6+i),int(hd[1]-1),vc[min(4,int(3-u*2.5)+1)]);cv.put(int(hd[0]-6+i),int(hd[1]),vc[min(4,int(4-u*3))]);cv.put(int(hd[0]-6+i),int(hd[1]+1),vc[min(4,int(2-u*2)+1)])
    bloom(cv,hd[0]+1,hd[1],17,vc[2] if pose!="vuln" else C(255,230,190),0.85)
    for i in range(3): line(cv,(hd[0]+5+i*1,hd[1]+5),(hd[0]+5+i*1,hd[1]+8),BODY[0],1)      # cheek vents
    line(cv,(hd[0]-6,hd[1]+9),(hd[0]+6,hd[1]+9),BODY[4],1)
    arm(arms[0],False)

def smoke_pop(cv,cx,cy,seed=2):
    r=random.Random(seed)
    for rad,cols in [(34,[FLESH[1],FLESH[2]]),(26,[FLESH[3],C(220,80,40)]),(18,[C(255,150,50),C(255,190,80)]),(10,[C(255,230,150),C(255,250,220)])]:
        for a in range(0,360,6):
            rr=rad*(0.75+0.35*r.random());x=cx+math.cos(math.radians(a))*rr;y=cy+math.sin(math.radians(a))*rr
            shade_cap(cv,(cx+math.cos(math.radians(a))*rr*0.3,cy+math.sin(math.radians(a))*rr*0.3),(x,y),4,2,[cols[0]]*3+[cols[1]]*3,edge=False,grain=0.2)
    bloom(cv,cx,cy,44,C(255,160,80),0.9)
    for i in range(26):
        a=r.uniform(0,6.28);rr=r.uniform(24,56);x=cx+math.cos(a)*rr;y=cy+math.sin(a)*rr-r.uniform(0,10)
        rm=[FLESH,BODY,STEEL][r.randint(0,2)];shade_ell(cv,x,y,r.uniform(2,4.5),r.uniform(1.8,3.4),rm,amb=0.3)
    shade_ell(cv,cx,cy,5,5,[C(255,236,190),C(255,244,220),C(255,255,255)]*2,amb=0.5,edge=False)
    for i in range(8):
        a=r.uniform(0,6.28);vein(cv,(cx,cy),(cx+math.cos(a)*r.uniform(20,40),cy+math.sin(a)*r.uniform(20,40)),seed=i,bend=2)
