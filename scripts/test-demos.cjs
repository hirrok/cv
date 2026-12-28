// Exercise the page scripts from the shipped demos with a minimal document.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function demo(filename) {
  const html = fs.readFileSync(path.join(__dirname, '..', filename), 'utf8');
  const fields = new Map();
  for (const [, id, attrs] of html.matchAll(/<\w+[^>]*\bid="([^"]+)"([^>]*)>/g)) {
    fields.set(id, { value: attrs.match(/\bvalue="([^"]+)"/)?.[1] ?? '', style: {}, addEventListener(name,cb){this[name]=cb;}, setAttribute(k,v){this[k]=v;}, dataset:{}, focus(){this.focused=true},scrollIntoView(){this.revealed=true}, appendChild() {}, prepend() {} });
  }
  const get = id => {
    assert.ok(fields.has(id), 'Missing control ' + id);
    return fields.get(id);
  };
  const errors = [];
  const api = { Lab:{clearExport(){},complete(){},reveal(n){n.focus();}}, window:{addEventListener(){}}, location:{search:''}, URLSearchParams, document: {querySelectorAll:()=>[],getElementById: get, createElement: () => ({})}, alert: message => errors.push(message) };
  const key = html.match(/<body data-program="([a-z]+)">/)[1];
  const script = fs.readFileSync(path.join(__dirname,'../lab/'+key+'.js'),'utf8');
  if(key==='cost')for(const node of fields.values()){
    let val=node.value;
    Object.defineProperty(node,'value',{get:()=>val,set:value=>{val=String(value);}});
  }
  vm.runInNewContext(script, api, {filename});
  return {api, get, errors};
}

const roi = demo('roi-estimator.html');
assert.equal(roi.get('payback').textContent,'1.6 months');
assert.match(roi.get('business-case').textContent,/First-year net: \$1,610/);
assert.equal(roi.get('include-case').checked,false);
function estimate(labor, setup, monthly, result) {
  for (const [field,value] of Object.entries({labor, setup, monthly}))
    roi.get(field).value = String(value);
  roi.api.run();
  assert.deepEqual(roi.errors, []);
  assert.equal(roi.get('payback').textContent, result);
}
estimate('', 250, 40, 'Not estimated');
estimate(4, 250, 40, '6.6 months');
assert.equal(roi.get('firstCost').textContent, '$730');
assert.equal(roi.get('runCost').textContent, '$480');
assert.equal(roi.get('headline').textContent, '234 hrs');
estimate(4, 0, 40, '0.0 months');
estimate(4, 250, 0, '3.2 months');
for (const cost of [78,90]) estimate(4, 250, cost, 'No positive direct-savings case');
estimate(0, 250, 0, 'No positive direct-savings case');
roi.get('setup').value = '';
roi.api.run();
assert.match(roi.get('empty').textContent,/valid/);
assert.equal(roi.get('result').hidden,true);
assert.equal(roi.get('include-case').disabled,true);
for(const [unit,prefix] of [['PHP','₱'],['AUD','A$'],['USD','$']]){
  roi.get('currency').value=unit;
  for(const example of ['studio','trade','agency']){
    roi.api.preset(example);
    assert.ok(roi.get('runCost').textContent.startsWith(prefix));
    assert.ok(!roi.get('result').hidden);
    assert.ok(roi.get('business-case').textContent.includes(unit));
  }
}
roi.get('cash').value='0';
estimate(10,250,40,'No positive direct-savings case');
assert.equal(roi.get('net').textContent,'-$730');
roi.get('cash').value='50';
estimate(10,250,40,'4.3 months');
roi.get('revenue').value='';
estimate(10,250,40,'4.3 months');
assert.match(roi.get('business-case').textContent,/Capacity value omitted/);
for(const [id,value] of [['base','91'],['hours','5000'],['team','2.5'],['cash','101'],['monthly','-1']]){
  roi.api.preset('agency');roi.get(id).value=value;roi.api.run();
  assert.ok(roi.get('result').hidden);
  assert.ok(roi.get('empty').textContent);
}
console.log('PASS: payback, separate costs, missing inputs and nonpositive savings.');

const ops = demo('growth-operations-command-center.html');
for (const [name,n,total] of [['baseline',5,4589], ['campaign',7,7133], ['risk',6,5889]]) {
  ops.api.loadScenario(name);
  const amounts = [...ops.get('pipeline').innerHTML.matchAll(/<small>\$([\d,]+)<\/small>/g)]
    .map(m => Number(m[1].replaceAll(',', '')));
  assert.equal(amounts.length,n);
  assert.equal(amounts.reduce((a,b) => a+b, 0), total);
  assert.equal(Number(ops.get('s-leads').textContent), n);
  assert.equal(ops.get('s-value').textContent, '$'+total.toLocaleString('en-US'));
  const count = ops.get('contentRows').innerHTML.match(/class="item"/g).length;
  assert.equal(Number(ops.get('s-content').textContent),count);
  assert.equal(ops.get('approve').disabled,true);
  ops.api.generate('brief');
  assert.match(ops.get('output').innerHTML,/not released/);
  assert.equal(ops.get('approve').disabled,false);
}
console.log('PASS: lead counts, pipeline sums, content counts and review state in all scenarios.');

// Check the workflow demo’s default inquiry and its failure path.
const trace = demo('automation-workflow-trace.html');
const traceHTML = fs.readFileSync(path.join(__dirname,'../automation-workflow-trace.html'),'utf8');
trace.get('source').value = traceHTML.match(/id="source"><option>([^<]+)/)[1];
trace.get('intent').value = traceHTML.match(/id="intent"><option value="(\d+)"/)[1];
trace.get('message').value = traceHTML.match(/id="message"[^>]*>([^<]+)/)[1];
trace.api.runFlow(false);
const lead = JSON.parse(trace.get('json').textContent);
assert.equal(lead.score,90);
assert.equal(lead.contact.name,'Maya Chen');
assert.equal(lead.estimated_value,4200);
assert.equal(lead.status,'qualified');
assert.equal(lead.next_action,'review_followup');
trace.api.runFlow(true);
const rejected = JSON.parse(trace.get('json').textContent);
assert.equal(rejected.reason,'validation_error');
assert.equal(rejected.status,'rejected');
assert.ok(!('followup_draft' in rejected));
console.log('PASS: the sample inquiry scores 90 and holds the reply. Incomplete intake is rejected.');

const a = ops.api;
const rendered = id => ops.get(id).innerHTML;
a.loadScenario('baseline');
a.generate('followup');
assert.match(rendered('output'),/Evergreen Dental/);
assert.doesNotMatch(rendered('output'),/Mesa Foods|operating signal|Retention content/);
a.chooseLead(4,true);
assert.match(rendered('output'),/Mesa Foods/);
a.approveDraft();
a.generate('followup');
assert.equal(ops.get('approve').disabled,true);
ops.get('output').focused=ops.get('output').revealed=false;
a.queueApproval(0);
assert.ok(ops.get('output').focused && ops.get('output').revealed);
a.approveDraft();
assert.doesNotMatch(rendered('approvals'),/Case-study post/);
assert.match(rendered('contentRows'),/Approved/);
assert.match(ops.get('s-content-note').textContent,/0 awaiting/);
a.approveDraft();
assert.equal((rendered('log').match(/Approved — Case-study post/g)||[]).length,1);
a.queueApproval(0);
assert.ok(ops.get('approve').disabled);
a.approveDraft();
assert.match(rendered('approvals'),/Evergreen proposal/);
a.rejectDraft();
assert.ok(!ops.get('revision').hidden);
a.returnForChanges();
assert.match(rendered('log'),/Confirm price/);
assert.doesNotMatch(rendered('approvals'),/Evergreen proposal/);
a.loadScenario('campaign');
assert.doesNotMatch(rendered('log'),/Confirm price|Case-study post/);
a.queueApproval(1); a.rejectDraft();
ops.get('instruction').value='Correct <title>';
a.returnForChanges();
assert.match(rendered('contentRows'),/Correct &lt;title&gt;/);
assert.match(ops.get('s-content-note').textContent,/1 awaiting/);
a.loadScenario('baseline');
assert.match(rendered('approvals'),/Case-study post/);
console.log('PASS: selected recipient, isolated history, irreversible decisions within run, focus, revisions and pricing hold.');

for(const value of ['-1','','not numeric','Infinity']){
  trace.get('value').value=value;
  trace.api.runFlow(false);
  assert.equal(JSON.parse(trace.get('json').textContent).status,'rejected');
}
trace.get('value').value='0';
trace.get('intent').value='1';
trace.api.runFlow(false);
assert.equal(JSON.parse(trace.get('json').textContent).status,'needs_review');
trace.get('company').value='';
trace.api.runFlow(false);
assert.match(trace.get('json').textContent,/missing company/);
console.log('PASS: intake boundaries and rejection handling.');

const film=demo('systems-lab.html');
const filmEl=film.get;
filmEl('sky').onclick();
assert.match(filmEl('film-note').textContent,/silhouette|sides/);
filmEl('handle').onclick();
assert.equal(filmEl('frames').dataset.stage,'found');
assert.ok(filmEl('film-result').hidden);
filmEl('film-action').onclick();
assert.equal(filmEl('frames').dataset.stage,'fixed');
assert.match(filmEl('frame-b')['aria-label'],/right/);
assert.ok(filmEl('film-result').hidden);
filmEl('film-action').onclick();
assert.ok(!filmEl('film-result').hidden);
filmEl('film-again').onclick();
assert.equal(filmEl('frames').dataset.stage,'inspect');
assert.ok(filmEl('film-result').hidden);
const field=demo('field-to-search.html').get;
for(const [idx,mask,phrase] of [[0,5,/laundry drain/i],[1,6,/private dining/i]]){
  field('job').value=String(idx);
  field('job').onchange();
  for(let bits=0;bits<8;bits++){
    for(let i=0;i<3;i++)field('claim-'+i).checked=!!(bits & (1<<i));
    field('claim-0').onchange();
    field('verify').onclick();
    assert.equal(field('field-result').hidden,bits!==mask);
    if(bits===mask) {
      assert.match(field('page-copy').textContent,phrase);
      assert.doesNotMatch(field('page-copy').textContent,/permanent fix|guaranteed|unit 8|confirmed set menu/i);
    }
  }
}
a.loadScenario('baseline');
a.generate('followup');
a.rejectDraft();
ops.get('instruction').value='Offer a call tomorrow';
a.returnForChanges();
a.generate('followup');
assert.equal(ops.get('editor').hidden,false);
assert.equal(ops.get('approve').disabled,true);
ops.get('body-edit').value='Can we call tomorrow? <sample>';
a.previewReply();
assert.match(rendered('output'),/tomorrow\? &lt;sample&gt;/);
a.approveDraft();
assert.match(rendered('log'),/tomorrow\? &lt;sample&gt;/);
assert.ok(ops.get('draft-reply').disabled);
for (const name of ['risk','baseline','campaign']) {
  a.loadScenario(name);
  const names=[...rendered('lead').matchAll(/<option[^>]*>([^<]*)<\/option>/g)].map(m=>m[1]);
  assert.equal(names.length,Number(ops.get('s-leads').textContent));
  for (const [index,company] of names.entries()){
    a.chooseLead(index,true);
    assert.ok(rendered('output').includes('Hello '+company+' team,'));
    assert.doesNotMatch(rendered('output'), /operating signal|losing time at handoffs|three new inquiries|four-hour target/i);
  }
}
console.log('PASS: video correction and approval, 16 evidence combinations, revisions and every scenario recipient.');

require('./test-studio.cjs');
