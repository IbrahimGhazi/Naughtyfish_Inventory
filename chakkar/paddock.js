export const lapLabel=n=>n+' '+(n===1?'lap':'laps');
const paint=['Crimson','Tangerine','Saffron','Emerald','Lagoon','Cobalt','Pearl','Graphite'];
const types=['Supercar','Muscle','Rally','Off-road','Rickshaw','Truck'];
const conditions=['Rain · Night','Wet · Night','Sunset','Day','Day','Night'];
const panes={circuit:'Select circuit',setup:'Race setup',friends:'Multiplayer',settings:'Driver & settings'};

export function initMenu({$,me,VEH,TRACKS,tsvg,record,clock,choose}){
  const buttons=document.querySelectorAll('[data-page]');
  const sheet=$('sheet');
  let trigger, active='race';
  function caption(i){
    const best=record(i,me.l);
    return best?`Best · ${lapLabel(me.l)} · ${clock(best)}`:conditions[i];
  }
  const card=(track,i)=>`<img src="/lib/circuits/${i}.jpg" alt="">
      <span>${tsvg(track)}</span><small>${caption(i)}</small>`;
  function page(next){
    active=next;
    buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.page===next));
    $('menu').classList.toggle('tuning',active==='garage');
    $('tuning').hidden=active!=='garage';
    $('cycle').hidden=active==='garage';
  }
  function open(key){
    if(sheet.hidden)trigger=document.activeElement;
    if(key==='circuit'){
      // Keep decoded previews in place when only the lap record changes.
      [...$('tracks').children].forEach((btn,i)=>btn.querySelector('small').textContent=caption(i));
    }
    for(const name in panes)$(name+'Pane').hidden=name!==key;
    $('sheetTitle').textContent=panes[key];
    $('err').hidden=true;
    sheet.hidden=false;
    for(const child of $('menu').children)if(child!==sheet)child.inert=true;
    sheet.firstElementChild.scrollTop=0;
    $('closeSheet').focus({preventScroll:true});
  }
  function close(){
    if(sheet.hidden)return;
    sheet.hidden=true;
    for(const child of $('menu').children)child.inert=false;
    trigger?.focus({preventScroll:true});
  }
  function escape(){
    if(!sheet.hidden)close();
    else page('race');
  }
  for(const b of buttons)b.onclick=()=>page(b.dataset.page);
  for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>open(b.dataset.open);
  for(const b of document.querySelectorAll('#closeSheet,.done'))b.onclick=close;
  sheet.onclick=e=>{if(e.target===sheet)close()};
  $('prevCar').onclick=()=>choose((me.k+VEH.length-1)%VEH.length);
  $('nextCar').onclick=()=>choose((me.k+1)%VEH.length);
  function refresh(){
    $('category').textContent=types[me.k];
    $('modelNo').textContent=`0${me.k+1} / 0${VEH.length}`;
    $('finish').textContent=paint[me.c];
    $('modelName').textContent=VEH[me.k].n;
    $('driverLabel').textContent=me.n||'Driver';
    $('steps').innerHTML=VEH.map((_,i)=>i===me.k?'<b></b>':'<i></i>').join('');
    const track=TRACKS[me.t];
    $('trackLabel').textContent=track.n;
    $('thumb').style.backgroundImage=`url('/lib/circuits/${me.t}.jpg')`;
    $('routeIcon').innerHTML=tsvg(track,false);
    const difficulty=$('diff').options[me.d].text;
    $('rules').textContent=me.b?`${lapLabel(me.l)} · ${me.b} bot${me.b===1?'':'s'} · ${difficulty}`:`${lapLabel(me.l)} · Solo`;
  }
  return {choose,paint,refresh,open,close,escape,card};
}
