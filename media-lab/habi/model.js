/* HABI PAIR • desktop DDR5 matched set • all dimensions in millimetres. Display concept, not a manufacturing drawing.
   The web inspector and film submit the same solid parts. Z up. */
function HabiModel(detail=1,withHost=false){
 const chunks=Array.from({length:9},()=>[]);let id=0,seed=5123;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pi=Math.PI,n2=(x,y)=>{let l=Math.sqrt(x*x+y*y)||1;return [x/l,y/l]};
 function vert(p,z,n,m){if(id<4||id===5||id===6)chunks[id].push(p[0],-z,p[1],n[0],-n[2],n[1],m,id);else chunks[id].push(p[0],p[1],z,n[0],n[1],n[2],m,id)}
 function round(x,y,w,h,r=.12,n=3){
   let p=[]; r=Math.min(r,w*.49,h*.49); if(!r)return [[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
   for(let q=0;q<4;q++)for(let j=0;j<=n;j++){let a=(q+j/n)*pi/2;p.push([x+(q==0||q==3?1:-1)*(w/2-r)+Math.cos(a)*r,y+(q<2?1:-1)*(h/2-r)+Math.sin(a)*r])}return p;
 }
 function circ(x,y,r,n=32){return Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*pi/n),y+r*Math.sin(i*2*pi/n)])}
 function normals(r){let a=r.map(([x,y],i)=>{let b=r[(i+1)%r.length];return n2(b[1]-y,x-b[0])});return a.map(([u,v],i)=>{let [x,y]=a[(i+a.length-1)%a.length],d=1+u*x+v*y;return [(x+u)/d,(y+v)/d]})}
 function solid(outer,z,t,m,b=.04,holes=[],side=m,bottom=side,bevel=side){
   b=Math.min(t*.48,b);let rings=[outer,...holes.map(r=>r.slice().reverse())],caps=[];
   for(let r of rings){
     let ns=normals(r),inside=r.map(([x,y],i)=>[x-b*ns[i][0],y-b*ns[i][1]]);caps.push(inside);
     function band(A,B,z1,z2,mat,slope){
       for(let k=0;k<r.length;k++){const h=(k+1)%r.length,ex=n2(r[h][1]-r[k][1],r[k][0]-r[h][0]);
         const normal=i=>{let d=ns[i],e=d[0]*d[0]+d[1]*d[1]<1.11?n2(...d):ex;let c=slope?.7071068:1;return [e[0]*c,e[1]*c,slope*c]};
         let a=normal(k),c=normal(h);
         vert(A[k],z1,a,mat);vert(A[h],z1,c,mat);vert(B[h],z2,c,mat);
         vert(A[k],z1,a,mat);vert(B[h],z2,c,mat);vert(B[k],z2,a,mat)
       }
     }
     band(r,r,z+b,z+t-b,side,0);
     if(b){band(inside,r,z,z+b,bevel,-1);band(r,inside,z+t-b,z+t,bevel,1)}
   }
   const up=[0,0,1],dn=[0,0,-1];function tri(a,b,c){vert(a,z+t,up,m);vert(b,z+t,up,m);vert(c,z+t,up,m);vert(c,z,dn,bottom);vert(b,z,dn,bottom);vert(a,z,dn,bottom)}
   if(!holes.length&&outer.length<=60&&outer.every((v,i)=>{let a=outer[(i+1)%outer.length],b=outer[(i+2)%outer.length];return(a[0]-v[0])*(b[1]-a[1])-(b[0]-a[0])*(a[1]-v[1])>=-1e-6})){
     let o=caps[0];for(let j=2;j<o.length;j++)tri(o[0],o[j-1],o[j]);return;
   }
   let ys=Array.from(new Set(caps.flat().map(p=>p[1]))).sort((a,b)=>a-b);
   for(let i=1;i<ys.length;i++){let l=ys[i-1],h=ys[i],mid=.5*(l+h),lines=[];if(h-l<.000001)continue;
     for(let r of caps)for(let k=0;k<r.length;k++){
       let a=r[k],b=r[(k+1)%r.length];if((a[1]>mid)===(b[1]>mid))continue;
       let u=y=>a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]);lines.push([[u(l),l],[u(h),h],u(mid)])}
     lines.sort((a,b)=>a[2]-b[2]);for(let k=0;k<lines.length;k+=2){let a=lines[k],b=lines[k+1];tri(a[0],b[0],b[1]);tri(a[0],b[1],a[1])}
   }
 }
 const box=(x,y,z,w,h,t,m,b=.025,r=.09)=>solid(round(x,y,w,h,r,detail?3:1),z,t,m,b);
 const disk=(x,y,z,r,h,m,b=.025,n=24)=>solid(circ(x,y,r,n),z,h,m,b);
 const ring=(x,y,z,ri,ro,h,m,b=.01,n=36)=>solid(circ(x,y,ro,n),z,h,m,b,[circ(x,y,ri,n)]);
 const dimm=[[-66.65,.6],[-24,0],[3.65,0],[3.65,3.75],[5.35,3.75],[5.35,0],[26,0],[66.65,.6],[66.65,8.7],[65,8.7],[65,11.4],[66.65,11.4],[66.65,30.4],[-66.65,30.4],[-66.65,11.4],[-65,11.4],[-65,8.7],[-66.65,8.7]];
 for(id=0;id<4;id++){
   const metal=id<2?11:10,trim=id<2?13:14;
   solid(dimm,-.64,1.28,1,.045,[],6,1,6);
   for(let side of [1,-1]){
    for(let k=0;k<144;k++){
     let x=k<76?-65.55+k*.909:6.52+(k-76)*.88;
     let y=.12+.6*Math.max(0,(Math.abs(x)-24)/42);
     solid([[x-.34,y],[x+.34,y],[x+.34,4.33],[x-.34,4.33]],side>0?.642:-.695,.053,4,0);
    }
    const depth=(z,t)=>side>0?z:-z-t;
    for(let k=0;k<8;k++){
     const x=(k-3.5)*15.1+(k>=4?2.8:-2.8);
     box(x,16,depth(.67,1.17),12.4,16.2,1.17,3,.08,.22);
     if(detail){for(let j=0;j<5;j++)box(x-4+j*2,6.32,depth(.67,.47),1.05,.6,.47,6,.045,.06)}
    }
    box(0,16.4,depth(.67,1),5.4,5.7,1,3);
    // Distinct solid heat spreaders, relief pockets and four visible memory windows.
    const outline=[[-63.3,9],[-50,9],[-47.3,11.7],[47.3,11.7],[50,9],[63.3,9],[65.6,11.3],[65.6,30.8],[61,35.4],[24,35.4],[22.3,33.7],[-22.3,33.7],[-24,35.4],[-61,35.4],[-65.6,30.8],[-65.6,11.3]];
    const apertures=[];
    for(let j=0;j<8;j++){
      let x=(j-3.5)*15.1+(j>=4?2.8:-2.8);
      apertures.push(round(x,15.2,10.4,3.4,.55,detail?2:1));
    }
    for(let j=0;j<7;j++){
      let x=6.7+j*2.52;apertures.push([[x,21.1],[x+1,21.1],[x+4.2,30.2],[x+3.2,30.2]]);
    }
    solid(outline,depth(1.86,1.32),1.32,metal,.12,apertures,6,metal,5);
    for(const x of [-60.6,60.6]){
     box(x,21,depth(3.18,.13),.32,17.6,.13,trim,.04,.06);
     for(let y of [13,29.5]){
      disk(x+(x<0?2.5:-2.5),y,depth(3.18,.24),.84,.24,6,.06,12);
      disk(x+(x<0?2.5:-2.5),y,depth(3.42,.02),.36,.02,7,0,6);
     }
    }
    for(let x of [-42,42])box(x,34.2,depth(3.18,.17),31,1,.17,trim,.04,.14);
    box(0,32.3,depth(3.18,.1),40,.46,.1,6);
   }
   box(0,32.1,-1.86,121,2.94,3.72,7,.16,.36);
   box(0,34.7,-1.82,119,2.3,3.64,trim,.18,.36);
   for(const x of [-41,41])for(let j=-6;j<=6;j++)box(x+j*2.62,35.7,-1.83,1,1,3.66,6,.04,.05);
 }
 if(withHost){
   id=4;
   // Desktop motherboard section. Rear sockets are closest to the CPU.
   box(0,39,-1.72,185,157,1.72,12,.19,2.2);
   for(let x of [-85,85])for(let y of [-33,42,106]){
    ring(x,y,0,1.85,3.65,.24,4,.05,20);disk(x,y,0,1.84,.35,7,.03,20)
   }
   for(const y of [16.5,5.5,-5.5,-16.5]){
    const index=[16.5,5.5,-5.5,-16.5].indexOf(y),chosen=index%2;
    box(0,y,0,138,7.6,2.47,7,.16,.45);
    for(let side of [1,-1]){
     box(0,y+side*2.29,2.47,135,3.04,4.55,chosen?9:7,.12,.22);
     for(let k=-7;k<=7;k++){
      box(k*8.92,y+side*3.91,1.02,5.32,.48,3.67,8,.08,.2);
      if(detail)box(k*8.92,y+side*3.69,6.84,5.4,.42,.36,6,.03,.07)
     }
     box(side*69.2,y,0,3.75,8.5,8.1,8,.15,.36);
     box(side*67.7,y,3.6,1.98,8.38,5.6,7,.16,.35);
    }
    box(4.5,y,2.47,1.44,1.63,4.5,8,.05,.04);
    for(let k=0;k<72;k++){
      let x=-64.98+k*1.82;if(Math.abs(x-4.5)>.9)box(x,y,2.48,.65,1.43,.1,4,0,.01)
    }
    for(let side of [-1,1]){
     id=chosen?(side<0?5:6):4;
     if(chosen){
      const a=side*70.82;
      // Local y is height. One spindle drives each side of both occupied sockets.
      let points=[[-1.97,3],[-.63,1.9],[1.24,1.9],[1.78,8.22],[3.6,10.3],[3.6,12.84],[1.5,14.36],[-2.3,14.36],[-2.7,13.35],[-5.62,13.35],[-5.62,11.6],[-2.7,11.6]];
      let outline=points.map(([x,z])=>[a+side*x,z]);if(side<0)outline.reverse();
      solid(outline,-y-2.87,5.74,6,.16);
      disk(a,4.4,-y+2.878,1.64,.4,7,.06,16);disk(a,4.4,-y+3.28,.88,.25,5,.06,16);
      box(a+side*1.25,14.41,-y-2.91,2.21,.38,5.82,14,.06,.15);
     }else{
      box(side*71.2,y,4,4.86,6.42,9.14,7,.18,.49)
     }
     id=4;
    }
   }
   for(const s of [-1,1]){
    for(let i=0;i<12;i++){
      box(s*81,-22+i*5.1,.1,3.16,2.28,1.4,8,.15,.16);
      box(s*81,-22+i*5.1,1.51,1.81,2.07,.19,6,.08,.13)
    }
    for(let j=0;j<6;j++){
     disk(s*(65+j%2*9),35+Math.floor(j/2)*9,0,3.3,7.3,8,.15,12);
     disk(s*(65+j%2*9),35+Math.floor(j/2)*9,7.3,3.1,.48,6,.09,12)
    }
   }
   for(let k=-10;k<=10;k++)for(let row of [-1,1]){
     box(k*7.5,row*27,0,3.12,2.36,1.1,3,.12,.15);
     for(let i of [-1,1])box(k*7.5+i*1.53,row*27,.2,.43,2.37,.85,6,.03,.09)
   }
   box(0,75,0,84,76,5.2,7,.7,4);box(0,75,5.2,75,70,2,6,.28,4);
   box(0,75,7.2,70,64,12,8,.48,6);
   box(0,75,19.2,68,62,.8,6,.2,5);
   box(0,75,20,67,61,.8,7,.3,4.9);
   for(let side of [-1,1]){
    box(side*51,76,.4,14.5,69,16,8,.44,.9);
    for(let i=0;i<19;i++)box(side*51,46+i*3.4,16.4,14.5,1.5,4.3,6,.11,.33)
   }
   for(id=7;id<9;id++){
    box(0,0,-1.7,160,62,4.17,8,.54,4);
    for(const y of [5.5,-16.5]){
      for(const side of [1,-1]){
       box(0,y+side*4.2,2.47,138,6.84,4.3,9,.14,1);
       box(69.2*side,y,2.47,4.9,15.52,4.3,7,.19,1)
      }
    }
    for(const x of [75,-75])box(x,0,2.47,1.35,48,.22,id===7?13:14,.05,.26);
    box(0,21,2.47,141,11,.45,id===7?15:16,.08,1)
   }
 }
 return chunks.map(c=>new Float32Array(c))
}
if(typeof module!=='undefined')module.exports=HabiModel;
