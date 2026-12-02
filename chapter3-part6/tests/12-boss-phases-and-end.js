const run=require("./run.js");
run(async(p,E)=>{
 await E(()=>window.__evoP6.dev("c3_wboss1"));await E(()=>window.__evoP6.step(5));
 for(let ph=1;ph<=3;ph++){
  await E(()=>{const B=window.__evoP6.Z().B;window.__evoP6.eval("p6BossHit(P6Z.B,9999,{})");});
  const st=await E(()=>window.__evoP6.Z().B.st+" ph"+window.__evoP6.Z().B.phase);console.log("after kill",ph,st);
  await E(()=>window.__evoP6.step(400));
  console.log(" ->",await E(()=>window.__evoP6.Z().B.st+" ph"+window.__evoP6.Z().B.phase+" hp"+Math.round(window.__evoP6.Z().B.hp)+" plats "+window.__evoP6.Z().pl.length));
 }
 await p.waitForTimeout(1500);
 console.log("end card",await p.evaluate(()=>{const e=document.querySelector("#p6End");return !!e&&!e.hidden}),await E(()=>JSON.stringify({boss:window.__evoP6.S().boss,inv:window.__evoP6.eval("inv").slice(-2)})));
 await p.screenshot({path:"zend.png"});
});
