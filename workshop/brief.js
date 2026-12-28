(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const service = get('service');
  const recipient = get('recipient').getAttribute('href');
  const prompts = {
    production: 'Story, target runtime and format',
    operations: 'Which task is slowing your team down?',
    fractional: 'Role, weekly hours and time zone',
    other: 'Project or role'
  };
  const params = new URLSearchParams(location.search);
  const topic = params.get('service');
  // Only built-in pilot descriptions can prefill the editable inquiry.
  const pilots = {
    film: ['production', 'Please quote one short video pilot with a timed shot list, a continuity review and an editor handoff.'],
    leads: ['operations', 'Please quote a pilot for one inquiry channel with lead routing, draft replies and a human review step.'],
    search: ['operations', 'Please quote a pilot that turns one completed job into a verified search page, with a plan for measuring enquiries.'],
    pre: ['production', 'Please quote a 15-second commercial, including a storyboard, camera plan and editor handoff.'],
    campaign: ['fractional', 'Please review our campaign results. I’d like a creative comparison and a plan for the next budget test.'],
    payback: ['operations', 'Please review the automation case for one recurring task and propose a measured pilot.'],
    audit: ['operations', 'Please quote a review of one workflow, including the biggest bottleneck and the cost of testing a change.']
  };
  const code = params.get('pilot');
  if(code==='campaign' && topic==='fractional')prompts.fractional='Campaign goal, platforms and review period';
  if(code==='pre' && topic==='production')prompts.production='Target audience, runtime and delivery format';
  if(code==='payback' && topic==='operations')prompts.operations='Task and estimated effort';
  const media=typeof MediaLab==='undefined'?null:MediaLab.inquiry(params);
  const matches=!!media || (Object.hasOwn(pilots,code) && pilots[code][0]===topic);
  const label=matches && Object.hasOwn(LabEvents.labels,code) ? LabEvents.labels[code] : '';
  const action=name=>{if(label && service.value===topic) LabEvents.count(code,name);};
  if(label) LabEvents.count(code,'brief');
  if (matches && !get('scope').value) {
    let seed = media?.seed || pilots[code][1];
    if(code==='payback'){
      // One tab, one navigation. Never put calculated figures in a query string.
      try{
        const record=sessionStorage.getItem('hk.payback.once');
        sessionStorage.removeItem('hk.payback.once');
        if(record){
          const [time,note]=JSON.parse(record);
          const age=Date.now()-time;
          if(age>=0 && age<60000 && typeof note==='string' && note.length<=410) seed+='\n\n'+note;
        }
      }catch{}
    }
    get('scope').value = seed;
    service.addEventListener('change', () => {
      if (service.value !== topic && get('scope').value === seed) get('scope').value = '';
    });
  }
  if (Object.hasOwn(prompts, topic)) service.value = topic;

  function draft() {
    const interest = service.selectedOptions[0].textContent;
    const origin = service.value!==topic ? '' : media?.label || (label ? 'Systems Lab · '+label : '');
    const subject = origin ? origin+' / '+interest : interest;
    const prompt = prompts[service.value];
    get('prompt').textContent = prompt;
    const lines = ['Hi Hirro,', '', 'Interest: ' + interest];
    if(origin) lines.push(origin);
    for (const [id, label] of [['scope', prompt], ['timeline', 'Timing'], ['budget', 'Budget']]) {
      const value = get(id).value.trim();
      if (value) lines.push('', label, value);
    }
    const text = lines.join('\r\n');
    const mail = get('draft');
    mail.href = recipient + '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(text);
    get('notice').textContent = '';
    get('manual').hidden = true;
    return text;
  }

  get('composer').addEventListener('input', draft);
  service.addEventListener('change', draft);
  window.addEventListener('pageshow', draft);
  get('draft').addEventListener('click',()=>action('draft'));
  get('copy').addEventListener('click', async () => {
    const text = draft();
    try {
      await navigator.clipboard.writeText(text);
      action('copy');
      get('notice').textContent = 'Brief copied.';
    } catch {
      const field = get('manual');
      field.value = text;
      field.hidden = false;
      field.focus();
      field.select();
      get('notice').textContent = 'Copy the selected text below.';
    }
  });
  draft();
  get('composer').hidden = false;
})();
