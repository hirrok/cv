/* One short, local list drives the proof, PDF, clipboard and editable inquiry. */
const Delivery = (() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const plan=get('plan'), add=get('add'), view=get('viewPlan');
  const stash='hk.cutting-room.v1';
  let saved=[], current, pause, recall, pdf, text='';
  const count=()=>saved.length+' cut'+(saved.length===1?'':'s');
  const ids=()=>saved.map(c=>c.key).join('.');
  const has=c=>saved.some(item=>item.key===c.key);
  const node=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;return el};
  function notes(){
    const needs=[...new Set(saved.map(c=>c.need.toLowerCase()))];
    const items=needs.length===1?needs[0]:needs.slice(0,-1).join(', ')+(needs.length>2?',':'')+' and '+needs.at(-1);
    return [
      'Share your audience, brand guide and deadline. Confirm the '+items+'.',
      'Approve the framing, opening shot and last line on each screen. Review the sound mix.',
      'Deliver one H.264 MP4 per cut at 24 fps with stereo sound. Sizes are for proposed masters.'
    ];
  }
  function lines(c){
    return [c.ratio+' '+c.orientation+' / '+c.length+'s / '+c.first+' first',
      c.goal+' / “'+c.line+'”',c.size+' px / '+c.placement];
  }
  // One A4 sheet. Only bounded, built-in labels enter the PDF. All content is ASCII
  // after conversion, so byte offsets remain exact without a font or PDF service.
  function makePDF(rows,requirements) {
    const dark='.125 .10 .09', cream='.99 .957 .875', gold='.931 .751 .462', rust='.52 .248 .122', ink='.285 .18 .12';
    const tidy=x=>String(x).replaceAll('×','x').replace(/[“”]/g,'"').replace(/[^ -~]/g,' ').replace(/[\\()]/g,'\\$&');
    const draw=[];
    function rect(x,y,w,h,fill){draw.push(fill+' rg '+x+' '+(842-y-h)+' '+w+' '+h+' re f')}
    function type(x,y,size,font,color,str){
      draw.push('BT '+color+' rg /F'+font+' '+size+' Tf '+x+' '+(842-y)+' Td ('+tidy(str)+') Tj ET');
    }
    rect(0,0,595,842,cream);rect(0,0,595,133,dark);rect(0,132,595,3,gold);
    type(36,35,10,2,gold,'HIRRO KUIZON   /   MEDIA LAB                                      THE CUTTING ROOM');
    type(34,81,33,1,cream,'Campaign delivery plan');
    type(36,109,11,3,gold,'Last Boat Home    /    Fictional ferry campaign    /    '+count());
    // A setting sun and the Tala Bay horizon.
    draw.push(gold+' RG 2 w 466 765 m 466 805 526 805 526 765 c S');
    for(let k=0;k<3;k++)draw.push('451 '+(762-k*8)+' m 469 '+(754-k*8)+' 483 '+(770-k*8)+' 501 '+(762-k*8)+' c 519 '+(754-k*8)+' 528 '+(770-k*8)+' 545 '+(762-k*8)+' c S');
    type(36,162,10,2,rust,'DELIVERY LIST   /   PROPOSED MASTERS');rect(36,172,523,1,rust);
    const h=rows.length<5?79:61;
    let y=173;
    for(const [i,c] of rows.entries()){
      const [desc,msg,size]=lines(c);
      type(36,y+22,13,2,rust,'0'+(i+1));
      type(72,y+22,17,1,dark,desc);
      type(72,y+38,11,3,ink,msg);
      type(72,y+52,10,2,ink,size);
      if(h>61)type(72,y+66,10,2,rust,c.strip.map(s=>s.name).join(' > '));
      y+=h;rect(36,y,523,.5,'.68 .55 .38');
    }
    y+=31;type(36,y,20,1,dark,'Production requirements');
    for(const [i,r] of requirements.entries()){
      type(36,y+=23,10,2,rust,'0'+(i+1));
      let line='';
      for(const word of r.split(' ')){
        if((line+word).length>85){type(63,y,11,3,ink,line);line='';y+=14}
        line+=word+' ';
      }
      type(63,y,11,3,ink,line);
    }
    if (rows.length<4) {
      y+=40;
      type(36,y,20,1,dark,'Edit points');
      type(325,y,9,2,rust,'SHOT STARTS   /   SECONDS + FRAMES AT 24 FPS');
      for(const [i,c] of rows.entries()){
        rect(36,y+11,523,.5,'.68 .55 .38');
        type(36,y+44,13,2,rust,'0'+(i+1));
        const step=487/c.strip.length;
        for(const [k,s] of c.strip.entries()){
          const x=72+step*k;
          const stamp=[Math.floor(s.start/24),s.start%24].map(n=>String(n).padStart(2,'0')).join(':');
          type(x,y+34,10,2,rust,stamp);
          type(x,y+49,12,3,ink,s.name);
        }
        y+=53;
      }
    }
    rect(36,746,523,1,rust);
    type(36,771,12,1,dark,'Have a campaign in mind? Send this plan with your brief.');
    type(36,794,10,2,rust,'hirro.kuizon@gmail.com                       hirrok.github.io/cv/media-lab.html');
    const content=draw.join('\n')+'\n';
    const objects=[
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>',
      ...['Times-Roman','Courier','Helvetica'].map(font=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+font+' >>'),
      '<< /Length '+content.length+' >>\nstream\n'+content+'endstream'
    ];
    let doc='%PDF-1.4\n', offsets='0000000000 65535 f \n';
    objects.forEach((obj,i)=>{
      offsets+=String(doc.length).padStart(10,'0')+' 00000 n \n';
      doc+=(i+1)+' 0 obj\n'+obj+'\nendobj\n';
    });
    const start=doc.length, size=objects.length+1;
    doc+='xref\n0 '+size+'\n'+offsets+'trailer\n<< /Root 1 0 R /Size '+size+' >>\nstartxref\n'+start+'\n%%EOF\n';
    return new Blob([doc],{type:'application/pdf'});
  }
  function persist(){
    try {sessionStorage.setItem(stash,ids())}catch{/* Storage can be disabled on a private tab. */}
    update(current);
  }
  function update(item){
    current=item;
    view.hidden=!saved.length || has(current);
    view.textContent='Plan ('+saved.length+')';
    add.querySelector('span').textContent=has(current)?'View plan ('+saved.length+')':saved.length>=Campaign.limit?'Manage cuts':'Add cut to plan';
    if(saved.length>=Campaign.limit)view.hidden=true;
  }
  function render(extra='') {
    const requirements=notes();
    get('summary').textContent=extra||count()+' · Select a cut to preview it.';
    get('list').replaceChildren();
    for(const [i,c] of saved.entries()){
      const row=node('div',''), select=node('button',''), remove=node('button','');
      row.className='item';
      select.className='recall';
      select.append(node('strong',c.ratio+' · '+c.length+'s · '+c.first+' first'),
        node('span',c.goal+' · “'+c.line+'”'),node('br',''),node('span',c.size+' px · '+c.orientation));
      select.setAttribute('aria-label','Preview cut '+(i+1)+', '+lines(c).join(', '));
      select.onclick=()=>{plan.close();recall(c);get('run').focus()};
      remove.className='remove';remove.textContent='×';
      remove.setAttribute('aria-label','Remove cut '+(i+1));
      remove.onclick=()=>{
        saved.splice(i,1);persist();
        if(!saved.length){plan.close();add.focus();return}
        render();
        get('list').children[Math.min(i,saved.length-1)].querySelector('.remove').focus();
      };
      row.append(select,remove);get('list').append(row);
    }
    get('needs').replaceChildren(node('strong','Production requirements'),...requirements.map(s=>node('p',s)));
    get('another').hidden=saved.length>=Campaign.limit;
    get('manual').hidden=true;
    get('notice').textContent='';
    text=['Campaign delivery plan','Hirro Kuizon / Media Lab','Last Boat Home · Fictional ferry campaign','',
      ...saved.flatMap((c,i)=>['0'+(i+1)+' · '+lines(c).join('\n'),'']),
      'Production requirements',...requirements,'','hirro.kuizon@gmail.com'].join('\n');
    if(pdf)URL.revokeObjectURL(pdf);
    pdf=URL.createObjectURL(makePDF(saved,requirements));
    get('save').href=pdf;
    get('quote').href='work.html?service=production&pilot=edit&cuts='+ids()+'#brief';
  }
  function open(append){
    pause();
    let warning='';
    if(append && !has(current)){
      if(saved.length<Campaign.limit){saved.push(current);persist()}
      else warning='Six cuts saved. Remove one, then add your new cut.';
    }
    render(warning);
    plan.showModal();
    plan.scrollTop=0;
  }
  function init(stop,choose) {
    pause=stop;recall=choose;
    try{saved=Campaign.read(sessionStorage.getItem(stash))}catch{}
    add.onclick=()=>open(true);
    view.onclick=()=>open(false);
    get('closePlan').onclick=()=>plan.close();
    get('another').onclick=()=>{
      plan.close();
      const next=get('choices').querySelector('input[name=format]:checked');
      next.focus({preventScroll:true});
      get('desk').scrollIntoView({block:'start'});
    };
    get('copy').onclick=async()=>{
      const body=text;
      try{
        await navigator.clipboard.writeText(body);
        if(body!==text)return;
        get('manual').hidden=true;
        get('notice').textContent='Plan copied.';
      }catch{
        const box=get('manual');
        box.hidden=false;box.value=text;box.focus();box.select();
        get('notice').textContent='Copy the selected plan.';
      }
    };
    plan.addEventListener('close',()=>{if(view.hidden && document.activeElement===document.body)add.focus()});
  }
  return {init,update};
})();
