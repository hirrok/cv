'use strict';
(()=>{
  const $=id=>document.getElementById(id), FC=FieldCamera;
  const assets='media-lab/callback/';
  const plates=['van','radio','sky','roof','lane'].map(name=>{
    const pic=new Image();
    pic.src=assets+name+'.webp';return pic;
  });
  const movie=$('movie'),ctx=movie.getContext('2d',{alpha:false});
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  let mode='cover',controls,frame=-1,begin=0,elapsed=0,playing=false,raf=0;
  let shot,submitted,loading=false,enabled=true,ac,master,active,activeTrack;
  const track={};
  // One unlock in the initiating tap. The clock also runs without an audio device.
  function unlock(){
    if(!enabled)return;
    try{
      if(!ac){
        const AudioSystem=window.AudioContext||window.webkitAudioContext;
        ac=new AudioSystem();
        master=ac.createGain();master.connect(ac.destination);
        for(const name of ['dispatch','back','clear']){
          track[name]=fetch(assets+name+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).catch(()=>null);
        }
      }
      if(ac.state!=='running')ac.resume().catch(()=>{});
    }catch{ac=null}
  }
  function stopAudio(){
    activeTrack=null;
    if(active){active.stop();active=null}
  }
  async function cue(name,offset=0){
    stopAudio();
    if(!ac || !enabled)return;
    const token={name,start:performance.now()-offset};
    activeTrack=token;
    const decoded=await track[name];
    if(activeTrack!==token || !decoded || !enabled || document.hidden)return;
    const skip=(performance.now()-token.start)/1000;
    if(skip>=decoded.duration)return;
    active=ac.createBufferSource();active.buffer=decoded;
    active.connect(master);active.start(0,skip);
  }
  function shutter(){
    if(!enabled||!ac)return;
    const buf=ac.createBuffer(1,Math.round(ac.sampleRate*.138),ac.sampleRate);
    const samples=buf.getChannelData(0);
    for(let i=0;i<samples.length;i++){
      const t=i/ac.sampleRate;
      samples[i]=(Math.random()-.5)*(.7*Math.exp(-t*94)+(t>.055?.44*Math.exp(-(t-.055)*63):0));
    }
    const snap=ac.createBufferSource();snap.buffer=buf;snap.connect(master);snap.start();
  }
  $('sound').onclick=()=>{
    enabled=!enabled;
    $('sound').setAttribute('aria-pressed',String(enabled));
    $('sound').querySelector('span').textContent=enabled?'Sound on':'Sound off';
    if(!enabled){stopAudio();if(master)master.gain.value=0;return}
    unlock();
    if(master)master.gain.value=1;
    if(mode==='film' && playing)cue('dispatch',performance.now()-begin);
    if(mode==='verdict')cue(FC.grade(submitted)==='clear'?'clear':'back');
  };

  function show(next,focus){
    mode=next;
    document.body.dataset.state=next;
    $('cover').hidden=next!=='cover';
    $('film').hidden=next!=='film';
    $('exercise').hidden=next==='cover'||next==='film';
    for(const id of ['live','review','verdict'])$(id).hidden=next!==id;
    $('before').hidden=true;
    $('camera').hidden=next!=='live';
    $('photo').hidden=next==='live';
    if(focus)$(focus).focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function glow(x,y,r,light,power){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+light+','+power+')');g.addColorStop(1,'rgba('+light+',0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  // Pin the lights to the native image. Their phase follows the film clock on every seek.
  function effects(asset,t){
    ctx.save();ctx.globalCompositeOperation='screen';
    if(asset===0){
      const braking=Math.min(1,Math.max(0,(t-.55)*5))*Math.max(0,Math.min(1,(2.4-t)*5));
      for(const [x,y] of [[784,616],[1212,605]]){
        glow(x,y,125,'255,24,4',.74*braking);glow(x,y,40,'255,110,43',.75*braking);
      }
      for(const [x,y,phase] of [[83,512,1],[174,559,2],[213,559,2],[253,449,.5],[308,447,.5],[459,404,0],[542,408,0]]){
        glow(x,y,48,'255,42,9',.65*Math.max(0,Math.sin(t*4-phase)));
      }
      glow(396,233,170,'255,160,40',.32);
    }else if(asset===4){
      const stop=Math.min(1,Math.max(0,(t-.55)*5))*Math.max(0,Math.min(1,(2.4-t)*5));
      for(const x of [201,302]){
        glow(x,365,38,'255,43,6',.85*stop);glow(x,365,10,'255,96,4',.9*stop);
      }
      for(const [x,y,phase] of [[9,354,1.5],[57,354,1.5],[86,321,.8],[116,308,0],[135,308,0]]){
        glow(x,y,19,'255,42,9',.72*Math.max(0,Math.sin(t*4-phase)));
      }
      glow(120,225,74,'255,177,62',.4);
    }else if(asset===1){
      const light=.7+.2*Math.sin(31*t)+.08*Math.sin(53*t);
      glow(904,334,84,'255,71,10',light);glow(904,334,24,'255,202,42',light);
      for(const [x,y] of [[435,160],[600,152],[973,149],[1140,158],[1285,186]]){
        glow(x,y,62,'251,41,5',.25+.23*Math.cos(x+2*t));
      }
    }else{
      glow(296,372,175,'255,177,62',.4);
      ctx.globalCompositeOperation='source-over';
      for(let i=0;i<5;i++){
        const x=460+(t-8)*87-i*39,y=244+Math.sin(i*1.43)*23-9*(t-8)+8*i;
        const wing=7*Math.sin(t*8+i);
        ctx.beginPath();ctx.moveTo(x-11,y+wing);ctx.quadraticCurveTo(x-4,y-2,x,y+2);
        ctx.quadraticCurveTo(x+5,y-1,x+12,y+wing);ctx.lineWidth=2.3;ctx.strokeStyle='#17283be6';ctx.stroke();
      }
    }
    ctx.restore();
  }
  function drawFilm(n,force=false){
    if(frame===n&&!force)return;
    frame=n;
    const still=quiet.matches;
    const key=still?(n<52?0:n<197?72:235):n;
    const [asset,x,y,z]=exposures[key];
    const w=movie.width,h=movie.height;
    const portrait=asset===0 && w/h<1.04;
    const [pw,ph,plate]=portrait?[405,720,4]:[1600,900,asset];
    const s=Math.max(w/pw,h/ph)*z;
    const anchorX=portrait?202.5+(x-800)*.25:asset===2?x-Math.max(0,1-w/h)*235:x;
    const anchorY=portrait?360+(y-450)*.4:y;
    const left=Math.min(0,Math.max(w-s*pw,w/2-anchorX*s));
    const top=Math.min(0,Math.max(h-s*ph,h/2-anchorY*s));
    ctx.setTransform(s,0,0,s,left,top);
    ctx.drawImage(plates[plate],0,0,pw,ph);
    if(!still)effects(plate,n/24);
    if(!still && n>=168&&n<206){
      ctx.save();ctx.setTransform(1,0,0,1,0,0);
      ctx.fillStyle='rgba(17,44,61,.25)';
      for(let v=n%4;v<h;v+=6)ctx.fillRect(0,v,w,2);
      ctx.restore();
    }
    const counter=n<168?30:n<206?Math.round((206-n)/38*30):0;
    const time=counter+17*60+45;
    $('time').textContent=Math.floor(time/60)+':'+String(time%60).padStart(2,'0')+'  /  '+(n<168?'Westbound':n<206?'Rewind':'Rooftop');
    const text=n<49?'':n<91?'<b>Supervisor</b>You were just there.':n<168?'<b>Supervisor</b>Which unit did you actually service?':n<206?'':n<245?'<b>30 minutes earlier</b>Last job of the day.':'One photo before you leave.';
    if($('subtitle').innerHTML!==text)$('subtitle').innerHTML=text;
    $('transport').querySelector('i').style.transform='scaleX('+((n+1)/288)+')';
  }
  function resize(){
    if(mode!=='film')return;
    const r=movie.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2,1720/Math.max(r.width,r.height));
    movie.width=Math.max(1,Math.round(r.width*d));movie.height=Math.max(1,Math.round(r.height*d));
    drawFilm(Math.max(0,frame),true);
  }
  window.addEventListener('resize',resize);
  function tick(now){
    if(!playing)return;
    elapsed=Math.max(0,now-begin);
    if(elapsed>=12000){aim(true);return}
    drawFilm(Math.floor(elapsed*.024));
    raf=requestAnimationFrame(tick);
  }
  function pause(){
    if(!playing)return;
    elapsed=Math.min(12000,performance.now()-begin);
    playing=false;cancelAnimationFrame(raf);stopAudio();$('pause').textContent='Resume';
  }
  function resume(){
    playing=true;begin=performance.now()-elapsed;
    $('pause').textContent='Pause';
    cue('dispatch',elapsed);raf=requestAnimationFrame(tick);
  }
  $('pause').onclick=()=>{unlock();if(playing)pause();else resume()};
  $('skip').onclick=()=>aim(true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();stopAudio()}});
  window.addEventListener('pagehide',()=>{pause();stopAudio()});
  async function start(){
    if(loading)return;
    loading=true;unlock();stopAudio();
    $('start').disabled=true;
    const busy=setTimeout(()=>{$('loading').textContent='Connecting to dispatch…';$('loading').hidden=false},300);
    try{
      await Promise.all(plates.map(p=>p.decode()));
      if(!controls)controls=FC.bind($('camera'),plates[3],capture);
      submitted=null;
      show('film','pause');
      elapsed=0;frame=0;resize();resume();
      if(document.hidden)pause();
      if(selected>0)breakdown(selected);
    }catch{
      show('cover','title');
      $('loading').textContent='The scene didn’t load. Check your connection and reload the page.';
      $('loading').hidden=false;
    }finally{
      clearTimeout(busy);loading=false;$('start').disabled=false;
      if(mode!=='cover')$('loading').hidden=true;
    }
  }
  $('start').onclick=$('replay').onclick=start;
  function order(step,title,task){
    $('step').textContent=step;$('mission').textContent=title;
    $('task').innerHTML=task;
  }
  function aim(reset){
    delete $('exercise').dataset.outcome;
    pause();stopAudio();
    if(reset)controls.reset();
    order('17:45   /   Job 084 • Rooftop','Prove you serviced B-12.','Get the <b>B-12 plate</b> and its <b>orange seal</b> in one clear shot. Keep other IDs out.');
    show('live','mission');
  }
  function capture(){
    if(mode!=='live')return;
    unlock();shutter();
    shot=controls.snap();
    const photo=$('photo');
    photo.getContext('2d').drawImage($('camera'),0,0);
    photo.setAttribute('aria-label','Your photo. '+FC.describe(shot)+'.');
    compare(false);
    show('review','mission');
    if(!quiet.matches && photo.animate)photo.animate([{opacity:.35},{opacity:1}],150);
  }
  $('shutter').onclick=capture;
  function compare(before){
    $('compare').setAttribute('aria-pressed',String(before));
    $('compare').querySelector('span').textContent=before?'Return to your photo':'Compare with before photo';
    $('before').hidden=!before;$('photo').hidden=before;
    $('decide').hidden=before;
    if(before){
      FC.draw($('before'),plates[3],FC.view(715,300,1.85),false,true);
      order('Job 084   /   Before service','Your reference photo','This is <b>B-12</b> before you worked on it. The new seal should appear below this same ID.');
    }else{
      order('Job 084   /   After service','Ready to leave?','Dispatch needs one readable <b>B-12 plate</b> and its complete <b>orange seal</b>.');
    }
  }
  $('compare').onclick=()=>compare($('before').hidden);
  $('retake').onclick=()=>aim(false);
  $('submit').onclick=()=>{
    if(mode!=='review'||!$('before').hidden)return;
    unlock();
    submitted=shot;
    const code=FC.grade(shot),ok=code==='clear';
    const [title,detail]=FC.results[code];
    cue(ok?'clear':'back');
    order('18:15   /   '+(ok?'Job cleared':'Return trip'),title,detail);
    $('again').textContent=ok?'Try another shot':'Try again';
    $('exercise').dataset.outcome=code;
    show('verdict','mission');
    breakdown(2);
  };
  $('again').onclick=()=>aim(true);
  $('top').onclick=()=>{pause();stopAudio();show('cover','title')};
  $('hint').textContent=matchMedia('(pointer:fine)').matches?'Click to zoom · Drag or use arrow keys to frame':'Tap to zoom · Drag to frame · Pinch to zoom';
  const notes=[
    ['Start with the cost.',$('explain').querySelector('p').textContent],
    ['Make the learner take the photo.','Both units look alike. Only the ID distinguishes them. The camera lets you make a plausible mistake, check it and change your mind before you leave.'],
    ['Check the evidence.','The simulator checks the boundaries of the ID and seal against the captured frame. A second ID or an unreadably small plate triggers a callback.']
  ];
  const tabs=Array.from(document.querySelectorAll('[data-layer]'));
  let selected=0;
  async function breakdown(n){
    selected=n;
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
    let [title,description]=notes[n];
    $('break-img').hidden=n!==0;$('break-frame').hidden=n===0;
    if(n===2&&submitted){
      const [headline,why]=FC.results[FC.grade(submitted)];
      title=headline;description=why+' The camera scores the visible edges and size of each mark in your photo.';
    }
    $('explain').querySelector('h3').textContent=title;
    $('explain').querySelector('p').textContent=description;
    if(n===0)return;
    const crop=n===1?FC.view():submitted||FC.view(770,292,2.25);
    await plates[3].decode().catch(()=>{});
    if(selected!==n||!plates[3].naturalWidth)return;
    FC.draw($('break-frame'),plates[3],crop,n===2);
    $('break-frame').setAttribute('aria-label',(submitted&&n===2?'Your shot. ':'Example. ')+FC.describe(crop));
  }
  tabs.forEach((b,i)=>b.onclick=()=>breakdown(i));
})();
