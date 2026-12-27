// Exercise the inline scripts from the shipped demos with a minimal document.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function demo(filename) {
  const html = fs.readFileSync(path.join(__dirname, '..', filename), 'utf8');
  const fields = new Map();
  for (const [, id, attrs] of html.matchAll(/<\w+[^>]*\bid="([^"]+)"([^>]*)>/g)) {
    fields.set(id, { value: attrs.match(/\bvalue="([^"]+)"/)?.[1] ?? '', style: {} });
  }
  const get = id => {
    assert.ok(fields.has(id), 'Missing control ' + id);
    return fields.get(id);
  };
  const errors = [];
  const api = { document: {getElementById: get}, alert: message => errors.push(message) };
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  vm.runInNewContext(script, api, {filename});
  return {api, get, errors};
}

const roi = demo('roi-estimator.html');
roi.get('bottleneck').value = 'followup';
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
assert.equal(roi.errors.length, 1);
assert.equal(roi.get('result').style.display, 'none');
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
