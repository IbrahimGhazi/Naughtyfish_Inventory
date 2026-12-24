import {fittings} from './detail.js';
import * as THREE from 'three';

const pi=Math.PI,black='#11151e',seal='#070a11',steel='#c1ced9',gold='#ffc247',red='#c22b2a';
const pair=[-1,1];
const entries=['07','22','46','81','03','65'];
const teams=['SHAHEEN','TOOFAN','JHATKA','PAHAR','PHIRKI','NAWAB'];

// One cutout atlas per model. Both sides read left to right. The upper half
// carries the race entry, the lower strip the rear identity plaque.
export function markings(tex,k){
  return tex(1024,512,g=>{
    const accent=[gold,'#ec5422','#00cbd4','#ff9e1e','#facc40','#f76248'][k];
    const path=(c,...pts)=>{
      g.fillStyle=c;g.beginPath();
      for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
      g.closePath();g.fill();
    };
    const label=(text,x,y,size,color,limit=900)=>{
      g.fillStyle=color;g.font='italic 800 '+size+'px Barlow,sans-serif';g.fillText(text,x,y,limit);
    };
    if(k<4){
      path(black,0,270,200,38,509,38,411,270);
      path(accent,0,289,98,164,187,164,88,289);
      path('#f8fbff',103,289,200,164,224,164,126,289);
      label(entries[k],198,242,230,'#fff');
      if(k===0){
        // A swept falcon wing, echoed on the nose.
        for(let j=0;j<5;j++){
          const y=59+j*41;
          path(j===0?accent:'#f8fafb',524-j*17,y,1020-j*74,y-j*3,932-j*74,y+19,509-j*17,y+33);
        }
      }else if(k===1){
        for(let j=0;j<3;j++){
          const x=438+162*j;
          path(j===2?accent:'#fff',x,273,x+101,38,x+226,38,x+126,273);
        }
      }else if(k===2){
        for(let j=0;j<7;j++)for(let i=0;i<4;i++)if((i+j)%2===0){
          const x=527+j*69-i*21,y=35+i*59;
          path(j<4?black:accent,x,y,x+69,y,x+48,y+59,x-21,y+59);
        }
      }else{
        path('#fff',463,231,676,27,749,109,814,68,1006,231);
        path(black,505,231,683,75,652,159,711,129,770,194,821,115,970,231);
      }
      path(black,360,319,409,261,975,261,927,319);
      label(teams[k]+'    /    MOTORSPORT',451,303,49,'#f6f9ff');
      path(accent,376,332,934,332,915,343,367,343);
    }else{
      g.fillStyle='#082e44';g.fillRect(0,0,1024,352);
      for(let i=0;i<25;i++)for(const y of [12,302]){
        const x=i*42;
        path(i%2?gold:'#ff5769',x,y,x+20,y+38,x+40,y);
      }
      g.fillStyle='#f9d979';g.textAlign='center';g.font='168px Lalezar, sans-serif';
      g.fillText(k===4?'پھرکی':'نواب',512,220,586);
      for(const x of [120,904])for(let j=0;j<12;j++){
        g.save();g.translate(x,172);g.rotate(pi*j/6);
        path(j%2?'#1ddbc5':'#ed4961',0,0,23,49,0,96,-23,49);g.restore();
      }
      g.textAlign='left';
    }
    g.fillStyle=seal;g.fillRect(0,368,1024,144);
    g.fillStyle=accent;g.fillRect(8,376,12,128);g.fillRect(1004,376,12,128);
    g.textAlign='center';label(teams[k]+'   •   '+entries[k],512,482,122,'#f7faff');
  });
}

function patch(geo,top=1,bottom=.32){
  const uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,bottom+uv.getY(i)*(top-bottom));
  return geo;
}

export function finishBody({k,b,l,a2,a,g,decals,geo,paint,car,hw,cat,loft}){
  const {box,cyl,pl,tor,sph}=geo;
  const bar=(from,to,r,col=seal,kit=b)=>{
    const p=new THREE.Vector3(...from),end=new THREE.Vector3(...to),axis=end.clone().sub(p);
    const tube=cyl(r,r,axis.length(),8);
    tube.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize()));
    kit.add(tube,col,...p.lerp(end,.5).toArray());
  };
  const start=b.g.length;
  fittings({b,l,a2,a,k,paint,geo,hw,car,bar});
  b.accents=b.g.splice(start);
  const badge=(w,y,z)=>decals.add(patch(pl(w,w*.146),.278,0),0,0,y,z,0,pi);
  const roundLamp=(x,y,z,r,lit=l)=>{
    b.add(cyl(r*1.23,r*1.23,.076,20),black,x,y,z,pi/2);
    b.add(tor(r*1.08,.013),steel,x,y,z+.042,0,0);
    lit.add(tor(r*.82,r*.116),0,x,y,z+.048);
    lit.add(sph(r*.45,10),0,x,y,z+.046,0,0,0,[1,1,.42]);
  };
  if(k>=4){
    const truck=k===5,width=truck?.982:.74;
    if(truck){
      // Smoked inset screen and rubber windscreen surround.
      b.add(box(1.645,.731,.032),seal,0,1.683,1.307,-.324);
      b.add(box(1.568,.646,.032),'#264055',0,1.685,1.332,-.324);
      b.add(box(1.76,.12,1.25),black,0,2.09,.74);
      b.add(box(1.67,.48,.06),seal,0,.88,2.17);
      b.add(box(1.82,.12,.19),steel,0,1.15,2.16);
      for(let j=0;j<7;j++)b.add(box(1.22,.021,.05),steel,0,.681+j*.056,2.211);
      for(let i=-2;i<=2;i++)l.add(box(.117,.065,.06),0,i*.32,2.082,1.378);
      bar([0,1.3,1.415],[0,2.05,1.18],.026,steel);
      for(let j=0;j<5;j++)b.add(box(1.95,.047,.056),gold,0,.76+j*.362,-2.248);
      b.add(box(1.98,.17,.15),black,0,.596,-2.245);
      badge(.78,.61,-2.33);
      decals.add(patch(pl(1.48,.56)),0,0,2.54,1.558,.62);
    }else{
      b.add(box(1.48,.099,2.73),black,0,1.785,-.275);
      b.add(box(1.47,.122,.135),gold,0,1.792,1.026);
      decals.add(patch(pl(1.19,.338)),0,0,1.51,-1.505,0,pi);
      b.add(box(1.47,.105,.124),steel,0,.414,-1.483);
      badge(.56,.52,-1.562);
      a.add(pl(1.32,.185),0,0,1.924,-1.592,0,pi);
      a.add(pl(1.284,.237),0,0,.897,-1.543,0,pi);
      for(let i=0;i<7;i++)b.add(box(.448,.019,.073),steel,0,.762+i*.05,1.464-i*.052,.59);
      b.add(sph(.265), '#0c2136',0,1.382,.256,0,0,0,[1,.61,1.026]);
      b.add(tor(.248,.022,24),gold,0,1.296,.21,pi/2);
      b.add(box(1.305,.1,.36),black,0,.757,-.001);
      b.add(box(1.262,.048,.147),steel,0,.504,1.367);
      b.add(box(.443,.079,.292),black,0,.736,1.166);
      b.add(box(.9,.055,.06),steel,0,1.18,.46);
      bar([0,.59,.79],[0,1.18,.46],.036,steel);
      roundLamp(0,.86,1.405,.149);
    }
    for(const s of pair){
      if(truck){
        for(let j=0;j<6;j++)b.add(box(.035,1.62,.036),gold,s*width,1.484,-2.201+j*.46);
        for(const y of [.715,2.275])b.add(box(.093,.075,2.51),steel,s*width,y,-1.04);
        b.add(cyl(.073,.088,1.91),black,s*.91,1.76,.226);
        b.add(cyl(.083,.083,.48),steel,s*.91,2.626,.226);
        b.add(box(.049,.61,.745),'#25394a',s*.952,1.68,.723);
        b.add(box(.05,.071,.587),steel,s*.952,1.332,.716);
        b.add(box(.081,.087,.471),gold,s*.879,.55,2.157);
        for(const y of [2.39,2.53,2.67,2.81])b.add(box(.04,.051,1.34),y<2.6?gold:'#24d3a0',s*.912,y,.776,.156);
        b.add(box(.075,.35,.192),black,s*1.09,1.69,.931);
        bar([s*.816,1.91,.96],[s*1.09,1.78,.92],.027,steel);
        roundLamp(s*.708,.878,2.231,.124);
        for(let j=0;j<3;j++)a2.add(box(.077,.074,.044),0,s*(.57+j*.119),.6,-2.34);
        for(const z of [1.35,-1.3]){
          b.add(new THREE.TorusGeometry(.51,.063,6,24,pi),black,s*1.018,.431,z,0,pi/2);
          b.add(box(.38,.37,.046),seal,s*.865,.392,z-.486);
        }
        for(const y of [.38,.53])b.add(box(.27,.057,.69),steel,s*.88,y,.427);
        for(let i=0;i<10;i++)l.add(box(.048,.043,.073),0,s*1.035,2.278,-2.132+i*.249);
      }else{
        bar([s*.174,1.105,.14],[s*.26,.947,.303],.066,'#184978');
        bar([s*.26,.947,.303],[s*.351,1.162,.46],.059,'#184978');
        b.add(sph(.07),seal,s*.351,1.167,.46);
        bar([s*.126,.82,.167],[s*.15,.772,.47],.097,black);
        bar([s*.15,.772,.47],[s*.17,.548,.501],.08,black);
        b.add(box(.156,.079,.272),seal,s*.176,.573,.49);
        b.add(cyl(.033,.041,.404,8),steel,s*.126,.572,1.109);
        b.add(box(.051,.114,.364),black,s*.47,.545,1.17);
        bar([s*.676,.91,.74],[s*.69,1.83,.908],.031,gold);
        bar([s*.68,1.34,.82],[s*.906,1.456,.741],.024,steel);
        b.add(sph(.11),black,s*.904,1.456,.741,0,0,0,[.9,1,.4]);
        for(let j=0;j<12;j++)b.add(sph(.041,6),j%2?gold:'#ed4567',s*.754,1.712,-1.432+j*.208);
        b.add(box(.102,.062,1.38),steel,s*.708,.357,.111);
        a.add(pl(2.32,.171),0,s*.793,1.89,-.267,0,s*pi/2);
        roundLamp(s*.45,.885,1.22,.079);
        b.add(new THREE.TorusGeometry(.405,.039,5,24,pi),gold,s*.739,.34,-.9,0,pi/2);
      }
    }
    return;
  }

  const X=car.b,B=X[0],F=X.at(-1),[fz,rz,r]=car.w;
  const canopy=cat(car.g,7);
  // Glazing with a continuous rubber seal and pillars following the loft.
  const profile=([z,w,y,t])=>[[w*1.12,y-.06],[w*1.08,y+.02],[w*.926,y+(t-y)*.6],[w*.8,t-.035],[w*.62,t-.004],[w*.3,t+.008],[0,t+.012]];
  g.add(loft(canopy,profile),0);
  const roof=car.g[2][3], base=car.g[2][2];
  const accent=k===2?'#0dbdb9':k===1?'#f5eacc':gold;
  b.add(box(1.23,.08,1.19),black,0,base+.027,-.294);
  for(const s of pair){
    const rail=canopy.map(([z,w,y,t])=>[s*w*.819,t-.022,z]);
    for(let j=1;j<rail.length;j++)bar(rail[j-1],rail[j],.023,paint);
    for(const j of [6,k===0?10:14,22]){
      const [z,w,y,t]=canopy[j];
      bar([s*w*1.1,y,z+.085],[s*w*.79,t-.032,z-.022],j===14?.035:.023,seal);
    }
    // High-backed seats with shoulder belts and a dashboard.
    b.add(box(.441,.304,.102),black,s*.345,base+.125,-.422,-.167);
    b.add(box(.229,.126,.127),black,s*.345,roof-.116,-.455);
    for(const d of pair)b.add(box(.048,.225,.028),accent,s*.345+d*.097,base+.141,-.344,-.167);
    const [wz,ww,wy]=car.g[3];
    if(k!==0){
      bar([s*ww,wy+.022,wz+.31],[s*(ww+.279),wy+.16,wz+.248],.028,black);
      b.add(sph(.13),paint,s*(ww+.294),wy+.167,wz+.248,0,0,0,[1.09,.55,.74]);
      b.add(sph(.107),steel,s*(ww+.294),wy+.167,wz+.188,0,0,0,[1,.48,.5]);
    }
    // Decal follows the varying width between the wheel arches.
    const panel=new THREE.PlaneGeometry(1,1,24,5),pos=panel.attributes.position;
    const start=k===0?-.19:rz+r*1.37, end=fz-r*1.42;
    for(let i=0;i<pos.count;i++){
      const z=(start+end)*.5-pos.getX(i)*s*(end-start);
      const center=[.515,.622,.632,.831][k];
      const y=center+pos.getY(i)*(k===0?.331:.519);
      pos.setXYZ(i,s*(hw(z)+.016),y,z);
    }
    panel.computeVertexNormals();
    decals.add(patch(panel),0);
    b.add(box(.068,.12,1.73),black,s*.949,X[3][2]+.012,0);
    b.add(box(.026,.019,1.65),accent,s*.989,X[3][2]+.028,0);
    if(k!==0){
      b.add(box(.028,.031,.172),steel,s*.968,base-.1,-.38);
      const tip=B[0]-.09;
      b.add(cyl(.089,.089,.21,14),seal,s*.604,B[2]-.036,tip+.042,pi/2);
      b.add(tor(.084,.012),steel,s*.604,B[2]-.036,tip-.064);
      if(k===1){
        for(let i=0;i<2;i++)roundLamp(s*(.54+i*.241),.69,2.357,.1);
        for(let j=0;j<3;j++){
          b.add(box(.127,.226,.082),seal,s*(.394+j*.155),.806,-2.354,0,0,s*.14);
          a2.add(box(.061,.176,.027),0,s*(.394+j*.155),.806,-2.401,0,0,s*.14);
        }
      }else if(k===2){
        b.add(box(.316,.145,.148),seal,s*.617,.627,1.989,.25,s*.2);
        l.add(box(.273,.055,.078),0,s*.625,.627,2.048,.25,s*.2);
        for(let j=0;j<2;j++)roundLamp(s*(.102+j*.203),.607,2.113,.095);
        for(let j=0;j<2;j++)a2.add(box(.071,.246,.055),0,s*(.653+j*.088),.815,-2.026);
        b.add(box(.08,.446,.221),black,s*.625,1.315,-1.831,.28);
        b.add(box(.042,.21,.382),accent,s*.811,1.524,-1.914);
        for(const z of [fz,rz])b.add(box(.33,.26,.052),red,s*.799,.238,z-.463);
      }else{
        roundLamp(s*.694,.94,2.274,.129);
        b.add(box(.095,.125,2.08),black,s*1.02,.337,-.03);
        b.add(box(.143,.325,.076),black,s*.741,.947,-2.265);
        for(let j=0;j<3;j++)a2.add(box(.087,.051,.047),0,s*.741,.852+j*.092,-2.335);
        for(const z of [-1.412,-.253]){
          b.add(box(.102,.217,.12),seal,s*.51,1.901,z);
          if(s===1)b.add(box(1.46,.065,.092),black,0,1.993,z);
        }
        for(let i=0;i<4;i++)b.add(box(.163,.105,.031),gold,s*(.114+i*.179),.63,2.394);
        for(const q of [-1.148,-.528])b.add(box(.37,.245,.046),seal,s*.294,2.116,q);
        b.add(box(.068,.24,1.76),black,s*.713,2.054,-.825);
        b.add(box(.30,.224,1.21),s===1?'#b39053':'#3c5442',s*.286,2.111,-.83);
      }
    }
  }
  // A helmet, visor and gloves are visible through the angled glazing.
  const helmet=Math.min(.148,(roof-base)*.38),eye=roof-helmet-.023;
  b.add(sph(helmet,14),accent,-.328,eye,-.219);
  b.add(sph(helmet*.965,12),seal,-.328,eye+.003,-.17,0,0,0,[1,.495,.877]);
  for(const d of pair){
    const hand=-.328+d*.104;
    bar([-.328+d*.147,base+.08,-.262],[hand,base+.141,.141],.038,black);
    b.add(sph(.045,8),accent,hand,base+.141,.141);
  }
  b.add(box(1.21,.073,.168),black,0,base+.092,.298);
  b.add(tor(.115,.016),black,-.328,base+.157,.138,-.22);
  if(k===1||k===2){
    b.add(box(.921,.147,.051),seal,0,B[2]+.141,B[0]-.029);
    b.add(box(1.74,.048,.16),black,0,B[2]-.146,B[0]-.066);
    for(let j=-2;j<=2;j++)b.add(box(.023,.118,.161),black,j*.135,B[2]-.102,B[0]-.084,-.26);
    for(const d of pair)b.add(box(.028,.036,.74),accent,d*.852,base-.18,-.035);
  }
  if(k===0)badge(.438,.525,-2.31);
  else {
    const y=F[3]-.103;
    b.add(box(k===1?1.77:1.67,.226,.122),black,0,y,F[0]-.014);
    for(let j=0;j<5;j++)b.add(box(.832,.01,.031),steel,0,y-.084+j*.04,F[0]+.056);
    b.add(box(1.79,.07,.31),black,0,F[2]-.046,F[0]-.051);
    b.add(box(1.78,.148,.168),black,0,B[2]-.003,B[0]);
    if(k===3){
      b.add(tor(.273,.092),seal,0,1.12,-2.451);
      b.add(cyl(.195,.195,.043,16),steel,0,1.12,-2.496,pi/2);
      b.add(cyl(.114,.114,.047,16),seal,0,1.12,-2.512,pi/2);
      badge(.57,.718,-2.35);
    }else badge(.53,B[2]+.148,B[0]-.091);
  }
}
