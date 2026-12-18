(()=>{'use strict';
const JOURNAL=[
 {title:'Make the work workable.',body:'<p>From the Philippines, I work where content, community, production and practical systems meet. The job is to turn ideas into something a lean team can actually use.</p><p>Research → production → quality assurance → publishing → measurement.</p>'},
 {title:'Time is worth protecting.',body:'<p>My working principles: curiosity, discipline and independence. Automate repetitive, reversible work; keep human judgment at decisions with consequences.</p><p>Technology should return time and attention to people, not consume them.</p>'},
 {title:'Built across small teams.',body:'<p>Community building, digital marketing and independent production taught me that useful systems need to survive contact with real work.</p><p>Remote, part-time and fractional engagements.</p><a href="classic.html">Explore the complete portfolio →</a>'}
];
const CAREER=[
 {title:'Hirro Mac Joseph Kuizon',body:'<p>Content systems / Community &amp; growth operations / AI-assisted execution</p><p>Philippines · Remote · Part-time &amp; fractional</p><p>Independent creative and operational work.</p>'},
 {title:'2023–present',body:'<p><strong>Independent digital marketing, content &amp; AI systems operations.</strong></p><p>SEO content, reporting, media production, web publishing, research and workflows with human review at consequential release points.</p>'},
 {title:'2017–2023',body:'<p><strong>NVIDIA GeForce Philippines</strong></p><p>Social Media &amp; Community Manager, contracted via First Tier Brands. Community and editorial programs, creator coordination, local campaigns and reporting.</p>'},
 {title:'2013–2017',body:'<p><strong>Rumble Royale</strong> · Co-founder &amp; Marketing Head.</p><p>Built a Philippine gaming community and led marketing, content and partner relationships.</p><p class="meta">Selected timeline. Full employment history and qualifications remain in the CV.</p>'}
];
const CASES=[
 {title:'NVIDIA GeForce Philippines',meta:'Community, campaigns &amp; partnerships · June 2017–2023',body:'Managed community programs, creator coordination, product-seeding support and reporting.',metrics:[['51K → 224.5K','Facebook audience'],['30K → 135K','Community membership']],note:'Operator-reported channel growth during tenure; not independently audited or solely attributed.',link:'case-studies/nvidia-geforce-ph.html',media:'https://www.youtube.com/watch?v=lvDoEevZUSg'},
 {title:'RECON Plumbing NSW',meta:'SEO &amp; content operations · March 2025–June 2026',body:'Connected field-job knowledge with searchable website content and owner reporting.',metrics:[['639','Search clicks'],['47,814','Impressions'],['1.34%','CTR']],note:'Historical Search Console dataset, compiled June 2026; not live data or attributed revenue.',link:'case-studies/recon-plumbing.html'},
 {title:'Podcast production support',meta:'Selected freelance work · 2025',body:'Supported podcast editing and long-form repurposing using Descript, and audio mastering using Auphonic.',metrics:[],note:'A documented professional engagement; no confidential production footage or samples included.',link:'cv.html'}
];
const NAMES={journal:'Field journal',cv:'Typewritten career record',work:'Case files',lab:'Systems terminal',contact:'Correspondence'};
const limits={journal:JOURNAL.length,cv:CAREER.length,work:CASES.length};
const legacyHashes=new Set(['#case-studies','#work','#nvidia','#experience','#tools','#contact']);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const initial=()=>({journal:0,cv:0,work:0,projector:false,powered:false,gate:0,envelope:false});
function transition(s,action){const n={...s};switch(action){
 case 'journal-next':case 'journal-prev':case 'cv-next':case 'cv-prev':case 'work-next':case 'work-prev':{const [key,dir]=action.split('-');n[key]=clamp(n[key]+(dir==='next'?1:-1),0,limits[key]-1);break;}
 case 'projector':n.projector=!n.projector;break;
 case 'power':n.powered=!n.powered;n.gate=0;break;
 case 'gate-next':if(n.powered)n.gate=clamp(n.gate+1,0,3);break;
 case 'gate-reset':n.gate=0;break;
 case 'envelope':n.envelope=!n.envelope;break;
 }return n}
function legacyTarget(hash){return legacyHashes.has(hash)?'classic.html'+hash:null}
function stationIndex(scroll,width){return width>0?clamp(Math.round(scroll/width),0,2):1}
if(typeof module!=='undefined'&&module.exports){module.exports={initial,transition,legacyTarget,stationIndex,limits};return;}
const $=id=>document.getElementById(id);
const redirect=legacyTarget(location.hash);if(redirect){location.replace(redirect);return;}
addEventListener('hashchange',()=>{const target=legacyTarget(location.hash);if(target)location.replace(target)});
const view=$('viewfinder'),dialog=$('inspector'),content=$('object-content'),visited=new Set();
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width:780px) and (min-height:500px),(min-width:600px) and (orientation:landscape)');
const scenes=[...document.querySelectorAll('[data-station]')],controls=[...document.querySelectorAll('[data-go]')];
let state=initial(),key=null,lastFocus=null,active=1,drag=null,blockedClick=false,settle=null,paperDrag=null,suppressActionClick=false;
const btn=(action,label,disabled=false,cls='')=>'<button type="button" class="'+cls+'" data-action="'+action+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
function hero(name,action,label,disabled=false){
let overlay='';
if(name==='journal')overlay='<div class="photo-ink journal-ink"><strong>'+JOURNAL[state.journal].title+'</strong><small>Field notes / '+(state.journal+1)+'</small></div>';
if(name==='cv')overlay='<div class="photo-ink typed-ink"><strong>'+CAREER[state.cv].title+'</strong><small>Career record / '+(state.cv+1)+'</small></div>';
if(name==='lab'&&state.powered)overlay='<div class="screen-glow"><strong>LOCAL SYSTEMS</strong><small>'+gates[state.gate][0]+'</small><span class="cursor">▌</span></div>';
if(name==='projector')overlay='<div class="projector-screen"><strong>'+CASES[state.work].title+'</strong><small>Documented case / '+(state.work+1)+'</small></div>';
if(name==='contact'&&state.envelope)overlay='<div class="envelope-card"><strong>HIRRO KUIZON</strong><small>Creative &amp; production operations</small></div>';
return '<div class="object-view '+name+'"><div class="object-photo" aria-hidden="true"><div class="object-square">'+overlay+'</div></div>'+btn(action,label,disabled,'object-verb')+'</div>'}
function controlsFor(k){return '<div class="paper-controls">'+btn(k+'-prev','← Previous',state[k]===0)+'<span class="meta">'+(state[k]+1)+' / '+limits[k]+'</span>'+btn(k+'-next','Next →',state[k]===limits[k]-1)+'</div>'}
function paper(k,entry){return '<div class="object-content artifact"><h2 id="object-title">'+(k==='journal'?'Field journal':'Career record')+'</h2><article class="paper-document '+(k==='journal'?'journal-paper':'type-paper')+'" id="physical-paper"><div class="page-meta"><span>'+(k==='journal'?'FIELD NOTES':'CAREER RECORD')+'</span><span>'+String(state[k]+1).padStart(2,'0')+'</span></div><button class="drag-strip" data-drag="'+k+'" data-action="'+k+'-next" '+(state[k]===limits[k]-1?'aria-label="Drag left or right to change page"':'aria-label="Drag to turn page or tap for next page"')+'>↔ Drag to '+(k==='cv'?'feed the paper':'turn the page')+'</button><h3>'+entry.title+'</h3>'+entry.body+'</article>'+controlsFor(k)+(k==='cv'?'<p><a href="cv.html">Complete CV →</a> · <a href="Hirro-Kuizon-Content-SEO-AI-Ops-CV-2026.pdf" download>PDF</a></p>':'')+'</div>'}
function caseCard(){const c=CASES[state.work];let metrics=c.metrics.length?'<div class="metric-grid">'+c.metrics.map(m=>'<div><strong>'+m[0]+'</strong><small>'+m[1]+'</small></div>').join('')+'</div>':'';
return '<div class="object-content artifact"><h2 id="object-title">'+(state.projector?'Projection / documented work':'Case files')+'</h2><article id="physical-paper" class="'+(state.projector?'projection':'paper-document')+'"><div class="page-meta"><span>CASE RECORD</span><span>'+String(state.work+1).padStart(2,'0')+'</span></div><button class="drag-strip" data-drag="work" data-action="work-next">↔ Drag to change record</button><h3>'+c.title+'</h3><p class="meta">'+c.meta+'</p><p>'+c.body+'</p>'+metrics+'<p class="meta">'+c.note+'</p><p><a href="'+c.link+'">Full documented record →</a></p>'+(state.projector&&c.media?'<p><a href="'+c.media+'">Watch related public coverage ↗</a></p><p class="meta">External coverage, not presented as a film authored by Hirro.</p>':'')+'</article>'+controlsFor('work')+(state.projector?'<p class="meta">Evidence projection. Original film playback is intentionally held pending approved, shareable footage.</p>':'')+'</div>'}
const gates=[
 ['STANDBY','Input: fictional campaign draft. No external services connected.','Prepare draft'],
 ['PREPARED','Machine preparation complete. Draft awaits human review.','Approve simulated review'],
 ['APPROVED','Review recorded. Release requires a separate deliberate action.','Simulate release'],
 ['SIMULATED RELEASE','A mock release state is recorded. No real publishing or transmission took place.','Complete']
];
function terminal(){const g=gates[state.gate];return '<div class="object-content artifact"><h2 id="object-title">Systems terminal</h2>'+(state.powered?'<section class="terminal-sim"><h3>LOCAL CONTROL PANEL</h3><p class="meta">Interactive demonstration / fictional data</p><div class="terminal-status" role="status"><strong>'+g[0]+'</strong><p>'+g[1]+'</p></div><div class="terminal-actions">'+btn('gate-next',g[2],state.gate===3)+btn('gate-reset','Reset')+'</div><h3>Inspect existing systems</h3><a href="growth-operations-command-center.html">Growth Operations Command Center</a><a href="opportunity-intelligence.html">Opportunity Intelligence</a><a href="roi-estimator.html">Automation Value Model</a><a href="automation-workflow-trace.html">Automation Workflow Trace</a></section>':'<div class="closed-envelope"><p>Power off.</p><p>Start the terminal to inspect the local demonstration and existing systems.</p></div>')+'</div>'}
function correspondence(){return '<div class="object-content artifact"><h2 id="object-title">Correspondence</h2>'+(state.envelope?'<article class="contact-card"><h3>Hirro Kuizon</h3><p>Creative and production operations</p><p class="meta">Philippines · Remote · Part-time / contract / fractional</p><p><a href="mailto:hirro.kuizon@gmail.com">hirro.kuizon@gmail.com</a></p><p><a href="https://www.linkedin.com/in/ngirro/">LinkedIn ↗</a> · <a href="cv.html">Read CV →</a></p></article>':'<div class="closed-envelope"><p>A letter waiting to be opened.</p><p>Open the envelope to reveal contact details.</p></div>')+'</div>'}
function renderObject(focusAction){if(!key)return;let body='';
if(key==='journal')body=hero('journal','journal-next','Turn the page →',state.journal===limits.journal-1)+paper('journal',JOURNAL[state.journal]);
if(key==='cv')body=hero('cv','cv-next','Feed the paper →',state.cv===limits.cv-1)+paper('cv',CAREER[state.cv]);
if(key==='work')body=hero(state.projector?'projector':'work','projector',state.projector?'Switch projector off':'Switch projector on')+caseCard();
if(key==='lab')body=hero('lab','power',state.powered?'Power off':'Power on')+terminal();
if(key==='contact')body=hero('contact','envelope',state.envelope?'Close envelope':'Open envelope')+correspondence();
content.innerHTML=body;
if(focusAction){const next=[...content.querySelectorAll('[data-action]')].find(el=>el.dataset.action===focusAction&&!el.disabled);if(next)next.focus({preventScroll:true});else $('close').focus({preventScroll:true});}
}
function act(action,restore=true){state=transition(state,action);renderObject(restore?action:null)}
function inspect(name,trigger){if(!NAMES[name])return;key=name;lastFocus=trigger;visited.add(name);document.querySelectorAll('[data-object="'+name+'"]').forEach(b=>b.classList.add('visited'));$('progress').textContent=visited.size+' / 5 explored';$('object-type').textContent=NAMES[name];renderObject();dialog.showModal();dialog.scrollTop=0;$('close').focus();}
document.querySelectorAll('[data-object]').forEach(b=>b.addEventListener('click',()=>{if(!blockedClick)inspect(b.dataset.object,b)}));
$('close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{paperDrag=null;key=null;lastFocus?.focus();lastFocus=null});
dialog.addEventListener('click',e=>{const action=e.target.closest('[data-action]');if(action&&content.contains(action)){if(!suppressActionClick)act(action.dataset.action);return;}if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
content.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-drag]');if(!h||e.button!==0)return;paperDrag={x:e.clientX,key:h.dataset.drag,id:e.pointerId,handle:h};h.setPointerCapture(e.pointerId)});
content.addEventListener('pointermove',e=>{if(!paperDrag)return;const dx=e.clientX-paperDrag.x;const paper=$('physical-paper');if(paper&&Math.abs(dx)>5)paper.style.transform='translateX('+clamp(dx,-60,60)+'px) rotate('+clamp(dx/25,-3,3)+'deg)'});
function finishPaper(e,cancel=false){if(!paperDrag)return;const d=paperDrag;paperDrag=null;const dx=e.clientX-d.x;const paper=$('physical-paper');if(paper)paper.style.transform='';if(!cancel&&Math.abs(dx)>35){suppressActionClick=true;act(d.key+(dx<0?'-next':'-prev'),false);setTimeout(()=>suppressActionClick=false,0)}}
content.addEventListener('pointerup',e=>finishPaper(e));content.addEventListener('pointercancel',e=>finishPaper(e,true));content.addEventListener('lostpointercapture',e=>finishPaper(e,true));
function renderStation(index){active=clamp(index,0,scenes.length-1);controls.forEach((button,i)=>{if(i===active)button.setAttribute('aria-current','location');else button.removeAttribute('aria-current')});scenes.forEach((scene,i)=>scene.classList.toggle('active',i===active));$('left').disabled=active===0;$('right').disabled=active===scenes.length-1;}
function go(index,instant=false){renderStation(index);if(!wide.matches)view.scrollTo({left:active*view.clientWidth,behavior:instant||reduce.matches?'auto':'smooth'});}
function readPosition(){if(!wide.matches)renderStation(stationIndex(view.scrollLeft,view.clientWidth));}
$('left').onclick=()=>go(active-1);$('right').onclick=()=>go(active+1);controls.forEach((b,i)=>b.onclick=()=>go(i));view.addEventListener('scroll',()=>{clearTimeout(settle);settle=setTimeout(readPosition,90)},{passive:true});view.addEventListener('keydown',e=>{if(e.target===view&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();go(active+(e.key==='ArrowLeft'?-1:1))}});
view.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0||e.target.closest('button'))return;drag={x:e.clientX,id:e.pointerId};view.setPointerCapture(e.pointerId)});
view.addEventListener('pointermove',e=>{if(drag&&Math.abs(e.clientX-drag.x)>10)blockedClick=true});
function endDrag(e,cancel=false){if(!drag)return;const delta=e.clientX-drag.x;drag=null;if(!cancel&&Math.abs(delta)>50)go(active+(delta<0?1:-1));if(blockedClick)setTimeout(()=>blockedClick=false,0);}
view.addEventListener('pointerup',e=>endDrag(e));view.addEventListener('pointercancel',e=>endDrag(e,true));view.addEventListener('lostpointercapture',e=>endDrag(e,true));
wide.addEventListener('change',()=>go(active,true));let lastWidth=view.clientWidth;window.addEventListener('resize',()=>{if(view.clientWidth!==lastWidth){lastWidth=view.clientWidth;go(active,true)}});requestAnimationFrame(()=>go(1,true));
})();
