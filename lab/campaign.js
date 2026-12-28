(() => {
  'use strict';
  const el=id=>document.getElementById(id);
  const money=n=>'₱'+n.toLocaleString('en-US',{maximumFractionDigits:2});
  const budget=6000;
  const ads=[
    {name:'A · The bay',art:'place',spend:9000,views:85000,engagement:7.8,leads:18,stays:3},
    {name:'B · Room 07',art:'detail',spend:6000,views:24000,engagement:4.5,leads:24,stays:4},
    {name:'C · Weekend',art:'end',spend:7200,views:18000,engagement:3.2,leads:12,stays:6}
  ];
  const goals={
    leads:{label:'qualified lead',plural:'qualified leads',note:'A qualified lead includes dates and party size.',next:'Keep the room key opening. Test one change to the date request and check whether the extra leads pay deposits.'},
    stays:{label:'booking',plural:'bookings',note:'A booking requires a paid deposit.',next:'Keep the weekend offer. Test two opening lines with the same room rate and compare cost per new deposit.'}
  };
  let goal='leads', chosen=null;
  const price=ad=>ad.spend/ad[goal];
  const count=ad=>Math.round(budget/price(ad));
  const rating=ad=>money(price(ad))+' per '+goals[goal].label;
  el('ads').innerHTML=ads.map((a,i)=>
    '<button class="creative" data-ad="'+i+'" aria-pressed="false">'+
    '<span class="poster">'+Boards.draw(a.art,true,'',a.name)+'</span><strong>'+a.name+'</strong>'+
    '<span class="ad-data">'+[['Spend',money(a.spend)],['Views',a.views.toLocaleString('en-US')],['Engagement',a.engagement+'%'],['Qualified',a.leads],['Bookings',a.stays]]
      .map(([k,v])=>'<span>'+k+' <b>'+v+'</b></span>').join('')+'</span></button>'
  ).join('');
  const buttons=Array.from(el('ads').querySelectorAll('button'));
  const modes=Array.from(el('objective').querySelectorAll('button'));
  function update(){
    buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(chosen===ads[i])));
    modes.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.goal===goal)));
    el('goal-note').textContent=goals[goal].note+' Look for the lowest cost per '+goals[goal].label+'.';
    el('decision').textContent=chosen?'Selected '+chosen.name+'.':'';
    el('verdict').hidden=true;
    el('report').textContent='';
    Lab.clearExport();
  }
  function chooseGoal(value){goal=value;chosen=null;update();}
  el('reset-ads').onclick=()=>chooseGoal('leads');
  modes.forEach(btn=>btn.onclick=()=>chooseGoal(btn.dataset.goal));
  buttons.forEach((btn,i)=>btn.onclick=()=>{chosen=ads[i];update();});
  el('copy-ads').onclick=()=>Lab.copy(el('report').textContent);
  el('allocate').onclick=()=>{
    if(!chosen){
      el('decision').textContent='Pick one of the three ads to test.';
      buttons[0].focus();
      return;
    }
    const ranked=ads.slice().sort((a,b)=>price(a)-price(b));
    const best=ranked[0], unit=goals[goal], winner=chosen===best;
    const finding=winner?'Your pick has the lowest cost per '+unit.label+'.':best.name+' costs less per '+unit.label+'.';
    const outcome='At the same rates, '+money(budget)+' would bring about '+count(chosen)+' '+unit.plural+' from '+chosen.name+
      (winner?', compared with '+count(ranked[1])+' from '+ranked[1].name+'.':', compared with '+count(best)+' from '+best.name+'.');
    const detail=goal==='leads'?'Room 07 attracted the most qualified inquiries at the lowest spend. Only 4 of its 24 leads booked.':'Half of the weekend ad’s 12 leads booked. Room 07 brought twice the leads but only four bookings.';
    const test='For the next test, '+unit.next[0].toLowerCase()+unit.next.slice(1);
    el('finding').textContent=finding;
    el('comparison').innerHTML=ranked.map(a=>'<div><div class="line"><b>'+a.name+(chosen===a?' *':'')+'</b><span>'+money(price(a))+' / '+unit.label+'</span></div>'+
      '<div class="scale"><i style="width:'+price(a)/price(ranked[2])*100+'%"></i></div></div>').join('')+'<small>* Your choice · Shorter bars cost less</small>';
    el('effect').textContent=outcome+' These are estimates from a small sample.';
    el('next-test').textContent=detail+' '+test;
    el('report').textContent=['ISLA HOUSE / Sample campaign review','Seven days · '+money(budget)+' test budget · Goal: '+unit.plural,
      'Your selection: '+chosen.name,'Recommendation: '+best.name+' at '+rating(best)+'.',detail,'',
      'CREATIVE RESULTS',...ranked.map(a=>a.name+' / '+money(a.spend)+' spent / '+a.views.toLocaleString('en-US')+' views / '+a.engagement+
        '% engagement / '+a.leads+' qualified / '+a.stays+' bookings / '+rating(a)+'.'),
      '',outcome,'Assumes unchanged costs. Sample sizes are small. Confirm reach, lead quality and deposits before scaling.',
      '', 'NEXT TEST',test,'Keep the audience and dates fixed. Split the test budget equally. Report spend per '+unit.label+' after seven days.'].join('\n');
    el('decision').textContent='';
    el('verdict').hidden=false;
    Lab.reveal(el('verdict'));
    Lab.complete();
  };
  update();
})();
