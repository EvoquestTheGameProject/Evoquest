/* ======================= THE WEAPONS IN YOUR HANDS: painted at the game's own pixel size (64 x 28) =======================
   The big pictures are for the menu and the workbench. In the world the weapon is drawn crisp at half a unit per pixel with a dark outline,
   so it matches the pixel density of the characters instead of being a blurry shrunken copy. */
const P6_WOOD=[[34,18,8],[84,48,22],[134,84,42],[186,126,68]],P6_CORAL=[[84,16,8],[196,56,28],[255,128,58],[255,204,122]],P6_GRN=[[8,36,8],[28,96,22],[76,170,48],[170,232,110]],P6_CY=[[4,28,38],[18,104,126],[56,196,218],[190,250,255]],P6_DK=[[6,6,10],[22,24,32],[46,50,62],[84,90,106]];
function p6HeldOutline(g,w,h){const im=g.getImageData(0,0,w,h),d=im.data,o=new Uint8ClampedArray(d);const A=(x,y)=>x<0||y<0||x>=w||y>=h?0:d[(y*w+x)*4+3]>100;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]>100){o[i+3]=255;continue;}if(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)){o[i]=8;o[i+1]=6;o[i+2]=12;o[i+3]=240;}else o[i+3]=0;}
  g.putImageData(new ImageData(o,w,h),0,0);}
function p6HeldSpr(k){if(P6H[k])return P6H[k];const W=64,H=28;
  P6H[k]=p6Sprite("held"+k,W,H,(t)=>{
    if(k==="gusher"){/* the Venom Gusher: a rifle with a wooden stock, a coral venom tank under the barrel, red heat coils */
      p6Box(t,2,9,13,8,P6_WOOD,{round:"h",bev:1,nz:0.1,seed:21});p6Box(t,0,8,3,10,P6_DK,{bev:1,seed:22});
      p6Box(t,13,6,22,10,P6C.steel,{bev:1,nz:0.12,seed:23,rust:0.12});for(let i=0;i<5;i++)t.rect(16+i*2,7,1,2,i%2?[20,20,24]:[246,200,40]);t.rect(16,7,10,1,[246,200,40],0.0);
      p6Box(t,21,3,9,3,P6C.steel,{bev:1,seed:24});t.px(28,4,[255,70,50]);t.px(27,4,[255,160,120]);
      p6Box(t,15,15,5,9,P6_WOOD,{bev:1,nz:0.1,seed:25});
      p6Box(t,28,15,18,6,P6_CORAL,{round:"h",bev:1,nz:0.04,seed:26});t.rect(31,17,12,1,[255,230,170],0.7);p6Box(t,27,14,3,8,P6C.brass,{bev:1,seed:27});p6Box(t,45,14,3,8,P6C.brass,{bev:1,seed:28});
      p6Box(t,35,8,20,4,P6_DK,{round:"h",bev:1,nz:0.06,seed:29});for(let i=0;i<5;i++)t.rect(38+i*3,8,1,4,[190,60,36]);
      p6Box(t,54,6,8,8,P6C.steel,{bev:1,nz:0.1,seed:30});t.rect(59,8,3,4,[6,6,10]);t.px(55,7,[250,250,255]);}
    else if(k==="sweeper"){/* the Evo Sweeper: a green explosive launcher with a drum of bombs and a fat muzzle */
      p6Box(t,2,9,9,3,P6_DK,{bev:1,seed:31});p6Box(t,0,7,3,8,P6C.steel,{bev:1,seed:32});
      p6Box(t,10,6,30,12,P6_GRN,{bev:1,nz:0.18,seed:33,rust:0.15});for(let i=0;i<8;i++)t.rect(12+i*4,6,2,2,i%2?[246,200,40]:[20,20,24]);
      p6Ell(t,26,17,9,9,P6C.steel,{seed:34,nz:0.08});p6Ell(t,26,17,7,7,[[8,10,14],[28,32,40]],{nz:0});for(let q=0;q<6;q++){const a=q/6*6.283+0.3;p6Ell(t,26+Math.cos(a)*4.2,17+Math.sin(a)*4.2,1.9,1.9,P6_GRN,{nz:0});}t.px(26,17,[246,200,40]);
      p6Box(t,38,7,20,10,P6C.steel,{round:"h",bev:1,nz:0.1,seed:35});p6Box(t,56,6,6,12,P6C.steelW,{bev:1,seed:36});t.rect(59,9,3,6,[6,10,6]);t.px(57,8,[120,255,80]);t.px(57,14,[120,255,80]);
      p6Box(t,14,18,5,8,P6_DK,{bev:1,seed:37});}
    else{/* the Hypervex: a long marksman rifle with a cyan-lensed scope and a folded bipod */
      p6Box(t,2,9,12,6,P6_DK,{round:"h",bev:1,nz:0.08,seed:41});t.rect(3,11,9,1,[60,200,220],0.9);p6Box(t,0,8,3,8,P6C.steel,{bev:1,seed:42});
      p6Box(t,13,8,20,8,P6C.steel,{bev:1,nz:0.1,seed:43});t.rect(16,10,12,2,[40,170,200]);t.rect(17,10,5,1,[190,250,255]);
      p6Box(t,19,15,5,8,P6_DK,{bev:1,seed:44});t.rect(20,17,3,1,[60,200,220]);t.rect(20,19,3,1,[60,200,220]);p6Box(t,14,15,3,7,P6_DK,{bev:1,seed:45});
      p6Box(t,16,3,22,4,P6C.steelW,{round:"h",bev:1,nz:0.06,seed:46});p6Box(t,14,2,3,6,P6_DK,{bev:1,seed:47});t.rect(14,3,1,4,P6_CY[3]);p6Box(t,37,2,3,6,P6_DK,{bev:1,seed:48});t.rect(39,3,1,4,P6_CY[2]);p6Box(t,22,6,3,3,P6_DK,{bev:1,seed:49});p6Box(t,30,6,3,3,P6_DK,{bev:1,seed:50});
      p6Box(t,32,9,26,3,P6C.steel,{round:"h",bev:1,nz:0.06,seed:51});for(let i=0;i<5;i++)t.rect(36+i*4,9,1,3,[20,24,30]);
      p6Box(t,57,7,7,7,P6_DK,{bev:1,seed:52});t.rect(60,9,4,3,[4,4,8]);t.rect(58,8,4,1,[60,200,220]);
      t.rect(40,12,2,6,P6_DK[3]);t.rect(44,12,2,6,P6_DK[2]);t.rect(39,18,4,1,P6C.steel[3]);t.rect(43,18,4,1,P6C.steel[3]);}
  },(g,w,h)=>p6HeldOutline(g,w,h));return P6H[k];}
