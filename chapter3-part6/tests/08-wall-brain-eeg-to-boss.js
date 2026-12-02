const run=require("./run.js");
run(async(p,E)=>{
 await E(()=>window.__evoP6.dev("c3_wwall"));await E(()=>{window.__evoP6.step(5);window.__evoP6.S().wallOpen=1;window.__evoP6.eval("P6D.bar=1");window.__evoP6.player().x=100;window.__evoP6.keys().l=1;window.__evoP6.step(40);window.__evoP6.keys().l=0;});
 await p.waitForTimeout(700);console.log("room",await E(()=>window.__evoP6.room()));await E(()=>window.__evoP6.step(5));await p.screenshot({path:"br1.png"});
 // take sample
 await E(()=>{window.__evoP6.player().x=300;window.__evoP6.step(3);window.__evoP6.eval("useBuf=8");window.__evoP6.step(80)});
 console.log("sample",await E(()=>window.__evoP6.S().sample));await E(()=>window.__evoP6.eval("modal=0;document.querySelector('#gk').hidden=true"));
 await E(()=>{window.__evoP6.player().x=160;window.__evoP6.step(3);window.__evoP6.eval("useBuf=8");window.__evoP6.step(3)});await p.waitForTimeout(400);
 await p.screenshot({path:"eeg0.png"});
 const click=async(sel)=>{await p.click(sel);await p.waitForTimeout(150);};
 await click('[data-p6e="place"]');
 await click('[data-p6e="g:1"]');console.log("wrong g:",(await p.textContent("#p6eMsg")).slice(0,60));await click('[data-p6e="g:0"]');
 // electrodes: click canvas spots
 const box=await p.locator("#p6eCv").boundingBox();
 for(const [x,y] of [[150,70],[100,110],[200,110]]){await p.mouse.click(box.x+x/384*box.width,box.y+y/216*box.height);await p.waitForTimeout(120);}
 await p.screenshot({path:"eeg1.png"});
 await click('[data-p6e="next"]');
 for(let i=0;i<4;i++)await click('[data-p6e="gain+"]');await p.screenshot({path:"eeg2.png"});await click('[data-p6e="next"]');
 await click('[data-p6e="filt"]');await p.screenshot({path:"eeg3.png"});await click('[data-p6e="next"]');
 await click('[data-p6e="rec"]');await p.waitForTimeout(5000);await p.screenshot({path:"eeg4.png"});
 await click('[data-p6e="a:0"]');console.log("wrong a:",(await p.textContent("#p6eMsg")).slice(0,50));await click('[data-p6e="a:1"]');
 await p.waitForTimeout(4500);await p.screenshot({path:"eeg5.png"});
 await click('[data-p6e="done"]');
 console.log("eeg",await E(()=>window.__evoP6.S().eeg));
 await E(()=>{window.__evoP6.player().x=34;window.__evoP6.step(3);window.__evoP6.eval("useBuf=8");window.__evoP6.step(60)});await p.waitForTimeout(800);
 console.log("room",await E(()=>window.__evoP6.room()+" cut:"+(window.__evoP6.C3().cut&&window.__evoP6.C3().cut.k)));
});
