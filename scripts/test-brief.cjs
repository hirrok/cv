// Exercise the draft and copy controls without contacting a mail service.
const { readFileSync } = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const markup = readFileSync(path.join(__dirname, '../work.html'), 'utf8');
const js = readFileSync(path.join(__dirname, '../workshop/brief.js'), 'utf8');
const options = Object.fromEntries(Array.from(markup.matchAll(/<option value="(\w+)"[^>]*>([^<]+)/g),
  ([,value,text]) => [value,text]));

const media = readFileSync(path.join(__dirname, '../media-lab/projection.js'), 'utf8');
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
  if(match)assert.match(get('scope').value,match);
  else assert.equal(get('scope').value,'');
  get('scope').value = 'Launch • A&B + 50% #1';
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
  for (const id of ['scope','timeline','budget']) assert.ok(body.includes(get(id).value));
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
Promise.all([
  ...mediaPlans,
  test('production','short',/office story/,'Media Lab · Independent short'),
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
