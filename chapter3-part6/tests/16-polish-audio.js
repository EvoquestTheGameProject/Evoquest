/* the new boss / weapon voices and room beds run without errors, the arena and growth chamber pick their own bed, the polish layers draw */
const run=require("./run.js");
run(async(p,E)=>{
 await p.mouse.click(480,270);await p.keyboard.press("Space");await E(()=>{window.SFX&&window.SFX.p("click");});await p.waitForTimeout(500);
 const r=await E(()=>{const S=window.SFX._S,R=window.SFX._ROOMS,out={};const names=["p6step","p6roar","p6charge","p6spit","p6slam","p6stun","p6hit","p6pop","p6die","p6phase","p6splash","p6gusher","p6sweeper","p6hyper"];
  out.missing=names.filter((n)=>typeof S[n]!=="function");
  out.beds=["p6_boss","p6_boss:ph1","p6_boss:ph2","p6_boss:ph3","p6_brain"].filter((k)=>!R[k]);
  const ac=window.SFX._ready();out.thrown=[];if(!ac)out.thrown.push("no audio context");
  for(const n of names){try{S[n](ac);}catch(e){out.thrown.push(n+": "+e.message);}}
  return out;});
 console.log("missing voices:",JSON.stringify(r.missing),"missing beds:",JSON.stringify(r.beds),"threw:",JSON.stringify(r.thrown));
 if(r.missing.length||r.beds.length||r.thrown.length)throw new Error("audio patch broken");
 for(const [d,key] of [["c3_wboss1","p6_boss"],["c3_wbrain","p6_brain"],["c3_wdome2","p6_dome"],["c3_wlab2","lab"]]){
  await E((d)=>{window.__evoP6.dev(d);window.__evoP6.step(120);},d);await p.waitForTimeout(500);
  const k=await E(()=>window.__evoRoom());const b=await E(()=>window.__evoBoss&&window.__evoBoss());console.log(d,"-> bed",k,"boss",b);
  if(k!==key)throw new Error("expected bed "+key+" got "+k);
 }
 /* fire each blaster: a muzzle flash is queued and nothing throws */
 for(const w of ["c3_wgusher","c3_wsweeper","c3_whyper"]){
  await E((w)=>{window.__evoP6.dev(w);window.__evoP6.step(30);window.__evoP6.eval("ammo=6");},w);
  const n=await E(()=>{const Z=window.__evoP6;Z.eval("p6WFire()");Z.step(2);return Z.eval("P6V.mz.length");});console.log(w,"muzzle flashes",n);if(!(n>=1))throw new Error("no muzzle flash for "+w);
 }
});
