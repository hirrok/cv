// No command is evaluated as code. Each alias points to a visible key or pilot.
const Lab = (() => {
  'use strict';
  const id = name => document.getElementById(name);
  const drawer = id('tools');
  const more = id('more');
  const help = '1 video · 2 leads · 3 search · 4 trace · 5 audit · 6 payback · brief · exit';
  const names = ['video', 'leads', 'search', 'trace', 'audit', 'payback'];
  const keys = Array.from(document.querySelectorAll('#programs a, #tools a'));
  const prompt = id('command');
  const feedback = id('feedback');
  const notify = msg => {id('notice').textContent=msg;};
  const aliases = new Map([['film','video'],['roi','payback'],['cost','payback'],['desk','leads'],['room','exit']]);
  drawer.hidden=true;
  const program=document.body.dataset.program;
  if (['trace','audit','cost'].includes(program)) more.classList.add('active');
  function tools(show) {
    drawer.hidden=!show;
    more.setAttribute('aria-expanded', String(show));
    if(show) drawer.scrollIntoView({block:'nearest'});
  }
  more.onclick=()=>tools(drawer.hidden);
  function runCommand(raw) {
    const input=raw.trim().toLowerCase().replace(/^0([1-6])$/, '$1');
    const cmd=aliases.get(input)||input;
    const index=/^[1-6]$/.test(cmd)?Number(cmd)-1:names.indexOf(cmd);
    prompt.value='';
    if(index>=0) {
      const dest=keys[index];
      if(dest.hasAttribute('aria-current')) {
        feedback.textContent='This program is already open.';
        return;
      }
      dest.click();
    } else if(cmd==='exit' || cmd==='brief') id(cmd).click();
    else if(cmd==='tools') tools(true);
    else if(cmd==='clear') feedback.textContent='';
    else feedback.textContent=cmd==='help'||!cmd ? help : 'Unknown command. '+help;
  }
  id('console').onsubmit=event=>{event.preventDefault();runCommand(prompt.value);};
  document.addEventListener('keydown', e=>{
    if(e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if(e.key==='Escape') {
      if(!drawer.hidden) { tools(false); more.focus(); }
      else if(e.target===prompt) { prompt.value=''; feedback.textContent=''; prompt.blur(); }
      return;
    }
    if(e.target.closest('input,select,textarea,[contenteditable]')) return;
    if(e.key==='/' || e.key==='?') {
      e.preventDefault();
      prompt.focus();
      if(e.key==='?') feedback.textContent=help;
    } else if(/^[1-6]$/.test(e.key)) runCommand(e.key);
  });
  function clearExport() {
    id('manual-copy').hidden=true;
    id('manual-copy').value='';
    notify('');
  }
  async function copy(text) {
    clearExport();
    try {
      await navigator.clipboard.writeText(text);
      notify('Summary copied.');
    } catch {
      const manual=id('manual-copy');
      manual.hidden=false;
      manual.value=text;
      manual.focus();
      manual.select();
      notify('Select and copy the text below.');
    }
  }
  document.querySelectorAll('[data-save]').forEach(button=>{
    button.onclick=()=>{
      const target=id(button.dataset.save);
      const text=target.id==='result'
        ? Array.from(target.children).filter(el=>!el.classList.contains('row')).map(el=>el.innerText).join('\n\n')
        : target.innerText;
      const url=URL.createObjectURL(new Blob(['Hirro Kuizon  /  Systems Lab  /  Simulation\n\n'+text+'\n'],{type:'text/plain;charset=utf-8'}));
      const a=document.createElement('a');
      a.href=url;
      a.download='HK-'+document.body.dataset.program+'-'+target.id+'.txt';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    };
  });
  id('program').addEventListener('input',()=>{
    clearExport();
    if(document.body.dataset.program==='cost') resetView();
    if(document.body.dataset.program==='audit') clearReport();
    if(document.body.dataset.program==='trace') resetFlow();
  });
  window.addEventListener('pageshow',e=>{
    // Browsers can restore form values after initial render. Keep the labels
    // and outputs consistent without erasing a live back-forward cache entry.
    if(!e.persisted && program==='desk') {
      if(id('scenario').value!==current) loadScenario(id('scenario').value);
      else if(id('lead').value!==String(chosen)) chooseLead(id('lead').value);
    }
  });
  return {copy,clearExport,runCommand};
})();
