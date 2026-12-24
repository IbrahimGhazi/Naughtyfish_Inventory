// Project the moving vehicle's hull into the eye-to-driver frame. Use the
// actual camera position, including the starting orbit and rear-view mode.
const height=[1.23,1.44,1.59,2.24,2.11,3.54];
const length=[2.34,2.5,2.15,2.54,1.62,2.43];
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
export function sightline(eye,player,c){
  if(c===player)return 1;
  const dx=player.x-eye.x,dz=player.z-eye.z;
  const len=Math.max(.01,Math.hypot(dx,dz));
  const x=c.x-eye.x,z=c.z-eye.z;
  const depth=(x*dx+z*dz)/len;
  if(depth>len+.2||depth< -3)return 1;
  const yaw=c.m?.o.rotation.y??c.h;
  const forward=Math.abs((dx*Math.sin(yaw)+dz*Math.cos(yaw))/len);
  const side=Math.sqrt(Math.max(0,1-forward*forward));
  const halfWidth=c.k===4?.87:1.02;
  const span=forward*halfWidth+side*length[c.k];
  const reach=forward*length[c.k]+side*halfWidth;
  if(depth+reach<.15)return 1;
  const t=Math.min(1,(depth+reach)/len);
  const lateral=Math.abs(x*dz-z*dx)/len;
  const horizontal=smooth((lateral-span-.55*t)/.8);
  const low=eye.y+(player.y+.18-eye.y)*t;
  const high=eye.y+(player.y+height[player.k]-eye.y)*Math.max(0,(depth-reach)/len);
  const vertical=smooth(Math.max(low-c.y-height[c.k],c.y-high)/.58);
  const clear=smooth((depth-len+1.42)/1.45);
  return Math.max(horizontal,vertical,clear);
}

// The countdown prepares one of each variant. Other drivers share the
// compiled programs but keep independent opacity when they pass the camera.
export function fadeParts(c){
  if(c.ghost)return c.ghost;
  const {body,wheels,jets,cover}=c.m;
  const parts=[...body.children.filter(part=>part!==cover&&!jets.includes(part)),...wheels.map(w=>w.children[0])];
  c.ghost=parts.map(mesh=>{
    const original=mesh.material,fade=original.clone();
    fade.onBeforeCompile=original.onBeforeCompile;
    fade.transparent=true;
    fade.depthWrite=false;
    return {mesh,original,fade,order:mesh.renderOrder};
  });
  return c.ghost;
}

// Shared paint must stay opaque on the player and all other drivers.
// Only a partially occluding car needs temporary transparent materials.
export function clearView(camera,player,cars){
  for(const c of cars){
    const {o,jets,sh,cover,shell}=c.m;
    const alpha=sightline(camera.position,player,c);
    c.visibility=alpha;
    o.visible=alpha>.025;
    cover.visible=o.visible&&alpha<1;
    if(!o.visible)continue;
    if(alpha<1){
      cover.geometry=shell.geometry;
      fadeParts(c);
      for(const {mesh,original,fade} of c.ghost){
        fade.opacity=original.opacity*alpha*alpha;
        mesh.renderOrder=3;
        mesh.material=fade;
      }
      c.m.shell.castShadow=false;
      c.m.po.visible=false;
      c.m.cs.visible=false;
      sh.visible=false;
      for(const jet of jets)jet.visible=false;
    }else if(c.ghost){
      for(const {mesh,original,order} of c.ghost){
        mesh.renderOrder=order;
        mesh.material=original;
      }
      c.m.po.visible=!!c.m.lamps;
    }
  }
}

// Positive for boost, negative for braking. An absent night flag on a daytime
// route must resolve to zero since Three.js only culls an exact false flag.
export function roadLight(c,night,calm){
  if(c.air||calm)return 0;
  if(c.surge>.08)return c.surge*(night?.61:.4);
  return night&&c.load<-.1?c.load*.55:0;
}
