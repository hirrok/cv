const assert = require('node:assert/strict');
const {existsSync,readFileSync} = require('node:fs');
const {join} = require('node:path');
const {budget,ads,results} = require('../lab/isla-data.js');
const {cuts,shot,storyboard} = require('../media-lab/isla/cuts.js');
const media=join(__dirname,'../media-lab/isla');
const page=readFileSync(join(__dirname,'../isla-house.html'),'utf8');
assert.equal(budget,6000);
assert.equal(ads.length,3);
assert.equal(cuts.length,3);
assert.deepEqual(cuts.map(c=>c[0][0]),['bay','key','sundown']);
assert.deepEqual([0,2.99,3,5.99,6,9].map(shot),[0,0,1,1,2,2]);
for(const [metric,winner,prices,counts] of [
  ['leads',1,[500,250,600],[12,24,10]],
  ['stays',2,[3000,1500,1200],[2,4,5]]
]){
  const set=results(metric);
  assert.equal(set.winner,winner);
  assert.deepEqual(set.rows.map(r=>r.price),prices);
  assert.deepEqual(set.rows.map(r=>r.estimate),counts);
}
assert.throws(()=>results('views'));
for(const i of [0,1,2]){
  for(const setup of ['window','desk']){
    const frames=storyboard(i,setup);
    assert.equal(frames.length,3);
    for(const [n,s] of frames.entries()){
      assert.ok(existsSync(join(media,s.id+'.webp')));
      assert.ok(page.includes('src="media-lab/isla/'+s.id+'.webp"'));
      assert.equal(s.id,cuts[i][n][0]);
      assert.ok(s.line.includes(cuts[i][n][1]));
    }
    if(i===1)assert.match(frames[0].setup,setup==='window'?/window/:/check-in/);
  }
}
console.log('PASS · Isla House checks three cuts, six cost estimates, goal changes and printable boards.');
