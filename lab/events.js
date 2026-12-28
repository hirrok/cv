/* Count actions in this tab, without recording text, money, page URLs or visitor IDs.
   A site owner can connect an aggregate counter to the hk-lab event at deployment. */
const LabEvents = (() => {
  const labels = {film:'01 Video QA',leads:'02 Leads',search:'03 Search',pre:'04 Pre-production',campaign:'05 Campaign',payback:'06 Payback'};
  const phases = ['open','complete','save','brief','draft','copy'];
  const key='hk.lab.totals.v1';
  // Leave blank until the site owner connects their own counter.
  const counter='';
  function aggregate(name){
    if(!counter || location.origin!=='https://hirrok.github.io' || !location.pathname.startsWith('/cv/'))return;
    if(navigator.globalPrivacyControl || navigator.doNotTrack==='1')return;
    fetch(counter,{method:'POST',body:name,credentials:'omit',referrerPolicy:'no-referrer',
      keepalive:true,redirect:'error'}).catch(()=>{});
  }
  let cache={};
  function read() {
    try {const data=JSON.parse(sessionStorage.getItem(key)); if(data && typeof data==='object')cache=data;}catch{}
    return cache;
  }
  function count(pilot,action){
    if(!Object.hasOwn(labels,pilot)||!phases.includes(action))return;
    const totals=read(), name=pilot+'.'+action;
    totals[name]=(Number.isSafeInteger(totals[name])?totals[name]:0)+1;
    try{sessionStorage.setItem(key,JSON.stringify(totals));}catch{}
    aggregate(name);
    document.dispatchEvent(new CustomEvent('hk-lab',{detail:{pilot,action}}));
  }
  function report(){
    const data=read();
    return ['This tab · Action counts','Opened / Completed / Saved / Brief / Email draft / Copied',
      ...Object.entries(labels).map(([code,label])=>label+'   '+phases.map(p=>Number(data[code+'.'+p])||0).join(' / ')),
      'Draft clicks and copies indicate intent. Only a received inquiry confirms a lead.'].join('\n');
  }
  return {count,report,labels:Object.freeze(labels)};
})();
