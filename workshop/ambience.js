// Workshop ambience · R13.7
(() => {
'use strict';

// A workshop at the bay. Gold Wing 3D 2.3.2 air-field port & custom Canvas 2.5D stage.
// Inputs are seconds of active time and the native 512 x 1024 station coordinates.
function WorkshopAir({plate,make,stage,P,seed=1729}){
 const {sin,cos,PI,exp,round,max,min}=Math, TAU=2*PI;
 const sat=x=>max(0,min(1,x)), smooth=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
 const seedStream=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 const h=74/43
 const wind=(t,p=h)=>.52+.33*sin(t*1.76-1.72+p)+.18*sin(t*2.91-.53+p)+.096*sin(t*4.09-1.72+p)
 function follow(t,lag,damp=.3,p=h){let q=t-lag;return .4*wind(q,p)+.27*wind(q-damp,p)+.17*wind(q-2*damp,p)+.1*wind(q-3*damp,p)+.06*wind(q-4*damp,p)}
 const weather=t=>({branch:follow(t,.08,.35),ornament:follow(t,.29,.2),rain:wind(t),steam:follow(t,.025,.06)})
 // FK in the same column-vector convention as gwcore.Rig. Each internode has a fixed length.
 function chain(t,a){
  let x=.063,y=0,z=.881,out=[[x,y,z]]
  let basis=[[1,0,0],[0,1,0],[0,0,1]]
  for(let i=0;i<6;i++){
   const ya=(6.5*(follow(t,.22+i*.102,.35)-.5)+[-7,-2,11,4,2,-14][i])*PI/180,xa=1.6*(a.ornament-.5)*PI/180
   const c=cos(ya),s=sin(ya),u=cos(xa),v=sin(xa)
   basis=basis.map(([j,k,l])=>[c*j-s*l,v*s*j+u*k+v*c*l,u*s*j-v*k+u*c*l])
   x-=.1*basis[0][2];y-=.1*basis[1][2];z-=.1*basis[2][2];out.push([x,y,z])
  }
  return out
 }
 function sheet(w,h){let c=make(w,h),g=c.getContext('2d');g.lineJoin='round';g.lineCap='round';return g}
 function path(g,s,fn){g.save();g.clip(s);fn();g.restore()}
 function oval(g,x,y,w,h,col,ang=0){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,ang,0,TAU);g.fill()}
 function rgba(r,g,b,a){return 'rgba('+r+','+g+','+b+','+sat(a)+')'}
 function ramp(gr,s){s.forEach(([a,b])=>gr.addColorStop(a,b));return gr}
 function light(g,x,y,r,alpha,color='255,193,98'){
   const d='rgba('+color+','
   g.fillStyle=ramp(g.createRadialGradient(x,y,0,x,y,r),[[0,d+sat(alpha)+')'],[.42,d+sat(alpha*.51)+')'],[1,d+'0)']])
   g.fillRect(x-r,y-r,r*2,r*2)
 }
 function stroke(g,c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function dot(size,col,shape){
  let g=sheet(size,size),s=size*.5
  let f=g.createRadialGradient(s,s,0,s,s,s)
  for(let [p,a] of shape)f.addColorStop(p,'rgba('+col+','+a+')')
  g.fillStyle=f;g.fillRect(0,0,size,size)
  return g.canvas
 }
 const mote=dot(32,'255,229,168',[[0,1],[.19,.94],[.39,.41],[.66,.14],[1,0]])
 const vapor=dot(48,'255,241,216',[[0,.64],[.23,.51],[.53,.17],[.8,.031],[1,0]])
 const softShadow=dot(48,'17,7,2',[[0,.85],[.4,.52],[1,0]])
 // Shared window. The transoms continue across the desk and the computer.
 const sky=[
  null,
  new P('M316 36L365 29 365 80 316 84Z M378 28L498 13 498 70 378 79Z M256 102L304 95 304 184 256 184Z M316 95L365 90 365 183 316 184Z M378 89L498 82 498 182 378 182Z M316 197L365 196 365 258 343 247 316 265Z M378 196L498 194 498 331 469 312 441 302 414 278 378 257Z'),
  new P('M116 0L230 0 230 48 116 58Z M250 0L378 0 378 32 250 45Z M398 0L512 0 512 17 398 29Z M116 74L230 64 230 176 116 180Z M250 62L378 49 378 171 250 176Z M398 47L512 36 512 165 398 170Z M117 195L230 191 230 298 176 268 117 232Z M251 191L378 186 378 331 357 306 337 301 251 301Z M398 185L512 181 512 290 494 304 458 302 447 280 434 292 398 311Z')
 ]
 const sea=[
  null,
  new P('M383 257L498 258 498 306 474 303 470 287 438 284 421 273Z M482 310L497 307 497 331 476 327Z'),
  new P('M249 274L379 269 378 331 357 306 340 302 250 302Z M397 269L512 268 511 289 484 305 462 298 445 282 436 290 424 297 399 311Z')
 ]
 const glints=[[],[],[]]
 for(let s=1;s<=2;s++){
  let rand=seedStream(33+s)
  for(let i=0;i<146;i++)glints[s].push({x:s===1?392+rand()*110:251+rand()*262,y:rand()*(s===1?48:41)+(s===1?257:269),f:1.8+rand()*4.6,p:rand()*TAU,len:1+rand()*5.6,w:.26+rand()*.79})
 }
 function water(g,s,t,a){
   path(g,sea[s],()=>{
    for(let v of glints[s]){
     const q=v.f*t+v.p,x=v.x+2.1*sin(q*.42)+1.6*a.branch, y=v.y+.58*sin(q*.72),w=(.5+.5*sin(q))**3
     const cost=.25+.75*exp(-(((x-461)/38)**2))
     if(w<.025)continue
     g.globalAlpha=(.28+.71*w)*cost
     oval(g,x-2,y+.99,(1+w)*v.len*.8,.69*v.w,'#93502881',-.058)
     oval(g,x,y,v.len*(.21+w),v.w,'#fffde9',-.055)
     if(w>.81&&cost>.68)g.drawImage(mote,x-5*w,y-5*w,10*w,10*w)
    }
    g.globalAlpha=1
   })
 }
 // Precompute leaf ranks. Fronds are flexible tapered strips with separate midribs and leaflets.
 function bladeSet(n,id){
   const r=seedStream(id)
   return Array.from({length:n},(_,i)=>({u:(i+.33*r())/n,height:.69+r()*.39,sweep:r(),fold:r(),width:.76+r()*.62,lag:r(),hole:r()<.07}))
 }
 const palms=[[],[[319,-64,476,-5,522,106,98,bladeSet(29,201),1],[292,-23,438,39,496,144,112,bladeSet(28,180),1]],
 [[164,-28,268,26,319,141,107,bladeSet(27,404),1],[527,-75,450,53,363,133,88,bladeSet(27,802),-1],[403,-56,452,-16,498,75,96,bladeSet(23,121),1]]]
 const palmSurf=[null,sheet(288,168),sheet(288,168)]
 function bough(g,item,t,idx){
   const [x0,y0,mx,my,x1,y1,size,blades,dir]=item
   let p=idx*.45,v=follow(t,.12+p,.32,h+p)-.52,F=follow(t,.5+p,.32,h+p)-.51
   function at(u){
     const r=1-u,d=u*u
     return [r*r*x0+2*r*u*mx+u*u*x1+d*(48*v+4*sin(2.7*t+u*5+p)),r*r*y0+2*r*u*my+d*y1+d*(23*F*dir+2*sin(t*1.31+p))]
   }
   g.beginPath();g.moveTo(x0,y0)
   for(let i=1;i<=22;i++)g.lineTo(...at(i/22))
   stroke(g,'#68401f',2.9)
   for(let leaf of blades){
      if(leaf.hole)continue
      let {u,lag}=leaf,[x,y]=at(u)
      let L=size*leaf.height*(1-.77*u*u),plus=dir*(.54-.41*u+.21*leaf.sweep)
      let bend=F*(.68+.31*lag)+.08*sin(2.62*t-3*u+p+leaf.lag)+.038*sin(6*t-p+u*5)
      let xx=x+(plus+bend)*L,yy=y+L*(.88-.14*bend*dir)
      let w=leaf.width*(5.1-3*u)
      let cx=x+L*(plus+v*.24)*.83,cy=y+L*.32,tw=leaf.fold>.6?.8:.13
      g.beginPath();g.moveTo(x,y)
      g.bezierCurveTo(x+dir*L*.13-w*.4,y+L*.27,cx-w,cy+L*.32,xx,yy)
      g.bezierCurveTo(cx+w,cy+L*.25,x+dir*L*.25+w*.62,y+L*.18,x,y)
      g.fillStyle=leaf.fold<.3?'#64501c':leaf.fold<.68?'#493b16':'#796630';g.fill()
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx+dir*w,cy+L*.18,xx,yy)
      stroke(g,rgba(255,181,63,.16+.46*tw),.97)
   }
 }
 function outside(g,s,t,a){
   const k=palmSurf[s]
   k.clearRect(0,0,288,168);k.save();k.scale(.5625,.5625)
   for(let i=0;i<palms[s].length;i++)bough(k,palms[s][i],t,i)
   k.restore()
   path(g,sky[s],()=>{
     g.globalAlpha=s===2?.59:.58
     g.drawImage(k.canvas,0,0,512,298.67);g.globalAlpha=1
     // An occasional, distant group. They keep crossing even when hidden by the sash.
     let e=((t+1.18)%22.3)
     if(e<20.5)for(let j=0;j<5;j++){
       const x=(s===1?1069:557)-55.2*e+j*18.8,y=212-9.8*sin(.71*e+.1*j)+sin(1.3*j)*11+2.8*j
       let flap=sin(t*6.13+.91*j)*(.48+.52*sin(1.12*t+2*j)),r=2.7+1.7*sin(j*1.9+1),b=r*(flap*.88-.34)
       if(x<100||x>525)continue
       g.beginPath();g.moveTo(x-r,y+b);g.quadraticCurveTo(x-.7,y-1.7,x,y);g.quadraticCurveTo(x+.54,y-1.7,x+r,y+b*.96);stroke(g,'#6e4a30ae',.94)
     }
   })
   water(g,s,t,a)
 }
 // Soft radiance sprites. Light and shadows are clipped to their own receiving surfaces.
 const blockers=[
   // The shelf ends at the upright. Leave the recessed wall and floor clear.
   new P('M102 46L425 78 425 355 124 342Z M3 384L425 367 420 619 1 716Z M4 705L418 629 414 845 0 943Z'),
   new P('M102 361L512 340 512 895 0 876 0 614 87 475Z'),
   new P('M0 387L119 377 112 496 126 525 353 530 393 500 410 399 512 423 512 878 0 893Z M128 308L337 309 384 357 385 493 353 518 124 510 Z M5 887L512 900 512 1024 0 1024Z')
 ]
 // Bake soft masks from individual sun occluders once on the client.
 function soften(ctx,r){
    let w=ctx.canvas.width,h=ctx.canvas.height
    const im=ctx.getImageData(0,0,w,h),d=im.data,A=new Float32Array(w*h),B=new Float32Array(w*h)
    for(let i=0;i<A.length;i++) A[i]=d[4*i+3]
    for(let n=0;n<3;n++){
      for(let y=0;y<h;y++){
        let p=y*w,m=0
        for(let i=-r;i<=r;i++)m+=A[p+max(0,i)]
        for(let x=0;x<w;x++){B[p+x]=m/(2*r+1);m+=A[p+min(w-1,x+r+1)]-A[p+max(0,x-r)]}
      }
      for(let x=0;x<w;x++){
        let m=0
        for(let i=-r;i<=r;i++)m+=B[x+w*max(0,i)]
        for(let y=0;y<h;y++){A[y*w+x]=m/(2*r+1);m+=B[min(h-1,y+r+1)*w+x]-B[max(0,y-r)*w+x]}
      }
    }
    for(let i=0;i<A.length;i++){d[4*i]=35;d[4*i+1]=16;d[4*i+2]=9;d[4*i+3]=round(A[i])}
    ctx.putImageData(im,0,0)
 }
 const patterns=[]
 for(let j=0;j<3;j++){
   let k=sheet(320,336),r=seedStream(27+j)
   k.save();k.scale(.4,.4);k.translate(90,30)
   for(let row=0;row<2;row++){
      const ox=row?360:-135,oy=row?500:73
      for(let i=0;i<12;i++){
       let u=i/12,xx=ox+u*390,yy=oy+45*u+u*u*60
       let len=(1-u*.61)*(.76+.44*r())
       let ex=xx-259*len+32*r(),ey=yy+263*len
       k.beginPath();k.moveTo(xx,yy)
       k.bezierCurveTo(xx-36,yy+36,xx-130*len,yy+192*len,ex,ey)
       k.bezierCurveTo(xx-120*len,yy+130*len,xx-60,yy+60,xx-28,yy+8)
       k.closePath();k.fillStyle=rgba(30,15,8,.69+r()*.31);k.fill()
      }
      k.beginPath();k.moveTo(ox-34,oy-17);k.quadraticCurveTo(ox+259,oy+2,ox+435,oy+119);stroke(k,'#180e06',23)
   }
   k.restore();soften(k,j===1?2:3);patterns.push(k.canvas)
 }
 function shadows(g,s,t,brightness){
  const b=follow(t,.14,.31)-.5,c=follow(t,1,.32,1.4)-.5
  path(g,blockers[s],()=>{
   let dx=[-79,36,2][s],dy=[120,79,42][s]
   g.save();g.globalAlpha=[.47,.43,.45][s]*(.82+.24*brightness)
   g.translate(300+dx+81*b+21*c,520+dy+12*sin(t*1.21)+c*23);g.rotate(.065*b+.023*c)
   g.drawImage(patterns[s],-433,-436,800,840);g.restore()
   // A slow patch of sun and the faster leaf shadow have different time scales.
   let off=54*sin(.42*t-.54+s*.57)+39*c
   let p=ramp(g.createLinearGradient(4+off,533,420+off,770),[[0,rgba(28,11,6,.16*(1-brightness))],[.2,'#74381400'],[.5,rgba(255,187,83,.095*brightness)],[.75,'#83361000'],[1,rgba(25,11,4,.09*(1-brightness))]])
   g.fillStyle=p;g.fillRect(0,0,512,1024)
  })
 }
 function sun(g,s,t,a,b){
   shadows(g,s,t,b)
   if(s==0){
     light(g,254,197,223,.052+b*.085,'255,205,129')
     light(g,315,558,382,.057*b)
   }else{
     const x=s===1?476:439,y=s===1?162:133
     let sky=.45+.55*b
     light(g,x,y,258,.168*sky,'255,199,117')
     let sweep=24*follow(t,.05,.3)
     // Volumetric sunlight descends diagonally from the sky.
     for(let [dx,l,w,k]of [[-87,545,102,.052],[41,594,154,.074],[86,684,46,.053]]){
       const alpha=k*sky
       g.save();g.translate(x+dx,y-15);g.rotate(.58+.049*a.branch+dx*.00043)
       g.transform(1,0,.01+sweep*.001,1,0,0)
       const ray=g.createLinearGradient(-w,0,w,0)
       ramp(ray,[[0,'#ffc57900'],[.34,rgba(255,198,114,alpha*.76)],[.5,rgba(255,215,155,alpha)],[1,'#ffdb9e00']])
       for(let j=0;j<7;j++){
         g.globalAlpha=(1-j/7)*.75;g.fillStyle=ray;g.fillRect(-w,l*j/7,w*2,l/7+1)
       }
       g.restore()
     }
     if(s===2){
       // Reflection of the palm in the curved terminal glass. No power or cursor animation.
       path(g,new P('M150 329 Q222 316 307 328 Q321 326 315 425 L309 477 Q231 493 151 478 Q132 460 141 356Z'),()=>{
         let b=follow(t,.23)-.5
         let sheen=ramp(g.createLinearGradient(149+34*b,367,262+31*b,402),[[0,'#f6d79100'],[.57,rgba(255,214,149,.041+.042*a.branch)],[1,'#ffce6800']])
         g.fillStyle=sheen;g.fillRect(129,316,193,179)
       })
       light(g,431,392,102,.098+.048*(1-b),'255,187,81')
       light(g,438,397,34,.097,'255,228,134')
     }
   }
 }
 // A pair of folded surface patches per pothos leaf. The leaflets hinge at the petiole and
 // carry the local texture in their own frame. The underlying photograph stays stationary.
 let leafMat=null
 function leafTexture(){
   if(leafMat)return leafMat
   let k=sheet(108,119)
   k.translate(-12,-170)
   path(k,new P('M60 196 C49 167 18 177 21 206 C23 238 54 244 67 263 L73 282 Q73 273 91 257 C119 227 118 190 98 181 C85 175 68 177 60 196Z'),()=>k.drawImage(plate,0,0))
   leafMat=k.canvas
   return leafMat
 }
 function ivy(g,t,nodes){
   let coords=nodes.map(([x,y,z],i)=>[86+(x-.063)*186+.6*i+(7.4*sin(.72*i)),452+(.881-z)*326])
   g.save()
   g.beginPath();g.moveTo(...coords[0])
   for(let i=1;i<coords.length;i++){
     let [x,y]=coords[i-1],[u,v]=coords[i]
     g.quadraticCurveTo(x+sin(i)*3,y+12,u,v)
   }
   stroke(g,'#332209bd',2.8);stroke(g,'#878027',1.45)
   g.beginPath();let [ex,ey]=coords.at(-1);g.moveTo(ex,ey);g.bezierCurveTo(ex+3,ey+14,ex-24,ey+17,ex-14,ey+3);stroke(g,'#867125',1)
   const tex=leafTexture()
   for(let [i,dir,length,slant,fold] of [[1,1,46,1.22,.2],[2,-1,39,.56,.28],[3,1,57,.67,.01],[4,-1,29,1.17,.15],[5,1,41,1.06,.34],[6,-1,25,.32,.09]]){
     let [x,y]=coords[i]
     const sway=follow(t,.09*i,.24,h+.18*i)-.51,turn=dir*slant+.49*sway,tilt=dir*(.34+fold)+sin(1.33*t-i*.48)*.23+sway*.62
     let u=x+dir*(8+3*sin(i)),v=y+4+3*sway
     g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2*dir,y+4,u,v);stroke(g,'#9d8725',1.45)
     g.save();g.translate(u,v);g.rotate(-turn);let sc=length/98
     g.scale(sc*(i%2?1:-.98),sc);g.translate(1,-3)
     // Contact shadow in shelf space.
     g.save();g.globalAlpha=.63;g.scale(1.28,1.25);g.drawImage(softShadow,-53,-12,102,109);g.restore()
     for(let k of [-1,1]){
       let phi=tilt+k*.42,cy=sin(phi)*.135
       g.save();g.globalAlpha=.985-.06*fold;g.transform(cos(phi),cy,k*.013,1,0,0)
       g.drawImage(tex,k<0?0:52,0,k<0?53:56,119,k<0?-52:0,-23,k<0?53:56,119)
       g.restore()
     }
     g.restore()
   }
   g.restore()
 }
 // Continuous vapour. Vertical profile sampled from the Gold Wing particle solve. Hot air
 // loses coherence to two size bands of eddies as cool air is entrained.
 function steam(g,t){
   const lift=stage.steam
   g.save()
   for(let j=0;j<4;j++){
     const b=j*1.77,off=[-10,1,10,-3][j]
     for(let i=1;i<60;i++){
        const [up,alpha,radius]=lift[i],u=i/60,lifetime=2.5*u
        const lag=t-lifetime
        const drive=follow(t,lifetime*.63+.065,.15)-.5
        const eddy=sin(lag*2.4+b*.62)+.42*sin(lag*4.5+b+5*u)
        // The cup rim is at (570, 579) in the panorama, 58 px into the desk.
        const start=58+off+2.46*sin(lag*1.93+b)
        let x=start+(-8-84*drive)*u+9*sin(t*.87+u*5)*u+35*eddy*u+5.7*u*sin(3*t+b+u*19)
        let y=579-782*up*(.92+j*.034)-u*6*cos(lag*2.2+b)
        const wide=(2.65*radius+3.15)*(1+.17*sin(b+1.38*t-u*6)+.36*u)
        const w=wide*(1+.25*eddy),l=wide*(1.29+.33*sin(b+t*1.26-u*9.2))
        g.globalAlpha=alpha*(.092+.054*sin(lag*2.78+b*.52)+.015*sin(t*2.1-i*.19))*(.9+.66*u)
        g.drawImage(vapor,x-w,y-l,2*w,2*l)
     }
   }
   g.restore()
 }
 const motes=Array.from({length:3},(_,s)=>{
   let r=seedStream(seed+103*s)
   return Array.from({length:112},(_,i)=>({x:r()*570-29,y:r()*806+21,z:r(),e:r()*TAU,s:.24+.85*r(),a:r(),f:.5+1.08*r()}))
 })
 function dust(g,s,t,breeze){
    g.save()
    for(let q of motes[s]){
       let depth=q.z*q.z,p=q.e,r=q.s
       // Wrap only in darkness beyond the visible light shaft.
       let x=((q.x-3*t*r+71)%630+630)%630-71+8*cos(q.f*t*.61+p)+7*sin(q.f*t*.72+p*.9)+depth*18*breeze
       let y=(((q.y+t*(2.1+4.5*depth)+40)%895)+895)%895-40+11*sin(t*.7*r+p)+5*cos(1.38*t+p)
       let edge=smooth(8,117,y)*smooth(849,691,y)*smooth(-5,75,x)*smooth(515,420,x)
       if(edge<.06)continue
       let point=s?437:344
       let beam=exp(-(((x-point+(y-153)*.51)/151)**2))
       let shimmer=.12+.88*(.5+.5*sin(p+t*(.56+r*.59)))**1.9
       let intensity=edge*shimmer*(.19+beam*.72)*(.62+.44*q.a)
       if(intensity<.048)continue
       let w=(1.24+4.17*depth)*(.88+.2*sin(t*1.41+p))
       g.globalAlpha=min(.94,intensity)*(q.z>.86?.53:.89)
       g.drawImage(mote,x-w,y-w,w*2,w*2)
    }
    g.restore()
 }
 // Ease local effects into the same exposure at both sides of a join. The image
 // underneath is always continuous, including when a canvas first enters view.
 const edgeMasks=[null,null,null]
 function finish(g,s,brightness){
    if(!edgeMasks[s]){
      const masks=edgeMasks[s]=[]
      for(const [edge,inside] of [[0,36],[512,456]]){
        if((s===0 && edge===0)||(s===2 && edge===512))continue
        const mask=ramp(g.createLinearGradient(edge,0,inside,0),[
          [0,'#000'],[.23,'rgba(0,0,0,.85)'],[.76,'rgba(0,0,0,.14)'],[1,'rgba(0,0,0,0)']
        ])
        masks.push([mask,min(edge,inside),Math.abs(inside-edge)])
      }
    }
    g.save()
    g.globalCompositeOperation='destination-out'
    for(const [mask,x,width] of edgeMasks[s]){
      g.fillStyle=mask
      g.fillRect(x,0,width,1024)
    }
    g.globalCompositeOperation='destination-over'
    g.fillStyle=rgba(28,11,9,sat(.22-.2*brightness)*.64)
    g.fillRect(0,0,512,1024)
    g.restore()
 }
 function frame(g,s,t){
    const a=weather(t)
    const brightness=.54+.25*sin(.5*t+.34)+.16*sin(.71*t+1.9)+.18*(a.branch-.5)
    g.clearRect(0,0,512,1024)
    if(s!==0)outside(g,s,t,a)
    if(s===0)ivy(g,t,chain(t,a))
    sun(g,s,t,a,brightness)
    if(s===1)steam(g,t)
    dust(g,s,t,a.ornament-.52)
    finish(g,s,brightness)
 }
 return {frame}
}

// Particle profile sampled by height. Each row holds rise, opacity and radius.
const stage = {steam: [
  [0,0,1.0587945638156406],
  [0.004297204250481532,0.3941944563371771,1.087608790002698],
  [0.008935265266650309,0.6700443613416381,1.2530770773303423],
  [0.012964264061884645,0.7700892971127477,1.3041948729346073],
  [0.017216673185210793,0.616107647972221,1.4021340286447068],
  [0.021708528662116887,0.6737004420761387,1.524779763393544],
  [0.026232985013189013,0.5879698963974704,1.6469727502782185],
  [0.030456839224949475,0.6212772919910279,1.744976036966782],
  [0.03414258507715032,0.5941230410428302,1.8084058338617361],
  [0.037435414467851064,0.5705146613506168,1.8528986239633278],
  [0.04306868685450249,0.5289875781357583,2.0473612304966604],
  [0.04690304149527098,0.5719082990449709,2.12970423245213],
  [0.05061326067325056,0.44074906764875865,2.2080044058705077],
  [0.05553187138057629,0.47117198038383346,2.3543348475778374],
  [0.059306866052650925,0.4633894826279984,2.4392811651997217],
  [0.06154528307732244,0.46868513494722197,2.448331838848124],
  [0.06510080059181156,0.4211943068535835,2.5283952039119386],
  [0.07138484861728364,0.4223853827973454,2.7424666221475116],
  [0.07348264462911486,0.26907919333568237,2.7543772268617412],
  [0.07762183220132085,0.2987541340837707,2.8657019356470723],
  [0.07930519314964117,0.3949165674236971,2.8653802582693104],
  [0.09068434951696919,0.3747660702201364,3.305456449924418],
  [0.09115942135818236,0.34599762203298323,3.2530952729052847],
  [0.08950973417483388,0.2640076427338143,3.1131660160921153],
  [0.09973204564521265,0.2882283461929278,3.492913716745689],
  [0.10304124896699476,0.2606064520642334,3.5719821781473327],
  [0.10667764427628305,0.26730154150453733,3.6663621320980986],
  [0.10450306704849058,0.28054201026284925,3.519186997721794],
  [0.11250450539608926,0.23852330009258327,3.7986697923461863],
  [0.11545431059891376,0.20455668144056732,3.8687205132165636],
  [0.12204394925865761,0.21608125871308476,4.0881350809867225],
  [0.12449069501443974,0.17749299215341185,4.139562678718228],
  [0.1312186800303523,0.16766025919823757,4.363947201214093],
  [0.1316792354186506,0.17443397471002314,4.338588973623759],
  [0.13292544037406528,0.15516861282494865,4.346905136695162],
  [0.13891985515838787,0.16560974717304158,4.543390242940912],
  [0.1423087218483067,0.14972988800627265,4.638113189436704],
  [0.14540421560620545,0.1416398221061349,4.7224554338498415],
  [0.14678893038927135,0.1323995562685183,4.742021981902777],
  [0.14757491871549777,0.11192238301760792,4.74042081919171],
  [0.15483699135001916,0.111434176220699,4.98744094031819],
  [0.15753265718112794,0.09053509706501484,5.060769721709658],
  [0.1561591897994684,0.08185279998643688,4.981687343000349],
  [0.16820885645761477,0.08810267122678958,5.409298646410807],
  [0.16665309906399448,0.0655164216698233,5.326058770185767],
  [0.1808453524005983,0.055383935504576806,5.831805719048742],
  [0.17481652278044726,0.06072188735366708,5.584968574656209],
  [0.17704242113273466,0.04897662008740602,5.646773984723568],
  [0.18212397559691018,0.04034794742737888,5.814876561663995],
  [0.17845461734412071,0.035056390979374435,5.66222761669647],
  [0.19267888796063587,0.02690288165638913,6.166542188274683],
  [0.19489120716569514,0.022357098332163317,6.231179764471277],
  [0.19873552346476347,0.020237769367915055,6.356207543725715],
  [0.19760998134711183,0.014230758314718693,6.301901211065184],
  [0.19537647508932393,0.009372396365985969,6.209340052609091],
  [0.20516411477380342,0.008704897876161903,6.5516829794431946],
  [0.20322638095244566,0.005255438567487867,6.472359805638865],
  [0.20583700833192706,0.003284444384707674,6.557765511506291],
  [0.21584038158367522,0.0018952518996951722,6.9082181224862165],
  [0.2159237462165833,0.00044517194419158956,6.904677831254495]
]};

// The station overlay owns no navigation. Keep time across swipes, sheets and page restores.
function mount() {
  const room = document.getElementById('room');
  const sheets = [document.getElementById('inspect'), document.getElementById('inspector')];
  if (!room || !window.Path2D || !sheets[0]?.showModal) return;

  const art = [...room.querySelectorAll('.station-art')];
  const index = document.getElementById('sheet-index').content;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const layers = new Map();
  const interval = 1000 / 24;
  const plate = new Image();
  let enabled = !motion.matches, loaded = false, away = false, failed = false;
  let scene, request = 0, previous = null, nextDraw = 0, seconds = 0;

  // The template is cloned when the visitor opens the index. Update an open copy too.
  function describe() {
    for (const root of [index, sheets[0]]) {
      const button = root.querySelector('[data-air-toggle]');
      if (!button) continue;
      button.hidden = !loaded || failed;
      button.textContent = enabled ? 'Pause room motion' : 'Play room motion';
    }
  }

  function make(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function layer(i) {
    if (!layers.has(i)) {
      const canvas = make(512, 1024);
      canvas.setAttribute('aria-hidden', 'true');
      canvas.className = 'room-air';
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      art[i].prepend(canvas);
      layers.set(i, ctx);
    }
    return layers.get(i);
  }

  function update() {
    if (request) cancelAnimationFrame(request);
    request = 0;
    previous = null;
    nextDraw = 0;
    for (const ctx of layers.values()) ctx.canvas.hidden = !enabled || failed;
    if (!enabled || failed || !loaded || away || document.hidden || !visible.size || sheets.some(el => el.open)) return;
    request = requestAnimationFrame(tick);
  }

  function tick(now) {
    request = 0;
    // Only active time advances. Never seek back to the start of a review clip.
    if (previous !== null) seconds += Math.max(0, Math.min(125, now - previous)) / 1000;
    previous = now;
    if (now >= nextDraw - 1) {
      try {
        if (!scene) scene = WorkshopAir({plate, make, stage, P: Path2D});
        for (const i of visible) scene.frame(layer(i), i, seconds);
      } catch (error) {
        // A constrained graphics context must leave the original workshop usable.
        failed = true;
        describe();
        update();
        console.warn('Room motion unavailable', error);
        return;
      }
      nextDraw = (!nextDraw || now - nextDraw >= interval) ? now + interval : nextDraw + interval;
    }
    request = requestAnimationFrame(tick);
  }

  const open = new MutationObserver(update);
  for (const el of sheets) open.observe(el, {attributes:true, attributeFilter:['open']});
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pagehide', () => { away = true; update(); });
  window.addEventListener('pageshow', () => { away = false; update(); });
  function prefer() {
    enabled = !motion.matches;
    describe();
    update();
  }
  if (motion.addEventListener) motion.addEventListener('change', prefer);
  else motion.addListener(prefer);

  sheets[0].addEventListener('click', event => {
    if (!event.target.closest('[data-air-toggle]') || !loaded || failed) return;
    enabled = !enabled;
    describe();
    update();
    sheets[0].close();
  });

  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(changes => {
      for (const entry of changes) {
        const i = art.indexOf(entry.target);
        if (entry.isIntersecting && entry.intersectionRatio > 0) visible.add(i);
        else visible.delete(i);
      }
      update();
    }, {root:room, threshold:[0, 0.001]});
    for (const item of art) visibility.observe(item);
  } else art.forEach((_, i) => visible.add(i));

  plate.onload = () => {
    loaded = plate.naturalWidth === 1536 && plate.naturalHeight === 1024;
    describe();
    update();
  };
  // Same URL as room.css, including when served beneath /cv/.
  plate.src = new URL('panorama.webp?v=R13.7', document.currentScript.src).href;
}
mount();
})();
