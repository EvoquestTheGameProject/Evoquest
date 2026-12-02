/* ======================= PART 6G: BLAST THE WALL, THE BRAIN, THE EEG ======================= */
const P6_BW=440;
(()=>{const mk=(id,name,W,seeds,env)=>{C2[id]={name,L:null,R:null,W,cars:[],seeds,c3:1,c4:1,c5:1,c7:1,p6:1};rooms[id]={name,L:null,R:null,W,crates:[],items:[],ints:[],plats:[]};C2_F[id]={trees:[],vines:[],branches:[],gantries:[],smoke:[]};De[id]=env;};
  mk("brain","THE GROWTH CHAMBER",P6_BW,[261,262,263],{c:"90,50,70",l:"255,140,190",a:0.14,dk:0.5});})();
rooms.brain.ints.push({id:"c5_bbrain",x:300,r:0,label:"TAKE A SAMPLE"},{id:"c5_beeg",x:160,r:0,label:"BRAIN WAVE MACHINE"},{id:"c5_bdoor",x:34,r:0,label:"ENTER THE ARENA"});
Object.assign(items,{
  vbrain:{n:"Evolution Brain Sample",k:"q6vbrain",c:"#ff8ac8",where:"THE GROWTH CHAMBER",why:"A fist-sized piece of living brain tissue, pulsing softly.",info:"A brain-wave machine could listen to it."},
  vcal:{n:"Time Calibrator",k:"q6vcal",c:"#7fd8ff",where:"ACIDHORN'S ARENA",why:"A brass and crystal instrument that keeps a time machine's field steady.",info:"One of the time machine's parts."}});
Object.assign(Xt,{
  vbrain:{what:"A fist-sized piece of living brain tissue, pink and grey, with a shine of fluid. It twitches every few seconds.",sci:"A brain is made of billions of cells called neurons. They talk to each other with tiny electrical pulses. Even this small piece still sends them, so a sensitive machine can pick them up.",real:"Doctors record the same signals from people with an EEG (electroencephalogram) to study sleep and epilepsy.",how:"Place it in the brain-wave machine's jar.",safe:"Don't touch it with bare hands.",fact:"The brain's signals are only about 10 to 100 microvolts: thousands of times weaker than a torch battery."},
  vcal:{what:"A brass-and-crystal instrument the size of a clock, with a ring of tiny gears.",sci:"A time machine's field has to stay steady, or it drifts. The calibrator measures the field and nudges it back, the way a thermostat keeps a room's temperature steady.",real:"Feedback control: thermostats, cruise control and autopilots all measure, compare and correct.",how:"It is one of the three parts the time machine needs.",safe:"",fact:""}});
Object.assign(C3K,{q6vbrain:1,q6vcal:1});Object.assign(C4_ICONS,{q6vbrain:1,q6vcal:1});
/* ---------------- blasting the wall ---------------- */
function p6FleshInit(){P6W.tg=P6W.tg.filter((t)=>t.id!=="flesh");const S=p6S();if(S.up&&!S.wallOpen)P6W.tg.push({id:"flesh",room:"dome",x:P6_BAR,y:C2_FLOOR,w:56,h:92,hp:34,max:34,armor:0,kind:"flesh",head:null,flash:0,ven:null,rt:0});}
function p6FleshDead(){const S=p6S();S.wallOpen=1;P6D.bar=1;$sx("crash");$sx("sizzle");$sx("bossdie");shake=Math.max(shake,16);p6Tone(60,0.9,"sawtooth",0.14,30);p6Noise(0.6,0.12,300,0.6);p6SparkBurst(P6_BAR,C2_FLOOR-40,40);for(let q=0;q<20;q++)parts.push({x:P6_BAR+(Math.random()-0.5)*40,y:C2_FLOOR-Math.random()*80,vx:(Math.random()-0.5)*3,vy:-Math.random()*2.4,g:0.12,life:40,c:q%2?"#ff86d0":"#8a2e50",s:2});
  c2Save("dome");updateGuide();toast("<b>THE WALL TEARS OPEN.</b><br>Venom eats flesh. Go through the opening on the LEFT.",5200);}
{const _e=c7Enter;c7Enter=function(t){_e(t);if(t==="dome")p6FleshInit();};}
{const _b=c7Back;c7Back=function(){_b();if(room==="dome"){const t=P6W.tg.find((x)=>x.id==="flesh");if(t&&t.hp>0){const w=44;fill("rgba(0,0,0,.6)",P6_BAR-w/2+6,8,w,2.4);fill(t.hp/t.max>0.5?"#ff86d0":"#ff4a5a",P6_BAR-w/2+6,8,w*t.hp/t.max,2.4);if(t.flash>0){ctx.globalAlpha=0.35;fill("#ffd0e8",P6_BAR-34,10,68,82);ctx.globalAlpha=1;}}}};}
/* ---------------- the Growth Chamber ---------------- */
{const _t=c5Tile;c5Tile=function(id,i,seed){if(id!=="brain")return _t(id,i,seed);const k=id+i;return C5.tiles[k]||(C5.tiles[k]=Ae((t)=>p6PaintBrain(t,i,seed)));};}
function p6PaintBrain(t,i,seed){const O=i*336;t.grad(0,184,["#1c0a14","#321222","#421a30","#2c1020"]);
  for(let y=0;y<184;y++)for(let x=0;x<384;x++){const gx=x+O,n=It(gx/8,y/6,seed),m=It(gx/23,y/17,seed+9);if(n>0.6)t.px(x,y,[170,66,98],(n-0.6)*1.6);else if(n<0.3)t.px(x,y,[10,4,8],0.5);if(m>0.62)t.px(x,y,[110,36,62],0.35);if(y<36)t.px(x,y,[6,2,6],0.5*(1-y/36));}
  for(let k=0;k<22;k++){let x=r(k,seed+3)*384,y=r(k,seed+4)*40;for(let j=0;j<120;j++){x+=Math.sin(j/9+k)*1.1;y+=1.2;if(y>184)break;t.px(x,y,[230,110,150],0.45);t.px(x+1,y,[70,14,34],0.5);}}
  for(let k=0;k<22;k++){const gx=r(k,seed+30)*384,gy=20+r(k,seed+31)*150,rad=1+(r(k,seed+32)*3|0),g=k%3===0;t.disc(gx,gy,rad+2,g?[24,64,34]:[90,20,50],0.6);t.disc(gx,gy,rad,g?[110,230,130]:[255,130,180]);t.px(gx-1,gy-1,[255,255,255],0.8);}
  t.grad(184,216,["#2a1c22","#1c1218","#120a0e"]);for(let k=0;k<26;k++){const x=r(k,seed+44)*384,y=190+r(k,seed+45)*22;t.disc(x,y,3+(r(k,seed+46)*5|0),[130,40,70],0.55);t.disc(x-1,y-1,1,[255,170,200],0.6);}
  t.rect(0,184,384,1,[140,60,90]);t.light&&t.light(190,70,150,"#ff7ab0",0.25);}
function p6SprBrain(){return p6Sprite("brainmass",110,84,(t)=>{/* the Evolution's brain: two lobes, folds, glowing veins, a stalk */
  p6Ell(t,36,34,32,28,P6C.flesh,{seed:900});p6Ell(t,76,34,32,28,P6C.flesh,{seed:901});p6Ell(t,56,62,14,18,P6C.flesh,{seed:902});p6Box(t,50,66,12,18,P6C.flesh,{seed:903,round:"v",bev:0});
  for(let k=0;k<26;k++){let x=10+r(k,3)*90,y=10+r(k,4)*46;for(let j=0;j<18;j++){x+=Math.sin(j/2.4+k)*1.5;y+=Math.cos(j/3+k*2)*1.2;t.px(x,y,[70,14,34],0.9);t.px(x+1,y-1,[246,170,190],0.5);}}
  t.line(55,6,55,60,[60,10,28]);for(let k=0;k<8;k++){const x=14+r(k,9)*84,y=14+r(k,10)*40;t.px(x,y,[120,255,170]);t.light&&t.light(x,y,8,"#7affb0",0.3);}t.light&&t.light(55,34,60,"#ff6ab0",0.4);});}
function p6SprEeg(){return p6Sprite("eeg",112,96,(t)=>{p6Box(t,0,56,112,6,P6C.steelW,{seed:910,bev:1});p6Box(t,6,62,6,34,P6C.steel,{seed:911,round:"v"});p6Box(t,100,62,6,34,P6C.steel,{seed:912,round:"v"});p6Box(t,6,78,100,3,P6C.steel,{seed:913,bev:0});
  /* the amplifier box with a round screen (a trace on a green screen), knobs and a paper printer */
  p6Box(t,10,16,60,40,[[30,34,38],[70,78,84],[120,128,134],[170,178,184]],{seed:914,bev:2,nz:0.12,rust:0.15});p6Box(t,16,20,40,30,P6C.dark,{seed:915,bev:2,nz:0.02});p6Box(t,18,22,36,26,[[2,18,10],[8,40,22]],{seed:916,bev:1,nz:0.02});
  for(let x=18;x<54;x++){t.px(x,35+Math.sin(x/2.2)*6*(0.5+0.5*Math.sin(x/9)),[90,255,150]);}for(let q=0;q<4;q++)t.rect(18,26+q*6,36,1,[20,70,40],0.5);t.light&&t.light(36,35,34,"#40ff90",0.4);
  for(let q=0;q<3;q++){p6Ell(t,62,22+q*10,3.4,3.4,P6C.steel,{seed:920+q});t.line(62,22+q*10,64,20+q*10,[10,10,12]);}
  p6Box(t,74,24,34,32,P6C.steelW,{seed:930,bev:2,nz:0.08});t.rect(78,28,26,3,[2,2,4]);p6Box(t,80,32,18,22,[[200,196,180],[238,234,222]],{seed:931,bev:0,nz:0.02});for(let q=0;q<8;q++)t.line(82,34+q*2.4,96,34+q*2.4+((q*7)%3)-1,[40,40,50],0.8);
  /* electrodes and a jar for the sample, wires looping down */
  p6Box(t,40,62,26,16,P6C.glass,{seed:940,round:"v",bev:1,nz:0.03});t.rect(42,70,22,8,[120,230,170],0.5);for(const [cx,col] of [[8,[230,60,50]],[16,[240,220,60]],[24,[60,200,90]],[32,[70,130,240]]]){for(let j=0;j<28;j++)t.px(cx+Math.sin(j/4)*2,48+j,col);p6Ell(t,cx+Math.sin(7)*2,78,2.4,2.4,P6C.brass,{seed:cx});}},(g)=>{p6Label(g,"EEG",16,6,"#d8ffe8",5);});}
{const _c4=c4IconCv;c4IconCv=function(t){if(t==="q6vbrain"||t==="q6vcal")return p6Sprite("ic_"+t,24,24,(p)=>{p6Box(p,1,1,22,22,[[8,12,22],[8,12,22]],{bev:0,nz:0});
  if(t==="q6vbrain"){p6Ell(p,8,12,7,7,P6C.flesh,{seed:1});p6Ell(p,16,12,7,7,P6C.flesh,{seed:2});p6Ell(p,12,17,4,5,P6C.flesh,{seed:3});for(let k=0;k<5;k++)p.line(5+k*3,8+(k%2)*5,8+k*3,13,[70,14,34]);p.light&&p.light(12,12,12,"#ff6ab0",0.5);}
  else{p6Ell(p,12,12,9,9,P6C.brass,{seed:4});p6Ell(p,12,12,6.4,6.4,[[20,60,90],[60,150,200],[160,230,255]],{seed:5,nz:0.02});for(let q=0;q<8;q++){const a=q*0.785;p.px(12+Math.cos(a)*10.4,12+Math.sin(a)*10.4,P6C.brass[4]);}p.line(12,12,12,6,[10,10,14]);p.line(12,12,16,14,[10,10,14]);p.light&&p.light(12,12,12,"#80e0ff",0.5);}});return _c4(t);};}
/* ---------------- the room ---------------- */
var P6BR={t:0,pulse:0,sp:[]};
function p6BrainStep(){const S=p6S();if(dead)return;P6.t++;C7.t++;P6BR.t++;const b=P6BR.t%110;if(b===0){$sx("heart");p6Tone(48,0.3,"sine",0.14,32);}if(b===16)p6Tone(44,0.25,"sine",0.1,30);
  if(P6.t%7===0&&P6BR.sp.length<30)P6BR.sp.push({x:camX+Math.random()*200,y:C2_FLOOR-Math.random()*20,vx:(Math.random()-0.5)*0.15,vy:-0.1-Math.random()*0.2,a:0.9,c:Math.random()<0.5?"#ff9ad0":"#b8ff8a"});P6BR.sp=P6BR.sp.filter((s)=>{s.x+=s.vx;s.y+=s.vy;s.a-=0.006;return s.a>0;});
  if(C3.cut||modal||c3TaskStep())return;
  if(player.x>P6_BW-8){c7Go("dome","brain");return;}
  c5Pick((it)=>{const k=it.id.slice(3);if(k==="bbrain")return S.sample?null:{r:24,label:"TAKE A SAMPLE"};if(k==="beeg")return{r:26,label:S.eeg?"BRAIN WAVE MACHINE (DONE)":"BRAIN WAVE MACHINE"};if(k==="bdoor")return{r:20,label:S.eeg?"ENTER THE ARENA":"THE ARENA DOOR"};return null;});}
function p6BrainUse(e){const k=e.id.slice(3),S=p6S();if(C3.cut||C3.task)return!0;
  if(k==="bbrain"){if(!inv.includes("pcrow")){$sx("locked");toast("It's tough. You need something sharp or strong to cut a piece off.",2400);return!0;}c3Task("chop",300,44,()=>{S.sample=1;inv.push("vbrain");got.add("vbrain");updateBag();$sx("pickup");shake=Math.max(shake,4);c2Save("brain");updateGuide();toast("<b>A PIECE OF THE EVOLUTION'S BRAIN.</b> It's warm, and it's still twitching. Careful with it.",5200);setTimeout(()=>{if(!modal)ia("vbrain");},900);},"#ff86d0");return!0;}
  if(k==="beeg"){if(S.eeg){toast("<b>The message:</b> TIME CALIBRATOR GUARDED BY ACIDHORN, MUST PROTECT.",4200);return!0;}if(!S.sample){$sx("click");toast("<b>A BRAIN-WAVE MACHINE (EEG)!</b> It still has power. And it's meant to listen to a brain. You need a brain sample first.",5200);S.sawEeg=1;updateGuide();return!0;}p6EegOpen();return!0;}
  if(k==="bdoor"){if(!S.eeg){$sx("locked");toast("The door ahead is sealed. Something huge breathes behind it. Find out what the Evolution knows first.",3600);return!0;}c2Save("boss");c7Go("boss","brain");return!0;}return!0;}
function p6BrainGuide(){const S=p6S();if(S.eeg)return p6Q("<b>Message decoded.</b><br>Enter the arena door on the far LEFT.");if(S.sample)return p6Q("<b>Use the brain-wave machine.</b><br>Put the sample in and record its signals.");return p6Q("<b>The Growth Chamber.</b><br>&#9679; Take a <b>sample</b> of the brain mass<br>&#9679; There's a <b>machine</b> nearby that might listen to it");}
function p6BrainArrow(){const S=p6S();if(C3.cut||modal)return;if(S.eeg)return p6Arrow(34);if(S.sample)return p6Arrow(160);p6Arrow(300);}
function p6BrainBack(){const T=P6BR.t,g=C2_FLOOR,pu=Math.min(1,Math.exp(-(T%110)/8)+(T%110>=16?0.6*Math.exp(-((T%110)-16)/8):0));
  if(camX<80){ctx.drawImage(p6SprDoor(),0,0,56,96,10,g-48,28,48);fill("#c8ccd4",16,g-44,16,1);glow(24,g-24,24,p6S().eeg?"90,255,140":"255,60,40",0.3);}
  {const x=160;ctx.drawImage(p6SprEeg(),0,0,112,96,x-28,g-48,56,48);glow(x-6,g-30,24,"64,255,144",0.25);}
  {const x=300,s=1+0.04*pu;ctx.save();ctx.translate(x,g-4);ctx.scale(s,s);ctx.drawImage(p6SprBrain(),0,0,110,84,-27,-62,54,42);ctx.restore();glow(x,g-40,50,"255,100,170",0.22+0.18*pu);if(!p6S().sample){ctx.strokeStyle="rgba(255,150,200,.6)";ctx.lineWidth=1;for(let q=0;q<6;q++){ctx.beginPath();ctx.moveTo(x-20+q*8,g-20);ctx.quadraticCurveTo(x-20+q*8+Math.sin(T/30+q)*4,g-10,x-26+q*10,g);ctx.stroke();}}}
  for(const s of P6BR.sp){ctx.globalAlpha=Math.max(0,s.a);fill(s.c,s.x,s.y,0.8,0.8);}ctx.globalAlpha=1;
  const e=c10Env(player.x,player.y-14);De.brain=Object.assign(De.brain||{},{c:"90,50,70",l:"255,150,190",a:0.18+e.a*0.2,dk:0.48});}
function p6BrainTint(){const T=P6BR.t,pu=Math.min(1,Math.exp(-(T%110)/8));ctx.save();ctx.setTransform(ctx.canvas.width/192,0,0,ctx.canvas.height/108,0,0);
  const L=[{x:300,y:60,r:90,i:0.55+0.3*pu,c:"255,100,170"},{x:160,y:60,r:50,i:0.45,c:"64,255,144"},{x:24,y:60,r:30,i:0.3,c:"90,255,140"},{x:player.x,y:C2_FLOOR-20,r:26,i:0.25,c:"230,220,255"}];
  ctx.drawImage(c10LM(L,0.5,"20,4,14"),0,0,192,108);for(const l of L){const x=l.x-camX;if(x<-l.r||x>192+l.r)continue;glow(x,l.y,l.r*0.55,l.c,0.12*l.i);}
  const vg=C3.cache.p6bv||(C3.cache.p6bv=(()=>{const q=ctx.createRadialGradient(96,54,34,96,54,118);q.addColorStop(0,"rgba(0,0,0,0)");q.addColorStop(1,"rgba(10,0,8,.55)");return q;})());ctx.fillStyle=vg;ctx.fillRect(0,0,192,108);ctx.restore();}
{const _s=c7Step;c7Step=function(){if(room==="brain"){C5.t++;p6BrainStep();return;}return _s();};}
{const _u=c7Use;c7Use=function(e){if(room==="brain")return p6BrainUse(e);return _u(e);};}
{const _e=c7Enter;c7Enter=function(t){if(t!=="brain")return _e(t);const S=p6S();C3.lie=0;C7G=null;P6.hide=0;player.y=C2_FLOOR;player.face=-1;player.x=P6_BW-40;camX=c3Clamp(player.x-96,0,P6_BW-192);S.from="";if(!S.bseen){S.bseen=1;c2Save("brain");toast("<b>THE GROWTH CHAMBER</b><br>The Evolution's brain, growing in the dark. There's a machine against the wall…",6000);}updateGuide();};}
{const _b=c7Back;c7Back=function(){if(room==="brain")return p6BrainBack();return _b();};}
{const _t=c7Tint;c7Tint=function(){if(room==="brain")return p6BrainTint();return _t();};}
{const _w=c7Walls;c7Walls=function(){if(room==="brain"){if(player.x<14)player.x=14;return!0;}return _w();};}
{const _g=c7Guide;c7Guide=function(){if(room==="brain")return p6BrainGuide();return _g();};}
{const _a=c7Arrow;c7Arrow=function(){if(room==="brain")return p6BrainArrow();return _a();};}
{const _r=window.__evoRoom;window.__evoRoom=()=>{if((room==="brain"||room==="boss")&&C3&&!C3.dreamOn)return"p6_dome";return _r();};}
/* ---------------- the EEG: record a brain's signals, step by step ---------------- */
var P6E=null;
const P6_MSG="TIME CALIBRATOR GUARDED BY ACIDHORN, MUST PROTECT.";
function p6EegOpen(){p6Css();const el=c5Overlay("#p6Eeg",'<div class="gcard c4card"><h3 id="p6eT">BRAIN WAVE MACHINE (EEG)</h3><canvas id="p6eCv" class="p6cv" width="384" height="216" aria-label="An EEG screen showing a wavy line"></canvas><div id="p6eB" class="p6row"></div><div id="p6eMsg" class="p6msg" aria-live="polite"></div><div class="btns"><button class="gbtn alt" id="p6eOk">CLOSE</button></div></div>');
  modal=4;el.hidden=!1;P6E={step:0,t:0,gain:1,filt:0,elec:[],ground:0,rec:0,recT:0,typed:0,tries:0};qs("#p6eOk").onclick=()=>p6EegClose();
  el.onclick=(ev)=>{const b=ev.target.closest&&ev.target.closest("[data-p6e]");if(b&&!b.disabled)p6EegAct(b.dataset.p6e);};
  qs("#p6eCv").onclick=(ev)=>{if(!P6E||P6E.step!==2)return;const cv=ev.currentTarget,r2=cv.getBoundingClientRect(),x=(ev.clientX-r2.left)/r2.width*384,y=(ev.clientY-r2.top)/r2.height*216;let best=-1,bd=24;P6_EEGSPOTS.forEach((s,i)=>{const d=Math.hypot(s[0]-x,s[1]-y);if(d<bd){bd=d;best=i;}});if(best>=0)p6EegAct("spot:"+best);};
  el.__stop=()=>{if(P6E)cancelAnimationFrame(P6E.raf);};const loop=()=>{if(!P6E)return;P6E.raf=requestAnimationFrame(loop);if(window.__evoPaused)return;P6E.t++;if(P6E.rec===1){P6E.recT++;if(P6E.recT>260){P6E.rec=2;p6EegStage();}}if(P6E.step===6&&P6E.typed<P6_MSG.length&&P6E.t%4===0){P6E.typed++;if(P6_MSG[P6E.typed-1]!==" ")p6Tone(500+P6E.typed*12,0.04,"square",0.03);if(P6E.typed>=P6_MSG.length)p6EegStage();}p6EegPaint();};P6E.raf=requestAnimationFrame(loop);p6EegStage();$sx("click");}
const P6_EEGSPOTS=[[150,70,"FRONT"],[100,110,"LEFT SIDE"],[200,110,"RIGHT SIDE"],[150,150,"BACK"],[150,108,"TOP"]];
function p6EegClose(){const el=qs("#p6Eeg");if(P6E)cancelAnimationFrame(P6E.raf);P6E=null;if(!el||el.hidden)return;el.hidden=!0;modal=0;updateGuide();}
function p6EegMsg(h){const m=qs("#p6eMsg");m&&(m.innerHTML=h);}
function p6EegStage(extra){const E=P6E,b=qs("#p6eB");if(!E||!b)return;const B=(a,l,dis)=>'<button class="gbtn alt" data-p6e="'+a+'"'+(dis?" disabled":"")+">"+l+"</button>";let h="",m="";
  if(E.step===0){h=B("place","PUT THE SAMPLE IN THE JAR");m="<b>HOW DOES A BRAIN TALK?</b> A brain is made of billions of cells called <b>neurons</b>. They pass messages with tiny <b>electrical pulses</b>. A machine called an <b>EEG</b> (electro-enceph-a-lo-gram) listens to those pulses with metal discs called <b>electrodes</b>. Let's listen to this sample.";}
  else if(E.step===1){h=B("g:0","Clip it to the sample's quiet base")+B("g:1","Clip it on the busy front")+B("g:2","Leave it off");m="<b>STEP 1: THE GROUND CLIP.</b> The room is full of electrical noise from lights and wires. A <b>ground (reference) clip</b> gives the machine a calm point to compare against, so the noise cancels out. Where does it go?";}
  else if(E.step===2){h=B("next","NEXT",E.elec.length<3);m="<b>STEP 2: THE ELECTRODES.</b> Electrodes touch the surface and pick up the signal. A dab of <b>conductive gel</b> helps the signal pass into the metal. Tap <b>3 different spots</b> on the sample ("+E.elec.length+"/3). Different spots listen to different areas.";}
  else if(E.step===3){h=B("gain-","&minus; GAIN")+B("gain+","GAIN +")+B("next","NEXT",!p6EegGainOk());m="<b>STEP 3: THE AMPLIFIER.</b> A brain's signal is only about <b>50 microvolts</b>, thousands of times weaker than a torch battery. The amplifier makes it bigger. Too small and you can't see it; too big and the peaks get <b>clipped flat</b>. Set the gain so the wave fills the <b class=\"ok\">green band</b>. Gain: <b>x"+E.gain*1000+"</b>.";}
  else if(E.step===4){h=B("filt",E.filt?"HUM FILTER: ON":"HUM FILTER: OFF")+B("next","NEXT",!E.filt);m="<b>STEP 4: THE FILTER.</b> Mains electricity in the walls makes a fast buzz at <b>50 or 60 hertz</b> that fuzzes the line. A <b>notch filter</b> removes just that one frequency and keeps the brain's. Switch it on.";}
  else if(E.step===5){h=E.rec===0?B("rec","START RECORDING"):E.rec===1?"":B("a:0","About 2 waves each second")+B("a:1","About 10 waves each second")+B("a:2","About 25 waves each second");
    m=E.rec===0?"<b>STEP 5: RECORD.</b> The machine writes the signal on paper, 25 mm for every second. Record a few seconds.":E.rec===1?"<b>RECORDING…</b> Watch the line scroll.":"<b>READ THE WAVES.</b> Count the bumps inside the <b>1-second bracket</b> on the screen. Frequency is how many waves happen each second (hertz, Hz). <b>Delta</b> waves (about 1 to 4 Hz) are deep sleep, <b>alpha</b> (8 to 12 Hz) are calm and awake, <b>beta</b> (13 to 30 Hz) are busy thinking. How many bumps do you count?";}
  else{h=E.typed>=P6_MSG.length?B("done","DONE"):"";m="<b>DECODING…</b> This brain repeats the same pattern of pulses again and again, like Morse code. The machine turns the repeating pattern into letters. (Real EEGs can't read thoughts, but a computer can match patterns, and this one has been waiting a long time.)";}
  b.innerHTML=h;p6EegMsg((extra?extra+"<br><br>":"")+m);const f=b.querySelector("button:not([disabled])");f&&setTimeout(()=>f.focus(),20);}
function p6EegGainOk(){return P6E&&P6E.gain>=4&&P6E.gain<=6;}
function p6EegAct(a){const E=P6E;if(!E)return;$sx("click");
  if(a==="place"){E.step=1;p6Tone(300,0.2,"triangle",0.06);return p6EegStage();}
  if(a.slice(0,2)==="g:"){const k=+a[2];if(k===0){E.ground=1;E.step=2;p6Tone(520,0.15,"triangle",0.06);return p6EegStage('<b class="ok">GOOD.</b> The quiet base is the best place for the reference: it barely moves, so everything else is measured against it.');}$sx("locked");return p6EegStage('<b class="no">NOT THERE.</b> '+(k===1?"The busy front is full of signal, so it can't be a calm reference.":"With no reference the machine can't tell the brain from the room's noise: you'd see a mess.")+" Try again.");}
  if(a.slice(0,5)==="spot:"){const i=+a.slice(5),k=E.elec.indexOf(i);if(k>=0)E.elec.splice(k,1);else if(E.elec.length<3){E.elec.push(i);p6Tone(700+i*80,0.08,"square",0.04);}return p6EegStage();}
  if(a==="gain+"){E.gain=Math.min(9,E.gain+1);return p6EegStage();}if(a==="gain-"){E.gain=Math.max(1,E.gain-1);return p6EegStage();}
  if(a==="filt"){E.filt=E.filt?0:1;return p6EegStage();}
  if(a==="next"){if(E.step===3&&!p6EegGainOk())return;E.step++;return p6EegStage(E.step===4?'<b class="ok">NICE.</b> A clear wave, not too small and not clipped.':E.step===3?'<b class="ok">THREE ELECTRODES IN PLACE.</b> The sample is "listening" now.':"");}
  if(a==="rec"){E.rec=1;E.recT=0;return p6EegStage();}
  if(a.slice(0,2)==="a:"){const k=+a[2];if(k===1){E.step=6;E.typed=0;$sx("success");return p6EegStage('<b class="ok">YES: 10 waves a second is alpha.</b> A calm, awake rhythm. The brain is resting but listening.');}$sx("locked");E.tries++;return p6EegStage('<b class="no">COUNT AGAIN.</b> '+(k===0?"2 waves a second would be slow delta waves, like deep sleep. The bumps in the bracket are much closer together.":"25 waves a second would be fast beta waves, like busy thinking. These bumps are slower.")+(E.tries>=2?'<br><span class="hint">HINT: the bracket marks 1 second. Count the peaks inside it: about ten.</span>':""));}
  if(a==="done"){const S=p6S();S.eeg=1;S.msg=1;c2Save("brain");p6EegClose();$sx("success");updateGuide();toast("<b>MESSAGE RECEIVED:</b><br>"+P6_MSG+"<br>Go to the arena door on the far LEFT.",8000);}}
function p6EegPaint(){const cv=qs("#p6eCv");if(!cv||!P6E)return;const g=cv.getContext("2d"),E=P6E,T=E.t;g.imageSmoothingEnabled=!1;const F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
  const bg=g.createLinearGradient(0,0,0,216);bg.addColorStop(0,"#0c1a18");bg.addColorStop(1,"#050c0a");g.fillStyle=bg;g.fillRect(0,0,384,216);
  /* the sample in its jar, with electrodes on it */
  F("#1a2a30",20,20,110,150);F("rgba(120,230,170,.12)",24,24,102,142);g.fillStyle="#ff86b4";g.beginPath();g.ellipse(76,98,40,32,0,0,7);g.fill();g.fillStyle="#c84a7a";g.beginPath();g.ellipse(76,104,38,26,0,0,7);g.fill();for(let k=0;k<7;k++){g.strokeStyle="#7a1e44";g.lineWidth=1.4;g.beginPath();g.arc(52+k*8,92+((k*7)%12),7,0,3);g.stroke();}
  if(E.step>=1)F("#e8e0c0",62,130,28,5);
  P6_EEGSPOTS.forEach((s2,i)=>{const sx=s2[0]-74,sy=s2[1]-52;if(E.step===2){g.strokeStyle="rgba(255,226,112,"+(0.5+0.4*Math.sin(T/8))+")";g.lineWidth=1.4;g.beginPath();g.arc(20+sx+54,20+sy+30,9,0,7);g.stroke();}});
  E.elec.forEach((i)=>{const s2=P6_EEGSPOTS[i],x=20+s2[0]-74+54,y=20+s2[1]-52+30;g.fillStyle="#9ae8ff";g.beginPath();g.arc(x,y,4,0,7);g.fill();g.strokeStyle="#c8d4dc";g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+30,y-30,150,60+i*6);g.stroke();});
  if(E.ground){g.strokeStyle="#ffe070";g.lineWidth=2;g.beginPath();g.moveTo(76,132);g.quadraticCurveTo(110,170,150,68);g.stroke();}
  /* the screen */
  F("#02080a",146,16,230,184);F("#06180f",150,20,222,176);for(let y=24;y<196;y+=12)F("rgba(90,255,150,.1)",150,y,222,1);for(let x=150;x<372;x+=22)F("rgba(90,255,150,.08)",x,20,1,176);
  const ready=E.step>=2&&E.elec.length>=1,cy=108;
  if(E.step<=1){g.fillStyle="#3aff7a";g.font='7px "Press Start 2P",monospace';g.fillText(E.step===0?"NO SIGNAL":"CONNECT THE ELECTRODES",160,110);}
  else{const A0=E.step===2?0:E.gain*7,hum=E.step>=2&&!(E.filt&&E.step>=4);
    const sig=(t)=>{let v=0;const f=E.step===6||E.rec===2?10:E.step===5?10:10;v+=Math.sin(t*6.283*f);v+=0.4*Math.sin(t*6.283*3.1+1);v+=0.2*Math.sin(t*6.283*0.7);return v;};
    g.lineWidth=1.4;g.strokeStyle=(E.step===3&&E.gain>6)?"#ff9a5a":"#5aff9a";g.beginPath();const off=(E.step===5&&E.rec===1?E.recT:E.step>=5?E.recT:T)*0.9;let clip=0;
    for(let x=0;x<220;x++){const t=(x+off)/220*1.5;let v=sig(t)*A0*(E.step===2?0:1)*0.5;if(hum)v+=Math.sin((x+off)*2.2)*4+(r(x,3)-0.5)*5;if(E.step===2)v=(r(x+((T>>1)),9)-0.5)*3;const lim=60;if(Math.abs(v)>lim){clip=1;v=Math.sign(v)*lim;}const y=cy-v;x?g.lineTo(150+x+1,y):g.moveTo(151,y);}
    g.stroke();if(E.step===3){F("rgba(90,255,150,.14)",150,cy-40,222,80);g.strokeStyle="rgba(90,255,150,.5)";g.lineWidth=1;g.strokeRect(150,cy-40,222,80);g.fillStyle="#8aff9a";g.font='5px "Press Start 2P",monospace';g.fillText(clip?"CLIPPED":E.gain<4?"TOO SMALL":E.gain>6?"TOO BIG":"JUST RIGHT",156,28);}
    if(E.step>=4){g.fillStyle=E.filt?"#8aff9a":"#ff9a5a";g.font='5px "Press Start 2P",monospace';g.fillText(E.filt?"50 Hz HUM: REMOVED":"50 Hz HUM: PRESENT",156,28);}
    if(E.step===5&&E.rec===2){/* the one-second bracket: 10 bumps inside it */F("#ffe070",150+8,cy+50,220/1.5,1);F("#ffe070",150+8,cy+46,1,8);F("#ffe070",150+8+220/1.5,cy+46,1,8);g.fillStyle="#ffe070";g.font='6px "Press Start 2P",monospace';g.fillText("1 SECOND",190,cy+66);}}
  if(E.step===6){g.fillStyle="#8aff9a";g.font='7px "Press Start 2P",monospace';const m=P6_MSG.slice(0,E.typed);const words=m.split(" ");let line="",y=150;for(const w2 of words){if((line+w2).length>31){g.fillText(line,156,y);y+=12;line="";}line+=w2+" ";}g.fillText(line,156,y);}
  g.fillStyle="#9ab0d8";g.font='6px "Press Start 2P",monospace';g.fillText("EEG  STEP "+Math.min(5,E.step)+"/5",20,190);}
{const _x=c5Esc;c5Esc=function(){const e=qs("#p6Eeg");if(e&&!e.hidden){p6EegClose();return!0;}return _x();};}
{const _x=c5CloseAll;c5CloseAll=function(){const e=qs("#p6Eeg");if(e&&!e.hidden){e.hidden=!0;e.__stop&&e.__stop();}return _x();};}
