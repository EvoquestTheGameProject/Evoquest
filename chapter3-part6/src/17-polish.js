/* ======================= PART 6 POLISH: MAP TEXTURE, ROOM LIFE, WEAPON AND BOSS VFX, AUDIO ROUTING =======================
   Everything here is laid over what the other files already build:
     - the painted wall/floor tiles of the Dome, the Containment Chamber, the Growth Chamber and Acidhorn's arena get a second pass: ambient
       occlusion, slime and rust runs, acid puddles and reflections, hazard stripes, cracks, veins (painted once into the cached tile);
     - every room gets its own living layer (drifting spores, embers, sparks, flickering tubes, a pulsing heartbeat), drawn in front;
     - the three upgraded blasters get a muzzle flash and a tinted light, and a hit on Acidhorn sprays acid;
     - the sound engine gets rooms of its own for the arena (one bed per phase) and the Growth Chamber (patch/audio.js has the voices). */
const P6V={t:0,mz:[],rip:[],spl:[],hb:0};
const p6h=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x);};
/* ---------------- 1. painted textures, applied once to each cached tile ---------------- */
function p6PolArena(cv,i){const g=cv.getContext("2d"),O=i*336,W=384,H=216;g.save();
  const a=(r,gg,b,al)=>"rgba("+r+","+gg+","+b+","+al+")";
  /* the roof casts a soft shadow, the floor junction is dark */
  let q=g.createLinearGradient(0,0,0,46);q.addColorStop(0,a(0,0,0,0.5));q.addColorStop(1,a(0,0,0,0));g.fillStyle=q;g.fillRect(0,0,W,46);
  q=g.createLinearGradient(0,168,0,186);q.addColorStop(0,a(0,0,0,0));q.addColorStop(1,a(0,0,0,0.34));g.fillStyle=q;g.fillRect(0,168,W,18);
  /* cracks running through the rock between the vats */
  for(let c=Math.floor(O/150)-1;c<=Math.floor((O+W)/150)+1;c++){if(p6h(c,11)<0.35)continue;let x=c*150+30+p6h(c,12)*80-O,y=46+p6h(c,13)*40;g.beginPath();g.moveTo(x,y);for(let s=0;s<9;s++){x+=(p6h(c,20+s)-0.5)*9;y+=6+p6h(c,40+s)*9;g.lineTo(x,y);}g.strokeStyle=a(0,4,2,0.7);g.lineWidth=1.3;g.stroke();g.strokeStyle=a(120,255,70,0.11);g.lineWidth=3;g.stroke();}
  /* slime hanging from the roof pipes: it runs down in streaks with a fat drop at the end */
  for(let c=Math.floor(O/22)-1;c<=Math.floor((O+W)/22)+1;c++){if(p6h(c,3)<0.55)continue;const x=Math.round(c*22+p6h(c,4)*18-O),len=12+p6h(c,5)*54;
    for(let y=0;y<len;y++){const u=y/len;g.fillStyle=a(110,235,60,0.55*(1-u*0.7));g.fillRect(x,18+y,u<0.8?1:2,1);}
    g.fillStyle=a(200,255,130,0.85);g.fillRect(x-1,18+len,3,3);g.fillStyle=a(60,150,30,0.8);g.fillRect(x-1,18+len+3,3,1);}
  /* hazard stripes at the foot of every vat, and the acid glow that reflects in the floor beneath it */
  for(let b=Math.floor((O-90)/192);b<=Math.floor((O+W+90)/192);b++){const cx=b*192+96-O;if(cx<-60||cx>W+60)continue;
    for(let r=0;r<4;r++)for(let s=0;s<64;s++){const on=(((s+r*2)>>3)&1)===0;g.fillStyle=on?a(214,176,24,0.9):a(14,12,10,0.9);g.fillRect(cx-32+s,161+r,1,1);}
    const rf=g.createLinearGradient(0,186,0,216);rf.addColorStop(0,a(120,255,60,0.26));rf.addColorStop(1,a(120,255,60,0));g.fillStyle=rf;g.fillRect(cx-26,186,52,30);
    for(let k=0;k<7;k++){g.fillStyle=a(210,255,150,0.1+0.1*p6h(b,k));g.fillRect(cx-24+k*7+p6h(b,k+9)*3,187+k%3*3,2,10+p6h(b,k+30)*8);}}
  /* puddles of acid in the grating with a bright rim */
  for(let c=Math.floor(O/84)-1;c<=Math.floor((O+W)/84)+1;c++){if(p6h(c,8)<0.4)continue;const x=c*84+p6h(c,9)*60-O,y=192+p6h(c,10)*16,rx=10+p6h(c,14)*16,ry=2.2+p6h(c,15)*2.2;
    g.fillStyle=a(40,120,20,0.55);g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.fillStyle=a(120,230,60,0.45);g.beginPath();g.ellipse(x-1,y-0.6,rx*0.78,ry*0.55,0,0,7);g.fill();
    g.fillStyle=a(230,255,170,0.7);g.fillRect(x-rx*0.5,y-ry*0.55,rx*0.45,1);}
  g.restore();}
function p6PolDome(cv,i){const g=cv.getContext("2d"),O=i*336,W=384;g.save();const a=(r,gg,b,al)=>"rgba("+r+","+gg+","+b+","+al+")";
  let q=g.createLinearGradient(0,0,0,40);q.addColorStop(0,a(0,0,0,0.36));q.addColorStop(1,a(0,0,0,0));g.fillStyle=q;g.fillRect(0,0,W,40);
  q=g.createLinearGradient(0,150,0,216);q.addColorStop(0,a(0,0,0,0));q.addColorStop(1,a(0,0,0,0.4));g.fillStyle=q;g.fillRect(0,150,W,66);
  /* light catching the cracked glass: thin bright lines along the fracture directions */
  for(let c=Math.floor(O/26)-1;c<=Math.floor((O+W)/26)+1;c++){if(p6h(c,31)<0.5)continue;const x=c*26+p6h(c,32)*20-O,y=14+p6h(c,33)*110,l=10+p6h(c,34)*34,d=p6h(c,35)<0.5?-1:1;g.strokeStyle=a(220,235,255,0.07+0.08*p6h(c,36));g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+l*d*0.6,y+l);g.stroke();}
  /* rust running down from bolts and weld seams */
  for(let c=Math.floor(O/17)-1;c<=Math.floor((O+W)/17)+1;c++){if(p6h(c,41)<0.62)continue;const x=Math.round(c*17+p6h(c,42)*14-O),y=20+p6h(c,43)*100,l=8+p6h(c,44)*34;for(let k=0;k<l;k++){g.fillStyle=a(150,70,24,0.3*(1-k/l));g.fillRect(x,y+k,1,1);}}
  /* wet sheen on the floor and the shadow of the girders */
  for(let c=Math.floor(O/70)-1;c<=Math.floor((O+W)/70)+1;c++){if(p6h(c,51)<0.45)continue;const x=c*70+p6h(c,52)*40-O,y=190+p6h(c,53)*18;g.fillStyle=a(150,170,200,0.1);g.beginPath();g.ellipse(x,y,14+p6h(c,54)*14,2.4,0,0,7);g.fill();g.fillStyle=a(230,240,255,0.18);g.fillRect(x-6,y-1,10,1);}
  g.restore();}
function p6PolLab(cv,i){const g=cv.getContext("2d"),O=i*336,W=384;g.save();const a=(r,gg,b,al)=>"rgba("+r+","+gg+","+b+","+al+")";
  let q=g.createLinearGradient(0,0,0,30);q.addColorStop(0,a(0,10,14,0.34));q.addColorStop(1,a(0,10,14,0));g.fillStyle=q;g.fillRect(0,0,W,30);
  /* condensation and cleaning streaks on the wall plates */
  for(let c=Math.floor(O/13)-1;c<=Math.floor((O+W)/13)+1;c++){if(p6h(c,61)<0.6)continue;const x=Math.round(c*13+p6h(c,62)*10-O),y=30+p6h(c,63)*80,l=10+p6h(c,64)*40;g.fillStyle=a(i<=1?90:200,i<=1?120:240,i<=1?130:255,i<=1?0.12:0.07);g.fillRect(x,y,1,l);g.fillStyle=a(255,255,255,0.1);g.fillRect(x,y+l,1,1);}
  /* the floor shows the lamps overhead as soft vertical reflections */
  for(let c=Math.floor(O/128)-1;c<=Math.floor((O+W)/128)+1;c++){const x=c*128+22-O,rf=g.createLinearGradient(0,170,0,216);rf.addColorStop(0,a(220,250,255,0.2));rf.addColorStop(1,a(220,250,255,0));g.fillStyle=rf;g.fillRect(x-8,170,16,46);}
  g.restore();}
function p6PolBrain(cv,i){const g=cv.getContext("2d"),O=i*336,W=384;g.save();const a=(r,gg,b,al)=>"rgba("+r+","+gg+","+b+","+al+")";
  let q=g.createLinearGradient(0,0,0,50);q.addColorStop(0,a(10,0,6,0.5));q.addColorStop(1,a(10,0,6,0));g.fillStyle=q;g.fillRect(0,0,W,50);
  /* wet veins creeping up the walls from the floor, with a glossy highlight */
  for(let c=Math.floor(O/60)-1;c<=Math.floor((O+W)/60)+1;c++){if(p6h(c,71)<0.3)continue;let x=c*60+p6h(c,72)*50-O,y=186;g.beginPath();g.moveTo(x,y);const n=10+(p6h(c,73)*14|0);for(let s=0;s<n;s++){x+=(p6h(c,80+s)-0.5)*9;y-=5+p6h(c,100+s)*7;g.lineTo(x,y);}
    g.strokeStyle=a(60,6,26,0.7);g.lineWidth=3;g.stroke();g.strokeStyle=a(190,60,100,0.5);g.lineWidth=1.4;g.stroke();g.strokeStyle=a(255,170,200,0.28);g.lineWidth=0.6;g.translate(-0.7,-0.7);g.stroke();g.translate(0.7,0.7);}
  g.restore();}
{const _t=c5Tile;c5Tile=function(id,i,seed){const cv=_t(id,i,seed);
  if(cv&&cv.getContext&&!cv.__pol&&(id==="boss"||id==="dome"||id==="slab"||id==="brain")){cv.__pol=1;try{(id==="boss"?p6PolArena:id==="dome"?p6PolDome:id==="slab"?p6PolLab:p6PolBrain)(cv,i);}catch(e){}}
  return cv;};}
/* ---------------- 2. the living layer of every room ---------------- */
function p6VMotes(n,col,ox,rise,sz,al,drift){const T=P6V.t;for(let q=0;q<n;q++){const sp=0.4+((q*7)%5)*0.2,x=camX+(((q*53+T*drift*sp)%210)+210)%210-9,y=108-((T*rise*sp+q*29)%116)+6,tw=0.5+0.5*Math.sin(T/(11+q%7)+q);ctx.globalAlpha=al*tw;fill(col,x+Math.sin(T/(30+q)+q)*2,y,sz*(0.7+0.6*(q%3)/2),sz*(0.7+0.6*(q%3)/2));}ctx.globalAlpha=1;}
function p6VFront(){const T=++P6V.t,g=C2_FLOOR;
  if(room==="boss"){const B=P6Z&&P6Z.B,ph=B?B.phase:1;
    /* spores lifting off the acid, a low fog creeping along the grating */
    p6VMotes(22+ph*6,"#b8ff80",0,0.16,1,0.5,0.05);
    ctx.save();for(let k=0;k<5;k++){const x=camX+((k*61+T*0.18*(k%2?1:-1)+1000)%250)-30;ctx.globalAlpha=0.07+0.02*Math.sin(T/40+k);ctx.fillStyle=ph>=3?"#9aff60":"#7fd890";ctx.beginPath();ctx.ellipse(x,g-1.5+Math.sin(T/55+k)*0.6,38,3.4,0,0,7);ctx.fill();}ctx.restore();
    /* every drop that lands makes a ripple on the floor, and a little plink */
    for(let k=0;k<4;k++){const per=170+k*23,ph0=(T+k*57)%per;if(ph0===1){const x=camX+((k*71+((T/per)|0)*43)%190)+2;P6V.rip.push({x,t:0});if(x>camX&&x<camX+192&&k%2===0)$sx("p6splash");}}
    for(const r of P6V.rip){r.t++;const u=r.t/26;ctx.globalAlpha=0.5*(1-u);ctx.strokeStyle="#c8ffa0";ctx.lineWidth=0.5;ctx.beginPath();ctx.ellipse(r.x,g-0.4,1+u*7,0.3+u*1.4,0,0,7);ctx.stroke();ctx.globalAlpha=1;}
    P6V.rip=P6V.rip.filter((r)=>r.t<26);
    /* phase 3: embers of acid ride the air around the beast */
    if(ph>=3&&B&&B.st!=="dead"&&T%3===0)parts.push({x:B.x+(Math.random()-0.5)*70,y:g-4-Math.random()*40,vx:(Math.random()-0.5)*0.3,vy:-0.4-Math.random()*0.4,g:-0.004,life:44,c:Math.random()<0.5?"#9aff40":"#e8ffb0",s:1});
  }else if(room==="dome"){
    /* dust in the cold light, and sparks from the severed cables */
    p6VMotes(20,"#d8e0f0",0,0.07,1,0.35,0.06);
    for(let k=0;k<3;k++){const per=130+k*41,u=(T+k*47)%per;if(u<10){const x=34+k*190+((T/per|0)*37)%60;glow(x,22+k*8,9,"255,220,140",0.35*(1-u/10));if(u===0){for(let s=0;s<6;s++)parts.push({x,y:22+k*8,vx:(Math.random()-0.5)*1.4,vy:-0.4-Math.random()*0.8,g:0.07,life:20,c:"#ffe8a0",s:1});if(Math.abs(x-player.x)<110)$sx("zap");}}}
  }else if(room==="slab"){
    /* the fluorescent tubes buzz and now and then one stutters */
    const st=((T/90|0)*7)%3,u=T%90;if(u<9&&(u%3)!==2){ctx.fillStyle="rgba(10,22,30,"+(0.1+0.1*(u%2))+")";ctx.fillRect(camX,0,192,108);}
    p6VMotes(14,"#cfffee",0,0.05,1,0.3,0.05);
    if(st===0&&u===0&&Math.random()<0.5)$sx("click");
  }else if(room==="brain"){
    /* a slow heartbeat in the light: two pulses, a pause */
    const b=T%62,pulse=Math.max(0,Math.exp(-b/5)*0.9+(b>=12?Math.exp(-(b-12)/5)*0.6:0));
    const gr=ctx.createRadialGradient(camX+96,54,20,camX+96,54,112);gr.addColorStop(0,"rgba(255,60,120,0)");gr.addColorStop(1,"rgba(255,40,100,"+(0.05+0.2*pulse)+")");ctx.fillStyle=gr;ctx.fillRect(camX,0,192,108);
    p6VMotes(26,"#ff9ac0",0,0.12,1,0.5,0.04);
  }else if(room==="fol"){
    /* embers blown through the burning streets */
    p6VMotes(22,"#ffb060",0,0.1,1,0.55,0.35);p6VMotes(10,"#ff7a3a",0,0.18,1,0.5,0.45);
  }
  /* muzzle flashes */
  for(const m of P6V.mz){m.t++;const u=m.t/7;glow(m.x,m.y,5+m.r*(1-u*0.4),m.c,0.62*(1-u));}
  P6V.mz=P6V.mz.filter((m)=>m.t<7);
  for(const s of P6V.spl){s.t++;}P6V.spl=P6V.spl.filter((s)=>s.t<6);}
{const _f=c7Front;c7Front=function(){const r=_f.apply(this,arguments);if(p6Is()&&room!=="dark"&&!C3.cut){try{p6VFront();}catch(e){}}return r;};}
/* ---------------- 3. the blasters get a flash of light, and a hit on Acidhorn sprays acid ---------------- */
{const _w=p6WFire;p6WFire=function(){const a0=ammo,r=_w.apply(this,arguments);if(ammo<a0){const S=p6S(),f=player.face,mx=player.x+13*f*Po,my=player.y-20.3,up=S.up||"gusher";
  P6V.mz.push({x:mx+f*3,y:my,t:0,r:up==="hyper"?9:up==="sweeper"?8:7,c:up==="hyper"?"170,235,255":up==="sweeper"?"140,255,100":"255,150,80"});
  for(let q=0;q<4;q++)parts.push({x:mx,y:my+1,vx:-f*(0.3+Math.random()*0.5),vy:-0.2-Math.random()*0.6,g:0.05,life:12,c:"#d0d0d0",s:1});}return r;};}
{const _h=p6BossHit;p6BossHit=function(t,dmg,opts){const b=t.hp,r=_h.apply(this,arguments);if(t.hp<b-0.04&&!(opts&&opts.dot)){const f=t.face||1;for(let q=0;q<7;q++)parts.push({x:t.x+f*(30+Math.random()*10),y:C2_FLOOR-(14+Math.random()*34),vx:f*(0.4+Math.random()*1.4),vy:-0.5-Math.random()*1.1,g:0.08,life:20,c:q%3?"#8aff3a":"#e8ffb0",s:1});}return r;};}
/* ---------------- 4. sound: the arena and the Growth Chamber get their own beds ---------------- */
{const _a=window.__evoRoom;window.__evoRoom=function(){const v=_a?_a():undefined;if(v==="p6_street"||v==="p6_dome"){if(room==="boss")return"p6_boss";if(room==="brain")return"p6_brain";}return v;};}
{const _b=window.__evoBoss;window.__evoBoss=function(){if(room==="boss"&&P6Z&&P6Z.B&&p6Is()&&P6Z.B.st!=="dead")return"ph"+(P6Z.B.phase||1);return _b?_b.apply(this,arguments):undefined;};}
/* ---------------- 5. light: shafts through the roof, wet-floor reflections and a soft bloom on everything bright ---------------- */
function p6VShafts(){const T=P6V.t,g=C2_FLOOR;ctx.save();ctx.globalCompositeOperation="lighter";
  const shaft=(x,top,w,lean,col,a)=>{const gr=ctx.createLinearGradient(0,top,0,g);gr.addColorStop(0,"rgba("+col+","+a+")");gr.addColorStop(1,"rgba("+col+",0)");ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(x-w*0.3,top);ctx.lineTo(x+w*0.3,top);ctx.lineTo(x+w+lean,g);ctx.lineTo(x-w+lean,g);ctx.closePath();ctx.fill();};
  if(room==="dome"){for(let k=-1;k<5;k++){const x=Math.floor(camX/90)*90+k*90+40;shaft(x,0,10+4*Math.sin(T/70+k),26,"200,215,255",0.06+0.03*Math.sin(T/53+k*1.7));}}
  else if(room==="boss"){const ph=P6Z&&P6Z.B?P6Z.B.phase:1;for(let b=Math.floor(camX/96)-1;b<=Math.floor((camX+192)/96)+1;b++){const cx=b*96+48;shaft(cx,14,13,0,"120,255,70",(0.035+0.02*Math.sin(T/30+b))*(ph>=3?1.6:ph>=2?1.25:1));}}
  else if(room==="slab"){for(let k=-1;k<4;k++){const x=Math.floor(camX/64)*64+k*64+11;shaft(x,13,8,0,"220,250,255",0.05+0.015*Math.sin(T/41+k));}}
  else if(room==="fol"){for(let k=-1;k<4;k++){const x=Math.floor(camX/120)*120+k*120+60;shaft(x,0,16,-30,"255,140,70",0.035+0.02*Math.sin(T/47+k));}}
  ctx.restore();}
{const _f=c7Front;c7Front=function(){const r=_f.apply(this,arguments);if(p6Is()&&room!=="dark"&&!C3.cut){try{p6VShafts();}catch(e){}}return r;};}
const P6_POST={boss:{r:0.34,b:0.32,w:1},slab:{r:0.3,b:0.18,w:0},dome:{r:0.2,b:0.2,w:0.5},brain:{r:0.16,b:0.3,w:0.7},fol:{r:0.08,b:0.3,w:0}};
function p6Post(){const P=P6_POST[room];if(!P)return;const cv=ctx.canvas,s=cv.width/192,fy=C2_FLOOR,h=108-fy,T=P6V.t;if(!(s>0))return;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);const sm=ctx.imageSmoothingEnabled;
  /* the floor mirrors what stands on it: eight bands, fading with depth and rippling when the floor is wet */
  const n=8;for(let b=0;b<n;b++){const d0=b*h/n,dh=h/n,src=(fy-d0-dh)*s,dst=(fy+d0)*s,ox=P.w?Math.sin(T/9+b*1.3)*0.5*P.w*s:0;
    ctx.globalAlpha=P.r*(1-b/n);ctx.save();ctx.translate(ox,dst+dh*s);ctx.scale(1,-1);ctx.drawImage(cv,0,src,cv.width,dh*s,0,0,cv.width,dh*s);ctx.restore();}
  /* bloom: a small copy multiplied by itself keeps only the bright parts, then it is spread back over the frame */
  const bc=P6V.bc||(P6V.bc=document.createElement("canvas"));if(bc.width!==64){bc.width=64;bc.height=36;}const bg=bc.getContext("2d");
  bg.imageSmoothingEnabled=true;bg.globalCompositeOperation="copy";bg.globalAlpha=1;bg.drawImage(cv,0,0,64,36);bg.globalCompositeOperation="multiply";bg.drawImage(bc,0,0);bg.drawImage(bc,0,0);
  ctx.globalAlpha=P.b;ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=true;ctx.drawImage(bc,0,0,cv.width,cv.height);
  ctx.imageSmoothingEnabled=sm;ctx.restore();}
{const _t=c7Tint;c7Tint=function(){if(p6Is()&&!C3.cut){try{p6Post();}catch(e){}}return _t.apply(this,arguments);};}
