const EXP={
followup:'Pilot one standardized follow-up sequence for two weeks. Track response time, reply rate, manual review time, and qualified conversations.',
content:'Automate one repeatable content step. Compare production time and QA corrections against the current process.',
reporting:'Automate one recurring report with fixed inputs and outputs. Measure preparation time, correction time, and stakeholder usefulness.',
support:'Template the three most common inquiry responses with a clear escalation route. Measure handling time and customer resolution quality.',
ops:'Automate one low-risk handoff or reminder. Track cycle time, missed tasks, and review burden before expanding.'
};
let last='';
function money(n){return '$'+Math.round(n).toLocaleString('en-US')}
function num(id,optional=false){const v=document.getElementById(id).value.trim();if(v===''){if(optional)return null;throw new Error('Enter the required values, including any zero costs.')}const n=Number(v);if(!Number.isFinite(n)||n<0)throw new Error('Use valid non-negative numeric inputs.');return n}
function run(){
 try{
  const revenue=num('revenue'),team=num('team'),hours=num('hours'),labor=num('labor',true),setup=num('setup'),monthly=num('monthly'),base=num('base');
  if(!Number.isInteger(team)||team<1)throw new Error('Team size must be a whole number of at least 1.');
  if(base<1||base>90)throw new Error('Base recovery assumption must be between 1% and 90%.');
  const teamWeekly=team*160*12/52;if(hours>teamWeekly)throw new Error('Repetitive weekly hours exceed the available team-hour capacity.');
  if([revenue,hours,labor,setup,monthly,team].some(v=>v>1e12))throw new Error('Check the amounts. This model supports values up to one trillion.');
  const proxy=revenue/(team*160),runCost=monthly*12,firstCost=setup+runCost;
  const rates=[Math.min(90,base*.6),base,Math.min(90,base*1.4)];
  const names=['Low','Base','High'];
  const rows=rates.map((r,i)=>{const recovered=hours*52*r/100;return {name:names[i],rate:r,recovered,capacity:recovered*proxy,direct:labor===null?null:recovered*labor}});
  document.getElementById('headline').textContent=rows[1].recovered.toLocaleString('en-PH',{maximumFractionDigits:1})+' hrs';
  document.getElementById('headlineNote').textContent=money(rows[1].capacity)+' of time at your revenue per team hour. This is an estimate of capacity.';
  document.getElementById('scenarios').innerHTML=rows.map(x=>`<div class="scenario"><b>${x.name} · ${Number(x.rate.toFixed(2))}% recovery</b><strong>${x.recovered.toLocaleString('en-PH',{maximumFractionDigits:1})} hrs</strong><span>Capacity value: ${money(x.capacity)}</span><span>Direct labor savings: ${x.direct===null?'not estimated':money(x.direct)}</span></div>`).join('');
  document.getElementById('proxy').textContent='$'+proxy.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'/hr';document.getElementById('runCost').textContent=money(runCost);document.getElementById('firstCost').textContent=money(firstCost);
  // First-year cost is a separate budget figure. Only setup is paid up front.
  let pay='Not estimated';
  if (labor !== null) {
    const netMonthly = rows[1].direct / 12 - monthly;
    pay = netMonthly > 0 ? (setup / netMonthly).toFixed(1) + ' months'
                         : 'No positive direct-savings case';
  }
  document.getElementById('payback').textContent=pay;
  const interpret=labor===null
   ?'This estimates time saved. Add hourly labor cost to test payback, then check whether fewer paid hours would actually be needed.'
   :'Check whether the time saved actually reduces paid hours. Test one task before committing to a subscription.';
  document.getElementById('interpret').textContent=interpret;document.getElementById('experiment').textContent=EXP[document.getElementById('bottleneck').value];
  last='Automation Value Model\nBase recovery: '+base+'%\nAnnual hours recovered: '+rows[1].recovered.toFixed(1)+'\nCapacity value proxy: '+money(rows[1].capacity)+'\nDirect labor savings: '+(rows[1].direct===null?'not estimated':money(rows[1].direct))+'\nFirst-year automation cost: '+money(firstCost)+'\nPayback: '+pay+'\n\nInterpretation: '+interpret+'\nExperiment: '+EXP[document.getElementById('bottleneck').value];
  document.getElementById('empty').style.display='none';document.getElementById('result').style.display='block';document.getElementById('result').focus();
 }catch(e){resetView();alert(e.message)}
}
function copySummary(){Lab.copy(last);}
function resetView(){Lab.clearExport();last='';document.getElementById('result').style.display='none';document.getElementById('empty').style.display='grid'}
