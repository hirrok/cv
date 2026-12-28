(function(root){
  'use strict';
  const places = {
    bay:['The bay','An outrigger moored beneath the villas.','Wide · 24 mm','Open water and a slow wash against the pier.'],
    key:['The key','A brass key on a timber desk. Keep 07 legible.','Detail · 85 mm','A brass key settles on timber.'],
    room:['The room','Open doors frame the sea beyond the linen.','Interior · 35 mm','A passing breeze through the doors.'],
    sundown:['Sundown','Two cold glasses on the rail at sunset.','Close · 65 mm','Ice shifts above the water.']
  };
  const cuts=[
    [['bay','Across the bay.'],['room','Above the tide.'],['sundown','Check weekend dates']],
    [['key','Room 07.'],['room','Yours until noon.'],['bay','Ask for Room 07']],
    [['sundown','Two nights for two.'],['bay','Come over Friday.'],['room','Book the weekend']]
  ];
  function shot(time){
    return Math.max(0,Math.min(2,Math.floor(time/3)));
  }
  function storyboard(ad,location){
    const note = location==='window'?'Stage the key by the lobby window. Match the light from the left.':
      'Stage the key at check-in on dark timber. Remove all guest information.';
    // Only the hero insert needs reshooting. Other shots are cleared library plates.
    return cuts[ad].map(([id,line],n)=>{
      const [title,body,lens,sound]=places[id];
      const setup=id==='key'?note:'Use the cleared '+title.toLowerCase()+' shot.';
      return {id,title,body,line:(n===2?'Isla House · ':'')+line,setup,lens,sound,seconds:'0'+(3*n)+'–0'+(3*n+3)+' s'};
    });
  }
  const api={places,cuts,shot,storyboard};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.IslaCuts=api;
})(globalThis);
