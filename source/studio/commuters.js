import * as T from 'three';

// Each costume is painted once. The opaque cutouts share an alpha-tested
// draw, with a separate thin-film layer only for clear umbrellas.
const wardrobes=[
  ['#263251','#445471','#15192e','#24213a','#24365f'],
  ['#805065','#ae7885','#341f3e','#47324a','#773550'],
  ['#294256','#597487','#161d31','#252d4a','#314f6d'],
  ['#73635f','#a69281','#382e41','#443040','#475c81'],
  ['#494461','#746b80','#22203a','#2f2a42','#342b55'],
  ['#34516c','#547c98','#1b233c','#24263c','#194f66'],
  ['#5a3c4d','#905361','#221d36','#3a2b3b','#62314f'],
  ['#484560','#787698','#222143','#212138','#2c3756']
];
const library=new Map();
const shapeCache=new Map();
const layout={
 coat:[2,580,-318,-20,258,1200],
 far:[590,580,-139,714,224,1697],
 leg:[968,580,-139,714,224,1697],
 canopy:[2,2,-687,-456,830,96],
 grip:[1538,2,-117,-433,372,775],
 sleeve:[1345,1238,-160,246,123,1030],
 bag:[1643,1238,-302,254,92,1048],
 phone:[589,1576,-117,239,340,697],
 drop:[1078,1576,-12,-8,12,38],
 window:[2,2,-340,351,674,1708]
};
function illustrate(index,seated,memory=false){
  const [cloth,lit,dark,hair,shade]=wardrobes[index];
  const female=(index%2)===1;
  const backpack=index===0||index===5||index===2;
  const canvas=document.createElement('canvas');
  canvas.width=seated?512:1024;canvas.height=seated?704:1024;
  const c=canvas.getContext('2d');
  c.scale(.5,.5);
  c.lineCap='round';c.lineJoin='round';
  const ink='#12182f',blue='#82b4e1',gold='#efaf87';
  let seed=490808+index*471;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function draw(piece,f){
    const [u,v,x,y,r,b]=layout[piece];
    c.save();c.translate(u-x,v-y);c.beginPath();c.rect(x,y,r-x,b-y);c.clip();f();c.restore();
  }
  const grad=(x,y,u,v,...colors)=>{
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));
    return g;
  };
  function path(d,fill,stroke=ink,width=3){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  const line=(d,col=blue,w=3)=>path(d,null,col,w);
  function dot(x,y,rx,ry,t){
    c.fillStyle=t;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  function worn(d,x,y,w,h){
    c.save();c.clip(new Path2D(d));
    for(let k=0;k<104;k++){
      const u=x+rand()*w,v=y+rand()*h;
      c.fillStyle=k%5===0?'#bdd9f749':'#0d143528';c.fillRect(u,v,rand()*4+1,rand()*16+2);
    }
    c.restore();
  }
  function head(){
    // Bent neck and a narrow rim of warm shop light on the lit cheek.
    path('M-65 168 Q-40 226 -70 270 L15 319 82 278 62 202Z','#956a71');
    path('M-42 183 L61 232 65 252 32 245 -35 219Z','#543d5a',null);
    path('M-49 170 Q-61 74 -2 38 Q88 15 116 70 Q129 91 120 121 L126 135 Q122 143 127 149 L143 167 131 173 130 181 122 184 128 191 124 198 Q125 224 111 227 Q68 230 32 210 L3 185Z',grad(-10,166,130,109,'#8b6475','#c68b83','#efb899'));
    path('M21 164 L48 89 112 87 123 114 106 117 78 137 63 183 47 201 15 185Z','#4e375581',null);
    line('M121 136 Q124 148 141 166 L132 170 M126 193 Q125 216 113 225 L97 225','#ffe2ac',4);
    line('M87 125 Q100 120 112 128','#543441',3);
    line('M86 136 Q103 144 117 141 M91 134 L98 139','#291e31',3.4);
    dot(108,144,3.6,6.8,'#3b2430');dot(110,141,1.6,1.7,'#ffdcba');
    line('M119 184 L127 184','#6e3e45',2.6);
    if(index===0||index===3){
      line('M23 143 L92 139 96 157 Q105 171 119 156 L124 138 90 138','#1e1835',4);
      line('M99 140 L113 139','#ffdeb5',2.5);
    }
    if(female&&index!==3){
      const tail=seated?'M-71 66 C-129 129 -61 223 -98 310 Q-122 371 -89 396 Q-107 375 -93 342 Q-96 430 -50 460 Q-69 437 -66 397 Q-55 423 -17 435 C-43 409 -45 372 -33 318 C-23 279 -4 216 2 150Z':index===1?'M-43 82 C-124 29 -128 160 -164 198 Q-191 228 -236 223 Q-171 260 -144 234 Q-168 267 -225 263 Q-177 292 -133 265 C-78 236 -99 147 -43 151Z':
      'M-40 112 C-160 185 -61 305 -210 394 Q-162 389 -139 363 Q-167 400 -216 418 Q-103 402 -81 354 L-100 402 Q-36 320 -43 182Z';
      path(tail,grad(-142,125,-89,320,hair,ink));
      line(seated?'M-86 96 C-109 159 -61 228 -100 321 Q-118 358 -98 387':index===1?'M-48 89 Q-119 44 -141 172 T-237 224':'M-87 167 C-124 253 -79 294 -202 390','#7484b9',4);
      if(seated){
        line('M-76 181 C-57 234 -72 260 -87 314 Q-108 365 -87 400 M-58 228 C-43 292 -90 348 -46 420 M-44 281 Q-67 369 -35 409','#495278',2.8);
        line('M-83 270 C-104 324 -137 355 -99 427 M-58 290 Q-101 404 -44 461','#1d2139',3);
      }
    }
    const back=female?
      'M35 16 C-62 -10 -130 80 -92 199 Q-79 237 -122 280 Q-81 270 -66 250 Q-82 278 -101 287 Q-32 296 6 228 L21 180 36 207 43 154 Q66 139 73 86 Q84 110 74 140 Q113 107 104 82 Q117 103 124 122 Q144 82 115 48 Q91 14 35 16Z':
      'M-42 36 Q-40 20 -7 20 L-19 5 Q27 18 51 11 L46 2 Q97 26 134 51 L117 49 Q143 66 143 98 L126 86 122 118 101 91 101 115 78 89 70 119 51 100 34 163 17 138 Q0 120 -5 165 L1 201 -31 191 -47 211 -73 187 -80 208 -91 162 -109 174 Q-102 154 -109 123 L-122 129 Q-110 102 -98 80 L-114 81 Q-84 58 -72 42 L-94 46 Q-65 30 -42 36Z';
    path(back,grad(-38,4,19,194,hair,'#1d223d','#101831'));
    path('M-88 97 Q-42 24 41 26 L13 39 57 37 Q1 50 -20 84 L-16 62 -52 95 -44 78Z','#66729266',null);
    line('M-86 94 Q-63 19 26 18 M-63 59 Q-28 20 37 26','#90b7d8',3.2);
    line('M56 17 Q98 22 125 65 M94 46 Q120 71 122 99',gold,3.4);
    line('M-61 91 Q-82 150 -57 186 M-30 91 Q-47 144 -38 165 M46 44 Q73 67 69 99 M-65 96 Q-94 136 -83 162','#535378',2);
    path('M26 158 Q2 126 -8 152 Q-15 175 22 185 L39 166Z','#af7a79','#2e1c36');
    line('M-1 157 Q9 143 17 166 L10 174','#6f4664',3);
    if(female){
      line('M27 103 Q14 150 46 231 M50 110 Q38 154 61 203 M-90 165 Q-80 250 -131 271','#17172d',4);
      line('M-40 53 Q-70 80 -58 157 M-63 115 Q-65 163 -39 201 M-13 47 Q-39 65 -35 103 M55 56 Q43 76 47 96','#4f587d',2.2);
      line('M30 39 Q96 49 93 100 M-92 113 Q-111 174 -80 224','#141b34',3.2);
      dot(12,182,4.8,4.8,'#fff1c2');line('M13 181 L15 198','#c5c4e9',2);
    }
    if(index===6){
      path('M-96 121 Q-130 20 13 13 Q106 3 131 96 L122 124 Q23 83 -96 121Z','#243751');
      line('M-97 96 Q28 59 124 102','#7293a7',6);
    }
  }
  function coat(){
    if(female)path('M-72 649 Q-105 868 -222 1098 L-184 1116 -177 1091 -164 1125 Q5 1166 191 1134 L210 1108 Q120 917 114 713Z',grad(-177,940,205,1041,dark,'#313351','#202039','#444254',dark));
    const hem=[794,1063,909,866,1042,801,848,987][index];
    const outline='M-48 232 Q-101 258 -132 305 Q-143 357 -115 464 L-107 566 Q-117 '+(hem-136)+' -202 '+(hem-9)+' Q-105 '+(hem+15)+' -66 '+(hem-2)+' L-57 '+(hem-42)+' -54 '+(hem+14)+' Q49 '+(hem+19)+' 104 '+(hem+3)+' L148 '+(hem-14)+' Q119 632 105 564 L125 450 Q136 403 84 318 L57 260Z';
    path(outline,grad(-141,509,132,547,dark,cloth,lit,cloth));
    path('M-122 333 L-58 456 -69 581 -13 813 -77 706 -86 775 -110 728 -158 730 -107 558Z',dark+'ae',null);
    path('M71 447 L115 413 84 500 50 546 76 476 43 481Z',dark+'b4',null);
    path('M91 557 L124 705 91 612 71 591 35 572Z',lit+'8d',null);
    line('M70 329 Q109 417 90 514 L101 '+(hem-23),dark,3.8);
    line('M96 363 Q135 429 110 495 L109 528 M112 588 L137 '+(hem-46),gold,4.4);
    line('M-104 313 Q-152 521 -107 547 Q-147 735 -186 '+(hem-9),blue,3.1);
    if(hem>900){
      path('M-34 587 Q-3 725 -68 '+(hem-7)+' L43 '+(hem+4)+' Q-21 795 -34 587',dark+'ca',null);
      line('M29 632 Q24 725 62 '+(hem-8),lit,5);
      line('M-122 633 Q-154 770 -210 '+(hem-87),cloth,7);
    }
    for(let i=0;i<4;i++){dot(95,455+i*93,6,7,dark);dot(97,452+i*93,3,2,'#cab5ae')}
    line('M7 615 L48 690',dark,9);line('M5 618 L44 690',lit,3);
    worn(outline,-127,301,263,hem-291);
    if(index%3===1||index===0){
      path('M-68 206 Q-33 220 70 242 L98 256 101 310 Q16 308 -81 256Z',index===1?'#814354':'#33395b');
      line('M-58 213 Q-5 237 81 251 M-60 230 Q-12 252 36 261','#c28691',3);
      line('M-5 276 Q39 275 89 290',ink,3);
    }else{
      path('M-67 218 L37 265 81 344 25 308 28 330 -59 274Z',lit);
      path('M64 256 L99 262 106 317 90 325Z',dark);
    }
  }
  function legs(far){
    const slim=female&&index!==5;
    const outline=slim?'M-101 785 L85 785 58 1180 Q47 1286 53 1377 L33 1570 23 1617 -49 1619 -61 1530 Q-57 1336 -75 1248Z':
      'M-95 746 L87 746 72 1110 74 1174 64 1190 74 1196 62 1309 55 1496 67 1563 55 1574 61 1598 Q-6 1611 -73 1597 L-61 1565 -76 1532 -84 1267 -91 1220 -83 1192Z';
    path(outline,grad(-93,911,79,950,ink,far?'#19203b':'#323c58',far?'#242a45':'#363a56',ink));
    line('M-62 963 L-53 1166 -67 1185 M-64 1238 L-37 1505','#66769e',3);
    if(!slim){
      path('M-72 1164 L41 1213 -29 1209 -82 1255 -45 1188Z',ink+'b3',null);
      line('M66 1189 L36 1217 M40 1313 L42 1514 M20 1541 L54 1559',far?'#424560':'#bd8d7c',3.5);
      line('M-63 1532 L-25 1566 -69 1586','#606480',4);
    }else{
      path('M-52 1430 Q-14 1452 47 1427 L40 1582 65 1613 -61 1634Z',far?'#141b34':'#292b42');
      line('M-54 1434 Q2 1456 43 1437',blue,4);
      line('M40 1444 L31 1569','#bd8d83',3);
    }
    path('M-62 1597 L43 1588 Q55 1608 87 1620 L143 1640 Q169 1645 169 1669 L149 1679 55 1678 0 1666 -5 1678 -78 1677 -72 1619Z',grad(-61,1613,147,1677,'#29283e','#182039','#121325'));
    line('M-61 1612 Q-76 1631 -71 1665 L-26 1670 M15 1665 Q75 1682 161 1670','#7d7692',4);
    line('M60 1616 Q72 1627 116 1636 L145 1641','#b99387',4);
    line('M57 1624 L39 1627 M68 1633 L46 1636','#63586b',3);
  }
  function luggage(){
    if(backpack){
      path('M-96 339 Q-183 360 -224 415 L-279 676 Q-288 770 -245 780 L-121 796 Q-101 784 -97 751 L-66 444Z',grad(-247,440,-102,662,'#454b66','#2c2e49','#171c34'));
      path('M-147 369 Q-119 286 -34 270 L17 292 30 339 Q-23 306 -85 355 L-103 408Z','#26283c');
      line('M-93 332 Q-63 284 11 304 M-157 367 L-216 418 -251 545',blue,4.5);
      path('M-259 567 L-164 578 -184 753 -263 732Z','#25283f');
      line('M-255 575 L-181 586 -184 610 M-137 418 L-155 520 M-156 542 L-170 715','#7e829f',4);
      line('M-154 583 L-150 618','#fbc28d',6);
      line('M-220 442 Q-193 411 -173 414','#9598aa',3);
      path('M-230 487 L-189 478 -192 522 -230 525Z','#b48768');
    }else{
      line('M44 287 L-131 738','#171b35',31);
      line('M43 286 L-131 738','#594555',19);
      line('M37 293 L-138 726','#ca9677',3);
      path('M-224 680 L-27 708 1 919 -253 913 -272 825Z',grad(-234,686,-170,913,'#5e4856','#302439','#191d35'));
      path('M-230 689 L-41 713 -39 811 -237 797Z','#473547');
      line('M-231 694 L-39 719 M-212 806 L-47 819','#b78a81',4);
      line('M-132 745 L-139 840','#231c35',17);
      dot(-134,809,9,10,'#f4b788');
      line('M-264 816 L-247 905','#949cc3',4);
    }
  }
  function arm(kind){
    const sleeve=kind==='rest'?'M-72 304 Q-12 249 39 325 L35 515 48 551 38 593 56 734 36 841 -56 849 -65 758 -86 585 -79 567 -89 519Z':
      'M-84 303 Q-21 243 22 317 Q34 341 18 392 L43 537 123 502 151 484 169 497 203 472 244 554 179 595 128 626 16 670 -43 662 Q-82 607 -83 530 L-95 424Z';
    if(kind==='rest'){
      path('M-39 841 L14 837 31 889 24 927 15 919 12 890 8 907 14 942 1 953 -14 940 -27 911 -38 892Z','#cd8b79');
      line('M4 848 L28 895 23 914',gold,4);
    }else{
      if(kind==='grip'){
        line('M54 -392 L246 584 Q252 641 287 623 Q312 614 296 580',ink,13);
        line('M51 -391 L241 541','#b7c9de',5.7);
        line('M250 543 L259 596 Q263 627 285 606','#b9937c',8);
      }else{
        path('M228 498 L270 389 317 394 279 516 234 518Z','#14253b');
        line('M234 492 L271 394 312 397','#9bdcec',5);
      }
      path('M186 490 L211 461 Q221 446 232 447 L246 438 Q267 435 272 449 L266 460 Q281 468 271 479 L274 485 265 499 266 510 243 520 222 523 202 536Z','#cc8d7d');
      line('M211 468 L231 459 242 440 262 445 M252 462 L269 465 M254 481 L266 481 M247 497 L263 497',gold,3.4);
    }
    path(sleeve,grad(-72,320,44,599,lit,cloth,cloth,dark));
    path('M-73 341 L-51 338 -31 463 -58 437 -41 551 -75 509Z',dark+'ad',null);
    line('M-76 313 Q-53 272 -8 284 M-80 328 L-86 417',blue,4);
    line('M-41 313 Q1 290 21 334 M-5 395 L16 481','#db9d87',3.2);
    if(kind==='rest'){
      line('M35 538 L-35 590 24 570 -46 639 M-50 753 L-31 793',dark,6);
      line('M-55 815 L37 805 M-56 826 L41 814',lit,4);
      dot(-30,824,6,6,'#cd9d82');
    }else{
      line('M27 468 L48 537 15 569 M-43 633 L26 595 -2 642 M58 576 L126 524 M146 496 L164 537',dark,6);
      line('M56 536 L139 493 M184 491 L205 478 222 507','#eeaf88',4.6);
      line('M178 505 L218 567',lit,5);
      dot(195,550,5,6,'#d2a58e');
    }
    worn(sleeve,-92,305,249,463);
  }
  function parasol(){
    const clear=index===3||index===7;
    const frame=[[-581,-66],[-483,-43],[-274,-28],[-19,-17],[219,-24],[428,-36],[621,-62],[708,-93]];
    // Back rim and laminated vinyl, lit by the windows over the crossing.
    if(!clear)path('M-579 -67 Q91 -208 705 -93 Q62 69 -579 -67Z',dark);
    line('M-581 -66 Q59 -171 708 -93','#7184a6',5);
    for(let i=0;i<frame.length-1;i++){
      const [x,y]=frame[i],[X,Y]=frame[i+1];
      const d='M54 -369 Q'+(.89*x+18)+' -357 '+x+' '+y+' Q'+((x+X)/2)+' '+((y+Y)/2-29)+' '+X+' '+Y+' Q'+(.89*X+18)+' -357 54 -369Z';
      const color=grad(x,-305,X,-33,i%2?lit:shade,shade,i%2?shade:dark);
      path(d,clear?grad(x,-305,X,-33,'#b1c8f882','#6780b467','#536fac58'):color,clear?'#a8c7e5':'#202244',4);
      const edge='M54 -369 Q'+(.89*x+18)+' -357 '+x+' '+y;
      line(edge,i<3?'#849fc5':'#c98e93',i%2?3.6:2.4);
      c.save();c.clip(new Path2D(d));
      if(!clear) {
        path('M-610 -282 Q-35 -348 696 -275 L696 -207 Q44 -266 -614 -156Z','#acbbf125',null);
        path('M-640 -175 Q-155 -255 710 -216 L678 -194 Q290 -188 -613 -156Z','#e4bdb51e',null);
      }else{
        line('M-575 -163 Q60 -256 623 -196','#aac9e99a',6);
        line('M-465 -221 Q74 -298 697 -245','#8ebace8a',10);
      }
      for(let j=0;j<68;j++){
        const u=-535+rand()*1220,v=-367+rand()*323;
        line('M'+u+' '+v+' l'+(u-50)*.024+' '+(4+rand()*11),rand()<.5?'#e7c5acbc':'#c5e6ffc5',1.7+rand()*2.9);
      }
      c.restore();
      line('M'+x+' '+y+' Q'+((x+X)/2)+' '+((y+Y)/2-25)+' '+X+' '+Y,i<3?blue:gold,5.2);
      dot(x,y+3,5,6,'#d9e3fc');
    }
    line('M-581 -66 Q-496 -357 54 -369 Q639 -357 708 -93','#aec0e5',6.5);
    line('M54 -367 Q639 -357 708 -93','#ffd39e',5.4);
    line('M50 -396 L55 -365',ink,16);line('M46 -396 L55 -363','#b5c7df',5);
    dot(54,-369,21,7,'#2d304e');
  }
  if(!seated){
    draw('coat',()=>{
      coat();head();
      if(memory){
        c.shadowColor='#ff923b';c.shadowBlur=7;
        line('M-77 187 Q-108 113 -87 78 Q-46 1 42 16 Q102 18 128 73 M125 110 Q120 137 141 168 L130 172 124 208 Q120 225 103 226 L72 222 M66 236 L79 267 Q127 339 121 438 L105 546','#ffcf89',12);
        line('M-68 232 Q-139 262 -136 382 M95 303 L112 354 M116 574 L124 723','#ffe3a6',9);
        line('M-53 45 Q0 4 52 27 M91 35 Q127 64 122 109 M86 312 L117 383','#fff4c6',5);
      }
    });
    draw('far',()=>legs(true));draw('leg',()=>legs(false));
    draw('bag',luggage);draw('sleeve',()=>{
      arm('rest');
      if(memory)line('M-80 322 Q-61 263 -14 283 Q26 293 32 335 M35 537 L46 571 M40 712 L49 795','#ffbf78',8);
    });draw('grip',()=>arm('grip'));
    draw('phone',()=>arm('phone'));draw('canopy',parasol);
    draw('drop',()=>{path('M0 -2 Q15 31 0 34 Q-14 30 0 -2Z','#afd7f5',null);dot(2,23,3.5,5.6,'#fff4cb')});
  }else{
    draw('window',()=>{
      // Sitting on a .46 m cushion, knees drawn across the carriage.
      for(const off of [78,0]){
        c.save();c.translate(off,0);
        path('M-93 1034 L293 1031 Q400 1051 408 1121 L432 1376 439 1468 430 1504 449 1565 425 1618 317 1613 283 1240 Q239 1201 -22 1214Z',grad(150,1026,251,1561,off?ink:'#4a4358','#25213b',ink));
        line('M51 1060 Q237 1039 314 1051 Q391 1061 401 1134',off?dark:gold,5);
        line('M316 1171 L389 1142 354 1187 M323 1367 L337 1531 M330 1555 L401 1593','#484a67',6);
        path('M316 1595 Q351 1613 427 1585 L466 1622 Q555 1630 568 1662 L552 1678 324 1674Z','#212139');
        line('M345 1663 L551 1668 M427 1590 L466 1621 518 1637','#907884',5);
        c.restore();
      }
      path('M-69 626 Q-148 632 -184 751 L-171 940 Q-189 1088 -148 1186 Q-100 1223 31 1219 L232 1218 260 1101 149 1055 Q87 941 107 797 Q91 726 43 650Z',grad(-162,786,114,921,dark,cloth,lit,cloth));
      line('M-81 632 Q-171 679 -182 769 L-173 914 M-174 954 Q-187 1108 -143 1182',blue,5);
      line('M-60 971 L-132 1009 17 1001 -82 1038 M-90 1091 L18 1077 M-86 1150 L58 1130 99 1165',dark,8);
      path('M-132 648 Q-27 605 41 668 L88 744 16 732 -107 695Z',lit);
      path('M-90 729 Q-24 669 14 733 L34 897 59 954 174 993 234 999 226 1083 64 1073 -55 1045 -85 1001 -105 846Z',grad(-70,713,80,1051,lit,cloth,dark));
      line('M-75 734 Q-42 701 -11 720 M28 884 L56 947 163 991',gold,5);
      line('M-43 898 L22 899 -42 963 -7 955 -54 1001 M72 997 L19 1023 M182 998 L168 1057',dark,7);
      path('M207 1003 Q238 1008 258 1006 L284 1011 306 1021 357 1046 Q364 1050 357 1056 L346 1054 Q356 1062 348 1065 L338 1063 Q343 1070 334 1070 L311 1065 Q305 1075 291 1069 L263 1059 226 1061 209 1051Z',grad(227,1006,253,1061,'#e7ac99','#bd8176'));
      line('M306 1036 L348 1055 M295 1043 L338 1063 M290 1053 L312 1065 M239 1022 L259 1026','#985965',2.2);
      line('M213 1007 L265 1010 284 1016 M309 1026 L344 1044','#ffce9f',3.6);
      path('M176 990 L218 993 224 1083 181 1081Z','#242644');
      line('M182 999 L185 1068 M194 999 L196 1053','#77758e',2.6);
      dot(208,1051,5.4,5.1,'#dca075');
      path('M-66 1070 Q71 1060 177 1084 L178 1172 -70 1180Z','#28243a');
      line('M-55 1078 L161 1092 M-30 1113 L91 1116','#986b64',5);
      worn('M-150 745 L77 740 82 1102 -144 1163Z',-151,749,231,366);
      path('M19 599 L50 657 74 728 23 703 -49 693 -91 662Z',grad(-45,617,37,678,'#7b6376','#332a48'));
      line('M58 673 L91 784 50 771 M90 781 L117 864',dark,4);
      line('M61 680 L85 716 M48 748 L72 760','#ebac91',3);
      path('M12 711 Q64 724 65 790 L44 820 40 788Z','#2d2846a3',null);
      line('M-64 723 Q-13 694 5 725 M-29 784 L-1 886 M-38 914 L13 892 M-33 944 L24 909','#acaaca',2.5);
      line('M-77 793 Q-56 883 -79 953 M27 853 Q13 883 31 906 M-68 988 L14 967',dark,4);
      c.save();c.translate(-34,417);c.rotate(.137);head();c.restore();
      path('M-92 628 Q-54 658 27 673 L36 696 17 717 Q-17 693 -88 704 L-99 681Z',grad(-84,632,33,695,'#3c3151','#866176','#583f5b'));
      line('M-84 650 Q-54 671 -8 678 M-78 687 Q-43 675 18 706','#c9958b',3.4);
      line('M-52 666 Q-35 684 18 684 M-62 698 L-31 690','#302744',3);
    });
  }
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

function artwork(index,seated,memory=false){
  const k=index+(seated?8:0)+(memory?16:0);
  if(!library.has(k))library.set(k,illustrate(index,seated,memory));
  return library.get(k);
}
export function paintWindow(ctx,x,y,scale,index=0,facing=1){
  const image=artwork(Math.abs(index|0)%8,true).image;
  ctx.save();
  ctx.translate(x,y);ctx.scale((facing<0?-1:1)*scale/520,scale/520);
  ctx.globalAlpha*=.91;
  ctx.drawImage(image,1,35,507,260,-306,0,1014,520);
  ctx.restore();
}
function cutouts(seated,umbrella,phone,clear){
  const key=seated?'window':clear?'vinyl':umbrella?'umbrella':phone?'phone':'still';
  if(shapeCache.has(key))return shapeCache.get(key);
  const p=[],uv=[],pieces=[],indices=[];
  function add(name,number,z,nx=5,ny=16,px=0,py=0){
    const [u,v,l,t,r,b]=layout[name],w=r-l,h=b-t;
    const start=p.length/3;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const x=w*i/nx,y=h*j/ny;
      p.push((l+x)*.001+px,1.68-(t+y)*.001+py,z);
      uv.push((u+x)/(seated?1024:2048),1-(v+y)/(seated?1408:2048));
      pieces.push(number);
      const a=start+j*(nx+1)+i;
      if(i<nx&&j<ny)indices.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);
    }
  }
  let startCap,endCap;
  if(seated)add('window',8,0,30,36);
  else{
    add('far',1,-.011,4,24);add('leg',2,-.006,4,24);
    add('coat',0,0,8,23);add('bag',5,.004);
    if(umbrella){
      add('grip',3,.008,4,16);
      startCap=indices.length; add('canopy',4,.012,18,7);endCap=indices.length;
      [[-.581,.066],[-.274,.028],[.219,.024],[.621,.062]].forEach(([x,y],i)=>add('drop',9+i,.014,1,1,x,y));
    }else if(phone)add('phone',7,.008,5,9);
    else add('sleeve',6,.008);
  }
  const geometry=new T.BufferGeometry();
  if(clear){
    geometry.addGroup(0,startCap,0);
    geometry.addGroup(startCap,endCap-startCap,1);
    geometry.addGroup(endCap,indices.length-endCap,0);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setAttribute('piece',new T.Float32BufferAttribute(pieces,1));
  geometry.setIndex(indices);geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.54;
  shapeCache.set(key,geometry);return geometry;
}
// Camera-facing vertical planes also face the reflected camera. Only the
// horizontal view vector enters the basis, keeping both feet on the road.
const commuteVS=`
  attribute float piece;
  uniform vec4 motion;
  uniform vec2 identity;
  varying float wetGlint;
  varying vec4 trainLight;
  varying vec3 silhouette;
  vec4 billboardPosition(){
    vec3 p=position;
    silhouette=vec3(piece,p.y,fract(identity.y*.381966));
    float t=motion.x, rain=motion.y, walking=motion.z;
    float phi=motion.w, phase=t*5.82+phi, sway=sin(t*1.47+phi);
    float gait=cos(phase)*walking;
    float bob=walking*.028*sin(phase)*sin(phase);
    float wind=.34+.66*rain;
    float height=p.y;
    wetGlint=1.;
    if(piece==0.||piece==6.||piece==3.){
      float coat=pow(max(0.,cos(13.2*height+2.7*p.x-1.64*t+phi)),14.);
      wetGlint+=coat*wind*.18;
    }
    if(piece==4.)wetGlint+=.19*pow(.5+.5*cos(13.*p.x-4.6*t+phi),9.);
    trainLight=vec4(0.);
    if(piece==1.||piece==2.){
      float signLeg=piece==1.?-1.:1.;
      float swing=max(0.,sin(phase)*signLeg);
      float hip=clamp((.867-p.y)/.774,0.,1.);
      float knee=1.-abs(2.*hip-1.);
      float stride=(-.342*cos(phase)+.034*cos(phase*3.))*signLeg;
      p.x+=walking*(stride*hip+.143*swing*knee)+signLeg*.053*(1.-walking)*hip;
      p.y+=bob*(1.-hip)+walking*(.108*swing*swing*hip+.039*swing*knee);
      p.y+=walking*swing*cos(phase)*signLeg*p.x*.043*smoothstep(.8,1.,hip);
      if(piece==1.)wetGlint=.75;
    }else if(piece==8.){
      float top=smoothstep(.58,1.23,p.y);
      p.xy+=vec2(.007*sway,.005*cos(t*1.92+phi))*top;
      // Colour from windows in passing buildings rolls over the hair and
      // shoulders. A narrow cyan band is followed by a longer amber wash.
      float sweep=3.4*t+phi+5.9*(p.x-.36*height);
      float pulse=pow(.5+.5*cos(sweep),5.)*(.6+.4*sin(.77*t+phi));
      float lamp=pow(.5+.5*cos(2.06*t+phi+4.4*(p.x+.32*height)),4.);
      trainLight=vec4((vec3(.13,.56,1.3)*pulse+vec3(.89,.308,.117)*lamp)*(.42+.58*top),1.);
      float hair=smoothstep(.07,.19,-p.x)*smoothstep(.75,.86,height)*(1.-smoothstep(.98,1.19,height));
      p.x+=hair*.008*sin(t*2.35+phi+height*9.);
    }else{
      p.y+=bob+.006*sway;
      p.x+=.014*sway*height+.016*gait;
      if(piece==0.){
        float hem=1.-smoothstep(.47,1.073,height);
        float tips=smoothstep(.05,.20,-p.x)*smoothstep(1.14,1.39,height);
        p.x+=wind*(hem*(.027*sway-.035+.048*gait)+tips*.024*sin(3.74*t+phi+height*9.));
      }else if(piece==5.){
        p.x+=.024*gait-.012*sway;
      }else if(piece==6.){
        p.x+=.187*gait*clamp((1.372-height)/.608,0.,1.);
        p.y+=.026*gait*gait*clamp((1.372-height)/.608,0.,1.);
      }else if(piece==3.||piece==4.||piece>=9.){
        float tilt=.018*sin(1.78*t+phi)+.029*gait;
        p.x+=tilt*(height-1.21);
        p.y-=tilt*(p.x-.226);
        if(piece>=9.){
          float age=fract(t*(1.24+piece*.061)+phi*.61+piece*.629);
          p.y-=.65*age*age;p.x-=.04*age;
          if(age>.68||rain<.1)p.y-=7.;
        }
      }
    }
    vec3 origin=modelMatrix[3].xyz;
    vec3 n=normalize(vec3(cameraPosition.x-origin.x,0.,cameraPosition.z-origin.z+.000001));
    vec3 tangent=vec3(n.z,0.,-n.x);
    if(piece==8.){
      // The seated silhouette is anchored against the carriage's Z-aligned
      // backrest. Limit its turn as the camera passes close to the bench.
      float dx=clamp(tangent.x,-.117,.117);
      tangent=vec3(dx,0.,sign(tangent.z)*sqrt(1.-dx*dx));
      p.x*=1.074;
    }
    vec3 world=origin+tangent*(p.x*identity.x*length(modelMatrix[0].xyz))+vec3(0.,p.y*length(modelMatrix[1].xyz),0.)+n*p.z;
    if(piece==8.){
      // Pull the shins in front of the seat along their sightlines. This
      // preserves the projected pose and keeps the knees clear of the cushion.
      float shins=smoothstep(.08,.319,p.x)*(1.-smoothstep(.47,.608,p.y));
      world=mix(world,cameraPosition,.39*shins);
    }
    return viewMatrix*vec4(world,1.);
  }
`;
export function makeCommuter({index=0,pose='stand',facing=1,umbrella=false,scale=1,memory=false}={}){
  const style=Math.abs(index|0)%8,seated=pose==='window';
  const map=artwork(style,seated,memory);
  const group=new T.Group();
  group.name='Passenger '+index+' / '+pose;
  group.scale.setScalar(scale);
  const motion=new T.Vector4(0,.5,pose==='walk'?1:0,index*4.217);
  const identity=new T.Vector2(facing<0?-1:1,style);
  const material=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.34});
  material.onBeforeCompile=s=>{
    s.uniforms.motion={value:motion};s.uniforms.identity={value:identity};
    s.vertexShader=commuteVS+'\n'+s.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=billboardPosition(); gl_Position=projectionMatrix*mvPosition;');
    s.uniforms.echo={value:memory?1:0}
    s.fragmentShader='varying float wetGlint; varying vec4 trainLight; varying vec3 silhouette; uniform float echo;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
      #include <alphatest_fragment>
      diffuseColor.rgb*=wetGlint;
      // Preserve the outer gesture and let the window light pick out the
      // shoulder. The face, hands and hair read as a single dark value.
      float part=floor(silhouette.x+.5);
      if(part<7.5 && part!=4.){
        float h=smoothstep(.15,1.82,silhouette.y);
        vec3 night=mix(vec3(.003,.005,.014),vec3(.011,.02,.048),h);
        night*=.79+.33*silhouette.z;
        float gleam=dot(diffuseColor.rgb,vec3(.25,.60,.15));
        float seam=min(.26,gleam)*.061*(1.-smoothstep(1.27,1.45,silhouette.y));
        vec3 key=mix(vec3(.077,.14,.239),vec3(.257,.112,.082),silhouette.z*.57+echo*.4);
        float edge=1.-texture2D(map,vMapUv+vec2(-.00175,.0016)).a;
        float rim=(part==0.?1.:.32)*edge*h*(.32+1.54*echo);
        night+=echo*mix(vec3(.008,.006,.013),vec3(.037,.018,.021),h);
        diffuseColor.rgb=(night+vec3(.55,.73,1.)*seam+key*rim)*wetGlint;
      }else if(part==4.){
        diffuseColor.rgb=vec3(.004,.009,.023)+diffuseColor.rgb*.49;
      }
      if(trainLight.a>.5){
        vec2 stepUV=vec2(.0048,.0038);
        float a=min(texture2D(map,vMapUv+stepUV).a,texture2D(map,vMapUv+vec2(-stepUV.x,stepUV.y)).a);
        float rim=1.-smoothstep(.2,1.,a);
        diffuseColor.rgb+=trainLight.rgb*(.038+rim*1.16+.37*diffuseColor.rgb);
      }
    `);
  };
  material.customProgramCacheKey=()=>'rain-commuter-v3';
  const phone=pose==='stand'&&[0,3,5].includes(style);
  const clear=umbrella&&!seated&&(style===3||style===7);
  let materials=material;
  if(clear){
    const vinyl=new T.MeshPhysicalMaterial({map,transparent:true,opacity:.7,roughness:.1,ior:1.46,
      metalness:.017,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,flatShading:true,alphaTest:.038});
    vinyl.onBeforeCompile=s=>{
      material.onBeforeCompile(s);
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight=diffuseColor.rgb*.83+totalSpecular*.46;
        #include <opaque_fragment>`);
    };
    vinyl.customProgramCacheKey=()=>'rain-vinyl-1';
    materials=[material,vinyl];
  }
  const actor=new T.Mesh(cutouts(seated,umbrella,phone,clear),materials);
  group.add(actor);
  return {group,update(t,energy=.42){motion.x=t;motion.y=energy}};
}
