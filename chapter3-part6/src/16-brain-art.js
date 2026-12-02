/* ======================= THE BRAIN AND THE BRAIN-WAVE MACHINE, PAINTED PROPERLY =======================
   A real brain seen from the side: a big folded cerebrum (gyri and sulci), the temporal lobe underneath, a ridged cerebellum at the back and the
   brain stem. In the Growth Chamber it floats in a glass vat with green veins running through it; in the EEG machine a piece of it sits in a jar
   with metal electrodes, colour-coded cables, a ground clip and a proper phosphor screen in a bolted bezel. */
const P6_PINK=[[26,6,18],[70,16,42],[128,40,76],[184,86,116],[228,140,162],[252,194,206]];
const P6_PINKG=[[10,22,24],[34,60,64],[70,104,100],[120,156,140],[176,206,184],[226,244,230]];
/* the brain itself, facing right, centred on cx,cy; s scales it (1 = 100 px wide) */
function p6BrainArt(t,W,H,cx,cy,s,o){o=o||{};const sd=o.seed||7,pal=o.pal||P6_PINK,P=(a)=>a.map((p)=>[cx+p[0]*s,cy+p[1]*s]);
  const cer=p6Spl(P([[-48,6],[-44,-14],[-30,-30],[-8,-38],[18,-36],[38,-26],[50,-8],[52,8],[46,18],[30,24],[10,22],[-12,26],[-34,22]]),8);
  const cb=p6Spl(P([[-38,14],[-22,10],[-6,18],[-6,32],[-22,38],[-40,30]]),6);
  const st=p6Spl(P([[-6,22],[8,22],[12,42],[8,60],[-2,60],[-4,42]]),6);
  const sul=(x,y)=>{const a=It(x/(4.4*s+0.001),y/(4.4*s+0.001),sd),b=It(x/(9*s+0.001),y/(9*s+0.001),sd+3);return Math.abs(a-0.5)<0.042?1:Math.abs(b-0.5)<0.03?0.7:0;};
  /* the stem and the cerebellum behind the cerebrum, then the cerebrum on top */
  p6Vol(t,W,H,[st],pal,{R:7*s,a:0.34,k:0.6,nz:0.08,seed:sd+1});
  p6Vol(t,W,H,[cb],pal,{R:9*s,a:0.3,k:0.6,nz:0.06,seed:sd+2,fn:(x,y,v)=>{const q=Math.sin(((x-cx)*0.55+(y-cy)*0.9)/(1.4*s));return v-0.28*(q>0.55?1:0);}});
  const M=p6Vol(t,W,H,[cer],pal,{R:26*s,a:0.38,k:0.7,nz:0.07,seed:sd+3,fn:(x,y,v,d,h)=>{const z=sul(x,y);return v-0.46*z+0.14*(It(x/(4.4*s+0.001),y/(4.4*s+0.001),sd)-0.5)+(y>cy+10*s&&x>cx-4*s?-0.06:0);}});
  /* the great fissures: the lateral fissure between the temporal lobe and the rest, and the central sulcus */
  let px=null,py;for(let k=0;k<=16;k++){const u=k/16,x=cx+(-8+u*52)*s,y=cy+(14-Math.sin(u*2.6)*5-u*3)*s;if(px!=null&&M.at(x,y)){t.line(px,py,x,y,pal[0],0.9);t.line(px,py-1,x,y-1,pal[1],0.5);}px=x;py=y;}
  px=null;for(let k=0;k<=14;k++){const u=k/14,x=cx+(8+Math.sin(u*3)*5-u*4)*s,y=cy+(-36+u*38)*s;if(px!=null&&M.at(x,y))t.line(px,py,x,y,pal[0],0.85);px=x;py=y;}
  if(o.veins){/* the Evolution's brain: glowing green veins crawl over it */for(let k=0;k<o.veins;k++){let x=cx+(r(k,sd+5)-0.5)*90*s,y=cy+(r(k,sd+6)-0.5)*56*s,a=r(k,sd+7)*6.28;for(let j=0;j<26;j++){a+=(r(j+k*3,sd+8)-0.5)*1.1;x+=Math.cos(a)*1.6*s;y+=Math.sin(a)*1.6*s;if(!M.at(x,y))break;t.px(x,y,[150,255,90],0.95);t.px(x,y+1,[10,70,10],0.5);}}
    for(let k=0;k<8;k++){const x=cx+(r(k,sd+11)-0.5)*80*s,y=cy+(r(k,sd+12)-0.5)*46*s;if(M.at(x,y)){t.disc(x,y,1.4*s+0.4,[190,255,150]);t.light&&t.light(x,y,10*s+4,"#7aff40",0.4);}}}
  return M;}
/* ----- the glass vat in the Growth Chamber (130 x 150): a living brain floating in nutrient fluid, wired to a pump ----- */
function p6SprBrain(){return p6Sprite("brainmass",130,150,(t)=>{
  /* the base and the top cap */
  p6Box(t,10,134,110,14,P6C.steel,{seed:900,bev:1,rust:0.28,rivets:9});p6Box(t,18,126,94,8,P6C.steelW,{seed:901,bev:1});
  /* the glass cylinder with the fluid */
  p6Box(t,20,16,90,112,[[6,16,20],[30,70,76],[96,150,150],[200,240,236]],{seed:902,round:"v",bev:1,nz:0.03});
  for(let y=20;y<126;y++)for(let x=24;x<106;x++){const u=(x-24)/82,v=0.5+0.28*Math.sin(u*3.1)*0.3+0.2*(1-(y-20)/106);t.px(x,y,c6Ramp([[14,40,44],[40,100,104],[86,160,160]],v+0.15*(It(x/6,y/9,901)-0.5),x,y),0.72);}
  p6BrainArt(t,130,150,66,70,0.9,{seed:11,veins:34});
  t.light&&t.light(66,70,66,"#ff7ab8",0.55);
  for(let q=0;q<16;q++){const x=30+r(q,5)*70,y=26+r(q,6)*96;t.disc(x,y,0.8+r(q,7)*1.6,[220,250,246],0.7);t.px(x-0.5,y-0.5,[255,255,255]);}
  /* reflections, the sheen of glass, the fluid line */
  t.rect(28,22,3,96,[255,255,255],0.28);t.rect(98,26,2,90,[8,24,26],0.4);t.rect(22,18,86,1,[210,246,242],0.6);
  p6Box(t,14,8,102,12,P6C.steelW,{seed:903,bev:1,rust:0.2,rivets:9});for(const x of [40,66,92]){p6Box(t,x-4,2,8,8,P6C.brass,{seed:x,bev:1});}
  /* cables and tubes from the cap to the brain and out to the pump on the side */
  for(const [x0,x1] of [[40,52],[66,66],[92,82]]){let x=x0,y=12;for(let j=0;j<46;j++){y+=1.2;x+=(x1-x)*0.04;t.px(x,y,[24,26,30]);t.px(x+1,y,[88,92,104],0.8);}}
  p6Box(t,108,60,20,8,P6C.steel,{seed:904,round:"h",bev:1});p6Box(t,120,64,10,70,P6C.steel,{seed:905,round:"v",bev:1});for(let y=70;y<130;y+=14)p6Box(t,119,y,12,4,P6C.steelW,{seed:y,bev:1});
  t.light&&t.light(66,70,80,"#ff90c0",0.2);});}
/* ----- the sample jar of the EEG machine (112 x 160): a piece of brain in saline, on a stand, with a lid and ports ----- */
function p6SprJar(){return p6Sprite("eegjar",112,160,(t)=>{
  p6Box(t,6,146,100,12,P6C.steel,{seed:920,bev:1,rust:0.2,rivets:9});p6Box(t,14,138,84,8,P6C.steelW,{seed:921,bev:1});
  p6Box(t,10,20,92,118,[[6,18,22],[34,72,78],[100,152,152],[210,244,240]],{seed:922,round:"v",bev:1,nz:0.03});
  for(let y=26;y<136;y++)for(let x=14;x<98;x++){const u=(x-14)/84;t.px(x,y,c6Ramp([[12,36,42],[34,92,98],[76,150,152]],0.5+0.25*(1-(y-26)/110)+0.1*Math.sin(u*3)+0.12*(It(x/6,y/9,922)-0.5),x,y),0.7);}
  p6BrainArt(t,112,160,56,94,0.84,{seed:23});
  t.light&&t.light(56,94,60,"#ff9ac0",0.35);
  for(let q=0;q<10;q++){const x=18+r(q,8)*76,y=30+r(q,9)*100;t.disc(x,y,0.7+r(q,10)*1.2,[220,250,246],0.7);}
  t.rect(18,26,3,102,[255,255,255],0.3);t.rect(90,30,2,96,[8,24,26],0.4);
  p6Box(t,6,10,100,14,P6C.steelW,{seed:923,bev:1,rust:0.2,rivets:9});for(const x of [24,56,88])p6Box(t,x-5,2,10,10,P6C.brass,{seed:x,bev:1});
  p6Box(t,36,150,40,6,[[200,196,180],[238,234,222]],{seed:924,bev:0,nz:0.02});t.rect(40,152,22,1,[60,60,70]);});}
/* ----- the machine screen and jar, drawn every frame ----- */
function p6EegBevel(g,x,y,w,h,base){g.fillStyle=base;g.fillRect(x,y,w,h);g.fillStyle="rgba(255,255,255,.18)";g.fillRect(x,y,w,1);g.fillRect(x,y,1,h);g.fillStyle="rgba(0,0,0,.4)";g.fillRect(x,y+h-1,w,1);g.fillRect(x+w-1,y,1,h);}
function p6EegPaint(){const cv=qs("#p6eCv");if(!cv||!P6E)return;const g=cv.getContext("2d"),E=P6E,T=E.t;g.imageSmoothingEnabled=!1;const F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
  const bg=g.createLinearGradient(0,0,0,216);bg.addColorStop(0,"#17242c");bg.addColorStop(1,"#080f13");g.fillStyle=bg;g.fillRect(0,0,384,216);F("rgba(255,255,255,.03)",0,0,384,1);for(let y=0;y<216;y+=18)F("rgba(255,255,255,.035)",0,y,384,1);for(let x=0;x<384;x+=24)F("rgba(255,255,255,.03)",x,0,1,216);
  /* the jar bay on the left: a steel frame with the jar in it */
  p6EegBevel(g,6,6,134,204,"#27323a");p6EegBevel(g,10,10,126,196,"#0b1418");F("rgba(120,230,200,.07)",12,12,122,192);
  g.drawImage(p6SprJar(),0,0,112,160,17,24,112,160);glow2(g,73,112,70,"255,150,190",0.12+0.03*Math.sin(T/20));
  /* cables to the machine, colour coded, and a metal electrode on every spot you chose */
  const cols=["#e0483c","#3c88e0","#e8c840","#58d85a","#c070e0"];
  E.elec.forEach((i,n)=>{const s2=P6_EEGSPOTS[i],x=s2[0],y=s2[1],px=140,py=36+n*14;
    g.lineCap="round";g.strokeStyle="#05080a";g.lineWidth=3.4;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+20,y-24,120,py+30,px,py);g.stroke();g.strokeStyle=cols[i%5];g.lineWidth=1.8;g.stroke();g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=0.6;g.stroke();
    g.fillStyle="rgba(190,240,255,.35)";g.beginPath();g.arc(x,y,6,0,7);g.fill();g.fillStyle="#2a3238";g.beginPath();g.arc(x,y,4.4,0,7);g.fill();g.fillStyle="#b8c4cc";g.beginPath();g.arc(x-0.4,y-0.4,3.4,0,7);g.fill();g.fillStyle="#eef6fa";g.beginPath();g.arc(x-1.2,y-1.2,1.2,0,7);g.fill();g.fillStyle="#7ae8ff";g.beginPath();g.arc(x,y,1.4,0,7);g.fill();});
  P6_EEGSPOTS.forEach((s2,i)=>{if(E.step===2&&!E.elec.includes(i)){const a=0.45+0.4*Math.sin(T/8);g.strokeStyle="rgba(255,226,112,"+a+")";g.lineWidth=1.4;g.beginPath();g.arc(s2[0],s2[1],8,0,7);g.stroke();g.fillStyle="rgba(255,226,112,"+a*0.4+")";g.beginPath();g.arc(s2[0],s2[1],2,0,7);g.fill();}});
  if(E.ground){g.strokeStyle="#05080a";g.lineWidth=3.4;g.beginPath();g.moveTo(66,166);g.bezierCurveTo(60,190,110,196,140,176);g.stroke();g.strokeStyle="#58c868";g.lineWidth=1.8;g.stroke();F("#c8d0d8",62,162,8,6);F("#6a727a",62,166,8,2);F("#e8c840",63,163,2,2);}
  if(E.step>=1)F("#e8e0c0",44,152,24,4);
  /* the machine: a bolted bezel, a glass screen with a grid, glowing phosphor and scan lines */
  p6EegBevel(g,142,6,238,204,"#2a343c");for(const [x,y] of [[148,12],[372,12],[148,202],[372,202]]){F("#10161a",x-2,y-2,5,5);F("#8a96a0",x-1,y-1,3,3);F("#cfd8de",x-1,y-1,1,1);}
  p6EegBevel(g,148,16,226,184,"#04090a");const sg=g.createLinearGradient(0,20,0,196);sg.addColorStop(0,"#0a2316");sg.addColorStop(1,"#041209");g.fillStyle=sg;g.fillRect(150,20,222,176);
  for(let y=24;y<196;y+=11)F(y%22===20?"rgba(90,255,150,.16)":"rgba(90,255,150,.07)",150,y,222,1);for(let x=150;x<372;x+=11)F(x%22===0?"rgba(90,255,150,.16)":"rgba(90,255,150,.07)",x,20,1,176);F("rgba(90,255,150,.22)",150,108,222,1);
  const ready=E.step>=2&&E.elec.length>=1,cy=108;
  if(E.step<=1){g.fillStyle="#3aff7a";g.font='7px "Press Start 2P",monospace';g.fillText(E.step===0?"NO SIGNAL":"CONNECT THE ELECTRODES",160,110);}
  else{const A0=E.step===2?0:E.gain*7,hum=E.step>=2&&!(E.filt&&E.step>=4);
    const sig=(t)=>{let v=0;const f=10;v+=Math.sin(t*6.283*f);v+=0.4*Math.sin(t*6.283*3.1+1);v+=0.2*Math.sin(t*6.283*0.7);return v;};
    const off=(E.step===5&&E.rec===1?E.recT:E.step>=5?E.recT:T)*0.9;let clip=0;const ys=[];
    for(let x=0;x<220;x++){const t=(x+off)/220*1.5;let v=sig(t)*A0*(E.step===2?0:1)*0.5;if(hum)v+=Math.sin((x+off)*2.2)*4+(r(x,3)-0.5)*5;if(E.step===2)v=(r(x+((T>>1)),9)-0.5)*3;const lim=60;if(Math.abs(v)>lim){clip=1;v=Math.sign(v)*lim;}ys.push(cy-v);}
    const col=(E.step===3&&E.gain>6)?"255,154,90":"90,255,154";g.lineJoin="round";for(const [w,a] of [[5,0.12],[3,0.22],[1.4,1]]){g.strokeStyle="rgba("+col+","+a+")";g.lineWidth=w;g.beginPath();ys.forEach((y,x)=>x?g.lineTo(151+x,y):g.moveTo(151,y));g.stroke();}
    if(E.step===3){F("rgba(90,255,150,.12)",150,cy-40,222,80);g.strokeStyle="rgba(90,255,150,.55)";g.lineWidth=1;g.strokeRect(150.5,cy-40.5,221,80);g.fillStyle="#8aff9a";g.font='5px "Press Start 2P",monospace';g.fillText(clip?"CLIPPED":E.gain<4?"TOO SMALL":E.gain>6?"TOO BIG":"JUST RIGHT",156,30);}
    if(E.step>=4){g.fillStyle=E.filt?"#8aff9a":"#ff9a5a";g.font='5px "Press Start 2P",monospace';g.fillText(E.filt?"50 Hz HUM: REMOVED":"50 Hz HUM: PRESENT",156,30);}
    if(E.step===5&&E.rec===2){F("#ffe070",150+8,cy+50,220/1.5,1);F("#ffe070",150+8,cy+46,1,8);F("#ffe070",150+8+220/1.5,cy+46,1,8);g.fillStyle="#ffe070";g.font='6px "Press Start 2P",monospace';g.fillText("1 SECOND",190,cy+66);}}
  if(E.step===6){g.fillStyle="#8aff9a";g.font='7px "Press Start 2P",monospace';const m=P6_MSG.slice(0,E.typed);const words=m.split(" ");let line="",y=150;for(const w2 of words){if((line+w2).length>31){g.fillText(line,156,y);y+=12;line="";}line+=w2+" ";}g.fillText(line,156,y);}
  /* glass: scan lines, a faint reflection and a vignette */
  g.fillStyle="rgba(0,0,0,.14)";for(let y=20;y<196;y+=2)g.fillRect(150,y,222,1);g.fillStyle="rgba(255,255,255,.05)";g.beginPath();g.moveTo(152,22);g.lineTo(230,22);g.lineTo(190,80);g.lineTo(152,110);g.fill();
  const vg=g.createRadialGradient(261,108,40,261,108,140);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.45)");g.fillStyle=vg;g.fillRect(150,20,222,176);
  /* the status lights */
  for(let i=0;i<4;i++){F(ready&&i<=E.step%4?(i===3?"#ffb040":"#3aff7a"):"#1a2a22",156+i*8,205,5,2);}
  g.fillStyle="#9ab0d8";g.font='6px "Press Start 2P",monospace';g.fillText("EEG  STEP "+Math.min(5,E.step)+"/5",14,206);}
function glow2(g,x,y,r2,c,a){const q=g.createRadialGradient(x,y,2,x,y,r2);q.addColorStop(0,"rgba("+c+","+a+")");q.addColorStop(1,"rgba("+c+",0)");g.fillStyle=q;g.fillRect(x-r2,y-r2,r2*2,r2*2);}
