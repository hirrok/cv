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
  const topic = new URLSearchParams(location.search).get('service');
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
