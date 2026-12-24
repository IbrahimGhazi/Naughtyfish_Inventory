// Keep an independently trusted position on the loop. A bad correction must
// never move the checkpoint or credit the player with a skipped lap.
export function rememberRoad(c){
  c.safeS=c.s;
  c.safeProgress=c.prog;
}

export function onRoad(c,p,wall){
  if(!Number.isFinite(c.x+c.y+c.z+c.vx+c.vz+c.vy+c.h+c.s+c.prog+c.st))return false;
  // Allow room for launch ramps, collisions, steep changes in elevation and
  // the grid. The guard is only for a position outside the playable world.
  const dx=c.x-p.x,dz=c.z-p.z;
  return dx*dx+dz*dz<(wall+6)**2 && c.y>p.y-5 && c.y<p.y+24;
}

export function returnToRoad(c,track){
  const s=Number.isFinite(c.safeS)?c.safeS:0;
  const p=track.at(s);
  Object.assign(c,{
    x:p.x,y:p.y,z:p.z,h:p.h,s,d:0,i:Math.round(s/track.ds)%track.N,
    prog:c.safeProgress??0,vx:p.tx*8,vz:p.tz*8,vf:8,vy:0,air:false,
    dr:0,st:0,spin:0,boost:0,charge:0,inv:1.5,stuck:0,
    yaw:0,pt:0,squash:0,roll:0,load:0,lastV:8,slip:0,velocity:0,surge:0,kick:0
  });
  track.locate(c);
}
