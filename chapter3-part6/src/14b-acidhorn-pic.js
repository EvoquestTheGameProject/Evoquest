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
  /* drip points, found on the picture itself: the lowest pixel of every glowing streak. Where nothing is below it the drop falls off him;
     where skin is below it the acid runs down the hide instead. Spread out so they do not bunch. [x, y, falls, period, phase, run length] */
  K.drips={};for(const n of names){if(n==="ground")continue;const G=glowPx[n].data,Q=px[n].data,L=[];
    for(let y=2;y<W-3;y++)for(let x=1;x<W-1;x++){const i=(y*W+x)*4;if(!G[i+3])continue;const b=i+W*4;if(G[b+3])continue;
      let run=0;for(let k=1;k<12&&Q[i+W*4*k+3];k++)run=k;L.push([x,y,Q[b+3]?0:1,run]);}
    L.sort((a,b)=>((a[0]*37+a[1]*61)%101)-((b[0]*37+b[1]*61)%101));const out=[],cap=n==="body"?18:n==="head"?9:6;
    for(const q of L){if(out.length>=cap)break;if(!q[2]&&q[3]<4)continue;if(out.every((o)=>Math.abs(o[0]-q[0])+Math.abs(o[1]-q[1])>8))out.push(q);}
    K.drips[n]=out.map((q)=>[q[0],q[1],q[2],70+((q[0]*13+q[1]*7)%80),(q[0]*29+q[1]*13)%151,q[3]]);}
  return P6PIC.kit[form]=K;}
/* the flowing sheen: a scratch canvas where bright bands slide down through the glow mask, so the acid looks liquid, not painted on */
const P6PIC_FLOW={c:null,g:null,band:null};
function p6picFlow(A,n,T,a){if(a<=0.01)return;const W=P6PIC.W;let F=P6PIC_FLOW;if(!F.c){F.c=document.createElement("canvas");F.c.width=F.c.height=W;F.g=F.c.getContext("2d");
    const q=F.g.createLinearGradient(0,0,0,10);q.addColorStop(0,"rgba(240,255,190,0)");q.addColorStop(0.6,"rgba(240,255,190,1)");q.addColorStop(1,"rgba(240,255,190,0)");F.band=q;}
  const g=F.g;g.globalCompositeOperation="source-over";g.clearRect(0,0,W,W);g.drawImage(A.glow[n],0,0);g.globalCompositeOperation="source-in";g.fillStyle=F.band;
  const seed=n.length*29;for(let k=0;k<4;k++){const y=((T*0.42+k*(W/4)+seed)%(W+20))-10;g.save();g.translate(0,y);g.fillRect(0,0,W,10);g.restore();}
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a;ctx.drawImage(F.c,0,0);ctx.restore();}
/* drops that came off him and puddles they leave, in world space */
const P6PIC_FX={dr:[],pd:[],T:-1};
function p6picFxStep(T){const F=P6PIC_FX;if(F.T===T)return;F.T=T;const g=C2_FLOOR;
  F.dr=F.dr.filter((d)=>{d.vy+=0.11;d.x+=d.vx;d.y+=d.vy;if(d.y<g-0.5)return!0;
    for(let k=0;k<3;k++)parts.push({x:d.x,y:g-1,vx:(Math.random()-0.5)*0.9,vy:-0.4-Math.random()*0.7,g:0.09,life:12+Math.random()*6|0,c:d.c,s:0.9});
    const near=F.pd.find((p)=>Math.abs(p.x-d.x)<4);if(near){near.r=Math.min(7,near.r+0.7);near.life=Math.max(near.life,260);}else F.pd.push({x:d.x,r:1.4,life:300,c:d.c,hot:d.hot,s:Math.random()*9});
    if(F.pd.length>22)F.pd.shift();return!1;});
  F.pd=F.pd.filter((p)=>--p.life>0);}
function p6picPuddles(T){const g=C2_FLOOR;for(const p of P6PIC_FX.pd){const a=Math.min(1,p.life/80);
    ctx.save();ctx.globalAlpha=0.75*a;ctx.fillStyle=p.hot?"#3f8a12":"#4a5a1c";ctx.beginPath();ctx.ellipse(p.x,g-0.3,p.r,0.8+p.r*0.12,0,0,7);ctx.fill();
    ctx.globalAlpha=0.8*a;ctx.fillStyle=p.hot?"#b8ff5a":"#8a9a40";ctx.fillRect(p.x-p.r*0.5,g-0.9,p.r*0.5,0.5);ctx.restore();
    if(p.hot){glow(p.x,g-1,p.r*2.4,"120,255,40",0.13*a);if(((T+p.s*7)|0)%23===0)parts.push({x:p.x+(Math.random()-0.5)*p.r*1.6,y:g-1,vx:0,vy:-0.25,g:-0.005,life:22,c:"rgba(200,255,150,.6)",s:0.8});}}}

const P6PIC_CANS=[[79,41,12,17],[104,46,13,16],[117,104,11,12]];/* x,y,w,h of the canisters, for the bubbles */
function p6picWorld(B,x,y){const f=B.face;return[B.x+(-f)*(x-P6PIC.AX)*P6PIC.S,C2_FLOOR+(y-P6PIC.AY)*P6PIC.S];}
const P6PIC_OLD=p6ZDrawRhino;
p6ZDrawRhino=function(B){
  if(!P6PIC.ready)return P6PIC_OLD(B);
  const g=C2_FLOOR,f=B.face,P=B.pz||(B.pz=p6ZPose0()),form=B.phase>=3?3:B.phase>=2?2:1,T=P6Z.t,S=P6PIC.S,K=P6RS/S,A=p6picKit(form),W=P6PIC.W;
  const dying=B.st==="dead",al=dying?Math.max(0,1-Math.max(0,B.t-150)/50):1;p6picFxStep(T);p6picPuddles(T);if(al<=0)return;
  const M0=ctx.getTransform().inverse(),hot=form>=2,live=!dying||B.t<120;
  const RIM=[[-1,0],[1,0],[0,-1],[0,1]],cl=(v,m)=>Math.max(-m,Math.min(m,v));
  /* the shadow, and a green glow on the floor from phase 2 on */
  ctx.save();ctx.globalAlpha=0.4*al;ctx.fillStyle="#000";ctx.beginPath();ctx.ellipse(B.x,g,52,2.4,0,0,7);ctx.fill();ctx.restore();
  if(form>=2)glow(B.x,g-3,70,"110,255,40",(form>=3?0.12:0.07)*al);
  const gl=form>=3?0.2+0.12*Math.sin(T/9)+0.14*P.glow:form===2?0.1+0.07*Math.sin(T/11)+0.1*P.glow:0;
  ctx.save();ctx.globalAlpha=al;ctx.imageSmoothingEnabled=false;
  const sk=P.shk?(Math.random()-0.5)*P.shk*0.8:0;ctx.translate(B.x+sk,g);ctx.scale(-f*S,S);ctx.translate(-P6PIC.AX,-P6PIC.AY);
  const flash=B.flash>0?Math.min(1,B.flash/6):0;
  const draw=(n)=>{if(n!=="ground"){ctx.save();ctx.globalAlpha=al*0.32;for(const o of RIM)ctx.drawImage(A.rim[n],o[0],o[1]);ctx.restore();}ctx.drawImage(A.part[n],0,0);if(gl>0.02){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=al*Math.min(0.85,gl);ctx.drawImage(A.glow[n],0,0);ctx.restore();}
    if(n!=="ground")p6picFlow(A,n,T,al*(form>=3?0.55:form===2?0.4:0.16));
    if(flash>0){ctx.save();ctx.globalAlpha=al*0.55*flash;ctx.drawImage(A.flash[n],0,0);ctx.restore();}};
  /* each drip: a bead swells at the bottom of a streak, stretches on a thin neck, and either lets go (and becomes a real falling drop)
     or slides down the hide leaving a wet trail. Phase 1 oozes slow brown-green bog slime; phases 2 and 3 run with glowing acid. */
  const DC=form>=3?["#7fe41e","#d8ff80","#4aa010"]:form===2?["#6aba1a","#c8f070","#3a8010"]:["#5a6a22","#a0b050","#3a4416"];
  const slow=form>=3?0.8:form===2?1:1.9;
  const dropAt=(n)=>{const L=A.drips[n];if(!L||!live)return;for(const d of L){const per=d[3]*slow,u=((T+d[4])%per)/per,hx=d[0],hy=d[1]+1;
      if(d[2]){ /* falls off */
        if(u<0.62){const r=0.8+u/0.62*1.4,len=u/0.62*4;ctx.fillStyle=DC[2];ctx.fillRect(hx-0.2,hy-0.5,1.4,len);ctx.fillStyle=DC[0];ctx.fillRect(hx+0.5-r/2,hy+len-r,r,r+0.3);ctx.fillStyle=DC[1];ctx.fillRect(hx,hy+len-r,0.9,0.9);}
        else if(u<0.7){const k=(u-0.62)/0.08,len=4+k*5;ctx.fillStyle=DC[2];ctx.fillRect(hx,hy-0.5,0.9,len-2);ctx.fillStyle=DC[0];ctx.fillRect(hx-0.6,hy+len-2.2,2.2,2.6);ctx.fillStyle=DC[1];ctx.fillRect(hx-0.2,hy+len-2.2,0.9,0.9);}
        else{const k=(u-0.7)/0.3;if(k<0.3){ctx.fillStyle=DC[2];ctx.fillRect(hx,hy-0.5,0.9,2.5*(1-k/0.3));}
          const f0=((T-1+d[4])%per)/per;if(f0<0.7&&u>=0.7&&!dying){const w=M0.multiply(ctx.getTransform()).transformPoint(new DOMPoint(hx+0.5,hy+8.5));P6PIC_FX.dr.push({x:w.x,y:w.y,vx:B.vx*0.3||0,vy:0.25,c:DC[0],hot});}}}
      else{ /* runs down the hide */
        const run=Math.max(4,d[5]),p=u<0.15?0:Math.min(1,(u-0.15)/0.7),y=hy+p*run,a=u>0.85?1-(u-0.85)/0.15:1;
        ctx.save();ctx.globalAlpha*=0.55*a;ctx.fillStyle=DC[2];ctx.fillRect(hx-0.2,hy,1.4,y-hy);ctx.globalAlpha/=0.55;ctx.fillStyle=DC[0];ctx.fillRect(hx-0.5,y-0.4,2,2+Math.min(1,p*3)*0.8);ctx.fillStyle=DC[1];ctx.fillRect(hx-0.2,y-0.4,0.9,0.9);ctx.restore();}}};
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
  /* the falling drops, drawn as short streaks with a lit head */
  for(const d of P6PIC_FX.dr){ctx.save();ctx.globalAlpha=0.85;ctx.fillStyle=d.c;ctx.fillRect(d.x-0.4,d.y-Math.min(2.6,d.vy*0.9),0.8,Math.min(2.6,d.vy*0.9)+0.8);ctx.restore();if(d.hot)glow(d.x,d.y,3,"140,255,60",0.18);}
  if(B.st==="stun"){for(let k=0;k<4;k++){const a=T/9+k*1.57,w=p6picWorld(B,24,70);fill("#ffe070",w[0]+Math.cos(a)*10,w[1]-6+Math.sin(a)*3.2,1.6,1.6);}}
};
