// Keep timing tied to simulation time. A frame skipped by the renderer should
// have no effect on the fastest lap or top speed shown after the race.
export function sampleLap(c,time,distance){
  if(c.fin||time<=0)return;
  c.peak=Math.max(c.peak||0,c.vf);
  const completed=Math.floor(c.prog/distance);
  if(completed>(c.splits||0)){
    const split=time-(c.splitAt||0);
    c.bestLap=Math.min(c.bestLap||Infinity,split);
    c.splits=completed;
    c.splitAt=time;
  }
}

export function instruments($){
  const dial=$('dial');
  const stroke=$('needleArc'),ticks=$('ticks');
  const drift=document.querySelector('#touch [data-k=drift]');
  for(let i=0;i<=40;i++){
    const line=document.createElementNS('http://www.w3.org/2000/svg','path');
    line.setAttribute('transform','rotate('+(-124+i*6.2)+' 100 100)');
    line.setAttribute('d','M100 12v'+(i%5===0?10:4));
    line.setAttribute('stroke',i>32?'#ff6368':i%5?'#a5b4bd':'#fff');
    line.setAttribute('stroke-width',i%5?1.15:2.65);
    ticks.append(line);
  }
  const readout=$('driveState');
  let last='',arc=-1;
  return function update(c,top,L,total){
    const power=Math.min(1,Math.abs(c.vf)/(top*1.3));
    const value=Math.round(power*1000);
    if(arc!==value){
      stroke.setAttribute('stroke-dashoffset',1000-value);
      $('needle').setAttribute('transform','rotate('+(-124+value*.248)+' 100 100)');
      dial.style.setProperty('--rate',value/1000);
      arc=value;
    }
    const charged=c.charge>1.7?'Super boost':c.charge>.75?'Release':c.dr?'Drift':'';
    const state=c.spin>0?'Spin':c.boost?'Boost':c.air?'Air':charged||(c.vf< -1?'Reverse':'');
    if(last!==state||readout.textContent!==state){
      readout.textContent=state;last=state;
      $('spd').classList.toggle('charged',!!c.boost||c.charge>.75);
    }
    drift.classList.toggle('ready',c.charge>.75);
    drift.style.setProperty('--charge',Math.min(1,c.charge/1.7)*360+'deg');
    const pct=Math.min(1,Math.max(0,c.prog/L/total));
    $('raceLine').firstElementChild.style.transform='scaleX('+pct.toFixed(4)+')';
  };
}
