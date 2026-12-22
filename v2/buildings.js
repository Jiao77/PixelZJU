export const CampusArt = (() => {
  const ink = '#283654', slate = '#465675', shade = '#708293', stone = '#b4b7ae';
  const beige = '#e3d2b1', ivory = '#fff1d0', white = '#fffbdf';
  const teak = '#6e3538', red = '#ac4940', ochre = '#d5774f', gold = '#ffcf69';

  // 字牌按 11 × 11 点阵画，在各浏览器上保持像素边缘。
  const glyph = {
    求:[40,36,2047,32,562,292,112,168,292,1571,96],
    是:[508,260,508,260,508,0,2047,288,318,736,1087],
    大:[32,32,32,2047,32,80,80,136,260,514,1025],
    讲:[548,292,127,1828,292,292,511,292,356,420,324],
    堂:[292,168,2047,1025,508,260,508,32,1022,32,2047],
    图:[2047,1089,1277,1289,1137,1165,1313,1041,1121,1041,2047],
    书:[64,1020,68,68,2047,65,81,73,65,67,64],
    馆:[520,575,929,1214,290,318,288,318,290,418,318],
    食:[32,216,806,1533,260,508,260,509,294,368,399],
    东:[64,128,2047,160,288,1022,32,296,548,1058,96],
    一:[0,0,0,0,0,2047,0,0,0,0,0],
    浙:[643,412,144,1520,671,146,466,146,402,658,1426],
    江:[512,383,8,1032,520,8,264,264,520,520,1279],
    学:[580,296,2047,1025,508,8,48,2047,32,32,96]
  };

  function painter(ctx, x, y, w, h) {
    const left = Math.round(x) - w/2, top = Math.round(y) - h;
    function r(x,y,w,h,c) {
      ctx.fillStyle = c;
      ctx.fillRect(left+x,top+y,w,h);
    }
    function line(x,y,u,v,c) {
      const n = Math.max(Math.abs(u-x),Math.abs(v-y));
      for(let i=0;i<=n;i++)
        r(x+Math.round((u-x)*i/n), y+Math.round((v-y)*i/n),1,1,c);
    }
    function sign(s,x,y,c) {
      const a=x-Math.floor((s.length*13-2)/2);
      for(let i=0;i<s.length;i++)
        glyph[s[i]].forEach((row,j)=>{
          for(let k=0;k<11;k++) if(row & (1024>>k)) r(a+i*13+k,y+j,1,1,c);
        });
    }
    function steps(x,y,w,h) {
      for(let i=0;i<h;i++) {
        const ext = i>>1;
        r(x-ext,y+i,w+2*ext,1,i%2 ? (i<h/2?'#969caa':'#a2a49f') : (i<h/2?'#e2d9c5':ivory));
        if(i%2===0) for(let j=8+(i%4)*5;j<w+ext;j+=28) r(x+j,y+i,1,1,stone);
      }
    }
    function glass(x,y,w,h,lit) {
      r(x,y,w,h,ink);
      const panes = lit ? ['#8b5c53','#c88456','#ffbc65','#ffe29a'] :
        ['#305474','#3a7391','#589ab0','#94d6d4'];
      r(x+1,y+1,w-2,h-2,panes[1]);
      r(x+1,y+1,w-2,2,panes[0]);
      r(x+1,y+h-3,w-2,2,panes[2]);
      const b = Math.round(w*.56);
      for(let k=0;k<h-4;k++) {
        const dx=b-Math.floor(k*.7);
        if(dx>0 && dx+1<w-1) r(x+dx,y+k+3,2,1,panes[2]);
        if(dx>3)r(x+dx-3,y+k+3,1,1,panes[2]);
      }
      r(x+2,y+3,1,h-5,panes[3]);
      r(x+1,y+h-2,w-2,1,panes[0]);
    }
    function moulding(x,y,w) {
      r(x,y,w,4,slate);
      r(x,y,w,1,white);
      r(x,y+1,w,1,beige);
      r(x+1,y+2,w-2,1,shade);
    }
    function pot(x,y) {
      r(x-6,y-5,13,5,teak);r(x-5,y-5,10,4,red);r(x-4,y-5,5,4,ochre);
      r(x-7,y-6,15,2,red);r(x-7,y-6,10,1,'#ffb572');
      r(x-6,y-10,13,4,'#275455');r(x-3,y-12,7,6,'#2e7959');
      for(let i=-3;i<=3;i++){
        const j=y-10-(3-Math.abs(i))-(i&1);
        r(x+i*2-1,j+1,3,3,i>0?'#3d9960':'#65b85b');
        r(x+i*2-1,j,2,2,i%2? '#c7dd58':'#97d864');
        if(i%3)r(x+i*2,j-1,2,2,i%2?'#ff986c':'#fff59c');
      }
    }
    return {r,line,sign,steps,glass,moulding,pot};
  }

  function hall(ctx,x,y) {
    const {r,line,sign,steps,moulding} = painter(ctx,x,y,256,130);
    // 侧殿与正殿的檐口弧线不相同，瓦垄跟着两端一起向上翘。
    function roof(hw,top,base,curl,hip) {
      for(let j=-hw;j<hw;j++) {
        const a=Math.abs(j+.5), u=128+j;
        const flare=Math.pow(Math.max(0,(a/hw-.58)/.42),3);
        const b=base-Math.round(curl*flare);
        const t=Math.min(b-1,top+Math.round(Math.max(0,a-(hw-hip))*(base-curl-top)/hip));
        const cap = Math.max(0,a-(hw-hip));
        const band=(j+hw)%4;
        r(u,b,1,5,ink);
        r(u,b+2,1,1,'#664249');
        for(let k=t;k<b;k++) {
          const ridge=(band+Math.round(Math.sign(j)*cap*(b-k)/(b-t)*.47)+40)%4;
          const c=cap>0 ? ['#526782','#304259','#33485e','#24314e'] :
            k<=top+3 ? ['#8397ac','#6e889f','#526782','#3c5670']:
            k>=b-4 ? ['#91a6ad','#536c8b','#45597a','#2a3c5a']:
            ['#7992a3','#58728c','#485f78','#344b6b'];
          r(u,k,1,1,c[ridge]);
        }
        r(u,t,1,1,ink);
        r(u,t+1,1,1,'#9aabb2');
        r(u,b-1,1,1,band===0?'#b6c9c0':'#586d87');
        r(u,b,1,1,'#233450');
        r(u,b+1,1,1,band===0?'#c5c0a0':'#52647b');
      }
      for(const s of [-1,1]) {
        const a=s<0?128-hw:128+hw-1;
        r(a+(s<0?0:-2),base-curl-3,3,3,ink);
        r(a+(s<0?0:-1),base-curl-4,2,2,'#405672');
        r(a,base-curl-4,1,1,stone);
      }
    }
    // 台基与两侧回廊。
    r(10,55,236,55,ink);
    r(12,60,232,42,'#857f82');
    for(const a of [12,194]) {
      r(a,63,50,22,teak);
      for(let j=0;j<10;j++) {
        r(a+j*5,65,4,16,ink);
        r(a+j*5+1,66,2,14,'#49677c');
        r(a+j*5+1,67,1,10,'#7ea2a6');
      }
      r(a,71,50,1,ink);
      r(a,78,50,1,ink);
      for(let j=0;j<4;j++) {
        r(a+j*15,60,5,28,teak);
        r(a+j*15+1,60,2,28,red);
      }
      for(let j=0;j<5;j++){
        r(a,82+j*5,50,4,j<2?'#bcb7a9':'#d9cab3');
        for(let k=(j%2)*7;k<50;k+=16)r(a+k,82+j*5,1,4,'#a8a099');
      }
      moulding(a-2,80,54);
    }
    r(27,30,202,21,teak);
    r(27,32,202,5,'#442d3e');
    roof(109,10,37,10,45);
    r(76,6,104,5,ink);r(76,6,104,1,'#788a98');r(79,8,98,1,'#50687d');
    for(const a of [76,175]){
      r(a,2,5,7,ink);r(a+1,0,3,6,ink);r(a+1,1,2,2,'#84999e');
      r(a-2,4,8,2,'#344459');r(a-1,4,6,1,'#586e83');
    }
    r(13,48,230,16,'#3c2838');
    for(let a=16;a<247;a+=10){
      r(a-2,56,7,3,red);r(a,59,3,3,'#965247');r(a,59,2,1,'#de9467');
    }
    roof(127,39,55,12,22);
    // 檐下的木门、透光格栅。
    r(53,48,150,53,ink);
    for(let a=55;a<201;a+=10) {
      r(a,61,9,35,teak);
      r(a+1,65,7,18,'#466378');
      r(a+2,68,5,12,'#76969c');
      r(a+1,72,7,1,'#693835');r(a+4,65,1,18,teak);r(a+1,77,7,1,teak);
      r(a+1,84,7,10,'#ae5742');r(a+2,85,5,8,'#7a3a38');
      r(a+2,85,4,1,'#522c39');r(a+8,66,1,29,'#ca7651');
      r(a+2,81,2,2,'#edaf59');
    }
    for(let a=51;a<207;a+=22) {
      r(a-4,51,9,48,ink);
      r(a-3,55,7,42,'#84363a');r(a-3,58,5,36,'#b64e3d');
      r(a-2,66,2,28,'#e17a50');r(a-3,65,1,29,'#c46447');
      r(a+2,63,1,32,teak);
      r(a-4,94,9,4,shade);r(a-4,94,8,2,beige);r(a-5,97,11,2,ivory);
      r(a-8,54,17,3,teak);r(a-6,57,13,3,red);r(a-4,60,9,2,teak);
      r(a-6,57,9,1,ochre);r(a-2,59,4,1,'#f2ad56');
    }
    r(49,48,158,6,teak);r(49,49,158,1,ochre);
    for(let a=54;a<207;a+=11) {
      r(a-4,47,8,4,'#623144');r(a-2,51,4,2,red);
      r(a-3,49,5,1,'#c37854');r(a-2,51,2,1,gold);
    }
    roof(87,26,43,6,26);
    r(92,44,72,19,ink);r(94,45,68,17,'#c98842');
    r(95,46,66,15,'#293446');r(96,47,64,1,'#3c4250');
    sign('求是大讲堂',127,48,gold);
    for(const a of [62,193]){
      r(a,60,1,21,teak);r(a-3,65,7,10,'#963139');r(a-4,67,9,6,'#a12e38');
      r(a-3,67,6,6,'#e84737');r(a-2,67,2,6,'#ff8b46');
      r(a-2,65,5,1,gold);r(a-2,74,5,1,gold);r(a-1,76,2,4,'#ed953c');
    }
    r(6,103,244,11,slate);
    r(7,104,242,9,stone);r(7,104,242,2,ivory);
    for(let a=8;a<247;a+=14)r(a,107,1,6,shade);
    r(40,98,176,7,stone);r(40,98,176,2,ivory);
    steps(62,99,132,12);
    steps(45,111,166,19);
    for(const side of [-1,1]) {
      for(let k=0;k<31;k++) {
        const a=128+side*(k<12?69+k:87+Math.floor((k-12)*.65));
        r(a-4,99+k,9,1,shade);r(a-4,99+k,6,1,beige);r(a-3,99+k,3,1,white);
      }
      for(let j=0;j<4;j++){
        const a=128+side*(69+j*4),b=90+j*4;
        r(a-2,b,5,10,shade);r(a-2,b,3,10,ivory);
        r(a-3,b,7,2,white);r(a-1,b-2,3,2,ivory);
        if(j<3)line(a,b+3,a+4*side,b+7,white);
      }
    }
  }

  function library(ctx,x,y) {
    const {r,line,sign,steps,glass,moulding,pot} = painter(ctx,x,y,210,115);
    // 挑檐后方的环形塔冠。
    r(91,6,60,43,ink);r(92,6,58,43,'#517283');
    for(let j=0;j<8;j++) {
      r(92,7+j*3,58,1,'#a5b5b1');r(92,8+j*3,58,1,'#829699');
    }
    r(99,3,44,22,'#36506a');r(101,4,39,11,'#bddfd0');
    for(let i=0;i<40;i+=8) {
      line(121+Math.round((i-20)*.8),15,101+i,4,'#314253');
      r(101+i,5,2,11,ink);
    }
    for(let j=-23;j<23;j++){
      const a=121+j,b=Math.round(4*Math.pow(j/23,2));
      r(a,b,1,4,ink);r(a,b,1,1,'#99b6b3');r(a,b+1,1,1,shade);
      r(a,13-b,1,23,'#5298ad');r(a,14-b,1,2,'#accdc5');
      if(j%5===0) r(a,15-b,1,19,'#2e6077');
      if(j>-14 && j<-6) r(a,16-b,1,12,'#88c8ca');
    }
    moulding(98,20,46);
    r(2,27,196,73,ink);
    r(3,29,194,69,beige);
    for(let a=5;a<196;a+=18) {
      for(let j=0;j<4;j++) {
        glass(a,34+j*15,17,15,false);
        r(a+8,34+j*15,1,15,'#324968');
        r(a,39+j*15,17,1,'#375877');
      }
      r(a-2,32,2,64,ivory);
    }
    moulding(2,26,197);
    r(2,94,196,6,shade);r(3,94,194,3,ivory);
    // 透光中庭，深色窗棂把湖面反射分割成不同小块。
    r(34,37,165,60,'#283958');
    for(let j=0;j<3;j++) {
      const yy=47+j*15;
      r(35,yy,162,13,'#3c6178');
      for(let a=36;a<192;a+=10) {
        glass(a,yy,10,14,(a===56 || a===156) && j===2);
        r(a,yy,10,3,'#273d56');
      }
      r(35,yy+13,162,2,'#afaa9b');
      r(35,yy+13,162,1,'#d8c5a2');
    }
    r(35,45,162,7,'#2d405b');
    for(let a=38;a<200;a+=22){
      r(a+3,48,9,49,'#3a445b');r(a,47,7,50,shade);
      r(a,49,5,47,'#f0daaf');r(a,52,2,44,white);
      for(let j=58;j<96;j+=8)r(a,j,6,1,'#bfafa0');
      r(a,48,7,5,'#809294');r(a-1,94,9,3,ivory);
    }
    for(let j=0;j<18;j++) {
      const start=34-Math.floor(j/2),w=164+j;
      r(start,25+j,w,1,slate);
      r(start+1,25+j,w-2,1,'#a7d7d3');
      for(let a=0;a<10;a++) {
        const dx = start+2+Math.round((w-4)*a/10);
        r(dx,25+j,1,1,'#5d8997');r(dx+1,25+j,1,1,'#eff2d6');
        if(a===1 || a===2 || a===7)r(dx+2,25+j,Math.min(7,Math.max(0,j-2)),1,'#d4f4df');
      }
      if(j%5===0) {
        r(start,25+j,w,1,'#718e9a');r(start,26+j,w,1,ivory);
      }
      r(start+1,25+j,3,1,white);r(start+w-4,25+j,3,1,stone);
    }
    r(24,42,185,6,slate);r(24,42,185,2,white);r(25,44,183,2,'#8c9c9b');
    r(78,70,76,27,ink);r(79,71,74,25,'#487d92');
    for(let j=0;j<6;j++) {
      const a=81+j*12;
      glass(a,73,12,23,false);
      r(a+11,73,1,23,'#a8cac4');r(a,80,11,1,'#9eb7b3');
      r(a+(j%2?2:9),86,1,5,white);
    }
    r(77,65,78,9,ink);r(77,66,78,3,'#b9e5db');r(77,69,78,2,'#719ea5');
    r(92,57,48,16,'#77473b');r(93,58,46,14,'#a4573b');
    sign('图书馆',115,59,white);
    r(15,96,190,7,shade);r(16,96,188,5,'#ddcdb3');r(15,96,190,2,ivory);
    steps(49,97,133,18);
    for(const a of [30,199]){
      r(a-8,97,16,9,shade);r(a-9,97,15,8,beige);r(a-9,97,16,2,white);
      pot(a-1,97);
    }
  }

  function dining(ctx,x,y) {
    const {r,line,sign,steps,glass,moulding,pot} = painter(ctx,x,y,192,95);
    r(8,7,176,80,slate);r(9,8,174,78,beige);
    r(10,8,172,13,'#7f9ea8');r(13,10,166,10,'#a8c4bd');
    for(let a=12;a<180;a+=14) {
      r(a,10,1,10,'#cfe0c8');
      r(a,23,13,34,ivory);glass(a,27,12,22,false);r(a+6,27,1,21,'#2c516c');
      r(a,34,12,1,ink);r(a,35,12,1,'#7ab7ba');
    }
    for(const a of [16,136]) {
      r(a+3,6,30,8,shade);r(a,4,29,9,slate);r(a,4,29,4,white);
      r(a+1,8,27,4,beige);r(a+3,9,22,2,shade);
      for(let i=0;i<5;i++) r(a+4+i*5,9,2,2,beige);
    }
    moulding(5,19,182);
    r(9,23,174,3,'#637584');
    r(9,46,174,7,ivory);moulding(6,48,180);
    for(const a of [9,61,124,176]){
      r(a,24,7,32,shade);r(a,25,5,31,ivory);
      r(a,25,1,30,white);r(a,25,6,3,stone);
    }
    r(65,4,62,46,slate);r(66,7,60,43,'#6e92a5');
    for(let j=0;j<5;j++){
      const a=68+11*j;
      glass(a,9,11,37,false);
      r(a+9,10,1,35,stone);
      r(a,21,11,1,shade);r(a,22,11,1,ink);
      r(a,27,11,1,ivory);
    }
    moulding(63,1,66);r(64,4,64,2,stone);r(64,6,64,1,ink);
    r(58,50,76,39,ink);
    for(let a=64;a<128;a+=13) {
      glass(a,58,13,29,a===64||a===116);
      r(a,66,13,1,stone);r(a+1,73,11,1,'#e59145');r(a+3,76,1,5,white);
    }
    r(88,67,16,19,'#28405a');r(89,70,14,3,'#466880');r(90,83,12,3,'#758282');
    steps(64,87,64,8);
    for(const a of [60,127]) {
      r(a,55,5,33,slate);r(a+1,55,3,32,beige);r(a+1,55,1,32,white);
      r(a-1,86,7,3,stone);r(a-1,86,5,1,white);
    }
    for(let k=0;k<10;k++){
      const a=59-Math.floor(k/2),w=74+k;
      r(a,47+k,w,1,'#42798e');
      r(a+1,47+k,w-2,1,k===5?'#c3e9d4':'#70c9ca');
      for(let j=0;j<7;j++)r(a+Math.round(w*j/7),47+k,2,1,'#4b8097');
    }
    moulding(54,56,84);
    r(72,33,48,18,teak);r(73,34,46,15,red);r(73,34,46,1,'#ffbb6b');
    sign('大食堂',95,36,white);
    // 外摆窗口和两种颜色的遮阳篷。
    for(const a of [5,136]) {
      const col=a===5?['#d44135','#fb6b45','#ff9b56']:['#28756b','#2c9f89','#6cd2a0'];
      r(a,56,51,31,teak);r(a+1,56,49,30,ochre);
      r(a+3,60,45,18,'#533446');
      for(let i=0;i<3;i++) {
        r(a+5+i*15,61,11,11,'#cb7641');
        r(a+6+i*15,62,9,10,'#ffc56a');r(a+7+i*15,64,7,2,ivory);
        r(a+7+i*15,68,5,1,red);
      }
      for(let j=0;j<9;j++){
        const u=a-1+j*6;
        r(u,52,6,11,teak);r(u,52,6,7,j%2?ivory:col[1]);r(u,53,6,1,j%2?white:col[2]);
        r(u,59,6,2,j%2?beige:col[0]);r(u+1,61,4,1,j%2?beige:col[0]);
      }
      for(let j=0;j<4;j++){
        const u=a+5+j*11;
        r(u,74,8,3,j%2?'#fee588':ivory);
        r(u+1,73,6,3,j%2?'#fab64a':'#d97632');
        r(u+2,72,3,2,j%2?'#68bf64':'#ffc659');
        r(u+1,76,6,2,white);
      }
      r(a-1,77,53,4,teak);r(a-1,77,53,2,'#ffce84');
      for(let j=1;j<50;j+=5)r(a+j,81,1,5,'#b3503b');
      r(a,86,51,2,teak);
    }
    pot(13,92);pot(179,92);pot(52,91);pot(139,91);
    r(20,90,23,2,teak);r(22,86,19,4,beige);
    line(20,90,29,75,teak);line(41,91,34,75,teak);
    r(23,74,17,15,'#a05332');r(24,75,15,13,'#275258');
    r(26,77,10,1,white);r(27,80,4,1,ivory);r(34,80,2,1,gold);
    r(27,83,6,1,ivory);r(34,83,2,1,gold);r(27,85,4,1,ivory);
  }

  function classroom(ctx,x,y) {
    const {r,line,sign,steps,glass,moulding,pot} = painter(ctx,x,y,180,105);
    r(4,15,168,84,slate);r(5,18,166,80,beige);r(6,16,163,8,stone);
    r(8,17,159,6,'#87b6b4');
    for(let a=8;a<168;a+=8)r(a,17,1,6,'#598793');
    moulding(2,22,172);
    for(let j=0;j<4;j++) {
      const b=25+j*18;
      r(6,b,166,17,'#536777');
      for(let i=0;i<7;i++){
        const a=9+i*23;
        glass(a,b+1,20,14,j===2 && (i===1 || i===3));
        r(a+10,b+1,1,14,ink);r(a,b+6,20,1,ink);r(a+1,b+7,18,1,'#609399');
        r(a-2,b,3,18,shade);r(a-2,b,2,18,ivory);
        r(a-1,b,22,2,'#394562');
        if(j<3) {
          r(a,b+11,20,1,'#89c0bc');r(a,b+12,20,1,'#365778');
          for(let k=1;k<20;k+=4)r(a+k,b+12,1,3,'#73a5aa');
        }
      }
      moulding(3,b+15,172);
    }
    // 楼梯间的深蓝玻璃体块与外露的连廊。
    r(111,7,35,92,slate);r(112,8,32,90,ivory);
    for(let j=0;j<5;j++) {
      const b=8+j*17;
      glass(121,b,22,17,false);
      r(131,b,1,16,ink);r(125,b,1,16,'#538798');r(138,b,1,16,'#538798');
      line(123,b+14,139,b+5,'#97c6bf');
      r(121,b+15,22,1,'#b5d7c9');
      r(113,b+15,7,1,stone);
    }
    moulding(110,5,37);
    r(20,4,23,94,slate);r(21,4,20,94,'#ecd5b4');r(21,4,3,94,ivory);
    r(24,7,14,15,ink);r(25,8,12,13,'#54899a');
    r(30,8,2,13,'#344f64');r(25,16,12,1,'#aacec1');
    moulding(18,0,27); r(20,4,23,2,shade);
    for(let j=0;j<8;j++)r(21,24+j*9,18,1,'#bbae9a');
    r(23,29,17,30,'#b1ada1');r(22,28,17,30,'#174766');r(23,29,15,28,'#236e88');
    sign('东',30,31,white);sign('一',30,43,white);
    r(10,96,162,4,shade);r(11,96,160,2,ivory);
    r(51,70,59,30,slate);r(53,74,55,23,ink);
    for(let a=56;a<106;a+=10){
      glass(a,74,10,23,false);r(a,81,10,1,'#84b0b0');r(a+7,87,1,5,white);
    }
    steps(55,97,53,8);
    for(const a of [50,107]){
      r(a,73,5,24,shade);r(a,74,4,23,beige);r(a,76,2,21,white);
    }
    r(46,67,70,9,ink);r(47,67,68,6,'#84bdbe');
    for(let a=48;a<116;a+=9)r(a,67,1,6,'#4d8ca3');
    r(47,70,68,1,'#b7e3d5');moulding(45,72,72);
    r(118,74,24,20,ink);r(119,75,22,18,'#528185');
    r(120,76,20,2,ivory);
    for(let a=121;a<140;a+=7){
      r(a,80,5,10,a===128?'#ffa463':'#ffe6ad');
      r(a+1,81,3,2,red);r(a+1,85,3,1,'#946453');r(a+1,87,2,1,'#946453');
    }
    for(const a of [16,44,119,163])pot(a,101);
  }

  function gate(ctx,x,y) {
    const {r,sign,moulding} = painter(ctx,x,y,256,86);
    const columns = [11,53,94,162,203,245];
    for(let j=0;j<5;j++){
      const a=columns[j], b=columns[j+1], mid=(a+b)/2;
      const hw=(b-a)/2-5, lift=j===2?28:19;
      for(let u=a;u<b;u++) {
        const z=(u+.5-mid)/hw;
        const k=Math.abs(z)<1?52-Math.round(lift*Math.sqrt(1-z*z)):74;
        r(u,14,1,k-14,'#ab5042');
        for(let yy=20;yy<k-2;yy++){
          const m=(u+Math.floor(yy/3)%2*7)%13;
          if(yy%3===2 || m===0)r(u,yy,1,1,'#c06a50');
          else if((u+yy*2)%11===0)r(u,yy,1,1,'#9a453f');
        }
        r(u,17,1,5,'#723941');
        r(u,k-1,1,4,slate);r(u,k-2,1,1,white);r(u,k-1,1,2,beige);
        r(u,k+1,1,1,z>0 ? shade:stone);
      }
      r(Math.round(mid)-2,j===2?21:30,5,5,stone);
      r(Math.round(mid)-2,j===2?21:30,4,4,ivory);
    }
    r(3,3,250,16,slate);
    r(4,3,248,14,'#e5d5ba');
    r(4,6,248,3,'#9b9d97');
    for(let a=6;a<252;a+=6) {
      r(a,7,4,4,shade);r(a,7,3,3,ivory);
    }
    r(2,13,252,4,stone);r(2,15,252,2,ivory);
    r(1,1,254,4,ink);r(1,1,254,2,white);r(1,3,254,1,stone);
    for(const a of columns){
      for(const b of [a-7,a+1]){
        r(b,17,7,56,slate);
        r(b,18,6,54,'#c5bcb1');r(b+1,18,4,54,'#f3e4c9');r(b+1,21,2,49,white);
        for(let yy=26;yy<70;yy+=6)r(b,yy,6,1,'#d9cdbb');
        r(b,18,6,4,shade);r(b,22,6,1,stone);
        moulding(b-1,16,9);moulding(b-1,69,9);
      }
      r(a-9,73,19,12,slate);r(a-9,74,17,10,beige);
      r(a-9,74,3,10,white);r(a-9,78,17,1,'#bbaea3');r(a,75,1,4,stone);
      moulding(a-10,71,21);moulding(a-10,82,21);
    }
    r(98,4,61,17,slate);r(99,4,59,16,stone);
    r(100,5,57,14,ivory);r(101,5,55,1,white);
    sign('浙江大学',128,7,'#79322f');
  }

  function lake(ctx,x,y) {
    const {r,line} = painter(ctx,x,y,206,100);
    let seed=133;
    function rand(n) {
      seed=seed*16807%2147483647;
      return Math.floor(seed/2147483647*n);
    }
    function oval(x,y,w,h,c) {
      for(let j=-h;j<=h;j++){
        const dx=Math.round(w*Math.sqrt(1-(j*j)/((h+.3)*(h+.3))));
        r(x-dx,y+j,2*dx+1,1,c);
      }
    }
    // 远树、水边的暗绿倒影和向近岸逐层变浅的水面。
    for(let j=0;j<3;j++) {
      for(let a=15;a<193;a+=7+rand(7)){
        const h=rand(11)+j*4+10;
        const base=['#629a89','#307867','#236259'][j];
        const sun=['#91bf80','#65b05e','#85c74c'][j];
        oval(a,h,10,8,base);oval(a-2,h-3,8,6,sun);
        r(a-5,h,11,31-h,base);
        for(let n=0;n<18;n++){
          const u=a-9+rand(16),v=h-6+rand(11);
          r(u,v,1+rand(4),1+rand(3),n%4?sun:'#bbd95f');
        }
      }
    }
    for(let v=30;v<94;v++) {
      const edge=Math.round(3+Math.pow((v-53)/42,6)*66)+rand(3);
      const c=v<33?'#386b63':v<37?'#499e92':v<47?'#2e91a4':v<65?'#3aacc2':v<77?'#52c5c2':'#72d6c2';
      r(edge,v,206-2*edge,1,c);
      for(let k=0;k<6;k++){
        const u=edge+rand(195-2*edge);
        r(u,v,2+rand(8),1,v<42?['#215e6a','#4ea993','#64b2a2'][rand(3)]:['#91e4d2','#7bd4d1','#46b8c1'][rand(3)]);
      }
    }
    for(let i=0;i<17;i++){
      const a=23+rand(162),b=42+rand(36);
      if(i%6===0)r(a,b-2,1,5,ivory);
      r(a-2,b,5,1,white);
    }
    function swan(a,b,s){
      const p=(x,y,w,h,c)=>r(a+(s===1?x:-x-w),b+y,w,h,c);
      oval(a,b+1,18,2,'#34849d');oval(a,b+1,13,1,'#286881');
      oval(a,b-4,12,5,'#182941');oval(a-s*2,b-6,9,4,'#34445e');
      p(-12,-10,4,6,ink);p(-14,-11,3,4,ink);
      p(-10,-9,4,1,'#5c7188');p(-7,-8,4,1,'#536986');p(-1,-9,4,1,'#718398');
      p(7,-10,5,7,'#15273d');p(6,-16,5,7,'#15273d');p(5,-20,5,7,'#1f3048');
      p(6,-23,5,6,'#192c46');p(8,-25,7,5,'#182a43');p(12,-24,4,4,'#182a43');
      p(9,-25,5,1,'#5b6975');p(12,-23,1,1,white);
      p(15,-22,4,2,'#e64435');p(17,-21,3,2,'#ff683c');p(20,-20,1,2,white);
      p(5,-19,1,5,'#62718b');p(8,-12,1,4,'#2c3b50');
      p(-17,0,10,1,'#e1f7de');p(7,0,10,1,'#baf4dd');
      p(-8,4,12,1,'#d3f4d8');p(12,3,8,1,'#99ead3');
    }
    swan(143,65,-1);swan(99,72,1);
    for(const [a,b,flower] of [[17,58,0],[29,64,1],[17,69,0],[41,66,0],[154,82,0],[169,78,1],[187,69,0],[183,76,0],[130,86,0],[107,86,1],[92,90,0],[119,91,0]]){
      oval(a,b+1,8,3,'#296e65');oval(a,b,8,3,'#52a55c');oval(a-2,b-1,5,2,'#8ecd56');
      r(a,b,6,1,'#328a6e');
      if(flower){
        r(a-4,b-5,9,3,'#e74d76');r(a-3,b-6,7,4,'#ff89a1');
        r(a-1,b-8,3,5,'#fff0cb');r(a-4,b-6,2,2,'#ffe5cf');r(a+3,b-6,2,2,'#ffdac1');
      }
    }
    r(14,74,58,8,teak);
    for(let j=0;j<5;j++){
      const w=28+j*3,a=43-w;
      r(a,73+j*5,w*2,5,'#874d3f');r(a,73+j*5,w*2,3,'#ce8752');
      r(a,73+j*5,w*2,1,'#f9c077');r(a+7+rand(10),74+j*5,13,1,'#b06d4c');
      r(a+32+rand(8),75+j*5,12,1,'#f6ad66');
      r(a+4,75+j*5,1,1,teak);r(a+2*w-5,75+j*5,1,1,teak);
    }
    for(const a of [15,71,5,81]){
      const b=(a===15||a===71)?60:79;
      r(a-4,b,9,20,teak);r(a-3,b,6,19,'#bf7449');r(a-2,b,2,19,'#f5a757');
      oval(a,b,5,2,'#763e36');oval(a,b-1,5,2,'#fbc575');oval(a,b-1,2,1,'#c37a44');
      r(a-4,b+4,9,2,'#fff0b5');r(a-4,b+7,9,1,'#e0c185');
    }
    for(const [a,b] of [[5,15],[81,71]]) {
      line(a,83,b,64,'#875041');line(a+1,83,b+1,64,'#fff2be');
    }
  }

  return {hall,library,dining,classroom,gate,lake};
})();
