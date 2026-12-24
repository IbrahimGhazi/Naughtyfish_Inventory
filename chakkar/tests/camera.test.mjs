import test from 'node:test';
import assert from 'node:assert/strict';
import {sightline,roadLight} from '../camera.js';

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
