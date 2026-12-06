/* ======================= CINEMATIC PASS FOR EVERY CUTSCENE (chapters 1 to 3) =======================
   Two kinds of cutscene exist: the drawn ones on the #cs canvas (the opening, the Chapter 1 ending, the old movie, the voyage home) and the
   in-engine ones (C3.cut / c2cut / cine / TC) that play over the game rooms on #gc. The v52 c11 layer already adds bloom, grain and a
   vignette. On top of that, while any cutscene plays:
     - a colour grade that reads the frame (average and accent colour) so every scene gets shadows and highlights that suit it;
     - light shafts from the upper left (the house light direction), stronger in bright scenes;
     - dust and spores drifting at three depths, lit in the scene's accent colour;
     - an anamorphic flare: bright things smear into thin horizontal streaks;
     - an iris that opens on each new cut, and a slow breathing exposure;
     - letterbox bars, captions, dialogue and title cards restyled to read like film subtitles.
   Everything is post-processing on the finished frame: no scene, room or story code is changed. window.__evoNoFx turns it all off. */
const C19={sm:null,avg:[40,44,56],acc:[150,200,255],lum:0.25,n:0,mo:[],st:null,cut0:0,was:0,dcut:"",dcut0:0};
for(let i=0;i<54;i++)C19.mo.push({x:Math.random(),y:Math.random(),z:i%3,ph:Math.random()*7,sp:0.4+Math.random()*0.8});
/* the newer drawn scenes get their own grade (the c11 table only knows the first eleven) */
Object.assign(C11_GRADE,{
  m9_room:{tint:["#101a3a","#9ad0ff"],leak:"120,190,255",lx:0.8,ly:0.2,bloom:1.1},
  m9_film:{tint:["#1a2a3a","#ffd890"],leak:"255,210,140",lx:0.2,ly:0.1,bloom:1.2},
  m9_tunnel:{tint:["#0a1a4a","#7af0ff"],leak:"110,240,255",lx:0.5,ly:0.5,bloom:1.35},
  m9_me:{tint:["#1a1a3a","#ffc890"],leak:"255,190,130",lx:0.15,ly:0.2,bloom:1.0},
  m10_city:{tint:["#0a1430","#ffb070"],leak:"255,170,100",lx:0.85,ly:0.15,bloom:1.15},
  m10_road:{tint:["#1a1a2a","#ffd8a0"],leak:"255,200,140",lx:0.2,ly:0.1,bloom:1.05},
  m10_sea:{tint:["#0a2a3a","#bfefff"],leak:"170,230,255",lx:0.5,ly:0.0,bloom:1.15}});
for(const k in C11_GRADE)C11_GRADE[k].bloom*=0.5;/* calmer bloom: the cutscenes were too bright */
/* read the frame: a 6x6 shrink gives the average colour, the most saturated cell gives the accent */
function c19Read(cv){if(!C19.sm){C19.sm=document.createElement("canvas");C19.sm.width=C19.sm.height=6;}const s=C19.sm.getContext("2d",{willReadFrequently:!0});
  s.imageSmoothingEnabled=!0;s.clearRect(0,0,6,6);s.drawImage(cv,0,0,6,6);const d=s.getImageData(0,0,6,6).data;let r=0,g=0,b=0,best=-1,acc=null;
  for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]),sat=(mx-mn)*(mx/255);if(sat>best){best=sat;acc=[d[i],d[i+1],d[i+2]];}}
  const n=d.length/4,A=[r/n,g/n,b/n],k=0.25;for(let j=0;j<3;j++)C19.avg[j]+=(A[j]-C19.avg[j])*k;
  if(acc){const mx=Math.max(acc[0],acc[1],acc[2],1),L=[acc[0]/mx*255,acc[1]/mx*255,acc[2]/mx*255];for(let j=0;j<3;j++)C19.acc[j]+=(L[j]-C19.acc[j])*k;}
  C19.lum+=((A[0]*0.3+A[1]*0.59+A[2]*0.11)/255-C19.lum)*k;}
const c19Rgb=(c,a)=>"rgba("+(c[0]|0)+","+(c[1]|0)+","+(c[2]|0)+","+a+")";
/* ---------------- the depth pass: real light and texture on flat pixel art ----------------
   Brightness is read as height. Light from the upper left then gives every shape a lit bevel on its upper-left edge and a cool shadow on
   its lower-right edge, so walls, panels, faces and props stop looking like flat cut-outs. Large flat areas get a fine, stable surface grain
   (one value per art pixel, warm on the light side) so plaster, metal and cloth read as materials. Runs on the 384x216 frame. */
function c19Relief(g,cv,k,tex,ox,oy){const W=cv.width,H=cv.height;if(W>420)return;const t0=performance.now();
  const im=g.getImageData(0,0,W,H),d=im.data,N=W*H;if(!C19.L||C19.L.length!==N)C19.L=new Float32Array(N);const L=C19.L;
  for(let i=0,p=0;p<N;p++,i+=4)L[p]=d[i]*0.3+d[i+1]*0.59+d[i+2]*0.11;
  const s=2,S=s*W+s,S2=s*W-s,o=ox|0,oq=oy|0;
  /* the light direction: toward the scene's own light where there is one, else the house light from the upper left */
  const hasL=C19.lx!=null&&C19.lw>0.05,lxs=hasL?C19.lx*W/96:-W,lys=hasL?C19.ly*H/54:-H,mix=hasL?Math.min(0.85,C19.lw*1.4):0;
  for(let y=s;y<H-s;y++){let p=y*W+s,i=p*4;const hy=(((y+oq)>>1)*19349663)|0;
    for(let x=s;x<W-s;x++,p++,i+=4){const c=L[p],gx=L[p+s]-L[p-s],gy=L[p+W*s]-L[p-W*s];
      let vx=-0.7071,vy=-0.7071;if(mix){let ax=lxs-x,ay=lys-y;const n=Math.abs(ax)+Math.abs(ay)+1;ax/=n;ay/=n;vx=vx+(ax*1.3-vx)*mix;vy=vy+(ay*1.3-vy)*mix;}
      let sh=-(gx*vx+gy*vy)*k*1.05+((L[p+S]-L[p-S])-(L[p+S2]-L[p-S2]))*0.06*k;  /* lit where the slope faces the light */
      const ao=Math.max(0,L[p-S]-c-30)*0.12;sh-=ao;                       /* contact shadow under a bright edge */
      if(tex){const gr=Math.abs(gx)+Math.abs(gy);if(gr<14){let h=((((x+o)>>1)*73856093)^hy)>>>0;h=(h%23)-11;sh+=h*tex*(1-gr/14)*(0.55+c/200);}}
      if(sh>50)sh=50;else if(sh<-50)sh=-50;
      if(sh>0){d[i]+=sh*1.12;d[i+1]+=sh;d[i+2]+=sh*0.8;}else{d[i]+=sh*1.1;d[i+1]+=sh*0.95;d[i+2]+=sh*0.7;}}}
  g.putImageData(im,0,0);const dt=performance.now()-t0;C19.rt=C19.rt?C19.rt*0.9+dt*0.1:dt;}
/* volumetric light: find where the light in the frame actually comes from (the bright-pass centroid) and blur the bright-pass outward from it,
   so a TV, a lamp, the sun or a glowing tank throws real rays through the scene */
function c19Rays(g,cv,amt){const S=C11.S;if(!S||amt<=0)return;const W=cv.width,H=cv.height;
  if(C19.n%6===1){const d=S.getContext("2d").getImageData(0,0,96,54).data;let sx=0,sy=0,sw=0;
    for(let y=0,i=0;y<54;y++)for(let x=0;x<96;x++,i+=4){const v=d[i]+d[i+1]+d[i+2];if(v>90){const w=v*v;sx+=x*w;sy+=y*w;sw+=w;}}
    if(sw>0){const lx=sx/sw,ly=sy/sw;C19.lx=C19.lx==null?lx:C19.lx+(lx-C19.lx)*0.3;C19.ly=C19.ly==null?ly:C19.ly+(ly-C19.ly)*0.3;}C19.lw+=((Math.min(1,sw/4e7))-(C19.lw||0))*0.3;}
  if(!C19.lw||C19.lx==null)return;if(!C19.ry){C19.ry=document.createElement("canvas");C19.ry.width=96;C19.ry.height=54;}
  const r=C19.ry.getContext("2d"),cx=C19.lx,cy=C19.ly;r.globalCompositeOperation="source-over";r.clearRect(0,0,96,54);r.globalCompositeOperation="lighter";r.imageSmoothingEnabled=!0;
  for(let k=0;k<12;k++){const sc=1+k*0.075;r.globalAlpha=0.3*(1-k/12);r.drawImage(S,cx-cx*sc,cy-cy*sc,96*sc,54*sc);}
  g.globalCompositeOperation="lighter";g.globalAlpha=amt*Math.min(1,0.35+C19.lw);g.imageSmoothingEnabled=!0;g.drawImage(C19.ry,0,0,W,H);g.globalAlpha=1;}
/* the finishing pass, on a 2d context g of canvas cv; t in ms; open = 0..1 of the iris */
function c19Finish(g,cv,t,open,o){o=o||{};const W=cv.width,H=cv.height,u=W/192;if(++C19.n%10===1)c19Read(cv);const A=C19.acc,L=C19.lum;
  g.save();g.setTransform(1,0,0,1,0,0);
  try{c19Relief(g,cv,o.relief==null?0.42:o.relief,o.tex==null?0.55:o.tex,o.ox,o.oy);}catch(e){}
  /* contrast and colour: the frame soft-lit by itself deepens the shadows and makes the colours sing */
  if(!C19.cp||C19.cp.width!==W){C19.cp=document.createElement("canvas");C19.cp.width=W;C19.cp.height=H;}const cg=C19.cp.getContext("2d");cg.globalCompositeOperation="copy";cg.drawImage(cv,0,0);
  g.globalCompositeOperation="soft-light";g.globalAlpha=0.55;g.imageSmoothingEnabled=!1;g.drawImage(C19.cp,0,0);
  /* grade: teal-blue into the shadows, the accent warmed into the highlights; the strength follows how flat the frame is */
  g.globalCompositeOperation="soft-light";g.globalAlpha=0.34;let q=g.createLinearGradient(0,0,W*0.3,H);q.addColorStop(0,"#1a3550");q.addColorStop(0.55,c19Rgb(A,1));q.addColorStop(1,"#3a2418");g.fillStyle=q;g.fillRect(0,0,W,H);
  /* light shafts from the upper left */
  g.globalCompositeOperation="screen";const ra=0.03+0.05*Math.min(1,L*1.6);
  for(let k=0;k<5;k++){const x0=W*(-0.12+k*0.17)+Math.sin(t/2600+k*1.7)*W*0.025,w0=W*(0.035+0.025*((k*7)%3)),sl=W*0.32,a=ra*(0.55+0.45*Math.sin(t/1900+k*2.3));
    const s=g.createLinearGradient(x0,0,x0+sl,H);s.addColorStop(0,"rgba(255,246,220,"+a+")");s.addColorStop(0.7,c19Rgb([(A[0]+255)/2,(A[1]+255)/2,(A[2]+255)/2],a*0.35));s.addColorStop(1,"rgba(0,0,0,0)");
    g.fillStyle=s;g.beginPath();g.moveTo(x0,0);g.lineTo(x0+w0,0);g.lineTo(x0+w0*2.4+sl,H);g.lineTo(x0+sl,H);g.closePath();g.fill();}
  /* depth: haze in the accent colour high up, the foreground sinking into shadow */
  g.globalCompositeOperation="screen";let hz=g.createLinearGradient(0,0,0,H*0.6);hz.addColorStop(0,c19Rgb(A,0.04));hz.addColorStop(1,c19Rgb(A,0));g.fillStyle=hz;g.fillRect(0,0,W,H*0.6);
  g.globalCompositeOperation="multiply";hz=g.createLinearGradient(0,H*0.72,0,H);hz.addColorStop(0,"rgba(255,255,255,1)");hz.addColorStop(1,"rgba(120,120,150,1)");g.fillStyle=hz;g.fillRect(0,H*0.72,W,H*0.28);
  /* the light spills: surfaces near the scene's light pick up its colour */
  if(C19.lx!=null&&C19.lw>0.05){const px=C19.lx*W/96,py=C19.ly*H/54,R=W*0.55,lp=g.createRadialGradient(px,py,0,px,py,R);lp.addColorStop(0,c19Rgb(A,0.3*Math.min(1,C19.lw*1.5)));lp.addColorStop(1,c19Rgb(A,0));
    g.globalCompositeOperation="soft-light";g.fillStyle=lp;g.fillRect(0,0,W,H);g.globalCompositeOperation="screen";g.globalAlpha=0.12;g.fillRect(0,0,W,H);g.globalAlpha=1;}
  /* volumetric rays from the scene's own lights */
  c19Rays(g,cv,0.28);
  /* the anamorphic flare: squeeze the bright-pass sideways, stretch it back, tint it cool */
  if(C11.S){if(!C19.st){C19.st=document.createElement("canvas");C19.st.width=12;C19.st.height=54;}const st=C19.st,sg=st.getContext("2d");sg.globalCompositeOperation="source-over";sg.imageSmoothingEnabled=!0;sg.clearRect(0,0,12,54);sg.drawImage(C11.S,0,0,12,54);
    sg.globalCompositeOperation="multiply";sg.fillStyle="#8ab8ff";sg.fillRect(0,0,12,54);
    g.globalCompositeOperation="lighter";g.globalAlpha=0.22;g.imageSmoothingEnabled=!0;g.drawImage(st,0,0,12,54,-W*0.1,0,W*1.2,H);g.globalAlpha=1;}
  /* motes at three depths: far ones small and slow, near ones big, soft and quick */
  g.globalCompositeOperation="screen";g.imageSmoothingEnabled=!1;
  g.globalCompositeOperation="lighter";
  for(const m of C19.mo){const z=m.z,sp=(0.6+z*0.7)*m.sp,x=((m.x+t*0.0000065*sp+Math.sin(t/3100+m.ph)*0.01)%1+1)%1,y=((m.y-t*0.0000045*sp+Math.sin(t/1700+m.ph)*0.006)%1+1)%1,tw=0.5+0.5*Math.sin(t/(380+z*90)+m.ph);
    const X=Math.round(x*W/u)*u,Y=Math.round(y*H/u)*u,a=(z===2?0.22:z===1?0.18:0.14)*tw*(0.5+L*1.2),col=c19Rgb([(A[0]+765)/4,(A[1]+700)/4,(A[2]+620)/4],a);g.fillStyle=col;
    if(z===2){g.fillRect(X,Y-u*0.5,u,u*2);g.fillRect(X-u*0.5,Y,u*2,u);}else g.fillRect(X,Y,u*(z?1:0.5),u*(z?1:0.5));}
  /* a deep oval vignette */
  if(!C19.vg||C19.vgW!==W){C19.vgW=W;const v=g.createRadialGradient(W/2,H*0.47,H*0.3,W/2,H*0.47,W*0.6);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(0.65,"rgba(0,0,0,.18)");v.addColorStop(1,"rgba(0,0,0,.62)");C19.vg=v;}
  g.globalCompositeOperation="source-over";g.globalAlpha=1;g.fillStyle=C19.vg;g.fillRect(0,0,W,H);
  /* dimmer, moodier: pull the whole frame down like a cinema, keeping the colour */
  g.globalCompositeOperation="multiply";g.globalAlpha=1;g.fillStyle="rgb(188,190,204)";g.fillRect(0,0,W,H);
  /* breathing exposure and the iris */
  g.globalCompositeOperation="source-over";const br=0.16+0.02*Math.sin(t/2100);g.fillStyle="rgba(0,0,0,"+br+")";g.fillRect(0,0,W,H);
  if(open<1){const R=Math.hypot(W,H)*0.55*Math.max(0.001,open),ir=g.createRadialGradient(W/2,H*0.46,R*0.82,W/2,H*0.46,R);ir.addColorStop(0,"rgba(0,0,0,0)");ir.addColorStop(1,"rgba(0,0,0,1)");
    g.fillStyle=ir;g.fillRect(0,0,W,H);}
  g.restore();}
const c19Ease=(k)=>k<0?0:k>1?1:1-Math.pow(1-k,3);
/* in-engine cutscenes */
{const _r=render;render=function(){_r();try{if(window.__evoNoFx||window.__evoNoC19||!GM.on)return;const cut=c11InCut(),now=performance.now();
    if(cut&&!C19.was)C19.cut0=now;C19.was=cut;const cv=qs("#gc"),g=cv.getContext("2d"),ox=Math.round(2*(camX||0)),oy=Math.round(2*(camY||0));
    if(!cut){/* gameplay: the same light and material pass, lighter, and only while it stays cheap */if(!window.__evoNoRelief&&!(C19.rt>7)){g.save();g.setTransform(1,0,0,1,0,0);try{c19Relief(g,cv,0.3,0.32,ox,oy);}catch(e){}g.restore();}return;}
    c19Finish(g,cv,now,c19Ease((now-C19.cut0)/700),{relief:0.42,tex:0.5,ox,oy});}catch(e){}};}
/* drawn cutscenes */
{const _se=window.se;window.se=function(){_se.apply(this,arguments);try{if(window.__evoNoFx||window.__evoNoC19)return;const O=(0,eval)("ot");if(!O||O.hidden)return;
    const sc=(0,eval)("scene"),g=(0,eval)("ht"),now=performance.now();if(sc!==C19.dcut){C19.dcut=sc;C19.dcut0=now;}
    c19Scene(g,g.canvas,sc,now);c19Finish(g,g.canvas,now,c19Ease((now-C19.dcut0)/650));}catch(e){}};}
/* living light for particular drawn scenes */
function c19Scene(g,cv,sc,t){const W=cv.width,H=cv.height;g.save();g.setTransform(1,0,0,1,0,0);
  if(sc==="m9_room"){/* the TV is the only light in the room: it flickers with the film and washes the walls blue-white */
    const f=0.55+0.25*Math.sin(t/90)+0.2*Math.sin(t/37+1.3)+(Math.sin(t/613)>0.92?0.5:0),x=W*0.8,y=H*0.5,q=g.createRadialGradient(x,y,4,x,y,W*0.75);
    q.addColorStop(0,"rgba(170,210,255,"+(0.2*f)+")");q.addColorStop(0.5,"rgba(90,130,220,"+(0.08*f)+")");q.addColorStop(1,"rgba(40,60,140,0)");g.globalCompositeOperation="screen";g.fillStyle=q;g.fillRect(0,0,W,H);}
  else if(sc==="m9_film"||sc==="m10_sea"||sc==="m10_road"){/* lightning, now and then */
    const k=(t/4700)%1,fl=k<0.02?1-k/0.02:k>0.05&&k<0.065?0.6:0;if(fl>0){g.globalCompositeOperation="screen";g.fillStyle="rgba(200,215,255,"+(0.35*fl)+")";g.fillRect(0,0,W,H);}}
  else if(sc==="m9_tunnel"){/* the time tunnel pulses */const f=0.5+0.5*Math.sin(t/140),q=g.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.6);q.addColorStop(0,"rgba(160,240,255,"+(0.18*f)+")");q.addColorStop(1,"rgba(60,90,255,0)");g.globalCompositeOperation="screen";g.fillStyle=q;g.fillRect(0,0,W,H);}
  g.restore();}
/* captions follow the film: a soft rise-in on every new line (tnCap is a const, so the change is noticed from the render loop) */
function c19CapWatch(){const el=document.getElementById("tnCap");if(!el)return;const t=el.hidden?"":el.textContent;if(t!==C19.cap){C19.cap=t;if(t){el.classList.remove("c19in");void el.offsetWidth;el.classList.add("c19in");}}}
{const _r=render;render=function(){_r();try{c19CapWatch();}catch(e){}};}
/* the look of bars, captions, dialogue and title cards */
(()=>{const st=document.createElement("style");st.id="c19css";st.textContent=
  "#tnBarT,#tnBarB{background:linear-gradient(#000,#020306)!important}#tnBarT.on{box-shadow:0 1px 0 rgba(160,200,255,.10),0 8px 26px rgba(0,0,0,.55)}#tnBarB.on{box-shadow:0 -1px 0 rgba(160,200,255,.10),0 -8px 26px rgba(0,0,0,.55)}"+
  "#tnCap{background:linear-gradient(180deg,rgba(6,10,24,.90),rgba(2,4,12,.84))!important;border:0!important;border-top:1px solid rgba(150,195,255,.38)!important;border-bottom:1px solid rgba(150,195,255,.16)!important;"+
  "box-shadow:0 0 0 2px rgba(0,0,0,.55),0 8px 28px rgba(0,0,0,.55),inset 0 0 22px rgba(70,120,210,.14);text-shadow:0 1px 0 #000,0 0 10px rgba(140,190,255,.35);padding:10px 16px!important;letter-spacing:.02em}"+
  "#tnCap.c19in{animation:c19cap .5s cubic-bezier(.2,.8,.2,1) both}@keyframes c19cap{0%{opacity:0;transform:translate(-50%,7px);filter:blur(2px)}100%{opacity:1;transform:translate(-50%,0);filter:none}}"+
  "#dlg{background:linear-gradient(180deg,rgba(6,12,30,.94),rgba(3,6,16,.92))!important;border:0!important;border-top:1px solid rgba(143,234,255,.55)!important;border-bottom:1px solid rgba(143,234,255,.2)!important;"+
  "box-shadow:0 0 0 2px rgba(0,0,0,.6),0 10px 34px rgba(0,0,0,.6),inset 0 0 30px rgba(60,140,220,.12)!important;animation:c19dlg .45s ease both}@keyframes c19dlg{0%{opacity:0;transform:translate(-50%,8px)}100%{opacity:1;transform:translate(-50%,0)}}"+
  "#card{background:radial-gradient(ellipse at 50% 50%,#0b1424 0%,#000 70%)!important;letter-spacing:.12em;text-shadow:0 0 18px rgba(143,234,255,.45),3px 3px 0 var(--dk)!important;transition:opacity .6s ease!important}"+
  "#card.on{animation:c19card 2.4s ease both}@keyframes c19card{0%{transform:scale(1.06);filter:blur(3px)}35%{filter:none}100%{transform:scale(1)}}"+
  "@media (prefers-reduced-motion:reduce){#tnCap.c19in,#dlg,#card.on{animation:none!important}}";document.head.appendChild(st);})();
GM.c3.c19=()=>({acc:C19.acc.map((v)=>v|0),lum:+C19.lum.toFixed(2),n:C19.n,grades:Object.keys(C11_GRADE).length});

/* the warning screen: advice for the best experience */
(()=>{const w=document.getElementById("bootWarn");if(!w||w.querySelector(".c20"))return;const b=document.getElementById("bootOk"),add=(t)=>{const p=document.createElement("p");p.className="c20";p.textContent=t;w.insertBefore(p,b);};
  add("For the best experience, dim the lights in your room.");add("Wear headphones or headsets for the full sound.");})();
