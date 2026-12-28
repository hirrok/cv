(function(root){
  'use strict';
  const ledger = {
    order:    ['PO–07','Print order','Programs requested','500','04 Jul 2007 · Buyer','Ordered'],
    dispatch: ['DN–12','Dispatch note','Programs packed','500','06 Jul 2007 · Printer','Packed'],
    receipt:  ['RC–17','Signed receipt','Programs received','450','06 Jul 2007 · Stage door','Signed'],
    absent:   ['RC–17','Missing receipt','Programs received','—','06 Jul 2007 · Index only','Missing']
  };
  function record(round, id){
    if ((round!==1 && round!==2) || !['order','dispatch','receipt'].includes(id))return null;
    return ledger[round===2 && id==='receipt'?'absent':id];
  }
  function review(round, id, action, inspected){
    if (!record(round,id) || !['cite','hold'].includes(action))return {note:'Choose a record, then cite it or hold the reply.'};
    if (action==='hold'){
      if (round===1)return {note:'Check the receipt first. The team may already have enough evidence to confirm a quantity.'};
      if (!inspected)return {note:'Check the receipt tab before escalating. The delivery team will need to know which record to look for.'};
      return {ok:true, note:'Reply held. Internal request for the delivery lead — “Please locate the signed copy of RC–17. The customer is waiting for a verified count.”'};
    }
    if (id==='order')return {note:'500 was ordered. The buyer cannot tell you what reached the stage door. Check the other records.'};
    if (id==='dispatch')return {note:'Dispatch counted the packed programs. Only the receiving team can confirm what arrived.'};
    if (!inspected)return {note:'Inspect the signed receipt before citing it.'};
    if (round===2)return {note:'An index entry cannot prove delivery. Hold the reply and request the missing evidence.'};
    return {ok:true, note:'Ready for review. “We received 450 programs, according to signed receipt RC–17. We cannot verify delivery of the remaining 50.”'};
  }
  function plan(question, record, reviewer){
    return ['KNOWLEDGE HANDOFF / THE RED FOLDER','',
      'Question — '+question,
      'Approved source — '+record,
      'Reviewer — '+reviewer,'',
      '1. Check access. Use only records this person is allowed to see.',
      '2. Draft an answer. Quote the supporting detail and link to the exact source and revision.',
      '3. If the record is missing, outdated or contradictory, hold the reply. Ask '+reviewer+' for the missing evidence.',
      '4. Ask the reviewer to approve the reply before release. Log the source, decision and reviewer.',
      '', 'PILOT TEST',
      'Try a known answer, remove the source, then introduce a conflicting copy. Only the first case should produce a supported draft. Test an unauthorized request separately. It must reveal no private information.',
      '', 'Measure time to a verified answer and count unsupported drafts. Start with one team and a small collection of approved files.'
    ].join('\n');
  }
  const api = {record, review, plan};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.Archive=api;
})(globalThis);
