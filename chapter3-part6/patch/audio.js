/* Ambient sound for the new rooms, with no rain-like hiss (the earlier "city_ruin" bed has a broadband high-pass noise that
   sounds like rain, and there is no rain here). Inserted by build.js into the audio script, next to the other ROOMS. */
module.exports=`ROOMS.p6_street=(a)=>{a.noise({f:150,v:0.1,brown:1,lfoV:[0.07,0.04]});a.noise({f:420,type:"bandpass",q:1.6,v:0.016,lfoV:[0.11,0.012]});a.osc({f:44,type:"triangle",lp:150,v:0.04,lfoV:[0.13,0.02]});a.ev(5,11,D.howl||D.rustle);a.ev(8,15,D.growl||D.creak);a.ev(6,13,D.creak||D.rustle);a.ev(3,8,D.clink||D.rustle);};
ROOMS.p6_dome=(a)=>{a.noise({f:130,v:0.07,brown:1,lfoV:[0.1,0.03]});a.noise({f:620,type:"bandpass",q:3.2,v:0.02,lfoF:[0.09,260],lfoV:[0.13,0.012]});a.osc({f:58,type:"sine",v:0.025,lfoV:[0.2,0.01]});a.ev(4,9,D.creak||D.rustle);a.ev(3,8,D.clink||D.drip);a.ev(6,13,D.drip||D.rustle);a.ev(11,20,D.clang||D.creak);};
ROOMS.p6_dark=(a)=>{a.noise({f:90,v:0.05,brown:1,lfoV:[0.06,0.02]});a.osc({f:38,type:"sine",v:0.02,lfoV:[0.08,0.01]});a.ev(2.5,6,D.drip||D.rustle);a.ev(9,18,D.creak||D.rustle);};

Object.assign(MI,{p6step:140,p6splash:90,p6pop:70,p6hit:50,p6gusher:60,p6sweeper:60,p6hyper:60,p6roar:500,p6die:800,p6phase:800,p6slam:300});
Object.assign(S,{
/* a hoof strike: a deep thud, the floor grating ringing, gravel and a wet slap of acid */
p6step:(c)=>{tone(c,{f:66,f2:27,d:0.32,v:0.24,rv:0.15});noise(c,{d:0.2,v:0.16,f:260,f2:80,brown:1});noise(c,{d:0.07,v:0.06,f:2400,f2:900,type:"bandpass",q:2.4});tone(c,{f:210,f2:120,d:0.22,v:0.025,type:"triangle",w:0.03});noise(c,{d:0.12,v:0.05,f:900,f2:350,type:"bandpass",q:1.6,w:0.06});},
/* a roar: two detuned growls, a low chest note, a rasp of breath and a wet gurgle in the throat */
p6roar:(c)=>{tone(c,{f:150,f2:58,d:1.2,v:0.08,type:"sawtooth",lp:760,lp2:240,det:18,a:0.12,rv:0.35});tone(c,{f:77,f2:36,d:1.25,v:0.09,type:"sawtooth",lp:420,det:-14,a:0.1});tone(c,{f:44,f2:28,d:1.25,v:0.15,a:0.15});noise(c,{d:1.0,v:0.06,f:3200,f2:1100,type:"bandpass",q:1.7,a:0.22,w:0.08,rv:0.3});for(let i=0;i<7;i++)tone(c,{f:210+Math.random()*130,f2:520+Math.random()*320,d:0.08,v:0.032,w:0.22+i*0.12,rv:0.2,pan:Math.random()-0.5});},
/* the charge: breath sucked in, then a rising growl and the rumble of hooves */
p6charge:(c)=>{noise(c,{d:0.5,v:0.07,f:700,f2:2600,type:"bandpass",q:2,a:0.25});tone(c,{f:90,f2:190,d:0.7,v:0.07,type:"sawtooth",lp:600,lp2:1400,det:10,a:0.3,w:0.1});noise(c,{d:0.9,v:0.1,f:140,f2:260,brown:1,a:0.3,w:0.15});tone(c,{f:38,f2:52,d:0.9,v:0.12,a:0.3,w:0.15});},
/* acid spat: a sucked-in hiss, a wet launch pop and a sizzling gurgle */
p6spit:(c)=>{noise(c,{d:0.16,v:0.05,f:1200,f2:3600,type:"bandpass",q:2.5});tone(c,{f:300,f2:760,d:0.1,v:0.07,type:"sine",w:0.06});tone(c,{f:520,f2:180,d:0.22,v:0.05,type:"sawtooth",lp:1300,w:0.08});for(let i=0;i<4;i++)tone(c,{f:280+Math.random()*300,f2:700+Math.random()*500,d:0.06,v:0.03,w:0.14+i*0.07,pan:Math.random()-0.5});noise(c,{d:0.35,v:0.03,f:5200,type:"highpass",w:0.15});},
/* a slam: sub boom, the crack of stone, then debris pattering down */
p6slam:(c)=>{tone(c,{f:56,f2:20,d:0.8,v:0.3,rv:0.3});noise(c,{d:0.7,v:0.26,f:280,f2:45,brown:1,rv:0.25});noise(c,{d:0.09,v:0.1,f:2800,type:"highpass"});for(let i=0;i<7;i++)tone(c,{f:900+Math.random()*1800,f2:300,d:0.05,v:0.02,w:0.12+i*0.07+Math.random()*0.05,pan:Math.random()*1.6-0.8});},
/* he crashes into a pillar and is dazed: a big smash, ringing steel and the glass of the vats */
p6stun:(c)=>{noise(c,{d:0.6,v:0.24,f:420,f2:60,brown:1,rv:0.2});tone(c,{f:80,f2:28,d:0.55,v:0.26});[1320,1980,2640].forEach((f,i)=>tone(c,{f,f2:f*0.97,d:0.5,v:0.03,w:0.02+i*0.01,rv:0.3}));for(let i=0;i<8;i++)tone(c,{f:2400+Math.random()*3000,f2:1800,d:0.04,v:0.018,w:0.1+i*0.045,pan:Math.random()*1.6-0.8});},
/* a shot lands on the boss: a meaty wet hit with a bright sizzle on top */
p6hit:(c)=>{tone(c,{f:210,f2:78,d:0.13,v:0.12});noise(c,{d:0.1,v:0.12,f:1100,f2:500});noise(c,{d:0.16,v:0.04,f:5500,type:"highpass",w:0.02});tone(c,{f:760+Math.random()*400,f2:260,d:0.07,v:0.03,w:0.03});},
/* one blister of acid bursting while he dies */
p6pop:(c)=>{tone(c,{f:190+Math.random()*120,f2:640+Math.random()*300,d:0.08,v:0.07,pan:Math.random()*1.6-0.8});noise(c,{d:0.1,v:0.08,f:700,f2:260,brown:1});noise(c,{d:0.12,v:0.03,f:4800,type:"highpass",w:0.02});},
/* death: a long collapse, a gurgling hiss, then the shell shatters */
p6die:(c)=>{noise(c,{d:2.4,v:0.22,f:320,f2:36,brown:1,rv:0.4});tone(c,{f:170,f2:22,d:2.3,v:0.11,type:"sawtooth",lp:620,lp2:70,rv:0.3,det:14});tone(c,{f:46,f2:20,d:2.4,v:0.16});for(let i=0;i<9;i++)tone(c,{f:200+Math.random()*200,f2:800+Math.random()*500,d:0.09,v:0.04,w:0.2+i*0.17,pan:Math.random()*1.6-0.8});noise(c,{d:1.4,v:0.05,f:5200,f2:2400,type:"highpass",w:0.3});[2093,2637,3136].forEach((f,i)=>tone(c,{f,f2:f*0.9,d:0.7,v:0.03,w:1.7+i*0.05,rv:0.4}));},
/* a new phase: the whole machine screams up in pitch, then a thunderclap */
p6phase:(c)=>{tone(c,{f:60,f2:420,d:1.1,v:0.08,type:"sawtooth",lp:500,lp2:2600,a:0.5,det:20,rv:0.3});tone(c,{f:120,f2:840,d:1.1,v:0.04,type:"square",lp:1800,a:0.6});noise(c,{d:1.1,v:0.08,f:500,f2:4200,type:"bandpass",q:1.4,a:0.6});noise(c,{d:0.9,v:0.28,f:240,f2:40,brown:1,w:1.0,rv:0.4});tone(c,{f:52,f2:18,d:0.9,v:0.28,w:1.0});},
/* acid dripping onto the floor */
p6splash:(c)=>{tone(c,{f:1400+Math.random()*600,f2:420,d:0.07,v:0.035,rv:0.5,pan:Math.random()*1.6-0.8});noise(c,{d:0.05,v:0.02,f:3800,type:"bandpass",q:3});},
/* the three upgraded blasters */
p6gusher:(c)=>{tone(c,{f:520,f2:110,d:0.22,v:0.1,type:"sawtooth",lp:2200,lp2:300,rv:0.2});tone(c,{f:92,f2:34,d:0.22,v:0.15});noise(c,{d:0.14,v:0.09,f:1500,f2:420,type:"bandpass",q:1.1});for(let i=0;i<3;i++)tone(c,{f:300+Math.random()*200,f2:700,d:0.06,v:0.035,w:0.05+i*0.05});},
p6sweeper:(c)=>{noise(c,{d:0.32,v:0.07,f:5400,f2:1800,type:"bandpass",q:1.3});tone(c,{f:150,f2:70,d:0.34,v:0.1,type:"square",lp:700});for(let i=0;i<6;i++)tone(c,{f:1800+Math.random()*2200,f2:900,d:0.03,v:0.025,w:0.04+i*0.04,pan:Math.random()*1.6-0.8});},
p6hyper:(c)=>{tone(c,{f:2600,f2:240,d:0.2,v:0.07,type:"sawtooth",lp:5200,lp2:600});tone(c,{f:1300,f2:90,d:0.26,v:0.05,type:"square",lp:2600,w:0.01});noise(c,{d:0.1,v:0.1,f:6000,type:"highpass"});tone(c,{f:70,f2:30,d:0.2,v:0.14});tone(c,{f:3400,f2:3400,d:0.16,v:0.015,w:0.1,rv:0.5});},
});
/* the arena of Acidhorn: a deep drone, bubbling acid, a dripping roof and far-off clanging; the bed gets angrier each phase */
ROOMS.p6_boss=(a)=>{a.noise({f:110,v:0.09,brown:1,lfoV:[0.08,0.03]});a.noise({f:720,type:"bandpass",q:2.4,v:0.014,lfoF:[0.07,260],lfoV:[0.12,0.01]});a.osc({f:41,type:"sine",v:0.04,lfoV:[0.11,0.015]});a.osc({f:61,type:"triangle",lp:200,v:0.012,lfoV:[0.17,0.008]});a.ev(0.6,1.8,D.bubble);a.ev(2.5,7,D.drip);a.ev(8,16,D.creak||D.rustle);a.ev(10,20,D.clang||D.creak);};
ROOMS["p6_boss:ph1"]=(a)=>ROOMS.p6_boss(a);
ROOMS["p6_boss:ph2"]=(a)=>{ROOMS.p6_boss(a);a.osc({f:55,type:"sawtooth",lp:260,v:0.02,lfoV:[0.3,0.012]});a.ev(2.5,6,D.zap||D.bubble);a.ev(0.5,1.3,D.bubble);};
ROOMS["p6_boss:ph3"]=(a)=>{ROOMS["p6_boss:ph2"](a);a.noise({f:2600,type:"bandpass",q:1.1,v:0.012,lfoV:[0.5,0.01]});a.osc({f:82,type:"sawtooth",lp:300,v:0.016,lfoV:[0.45,0.012]});a.ev(1.2,3,D.zap||D.bubble);};
/* the growth chamber: a slow heartbeat, a wet hum, bubbling and the crackle of the machine */
ROOMS.p6_brain=(a)=>{a.noise({f:120,v:0.07,brown:1,lfoV:[0.09,0.03]});a.osc({f:50,type:"sine",v:0.045,lfoV:[0.9,0.03]});a.osc({f:200,type:"triangle",lp:420,v:0.01,lfoV:[0.13,0.008]});a.ev(0.9,1.05,(c,o)=>{tone(c,{f:62,f2:34,d:0.16,v:0.12,rv:0.15,...o});tone(c,{f:56,f2:30,d:0.2,v:0.09,w:0.21,rv:0.15,...o});});a.ev(1.5,4,D.bubble);a.ev(6,12,D.zap||D.drip);};
`;
