/* Original line drawings. Only scene names and art direction constants enter the SVG. */
const Boards = (() => {
  const night='#0b241c';
  const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
  const ink = d => '<path d="'+d+'"/>';
  const solid = d => '<path fill="'+night+'" d="'+d+'"/>';
  function palm(x,y,size) {
    return '<g transform="translate('+x+' '+y+') scale('+size+')">'+
      solid('M-6 0 Q-12 -63 15 -119 Q-4 -70 2 0Z')+
      repeat(9,i=>ink('M'+(-3+Math.floor(i*i/6))+' '+(-i*12-6)+'l6 -3'))+
      '<g transform="translate(15 -119)">'+[-80,-45,-15,14,43,78,122,160].map((r,i)=>
        '<g transform="rotate('+r+') scale('+(i%2?1:.76)+')">'+
        solid('M0 0Q38 -38 82 5Q60 -3 51 -2L46 -8L47 -2L30 -4L23 -9L24 -4Z')+
        ink('M0 0Q35 -20 70 0')+'</g>').join('')+'</g></g>';
  }
  function villa(x,y,k) {
    return '<g transform="translate('+x+' '+y+') scale('+k+')">'+
      solid('M0 0V-55H101V0ZM-12 -54L19 -78H77L114 -54Z')+
      ink('M-9 -58H107 M12 0V-54 M89 -54V0M0 -6h101M0 -17h101M28 -6V-43H73V-6M51 -43V-6')+
      repeat(7,i=>ink('M'+(19+i*9)+' -78l'+(i*4-12)+' 24'))+
      repeat(16,i=>ink('M'+(i*6+5)+' -16v10'))+
      '<path d="M31 -39h17v17H31zM54 -39h16v17H54z" fill="currentColor" opacity=".28"/></g>';
  }
  function shore(house) {
    return '<g stroke-width="1.55">'+
      '<circle cx="301" cy="104" r="52" stroke="none" fill="currentColor" opacity=".14"/>'+
      '<circle cx="301" cy="104" r="44"/>'+
      repeat(10,i=>ink('M'+(301-Math.sqrt(1920-(i*8-32)**2))+' '+(72+i*8)+'H'+(301+Math.sqrt(1920-(i*8-32)**2))))+
      ink('M80 105h72m-24 -7h74m-26 -6h34M325 77h100m-49 8h77 M206 60q10 -6 17 4q3 -8 15 -8m-25 -15q6 -2 11 4q3 -6 10 -5 M359 48q11 -3 15 6q6 -9 18 -7')+
      solid('M0 75L96 108L145 98L215 130L260 132L301 155L350 135L392 128L465 80L552 130L640 95V236H0Z')+
      ink('M0 135L130 151L205 144L285 166H348L440 138L550 144L640 133M0 172H640')+
      repeat(104,i=>ink('M'+((i*71+1)%634)+' '+(177+(i*31)%94)+'h'+(4+i*7%29)))+
      repeat(18,i=>ink('M'+(264+(i*13)%60)+' '+(180+i*4.5)+'h'+(6+i*11%44)))+
      solid('M217 203h63l-9 9h-42zM244 154v46h-24zM248 165v34h20z')+
      ink('M225 216h70m-64 4h34')+
      (house?villa(423,207,1.35)+palm(553,217,1.32):villa(457,183,.67)+villa(540,187,.82)+palm(451,191,.72))+
      palm(67,266,1.55)+palm(132,255,1.05)+
      solid('M-10 229L165 252L335 269L654 211V380H-10Z')+
      ink('M0 260L320 290L640 242M0 300L320 335L640 273M0 316L320 353L640 289M155 270l-76 90M442 273l84 87')+
      '</g>';
  }
  const coffee='<g stroke-width="3">'+
    '<ellipse cx="319" cy="284" rx="158" ry="26" fill="'+night+'"/><ellipse cx="319" cy="281" rx="129" ry="15"/>'+
    solid('M401 160Q493 132 469 200Q460 225 400 242L399 225Q458 206 452 177Q450 165 408 182Z')+
    solid('M209 143Q212 238 262 275Q318 293 371 275Q421 239 424 143Z')+
    '<ellipse cx="316.5" cy="143" rx="107.5" ry="20" fill="'+night+'"/><ellipse cx="317" cy="147" rx="94" ry="12"/>'+
    ink('M221 177Q309 210 412 177M246 242Q319 270 388 242M283 230h68m-63 -4 16 -17 16 18 14 -12 13 12 M240 199l6 19m7 -15 5 19')+
    '<g class="curl">'+ink('M287 120C231 68 349 78 292 25M324 114C284 76 376 62 338 20M359 119Q338 97 369 70')+'</g></g>';
  const key='<g stroke-width="3" transform="rotate(-18 320 190)">'+
    '<circle cx="317" cy="146" r="45" fill="'+night+'"/><circle cx="317" cy="146" r="38"/>'+
    solid('M284 144l-82 48v79l82 46 77 -46v-79z')+
    ink('M284 155l-72 42v68l72 41 66 -41v-68zM249 263h65m-58 6h49')+
    '<circle cx="284" cy="178" r="7"/><text x="281" y="248" font-size="49" fill="currentColor" text-anchor="middle" stroke="none">07</text>'+
    solid('M343 170Q397 116 422 184Q428 203 402 223L458 281L443 298L427 281L414 290L404 278L411 266L382 235Q331 245 343 170Z')+
    '<circle cx="378" cy="186" r="17"/>'+ink('M358 144q5 17 3 41m34 46 56 59M286 178q-20 -35 -5 -53')+'</g>';
  function card(stay) {
    return '<g fill="'+night+'"><rect x="93" y="83" width="454" height="196" rx="8" stroke-width="3"/>'+
      '<rect x="102" y="92" width="436" height="178" rx="5"/></g>'+
      ink('M246 149h148m-121 -6h93m-69 -7a23 23 0 0 1 46 0M201 218h238')+
      '<g text-anchor="middle" stroke="none" fill="currentColor"><text x="320" y="201" font-size="48" font-family="Georgia,serif">'+(stay?'ISLA HOUSE':'FIRST LIGHT')+'</text>'+
      '<text x="320" y="250" font-size="22" letter-spacing="3">'+(stay?'BOOK A WEEKEND':'OPEN AT SIX')+'</text></g>';
  }
  function draw(kind, stay, variant, label, moving=false) {
    let art=shore(stay);
    if(kind==='detail'){
      art='<g opacity=".25">'+art+'</g>'+(stay?key:coffee);
      if(variant==='a') art+=stay?ink('M0 27H640M84 0V360M556 0V360M0 330H640'):'<g stroke-width="3">'+ink('M521 -6L414 71l-54 4 40 -32 40 -49M358 75l-16 69m21 -70 -17 70')+'</g>';
      if(variant==='b') art+=stay?ink('M75 54H214V304H75Z M104 98H189M104 121H184M104 144H184M104 167H174M104 245H155'):'<g stroke-width="2">'+ink('M466 292Q513 266 549 302M470 297Q511 283 547 304M547 304l81 18')+'</g>';
    }
    if(kind==='end')art='<g opacity=".55">'+art+'</g>'+card(stay);
    return '<svg viewBox="0 0 640 360" role="img" aria-label="'+label+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+
      '<g class="'+(moving?'slide-view':'still-view')+'">'+art+'</g>'+
      ink('M22 51V22H51M589 22H618V51M618 309V338H589M51 338H22V309')+'</svg>';
  }
  return {draw};
})();
