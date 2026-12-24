import test from 'node:test';
import assert from 'node:assert/strict';
import {initialTier,renderPlan,frameBudget,frameMeter} from '../performance.js';
import {onRoad,rememberRoad,returnToRoad} from '../recovery.js';

test('bound the iPad framebuffer and do not allocate during a zero-sized rotation',()=>{
  for(const [w,h,dpr] of [[844,390,3],[1366,1024,2],[1024,1366,2]]){
    const p=renderPlan(w,h,dpr,true,initialTier(0));
    assert.ok(Math.floor(w*p.ratio)*Math.floor(h*p.ratio)<=1200000);
    assert.equal(p.samples,0);
    assert.ok(p.mirror>0&&p.glow>0);
    assert.equal(p.shadows,1024);
  }
  for(const h of [0,NaN,-1])assert.equal(renderPlan(400,h,3,true,4),null);
  assert.equal(renderPlan(844,390,3,true,initialTier(1)).samples,4);
  assert.equal(renderPlan(844,390,3,true,initialTier(2)).glow,0);
});

test('reduce sustained slow frames within a second, tolerate isolated stalls and a 30 Hz cap',()=>{
  const run=(secs,count,tier=4)=>{
    const clock=frameBudget();
    for(let i=0;i<count;i++)tier=clock.sample(typeof secs==='number'?secs:secs(i),tier);
    return tier;
  };
  assert.equal(run(1/20,20),2);
  assert.equal(run(1/40,40),3);
  assert.equal(run(1/30,400),3);
  assert.equal(run(i=>i===4?.15:1/60,200),4);
  assert.equal(run(1/15,300),0);
  assert.equal(run(1/120,300),4);
});
test('FPS uses actual elapsed time and discards frames across pauses',()=>{
  const meter=frameMeter();
  meter.sample(5);meter.reset();
  let value;
  for(let i=0;i<30;i++)value=meter.sample(1/30);
  assert.equal(value,30);
  meter.sample(.45);meter.reset();
  for(let i=0;i<60;i++)value=meter.sample(1/60);
  assert.equal(value,60);
});
test('restore the last valid road position without granting progress or losing a lap',()=>{
  const p={x:10,y:3,z:0,h:0,tx:0,tz:1};
  const track={at:()=>p,N:100,ds:4,locate(){}};
  const car={...p,s:84,prog:484,st:0,vx:2,vz:55,vy:0};
  rememberRoad(car);
  assert.ok(onRoad({...car,y:16},p,12));
  for(const bad of [{x:900},{y:-30},{h:NaN},{vx:Infinity}]){
    Object.assign(car,bad,{prog:870,s:70});
    assert.equal(onRoad(car,p,12),false);
    returnToRoad(car,track);
    assert.equal(car.prog,484);
    assert.equal(car.s,84);
    assert.ok(onRoad(car,p,12));
  }
});
