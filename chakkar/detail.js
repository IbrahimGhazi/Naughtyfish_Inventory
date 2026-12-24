import * as THREE from 'three';

const sides=[-1,1],pi=Math.PI;
const graphite='#161a22',carbon='#090d13',chrome='#ced9e4',brass='#ffbd50',ruby='#a21421';

// Rounded stamping with normals that continue smoothly around each lip.
function casting(w,h,d,r){
  const shape=new THREE.BoxGeometry(w,h,d,3,3,3);
  const p=shape.attributes.position,n=shape.attributes.normal;
  const v=new THREE.Vector3(),a=new THREE.Vector3();
  r=Math.min(r,w*.49,h*.49,d*.49);
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    for(const [axis,half] of [['x',w/2],['y',h/2],['z',d/2]]){
      a[axis]=Math.sign(v[axis])*(half-r);
      if(Math.abs(v[axis])<half*.8)v[axis]=a[axis];
    }
    v.sub(a).normalize();
    n.setXYZ(i,v.x,v.y,v.z);
    v.multiplyScalar(r).add(a);
    p.setXYZ(i,v.x,v.y,v.z);
  }
  return shape;
}

// Cab roof filigree, a hand-painted valley and paired peacocks. This atlas
// is shared across body panels, with no external textures or network requests.
export function mural(g,w,h,base){
  g.save();g.scale(w/1024,h/512);
  const rect=(c,...p)=>{g.fillStyle=c;g.fillRect(...p)};
  const oval=(x,y,a,b,angle,c)=>{
    g.beginPath();g.ellipse(x,y,a,b,angle,0,pi*2);g.fillStyle=c;g.fill();
  };
  const poly=(c,...p)=>{
    g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fillStyle=c;g.fill();
  };
  const navy='#10283c',jade='#009c8d',saffron='#ffb31e',ivory='#fff3bf',pink='#ff385f';
  rect(base,0,0,1024,512);
  for(const y of [0,428]){
    rect(navy,0,y,1024,84);
    for(let i=0;i<16;i++){
      const x=i*64;
      poly(jade,x,y+42,x+32,y+4,x+64,y+42,x+32,y+80);
      oval(x+32,y+42,19,19,0,ivory);oval(x+32,y+42,12,12,0,pink);
      oval(x+32,y+42,5,5,0,saffron);
      for(const dy of [16,67])oval(x,y+dy,10,10,0,saffron);
    }
  }
  for(const y of [0,78,91,414,428,505])rect(ivory,0,y,1024,6);
  for(const [r,c] of [[220,navy],[209,saffron],[199,ivory],[191,'#5bc7ee']])oval(512,256,r,r*.88,0,c);
  g.save();g.beginPath();g.ellipse(512,256,191,168,0,0,pi*2);g.clip();
  oval(553,188,53,53,0,'#ffda46');
  poly('#306291',295,297,435,132,509,238,594,161,731,292,703,354,311,348);
  poly('#fff',379,199,435,132,481,198,451,181,444,193,430,171,411,203,403,182);
  poly(ivory,542,209,594,161,644,209,599,193,582,216,578,190);
  for(let i=0;i<4;i++){
    const x=320+i*127;
    oval(x,315,143,57,i%2?.29:-.3,i%2?'#14784d':'#3a9842');
    for(let j=0;j<3;j++)poly('#104336',x-18+j*17,291,x+j*17,217+j*18,x+17+j*17,291);
  }
  rect('#08789b',280,319,480,125);
  for(let i=0;i<27;i++)rect(i%4?'#94eae0':ivory,330+i*73%315,324+i*27%92,16+i%6*6,4);
  g.restore();
  for(const d of sides){
    g.save();g.translate(d<0?1024:0,0);g.scale(d,1);
    for(let i=0;i<9;i++){
      const angle=-1.4+i*.25,x=146+103*Math.cos(angle),y=258+120*Math.sin(angle);
      oval(x,y,69,27,angle,navy);oval(x,y,60,22,angle,jade);
      oval(x+32*Math.cos(angle),y+31*Math.sin(angle),19,15,angle,saffron);
      oval(x+32*Math.cos(angle),y+31*Math.sin(angle),10,8,angle,'#16317d');
    }
    oval(125,294,87,49,.19,ivory);oval(125,294,78,43,.19,'#0b529e');
    oval(146,281,58,25,.18,pink);oval(152,278,44,17,.18,saffron);
    for(let j=0;j<3;j++)oval(78+j*13,147-j%2*9,7,22,(j-1)*.54,saffron);
    oval(80,228,29,77,-.18,navy);oval(74,181,37,31,0,navy);
    poly(saffron,45,179,11,199,47,194);oval(65,174,10,10,0,ivory);oval(65,174,6,6,0,carbon);
    for(let i=0;i<6;i++)oval(27+i*51,377,17,14,0,i%2?ivory:saffron);
    g.restore();
  }
  g.restore();
}

// A lathed sidewall and bead replace stacked cylinders. Only the exposed
// face needs brakes, fasteners, spokes and machined lips.
export function rims(kit,geo,k){
  const {box,cyl,tor}=geo;
  const heavy=k===3||k===5,sidewall=heavy?.66:k===4?.62:.765;
  const colour=[chrome,'#f7c078','#f5eee0','#abb9be','#e9a343',chrome][k];
  const section=[[.04,-.42],[.69,-.47],[.91,-.49],[.986,-.424],[1,-.34],[1,.34],[.986,.424],[.943,.49],[.848,.526],[sidewall,.51],[sidewall-.018,.36],[0,.36]];
  const tire=new THREE.LatheGeometry(section.map(p=>new THREE.Vector2(...p)),36);
  kit.add(tire,'#17191e',0,0,0,0,0,-pi/2);
  const face=(r,w,x,c,n=28)=>kit.add(cyl(r,r,w,n),c,x,0,0,0,0,pi/2);
  const ring=(r,w,x,c)=>kit.add(tor(r,w,32),c,x,0,0,0,pi/2);
  for(let i=0;i<(heavy?32:40);i++){
    const a=i*2*pi/(heavy?32:40);
    if(heavy)kit.add(box(.88,.063,.123),graphite,0,.99*Math.cos(a),.99*Math.sin(a),a,.18);
    if(i%10<5)kit.add(box(.022,.044,.065),'#747476',.521,.852*Math.cos(a),.852*Math.sin(a),a);
  }
  face(sidewall,.047,.446,carbon);ring(sidewall,.022,.528,colour);
  const rotor=sidewall*.78;
  face(rotor,.025,.483,'#777b81');ring(rotor*.86,.013,.502,chrome);
  for(let i=0;i<22;i++){
    const a=i*pi/11;
    kit.add(box(.017,.042,.039),carbon,.505,rotor*.89*Math.cos(a),rotor*.89*Math.sin(a),a);
  }
  const n=[5,5,12,6,8,8][k];
  for(let i=0;i<n;i++){
    const a=pi*2*i/n;
    for(const d of (k===0||k===3?[-1,1]:[0])){
      const f=a+d*.16;
      const width=[.06,.166,.067,.085,.087,.132][k];
      kit.add(box(.079,sidewall*.84,width),colour,.559,sidewall*.56*Math.cos(f),sidewall*.56*Math.sin(f),f+d*.17);
      if(!d&&k!==2)kit.add(box(.025,sidewall*.65,width*.45),graphite,.606,sidewall*.61*Math.cos(f),sidewall*.61*Math.sin(f),f);
    }
  }
  face(heavy?.279:.187,.106,.559,graphite,18);
  for(let i=0;i<6;i++)kit.add(cyl(.029,.029,.048,6),chrome,.612,.139*Math.sin(i*pi/3),.139*Math.cos(i*pi/3),0,0,pi/2);
  face(.087,.042,.614,heavy?chrome:brass,12);
  return kit.geo();
}

export function fittings({b,l,a2,a,k,paint,geo,hw,car,bar}){
  const {box,cyl,tor,pl,sph}=geo;
  const band=(w,h,d,r,colour,x,y,z,angle=0,yaw=0)=>b.add(casting(w,h,d,r),colour,x,y,z,angle,yaw);
  if(k===4){
    // Curved stamped nose, grille, fork, headlight visor and roof bows.
    band(1.54,.171,2.54,.077,'#e3a52b',0,1.946,-.318,.019);
    band(1.401,.55,.4,.177,paint,0,.747,1.186,.45);
    band(1.45,.134,.204,.059,chrome,0,.493,1.445);
    band(1.215,.141,.093,.041,graphite,0,.609,1.438);
    for(let i=-7;i<=7;i++)b.add(box(.035,.089,.018),chrome,i*.074,.609,1.49);
    for(const d of sides){
      b.add(cyl(.067,.083,.65,10),chrome,d*.17,.48,1.136,-.11);
      b.add(cyl(.069,.069,.19,10),graphite,d*.17,.38,1.16,0,0,pi/2);
      bar([d*.56,1.22,.845],[d*.32,1.222,.851],.026,chrome);
      bar([d*.32,1.222,.851],[d*.08,1.49,.792],.016,graphite);
      band(.096,.381,1.07,.041,paint,d*.73,.88,-.84);
      for(const y of [.688,1.068,1.797])bar([d*.78,y,-1.47],[d*.78,y,-.312],.022,brass);
      for(const z of [-1.38,-.47])bar([d*.758,1.03,z],[d*.758,1.859,z],.03,chrome);
      for(const y of [.655,.767]){
        b.add(cyl(.077,.077,.06,12),graphite,d*.57,y,-1.54,pi/2);
        a2.add(tor(.051,.017,12),0,d*.57,y,-1.582);
      }
      band(.16,.104,.148,.048,'#ff980f',d*.575,.793,1.354);
    }
    b.add(tor(.179,.031),chrome,0,.869,1.493);
    b.add(cyl(.155,.144,.08,20),graphite,0,.87,1.475,pi/2);
    l.add(tor(.128,.018),0,0,.87,1.526);
    l.add(sph(.08),0,0,.87,1.536,0,0,0,[1,1,.58]);
    band(1.41,.143,.237,.064,'#f7b637',0,1.765,.924);
    // Rolled seat piping, a stitched bench and the folding side curtains.
    band(1.33,.168,.553,.07,'#482131',0,1.035,-.835);
    band(1.29,.42,.151,.066,'#632638',0,1.263,-1.258,-.126);
    for(let j=-5;j<=5;j++)b.add(box(.012,.329,.022),'#ad6b51',j*.11,1.265,-1.18,-.126);
    bar([-.64,1.072,-.565],[.64,1.072,-.565],.016,brass);
    for(const d of sides){
      band(.048,.594,.196,.021,'#a3233c',d*.716,1.411,-1.311);
      band(.07,.052,.218,.024,brass,d*.716,1.419,-1.311);
      bar([d*.692,1.03,.743],[d*.699,1.79,.644],.022,brass);
      bar([d*.72,.592,.449],[d*.72,.592,-.367],.02,graphite);
      for(let j=0;j<6;j++)b.add(box(.031,.052,.066),brass,d*.735,.418,-.248+j*.116);
    }
    for(const y of [.353,.422])b.add(box(1.19,.023,.031),chrome,0,y,-1.54);
    a.add(pl(1.348,.479),0,0,.819,-1.569,0,pi);
    return;
  }
  if(k===5){
    // Arched cab crown, dual horns, scalloped cargo rails and rear mudflaps.
    band(1.91,.17,1.37,.07,'#0c3643',0,2.052,.759);
    band(1.975,.196,.205,.061,chrome,0,.512,2.283);
    band(1.973,.128,2.51,.061,'#675139',0,2.297,-1.05);
    a.add(pl(1.83,2.321),0,0,2.366,-1.043,-pi/2);
    a.add(pl(1.51,.531),0,0,2.616,.176,0,pi);
    for(const d of sides){
      band(.46,.238,.97,.083,paint,d*.744,1.218,1.72,.11);
      // Window gasket, brass divider, wipers, door handles and step tread.
      for(const edge of [.35,1.105])bar([d*.978,1.361,edge],[d*.978,1.985,edge],.022,brass);
      bar([d*.978,1.36,.35],[d*.978,1.36,1.105],.023,chrome);
      bar([d*.978,1.36,.88],[d*.978,1.974,.88],.014,brass);
      bar([d*.978,1.981,.35],[d*.978,1.981,1.105],.026,chrome);
      bar([d*.695,1.419,1.486],[d*.362,1.489,1.46],.018,graphite);
      bar([d*.362,1.489,1.461],[d*.147,1.777,1.365],.014,graphite);
      band(.074,.064,.219,.027,chrome,d*.937,1.265,.542);
      for(const h of [.382,.544])band(.31,.049,.706,.019,chrome,d*.911,h,.692);
      for(let j=0;j<6;j++)b.add(box(.057,.026,.03),graphite,d*1.052,.574,.412+j*.11);
      b.add(box(.054,.055,1.49),brass,d*.912,2.966,.818,-.08);
      for(let j=0;j<7;j++)b.add(sph(.041,6),j%2?brass:chrome,d*.941,2.94+j*.014,.273+j*.175);
      band(.49,.124,1.02,.049,chrome,d*.746,1.136,1.72,.11);
      band(.425,.366,.107,.051,graphite,d*.701,.9,2.224);
      b.add(tor(.149,.021),brass,d*.701,.9,2.299);
      b.add(cyl(.105,.049,.391,14),brass,d*.642,2.944,1.544,pi/2);
      b.add(cyl(.079,.079,.02,14),carbon,d*.642,2.944,1.744,pi/2);
      b.add(box(.53,.412,.054),graphite,d*.74,.39,-2.211);
      for(const y of [.252,.323])b.add(box(.449,.027,.032),brass,d*.74,y,-2.25);
      for(const z of [-2.22,-1.046,.114]){
        b.add(box(.089,1.59,.064),brass,d*1.018,1.48,z);
        for(let i=0;i<6;i++)b.add(box(.11,.052,.078),chrome,d*1.018,.803+i*.271,z);
      }
      for(let j=0;j<6;j++)b.add(tor(.067,.012,10),brass,d*1.035,.648,-2+j*.369,0,pi/2);
      for(const y of [.677,2.293])b.add(box(1.97,.058,.099),brass,0,y,-2.276);
      for(let i=0;i<3;i++)a2.add(box(.082,.049,.027),0,d*(.57+i*.109),2.302,-2.342);
    }
    return;
  }
  const [fz,rz,r]=car.w,front=car.b.at(-1),rear=car.b[0],accent=['#ffbb22','#ecdcb9','#00d2c8','#fc9922'][k];
  const back=rear[0],z=front[0],y=front[3]-.1;
  const diffuser=[.28,.36,.335,.491][k];
  for(const d of sides){
    // Panel shuts and window sills follow the changing waistline.
    const post=car.g[2][2]-.14;
    const line=(y,z)=>[d*(hw(z)+.009),y,z];
    const seam=[[-.625,post],[-.576,post*.74],[-.5,r*.9],[.4,r*.9],[.653,post*.75],[.643,post]];
    for(let i=1;i<seam.length;i++)bar(line(...seam[i-1].slice().reverse()),line(...seam[i].slice().reverse()),.008,graphite);
    for(let i=-2;i<3;i++)bar(line(post+.042,i*.38),line(post+.041,(i+1)*.38),.011,graphite);
    // Recessed sill with polished blade.
    const w=k===3?1.037:1;
    band(.078,.095,1.704,.03,graphite,d*w,r*.673,.019);
    b.add(box(.017,.019,1.48),accent,d*(w+.041),r*.67,.014);
    for(const center of [fz,rz]){
      const rad=r*1.125;
      for(let i=0;i<12;i++){
        const pt=n=>{const a=pi*n/12,zz=center+Math.cos(a)*rad;return [d*(hw(zz)+.052),r+.018+Math.sin(a)*rad,zz]};
        bar(pt(i),pt(i+1),k===3?.038:.019,k===3?graphite:paint);
        if(k===3&&i%2===0)b.add(cyl(.018,.018,.092,6),chrome,...pt(i),0,0,pi/2);
      }
    }
    // Shaped intake with vanes and an illuminated marker in each corner.
    const lip=k===0?.282:y-.105;
    band(.394,.151,.184,.04,carbon,d*.664,lip,z-.032,0,d*.31);
    for(let i=0;i<3;i++)b.add(box(.303,.014,.033),'#566172',d*.662,lip-.043+i*.043,z+.057,0,d*.31);
    band(.094,.143,.22,.04,paint,d*.868,lip,z-.104,0,d*.45);
    l.add(box(.133,.019,.027),0,d*.776,lip+.063,z+.044,0,d*.31);
    if(k===0){
      band(.488,.104,.183,.046,graphite,d*.589,.499,2.034,.4,d*.39);
      for(let i=0;i<3;i++)l.add(box(.042,.042,.039),0,d*(.451+i*.087),.50,2.177-i*.038);
    }
    const tailY=[.697,.804,.798,.949][k];
    band(.474,.211,.091,.037,ruby,d*.589,tailY,back-.016);
    for(let i=0;i<5;i++)b.add(box(.018,.019,.13),chrome,d*(.414+i*.088),tailY-.124,back-.01);
    band(.42,.123,.109,.042,carbon,d*.598,diffuser+.116,back-.019);
    for(let j=0;j<3;j++)b.add(box(.325,.012,.027),'#646974',d*.599,diffuser+.08+j*.033,back-.087);
    if(k===3){
      band(.135,.104,1.215,.04,graphite,d*.628,2.228,-.839);
      for(const dz of [-1.31,-.357])b.add(box(.029,.246,.126),brass,d*.44,2.125,dz);
    }
  }
  const tailY=[.684,.794,.799,.952][k];
  if(k!==3){
    band(.849,.124,.055,.021,carbon,0,tailY,back-.04);
    a2.add(box(.818,.018,.019),0,0,tailY+.025,back-.077);
    b.add(box(.102,.061,.021),chrome,0,tailY-.014,back-.09,0,0,pi/4);
  }
  if(k===3){
    b.add(cyl(.248,.248,.035,24),graphite,0,1.12,-2.524,pi/2);
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      b.add(box(.068,.207,.034),chrome,.12*Math.sin(a),1.12+.12*Math.cos(a),-2.551,0,0,-a);
    }
  }
  band(1.718,.083,.251,.032,graphite,0,y-.213,z+.008);
  for(let i=-6;i<=6;i++)b.add(box(.019,.141,.016),graphite,i*.061,y-.014,z+.077);
}
