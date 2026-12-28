const SCENARIOS={
baseline:{response:'2.4h',responseNote:'inside 4h target',attention:[
['Lead response overdue','Evergreen Dental requested a proposal 5h ago.','warn'],
['Approval waiting','September case-study post is ready for human release.','good'],
['Measurement gap','Two recent posts are missing campaign tags.','warn']],
leads:{New:[['Evergreen Dental',1100],['Koru Fitness',674]],Qualified:[['Atlas Repairs',1500]],Proposal:[['Northline Studio',882]],Followup:[['Mesa Foods',433]]},
content:[['Case-study post','QA complete','Approval'],['Customer FAQ reel','Draft complete','QA'],['Search article','Research complete','Draft'],['Weekly report','Data ready','Review']],
approvals:[['Case-study post','Copy + links verified'],['Evergreen proposal','Scope drafted; pricing requires human check']],
campaign:'Evergreen has waited longer than our four-hour target. Acknowledge the request while the owner checks the price.'},
campaign:{response:'1.8h',responseNote:'inside 4h target',attention:[
['Launch approval','Two campaign assets have passed QA and need approval.','good'],
['Lead surge','Three new inquiries arrived in the last 24h.','warn'],
['Capacity watch','Publishing queue is above normal weekly load.','warn']],
leads:{New:[['Tamarind Co.',1100],['Lumen Clinic',1300],['Stone & Beam',577]],Qualified:[['Atlas Repairs',1500],['Koru Fitness',674]],Proposal:[['Evergreen Dental',1100]],Followup:[['Northline Studio',882]]},
content:[['Launch carousel','QA complete','Approval'],['Founder clip','QA complete','Approval'],['Search article','Draft complete','QA'],['Email sequence','Draft complete','QA']],
approvals:[['Launch carousel','Claims checked; CTA verified'],['Founder clip','Captions + framing verified'],['Evergreen proposal','Commercial terms require human check']],
campaign:'Three new inquiries arrived today. Confirm the next step with each customer before reviewing launch materials.'},
risk:{response:'6.7h',responseNote:'outside 4h target',attention:[
['Response SLA breached','Median lead response exceeded the 4h operating target.','bad'],
['Broken handoff','A missing reviewer and an outstanding source check are blocking two assets.','bad'],
['Pipeline aging','Two qualified leads have had no touch in 72h.','warn']],
leads:{New:[['Lumen Clinic',1300]],Qualified:[['Atlas Repairs',1500],['Mesa Foods',433]],Proposal:[['Northline Studio',882]],Followup:[['Evergreen Dental',1100],['Koru Fitness',674]]},
content:[['Case-study post','QA complete','Approval'],['Customer FAQ reel','Blocked: no reviewer','Assign'],['Search article','Blocked: source check','Research'],['Weekly report','Data stale','Refresh']],
approvals:[['Case-study post','Ready; release can proceed'],['Evergreen proposal','Pricing assumption unresolved']],
campaign:'Atlas and Mesa have waited three days. Review both replies and assign a reviewer to the stalled reel.'}
};
const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0
});
function showSnapshot(scenario) {
  const leads = Object.values(scenario.leads).flat();
  const total = leads.reduce((sum, [, amount]) => sum + amount, 0);
  const blocked = scenario.content.filter(([, state]) => state.startsWith('Blocked')).length;
  const waiting = scenario.content.filter(([, , stage]) => stage === 'Approval').length;
  const stats = {
    leads: [leads.length, scenario.leads.New.length + ' new'],
    content: [scenario.content.length, (blocked ? blocked + ' blocked · ' : '') + waiting + ' awaiting approval'],
    response: [scenario.response, scenario.responseNote],
    value: [dollars.format(total), 'All listed opportunities · USD']
  };
  for (const [key, [value, note]] of Object.entries(stats)) {
    document.getElementById('s-' + key).textContent = value;
    document.getElementById('s-' + key + '-note').textContent = note;
  }
}
// The scenario fixtures stay immutable. Each run owns its queue and history.
const get = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
let current, week, chosen, leads, pending, logs, replies, revisions;
const samples = {
  'Case-study post':'Draft post — We cleared the laundry trap and checked the drain over two cycles. Here’s what the team checked before leaving.',
  'Founder clip':'Caption — Meet the team that takes your call. On-screen text and spoken words agree.',
  'Launch carousel':'Slide 1 — Tell us what happened. Slide 2 — Share your preferred date. Slide 3 — Request an estimate.',
  'Evergreen proposal':'Scope — Service visit and follow-up inspection. Quote amount awaiting owner confirmation.'
};
function loadScenario(name) {
  current = Object.hasOwn(SCENARIOS, name) ? name : 'baseline';
  get('scenario').value = current;
  week = JSON.parse(JSON.stringify(SCENARIOS[current]));
  leads = Object.values(week.leads).flat();
  chosen = current === 'risk' ? 1 : 0;
  pending = null;
  logs = [];
  replies = new Set();
  revisions = new Map();
  paint();
  display('Shift note',week.campaign,false);
  addLog('machine','Opened ' + get('scenario').value + ' scenario.');
}
function paint() {
  showSnapshot(week);
  const open = week.content.filter(row => row[2] === 'Approval').length;
  get('attention').innerHTML = week.attention.map(([title,desc,level],i) => {
    if ((current==='baseline' && i===1) || (current==='campaign' && i===0)) {
      desc = open ? open+(open===1?' item needs a decision.':' items need decisions.') : 'No publishing decisions left in the queue.';
      if(!open) title='Content queue clear';
    }
    if (current==='baseline' && !i && replies.has(0)) {
      title='Evergreen Dental'; desc='Acknowledgement approved. Pricing still needs confirmation.';level='good';
    }
    if(current==='risk' && i===2) desc=['Atlas Repairs','Mesa Foods'].filter(n=>!replies.has(leads.findIndex(x=>x[0]===n))).length+' of the two older leads still need a draft approved.';
    return '<div class="item"><div class="item-top"><div><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p></div><span class="tag '+level+'">'+({bad:'Urgent',warn:'Watch',good:'Status'}[level])+'</span></div></div>';
  }).join('');
  get('lead').innerHTML = leads.map(([n],i)=>'<option value="'+i+'">'+esc(n)+(replies.has(i)?' · approved':'')+'</option>').join('');
  get('lead').value = String(chosen);
  const name=leads[chosen][0];
  const clue = current==='baseline' && name==='Evergreen Dental' ? 'Proposal requested 5h ago. The owner still needs to check pricing.'
    : current==='risk' && ['Atlas Repairs','Mesa Foods'].includes(name) ? 'Qualified inquiry · No contact for 72 hours. Confirm the job date.'
    : name==='Evergreen Dental' ? 'Pricing is pending. Acknowledge the inquiry without quoting a price.'
    : 'Confirm the site address and preferred date before quoting.';
  get('context').textContent = replies.has(chosen) ? 'Reply approved. Held for manual delivery.' : clue;
  get('draft-reply').disabled=replies.has(chosen);
  get('draft-reply').textContent=replies.has(chosen)?'Reply approved':revisions.has(chosen)?'Revise reply →':'Draft a reply →';
  if(revisions.has(chosen)) get('context').textContent='Revision note — '+revisions.get(chosen).note;
  get('waiting').textContent = String(week.approvals.length);
  let idx = 0;
  get('pipeline').innerHTML=Object.entries(week.leads).map(([stage,items]) =>
    '<div class="stage"><b>'+esc(stage)+'</b>'+items.map(([n,v])=>{
      const i=idx++;
      return '<button class="chip" aria-pressed="'+(chosen===i)+'" onclick="chooseLead('+i+',true)">'+esc(n)+'<small>'+dollars.format(v)+'</small>'+(replies.has(i)?' ✓':'')+'</button>';
    }).join('')+'</div>').join('');
  get('contentRows').innerHTML=week.content.map(([name,note,stage]) =>
    '<div class="item"><h3>'+esc(name)+'</h3><p>'+esc(note)+'</p><span class="tag">'+esc(stage)+'</span></div>').join('');
  get('approvals').innerHTML=week.approvals.map(([name,note],i)=>'<div class="item"><div class="item-top"><div><h3>'+esc(name)+'</h3><p>'+esc(note)+'</p></div><button class="btn" aria-label="Review '+esc(name)+'" onclick="queueApproval('+i+')">Review</button></div></div>').join('')||'<p>Review queue clear.</p>';
}
function chooseLead(id, start=false) {
  if (!leads[Number(id)]) return;
  chosen=Number(id);
  pending=null;
  paint();
  if (start) generate('followup');
  else display(leads[chosen][0],'Ready to prepare a reply.',false);
}
function display(label, body, reveal=true) {
  const output=get('output');
  output.innerHTML='<div class="meta">'+esc(label)+'</div><p>'+esc(body)+'</p>';
  get('approve').disabled=!pending || !!pending.blocked;
  get('reject').disabled=!pending;
  get('editor').hidden=true;
  get('edit').hidden=pending?.type!=='followup';
  get('revision').hidden=true;
  get('instruction').value='';
  if(reveal) {
    output.focus({preventScroll:true});
    output.scrollIntoView({block:'center',behavior:'instant'});
  }
}
function generate(type) {
  const name=leads[chosen][0];
  if(type==='followup' && replies.has(chosen)) {
    pending=null;
    display(name,'A reply has already been approved in this run.');
    return;
  }
  const drafts={
    followup:['Reply to '+name, 'Hello '+name+' team,\n\n'+(name==='Evergreen Dental'
      ? 'Thank you for requesting a proposal. We’re checking the scope and pricing before we send your quote. Is there a deadline we should work toward?'
      : 'Thanks for your inquiry. Can we confirm the job location and your preferred date before we prepare a quote?')+'\n\nNorthstar Home Services'],
    brief:['Owner brief',week.campaign+'\n\n'+week.approvals.length+' pending decisions. '+replies.size+' replies approved. Check any outstanding prices with the owner.'],
    campaign:['Campaign plan',week.campaign+'\n\nAudience — customers who have requested a quote.\nAction — answer one common question with a verified example.\nMeasure — qualified replies and time to respond.']
  };
  const [title,body]=drafts[type];
  if(type==='followup' && revisions.has(chosen)){
    pending={type,title,body:revisions.get(chosen).body,lead:chosen};
    display(title+' · awaiting changes',pending.body);
    editReply();
    return;
  }
  pending={type,title,body,lead:chosen};
  display(title+' · not released',body);
  addLog('machine','Prepared '+title+'.');
}
function queueApproval(i) {
  if (!week.approvals[i]) return;
  const [title,note]=week.approvals[i];
  const blocked=title==='Evergreen proposal';
  pending={type:'asset',title,body:samples[title],blocked};
  display(title, samples[title]+'\n\n'+note + (blocked ? '\nPricing is unverified. Return this to the owner for a price check.' : '\nReview the item before deciding.'));
  addLog('machine','Opened '+title+'.');
}
function editReply(){
  if(pending?.type!=='followup')return;
  get('editor').hidden=false;
  get('revision').hidden=true;
  get('edit').hidden=true;
  get('approve').disabled=true;
  get('body-edit').value=pending.body;
  get('body-edit').focus();
}
function previewReply(){
  const body=get('body-edit').value.trim();
  if(pending?.type!=='followup' || !body){get('body-edit').focus();return;}
  pending.body=body;
  display(pending.title+' · revised draft',body);
}
function finish(approved,note) {
  const job=pending;
  if(!job || (approved && (job.blocked || get('approve').disabled))) return;
  Lab.complete();
  pending=null;
  const status=approved?'Approved':'Revision requested';
  if(job.type==='asset') {
    week.approvals=week.approvals.filter(([title])=>title!==job.title);
    const row=week.content.find(([n])=>n===job.title);
    if(row) {row[1]=approved?'Cleared for handoff':note;row[2]=approved?'Approved':'Revise';}
  }
  if(job.type==='followup'){
    if(approved){
      replies.add(job.lead);
      revisions.delete(job.lead);
    } else revisions.set(job.lead,{body:job.body,note});
  }
  paint();
  display(status+' · '+job.title,approved?'Ready for handoff. Nothing was sent or published.':'Returned with this note: '+note);
  addLog('human',status+' — '+job.title+(note?' · '+note:'.')+(approved?' '+job.body:''));
}
function approveDraft(){finish(true,'');}
function rejectDraft(){
  if(!pending)return;
  get('editor').hidden=true;
  get('approve').disabled=true;
  get('revision').hidden=false;
  get('instruction').value=pending.blocked?'Confirm price and scope before preparing the quote.':'';
  get('instruction').focus();
}
function returnForChanges(){
  const note=get('instruction').value.trim();
  if(!note){get('instruction').placeholder='Add a revision note first';get('instruction').focus();return;}
  finish(false,note);
}
function addLog(kind,text){
  logs.unshift({kind,text,time:new Date().toLocaleTimeString('en-PH',{hour:'2-digit',minute:'2-digit'})});
  get('log-count').textContent=String(logs.length);
  get('log').innerHTML=logs.map(x=>'<div class="log-entry"><time>'+x.time+'</time><span><b class="'+(x.kind==='human'?'human':'machine')+'">'+(x.kind==='human'?'Human':'System')+'</b> · '+esc(x.text)+'</span></div>').join('');
}
loadScenario(new URLSearchParams(location.search).get('week'));
