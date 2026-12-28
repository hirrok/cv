/* Behind the Camera — a single 60-frame timeline for the four desks. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
 const picture=$('picture'), clock=$('clock'), tabs=all('[role=tab]');
 const passKeys=all('[data-pass]'), poseKeys=all('[data-pose]');
 const lensKeys=all('[data-camera]'),layers=all('[data-layer]');
 const tracks=['Wind','Waves','Horn','Paper'], cards=all('a.quote');
 let frame=36,desk='layers',camera='film',mask=15,boards=false,guides=false;
 let sound=false,mix=7,solo=-1,playing=false,seek=false,anchor=0,raf=0,tip=0;
 let plates=[],request=0,working=false;
 const pair=v=>String(v).padStart(2,'0'), timecode=f=>pair(Math.floor(f/24))+':'+pair(f%24);
 const effective=()=>solo<0?mix:1<<solo;
 const pressed=(key,on)=>key.setAttribute('aria-pressed',String(!!on));
 const icon=(key,name)=>key.querySelector('use').setAttribute('href','#'+name);
 const current=()=>new URLSearchParams({
   service:'production',pilot:'scene',desk,camera,frame,stack:boards?'board':mask,mix:effective()
 });
 function flag(message,delay=1800){
   clearTimeout(tip);
   $('flag').textContent=message;$('flag').hidden=!message;
   if(delay)tip=setTimeout(()=>$('flag').hidden=true,delay);
 }
 // Three 20-frame WebP strips per camera. Switch all three atomically.
 async function load(cameraName){
   return Promise.all([0,1,2].map(i=>{
     const name=cameraName+i;
     const img=new Image();
     img.src=window.boothPlates?.[name]||'media-lab/booth/'+name+'.webp';
     return img.decode().then(()=>{
       if(img.naturalWidth!==3840||img.naturalHeight!==1728)throw Error('Incomplete plate');
       return img;
     });
   }));
 }
 function paint(target,f,bits,angle=camera,board=false,guide=false){
   BoothArt.draw(target,f,plates[Math.floor(f/20)],bits,angle,board,guide);
 }
 function thumbnails(){
   layers.forEach(k=>{
     const bit=+k.dataset.layer;
     const tile=k.querySelector('canvas');
     if(bit===8){
       // A detail of the gulls and sky keeps the finishing pass distinct from the harbor.
       const sample=document.createElement('canvas');
       sample.width=1280;sample.height=720;
       paint(sample,36,9);
       tile.getContext('2d').drawImage(sample,794,80,352,198,0,0,tile.width,tile.height);
     }else paint(tile,36,bit);
   });
   poseKeys.forEach(k=>paint(k.querySelector('canvas'),+k.dataset.pose,2));
   // The camera thumbnails share one plate to preview the crop without preloading other lenses.
   lensKeys.forEach(k=>paint(k.querySelector('canvas'),54,15,k.dataset.camera));
 }
 const waves=[];
 function channelKeys(){
   tracks.forEach((name,i)=>{
     const row=document.createElement('div');
     row.className='channel';
     row.innerHTML='<button type="button" aria-label="'+name+'"><svg><use href="#speaker"/></svg>'+name+
       '<canvas width="320" height="54" aria-hidden="true"></canvas></button><button aria-label="Solo '+name+'">Solo</button>';
     const [mute,only]=row.querySelectorAll('button');
     mute.onclick=()=>{solo=-1;mix^=1<<i;audition()};
     only.onclick=()=>{solo=solo===i?-1:i;audition()};
     $('panel-sound').querySelector('.channels').append(row);
     waves.push({mute,only,canvas:row.querySelector('canvas')});
   });
 }
 function waveform(){
   if(!waves[0].peaks){
     const stems=BoothMix.prepare();
     waves.forEach((row,i)=>{
       const samples=stems[i][0];
       row.peaks=Array.from({length:80},(_,k)=>{
         let peak=0;
         for(let j=1500*k;j<1500*(k+1);j+=3)peak=Math.max(peak,Math.abs(samples[j]));
         return peak;
       });
       const max=Math.max(...row.peaks);
       row.peaks=row.peaks.map(v=>Math.max(1,Math.round(24*v/max)));
     });
   }
   waves.forEach(({canvas,peaks})=>{
     const c=canvas.getContext('2d');
     c.clearRect(0,0,320,54);
     peaks.forEach((v,k)=>{
       c.fillStyle=k*60<frame*80?'#f6ca89':'#886f51';
       c.fillRect(4*k,27-v,2,2*v);
     });
     c.fillStyle='#fff0c8';c.fillRect(Math.round(318*frame/59),0,2,54);
   });
 }
 function draw(){
   paint(picture,frame,mask,camera,boards,guides&&desk==='camera');
   if(desk==='sound')waveform();
   clock.value=frame;clock.style.setProperty('--frac',frame/59*100+'%');
   clock.setAttribute('aria-valuetext','Frame '+(frame+1)+' of 60');
   $('tc').textContent=timecode(frame);
   const pose=frame<12?0:frame<18?1:frame<30?2:3;
   poseKeys.forEach((k,i)=>pressed(k,pose===i));
   $('beat').textContent=frame<8?'Waiting':frame<12?'Horn':frame<16?'Blink':frame<25?'Eyes lift':'Hold';
   const href='work.html?'+current()+'#brief';
   cards.forEach(a=>a.setAttribute('href',href));
 }
 function controls(){
   layers.forEach(k=>pressed(k,mask&+k.dataset.layer));
   $('build').textContent=mask===15?'Clear layers':'Add next';
   $('layerCue').textContent=({
     0:'Start with the moving 3D harbor.',1:'Add the ink drawing of Mara.',2:'Mara’s line art on animation paper.',
     3:'The drawing is ready for color.',5:'Tap Line art to define the contours.',
     7:'Add the glow, gulls and drifting dust.',9:'The harbor before Mara steps in.',
     11:'Tap Cel color to paint the drawing.',13:'Switch on Line art for the details.',
     14:'Tap Harbor to bring back the sea.',15:'Tap Cel color to reveal the ink.'
   })[mask]||'Tap a layer to add or remove it.';
   const p=boards?'boards':mask===2?'pencil':mask===15?'color':'custom';
   passKeys.forEach(k=>pressed(k,k.dataset.pass===p));
   $('exposure').textContent=({
     boards:'Four key poses mark the timing of the glance.',
     pencil:'Each drawing holds for two frames. Watch the eyelid close and open.',
     color:'Mara moves at 12 drawings a second. The sea moves at 24 frames a second.',
     custom:'Your layers are active. Pick a stage to see the complete pass.'
   })[p];
   lensKeys.forEach(k=>pressed(k,k.dataset.camera===camera));
   pressed($('guides'),guides);$('guides').textContent=guides?'− Guides':'+ Guides';
   pressed($('speakerKey'),sound);
   icon($('speakerKey'),sound?'speaker':'quiet');
   $('speakerKey').setAttribute('aria-label',sound?'Mute preview':'Play with sound');
   waves.forEach(({mute,only},i)=>{
     pressed(mute,mix&(1<<i));pressed(only,solo===i);
     icon(mute,effective()&(1<<i)?'speaker':'quiet');
   });
   $('listen').textContent=playing&&sound?'Stop mix':'Play mix';
   document.body.classList.toggle('playing',playing);
   for(const id of ['gatePlay','run'])$(id).setAttribute('aria-label',playing?'Pause shot':'Play shot');
   icon($('run'),playing?'pause':'play');
   const recipe=MediaLab.inquiry(current());
   picture.setAttribute('aria-label','The glance. '+recipe.lens+'. '+recipe.layers+'.');
   draw();
 }
 function pause(){
   cancelAnimationFrame(raf);BoothMix.stop();
   if(playing){playing=false;seek=true;controls()}
 }
 function tick(){
   if(!playing)return;
   const next=Math.floor((performance.now()-anchor)*.024);
   if(next>=60){frame=59;pause();seek=false;return}
   if(next!==frame){frame=next;draw()}
   raf=requestAnimationFrame(tick);
 }
 function silence(){
   sound=false;BoothMix.stop();flag('Audio unavailable. Try the speaker again.');controls();
 }
 function audio(){
   if(!sound){BoothMix.stop();return}
   try{BoothMix.play(effective(),frame)?.catch(silence)}catch{silence()}
 }
 function play(from=0){
   cancelAnimationFrame(raf);frame=from;playing=true;seek=false;
   audio();controls();
   anchor=performance.now()-frame*1000/24;
   raf=requestAnimationFrame(tick);
 }
 function run(){if(playing)pause();else play(seek&&frame<59?frame:0)}
 function position(f){
   pause();frame=Math.max(0,Math.min(59,f));seek=true;draw();
 }
 function audition(){
   sound=true;
   if(!effective()){pause();sound=false;flag('All tracks muted');controls();return}
   play();
 }
 function changeTab(next){
   if(next!==desk){request++;flag('');working=false}
   desk=next;
   tabs.forEach(tab=>{
     const on=tab.id==='tab-'+desk;
     tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;
     $(tab.getAttribute('aria-controls')).hidden=!on;
   });
   if(desk==='layers')boards=false;
   if(desk==='camera'&&(boards||mask!==15)){
     boards=false;mask=15;
     $('action').textContent='Full scene for camera comparison';
   }
   controls();
 }
 async function changeCamera(next,replay=true){
   const rev=++request, hold=seek&&!playing;
   pause();
   if(camera!==next||working){
     working=true;flag('Loading camera…',0);
     try{
       const fresh=await load(next);
       if(rev!==request)return;
       plates=fresh;camera=next;working=false;flag('');
     }catch{
       if(rev===request){working=false;flag('Camera unavailable. Tap to retry.',3200)}
       return;
     }
   }
   controls();
   if(replay&&!hold&&!document.hidden)play();
 }
 function bind(){
   tabs.forEach((tab,i)=>{
     tab.onclick=()=>changeTab(tab.id.slice(4));
     tab.onkeydown=e=>{
       const j=({ArrowLeft:(i+3)%4,ArrowRight:(i+1)%4,Home:0,End:3})[e.key];
       if(typeof j==='number'){e.preventDefault();tabs[j].focus();tabs[j].click()}
     };
   });
   layers.forEach(k=>k.onclick=()=>{
     mask^=+k.dataset.layer;boards=false;controls();
   });
   $('build').onclick=()=>{
     boards=false;
     if(mask===15)mask=0;
     else mask|=[1,2,4,8].find(bit=>!(mask&bit));
     controls();
     $('action').textContent=MediaLab.inquiry(current()).layers;
   };
   passKeys.forEach(k=>k.onclick=()=>{
     boards=k.dataset.pass==='boards';
     mask=k.dataset.pass==='pencil'?2:15;
     controls();
   });
   poseKeys.forEach(k=>k.onclick=()=>position(+k.dataset.pose));
   lensKeys.forEach(k=>k.onclick=()=>changeCamera(k.dataset.camera));
   $('guides').onclick=()=>{guides=!guides;controls()};
   $('run').onclick=$('gatePlay').onclick=run;
   $('backFrame').onclick=()=>position(frame-1);
   $('forwardFrame').onclick=()=>position(frame+1);
   clock.oninput=()=>position(+clock.value);
   $('speakerKey').onclick=()=>{
     if(sound){sound=false;BoothMix.stop();controls()}
     else{if(!effective())mix=7;audition()}
   };
   $('listen').onclick=()=>{
     if(playing&&sound){pause();return}
     if(!effective())mix=7;
     audition();
   };
   $('restore').onclick=()=>{
     pause();sound=boards=guides=seek=false;mask=15;solo=-1;mix=7;frame=36;
     changeTab('layers');changeCamera('film',false);
   };
   $('makeCard').onclick=printCard;
   $('close').onclick=()=>$('print').close();
   $('print').onclose=()=>$('makeCard').focus({preventScroll:true});
   document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
   window.addEventListener('pagehide',pause);
   window.addEventListener('keydown',e=>{
     if(e.code==='Space'&&e.target===document.body&&!$('print').open){e.preventDefault();run()}
   });
 }
 function printCard(){
   pause();
   const data=MediaLab.inquiry(current());
   const sheet=document.createElement('canvas');
   sheet.width=1280;sheet.height=1152;
   const ctx=sheet.getContext('2d'),im=document.createElement('canvas');
   im.width=1280;im.height=720;
   paint(im,frame,mask,camera,boards);
   const stamp=(str,x,y,font,color='#312316')=>{
     ctx.fillStyle=color;ctx.font=font;ctx.fillText(str,x,y);
   };
   ctx.fillStyle='#f7e6c4';ctx.fillRect(0,0,1280,1152);
   ctx.strokeStyle='#976c39';ctx.lineWidth=2;ctx.strokeRect(16,16,1248,1120);
   stamp('Last Boat Home',52,84,'52px Georgia');
   stamp('THE GLANCE   /   '+data.time+'   /   24 FPS',688,79,'25px monospace');
   ctx.drawImage(im,48,116,1184,666);
   [['CAMERA',data.lens],['PICTURE',data.layers],['SOUND',data.mix]].forEach(([name,value],i)=>{
     stamp(name,55,855+i*60,'bold 26px monospace','#784321');
     stamp(value,264,855+i*60,'37px Georgia');
   });
   ctx.beginPath();ctx.moveTo(52,1015);ctx.lineTo(1228,1015);ctx.stroke();
   stamp('Hirro Kuizon   /   Media Lab',52,1084,'29px Georgia');
   stamp('hirro.kuizon@gmail.com',830,1084,'28px monospace');
   // Direct file:// checkouts may have opaque origins. The bundled preview
   // and same-origin hosted site can always use the picture for the PNG.
   let png;
   try{png=sheet.toDataURL('image/png')}catch{
     $('proof').hidden=true;
     $('saveTip').textContent='This browser blocks local picture exports. Keep the shot notes or start a brief.';
     $('save').textContent='Save notes ↓';
     $('save').href='data:text/plain;charset=utf-8,'+encodeURIComponent('Last Boat Home · The glance\n'+data.seed);
     $('save').download='Last-Boat-Home-notes.txt';
     $('print').showModal();
     return;
   }
   $('saveTip').textContent='Keep the image or start an editable brief with these settings.';
   $('save').textContent='Save PNG ↓';$('proof').hidden=false;
   $('proof').src=png;$('proof').alt='Last Boat Home · '+data.time+' · '+data.lens+' · '+data.layers+' · '+data.mix;
   $('save').href=png;$('save').download='Last-Boat-Home-'+camera+'-'+pair(frame)+'.png';
   $('print').showModal();
 }
 async function launch(){
   flag('Setting the scene…',0);
   try{
     plates=await load('film');
     channelKeys();thumbnails();bind();controls();
     $('fallback').hidden=$('still').hidden=true;
     ['transport','readout','console','offer','picture','gatePlay'].forEach(id=>$(id).hidden=false);
     flag('');
   }catch{flag('Studio unavailable. Watch the cut below.',0)}
 }
 launch();
})();
