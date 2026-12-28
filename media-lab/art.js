// Last Boat Home • shot L / cinema gate 1280 × 720.
// The 3D harbor runs at 24 fps. The original vector performance runs on twos.
const BoothArt=(()=>{
'use strict';
const W=1280,H=720,{sin,cos,PI}=Math;
let c,inkOn,paintOn,photo,fr;
const paper='#ffedc8',lead='#493541';
const ink='#251c34', wine='#55273c',gold='#ffd37e',rim='#ffe9a6', navy='#112d43',sea='#005965'
const sat=x=>Math.max(0,Math.min(x,1)),ss=(a,b,t)=>{let x=sat((t-a)/(b-a));return x*x*(3-2*x)}
function lin(x,y,u,v,...a){let q=c.createLinearGradient(x,y,u,v);a.forEach((k,i)=>q.addColorStop(i/(a.length-1),k));return q}
function halo(x,y,r,cl){if(!paintOn)return;let q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,cl);q.addColorStop(1,cl.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,q)}
function shape(d,f,s=ink,w=3){let p=new Path2D(d);if(f){
   if(paintOn){c.fillStyle=f;c.fill(p)}
   else if(s||f==='#fff6e1'||f===ink){c.fillStyle=f===ink?lead:paper;c.fill(p)}
 }
 if(s&&inkOn){c.lineWidth=w;c.strokeStyle=paintOn?s:lead;c.stroke(p)}}
const fill=(d,f)=>shape(d,f,null),line=(d,s=ink,w=2)=>shape(d,null,s,w)
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function dot(x,y,w,h,f,s=null,l=2){c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);if(f){c.fillStyle=paintOn?f:(s?paper:f===ink?lead:paper);c.fill()}if(s&&inkOn){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
function enter(x=0,y=0,z=1,a=0){c.save();c.translate(x,y);c.scale(z,z);c.rotate(a)}
const end=()=>c.restore()
function eye(open,up){
 const h=open,str=1-h
 line('M561 225Q605 193 676 212',wine,2)
 fill('M553 212Q589 178 652 201L679 210Q586 198 553 212',ink)
 const edge='M574 272 Q625 '+(293-120*h)+' 683 '+(269-26*h)
 const aperture=edge+'Q664 298 601 '+(281+5*h)+'Z'
 if(open>.06){
  fill(aperture,'#fff6e1')
  enter();c.clip(new Path2D(aperture));let x=636+14*up,y=273-22*up
  dot(x,y,24,34,lin(x,y-23,x,y+27,ink,'#683c39','#ee9b42'),ink,3)
  dot(x+2,y-2,13,25,ink);dot(x+9,y+19,7,4,'#ffce68')
  fill(edge+'l-9 10Q609 240 583 284Z','#4b29472e')
  dot(x-8,y-11,7,7,'#ffffee');dot(x+11,y+13,3,3,'#fffaf4');end()
  line('M610 286Q640 297 661 281',wine,1.8)
 }
 line(edge,ink,5)
 fill('M554 '+(241+33*str)+'L584 '+(243+32*str)+'Q609 '+(212+72*str)+' 685 '+(241+30*str)+'Q604 '+(222+64*str)+' 575 277L578 '+(258+19*str)+'Z',ink)
 line('M579 '+(251+20*str)+'l-17 -17M587 '+(245+29*str)+'l-13 -19',ink,3)
 line('M586 '+(226+34*str)+'Q635 '+(205+62*str)+' 672 '+(231+28*str),'#a75c46',2)
}
function mara(t,deck){
 // Near-profile performance on twos. Breezes use delayed, independently drawn contours.
 const sec=t+Number(deck)*3.58, gust=sin(sec*4.55),w=11*gust, tip=23*sin(sec*5.61-.6)
 const up=deck?1:ss(.43,.93,t),smile=deck?ss(.28,1.14,t):0
 const eyeClose=deck?(ss(1.06,1.38,t)-ss(2.3,2.53,t)):ss(.39,.5,t)-ss(.5,.64,t)+ss(1.78,1.87,t)-ss(1.87,1.99,t)
 const bend=deck?-.097*smile:.19*(1-up)-.023
 // Flat artwork stays on one peg. Only the environment has volume.
 const u=ss(8,54,fr),depth=4.2-1.5*u,k=4.2/depth
 if(photo==='film')enter(480+23*t,336+19*(1-up),1.24-.052*t)
 if(photo==='locked')enter(508,336+19*(1-up),1.135)
 if(photo==='push')enter(640-75*k-1080*(.22*u/depth+.009*u),396+(-60+19*(1-up))*k,.89*k)
 c.translate(-500,-297)
 const skin=lin(396,350,756,275,'#cc6949','#f18e5a','#ffc377'),shade='#bd5549', hair='#152440',brun='#412036',scar='#e73926'
 // Back of windswept bob and flyaways
 enter(457,315,1,bend*.5);c.translate(-457,-315)
 for(let i=1;i<=8;i++){
  let ax=44+(i-4)**2*11+22*sin(i*7.5+sec*3.8),ay=114+i*44+33*sin(i*1.4+sec*4)
  shape('M424 84Q267 '+(i*47-55)+' '+ax+' '+ay+'Q181 '+(ay+48+w)+' 295 '+(i*29+134+w)+'Q251 '+(i*42+130+w)+' '+(ax+65)+' '+(ay+25+tip)+' Q299 '+(i*42+134+w)+' 465 308L506 213Z',i%3?'#17223d':'#242f4f',ink,2)
  line('M353 '+(i*29+70)+'Q212 '+(ay+17+tip)+' '+(ax-27)+' '+(ay+1.6*w),i%2?ink:'#374e6a',2)
 }
 shape('M518 42 Q324 -9 263 209 Q219 305 86 '+(297+tip)+' Q117 315 175 310Q122 352 32 '+(337+w)+'Q145 392 238 344 Q236 371 151 390Q283 395 322 364Q296 421 250 427Q345 420 384 398L495 487L554 338Z',hair)
 fill('M315 261Q260 321 191 331Q290 332 366 258Q292 352 223 375Q367 339 426 258L473 407L377 385L405 347Q353 393 322 398Q368 355 365 316L284 354Z','#0d172b')
 line('M371 248Q260 397 64 '+(319+w)+'M318 170Q161 242 69 '+(177+w),ink,2);end()
 // Shoulders, bag strap and neck
 shape('M406 389L276 479Q205 502 137 620L101 851L724 932L693 725Q688 625 599 560L548 427Z','#ffe0a5')
 fill('M332 468Q430 562 589 565L601 597L504 566L584 623L395 552L353 590Z','#b45b48')
 fill('M283 501Q185 553 163 768L264 823L346 581Z','#e48a59')
 shape('M244 508Q274 475 327 464L391 514L321 590L225 882L149 833L228 552Z',navy)
 line('M260 524L167 832M306 570L213 871','#6f8c86',4)
 shape('M421 282L559 294L568 508L415 542L362 463Q431 387 392 285Z',skin)
 fill('M420 324L541 387L552 439L434 475L421 402Z',shade)
 // Scarf streamers, drawn in screen space with moving folds
 shape('M436 468C326 '+(378-w)+' 215 '+(529+tip)+' 36 '+(451+w)+'L-194 '+(379+tip*4)+'Q-75 '+(492+tip*3)+' 57 '+(520+tip)+'Q169 566 290 489L110 '+(567+tip*2)+'Q291 '+(564+w)+' 419 485Z','#db3228')
 fill('M399 450Q302 425 202 '+(482+w)+'Q116 '+(506+tip)+' -63 '+(429+tip*2)+'Q35 '+(519+tip)+' 158 '+(510+w)+'Q338 444 399 464Z','#ff6c32')
 shape('M354 417Q460 478 566 428L605 455L588 483L621 513L611 538L634 574Q464 581 324 460L359 462Z',scar)
 fill('M346 436Q444 504 550 467L494 499Q587 497 601 463L591 493L605 511L562 552L611 544L629 570Q452 569 342 472L380 472Z','#951e31')
 fill('M388 446Q449 477 562 431L596 451L561 445Q457 487 388 446ZM457 524Q525 545 606 502Q569 552 457 524Z','#ff883c')
 line('M434 488Q483 505 527 483M444 517Q512 543 558 510',wine,2)
 // Face and ear
 enter(457,320,1,bend);c.translate(-457,-320)
 shape('M401 281Q359 103 523 72Q673 50 695 174Q711 208 697 246Q706 279 744 311Q751 318 737 325L716 332L710 351Q720 358 709 366Q716 375 706 382L695 392Q695 419 681 432Q671 446 641 437L577 418Q526 408 487 359L459 326Z',skin,ink,3.3)
 fill('M476 293Q500 402 639 436L567 421Q495 402 472 363L412 309L413 231L616 105L689 157L600 139L577 189L573 144L536 177L544 203L515 184Z',shade)
 fill('M689 178Q709 216 693 248Q708 292 741 313L713 309L685 259Z','#ffe097')
 line('M692 169Q710 210 697 244Q705 276 745 314L718 328M689 407Q685 439 663 437',rim,4)
 fill('M719 316L741 319L703 331L679 321Z','#d56c51')
 line('M681 325Q690 321 695 326',wine)
 halo(608,331,63,'#ff5b4b70')
 for(let i=0;i<6;i++)line('M'+(570+i*10)+' '+(314+i%3*3)+'l-6 10','#d66e57',1.65)
 shape('M473 281Q433 238 412 272Q397 312 455 347Q480 355 489 323',skin)
 fill('M466 306Q453 257 425 277Q414 306 443 305L457 328L456 308Z',shade)
 line('M425 286Q432 265 454 297L453 306L465 312L462 322',wine,2)
 dot(463,342,10,10,'#ffcf54',ink);dot(466,340,4,4,'#fffedf')
 enter(463,348,1,-bend+.12*gust)
 line('M0 0V17',ink);shape('M0 9L10 29L1 44L-9 28Z','#ffcc50',ink,2)
 fill('M0 10L0 39L9 28Z',rim);end()
 eye(1-eyeClose,up)
 let open=deck?0: ss(.66,1.12,t)-ss(1.6,2.4,t)*.72
 if(!deck)shape('M664 363Q682 '+(358-6*open)+' 710 355Q708 '+(356+22*open)+' 694 '+(359+19*open)+'Q681 360 664 363','#7d3039',wine,1.8)
 else line('M657 '+(361-10*smile)+'Q676 '+(366+8*smile)+' 711 357',wine,3.2)
 line('M684 382Q693 384 698 379','#ca5a4a',2)
 // Hand-inked locks, light planes, rim
 shape('M438 266Q411 257 377 303L328 330Q353 296 352 265Q256 341 170 '+(316+w)+'Q288 294 311 187Q254 218 211 203Q252 193 283 135Q339 5 478 16Q567 -28 658 49Q733 85 716 194Q693 151 662 131L682 197Q639 170 596 99Q617 161 623 177Q569 155 554 110Q554 197 506 289L497 236Q461 287 490 343Q451 308 457 268Z',hair,ink,3.6)
 fill('M339 112Q407 21 500 33L463 51Q520 20 590 53Q465 36 367 153L391 116L361 130L398 82Z','#395777')
 fill('M477 86L511 57L533 60L516 74L552 58L574 63L550 78L528 74L532 84L519 78L480 101L489 86L447 102Z','#547796')
 fill('M529 132Q486 217 349 278L384 236L306 285L343 218Q420 169 447 128L434 161Q482 141 514 101L493 159L529 115L516 205Z','#233857')
 fill('M313 191Q249 237 205 200Q312 219 364 98L329 186L352 164L352 203L302 237Z','#233857')
 fill('M520 14Q582 -10 656 46Q730 85 715 188Q690 129 646 108L688 140Q680 71 590 36L626 42Z','#d97849')
 fill('M538 16Q647 -1 706 113L661 70L671 98L635 52Z','#ffb55c')
 line('M504 16Q575 -22 659 49Q718 80 716 187M663 132L679 187L645 150M560 116Q583 166 620 175',rim,3.4)
 line('M641 100Q669 163 755 '+(175+w)+'M632 88Q657 155 743 '+(204+tip),wine,2)
 line('M489 35Q372 63 303 176M447 200Q383 275 311 284M535 78Q514 159 465 171M559 86Q558 204 493 231M620 75L638 110',ink,2.4)
 line('M476 159Q399 289 219 '+(263+w)+'M473 62Q355 39 224 '+(138+tip)+'Q165 '+(162+tip)+' 108 109',ink,2.5)
 end();end()
}
function seaBirds(t,w=1){
 for(let j=0;j<5;j++){
  const x=867+99*j-52*t,y=115+28*sin(.83*t+j*5.4)+j*13
  let k=sin(t*(4.6+.34*j)+j*1.6)
  enter(x,y,(.78-.084*j)*w,-.11)
  fill('M0 3Q-14 '+(-8+4*k)+' -30 '+(-13*k)+' Q-11 '+(-14+4*k)+' 0 -2Q11 '+(-18+3*k)+' 31 '+(-16*k)+' Q15 '+(-11+5*k)+' 0 3','#482c3b');end()
 }
}
// The thumbnail drawings use four exposures chosen around the blink.
// They are a new timing study of the approved shot.
const poses=[0,12,18,30];
function board(f){
 const key=poses.filter(i=>i<=f).pop();
 const tilt=[.16,.17,.058,-.036][poses.indexOf(key)];
 const brown='#594243', ground='#d5ad7b',accent='#a44527';
 rect(0,0,W,H,lin(0,0,0,H,'#ffecc7','#f9dbad'));
 for(let x=0;x<W;x+=36)line('M'+x+' 0v720','#99532c17',1);
 for(let y=0;y<H;y+=36)line('M0 '+y+'h1280','#99532c17',1);
 dot(920,257,62,62,'#f9d589','#a46138',3);
 shape('M0 244L188 189L328 390L790 398L859 346L946 399L999 376L1089 311L1183 212L1300 356V404H0Z',ground,brown,3);
 line('M0 398L1280 402M0 418L1280 410',brown,2);
 for(let j=0;j<27;j++){
   let x=793+((j*173)%411), y=437+(j*83%264);
   line('M'+x+' '+y+'l'+(23+j*2)+' -3','#9d7658',j%3+1);
 }
 shape('M117 730Q161 523 341 474L379 361L494 353L624 513L739 736','#e4c29b',brown,6);
 enter(440,303,1,tilt);c.translate(-440,-303);
 shape('M409 52Q689 -8 716 184L723 243L781 319L746 342L724 425Q719 462 666 449L547 414L429 362Z','#ffe9c5',brown,6);
 shape('M536 139Q535 215 485 292L473 263Q422 204 408 290L467 350L418 426L349 454Q223 396 30 434L142 354L-23 361Q155 280 217 136Q258 -21 457 -9Q673 -57 739 158L642 85L671 181L603 128L605 191Z','#81605a',brown,6);
 line('M39 333Q130 298 265 123M64 413Q178 396 264 303M-23 444Q87 426 105 419M472 267Q451 241 438 276L460 300',brown,4);
 dot(446,193,251,230,null,'#78564377',2);
 line('M209 223Q460 196 797 225M486 -11Q524 229 474 408','#945d4199',2);
 line('M572 192Q648 154 699 190',brown,7);
 if(key===12)line('M591 264Q653 294 710 239',brown,10);
 else{
   line('M580 264Q628 200 702 242M606 267Q661 316 703 241',brown,7);
   dot(key===0?650:668,key===0?267:246,15,25,brown);
 }
 line('M702 370l35 -5 M691 386l32 -7',brown,4);
 end();
 shape('M334 417Q490 504 633 436L652 506L691 610Q488 575 310 474Q168 558 -35 519L-8 456Q133 494 334 417Z','#d88a62',brown,5);
 line('M602 499Q508 530 392 488M52 488L147 503M138 566L302 497',brown,3);
 const arr=key<18?'M838 185Q832 306 807 349l-8 -31M807 349l33 -14':'M824 343Q809 227 858 144l-31 17M858 144l-4 34';
 line(arr,accent,6);
 line('M945 82h185l-19 -13M1130 82l-20 15',accent,4);
}
function register(){
 const faint='#76542f88';
 line('M30 70V30H74M1206 30h44v40M30 650v40h44M1206 690h44v-40',faint,3);
 line('M620 360h40M640 340v40',faint,1.5);
}
function foreground(t){
 seaBirds(t*.56,.69);
 for(let j=0;j<62;j++){
   const z=2+5*Math.abs(sin(37*j)), x=640+1080*((9*(sin(j*32)*.5+.5)-3.6-.335*t+.14*cos(j+t))/z);
   const y=370+1080*(1.5*sin(245*j)+.13*cos(t*1.62+j)-.075*t)/z;
   c.globalAlpha=(.5+.5*sin(j*29+t*3))**2*.86;
   dot(x,y,7.5/z,6/z,'#ffefac');
   halo(x,y,75/z,'#ffd5746e');
 }
 c.globalAlpha=1;
 let grad=c.createRadialGradient(642,359,345,642,359,796);
 grad.addColorStop(0,'#150e3000');grad.addColorStop(1,'#150e3044');rect(0,0,W,H,grad);
 halo(882,196,389,'#ff944332');halo(911,208,212,'#ffb35920');
}
function draw(target,frame,atlas,mask,camera,boards,guides=false){
 const f=frame|0;
 c=target.getContext('2d',{alpha:false});
 c.setTransform(target.width/W,0,0,target.height/H,0,0);c.lineJoin='round';c.lineCap='round';
 inkOn=paintOn=true;photo=camera;fr=f;
 if(boards)board(f);
 else{
   if((mask&1)&&atlas){
     const k=f%20;
     c.drawImage(atlas,(k%5)*768,Math.floor(k/5)*432,768,432,0,0,W,H);
   }else{
     rect(0,0,W,H,lin(0,0,0,H,'#f6e7ce','#ffeac3','#e8c992'));
     for(let i=0;i<14;i++)line('M0 '+(i*56)+'h1280','#83432a12',1.3);
     register();
   }
   inkOn=!!(mask&2);paintOn=!!(mask&4);
   if(inkOn||paintOn)mara(Math.floor(f/2)/12,false);
   inkOn=paintOn=true;
   if(mask&8)foreground((60+f)/24);
 }
 if(guides){
   c.save();c.strokeStyle='#fffce1dd';c.lineWidth=2.2;c.shadowBlur=2;c.shadowColor='#15100d';
   c.strokeRect(44,28,W-88,H-56);
   c.setLineDash([10,9]);
   line('M427 28V692M853 28V692M44 240H1236M44 480H1236','#fffce1bd',2);
   c.restore();
 }
}
return {draw};
})();
