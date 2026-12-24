// 5 = manual best, 4 = auto with reflections, 3 = no mirror, 2 = smooth,
// 1 = tighter pixel budget, 0 = direct render with no post-processing.
export const initialTier=choice=>choice===1?5:choice===2?2:4;

export function renderPlan(width,height,dpr,mobile,tier){
  if(![width,height].every(n=>Number.isFinite(n)&&n>=1))return null;
  const scale=mobile?[.8,1,1.18,1.38,1.55,2]:[.8,1,1.25,1.5,2,2];
  // A DPR limit alone still permits enormous buffers on iPad and 5K displays.
  const pixels=mobile?[420,520,650,900,1200,2500]:[900,1250,1800,2650,3750,9000];
  const ratio=Math.min(dpr||1,scale[tier],Math.sqrt(pixels[tier]*1000/(width*height)));
  return {
    ratio, samples:tier===5?4:0,
    mirror:tier>=4?(tier===5?.5:mobile?.36:.43):0,
    shadows:mobile?1024:2048,
    glow:tier>=3? (tier===5?.5:mobile?.35:.42):0
  };
}

// Use wall time instead of waiting 110 frames on devices already struggling.
// One shader compilation, app switch or resize must not reduce quality.
// Hold a downgrade for the race to avoid resizing buffers on every bend.
export function frameBudget(){
  let elapsed=0,count=0,late=0,slow=0,settle=0;
  function reset(delay=0){elapsed=count=late=slow=0;settle=delay}
  function sample(seconds,tier){
    if(seconds<=0||seconds>.25||!Number.isFinite(seconds))return tier;
    if(settle>0){settle-=seconds;return tier}
    elapsed+=seconds;count++;
    if(seconds>.021)late++;
    if(seconds>.039)slow++;
    if(elapsed<.78||count<8)return tier;
    const struggling=slow>=count*.35;
    const capped=Math.abs(elapsed/count-1/30)<.0018&&late>=count*.94&&slow<count*.05;
    const lower=struggling||(!capped&&late>=count*.23);
    // A stable 30 Hz can be a display cap. Keep a useful tier instead of
    // dropping all the way to the fallback and jumping back to maximum.
    const next=capped?Math.min(tier,3):lower?Math.max(0,tier-(struggling&&tier>2?2:1)):tier;
    reset(next===tier?0:.45);
    return next;
  }
  return {sample,reset};
}

// A recent complete second of displayed frame intervals. Never use the
// simulation delta, which is clamped and can hide long stalls.
export function frameMeter(){
  let elapsed=0,count=0;
  function reset(){elapsed=count=0}
  function sample(seconds){
    if(!Number.isFinite(seconds)||seconds<=0)return;
    elapsed+=seconds;count++;
    if(elapsed<.99)return;
    const fps=Math.round(count/elapsed);
    reset();
    return fps;
  }
  return {reset,sample};
}
