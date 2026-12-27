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
const bookmarks = {
 '#case-studies':'work.html#case-studies', '#work':'work.html',
 '#nvidia':'case-studies/nvidia-geforce-ph.html', '#experience':'cv.html#experience',
 '#tools':'systems-lab.html', '#contact':'work.html#brief'
};
for(const [hash,path] of Object.entries(bookmarks)) assert.equal(legacyTarget(hash),path);
for(const hash of ['#main','#station-0','#inspect-index','#inspect-contact','#unrecognized'])
 assert.equal(legacyTarget(hash),null);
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
const ids=Object.fromEntries(['inspect','inspector','object-content','object-type','close','sound-toggle'].map(k=>[k,new E()]));
const scrollModes=[];
ids['object-content'].querySelector=selector=>selector==='video'?{scrollIntoView(o){scrollModes.push(o.behavior)}}:null;
const objects=['journal','cv','work','lab','contact'].map(object=>new E({object}));
for(const o of objects)o.closest=s=>s==='[data-object]'?o:null;
const doc={getElementById:k=>ids[k]};
const media={matches:false,addEventListener(){}},ctxt={document:doc,location:{hash:'',replace(){}},addEventListener(){},matchMedia:()=>media,window:{addEventListener(){},AudioContext:function(){throw Error('mock audio unavailable')}},requestAnimationFrame:f=>f(),setTimeout:f=>{f();return 1},clearTimeout(){}};
vm.runInNewContext(fs.readFileSync(__dirname+'/workshop.js','utf8'),ctxt);
const html=()=>ids['object-content'].innerHTML;
const action=a=>{const b=new E({action:a});b.closest=()=>b;ids.inspector.fire('click',{target:b});}
const trigger=k=>{const b=objects.find(o=>o.dataset.object===k);let prevented=false;ids.inspect.fire('click',{target:b,preventDefault:()=>prevented=true});assert.equal(prevented,true);assert.equal(ids.inspector.open,true);assert.equal(focused,ids.close);assert.match(html(),/id="object-title"/);return b}
let b=trigger('journal');
assert.ok(limits.journal >= 1);
for(let i=0;i<limits.journal;i++) {
  if (i>0) action('journal-next');
  assert.ok(html().includes(JOURNAL[i].title));
  assert.ok(html().includes(JOURNAL[i].body));
}
if(limits.journal===1){
  assert.doesNotMatch(html(),/data-drag|journal-(prev|next)|paper-controls|Turn (back|the page)/);
} else {
  assert.match(html(),/data-drag="journal" data-action="journal-prev"/);
  action('journal-prev');
  assert.ok(html().includes(JOURNAL.at(-2).title));
}
ids.inspector.close();
assert.equal(focused,b);
b=trigger('cv');action('cv-next');assert.match(html(),/2023\s*–\s*present/);
for(let i=1;i<limits.cv-1;i++)action('cv-next');
assert.match(html(),/data-drag="cv" data-action="cv-prev"/);
ids.inspector.close();
b=trigger('work');assert.match(html(),/NVIDIA GeForce Philippines/);assert.match(html(),/Vertux, ASUS ROG and MSI/);assert.match(html(),/224.5K/);assert.match(html(),/case-picker/);assert.match(html(),/physical-trigger/);action('work-next');assert.match(html(),/RECON Plumbing NSW/);
ids['object-content'].fire('change',{target:{id:'case-picker',value:'2'}});assert.match(html(),/office-scene\.jpg/);assert.match(html(),/href="production.html"/);action('projector');assert.deepEqual(scrollModes,['smooth']);
media.matches=true;action('projector');action('projector');assert.deepEqual(scrollModes,['smooth','auto']);media.matches=false;
assert.match(html(),/Projection \/ documented work/);assert.match(html(),/<video controls playsinline muted preload="none"/);assert.match(html(),/kt02-excerpt.mp4/);action('work-next');assert.match(html(),/Independent AI systems operations/);action('work-next');assert.match(html(),/Podcast production support/);
assert.match(html(),/data-drag="work" data-action="work-prev"/);
action('work-prev');assert.match(html(),/Independent AI systems operations/);ids.inspector.close();
b=trigger('lab');assert.match(html(),/Growth Operations Command Center/);assert.match(html(),/Full systems lab/);action('power');assert.match(html(),/LOCAL CONTROL PANEL/);action('gate-next');assert.match(html(),/PREPARED/);action('gate-next');assert.match(html(),/APPROVED/);action('gate-next');assert.match(html(),/SIMULATED RELEASE/);ids.inspector.close();
b=trigger('contact');action('envelope');assert.match(html(),/mailto:hirro.kuizon@gmail.com/);ids.inspector.close();assert.equal(focused,b);
ids['sound-toggle'].fire('click');assert.equal(ids['sound-toggle'].attrs['aria-pressed'],'true');ids['sound-toggle'].fire('click');assert.equal(ids['sound-toggle'].attrs['aria-pressed'],'false');console.log('PASS: mocked DOM navigation, direct object actions, publication media, Field Journal controls, optional sound state, terminal simulation, contact reveal, nested dialog focus restoration.');

const testFallback=()=>{let prevented=false;ids.inspect.fire('click',{target:objects[0],preventDefault:()=>prevented=true});assert.equal(prevented,false);assert.equal(ids.inspector.open,false)};
ids.inspector.showModal=()=>{throw Error('mock unsupported dialog')};testFallback();
ids.inspector.showModal=undefined;testFallback();
const markup=fs.readFileSync(__dirname+'/../index.html','utf8');
for(const name of ['journal','cv','work','lab','contact']){
 assert.match(markup,new RegExp('<a[^>]+class="closeup"[^>]+data-object="'+name+'"[^>]+href="#inspect-'+name+'"'));
 assert.match(markup,new RegExp('id="inspect-'+name+'"'));
}
console.log('PASS: native anchors for all five close-ups; failed/missing modal preserves native navigation.');

assert.doesNotMatch(markup,/<nav\b|class="(?:masthead|wayfinding|routes|directory)"/);
assert.match(markup,/data-open="index" aria-label="Hirro Kuizon · Portfolio index"/);
for(const name of ['journal','cv','work','lab','contact','index']) assert.match(markup,new RegExp('id="inspect-'+name+'"[^>]*>\\s*<article class="popup-sheet">\\s*<div class="popup-top"><a class="popup-close" href="#station-[012]"'));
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
assert.doesNotMatch(record('journal'),/Ibig Sabihin|Apple Podcasts/i);
for (const {title,body} of JOURNAL) {
  const path = body.match(/href="(journal\/[a-z0-9-]+\.html)"/)[1];
  const article = prose(fs.readFileSync(__dirname+'/../'+path,'utf8'));
  for (const field of [title,body]) {
    assert.ok(record('journal').includes(prose(field)), 'Notebook mismatch for '+title);
    assert.ok(article.includes(prose(field).replace(/(Read the full note|Open as a page) →$/, '').trim()), 'Article mismatch for '+title);
  }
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
for(const route of ['classic.html','cv.html','#inspect-index','#inspect-contact','media-lab.html','work.html','work.html#brief'])
  assert.ok(markup.includes('href="'+route+'"'),route);
assert.match(markup,/name="robots" content="index,follow"/);
console.log('PASS: seven career pages, five cases, four systems, matching native record text, bounded case selection, direct routes, public indexing.');

assert.match(markup,/Media Lab · Independent short/);
assert.equal(CASES[2].short,'Media Lab');
assert.equal(CASES[2].title,'Silent office animation');
assert.equal(CASES[2].cover,'workshop/office-scene.jpg');
assert.match(CASES[2].note,/original footage is unchanged/);
console.log('PASS: Media Lab title, neutral poster and original excerpt reference.');
require('../scripts/test-room.cjs');
