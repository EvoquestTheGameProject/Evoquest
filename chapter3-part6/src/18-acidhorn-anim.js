/* ======================= ACIDHORN: A HEAVIER, LIVELIER WALK =======================
   p6ZPoseStep (14-boss-fx) eases the pose toward a target every frame. This layer adds motion on top of it as short-lived offsets, applied
   only while he is drawn, so they never feed back into that easing:
     - walking: a longer stride, feet that lift high on the swing and plant flat, the body rolling forward and back with each push,
       a head that nods twice per stride a little behind the legs, the tendril lagging, a squash on every footfall;
     - standing: a slow weight shift from side to side and, every few seconds, a snort that throws his head and blows acid vapour. */
const P6AW={w:0,sn:0,snT:0};
function p6AWalking(B){return B.st==="idle"&&Math.abs(B.x-(B.lx==null?B.x:B.lx))>0.05;}
{const _p=p6ZPoseStep;p6ZPoseStep=function(B){_p(B);const walk=p6AWalking(B);P6AW.w+=((walk?1:0)-P6AW.w)*0.12;
  /* the snort: only when he is standing still and calm */
  if(B.st==="idle"&&!walk&&P6AW.sn<=0&&++P6AW.snT>230+((B.x|0)%60)){P6AW.snT=0;P6AW.sn=34;}
  if(P6AW.sn>0){P6AW.sn--;if(B.st!=="idle"||walk)P6AW.sn=0;
    if(P6AW.sn===20){const w=p6picWorld(B,10,104),f=B.face,hot=B.phase>=2;
      for(let k=0;k<7;k++)parts.push({x:w[0],y:w[1],vx:f*(0.5+Math.random()*0.9),vy:(Math.random()-0.6)*0.5,g:-0.012,life:24+Math.random()*14|0,c:hot?"rgba(170,255,110,.55)":"rgba(190,200,170,.5)",s:1.5});
    }}};}
/* the offsets of the moment, from the gait phase */
function p6AOffsets(B){const w=P6AW.w,g=B.gait||0,T=P6Z.t,O={rot:0,hd:0,tail:0,sy:1,sx:1,bob:0,lg:[0,0,0,0],lift:[0,0,0,0]};
  if(w>0.01){const s=Math.sin(g),c=Math.cos(g);
    O.rot=w*0.028*Math.sin(2*g);                         /* rolls onto the front legs, then back onto the hind */
    O.hd=w*(0.07*Math.sin(2*g-0.9)+0.03);               /* nods with every step, a beat behind */
    O.tail=w*0.32*Math.sin(g-1.1);                       /* the tendril lags and swings */
    O.sy=1-w*0.022*Math.pow(Math.abs(Math.cos(2*g)),3); /* squash on each footfall */
    O.sx=1+w*0.012*Math.pow(Math.abs(Math.cos(2*g)),3);
    for(let i=0;i<4;i++){const ph=i===0||i===3?0:Math.PI,si=Math.sin(g+ph),co=Math.cos(g+ph);
      O.lg[i]=w*0.2*si;                                  /* a longer stride */
      O.lift[i]=w*3.2*Math.pow(Math.max(0,co),1.6);}}   /* lift high on the swing, plant flat on the stance */
  /* standing: a weight shift and the breath in his flanks */
  const st=1-w;if(B.st==="idle"&&st>0.01){O.rot+=st*0.01*Math.sin(T/57);O.hd+=st*0.025*Math.sin(T/57+1.2);}
  if(P6AW.sn>0){const k=P6AW.sn/34,e=Math.sin(k*Math.PI);O.hd+=-0.16*e*(P6AW.sn>20?1:-0.5);O.rot+=-0.03*e;}
  return O;}
{const _d=p6ZDrawRhino;p6ZDrawRhino=function(B){const P=B.pz;if(!P||B.st==="dead")return _d(B);
  const O=p6AOffsets(B),keep={rot:P.rot,hd:P.hd,tail:P.tail,sy:P.sy,sx:P.sx,lg:P.lg.slice(),lift:P.lift.slice()};
  P.rot+=O.rot;P.hd+=O.hd;P.tail+=O.tail;P.sy*=O.sy;P.sx*=O.sx;for(let i=0;i<4;i++){P.lg[i]+=O.lg[i];P.lift[i]+=O.lift[i];}
  try{_d(B);}finally{Object.assign(P,{rot:keep.rot,hd:keep.hd,tail:keep.tail,sy:keep.sy,sx:keep.sx});P.lg=keep.lg;P.lift=keep.lift;}};}
