/* Component Studio • no tracking, network service or local storage required. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),main=document.querySelector('main'),art=$('art'),still=$('still'),live=$('live'),ad=$('ad');
const assets=window.HABI_ASSETS||{},src=key=>assets[key]||'media-lab/habi/'+key;
const viewURL=key=>src('angles/'+key+'.webp');
const states={
 parts:0,shots:0,lights:0,formats:matchMedia('(orientation:portrait)').matches?1:0
};
const notes=[
 'Each silver stick carries 32 GB and the same K64 pair ID. Together they make one 64 GB kit.',
 'This board uses A2 and B2 for the pair. Check your board manual and CPU support before choosing a kit.',
 'Return the original working pair within 24 months for 40% of its purchase price in upgrade credit.'
];
const descriptions=[
 'Two 32 GB desktop DDR5 sticks with the same K64 pair ID.',
 'Two silver sticks in the second and fourth sockets on a four-slot motherboard.',
 'The outgoing graphite K17 pair in the return tray.'
];
function caption(i){
 return i===0?'32 GB installed':i<3?'Release the latches':i<8?'Lift the graphite pair':i<13?'Move left to the tray':i<17?'Set the old pair aside':i<22?'Lift the silver pair':i<29?'Align with the same slots':i<34?'Seat both 32 GB sticks':i<36?'Close the latches':'64 GB installed';
}
const buttons=id=>[...$(id).querySelectorAll('button')];
const selected=id=>buttons(id)[states[id]].textContent;
let mode='product',rotation=0,zoom=1,gap=1,frame=0,motion=0,wanted='r0',displayed='r0',drag=null;
let draw=null,trying=false,broken=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
const wrap=n=>n>180?((n+180)%360)-180:n< -180?180-((180-n)%360):n;
const cache=new Map();
function fetchStill(key){
 if(cache.has(key))return cache.get(key);
 const img=new Image();img.decoding='async';
 const promise=new Promise((resolve,reject)=>{
  img.onload=()=>resolve(img);img.onerror=()=>reject(Error('View unavailable'));img.src=viewURL(key);
 });
 cache.set(key,promise);
 // Keep only recent decoded frames in memory.
 if(cache.size>9)cache.delete(cache.keys().next().value);
 return promise;
}
function useStill(key){
 wanted=key;
 const show=img=>{
  if(key!==wanted)return;
  if(img)still.src=img.src;
  displayed=key;still.hidden=false;live.hidden=true;
 };
 if(key===displayed){show();return}
 fetchStill(key).then(show).catch(()=>{cache.delete(key);if(key===wanted){still.hidden=false;live.hidden=true}});
}
function prepare(){
 if(trying||broken||draw)return;
 trying=true;const tex=new Image();
 tex.onload=()=>{
  try{draw=HabiOptics(live,tex)}catch(_){draw=null}
  broken=!draw;
  if(draw)update();
 };
 tex.onerror=()=>{broken=true};
 tex.src=src('finish.webp');
}
live.addEventListener('webglcontextlost',()=>{draw=null;broken=true;update()});
function paint(){
 frame=0;
 main.dataset.light=mode==='camera'?states.lights:0;
 main.dataset.macro=String(mode==='camera'&&states.shots===2);main.dataset.trade=String(mode==='inside'&&states.parts===2);
 const layers=mode==='layers';
 if(mode==='film')return;
 if(mode==='camera'){
  still.alt=selected('shots')+' shot of HABI PAIR 64 under '+selected('lights').toLowerCase()+' lighting.';
  useStill('c'+states.shots+states.lights);return;
 }
 if(mode==='inside'){
  $('estimate').hidden=states.parts!==2;$('detail').textContent=notes[states.parts];still.alt=descriptions[states.parts];
  useStill('a'+states.parts);return;
 }
 if(layers){
  const i=Math.round(36*gap),label=caption(i);
  $('spread').value=i;$('spread').setAttribute('aria-valuetext',label);
  $('layerText').textContent=label;$('replay').textContent=motion?'Pause':'Replay';
  $('replay').setAttribute('aria-label',motion?'Pause upgrade':'Replay upgrade');
  still.alt=label;useStill('x'+i);return;
 }
 still.alt='HABI PAIR 64 rotated '+Math.round(rotation)+' degrees.';
 $('turn').value=Math.round(rotation);
 $('turn').parentNode.style.setProperty('--angle',(50+rotation/3.75)+'%');
 $('turnText').textContent=rotation===0?'Drag to rotate':(rotation>0?'+':'')+Math.round(rotation)+'°  ·  Drag to rotate';
 if(draw&&rotation!==0){
  live.hidden=false;
  if(draw(rotation)){
   still.hidden=true;wanted=null;return;
  }
  draw=null;broken=true;
 }
 useStill('r'+((Math.round(rotation/10)+36)%36));
}
function update(){if(!frame)frame=requestAnimationFrame(paint)}
function turn(v){prepare();rotation=wrap(v);update()}
function split(v){
 cancelAnimationFrame(motion);motion=0;gap=clamp(v,0,1);update();
}
function animate(to){
 cancelAnimationFrame(motion);
 if(gap===to){split(to);return}
 let next=Math.round(gap*36),last=Math.round(to*36),after=0;
 const ready=new Map();
 function preload(i){
  if(ready.has(i))return;
  const key='x'+i;
  ready.set(i,null);
  fetchStill(key).then(img=>ready.set(i,img),()=>{
   cache.delete(key);ready.set(i,false);
  });
 }
 function tick(now){
  if(now<after){motion=requestAnimationFrame(tick);return}
  const img=ready.get(next);
  if(img===null){motion=requestAnimationFrame(tick);return}
  if(!img){motion=0;update();return}
  // Commit the label and the matching picture in one paint. Never skip a pose.
  wanted=displayed='x'+next;
  if(still.getAttribute('src')!==img.src)still.src=img.src;
  gap=next/36;after=now+108;ready.delete(next++);
  if(next<=last){if(next+4<=last)preload(next+4);motion=requestAnimationFrame(tick)}
  else motion=0;
  cancelAnimationFrame(frame);paint();
 }
 for(let j=next;j<=Math.min(last,next+4);j++)preload(j);
 motion=requestAnimationFrame(tick);
}
function scale(next){
 zoom=clamp(Math.round(next*100)/100,.75,1.75);art.style.setProperty('--zoom',zoom);
 $('less').disabled=zoom<=.75;$('more').disabled=zoom>=1.75;
}
$('turn').oninput=e=>turn(+e.target.value);
$('spread').oninput=e=>split(+e.target.value/36);
$('replay').onclick=()=>{if(motion){split(gap);return}gap=0;animate(1)};

$('closed').onclick=()=>split(0);$('opened').onclick=()=>split(1);
$('more').onclick=()=>scale(zoom+.25);$('less').onclick=()=>scale(zoom-.25);
$('home').onclick=()=>{scale(1);rotation=0;if(mode==='layers')split(0);else if(mode==='inside')choose('parts',0);update()};
art.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||!['product','layers'].includes(mode))return;
 cancelAnimationFrame(motion);motion=0;if(mode==='product')prepare();else update();
 drag={id:e.pointerId,x:e.clientX,initial:mode==='product'?rotation:gap};
 art.setPointerCapture(e.pointerId);art.classList.add('drag');
};
art.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const delta=(e.clientX-drag.x)/Math.min(780,art.clientWidth*.8);
 if(mode==='product')turn(drag.initial+delta*270);
 else if(mode==='layers')split(drag.initial+delta*1.45);
};
art.onlostpointercapture=art.onpointercancel=art.onpointerup=()=>{drag=null;art.classList.remove('drag')};
art.onkeydown=e=>{
 const dir=['ArrowLeft','ArrowDown'].includes(e.key)?-1:['ArrowRight','ArrowUp'].includes(e.key)?1:0;
 if(!dir)return;e.preventDefault();
 if(mode==='product')turn(rotation+dir*10);
 if(mode==='layers')split(gap+dir/36);
};
window.addEventListener('resize',update);
function play(start){
 const videoKey=(states.formats?'tall':'wide')+'.mp4';
 $('videoStatus').textContent='';ad.classList.toggle('tall',!!states.formats);
 if(ad.dataset.cut!==videoKey){
  const position=ad.ended?0:ad.currentTime;
  ad.pause();ad.dataset.cut=videoKey;
  ad.onloadedmetadata=()=>{
   if(position>0&&Number.isFinite(ad.duration))ad.currentTime=Math.min(position,ad.duration);
   ad.onloadedmetadata=null;
  };
  ad.src=src(videoKey);
  ad.preload='metadata';ad.load();
 }
 if(start){
  if(ad.ended)ad.currentTime=0;
  const promise=ad.play();
  if(promise)promise.catch(e=>{if(e.name!=='AbortError'&&!ad.error&&mode==='film')$('videoStatus').textContent='Tap play to start the film.'});
 }
}
ad.onerror=()=>{
 const a=document.createElement('a');a.href=ad.src;a.textContent='Open the selected MP4';a.style.textDecoration='underline';
 $('videoStatus').replaceChildren('Playback unavailable. ',a);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)ad.pause()});
function change(next,start=false){
 cancelAnimationFrame(motion);motion=0;drag=null;ad.pause();
 mode=next;main.dataset.page=mode;scale(1);
 for(const btn of buttons('views')){
  const on=btn.dataset.mode===mode;
  btn.setAttribute('aria-pressed',String(on));$(btn.dataset.mode).hidden=!on;
 }
 $('viewport').inert=mode==='film';
 art.tabIndex=['layers','product'].includes(mode)?0:-1;
 art.setAttribute('aria-label',mode==='layers'?'Drag horizontally or use arrow keys to scrub through the RAM upgrade.':mode==='product'?'Drag horizontally or use arrow keys to rotate HABI PAIR 64.':'HABI PAIR 64 detail');
 $('saveStatus').textContent='';
 if(mode==='layers'){
  gap=0;
  if(!reduced.matches)animate(1);
 }
 if(mode==='film')play(start);
 update();
}
let spotlightBack=null;
function updateSpotlightBack(){
 if(spotlightBack)spotlightBack.href='product-spotlight.html?shot='+states.shots+'&light='+states.lights+'#studio';
}
function choose(id,i){
 states[id]=i;
 if(id==='shots'||id==='lights')updateSpotlightBack();

 buttons(id).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 $('saveStatus').textContent='';
 if(mode==='film')play(true);
 update();
}
for(const id in states){
 buttons(id).forEach((btn,i)=>btn.onclick=()=>choose(id,i));choose(id,states[id]);
}
buttons('views').forEach(b=>b.onclick=()=>change(b.dataset.mode,b.dataset.mode==='film'));
$('watch').onclick=()=>{change('film',true);$('return').focus({preventScroll:true})};
$('return').onclick=()=>{change('product');$('watch').focus({preventScroll:true})};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&mode==='film'&&!$('request').open&&!document.fullscreenElement)$('return').click();
});
function showShot(blob,name){
 const url=URL.createObjectURL(blob),link=$('download'),shot=$('shotImage');
 shot.src=url;shot.alt='HABI PAIR 64 · '+name;
 link.href=url;link.download='HABI-PAIR-64-'+name.replace(' · ','-')+'.png';
 $('shotCard').showModal();
}
$('closeShot').onclick=()=>$('shotCard').close();
$('shotCard').onclose=()=>{
 const url=$('download').href;
 $('shotImage').removeAttribute('src');$('download').removeAttribute('href');
 setTimeout(()=>URL.revokeObjectURL(url),60000);
};
$('save').onclick=async()=>{
 const i=states.shots,j=states.lights,name=selected('shots')+' · '+selected('lights'),status=$('saveStatus');
 $('save').disabled=true;status.textContent='Preparing shot…';
 try{
  const img=await fetchStill('c'+i+j);await document.fonts.ready;
  const out=document.createElement('canvas');out.width=1600;out.height=1060;
  const ctx=out.getContext('2d'),bg=ctx.createRadialGradient(800,400,5,800,400,1000);
  bg.addColorStop(0,['#ffffff','#313d52','#fffdf5'][j]);bg.addColorStop(1,['#e5e9ed','#11151c','#eed4b9'][j]);
  ctx.fillStyle=bg;ctx.fillRect(0,0,1600,1060);
  if(i!==2){
   ctx.save();ctx.translate(800,738);ctx.scale(1,.09);
   const shadow=ctx.createRadialGradient(0,0,0,0,0,570);shadow.addColorStop(0,'#23314036');shadow.addColorStop(1,'#23314000');
   ctx.fillStyle=shadow;ctx.fillRect(-600,-600,1200,1200);ctx.restore();
  }
  if(j===2&&'filter'in ctx)ctx.filter='sepia(.48) saturate(1.55)';
  if(j===2&&!('filter' in ctx)){
   // Older iOS canvases lack CSS filters. Apply the same sepia and saturation matrices to the subject.
   const layer=document.createElement('canvas');layer.width=1600;layer.height=928;
   const l=layer.getContext('2d');l.drawImage(img,0,0,1600,928);
   const pixels=l.getImageData(0,0,1600,928),d=pixels.data;
   for(let k=0;k<d.length;k+=4){
    if(!d[k+3])continue;
    const r=d[k],g=d[k+1],b=d[k+2];
    const x=.70864*r+.36912*g+.09072*b,y=.16752*r+.84928*g+.08064*b,z=.13056*r+.25632*g+.58288*b;
    const luma=.55*(.213*x+.715*y+.072*z);
    d[k]=1.55*x-luma;d[k+1]=1.55*y-luma;d[k+2]=1.55*z-luma;
   }
   l.putImageData(pixels,0,0);ctx.drawImage(layer,0,0);
  }else{
   ctx.drawImage(img,0,0,1600,928);if('filter' in ctx)ctx.filter='none';
  }
  ctx.fillStyle='#15191f';ctx.fillRect(0,928,1600,132);
  ctx.fillStyle='#fa6128';ctx.fillRect(58,977,9,38);ctx.fillStyle='#fff';ctx.font='700 46px Space, sans-serif';ctx.fillText('HABI PAIR 64',92,1010);
  ctx.font='25px Mono, monospace';ctx.fillStyle='#ccd0d6';ctx.fillText('2 × 32 GB   /   DDR5   /   DESKTOP',471,1005);ctx.textAlign='right';ctx.fillText(name,1536,1005);
  const png=await new Promise(r=>out.toBlob(r,'image/png'));if(!png)throw Error();
  status.textContent='';if(mode==='camera'&&!$('request').open)showShot(png,name);
 }catch(_){status.textContent='Shot unavailable. Try another view or use a screenshot.'}
 finally{$('save').disabled=false}
};
const dialog=$('request'),notice=$('notice');
function draft(){
 const values=[$('scope').value.trim(),$('when').value.trim()?'Timing — '+$('when').value.trim():'',$('budget').value.trim()?'Budget — '+$('budget').value.trim():''];
 const text=values.filter(Boolean).join('\n\n');
 $('mail').href='mailto:hirro.kuizon@gmail.com?subject='+encodeURIComponent('Product film inquiry')+'&body='+encodeURIComponent(text);
 $('manual').value=text;return text;
}
let touched=false;
$('ask').onclick=()=>{
 ad.pause();
 if(!touched)$('scope').value='Hi Hirro,\n\nI’d like a 60-second product film in '+selected('formats')+', using the '+selected('shots').toLowerCase()+' angle and '+selected('lights').toLowerCase()+' lighting from Component Studio.\n\nProduct and key benefit: ';
 $('manual').hidden=true;notice.textContent='Review your draft before sending. Nothing is sent here.';
 draft();dialog.showModal();
};
$('dismiss').onclick=()=>dialog.close();
$('project').onsubmit=e=>e.preventDefault();
$('project').oninput=()=>{touched=true;draft()};
$('copy').onclick=async()=>{
 const text=draft();
 try{await navigator.clipboard.writeText(text);notice.textContent='Brief copied.'}
 catch(_){$('manual').hidden=false;$('manual').focus();$('manual').select();notice.textContent='Select and copy the brief below.'}
};
const money=new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP'});
function estimate(){
 const price=$('paid').valueAsNumber,months=$('age').valueAsNumber;
 const validPrice=Number.isFinite(price)&&price>0&&price<=10000000&&$('paid').validity.valid;
 const validMonths=Number.isInteger(months)&&months>=0&&months<=600;
 const valid=validPrice&&validMonths,eligible=valid&&months<=24&&$('works').checked;
 // Round to centavos only after applying the advertised fraction.
 const credit=eligible?Math.round(Math.round(price*100)*.4)/100:0;
 $('amount').textContent=valid?money.format(credit):'—';
 $('terms').textContent=!validPrice?'Enter a positive price up to ₱10,000,000 with at most two decimal places.':
  !validMonths?'Enter whole months from 0 to 600.':
  months>24?'The 24-month window has closed.':
  !$('works').checked?'Both sticks must pass inspection.':'Illustrative upgrade credit within 24 months';
}
$('calculator').oninput=estimate;
$('estimate').onclick=()=>{estimate();$('calculator').showModal()};
$('endCalc').onclick=()=>$('calculator').close();
// The direct address still opens Product and returns to Media Lab.
// A Spotlight entry may select a preset and one of two fixed return anchors.
const query=window.location ? new URLSearchParams(window.location.search) : null;
let initial='product';
if(query && query.get('from')==='spotlight'){
 const view=query.get('view');
 if(view==='layers'||view==='camera')initial=view;
 if(initial==='camera'){
  for(const id of ['shots','lights']){
   const value=query.get(id==='shots'?'shot':'light');
   if(/^[012]$/.test(value))choose(id,Number(value));
  }
 }
 const back=document.querySelector('.back');
 if(initial==='camera'){spotlightBack=back;updateSpotlightBack()}
 else back.href='product-spotlight.html#'+(initial==='layers'?'upgrade':'studio');
 back.setAttribute('aria-label','Back to Product Spotlight');
 back.lastChild.textContent='Product Spotlight';
}
change(initial);
})();
