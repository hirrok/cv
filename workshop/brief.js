(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const service = get('service');
  const recipient = get('recipient').getAttribute('href');
  const prompts = {
    training: 'What goes wrong? What should the learner do instead?',
    production: 'Story, target runtime and format',
    operations: 'Which task is slowing your team down?',
    fractional: 'Role, weekly hours and time zone',
    other: 'Project or role'
  };
  const params = new URLSearchParams(location.search);
  const topic = params.get('service');
  // Only built-in pilot descriptions can prefill the editable inquiry.
  const pilots = {
    handoff: ['operations','I’d like to test one knowledge handoff. Please quote a source map, a draft answer and rules for missing records.'],
    month: ['fractional','Please scope four weeks of campaign management, including a publishing calendar, approvals and a results report.'],
    product: ['production','Please quote a product film and an optional interactive launch page.'],
    ferry: ['production','Please quote a short animated ad and a second opening for comparison.'],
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
  const sources = {
    callback:'The Callback', folder:'The Red Folder', isla:'Isla House', habi:'HABI PAIR 64',
    ferry:'Last Boat Home', nvidia:'NVIDIA case study', recon:'RECON case study',
    workflows:'Workflow services', campaigns:'Campaign services', training:'Training pilot',
    production:'Film services', agency:'Agency services', cv:'CV'
  };
  const entry = params.get('from');
  const source = Object.hasOwn(sources,entry) ? sources[entry] : '';
  const packages = get('training-fields');
  const practice = get('brief-practice');
  const choose = plus => {
    practice.checked = plus;
    get('brief-lesson').checked = !plus;
  };
  choose(topic==='training' && code==='practice');
  get(practice.checked ? 'practice' : 'lesson').checked=true;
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
    const training = service.value === 'training';
    packages.hidden = !training;
    const page = !topic || service.value === topic;
    const origin = page ? media?.label || source || (label ? 'Systems Lab · '+label : '') : '';
    const subject = origin ? origin+' / '+interest : interest;
    const prompt = prompts[service.value];
    get('scope').placeholder = training ? 'For example, crews miss the ID in a job photo. We need the seal and ID together.' :
      service.value === 'operations' ? 'Which records or steps are involved?' :
      service.value === 'fractional' ? 'Which channels, goals and working hours?' :
      service.value === 'production' ? 'What should the audience see or do?' : 'What would you like to achieve?';
    get('prompt').textContent = prompt;
    const lines = ['Hi Hirro,', '', 'Interest: ' + interest];
    if(origin) lines.push(origin);
    if(training) lines.push('', practice.checked ?
      'Please quote a film and one interactive decision (US$1,200 example).' :
      'Please quote a training film from supplied footage (US$750 example).');
    const details = [['scope',prompt], ['reviewer','Reviewer'], ['timeline','Timing'], ['budget','Budget']];
    if(training) details.unshift(['learner','Learners']);
    const short = [...lines];
    for (const [id, label] of details) {
      const value = get(id).value.trim();
      if (value) {
        lines.push('', label, value);
        if (id!=='scope') short.push(label+' · '+value);
      }
    }
    const text = lines.join('\r\n');
    const mail = get('draft');
    short.push('',prompt,get('scope').value.trim());
    const result = BriefMail.draft(recipient,subject,text,short.join('\r\n'));
    mail.href = result.href;
    get('mail-limit').hidden = !result.short;
    get('mail-limit').textContent = result.short ? 'This email link fits a summary. Use Copy brief to paste your full request instead.' : '';
    get('notice').textContent = '';
    get('manual').hidden = true;
    return text;
  }

  // Keep both package choices in step, including a restored page on iOS.
  get('packages').addEventListener('change', () => {
    choose(get('practice').checked);
    service.value = 'training';
    service.dispatchEvent(new Event('change'));
  });
  packages.addEventListener('change', e => {
    if (e.target.name !== 'brief-package') return;
    get(practice.checked ? 'practice' : 'lesson').click();
  });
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
