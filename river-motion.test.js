import test from 'node:test';
import assert from 'node:assert/strict';
import { riverLayout, fishPose } from './public/river-motion.js';

test('river layout stays within the scene on desktop and mobile', () => {
  for (const [w,h] of [[1920,1080],[1440,900],[768,1024],[375,812],[812,375]]) {
    const l=riverLayout(w,h,h*.85);
    assert.ok(l.waterTop>=0 && l.waterBottom>l.waterTop && l.waterBottom<l.h);
    assert.ok(l.bucketBottom>0 && l.bucketBottom<l.h);
    for(let t=0;t<60;t+=.2){
      const p=fishPose({id:7,name:'ปลาคาร์ป'},l,t);
      assert.ok(p.x>0 && p.x<l.w && p.y>=l.waterTop-8 && p.y<=l.waterBottom+8);
    }
  }
});

test('fish move in both directions and retain species size differences', () => {
  const l=riverLayout(1440,900,820),fish={id:1,name:'ปลาทอง'};
  const a=fishPose(fish,l,0),b=fishPose(fish,l,2);
  assert.notEqual(a.x,b.x);
  assert.ok(Array.from({length:80},(_,i)=>fishPose(fish,l,i).dir).includes(-a.dir));
  assert.ok(fishPose({...fish,name:'พญานาค'},l,0).scale>a.scale);
});
