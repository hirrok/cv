/* Examples are independent estimates, never a currency conversion. */
const samples = {
  agency:{flow:'followup',people:3,weekly:15,recovery:30,paid:100,
    USD:[12500,10,250,40], PHP:[160000,280,12000,1800], AUD:[18000,38,1250,120]},
  studio:{flow:'content',people:5,weekly:24,recovery:25,paid:50,
    USD:[22000,32,1400,110], PHP:[450000,440,45000,3200], AUD:[36000,54,2400,150]},
  trade:{flow:'reporting',people:4,weekly:8,recovery:40,paid:75,
    USD:[14500,25,900,65], PHP:[300000,325,18500,1500], AUD:[25500,42,1900,125]}
};
const trials = {
  followup:['Lead follow-up','Trial one follow-up sequence for two weeks. Check response time, manual review minutes and qualified conversations.'],
  content:['Content production','Time the handoff from shot list to editor on two similar cuts. Count prep minutes, missed assets and corrections.'],
  reporting:['Job reports','Time a week of job reports. Compare preparation time, corrections and hours billed before and after the trial.'],
  support:['Customer inquiries','Test three common replies. Track handling time and check whether customers still need a second response.'],
  ops:['Operations','Test one reminder. Count missed handoffs, review time and delays across two shifts.']
};
const field = id => document.getElementById(id);
const write = (id,value) => {field(id).textContent=value;};
const display = n => n.toLocaleString('en-US',{maximumFractionDigits:2});
const codes = {USD:'$',PHP:'₱',AUD:'A$'};
function money(n){
  const sign=n<0?'-':'';
  return sign+codes[field('currency').value]+display(Math.abs(n));
}
function readInputs(){
  function number(id,optional=false){
    const f=field(id), raw=f.value.trim(), n=Number(raw);
    if(raw==='' && optional && !f.validity?.badInput)return null;
    if(raw===''||!Number.isFinite(n)||n<0||n>1e12)throw new Error('Enter a valid, nonnegative number for each required field.');
    return n;
  }
  const revenue=number('revenue',true),team=number('team'),hours=number('hours'),labor=number('labor',true);
  const setup=number('setup'), monthly=number('monthly'), base=number('base'), cash=number('cash');
  if(!Number.isInteger(team)||team<1)throw new Error('Team size must be a whole number of at least 1.');
  if(hours>team*160*12/52)throw new Error('These weekly hours exceed the team’s available time.');
  if(base<1||base>90)throw new Error('Enter a time recovery rate from 1% to 90%.');
  if(cash>100)throw new Error('Paid hours cut must be between 0% and 100%.');
  return {team,hours,revenue,labor,setup,monthly,base,cash};
}
function calculate({team,hours,revenue,labor,setup,monthly,base,cash}){
  const annual=monthly*12;
  const cost=setup+annual;
  const capacity=revenue===null?null:revenue/(team*160);
  const rows=[.6,1,1.4].map((factor,index)=>{
    const rate=Math.min(90,base*factor);
    const time=hours*52*rate/100;
    const direct=labor===null?null:time*cash/100*labor;
    const savings=direct===null?null:direct-annual;
    const payback=savings===null?'Not estimated':savings<=1e-8?'No positive direct-savings case':
      setup===0?'0.0 months':setup*12/savings<.05?'<0.1 months':(setup*12/savings).toFixed(1)+' months';
    return {label:['Low','Base','High'][index],rate,time,direct,payback,net:direct===null?null:direct-cost};
  });
  return {rows,annual,cost,capacity};
}
let activeExample='agency';
let summary='';
function invalidate(reason){
  summary='';
  Lab.clearExport();
  field('result').hidden=true;
  field('include-case').checked=false;
  field('include-case').disabled=true;
  write('business-case','');
  write('empty',reason);
  field('empty').hidden=!reason;
}
function run(silent=false){
  invalidate('');
  let data;
  try{data=readInputs();}
  catch(e){
    field('assumptions').open=true;
    invalidate(e.message);
    Lab.reveal(field('empty'));
    return;
  }
  const {team,hours,revenue,labor,setup,monthly,base,cash}=data;
  const {rows,annual,cost,capacity}=calculate(data),mid=rows[1];
  const currency=field('currency').value;
  const [flow,trial]=trials[field('bottleneck').value];
  const custom=field('sample').value==='custom';
  const amount=n=>n===null?'Not estimated':money(n);
  const note=labor===null?'Enter an hourly cost to estimate direct savings.':
    cash===0?'Payroll stays the same. Count recovered time as capacity and budget for the full tool cost.':
    mid.direct<=annual?'Avoided labor cost does not cover the tools. Reduce costs or reconsider this task.':
    'This model assumes you stop paying for '+display(cash)+'% of the time saved. Verify that in a trial.';
  const basis=(custom?'Your inputs':'Sample')+' · '+currency+' · '+display(hours)+' hrs/week × '+display(base)+'% recovered.';
  write('headline',display(mid.time)+' hrs');
  write('payback',mid.payback);
  write('basis',basis);
  field('scenarios').innerHTML=rows.map(r=>'<div class="scenarios-'+r.label.toLowerCase()+'"><div class="line"><strong>'+
    r.label+' · '+display(r.rate)+'%</strong><span>'+display(r.time)+' hrs / year</span></div><div class="scale"><i style="width:'+
    (r.time?100*r.time/rows[2].time:0)+'%"></i></div><small>Setup payback · '+r.payback+'</small></div>').join('');
  write('runCost',money(annual));
  write('firstCost',money(cost));
  write('net',amount(mid.net));
  write('interpret',note);
  write('experiment',trial);
  const report=[
    'AUTOMATION BUSINESS CASE / '+flow,'Illustrative model · '+currency,basis,
    'People: '+team+' / Monthly revenue: '+(revenue===null?'omitted':money(revenue)),
    'Labor: '+(labor===null?'omitted':money(labor)+'/hr')+' / Share of recovered hours removed from payroll: '+display(cash)+'%',
    'Setup: '+money(setup)+' / Tools: '+money(monthly)+'/month / Annual tools: '+money(annual),
    'First-year total cost: '+money(cost),'',
    ...rows.map(r=>r.label+' · '+display(r.rate)+'% / '+display(r.time)+' hrs recovered per year\n'+
      'Avoided labor per year: '+amount(r.direct)+'\nFirst-year net: '+amount(r.net)+'\nSetup payback: '+r.payback+'\n'),
    capacity===null?'Capacity value omitted.':'Base capacity at '+money(capacity)+' revenue per team hour: '+money(mid.time*capacity)+'. Excluded from cash savings.',
    '52 weeks/year and 160 hours/person/month. Payback = setup / (monthly avoided labor − monthly tools).',
    note,'','TRIAL',trial
  ].join('\n');
  write('business-case',report);
  summary=[(custom?'Working estimate':'Illustrative sample')+' · '+flow+' ('+currency+')',
    display(hours)+' team hours/week, '+display(base)+'% recovery, '+display(cash)+'% of recovered hours cut from payroll.',
    'Setup '+money(setup)+', tools '+money(monthly)+'/month. Time back '+display(mid.time)+' hrs/year. Payback: '+mid.payback+'.'].join('\n');
  field('empty').hidden=true;
  field('result').hidden=false;
  field('include-case').disabled=false;
  if(!silent){
    field('assumptions').open=false;
    Lab.reveal(field('result'));
    Lab.complete();
  }
}
function preset(name){
  const group=samples[name];
  const [revenue,labor,setup,monthly]=group[field('currency').value];
  activeExample=name;
  for(const [id,value] of Object.entries({revenue,labor,setup,monthly,sample:name,team:group.people,
      hours:group.weekly,base:group.recovery,cash:group.paid,bottleneck:group.flow}))field(id).value=String(value);
  field('assumptions').open=false;
  write('example-note','Each currency loads separate sample figures. No exchange rates are used.');
  run(true);
}
function edit(){
  field('sample').value='custom';
  field('assumptions').open=true;
  write('example-note','Changing currency only changes the labels on your figures. Choosing an example replaces these values.');
  invalidate('Use Compare scenarios to update this case.');
}
function units(){
  document.querySelectorAll('.unit').forEach(n=>n.textContent=field('currency').value);
}
field('sample').onchange=()=>{
  const name=field('sample').value;
  if(name==='custom')edit();
  else {preset(name);Lab.complete();}
};
field('currency').onchange=()=>{
  units();
  if(field('sample').value==='custom')edit();
  else {preset(activeExample);Lab.complete();}
};
field('assumptions').addEventListener('input',edit);
field('compare').onclick=()=>run();
field('restore').onclick=()=>preset(activeExample);
field('copy-cost').onclick=()=>Lab.copy(field('business-case').textContent);
field('brief').addEventListener('click',e=>{
  if(e.button>0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
  const opted=field('include-case').checked && summary;
  try {
    sessionStorage.removeItem('hk.payback.once');
    if(opted)sessionStorage.setItem('hk.payback.once',JSON.stringify([Date.now(),summary]));
  }catch{
    if(opted){
      e.preventDefault();
      write('share-note','This browser blocked local storage. Copy the case above or uncheck the box to continue.');
    }
  }
});
field('currency').value='USD';
preset('agency');
window.addEventListener('pageshow',e=>{
  if(e.persisted)field('include-case').checked=false;
});
