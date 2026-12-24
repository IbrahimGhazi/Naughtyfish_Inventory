import * as THREE from 'three';

const saturate=x=>Math.max(0,Math.min(1,x));
const ease=(from,to,rate,dt)=>from+(to-from)*(1-Math.exp(-rate*dt));

// Simulation and network state are untouched. The camera follows longitudinal
// load and lateral slip separately so it never inherits a vehicle's spin.
export function motion(c,dt,calm){
  const v=Math.max(0,c.vf),fraction=saturate(v/56);
  const force=saturate(.5+(v-(c.lastV??v))/Math.max(.01,dt)/90)*2-1;
  c.lastV=v;
  c.load=ease(c.load||0,c.air||calm?0:force,8,dt);
  const side=c.vx*Math.cos(c.h)-c.vz*Math.sin(c.h);
  const slip=c.dr&&v>12?Math.max(-1,Math.min(1,side/22)):0;
  c.slip=ease(c.slip||0,calm?0:slip,6,dt);
  c.velocity=ease(c.velocity||0,calm?0:fraction*fraction,5,dt);
  const firing=c.boost>0&&!calm;
  c.surge=ease(c.surge||0,firing?1:0,firing?13:5,dt);
  if(firing&&!c.burning)c.kick=1;
  c.burning=firing;
  c.kick=calm?0:Math.max(0,(c.kick||0)-dt*3.8);
}

// Single batch of tapered, radially travelling highlights. Positions are in
// clip space, so the centre of the frame stays clear even in portrait.
export function peripheral(scene,rng){
  const r=rng(806),points=[],seeds=[];
  for(let i=0;i<76;i++){
    const dx=i%2?1:-1,dy=(r()-.5)*2;
    const seed=[r(),.7+r()*.75,.33+r()*.67];
    for(const [along,edge] of [[0,0],[1,-1],[1,1]]){
      points.push(dx,dy,along);seeds.push(...seed,edge);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute('seed',new THREE.Float32BufferAttribute(seeds,4));
  const uniforms={clock:{value:0},power:{value:0},surge:{value:0},focus:{value:0}};
  const mat=new THREE.ShaderMaterial({uniforms,transparent:true,blending:THREE.AdditiveBlending,
    depthTest:false,depthWrite:false,fog:false,
    vertexShader:`
      attribute vec4 seed;
      uniform float clock,power,surge,focus;
      varying float strength;
      void main(){
        float phase=fract(seed.x+clock*seed.y);
        float head=.62+phase*phase*.64;
        float len=(.075+.235*surge)*seed.z;
        float dist=head-len*(1.-position.z);
        vec2 centre=vec2(focus,.16);
        vec2 p=mix(centre,position.xy,dist);
        p.y+=seed.w*(.0009+.0019*surge)*seed.z;
        strength=power*seed.z*position.z*smoothstep(.1,.64,phase);
        gl_Position=vec4(p,0.,1.);
      }`,
    fragmentShader:`
      varying float strength;
      uniform float surge;
      void main(){
        gl_FragColor=vec4(mix(vec3(.58,.79,1.),vec3(.43,1.,.94),surge),strength);
        #include <colorspace_fragment>
      }`});
  const streaks=new THREE.Mesh(geo,mat);
  streaks.frustumCulled=false;streaks.renderOrder=50;scene.add(streaks);
  function tick(c,dt,calm){
    const speed=c?saturate((c.vf-38)/19):0;
    streaks.visible=!!c&&!calm&&(speed>.06||c.surge>.03);
    if(!streaks.visible)return;
    uniforms.clock.value+=dt*(.7+speed*.83+c.surge*.52);
    uniforms.power.value=.14*speed+.52*c.surge;
    uniforms.surge.value=c.surge;
    uniforms.focus.value=.12*c.slip;
  }
  tick.mesh=streaks;
  return tick;
}

// Positions match the exhaust tips on each vehicle.
const outlets=[[.631,.35,-2.31],[.604,.414,-2.51],[.604,.384,-2.11],[.604,.564,-2.41],[.415,.338,-1.55],[.62,.395,-2.35]];
let jet,plasma;
export function thrusters(k,body){
  if(!jet){
    jet=new THREE.CylinderGeometry(.028,.093,1,12,6,true);
    jet.translate(0,.5,0);jet.rotateX(-Math.PI/2);
    plasma=new THREE.ShaderMaterial({
      transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,
      vertexShader:`
        varying float phase;
        void main(){
          phase=uv.y;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying float phase;
        void main(){
          vec3 colour=mix(vec3(2.8,2.5,1.7),vec3(.02,.68,2.4),smoothstep(.04,.35,phase));
          gl_FragColor=vec4(colour,pow(max(0.,1.-phase),1.42));
          #include <colorspace_fragment>
        }`});
  }
  const [x,y,z]=outlets[k];
  return [-1,1].map(side=>{
    const mesh=new THREE.Mesh(jet,plasma);
    mesh.position.set(x*side,y,z);mesh.visible=false;body.add(mesh);return mesh;
  });
}
