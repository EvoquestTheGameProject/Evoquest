/* ======================= ACIDHORN, FROM THE PICTURE =======================
   The boss is the concept picture itself: a 157 x 157 pixel-art sprite (assets/acidhorn.png, one art pixel = one picture block), cut into
   parts that are animated by the pose the fight already computes (p6ZPoseStep): head with the white horn, the whip-tendril on his back,
   four legs, the body with the three glowing canisters, and the slime puddles on the ground. On top of the still picture:
     - breathing, a head that nods / snarls / rears, legs that step, stamp and splay, a tendril that sways;
     - the green parts pulse, the canisters bubble, acid runs along the tubes and drips off the horn, jaw, haunch and legs and splashes on the floor;
     - phase 1 is the dull bog-coloured rhino, phase 2 is the picture with its acid awake, phase 3 is the full glowing form. */
const P6PIC={img:null,ready:0,kit:{},W:157,AX:79,AY:149,S:0.6};
(()=>{const im=new Image();im.onload=()=>{P6PIC.ready=1;};im.src="@@DATAURI:png:acidhorn.png@@";P6PIC.img=im;})();
/* which part owns which pixel (first match wins); a leg also copies a band of body pixels above its seam so it can swing without a gap */
const P6PIC_HEAD=[[4,58],[46,58],[51,70],[51,100],[47,123],[4,123]];
const P6PIC_TEND=[[104,62],[157,62],[157,101],[132,101],[116,97],[104,86]];
const P6PIC_LEGS=[ /* name, gait slot, polygon (below the seam), seam y, pivot */
  {n:"hr",i:0,poly:[[112,124],[157,124],[157,152],[112,152]],seam:124,piv:[132,116]},
  {n:"hc",i:1,poly:[[86,125],[112,125],[112,152],[86,152]],seam:125,piv:[98,117]},
  {n:"fc",i:3,poly:[[51,121],[86,121],[86,152],[51,152]],seam:121,piv:[68,113]},
  {n:"fl",i:2,poly:[[8,123],[51,123],[51,152],[8,152]],seam:123,piv:[32,115]}];
function p6picIn(poly,x,y){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
const p6picGreen=(r,g,b)=>g>r+22&&g>b+22;
/* tint for each phase: 1 = bog rhino (the greens turn to mud, nothing glows), 2 = acid awake but dimmer, 3 = the picture exactly */
function p6picTint(r,g,b,form){if(!p6picGreen(r,g,b)){const k=1.28;return[Math.min(255,r*k+6)|0,Math.min(255,g*k+5)|0,Math.min(255,b*k+8)|0];}if(form>=3)return[r,g,b];
  if(form===2)return[r*0.9|0,g*0.82|0,b*0.8|0];
  const l=(g*0.75+r*0.25)|0;return[l*0.78|0,l*0.66|0,l*0.28|0];}
function p6picKit(form){if(P6PIC.kit[form])return P6PIC.kit[form];const W=P6PIC.W,src=document.createElement("canvas");src.width=src.height=W;const sg=src.getContext("2d");sg.drawImage(P6PIC.img,0,0);
  const id=sg.getImageData(0,0,W,W),d=id.data,mk=()=>{const c=document.createElement("canvas");c.width=c.height=W;return c;};
  const names=["body","head","tend","ground"].concat(P6PIC_LEGS.map((l)=>l.n));const part={},px={};
  for(const n of names){part[n]=mk();px[n]=part[n].getContext("2d").createImageData(W,W);}
  const gl=mk(),gd=gl.getContext("2d").createImageData(W,W),fl={};/* glow mask (bright greens) and the white hit flash, per part */
  const put=(n,i,r,g,b,a)=>{const o=px[n].data;o[i]=r;o[i+1]=g;o[i+2]=b;o[i+3]=a;};
  const glowPx={};for(const n of names)glowPx[n]=part[n].getContext("2d").createImageData(W,W);
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3]<10)continue;const t=p6picTint(d[i],d[i+1],d[i+2],form),r=t[0],g=t[1],b=t[2],green=p6picGreen(d[i],d[i+1],d[i+2]);
    const bright=green&&d[i+1]>150;
    let owner="body";
    if(y>=141&&green&&d[i+1]>110)owner="ground";
    else if(p6picIn(P6PIC_HEAD,x+.5,y+.5))owner="head";
    else if(p6picIn(P6PIC_TEND,x+.5,y+.5))owner="tend";
    else for(const l of P6PIC_LEGS)if(p6picIn(l.poly,x+.5,y+.5)){owner=l.n;break;}
    put(owner,i,r,g,b,255);if(bright){const o=glowPx[owner].data;o[i]=110;o[i+1]=255;o[i+2]=40;o[i+3]=255;}
    /* the band of body pixels above a seam is copied into the leg */
    if(owner==="body")for(const l of P6PIC_LEGS){if(y>=l.seam-9&&y<l.seam&&x>=l.poly[0][0]&&x<=l.poly[1][0]){put(l.n,i,r,g,b,255);if(bright){const o=glowPx[l.n].data;o[i]=110;o[i+1]=255;o[i+2]=40;o[i+3]=255;}}}}
  const K={form,part,glow:{},flash:{}};
  for(const n of names){part[n].getContext("2d").putImageData(px[n],0,0);
    const gc=mk();gc.getContext("2d").putImageData(glowPx[n],0,0);K.glow[n]=gc;
    const rc=mk(),rg=rc.getContext("2d");rg.drawImage(part[n],0,0);rg.globalCompositeOperation="source-in";rg.fillStyle="#9a86c4";rg.fillRect(0,0,W,W);(K.rim=K.rim||{})[n]=rc;
    const fc=mk(),fg=fc.getContext("2d");fg.drawImage(part[n],0,0);fg.globalCompositeOperation="source-in";fg.fillStyle="#fff";fg.fillRect(0,0,W,W);K.flash[n]=fc;}
  return P6PIC.kit[form]=K;}
/* the drips: [x, y on the picture, which part it hangs from, period] */
const P6PIC_DRIPS=[[21,115,"head",83],[26,113,"head",71],[33,110,"head",97],[43,108,"head",61],[63,111,"body",89],[75,118,"body",77],[113,131,"hr",101],[119,133,"hr",79],[110,92,"body",93],[150,88,"tend",67],[146,80,"tend",111],[88,112,"body",73]];
const P6PIC_CANS=[[79,41,12,17],[104,46,13,16],[117,104,11,12]];/* x,y,w,h of the canisters, for the bubbles */
function p6picWorld(B,x,y){const f=B.face;return[B.x+(-f)*(x-P6PIC.AX)*P6PIC.S,C2_FLOOR+(y-P6PIC.AY)*P6PIC.S];}
const P6PIC_OLD=p6ZDrawRhino;
p6ZDrawRhino=function(B){
  if(!P6PIC.ready)return P6PIC_OLD(B);
  const g=C2_FLOOR,f=B.face,P=B.pz||(B.pz=p6ZPose0()),form=B.phase>=3?3:B.phase>=2?2:1,T=P6Z.t,S=P6PIC.S,K=P6RS/S,A=p6picKit(form),W=P6PIC.W;
  const dying=B.st==="dead",al=dying?Math.max(0,1-Math.max(0,B.t-150)/50):1;if(al<=0)return;
  const RIM=[[-1,0],[1,0],[0,-1],[0,1]],cl=(v,m)=>Math.max(-m,Math.min(m,v));
  /* the shadow, and a green glow on the floor from phase 2 on */
  ctx.save();ctx.globalAlpha=0.4*al;ctx.fillStyle="#000";ctx.beginPath();ctx.ellipse(B.x,g,52,2.4,0,0,7);ctx.fill();ctx.restore();
  if(form>=2)glow(B.x,g-3,70,"110,255,40",(form>=3?0.12:0.07)*al);
  const gl=form>=3?0.2+0.12*Math.sin(T/9)+0.14*P.glow:form===2?0.1+0.07*Math.sin(T/11)+0.1*P.glow:0;
  ctx.save();ctx.globalAlpha=al;ctx.imageSmoothingEnabled=false;
  const sk=P.shk?(Math.random()-0.5)*P.shk*0.8:0;ctx.translate(B.x+sk,g);ctx.scale(-f*S,S);ctx.translate(-P6PIC.AX,-P6PIC.AY);
  const flash=B.flash>0?Math.min(1,B.flash/6):0;
  const draw=(n)=>{if(n!=="ground"){ctx.save();ctx.globalAlpha=al*0.32;for(const o of RIM)ctx.drawImage(A.rim[n],o[0],o[1]);ctx.restore();}ctx.drawImage(A.part[n],0,0);if(gl>0.02){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=al*Math.min(0.85,gl);ctx.drawImage(A.glow[n],0,0);ctx.restore();}
    if(flash>0){ctx.save();ctx.globalAlpha=al*0.55*flash;ctx.drawImage(A.flash[n],0,0);ctx.restore();}};
  const dropAt=(n)=>{for(const d of P6PIC_DRIPS){if(d[2]!==n)continue;const per=d[3]*(form>=3?1:form===2?1.5:99),u=((T+d[0]*7+d[1]*3)%per)/per;if(form===1&&u>0.0)continue;
      const len=u<0.7?u/0.7*9:9,hx=d[0],hy=d[1];ctx.fillStyle=form>=3?"#7fe41e":"#6aa81a";ctx.fillRect(hx,hy,1,len);ctx.fillStyle="#d8ff80";ctx.fillRect(hx,hy+len-0.5,1.4,1.4);}};
  const legDraw=(l)=>{const i=l.i,a=-cl(P.lg[i],0.6)*0.55,lift=P.lift[i]*K*0.9;ctx.save();ctx.translate(l.piv[0],l.piv[1]-lift);ctx.rotate(a);ctx.scale(1,P.lsy);ctx.translate(-l.piv[0],-l.piv[1]);draw(l.n);dropAt(l.n);ctx.restore();};
  /* the whole animal pitches about his hind hooves (rears, drops his head to charge) and breathes */
  ctx.save();ctx.translate(0,(P.bob-P.sink)*K);ctx.translate(132,146);ctx.rotate(-P.rot);ctx.scale(P.sx,P.sy*(1+0.012*P.chest));ctx.translate(-132,-146);
  /* far legs */
  legDraw(P6PIC_LEGS[1]);legDraw(P6PIC_LEGS[2]);
  /* the tendril on his back sways about its root */
  ctx.save();ctx.translate(108,88);ctx.rotate(-(P.tail*0.5+Math.sin(T/17)*0.045+Math.sin(T/7+1)*0.015));ctx.translate(-108,-88);draw("tend");dropAt("tend");ctx.restore();
  draw("body");dropAt("body");
  /* canisters: bubbles rising, acid running along the loops of tube */
  if(form>=2){const act=form>=3?1:0.5;ctx.save();ctx.globalCompositeOperation="lighter";
    for(let c=0;c<P6PIC_CANS.length;c++){const q=P6PIC_CANS[c];for(let k=0;k<4;k++){const u=((T*0.55+k*13+c*7)%34)/34;ctx.fillStyle="rgba(235,255,190,"+(0.85*(1-u)*act)+")";ctx.fillRect(q[0]+2+((k*5+c*3)%(q[2]-3))+Math.sin(T/8+k)*0.6,q[1]+q[3]-2-u*(q[3]-4),1,1);}}
    for(const lp of [[61,43,9,3.6,5.4],[122,66,11,2.4,5.2]]){for(let k=0;k<3;k++){const a=lp[3]+(((T*0.035)+k/3)%1)*lp[4];ctx.fillStyle="rgba(210,255,120,"+(0.8*act)+")";ctx.fillRect(lp[0]+Math.cos(a)*lp[2]-.5,lp[1]+Math.sin(a)*lp[2]-.5,2,2);}}
    ctx.restore();
    for(const q of P6PIC_CANS)glow(q[0]+q[2]/2,q[1]+q[3]/2,form>=3?18:11,"120,255,40",(0.2+0.12*Math.sin(T/10+q[0]))*al*act);
    glow(30,95,12,"150,255,60",(0.25+0.2*Math.sin(T/12))*al*act);glow(73,66,13,"150,255,60",(0.2+0.15*Math.sin(T/9))*al*act);}
  /* the head: nods with the pose, snarls on the jaw, trembles when he is dazed */
  const hd=cl(P.hd-0.1,0.7)*0.9+(B.st==="stun"?Math.sin(B.t/5)*0.03:0)-P.jaw*0.1+(P.jaw>0.5?Math.sin(T/2)*0.012:0);
  ctx.save();ctx.translate(46,92);ctx.rotate(-hd);ctx.translate(-46,-92);draw("head");dropAt("head");
  if(P.jaw>0.25&&form>=2){ctx.fillStyle="#9aff40";for(let k=0;k<4;k++){const u=((T*0.9+k*9)%24)/24;ctx.globalAlpha=al*(1-u);ctx.fillRect(22+k*6,101+u*14*(0.6+P.jaw),1,2);}}
  ctx.restore();
  legDraw(P6PIC_LEGS[3]);legDraw(P6PIC_LEGS[0]);
  ctx.restore();
  /* the slime on the ground shimmers and creeps */
  ctx.save();draw("ground");ctx.globalCompositeOperation="lighter";ctx.globalAlpha=al*(form>=2?0.12+0.08*Math.sin(T/13):0);ctx.drawImage(A.glow.ground,0,0);ctx.restore();
  ctx.restore();
  /* acid that falls off him: it drops to the floor and splashes there */
  if(form>=2&&B.st!=="dead"&&T%6===0){const d=P6PIC_DRIPS[(T/6|0)%P6PIC_DRIPS.length],u=((T+d[0]*7+d[1]*3)%(d[3]*(form>=3?1:1.5)))/(d[3]*(form>=3?1:1.5));if(u>0.69&&u<0.76){const w=p6picWorld(B,d[0],d[1]+9);parts.push({x:w[0],y:w[1],vx:(Math.random()-0.5)*0.2,vy:0.3,g:0.12,life:Math.max(8,((g-w[1])/2.2)|0),c:"#9aff40",s:1.2});}}
  if(B.st==="stun"){for(let k=0;k<4;k++){const a=T/9+k*1.57,w=p6picWorld(B,24,70);fill("#ffe070",w[0]+Math.cos(a)*10,w[1]-6+Math.sin(a)*3.2,1.6,1.6);}}
};
