// Exercise the draft and copy controls without contacting a mail service.
const { readFileSync } = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const markup = readFileSync(path.join(__dirname, '../work.html'), 'utf8');
const js = ['mail','brief'].map(name=>readFileSync(path.join(__dirname, '../workshop/'+name+'.js'), 'utf8')).join('\n');
const options = Object.fromEntries(Array.from(markup.matchAll(/<option value="(\w+)"[^>]*>([^<]+)/g),
  ([,value,text]) => [value,text]));

const media = ['campaign','projection']
  .map(name=>readFileSync(path.join(__dirname,'../media-lab/'+name+'.js'),'utf8')).join('\n');
async function test(topic,code='',match,origin='') {
  const nodes = new Map();
  for (const [,id] of markup.matchAll(/\bid="([^"]+)"/g)) {
    nodes.set(id, {
      value: '', hidden: true,
      addEventListener(name, handler) { this[name] = handler; },
      focus(){}, select(){},
      get selectedOptions() { return [{ textContent: options[this.value] }]; }
    });
  }
  const get = id => nodes.get(id);
  get('service').value = 'other';
  const recipient = markup.match(/id="recipient" href="([^"]+)"/)[1];
  get('recipient').getAttribute = () => recipient;
  const navigator = {};
  vm.runInNewContext(media+'\n'+js, {
    URLSearchParams, navigator, LabEvents:{labels:{pre:'04',campaign:'05',payback:'06'},count(){}}, location: { search: '?service='+topic+'&pilot='+code },
    window: { addEventListener(){} }, document: { getElementById: get, body:{classList:{contains(){return false;}}} }
  });
  const chosen = options[topic] ? topic : 'other';
  assert.equal(get('service').value, chosen);
  assert.equal(get('composer').hidden, false);
  assert.ok(get('scope').value.length <= 540);
  if(match)assert.match(get('scope').value,match);
  else assert.equal(get('scope').value,'');
  get('scope').value = 'Launch • A&B + 50% #1';
  get('reviewer').value = 'Director';
  get('learner').value = 'Technicians';
  get('timeline').value = 'April';
  get('budget').value = 'PHP 100';
  get('composer').input();
  const link = new URL(get('draft').href);
  assert.equal(link.protocol + link.pathname, recipient);
  const source=({pre:'04',campaign:'05',payback:'06'})[code];
  if(origin) {
    assert.equal(link.searchParams.get('subject'), origin+' / '+options[chosen]);
    assert.ok(link.searchParams.get('body').includes(origin));
  } else if(match && source) {
    assert.equal(link.searchParams.get('subject'), 'Systems Lab · '+source+' / '+options[chosen]);
    assert.ok(link.searchParams.get('body').includes('Systems Lab · '+source));
  } else assert.equal(link.searchParams.get('subject'), options[chosen]);
  const body = link.searchParams.get('body');
  assert.equal(get('training-fields').hidden,chosen!=='training');
  assert.equal(body.includes('Technicians'),chosen==='training');
  if (chosen==='training')assert.ok(body.includes(code.startsWith('practice')?'US$1,200':'US$750'));
  for (const id of ['scope','reviewer','timeline','budget']) assert.ok(body.includes(get(id).value));
  assert.equal(link.searchParams.size, 2);
  await get('copy').click();
  assert.equal(get('manual').hidden, false);
  assert.equal(get('manual').value, body);
  let copied;
  navigator.clipboard = {writeText: async text => { copied = text; }};
  await get('copy').click();
  assert.equal(copied, body);
  assert.equal(get('manual').hidden, true);
}
const mediaPlans=[];
for(const [cut,letter,opening] of [['ticket','A','detail'],['traveler','B','reaction']]){
  for(const [goal,subject] of [['place','destination'],['product','product'],['service','service']]){
    for(const [format,aspect] of [['wide','16:9'],['tall','9:16']]){
      mediaPlans.push(test('production','media&cut='+cut+'&goal='+goal+'&format='+format,
        new RegExp(subject+'.*'+aspect+'.*'+opening+'-first'),'Media Lab · Director’s Chair · Cut '+letter));
    }
  }
}
const scenePlans = [];
for(const [desk,subject] of Object.entries({layers:'Compositing',motion:'Cel animation',camera:'Camera direction',sound:'Sound design'})){
  for(const [mode,lens] of Object.entries({film:'Film cut',locked:'Locked',push:'Push in'})){
    scenePlans.push(test('production','scene&frame=36&stack=15&mix=4&desk='+desk+'&camera='+mode,
      new RegExp('01:12 at 24 fps.*'+lens+'.*Harbor, Line art, Cel color, Light & air.*Sound · Horn','s'),
      'Media Lab · '+subject));
  }
}
const editPlans=[];
const labOrigin='Media Lab · The Cutting Room';
for(const [gate,ratio] of Object.entries({w:'16:9',v:'9:16',s:'1:1'}))
  for(const duration of ['6','15'])
    for(const [opening,who] of Object.entries({m:'Traveler',t:'Ticket'}))
      for(const [card,line] of Object.entries({r:'Home by sundown',c:'See sailing times',b:'Book your crossing'}))
        editPlans.push(test('production','edit&cuts='+gate+duration+opening+card,
          new RegExp(ratio+'.*'+duration+'s.*'+who+' first.*'+line),labOrigin));
for(const bad of ['', 'w6mc.w6mc','v6tc.','v16mb','x6tb','w6mx','__proto__','v6mb&cuts=v6mc',
                  'w6tc.v15tc.v6mr.s6tc.s6tr.w15tb.v6mb','w6mc&pilot=film','s6mr%20text'])
  editPlans.push(test('production','edit&cuts='+bad));
Promise.all([
  test('training','practice&from=callback',null,'The Callback'),
  test('training','lesson&from=training',null,'Training pilot'),
  test('training','practice&from=other%0AInjected'),
  test('operations','handoff&from=folder',/knowledge handoff/,'The Red Folder'),
  test('production','product&from=habi',/product film/,'HABI PAIR 64'),
  test('production','ferry&from=ferry',/short animated ad/,'Last Boat Home'),
  test('fractional','campaign&from=isla',/campaign results/,'Isla House'),
  test('fractional','month&from=campaigns',/four weeks/,'Campaign services'),
  ...editPlans,
  test('production','edit&cuts=v15mc.s15tc.w15mc.w15tc.s15mc.v15tc',
      /9:16.*1:1.*16:9.*16:9.*1:1.*9:16.*See sailing times/s,labOrigin),
  test('operations','edit&cuts=w6mr'),
  ...mediaPlans, ...scenePlans,
  test('production','scene&frame=0&stack=board&mix=0&desk=motion&camera=film',
    /00:00.*Storyboard.*Silent/s,'Media Lab · Cel animation'),
  test('production','scene&frame=60&stack=8&mix=4&desk=motion&camera=film'),
  test('production','scene&frame=14&stack=16&mix=4&desk=layers&camera=push'),
  test('production','scene&frame=14&stack=3&mix=0&desk=unknown&camera=push'),
  test('production','scene&frame=14&stack=3&mix=16&desk=sound&camera=push'),
  test('production','scene&frame=14&stack=3&mix=4&desk=sound&camera=toString'),
  test('operations','scene&frame=14&stack=3&mix=4&desk=sound&camera=film'),
  test('production','short',/office story/,'Independent short'),
  test('operations','short'), test('production','media&cut=toString&goal=place&format=tall'),
  test('production','media&cut=traveler&goal=__proto__&format=tall'),
  test('production','media&cut=traveler&goal=service&format=wide%20junk'),
  ...[...Object.keys(options),'unknown'].map(key=>test(key)),
  test('production','pre',/storyboard/),test('fractional','campaign',/creative comparison/),
  test('operations','payback',/automation case/),test('operations','campaign'),
  test('production','film',/continuity/),test('operations','leads',/routing/),
  test('operations','search',/search page/),test('operations','audit',/bottleneck/),
  test('operations','film'),test('other','search'),test('operations','toString')
])
  .then(() => console.log('PASS: draft selection, recipient, special characters and both copy paths.'));

// Customer edits and project context must survive the short mail-app route.
const mail = require('../workshop/mail.js');
const recipient = 'mailto:example@example.com';
const callback = 'My crew\n\nPhoto excludes the ID.\nShow the ID and seal.\nScenario  /  test\n'+'Shot. '.repeat(400);
const isla = 'Objective — Bookings\nChallenger — “A room with a view”\nGive each version its own budget.\n'+'Shot. '.repeat(400);
for (const [text,cut,last] of [[callback,/\nScenario  \/  /,'and seal.'],[isla,/\nGive each version /,'a view”']]){
  const message = mail.worksheet(recipient,'Pilot','Hi,\n',text,cut);
  assert.ok(message.short && message.href.length<=1800);
  assert.ok(new URL(message.href).searchParams.get('body').endsWith(last));
  const edited = mail.worksheet(recipient,'Pilot','Hi,\n','Edited #1 + 50% & roof',cut);
  assert.equal(new URL(edited.href).searchParams.get('body'),'Hi,\nEdited #1 + 50% & roof');
}
const huge = '📷'.repeat(850);
const long = mail.draft(recipient,'Pilot',huge,'On site\n'+huge);
assert.ok(long.short && long.href.length<=1800);
assert.match(new URL(long.href).searchParams.get('body'),/^On site\n📷+…$/u);
console.log('PASS: worksheet summaries, manual edits and long Unicode messages.');
