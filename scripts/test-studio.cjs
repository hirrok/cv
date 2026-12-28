// Exercise the release scripts with the choices and ids from the actual HTML.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const src = name => readFileSync(join(__dirname,'..',name),'utf8');

function runPage(file,key) {
  const html=src(file);
  const ids=Object.fromEntries(Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>[m[1],node()]));
  const get=id=>{ assert.ok(ids[id],'Missing '+id);return ids[id]; };
  function node(dataset={}) {
    return {dataset,style:{setProperty(){}},classList:{toggle(){}},focus(){},setAttribute(k,v){this[k]=v;},
      querySelectorAll(){return this.children},querySelector(){return this.children[0]}};
  }
  const choices=(s,attr)=>Array.from(s.matchAll(new RegExp('data-'+attr+'="([^"]+)"','g')),m=>node({[attr]:m[1]}));
  if(key==='pre'){
    get('project').value='coffee';
    for(const field of ['opening','coverage','constraint']) {
      get(field).children=choices(html.split('id="'+field+'"')[1].split('</fieldset>')[0],'opt');
      assert.equal(get(field).children.length,2);
    }
  }else{
    get('objective').children=choices(html,'goal');
    get('ads').querySelectorAll=()=>get('ads').children=choices(get('ads').innerHTML,'ad');
  }
  const exports=[];
  const context={Lab:{complete(){},clearExport(){},reveal(){},download:(...args)=>exports.push(args)},
    cancelAnimationFrame(){},document:{getElementById:get,addEventListener(){},querySelectorAll:()=>choices(html,'shot')}};
  vm.runInNewContext(src('lab/boards.js')+'\n'+src('lab/isla-data.js')+'\n'+src('lab/'+key+'.js'),context);
  return {get,exports};
}
const pre=runPage('pre-production.html','pre'), p=pre.get;
p('build').onclick();
assert.ok(p('plan').hidden && p('warning').textContent);
const unique=new Set();
for(const project of ['coffee','stay'])for(const a of [0,1])for(const b of [0,1])for(const c of [0,1]){
  p('project').value=project;
  p('project').onchange();
  p('opening').children[a].onclick();
  p('coverage').children[b].onclick();
  p('constraint').children[c].onclick();
  p('build').onclick();
  assert.equal(p('plan').hidden,false);
  const output=p('shoot').textContent;
  unique.add(output);
  assert.ok(output.includes('00–04 s    '+(a?'Insert':'Wide')));
  assert.match(output,/04–11 s[\s\S]*11–15 s/);
  assert.ok(output.includes(b?'Slider':'Tripod'));
  assert.equal(p('next-campaign').hidden,project!=='stay');
  p('save-board').onclick();
  const [board,name]=pre.exports.pop();
  assert.equal(name,project+'-storyboard.html');
  assert.equal((board.match(/<svg/g)||[]).length,3);
  assert.doesNotMatch(board,/<script|undefined|NaN/);
  p('opening').children[1-a].onclick();
  assert.ok(p('plan').hidden);
}
assert.equal(unique.size,16);
const campaign=runPage('campaign-intelligence.html','campaign'), c=campaign.get;
c('allocate').onclick();
assert.match(c('decision').textContent,/Pick/);
for(const [i,winner,price] of [[0,'B · Room 07','₱250'],[1,'C · Weekend','₱1,200']]){
  c('objective').children[i].onclick();
  assert.ok(c('verdict').hidden);
  assert.equal(c('ads').children.length,3);
  for(const ad of c('ads').children){
    ad.onclick();
    assert.ok(c('verdict').hidden);
    c('allocate').onclick();
    assert.ok(!c('verdict').hidden);
    assert.ok(c('report').textContent.includes('Recommendation: '+winner+' at '+price));
    assert.match(c('report').textContent,/Sample campaign/);
  }
}
c('reset-ads').onclick();
assert.ok(c('verdict').hidden && !c('report').textContent);
const events=[];
const store=new Map();
const handlers={document:{dispatchEvent:e=>events.push(e.detail)},CustomEvent:function(n,opts){return opts},
  sessionStorage:{getItem:x=>store.get(x),setItem:(x,v)=>store.set(x,v)}};
vm.runInNewContext(src('lab/events.js')+'\nLabEvents.count("pre","complete"); LabEvents.count("pre","cost=42"); LabEvents.count("xxx","draft");',handlers);
assert.equal(events.length,1);
assert.deepEqual(Object.keys(events[0]),['pilot','action']);
assert.equal(events[0].pilot,'pre');
assert.equal(events[0].action,'complete');
assert.deepEqual(JSON.parse(store.get('hk.lab.totals.v1')),{'pre.complete':1});
console.log('PASS: 16 production plans and boards, six ad decisions, stale results and event allowlist.');
