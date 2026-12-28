(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const briefs = {
    coffee: {
      title:'First Light · Coffee launch',
      line:'The harbour wakes up. Steam curls over a cup. “First Light. Open at six.”',
      purpose:'Bring early commuters to the waterfront café.',
      wide:'Morning sun over the café pier. Hold the sailboat left of centre.',
      asset:'Ceramic cup and saucer', sound:['Water at the pier.','A cup meets the saucer.'],
      issue:'The barista cancelled. How do you show a fresh cup?',
      a:['Pour off camera','Pour from the right edge. Keep the operator outside the frame.'],
      b:['Catch the steam','Stage a hot cup with a spoon and backlight the steam.'],
      check:'Match the handle on the right, fill level and morning light between takes.',
      end:'First Light · Open at six'
    },
    stay: {
      title:'Isla House · Weekend stays',
      line:'A boat crosses the bay. The key to room 07 comes into view. “Isla House. Book a weekend.”',
      purpose:'Invite couples to check weekend availability.',
      wide:'Frame the villa across the bay from the public pier.',
      asset:'Brass key and room 07 fob', sound:['Halyards in the wind.','A key touches timber.'],
      issue:'The guest room is occupied. Where do you film the key?',
      a:['Window ledge','Frame the fob on the lobby window ledge with the bay beyond.'],
      b:['Check-in desk','Lay the key next to a blank check-in slip. Keep guest details out of frame.'],
      check:'Match the fob number, key angle and direction of sunlight.',
      end:'Isla House · Book a weekend'
    }
  };
  const choices={opening:'place',coverage:'lock',constraint:''};
  const brief=()=>briefs[el('project').value];
  const isStay=()=>el('project').value==='stay';
  let selected=0, seconds=0, playing=false, started=0, raf;
  const pad=n=>String(n).padStart(2,'0');
  function shots(){
    const b=brief(), move=choices.coverage==='move';
    const place={kind:'place',label:'Wide',lens:'24 mm',action:b.wide, camera:move?'Slide right for a foreground reveal.':'Lock the horizon on a tripod.'};
    const detail={kind:'detail',label:'Insert',lens:'85 mm',action:choices.constraint?b[choices.constraint][1]:b.asset+'. Choose a setup below.',camera:move?'Push in on the detail.':'Lock focus on the hero prop.'};
    const end={kind:'end',label:'End card',lens:'Title',action:b.end,camera:'Keep the title centred and hold for four seconds.'};
    const sequence=choices.opening==='place'?[place,detail,end]:[detail,place,end];
    return sequence.map((s,i)=>({...s,start:[0,4,11][i],end:[4,11,15][i]}));
  }
  const frames=Array.from(document.querySelectorAll('[data-shot]'));
  function timecode(){
    el('elapsed').style.width=seconds/15*100+'%';
    el('clock').textContent=pad(Math.floor(seconds))+' / 15s';
  }
  function draw(rebuild=false){
    const seq=shots(), shot=seq[selected];
    if(rebuild)frames.forEach((btn,i)=>{
      const s=seq[i];
      btn.innerHTML=Boards.draw(s.kind,isStay(),choices.constraint,s.label)+'<span>'+pad(i+1)+' · '+s.label+'</span>';
      btn.setAttribute('aria-label','Shot '+(i+1)+', '+s.label+', '+s.start+' to '+s.end+' seconds');
    });
    frames.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===selected)));
    const moving=choices.coverage==='move' && shot.kind!=='end';
    el('monitor').innerHTML=Boards.draw(shot.kind,isStay(),choices.constraint,shot.label,moving);
    el('monitor').style.setProperty('--duration',(shot.end-shot.start)+'s');
    el('monitor').style.setProperty('--offset',-Math.min(shot.end-shot.start,seconds-shot.start)+'s');
    el('lens').textContent=shot.lens+' · '+pad(shot.start)+'–'+pad(shot.end);
    el('direction').textContent=shot.action+' '+shot.camera;
    timecode();
  }
  function playback(on) {
    playing=on;
    el('monitor').classList.toggle('running',on);
    el('play').textContent=on?'Ⅱ Pause':seconds>=15?'↻ Replay':'▶ Play';
    el('play').setAttribute('aria-label',on?'Pause storyboard':seconds>=15?'Replay storyboard':'Play storyboard');
    if(!on)cancelAnimationFrame(raf);
  }
  function tick(now) {
    if(!playing)return;
    seconds=Math.min(15,Math.max(0,(now-started)/1000));
    const next=seconds<4?0:seconds<11?1:2;
    if(selected!==next){ selected=next; draw(); }
    else timecode();
    if(seconds===15)playback(false);
    else raf=requestAnimationFrame(tick);
  }
  el('play').onclick=()=>{
    if(playing){playback(false);return;}
    if(seconds>=15){seconds=0;selected=0;draw();}
    started=performance.now()-seconds*1000;
    playback(true);
    raf=requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)playback(false);});
  frames.forEach((btn,i)=>btn.onclick=()=>{
    selected=i; seconds=shots()[i].start; playback(false);draw();
  });
  function refresh(group) {
    const b=brief();
    const [first,second]=b.line.split('. ',3);
    el('script').textContent=choices.opening==='place'?b.line:[second,first,b.line.slice(first.length+second.length+4)].join('. ');
    el('problem').textContent=b.issue;
    for(const field of Object.keys(choices)) {
      for(const button of el(field).querySelectorAll('button')){
        const opt=button.dataset.opt;
        button.setAttribute('aria-pressed',String(choices[field]===opt));
        if(field==='constraint')button.textContent=b[opt][0];
      }
    }
    el('warning').textContent='';
    el('plan').hidden=true;
    el('shoot').textContent='';
    Lab.clearExport();
    selected=group==='constraint'?shots().findIndex(s=>s.kind==='detail'):0;
    seconds=shots()[selected].start;
    playback(false); draw(true);
  }
  function reset(){
    Object.assign(choices,{opening:'place',coverage:'lock',constraint:''});
    refresh();
  }
  for(const field of Object.keys(choices)) {
    for(const button of el(field).querySelectorAll('button')) {
      button.onclick=()=>{choices[field]=button.dataset.opt;refresh(field);};
    }
  }
  el('project').onchange=el('restart').onclick=reset;
  el('copy-plan').onclick=()=>Lab.copy(el('shoot').textContent);
  el('save-board').onclick=()=>{
    if(el('plan').hidden)return;
    const panels=shots().map((s,i)=>'<figure>'+Boards.draw(s.kind,isStay(),choices.constraint,s.label)+
      '<figcaption>'+pad(i+1)+' · '+s.label+' / '+s.lens+' / '+pad(s.start)+'–'+pad(s.end)+' s</figcaption></figure>');
    const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<title>'+brief().title+' · Storyboard</title><style>body{margin:5vw auto;padding:0 5%;max-width:1024px;font:16px/1.5 monospace;background:#f9f4e7;color:#10251c}'+
      'header{display:flex;flex-wrap:wrap;gap:14px}figure{flex:1 1 230px;margin:0;break-inside:avoid}svg{width:100%;color:#bbf8d3;background:#10261e}figcaption{font-size:14px}'+
      'pre{font:inherit;white-space:pre-wrap}h1{font:2rem Georgia} @media print{*{print-color-adjust:exact}body{font-size:11pt}figure{flex:1}pre{font-size:10pt}}</style>'+
      '<p>HIRRO KUIZON / SYSTEMS LAB 04</p><h1>'+brief().title+'</h1><header>'+panels.join('')+'</header><pre>'+
      el('shoot').textContent.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></html>';
    Lab.download(html,el('project').value+'-storyboard.html','text/html');
  };
  el('build').onclick=()=>{
    if(!choices.constraint){
      el('warning').textContent='Choose how to solve the location problem first.';
      el('constraint').querySelector('button').focus();
      return;
    }
    playback(false);
    const b=brief(), gear=choices.coverage==='move'?'Slider with tripod support':'Tripod';
    const seq=shots();
    const lines=[b.title+' / Sample commercial','15 seconds · 16:9 · 24 fps · 360 frames',b.purpose,'',
      'SHOT LIST',...seq.map((s,i)=>pad(i+1)+'    '+pad(s.start)+'–'+pad(s.end)+' s    '+s.label+' / '+s.lens+'\n'+s.action+' '+s.camera+'\n'),
      'CALL SHEET NOTES',gear+', 24 mm and 85 mm lenses.',b.asset+'. '+b[choices.constraint][1],
      'Record sound separately. '+(choices.opening==='place'?b.sound:b.sound.slice().reverse()).join(' '),
      '', 'HANDOFF',b.check,'Confirm wording and brand clearance. Supply two takes per setup, clean audio and a text-free master.'];
    el('shoot').textContent=lines.join('\n');
    el('next-campaign').hidden=!isStay();
    el('plan').hidden=false;
    Lab.reveal(el('plan'));
    Lab.complete();
  };
  if (typeof location!=='undefined' && new URLSearchParams(location.search).get('project')==='stay'){
    el('project').value='stay';
    const link=el('exit');
    link.href='isla-house.html';
    link.textContent='← Isla House';
    link.setAttribute('aria-label','Return to Isla House');
  }
  reset();
})();
