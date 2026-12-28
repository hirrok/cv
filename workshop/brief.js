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
    audit: ['operations', 'Please quote a review of one workflow, including the biggest bottleneck and the cost of testing a change.']
  };
  const code = params.get('pilot');
  if (Object.hasOwn(pilots, code) && pilots[code][0] === topic && !get('scope').value) {
    const seed = pilots[code][1];
    get('scope').value = seed;
    service.addEventListener('change', () => {
      if (service.value !== topic && get('scope').value === seed) get('scope').value = '';
    });
  }
  if (Object.hasOwn(prompts, topic)) service.value = topic;

  function draft() {
    const subject = service.selectedOptions[0].textContent;
    const prompt = prompts[service.value];
    get('prompt').textContent = prompt;
    const lines = ['Hi Hirro,', '', 'Interest: ' + subject];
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
  get('copy').addEventListener('click', async () => {
    const text = draft();
    try {
      await navigator.clipboard.writeText(text);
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
