const assert = require('node:assert/strict');
const {review, record, plan} = require('../media-lab/folder/records.js');
for (const round of [1,2]) {
  for (const file of ['order','dispatch','receipt']) {
    assert.equal(Boolean(review(round,file,'cite',true).ok),round===1 && file==='receipt');
    assert.equal(Boolean(review(round,file,'hold',true).ok),round===2);
    assert.equal(Boolean(review(round,file,'hold',false).ok),false);
  }
}
for(const bad of ['Knowledge-handoff','absent','toString','constructor','',undefined]) {
  assert.equal(record(1,bad),null);
  assert.ok(!review(1,bad,'cite',true).ok);
  assert.ok(!review(2,bad,'hold',true).ok);
}
assert.ok(!review(1,'receipt','cite',false).ok);
assert.ok(!review(1,'receipt','other',true).ok);
assert.ok(!review(3,'receipt','cite',true).ok);
assert.equal(record(1,'receipt')[3],'450');
assert.equal(record(2,'receipt')[3],'—');
assert.match(plan('When?','Record 14','Supervisor'),/Record 14[\s\S]*Supervisor[\s\S]*hold the reply/);
console.log('PASS · The Red Folder checks receipt evidence, missing proof, human review and handoff.');
