/* Same closed vocabulary for the edit desk, the delivery sheet and the inquiry.
   An edit ID encodes format, running time, opening and sign-off. */
const Campaign = (() => {
  'use strict';
  const formats = {
    w: ['wide', '16:9', 'Landscape', '1920 × 1080', 'Website or widescreen player'],
    v: ['tall', '9:16', 'Vertical', '1080 × 1920', 'Full-screen phone placement'],
    s: ['square', '1:1', 'Square', '1080 × 1080', 'Square feed placement']
  };
  const endings = {
    r: ['Awareness', 'Home by sundown.', 'Brand line and logo'],
    c: ['Consideration', 'See sailing times.', 'Schedule or details page'],
    b: ['Booking', 'Book your crossing.', 'Offer and booking link']
  };
  const limit = 6;
  function edit(key) {
    const match = /^([wvs])(6|15)([mt])([rcb])$/.exec(key);
    if (!match) return null;
    const [,format,length,hook,message] = match;
    const [gate,ratio,orientation,size,placement] = formats[format];
    const [goal,line,need] = endings[message];
    const first = hook === 'm' ? 'Traveler' : 'Ticket';
    const frames = length === '6' ? [30,30,36,48] : [60,60,80,68,92];
    const parts = [['Ticket',0],['Glance',1],['Ferry',2],['On deck',3],['End card',4+'rcb'.indexOf(message)]];
    if (hook === 'm') [parts[0],parts[1]] = [parts[1],parts[0]];
    if (length === '6') parts.splice(3,1);
    let frame = 0;
    const strip = parts.map(([name,still],i)=>{
      const start = frame;
      frame += frames[i];
      return {name,still,start,stop:frame};
    });
    return {key,format,length,hook,message,gate,ratio,orientation,size,placement,goal,line,need,first,strip};
  }
  function read(code) {
    if (!code || code.length > 6*limit-1) return [];
    const ids = code.split('.');
    if (ids.length > limit || new Set(ids).size !== ids.length) return [];
    const cuts = ids.map(edit);
    return cuts.every(Boolean) ? cuts : [];
  }
  function inquiry(params) {
    if (params.get('service') !== 'production' || params.get('pilot') !== 'edit' ||
        ['service','pilot','cuts'].some(k=>params.getAll(k).length!==1)) return null;
    const cuts = read(params.get('cuts'));
    if (!cuts.length) return null;
    const rows = cuts.map(x=>x.ratio+' / '+x.length+'s / '+x.first+' first / '+x.goal+' / '+x.line);
    return {
      key:'edit-'+params.get('cuts'), label:'Media Lab · The Cutting Room',
      seed:['Please quote an animated campaign for my brand, based on Last Boat Home.',
        'Reference cuts',...rows,'','Brand, audience and offer: '].join('\n')
    };
  }
  return {edit,read,limit,inquiry};
})();
