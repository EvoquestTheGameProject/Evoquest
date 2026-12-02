const run=require("./run.js");
run(async(p,E)=>{
 const S=()=>E(()=>{const s=window.__evoP6.S();return JSON.stringify({room:window.__evoP6.room(),dis:s.dis,made:Object.keys(s.made),up:s.up,wall:s.wallOpen,sample:s.sample,eeg:s.eeg});});
 await E(()=>window.__evoP6.dev("c3_wparts"));
 await E(()=>{window.__evoP6.step(5);window.__evoP6.player().x=150;window.__evoP6.step(3);window.__evoP6.eval("useBuf=8");window.__evoP6.step(3)});await p.waitForTimeout(300);
 await p.screenshot({path:"ws0.png"});
 // wrong then right x3
 const answer=async(k)=>{await p.click('[data-p6b="ans:'+k+'"]');await p.waitForTimeout(250);};
 await answer(1);console.log("wrong:",(await p.textContent("#p6bMsg")).slice(0,70));
 await answer(0);await answer(0);await answer(0);
 await p.screenshot({path:"ws1.png"});
 console.log(await S());
 await p.click('[data-p6b="choose"]');await p.waitForTimeout(300);await p.click('[data-p6k="gusher"]');await p.click("#p6pkGo");
 await E(()=>{for(let i=0;i<800;i++)window.__evoP6.step(1)});await E(()=>window.__evoP6.eval("modal=0;document.querySelector('#gk').hidden=true"));
 console.log("built",await S());
 // lift
 await E(()=>{window.__evoP6.player().x=1330;window.__evoP6.step(3);window.__evoP6.eval("useBuf=8");window.__evoP6.step(3)});
 await E(()=>{for(let i=0;i<60;i++)window.__evoP6.step(1)});await p.waitForTimeout(800);
 console.log("lift",await S());
});
