/* Execute the real handlers against the controls and button labels in both shipped pages. */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.resolve(__dirname, '..'), dir = path.join(root, 'media-lab/habi');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const noop = () => {};
function element(attrs = '', textContent = '') {
  const attr = Object.fromEntries([...attrs.matchAll(/([\w-]+)="(.*?)"/g)].map(x => [x[1], x[2]]));
  return {
    textContent, value:attr.value || '', valueAsNumber:Number(attr.value), validity:{valid:true},
    src:attr.src, alt:attr.alt, checked:/\bchecked\b/.test(attrs), hidden:/\bhidden\b/.test(attrs),
    dataset: {mode: attr['data-mode']}, style:{setProperty:noop}, classList:{toggle:noop, add:noop, remove:noop},
    clientWidth:400, paused:true, readyState:0, currentTime:0, duration:60,
    events:{}, addEventListener(type, fn) { this.events[type] = fn; },
    querySelectorAll:()=>[], setAttribute(key,val){attr[key]=val;}, getAttribute(key){return key==='src'?this.src:attr[key];},
    setPointerCapture:noop, focus:noop, select:noop, play(){this.paused=false;return Promise.resolve();},
    pause(){this.paused=true;}, load(){this.readyState=0;this.currentTime=0;},
    showModal(){this.open=true;}, close(){this.open=false;this.onclose?.();}, lastChild:{textContent:''}
  };
}
function mount(studio = false, search = '', portrait = false) {
  const html = read(studio ? 'component-studio.html' : 'product-spotlight.html');
  const dom = new Map(), get = id => {assert(dom.has(id), id);return dom.get(id);};
  for (const match of html.matchAll(/<[\w-]+\b([^<>]*?\bid="([^"]+)"[^<>]*)>([^<]*)/g)) {
    assert(!dom.has(match[2]), 'Duplicate id ' + match[2]);
    dom.set(match[2], element(match[1], match[3]));
  }
  for (const id of studio ? ['views','shots','lights','parts','formats'] :
       ['compare','steps','details','shots','lights','formats']) {
    const contents = html.split('id="' + id + '"')[1].split(id === 'views' ? '</nav>' : '</div>')[0];
    const list = [...contents.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)].map(m=>element(m[1],m[2]));
    assert(list.length, id);
    get(id).querySelectorAll = () => list;
  }
  const events = {}, back=element(), main=element(), frames=new Map();
  let frame=0;
  if (!studio) {
    get('scope').value='Film and interactive page';get('format').value='Desktop and mobile';
    get('calculator').reset=()=>{get('paid').valueAsNumber=6000;get('months').valueAsNumber=12;get('passed').checked=true;};
  }
  const ctx = {
    URLSearchParams, URL, matchMedia:q=>({matches:q.includes('portrait') && portrait || q.includes('reduced-motion')}),
    window:{location:{search},addEventListener(type,fn){events[type]=fn;}},
    navigator:{}, document:{getElementById:get,querySelector:s=>s==='.back'?back:main,
      addEventListener(type,fn){events[type]=fn;}},
    requestAnimationFrame(fn){frames.set(++frame,fn);return frame;},cancelAnimationFrame(i){frames.delete(i);},
    Image:class {set src(url){this.url=url;this.onload?.();}get src(){return this.url;}}
  };
  const script=studio?'studio.js':'spotlight.js';
  vm.runInNewContext(fs.readFileSync(path.join(dir,script),'utf8'),ctx,{filename:script});
  function tick(){for(const [n,fn] of [...frames]){frames.delete(n);fn(1);}}
  function click(id, i) {
    const item = get(id);
    const button = i == null ? item : item.querySelectorAll()[i];
    const response = button.onclick({preventDefault:noop});
    if (i != null) assert.deepEqual(item.querySelectorAll().map(b=>b.getAttribute('aria-pressed')),
      item.querySelectorAll().map((b,j)=>String(i===j)), id);
    return response;
  }
  return {get, click, tick, ctx, events, main, back};
}
async function run() {
  const {get, click, tick, ctx, events} = mount();
  assert.equal(get('film').src,undefined);
  for (const i of [0,1]) {
    click('compare',i);
    assert.equal(get('original').hidden,Boolean(i));
    assert.equal(get('replacement').hidden,!i);
    assert(get('capacity').textContent.includes(i?'32 GB':'16 GB'));
  }
  [0,16,26,36].forEach((frame,i)=>{
    click('steps',i);assert(get('step-image').src.endsWith('/x'+frame+'.webp'));
  });
  for(let n=-180;n<=180;n+=10){
    get('degrees').value=String(n);get('degrees').oninput();tick();
    assert(get('plate').src.endsWith('/r'+((n/10+36)%36)+'.webp'));
  }
  click('reset');tick();
  get('model').onpointerdown({button:0,isPrimary:true,pointerId:8,clientX:0});
  get('model').onpointermove({pointerId:8,clientX:100});tick();
  assert.equal(get('angle').textContent,'80°');
  get('model').onpointercancel();
  click('details',1);tick();assert(get('plate').src.endsWith('/c20.webp'));
  click('details',2);tick();assert(get('plate').src.endsWith('/a1.webp'));
  click('details',0);tick();assert(get('plate').src.endsWith('/r8.webp'));
  const gpu=mount();
  gpu.ctx.HabiOptics=()=>()=>true;
  gpu.get('degrees').value='53';gpu.get('degrees').oninput();gpu.tick();
  assert(gpu.get('plate').hidden && !gpu.get('surface').hidden);
  gpu.get('surface').events.webglcontextlost();gpu.tick();
  assert(gpu.get('surface').hidden && gpu.get('plate').src.endsWith('r5.webp'));
  console.log('PASS · Kit comparison, four upgrade stages, 36 fallback angles, drag, detail and context-loss handling.');

  const studio = mount(true);
  assert.equal(studio.main.dataset.page,'product');assert.equal(studio.back.href,undefined);
  assert.equal(mount(true,'?from=spotlight&view=layers').back.href,'product-spotlight.html#upgrade');
  const invalid=mount(true,'?from=spotlight&view=camera&light=4&shot=1.1&redirect=outside');
  assert.equal(invalid.back.href,'product-spotlight.html?shot=0&light=0#studio');
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    click('shots',i);click('lights',j);
    const src=get('photo').src;
    assert(src.endsWith('/c'+i+j+'.webp') && fs.existsSync(path.join(root,src)));
    const target=new URL(get('open-studio').href,'https://example.org/');
    const workbench=mount(true,target.search);
    assert.equal(workbench.main.dataset.page,'camera');
    assert.equal(workbench.back.href,'product-spotlight.html?shot='+i+'&light='+j+'#studio');
    workbench.click('shots',(i+1)%3);workbench.click('lights',(j+1)%3);
    const back = new URL(workbench.back.href,'https://example.org/');
    assert(mount(false,back.search).get('photo').src.endsWith('/c'+((i+1)%3)+((j+1)%3)+'.webp'));
  }
  console.log('PASS · All nine camera presets round-trip with Studio, untrusted presets ignored, original entry unchanged.');
  for(const [price,months,pass,valid,expected] of [
    [6000,24,true,true,'2400.00'],[6000,25,true,true,'0.00'],[6000,0,false,true,'0.00'],
    [8287.42,1,true,true,'3314.97'],[0.01,0,true,true,'0.00'],[10000000,24,true,true,'4000000.00'],
    [1.111,1,true,false,'—'],[0,22,true,true,'—'],[1e7+1,22,true,true,'—'],[-1,1,true,true,'—'],
    [500,1.5,true,true,'—'],[500,-1,true,true,'—'],[500,601,true,true,'—'],[NaN,1,true,true,'—'],
    [6000,NaN,true,true,'—'],[6000,600,true,true,'0.00']
  ]) {
    for (const [el,age,ok,output] of [[get,'months','passed','credit'],[studio.get,'age','works','amount']]){
      el('paid').valueAsNumber=price;el('paid').validity.valid=valid;
      el(age).valueAsNumber=months;el(ok).checked=pass;el('calculator').oninput();
      assert.equal(el(output).textContent.replace(/[,\s₱]/g,''),expected);
    }
  }
  click('defaults');assert(get('credit').textContent.includes('2,400.00'));
  console.log('PASS · Sixteen credit cases against both implementations, including rounding, inspection, invalid values and the 24-month boundary.');

  click('watch');const film=get('film');assert(get('cinema').open);
  assert(film.src.endsWith('wide.mp4') && !film.paused);
  film.readyState=4;film.onloadedmetadata();film.currentTime=27.25;
  click('formats',1);assert(film.src.endsWith('tall.mp4'));
  click('formats',0);click('formats',1);film.readyState=4;film.onloadedmetadata();
  assert.equal(film.currentTime,27.25);assert(!film.paused);
  film.pause();click('formats',0);assert(film.paused);
  click('end-film');assert(film.paused && !get('cinema').open);
  click('watch');ctx.document.hidden=true;events.visibilitychange();assert(film.paused);
  get('cinema').close();
  const phone=mount(false,'',true);phone.click('watch');assert(phone.get('film').src.endsWith('tall.mp4'));
  phone.events.pagehide();assert(phone.get('film').paused);
  console.log('PASS · On-demand wide and vertical selection, rapid switching, playhead, pause, close and page visibility.');

  click('inquire');assert(get('brief').open);
  get('product').value='茶 & steel + 45% ?\nA #1';get('timing').value='June';get('proposal').oninput();
  const email=new URL(get('email').href), body=email.searchParams.get('body');
  assert.equal(email.protocol,'mailto:');assert.equal(email.pathname,'hirro.kuizon@gmail.com');
  assert(body.includes(get('product').value) && body.includes('Macro / Amber'));
  assert.equal([...email.searchParams.keys()].length,2);
  await click('copy');assert(!get('manual').hidden && get('manual').value===body);
  get('reference').checked=false;get('proposal').oninput();assert(get('manual').hidden);
  let copied='';ctx.navigator.clipboard={writeText:t=>{copied=t;}};
  await click('copy');assert(copied.includes('June') && !copied.includes('Macro / Amber'));
  click('dismiss');assert(!get('brief').open);
  console.log('PASS · Editable production draft, selected camera, recipient, Unicode and special characters, both copy paths.');
}
run().catch(err=>{console.error(err);process.exitCode=1;});
