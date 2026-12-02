/* the opening cutscene plays to the end, the fight uses every attack of each phase, the new animation/feedback state stays sane (no NaN poses) */
const run=require("./run.js");
run(async(p,E)=>{
 await E(()=>window.__evoP6.dev("c3_wboss1"));await p.waitForTimeout(800);
 await E(()=>{const Z=window.__evoP6;Z.eval("p6S().bint=0;c7Enter('boss')");Z.step(2);});
 console.log("intro started",await E(()=>window.__evoP6.C3().cut&&window.__evoP6.C3().cut.k));
 await E(()=>window.__evoP6.step(620));
 console.log("intro done",await E(()=>JSON.stringify({cut:window.__evoP6.C3().cut,st:window.__evoP6.Z().B.st})));
 for(let ph=1;ph<=3;ph++){
  const seen=new Set();
  for(let i=0;i<40;i++){
   await E(()=>{const Z=window.__evoP6;const B=Z.Z().B;Z.eval("hp=5;invuln=999");Z.player().x=Math.max(40,B.x-90*B.face*-1);Z.step(40);});
   seen.add(await E(()=>window.__evoP6.Z().B.st));
   const bad=await E(()=>{const P=window.__evoP6.Z().B.pz;return Object.values(P).concat(P.lg,P.lift).some((v)=>typeof v==="number"&&!isFinite(v));});
   if(bad)throw new Error("pose went NaN");
   await E(()=>window.__evoP6.eval("p6BossHit(P6Z.B,0.5,{})"));
  }
  console.log("phase",ph,[...seen].sort().join(","));
  await E(()=>window.__evoP6.eval("p6BossHit(P6Z.B,9999,{})"));await E(()=>window.__evoP6.step(300));
 }
 await p.waitForTimeout(1500);
 console.log("end card",await p.evaluate(()=>{const e=document.querySelector("#p6End");return !!e&&!e.hidden;}));
});
