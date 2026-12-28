// Public-safe fictional jobs. Only source-backed facts can reach a draft.
(() => {
  const cases = [
    {
      note:'Laundry trap cleared of lint. Two test cycles drained normally. No warranty recorded.',
      question:'What did the crew do?',
      claims:['Cleared lint from the trap','Guaranteed a permanent fix','Ran two successful test cycles'],
      supported:[0,2], correction:'Two tests show what happened on the day. They cannot establish a permanent fix.',
      title:'How we checked a laundry drain after a blockage',
      answer:'Our crew cleared lint from the laundry trap and ran two test cycles. Water drained normally both times. We can only confirm the results of those two cycles.',
      query:'laundry drain blockage test',contact:'Request a drain inspection', metric:'inspection requests'
    },
    {
      note:'Private dinner · Restaurant log. The side room seats 18. Projector available on request. The kitchen has not confirmed the group menu.',
      question:'What can a group reserve for a private dinner?',
      claims:['A confirmed set menu','Seats for up to 18 guests','A projector on request'],
      supported:[1,2],correction:'The kitchen has yet to confirm a menu. Avoid making a promise on its behalf.',
      title:'Private dining for groups of up to 18',
      answer:'Our side room seats up to 18 guests. Ask for a projector when you enquire. We’ll confirm the menu with the kitchen before you book.',
      query:'private dining room for 18',contact:'Ask about a dinner date',metric:'private dining enquiries'
    }
  ];
  const get=id=>document.getElementById(id);
  const box=[0,1,2].map(i=>get('claim-'+i));
  const result=get('field-result');
  let job;
  function clear() {
    result.hidden=true;
    get('verify').disabled=false;
    get('field-note').textContent='Choose two verified facts.';
  }
  function load() {
    job=cases[Number(get('job').value)]||cases[0];
    get('source-note').textContent=job.note;
    get('question').textContent=job.question;
    box.forEach((item,i)=>{item.checked=false;get('label-'+i).textContent=job.claims[i];});
    clear();
  }
  function verify() {
    const selected=box.flatMap((item,i)=>item.checked?[i]:[]);
    clear();
    if(selected.some(i=>!job.supported.includes(i))){
      get('field-note').textContent=job.correction;
      return;
    }
    if(selected.length!==job.supported.length) return;
    get('field-note').textContent='Both claims checked. The owner still needs to review the page.';
    get('page-copy').textContent=[
      'SEARCH BRIEF  /  Fictional sample',
      'Reader question — '+job.question,
      'Suggested search phrase — '+job.query,
      'Page title — '+job.title,
      'Opening answer — '+job.answer,
      'Next step — '+job.contact,
      'Review — Confirm the facts and permission to publish. Keep private details out of the copy.',
      'Measure — Compare relevant search clicks and '+job.metric+' over two equal 28-day periods. Check seasonality before drawing conclusions.'
    ].join('\n\n');
    Lab.complete();
    result.hidden=false;
    get('verify').disabled=true;
    result.focus();
  }
  box.forEach(item=>{item.onchange=clear;});
  get('job').onchange=load;
  get('verify').onclick=verify;
  get('field-reset').onclick=()=>{load();box[0].focus();};
  load();
})();
