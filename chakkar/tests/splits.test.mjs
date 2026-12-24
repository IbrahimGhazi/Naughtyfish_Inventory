import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleLap} from '../instruments.js';

test('measure consecutive laps from race time, ignoring countdown and post-finish speed',()=>{
  const c={prog:-42,vf:92};
  sampleLap(c,-1,1000);
  assert.equal(c.peak,undefined);
  Object.assign(c,{prog:1001,vf:52});
  sampleLap(c,22.5,1000);
  assert.equal(c.bestLap,22.5);
  c.prog=2001;
  c.vf=43;
  sampleLap(c,43,1000);
  assert.equal(c.bestLap,20.5);
  c.fin=43;c.vf=77;c.prog=3000;
  sampleLap(c,44,1000);
  assert.equal(c.peak,52);
  assert.equal(c.splits,2);
});

test('recrossing the finish line after reversing cannot award a shorter lap',()=>{
  const c={prog:1001,vf:12};
  sampleLap(c,32,1000);
  c.prog=997;
  sampleLap(c,33,1000);
  c.prog=1004;
  sampleLap(c,34,1000);
  assert.equal(c.bestLap,32);
  assert.equal(c.splitAt,32);
  c.prog=2004;
  sampleLap(c,63,1000);
  assert.equal(c.bestLap,31);
});

import {lapLabel} from '../paddock.js';
test('show the correct lap count on the setup, lobby and finish screens',()=>{
  assert.equal(lapLabel(1),'1 lap');
  assert.equal(lapLabel(3),'3 laps');
});
