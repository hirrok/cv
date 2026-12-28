'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const fields=[$('mistake'),$('behavior')],team=$('team'),draft=$('draft'),text=$('copytext');
  const prompts=[
    ['The work photo leaves out the equipment ID.','Show the right ID and the service seal in the same photo.',
     'A technician is halfway home when dispatch reopens the job.','the technician packs up on the roof','the service ticket and equipment label','a mock work order, two similar units and a sample service mark','a second site visit','jobs reopened for missing evidence'],
    ['A picker loads the right product into the wrong outbound lane.','Match the lane code to the shipping label before releasing the cart.',
     'The truck is at the dock. One pallet is going to the wrong depot.','the picker releases the cart','the shipping label and lane marker','two mock shipping labels, a cart and adjacent lane markers','a missed truck and a re-sort','dispatches corrected after staging'],
    ['A turnover report omits damage that was already there.','Record the room, date and existing damage before closing the inspection.',
     'A tenant disputes a repair charge. The inspection record is incomplete.','the inspector leaves the room','the room number and inspection record','a mock inspection form, door number and two views of a damaged surface','a second inspection and a disputed invoice','inspection reports returned for clarification'],
    ['The front desk promises a room before housekeeping clears it.','Confirm room status and agree on the next update with the guest.',
     'A returning guest opens the door to a room that is still being cleaned.','the desk agent issues a key','the room status and the guest request','a staged reception desk, fictional booking and status display','a guest complaint and a room change','handoffs requiring another call'],
    ['The team closes a task before the handoff is complete.','Ask the next person to confirm what they received.',
     'A supervisor has to reopen the last job of the day.','the new hire hands off the task','the job record and the receiving team’s requirement','a sample record, work area and supervisor-approved example','a repeat handoff','tasks returned for rework']
  ];
  const examples=[
    'The assigned ID is fully legible next to the completed work, with no second ID in frame.',
    'The lane sign and the sample shipping label show the same destination code.',
    'The same room ID appears on the time-stamped report and its supporting image.',
    'A matching housekeeping status and a recorded update time appear in the handoff.',
    'The handoff record names the task, the acceptance check and the receiving role.'
  ];
  const edits=new Map();
  let index=0,dirty=false,subject='';
  team.onchange=()=>{
    edits.set(index,fields.map(f=>f.value));index=team.selectedIndex;
    const values=edits.get(index)||prompts[index];
    fields.forEach((f,i)=>{f.value=values[i];f.setCustomValidity('')});
  };
  for(const f of fields)f.oninput=()=>f.setCustomValidity('');
  function build(){
    const [, , hook,moment,clue,shots,cost,measure]=prompts[index];
    const [error,behavior]=fields.map(f=>f.value.trim());
    return [
      'TRAINING CONCEPT  /  '+team.value,'Draft for supervisor review','',
      'The mistake we want to prevent',error,'',
      'What a new hire should demonstrate',behavior,'',
      'Scenario  /  45–60 seconds plus practice',
      '01  Open on the consequence. '+hook,
      '02  Rewind to the moment before '+moment+'. Show '+clue+' in context.',
      '03  Give the learner control. Ask them to demonstrate the correct action before signing off. Let them review and retry.',
      '04  Show what happens. If the learner repeats the mistake, show '+cost+'. Point to the missing check. If they succeed, replay the decisive moment and close the job.',
      '05  Change one detail and have them repeat the task without hints.','',
      'Production and shot list',
      'Prepare '+shots+'. Replace any real names or customer details.',
      'Capture a wide establishing shot, a first-person working view, close-ups of the evidence and both outcomes. Record a short supervisor response for each ending. Caption every line and check readability on a phone.','',
      'Example to verify with the team',examples[index],'',
      'Supervisor review',
      '[ ] Confirm the situation matches the current procedure.',
      '[ ] Define the minimum acceptable evidence for this action — '+behavior,
      '[ ] Supply an approved example and a believable near miss.',
      '[ ] Check each consequence and the feedback before release.',
      '[ ] Observe the unprompted retry. Compare '+measure+' before and after the pilot.','',
      'Ask the new hire',
      '1. Which detail did you check before you signed off?',
      '2. What would make you stop and correct the record?',
      '3. Who has to repeat the work if this check is missed?','',
      'Prepared with The Callback · Hirro Kuizon / Media Lab'
    ].join('\n');
  }
  function email(){
    const body='Hi Hirro,\n\nCould you quote a short training film and price an interactive version separately?\n\n'+text.value.trim();
    const uri='mailto:hirro.kuizon@gmail.com?subject='+encodeURIComponent('Training production inquiry · '+subject)+'&body=';
    const packed=encodeURIComponent(body);
    const longer=uri.length+packed.length>1950;
    const link=$('inquiry');
    link.href=uri+(longer?encodeURIComponent(body.slice(0,500).replace(/[\uD800-\uDBFF]$/,'')+'\n\n[Paste the full concept here or attach the saved text file.]'):packed);
    $('copy-status').textContent=longer?'The email includes a short summary. Attach the saved file to include the full brief.':'';
  }
  $('concept').onsubmit=e=>{
    e.preventDefault();
    for(const f of fields)if(!f.value.trim()){
      f.setCustomValidity('Describe one specific action.');f.reportValidity();return;
    }
    if(dirty&&!confirm('Replace your edited draft with a new concept?'))return;
    subject=team.value;dirty=false;text.value=build();email();draft.hidden=false;
    $('draft-heading').focus({preventScroll:true});draft.scrollIntoView({block:'start'});
  };
  text.oninput=()=>{dirty=true;email()};
  $('copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(text.value);
      $('copy-status').textContent='Brief copied. Paste it into your document or email.';
    }catch{
      text.focus();text.select();text.setSelectionRange(0,text.value.length);
      $('copy-status').textContent='Brief selected. Choose Copy on your device.';
    }
  };
  $('download').onclick=()=>{
    const href=URL.createObjectURL(new Blob([text.value],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=href;link.download='Training-concept.txt';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(href),60000);
  };
})();
