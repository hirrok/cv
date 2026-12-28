// Keep long worksheets on the device. The email still has a useful standalone
// request. Always derive the summary from the current (possibly edited) text.
const BriefMail = (() => {
  function clean(text){
    return String(text).replace(/[\uD800-\uDFFF]/gu,'\uFFFD');
  }
  function draft(recipient,subject,body,summary){
    const link = recipient+'?subject='+encodeURIComponent(clean(subject))+'&body=';
    const full = link+encodeURIComponent(clean(body));
    if(full.length <= 1800)return {href:full,short:false};
    let text = clean(summary).trim();
    const room = 1800-link.length;
    if(encodeURIComponent(text).length > room){
      // A single very long line (including unspaced text) may still exceed the
      // app limit. Prefer a complete line or word. Leave the full copy intact.
      let part = '', size = 0;
      for (const char of text) {
        size += encodeURIComponent(char).length;
        if (size > room - 9) break;
        part += char;
      }
      const stop = Math.max(part.lastIndexOf(' '),part.lastIndexOf('\n'));
      text = (stop > part.length * .65 ? part.slice(0,stop) : part).trimEnd()+'…';
    }
    return {href:link+encodeURIComponent(text),short:true};
  }
  function worksheet(recipient,subject,greeting,text,cut){
    const edited = text.trim();
    const overview = edited.split(cut)[0].trim() || edited;
    return draft(recipient,subject,greeting+edited,greeting+overview);
  }
  return {draft,worksheet};
})();
if (typeof module === 'object') module.exports = BriefMail;
