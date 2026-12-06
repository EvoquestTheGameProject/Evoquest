/* ======================= ACIDHORN: ANIMATION, ARENA LIFE, CAMERA, FEEDBACK =======================
   He is drawn in parts (torso, head, jaw, tail, four legs, canisters) and posed every frame from his state: a walking gait that stamps dust,
   a paw scrape and crouch before a charge, a lowered horn at full gallop, a head droop when he is dazed, a rear-up roar for the summon and
   the phase changes, a leg-lift stomp, acid spitting with the jaw wide open, and a slow collapse when he dies. */
const P6RS=0.4;
function p6ZPose0(){return{rot:0,sink:0,hd:0.1,jaw:0.04,tail:0,sx:1,sy:1,shk:0,fl:0,lg:[0,0,0,0],lift:[0,0,0,0],lsy:1,bob:0,glow:0,chest:0};}
{const _i=p6ZInit;p6ZInit=function(){_i.apply(this,arguments);P6Z.dn=[];P6Z.rg=[];P6Z.cr=[];P6Z.sp=[];P6Z.dp=[];P6Z.cap=null;P6Z.title=0;const B=P6Z.B;B.pz=p6ZPose0();B.ghost=B.hp;B.lx=B.x;B.pst="";B.pawN=0;};}
function p6ZRing(x,y,r1,col,life,w){P6Z.rg.push({x,y,r1,col,t:0,life:life||24,w:w||1.2});}
/* ---------------- the pose of the moment ---------------- */
function p6ZTarget(B){const st=B.st,t=B.t,T=P6Z.t,ph=B.phase;const P={rot:0,sink:0,hd:0.12+Math.sin(T/44)*0.03,jaw:0.05+(Math.sin(T/44)+1)*0.025,fl:0,tail:Math.sin(T/26)*0.14,sx:1,sy:1,shk:0,amp:0,rate:0.14,spl:0,paw:0,glow:0.5};
  const moving=Math.abs(B.x-B.lx)>0.05;if(st==="idle"&&moving){P.amp=0.34;P.hd=0.2;}
  if(st==="intro"){P.hd=0.22+Math.sin(T/50)*0.04;const tt=B.t;if(tt>300&&tt<470){const k=Math.min(1,(tt-300)/30);P.rot=-0.4*k;P.hd=-0.4*k;P.jaw=0.85*k;P.fl=-0.9*k;P.shk=1.2*k;P.rate=0.2;}}
  else if(st==="tele"){const wind=t<B.tele*0.6;if(wind){P.hd=0.22;P.rot=0.02;P.paw=1;}else{P.sink=3;P.rot=0.07;P.hd=0.4;P.shk=0.7;P.tail=0.4;P.rate=0.22;}}
  else if(st==="charge"){P.rot=0.07;P.hd=0.42;P.jaw=0.02;P.sx=1.05;P.sy=0.97;P.amp=0.82;P.tail=0.55;P.rate=0.3;P.shk=0.35;}
  else if(st==="stun"){P.sink=7;P.rot=0.12;P.hd=0.75+Math.sin(B.t/7)*0.03;P.jaw=0.2;P.spl=1;P.rate=0.2;P.glow=0.2;}
  else if(st==="spit"){if(t<22){P.hd=-0.38;P.jaw=0.55;P.rot=-0.08;P.shk=0.5;P.rate=0.2;}else{P.hd=0.18;P.jaw=t<40?0.8:0.3;P.rot=0.04;P.rate=0.4;}}
  else if(st==="summon"){const k=Math.min(1,t/30);P.rot=-0.42*k;P.hd=-0.4*k;P.jaw=0.85*k;P.fl=-0.9*k;P.shk=t>=36&&t<80?1.3:0.3;P.rate=0.22;P.glow=1;}
  else if(st==="rain"){P.rot=-0.2;P.hd=-0.5;P.jaw=0.7;P.shk=0.6;P.glow=1;}
  else if(st==="stomp"){if(t<46){const k=Math.min(1,t/30);P.rot=-0.3*k;P.hd=-0.1;P.fl=-0.95*k;P.rate=0.18;}else{P.rot=0.06;P.hd=0.3;P.sink=3;P.sy=0.96;P.rate=0.5;}}
  else if(st==="trans"){if(t<70){P.rot=-0.46;P.hd=-0.5;P.jaw=0.9;P.fl=-1;P.shk=1.6+t/70;P.glow=1;P.rate=0.2;}else if(t<120){P.rot=-0.24;P.hd=-0.3;P.jaw=0.7;P.fl=-0.6;P.shk=1;P.glow=1;P.rate=0.12;}}
  else if(st==="dead"){const k=Math.min(1,t/110);P.sink=22*k;P.rot=0.2*k;P.hd=0.8*k;P.jaw=0.5*k;P.spl=1.6*k;P.sy=1-0.04*k;P.shk=t<130?1.1:0;P.glow=t>112?0:0.9;P.rate=0.08;}
  return P;}
function p6ZPoseStep(B){const P=B.pz,Tg=p6ZTarget(B),T=P6Z.t;if(B.st==="charge"||(B.st==="idle"&&Math.abs(B.x-B.lx)>0.05))B.gait+=0; /* the gait phase is advanced by the brain */
  const k=Tg.rate;for(const key of ["rot","sink","hd","jaw","tail","sx","sy","fl","glow"])P[key]+=(Tg[key]-P[key])*k;P.shk=Tg.shk;
  const g=B.gait,base=[Math.sin(g)*Tg.amp,Math.sin(g+Math.PI)*Tg.amp,Math.sin(g+Math.PI)*Tg.amp,Math.sin(g)*Tg.amp];
  const sp=Tg.spl;for(let i=0;i<4;i++){let a=base[i];if(sp)a+=(i<2?0.28:-0.28)*sp*(i%2?0.7:1.0);if(Tg.paw&&i===2)a=-0.55+Math.sin(T/2.6)*0.5;if(i>=2&&P.fl)a+=P.fl*(i===2?1:0.8);
    P.lg[i]+=(a-P.lg[i])*0.45;P.lift[i]=Math.max(0,Math.sin(g+(i===0||i===3?Math.PI/2:-Math.PI/2)))*(Tg.amp>0.5?7:3)*(Tg.amp?1:0);}
  P.lsy=1-0.18*(Tg.spl?Math.min(1,Tg.spl):0);P.bob=Tg.amp>0?-Math.abs(Math.sin(g))*(Tg.amp>0.5?6:3):Math.sin(T/44)*1.2;P.chest=Math.sin(T/44);}
/* ---------------- the per-frame effects (called after the brain) ---------------- */
function p6ZFxStep(){const B=P6Z.B;if(!B)return;const g=C2_FLOOR,T=P6Z.t,f=B.face,S=P6RS;
  p6ZPoseStep(B);
  /* state entry events */
  if(B.pst!==B.st){const was=B.pst;B.pst=B.st;
    if(B.st==="charge"){p6ZRing(B.x-f*30,g-1,30,"#c8b8a0",18,1.6);for(let q=0;q<12;q++)parts.push({x:B.x-f*40+Math.random()*10,y:g-1,vx:-f*(0.8+Math.random()*1.4),vy:-Math.random()*1.4,g:0.05,life:30,c:"#b0a090",s:1.7});}
    if(B.st==="stun"){p6ZRing(B.x+f*58,g-30,26,"#fff0b0",16,1.8);P6Z.hs=6;}
    if(B.st==="dead"){P6Z.hs=10;P6Z.flash=1;}
    if(B.st==="trans"){P6Z.hs=6;}}
  /* gait: dust at every hoof strike, and the ground shakes at a gallop */
  const gp=Math.floor(B.gait/Math.PI);if(B.gp!==gp){B.gp=gp;if(B.st==="charge"||(B.st==="idle"&&Math.abs(B.x-B.lx)>0.05)){const big=B.st==="charge";for(let q=0;q<(big?6:3);q++)parts.push({x:B.x+f*(q%2?-30:20)+Math.random()*8,y:g-1,vx:(Math.random()-0.5)*1.2,vy:-Math.random()*(big?1.4:0.7),g:0.04,life:big?34:22,c:big?"#a89886":"#8a7a6a",s:big?1.9:1.3});if(big){shake=Math.max(shake,3);if(gp%2===0)$sx("p6step");}else $sx("p6step");}}
  /* speed lines when he gallops */
  if(B.st==="charge"&&T%2===0)P6Z.sp.push({x:B.x-f*(70+Math.random()*30),y:g-8-Math.random()*56,l:14+Math.random()*16,f,t:0});
  P6Z.sp=P6Z.sp.filter((s)=>{s.t++;s.x-=s.f*2.2;return s.t<12;});
  /* steam from the nostrils, sometimes a snort */
  if(B.st!=="dead"&&T%46===0)parts.push({x:B.x+f*33,y:g-33,vx:f*0.5,vy:-0.15,g:-0.01,life:26,c:"#d8dce8",s:1.6});
  if(B.st==="tele"&&B.t%5===0)parts.push({x:B.x+f*33,y:g-33,vx:f*0.9,vy:-0.1,g:-0.005,life:22,c:"#e8ecf8",s:1.8});
  if(B.st==="tele"&&B.pz.rot<0.1&&B.t%4===0)parts.push({x:B.x+f*(14+Math.random()*8),y:g-1,vx:-f*(0.6+Math.random()),vy:-Math.random()*0.8,g:0.05,life:24,c:"#b0a090",s:1.6});/* scraping the floor */
  /* acid: drips from the jaw and the opened chest, splashes on the floor */
  if(B.phase>=2&&B.st!=="dead"&&T%7===0){const hx=B.x+f*(46+Math.random()*16),cy=g-(24+Math.random()*10),cxx=B.x-f*(10+Math.random()*30);const sx=Math.random()<0.5?hx:cxx;parts.push({x:sx,y:sx===hx?cy:g-48+Math.random()*10,vx:0,vy:0.2,g:0.1,life:32,c:Math.random()<0.5?"#9aff40":"#d0ff90",s:1.1});}
  if(B.phase>=2&&T%90===30&&B.st!=="dead")P6Z.dp.push({x:B.x+f*(-30+Math.random()*70),t:0});
  P6Z.dp=P6Z.dp.filter((d)=>++d.t<260);
  /* summon: green circles open on the ground where the Evolved will rise */
  if(B.st==="summon"&&B.t===10){P6Z.cr.push({x:24,t:0},{x:P6_ZW-24,t:0});$sx("rumble");}
  if(B.st==="summon"&&B.t===36){$sx("p6roar");p6ZRing(B.x,g-1,120,"#9aff40",30,2);p6ZRing(24,g-1,40,"#9aff40",26,2);p6ZRing(P6_ZW-24,g-1,40,"#9aff40",26,2);}
  P6Z.cr=P6Z.cr.filter((c)=>++c.t<90);
  if(B.st==="stomp"&&B.t===46){$sx("p6slam");p6ZRing(B.x+f*12,g-1,70,"#d8c8a0",26,2.2);p6ZRing(B.x+f*12,g-1,40,"#fff0c0",18,1.6);P6Z.hs=4;}
  /* the phase change: spray, rings, a white flash and the captions */
  if(B.st==="trans"){if(B.t%6===0){const a=Math.random()*6.28;parts.push({x:B.x+Math.cos(a)*20,y:g-40+Math.sin(a)*14,vx:Math.cos(a)*2,vy:Math.sin(a)*2-0.8,g:0.07,life:34,c:B.phase===1?"#9aff40":"#ffe070",s:1.6});}
    if(B.t===2||B.t===35)p6ZRing(B.x,g-40,90,"#9aff40",30,2);if(B.t===30)$sx("p6roar");if(B.t===70){p6ZRing(B.x,g-40,160,"#e0ffb0",36,3);P6Z.cap={a:B.phase===2?"PHASE 2":"PHASE 3",b:B.phase===2?"THE ACID EATS THROUGH":"FULL FORM",t:0};}}
  if(B.st==="dead"){if(B.t===1)$sx("p6roar");if(B.t%7===0){const px=B.x+(Math.random()-0.5)*80,py=g-20-Math.random()*40;p6ZBurst(px,py,10,"#9aff40");parts.push({x:px,y:py,vx:0,vy:-1.4,g:0.05,life:30,c:"#fff0c0",s:2});$sx("p6pop");shake=Math.max(shake,5);}
    if(B.t===110){p6ZRing(B.x,g-30,200,"#e0ffb0",44,4);p6ZRing(B.x,g-30,120,"#9aff40",30,3);shake=Math.max(shake,26);P6Z.flash=1;$sx("p6die");for(let q=0;q<40;q++){const a=Math.random()*6.28,v=1+Math.random()*3;parts.push({x:B.x,y:g-30,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,g:0.08,life:50,c:q%2?"#9aff40":"#d8c8a0",s:2});}}}
  /* camera shake and the trembling of the body */
  if(B.pz.shk>0.5&&T%2===0)shake=Math.max(shake,B.pz.shk>1.2?5:2);
  B.lx=B.x;B.ghost+=(B.hp-B.ghost)*0.04;if(B.ghost<B.hp)B.ghost=B.hp;
  for(const r2 of P6Z.rg)r2.t++;P6Z.rg=P6Z.rg.filter((r2)=>r2.t<r2.life);
  for(const d of P6Z.dn){d.t++;d.y-=0.35;}P6Z.dn=P6Z.dn.filter((d)=>d.t<46);
  if(P6Z.cap){P6Z.cap.t++;if(P6Z.cap.t>110)P6Z.cap=null;}if(P6Z.title>0)P6Z.title--;
  if(P6Z.hs>0){hitStop=Math.max(hitStop,P6Z.hs);P6Z.hs=0;}}
{const _s=p6BossStep;p6BossStep=function(){_s.apply(this,arguments);p6ZFxStep();};}
/* damage numbers, and a hit-stop on the heavy ones */
{const _h=p6BossHit;p6BossHit=function(t,dmg,opts){const b=t.hp;_h.apply(this,arguments);const d=b-t.hp;if(d>0.04&&!(opts&&opts.dot)){P6Z.dn.push({x:t.x+t.face*(24+Math.random()*26),y:C2_FLOOR-52-Math.random()*16,v:d,t:0});if(d>=2.2)P6Z.hs=Math.max(P6Z.hs||0,3);}};}
/* the camera keeps Acidhorn and the player in the shot */
{const _c=tnCamX;tnCamX=function(){const v=_c();if(room!=="boss"||!P6Z.B||C3.cut||(TC&&TC.cx!=null))return v;const B=P6Z.B;let c;if(B.st==="dead"||B.st==="trans")c=B.x-96;else{c=player.x*0.45+B.x*0.55-B.face*16-96;c=Math.max(player.x-150,Math.min(player.x-50,c));}return c3Clamp(c,0,P6_ZW-192);};}
/* ---------------- drawing the beast ---------------- */
function p6ZBezPt(a,b,c,d,u){const v=1-u;return[v*v*v*a[0]+3*v*v*u*b[0]+3*v*u*u*c[0]+u*u*u*d[0],v*v*v*a[1]+3*v*v*u*b[1]+3*v*u*u*c[1]+u*u*u*d[1]];}
function p6ZDrawRhino(B){const g=C2_FLOOR,f=B.face,P=B.pz||(B.pz=p6ZPose0()),form=B.phase>=3?3:B.phase>=2?2:1,T=P6Z.t;
  const torso=p6SprRTorso(form),head=p6SprRHead(form),jaw=p6SprRJaw(form),tail=p6SprRTail(form),rack=p6SprRCan(),legN=p6SprRLeg(form,0),legD=p6SprRLeg(form,1);
  const dying=B.st==="dead",al=dying?Math.max(0,1-Math.max(0,B.t-150)/50):1;if(al<=0)return;
  /* his shadow and the slime puddles he stands in */
  ctx.save();ctx.globalAlpha=0.4*al;ctx.fillStyle="#000";ctx.beginPath();ctx.ellipse(B.x,g,56,2.4,0,0,7);ctx.fill();ctx.restore();
  if(form>=2)for(const o of [-44,-6,34,58]){ctx.globalAlpha=0.9*al;ctx.drawImage(p6SprPuddle(),0,0,64,10,B.x+f*o-13,g-2,26,4);ctx.globalAlpha=1;}
  if(form>=2)glow(B.x,g-3,70,"110,255,40",0.1*al);
  ctx.save();ctx.globalAlpha=al;const sk=P.shk?(Math.random()-0.5)*P.shk*0.8:0;ctx.translate(B.x+sk,g);ctx.scale(f*P6RS,P6RS);
  const HIP=-68,drawLeg=(i,spr,x,lift)=>{ctx.save();ctx.translate(x,HIP-P.lift[i]);ctx.rotate(P.lg[i]);ctx.scale(1,P.lsy);ctx.drawImage(spr,-30,-18);ctx.restore();};
  drawLeg(1,legD,-76);/* far hind leg */
  /* the body: pitched about the hind hooves, so the front rises when he rears */
  ctx.save();ctx.translate(0,P.bob-P.sink);ctx.translate(-91,HIP);ctx.rotate(P.rot);ctx.scale(P.sx,P.sy);ctx.translate(91,-HIP);
  drawLeg(3,legD,0);/* far fore leg */
  ctx.drawImage(torso,-150,-180);
  ctx.save();ctx.translate(-138,-94);ctx.rotate(P.tail+(B.st==="charge"?-0.3:0));ctx.drawImage(tail,-17,-4);ctx.restore();
  /* the canisters, tubes and bubbles on his back (full form only) */
  if(form>=3){const bases=[[84,-0.1],[112,0],[140,0.08]];const bs=[];
    bases.forEach(([tx,rt],i)=>{const by=p6TopY(tx)+8,lx=tx-150,ly=by-180;bs.push([tx,by]);ctx.save();ctx.translate(lx,ly);ctx.rotate(rt);const sxs=[2,30,58][i];ctx.drawImage(rack,sxs,0,32,70,-16,-66,32,70);
      for(let q=0;q<3;q++){const bt=((T*0.8+q*17+i*11)%46)/46;ctx.fillStyle="rgba(230,255,190,"+(0.7*(1-bt))+")";ctx.beginPath();ctx.arc(-6+q*6+Math.sin(T/9+q+i)*1.5,-18-bt*28,1.4+q*0.3,0,7);ctx.fill();}
      glow(0,-26,34,"120,255,40",(0.3+0.12*Math.sin(T/14+i*2))*al);ctx.restore();});
    const paths=[[[84,p6TopY(84)+10],[40,78],[34,104],[66,110]],[[112,p6TopY(112)+10],[112,84],[150,70],[178,96]],[[140,p6TopY(140)+10],[176,60],[200,74],[190,106]]];
    paths.forEach((p,i)=>{const P4=p.map((q)=>[q[0]-150,q[1]-180]);ctx.lineCap="round";ctx.beginPath();ctx.moveTo(P4[0][0],P4[0][1]);ctx.bezierCurveTo(P4[1][0],P4[1][1],P4[2][0],P4[2][1],P4[3][0],P4[3][1]);ctx.strokeStyle="#0a2a06";ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle="#6aff24";ctx.lineWidth=2.4;ctx.stroke();ctx.strokeStyle="rgba(230,255,190,.6)";ctx.lineWidth=0.8;ctx.stroke();
      for(let q=0;q<3;q++){const u=((T*0.012)+q/3+i*0.17)%1,pt=p6ZBezPt(P4[0],P4[1],P4[2],P4[3],u);glow(pt[0],pt[1],7,"170,255,80",0.5*al);}});}
  /* the head, the mouth interior and the jaw */
  ctx.save();ctx.translate(40,-94);const hd=P.hd+(B.st==="stun"?Math.sin(B.t/5)*0.015:0);ctx.rotate(hd);ctx.translate(-12,-87);
  const jw=Math.max(0,P.jaw+(P.jaw>0.5?Math.sin(T/2)*0.04:0)),cs=Math.cos(jw),sn=Math.sin(jw),hx=28,hy=106;
  const J=(x,y)=>[hx+(x-6)*cs-(y-12)*sn,hy+(x-6)*sn+(y-12)*cs];
  if(jw>0.06){const a=J(6,14),b=J(80,18);ctx.fillStyle="#1a0406";ctx.beginPath();ctx.moveTo(28,110);ctx.lineTo(106,116);ctx.lineTo(b[0],b[1]);ctx.lineTo(a[0],a[1]);ctx.closePath();ctx.fill();ctx.fillStyle="#6a1018";ctx.beginPath();ctx.moveTo(40,112);ctx.lineTo(100,116);ctx.lineTo(b[0]-6,b[1]-2);ctx.lineTo(a[0]+4,a[1]-1);ctx.closePath();ctx.fill();if(form>=2)glow(70,118,18*(jw+0.3),"140,255,50",0.5*al*P.glow);}
  ctx.save();ctx.translate(hx,hy);ctx.rotate(jw);ctx.drawImage(jaw,-6,-12);ctx.restore();
  ctx.drawImage(head,0,0);
  if(form>=2){glow(72,82,20,"140,255,50",(0.4+0.25*Math.sin(T/10))*al);glow(46,94,16,"110,255,40",0.4*al);}
  ctx.restore();
  /* the glow of the opened chest and skull */
  if(form>=2){glow(-48,-92,68,"110,255,40",(0.16+0.1*P.glow+0.04*Math.sin(T/12))*al);}
  if(form>=3)glow(6,-76,26,"150,255,70",(0.3+0.2*Math.sin(T/8))*al);
  /* near fore leg, in front of the torso */
  drawLeg(2,legN,26);
  if(B.flash>0){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5*(B.flash/6)*al;ctx.drawImage(torso,-150,-180);ctx.save();ctx.translate(40,-94);ctx.rotate(hd);ctx.translate(-12,-87);ctx.drawImage(head,0,0);ctx.restore();ctx.globalCompositeOperation="source-over";ctx.globalAlpha=al;}
  ctx.restore();
  drawLeg(0,legN,-106);/* near hind leg */
  ctx.restore();
  /* dazed stars */
  if(B.st==="stun"){for(let k=0;k<4;k++){const a=T/9+k*1.57;fill("#ffe070",B.x+f*46+Math.cos(a)*10,g-58+Math.sin(a)*3.2,1.6,1.6);}}}
/* ---------------- the arena's life, then the fight on top of it ---------------- */
function p6ZArenaLife(){const g=C2_FLOOR,T=P6Z.t,B=P6Z.B,ph=B?B.phase:1,x0=camX-30,x1=camX+222;
  /* vats: bubbles and a breathing glow */
  for(let b=Math.floor(x0/96)-1;b<=Math.floor(x1/96)+1;b++){const cx=b*96+48;if(cx<x0||cx>x1)continue;glow(cx,48,46,"120,255,50",0.08+0.04*Math.sin(T/30+b));
    for(let q=0;q<4;q++){const u=((T*0.35+q*22+b*9)%60)/60;ctx.fillStyle="rgba(210,255,170,"+0.65*(1-u)+")";ctx.fillRect(cx-8+Math.sin(T/17+q*2+b)*6+q*4,72-u*48,1,1);}}
  /* alarm lamps: they go wild as the fight gets worse */
  const spd=B&&B.st==="charge"?5:ph>=3?7:ph>=2?9:14;for(let b=Math.floor(x0/96)-1;b<=Math.floor(x1/96)+1;b++){const lx=b*96+15;if(lx<x0||lx>x1)continue;const al=Math.max(0,Math.sin(T/spd+b*1.3));glow(lx,17,22+al*10,"255,50,36",0.12+0.34*al*(ph>=2?1:0.6));
    if(al>0.5){ctx.save();ctx.globalAlpha=0.07*al;ctx.fillStyle="#ff4a3a";ctx.beginPath();ctx.moveTo(lx,17);ctx.lineTo(lx+40*Math.cos(T/spd/2+b),g);ctx.lineTo(lx+40*Math.cos(T/spd/2+b)+22,g);ctx.closePath();ctx.fill();ctx.restore();}}
  /* drips from the roof pipes and steam from the grating */
  for(let k=0;k<16;k++){const x=(k*97+40)%P6_ZW;if(x<x0||x>x1)continue;const u=((T+k*37)%120)/120;if(u<0.9){const y=14+u*u*(g-14);ctx.fillStyle=k%3?"rgba(150,255,70,.8)":"rgba(210,220,210,.5)";ctx.fillRect(x,y,0.7,1.8);}else{ctx.fillStyle="rgba(150,255,70,.6)";ctx.fillRect(x-1.5,g-0.6,3,0.8);}}
  for(let k=0;k<7;k++){const x=70+k*100;if(x<x0||x>x1)continue;const u=((T+k*53)%140)/140;if(u<0.55){ctx.globalAlpha=0.28*(1-u/0.55);ctx.fillStyle="#b8ffb0";ctx.beginPath();ctx.ellipse(x+Math.sin(T/20+k)*2,g-2-u*26,2+u*5,1.5+u*3,0,0,7);ctx.fill();ctx.globalAlpha=1;}}}
function p6ZBack(){const g=C2_FLOOR,T=P6Z.t,B=P6Z.B;
  p6ZArenaLife();
  /* the cosmetic puddles he drips onto the ground, and the ones that burn */
  for(const d of P6Z.dp){if(d.x<camX-30||d.x>camX+222)continue;ctx.globalAlpha=Math.min(1,(260-d.t)/50)*0.9;ctx.drawImage(p6SprPuddle(),0,0,64,10,d.x-9,g-1.6,18,3);ctx.globalAlpha=1;}
  for(const p of P6Z.pud){if(p.x<camX-30||p.x>camX+222)continue;ctx.globalAlpha=Math.min(1,(420-p.t)/60);ctx.drawImage(p6SprPuddle(),0,0,64,10,p.x-16,g-2,32,5);glow(p.x,g-2,16,"120,255,50",0.3);ctx.globalAlpha=1;}
  /* circles where the Evolved will rise */
  for(const c of P6Z.cr){const u=c.t/90;ctx.save();ctx.globalAlpha=Math.min(1,u*6)*(1-u);ctx.strokeStyle="#9aff40";ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(c.x,g-0.6,6+u*18,1.6+u*3,0,0,7);ctx.stroke();ctx.beginPath();ctx.ellipse(c.x,g-0.6,3+u*8,0.9+u*1.4,0,0,7);ctx.stroke();glow(c.x,g-3,16+u*14,"140,255,60",0.35*(1-u));ctx.restore();}
  /* the boss, then the platforms in front of him */
  p6ZPlatforms();
  if(B)p6ZDrawRhino(B);
  for(const s of P6Z.sp){ctx.globalAlpha=0.5*(1-s.t/12);fill("#e8e0d0",s.x,s.y,s.l,0.5);ctx.globalAlpha=1;}
  for(const m of P6Z.mark){if(m.drop){const a=0.3+0.5*(m.t/50);ctx.globalAlpha=Math.min(1,a);fill("#9aff40",m.x-4,g-0.5,8,1);fill("#9aff40",m.x-0.4,0,0.8,g);ctx.globalAlpha=1;if(m.t>30){ctx.fillStyle="rgba(150,255,70,.7)";ctx.fillRect(m.x-1.4,0,2.8,5+Math.random()*3);glow(m.x,4,12,"140,255,60",0.4);}}else{const a=0.35+0.3*Math.sin(P6Z.t/3);ctx.globalAlpha=a;const x0=Math.min(m.x0,m.x1),w=Math.abs(m.x1-m.x0);fill("#ff3a2a",x0,g-0.6,w,1.4);for(let k=0;k<w;k+=10)fill("#ff6a4a",x0+k,g-3,2,3);fill("#ff3a2a",m.x1-1,g-6,2,6);ctx.globalAlpha=1;}}
  for(const w of P6Z.wave){const vx=w.v>0?1:-1;ctx.fillStyle="#d8c8a0";ctx.fillRect(w.x-3,g-7,6,7);ctx.fillStyle="#9a8a70";ctx.fillRect(w.x-3,g-7,6,1.2);ctx.fillStyle="rgba(255,235,190,.35)";ctx.fillRect(w.x-vx*8-3,g-4,6,4);glow(w.x,g-3,12,"255,220,150",0.35);}
  for(const m of P6W.tg){if(m.kind!=="minion"||m.hp<=0)continue;p6Mut({x:m.x,look:m.look,f:m.f,lane:0,ph:m.ph,s:0.95,idle:0});if(m.flash>0)glow(m.x,g-14,10,"255,255,255",0.4);const bw=12;fill("rgba(0,0,0,.6)",m.x-bw/2,g-34,bw,1.6);fill("#6aff7a",m.x-bw/2,g-34,bw*m.hp/m.max,1.6);}
  for(const a of P6Z.acid){ctx.drawImage(p6SprAcid(),0,0,14,14,a.x-3.5,a.y-3.5,7,7);ctx.globalAlpha=0.4;ctx.drawImage(p6SprAcid(),0,0,14,14,a.x-a.vx*2-2.5,a.y-a.vy*2-2.5,5,5);ctx.globalAlpha=1;}
  for(const r2 of P6Z.rg){const u=r2.t/r2.life;ctx.save();ctx.globalAlpha=(1-u)*0.9;ctx.strokeStyle=r2.col;ctx.lineWidth=r2.w*(1-u*0.6);ctx.beginPath();ctx.ellipse(r2.x,r2.y,r2.r1*u,Math.max(1,r2.r1*u*0.3),0,0,7);ctx.stroke();ctx.restore();}
  const e=c10Env(player.x,player.y-14);De.boss=Object.assign(De.boss||{},{c:"40,70,50",l:"150,255,120",a:0.05+e.a*0.08,dk:0.5});}
/* platforms, their supports, the tarp and the cord, the venom cells: unchanged behaviour, in the new place */
function p6ZPlatforms(){const g=C2_FLOOR,T=P6Z.t;
  for(const p of P6Z.pl){if(p.x+p.w<camX||p.x-p.w>camX+192)continue;const ph=g-p.y;
    if(p.st!=="fall"){for(const px of [p.x-p.w/2+3,p.x+p.w/2-3]){const hpx=Math.round(ph*2);ctx.drawImage(p6SprPillar(),0,184-hpx,16,hpx,px-4,p.y,8,ph);}if(p.st==="crack"){const sh=(Math.random()-0.5)*1.2;ctx.save();ctx.translate(sh,0);ctx.drawImage(p6SprPlat(p.w),0,0,p.w*2,16,p.x-p.w/2,p.y-1,p.w,8);ctx.restore();if(P6Z.t%3===0)p6ZBurst(p.x+(Math.random()-0.5)*p.w,p.y+4,2,"#c8b8a0");}else ctx.drawImage(p6SprPlat(p.w),0,0,p.w*2,16,p.x-p.w/2,p.y-1,p.w,8);}
    else{fill("#2a2e34",p.x-p.w/2+2,g-2,p.w-4,2);}}
  for(const f of P6Z.fx){ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.t*0.02);ctx.drawImage(p6SprPlat(f.w),0,0,f.w*2,16,-f.w/2,0,f.w,8);ctx.restore();}
  const S=p6S();if(!S.tarp){ctx.fillStyle="#c8603a";ctx.fillRect(60,g-5,18,5);ctx.fillStyle="#e89060";ctx.fillRect(60,g-5,18,1.2);ctx.fillStyle="#a04828";ctx.fillRect(62,g-7,14,2);glow(70,g-4,10,"255,200,120",0.25+0.1*Math.sin(T/10));}
  if(!S.cord){ctx.strokeStyle="#e8dcb0";ctx.lineWidth=1.2;for(let q=0;q<3;q++){ctx.beginPath();ctx.ellipse(650,g-3,6-q,2.4-q*0.4,0,0,7);ctx.stroke();}glow(650,g-3,10,"255,240,180",0.25+0.1*Math.sin(T/10));}
  for(const c of P6Z.cells){ctx.drawImage(p6SprCell(),0,0,20,28,c.x-5,g-14+Math.sin(T/10+c.x)*1.2,10,14);glow(c.x,g-8,12,"120,255,70",0.3);}}
/* ---------------- the front layer: parachute, flash, numbers, banners ---------------- */
function p6ZFront(){const T=P6Z.t,B=P6Z.B;if(p6S().chute&&P6Z.fallHurt&&!player.on&&P6Z.chuteT>0){const f=Math.sin(T/6)*1.2;ctx.drawImage(p6SprChute(),0,0,60,40,player.x-15+f,player.y-52,30,20);ctx.strokeStyle="rgba(230,226,210,.9)";ctx.lineWidth=0.4;for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(player.x-14+k*14+f,player.y-36);ctx.lineTo(player.x,player.y-22);ctx.stroke();}}
  for(let q=0;q<12;q++){const x=camX+((q*47+T*0.3)%200),y=(q*17+T*0.2)%100;ctx.globalAlpha=0.22;fill(q%3?"#b8e8a0":"#e8c8b0",x,y,0.6,0.6);ctx.globalAlpha=1;}
  p6WeaponDraw();p6LaserDraw();p6HeldDraw();
  for(const d of P6Z.dn){const a=Math.min(1,(46-d.t)/16);ctx.globalAlpha=a;text(d.v>=1?(Math.round(d.v*10)/10).toString():d.v.toFixed(1),d.x-3,d.y,d.v>=2.5?"#ffe070":"#ffffff",(d.v>=2.5?"5px":"4px")+' "Press Start 2P",monospace');ctx.globalAlpha=1;}
  if(P6Z.flash>0){ctx.fillStyle="rgba(210,255,170,"+P6Z.flash*0.45+")";ctx.fillRect(camX,0,192,108);P6Z.flash=Math.max(0,P6Z.flash-0.03);}
  /* the title card and the phase banner */
  const banner=(a,b,k,col)=>{const al=Math.min(1,k*5,(1-k)*5);if(al<=0)return;ctx.save();ctx.globalAlpha=al;ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(camX,38,192,28);ctx.fillStyle=col;ctx.fillRect(camX,38,192,0.7);ctx.fillRect(camX,66,192,0.7);ctx.font='9px "Press Start 2P",monospace';ctx.textBaseline="alphabetic";const w=ctx.measureText(a).width;text(a,camX+96-w/2,53,col,'9px "Press Start 2P",monospace');ctx.font='3.4px "Press Start 2P",monospace';const w2=ctx.measureText(b).width;text(b,camX+96-w2/2,62,"#e8e0d0",'3.4px "Press Start 2P",monospace');ctx.restore();};
  if(P6Z.title>0)banner("ACIDHORN","THE EVOLUTION'S GUARDIAN",1-P6Z.title/180,"#9aff40");
  if(P6Z.cap)banner(P6Z.cap.a,P6Z.cap.b,P6Z.cap.t/110,P6Z.cap.a==="PHASE 2"?"#9aff40":"#ff6a4a");
  if(B&&B.st==="dead"&&B.t>60&&B.t<190){const k=(B.t-60)/130;banner("ACIDHORN FALLS","THE GUARDIAN IS DOWN",k,"#ffe070");}}
function p6ZTint(){const B=P6Z.B;ctx.save();ctx.setTransform(ctx.canvas.width/192,0,0,ctx.canvas.height/108,0,0);ctx.drawImage(c10LM(C10A.lights||[],0.46,"6,12,8"),0,0,192,108);
  for(const L of C10A.lights||[]){const x=L.x-camX;if(x<-L.r||x>192+L.r)continue;glow(x,L.y,L.r*(L.cone?0.3:0.55),L.c,0.1*L.i);}
  const vg=C3.cache.p6zv||(C3.cache.p6zv=(()=>{const q=ctx.createRadialGradient(96,54,34,96,54,118);q.addColorStop(0,"rgba(0,0,0,0)");q.addColorStop(1,"rgba(2,10,6,.6)");return q;})());ctx.fillStyle=vg;ctx.fillRect(0,0,192,108);
  if(hurtFlash>0){ctx.fillStyle="rgba(255,30,30,"+0.25*hurtFlash/14+")";ctx.fillRect(0,0,192,108);}
  if(B&&B.st!=="intro"){/* the boss bar: three chunks, 50 / 75 / 100, with a trailing ghost of recent damage */
    const x=40,y=96,w=112,tot=225,hh=3;fill("rgba(0,0,0,.55)",x-3,y-3,w+6,hh+13);fill("#c8c0a0",x-3,y-3,w+6,0.6);fill("#c8c0a0",x-3,y+hh+9.4,w+6,0.6);
    let ax=x;for(let i=0;i<3;i++){const sw=w*P6_BH[i]/tot,ph=i+1,col=ph===1?"#e8c070":ph===2?"#9aff40":"#ff4a3a";fill("#1a0a0a",ax,y,sw-1,hh);
      if(B.phase===ph){fill("#fff0d0",ax,y,(sw-1)*Math.min(1,B.ghost/B.max),hh);fill(col,ax,y,(sw-1)*(B.hp/B.max),hh);fill("rgba(255,255,255,.35)",ax,y,(sw-1)*(B.hp/B.max),1);}else if(B.phase<ph){fill(col,ax,y,sw-1,hh);fill("rgba(0,0,0,.35)",ax,y,sw-1,hh);}else{fill("#3a1a1a",ax,y,sw-1,hh);}
      fill("#000",ax+sw-1,y-1,1,hh+2);ax+=sw;}
    text("ACIDHORN",x,y+hh+6.4,"#ffd8b8",'3.6px "Press Start 2P",monospace');for(let i=0;i<3;i++)fill(i<B.phase?(i===0?"#e8c070":i===1?"#9aff40":"#ff4a3a"):"#3a2a2a",x+w-14+i*5,y+hh+3.4,3.4,3.4);}
  if(p6S().chute)text("PARACHUTE",157,92,"#8aff9a",'3px "Press Start 2P",monospace');
  ctx.restore();}
/* ---------------- the opening: the camera sweeps the hall, then he wakes ---------------- */
function p6CutBoss(c){const t=c.t,B=P6Z.B;P6Z.t++;if(B){B.t=t;B.face=-1;B.gait+=0.02;p6ZFxStep();}
  const lerp=(a,b,u)=>a+(b-a)*Math.max(0,Math.min(1,u)),ease=(u)=>u*u*(3-2*u);
  c.cx=c3Clamp(t<250?lerp(0,B.x-102,ease(t/250)):t<500?B.x-102+Math.sin(t/60)*3:lerp(B.x-102,player.x-96,ease((t-500)/100)),0,P6_ZW-192);
  if(t===2){$sx("rumble");tnCap("An arena as big as a cathedral. Giant ribs for arches, vats of acid with Evolved floating inside.");}
  if(t===180)tnCap("And in the middle, something enormous is breathing.");
  if(t===300){$sx("roar");shake=Math.max(shake,14);P6Z.title=180;P6Z.flash=0.5;tnCap("ACIDHORN. The Evolution's guardian. A rhino the size of a bus.");}
  if(t===470)tnCap("He rams whatever he sees, and he will bring the roof down. I need to move, and I need something to break a fall.");
  if(t>=600){tnCap("");c.cx=null;c3CutEnd();P6Z.B.st="idle";P6Z.B.wait=100;P6Z.B.pst="";updateGuide();toast("<b>ACIDHORN</b><br>Jump onto a platform when he charges. Shoot him (F / K). Find a <b>tarp</b> and <b>cord</b> for a parachute.",7000);}}
