// Split the film's original non-musical Foley synthesis before the limiter.
// The paper is an optional pre-lap from the ticket shot.
const BoothMix=(()=>{
 'use strict';
 const hz=48000,n=hz*2.5,{sin,exp,PI,tanh}=Math,sat=x=>Math.min(1,Math.max(0,x));
 let stems=null,ctx,voice;
 function prepare(){
   if(stems)return stems;
   stems=Array.from({length:4},()=>[new Float32Array(n),new Float32Array(n)]);
   for(let j=0;j<2;j++){
     let seed=2897,breeze=0,sea=0,low=0,air=0;
     const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1);
     if(j)for(let i=0;i<15*hz;i++)rand();
     for(let i=0;i<2*n;i++){
       const t=i/hz,R=rand(),swing=.5+.5*sin(t*3.9+j*.53+sin(t*1.77));
       low+=(R-low)*.003;breeze+=(low-breeze)*.0042;sea+=(R-sea)*.045;air+=(R-air)*.34;
       if(i<n){
         const p=t-.08;
         stems[3][j][i]=(.098*air+.21*sea)*exp(-28*(p-.16)**2)*(.67+.33*sin(66*p))*sat(8*t);
         continue;
       }
       const k=i-n,u=Math.max(0,t-2.83-j*.017);
       const ph=PI*2*(141*u+1.3*(1-exp(-5*u))+.075*sin(u*8));
       stems[0][j][k]=.73*breeze+(.008+.019*swing)*air;
       stems[1][j][k]=(.094+.134*swing*swing)*sea+
         (.15*sea+.04*air)*(exp(-2.3*(t-5.61-j*.24)**2)+exp(-1.8*(t-8.88+j*.16)**2));
       stems[2][j][k]=sat(8*u)*exp(-.32*u-3.9*Math.max(0,u-.89))*
         (.106*sin(ph)+.042*sin(2*ph+.42)+.02*sin(3*ph+.81)+.013*sin(ph*4.003))*(1-.2*j);
     }
   }
   return stems;
 }
 function mixed(bits,j){
   const sources=prepare().filter((_,i)=>bits&(1<<i)).map(t=>t[j]);
   const data=new Float32Array(n);
   for(const ch of sources)for(let i=0;i<n;i++)data[i]+=ch[i];
   for(let i=0;i<n;i++)data[i]=tanh(data[i]*1.65)*sat(i/640)*sat((n-i)/900);
   return data;
 }
 function stop(){
   if(!voice)return;
   voice.stop();voice.disconnect();voice=null;
 }
 function play(bits,frame){
   stop();
   if(!bits)return;
   if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
   const ready=ctx.resume();
   const buf=ctx.createBuffer(2,n,hz);
   for(let j=0;j<2;j++)buf.copyToChannel(mixed(bits,j),j);
   voice=ctx.createBufferSource();
   voice.buffer=buf;voice.connect(ctx.destination);voice.start(0,frame/24);
   return ready;
 }
 return {prepare,mixed,play,stop};
})();
