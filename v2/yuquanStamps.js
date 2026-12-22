const ink='#273958',slate='#506483',ivory='#fff4d6',sand='#e7d2ab',stone='#adaeaa'
const gold='#ffbf43',red='#bf5944',pine='#205763'
const jade=[pine,'#207a65','#3a9d5f','#79bd50','#bbdf60']
const maple=['#874142','#ba4f32','#df682f','#ff9c34','#ffd155']
const blossom=['#a4506b','#d55679','#f38596','#ffacb1','#ffdfce']

// 沿用紫金港门匾的 11 像素字形，缩小到集章册时不依赖系统字体。
const glyphs={
  浙:[643,412,144,1520,671,146,466,146,402,658,1426],
  江:[512,383,8,1032,520,8,264,264,520,520,1279],
  大:[32,32,32,2047,32,80,80,136,260,514,1025],
  学:[580,296,2047,1025,508,8,48,2047,32,32,96],
  图:[2047,1089,1277,1289,1137,1165,1313,1041,1121,1041,2047],
  书:[64,1020,68,68,2047,65,81,73,65,67,64],
  馆:[520,575,929,1214,290,318,288,318,290,418,318]
}

export function yuquanStamp(i){
  const canvas=document.createElement('canvas')
  canvas.width=208
  canvas.height=106
  const c=canvas.getContext('2d')
  // 独立生成树叶与花瓣，翻页时保持同一幅画，也不影响游戏世界的随机序列。
  let seed=371+i
  const rand=n=>Math.floor((seed=Math.imul(seed,1664525)+1013904223>>>0)*n/4294967296)
  function r(x,y,w,h,color){
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function oval(x,y,w,h,color){
    for(let j=-h;j<=h;j++){
      const l=Math.round(w*Math.sqrt(1-(j/(h+.25))**2))
      r(x-l,y+j,2*l+1,1,color)
    }
  }
  function sign(word,y,gap,color){
    const left=99-(word.length-1)*gap/2
    for(let j=0;j<word.length;j++)glyphs[word[j]].forEach((bits,k)=>{
      for(let b=0;b<11;b++)if(bits&(1024>>b))r(left+j*gap+b,y+k,1,1,color)
    })
  }
  function star(x,y,color){
    r(x-2,y,5,1,color);r(x,y-3,1,7,color);r(x-1,y-1,3,3,color);r(x,y,1,1,ivory)
  }
  function crown(x,y,p){
    oval(x,y,10,8,p[0]);oval(x-1,y-1,10,7,p[1])
    for(let j=0;j<16;j++){
      const a=rand(17)-8,b=rand(11)-6
      const tone=Math.max(1,Math.min(4,2-Math.floor((b+a*.4)/4)))
      r(x+a-2,y+b-2,5,4,p[tone])
      r(x+a-1,y+b-3,3,1,p[Math.min(4,tone+1)])
    }
  }
  function tree(x,y,p){
    r(x-3,y-29,6,29,ink);r(x-2,y-27,3,26,'#a25e3c')
    for(let j=0;j<9;j++){
      r(x-j-1,y-12-j,3,2,'#774033');r(x+j,y-16-j,2,2,ink)
    }
    for(const [u,v] of [[1,-24],[10,-30],[-10,-28],[5,-36],[-5,-39]])crown(x+u,y+v,p)
  }
  function flowers(x,y,w){
    r(x,y-4,w,6,pine);r(x+1,y-5,w-2,5,'#66a33f')
    for(let j=1;j<w-2;j+=3)r(x+j,y-6+rand(4),3,3,['#ed4b49','#ff9956',gold,ivory][rand(4)])
  }
  function steps(y,w,n){
    for(let j=0;j<n;j++){
      const d=w+3*j
      r(104-d,y+2*j,2*d,2,slate);r(105-d,y+2*j,2*d-2,1,j%2?sand:ivory)
    }
  }
  function pane(x,y,w,h,lit){
    r(x,y,w,h,ink)
    r(x+1,y+1,w-2,h-2,lit?'#fa8b36':'#4b85a3')
    r(x+1,y+2,w-2,h-4,lit?'#ffd36c':'#80c5ce')
    r(x+2,y+2,1,h-4,lit?ivory:'#c6f3ec')
    r(x+(w>>1),y,1,h,slate)
  }
  function ridge(x,y,w){
    for(let j=-w;j<=w;j+=2){
      const h=2+Math.round((1-Math.abs(j/w))*(27+5*Math.sin(j/7)))+rand(3)
      r(x+j,y-h,2,h,'#85c3bc')
      r(x+j,y-Math.round(h*.65),2,Math.round(h*.65),'#559c92')
    }
  }
  function gate(){
    oval(104,62,71,32,'#ffe7a6')
    oval(118,55,10,10,'#ffad52')
    ridge(104,82,65)
    for(let x=37;x<183;x+=16)crown(x,73+rand(5),jade)
    r(40,83,128,9,'#76b34f')
    for(let j=0;j<12;j++)r(100-j*2,82+j,8+4*j,1,j%3?sand:ivory)
    for(const x of [6,167]){
      r(x,42,35,49,ink);r(x+1,44,32,45,sand)
      pane(x+3,55,29,28,false)
      r(x,49,35,5,slate);r(x,49,35,2,ivory)
    }
    for(const x of [71,130]){
      r(x,39,8,54,ink);r(x+1,40,6,52,sand)
      for(let y=47;y<91;y+=6)r(x+1,y,6,1,stone)
    }
    for(const x of [48,142]){
      for(let j=0;j<6;j++){
        r(x+3*j,75,1,17,ink);r(x+3*j-1,73,3,2,gold)
      }
      for(const y of [76,89])r(x,y,17,2,ink)
    }
    r(41,14,126,33,ink);r(43,16,122,21,sand)
    for(let x=46;x<165;x+=12)r(x,17,11,19,'#f6e5c9')
    r(42,16,124,2,ivory);r(43,40,122,5,slate)
    for(let x=56;x<162;x+=12){r(x-2,42,6,2,gold);r(x-1,42,4,1,ivory)}
    sign('浙江大学',22,24,'#9e7455');sign('浙江大学',21,24,ink)
    for(const x of [21,159]){
      r(x,10,28,86,ink);r(x+2,11,24,83,stone)
      for(let y=13;y<91;y+=7)r(x+2,y,20,6,y<81?sand:'#c7beae')
      r(x+3,12,3,80,ivory);r(x+8,6,12,4,slate);r(x+4,8,20,2,sand)
      r(x+10,20,8,15,slate);r(x+9,19,7,14,ivory)
      r(x+6,61,15,9,ink);r(x+7,62,13,7,x===21?'#275080':gold)
    }
    for(let j=0;j<2;j++){
      const x=30+5*j
      for(let y=63;y<=67;y+=2)r(x,y,3,1,ivory)
      r(x+2,63,1,5,ivory);if(j)r(x,63,1,5,ivory)
    }
    for(const x of [15,163])flowers(x,95,31)
    for(const x of [12,194]){
      r(x,34,3,58,ink);r(x,36,1,55,'#9a5439')
      crown(x,36,jade);crown(x+1,27,jade)
    }
    star(147,6,gold)
  }
  function square(){
    oval(104,62,76,39,'#ffd197');oval(141,40,12,12,'#fff4b9')
    ridge(90,63,77)
    r(46,49,116,32,'#b4a491');r(77,40,54,12,ivory)
    for(let j=0;j<6;j++)r(100-4*j,34+j,8+8*j,1,'#ef8c55')
    for(let x=50;x<161;x+=8)for(let y=53;y<79;y+=6)r(x,y,7,4,slate)
    for(const x of [37,62,80,128,147,171])tree(x,88,x===37||x===171?maple:jade)
    steps(86,53,6);flowers(19,91,35);flowers(154,91,35)
    r(73,81,62,6,ink);r(75,81,58,3,'#ae7558')
    r(90,54,28,27,ink);r(92,55,24,25,stone);r(95,55,17,25,sand)
    r(97,56,5,24,ivory);r(91,53,26,3,slate);r(92,53,24,1,ivory)
    const shadow='#976954',mid='#d39773',lit='#ffcf93'
    r(97,45,14,8,ink);r(98,45,5,7,mid);r(105,45,4,7,lit)
    for(let j=0;j<27;j++){
      const w=8+(j>>3)
      r(104-w,19+j,2*w,1,ink);r(105-w,19+j,2*w-2,1,mid)
      r(106-w,19+j,3,1,lit);r(104,19+j,1,1,shadow);r(100+w,19+j,2,1,shadow)
    }
    for(let j=0;j<8;j++){
      r(96-j,16-j,5,7,ink);r(96-j,16-j,4,5,mid);r(96-j,16-j,3,2,lit)
    }
    r(89,5,4,6,shadow);r(90,3,3,7,lit);r(93,6,1,2,mid)
    r(111,20,5,16,ink);r(111,20,3,15,mid);r(112,36,3,4,lit)
    r(100,9,9,11,shadow);r(101,8,7,10,mid);r(100,11,6,5,lit)
    r(102,8,6,2,sand);r(103,17,3,3,ivory)
    for(let j=0;j<4;j++)r(105,22+4*j,1,1,ivory)
    star(72,25,gold)
  }
  function library(){
    oval(105,49,85,45,'#76b2cf');oval(145,21,9,9,ivory)
    for(const x of [44,164,72,124])star(x,21+x%13,ivory)
    r(15,32,178,62,ink);r(16,33,176,11,sand)
    r(66,23,76,17,ink);r(68,25,72,15,sand);r(74,20,60,5,slate)
    for(let j=0;j<8;j++)r(101-4*j,12+j,6+8*j,1,j===7?red:'#ed844d')
    for(let j=0;j<4;j++)r(97-7*j,27+3*j,14+j*14,3,'#b2cbd0')
    for(let x=19;x<190;x+=11){
      for(let j=0;j<5;j++){
        const y=43+8*j
        pane(x,y,10,6,rand(7)<2);r(x,y+6,10,2,red)
      }
      r(x-1,42,1,41,ivory)
    }
    r(47,66,114,27,ink);r(49,67,110,21,ivory)
    for(let x=52;x<153;x+=9)pane(x,75,8,11,true)
    for(let x=79;x<=119;x+=20)r(x-2,61,15,15,ink)
    sign('图书馆',63,20,gold)
    for(const x of [21,187])tree(x,95,jade)
    steps(94,43,4);flowers(9,95,38);flowers(161,95,38)
    for(const x of [60,75,133,148]){oval(x,87,6,8,pine);oval(x-1,84,4,6,'#388960')}
    r(95,96,18,4,ink);r(101,81,6,15,'#433847');r(99,83,10,8,ink)
    r(101,77,6,6,ink);r(102,78,3,3,'#9e6551');r(100,83,2,7,'#92573f')
  }
  function theatre(){
    r(25,18,43,73,ink);r(27,20,39,68,sand)
    r(32,23,29,11,ink);r(33,25,27,8,'#acdfea')
    for(let x=0;x<150;x++){
      const y=13+Math.round(18*((x-75)/75)**2)
      r(x+42,y,1,90-y,ink)
      r(x+42,y+1,1,6,ivory)
      for(let j=0;j<2;j++)r(x+42,y+9+9*j,1,6,x%6?'#619ab4':slate)
    }
    // 永谦二层弧廊的窗带、挑檐和栏杆沿同一条曲线展开。
    for(let x=0;x<182;x++){
      const y=36+Math.round((x-105)**2/440)
      r(x+13,y,1,91-y,ink);r(x+13,y+1,1,3,ivory)
      r(x+13,y+5,1,14,x%14<3?ivory:slate)
      for(let k=0;k<3;k++)r(x+13,y+10+3*k,1,1,stone)
      r(x+13,y+19,1,7,ivory);r(x+13,y+25,1,1,sand)
      if(y<60)r(x+13,y+30,1,60-y,x%24<3?sand:x%8?'#37657f':ink)
    }
    for(let x=80;x<=135;x+=8){
      pane(x,72,8,18,false)
      r(x,71,8,2,sand)
      r(x+2,80,5,1,slate)
    }
    r(87,53,48,10,red);r(88,54,46,1,'#fe9c57')
    for(let j=0;j<10;j++)r(91+j*4,56,2,4,gold)
    steps(90,70,4)
    for(const x of [42,167]){
      r(x-2,56,5,37,ink);r(x-1,60,2,33,'#bd7650')
      for(const s of [-1,1])for(let j=0;j<20;j++){
        const y=44+Math.round((j-6)**2/12)
        r(x+s*j,y,1,6+j%4,j%4?pine:'#3b8d54')
        r(x+s*j,y,1,2,j%5?jade[3]:jade[4])
        r(x+s*j,51+Math.round(j*j/23),1,7+j%3,j%3?jade[2]:pine)
      }
      flowers(x-15,95,31)
    }
    for(const [x,y] of [[172,12],[186,20]]){
      oval(x,y+9,4,3,slate);r(x+3,y,2,10,slate);r(x+4,y,5,3,slate);r(x+1,y+7,2,2,'#57aecb')
    }
    star(58,11,gold)
  }
  function pond(){
    oval(105,54,72,45,'#a0dfdb')
    ridge(107,52,78)
    for(let x=28;x<190;x+=16)crown(x,51+rand(4),jade)
    for(const x of [46,160])tree(x,x===46?56:62,x===46?blossom:jade)
    oval(104,75,96,26,slate);oval(104,72,96,26,sand)
    oval(104,71,92,24,ivory);oval(104,71,89,22,pine)
    oval(104,73,88,20,'#229f9f');oval(111,76,74,16,'#48c7bf')
    for(let j=0;j<60;j++){
      const x=31+rand(137),y=59+rand(23)
      r(x,y,3+rand(12),1,['#8ae5cf','#b6ffe9','#258ea1'][rand(3)])
    }
    for(const x of [26,182]){crown(x,58,jade);crown(x-4,61,jade)}
    for(const [x,y] of [[53,70],[144,68],[127,82],[38,79],[164,77]]){
      oval(x,y+1,9,3,pine);oval(x,y,9,3,jade[3]);r(x,y,7,1,jade[1])
      r(x-5,y-5,10,4,blossom[1]);r(x-4,y-6,8,4,blossom[3]);r(x-1,y-8,3,5,ivory)
    }
    for(const [x,y,s] of [[81,78,1],[115,64,-1]]){
      oval(x,y,10,4,'#ff6425');oval(x-2,y-1,4,3,'#fff2d5')
      for(let j=0;j<5;j++)r(x-s*(9+j),y-j,1,j*2+1,'#fc8844')
      r(x+6*s,y-2,2,2,ink);r(x+2,y-3,4,1,gold)
    }
    for(let j=0;j<14;j++)r(24+rand(98),13+rand(57),3,2,blossom[2])
    star(95,55,ivory);star(65,85,ivory);star(151,81,ivory)
  }
  function seven(){
    oval(89,49,60,40,'#ffe39f');oval(69,28,12,12,'#ff9531')
    ridge(95,60,82)
    for(const [x,y,n] of [[110,12,9],[21,48,5]]){
      const w=n===9?75:99
      r(x,y,w,n*9+2,ink);r(x+2,y+1,w-4,n*9,'#a65843')
      r(x,y,w,2,'#763a38');r(x+1,y-1,w-2,1,sand)
      for(let j=0;j<3;j++){
        r(x+9+16*j,y-5,11,4,stone);r(x+8+16*j,y-6,13,2,slate)
      }
      for(let u=x+6;u<x+w-12;u+=18)for(let j=0;j<n;j++){
        const v=y+3+9*j
        pane(u,v,15,6,rand(7)===1);r(u,v-1,15,1,'#e5b484');r(u,v+6,15,1,'#6f3f44')
        for(let k=4;k<15;k+=6)r(u+k,v+1,1,4,ink)
      }
    }
    r(111,9,19,86,ink)
    for(let x=112;x<129;x+=4){r(x,10,2,84,stone);r(x,10,1,84,ivory)}
    r(110,8,21,4,'#7c4038')
    r(86,80,24,14,ink)
    for(let x=88;x<110;x+=5)r(x,83,3,10,'#68a5ac')
    r(83,79,29,4,slate);r(83,78,29,2,ivory)
    steps(94,42,4)
    tree(24,94,maple);tree(183,97,jade)
    flowers(29,95,35);flowers(140,94,37)
    star(43,22,gold)
  }
  oval(104,94,97,9,'#d3ba94')
  oval(104,93,93,7,'#f5e4b9')
  const scenes=[gate,square,library,theatre,pond,seven]
  scenes[i]()
  return canvas
}
