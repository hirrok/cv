const steps=[
['Webhook intake','Receive external event and validate required fields.'],
['Normalize JSON','Map source payload into a stable internal schema.'],
['Score & route','Apply explicit intent/value/source rules.'],
['Draft response','Prepare a suggested follow-up from a template.'],
['CRM update','Write status, priority, owner and next action.'],
['Human review','Wait for a person to check and approve the reply.']
];
function paint(states){
 const t=document.getElementById('trace');t.innerHTML='';
 steps.forEach((s,i)=>{const st=states[i]||['waiting',''];const d=document.createElement('div');d.className='step';d.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b><div><strong>'+s[0]+'</strong><small>'+s[1]+(st[1]?' · '+st[1]:'')+'</small></div><span class="state '+(st[0]==='ok'?'ok':st[0]==='error'?'err':'')+'">'+st[0]+'</span>';t.appendChild(d);});
}
function audit(line){const a=document.getElementById('audit');if(a.textContent==='No run yet.')a.innerHTML='';const d=document.createElement('div');d.textContent=new Date().toLocaleTimeString()+' · '+line;a.prepend(d);}
function runFlow(bad){
 const payload=bad?{company:document.getElementById('company').value}:{
  event:'lead.created',name:document.getElementById('name').value.trim(),company:document.getElementById('company').value.trim(),
  source:document.getElementById('source').value,intent:Number(document.getElementById('intent').value),
  estimated_value:Number(document.getElementById('value').value),message:document.getElementById('message').value.trim()
 };
 const states=[];
 const errors=['name','company','message'].filter(key=>!payload[key]).map(key=>'missing '+key);
 if(!bad && (!document.getElementById('value').value.trim() || !Number.isFinite(payload.estimated_value) || payload.estimated_value<0)) errors.push('enter a nonnegative opportunity value');
 states.push(errors.length?['error',errors.join(', ')]:['ok','required fields valid']);
 if(states[0][0]==='error'){
  paint(states);document.getElementById('json').textContent=JSON.stringify({status:'rejected',reason:'validation_error',errors,received:payload},null,2);audit('Stopped at intake. '+errors.join(', ')+'.');document.getElementById('trace').focus();return;
 }
 const normalized={lead_id:'lead_'+Date.now(),contact:{name:payload.name,company:payload.company},source:payload.source,intent:payload.intent,estimated_value:payload.estimated_value,message:payload.message,status:'new'};
 states.push(['ok','stable schema created']);
 let score=payload.intent*20+(payload.estimated_value>=5000?30:payload.estimated_value>=2000?20:10)+(payload.source==='Referral'?20:10);
 score=Math.min(score,100);
 const priority=score>=70?'high':score>=50?'medium':'standard';
 states.push(['ok','score '+score+' / priority '+priority]);
 const ready=score>=70;
 const draft='Hi '+payload.name.split(' ')[0]+', thanks for getting in touch. '+(ready?'Could we walk through the current process and choose one handoff to test together?':'Could you share which part of your process takes the most time?');
 states.push(['ok','follow-up prepared, not released']);
 const crm={...normalized,score,priority,status:ready?'qualified':'needs_review',owner:'growth-ops',next_action:ready?'review_followup':'confirm_fit',followup_draft:draft};
 states.push(['ok',ready?'qualified for follow-up':'needs a fit check']);
 states.push(['ok','release held for authorized approval']);
 paint(states);document.getElementById('json').textContent=JSON.stringify(crm,null,2);audit('Draft held for review. No message sent.');document.getElementById('trace').focus();
}
function resetFlow(){paint([]);document.getElementById('json').textContent='{ "status": "waiting_for_input" }';document.getElementById('audit').textContent='No run yet.';}
paint([]);
