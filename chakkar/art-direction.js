// Shared detail meshes. All opaque parts are baked into the game's existing
// vertex-colour batches so the number of draw calls per vehicle stays constant.
export function wheelDetail(kit, geo, style) {
  const {cyl, tor, box} = geo;
  const pi = Math.PI;
  const spokes=[5,6,8][style],finish=['#c5cbd9','#f7c57b','#969da3'][style];
  if(style===2)for(let i=0;i<28;i++){
    const a=i*pi/14;
    kit.add(box(.91,.061,.145),'#15181f',0,.99*Math.cos(a),.99*Math.sin(a),a);
  }
  const face = (shape, colour, x) => kit.add(shape, colour, x, 0, 0, 0, 0, pi/2);
  face(cyl(1,1,.94,36), '#111317', 0);
  for (const side of [-1,1]) {
    const ring = (r,t,c,x) => kit.add(tor(r,t,36),c,side*x,0,0,0,pi/2);
    ring(.94,.06,'#14171c',.47);
    ring(.82,.012,'#282a30',.507);
    face(cyl(.77,.77,.04,32),'#0a0c11',side*.5);
    face(cyl(.61,.61,.04,32),'#454852',side*.52);
    ring(.55,.015,'#606371',.54);
    ring(.74,.023,'#a2a8b5',.55);
    ring(.68,.026,'#313746',.55);
    for (let i=0;i<spokes;i++) {
      const a=i*2*pi/spokes;
      for (const d of (style?[0]:[-1,1])) {
        const y=Math.cos(a+d*.19), z=Math.sin(a+d*.19);
        kit.add(box(.064,.63,style?.119:.068),finish,side*.58,y*.42,z*.42,a+d*.27);
        kit.add(box(.02,.58,.033),'#434a54',side*.612,y*.42,z*.42,a+d*.27);
      }
      kit.add(cyl(.027,.027,.04,6),'#d6d9dc',side*.62,.135*Math.cos(a),.135*Math.sin(a),0,0,pi/2);
    }
    face(cyl(.19,.19,.11,16),'#282932',side*.56);
    face(cyl(.082,.082,.03,12),'#f9b438',side*.62);
  }
  return kit.geo();
}

export function shaheen({body, lights, tail, geo, paint, profile}) {
  const {box, cyl, tor} = geo;
  const black='#0d1016', carbon='#23262c', alloy='#a1aab2';
  const pi=Math.PI;
  // Splitter, slatted grille and hood cooling ducts.
  body.add(box(1.65,.042,.38),carbon,0,.17,2.095);
  body.add(box(1.49,.16,.06),black,0,.295,2.195);
  for(let i=0;i<4;i++) body.add(box(.77,.008,.035),'#54565a',0,.24+i*.033,2.226);
  body.add(box(.066,.048,.02),alloy,0,.397,2.211,0,0,pi/4);
  body.add(box(1.67,.151,.063),black,0,.674,-2.19);
  body.add(box(1.65,.23,.15),carbon,0,.355,-2.196);
  body.add(box(1.01,.046,.236),black,0,.198,-2.202);
  body.add(box(1.04,.014,.018),alloy,0,.19,-2.318);
  for(let i=-3;i<=3;i++) body.add(box(.028,.132,.32),carbon,i*.145,.266,-2.149,-.17);
  for (const d of [-1,1]) {
    // Sculpted headlight housings and twin running lights.
    body.add(box(.522,.124,.14),black,d*.57,.477,2.032,.39,d*.39);
    for (let i=0;i<2;i++) lights.add(box(.445,.017,.02),0,d*.59,.475+i*.042,2.105-i*.018,.37,d*.39);
    lights.add(box(.018,.077,.02),0,d*.80,.484,2.022,.37,d*.39);
    for(let j=0;j<4;j++) body.add(box(.17,.014,.047),carbon,d*.38,.734+j*.024,1.44-j*.084,.296);
    body.add(box(.04,.10,.32),paint,d*.727,.271,2.075,.04,d*.34);
    body.add(box(.104,.066,1.96),carbon,d*.954,.188,.04);
    body.add(box(.034,.018,1.82),alloy,d*1.008,.205,.04);
    body.add(profile([[-.85,.44],[-.52,.29],[.13,.35],[-.55,.67]],.035,0),black,d*.966,0,0);
    for(let j=0;j<3;j++) body.add(box(.032,.019,.30),carbon,d*.987,.406+j*.056,-.444-j*.035,.22);
    body.add(box(.025,.027,.18),alloy,d*.958,.768,-.344);
    body.add(box(.30,.04,.059),carbon,d*.794,.866,.68,0,0,d*.54);
    body.add(geo.sph(.10,16),paint,d*.94,.954,.67,0,0,0,[1.19,.56,.89]);
    body.add(geo.sph(.085,12),alloy,d*.94,.952,.618,0,0,0,[1,.46,.54]);
    body.add(box(.038,.026,.38),carbon,d*.879,1.10,-2.001);
    body.add(box(.044,.11,.30),paint,d*.882,1.103,-2.043,-.11);
    // Three separated blade lights and twin recessed exhausts.
    for(let j=0;j<3;j++) {
      tail.add(box(.171,.037,.024),0,d*(.331+j*.197),.672+j*.011,-2.232,0,0,d*.055);
      tail.add(box(.023,.065,.024),0,d*(.413+j*.197),.65+j*.011,-2.232,0,0,-d*.26);
    }
    body.add(tor(.092,.018,20),alloy,d*.631,.35,-2.292);
    body.add(cyl(.086,.086,.06,20),black,d*.631,.35,-2.277,pi/2);
  }
  tail.add(box(.233,.018,.024),0,0,.98,-2.166);
}

// Combine dark window recesses, mullions, interior lighting and silhouettes in
// two texture atlases per building style. No separate geometry per window.
export function towerTextures(tex, rng) {
  const tower=[],towerL=[];
  for(let k=0;k<3;k++) {
    const cols=[10,14,8][k], rows=[18,24,16][k];
    for(const lit of [false,true]) {
      const image=tex(512,1024,(g,w,h)=>{
        const r=rng(83+k), dx=w/cols,dy=h/rows;
        const fill=(colour,...rect)=>{g.fillStyle=colour;g.fillRect(...rect)};
        fill(lit?'#000':['#435170','#353f58','#544e62'][k],0,0,w,h);
        for(let y=0;y<rows;y++){
          const occupied=r()<.36;
          const hue=['#ffd098','#9fd7ff','#fedfb8','#84a5e0'][r()*4|0];
          const row=y*dy;
          if(!lit) fill('#19202e',0,row,w,4);
          for(let x=0;x<cols;x++){
            const a=x*dx, b=row+6, u=dx-3, v=dy-10;
            const on=r()<(occupied?.75:.16), brightness=.26+r()*.58;
            const shade=r()*.48, mirror=r()>.6;
            if(lit&&!on) continue;
            g.globalAlpha=lit?brightness:1;
            fill(lit?hue:mirror?'#1f2c44':'#101929',a,b,u,v);
            fill(lit?'#181929':'#071329',a,b+v*(1-shade),u,v*shade);
            fill(lit?'#161524':'#101728',a+u*.5,b,2,v);
            if(lit){
              fill('#0a1224',a+4,b+v*.57,u*.28,v*.43);
              fill('#fff7e6',a+3,b+2,u-6,2);
            }
          }
          g.globalAlpha=1;
          if(lit && y%(k+6)===0)fill(['#247490','#916747','#553e85'][k],0,row,w,2);
        }
        for(let i=0;i<=cols;i+=k+3)fill(lit?'#000':'#778092',i*dx-3,0,5,h);
        if(lit)fill(['#40c8ee','#ffad62','#ee4984'][k],w-4,0,3,h);
      });
      (lit?towerL:tower).push(image);
    }
  }
  return {tower,towerL};
}

export function shopFronts(tex) {
  return tex(2048,512,(g)=>{
    const shops=[['KARAK','چائے','#ffc06c'],['JUGNU FM','جگنو','#83eaff'],['SITARA','ستارہ','#fb6895'],['TEZ','تیز','#9ef7c4']];
    shops.forEach(([title,urdu,colour],i)=>{
      g.save();g.translate(i*512,0);
      const fill=(c,...r)=>{g.fillStyle=c;g.fillRect(...r)};
      fill('#121627',0,0,512,512);
      fill('#050e17',12,30,488,146);
      fill(colour,16,25,480,4);
      g.fillStyle=colour;g.shadowColor=colour;g.shadowBlur=14;
      g.font='italic 800 78px Barlow, Impact, sans-serif';g.fillText(title,30,118,286);
      g.font='82px Lalezar,sans-serif';g.textAlign='right';g.fillText(urdu,478,124,150);
      g.shadowBlur=0;
      for(let j=0;j<4;j++){
        const x=21+j*120;
        const light=g.createLinearGradient(0,202,0,469);
        light.addColorStop(0,colour);light.addColorStop(.25,'#534555');light.addColorStop(1,'#191627');
        fill(light,x,202,111,290);fill('#080f23',x+48,202,5,290);
        fill('#151728',x,260,111,8);fill('#0c1224',x,364,111,58);
        for(let p=0;p<6;p++)fill('#12172b',x+7+p*16,334+p%3*5,11,32);
      }
      for(let j=0;j<18;j++)fill(j%2?colour:'#1b2133',j*28+4,162,28,36);
      g.restore();
    });
  });
}
