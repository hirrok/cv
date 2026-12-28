// Reproduce the crop tests without a camera, network access, or a browser.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const dir = path.join(__dirname,'..','media-lab','callback');
const camera = require(path.join(dir,'camera.js'));
const view = camera.view;
const opening = view();
const tap = (x,y)=>camera.move(opening,[x,y],[.5,.5],2.25);
const outcomes = {
  mixed:opening, wrong:tap(.30,.52), clear:tap(.87,.53),
  empty:view(510,140,4), wide:view(710,280,1.4),
  id:view(795,336,5), seal:view(795,265,5)
};
for(const [key,crop] of Object.entries(outcomes)){
  const before = JSON.stringify(crop);
  assert.equal(camera.grade(crop),key,key);
  assert.equal(JSON.stringify(crop),before);
}
assert.equal(camera.grade(view(795,303.5,4.9)),'clear');
assert.equal(camera.grade(view(795,303.5,5)),'id');
assert.equal(camera.grade(view(795,303.5,6)),'id');
assert.equal(camera.grade(view(795,305,1.67)),'clear');
const pinch = camera.move(view(),[.68,.47],[.44,.5],2.2);
assert.equal(pinch.z,2.2);
assert.ok(Math.abs(pinch.x+pinch.w*.44-(opening.x+opening.w*.68))<1e-6);
for(let i=0;i<=100;i++)for(let x=0;x<1200;x+=71)for(let y=-50;y<650;y+=49){
  const c=view(x,y,.5+i*.067);
  assert.ok(c.x>=0 && c.x+c.w<=1000.000001);
  assert.ok(c.y>=0 && c.y+c.h<=562.500001);
  assert.ok(c.z>=1 && c.z<=6);
  if(camera.grade(c)==='clear'){
    assert.ok(c.x>397 && c.x<=751 && c.x+c.w>=839 && c.w<=528);
    assert.ok(c.y<=247 && c.y+c.h>=360);
  }
}
const frames=vm.runInNewContext(fs.readFileSync(path.join(dir,'exposures.js'),'utf8')+'\nexposures;');
assert.equal(frames.length,12*24);
frames.forEach(([asset,x,y,z],i)=>{
  assert.equal(asset,i<52||i>=168&&i<179||i>=186&&i<197?0:i<197?1:2);
  assert.ok(x>0&&x<1600&&y>0&&y<900&&z>=1);
});
console.log('PASS · The Callback, seven outcomes, full frame bounds, pinch anchor and 288 exposures.');
