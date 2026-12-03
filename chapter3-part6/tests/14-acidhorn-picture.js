/* the picture-based Acidhorn: draws in every phase and every state without errors; the screenshots (tests/ah/) show the animation */
const run=require("./run.js");const fs=require("fs");
run(async(p,E)=>{let shotFirst=1,shotFirst0=1;
 fs.mkdirSync(__dirname+"/ah",{recursive:true});
 for(const ph of [1,2,3]){shotFirst=1;shotFirst0=1;
  await E((ph)=>{window.__evoP6.dev("c3_wboss"+ph);},ph);await p.waitForTimeout(500);
  await E(()=>{window.__evoP6.eval("hp=5;invuln=99999");window.__evoP6.step(60);});
  const shot=async(n)=>{await E((n)=>{const Z=window.__evoP6,B=Z.Z().B;Z.player().x=Math.max(40,B.x-120);Z.eval("hp=5;invuln=99999");Z.step(n);},shotFirst?100:3);shotFirst=0;await p.waitForTimeout(shotFirst0?1800:120);shotFirst0=0;await p.screenshot({path:__dirname+"/ah/ph"+ph+"_"+n+".png"});};
  await shot("idle");
  for(const st of ["charge","stun","tele","stomp","spit","summon"]){
   await E((st)=>{const B=window.__evoP6.Z().B;B.st=st;B.t=0;B.wait=200;window.__evoP6.step(14);return B.st;},st);
   await shot(st);
  }
  await E(()=>window.__evoP6.eval("P6Z.B.st='idle';P6Z.B.wait=400"));
 }
});
