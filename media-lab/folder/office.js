(function(){
  'use strict';
  const $ = id=>document.getElementById(id);
  const files = [...document.querySelectorAll('#desk button[data-file]')];
  let round, current, inspected, locked;
  function focusScene(target){
    $(target).focus({preventScroll:true});
    $('scene').scrollIntoView({block:'start'});
  }
  function view(id){
    ['intro','desk','result'].forEach(k=>$(k).hidden = k!==id);
  }
  function inspect(key){
    if(locked)return;
    const data=Archive.record(round,key);
    if(!data)return;
    current=key;
    if(key==='receipt')inspected=true;
    files.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.file===key)));
    ['ref','doc','action','count','issuer','stamp'].forEach((k,i)=>$(k).textContent=data[i]);
    const missing=round===2 && current==='receipt';
    $('sheet').dataset.kind=missing?'missing':key;
    $('feedback').textContent='';
    $('proposal').textContent=missing?'The index lists a receipt. There is no signed copy here.':'“We received '+data[3]+' programs.”';
    $('cite').textContent=missing?'Cite index':'Cite '+data[0];
    $('sheet').classList.remove('lift');
    void $('sheet').offsetWidth;
    $('sheet').classList.add('lift');
  }
  function start(n){
    round=n;inspected=false;locked=false;
    view('desk');
    $('version').textContent= n===1?'01 / Monday morning':'02 / Rewind';
    $('instruction').textContent=n===1?
      'Check the three records. Cite the one that proves delivery or hold the reply.':
      'Same Monday. This time a page is missing. Check the file again before you decide.';
    $('choices').hidden=false;
    $('next').hidden=true;
    $('decision-label').textContent='Assistant · Draft review';
    files.forEach(b=>b.disabled=false);
    inspect('order');
    focusScene('task');
  }
  function decide(action){
    if(locked)return;
    const result=Archive.review(round,current,action,inspected);
    $('feedback').textContent=result.note;
    if(result.ok){
      locked=true;
      files.forEach(b=>b.disabled=true);
      $('choices').hidden=true;
      $('decision-label').textContent='Human review · '+(round===1?'Draft saved':'Draft paused');
      $('proposal').textContent=round===1?'450 confirmed.':'Quantity unknown.';
      $('next').textContent=round===1?'Rewind without the receipt →':'Compare both outcomes →';
      $('next').hidden=false;
      $('next').focus({preventScroll:true});
    }
    if($('feedback').getBoundingClientRect().bottom>innerHeight-8 || result.ok){
      (result.ok?$('next'):$('feedback')).scrollIntoView({block:'nearest'});
    }
  }
  $('open').hidden=false;
  $('open').onclick=()=>start(1);
  files.forEach(b=>b.onclick=()=>inspect(b.dataset.file));
  $('cite').onclick=()=>decide('cite');
  $('hold').onclick=()=>decide('hold');
  $('next').onclick=()=>{
    if(!locked)return;
    if(round===1)start(2);
    else{view('result');focusScene('outcome')}
  };
  $('reset').onclick=()=>{view('intro');$('title').focus({preventScroll:true});window.scrollTo(0,0)};
  $('play-again').onclick=()=>start(1);
  $('handoff-form').oninput=()=>{
    if($('plan-result').hidden)return;
    $('plan-result').dataset.stale='true';
    $('plan-mail').hidden=true;
    $('mail-hint').textContent='Build a new handoff to include your changes.';
    $('plan-title').textContent='Earlier draft · Rebuild to update';
    $('plan-status').textContent='';
  };
  $('handoff-form').onsubmit=e=>{
    e.preventDefault();
    const values=['question','record','reviewer'].map(id=>$(id).value.trim()||$(id).placeholder);
    if(projectPlan(Archive.plan(...values)))$('plan-title').textContent='Your handoff plan';
  };
})();
