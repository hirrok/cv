(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const {ads,budget,results}=IslaData;
  const goals=[...document.querySelectorAll('[data-goal]')], picks=[...document.querySelectorAll('[data-pick]')];
  const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
  const php=n=>'₱'+number(n);
  const name=i=>ads[i].name;
  const unit=()=>goal==='leads'?'qualified lead':'paid booking';
  const alternative=()=>goal==='leads'?'stays':'leads';
  const metric=()=>unit()+'s';
  const proposals=['What’s across the bay?','The key to a slower morning.','Friday looks like this.'];
  const edits=new Map();
  let goal='leads', pick=null;
  function element(tag,copy,cls){
    const node=document.createElement(tag);
    node.textContent=copy;
    if(cls)node.className=cls;
    return node;
  }
  function frame(){
    goals.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.goal===goal)));
    picks.forEach((b,i)=>b.setAttribute('aria-pressed',String(pick===i)));
    $('target').textContent=goal==='leads'?
      'Count inquiries that include dates and party size. Look for the lowest cost per qualified lead.':
      'Count reservations backed by a deposit. Look for the lowest cost per paid booking.';
    const rows=[['Spend','spend'],['Views','views'],['Qualified','leads'],['Booked','stays']];
    $('metrics').replaceChildren(...rows.map(([title,key])=>{
      const row=element('tr','');
      const head=element('th',title);head.scope='row';
      row.append(head);
      if(key===goal)row.className='tracked';
      for(const ad of ads)row.append(element('td',key==='spend'?php(ad[key]):number(ad[key])));
      return row;
    }));
  }
  function reveal(focus=true){
    const {rows,winner}=results(goal);
    const best=rows[winner], chosen=rows[pick], matched=pick===winner;
    $('match').textContent=matched?'Your pick leads on cost':'Your pick · '+name(pick);
    $('verdict').textContent=name(winner)+' wins at '+php(best.price)+' per '+unit()+'.';
    const projected=matched?
      'At these rates, '+php(budget)+' could bring about '+number(best.estimate)+' '+metric()+'. ':
      'At these rates, '+php(budget)+' could bring about '+number(chosen.estimate)+' '+metric()+' with '+ads[pick].name[0]+', versus '+number(best.estimate)+' with '+ads[winner].name[0]+'. ';
    $('detail').textContent=projected+(goal==='leads'?
      'Room 07 brought in 24 qualified inquiries. Only four became paid stays.':
      'Six of the twelve qualified inquiries for Weekend paid a deposit. That beats Room 07’s four bookings.');
    $('switch').textContent=goal==='leads'?'Try paid bookings':'Try qualified leads';
    $('rate').textContent='Cost per '+unit()+' · Lower wins';
    const max=Math.max(...rows.map(r=>r.price));
    $('bars').replaceChildren(...rows.map(({price},i)=>{
      const item=element('div','',i===winner?'lowest':'');
      const track=element('i','');
      const fill=element('span','');fill.style.width=price/max*100+'%';
      track.append(fill);
      item.append(element('span',name(i)),element('b',php(price)),track);
      return item;
    }));
    $('reveal').hidden=false;
    $('test').hidden=false;
    $('control').value=String(winner);
    select();
    if(focus){
      $('verdict').focus({preventScroll:true});
      $('reveal').scrollIntoView({block:'start'});
    }
  }
  function change(metric,focus){
    if(goal===metric)return;
    goal=metric;frame();
    if(pick!==null)reveal(focus);
  }
  goals.forEach(b=>b.onclick=()=>change(b.dataset.goal,pick!==null));
  picks.forEach((b,i)=>b.onclick=()=>{pick=i;frame();reveal()});
  $('switch').onclick=()=>change(alternative(),true);
  function renderBoard(){
    const id=Number($('control').value);
    const variation=$('variant').value.trim()||proposals[id];
    const shots=IslaCuts.storyboard(id,$('setup').value);
    $('board-name').textContent=name(id)+' / '+metric();
    $('board').hidden=false;
    $('frames').replaceChildren(...shots.map(s=>{
      const img=new Image();img.src='media-lab/isla/'+s.id+'.webp';
      img.alt=s.body;img.width=820;img.height=460;
      const card=element('figure','');
      card.append(img,element('p',s.seconds+' / '+s.lens,'meta'),element('h4',s.line),
        element('p',s.body+' '+s.setup),element('p',s.sound,'fine'));
      return card;
    }));
    $('board-note').textContent='Alternative opening — “'+variation+'” · Keep the other shots, the offer and the audience fixed. '+php(budget/2)+' per version. Compare cost per '+unit()+'.';
    return shots;
  }
  function select(){
    $('variant').setCustomValidity('');
    const id=Number($('control').value);
    $('location').hidden=id!==1;
    $('variant').value=edits.get(id)??proposals[id];
    $('test-prompt').textContent='Keep “'+IslaCuts.cuts[id][0][1]+'” as your control. Test a different first line against it. Split '+php(budget)+' evenly and compare cost per '+unit()+'.';
    renderBoard();oldDraft();
  }
  // Keep edited text available when the visitor explores another scenario.
  function oldDraft(){
    if(!$('plan-result').hidden){
      $('plan-result').dataset.stale='true';
      $('plan-title').textContent='Earlier draft · Rebuild to update';
      $('plan-mail').hidden=true;
      $('mail-hint').textContent='Your earlier text is still available. Build the test again to match the current storyboard.';
      $('plan-status').textContent='';
    }
  }
  $('control').onchange=select;
  $('setup').onchange=()=>{renderBoard();oldDraft()};
  $('variant').oninput=()=>{
    edits.set(Number($('control').value),$('variant').value);
    $('variant').setCustomValidity('');renderBoard();oldDraft();
  };
  $('print').onclick=()=>window.print();
  $('test-form').onsubmit=e=>{
    e.preventDefault();
    const id=Number($('control').value), {rows,winner}=results(goal);
    const variation=$('variant').value.trim()||proposals[id];
    const shots=renderBoard();
    if(variation.toLowerCase()===shots[0].line.toLowerCase()){
      $('variant').setCustomValidity('Choose a different first line for the second version.');
      $('variant').reportValidity();return;
    }
    $('variant').setCustomValidity('');
    const body=['ISLA HOUSE / AD TEST','Fictional sample · 7 days · '+php(budget),
      'Objective — '+metric(),
      'Initial pick — '+name(pick)+' at '+php(rows[pick].price)+' per '+unit(),
      'Sample leader — '+name(winner)+' at '+php(rows[winner].price)+' per '+unit(),
      '', 'PROPOSED FOLLOW-UP / '+name(id),
      'Control — “'+shots[0].line+'”',
      'Challenger — “'+variation+'”',
      'Give each version '+php(budget/2)+' over the same seven days. Randomly split comparable audiences. Keep the room rate, dates, placements, landing page, shots and other copy the same.',
      'Compare spend per '+unit()+'. '+(goal==='leads'?'Count only inquiries with dates and party size. Also check deposit rates.':'Count only bookings with a paid deposit. Check cancellations separately.'),
      'If results are sparse or inconsistent, mark the test inconclusive. The example rates are not forecasts.',
      '', 'STORYBOARD / 09 s / 16:9',...shots.map(s=>s.seconds+' · '+s.lens+' · '+s.line+'\n'+s.body+' '+s.setup+' '+s.sound),
      '','Confirm room availability, claims, permissions and final copy before production.'].join('\n');
    if(projectPlan(body)!==false){
      $('plan-title').textContent='Your campaign test';
    }
  };
  frame();
})();
