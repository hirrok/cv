/* Media Lab • one player and treatment builder, on the shelf or on its own. */
const MediaLab = (() => {
  'use strict';
  const cuts = {
    ticket: {
      letter:'A', label:'Ticket first', hook:'detail first',
      note:'The last trip sets a deadline. Now her glance asks whether she’ll make it.'
    },
    traveler: {
      letter:'B', label:'Traveler first', hook:'reaction first',
      note:'Her glance creates a question. The ticket tells us why this crossing matters.'
    }
  };
  const goals = {
    place:{
      name:'Destination', promise:'Make a destination feel within reach.',
      beats:['Show the last ticket, a gate number or the key to the room.',
        'Catch a traveler looking up as the place comes into view.',
        'Reveal the destination in one wide moving shot.',
        'Stay on the moment they relax and settle in.',
        'Hold the name, the route and one invitation to book.'],
      needs:'Location reference, route or offer, and booking link.'
    },
    product:{
      name:'Product', promise:'Show the product solving one everyday problem.',
      beats:['Show the feature in close-up, with its name just out of view.',
        'Catch the moment a customer notices how it works.',
        'Show the whole product in use, from action to result.',
        'Return to the customer to show what became easier.',
        'Hold the pack, product name and one place to buy.'],
      needs:'Product views, one approved benefit and a purchase link.'
    },
    service:{
      name:'Service', promise:'Make the benefit of an appointment easy to see.',
      beats:['Show a single available time on a booking card.',
        'Show the person who needs that time today.',
        'Follow a booking confirmation into the actual appointment.',
        'Show the same person walking away with the task done.',
        'Hold the service name and a single way to schedule.'],
      needs:'Booking flow, service description and preferred contact method.'
    }
  };
  const formats = {
    wide:['16:9 landscape','Frame the subject to one side, leaving room for the final message.'],
    tall:['9:16 vertical','Center the action and keep key text clear of social app controls.']
  };
  const times=['0–2.5s','2.5–5s','5–8s','8–11s','11–15s'];
  function plan({cut,goal,format}) {
    const pick=cuts[cut], item=goals[goal], [size,framing]=formats[format];
    const beats=item.beats.slice();
    if(cut==='traveler') [beats[0],beats[1]]=[beats[1],beats[0]];
    const title=item.name+' · '+pick.hook+' · '+size;
    const seed='Please quote a 15-second '+item.name.toLowerCase()+' ad in '+size+' with a '+pick.hook.replace(' ','-')+' opening, like cut '+pick.letter+' of Last Boat Home. Include a storyboard, animation, sound and an alternate opening.\n\nMy brand and audience: ';
    return {title,promise:item.promise,beats,framing,needs:item.needs,seed};
  }
  // Only the selected built-in recipe is carried into a production draft.
  function scene(params){
    const cameras={film:'Film cut',locked:'Locked',push:'Push in'};
    const views={layers:'Compositing',motion:'Cel animation',camera:'Camera direction',sound:'Sound design'};
    const camera=params.get('camera'),view=params.get('desk'),at=params.get('frame');
    const stack=params.get('stack'),sound=params.get('mix');
    if(!Object.hasOwn(cameras,camera)||!Object.hasOwn(views,view)||
      !/^(?:[0-9]|[1-5][0-9])$/.test(at)||!/^(?:[0-9]|1[0-5]|board)$/.test(stack)||
      !/^(?:[0-9]|1[0-5])$/.test(sound))return null;
    const list=(bits,words)=>words.filter((_,i)=>Number(bits)&(1<<i)).join(', ');
    const layers=stack==='board'?'Storyboard':list(stack,['Harbor','Line art','Cel color','Light & air'])||'Blank sheet';
    const mix=list(sound,['Wind','Waves','Horn','Paper'])||'Silent';
    const time='0'+Math.floor(at/24)+':'+String(at%24).padStart(2,'0');
    const subject=views[view],lens=cameras[camera];
    const asks={
      layers:'Please include a layered scene breakdown and a finished composite.',
      motion:'Please include a storyboard, pencil test and finished 2D character animation.',
      camera:'Please include a camera comparison for the same performance.',
      sound:'Please include an effects mix and separate Foley tracks.'
    };
    const seed=['Please quote a short animated scene for my brand, like the glance in Last Boat Home.',
      asks[view],'','Reference frame '+time+' at 24 fps','Camera · '+lens,'Picture · '+layers,
      'Sound · '+mix,'','Brand, audience and delivery date: '].join('\n');
    return {label:'Media Lab · '+subject,key:['scene',view,camera,stack,sound,at].join('-'),
      subject,lens,layers,mix,time,seed};
  }
  // Only enumerated options are passed. Visitor text is never part of the URL.
  function inquiry(params){
    if(params.get('service')!=='production')return null;
    if(params.get('pilot')==='edit')return typeof Campaign==='undefined'?null:Campaign.inquiry(params);
    if(params.get('pilot')==='scene')return scene(params);
    if(params.get('pilot')==='short')return {
      key:'media-short',label:'Independent short',
      seed:'I’d like to discuss a short animation like the office story. Please include a shot plan and a captioned cut.\n\nMy story and audience: '
    };
    if(params.get('pilot')!=='media')return null;
    const cut=params.get('cut'),goal=params.get('goal'),format=params.get('format');
    if(!Object.hasOwn(cuts,cut)||!Object.hasOwn(goals,goal)||!Object.hasOwn(formats,format))return null;
    return {key:['media',cut,goal,format].join('-'),label:'Media Lab · Director’s Chair · Cut '+cuts[cut].letter,seed:plan({cut,goal,format}).seed};
  }
  function mount(root,state={}){
    const get=s=>root.querySelector(s);
    const screen=get('.ml-gate video'),cover=get('.ml-gate .ml-cover'), issue=get('.ml-issue');
    const meter=get('[data-meter]'),goal=get('[data-goal]'),format=get('[data-format]');
    const offer=get('.ml-offer'),breakdown=get('.ml-breakdown'),sheet=get('[data-treatment]');
    const report=get('[data-report]'),manual=get('textarea'),send=get('.ml-send');
    const keys=[...root.querySelectorAll('.ml-keys [data-cut]')];
    let current,copyText,revision=0;
    const entry=()=>({cut:state.cut||'ticket',goal:goal.value,format:format.value});
    const el=(tag,content)=>{const e=document.createElement(tag);e.textContent=content;return e};
    function treatment(){
      const data=entry(),p=plan(data);
      Object.assign(state,{goal:data.goal,format:data.format});
      const room=get('.ml-edit');
      if(room && (state.cut || data.format==='tall')){
        const key=(data.format==='tall'?'v':'w')+'15'+(data.cut==='ticket'?'t':'m')+'r';
        room.setAttribute('href','cutting-room.html?edit='+key);
      } else if(room)room.setAttribute('href','cutting-room.html');
      const list=el('ol','');
      p.beats.forEach((beat,i)=>{
        const row=el('li','');
        row.append(el('span',times[i]),document.createTextNode(beat));
        list.append(row);
      });
      sheet.replaceChildren(el('h4',p.title),el('p',p.promise),list,el('p',p.framing),el('p','Bring to the first call — '+p.needs));
      send.setAttribute('href','work.html?'+new URLSearchParams({service:'production',pilot:'media',...data})+'#brief');
      copyText=['Hirro Kuizon  /  Media Lab','15-second production treatment',p.title,'',p.promise,
        ...p.beats.map((b,i)=>times[i]+'   '+b),'',p.framing,'For the first call — '+p.needs,
        '', 'hirro.kuizon@gmail.com'].join('\n');
      report.textContent='';manual.hidden=true;
    }
    function pick(cut){
      state.cut=cut;
      const info=cuts[cut];
      keys.forEach(k=>k.setAttribute('aria-current',String(k.dataset.cut===cut)));
      get('[data-note]').textContent=info.note;
      get('.ml-strip').prepend(get('[data-frame="'+cut+'"]'));
      cover.setAttribute('href',keys.find(k=>k.dataset.cut===cut).getAttribute('href'));
      cover.dataset.cut=cut;
      cover.setAttribute('aria-label','Play Last Boat Home, '+info.label.toLowerCase());
      screen.setAttribute('aria-label','Last Boat Home · '+info.label+' · harbor sounds');
      meter.textContent='Cut '+info.letter+' · Ready';
      treatment();
    }
    function reveal(video){
      const box=video.getBoundingClientRect();
      const dialog=root.closest('dialog')?.getBoundingClientRect();
      if(box.top<(dialog?dialog.top+55:0)||box.bottom>(dialog?dialog.bottom:window.innerHeight)){
        video.scrollIntoView({block:'center',behavior:'instant'});
      }
    }
    function trouble(){
      cover.hidden=false;screen.controls=false;
      issue.hidden=false;
      root.removeAttribute('data-playing');
      meter.textContent='Try again';
    }
    function play(cut){
      const token=++revision;
      pick(cut);
      const url=cover.getAttribute('href');
      issue.querySelector('a').setAttribute('href',url);
      issue.hidden=true;
      if(current!==cut||screen.error)screen.src=url;
      else screen.currentTime=0;
      current=cut;
      cover.hidden=true;screen.controls=true;
      meter.textContent='Loading cut '+cuts[cut].letter;
      // Stay in the tap handler so mobile browsers can start media with sound.
      screen.play().catch(err=>{if(token===revision&&err.name!=='AbortError')trouble()});
      reveal(screen);
    }
    screen.controls=false;
    screen.addEventListener('error',()=>{if(screen.error&&screen.getAttribute('src'))trouble()});
    screen.addEventListener('playing',()=>{
      issue.hidden=true;cover.hidden=true;
      root.setAttribute('data-playing','');
      meter.textContent='Playing · '+cuts[current].letter;
    });
    screen.addEventListener('pause',()=>{
      root.removeAttribute('data-playing');
      if(current&&!screen.ended&&!screen.error)meter.textContent='Paused · '+cuts[current].letter;
    });
    screen.addEventListener('ended',()=>{
      root.removeAttribute('data-playing');
      meter.textContent='Cut '+cuts[current].letter+' · End';
    });
    for(const key of [...keys,cover]){
      key.addEventListener('click',e=>{
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
        e.preventDefault();play(key.dataset.cut);
        if(key===cover)screen.focus({preventScroll:true});
      });
    }
    offer.querySelector('summary').addEventListener('click',()=>{
      if(!offer.open){
        screen.pause();
        requestAnimationFrame(()=>offer.querySelector('summary').scrollIntoView({block:'start'}));
      }
    });
    for(const selector of [goal,format])selector.addEventListener('change',treatment);
    get('[data-copy]').addEventListener('click',async()=>{
      const text=copyText;
      try{await navigator.clipboard.writeText(text);if(text===copyText)report.textContent='Treatment copied.'}
      catch{manual.hidden=false;manual.value=copyText;manual.focus();manual.select();report.textContent='Copy the selected treatment.'}
    });
    get('[data-save]').addEventListener('click',()=>{
      // Self-contained printable treatment with no images, scripts or external requests.
      const content='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>15-second treatment · Media Lab</title>'+
        '<style>body{max-width:40rem;margin:auto;padding:5%;font:17px/1.5 Georgia,serif;background:#fff9e9;color:#352311}header,footer,span{font:14px/1.45 monospace;color:#703718}h1{font-weight:normal}h4{font-size:1.18rem}ol{padding:0;border-block:1px solid #784e38}li{list-style:none;display:flex;gap:1em;padding:.6em 0;border-bottom:1px solid #ccbda7}span{flex:0 0 5em}footer{padding-top:1em}a{color:inherit}@media print{body{padding:0;font-size:12pt}}</style>'+
        '<header>HIRRO KUIZON &nbsp; / &nbsp; MEDIA LAB</header><h1>15-second production treatment</h1>'+sheet.innerHTML+
        '<footer>For a storyboard, animation and alternate opening<br><a href="mailto:hirro.kuizon@gmail.com">hirro.kuizon@gmail.com</a></footer></html>';
      const file=URL.createObjectURL(new Blob([content],{type:'text/html;charset=utf-8'}));
      const a=document.createElement('a');a.href=file;a.download='Media-Lab-'+state.goal+'-'+entry().cut+'-'+state.format+'.html';
      root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(file),60000);
      report.textContent='Printable HTML treatment prepared. You can also copy the text.';
    });
    if(state.goal)goal.value=state.goal;
    if(state.format)format.value=state.format;
    if(state.cut)pick(state.cut);
    else treatment();
    offer.hidden=false;
    offer.open=!!state.offer;breakdown.open=!!state.breakdown;
    for(const [panel,k] of [[offer,'offer'],[breakdown,'breakdown']]){
      panel.addEventListener('toggle',()=>{state[k]=panel.open});
    }
  }
  return {mount,inquiry};
})();
if(document.body.classList.contains('ml-page'))MediaLab.mount(document.querySelector('.ml'));
