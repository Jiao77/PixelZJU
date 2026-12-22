export const Sprites = (() => {
  const ink = {
    x:'#1f2236', d:'#2c304b', h:'#414c70', l:'#5a7197', L:'#91b7cc',
    k:'#b36764', s:'#eea577', f:'#ffdaab', i:'#ffefd1', r:'#ff8e85',
    W:'#fffdf0', w:'#ccdcea', v:'#8594ac', n:'#354164', p:'#52688e',
    A:'#274997', B:'#2774d5', C:'#4aaaff', D:'#90e0ff',
    a:'#a04a2a', b:'#e88523', c:'#ffca39', e:'#ffef96', m:'#a0324f', z:'#fc5256',
    u:'#47b8be', o:'#85adc3'
  };
  const styles = [
    {},
    {d:'#522f32',h:'#82483a',l:'#b8734e',L:'#efa568',A:'#893444',B:'#cc4651',C:'#ef655b',D:'#ff9981',a:'#305061',b:'#557884',c:'#73a1a9',e:'#b2d8cf'},
    {d:'#693342',h:'#ab5545',l:'#e58551',L:'#ffc072',A:'#a13565',B:'#d85270',C:'#ff7f8e',D:'#ffb59e',a:'#8b3842',b:'#c96748',c:'#ffc279',e:'#ffebad'},
    {d:'#202e43',h:'#304456',l:'#49687c',L:'#75989c',A:'#9c4e2f',B:'#eb8525',C:'#ffb632',D:'#ffe571',a:'#273749',b:'#354b5c',c:'#486670',e:'#8daaae',s:'#d58b64',f:'#f8bd8b'},
    {d:'#615965',h:'#927b80',l:'#c8ada6',L:'#ffe7ca',A:'#9c386b',B:'#ca4f84',C:'#fa75a2',D:'#ffb9bc',a:'#21405f',b:'#345f94',c:'#488fce',e:'#89dafa'},
    {d:'#3e2634',h:'#63383a',l:'#90534b',L:'#c48462',A:'#135e59',B:'#158374',C:'#4ab899',D:'#9ee1ab',a:'#713344',b:'#964448',c:'#d96050',e:'#ff9667'},
    {d:'#49273c',h:'#78394c',l:'#a65050',L:'#de7161',A:'#135276',B:'#117e91',C:'#30b7be',D:'#98ebd8',a:'#553453',b:'#735587',c:'#a180bf',e:'#d3afd8',s:'#d58360',f:'#e9aa76'},
    {d:'#332843',h:'#4f3a62',l:'#725482',L:'#b787af',A:'#644093',B:'#8655b7',C:'#ab84e4',D:'#dbbcff'}
  ].map(s => ({...ink,...s}));

  // 所有部件以脚下的落地点为原点，同一帧只绘制一次。
  const frames = new Map();
  function sprite(ctx, x, y, key, flip, colors, draw) {
    if (!frames.has(key)) {
      const canvas = document.createElement('canvas');
      canvas.width = 40;
      canvas.height = 36;
      const c = canvas.getContext('2d');
      c.translate(20, 33);
      if (flip) c.scale(-1, 1);
      const box = (x,y,w,h,col) => {
        c.fillStyle = col;
        c.fillRect(x,y,w,h);
      };
      function pix(x, y, ...rows) {
        rows.forEach((row, j) => {
          for (let i = 0; i < row.length; ++i) {
            const ch = row[i];
            if (ch !== '.') box(x+i,y+j,1,1,colors[ch]);
          }
        });
      }
      draw(pix,box);
      frames.set(key, canvas);
    }
    ctx.drawImage(frames.get(key), Math.round(x)-20, Math.round(y)-33);
  }

  const front = [
    '.......xx.......',
    '....xxxlhxxx....',
    '...xhhhlhhhxx...',
    '..xhlhlhhhhdhx..',
    '.xhLllhlllhhdhx.',
    '.xlhhllhhhhhdhx.',
    'xhlhhdhhddhhdhdx',
    'xhhddhhdsshddhdx',
    'xdddhdsfffsdhddx',
    '.xddsfiffiffddx.',
    '.xsdfxxffxxfdsx.',
    '.xsffWxifWxffsx.',
    '..xfrxxffxxrfx..',
    '..xsrrfkkfrrsx..',
    '...xxsffffsxx...',
    '.....xxxxxx.....'
  ];
  const side = [
    '.......xxx......',
    '....xxxhlhxx....',
    '...xhhhlhhhhx...',
    '..xhlhlhhhlhhx..',
    '.xhLllhlllhlhhx.',
    '.xlhhllhhhhdhhx.',
    'xhlhhhhhhdddhdhx',
    'xhhhdhhdhdsshddx',
    'xhdhddhhdsfffsx.',
    'xdddhshdsfifffx.',
    '.xddkfsdfifxxfx.',
    '.xddsffsfifxWffx',
    '..xddssfffrxxfsx',
    '...xxdsfffrrksx.',
    '.....xxssfffsx..',
    '.......xxxxxx...'
  ];
  const rear = [
    '.......xx.......',
    '....xxxhlxxx....',
    '...xhhhhhhhlx...',
    '..xhhhhlllllhx..',
    '.xhlhlhlhhlLlhx.',
    '.xlhLllhhhlhhlx.',
    'xhhhhhhhhlhhhhhx',
    'xhdhhhlhhhhhdhhx',
    'xhhhhdhhddhhhhhx',
    'xhdhdhhhdhhhdhdx',
    '.xdhhhhdhhhdhdx.',
    '.xshdhddhhhddsx.',
    '..xdddhhddhddx..',
    '..xdxdddhddxdx..',
    '....xdsddsdx....',
    '.....xxxxxx.....'
  ];

  function portrait(pix, x, y, profile, back, look) {
    const bun = look === 7;
    if (bun) pix(x-3,y-2,'..xxxx..','.xhllhx.','xhlLhhhx','xhhhlhdx','xdhhdddx','.xddxdx.');
    pix(x,y,...(profile ? side : back ? rear : front));
    if (look===1 || look===6) {
      pix(x,y,'.....xxxxxx.....','...xxCCDDCBxx...','..xCDDWCCCCCBx..','.xCDCWCCBCCCBBx.','.xCCWWCBBCCBBBx.','.xBBCCBBBBAAABx.');
      if (profile) pix(x+9,y+2,'..W...','.WWW..','..W...', 'BBCDDCCCx','AAAABBBBBA','....xxxxxx');
      else if (back) pix(x+4,y+5,'AxxxxxxA','xhhwwhhx');
      else pix(x+1,y+2,'......W.......','.....WWW......','......W.......','BBCCCCCCCCCCBB','AACCDDDDDDCCAA','.xAAABBBBAAAx.');
    } else if (look===4) {
      pix(x,y-1,'.....xxxxxx.....','...xxDDDCCCxx...','..xCDCCCDCCCBx..','.xCDCCDCBCCBCBx.','.xCCCBCBCBCBCBx.','xDDDDCCCCCCCCBBx','xCCBCCBCCBCCBBBx','.xAAAAAAAAAAAAx.');
    } else if (look===3) {
      if (profile) pix(x+6,y+9,'...xxxxx..','xxxxWWox..','...xoxwx..','...xoxwx..','....xxx...');
      else if (!back) pix(x+1,y+9,'.xxxxx..xxxxx.','xxWwoxxxxoWWxx','.xwxxw..wxxwx.','.xwxxw..wxxwx.','..xxx....xxx..');
    } else if (look===5) {
      pix(x+1,y+5,'.W.','WcW','.W.');
    } else if (look===2 || bun) {
      pix(x+1,y+3, 'z..z','rzzr','m..m');
    }
    if (look===2 && back) pix(x+4,y+7,'..cccz..','.xxzzxx.','xhhllhdx','xhLhhhdx','xlhlhdhx','xhhhdhdx','.xhdhhx.','.xhhddx.','xhdxdx..','xxx.x...');
  }

  function shoes(pix, stride, profile, back) {
    if (profile) {
      if (stride===1) {
        pix(-7,-7,'....xxppppxx..','...xxnpnnppx..','..xWnnnxnppx..','.xWwnxx.xnppx.','.xwnx...xnvWWx','..xx....xvwwwx','.........xxxx.');
      } else if (stride===-1) {
        pix(-7,-7,'....xxpppnxx..','...xxppnpnnx..','..xWpppxnnnx..','.xWwpxx.xnnnx.','.xwwx...xnnwwx','..xx....xvvvvx','.........xxxx.');
      } else {
        pix(-4,-7,'xnnnpppx.','xnnnnppx.','xnnxnppx.','xnnxnppx.','xnwxvWWxx','xvwxwWWWx','.xxxxxxx.');
      }
      return;
    }
    for (const sign of [-1,1]) {
      const offset = stride * sign * (back ? -1 : 1);
      const x = sign===-1 ? -5 : 1;
      pix(x,-7,'xnpx','xppx','xnpx','xnnx');
      pix(x,-3+offset, back ? 'xnwx':'xWWx','xwwx','.xx.');
    }
  }

  function pack(pix,x,y) {
    pix(x,y,'..xxxx..','.xeeeex.','xecccccx','xcbbbbcx','xcbcecbx','xbccccbx','xabbbbax','.xxxxxx.');
  }

  function jacket(pix, stride, profile, back, ride) {
    if (profile) {
      pix(-5,-13,'...xxxxxx.', '..xDWWWzmx','.xCBCCCWWx','.xBAABCWwx','.xBAACBWwx','.xABCCBWwx','.xABCBCWwx','.xABBBCwwx','..xxxxxxx.');
      pix(-8,-12,'..xxx.','.xeccx','xeccbx','xcbbbx','xbeccx','xbcccx','xabbbx','.xxxx.');
      if (ride) pix(-2,-11,'xDDCx........','xCCCWxxxxxxx.','.xBBWWwwfffsx','..xxxwwwsssx.','.....xxxxxx..');
      else pix(-3-stride*2,-11,'xDDCx','xCCBx','xCCBx','xWWwx','xffsx','.xsx.');
      return;
    }
    pix(-5,-13,'.xxxxxxxx.','xDCWWWWCDx','xCCBWWBCCx','xCCBWWBCCx','xBCBWWBCBx','xBCBWWBCBx','xCCBwwBCCx','xBBBBBBBBx','.xxxxxxxx.');
    for (const sign of [-1,1]) {
      const off = sign * stride * (back ? -1 : 1);
      if (ride) pix(sign===-1 ? -8 : 4, -12, '.xx.','xCDx','xCCx','xWWx','xffx','.xx.');
      else pix(sign===-1 ? -7 : 3, -12+off, '.xx.','xDCx','xCBx','xCBx','xWWx','xfsx','.xx.');
    }
    if (back) pack(pix,-4,-12);
    else {
      pix(-4,-12,'c.zzzz.c','c..mm..c','b.zzzz.b','b..m.W.b','a......a');
      pix(-5,-8,'abbbx','acecx','abbbx','.xxx.');
    }
  }

  function wheel(pix,x,y,phase) {
    pix(x,y,'...xxxx...','.xxwwwwxx.','.xv....vx.','xw......wx','xv..xx..vx','xv..xx..vx','xw......wx','.xv....vx.','.xxvvvvxx.','...xxxx...');
    if (phase) pix(x+2,y+2,'o....o','.o..o.','..oo..','..oo..','.o..o.','o....o');
    else pix(x+2,y+2,'...o..','...o..','..oooo','oooo..','..o...','..o...');
  }
  function cycle(pix, phase, back) {
    wheel(pix,-15,-10,phase);
    wheel(pix,5,-10,phase);
    pix(-13,-14,'.....xxxxxx..........xxxx.','.....xppppx.........xwwxx.','......xxx...........xvx...','.......xwx.........xuwx...','.......xcceeeeeeeeeecx....','......xcccbbcbbbbbbccx....','.....xcb.xccx.....cbccx...','....xcb...xbcx..xcc..ccx..','...cbbbbbbbbcccbc.....bx..','...owwwwwwwwoox.......ox..','..........xxox............');
    pix(-3,-11,'xnnpppx..','xnpppppx.','xnnxxxxpx','xx.....xx');
    pix(0,-9+(back ? 0 : 2),'..xnpx..','..xnpx..','..xwWwx.','..xWWWx.','..xxxx..');
  }
  function handle(pix,back,phase) {
    pix(-2,-10,'.xx.','xwwx','xvvx','xvvx','xvvx','xnvx','xnvx','xnvx','xnnx','.xx.');
    if (back) pix(-2,-9,'xzzx','xmmx','xvvx');
    else pix(-8,-11,'xxx..........xxx','xwwwwwwwwwwwwwwx','.xxvvvvccvvvvxx.','......xeex......','......xccx......','......xvvx......');
    for (const i of [-1,1]) pix(i<0?-6:2,-8+(phase === i ? 2 : 0),'xnpx','xnpx','xWWx','xxxx');
  }

  function person(ctx,x,y,dir,step,look,ride,coat='') {
    const profile = dir==='left' || dir==='right', back = dir==='up';
    const stride = step===0 ? 1 : step===2 ? -1 : 0;
    const bob = stride && !ride ? 1 : 0;
    const palette=coat?{...styles[look],B:coat,C:coat,D:'#fff8e5'}:styles[look];
    sprite(ctx,x,y,`p${look}${dir}${step}${ride}${coat}`,dir==='left',palette,(pix,box)=>{
      box(ride && profile ? -15 : -8,-2,ride && profile ? 30 : 16,3,'#1b35494d');
      box(-6,1,12,1,'#1b35492c');
      const hx = ride && profile ? -6 : -8, hy = (ride ? -29 : -26) + bob;
      if (look===2 && !back) pix(hx-3,hy+5,'..xxxx.','.xhlhhx','xhLhhhx','xlhhdx.','xhhhdx.','xhhdx..','.xhdx..','..xdhx.','...xxx.');
      if (look===5 && !back) pix(hx,hy+10,'xhhddx...xxhhhdx','xhdhdx...xxhdhdx','xhdhdx...xxhdhdx','xhdhdx...xxhdhdx','xhhddx...xxhhddx','.xddx.....xxddx.');
      if (!ride) shoes(pix,stride,profile,back);
      else if (profile) cycle(pix,step%2===0,step>=2);
      else if (back) handle(pix,true,step>=2 ? 1 : -1);
      const shift = (x,y,...rows)=>pix(x, y + bob - (ride ? 3 : 0), ...rows);
      jacket(shift,ride ? 0 : stride,profile,back,ride);
      if (ride && !profile && !back) handle(pix,false,step>=2 ? 1 : -1);
      portrait(pix,hx,hy,profile,back,look);
    });
  }

  const coats = [
    {a:'#ae4b27',b:'#e8792c',c:'#ffa942',e:'#ffcf68'},
    {a:'#414264',b:'#555d7a',c:'#7a86a4',e:'#98a9c0'},
    {a:'#977761',b:'#d49873',c:'#ffe3be',e:'#fff5cf'}
  ].map(s=>({...ink,...s}));
  function cat(ctx,x,y,time,look) {
    const phase = Math.floor(time*3+look)%4;
    const blink = (time + look*0.8)%3.5 < .14;
    sprite(ctx,x,y,`c${look%3}${phase}${blink}`,false,coats[look%3],(pix,box)=>{
      box(-6,-2,15,3,'#20354844');
      const tail = phase===3 ? 1 : phase;
      pix(5+tail,-9,'..xxx.','.xWWWx','.xbcxx','.xbcx.','.xccx.','xbcbx.','xcbx..','xbx...');
      pix(3,-3,'xccccbx','xbbbxx.','xxxx...');
      pix(-6,-8,'.xxxxxxxxxx.','.xccWWWWccx.','.xcbWWWWbcx.','xcccwWWwcccx','xccbwWWwbccx','xcbcWwwWcbcx','xWWcWxxWcWWx','.xxxxxxxxxx.');
      pix(-7,-14,'.xx........xx.','.xcxx....xxcx.','.xrcxxxxxxcrx.','.xrccecbeccrx.','xccccbcbbccccx','xebcceeecccbex','xccexeeeexeccx','xccexWWWWxeccx','xcrrWWkWWrrccx','.xbWWxWxWWbbx.','..xxbbzzbbxx..','....xxcxxx....');
      if (blink) pix(-4,-8,'eeeeeeee','xxWWWWxx');
    });
  }

  function swan(ctx,x,y,time,flip) {
    const phase = Math.floor(time*4)%4;
    sprite(ctx,x,y,`s${phase}${flip}`,flip,ink,(pix,box)=>{
      const frame = phase===3 ? 1 : phase;
      box(-11,-1,20,3,'#16496459');
      box(-9+frame,1,16,1,'#ecffffa0');
      box(-15-frame,-1,6,1,'#cdffffce');
      box(8+frame,0,5,1,'#e2ffffd9');
      box(-18+frame,2,7,1,'#ecffff92');
      pix(2,-18+(frame===2 ? 1 : 0),'....xxxx....','...xlhhdx...','..xlhhWxdx..','..xhhdddmzx.','..xhddx.xzWz','..xhddx..xxm','..xhdx......','...xhdx.....','...xhdx.....','....xhdx....','....xhdx....','...xhhddx...','..xhhdddx...','..xdddddx...');
      pix(-11,-10,'x..................xx','xdxx....xx........xhdx','.xhdxx.xllxxx....xhhdx','..xhhxxlhhlhlxxxxhhdx.','.xdhlhhhhhhlhhdhhdddx.','..xhdhlhlhhdhhddhdddx.','..xddhhddhhdddhddddx..','...xxdddhdddddddddx...','.....xxxddddddddxx....','........xxxxxxxx......');
    });
  }
  return {person,cat,swan};
})();
