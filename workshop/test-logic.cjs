/* Workshop deterministic state and navigation tests. No DOM rendering claimed. */
const assert=require('node:assert/strict');
const {initial,transition,legacyTarget,stationIndex,limits,JOURNAL,CAREER,CASES,SYSTEMS}=require('./workshop.js');
let s=initial();
assert.equal(s.powered,false);assert.equal(s.envelope,false);
for(const k of ['journal','cv','work']){
 s=transition(s,k+'-prev');assert.equal(s[k],0);
 for(let i=0;i<limits[k]+2;i++)s=transition(s,k+'-next');
 assert.equal(s[k],limits[k]-1);
 for(let i=0;i<limits[k]+2;i++)s=transition(s,k+'-prev');
 assert.equal(s[k],0);
}
s=transition(s,'projector');assert.equal(s.projector,true);s=transition(s,'projector');assert.equal(s.projector,false);
s=transition(s,'gate-next');assert.equal(s.gate,0);
s=transition(s,'power');assert.equal(s.powered,true);
for(let i=1;i<=3;i++){s=transition(s,'gate-next');assert.equal(s.gate,i)}
s=transition(s,'gate-next');assert.equal(s.gate,3);
s=transition(s,'gate-reset');assert.equal(s.gate,0);s=transition(s,'gate-next');
s=transition(s,'power');assert.equal(s.powered,false);assert.equal(s.gate,0);
s=transition(s,'envelope');assert.equal(s.envelope,true);s=transition(s,'envelope');assert.equal(s.envelope,false);
for(const h of ['#case-studies','#work','#nvidia','#experience','#tools','#contact'])assert.equal(legacyTarget(h),'classic.html'+h);
assert.equal(legacyTarget('#main'),null);assert.equal(legacyTarget('#unrecognized'),null);
assert.equal(stationIndex(0,390),0);assert.equal(stationIndex(390,390),1);assert.equal(stationIndex(780,390),2);assert.equal(stationIndex(10000,390),2);
console.log('PASS: 3 bounded page decks; reversible projector, power and envelope; sequential simulated gate; station math and six legacy hash routes.');
/* Integration smoke with mocked DOM events; still not browser QA. */
const vm=require('node:vm'),fs=require('node:fs');let focused;
class E{
 constructor(dataset={}){this.dataset=dataset;this.attrs={};this.events={};this.classes=new Set();this.classList={add:x=>this.classes.add(x),toggle:(x,v)=>v?this.classes.add(x):this.classes.delete(x)};this.clientWidth=390;this.scrollLeft=0;this.style={};this.open=false;this.disabled=false;this.innerHTML=''}
 addEventListener(k,f){(this.events[k]??=[]).push(f)}
 fire(k,e={}){const event={target:this,...e};for(const f of this.events[k]??[])f(event);if(k==='click'&&this.onclick)this.onclick(event)}
 setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}
 focus(){focused=this}scrollTo(o){this.scrollLeft=o.left}
 showModal(){this.open=true}close(){this.open=false;this.fire('close')}
 contains(){return true}querySelectorAll(){return []}closest(){return null}
}
const ids=Object.fromEntries(['viewfinder','inspector','object-content','progress','object-type','close','left','right','sound-toggle'].map(k=>[k,new E()]));
const scenes=[0,1,2].map(i=>new E({station:i})),go=[0,1,2].map(i=>new E({go:i})),objects=['journal','cv','work','lab','contact'].flatMap(object=>[new E({object}),new E({object})]);
const doc={getElementById:k=>ids[k],querySelectorAll(s){if(s==='[data-station]')return scenes;if(s==='[data-go]')return go;if(s==='[data-object]')return objects;const m=s.match(/data-object="(.*?)"/);return m?objects.filter(o=>o.dataset.object===m[1]):[]}};
const media={matches:false,addEventListener(){}},ctxt={document:doc,location:{hash:'',replace(){}},addEventListener(){},matchMedia:()=>media,window:{addEventListener(){},AudioContext:function(){throw Error('mock audio unavailable')}},requestAnimationFrame:f=>f(),setTimeout:f=>{f();return 1},clearTimeout(){}};
vm.runInNewContext(fs.readFileSync(__dirname+'/workshop.js','utf8'),ctxt);
assert.equal(ids.viewfinder.scrollLeft,390);ids.left.fire('click');assert.equal(ids.viewfinder.scrollLeft,0);go[2].fire('click');assert.equal(ids.viewfinder.scrollLeft,780);
const html=()=>ids['object-content'].innerHTML;
const action=a=>{const b=new E({action:a});b.closest=()=>b;ids.inspector.fire('click',{target:b});}
const trigger=k=>{const b=objects.find(o=>o.dataset.object===k);let prevented=false;b.fire('click',{preventDefault:()=>prevented=true});assert.equal(prevented,true);assert.equal(ids.inspector.open,true);assert.equal(focused,ids.close);assert.match(html(),/id="object-title"/);return b}
let b=trigger('journal');action('journal-next');assert.match(html(),/Time is worth protecting/);ids.inspector.close();assert.equal(focused,b);b=trigger('journal');action('journal-next');action('journal-next');assert.match(html(),/Listen on Apple Podcasts/);ids.inspector.close();
b=trigger('cv');action('cv-next');assert.match(html(),/2023\s*–\s*present/);ids.inspector.close();
b=trigger('work');assert.match(html(),/NVIDIA GeForce Philippines/);assert.match(html(),/Vertux, ASUS ROG and MSI/);assert.match(html(),/224.5K/);assert.match(html(),/case-picker/);assert.match(html(),/physical-trigger/);action('work-next');assert.match(html(),/RECON Plumbing NSW/);
ids['object-content'].fire('change',{target:{id:'case-picker',value:'2'}});assert.match(html(),/pwede-pala-02-cover.webp/);assert.match(html(),/href="production.html"/);action('projector');assert.match(html(),/Projection \/ documented work/);assert.match(html(),/<video controls playsinline muted preload="none"/);assert.match(html(),/kt02-excerpt.mp4/);action('work-next');assert.match(html(),/Independent AI systems operations/);action('work-next');assert.match(html(),/Podcast production support/);ids.inspector.close();
b=trigger('lab');assert.match(html(),/Growth Operations Command Center/);assert.match(html(),/Full systems lab/);action('power');assert.match(html(),/LOCAL CONTROL PANEL/);action('gate-next');assert.match(html(),/PREPARED/);action('gate-next');assert.match(html(),/APPROVED/);action('gate-next');assert.match(html(),/SIMULATED RELEASE/);ids.inspector.close();
b=trigger('contact');action('envelope');assert.match(html(),/mailto:hirro.kuizon@gmail.com/);ids.inspector.close();assert.equal(focused,b);assert.equal(objects.filter(o=>o.classes.has('visited')).length,10);
ids['sound-toggle'].fire('click');assert.equal(ids['sound-toggle'].attrs['aria-pressed'],'true');ids['sound-toggle'].fire('click');assert.equal(ids['sound-toggle'].attrs['aria-pressed'],'false');console.log('PASS: mocked DOM navigation, direct object actions, publication media, podcast link, optional sound state, terminal simulation, contact reveal, focus and progress.');

const testFallback=()=>{let prevented=false;objects[0].fire('click',{preventDefault:()=>prevented=true});assert.equal(prevented,false);assert.equal(ids.inspector.open,false)};
ids.inspector.showModal=()=>{throw Error('mock unsupported dialog')};testFallback();
ids.inspector.showModal=undefined;testFallback();
const markup=fs.readFileSync(__dirname+'/../index.html','utf8');
for(const name of ['journal','cv','work','lab','contact']){
 assert.match(markup,new RegExp('<a[^>]+class="hotspot"[^>]+data-object="'+name+'"[^>]+href="#inspect-'+name+'"'));
 assert.match(markup,new RegExp('id="inspect-'+name+'"'));
}
console.log('PASS: native anchors for all five hotspots; failed/missing modal preserves native navigation.');

assert.doesNotMatch(markup,/THE TALYER|class="scene-name"|class="tag"|0 \/ 5 explored|Return to workshop/);
for(const name of ['journal','cv','work','lab','contact']) assert.match(markup,new RegExp('id="inspect-'+name+'"[^>]*><article class="popup-sheet"><div class="popup-top"><a class="popup-close" href="#station-[012]"'));
const css=fs.readFileSync(__dirname+'/workshop.css','utf8');
assert.match(css,/\.fallback-object:target\{display:flex;position:fixed/);
assert.match(css,/font-family:"Ribbon Impression"/);
console.log('PASS: native fixed popup and close links, no visible discovery labels, embedded ribbon font.');

assert.equal(limits.cv,7);assert.equal(limits.work,5);
assert.equal(transition(initial(),'work-pick-2').work,2);
assert.equal(transition(initial(),'work-pick-999').work,4);
// Compare the text in each native record with the equivalent enhanced record.
// The native version uses a different heading depth and lays out all cases together.
const prose = raw => raw.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function record(name) {
  const section = markup.split('id="inspect-'+name+'"')[1].split('</section>')[0];
  return prose(section);
}
const career = record('cv');
const cases = record('work');
for (const entry of CAREER) {
  for (const field of [entry.title, entry.body])
    assert.ok(career.includes(prose(field)), 'Career mismatch for ' + entry.title);
}
for (const entry of CASES) {
  for (const field of [entry.title, entry.meta, entry.body, entry.note, ...entry.metrics.flat()])
    assert.ok(cases.includes(prose(field)), 'Case mismatch for ' + entry.title + ' / ' + field);
}
for(const [title,url,desc] of SYSTEMS){assert.ok(markup.includes(title));assert.ok(markup.includes(url));assert.ok(markup.includes(desc));}
assert.match(markup,/class="fast-link" href="classic.html">Classic/);
assert.match(markup,/class="fast-link" href="cv.html">CV/);
assert.match(markup,/class="fast-link" href="classic.html#contact">Contact/);
assert.match(markup,/name="robots" content="index,follow"/);
console.log('PASS: seven career pages, five cases, four systems, matching native record text, bounded case selection, direct routes, public indexing.');

assert.doesNotMatch(markup,/Living Komiks|K-TALYER Episode 02/);
assert.match(markup,/Kuizonimations · Pwede Pala · Episode 02/);
assert.equal(CASES[2].short,"Pwede Pala");
assert.match(CASES[2].note,/original footage is unchanged/);
console.log("PASS: public branding, reissued cover disclosure, original excerpt reference.");
