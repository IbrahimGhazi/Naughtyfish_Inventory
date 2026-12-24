import test from 'node:test';
import assert from 'node:assert/strict';
import {sightline,roadLight,clearView} from '../camera.js';

const player={x:0,y:0,z:0,k:5},eye={x:0,y:4,z:-8.6};
const truck=(x,z,y=0)=>({x,y,z,k:5,h:0});

test('a following truck outside the old distance cutoff must not cover the driver',()=>{
  assert.equal(sightline(eye,player,truck(.5,-4.2)),0);
  assert.equal(sightline(eye,player,player),1);
});
test('keep traffic in front, adjacent rivals and cars on another level visible',()=>{
  for(const c of [truck(0,4),truck(2.4,0),truck(-3,-4),truck(0,-4,6),truck(0,-4,-6)])assert.equal(sightline(eye,player,c),1);
});
test('reversing the camera also reverses the protected view',()=>{
  const reverse={...eye,z:10};
  assert.equal(sightline(reverse,player,truck(0,4)),0);
  assert.equal(sightline(reverse,player,truck(0,-4)),1);
});
test('approaching the sightline fades smoothly, including spun vehicles',()=>{
  const a=Array.from({length:41},(_,i)=>sightline(eye,player,truck(i/10,-4)));
  assert.ok(a.some(x=>x>0&&x<1));
  assert.ok(a.every((x,i)=>!i||x>=a[i-1]));
  assert.equal(sightline(eye,player,{...truck(2,-4),h:Math.PI/2}),0);
});

test('no light during daylight coasting, jumps, or reduced motion',()=>{
  const car={surge:0,load:-.75};
  assert.equal(roadLight(car,undefined,false),0);
  assert.ok(roadLight(car,true,false)<0);
  car.surge=1;
  assert.ok(roadLight(car,undefined,false)>0);
  assert.equal(roadLight(car,true,true),0);
  car.air=true;
  assert.equal(roadLight(car,true,false),0);
});

test('mask only the fading rival and restore shared paint, lights and draw order after it clears',()=>{
  const paint={opacity:1,clone:()=>({})};
  const shell={geometry:{},material:paint,renderOrder:0};
  const cover={visible:false,renderOrder:2};
  const rival=truck(1.72,-4);
  rival.m={o:{rotation:{y:0}},body:{children:[shell,cover]},shell,cover,wheels:[],sh:{},jets:[],po:{},cs:{},lamps:true};
  const check=()=>clearView({position:eye},player,[rival]);
  check();
  assert.ok(cover.visible);
  assert.equal(cover.geometry,shell.geometry);
  assert.ok(shell.renderOrder>cover.renderOrder);
  assert.notEqual(shell.material,paint);
  assert.equal(paint.opacity,1);
  assert.equal(rival.m.po.visible,false);
  rival.x=4;
  check();
  assert.equal(cover.visible,false);
  assert.equal(shell.material,paint);
  assert.equal(shell.renderOrder,0);
  assert.equal(rival.m.po.visible,true);
});
