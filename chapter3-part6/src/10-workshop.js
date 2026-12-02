/* ======================= PART 6F: THE UPGRADE WORKSHOP (learn it, don't hunt for it), THE LIFT, HELD WEAPONS ======================= */
const P6_WS=[
 {out:"vchamber",title:"STEP 1: THE PRESSURE CHAMBER",q:"A gas under pressure pushes the venom out, so the chamber must hold a lot of pressure without bursting. What do you build it from?",
  opts:[["vpipe","Thick steel pipe",1,"Steel is strong, and a thick seamless pipe has no weak seam. When gas pushes outward on the walls (hoop stress), steel stretches only a tiny bit."],["vamp","A glass jar",0,"Glass is hard but brittle. One tiny crack and the pressure shatters it into sharp pieces."],["vseal","A soft rubber hose",0,"Rubber stretches. It would balloon and burst long before the pressure was high enough."]]},
 {out:"vinj",title:"STEP 2: THE INJECTOR",q:"The venom must be let out in short, exact bursts. Something has to open and close a valve very fast, using electricity. What do you wind up?",
  opts:[["vcoil","Copper wire, wound into a coil",1,"Current through a coil makes a magnet (an electromagnet). Switch it on and it pulls the valve open; switch it off and a spring shuts it. Copper carries current well."],["vkey","A plastic card",0,"Plastic doesn't carry electricity and isn't magnetic. No current, no magnet, no valve."],["vseal","A rubber ring",0,"Rubber is an insulator too. It can't make a magnetic field."]]},
 {out:"vcat",title:"STEP 3: THE CATALYST",q:"The venom has to react faster, without the booster being used up. What do you add?",
  opts:[["vgland","A warm gland on a power cell (a catalyst)",1,"A catalyst speeds a reaction up without being used up. The cell's gentle warmth makes molecules move and collide faster, so the reaction runs quicker."],["vgauge","A second pressure gauge",0,"A gauge only measures. It can't change how fast anything reacts."],["vamp","A lump of glass",0,"Glass is inert: it doesn't react with anything, so it can't speed anything up."]]}];
function p6WsIdx(){const M=p6S().made;return M.vchamber?M.vinj?M.vcat?3:2:1:0;}
function p6WsStage(st,showQ){const i=p6WsIdx();if(i>=3){st.innerHTML="";return;}const W=P6_WS[i];
  let h='<div class="p6row" style="font-size:8px;color:#ffe070">'+W.title+" ("+(i+1)+"/3)</div><div class=\"p6grid\" style=\"grid-template-columns:repeat(3,1fr)\">";
  W.opts.forEach((o,k)=>{h+='<div class="p6slot" data-p6b="ans:'+k+'" tabindex="0" role="button"><canvas width="24" height="24" data-ic="'+o[0]+'"></canvas>'+o[1]+"</div>";});
  st.innerHTML=h+"</div>";
  st.querySelectorAll("canvas[data-ic]").forEach((cv)=>{const ic=p6Icon(cv.dataset.ic),g=cv.getContext("2d");g.imageSmoothingEnabled=!1;const draw=()=>{g.clearRect(0,0,24,24);g.drawImage(ic,0,0,24,24);};if(ic&&ic.complete===!1)ic.onload=draw;else if(ic)draw();});
  if(showQ)p6BenchMsg("<b>"+W.q+"</b><br>Pick the best choice. A wrong pick just teaches you why.");}
function p6WsAnswer(k){const S=p6S(),i=p6WsIdx();if(i>=3||!P6B)return;const W=P6_WS[i],o=W.opts[k];if(!o)return;
  if(!o[2]){P6B.fx=-1;P6B.wrong=(P6B.wrong||0)+1;$sx("locked");shake=Math.max(shake,2);p6BenchMsg('<b class="no">NOT THAT ONE.</b> '+o[3]+(P6B.wrong>=2?'<br><span class="hint">HINT: think about what the job needs (strength, a magnet, a faster reaction).</span>':"")+"<br><br><b>"+W.q+"</b>");return;}
  P6B.wrong=0;P6B.fx=2;$sx("clank");$sx("success");p6Tone(660,0.2,"triangle",0.08,990);S.made[W.out]=1;inv.push(W.out);got.add(W.out);updateBag();
  let m='<b class="ok">BUILT: '+items[W.out].n.toUpperCase()+".</b> "+o[3]+"<br><br><b>THE SCIENCE:</b> "+Xt[W.out].sci;
  if(p6WsIdx()>=3){S.made.vreactor=1;S.made.vupcore=1;inv=inv.filter((t)=>["vchamber","vinj","vcat"].indexOf(t)<0);inv.push("vupcore");got.add("vupcore");updateBag();m+='<br><br><b class="ok">THE UPGRADE CORE IS ASSEMBLED.</b> The chamber pushes, the injector meters, the catalyst boosts. Now choose a weapon to build around it.';}
  c2Save("slab");updateGuide();p6BenchStage(m);}
/* ---------------- the lab without the scavenger hunt ---------------- */
function p6LabGuide(){const S=p6S(),M=S.made,tk=(b)=>b?"&#10004; ":"&#9744; ";
  if(S.wallOpen)return p6Q("<b>Go through the opening.</b>");
  if(S.up)return p6Q("<b>"+items[S.up].n+" built.</b><br>Take the <b>maintenance lift</b> at the far RIGHT back up to the Dome, and <b>blast the flesh wall</b> open.");
  if(M.vupcore)return p6Q("<b>The Upgrade Core is ready.</b><br>Go to the <b>clean workbench</b> and choose your new weapon.");
  if(!S.dis)return p6Q("<b>The Containment Chamber.</b><br>"+tk(0)+"Take the <b>Venom Blaster</b> apart on the <b>clean workbench</b> (far LEFT)<br>&#9679; Optional: look for <b>VHS tapes</b>");
  return p6Q("<b>Build an Upgrade Core.</b><br>"+tk(M.vchamber)+"Pressure Chamber<br>"+tk(M.vinj)+"Injector<br>"+tk(M.vcat)+"Catalyst<br>Use the <b>workbench</b>: pick the right idea for each step.");}
function p6LabArrow(){const S=p6S();if(C3.cut||C3.task||modal)return;if(S.up)return p6Arrow(1330);p6Arrow(150);}
function p6BlueprintShow(){p6Info("THE UPGRADE BLUEPRINT","A blueprint pinned over the bench:<br><br><b>UPGRADE CORE</b> = <b>VENOM REACTOR</b> + <b>CATALYST</b><br><br>&bull; <b>REACTOR</b> = a <b>pressure chamber</b> (it must hold pressure: think steel) + an <b>injector</b> (it opens a valve with electricity: think electromagnet)<br>&bull; <b>CATALYST</b> = something that speeds a reaction up without being used up<br><br>Then fit the core to the <b>old barrel, grip and canister</b> and pick a weapon. At the bottom: <i>\"The bench has all the stock you need. Just think it through.\"</i>");}
function p6RangeInit(){}
function p6RangeCheck(){}
function p6SprLift(){return p6Sprite("lift",64,100,(t)=>{p6Box(t,0,0,64,100,P6C.steel,{seed:800,bev:2,rust:0.25,rivets:9});p6Box(t,6,8,24,90,P6C.steelW,{seed:801,bev:1,nz:0.08});p6Box(t,34,8,24,90,P6C.steelW,{seed:802,bev:1,nz:0.08});t.rect(31,8,2,90,[2,4,8]);
  for(const x of [18,46])for(let q=0;q<4;q++){t.poly([[x-6,26+q*14],[x,18+q*14],[x+6,26+q*14],[x+4,26+q*14],[x,22+q*14],[x-4,26+q*14]],[236,184,40]);}
  p6Box(t,56,40,6,12,P6C.dark,{seed:803,bev:1});t.rect(58,43,2,2,[60,255,130]);},(g)=>{p6Label(g,"LIFT",24,2,"#e8e0a0",4);});}
function p6RangeDraw(){if(room!=="slab")return;const g=C2_FLOOR,x=1330;if(x<camX-40||x>camX+232)return;const S=p6S();ctx.drawImage(p6SprLift(),0,0,64,100,x-16,g-50,32,50);glow(x,g-20,26,S.up?"60,255,130":"255,160,60",0.3);
  {const rx=1250;ctx.drawImage(p6SprRack(),0,0,34,64,rx-8.5,g-32,17,32);glow(rx,g-18,14,"120,255,120",0.22);}}
{const _u=c7Use;c7Use=function(e){if(room==="slab"&&e.id==="c5_llift"){if(C3.cut||C3.task)return!0;const S=p6S();if(!S.up){$sx("locked");toast("<b>MAINTENANCE LIFT.</b> It's locked until you have something to fight with. Build the new weapon first.",3400);return!0;}c2Save("slab");S.from="lab";c7Go("dome","lab");return!0;}return _u(e);};}
rooms.slab.ints.push({id:"c5_llift",x:1330,r:0,label:"MAINTENANCE LIFT"});
/* ---------------- the weapon, held in both hands, at the game's own pixel size ---------------- */
const P6H={};
function p6HeldSpr(k){if(P6H[k])return P6H[k];const sp=p6WeaponSprite(k),bb={gusher:[0,2,172,64],sweeper:[0,6,152,64],hypervex:[0,0,176,62]}[k],w=64,h=Math.max(10,Math.round(w*bb[3]/bb[2])),c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.imageSmoothingEnabled=!0;g.imageSmoothingQuality="high";g.drawImage(sp,bb[0],bb[1],bb[2],bb[3],0,0,w,h);
  const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){d[i+3]=d[i+3]>110?255:0;}g.putImageData(im,0,0);return(P6H[k]=c);}
function p6HeldDraw(){const P=c7S().p6;if(!P||!P.up||!hasGun||C3.cut||P6.hide||player.punch>0||modal)return;
  const sp=p6HeldSpr(P.up),f=player.face,W=sp.width/2,H=sp.height/2,hx=player.x+f*7,cy=player.y-18-(player.climb?0:0),
    skin=(()=>{try{return q.sk[playerLook.sk][1];}catch(e){return"#d8a070";}})(),shirt=(()=>{try{return q.oc[playerLook.oc][1];}catch(e){return"#3a5a9a";}})();
  ctx.save();ctx.translate(hx,cy);ctx.scale(f,1);
  const fx=W*0.46,fy=H*0.18;ctx.strokeStyle=shirt;ctx.lineWidth=1.6;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-3,-8);ctx.lineTo(fx-2,fy+1);ctx.stroke();
  ctx.drawImage(sp,0,0,sp.width,sp.height,-W*0.3,-H*0.5,W,H);
  ctx.fillStyle=skin;ctx.fillRect(fx-1.5,fy-1,3,3);ctx.fillStyle="rgba(0,0,0,.25)";ctx.fillRect(fx-1.5,fy+1.2,3,0.8);
  /* the rear hand on the grip */
  ctx.fillStyle=skin;ctx.fillRect(-W*0.3+W*0.2,H*0.02,2.6,2.8);ctx.restore();}
