const CONFIG=[
{key:'presence',label:'Digital Presence',q:'How credible and current is the public presence?',opts:[
['No public profile',0,'Visibility and trust depend on referrals or manual explanation.'],
['Profile out of date',1,'The business can be found, but confidence and conversion are fragile.'],
['Current website',2,'Check whether people who land on the page can find the next step.'],
['Clear path to book',3,'Follow an inquiry past the booking page to check the handoff.']]},
{key:'capture',label:'Lead Capture',q:'What happens when someone is interested?',opts:[
['No lead records',0,'Demand can disappear without becoming a record or next action.'],
['Manual tracking',1,'Leads are visible but response depends heavily on operator memory.'],
['Shared lead form',2,'Lead flow is usable; measurement and prioritization can improve it.'],
['Owner and next step',3,'Capture is mature enough for optimization and automation.']]},
{key:'experience',label:'Customer Experience',q:'How clear is the buyer journey from interest to service?',opts:[
['No clear process',0,'Friction and uncertainty can suppress conversion and trust.'],
['Often need to ask',1,'The journey works but still leaks operator time and customer confidence.'],
['Clear handoffs',2,'Experience is predictable and ready for refinement.'],
['Tracked follow-up',3,'Customer experience is an operational advantage.']]},
{key:'search',label:'Search Visibility',q:'How reliably can high-intent buyers discover the business?',opts:[
['Rarely found',0,'The business forfeits intent that already exists in the market.'],
['Brand searches',1,'Search captures existing awareness more than new demand.'],
['Local searches',2,'Search is contributing and can be systematized.'],
['Service queries',3,'Search is already a compounding acquisition channel.']]},
{key:'ops',label:'Internal processes',q:'How visible are leads, jobs, tasks and follow-ups internally?',opts:[
['Scattered notes',0,'It may be hard for another person to cover the next shift.'],
['Manual trackers',1,'Some memory exists outside the operator, but control is fragile.'],
['Shared work queue',2,'Operations are trackable and ready for selective automation.'],
['Alerts and owners',3,'Operational visibility supports scale and delegation.']]},
{key:'revenue',label:'Repeat business',q:'How much evidence is there for repeat work?',opts:[
['Little evidence',0,'The priority may be validation rather than adding infrastructure.'],
['Some demand',1,'There is visible upside, but evidence should be strengthened.'],
['Repeat orders',2,'Revenue leverage is concrete enough to prioritize experiments.'],
['Measured retention',3,'The business has multiple evidence-backed expansion paths.']]}
];
const ACTIONS={
presence:'Show recent work, explain the offer and give mobile visitors one clear next step.',
capture:'Record the source, status, owner, next action and follow-up date for every new inquiry.',
experience:'Map the buyer journey and remove the single point requiring the most unnecessary clarification.',
search:'Build or improve one page around a high-intent customer task, then measure discovery and inquiry behavior.',
ops:'Establish a simple operating ledger for leads, work-in-progress, follow-ups and ownership before adding automation.',
revenue:'Ask five previous customers what they needed next. Test the most frequent request.'
};
function renderQuestions(){
 const el=document.getElementById('questions');el.innerHTML='';
 CONFIG.forEach((c,i)=>{el.innerHTML+=`<div class="field"><label for="${c.key}">${c.label}<small>${c.q}</small></label><select id="${c.key}">${c.opts.map((o,j)=>`<option value="${j}">${j} · ${o[0]}</option>`).join('')}</select></div>`});
}
function assess(){
 const name=document.getElementById('name').value.trim()||'This business';
 const rows=CONFIG.map(c=>{const idx=Number(document.getElementById(c.key).value);const o=c.opts[idx];return {key:c.key,label:c.label,score:o[1],reason:o[2]}});
 const raw=rows.reduce((a,b)=>a+b.score,0), total=Math.round(raw/18*100);
 const band=total<35?'FOUNDATIONAL':total<65?'DEVELOPING':total<85?'OPERATIONAL':'ADVANCED';
 const ranked=rows.filter(r=>r.score<3).sort((a,b)=>a.score-b.score);
 const field=document.getElementById('industry');
 const examples=['a consultation request','a job estimate','a group booking','an abandoned basket','a sponsor inquiry','a product trial','a customer inquiry'];
 const example=examples[field.selectedIndex]||examples[6];
 const focus=ranked.filter(r=>r.score===ranked[0].score).map(r=>r.label);
 const headline=!focus.length?'All six areas received the highest rating. Verify each answer against recent work.':
   focus.length===1?'Start with '+focus[0]+'.':'These areas tied for the lowest rating: '+focus.join(', ')+'.';
 const summary=name+' · '+(focus.length===6?'All six areas tied. Choose one to investigate.':headline)+' Trace '+example+' from first contact to the final decision.';
 const actions=ranked.slice(0,3);
 document.getElementById('total').textContent=total+'/100';document.getElementById('band').textContent=band;
 document.getElementById('summary').textContent=summary;
 document.getElementById('dimensions').innerHTML=rows.map(r=>`<div class="dim"><div class="dim-top"><b>${r.label}</b><span>${r.score}/3</span></div><div class="bar"><div class="fill" style="width:${r.score/3*100}%"></div></div><div class="reason">${r.reason}</div></div>`).join('');
 document.getElementById('priorities').innerHTML=actions.map((r,i)=>`<div class="priority-item"><b>0${i+1} · ${r.label}</b><span>${ACTIONS[r.key]}</span></div>`).join('')||'<p>No gaps reported. Check the result with a sample of real cases.</p>';
 document.getElementById('empty').style.display='none';document.getElementById('result').style.display='block';document.getElementById('result').focus();
 window.lastSummary=summary+'\nReadiness: '+total+'/100\n'+actions.map(r=>r.label+': '+ACTIONS[r.key]).join('\n');
}
function copySummary(){Lab.copy(window.lastSummary);}
function clearReport(){window.lastSummary='';document.getElementById('result').style.display='none';document.getElementById('empty').style.display='grid'}
function resetForm(){Lab.clearExport();window.lastSummary='';document.getElementById('industry').selectedIndex=0;document.getElementById('name').value='';CONFIG.forEach(c=>document.getElementById(c.key).selectedIndex=0);document.getElementById('result').style.display='none';document.getElementById('empty').style.display='grid'}
renderQuestions();
