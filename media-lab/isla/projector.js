(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const {cuts,places,shot}=IslaCuts;
  const {ads}=IslaData;
  const frames=Object.keys(places);
  const plates=[...$('art').querySelectorAll('img')];
  const switches=[...document.querySelectorAll('[data-ad]')];
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  const ctx=$('glints').getContext('2d');
  let index=0, time=0, start=0, timer=0, active=false, queue=false, previous='', sound=false;
  let ac, wash, volume, tone;
  // Filtered noise gives each location its own surf and breeze, with no external audio.
  function enableAudio(){
    if(!ac){
      const Audio=window.AudioContext||window.webkitAudioContext;
      ac=new Audio();
      wash=ac.createBuffer(1,Math.floor(ac.sampleRate*3.8),ac.sampleRate);
      const samples=wash.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
      const sea=ac.createBufferSource();
      sea.buffer=wash;sea.loop=true;
      volume=ac.createGain();volume.gain.value=0;
      tone=ac.createBiquadFilter();tone.type='lowpass';tone.frequency.value=1050;
      sea.connect(tone);tone.connect(volume);volume.connect(ac.destination);
      sea.start();
    }
    return ac.resume();
  }
  function foley(plate){
    if(!ac||!sound||!active)return;
    if(plate!=='key'&&plate!=='sundown')return;
    const clicks=plate==='key'?[0,.038,.112]:[0,.091,.28];
    clicks.forEach((offset,i)=>{
      const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),env=ac.createGain();
      source.buffer=wash;
      filter.type='bandpass';filter.frequency.value=(plate==='key'?1800:3400)+i*241;
      filter.Q.value=plate==='key'?5:18;
      const t=ac.currentTime+offset;
      env.gain.setValueAtTime(.72/(1+i),t);
      env.gain.exponentialRampToValueAtTime(.001,t+(plate==='key' ? .076:.2));
      source.connect(filter);filter.connect(env);env.connect(volume);
      source.start(t,i);source.stop(t+.22);
    });
  }
  function ambience(id){
    if(!volume)return;
    const loud=sound&&active;
    const level=id==='bay' ? .16:id==='key' ? .067:.105;
    const phase=.5+.5*Math.sin(time*1.9-1);
    volume.gain.setTargetAtTime(loud?level*(.55+.45*phase):0,ac.currentTime,loud ? .085:.01);
    tone.frequency.setTargetAtTime((id==='room'?540:900)+phase*550,ac.currentTime,.14);
  }
  function mute(){
    sound=false;
    $('sound').setAttribute('aria-pressed','false');$('sound').textContent='Sound off';
    ambience('');
  }
  $('sound').onclick=()=>{
    if(sound){mute();return}
    try{
      sound=true;
      $('sound').setAttribute('aria-pressed','true');$('sound').textContent='Sound on';
      enableAudio().then(()=>ambience($('film').dataset.plate)).catch(mute);
    }catch{mute();$('sound').textContent='No audio';$('sound').disabled=true}
  };
  const clamp=v=>Math.max(0,Math.min(1,v));
  function glints(plate,t){
    if(!ctx)return;
    ctx.clearRect(0,0,820,460);
    if(calm.matches || (plate!=='bay'&&plate!=='sundown'))return;
    const bay=plate==='bay';
    for(let i=1;i<=85;i++){
      const z=((i*57)%101)/101;
      const x=bay?30+(i*331)%488:268+Math.sin(i*121)*(14+z*60);
      const y=(bay?308:287)+z*(bay?150:113);
      const flicker=Math.pow(Math.max(0,Math.sin(5.6*t+i*19+z*6)),5);
      ctx.fillStyle='rgba(255,240,184,'+flicker*(bay ? .52:.36)+')';
      ctx.fillRect(x+Math.sin(i+t*2)*6,y+Math.sin(3*t+z*15)*1.5,1+z*7*flicker,1+z);
    }
  }
  function draw(){
    const position=shot(time), [id,copy]=cuts[index][position];
    const marker=index+'-'+position;
    const seconds=time-3*position;
    if(marker!==previous){
      $('film').dataset.plate=id;
      $('film').dataset.end=String(position===2);
      plates.forEach((p,n)=>p.hidden=frames[n]!==id);
      $('line').textContent=position===2?'Isla House':copy;
      $('invitation').textContent=position===2?copy:'';
      previous=marker;
      foley(id);
    }
    const end=position===2;
    const fraction=calm.matches?1:clamp((seconds-.1)/.62);
    const out=calm.matches||end?1:clamp((3-seconds)/.26);
    const amount=1-Math.pow(1-fraction,3);
    $('type').hidden=time===0&&!active;
    $('type').style.opacity=String(Math.min(fraction*1.7,1)*out);
    $('type').style.transform='translateY('+((1-amount)*13)+'px)';
    $('type').style.clipPath='inset(0 0 '+(100*(1-amount))+'% 0)';
    $('seek').value=String(time);
    $('elapsed').textContent=Math.floor(time)+' / 9 s';
    $('slate').hidden=active||time!==0;
    glints(id,seconds);
    ambience(id);
  }
  function status(){
    $('play').textContent=active?'Pause':time>=9?'Replay':'Play';
    $('play').setAttribute('aria-label',$('play').textContent+' ad');
    $('poster').hidden=active||time>0;
    $('poster').setAttribute('aria-label','Play '+ads[index].name);
    $('all').textContent=queue?'Stop reel':'Play all · 27 s';
    $('now').textContent=ads[index].name+(active?' playing':time>=9?' ended':' paused');
  }
  function pause(){
    cancelAnimationFrame(timer);active=false;queue=false;
    status();ambience('');
  }
  function tick(now){
    if(!active)return;
    time=Math.max(0,Math.min(9,(now-start)/1000));
    draw();
    if(time>=9){
      if(queue&&index<2){select(index+1,true);return}
      pause();return;
    }
    timer=requestAnimationFrame(tick);
  }
  function play(){
    if(time>=9){time=0;previous=''}
    active=true;start=performance.now()-time*1000;
    cancelAnimationFrame(timer);
    status();draw();timer=requestAnimationFrame(tick);
  }
  function select(n,all=false,run=true){
    pause();index=n;time=0;previous='';queue=all;
    switches.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
    $('slate').textContent=ads[n].name.replace(' · ',' / ');
    const entries=IslaCuts.storyboard(n,'desk').map(s=>{
      const li=document.createElement('li');
      li.textContent=s.seconds+' · '+s.body+' “'+s.line+'” '+s.sound;
      return li;
    });
    $('transcript').replaceChildren(...entries);
    if(run)play();else{draw();status()}
  }
  switches.forEach((b,i)=>b.onclick=()=>select(i));
  $('all').onclick=()=>queue?pause():select(0,true);
  $('poster').onclick=() => {$('play').focus({preventScroll:true});play()};
  $('play').onclick=()=>active?pause():play();
  $('film').onclick=e=>{if(!e.target.closest('button'))active?pause():play()};
  $('seek').oninput=e=>{
    const t=Number(e.target.value);pause();time=t;draw();status();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('pagehide',pause);
  $('budget').addEventListener('click',e=>{if(e.target.closest('button')&&active)pause()});
  if('IntersectionObserver' in window){
    new IntersectionObserver(list=>{if(!list[0].isIntersecting && active)pause()}).observe($('screening'));
  }
  select(0,false,false);
})();
