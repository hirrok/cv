(() => {
 'use strict';
 const byId=id=>document.getElementById(id);
 const room=byId('room'), areas=[...room.querySelectorAll('.place')], wide=matchMedia('(min-aspect-ratio:13/10)');
 const quiet=matchMedia('(prefers-reduced-motion:reduce)'), inspector=byId('inspect'), content=byId('object');
 const main=byId('main');
 // Distinguish a tap returning from a sheet from a keyboard focus ring.
 document.addEventListener('pointerdown',()=>{main.dataset.input='pointer'},true);
 document.addEventListener('keydown',()=>{main.dataset.input='keyboard'},true);
 let place=1,src=null,trail=[],drafts={},raf=0,topic='other';
 const fieldsFor={
   production:['Animation and video production','Story, target runtime and format'],
   operations:['Content and workflow design','Which task is slowing your team down?'],
   fractional:['A part-time or fractional role','Role, weekly hours and time zone'],
   other:['Project inquiry','Project or role']
 };
 const position=i=>Math.max(0,Math.min(room.scrollWidth-room.clientWidth,areas[i].offsetLeft+(areas[i].offsetWidth-room.clientWidth)/2));
 function locate(i){
   const next=Math.max(0,Math.min(areas.length-1,i));
   byId('prev').hidden=wide.matches||next===0;
   byId('next').hidden=wide.matches||next===2;
   byId('prev').setAttribute('aria-label',next===2?'Return to the writing desk':'Look toward the archive shelf');
   byId('next').setAttribute('aria-label',next===0?'Return to the writing desk':'Look toward the systems bench');
   if(place!==next)byId('position').textContent=areas[next].getAttribute('aria-label');
   place=next;room.dataset.pos=next;
 }
 function move(i,instant=false){
   locate(i);
   room.scrollTo({left:wide.matches?0:position(place),behavior:instant||quiet.matches?'auto':'smooth'});
 }
 function rest(){
   if(wide.matches)return;
   const gaps=areas.map((_,i)=>Math.abs(room.scrollLeft-position(i)));
   locate(gaps.indexOf(Math.min(...gaps)));
 }
 byId('prev').onclick=()=>move(place-1);
 byId('next').onclick=()=>move(place+1);
 let timer;room.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(rest,115)},{passive:true});
 room.addEventListener('scrollend',rest);
 // Native horizontal scrolling handles touch. Support a mouse drag on narrower windows.
 let drag=null;
 room.addEventListener('pointerdown',e=>{
   if(wide.matches||e.pointerType!=='mouse'||e.button!==0||e.target.closest('a,button'))return;
   drag={x:e.clientX,id:e.pointerId};room.setPointerCapture(e.pointerId);
 });
 room.addEventListener('pointerup',e=>{
   if(drag?.id!==e.pointerId)return;
   const delta=e.clientX-drag.x;drag=null;
   if(Math.abs(delta)>45)move(place+Math.sign(-delta));
 });
 room.addEventListener('lostpointercapture',()=>{drag=null});
 room.addEventListener('focusin',e=>{
   const block=e.target.closest('.place');
   if(!block||main.dataset.input==='pointer')return;
   const i=areas.indexOf(block);
   if(i!==place)move(i,true);
 });
 // The mobile address bar changes the height during a gesture. Leave the
 // horizontal snap alone unless the panel width or layout actually changes.
 let lastWidth=room.clientWidth, overview=wide.matches;
 window.addEventListener('resize',()=>{
   cancelAnimationFrame(raf);
   raf=requestAnimationFrame(()=>{
     if(lastWidth===room.clientWidth&&overview===wide.matches)return;
     lastWidth=room.clientWidth;
     overview=wide.matches;
     move(place,true);
   });
 });
 function start(){
   const hash=location.hash;
   const idx=areas.findIndex(area=>'#'+area.id===hash);
   move(idx<0?place:idx,true);
 }
 window.addEventListener('pageshow',e=>e.persisted?move(place,true):start());
 window.addEventListener('hashchange',start);
 document.addEventListener('keydown',e=>{
   if(inspector.open||byId('inspector').open||e.altKey||e.ctrlKey||e.metaKey||wide.matches)return;
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();move(place+(e.key==='ArrowLeft'?-1:1));
     areas[place].querySelector('a').focus({preventScroll:true});
   }
 });
 function brief(){
   const inputs=drafts[topic]??(drafts[topic]={});
   const [subject,question]=fieldsFor[topic];
   byId('brief-question').textContent=question;
   const fields=['scope','timing','range'];
   function draft(){
     const lines=['Hi Hirro,',''];
     for(const [i,key] of fields.entries()){
       const val=byId(key).value;
       inputs[key]=val;
       if(val.trim())lines.push([question,'Timing','Budget'][i],val.trim(),'');
     }
     byId('manual').hidden=true;
     byId('status').textContent='';
     const body=lines.join('\r\n');
     byId('draft').href='mailto:hirro.kuizon@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
     return body;
   }
   fields.forEach(key=>{byId(key).value=inputs[key]||'';byId(key).addEventListener('input',draft)});
   draft();
   byId('copy').onclick=async()=>{
     const msg=draft(),status=byId('status'),manual=byId('manual');
     try{await navigator.clipboard.writeText(msg);status.textContent='Brief copied.'}
     catch{manual.value=msg;manual.hidden=false;manual.focus();manual.select();status.textContent='Copy the selected text below.'}
   };
 }
 function empty(){
   content.querySelectorAll('video').forEach(v=>v.pause());
   content.replaceChildren();
 }
 function display(page){
   empty();
   content.append(byId('sheet-'+page).content.cloneNode(true));
   inspector.dataset.view=page;
   const heading=content.querySelector('h2');
   heading.id='heading';heading.tabIndex=-1;
   byId('back').disabled=!trail.length;
   if(page==='brief')brief();
   if(page==='media'){
     const video=content.querySelector('video'), play=content.querySelector('.start');
     video.controls=false;
     function nativeControls(){play.hidden=true;video.controls=true}
     play.onclick=()=>{
       nativeControls();
       video.play().catch(()=>{
         if(content.contains(video)){play.hidden=false;play.focus({preventScroll:true})}
       });
       video.focus({preventScroll:true});
     };
     video.addEventListener('play',nativeControls,{once:true});
     video.addEventListener('ended',()=>{play.hidden=false;video.controls=false});
   }
   content.querySelectorAll('a[href^="https:"]').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});
   if(!inspector.open)inspector.showModal();
   byId('dismiss').focus({preventScroll:true});inspector.scrollTop=0;
 }
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[data-open]');if(!a||a.dataset.open==='lab'||!byId('sheet-'+a.dataset.open))return;
   if(typeof inspector.showModal!=='function'||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   if(a.dataset.open==='brief'){
     const selected=new URL(a.href).searchParams.get('service');
     topic=Object.hasOwn(fieldsFor,selected)?selected:'other';
   }
   if(inspector.open){
     if(trail.length&&trail.at(-1).n===a.dataset.open){e.preventDefault();byId('back').click();return}
     trail.push({n:inspector.dataset.view,top:inspector.scrollTop,link:a.dataset.open});
   } else {
     // A wider portrait view can show a neighboring hotspot. Keep the arrows
     // anchored to the actual camera position when its document closes.
     if(a.closest('.place'))rest();
     src=a;trail=[];
   }
   try{display(a.dataset.open);e.preventDefault()}
   catch{if(inspector.open)inspector.close()} // Follow the anchor normally if enhancement failed.
 });
 byId('back').onclick=()=>{
   const prev=trail.pop();if(!prev)return;
   display(prev.n);inspector.scrollTop=prev.top;
   const last=[...content.querySelectorAll('[data-open]')].find(a=>a.dataset.open===prev.link);
   if(last)last.focus({preventScroll:true});
 };
 byId('dismiss').onclick=()=>inspector.close();
 inspector.addEventListener('click',e=>{
   const r=inspector.getBoundingClientRect();
   if(e.target===inspector&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))inspector.close();
 });
 inspector.addEventListener('close',()=>{
   empty();trail=[];if(src)src.focus({preventScroll:true});src=null;
 });
 start();
})();
