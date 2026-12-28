const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const here=path.join(__dirname,'../media-lab/habi');
const build=require(path.join(here,'model.js'));
const mesh=build(0);
assert.equal(mesh.length,9);
assert.equal(mesh[4].length,0);
for(let i=0;i<4;i++){
 const band=mesh[i];assert(band.length>0 && band.length%24===0 && band.every(Number.isFinite));
 for(let j=7;j<band.length;j+=8)assert.equal(band[j],i);
}
for(const [letter,n] of [['r',36],['x',37],['a',3],['c',9]]){
 for(let i=0;i<n;i++){
  const key=letter+(letter==='c'?String(Math.floor(i/3))+i%3:i);
  assert.equal(fs.readFileSync(path.join(here,'angles',key+'.webp')).toString('ascii',8,12),'WEBP');
 }
}
for(const name of ['wide','tall']){
 const data=fs.readFileSync(path.join(here,name+'.mp4'));
 assert.equal(data.toString('ascii',4,8),'ftyp');assert(data.indexOf('moov')>0 && data.indexOf('moov')<data.indexOf('mdat'));
 assert(data.length<18000000);
}
for(const name of ['optics.js','studio.js'])new (require('node:vm').Script)(fs.readFileSync(path.join(here,name),'utf8'));
console.log('PASS: four DIMMs, 85 studio views and two fast-start films.');
// Execute the production handlers with a minimal DOM so missing listeners fail the suite.
const dom=new Map(),noop=()=>{};
const html=fs.readFileSync(path.join(here,'../../component-studio.html'),'utf8');
for(const match of html.matchAll(/\bid="([^"]+)"/g)){
 dom.set(match[1],{addEventListener:noop,querySelectorAll:()=>[],style:{setProperty:noop},pause:noop,
   dataset:{},setAttribute:noop,showModal(){this.open=true},close(){this.open=false}});
}
const el=id=>dom.get(id);
const ctx={window:{addEventListener:noop},matchMedia:()=>({matches:false}),
  document:{getElementById:el,querySelector:()=>({dataset:{}}),addEventListener:noop},
  requestAnimationFrame:()=>1,cancelAnimationFrame:noop};
require('node:vm').runInNewContext(fs.readFileSync(path.join(here,'studio.js'),'utf8'),ctx);
el('paid').valueAsNumber=6000;el('paid').validity={valid:true};
el('age').valueAsNumber=24;el('works').checked=true;
el('estimate').onclick();
assert.equal(el('calculator').open,true);
const credit=()=>{el('calculator').oninput();return el('amount').textContent.replace(/[,\s₱]/g,'')};
assert.equal(credit(),'2400.00');
el('age').valueAsNumber=25;assert.equal(credit(),'0.00');
el('age').valueAsNumber=5;el('works').checked=false;assert.equal(credit(),'0.00');
el('works').checked=true;el('paid').valueAsNumber=8287.42;assert.equal(credit(),'3314.97');
el('age').valueAsNumber=2.5;assert.equal(credit(),'—');
el('age').valueAsNumber=2;el('paid').valueAsNumber=-1;assert.equal(credit(),'—');
el('endCalc').onclick();assert.equal(el('calculator').open,false);
console.log('PASS: calculator opens and closes, term, price, rounding and inspection checks.');
