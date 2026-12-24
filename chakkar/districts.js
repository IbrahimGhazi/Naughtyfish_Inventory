import {weathered} from './terrain.js';
import * as THREE from 'three';
const pi=Math.PI, sides=[-1,1];
const rust='#9a4531',steel='#414f5e',brass='#f4a724',cream='#ffe7b3',ink='#132131';
const pick=(a,r)=>a[Math.floor(a.length*r())];

// An atlas for balconies and street-level sign painting. Build it once and
// share UV regions so all shops use the same draw call.
export function arcadeAtlas(tex,rng) {
  const random=rng(931);
  return tex(2048,1024,g=>{
    const colours=['#286459','#9d3340','#205481','#a14a24','#621e39','#34595b','#944b2b','#0b6373'];
    const names=['گُل بازار','شاہی چائے','لاہوری','مٹھائی','رنگ محل','کتاب گھر','ملتانی','پھول'];
    for(let j=0;j<8;j++){
      const paint=colours[j],stone=pick(['#cd9b75','#ecbe90','#e9bb7d','#e59065'],random);
      g.save();g.translate(j%4*512,Math.floor(j/4)*512);
      const fill=(c,...box)=>{g.fillStyle=c;g.fillRect(...box)};
      fill(stone,0,0,512,512);
      for(let i=0;i<2300;i++)fill(random()<.5?'#ffffff18':'#50190b10',random()*512,random()*512,2+random()*21,random()*4);
      fill('#634030',0,0,512,16);fill(cream,0,17,512,5);
      for(let x=36;x<500;x+=158){
        for(const [c,w] of [[cream,64],['#733421',56],[paint,48],[ink,41]]){
          g.fillStyle=c;g.beginPath();g.arc(x+60,117,w,pi,2*pi);
          g.lineTo(x+60+w,216);g.lineTo(x+60-w,216);g.fill();
        }
        for(let i=0;i<14;i++)fill(i%4?'#15352e':'#977249',x+21,117+i*6,77,4);
        fill('#ae794f',x+58,78,5,136);
        fill(cream,x-8,207,136,6);
      }
      fill('#42271b',0,220,512,292);
      fill(paint,7,227,498,102);fill(cream,12,230,488,3);fill(cream,12,321,488,3);
      g.font='83px Lalezar, serif';g.fillStyle=cream;g.textAlign='center';
      g.fillText(names[j],256,294,365);
      for(const x of [41,471]){
        g.save();g.translate(x,275);g.rotate(pi/4);fill('#ffbe31',-16,-16,32,32);fill(paint,-8,-8,16,16);g.restore();
      }
      for(let x=18;x<495;x+=120){
        fill('#221a21',x,337,104,175);
        for(let y=366;y<487;y+=42){
          for(let i=0;i<9;i++)fill(pick([paint,'#976438','#622426','#df952b'],random),x+4+i*11,y+random()*8,8,25);
          fill('#906340',x,y+31,104,6);
        }
      }
      g.restore();
    }
  });
}

export function containerSkin(tex,rng){
  return tex(1024,256,g=>{
    const r=rng(11);
    g.fillStyle='#c5c6c6';g.fillRect(0,0,1024,256);
    for(let i=0;i<32;i++){
      const x=i*32;
      for(const [c,off,w] of [['#757575',0,6],['#ffffff',6,13],['#9a9a9a',19,6]]){g.fillStyle=c;g.fillRect(x+off,9,w,238)}
    }
    for(let i=0;i<2300;i++){g.fillStyle='#1e100f20';g.fillRect(r()*1024,r()*256,r()*6,r()*18)}
    g.fillStyle='#575757';g.fillRect(0,0,1024,9);g.fillRect(0,247,1024,9);
    g.fillStyle='#f8f8f8';g.font='italic 800 114px Barlow,sans-serif';g.fillText('SAHIL   /   CARGO',80,166);
    for(const x of [40,925,982]){
      g.fillStyle='#484848';g.fillRect(x,0,14,256);
      g.fillStyle='#f4f4f4';g.fillRect(x+3,0,6,256);
    }
    g.font='600 29px Barlow,sans-serif';g.fillText('PK   7 3 1 6   •   4 0',731,51);
  });
}

// Irregular concentric rings, with a different silhouette per sandstone bluff.
// Distant peaks share the same topology with a continuous snow line.
function ridge(positions,colours,x,y,z,radius,height,r,snow) {
  const count=snow?39:23;
  const rings=snow?[[0,1],[.32,.72],[.56,.43],[.72,.31],[.89,.125],[1,0]]:
    [[0,1],[.23,.89],[.3,.77],[.34,.78],[.38,.68],[.65,.65],[.69,.57],[.8,.56],[.84,.48],[.97,.45],[1,.385],[1,0]];
  const hue=snow?['#475876','#62768e','#a0b5c4','#eaf4ff','#fffdfb']:
    ['#743c30','#a75737','#a26343','#d08a52','#a25432','#965032','#bf7144','#e19b61','#a75937','#d48959','#e2ab6b'];
  const contour=Array.from({length:count},()=>snow?.58+r()*.66:.72+r()*.39);
  const lean=(r()-.5)*radius*(snow?1.1:.56);
  let last;
  for(let j=0;j<rings.length;j++){
    const [h,w]=rings[j];
    const ring=contour.map((v,i)=>{
      const a=i*2*pi/count,R=radius*w*(v+r()*.07);
      const dy=w?(r()-.5)*(snow?.2:.033):0;
      return [x+Math.sin(a)*R+h*lean,y+(h+dy)*height,z+Math.cos(a)*R*.84];
    });
    if(last)for(let i=0;i<count;i++){
      const next=(i+1)%count;
      const cliff=snow&&j>2&&contour[i]>.96;
      const col=new THREE.Color(cliff?'#607794':hue[j-1]).multiplyScalar(.79+.34*r());
      for(const p of [last[i],last[next],ring[i],ring[i],last[next],ring[next]]){
        positions.push(...p);colours.push(col.r,col.g,col.b);
      }
    }
    last=ring;
  }
}

export function landscape({t,cx,cz,gh,rng,add,std,T}){
  const snow=t.def.kind==='pass',r=rng(723);
  const positions=[],colours=[];
  const peak=(...p)=>ridge(positions,colours,...p,r,snow);
  for(let i=0;i<44;i++){
    const a=2*pi*i/44,d=(snow?872:680)+r()*355;
    peak(cx+Math.sin(a)*d,-60,cz+Math.cos(a)*d,170+r()*207,snow?231+r()*251:127+r()*145);
  }
  if(!snow)for(let i=0;i<74;i++){
    const q=t.at((i+.51)*t.L/74,(i%2?1:-1)*(44+r()*111));
    const radius=Math.min(17+r()*46,(t.dist(q.x,q.z)[0]-t.wall-7)*.77);
    if(radius<9)continue;
    peak(q.x,gh(q.x,q.z)-11,q.z,radius,27+r()*67);
  }
  const mesh=new THREE.BufferGeometry();
  mesh.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  mesh.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  mesh.computeVertexNormals();
  const uv=[];
  for(let i=0;i<positions.length;i+=3){
    const x=positions[i],y=positions[i+1],z=positions[i+2];
    uv.push((x+z)/31,(y+2*Math.sin(z/41)+Math.cos(x/28))/27);
  }
  mesh.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  add(mesh,weathered(std({map:T.stone,vertexColors:true,flatShading:true}),T.rock,snow,true),false);
}

// The cabins and the cables use the same curve, in road-local coordinates.
// Each pair shuttles in opposite directions and slows at the terminal.
function ropeway(local,geo,Kit,add,std){
  const {box,rod,point,q}=local(69);
  const height=x=>18+.0039*x*x;
  const cabins=sides.map(side=>{
    const z=side*3.2;
    for(let x=-52;x<52;x+=4)rod([x,height(x),z],[x+4,height(x+4),z],.089,ink);
    const x=side*52;
    for(const d of sides){
      rod([x+d*2,-4,0],[x+d,28,0],.59,steel);
      for(let i=0;i<5;i++)rod([x+d*1.5,i*5,0],[x-d*1.5,i*5+5,0],.2,steel);
    }
    box(x,28.5,0,3.7,1.6,9.2,brass);
    const k=new Kit(),paint=side===1?'#ec3422':'#ff9623';
    k.add(geo.box(.18,2,.2),steel,0,-1,0);
    k.add(geo.box(1.67,.28,.28),ink,0,0,0);
    k.add(geo.box(4.8,.41,3.08),paint,0,-2.01,0);
    k.add(geo.box(4.54,1.77,2.81),'#16334b',0,-3.08,0);
    k.add(geo.box(4.61,1.06,2.9),paint,0,-4.43,0);
    k.add(geo.box(4.65,.18,2.94),cream,0,-4.3,0);
    for(const v of [-2.22,-.77,.77,2.22])k.add(geo.box(.095,1.83,2.94),ink,v,-3.08,0);
    const car=add(k.geo(),std({vertexColors:true,roughness:.37}),true);
    car.rotation.y=q.h;
    return time=>{
      const x=side*48*Math.sin(time*.132-.32);
      car.position.copy(point(x,height(x),z));
      car.rotation.z=.018*Math.sin(time*1.7+side);
    };
  });
  return time=>cabins.forEach(move=>move(time));
}

export function streets({t,geo,Kit,T,rng,inst,mat4,std,add,glows,gh,cx,cz}){
  const {kind,night}=t.def,w=t.wall,r=rng(1948),solid=[],light=[],shop=new Kit(true);
  const downtown=kind==='metro',dock=kind==='docks',market=kind==='bazaar',pass=kind==='pass',sea=kind==='sahil',desert=kind==='sehra';
  const beam=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  function local(s,offset=0){
    const q=t.at(s,offset);
    const point=(x,y,z)=>new THREE.Vector3(q.x+q.tz*x+q.tx*z,q.y+y,q.z-q.tx*x+q.tz*z);
    const box=(x,y,z,dx,dy,dz,c,lit=false,roll=0)=>{
      const pos=point(x,y,z);
      (lit?light:solid).push({m:mat4(pos.x,pos.y,pos.z,0,q.h,roll,[dx,dy,dz]),c});
    };
    const rod=(a,b,width,c,lit=false)=>{
      const p=point(...a),end=point(...b);
      beam.subVectors(end,p);
      const scale=new THREE.Vector3(width,beam.length(),width);
      const rot=new THREE.Quaternion().setFromUnitVectors(up,beam.normalize());
      (lit?light:solid).push({m:new THREE.Matrix4().compose(p.lerp(end,.5),rot,scale),c});
    };
    return {box,rod,point,q};
  }
  const roofs=[];
  const animate=pass?ropeway(local,geo,Kit,add,std):null;
  if(pass){
    const timber='#60342a';
    for(let j=0;j<6;j++){
      const d=j%2?1:-1;
      for(let i=0;i<5;i++){
        const s=39+j*t.L/6+i*20;
        const {box,q}=local(s,d*(w+16+(i%2)*15));
        if(t.dist(q.x,q.z)[0]<w+12)continue;
        roofs.push(q);
        const y=gh(q.x,q.z)-q.y+8+i%3;
        const roof=['#285855','#a12f24','#305064'][i%3];
        box(0,y-7,0,10,14,13,'#b59a78');
        box(0,y-2.5,0,10.13,5,13.12,cream);
        box(-d*5.82,y-4.94,0,1.9,.39,13.76,timber);
        box(-d*6.6,y-3.71,0,.13,.148,13.6,timber);
        for(let z=-6;z<=6;z+=1.5){
          box(-d*6.6,y-4.3,z,.13,1.22,.13,timber);
          if(z%3===0)box(-d*5.1,y-2.42,z, .27,4.94,.24,timber);
          else box(-d*5.1,y-2.33,z,.18,2.22,1.92,'#173945');
        }
        box(0,y+1.45,0,6.25,3.47,13,timber);
        box(0,y+3.32,0,2.91,1.72,13,timber);
        for(const v of sides)box(v*3,y+1.78,0,7.65,.47,14.74,roof,false,-v*.623);
        box(-2,y+3.6,3.7,1.18,4,1.24,rust);
        box(-2,y+5.68,3.7,1.54,.26,1.6,timber);
        // A timber gable and framed shutters face oncoming drivers.
        for(const end of sides){
          const wall=end*6.62;
          box(0,y-4.94,wall,10.34,.47,.35,timber);
          box(0,y-.03,wall,10.26,.34,.26,timber);
          box(0,y+1.4,wall,1.34,1.42,.22,cream);
          box(0,y+1.4,end*6.75,.95,1.08,.1,'#193642');
          for(const x of [-2.52,2.52]){
            for(const h of [-2.48,-7.26]){
              box(x,y+h,wall,2.66,2.67,.23,timber);
              box(x,y+h,end*6.77,1.98,2.23,.1,'#21435a');
              box(x,y+h,end*6.86,.135,2.26,.13,cream);
              box(x,y+h+.32,end*6.86,2.12,.13,.13,cream);
              box(x,y+h-1.23,end*6.86,2.87,.24,.39,roof);
            }
          }
        }
      }
    }
  }
  if(desert){
    const bastions=new Kit();
    for(const [s,d] of [[79,1],[t.L*.38,-1],[t.L*.73,1]]){
      const {box,point,q}=local(s,d*(w+19));
      if(t.dist(q.x,q.z)[0]<w+14)continue;
      const sandstone='#c58657';
      box(0,5,0,5,20,42,sandstone);
      box(0,14.7,0,5.68,.76,42,'#80452d');
      for(let i=-10;i<=10;i++){
        box(0,15.91,i*2,5,2,1.22,sandstone);
        box(-d*2.52,12.51,i*2,.09,1.27,.33,'#4a2a24');
      }
      for(const z of [-21,21]){
        const p=point(0,0,z);
        bastions.add(geo.cyl(6.2,7.9,27,16),sandstone,p.x,p.y+8,p.z);
        for(const y of [17.5,20.6])bastions.add(geo.cyl(6.74,6.79,.71,16),'#8b4a30',p.x,p.y+y,p.z);
        for(let i=0;i<15;i++){
          const a=i*pi*2/15;
          bastions.add(geo.box(1.41,2.15,1.42),sandstone,p.x+Math.sin(a)*5.46,p.y+22.5,p.z+Math.cos(a)*5.46,0,a);
        }
        box(0,24,z,.16,8,.16,ink);
        box(-2.04,26.57,z,4.08,2.37,.11,'#276e54');
      }
    }
    if(bastions.g.length)add(bastions.geo(),std({vertexColors:true}),true);
  }
  const accent=dock||desert?'#ffb23c':sea?'#ff579c':pass?'#43c9cb':market?'#eaa333':'#31daff';
  // Fine near-field reflectors and frequent rumble-strip marks give a visual
  // cadence at speed. Striping sits outside the driving line.
  for(let s=2;s<t.L;s+=7.5){
    const {box}=local(s);
    for(const d of sides){
      box(d*(w-.075),.63,0,.14,1.19,.19,steel);
      box(d*(w-.153),.964,0,.04,.202,.22,accent,true);
      box(d*(t.hw-.77),.061,0,.18,.022,.38,cream,true);
    }
  }
  if(market){
    for(const d of sides)for(let s=0;s<t.L;s+=10){
      const {box,point,q}=local(s,d*(w+2.13));
      if(t.dist(q.x,q.z)[0]<w+1.2)continue;
      const pane=geo.pl(9.85,8.8),u=pane.attributes.uv,k=Math.floor(r()*8);
      for(let i=0;i<u.count;i++)u.setXY(i,(k%4+u.getX(i))/4,(1-Math.floor(k/4)+u.getY(i))/2);
      shop.add(pane,0,q.x,q.y+4.31,q.z,0,q.h-d*pi/2);
      box(-d*.39,4.94,0,1.28,.21,9.98,'#8d5130');
      box(-d*.95,5.95,0,.106,.153,9.94,'#803917');
      box(-d*.13,8.68,0,.91,.29,9.96,cream);
      for(let n=0;n<17;n++)box(-d*.95,5.44,-4.79+n*.60,.092,.94,.093,'#753c23');
      const shade=pick(['#d74025','#008881','#f6a31d','#b43760'],r);
      for(let n=0;n<10;n++)box(-d*.976,2.91,n*.938-4.20,2.02,.095,.945,n%2?shade:cream,false,d*.213);
      for(const z of [-4.67,4.67])box(-d*1.75,1.33,z,.074,2.66,.074,steel);
    }
    if(shop.g.length)add(shop.geo(),std({map:T.arcades}),false);
  }
  if(market||sea||dock||desert){
    const colour=market?['#0f715c','#bb262a','#edbb54']:sea?['#13ceca','#d75c76','#eac668']:dock?['#dc7633','#495b64','#f4ae44']:['#a96032','#dab681','#733d2f'];
    const interval=dock?92:desert?112:66;
    for(let s=23,j=0;s<t.L;s+=interval,j++){
      const d=j%2?1:-1;
      const {box,rod,q}=local(s,d*(w+(market?1.11:3.64)));
      if(t.dist(q.x,q.z)[0]<w+.81)continue;
      if(desert){
        // Dry-stone road edge and a striped distance post.
        for(let i=-5;i<=5;i++){
          box(0,.11,i*1.51,1.08,1.88,1.47,colour[(i+6)%3]);
          box(0,1.12,i*1.51,1.21,.23,1.52,'#e1b482');
        }
        for(let i=0;i<7;i++)box(0,1.44+i*.39,0,.36,.39,.36,i%2?ink:cream);
      }else if(dock){
        // Caged maintenance ladders, hazard stripes and diagonal braces.
        for(const z of [-3,3]){
          box(0,4.7,z,.49,10,.49,steel);
          for(let i=0;i<8;i++)box(-.01*d,1+i*.29,z,.52,.289,.52,i%2?ink:brass);
          rod([0,3,-z],[0,9,z],.2,steel);
        }
        box(0,9.61,0,2,.29,7,brass);
        for(let i=0;i<18;i++)box(-d*.37,1+i*.511,3,.12,.079,1.14,cream);
        for(const z of [2.5,3.5])box(-d*.37,5,z,.17,10.7,.13,steel);
        box(0,10.82,0,.186,.142,7,cream,true);
      }else{
        // Bazaar carts and small beach kiosks with striped canvas canopies.
        const tint=colour[j%3];
        box(0,.748,0,1.27,1.18,3.31,tint);
        box(0,1.39,0,1.38,.121,3.46,cream);
        for(const z of [-1.53,1.53])box(0,1.91,z,.104,2.29,.104,steel);
        for(let i=0;i<9;i++){
          box(0,2.827,(i-4)*.427,1.92,.109,.424,i%2?tint:cream,false,d*.119);
          box(-d*.881,2.61,(i-4)*.427,.09,.305,.423,i%2?tint:cream);
          box(-d*.316,1.49,(i-4)*.352,.29,.1+r()*.31,.294,colour[(j+i)%3]);
        }
      }
    }
  }
  if(pass||desert){
    landscape({t,cx,cz,gh,rng,add,std,T});
    // Tall, narrow banners mark bends. Rocks and plants share a single batch.
    const rocks=[],shrubs=[];
    for(let i=0;i<720;i++){
      const q=t.at(r()*t.L,(r()<.5?-1:1)*(w+2.8+r()*29));
      const sz=.45+r()*1.85,ground=gh(q.x,q.z);
      if(t.dist(q.x,q.z)[0]<w+sz*1.4||ground<-5)continue;
      const rock=r()<.61;
      (rock?rocks:shrubs).push({m:mat4(q.x,ground,q.z,0,r()*pi,0,[sz,sz*(rock?.75:1.4),sz]),
        c:rock?pick(pass?['#626b6e','#838280']:['#ae6844','#b9855f','#87452f'],r):
          pick(pass?['#495c28','#235632','#687a41']:['#717044','#c4a061'],r)});
    }
    inst(new THREE.DodecahedronGeometry(1),std({flatShading:true}),rocks,0);
    inst(new THREE.IcosahedronGeometry(.74),std({flatShading:true}),shrubs,0);
  }
  if(downtown||dock||pass){
    const spacing=pass?335:dock?161:210;
    for(let s=pass?92:68;s<t.L;s+=spacing){
      const {box,rod,point}=local(s);
      const y=pass?13:dock?15:11;
      const span=w+1.16,c=dock?'#cf6634':pass?'#a53427':'#334366';
      for(const d of sides){
        const x=d*span;
        for(const z of [-2,2]){
          box(x,y*.5,z,.61,y,.61,c);
          rod([x,y-4,z],[x*.56,y,z],.43,c);
          box(x,y+1,z,.19,1.9,.19,accent,true);
        }
        rod([x,1,-2],[x,y,2],.22,c);
        rod([x,1,2],[x,y,-2],.22,c);
        const pos=point(x*.75,y-.54,0);
        glows.push([pos.x,pos.y,pos.z,night?2.84:1,accent]);
      }
      box(0,y,0,span*2+.63,.72,4.72,c);
      if(downtown){
        box(0,y+1.83,0,span*2,3,3.8,ink);
        for(let i=-12;i<=12;i++)box(i*1.086,y+1.88,-1.94,.96,2.37,.055,i%4?'#3a788c':'#e5c697',true);
        box(0,y+3.46,0,span*2+.64,.3,4.8,steel);
      }else{
        box(0,y+2.71,0,span*2+.61,.27,4.44,c);
        for(let i=0;i<14;i++){
          const x=-span+i*span/7;
          rod([x,y+(i%2?.23:2.67),-2],[x+span/7,y+(i%2?2.67:.23),-2],.22,c);
        }
      }
      box(0,y-.414,-2.16,span*2,.098,.31,accent,true);
      if(dock)for(const x of [-6,-3,0,3,6])box(x,y-.44,0,1.55,.14,1.5,cream,true);
    }
  }
  for(let s=18,j=0;s<t.L;s+=sea?27:39,j++){
    const {box,rod,point}=local(s);
    const d=j%2?1:-1,x=d*(w+1.18);
    if(downtown){
      box(x,6,0,.25,12,.27,steel);
      const col=pick(['#11daff','#ee597d','#ffa339','#4b7dff'],r);
      for(let i=0;i<4;i++)box(x-d*.19,7.4+i*.78,0,.142,.57,1.2,col,true);
    }
    if(pass||desert){
      for(const side of sides){
        box(side*(w+.4),3.35,0,.102,6.7,.102,steel);
        const flag=(j%3===1?cream:pass?'#1a848a':'#bd3628');
        box(side*(w+.4),4.68,.61,.062,3.55,1.2,flag);
        for(let i=0;i<3;i++)box(side*(w+.4),5.62-i*.32,.594,.09,.108,1.26,brass);
      }
    }
    if(sea){
      for(const side of sides){
        const px=side*(w+1.67);
        box(px,3.41,0,.177,7,.177,steel);
        for(let i=0;i<5;i++)box(px,2.6+i*.55,0,.224,.24,.224,side===1?'#fa5183':'#42cbd9',true);
        rod([px,7,0],[px-side*1.43,7.87,0],.195,steel);
        box(px-side*1.43,7.73,0,.74,.24,.74,cream,true);
      }
    }
    if(market||sea){
      const height=market?11:10.72;
      const curve=f=>[2*(w+1.3)*(f-.5),height-2.41*Math.sin(pi*f),0];
      for(let i=0;i<18;i++){
        const a=curve(i/18),b=curve((i+1)/18);
        rod(a,b,.041,ink);
        if(sea){
          box(...a,.22,.39,.22,['#ff6185','#ecb767','#70f3fc'][i%3],true);
          const p=point(...a);
          glows.push([p.x,p.y,p.z,1.02,i%2?'#ec598c':'#ffc376']);
        }
      }
    }
  }
  // Use the signed change of heading, independent of the road's world axis.
  const turns=new Kit(true);
  for(let s=5;s<t.L;s+=12){
    const a=t.at(s-10),b=t.at(s+10);
    const bend=Math.atan2(b.tx*a.tz-b.tz*a.tx,b.tz*a.tz+b.tx*a.tx);
    if(Math.abs(bend)<.335)continue;
    const side=-Math.sign(bend),{q,box}=local(s,side*(w+1.47));
    const sign=geo.pl(4.24,1.43);
    if(side>0){
      const u=sign.attributes.uv;
      for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));
    }
    turns.add(sign,0,q.x,q.y+2.52,q.z,0,q.h+pi+side*.56);
    box(0,1.04,0,.13,2.11,.13,steel);
  }
  if(turns.g.length)add(turns.geo(),new THREE.MeshBasicMaterial({map:T.turn}),0,0);

  // Stepped port skyline, bands of safety lights, fuel silos and pipe bridges.
  if(dock){
    const tanks=new Kit(),paint=['#d7d4ba','#8ea2ae','#be6943'];
    for(let i=0;i<12;i++){
      const side=i%2?1:-1;
      const {point,box,rod,q}=local((i+.3)*t.L/12,side*(w+29));
      if(t.dist(q.x,q.z)[0]<w+23)continue;
      for(let j=0;j<3;j++){
        const h=13+Math.floor(r()*12),z=j*10-10;
        const p=point(0,h/2-1,z);
        tanks.add(geo.cyl(4.5,4.5,h+2,18),paint[j],p.x,p.y,p.z);
        for(const y of [h-5,h-4,h-.4])tanks.add(geo.cyl(4.6,4.6,.29,18),rust,p.x,q.y+y,p.z);
        tanks.add(geo.cone(4.5,1.6,18),steel,p.x,q.y+h+.785,p.z);
        glows.push([p.x,q.y+h+1.73,p.z,1.5,'#ff4720']);
        box(-side*4.52,h-2.1,z,.12,.22,1.92,cream,true);
        box(-side*4.52,h*.5,z,.24,h,.27,steel);
      }
      rod([0,9,-14],[0,9,14],.51,brass);
      for(const z of [-11,11])rod([-5,0,z],[-5,9,z],.42,brass);
    }
    if(tanks.g.length)add(tanks.geo(),std({vertexColors:true,metalness:.22}),false);
  }
  if(sea){
    const pier=new Kit();
    for(const [x,z] of [[202,-100],[496,-126],[-144,-104]]){
      for(let i=0;i<6;i++)pier.add(geo.cyl(5-i*.387,5.4-i*.387,5,16),i%2?'#ec4737':'#ffeadb',x,.7+5*i,z);
      pier.add(geo.cyl(4.44,4.44,.66,16),ink,x,28.38,z);
      pier.add(geo.cone(3.98,3.64,16),rust,x,34.3,z);
      for(let i=0;i<8;i++)pier.add(geo.cyl(.097,.097,4,6),steel,x+2.71*Math.sin(pi*i/4),30.46,z+2.71*Math.cos(pi*i/4));
      glows.push([x,30.51,z,13,'#ffdf95']);
    }
    add(pier.geo(),std({vertexColors:true,emissive:'#52617e',emissiveIntensity:.38}),false);
    const hotels=[];
    for(let i=0;i<36;i++){
      const x=-200+r()*1000,z=170+r()*430,y=20+r()*69;
      if(t.dist(x,z)[0]<94)continue;
      hotels.push({m:mat4(x,y/2-4,z,0,.23,0,[16+r()*33,y,23])});
    }
    inst(geo.box(1,1,1),std({map:T.tower[0],emissiveMap:T.towerL[0],emissive:'#ffbb99',emissiveIntensity:1.3}),hotels,0);
    for(let s=8;s<420;s+=14){
      const {box}=local(s,w+10);
      box(0,.17,0,3.72,.15,12.8,'#745345');
      for(const x of [-1.55,1.55])for(const z of [-5,5]){
        box(x,-1.04,z,.24,5,.24,'#715445');
        box(x,1.55,z,.34,.17,.34,cream,true);
      }
    }
  }
  if(market){
    // Paired octagonal turrets straddle the road without obstructing ramps.
    const towers=new Kit();
    for(let s=112;s<t.L;s+=326){
      const {box,point}=local(s);
      for(const d of sides){
        const x=d*(w+2.82),p=point(x,0,0);
        for(const [y,rad,hue,h] of [[7,2.65,'#b55c39',16],[13.3,3.15,cream,.6],[15.1,2.25,rust,4],[17.2,2.88,cream,.38]]){
          towers.add(geo.cyl(rad,rad,h,8),hue,p.x,p.y+y,p.z);
        }
        towers.add(geo.sph(2.53,16),'#16a4a0',p.x,p.y+17.5,p.z,0,0,0,[1,1.26,1]);
        towers.add(geo.cone(.395,2.63,8),brass,p.x,p.y+21,p.z);
        for(let i=0;i<4;i++)box(d*(w-1.13-i*1.46),10.17+i*.48,0,1.47,3.04-i*.78,2.17,'#b75c41');
      }
      box(0,12.76,0,2*w+4.15,2.58,2.22,rust);
      box(0,14.18,0,2*w+4.61,.32,2.64,cream);
      box(0,11.51,0,2*w+3,.14,2.43,cream);
      for(let i=-11;i<=11;i++){
        box(i*1.19,12.83,-1.16,.76,1.35,.16,'#166161');
        box(i*1.19,14.82,0,.63,.87,1.12,'#bc644a');
      }
    }
    if(towers.g.length)add(towers.geo(),std({vertexColors:true}),false);
  }
  inst(geo.box(1,1,1),std({roughness:.72}),solid,!night&&!market);
  inst(geo.box(1,1,1),new THREE.MeshBasicMaterial({color:new THREE.Color().setScalar(night?1.8:.94)}),light,0);
  return {animate,occupied:(x,z)=>roofs.some(q=>(q.x-x)**2+(q.z-z)**2<100)};
}

// Tapered branch skirts and curved palm fronds. These two silhouettes are
// instanced around the track, with no alpha-sorted foliage.
export function foliage(pine,rng){
  const r=rng(pine?489:688),points=[],colours=[];
  function face(a,b,c,tint){
    const col=new THREE.Color(tint).multiplyScalar(.79+r()*.32);
    points.push(...a,...b,...c);
    for(let i=0;i<3;i++)colours.push(col.r,col.g,col.b);
  }
  const radial=(angle,radius,y)=>[Math.sin(angle)*radius,y,Math.cos(angle)*radius];
  for(let i=0;i<6;i++){
    const a=i*pi/3,b=(i+1)*pi/3;
    const p=radial(a,.29,-.45),q=radial(b,.29,-.45),u=radial(a,.129,9),v=radial(b,.129,9);
    face(p,q,u,'#644536');face(q,v,u,'#6b4934');
  }
  if(pine){
    // Each projecting bough folds over a ridge, with shorter tips at the crown.
    const shades=['#153d36','#21493e','#24573f','#2a5942','#2d6748','#3c7452'];
    for(let j=0;j<6;j++)for(let i=0;i<9;i++){
      const a=i*2*pi/9+j*2.4,y=1.45+j*1.38,w=(2.66-j*.33)*(.92+r()*.21);
      const left=radial(a-.45,w*.69,y+.8),tip=radial(a,w,y+r()*.53),right=radial(a+.45,w*.69,y+.9);
      const top=[0,y+3.15,0];
      face(left,tip,top,shades[j]);face(tip,right,top,shades[j]);
    }
  }else{
    for(let i=0;i<11;i++){
      const a=i*2.4,radius=3.39+r()*1.52,h=r()*2.48-.92;
      const leaf=(u,d)=>radial(a+d*.161,radius*u,8.84+u*h+Math.sin(u*pi)*1.445-Math.abs(d)*.242);
      for(let j=0;j<4;j++)for(const d of sides){
        const f=j/4,v=(j+1)/4;
        const x=leaf(f,0),y=leaf(v,0),z=leaf(v-.078,d*(1-f*.55));
        face(x,d===1?y:z,d===1?z:y,i%2?'#337951':'#23553d');
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.computeVertexNormals();return g;
}

// Keep the window detail aligned with the light map. Friezes, wrought-iron
// rails and shutter slats are painted into each tile instead of extra meshes.
export function balconies(tex,rng){
  return [0,1,2].map(k=>tex(768,768,g=>{
    const r=rng(k+13);
    const fill=(colour,...rect)=>{g.fillStyle=colour;g.fillRect(...rect)};
    fill('#fbf7ed',0,0,768,768);
    for(let i=0;i<8900;i++)fill('#4324100c',r()*768,r()*768,2+r()*24,r()*5);
    for(let y=0;y<4;y++){
      const base=y*192;
      fill('#b3a190',0,base,768,7);fill('#fff',0,base+8,768,5);
      for(let i=0;i<4;i++){
        const x=i*192;
        const colour=pick(['#20454a','#425066','#694545','#3b676d'],r);
        for(const [tint,radius] of [['#b59d85',60],['#fffbee',55],[colour,49],['#152530',41]]){
          g.fillStyle=tint;g.beginPath();
          if(k)g.arc(x+96,69,radius,pi,2*pi);
          else{g.moveTo(x+96-radius,69-radius*.8);g.lineTo(x+96+radius,69-radius*.8)}
          g.lineTo(x+96+radius,152);g.lineTo(x+96-radius,152);g.fill();
        }
        for(const s of sides){
          fill(colour,x+82+s*68,65,28,86);
          for(let j=0;j<11;j++)fill('#ffffff35',x+82+s*68,68+j*7,28,2);
        }
        fill('#aaa9a2',x+94,31,4,118);fill('#e2d9ca',x+47,65,98,4);
        fill('#693828',x+28,153,136,11);fill('#ffeace',x+24,151,144,5);
        for(let j=0;j<10;j++)fill('#403839',x+31+j*14,118,4,34);
        fill('#533020',x+26,115,140,7);
        fill('#79503c',x+39,163,16,12);fill('#79503c',x+136,163,16,12);
      }
    }
  }));
}

export function stratum(tex,rng){
  const r=rng(171);
  return tex(512,512,g=>{
    g.fillStyle='#eeebe9';g.fillRect(0,0,512,512);
    for(let i=0;i<350;i++){
      const y=r()*512;
      g.fillStyle=r()>.55?'#65494121':'#ffffff60';
      g.fillRect(0,y,512,r()*3+.4);
    }
    for(let i=0;i<15000;i++){
      g.fillStyle=r()>.4?'#49323420':'#ffffffa0';
      g.fillRect(r()*512,r()*512,r()*22,r()*3);
    }
  },1);
}
