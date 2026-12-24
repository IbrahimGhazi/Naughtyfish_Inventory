import * as THREE from 'three';
const pi=Math.PI;
const unit=x=>Math.min(1,Math.max(0,x));

// Periodic multiscale noise. Store three separate fields in the texture so the
// track shader samples one tile for strata, weathering and fine surface grain.
export function geology(tex,rng){
  const r=rng(897);
  const tile=tex(512,512,(g,w,h)=>{
    const image=g.createImageData(w,h);
    const f=new Float32Array(w*h);
    for(let s=8;s<=512;s*=2){
      const a=Float32Array.from({length:s*s},()=>r()-.5);
      const at=(x,y)=>a[(y%s)*s+x%s];
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        const x=i*s/w|0,y=j*s/h|0,u=i*s/w-x,v=j*s/h-y;
        const l=at(x,y)*(1-u)+at(x+1,y)*u;
        const m=at(x,y+1)*(1-u)+at(x+1,y+1)*u;
        f[j*w+i]+=(l*(1-v)+m*v)*Math.pow(8/s,.53);
      }
    }
    for(let i=0;i<w*h;i++){
      const x=i%w,y=i/w|0,warp=f[i]*9+Math.sin(x*pi/128)*3;
      const line=Math.sin((y+warp)*pi/16)+.49*Math.sin((y+warp)*pi/4);
      image.data.set([255*unit(.5+f[i]*.64),128+line*62,255*r(),255],4*i);
    }
    g.putImageData(image,0,0);
  },true);
  tile.colorSpace=THREE.NoColorSpace;
  return tile;
}

export function weathered(material,texture,mountain,cliff){
  material.customProgramCacheKey=()=> 'weather-'+mountain+'-'+cliff;
  material.onBeforeCompile=shader=>{
    shader.uniforms.stoneNoise={value:texture};
    shader.vertexShader='varying vec3 rockP,rockN;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n rockP=position;rockN=normal;');
    shader.fragmentShader='uniform sampler2D stoneNoise; varying vec3 rockP,rockN;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 dir=normalize(rockN);
      vec2 coord=${cliff?'vec2(rockP.x+.73*rockP.z,rockP.y+.048*rockP.x)':'rockP.xz'};
      vec3 broad=texture2D(stoneNoise,coord*.009).rgb;
      vec3 seams=texture2D(stoneNoise,coord*.039+.06*broad.r).rgb;
      vec3 grit=texture2D(stoneNoise,coord*.19).rgb;
      float f=broad.r*.63+seams.r*.26+grit.r*.11;
      float slope=1.-abs(dir.y);
      ${mountain?cliff?`
        float cap=smoothstep(192.,235.,rockP.y+92.*(broad.r-.5)+36.*seams.r-76.*slope);
        float chute=smoothstep(.21,.64,slope+.68*(.48-f));
        vec3 slate=mix(vec3(.046,.081,.14),vec3(.32,.405,.456),f);
        diffuseColor.rgb=mix(slate*(1.-.62*chute),vec3(.82,.91,.99),cap*(1.-.7*chute));
      `:`
        vec3 meadow=mix(vec3(.043,.092,.025),vec3(.407,.389,.107),smoothstep(.23,.78,f));
        vec3 crags=mix(vec3(.054,.073,.084),vec3(.33,.32,.26),seams.r);
        float outcrop=smoothstep(.35,.61,slope*.96+f*.54+smoothstep(39.,122.,rockP.y)*.32);
        diffuseColor.rgb=mix(meadow,crags,outcrop);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.96,1.),smoothstep(102.,143.,rockP.y+f*34.-slope*28.));
      `:`
        float layer=seams.g*.64+broad.g*.36;
        diffuseColor.rgb*=vec3(.6,.48,.37)+f*.61+layer*vec3(.34,.47,.62);
        diffuseColor.rgb*=.8+.29*smoothstep(.18,.42,layer);
        ${cliff?`
          // Vertical erosion cuts across horizontal bands in the sandstone.
          float flutes=texture2D(stoneNoise,coord*vec2(.036,.0025)+.014*seams.r).r;
          float cracks=smoothstep(.51,.72,flutes+.16*(.5-grit.r))*smoothstep(.38,.87,slope);
          float ledge=sin(.92*rockP.y+3.1*broad.r+1.32*f);
          diffuseColor.rgb*=1.-.48*cracks-.17*smoothstep(.72,1.,ledge);
        `:''}
      `}
      diffuseColor.rgb*=.64+.49*grit.r+.22*grit.b;
    `);
  };
  return material;
}

// Alpine fir branches, with translucent gaps between needles. Three crossed
// sections keep a volume when entering a corner. The near pines are solid meshes.
export function firMap(tex,rng){
  const r=rng(71);
  return tex(256,512,g=>{
    function twig(x,y,dx,dy,width,tint){
      g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);
      g.strokeStyle=tint;g.lineWidth=width;g.stroke();
    }
    twig(128,512,0,-487,7,'#553527');
    for(let n=0;n<95;n++){
      const f=n/95,y=431-418*f;
      const size=(1-f*.84)*(64+r()*54);
      for(const d of [-1,1]){
        const x=128+(r()-.5)*8,dy=(r()*64-3)*(1-f);
        const tint=['#183729','#204d36','#2e5836','#356242'][n%4];
        twig(x,y,size*d,dy,4,tint);
        for(let j=0;j<23;j++){
          const t=r(),a=x+t*size*d,b=y+t*dy;
          const span=(1-t*.7)*(1-f*.68)*(r()*28+18);
          twig(a,b,d*span*.28,span,3.4,tint);
          twig(a,b,d*span*.21,-span*.58,2.7,'#508052');
          for(let m=0;m<5;m++)twig(a+d*span*.19*m/4,b+span*m/5,d*(3+r()*10),-3-r()*8,2,tint);
        }
      }
    }
  });
}

export function treeLine({t,gh,inst,mat4,rng,geo,T,occupied}){
  const r=rng(851),fir=[],grasses=[],boulders=[];
  for(let j=0;j<185;j++){
    const d=j%2?1:-1,site=t.at(r()*t.L,d*(t.wall+12+139*r()));
    for(let n=0;n<12;n++){
      const x=site.x+(r()-.5)*46,z=site.z+(r()-.5)*46;
      const y=gh(x,z),h=6+r()*13,dist=t.dist(x,z)[0]-t.wall;
      if(y<0||y>105||dist<7||occupied(x,z))continue;
      const rot=r()*pi,s=h*(.33+.21*r()),tone=new THREE.Color().setHSL(.19+r()*.13,.22,.29+r()*.27);
      for(let k=0;k<2;k++)fir.push({m:mat4(x,y+h*.36,z,0,rot+k*pi*.5,0,[s,h,1]),c:tone});
    }
  }
  for(let j=0;j<920;j++){
    const side=j%2?1:-1;
    const q=t.at(r()*t.L,side*(t.wall+3+r()*31));
    if(t.dist(q.x,q.z)[0]<t.wall+3)continue;
    const y=gh(q.x,q.z);
    if(y<0)continue;
    const scale=r()*1.7+.45;
    if(r()<.18)boulders.push({m:mat4(q.x,y-.27,q.z,.3,r()*pi,.21,[scale*1.7,scale*1.1,scale]),c:r()>.5?'#646459':'#575d54'});
    else grasses.push({m:mat4(q.x,y-.19,q.z,0,r()*pi,0,scale),c:r()>.4?'#83913c':'#bb9839'});
  }
  const blades=[];
  for(let j=0;j<15;j++){
    const x=r()*1.8-.9,z=r()*1.8-.9;
    blades.push(x,0,z,x+.135,0,z+.1,x+.21,.32+r()*.74,z+.12);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(blades,3));g.computeVertexNormals();
  inst(g,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),grasses,0);
  inst(new THREE.DodecahedronGeometry(1),new THREE.MeshStandardMaterial({map:T.stone,flatShading:true}),boulders,0);
  inst(geo.pl(1,1),new THREE.MeshBasicMaterial({map:T.firs,alphaTest:.43,side:THREE.DoubleSide}),fir,0);
}

export function litWindows(tex,rng){
  const r=rng(53);
  return tex(768,768,g=>{
    g.fillStyle='#000';g.fillRect(0,0,768,768);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      if(r()<.21)continue;
      const x=i*192+96,y=j*192+70;
      const glow=g.createLinearGradient(x,y-39,x,y+78);
      glow.addColorStop(0,r()>.6?'#f4b866':'#ffdba1');
      glow.addColorStop(1,'#8b3925');
      g.fillStyle=glow;g.beginPath();g.arc(x,y,39,pi,2*pi);g.lineTo(x+39,y+80);g.lineTo(x-39,y+80);g.fill();
      g.fillStyle='#100906';g.fillRect(x-3,y-41,6,126);g.fillRect(x-43,y-4,86,6);
      for(let k=0;k<7;k++)g.fillRect(x-40+k*13,y+46,4,37);
      g.fillRect(x-45,y+41,90,7);
    }
  });
}
