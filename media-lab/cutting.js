/* The Cutting Room. Every version is a complete, frame-accurate native movie.
   The three bundles share byte-identical packets between edits of the same format. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const movie = byId('movie'), range = byId('seek'), strip = byId('strip');
  const desk = byId('desk'), form = byId('choices'), poster = byId('poster');
  const loading = byId('loading');
  const assets = new Map();
  let cut, serial = 0, filmUrl, pending = null, active = -1, playhead = 0, tick;
  let cue = 0, continued = false;
  const end = () => Number(cut.length) * 24 - 1;
  const time = seconds => '00:' + String(Math.floor(seconds)).padStart(2,'0');
  const icon = (id,symbol) => byId(id).querySelector('use').setAttribute('href','#'+symbol);
  function label(text) {
    loading.hidden = !text;
    loading.textContent = text;
  }
  function display(frame,select) {
    playhead = Math.max(0,Math.min(end(),frame));
    const index = cut.strip.findIndex(s=>s.stop>playhead);
    range.value = playhead;
    range.style.setProperty('--done',100*playhead/end()+'%');
    byId('elapsed').textContent = time(movie.ended && poster.hidden ? +cut.length : playhead/24);
    range.setAttribute('aria-valuetext',(playhead/24).toFixed(2)+' seconds, '+cut.strip[index].name);
    if(index === active && !select) return;
    active = index;
    for(const [n,key] of Array.from(strip.children).entries()) {
      if(n===index) key.setAttribute('aria-current','true');
      else key.removeAttribute('aria-current');
    }
    byId('shot').textContent = '0'+(index+1)+' / '+cut.strip[index].name;
  }
  function position(node,still) {
    node.style.setProperty('--pos',((still%4)*100/3)+'% '+(still>3?100:0)+'%');
  }
  function transport(state) {
    const playing = state==='Playing', waiting=state==='Loading', done=state==='End';
    const action = playing || waiting ? 'Pause' : done ? 'Replay' : 'Play';
    byId('status').textContent = state;
    desk.classList.toggle('playing',playing);
    byId('run').setAttribute('aria-label',action+' cut');
    byId('glass').setAttribute('aria-label',action+' preview');
    icon('run',action.toLowerCase());
    cancelAnimationFrame(tick);
    if(playing) {
      const advance=()=>{
        if(movie.paused || movie.ended) return;
        const f = Math.floor(movie.currentTime*24);
        if(playhead!==f && !movie.seeking) display(f);
        tick=requestAnimationFrame(advance);
      };
      tick=requestAnimationFrame(advance);
    }
  }
  function still(frame) {
    display(frame,true);
    position(poster,cut.strip[active].still);
    poster.hidden=false;
  }
  async function fetchReel(gate) {
    const res=await fetch('media-lab/cuts/'+gate+'.bin');
    if(!res.ok) throw Error('Film unavailable');
    const bytes=await res.arrayBuffer();
    const n=new DataView(bytes).getUint32(0,true);
    const [edges,edits]=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,n)));
    if(edges[0]!==0 || edges[edges.length-1]!==bytes.byteLength-4-n) throw Error('Incomplete film');
    return name => new Blob(edits[name].map(i=>new Uint8Array(bytes,4+n+edges[i],edges[i+1]-edges[i])),{type:'video/mp4'});
  }
  function release() {
    movie.pause();
    movie.removeAttribute('src');
    movie.load();
    if(filmUrl?.startsWith('blob:')) URL.revokeObjectURL(filmUrl);
    filmUrl=null;
  }
  function unavailable() {
    assets.delete(cut.gate);
    pending=null;
    release();
    still(playhead);
    transport('Retry');
    label('Couldn’t load this cut. Tap play to retry.');
  }
  function load() {
    const {gate,key}=cut;
    const revision=++serial;
    if(!assets.has(gate)){
      const task=fetchReel(gate);
      assets.set(gate,task);
      task.catch(()=>{if(assets.get(gate)===task)assets.delete(gate)});
    }
    assets.get(gate).then(async make=>{
      if(serial!==revision) return;
      const file=make(key.slice(1));
      // WebKit on some devices stalls on blob-backed media. Supply its
      // native decoder with the same bytes in an inline MP4 instead.
      const inline = /AppleWebKit/.test(navigator.userAgent) && !/(?:Chrome|Chromium)\//.test(navigator.userAgent);
      if (inline) {
        const src=await new Promise((resolve,reject)=>{
          const r=new FileReader();
          r.onload=()=>resolve(r.result);
          r.onerror=()=>reject(r.error);
          r.readAsDataURL(file);
        });
        if(serial!==revision)return;
        filmUrl=src;
      } else filmUrl=URL.createObjectURL(file);
      movie.src=filmUrl;
      if(pending) start(pending.frame,pending.play);
    }).catch(()=>{if(serial===revision)unavailable()});
  }
  function start(frame,play=true) {
    cue=frame;
    if(!filmUrl) {
      pending={frame,play};
      still(frame);
      if(play){transport('Loading');label('Threading the film…')}
      if(!assets.has(cut.gate)) load();
      return;
    }
    pending=null;
    const revision=serial;
    label('');
    movie.currentTime=frame/24;
    display(frame);
    if(play) {
      transport('Loading');
      movie.play().catch(err=>{
        if(serial!==revision || err.name==='AbortError')return;
        if(err.name==='NotAllowedError') {
          transport('Ready');
          label('Tap play to start.');
        } else unavailable();
      });
    } else {
      movie.pause();
      if(movie.readyState>=2)poster.hidden=true;
      transport('Paused');
    }
  }
  function pause() {
    if(!movie.paused && !movie.ended)cue=Math.floor(movie.currentTime*24);
    pending=null;
    movie.pause();
    if(filmUrl || assets.has(cut.gate))label('');
    transport('Paused');
  }
  function toggle() {
    if(pending?.play || !movie.paused)pause();
    else start(movie.ended?0:cue);
  }
  movie.addEventListener('playing',()=>{
    if(movie.paused || !filmUrl)return;
    poster.hidden=true;label('');transport('Playing');
  });
  movie.addEventListener('seeked',()=>{
    if(filmUrl && movie.currentSrc===filmUrl) {
      poster.hidden=true;
      if(movie.paused)display(Math.floor(movie.currentTime*24+.001));
    }
  });
  movie.addEventListener('pause',()=>{
    if(movie.paused && !movie.ended && movie.currentSrc===filmUrl && poster.hidden && !movie.seeking) {
      cue=Math.floor(movie.currentTime*24);transport('Paused');
    }
  });
  movie.addEventListener('ended',()=>{
    if(!movie.ended)return;
    display(end());transport('End');cue=0;
  });
  movie.addEventListener('error',()=>{if(filmUrl && movie.error)unavailable()});
  function change(next,reason) {
    continued=false;
    const prev=cut?.strip[active]?.name;
    serial++;pending=null;cue=0;
    release();
    cut=next;
    desk.dataset.gate=cut.gate;
    desk.style.setProperty('--ratio',({w:16/9,s:1,v:9/16})[cut.format]);
    for(const field of form.querySelectorAll('input'))field.checked=field.value===cut[field.name];
    byId('message').textContent=cut.line;
    byId('runtime').textContent=time(+cut.length);
    const info=[cut.orientation,cut.length+' seconds',cut.first+' first',cut.goal,cut.line].join(' · ');
    byId('announce').textContent=info;
    movie.setAttribute('aria-label','Last Boat Home · '+info);
    range.max=end();
    strip.replaceChildren();
    for(const part of cut.strip){
      const key=document.createElement('button'), frame=document.createElement('span');
      key.setAttribute('aria-label','Play from '+part.name+', '+(part.start/24).toFixed(2)+'s');
      key.title=part.name;
      frame.className='print';
      position(frame,part.still);
      key.append(frame);
      key.addEventListener('click',()=>start(part.start));
      strip.append(key);
    }
    const peek=reason==='message' ? cut.strip.at(-1) : reason==='format'?cut.strip.find(s=>s.name===prev) : null;
    // A sign-off selection shows the last shot immediately. Play still starts at the opening.
    still(peek?.start||0);
    label('');transport(peek?'Preview':'Ready');
    Delivery.update(cut);
    load();
  }
  byId('run').addEventListener('click',toggle);
  byId('glass').addEventListener('click',toggle);
  byId('audio').addEventListener('click',()=>{
    movie.muted=!movie.muted;
    byId('audio').setAttribute('aria-pressed',String(!movie.muted));
    icon('audio',movie.muted?'mute':'loud');
  });
  range.addEventListener('input',()=>{
    if(!movie.paused || pending?.play)continued=true;
    start(+range.value,false);
  });
  range.addEventListener('change',()=>{
    if(continued)start(+range.value);
    continued=false;
  });
  const zoom=byId('expandView');
  function expand(on) {
    document.body.classList.toggle('enlarged',on);
    for(const el of document.querySelectorAll('header,#strip,.readout,#choices,#actions'))el.inert=on;
    zoom.setAttribute('aria-expanded',String(on));
    zoom.setAttribute('aria-label',on?'Shrink preview':'Expand preview');
    icon('expandView',on?'shrink':'expand');
    zoom.focus({preventScroll:true});
  }
  zoom.addEventListener('click',()=>expand(!document.body.classList.contains('enlarged')));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && document.body.classList.contains('enlarged'))expand(false);
  });
  form.addEventListener('change',e=>{
    const fields=new FormData(form);
    change(Campaign.edit(['format','length','hook','message'].map(k=>fields.get(k)).join('')),e.target.name);
  });
  const compact=matchMedia('(max-width:460px), (min-width:670px) and (orientation:landscape) and (max-height:540px)');
  function placeReset(){document.querySelector(compact.matches?'.readout':'.panel-top').append(byId('reset'))}
  placeReset();compact.addEventListener('change',placeReset);
  byId('reset').addEventListener('click',()=>{
    change(Campaign.edit('w15mr'));
    if(!movie.muted)byId('audio').click();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden && (pending?.play || !movie.paused))pause()});
  Delivery.init(()=>{if(!movie.paused || pending?.play)pause()},item=>change(item));
  byId('fallback').hidden=true;
  byId('actions').hidden=desk.hidden=false;
  const params=new URLSearchParams(location.search);
  change(Campaign.edit(params.get('edit'))||Campaign.edit('w15mr'));
})();
