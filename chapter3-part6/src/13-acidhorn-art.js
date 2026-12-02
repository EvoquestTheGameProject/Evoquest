/* ======================= ACIDHORN, REDRAWN: painted as separate animated parts =======================
   Matches the concept picture: a huge hunched dark purple-grey rhino, a long curved white horn and a small one, bone spikes down the back,
   three glowing green canisters with looping tubes on the back, an open chest with ribs, a skull and a green glow, acid slime dripping from
   everything, armoured and strapped legs, and green slime puddles at his feet. Phase 1: a plain bog rhino (no acid, no bones).
   Phase 2: acid and exposed bone, no canisters. Phase 3: the full form from the picture.
   Parts: torso, head, lower jaw, tail, leg (x4), canister rack. Every part is shaded with a height field so it reads as a round, lit body. */
const P6_SKIN=[[5,3,11],[14,10,24],[27,21,41],[43,35,60],[62,53,81],[86,76,106],[116,106,136],[152,142,170]];
const P6_BONE=[[30,24,20],[84,74,60],[150,140,118],[214,206,180],[250,246,230]];
const P6_SLIME=[[6,40,4],[28,110,8],[88,206,24],[160,255,60],[228,255,160]];
const P6_STEEL=[[8,10,14],[28,32,40],[64,70,82],[112,120,136],[176,184,198]];
const P6_LEATH=[[6,4,6],[22,15,14],[46,32,26],[74,54,42]];
/* closed Catmull-Rom curve through the points, as a polygon */
function p6Spl(pts,n){n=n||8;const o=[],N=pts.length;for(let i=0;i<N;i++){const a=pts[(i+N-1)%N],b=pts[i],c=pts[(i+1)%N],d=pts[(i+2)%N];for(let k=0;k<n;k++){const u=k/n,u2=u*u,u3=u2*u;o.push([0.5*((2*b[0])+(-a[0]+c[0])*u+(2*a[0]-5*b[0]+4*c[0]-d[0])*u2+(-a[0]+3*b[0]-3*c[0]+d[0])*u3),0.5*((2*b[1])+(-a[1]+c[1])*u+(2*a[1]-5*b[1]+4*c[1]-d[1])*u2+(-a[1]+3*b[1]-3*c[1]+d[1])*u3)]);}}return o;}
/* fill polygons with volume shading: a distance field gives a rounded height, its slope gives light from the upper left. Returns the mask. */
function p6Vol(t,W,H,polys,pal,o){o=o||{};const cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");g.fillStyle="#fff";for(const P of polys){g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();}
  const id=g.getImageData(0,0,W,H).data,m=new Uint8Array(W*H);for(let i=0;i<W*H;i++)m[i]=id[i*4+3]>110?1:0;
  const D=new Float32Array(W*H);for(let i=0;i<W*H;i++)D[i]=m[i]?1e4:0;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!m[i])continue;D[i]=Math.min(D[i],D[i-1]+1,D[i-W]+1,D[i-W-1]+1.41,D[i-W+1]+1.41);}
  for(let y=H-2;y>0;y--)for(let x=W-2;x>0;x--){const i=y*W+x;if(!m[i])continue;D[i]=Math.min(D[i],D[i+1]+1,D[i+W]+1,D[i+W+1]+1.41,D[i+W-1]+1.41);}
  const R=o.R||14;let h=new Float32Array(W*H);for(let i=0;i<W*H;i++){if(!m[i])continue;const q=Math.min(D[i],R)/R;h[i]=Math.sqrt(Math.max(0,1-(1-q)*(1-q)));}
  for(let pass=0;pass<2;pass++){const h2=new Float32Array(W*H);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!m[i])continue;h2[i]=(h[i]*4+h[i-1]+h[i+1]+h[i-W]+h[i+W])/8;}h=h2;}
  const L=o.L||[-0.55,-0.62,0.56],s=o.s||R*0.8,a=o.a==null?0.3:o.a,k=o.k==null?0.5:o.k,nz=o.nz==null?0.1:o.nz,sd=o.seed||5;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!m[i])continue;const gx=(h[i+1]-h[i-1])*0.5*s,gy=(h[i+W]-h[i-W])*0.5*s,il=1/Math.sqrt(gx*gx+gy*gy+1),lum=(-gx*L[0]-gy*L[1]+L[2])*il;
    let v=a+k*(lum-0.5)+0.18*(h[i]-0.5)+nz*(It(x/3,y/3,sd)-0.5)+nz*0.6*(It(x/1.2,y/1.2,sd+9)-0.5);if(o.fn)v=o.fn(x,y,v,D[i],h[i]);
    if(D[i]<1.6)v-=0.1;t.px(x,y,c6Ramp(pal,v,x,y));}
  return{m,W,H,D,h,at:(x,y)=>x>=0&&y>=0&&x<W&&y<H&&m[(y|0)*W+(x|0)]===1};}
function p6Drip(t,x,y,len){t.line(x,y,x,y+len,P6_SLIME[2],0.95);t.line(x+1,y,x+1,y+len,P6_SLIME[1],0.8);t.line(x-1,y,x-1,y+len*0.7,P6_SLIME[3],0.6);t.disc(x,y+len,2.1,P6_SLIME[3]);t.px(x-1,y+len-1,P6_SLIME[4]);t.light&&t.light(x,y+len,9,"#90ff30",0.4);}
function p6Slime(t,x,y,rad){t.disc(x,y,rad,P6_SLIME[1],0.55);t.disc(x-rad*0.15,y-rad*0.15,rad*0.75,P6_SLIME[2],0.55);t.disc(x-rad*0.3,y-rad*0.3,Math.max(1,rad*0.25),P6_SLIME[4],0.85);}
const P6_TOPY=[[8,92],[18,76],[40,64],[70,56],[100,48],[126,34],[148,22],[168,26],[184,44],[196,66]];
function p6TopY(x){for(let i=1;i<P6_TOPY.length;i++){const a=P6_TOPY[i-1],b=P6_TOPY[i];if(x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}return 70;}
/* ----- torso: barrel, hump, haunch, neck stump (206 x 150) ----- */
function p6SprRTorso(form){return p6Sprite("rtor"+form,206,150,(t)=>{const sd=form*7;
  const body=p6Spl([[8,92],[18,76],[40,64],[70,56],[100,48],[126,34],[148,22],[168,26],[184,44],[196,66],[202,90],[198,108],[184,120],[162,128],[140,130],[118,126],[96,126],[70,128],[44,128],[22,122],[12,108]],7);
  const M=p6Vol(t,206,150,[body],P6_SKIN,{R:30,a:0.34,k:0.62,nz:0.12,seed:sd+1,fn:(x,y,v)=>v-0.3*Math.max(0,Math.min(1,(y-112)/22))+0.1*Math.max(0,(70-y)/40)});
  /* the hide: heavy folds around the shoulder and haunch, scars, warts */
  const arc=(cx,cy,rx,ry,a0,a1,c,al)=>{let px,py;for(let k=0;k<=24;k++){const a=a0+(a1-a0)*k/24,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;if(k&&M.at(x,y)&&M.at(px,py))t.line(px,py,x,y,c,al);px=x;py=y;}};
  for(let k=0;k<5;k++){arc(168,110,28+k*5,50+k*5,-2.5,-0.9,P6_SKIN[1],0.7);arc(169,111,28+k*5,50+k*5,-2.5,-0.9,P6_SKIN[5],0.3);}
  for(let k=0;k<4;k++){arc(50,112,24+k*6,50+k*4,-2.4,-0.9,P6_SKIN[1],0.6);arc(51,113,24+k*6,50+k*4,-2.4,-0.9,P6_SKIN[5],0.25);}
  for(let k=0;k<8;k++){const x=62+k*13;t.line(x,topYSafe(x)+8,x-5,topYSafe(x)+40,P6_SKIN[1],0.4);}
  for(let k=0;k<7;k++)t.line(30+r(k,sd+3)*130,70+r(k,sd+4)*40,48+r(k,sd+3)*130,80+r(k,sd+4)*40,P6_SKIN[7],0.35);
  for(let k=0;k<30;k++){const x=22+r(k,sd+5)*170,y=48+r(k,sd+6)*76;if(M.at(x,y)){t.disc(x,y,1.3,P6_SKIN[2],0.8);t.px(x-1,y-1,P6_SKIN[6],0.6);}}
  if(form===1)for(let k=0;k<30;k++){const x=16+r(k,sd+7)*170,y=94+r(k,sd+8)*36;if(M.at(x,y))t.disc(x,y,2+r(k,sd+9)*5,[52,40,28],0.5);}/* bog mud */
  /* the leather strap behind the shoulder, with a steel plate and rivets */
  p6Vol(t,206,150,[[[128,40],[142,36],[154,124],[140,126]]],P6_LEATH,{R:5,a:0.4,k:0.5,nz:0.2,seed:sd+11});for(const yy of [58,84,108])p6Rivet(t,141,yy);
  p6Box(t,130,70,26,18,P6_STEEL,{seed:sd+12,bev:1,nz:0.1,rust:0.3,rivets:9});
  if(form>=2){/* the chest has been eaten open: ribs, a spine, a green glow behind them */
    const cx=102,cy=88;p6Ell(t,cx,cy,50,32,[[40,6,10],[96,18,20],[150,40,36]],{nz:0.1,seed:sd+13});p6Ell(t,cx,cy,44,27,[[2,10,2],[6,34,6],[18,84,10],[40,160,22]],{nz:0.04,seed:sd+14});t.light&&t.light(cx,cy,66,"#60ff20",0.7);
    for(let k=0;k<7;k++){const x=70+k*10;for(let j=-25;j<=25;j++){const xx=x+(j*j)/280-1,yy=cy+j;if(!M.at(xx,yy))continue;t.px(xx,yy,c6Ramp(P6_BONE,0.85-0.35*Math.abs(j)/26,xx,yy));t.px(xx+1,yy,c6Ramp(P6_BONE,0.45,xx,yy));t.px(xx+2,yy,P6_BONE[0],0.9);}}
    p6Limb(t,60,cy-27,150,cy-24,6,5,P6_BONE,{seed:sd+15,nz:0.05});
    for(let k=0;k<5;k++){const x=cx-34+k*15;t.line(x,cy-28,x,cy-28+10+k%2*8,P6_SLIME[3],0.95);t.disc(x,cy-28+11+k%2*8,2,P6_SLIME[4]);}
    for(let k=0;k<12;k++){const x=30+r(k,sd+20)*150,y=52+r(k,sd+21)*60;if(M.at(x,y))p6Slime(t,x,y,2+r(k,sd+22)*4);}
    for(let k=0;k<6;k++){const x=36+r(k,sd+23)*130,y=116+r(k,sd+24)*6;if(M.at(x,y))p6Drip(t,x|0,y|0,6+r(k,sd+25)*10);}
    for(let k=0;k<4;k++){t.line(178+k*3,70,179+k*3,70+14+k*5,P6_SLIME[2],0.9);}}
  if(form>=3){/* the full form: a skull in the chest, spikes of bone along the spine, acid veins, mounts for the canisters */
    const sx=156,sy=104;p6Ell(t,sx,sy,17,16,P6_BONE,{seed:sd+30,nz:0.04});p6Ell(t,sx-6,sy-2,4.6,5.4,[[2,6,2],[10,60,4]],{nz:0});p6Ell(t,sx+6,sy-2,4.6,5.4,[[2,6,2],[10,60,4]],{nz:0});t.px(sx-6,sy-2,P6_SLIME[4]);t.px(sx+6,sy-2,P6_SLIME[4]);t.poly([[sx-2,sy+3],[sx+2,sy+3],[sx,sy+8]],[8,24,6]);for(let k=0;k<6;k++)t.rect(sx-7+k*3,sy+11,2,5,P6_BONE[4]);t.light&&t.light(sx,sy,40,"#90ff30",0.7);
    for(let k=0;k<9;k++){const x=40+k*13,u=k/8,y=p6TopY(x)+5,bs=k%2?4:3,hh=Math.min(y-1,18+(k%3)*5+Math.sin(u*3)*3);t.poly([[x-bs,y+8],[x+bs,y+8],[x+(k%2?3:-2),y-hh]],(xx,yy)=>c6Ramp(P6_BONE,0.92-0.75*(yy-y+hh)/(hh+8)+0.2*(xx<x?1:-1),xx,yy));t.line(x-1,y+6,x+(k%2?2:-1),y-hh+2,P6_BONE[4],0.7);}
    for(let k=0;k<9;k++){let x=40+k*17,y=70+(k%3)*12;for(let j=0;j<30;j++){x+=1.5;y+=Math.sin(j/2.8+k)*1.2;if(!M.at(x,y))continue;t.px(x,y,P6_SLIME[3],0.95);t.px(x,y+1,P6_SLIME[0],0.7);t.px(x,y-1,P6_SLIME[4],0.4);}}
  }
  });}
function topYSafe(x){return p6TopY(x);}
/* ----- head: skull, long white curved horn, small horn, ear, eye (132 x 140). The jaw is its own part. ----- */
function p6SprRHead(form){return p6Sprite("rhd"+form,132,140,(t)=>{const sd=form*13,HY=30;
  const sk=p6Spl([[0,HY+34],[14,HY+22],[38,HY+16],[62,HY+22],[84,HY+36],[102,HY+54],[110,HY+70],[108,HY+82],[96,HY+88],[70,HY+88],[46,HY+86],[26,HY+82],[10,HY+84],[0,HY+80]],7);
  const hs=p6Spl([[56,HY+24],[74,HY+30],[76,HY+10],[68,HY-6],[62,HY+8]],6);
  p6Vol(t,132,140,[hs],P6_BONE,{R:7,a:0.42,k:0.8,nz:0.05,seed:sd+3,fn:(x,y,v)=>v+0.15*(1-(y-(HY-6))/36)});
  const M=p6Vol(t,132,140,[sk],P6_SKIN,{R:20,a:0.32,k:0.6,nz:0.12,seed:sd+2,fn:(x,y,v)=>v-0.22*Math.max(0,Math.min(1,(y-(HY+68))/18))});
  const hb=p6Spl([[84,HY+44],[104,HY+60],[114,HY+44],[120,HY+20],[116,HY-8],[104,HY-24],[96,HY-30],[100,HY-12],[100,HY+10],[94,HY+30]],6);
  p6Vol(t,132,140,[hb],P6_BONE,{R:11,a:0.5,k:0.95,nz:0.04,seed:sd+4,fn:(x,y,v)=>v+0.16*(1-(y-(HY-30))/74)});
  for(let k=0;k<7;k++){const yy=HY+40-k*9;t.line(98+k*0.3,yy,112-k*0.9,yy-2,P6_BONE[1],0.55);}t.line(112,HY+44,116,HY-6,P6_BONE[4],0.5);
  p6Ell(t,92,HY+52,10,6,[[8,5,12],[26,20,36],[58,48,76]],{nz:0.1,seed:sd+5});
  p6Ell(t,32,HY+20,7,12,P6_SKIN,{nz:0.1,seed:sd+6});p6Ell(t,33,HY+22,3.6,8,[[48,18,42],[110,56,86],[160,100,126]],{nz:0});
  p6Vol(t,132,140,[p6Spl([[52,HY+48],[70,HY+42],[88,HY+50],[84,HY+58],[64,HY+56]],5)],[[3,2,7],[16,11,26],[34,26,50],[58,48,76]],{R:4,a:0.4,k:0.6,nz:0.1,seed:sd+7});
  if(form===1){p6Ell(t,72,HY+52,4,3.2,[[40,20,4],[170,110,20],[250,200,70]],{nz:0});t.px(70,HY+51,[255,248,200]);}
  else{p6Ell(t,72,HY+52,5,4,[[4,40,4],[40,160,16],[140,255,50],[240,255,200]],{nz:0});t.px(70,HY+51,[255,255,230]);t.light&&t.light(72,HY+52,26,"#90ff30",0.9);}
  p6Ell(t,102,HY+72,3,4,[[0,0,2],[24,10,28]],{nz:0});t.line(52,HY+86,108,HY+84,[4,2,8],0.9);
  for(let k=0;k<5;k++)t.line(30+k*4,HY+42+k*3,50+k*3,HY+58+k*2,P6_SKIN[1],0.5);for(let k=0;k<4;k++)t.line(88+k*3,HY+60,98+k*3,HY+72,P6_SKIN[1],0.5);
  for(let k=0;k<14;k++){const x=14+r(k,sd+8)*90,y=HY+24+r(k,sd+9)*58;if(M.at(x,y))t.disc(x,y,1.2,P6_SKIN[2],0.8);}
  if(form===1)for(let k=0;k<8;k++){const x=20+r(k,sd+10)*80,y=HY+54+r(k,sd+11)*30;if(M.at(x,y))t.disc(x,y,2+r(k,sd+12)*3,[52,40,28],0.5);}
  if(form>=2){/* the cheek is eaten to the bone: a jagged bare skull patch, raw flesh around it, a glowing socket */
    const pat=[[28,HY+62],[36,HY+54],[42,HY+57],[50,HY+48],[58,HY+54],[66,HY+52],[74,HY+64],[69,HY+70],[75,HY+80],[62,HY+79],[54,HY+88],[44,HY+80],[32,HY+82],[34,HY+72]];
    p6Vol(t,132,140,[pat.map((p)=>[(p[0]-52)*1.2+52,(p[1]-(HY+68))*1.2+HY+68])],[[30,4,8],[90,14,18],[150,40,34]],{R:5,a:0.4,k:0.5,nz:0.2,seed:sd+13});
    p6Vol(t,132,140,[pat],P6_BONE,{R:8,a:0.4,k:0.8,nz:0.1,seed:sd+14});
    p6Ell(t,44,HY+64,3.4,4.4,[[2,10,2],[6,50,4],[30,130,12]],{nz:0});t.light&&t.light(44,HY+64,18,"#70ff20",0.7);for(let k=0;k<7;k++)t.rect(34+k*5,HY+80,2,6,P6_BONE[4]);
    for(let k=0;k<6;k++)t.line(46+k*5,HY+54,50+k*4,HY+66+k%2*6,P6_BONE[1],0.5);t.line(30,HY+68,60,HY+74,P6_BONE[0],0.5);
    p6Drip(t,56,HY+86,16);p6Drip(t,82,HY+90,12);p6Drip(t,38,HY+84,18);p6Slime(t,100,HY+60,4);p6Slime(t,66,HY+34,4);p6Slime(t,28,HY+40,3);
    for(let k=0;k<3;k++)t.line(118+k,HY+8,118+k,HY+8+14+k*8,P6_SLIME[3],0.9);}
  });}
function p6SprRJaw(form){return p6Sprite("rjw"+form,84,44,(t)=>{const sd=form*3;
  p6Vol(t,84,44,[p6Spl([[0,10],[18,8],[44,10],[70,14],[82,24],[78,36],[56,40],[28,38],[8,30]],6)],form>=2?P6_BONE:P6_SKIN,{R:10,a:form>=2?0.5:0.3,k:0.6,nz:0.1,seed:sd+1});
  p6Ell(t,40,12,36,4,[[40,10,16],[110,26,34],[170,60,60]],{nz:0.04});
  for(let k=0;k<8;k++){const x=14+k*8.4;t.poly([[x,13],[x+4,13],[x+2,5]],(xx,yy)=>c6Ramp(P6_BONE,0.95-0.55*(yy-5)/8,xx,yy));}
  if(form>=2){for(let k=0;k<6;k++)p6Drip(t,12+k*13,34,4+r(k,form)*10);p6Slime(t,30,24,5);p6Slime(t,58,26,4);}
  });}
function p6SprRTail(form){return p6Sprite("rtl"+form,34,76,(t)=>{const sd=form*5;
  p6Vol(t,34,76,[p6Spl([[10,4],[24,4],[22,30],[24,52],[18,66],[10,52],[11,28]],6)],P6_SKIN,{R:8,a:0.34,k:0.6,nz:0.12,seed:sd+1});
  for(let k=0;k<6;k++)t.line(10+k*0.5,66,6+k*5,74,P6_SKIN[1],0.9);for(let k=0;k<6;k++)t.line(14+k*1.4,64,8+k*5,72,P6_SKIN[3],0.4);
  if(form>=2)for(let k=0;k<3;k++)p6Drip(t,14+k*4,50+k*3,6+k*3);});}
function p6SprRLeg(form,dark){return p6Sprite("rlg"+form+(dark?"d":"n"),60,88,(t)=>{const sd=form+dark*5+2,pal=dark?P6_SKIN.map((c)=>c.map((v)=>v*0.58|0)):P6_SKIN;
  const L=p6Spl([[12,14],[30,2],[48,12],[52,32],[46,50],[44,64],[48,76],[44,84],[16,84],[12,76],[16,64],[14,50],[8,32]],6);
  p6Vol(t,60,88,[L],pal,{R:16,a:0.34,k:0.6,nz:0.14,seed:sd,fn:(x,y,v)=>v-0.16*Math.max(0,(y-60)/24)});
  for(let k=0;k<6;k++)t.line(16+k*4.6,20,16+k*4.6,34,pal[1],0.5);
  /* straps of leather, a steel bracer and rivets, the way the picture shows his legs bound up */
  for(const [y,h] of [[34,7],[47,7]]){p6Vol(t,60,88,[[[10,y],[50,y-1],[50,y+h-1],[10,y+h]]],P6_LEATH,{R:3,a:0.42,k:0.55,nz:0.22,seed:y});for(let i=0;i<4;i++)p6Rivet(t,15+i*10,y+3);}
  p6Box(t,13,58,34,12,P6_STEEL,{seed:sd+4,round:"v",bev:1,nz:0.1,rust:0.3,rivets:0});for(let i=0;i<3;i++)p6Rivet(t,19+i*11,62);t.rect(14,59,32,1,P6_STEEL[4],0.6);
  for(const [x,w] of [[9,14],[23,15],[39,13]])p6Vol(t,60,88,[p6Spl([[x,76],[x+w,76],[x+w+1,86],[x-1,86]],3)],[[4,2,6],[24,20,28],[60,54,66],[110,102,116]],{R:4,a:0.4,k:0.7,nz:0.1,seed:x});
  if(form>=2){for(const x of [14,30,44])p6Drip(t,x,70,6+(x%7));p6Slime(t,30,72,5);t.light&&t.light(30,82,16,"#70ff20",0.45);for(let k=0;k<6;k++)p6Slime(t,10+r(k,form)*40,26+r(k,form+3)*30,2);}
  });}
/* the three canisters on his back: glass cylinders of glowing acid on a steel rack, with caps and feeder pipes (phase 3 only) */
function p6SprRCan(){return p6Sprite("rcan",96,70,(t)=>{
  p6Box(t,2,56,92,10,P6_STEEL,{seed:61,bev:1,nz:0.1,rust:0.3,rivets:9});
  for(const [x,hh] of [[6,46],[34,52],[62,44]]){const y0=56-hh;
    p6Box(t,x,y0,26,hh,[[10,16,14],[30,50,44],[70,110,100],[170,230,220]],{seed:x,round:"v",bev:1,nz:0.03});
    for(let j=0;j<hh-12;j++)for(let i=0;i<20;i++)t.px(x+3+i,y0+10+j,c6Ramp(P6_SLIME,0.96-0.6*Math.abs(i/19-0.3)-0.12*(j/hh),i,j),0.97);
    t.rect(x+5,y0+14,3,hh-22,[240,255,220],0.5);t.rect(x+19,y0+16,2,hh-24,[4,30,2],0.35);
    for(let b=0;b<5;b++)t.disc(x+6+r(b,x)*14,y0+16+r(b,x+1)*(hh-26),1.4,P6_SLIME[4],0.8);
    p6Box(t,x-2,y0-5,30,8,[[10,10,12],[40,40,46],[90,90,100],[150,150,160]],{seed:x+1,round:"h",bev:1});p6Box(t,x+3,y0-10,20,6,[[40,24,6],[120,78,14],[220,170,50],[255,230,140]],{seed:x+2,round:"h",bev:1});
    p6Box(t,x+9,y0-14,8,5,P6_STEEL,{seed:x+3,bev:1});
    t.light&&t.light(x+13,y0+hh*0.55,34,"#70ff20",0.8);}
  });}
