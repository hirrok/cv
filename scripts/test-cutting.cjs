// Check native MP4 headers, motion timings, contact sheets and the public cut IDs.
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const assert=require('node:assert/strict');
const dir=path.join(__dirname,'../media-lab');
const model=vm.runInNewContext(fs.readFileSync(path.join(dir,'campaign.js'),'utf8')+'\nCampaign');
let seen=0;
for(const [code,gate] of Object.entries({w:'wide',s:'square',v:'tall'})){
  const base=path.join(dir,'cuts',gate);
  assert.equal(fs.readFileSync(base+'.webp').toString('ascii',8,12),'WEBP');
  const data=fs.readFileSync(base+'.bin'), end=4+data.readUInt32LE(0);
  const [offsets,movies]=JSON.parse(data.toString('utf8',4,end));
  assert.equal(offsets[0],0);
  assert.equal(offsets.at(-1),data.length-end);
  assert.ok(offsets.every((offset,i)=>!i || offset>offsets[i-1]));
  assert.equal(Object.keys(movies).length,12);
  for(const [name,parts] of Object.entries(movies)){
    const cut=model.edit(code+name);
    assert.equal(cut.gate,gate);
    assert.equal(cut.strip.at(-1).stop,Number(cut.length)*24);
    assert.equal(cut.strip[0].name,cut.hook==='t'?'Ticket':'Glance');
    assert.ok(parts.every(i=>Number.isInteger(i)&&i>=0&&i+1<offsets.length));
    const movie=Buffer.concat(parts.map(i=>data.subarray(end+offsets[i],end+offsets[i+1])));
    assert.equal(movie.toString('ascii',4,8),'ftyp');
    const pos=movie.indexOf('mvhd');
    assert.ok(pos>0 && movie.indexOf('avc1')>0 && movie.indexOf('mp4a')>0);
    assert.equal(movie.readUInt32BE(pos+16)*Number(cut.length),movie.readUInt32BE(pos+20));
    const mdat=movie.indexOf('mdat')-4;
    assert.equal(mdat+movie.readUInt32BE(mdat),movie.length);
    seen++;
  }
}
assert.equal(seen,36);
console.log('PASS: 36 complete edits at 24 fps, three gates and matching campaign delivery choices.');
