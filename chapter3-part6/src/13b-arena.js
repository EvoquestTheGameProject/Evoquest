/* ======================= ACIDHORN'S CATHEDRAL: the boss arena (not the Dome) =======================
   An underground hall where the Evolution grows its guardian: giant bone ribs arch over glass vats of glowing acid with Evolved floating in
   them, leaking pipes and chains hang from the roof, red alarm lamps, a steel grating floor over a channel of bubbling acid. */
const P6_ABONE=P6_BONE.map((c)=>c.map((v,i)=>(v*(i===1?0.46:0.38))|0));
function p6PaintArena(t,i,seed){const O=i*336;
  /* the cavern: dark green-black rock with mottled damp */
  t.grad(0,190,["#020806","#07140e","#0d241a","#0a1c14"]);
  for(let y=0;y<190;y++)for(let x=0;x<384;x++){const gx=x+O,n=It(gx/9,y/7,seed),m=It(gx/34,y/21,seed+4);if(n>0.62)t.px(x,y,[34,80,52],(n-0.62)*1.1);else if(n<0.28)t.px(x,y,[1,5,3],0.5);if(m>0.58)t.px(x,y,[16,52,32],0.34);}
  /* a haze of green light from below and the glow of the vats */
  t.light&&(t.light(120-O%336+O%336,150,220,"#2aff50",0.18),t.light(300,150,220,"#2aff50",0.18));
  const bay=192,b0=Math.floor((O-90)/bay),b1=Math.floor((O+384+90)/bay);
  /* the acid vats: glass cylinders full of glowing slime with Evolved floating in them */
  for(let b=b0;b<=b1;b++){const cx=b*bay+96-O;if(cx<-50||cx>434)continue;
    p6Box(t,cx-28,36,56,118,[[5,9,8],[18,32,26],[44,64,52],[90,120,100]],{seed:b+9,bev:2,nz:0.08,rust:0.2});
    p6Box(t,cx-24,42,48,106,[[2,14,4],[8,44,10],[22,100,18],[70,180,36]],{seed:b+10,bev:1,nz:0.1});
    for(let y=44;y<146;y+=1)for(let x=cx-23;x<cx+24;x+=1){const n=It((x+O)/5,y/8,seed+b);if(n>0.6)t.px(x,y,[150,255,70],(n-0.6)*1.4);}
    const sil=((b%3)+3)%3;if(sil!==2){const fx=cx+(sil?-4:3);
      p6Ell(t,fx,96,7,8,P6C.pale,{seed:b,nz:0.05});p6Limb(t,fx-5,102,fx-9+sil*5,128,4,3,P6C.pale,{seed:b});p6Limb(t,fx+5,102,fx+9-sil*3,128,4,3,P6C.pale,{seed:b+1});p6Limb(t,fx-4,92,fx-15,sil?80:106,3,3,P6C.pale,{seed:b+2});p6Limb(t,fx+4,92,fx+14,sil?112:84,3,3,P6C.pale,{seed:b+3});
      t.px(fx-2,94,[255,120,60]);t.px(fx+2,94,[255,120,60]);if(sil===1){p6Ell(t,fx,84,5,5,P6C.pale,{seed:b+4,nz:0.05});}}
    t.rect(cx-21,44,3,102,[220,255,190],0.32);t.rect(cx+16,48,2,94,[2,22,2],0.4);
    p6Box(t,cx-32,28,64,10,P6C.steel,{seed:b+11,bev:1,rust:0.3,rivets:9});p6Box(t,cx-32,150,64,10,P6C.steel,{seed:b+12,bev:1,rust:0.3,rivets:9});
    for(let k=0;k<5;k++)p6Rivet(t,cx-24+k*12,155);t.light&&t.light(cx,96,76,"#80ff30",0.55);}
  /* giant bone ribs: pointed arches between the vats, growing from the floor to the roof */
  for(let b=b0;b<=b1;b++){const ax=b*bay-O,pts=[];if(ax<-130||ax>514)continue;
    for(const s of [-1,1]){const L=[],R=[];for(let k=0;k<=30;k++){const u=k/30,y=186-u*176,w=6+7*(1-u*0.75),x=ax+s*(76-Math.pow(u,2.2)*76+Math.sin(u*3.1)*5);L.push([x-w,y]);R.push([x+w,y]);}
      p6Vol(t,384,216,[L.concat(R.reverse())],P6_ABONE,{R:9,a:0.4,k:0.8,nz:0.14,seed:seed+b});}}
  /* the roof: pipes with joints, leaks, chains and alarm lamp housings */
  for(const [y,h] of [[2,12],[18,7]]){p6Box(t,0,y,384,h,[[5,9,8],[22,38,30],[56,86,66],[100,140,110]],{seed:y+seed,round:"h",bev:0,nz:0.12,rust:0.22});for(let x=-((O+20)%72);x<384;x+=72){p6Box(t,x,y-2,7,h+4,P6C.steelW,{seed:x+y,bev:1,rivets:0});}}
  for(let q=0;q<5;q++){const x=((q*77+30+O)%384+384)%384;for(let j=0;j<46;j+=3)t.disc(x+Math.sin(j/5)*1.2,26+j,1.7,[84,94,86]);t.disc(x,74,3.4,[70,78,72]);}
  for(let b=b0;b<=b1;b++){const lx=b*bay+30-O;if(lx<-12||lx>396)continue;p6Box(t,lx-5,25,10,10,[[40,6,6],[110,16,12],[190,40,30]],{seed:b,bev:1,nz:0.05});t.light&&t.light(lx,34,34,"#ff3020",0.35);}
  /* the walkway rail and the floor */
  p6Box(t,0,170,384,5,P6C.steelW,{seed:seed+70,bev:1,rust:0.3});for(let x=-((O)%18);x<384;x+=18)t.rect(x,156,2,14,P6C.steel[3]);t.rect(0,156,384,2,P6C.steel[4]);
  t.grad(184,216,["#0e1812","#09110d","#040807"]);for(let y=186;y<216;y+=4)for(let x=0;x<384;x++){const gap=((x+O)%24)<2;t.px(x,y,gap?[4,10,6]:[26,44,34],0.95);t.px(x,y+1,[8,16,10],0.6);}
  for(let x=-(O%24);x<384;x+=24)for(let y=186;y<216;y++)t.px(x+1,y,[110,255,60],0.3+0.25*It((x+O)/9,y/5,seed));
  for(let q=0;q<5;q++){const sx=r(q+i*5,seed+80)*384,sy=198+r(q+i*5,seed+81)*12;p6Ell(t,sx,sy,6,3.4,P6_BONE,{seed:q,nz:0.05});p6Ell(t,sx+8,sy,2.4,2,P6_BONE,{seed:q+3,nz:0.05});}
  t.rect(0,184,384,1,[130,210,100]);t.rect(0,185,384,1,[2,6,2]);}
