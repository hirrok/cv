/* Logic-only smoke test, no browser or dependencies. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class El{
 constructor(dataset={}){this.dataset=dataset;this.handlers={};this.attrs={};this.classes=new Set();this.classList={add:k=>this.classes.add(k),toggle:(k,v)=>v?this.classes.add(k):this.classes.delete(k),remove:k=>this.classes.delete(k)};this.style={};this.clientWidth=390;this.scrollLeft=0;this.disabled=false;this.open=false;}
 addEventListener(k,f){(this.handlers[k]??=[]).push(f)}
 fire(k,e={}){for(const f of this.handlers[k]??[])f({target:this,preventDefault(){},...e});if(k==='click'&&this.onclick)this.onclick(e)}
 setAttribute(k,v){this.attrs[k]=v} removeAttribute(k){delete this.attrs[k]}
 scrollTo({left}){this.scrollLeft=left} focus(){focus=this} setPointerCapture(){}
 showModal(){this.open=true} close(){this.open=false;this.fire('close')}
 closest(){return null}
}
let focus;const ids=Object.fromEntries(['viewfinder','inspector','object-content','progress','object-type','close','left','right','case-body','sheet-count','prev-case','next-case','sheet-handle','sheet'].map(k=>[k,new El()]));
const scenes=[0,1,2].map(i=>new El({station:i})),go=[0,1,2].map(i=>new El({go:i}));
const objects=['journal','cv','work','lab','contact'].flatMap(object=>[new El({object}),new El({object})]);
const doc={getElementById:k=>ids[k],querySelectorAll(s){if(s==='[data-station]')return scenes;if(s==='[data-go]')return go;if(s==='[data-object]')return objects;let m=s.match(/data-object="(.*?)"/);return m?objects.filter(o=>o.dataset.object===m[1]):[]}};
const media={matches:false,addEventListener(){}};const context={document:doc,matchMedia:()=>media,window:{addEventListener(){}},requestAnimationFrame:f=>f(),setTimeout:f=>{f();return 1},clearTimeout(){}};
vm.runInNewContext(fs.readFileSync(__dirname+'/workshop.js','utf8'),context);
assert.equal(ids.viewfinder.scrollLeft,390);assert.equal(go[1].attrs['aria-current'],'location');
ids.left.fire('click');assert.equal(ids.viewfinder.scrollLeft,0);assert.equal(ids.left.disabled,true);assert.equal(go[0].attrs['aria-current'],'location');
ids.right.fire('click');ids.right.fire('click');assert.equal(ids.viewfinder.scrollLeft,780);assert.equal(ids.right.disabled,true);
go[1].fire('click');assert.equal(ids.viewfinder.scrollLeft,390);
ids.viewfinder.scrollLeft=0;ids.viewfinder.fire('scroll');assert.equal(go[0].attrs['aria-current'],'location');
for(const key of ['journal','cv','work','lab','contact']){const trigger=objects.find(o=>o.dataset.object===key);trigger.fire('click');assert.equal(ids.inspector.open,true);assert.equal(focus,ids.close);assert.match(ids['object-content'].innerHTML,/id="object-title"/);if(key==='work'){assert.match(ids['case-body'].innerHTML,/NVIDIA/);ids['next-case'].fire('click');assert.match(ids['case-body'].innerHTML,/RECON/);ids['sheet-handle'].fire('pointerdown',{button:0,clientX:120,pointerId:1});ids['sheet-handle'].fire('pointermove',{clientX:40});ids['sheet-handle'].fire('pointerup',{clientX:40});assert.match(ids['case-body'].innerHTML,/Podcast/);}ids.inspector.close();assert.equal(focus,trigger)}
assert.equal(ids.progress.textContent,'5 / 5 explored');
console.log('PASS: initial desk, station nav, scroll synchronization, all five inspections, focus restoration, case navigation and drag, exploration counter.');
