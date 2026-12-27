(()=>{'use strict';
const JOURNAL=[
  {
    "title": "Ibig Sabihin",
    "body": "<p><em>How much of a story fits in <span lang=\"fil\">“wala”</span>?</em></p>\n<p>Picture this. A friend is halfway through a story when your phone lights up. You glance down. By the time you look up, your friend has stopped talking.</p>\n<p lang=\"fil\">“Teka, ano nga ulit ’yung sinasabi mo?”</p>\n<p lang=\"fil\">“Wala. Mamaya na lang.”</p>\n<p><i>Nothing. Maybe later.</i> A second ago, there was a whole story.</p>"
  },
  {
    "title": "Around the fire",
    "body": "<p>I host <i lang=\"fil\">Ibig Sabihin</i>, a podcast of personal essays and conversations in Filipino and English. Two episodes come to mind when I think about that unfinished story.</p>\n<p>In <cite>We Have Traded The Campfire For The Phone Screen</cite>, I ask what changes when we each have a little fire of our own. We can sit shoulder to shoulder and spend the evening looking at entirely different things.</p>\n<p>Listen at <strong>15:23</strong> for the pull of the feed. At <strong>24:25</strong>, the question changes. What can a shared ritual do for a group of people?</p>\n<p><a href=\"https://podcasts.apple.com/ph/podcast/we-have-traded-the-campfire-for-the-phone-screen/id1696273985?i=1000687277584\">Listen to the campfire episode ↗</a></p>"
  },
  {
    "title": "An old LAN party",
    "body": "<p>I met Andy Valero at a League of Legends LAN party. Years later, we sat down for a conversation about his journey from Tondo to the U.S. Army.</p>\n<p>That first detail complicates my little campfire story. Andy and I met because of a screen. Put a few computers in the same room and suddenly you have a reason to pull up a chair beside someone you’ve never met.</p>\n<p><a href=\"https://podcasts.apple.com/ph/podcast/ibig-sabihin-podcast-kasama-si-andy-valero-us-army/id1696273985?i=1000637603661\">Listen to the conversation with Andy ↗</a></p>"
  },
  {
    "title": "Where were we?",
    "body": "<p>There’s a difference between asking someone to repeat a story and giving them a place to pick it back up.</p>\n<p lang=\"fil\">“Sabi mo, pagdating mo sa bahay, bukas na ’yung pinto. Tapos?”</p>\n<p><i>You said the door was already open when you got home. What happened next?</i></p>\n<p>That’s the part I’d like to get right behind a microphone, too. Remember the last detail. Give it back. Leave a little room for the answer.</p>\n<p><a href=\"https://podcasts.apple.com/ph/podcast/ibig-sabihin/id1696273985\">Listen on Apple Podcasts ↗</a></p>"
  }
];
const CAREER=[
 {
  "title": "Hirro Mac Joseph Kuizon",
  "body": "<p>Content, growth &amp; AI-assisted creative production</p><p>Philippines · Remote · Part-time, contract and fractional engagements</p><p>Six years supporting NVIDIA GeForce Philippines through First Tier Brands. I turn business knowledge into content, communities and repeatable operations, from research and production through review, publishing and measurement.</p><h4>What I can own</h4><ul><li>Editorial planning, briefs, community programs and creator coordination.</li><li>Campaign tracking, approvals, website updates and performance reporting.</li><li>AI-assisted production workflows, source verification, quality assurance and human approval before release.</li></ul>"
 },
 {
  "title": "2023 – present",
  "body": "<p><strong>Independent digital marketing, content and AI-assisted production</strong></p><p>Client and independent work: SEO content, reporting, website maintenance, media production and AI-assisted operating workflows.</p><ul><li>Commercial AI-assisted video production, 2026 (ongoing): creative lead and workflow engineer, coordinating production workflows and creative quality assurance. Client confidential.</li><li>RECON Plumbing NSW, March 2025 – June 2026: connected field-job knowledge with useful web content, search analysis and owner reporting.</li><li>Podcast production support, 2025: long-form editing and repurposing with Descript; audio mastering with Auphonic.</li><li>Independent AI systems work, 2026: research, production, web publishing, QA, analytics and recurring monitoring with human review at release.</li></ul>"
 },
 {
  "title": "2023 – 2024",
  "body": "<p><strong>Virtual Assistant — AML Compliance</strong></p><p>Remote administrative and documentation support for cryptocurrency-related compliance audits.</p>"
 },
 {
  "title": "June 2017 – 2023",
  "body": "<p><strong>NVIDIA GeForce Philippines</strong> · Social Media &amp; Community Manager, contracted via First Tier Brands.</p><p>Community and editorial programs, UGC, contributor rewards, seasonal activations and product-launch discussions. Coordinated influencer relationships, agency discussions, product seeding, publishing approvals and post-campaign reporting.</p><p>Supported TNC Dayo Series partner onboarding and field execution with Vertux, ASUS ROG and MSI across relevant event legs. Prepared monthly performance reports and quarterly KPI proposals for agency and NVIDIA stakeholder review.</p><p><a href=\"case-studies/nvidia-geforce-ph.html\">Documented NVIDIA case study →</a></p>"
 },
 {
  "title": "2013 – June 2017",
  "body": "<p><strong>Rumble Royale</strong> · Co-founder &amp; Marketing Head.</p><p>Co-founded a Philippine gaming community and led marketing, content, community development and partner acquisition during its founding community and events period.</p><p>Related coverage: <a href=\"https://esports.inquirer.net/11989/watch-the-world-championship-finals-of-league-of-legends-at-sm-north-edsa-on-halloween\">2015 Worlds viewing party — Inquirer Esports</a> · <a href=\"https://www.facebook.com/PotatoTornadoYuuko/posts/saving-the-best-event-post-for-last-huwaaaw-xdokay-so-lemme-get-this-straighti-t/682101621942128/\">2016 event recap — Yuuko Ishikawa</a>.</p>"
 },
 {
  "title": "Selected work · 2016",
  "body": "<p><strong>ImagineOT / Imagine Therapies</strong> · Website &amp; marketing support.</p><p>Coordinated website content and brand assets with the team and supported WordPress-related work.</p>"
 },
 {
  "title": "Capabilities &amp; tools",
  "body": "<p><strong>Content &amp; growth:</strong> editorial planning, community programs, creator coordination, SEO, campaign reporting and website maintenance.</p><p><strong>AI systems:</strong> agent-assisted research and production, workflow architecture, QA gates, web publishing, recurring monitoring, lightweight web tools, Google Apps Script, HTML/CSS and GitHub Pages.</p><p><strong>Production:</strong> podcast support, media editing, content repurposing, publishing workflows, Descript, Auphonic, Adobe Express and Canva.</p>"
 }
];
const CASES=[
 {
  "title": "NVIDIA GeForce Philippines",
  "short": "NVIDIA",
  "meta": "Social Media &amp; Community Manager · June 2017 – 2023 · via First Tier Brands",
  "body": "<p>Managed social and community programs, creator relationships, product seeding, local campaigns and reporting.</p><ul><li>Coordinated partner onboarding for the TNC Dayo Series, including Vertux, ASUS ROG and MSI across relevant event legs.</li><li>Executed on-location community broadcasts and product-launch discussions; handed off ongoing creator-seeding work.</li><li>Prepared performance reports and quarterly KPIs for agency and NVIDIA stakeholder review.</li></ul><p>Related coverage: <a href=\"https://www.youtube.com/watch?v=lvDoEevZUSg\">GeForce demo — Orange Magazine TV</a> · <a href=\"https://www.facebook.com/groups/GeForceCommunityPH/posts/5255547787881732/\">12 Gifts of Christmas — Facebook community post</a>.</p>",
  "metrics": [
   [
    "51K → 224.5K",
    "Facebook audience"
   ],
   [
    "30K → 135K",
    "Community members"
   ],
   [
    "22K",
    "Instagram audience"
   ]
  ],
  "note": "Reported channel growth during my tenure; figures are not independently audited or solely attributable to my work. Linked coverage is third-party.",
  "link": "case-studies/nvidia-geforce-ph.html"
 },
 {
  "title": "RECON Plumbing NSW",
  "short": "RECON Plumbing",
  "meta": "Growth &amp; content operations · March 2025 – June 2026",
  "body": "<p>Connected completed field jobs with useful website content, search analysis and owner reporting for a commercial plumbing business in Sydney.</p><p>Field capture · Editorial planning · Search reporting.</p>",
  "metrics": [
   [
    "639",
    "Search clicks"
   ],
   [
    "47,814",
    "Search impressions"
   ],
   [
    "1.34%",
    "Click-through rate"
   ]
  ],
  "note": "Historical Search Console data compiled in June 2026. These figures do not measure attributable revenue.",
  "link": "case-studies/recon-plumbing.html"
 },
 {
  "title": "Silent office animation",
  "short": "Media Lab",
  "meta": "Media Lab · Independent short",
  "body": "<p>An independent animated story about preserving institutional knowledge when an experienced employee retires.</p>",
  "metrics": [],
  "note": "The original footage is unchanged.",
  "link": "production.html",
  "cover": "workshop/office-scene.jpg",
  "video": "workshop/kt02-excerpt.mp4"
 },
 {
  "title": "Independent AI systems operations",
  "short": "AI systems",
  "meta": "2026 · Independent operator-built workflows",
  "body": "<p>Built and operated AI-assisted workflows for research, scripting, media production, web publishing, QA, analytics and recurring operational work.</p><ul><li>Structured multi-stage workflows from research through production, scheduling and post-publication measurement.</li><li>Used agents and code-assisted tooling to update web properties, produce operational artifacts and reduce repetitive work.</li><li>Retained human approval at consequential release points; used automation for reversible research, transformation, checking and monitoring.</li></ul>",
  "metrics": [],
  "note": "Independent work rather than a client engagement. The systems demonstrations use fictional data.",
  "link": "systems-lab.html"
 },
 {
  "title": "Podcast production support",
  "short": "Podcast production",
  "meta": "Selected freelance work · 2025",
  "body": "<p>Supported podcast production and media editing with Descript for editing and repurposing long-form content, and Auphonic for audio mastering.</p>",
  "metrics": [],
  "note": "Client production work, separate from my personal Ibig Sabihin podcast. Samples are withheld for confidentiality.",
  "link": "cv.html"
 }
];
const SYSTEMS=[
 [
  "Growth Operations Command Center",
  "growth-operations-command-center.html",
  "Run a fictional operating week across leads, content, approvals, machine-prepared drafts and a human decision log — no external AI dependency."
 ],
 [
  "Opportunity Intelligence",
  "opportunity-intelligence.html",
  "Turn observable business conditions into a transparent priority map across six operating dimensions."
 ],
 [
  "Automation Value Model",
  "roi-estimator.html",
  "Compare low, base and high recovery assumptions, separating capacity value, savings and operating cost."
 ],
 [
  "Automation Workflow Trace",
  "automation-workflow-trace.html",
  "Trace a simulated lead through intake, normalization, scoring, failure handling and an explicit human release gate."
 ]
];
const NAMES={journal:'Field journal',cv:'Typewritten career record',work:'Case files',lab:'Systems terminal',contact:'Correspondence'};
const limits={journal:JOURNAL.length,cv:CAREER.length,work:CASES.length};
const legacyHashes=new Set(['#case-studies','#work','#nvidia','#experience','#tools','#contact']);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const initial=()=>({journal:0,cv:0,work:0,projector:false,powered:false,gate:0,envelope:false});
function transition(s,action){const n={...s};if(/^work-pick-[0-9]+$/.test(action)){n.work=clamp(Number(action.slice(10)),0,limits.work-1);n.projector=false;return n}switch(action){
 case 'journal-next':case 'journal-prev':case 'cv-next':case 'cv-prev':case 'work-next':case 'work-prev':{const [key,dir]=action.split('-');n[key]=clamp(n[key]+(dir==='next'?1:-1),0,limits[key]-1);if(key==='work'&&n[key]!==s[key])n.projector=false;break;}
 case 'projector':n.projector=!n.projector;break;
 case 'power':n.powered=!n.powered;n.gate=0;break;
 case 'gate-next':if(n.powered)n.gate=clamp(n.gate+1,0,3);break;
 case 'gate-reset':n.gate=0;break;
 case 'envelope':n.envelope=!n.envelope;break;
 }return n}
function legacyTarget(hash){return legacyHashes.has(hash)?'classic.html'+hash:null}
function stationIndex(scroll,width){return width>0?clamp(Math.round(scroll/width),0,2):1}
if(typeof module!=='undefined'&&module.exports){module.exports={initial,transition,legacyTarget,stationIndex,limits,JOURNAL,CAREER,CASES,SYSTEMS};return;}
const $=id=>document.getElementById(id);
const redirect=legacyTarget(location.hash);if(redirect){location.replace(redirect);return;}
addEventListener('hashchange',()=>{const target=legacyTarget(location.hash);if(target)location.replace(target)});
const dialog=$('inspector'),content=$('object-content');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let state=initial(),key=null,lastFocus=null,paperDrag=null,suppressActionClick=false,soundEnabled=false,audioContext=null;
// Procedural, non-musical sound effects. No asset or network requests. Only user opt-in starts audio.
function sfx(action){if(!soundEnabled)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;audioContext=audioContext||new Audio();const ctx=audioContext;if(ctx.state==='suspended')ctx.resume().catch(()=>{});const t=ctx.currentTime;const g=ctx.createGain();g.connect(ctx.destination);const paper=/journal|work-|envelope/.test(action);const type=/cv-/.test(action);const dur=paper?.13:type?.045:.17;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(paper?.055:.075,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);if(paper||type){const b=ctx.createBuffer(1,Math.max(1,Math.floor(ctx.sampleRate*dur)),ctx.sampleRate),samples=b.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.pow(1-i/samples.length,2);const src=ctx.createBufferSource();src.buffer=b;const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=type?1300:650;filter.Q.value=.65;src.connect(filter);filter.connect(g);src.start(t);src.stop(t+dur)}else{const o=ctx.createOscillator();o.type='triangle';o.frequency.setValueAtTime(action==='projector'?75:180,t);o.frequency.exponentialRampToValueAtTime(action==='projector'?62:92,t+dur);o.connect(g);o.start(t);o.stop(t+dur)}}catch{/* unsupported audio does not block interaction */}}
const soundButton=$('sound-toggle');soundButton.onclick=()=>{if(!window.AudioContext&&!window.webkitAudioContext){soundButton.textContent='Sound unavailable';soundButton.disabled=true;return}soundEnabled=!soundEnabled;soundButton.setAttribute('aria-pressed',String(soundEnabled));soundButton.setAttribute('aria-label',soundEnabled?'Mute workshop sounds':'Enable optional workshop sounds');soundButton.textContent=soundEnabled?'Sound on':'Sound off';if(soundEnabled)sfx('power');else if(audioContext)audioContext.suspend().catch(()=>{});};
const btn=(action,label,disabled=false,cls='')=>'<button type="button" class="'+cls+'" data-action="'+action+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
function hero(name,action,label,disabled=false){
let overlay='';
if(name==='journal')overlay='<div class="photo-ink journal-ink"><strong>'+JOURNAL[state.journal].title+'</strong></div>';
if(name==='cv')overlay='<div class="photo-ink typed-ink"><strong>'+CAREER[state.cv].title+'</strong></div>';
if(name==='lab'&&state.powered)overlay='<div class="screen-glow"><strong>LOCAL SYSTEMS</strong><small>'+gates[state.gate][0]+'</small><span class="cursor">▌</span></div>';
if(name==='projector')overlay='<div class="projector-screen"><strong>'+CASES[state.work].title+'</strong></div>';
if(name==='contact'&&state.envelope)overlay='<div class="envelope-card"><strong>HIRRO KUIZON</strong><small>Content &amp; creative production</small></div>';
return '<div class="object-view '+name+'"><button type="button" class="object-photo physical-trigger" data-action="'+action+'" aria-label="'+label+'"'+(disabled?' disabled':'')+'><span aria-hidden="true" class="object-square">'+overlay.replaceAll('<div','<span').replaceAll('</div>','</span>')+'</span><span class="object-verb">'+label+'</span></button></div>'}
function controlsFor(k){return '<div class="paper-controls">'+btn(k+'-prev','← Previous',state[k]===0)+'<span class="meta">'+(state[k]+1)+' / '+limits[k]+'</span>'+btn(k+'-next','Next →',state[k]===limits[k]-1)+'</div>'}
function turnControl(k){
 const last=state[k]===limits[k]-1;
 const action=last?'prev':'next';
 const noun=k==='work'?'record':'page';
 const verb={work:'change record',cv:'feed the paper',journal:'turn the page'}[k];
 const label='Drag to '+verb+' or tap for '+(last?'previous ':'next ')+noun;
 return '<button type="button" class="drag-strip" data-drag="'+k+'" data-action="'+k+'-'+action+'" aria-label="'+label+'">↔ Drag to '+verb+'</button>';
}
function paper(k,entry){
 const journal=k==='journal';
 const name=journal?'Field journal':'Career record';
 const kind=journal?'journal-paper':'type-paper';
 const links=journal?'':'<p><a href="cv.html">Complete CV →</a> · <a href="Hirro-Kuizon-Content-SEO-AI-Ops-CV-2026.pdf" download>PDF</a></p>';
 return '<div class="object-content artifact"><h2 id="object-title" class="sr-only">'+name+'</h2>'+
   '<article class="paper-document '+kind+'" id="physical-paper">'+turnControl(k)+
   '<h3>'+entry.title+'</h3>'+entry.body+'</article>'+controlsFor(k)+links+'</div>';
}
function caseCard(){const c=CASES[state.work];const chooser='<label class="record-picker">Choose case <select id="case-picker" aria-label="Choose case">'+CASES.map((item,i)=>'<option value="'+i+'"'+(i===state.work?' selected':'')+'>'+item.short+'</option>').join('')+'</select></label>';let metrics=c.metrics.length?'<div class="metric-grid">'+c.metrics.map(m=>'<div><strong>'+m[0]+'</strong><small>'+m[1]+'</small></div>').join('')+'</div>':'';
const artifact=c.cover?(state.projector?'<figure class="film-proof"><video controls playsinline muted preload="none" poster="'+c.cover+'" src="'+c.video+'" aria-label="Silent 20-second English-subtitled animation excerpt"></video><figcaption>20-second silent excerpt with English subtitles.</figcaption></figure>':'<figure class="film-proof"><img src="'+c.cover+'" alt="A colleague brings a question to the woman behind the desk" loading="lazy"><figcaption>Still from the independent animation.</figcaption></figure>'):'',recordLink=c.link?'<p><a href="'+c.link+'">'+({'case-studies/nvidia-geforce-ph.html':'Read the NVIDIA case study →','case-studies/recon-plumbing.html':'Read the RECON case study →','production.html':'Open the film page →','systems-lab.html':'Explore systems demonstrations →','cv.html':'Read the full CV →'}[c.link]||'Read more →')+'</a></p>':'';
return '<div class="object-content artifact"><h2 id="object-title" class="sr-only">'+(state.projector?'Projection / documented work':'Case files')+ '</h2>'+chooser+'<article id="physical-paper" class="'+(state.projector?'projection':'paper-document')+'">'+turnControl('work')+'<h3>'+c.title+'</h3><p class="meta">'+c.meta+ '</p>'+metrics+c.body+artifact+'<p class="meta">'+c.note+'</p>'+recordLink+(state.projector&&c.media?'<p><a href="'+c.media+'">Watch related public coverage ↗</a></p><p class="meta">External coverage, not presented as a film authored by Hirro.</p>':'')+'</article>'+controlsFor('work')+'</div>'}
const gates=[
 ['STANDBY','Input: fictional campaign draft. No external services connected.','Prepare draft'],
 ['PREPARED','Machine preparation complete. Draft awaits human review.','Approve simulated review'],
 ['APPROVED','Review recorded. Release requires a separate deliberate action.','Simulate release'],
 ['SIMULATED RELEASE','A mock release state is recorded. No real publishing or transmission took place.','Complete']
];
function systemsList(){return '<div class="systems-list">'+SYSTEMS.map(([title,link,desc])=>'<article><h3><a href="'+link+'">'+title+'</a></h3><p>'+desc+'</p></article>').join('')+'<a href="systems-lab.html">Full systems lab &amp; archived experiments →</a><p class="meta">Archived experiments: Lead Qualifier and Content Pillar Architect have live AI calls disabled; Business Scorecard is rule-based.</p></div>'}
function terminal(){const g=gates[state.gate];return '<div class="object-content artifact"><h2 id="object-title" class="sr-only">Systems terminal</h2>'+ (state.powered?'<section class="terminal-sim"><h3>LOCAL CONTROL PANEL</h3><p class="meta">Interactive demonstration / fictional data</p><div class="terminal-status" role="status"><strong>'+g[0]+'</strong><p>'+g[1]+'</p></div><div class="terminal-actions">'+btn('gate-next',g[2],state.gate===3)+btn('gate-reset','Reset')+'</div></section>':'')+systemsList()+'</div>'}
function correspondence(){return '<div class="object-content artifact"><h2 id="object-title" class="sr-only">Correspondence</h2>'+(state.envelope?'<article class="contact-card"><h3>Hirro Kuizon</h3><p>Content, growth &amp; AI-assisted creative production</p><p class="meta">Philippines · Remote · Part-time, contract and fractional engagements</p><p><a href="mailto:hirro.kuizon@gmail.com">hirro.kuizon@gmail.com</a></p><p><a href="https://www.linkedin.com/in/ngirro/">LinkedIn ↗</a> · <a href="cv.html">Read CV →</a></p></article>':'<div class="closed-envelope"><p>A letter waiting to be opened.</p><p>Open the envelope to reveal contact details.</p></div>')+'</div>'}
function renderObject(focusAction,preferPhoto=false){if(!key)return;content.querySelectorAll('video').forEach(v=>v.pause());let body='';
if(key==='journal')body=hero('journal',state.journal===limits.journal-1?'journal-prev':'journal-next',state.journal===limits.journal-1?'Turn back ←':'Turn the page →')+paper('journal',JOURNAL[state.journal]);
if(key==='cv')body=hero('cv',state.cv===limits.cv-1?'cv-prev':'cv-next',state.cv===limits.cv-1?'Roll paper back ←':'Feed the paper →')+paper('cv',CAREER[state.cv]);
if(key==='work')body=hero(state.projector?'projector':'work','projector',state.projector?'Switch projector off':'Switch projector on')+caseCard();
if(key==='lab')body=hero('lab','power',state.powered?'Power off':'Power on')+terminal();
if(key==='contact')body=hero('contact','envelope',state.envelope?'Close envelope':'Open envelope')+correspondence();
content.innerHTML=body;
if(focusAction){const matches=[...content.querySelectorAll('[data-action]')].filter(el=>el.dataset.action===focusAction&&!el.disabled);const next=(preferPhoto?matches.find(el=>el.classList.contains('physical-trigger')):matches.find(el=>!el.classList.contains('physical-trigger')))||matches[0];if(next)next.focus({preventScroll:true});else $('close').focus({preventScroll:true});}
}
function act(action,restore=true){
 const oldFocus=document.activeElement;
 const wasPhoto=oldFocus?.classList.contains('physical-trigger');
 state=transition(state,action);sfx(action);renderObject(restore?action:null,wasPhoto);
 if(!wasPhoto&&/^(journal|cv|work)-(next|prev)$/.test(action)){
   const page=$('physical-paper');
   if(page&&dialog.scrollTop>0)page.scrollIntoView({block:'start',behavior:'auto'});
 }
 if(action==='projector'&&state.projector&&CASES[state.work].video){
   requestAnimationFrame(()=>content.querySelector('video')?.scrollIntoView({
     block:'nearest',behavior:reducedMotion.matches?'auto':'smooth'
   }));
 }
}
function inspect(name,trigger){
 if(!NAMES[name]||typeof dialog.showModal!=='function')return false;
 try{key=name;lastFocus=trigger;$('object-type').textContent=NAMES[name];renderObject();if(!dialog.open)dialog.showModal();}
 catch{key=null;lastFocus=null;return false;}
 dialog.scrollTop=0;$('close').focus();return true;
}
// The close-ups are inserted from the room templates. Keep the native document as a fallback.
$('inspect').addEventListener('click',e=>{
 const link=e.target.closest('[data-object]');
 if(link&&!e.defaultPrevented&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&inspect(link.dataset.object,link))e.preventDefault();
});
$('close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{content.querySelectorAll('video').forEach(v=>v.pause());paperDrag=null;key=null;lastFocus?.focus();lastFocus=null});
dialog.addEventListener('click',e=>{const action=e.target.closest('[data-action]');if(action&&content.contains(action)){if(!suppressActionClick)act(action.dataset.action);return;}if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
content.addEventListener('change',e=>{if(e.target.id==='case-picker'){act('work-pick-'+e.target.value,false);content.querySelector?.('#case-picker')?.focus()}});
content.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-drag]');if(!h||e.button!==0)return;paperDrag={x:e.clientX,key:h.dataset.drag,id:e.pointerId,handle:h};h.setPointerCapture(e.pointerId)});
content.addEventListener('pointermove',e=>{if(!paperDrag)return;const dx=e.clientX-paperDrag.x;const paper=$('physical-paper');if(paper&&Math.abs(dx)>5)paper.style.transform='translateX('+clamp(dx,-60,60)+'px) rotate('+clamp(dx/25,-3,3)+'deg)'});
function finishPaper(e,cancel=false){if(!paperDrag)return;const d=paperDrag;paperDrag=null;const dx=e.clientX-d.x;const paper=$('physical-paper');if(paper)paper.style.transform='';if(!cancel&&Math.abs(dx)>35){suppressActionClick=true;act(d.key+(dx<0?'-next':'-prev'),false);setTimeout(()=>suppressActionClick=false,0)}}
content.addEventListener('pointerup',e=>finishPaper(e));content.addEventListener('pointercancel',e=>finishPaper(e,true));content.addEventListener('lostpointercapture',e=>finishPaper(e,true));
if(typeof dialog.showModal==='function') document.documentElement?.classList.add('interactive-ready');
})();
