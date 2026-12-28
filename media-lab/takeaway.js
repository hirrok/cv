// Keep the editable copy in this document. Only an explicit tap opens the mail app.
(function(){
  'use strict';
  const form = document.querySelector('[data-plan]');
  const byId = id => document.getElementById(id);
  const box = byId('plan-text'), panel = byId('plan-result'), status = byId('plan-status');
  const email = byId('plan-mail'), subject = form.dataset.plan;
  const campaign = form.id === 'test-form';
  const greeting = campaign ?
    'Hi Hirro,\n\nCould you quote an ad review and a plan for the next campaign test?\n\n':
    'Hi Hirro,\n\nCould we scope a workflow pilot for this question?\n\n';
  let previous = '', edited = false;
  function sync(){
    const ready = Boolean(box.value.trim());
    for(const control of [email,byId('plan-save'),byId('plan-copy')])control.hidden = !ready;
    const draft = BriefMail.worksheet('mailto:hirro.kuizon@gmail.com',subject,greeting,box.value,
      campaign ? /\nGive each version / : /\n1\. Check access/);
    email.href=draft.href;
    byId('mail-hint').textContent = !ready?'Add some text to continue.':draft.short?
      'Review the summary in your email app. Copy or attach the full plan if you want to share all the details.':
      'Opens an email draft for your review. Remove any confidential details before sending.';
    if(panel.dataset.stale==='true'){
      email.hidden=true;
      byId('mail-hint').textContent='This earlier draft is still editable. Build again to update.';
    }
    status.textContent = '';
  }
  box.addEventListener('input',()=>{edited = true;sync()});
  byId('plan-copy').onclick = async()=>{
    try {
      await navigator.clipboard.writeText(box.value);
      status.textContent = 'Copied to your clipboard.';
    } catch {
      box.focus();box.select();box.setSelectionRange(0,box.value.length);
      status.textContent = 'Use Copy on the selected text.';
    }
  };
  byId('plan-save').onclick = ()=>{
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([box.value],{type:'text/plain;charset=utf-8'}));
    a.href = url;
    a.download = form.dataset.file+'.txt';
    document.body.append(a);
    a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    status.textContent = 'Text file prepared. On a phone, use Share to save it if a preview opens.';
  };
  function show(){
    panel.hidden = false;
    byId('plan-title').focus({preventScroll:true});
    panel.scrollIntoView({block:'start'});
  }
  // Keep manual edits if the visitor revisits their choices.
  window.projectPlan = function(text){
    if(previous!==text){
      if(edited && !window.confirm('Replace your edited plan with the new one?'))return false;
      previous = text;
      box.value = text;edited = false;
    }
    panel.dataset.stale='false';
    sync();show();return true;
  };
})();
