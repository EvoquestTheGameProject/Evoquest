/* ======================= PART 6H: ACIDHORN, THE RHINO ======================= */
const P6_ZW=720,P6_BH=[50,75,100];/* phase health pools: 50%, 75% and 100% of the mutated snake's 100 */
(()=>{const id="boss";C2[id]={name:"ACIDHORN'S ARENA",L:null,R:null,W:P6_ZW,cars:[],seeds:[301,302,303,304,305],c3:1,c4:1,c5:1,c7:1,p6:1};rooms[id]={name:"ACIDHORN'S ARENA",L:null,R:null,W:P6_ZW,crates:[],items:[],ints:[],plats:[]};C2_F[id]={trees:[],vines:[],branches:[],gantries:[],smoke:[]};De[id]={c:"60,40,60",l:"255,150,120",a:0.14,dk:0.5};})();
rooms.boss.ints.push({id:"c5_btarp",x:70,r:0,label:"TAKE THE TARP"},{id:"c5_bcord",x:650,r:0,label:"TAKE THE CORD"});
{const _t=c5Tile;c5Tile=function(id,i,seed){if(id!=="boss")return _t(id,i,seed);const k=id+i;return C5.tiles[k]||(C5.tiles[k]=Ae((t)=>p6PaintDome(t,i,seed+40)));};}
var P6Z={B:null,pl:[],acid:[],pud:[],mark:[],wave:[],cells:[],drops:[],t:0,fallHurt:0,fx:[],mn:0,ready:0,chuteT:0};
/* ---------------- painted sprites: three forms of the rhino ---------------- */
const P6_HIDE=[[18,14,24],[42,34,52],[72,60,84],[106,92,118],[146,132,154],[188,176,194]];
function p6SprRhino(form){return p6Sprite("rhino"+form,184,84,(t)=>{const O={seed:form*9+1,nz:0.1},H=P6_HIDE;
  /* tail and far side first */
  p6Limb(t,22,34,6,54,5,2,H,O);p6Ell(t,5,56,3,4,[[10,6,12],[60,40,50]],{nz:0});
  /* the body: barrel, hump, haunch, neck, then the head */
  p6Ell(t,86,38,58,27,H,O);p6Ell(t,112,24,28,17,H,O);p6Ell(t,48,42,28,25,H,O);p6Ell(t,134,42,22,20,H,O);
  p6Ell(t,152,50,22,16,H,O);p6Ell(t,168,58,13,10,H,O);p6Ell(t,158,64,18,6,P6C.dark,{nz:0});
  /* skin: folds around the shoulder and neck, scars, patches of mud and moss (a bog rhino) */
  for(let k=0;k<7;k++){const a=1.2+k*0.35;t.line(118+Math.cos(a)*22,42-Math.sin(a)*3,124+Math.cos(a)*24,56,H[1],0.7);}
  for(let k=0;k<5;k++)t.line(42+k*7,22+k*3,44+k*7,36+k*2,H[1],0.5);
  for(let k=0;k<18;k++){const x=30+r(k,form+3)*100,y=40+r(k,form+4)*22;t.disc(x,y,2+r(k,5)*3,[58,44,30],0.55);}
  for(let k=0;k<8;k++)t.disc(60+r(k,form+9)*70,16+r(k,form+10)*12,2.4,[44,64,40],0.55);
  t.line(70,20,80,44,[200,190,200],0.35);t.line(96,18,100,30,[200,190,200],0.3);
  /* the ear, the eye, the nostril, the mouth line */
  p6Ell(t,140,30,4.4,7.4,H,O);p6Ell(t,141,31,2.4,5,[[60,30,46],[120,70,90]],{nz:0});
  p6Ell(t,157,43,4.4,3.4,P6C.dark,{nz:0});if(form===1){p6Ell(t,157,43,2.4,2.4,[[200,150,30],[250,200,60]],{nz:0});}else{p6Ell(t,157,43,2.8,2.8,[[30,120,20],[140,255,60],[230,255,200]],{nz:0});t.light&&t.light(157,43,12,"#8aff3a",0.6);}
  p6Ell(t,176,56,2,2.6,P6C.dark,{nz:0});t.line(150,66,174,64,[10,4,10],0.9);
  /* the horn: a big curved bone horn, and a small one */
  t.poly([[164,50],[176,46],[181,10],[172,24]],(x,y)=>c6Ramp([[60,52,40],[130,116,90],[196,184,150],[240,232,208]],0.85-0.7*(y-10)/40+0.25*(p6n(x/2,y/3,form)-0.5),x,y));t.line(172,44,180,12,[250,244,224],0.8);
  t.poly([[150,40],[156,36],[158,24],[152,32]],(x,y)=>c6Ramp([[60,52,40],[130,116,90],[196,184,150]],0.8-0.7*(y-24)/16,x,y));
  if(form>=2){/* phase 2: acid eats the hide: ribs and a bare jaw show through, and acid drips everywhere */
    p6Ell(t,92,40,24,15,[[8,4,8],[30,12,16]],{nz:0});for(let k=0;k<5;k++){const x=74+k*8;t.line(x,28,x+4,52,[236,228,200]);t.line(x+1,28,x+5,52,[150,142,120]);t.line(x-1,29,x+3,53,[250,248,236],0.6);}
    p6Ell(t,162,66,12,4,[[150,142,120],[236,228,200],[252,250,240]],{nz:0});for(let k=0;k<5;k++)t.rect(152+k*4,64,2,3,[250,248,236]);
    for(let k=0;k<9;k++){const x=38+r(k,form+20)*112,y=14+r(k,form+21)*30,len=6+r(k,22)*16;t.line(x,y,x,y+len,[120,255,50],0.9);t.disc(x,y+len,1.8,[170,255,80]);t.light&&t.light(x,y+len,6,"#90ff30",0.35);}
    for(let k=0;k<6;k++)t.disc(30+r(k,form+30)*120,24+r(k,form+31)*30,3+r(k,32)*3,[110,230,40],0.5);
    for(let k=0;k<4;k++)t.line(180,10+k,180,10+k+(k+1)*6,[120,255,50],0.8);}
  if(form>=3){/* the full form: spine spikes, glowing green canisters and tubes on the back, acid veins across the chest */
    for(let k=0;k<9;k++){const x=44+k*12,y=12-Math.sin(k/9*3.14)*2+k*0.3;t.poly([[x,y+3],[x+4,y+3],[x+2,y-8-(k%3)*3]],(xx,yy)=>c6Ramp([[40,34,30],[120,110,90],[220,210,180]],0.8-0.6*(yy-y+11)/14,xx,yy));}
    for(const [cx,cy] of [[62,2],[88,0],[112,4]]){p6Box(t,cx,cy,13,20,P6C.glass,{seed:cx,round:"v",bev:1,nz:0.03});for(let j=0;j<14;j++)for(let i=0;i<10;i++)t.px(cx+1+i,cy+6+j,c6Ramp(P6C.green,0.85-0.4*Math.abs(i/9-0.3)+0.15*Math.sin(j),i,j),0.95);p6Box(t,cx-1,cy-3,15,5,P6C.brass,{seed:cx+1,round:"h",bev:1});t.rect(cx+2,cy+7,2,8,[240,255,230],0.5);t.light&&t.light(cx+6,cy+14,16,"#70ff40",0.55);
      let tx=cx+6,ty=cy+20;for(let j=0;j<16;j++){tx+=Math.sin(j/3+cx)*0.8;ty+=1.5;t.px(tx,ty,[110,240,50]);t.px(tx+1,ty,[30,90,20]);}}
    for(let k=0;k<6;k++){let x=40+k*22,y=44+(k%2)*8;for(let j=0;j<20;j++){x+=1.3;y+=Math.sin(j/2.4+k)*1.1;t.px(x,y,[130,255,60],0.9);t.px(x,y+1,[30,100,20],0.6);}}
    p6Ell(t,96,40,7,7,[[30,90,10],[120,255,50],[230,255,200]],{nz:0});t.light&&t.light(96,40,30,"#90ff30",0.7);
    t.light&&t.light(158,50,26,"#90ff30",0.5);}
  });}
function p6SprRLeg(dark){return p6Sprite("rleg"+dark,24,48,(t)=>{const H=dark?P6C.dark.concat([[90,80,100]]):P6_HIDE,O={seed:dark+31,nz:0.1};p6Ell(t,12,10,10,12,H,O);p6Limb(t,12,16,12,36,10,7,H,O);p6Ell(t,12,38,7,5,H,O);
  p6Ell(t,6,44,4,3,[[10,6,12],[60,50,60],[120,110,120]],{nz:0});p6Ell(t,12,45,4,3,[[10,6,12],[60,50,60],[120,110,120]],{nz:0});p6Ell(t,18,44,4,3,[[10,6,12],[60,50,60],[120,110,120]],{nz:0});for(let k=0;k<4;k++)t.line(7,20+k*3,17,21+k*3,H[1],0.5);});}
function p6SprPlat(w){return p6Sprite("plat"+w,w*2,16,(t)=>{p6Box(t,0,0,w*2,14,P6C.steelW,{seed:w,bev:1,nz:0.1,rust:0.3,rivets:9});t.rect(0,0,w*2,2,[240,250,255],0.5);for(let q=0;q<w*2/8;q++)t.poly([[q*8,10],[q*8+4,10],[q*8+2,14],[q*8-2,14]],q%2?[236,184,40]:[18,20,24],0.9);p6Box(t,0,12,w*2,4,P6C.dark,{seed:w+1,bev:0});});}
function p6SprPillar(){return p6Sprite("pillar",16,184,(t)=>{p6Box(t,0,0,16,184,P6C.steel,{seed:950,round:"v",bev:0,nz:0.1,rust:0.3});for(let y=10;y<184;y+=30)p6Box(t,-1,y,18,4,P6C.steelW,{seed:y,bev:1});for(let y=0;y<184;y+=14)p6Rivet(t,8,y+5);});}
function p6SprChute(){return p6Sprite("chute",60,40,(t)=>{t.poly([[2,22],[8,8],[20,2],[40,2],[52,8],[58,22],[48,18],[38,22],[28,18],[18,22],[10,18]],(x,y)=>c6Ramp([[120,40,30],[200,80,50],[236,200,140],[250,230,190]],0.8-0.5*(y-2)/22+0.2*Math.sin(x/4),x,y));for(let k=0;k<6;k++)t.line(10+k*9,16,10+k*9,6,[120,40,30],0.5);for(let k=0;k<5;k++)t.line(4+k*13,22,30,40,[230,226,210],0.9);});}
function p6SprAcid(){return p6Sprite("acidball",14,14,(t)=>{p6Ell(t,7,7,6,6,[[20,70,10],[80,200,30],[160,255,80],[240,255,200]],{nz:0.02});t.light&&t.light(7,7,8,"#90ff30",0.7);});}
function p6SprCell(){return p6Sprite("cell",20,28,(t)=>{p6Box(t,3,4,14,22,P6C.glass,{seed:960,round:"v",bev:1,nz:0.03});for(let j=0;j<14;j++)for(let i=0;i<10;i++)t.px(5+i,10+j,c6Ramp(P6C.green,0.85-0.4*Math.abs(i/9-0.3),i,j),0.95);p6Box(t,2,0,16,6,P6C.brass,{seed:961,round:"h",bev:1});t.light&&t.light(10,16,12,"#70ff40",0.5);});}
function p6SprPuddle(){return p6Sprite("puddle",64,10,(t)=>{for(let x=0;x<64;x++){const hh=Math.sin(x/64*3.14)*4.4*(0.7+0.3*p6n(x/5,1,5));for(let y=-hh;y<=hh;y++)t.px(x,5+y,c6Ramp(P6C.green,0.75+0.25*(y/5)+0.3*(p6n(x/3,y,9)-0.5),x,y),0.9);}t.rect(8,3,10,1,[230,255,200],0.6);});}
/* ---------------- state ---------------- */
function p6ZPlats(){const ph=P6Z.B?P6Z.B.phase:1;const base=[[150,60,62],[360,64,62],[570,60,62]],hi=[[255,46,38],[465,46,38]];const L=base.concat(ph>=2?hi:[]);
  P6Z.pl=L.map((q,i)=>({id:i,x:q[0],w:q[1],y:q[2],st:"ok",t:0,rb:0,eng:{x:q[0]-q[1]/2,y:q[2],w:q[1]}}));rooms.boss.plats=P6Z.pl.map((p)=>p.eng);}
function p6ZNewBoss(phase){const g=C2_FLOOR;return{id:"boss",room:"boss",kind:"boss",x:560,y:g,w:56,h:34,hp:P6_BH[phase-1],max:P6_BH[phase-1],armor:0,flash:0,ven:null,rt:0,head:null,phase,face:-1,st:"idle",t:0,wait:90,gait:0,vx:0,tx:0,pl:null,combo:0,summonCd:200,spitN:0,stun:0,dead:0};}
function p6ZInit(phase,keepPos){const S=p6S();P6W.tg=P6W.tg.filter((t)=>t.room!=="boss");P6Z.B=p6ZNewBoss(phase);P6W.tg.push(P6Z.B);P6Z.acid=[];P6Z.pud=[];P6Z.mark=[];P6Z.wave=[];P6Z.cells=[];P6Z.drops=[];P6Z.fallHurt=0;P6Z.fx=[];P6Z.mn=0;p6ZPlats();P6Z.ready=1;}
function p6ZPlatOf(){if(!player.on)return null;for(const p of P6Z.pl){if(p.st==="ok"||p.st==="crack"){if(Math.abs(player.y-p.y)<2.5&&Math.abs(player.x-p.x)<p.w/2+3)return p;}}return null;}
function p6Hurt(n,dir,why){if(invuln>0||dead||Eo.god)return;hp-=n;invuln=70;hurtFlash=14;hitStop=3;$sx("hurt");shake=Math.max(shake,9);player.kb=10;player.kbv=2.2*(dir||1);player.vy=-2.4;player.on=!1;addFx({k:"ring",x:player.x,y:player.y-17,r0:2,r1:14,c:"#ff6a7a",life:12});sparks(player.x,player.y-17,8,["#ff4a5a","#ffb0b8"],1.8,0.12,14);updateHud();
  if(hp<=0){hp=0;p6Die(why||"ACIDHORN GOT YOU","Acidhorn hits like a truck: 3 hearts per ram. Jump onto a platform when he charges, shoot him while he is dazed, and make a parachute so a falling platform doesn't hurt you.");}}
function p6ZBurst(x,y,n,col){for(let q=0;q<n;q++)parts.push({x,y,vx:(Math.random()-0.5)*3,vy:-Math.random()*2.6,g:0.1,life:30,c:col||(q%2?"#9aff40":"#d8c8a0"),s:1.5});}
/* ---------------- damage to Acidhorn ---------------- */
function p6BossHit(t,dmg,opts){const B=t;if(B.hp<=0||B.st==="trans"||B.st==="dead"||B.st==="intro")return;opts=opts||{};const S=p6S(),mul={gusher:1.25,sweeper:1.7,hypervex:1.0}[S.up]||1;let d=dmg*mul*(B.st==="stun"?1.5:1);B.hp-=d;if(!opts.dot){B.flash=6;$sx("bosshit");P6W.hitFl=1;p6ZBurst(B.x+B.face*34,B.y-26,5);}
  if(opts.ven){B.ven=B.ven||{n:0,t:0};B.ven.n=Math.min(10,B.ven.n+opts.ven);B.ven.t=300;}
  if(B.hp<=0){B.hp=0;B.ven=null;p6BossPhaseEnd();}}
function p6BossPhaseEnd(){const B=P6Z.B,S=p6S();P6Z.acid=[];P6Z.mark=[];P6Z.wave=[];for(const m of P6W.tg.filter((t)=>t.kind==="minion")){m.hp=0;}P6W.tg=P6W.tg.filter((t)=>t.kind!=="minion");
  if(B.phase>=3){B.st="dead";B.t=0;$sx("bossdie");shake=Math.max(shake,24);S.bph=4;c2Save("boss");return;}
  B.st="trans";B.t=0;B.vx=0;$sx("roar");shake=Math.max(shake,14);S.bph=B.phase+1;}
function p6MinionDead(m){m.hp=0;$sx("bossdie");p6ZBurst(m.x,m.y-12,12);P6Z.mn=Math.max(0,P6Z.mn-1);if(Math.random()<0.55)P6Z.cells.push({x:m.x,y:C2_FLOOR,t:0});P6W.tg=P6W.tg.filter((t)=>t!==m);}
/* ---------------- minions: Evolved called in by the roar ---------------- */
function p6ZSummon(n){const L=[c10Man(0,0,0,0,{s:0.95}),c10Man(1,0,0,0,{s:0.95}),c10Man(2,0,0,0,{s:0.95}),c10Man(3,0,0,0,{s:0.95})];for(let k=0;k<n;k++){const left=k%2===0,m=Object.assign(L[k%4],{id:"mn"+(++P6Z.t+k),room:"boss",kind:"minion",x:left?24:P6_ZW-24,y:C2_FLOOR,w:12,h:28,hp:2,max:2,armor:0,flash:0,ven:null,rt:0,head:null,f:left?1:-1,ph:k*13,cd:0});P6W.tg.push(m);P6Z.mn++;p6ZBurst(m.x,m.y-10,8,"#7fcf5a");}}
/* ---------------- Acidhorn's brain ---------------- */
function p6ZPickAttack(){const B=P6Z.B,r2=Math.random();B.t=0;
  if(B.phase===1){B.st="tele";B.tele=72;return;}
  if(B.phase===2){if(B.summonCd<=0&&P6Z.mn<2&&r2<0.5){B.st="summon";B.summonCd=620;return;}if(r2<0.45){B.st="spit";B.spitN=0;return;}B.st="tele";B.tele=54;return;}
  if(B.summonCd<=0&&P6Z.mn<2&&r2<0.3){B.st="summon";B.summonCd=520;return;}if(r2<0.5)B.combo=1;const k=Math.floor(Math.random()*4);
  if(k===0){B.st="rain";B.rn=0;}else if(k===1){B.st="stomp";}else if(k===2){B.st="spit";B.spitN=0;}else{B.st="tele";B.tele=42;}}
function p6ZAimCharge(){const B=P6Z.B,p=p6ZPlatOf();B.pl=null;let tx;
  if(p){/* the player is on a platform: charge at its nearest support */const side=B.x<p.x?-1:1;tx=p.x+side*(p.w/2-3);B.pl=p;}
  else tx=player.x+(player.x>B.x?160:-160);tx=c3Clamp(tx,24,P6_ZW-24);B.tx=tx;B.face=tx>B.x?1:-1;P6Z.mark=[{x0:B.x,x1:tx,t:0}];}
function p6BossStep(){const S=p6S(),B=P6Z.B;if(!B||!P6Z.ready)return;P6Z.t++;P6.t++;C7.t++;const g=C2_FLOOR;B.t++;B.flash>0&&B.flash--;B.summonCd>0&&B.summonCd--;
  const dx=player.x-B.x;
  if(B.st==="intro"){B.face=-1;if(B.t>1)B.st="idle";}
  else if(B.st==="idle"){B.face=dx>=0?1:-1;if(Math.abs(dx)>50){B.x+=B.face*0.35;B.gait+=0.12;}B.wait--;if(B.wait<=0)p6ZPickAttack();}
  else if(B.st==="tele"){B.face=B.t<B.tele*0.6?(dx>=0?1:-1):B.face;if(B.t===Math.floor(B.tele*0.6))p6ZAimCharge();if(B.t%14===0){$sx("bstep");shake=Math.max(shake,2);p6ZBurst(B.x+B.face*36,g,5,"#b0a090");}
    if(B.t>=B.tele){B.st="charge";B.t=0;B.vx=B.face*(B.phase===1?3.1:B.phase===2?3.6:4.1);$sx("roar");}}
  else if(B.st==="charge"){B.x+=B.vx;B.gait+=0.5;if(B.t%3===0)parts.push({x:B.x-B.face*30,y:g,vx:-B.face*0.6,vy:-0.3,g:0.02,life:18,c:"#b0a090",s:1.4});
    if(Math.abs(dx)<B.w/2+5&&player.y>g-26&&invuln<=0&&!dead){p6Hurt(3,B.face,"ACIDHORN RAMMED YOU");}
    let crash=!1;for(const p of P6Z.pl){if(p.st!=="ok")continue;for(const px of [p.x-p.w/2+3,p.x+p.w/2-3]){if((B.vx>0&&B.x-B.vx<px&&B.x>=px-4)||(B.vx<0&&B.x-B.vx>px&&B.x<=px+4)){p6ZCollapse(p);crash=!0;}}}
    if(B.x<=26||B.x>=P6_ZW-26||(B.tx!=null&&((B.vx>0&&B.x>=B.tx)||(B.vx<0&&B.x<=B.tx)))){crash=!0;}
    if(crash){B.x=c3Clamp(B.x,26,P6_ZW-26);if(B.combo>0){B.combo--;B.st="tele";B.tele=22;B.t=0;B.vx=0;}else{B.st="stun";B.t=0;B.vx=0;B.stun=B.phase===1?110:B.phase===2?90:70;$sx("crash");shake=Math.max(shake,12);p6ZBurst(B.x+B.face*40,g-10,14,"#c8b8a0");P6Z.mark=[];}}}
  else if(B.st==="stun"){if(B.t>=B.stun){B.st="idle";B.wait=B.phase===1?70:50;}}
  else if(B.st==="spit"){B.face=dx>=0?1:-1;if(B.t===22||(B.phase===3&&B.t===46)||(B.phase===3&&B.t===70)){const sx=B.x+B.face*44,sy=g-34,tt=44,vx=(player.x-sx)/tt,vy=(player.y-24-sy-0.5*0.06*tt*tt)/tt;P6Z.acid.push({x:sx,y:sy,vx,vy,t:0});$sx("spit");p6Tone(260,0.2,"sawtooth",0.07,120);}if(B.t>(B.phase===3?100:56)){B.st="idle";B.wait=50;}}
  else if(B.st==="summon"){B.face=dx>=0?1:-1;if(B.t===36){$sx("roar");shake=Math.max(shake,10);p6ZSummon(B.phase===2?3:4);}if(B.t>90){B.st="idle";B.wait=60;}}
  else if(B.st==="rain"){B.face=dx>=0?1:-1;if(B.t%12===1&&B.rn<9){B.rn++;P6Z.mark.push({drop:1,x:c3Clamp(player.x+(Math.random()-0.5)*120,16,P6_ZW-16),t:0});}if(B.t>130){B.st="idle";B.wait=40;}}
  else if(B.st==="stomp"){if(B.t===46){$sx("slam");shake=Math.max(shake,14);p6ZBurst(B.x,g,16,"#c8b8a0");P6Z.wave.push({x:B.x,v:2.4,t:0},{x:B.x,v:-2.4,t:0});}if(B.t>90){B.st="idle";B.wait=44;}}
  else if(B.st==="trans"){B.vx=0;if(B.t===70){B.phase++;B.hp=P6_BH[B.phase-1];B.max=B.hp;hp=Math.max(hp,5);updateHud();p6ZPlats();$sx("stinger");shake=Math.max(shake,16);P6Z.flash=1;toast(B.phase===2?"<b>PHASE 2</b><br>Acid eats through Acidhorn's hide. He spits and calls the Evolved.":"<b>PHASE 3: FULL FORM</b><br>The canisters on his back burst open. Everything he has is coming.",5200);}
    if(B.t>=150){B.st="idle";B.wait=90;B.summonCd=240;c2Save("boss");}}
  else if(B.st==="dead"){if(B.t===200){p6BossWin();}}
  /* hazards */
  for(const a of P6Z.acid){a.t++;a.x+=a.vx;a.y+=a.vy;a.vy+=0.06;if(Math.hypot(a.x-player.x,a.y-(player.y-16))<7&&invuln<=0){p6Hurt(1,a.vx>0?1:-1,"ACID BURNED YOU");a.t=999;}if(a.y>=g-1){P6Z.pud.push({x:a.x,t:0});p6ZBurst(a.x,g,6);a.t=999;}}P6Z.acid=P6Z.acid.filter((a)=>a.t<400);
  for(const p of P6Z.pud){p.t++;if(Math.abs(player.x-p.x)<14&&player.y>=g-3&&invuln<=0&&p.t%30===5){p6Hurt(1,1,"ACID BURNED YOU");}}P6Z.pud=P6Z.pud.filter((p)=>p.t<420);
  for(const m of P6Z.mark){m.t++;if(m.drop&&m.t===50){P6Z.acid.push({x:m.x,y:0,vx:0,vy:2.4,t:0});$sx("spit");}}P6Z.mark=P6Z.mark.filter((m)=>m.drop?m.t<56:B.st==="tele"||B.st==="charge");
  for(const w of P6Z.wave){w.t++;w.x+=w.v;if(Math.abs(player.x-w.x)<5&&player.y>=g-7&&invuln<=0)p6Hurt(2,w.v>0?1:-1,"THE SHOCKWAVE GOT YOU");}P6Z.wave=P6Z.wave.filter((w)=>w.x>0&&w.x<P6_ZW);
  /* the Evolved he called */
  for(const m of P6W.tg){if(m.kind!=="minion"||m.hp<=0)continue;const mdx=player.x-m.x;m.f=mdx>=0?1:-1;if(m.cd>0)m.cd--;if(Math.abs(mdx)>10)m.x+=m.f*0.9;else if(m.cd<=0&&Math.abs(player.y-g)<14){p6Hurt(1,m.f);m.cd=60;}
    if(player.punch>0&&Math.abs(mdx)<16&&m.flash<=0)p6TgHit(m,1,{pierce:1});}
  /* venom cells: ammo */
  for(const c of P6Z.cells){c.t++;if(Math.abs(player.x-c.x)<8&&player.y>=g-14){c.t=9999;ammo=Math.min(P6_WDEF[S.up||"gusher"].cap,ammo+3);updateHud();$sx("pickup");}}P6Z.cells=P6Z.cells.filter((c)=>c.t<2400);
  if(P6Z.t%700===350&&P6Z.cells.length<2&&B.st!=="trans"&&B.st!=="dead")P6Z.cells.push({x:80+Math.random()*(P6_ZW-160),y:g,t:0});
  /* platforms fall, and get rebuilt */
  for(const p of P6Z.pl){if(p.st==="crack"){p.t++;if(p.t===50){if(player.on&&Math.abs(player.y-p.y)<2.5&&Math.abs(player.x-p.x)<p.w/2+3){P6Z.fallHurt=1;P6Z.fallT=0;toast(S_FALL(),2600);}p.st="fall";p.t=0;p.eng.gone=!0;P6Z.fx.push({x:p.x,y:p.y,w:p.w,vy:0,t:0});$sx("crash");shake=Math.max(shake,8);}}else if(p.st==="fall"){p.t++;if(p.t>520){p.st="ok";p.eng.gone=!1;p.t=0;p6ZBurst(p.x,p.y,12,"#ffe070");$sx("clank");}}}
  P6Z.fx=P6Z.fx.filter((f)=>{f.t++;f.vy+=0.18;f.y+=f.vy;return f.y<g+8;});
  /* the parachute, and falling with a collapsing platform */
  if(P6Z.fallHurt){P6Z.fallT=(P6Z.fallT||0)+1;if(S.chute&&!player.on&&player.vy>1){player.vy=Math.min(player.vy,0.9);P6Z.chuteT=8;}if(player.on&&P6Z.fallT>4){if(!S.chute)p6Hurt(2,player.face,"THE FALL HURT");else{toast("<b>SAFE LANDING.</b> The parachute caught the air and slowed you down.",2400);}P6Z.fallHurt=0;}}
  if(P6Z.chuteT>0)P6Z.chuteT--;
  if(B.hp<=0&&B.st!=="dead"&&B.st!=="trans")p6BossPhaseEnd();
  p6ZLights();}
function p6ZCollapse(p){if(p.st!=="ok")return;p.st="crack";p.t=0;$sx("crash");shake=Math.max(shake,10);p6ZBurst(p.x,92,12,"#c8b8a0");}
function S_FALL(){return p6S().chute?"<b>THE PLATFORM COLLAPSES!</b> Your parachute will catch you.":"<b>THE PLATFORM COLLAPSES!</b> Brace: with no parachute the fall will hurt.";}
function p6BossWin(){const S=p6S();S.boss=1;S.done=1;inv.push("vcal");got.add("vcal");updateBag();$sx("win");c2Save("boss");updateGuide();setTimeout(()=>{if(!modal)ia("vcal");setTimeout(p6EndCard,0);},400);}
/* ---------------- the pickups for the parachute ---------------- */
function p6BossUse(e){const k=e.id.slice(3),S=p6S();if(C3.cut||C3.task)return!0;
  const chk=()=>{if(S.tarp&&S.cord&&!S.chute){S.chute=1;$sx("success");toast("<b>PARACHUTE MADE!</b> Tarp for the canopy, cord for the lines. <b>Drag:</b> a wide canopy pushes a lot of air, which pushes back and slows your fall. The cords spread your weight evenly. A collapsing platform can't hurt you now.",8000);}};
  if(k==="btarp"){if(S.tarp)return!0;S.tarp=1;$sx("pickup");toast("<b>A TARP.</b> Big, light and strong: the canopy for a parachute. Now find some cord.",3600);chk();updateGuide();return!0;}
  if(k==="bcord"){if(S.cord)return!0;S.cord=1;$sx("pickup");toast("<b>CORD.</b> Strong lines to hang you from a canopy. "+(S.tarp?"":"Now find a tarp."),3600);chk();updateGuide();return!0;}return!0;}
function p6BossGuide(){const S=p6S(),B=P6Z.B;if(S.boss)return p6Q("<b>Acidhorn is down.</b>");const ph=B?B.phase:1;
  return p6Q("<b>ACIDHORN: phase "+ph+"/3.</b><br>&#9679; Jump onto a platform when he charges; he rams its supports<br>&#9679; Shoot him (F / K), best when he is dazed<br>&#9679; "+(S.chute?"&#10004; ":"&#9744; ")+"Make a <b>parachute</b>: a <b>tarp</b> (far LEFT) and <b>cord</b> (far RIGHT)");}
/* ---------------- drawing ---------------- */
function p6ZLights(){const g=C2_FLOOR,T=P6Z.t,B=P6Z.B,L=[],al=0.5+0.4*Math.sin(T/12);for(let k=0;k<6;k++)L.push({x:60+k*120,y:14,r:80,i:0.5,c:k%2?"255,120,90":"190,220,255",cone:1});L.push({x:20,y:30,r:60,i:0.4*al,c:"255,50,40"});L.push({x:P6_ZW-20,y:30,r:60,i:0.4*al,c:"255,50,40"});
  if(B){L.push({x:B.x,y:g-30,r:46,i:B.phase>=2?0.6:0.2,c:"140,255,60"});}for(const p of P6Z.pud)L.push({x:p.x,y:g-2,r:18,i:0.4,c:"120,255,50"});for(const a of P6Z.acid)L.push({x:a.x,y:a.y,r:14,i:0.6,c:"140,255,60"});for(const c of P6Z.cells)L.push({x:c.x,y:g-8,r:14,i:0.5,c:"120,255,70"});
  L.push({x:player.x,y:g-20,r:24,i:0.25,c:"230,235,255"});C10A.lights=L;}
function p6ZDrawRhino(B){const g=C2_FLOOR,sp=p6SprRhino(B.phase>=3?3:B.phase>=2?2:1),leg=p6SprRLeg(0),legD=p6SprRLeg(1),dying=B.st==="dead";const f=B.face;
  let rot=0,lift=0,headDip=0,sink=0;if(B.st==="tele"){rot=0.03;lift=0;headDip=0.02;}if(B.st==="charge")rot=0.045;if(B.st==="stun")rot=0.1+Math.sin(B.t/6)*0.01;if(B.st==="summon"||(B.st==="trans"&&B.t>20&&B.t<120)||B.st==="stomp"&&B.t<40)rot=-0.2*Math.min(1,(B.st==="stomp"?B.t/30:(B.st==="summon"?B.t/20:1)));
  if(dying){const k=Math.min(1,B.t/120);rot=0.3*k;sink=14*k;}
  const bob=Math.sin(P6Z.t/22)*0.5,gait=B.gait;
  ctx.save();ctx.translate(B.x,g);ctx.scale(f,1);
  /* shadow */fill("rgba(0,0,0,.35)",-40,-0.4,80,1.8);
  const swing=(ph,amp)=>Math.sin(gait+ph)*amp,fast=B.st==="charge"?0.62:B.st==="idle"?0.34:0.04,paw=B.st==="tele"?Math.sin(B.t/3)*0.7:0;
  const hipY=-21+sink*0.2;
  const legAt=(x,sprite,ang)=>{ctx.save();ctx.translate(x,hipY);ctx.rotate(ang);ctx.drawImage(sprite,0,0,24,48,-6,-4,12,24);ctx.restore();};
  legAt(-17,legD,swing(Math.PI,fast));legAt(30,legD,swing(0,fast)-(B.st==="tele"?0:0));
  ctx.save();ctx.translate(0,hipY+bob-sink);ctx.rotate(rot);if(B.flash>0){ctx.filter="none";}ctx.drawImage(sp,0,0,184,84,-46,-35,92,42);
  if(B.flash>0){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.5;ctx.drawImage(sp,0,0,184,84,-46,-35,92,42);ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;}ctx.restore();
  legAt(-24,leg,swing(0.4,fast));legAt(42,leg,B.st==="tele"?-0.2-paw:swing(Math.PI+0.4,fast));
  /* snorting steam, acid glow, dripping */
  if((B.st==="tele"||B.st==="stun")&&P6Z.t%6===0)parts.push({x:B.x+f*47,y:g-18,vx:f*0.4,vy:-0.2,g:-0.01,life:20,c:"#d8d8e8",s:1.2});
  ctx.restore();
  if(B.phase>=2){for(let k=0;k<3;k++){const px=B.x+f*(-20+k*20),py=g-20+((P6Z.t*0.5+k*30)%22);ctx.globalAlpha=0.7;fill("#9aff40",px,py,0.8,2);ctx.globalAlpha=1;}glow(B.x+f*10,g-24,38,"140,255,60",0.18+(B.phase>=3?0.1:0));}
  if(B.st==="stun"){for(let k=0;k<3;k++){const a=P6Z.t/10+k*2.1;fill("#ffe070",B.x+f*40+Math.cos(a)*9,g-48+Math.sin(a)*3,1.4,1.4);}}}
function p6ZBack(){const g=C2_FLOOR,T=P6Z.t,B=P6Z.B;
  for(let k=0;k<6;k++){const x0=40+k*118;if(x0<camX-40||x0>camX+232)continue;const gr=ctx.createLinearGradient(x0,6,x0+30,g);gr.addColorStop(0,"rgba(255,170,140,0.1)");gr.addColorStop(1,"rgba(255,170,140,0)");ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(x0,6);ctx.lineTo(x0+14,6);ctx.lineTo(x0+54,g);ctx.lineTo(x0+22,g);ctx.fill();}
  const al=0.5+0.4*Math.sin(T/12);for(const x of [14,P6_ZW-14]){if(x<camX-20||x>camX+212)continue;fill("#2a0a0a",x-5,6,10,5);fill(al>0.6?"#ff4a3a":"#7a1a14",x-3,7,6,3);glow(x,9,22,"255,50,40",0.3*al);}
  for(const p of P6Z.pud){if(p.x<camX-30||p.x>camX+222)continue;ctx.globalAlpha=Math.min(1,(420-p.t)/60);ctx.drawImage(p6SprPuddle(),0,0,64,10,p.x-16,g-2,32,5);glow(p.x,g-2,16,"120,255,50",0.3);ctx.globalAlpha=1;}
  /* platforms and their supports */
  for(const p of P6Z.pl){if(p.x+p.w<camX||p.x-p.w>camX+192)continue;const ph=g-p.y;
    if(p.st!=="fall"){for(const px of [p.x-p.w/2+3,p.x+p.w/2-3]){const hpx=Math.round(ph*2);ctx.drawImage(p6SprPillar(),0,184-hpx,16,hpx,px-4,p.y,8,ph);}if(p.st==="crack"){const sh=(Math.random()-0.5)*1.2;ctx.save();ctx.translate(sh,0);ctx.drawImage(p6SprPlat(p.w),0,0,p.w*2,16,p.x-p.w/2,p.y-1,p.w,8);ctx.restore();if(P6Z.t%3===0)p6ZBurst(p.x+(Math.random()-0.5)*p.w,p.y+4,2,"#c8b8a0");}else ctx.drawImage(p6SprPlat(p.w),0,0,p.w*2,16,p.x-p.w/2,p.y-1,p.w,8);}
    else{/* the broken platform lies as rubble where the supports were */fill("#2a2e34",p.x-p.w/2+2,g-2,p.w-4,2);}}
  for(const f of P6Z.fx){ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.t*0.02);ctx.drawImage(p6SprPlat(f.w),0,0,f.w*2,16,-f.w/2,0,f.w,8);ctx.restore();}
  /* the tarp and the cord */
  const S=p6S();if(!S.tarp){ctx.fillStyle="#c8603a";ctx.fillRect(60,g-5,18,5);ctx.fillStyle="#e89060";ctx.fillRect(60,g-5,18,1.2);ctx.fillStyle="#a04828";ctx.fillRect(62,g-7,14,2);glow(70,g-4,10,"255,200,120",0.25+0.1*Math.sin(T/10));}
  if(!S.cord){ctx.strokeStyle="#e8dcb0";ctx.lineWidth=1.2;for(let q=0;q<3;q++){ctx.beginPath();ctx.ellipse(650,g-3,6-q,2.4-q*0.4,0,0,7);ctx.stroke();}glow(650,g-3,10,"255,240,180",0.25+0.1*Math.sin(T/10));}
  for(const c of P6Z.cells){ctx.drawImage(p6SprCell(),0,0,20,28,c.x-5,g-14+Math.sin(T/10+c.x)*1.2,10,14);glow(c.x,g-8,12,"120,255,70",0.3);}
  /* telegraphs */
  for(const m of P6Z.mark){if(m.drop){const a=0.3+0.5*(m.t/50);ctx.globalAlpha=Math.min(1,a);fill("#9aff40",m.x-4,g-0.5,8,1);fill("#9aff40",m.x-0.4,0,0.8,g);ctx.globalAlpha=1;}else{const a=0.3+0.25*Math.sin(P6Z.t/3);ctx.globalAlpha=a;const x0=Math.min(m.x0,m.x1),w=Math.abs(m.x1-m.x0);fill("#ff3a2a",x0,g-0.6,w,1.4);fill("#ff3a2a",m.x1-1,g-5,2,5);ctx.globalAlpha=1;}}
  for(const w of P6Z.wave){ctx.fillStyle="#d8c8a0";ctx.fillRect(w.x-3,g-6,6,6);ctx.fillStyle="#9a8a70";ctx.fillRect(w.x-3,g-6,6,1.2);glow(w.x,g-3,10,"255,220,150",0.3);}
  for(const m of P6W.tg){if(m.kind!=="minion"||m.hp<=0)continue;p6Mut({x:m.x,look:m.look,f:m.f,lane:0,ph:m.ph,s:0.95,idle:0});if(m.flash>0)glow(m.x,g-14,10,"255,255,255",0.4);const bw=12;fill("rgba(0,0,0,.6)",m.x-bw/2,g-34,bw,1.6);fill("#6aff7a",m.x-bw/2,g-34,bw*m.hp/m.max,1.6);}
  if(B)p6ZDrawRhino(B);
  for(const a of P6Z.acid){ctx.drawImage(p6SprAcid(),0,0,14,14,a.x-3.5,a.y-3.5,7,7);}
  const e=c10Env(player.x,player.y-14);De.boss=Object.assign(De.boss||{},{c:"60,40,60",l:"255,150,120",a:0.14+e.a*0.2,dk:0.5});}
function p6ZFront(){const T=P6Z.t;if(p6S().chute&&P6Z.fallHurt&&!player.on&&P6Z.chuteT>0){const f=Math.sin(T/6)*1.2;ctx.drawImage(p6SprChute(),0,0,60,40,player.x-15+f,player.y-52,30,20);ctx.strokeStyle="rgba(230,226,210,.9)";ctx.lineWidth=0.4;for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(player.x-14+k*14+f,player.y-36);ctx.lineTo(player.x,player.y-22);ctx.stroke();}}
  for(let q=0;q<10;q++){const x=camX+((q*47+T*0.3)%200),y=(q*17+T*0.2)%100;ctx.globalAlpha=0.2;fill("#e8c8b0",x,y,0.6,0.6);ctx.globalAlpha=1;}
  if(P6Z.flash>0){ctx.fillStyle="rgba(200,255,160,"+P6Z.flash*0.4+")";ctx.fillRect(camX,0,192,108);P6Z.flash=Math.max(0,P6Z.flash-0.03);}
  p6WeaponDraw();p6LaserDraw();p6HeldDraw();}
function p6ZTint(){const B=P6Z.B;ctx.save();ctx.setTransform(ctx.canvas.width/192,0,0,ctx.canvas.height/108,0,0);ctx.drawImage(c10LM(C10A.lights||[],0.46,"14,4,10"),0,0,192,108);
  for(const L of C10A.lights||[]){const x=L.x-camX;if(x<-L.r||x>192+L.r)continue;glow(x,L.y,L.r*(L.cone?0.3:0.55),L.c,0.1*L.i);}
  const vg=C3.cache.p6zv||(C3.cache.p6zv=(()=>{const q=ctx.createRadialGradient(96,54,34,96,54,118);q.addColorStop(0,"rgba(0,0,0,0)");q.addColorStop(1,"rgba(14,2,6,.55)");return q;})());ctx.fillStyle=vg;ctx.fillRect(0,0,192,108);
  if(hurtFlash>0){ctx.fillStyle="rgba(255,30,30,"+0.25*hurtFlash/14+")";ctx.fillRect(0,0,192,108);}
  if(B&&B.st!=="intro"){/* the boss bar: three segments, 50 / 75 / 100 */const x=40,y=4,w=112,tot=225;fill("rgba(0,0,0,.65)",x-2,y-2,w+4,8);let ax=x;for(let i=0;i<3;i++){const sw=w*P6_BH[i]/tot,ph=i+1,cur=B.phase>ph?0:B.phase===ph?B.hp/B.max:1;fill("#2a0a0a",ax,y,sw-1,4);fill(ph===1?"#e8c070":ph===2?"#9aff40":"#ff4a3a",ax,y,(sw-1)*cur,4);ax+=sw;}
    text("ACIDHORN  PHASE "+B.phase,x,y+6,"#ffd8b8",'3px "Press Start 2P",monospace');}
  if(p6S().chute)text("PARACHUTE",150,100,"#8aff9a",'3px "Press Start 2P",monospace');
  ctx.restore();}
/* ---------------- plumbing ---------------- */
function p6BossRespawn(){const S=p6S(),ph=Math.max(1,Math.min(3,S.bph||1));p6ZInit(ph);const B=P6Z.B;B.st="idle";B.wait=100;player.x=70;player.y=C2_FLOOR;player.vx=0;player.vy=0;player.face=1;hp=5;invuln=60;updateHud();camX=c3Clamp(player.x-96,0,P6_ZW-192);updateGuide();}
{const _s=c7Step;c7Step=function(){if(room==="boss"){C5.t++;if(C3.cut){return;}if(dead||modal)return;if(c3TaskStep())return;p6BossStep();c5Pick((it)=>{const k=it.id.slice(3),S=p6S();if(k==="btarp")return S.tarp?null:{r:16,label:"TAKE THE TARP"};if(k==="bcord")return S.cord?null:{r:16,label:"TAKE THE CORD"};return null;});return;}return _s();};}
{const _u=c7Use;c7Use=function(e){if(room==="boss")return p6BossUse(e);return _u(e);};}
{const _e=c7Enter;c7Enter=function(t){if(t!=="boss")return _e(t);const S=p6S();C3.lie=0;C7G=null;P6.hide=0;S.from="";player.y=C2_FLOOR;player.face=1;player.x=70;camX=0;hp=Math.max(hp,5);
  const ph=Math.max(1,Math.min(3,S.bph||1));S.bph=ph;p6ZInit(ph);if(!S.bint){S.bint=1;P6Z.B.st="intro";c2Save("boss");c3CutStart("c5p6boss");}else{P6Z.B.st="idle";P6Z.B.wait=120;}updateGuide();};}
{const _b=c7Back;c7Back=function(){if(room==="boss")return p6ZBack();return _b();};}
{const _f=c7Front;c7Front=function(){if(room==="boss")return p6ZFront();return _f();};}
{const _t=c7Tint;c7Tint=function(){if(room==="boss")return p6ZTint();return _t();};}
{const _w=c7Walls;c7Walls=function(){if(room==="boss"){if(player.x<10)player.x=10;if(player.x>P6_ZW-10)player.x=P6_ZW-10;return!0;}return _w();};}
{const _g=c7Guide;c7Guide=function(){if(room==="boss")return p6BossGuide();return _g();};}
{const _a=c7Arrow;c7Arrow=function(){if(room==="boss")return;return _a();};}
function p6CutBoss(c){const t=c.t,B=P6Z.B;P6Z.t++;c.cx=c3Clamp(t<200?460:t<460?B.x-110:player.x-96,0,P6_ZW-192);if(B){B.face=-1;B.gait+=0.02;}
  if(t===2){$sx("rumble");tnCap("An arena as big as a cathedral. And in the middle, something enormous is breathing.");}
  if(t===190){$sx("roar");shake=Math.max(shake,12);tnCap("ACIDHORN. The Evolution's guardian. A rhino the size of a bus.");}
  if(t===400)tnCap("He rams whatever he sees, and he will bring the roof down on me. I'll need to move, and I'll need something to break a fall.");
  if(t>=600){tnCap("");c.cx=null;c3CutEnd();P6Z.B.st="idle";P6Z.B.wait=100;updateGuide();toast("<b>ACIDHORN</b><br>Jump onto a platform when he charges. Shoot him (F / K). Find a <b>tarp</b> and <b>cord</b> for a parachute.",7000);}}
{const _c=c5Cut;c5Cut=function(c){if(c.k==="c5p6boss")return p6CutBoss(c);return _c(c);};}
{const _s=c5Skip;c5Skip=function(c){if(c.k==="c5p6boss"){c.t=Math.max(c.t,599);return;}return _s(c);};}
