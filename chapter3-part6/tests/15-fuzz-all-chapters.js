/* every developer-menu jump of every chapter: start there, play 900 frames of random input, render, and make sure nothing throws or goes NaN */
const run=require("./run.js");
run(async(p,E)=>{
 const list=await E(()=>{const out=[];for(const g of window.__evoP6.eval("C3_DEVBTN"))for(const b of g[1])out.push(b[0]);return out;});
 console.log("dev entries",list.length);let bad=0;
 for(const dev of list){
  const r=await E((d)=>{const Z=window.__evoP6;let err=null,nan=false;
   try{Z.dev(d);Z.step(2);
    let seed=777;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};const k=Z.keys();
    for(let i=0;i<900;i++){if(i%20===0){k.l=rnd()<0.4?1:0;k.r=rnd()<0.5?1:0;k.u=rnd()<0.1?1:0;}
     if(rnd()<0.03)Z.eval("useBuf=8");if(rnd()<0.03)Z.eval("punchBuf=8");if(rnd()<0.03)Z.eval("shootBuf=3");if(rnd()<0.02)Z.eval("jumpBuf=8");
     if(Z.eval("dead")){try{Z.eval("document.querySelector('#gdR').click()");}catch(e){}}
     if(Z.eval("modal")){for(const e of document.querySelectorAll('.gcard,[id^=p6],[id^=c5]')){}Z.eval("modal=0");}
     Z.step(1);if(i%60===0)Z.eval("render()");}
    k.l=k.r=k.u=0;const pl=Z.player();nan=!isFinite(pl.x)||!isFinite(pl.y);
   }catch(e){err=String(e.stack).slice(0,400);}
   return{room:Z.room(),err,nan};},dev);
  if(r.err||r.nan){bad++;console.log("BAD",dev,JSON.stringify(r));}
 }
 console.log("checked",list.length,"bad",bad);
});
