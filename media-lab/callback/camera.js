'use strict';
// Coordinates in the painted rooftop, independent of pixel density or orientation.
// This map drives both the artwork and the supervisor's crop tests.
const FieldCamera = (() => {
  const width=1000, height=562.5, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  function unit(name,x) {
    return {name, id:{x:x-44,y:247,w:88,h:38}, seal:{x:x-25,y:310,w:50,h:50}};
  }
  const other=unit('B-21',354), target=unit('B-12',795);
  function view(x=500,y=height/2,z=1) {
    z=clamp(z,1,6);
    const w=750/z,h=height/z;
    return {x:clamp(x-w/2,0,width-w),y:clamp(y-h/2,0,height-h),w,h,z};
  }
  function center(c){return [c.x+c.w/2,c.y+c.h/2]}
  // Keep the touched subject under the pinch centroid while panning.
  function move(c,from,to,ratio=1){
    const next=view(0,0,c.z*ratio);
    return view(c.x+from[0]*c.w+(.5-to[0])*next.w,
                c.y+from[1]*c.h+(.5-to[1])*next.h,next.z);
  }
  const fits=(c,b)=>c.x<=b.x && c.y<=b.y && c.x+c.w>=b.x+b.w && c.y+c.h>=b.y+b.h;
  const intersects=(c,b)=>c.x<b.x+b.w && c.y<b.y+b.h && c.x+c.w>b.x && c.y+c.h>b.y;
  const results={
    wrong:['Wrong unit.','That’s B-21. The ticket says B-12. Pan right and check the digits before taking the shot.'],
    mixed:['Two IDs in the shot.','A second ID is still in the frame. Move closer to B-12 so the seal belongs to just one ID.'],
    id:['Which unit was it?','The B-12 plate is missing or cropped. Leave room above the seal for the whole ID.'],
    seal:['Where’s the seal?','The ID is clear. Without the full orange seal below it, dispatch can’t verify the work. Pull back a little.'],
    wide:['Too far away.','B-12 and the seal are in view, but the ID is too small to verify. Zoom in until the plate fills at least a sixth of the frame.'],
    empty:['No usable evidence.','The photo needs the whole B-12 plate and its orange seal together. Reset the view and look on the right.'],
    clear:['You’re heading home.','Dispatch can read B-12 and verify its seal in the same shot. Ticket closed. You saved a return trip.']
  };
  function grade(c){
    const id=fits(c,target.id),seal=fits(c,target.seal);
    if(fits(c,other.id) && !id)return 'wrong';
    if(id && intersects(c,other.id))return 'mixed';
    if(!id && (seal||intersects(c,target.id)||intersects(c,target.seal)))return 'id';
    if(!id)return 'empty';
    if(!seal)return 'seal';
    if(target.id.w/c.w<1/6)return 'wide';
    return 'clear';
  }
  function describe(c){
    return [other,target].filter(u=>fits(c,u.id)).map(u=>u.name+(fits(c,u.seal)?' and seal':' only')).join(', ') || 'No complete ID visible';
  }
  function paintLabels(ctx,before) {
    for(const u of [other,target]){
      const {x,y,w,h}=u.id;
      ctx.save();
      ctx.translate(x,y);
      ctx.shadowColor='#31160488';ctx.shadowOffsetY=3;ctx.shadowBlur=5;
      ctx.fillStyle='#222f36';ctx.fillRect(0,0,w,h);
      ctx.shadowColor='transparent';
      ctx.strokeStyle='#fff0bb';ctx.lineWidth=1;
      ctx.strokeRect(1.8,1.8,w-3.6,h-3.6);
      ctx.fillStyle='#fff5d8';ctx.textAlign='center';
      ctx.font='bold 29px Arial, sans-serif';
      ctx.fillText(u.name,w/2,29,73);
      for(const corner of [5,w-5]){
        ctx.beginPath();ctx.arc(corner,19,1.3,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
      if(before && u===target)continue;
      ctx.save();
      ctx.translate(u.seal.x+25,u.seal.y+25);ctx.rotate(-.09);
      ctx.shadowColor='#391d1588';ctx.shadowOffsetY=3;ctx.shadowBlur=3;
      ctx.beginPath();ctx.arc(0,0,25,0,Math.PI*2);ctx.fillStyle='#ff6816';ctx.fill();
      ctx.shadowColor='transparent';
      ctx.lineWidth=1.3;ctx.strokeStyle='#743319';ctx.stroke();
      ctx.beginPath();ctx.arc(0,0,21.5,0,Math.PI*2);ctx.strokeStyle='#ffe8b5';ctx.stroke();
      ctx.lineWidth=4.4;ctx.strokeStyle='#172c34';ctx.lineJoin='round';ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-10,-1);ctx.lineTo(-2,7);ctx.lineTo(11,-9);ctx.stroke();
      ctx.restore();
    }
  }
  function draw(canvas,art,c,overlay=false,before=false){
    const g=canvas.getContext('2d'),s=canvas.width/c.w;
    g.save();
    g.setTransform(s,0,0,s,-c.x*s,-c.y*s);
    g.imageSmoothingQuality='high';
    g.drawImage(art,0,0,width,height);
    paintLabels(g,before);
    if(overlay) {
      for(const b of [target.id,target.seal,other.id]){
        g.strokeStyle=b===other.id?'#ff6d60':fits(c,b)?'#60ffd0':'#ffca78';
        g.shadowColor='#000';g.shadowBlur=7;
        g.lineWidth=6/s;g.strokeRect(b.x-7/s,b.y-7/s,b.w+14/s,b.h+14/s);
      }
    }
    g.restore();
  }
  function bind(canvas,art,shoot){
    let c=view(),touches=new Map(),tap=null;
    const zoom=document.getElementById('factor');
    function render(next){
      c=next;
      draw(canvas,art,c);
      zoom.value=Number(c.z.toFixed(1))+'×';
      document.getElementById('minus').disabled=c.z<=1;
      document.getElementById('plus').disabled=c.z>=6;
      canvas.setAttribute('aria-label','Simulated viewfinder. '+describe(c)+'. Arrows to pan, plus or minus to zoom, Enter to take a photo.');
    }
    function delta(x,y,r=1){render(move(c,[.5,.5],[.5-x,.5-y],r))}
    function reset(){tap=null;touches.clear();render(view())}
    function point(e){
      const r=canvas.getBoundingClientRect();
      return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
    }
    function fingers(){
      const [p,q]=touches.values();
      return q?[[(p[0]+q[0])/2,(p[1]+q[1])/2],Math.max(.015,Math.hypot(p[0]-q[0],(p[1]-q[1])*.75))]:[p,1];
    }
    // Consume only the in-finder pinch. Keep the next tap on the shutter responsive.
    canvas.addEventListener('touchstart',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0 || touches.size>=2)return;
      canvas.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,point(e));
      tap=touches.size===1?[e.clientX,e.clientY]:null;
    });
    canvas.addEventListener('pointermove',e=>{
      if(!touches.has(e.pointerId))return;
      if(tap && Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<6)return;
      tap=null;
      const [a,d]=fingers();
      touches.set(e.pointerId,point(e));
      const [b,l]=fingers();
      render(move(c,a,b,l/d));
    });
    canvas.addEventListener('pointerup',e=>{
      if(!touches.delete(e.pointerId))return;
      if(tap)render(move(c,point(e),[.5,.5],c.z<1.6?2.25:1.25));
      tap=null;
    });
    for(const event of ['pointercancel','lostpointercapture']){
      canvas.addEventListener(event,e=>{if(touches.delete(e.pointerId))tap=null});
    }
    canvas.addEventListener('wheel',e=>{
      if(e.ctrlKey||e.metaKey)return;
      e.preventDefault();
      render(move(c,point(e),point(e),Math.exp(-clamp(e.deltaY,-100,100)*.0025)));
    },{passive:false});
    canvas.addEventListener('keydown',e=>{
      const fn={
        ArrowRight:()=>delta(.10,0),ArrowLeft:()=>delta(-.10,0),
        ArrowUp:()=>delta(0,-.10),ArrowDown:()=>delta(0,.10),
        '+':()=>delta(0,0,1.25),'=':()=>delta(0,0,1.25),'-':()=>delta(0,0,.8),
        Home:reset,Enter:shoot,' ':shoot
      }[e.key];
      if(typeof fn==='function'){e.preventDefault();fn()}
    });
    document.getElementById('minus').onclick=()=>delta(0,0,.8);
    document.getElementById('plus').onclick=()=>delta(0,0,1.25);
    document.getElementById('reset-view').onclick=reset;
    reset();
    return {reset,snap(){touches.clear();tap=null;return {...c}}};
  }
  return {view,center,move,grade,describe,draw,bind,results,target,other};
})();
if(typeof module==='object')module.exports=FieldCamera;
