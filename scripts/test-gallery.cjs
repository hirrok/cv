// Exercise the real player and return handlers against a small DOM fixture.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const origin = 'https://hirrok.github.io/cv/';
const read = name => fs.readFileSync(path.join(__dirname,'..','media-lab',name),'utf8');
const boat = read('boat.js'), projection = read('projection.js');

function element(href=''){
  const events = {};
  return {
    dataset:{},href,
    setAttribute(name,value){this[name]=value},
    getAttribute(name){return this[name]},
    addEventListener(name,fn){(events[name]??=[]).push(fn)},
    fire(name){for(const fn of events[name]||[])fn({preventDefault(){}})},
    querySelector(){return element()},
    getBoundingClientRect(){return {top:30,bottom:300}},
    closest(){return null},
    play(){this.plays=(this.plays||0)+1;return Promise.resolve()},
    append(){},prepend(){},replaceChildren(){},removeAttribute(k){delete this[k]}
  };
}
const url = item => new URL(item.href,origin);
function mount(search=''){
  const nodes=new Map(), root=element();
  function get(selector){
    if(!nodes.has(selector))nodes.set(selector,element());
    return nodes.get(selector);
  }
  const keys=['ticket','traveler'].map(cut=>{
    const key=element('media-lab/'+cut+'.mp4');key.dataset.cut=cut;return key;
  });
  get('[data-goal]').value='place';get('[data-format]').value='wide';
  get('#camera').href='behind-the-camera.html';
  get('#edit').href='cutting-room.html';nodes.set('.ml-edit',get('#edit'));
  root.querySelector=get;
  root.querySelectorAll=s=>s==='details'?[get('.ml-offer'),get('.ml-breakdown')]:keys;
  const document={querySelector:s=>s==='[data-boat-return]'?null:root,createElement:()=>element(),createTextNode:t=>t};
  const window={innerHeight:800,addEventListener(){}};
  const ctx=vm.createContext({window,document,location:{search},URL,URLSearchParams});
  vm.runInContext(projection,ctx);
  vm.runInContext(boat,ctx);
  return {get,keys,root};
}
function goBack(destination){
  const fragment=destination.pathname.endsWith('behind-the-camera.html')?'#camera':'#edit';
  const link=element('last-boat-home.html'+fragment);
  const document={querySelector:s=>s==='[data-boat-return]'?link:null};
  vm.runInNewContext(boat,{document,location:{search:destination.search},URL,URLSearchParams});
  return url(link);
}
// Playback belongs to Last Boat Home, including switching cuts in one visit.
{
  const {get,keys}=mount();
  const spot=get('.ml-gate video');
  assert.equal(spot.src,undefined);
  assert.equal(spot.plays,undefined);
  keys[1].fire('click');
  assert.equal(spot.controls,true);
  assert.equal(spot.plays,1);
  assert.equal(spot.src,'media-lab/traveler.mp4');
  keys[0].fire('click');
  assert.equal(spot.plays,2);
  assert.equal(spot.src,'media-lab/ticket.mp4');
}
let total=0;
for(const cut of ['ticket','traveler'])for(const goal of ['place','product','service'])for(const format of ['wide','tall']){
  const {get,keys,root}=mount();
  keys[Number(cut==='traveler')].fire('click');root.fire('click');
  assert.equal(get('.ml-gate video').src,'media-lab/'+cut+'.mp4');
  for(const [field,val] of [['[data-format]',format],['[data-goal]',goal]]){
    get(field).value=val;get(field).fire('change');root.fire('change');
  }
  for(const panel of ['.ml-breakdown','.ml-offer']){
    get(panel).open=true;get(panel).fire('toggle');
  }
  const code=(format==='tall'?'v':'w')+'15'+(cut==='ticket'?'t':'m')+'r';
  assert.equal(url(get('#edit')).searchParams.get('edit'),code);
  assert(!url(get('#camera')).searchParams.has('edit'));
  for(const panel of ['#edit','#camera']){
    const target=goBack(url(get(panel)));
    assert.equal(target.pathname,'/cv/last-boat-home.html');
    assert.equal(target.hash,panel);
    const restored=mount(target.search).get;
    assert.equal(restored('.ml-gate video').plays,undefined);
    assert.equal(restored('.ml-gate .ml-cover').dataset.cut,cut);
    assert.equal(restored('[data-format]').value,format);
    assert.equal(restored('[data-goal]').value,goal);
    assert(restored('.ml-breakdown').open && restored('.ml-offer').open);
    assert.equal(url(restored('#edit')).searchParams.get('edit'),code);
    assert.equal(url(restored('.ml-send')).searchParams.get('cut'),cut);
    assert.equal(url(restored('.ml-send')).searchParams.get('format'),format);
    assert.equal(url(restored('.ml-send')).searchParams.get('goal'),goal);
    total++;
  }
}
const unsafe='?next=https://example.org/&cut=__proto__&goal=toString&format=square&offer=no&edit=w15tr';
const filtered=goBack(new URL('cutting-room.html'+unsafe,origin));
assert.equal(filtered.href,origin+'last-boat-home.html#edit');
assert.equal(url(mount(unsafe).get('#camera')).search,'');
console.log('PASS · '+total+' ferry tool round trips, both cuts, formats, treatment options, campaign codes and return without autoplay.');
