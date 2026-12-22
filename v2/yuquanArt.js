import * as T from 'three'
import {masonry} from './masonry.js'
import {canvas,texture} from './world.js'

const gate='w529027093'
const models=new Map([
  [gate,[1613.9,1374.5,1.21102,eastGate]],
  ['w255607738',[1141.2,1199.55,1.231254,readingHall]],
  ['w28728155',[1428.2,938.2,-.28,yongqian]],
  ['w28728154',[1405.7,1023.8,-.366531,gym]],
  ['w288874057',[1114.5,1091.3,-.305435,teachingSeven]]
])
const ivory='#f8ebd6',stone='#dfcfbc',sand='#b9a28d',ink='#273943',glass='#558fa2'
const sides=[-1,1]

export function customYuquan(b){
  return models.has(b.id)
}

// 局部坐标以建筑临街面为正前方。柱脚和雕塑同时给出寻路轮廓与实际碰撞面。
export function yuquanArt(scene,batch,data){
  const craft=masonry(),ground=[],lamps=[],zones=[],buildings=[]
  function place(b,x,z,a,build){
    const c=Math.cos(a),s=Math.sin(a),obstacles=[]
    const point=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
    function block(u,v,w,d,h){
      const l=u-w/2,r=u+w/2,t=v-d/2,b=v+d/2
      obstacles.push({l,r,t,b,h})
      ground.push([...point(l,t),...point(l,b),...point(r,b),...point(r,t)])
    }
    function tree(u,v,k,i){
      batch.tree(...point(u,v),k,i)
      block(u,v,k*.65,k*.65,3.7*k)
    }
    function light(u,h,v){
      const [px,pz]=point(u,v)
      lamps.push([px,h,pz])
    }
    const local=b.p.map(r=>r.map((n,i)=>{
      const dx=r[i-i%2]-x,dz=r[i-i%2+1]-z
      return i%2?dx*s+dz*c:dx*c-dz*s
    }))
    const mesh=craft.make(b,(_,tools)=>build({...tools,block,tree,light,p:local,h:b.h}))
    mesh.position.set(x,0,z);mesh.rotation.y=a;scene.add(mesh)
    if(obstacles.length)zones.push({x,z,c,s,obstacles})
    if(b.id===gate){
      for(const side of sides)gateName(mesh,side)
    }else if(b.p.length){
      const base=craft.make(b,(_,t)=>t.slab(b.p,0,.45,'#7b7972','#bfbbae'))
      base.visible=false;scene.add(base)
      buildings.push({mesh,base,id:b.id})
    }
  }
  for(const b of data.buildings)if(customYuquan(b))place(b,...models.get(b.id))
  for(const [r] of data.ponds){
    const byLibrary=r.every((v,i)=>i%2?v>1155&&v<1245:v>1110&&v<1180)
    const byBiyu=r.every((v,i)=>i%2?v>1230&&v<1255:v>1245&&v<1270)
    if(!byLibrary&&!byBiyu)continue
    for(let i=0;i<r.length;i+=2){
      const x=r[i],z=r[i+1],dx=r[(i+2)%r.length]-x,dz=r[(i+3)%r.length]-z
      const w=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
      batch.box(x+dx/2,.14,z+dz/2,w+.51,.28,.63,'#978d79',a)
      batch.box(x+dx/2,.34,z+dz/2,w+.59,.12,.72,stone,a)
    }
  }
  place({n:'毛像广场',p:[]},1352.75,1278.7,1.224257,square)
  place({n:'竺可桢像',p:[]},1192.9,1218.9,1.231254,president)
  place({n:'求是碑',p:[]},1262.3,1618.5,-.32,monument)
  place({n:'西迁之路石雕',p:[]},1499.1,845.3,1.29,relief)
  pondArt(scene,batch)
  return {ground,lamps,
    blocked(x,z,y){
      for(const q of zones){
        const dx=x-q.x,dz=z-q.z
        if(Math.abs(dx)>55||Math.abs(dz)>55)continue
        const u=dx*q.c-dz*q.s,v=dx*q.s+dz*q.c
        for(const r of q.obstacles)if(u>r.l&&u<r.r&&v>r.t&&v<r.b&&y<r.h)return true
      }
      return false
    },
    update(x,z,night,foreground){
      craft.hour(night?2:0)
      for(const b of buildings){
        b.base.visible=!!foreground?.has(b.id)
        b.mesh.visible=!b.base.visible
      }
    }}
}

function gateName(group,side){
  const c=canvas(1200,228)
  c.font='206px Scroll';c.textAlign='center';c.textBaseline='middle'
  for(const [i,ch] of [...'浙江大学'].entries()){
    const x=150+i*300
    c.fillStyle='#816752';c.fillText(ch,x+7,132)
    c.fillStyle='#443638';c.fillText(ch,x+2,124)
    c.fillStyle='#fff3d6';c.fillText(ch,x,119)
  }
  const map=texture(c)
  const m=new T.Mesh(new T.PlaneGeometry(12.9,2.45),new T.MeshLambertMaterial({map,alphaTest:.42,emissiveMap:map,emissive:'#e7cfaa'}))
  m.position.set(0,8.97,3.71*side)
  m.rotation.y=side===1?0:Math.PI
  group.add(m)
}

function flowerbed(box,x,z,w,d){
  box(x,.17,z,w,.32,d,'#9d7355')
  box(x,.36,z,w+.1,.12,d+.11,ivory)
  box(x,.57,z,w-.09,.4,d-.08,'#40824c')
  const colors=['#ff6863','#fff9dd','#ffbb32','#ff8976','#f03255']
  for(let j=0;j<d*1.8;j++)for(let i=0;i<w*1.85;i++){
    const u=x+.25+i*.52-w/2,v=z+.25+j*.52-d/2
    box(u,.77,v,.54,.2,.46,(i+j)%3?'#6daa3f':'#99c240')
    box(u,.92+(i*j%4)*.045,v,.34,.3,.34,colors[(i+3*j)%5])
  }
}

function eastGate({box,glow,sign,block,tree,light}){
  const steel='#30414b',gold='#eab754',granite='#e4d6c7'
  // 大横梁下方是两根独立的小柱，黑铁门侧放，保留三个步行开口。
  box(0,8.77,0,14.6,2.86,7.3,sand)
  box(0,10.18,0,14.8,.2,7.55,ivory)
  box(0,10.33,0,14.32,.12,7.06,'#bbc0b6')
  for(let i=-5;i<=5;i++)box(1.26*i,10.405,0,.05,.041,7.02,'#8d9999')
  box(0,7.66,0,14.51,.28,7.42,'#a99787')
  for(const f of sides){
    for(let j=0;j<3;j++)for(let i=-9;i<9;i++)
      box(.8*i+.4,8.18+j*.79,3.661*f,.778,.767,.055,(i-j)%4?'#d7c6b7':'#cdbda8')
  }
  for(let i=-4;i<=4;i++)for(const f of sides){
    const x=i*1.56,z=f*(i%2?1.5:.9)
    box(x,7.33,z,.9,.14,.9,'#baa48c')
    glow(x,7.24,z,.68,.085,.68,'#fff3bf')
  }
  for(const s of sides){
    const u=8.83*s
    box(u,5.39,0,3.42,10.78,8.62,stone)
    box(u,.78,0,3.52,1.56,8.72,'#afa491')
    box(u,10.79,0,3.59,.19,8.79,ivory)
    box(u,10.96,0,2.36,.21,7.48,'#ccc2b6')
    block(u,0,3.81,9.05,11)
    const a=3.71*s
    box(a,3.71,-2.68,.75,7.42,.84,granite)
    block(a,-2.68,1.13,1.22,7.42)
    for(let j=1;j<14;j++){
      box(u,j*.77,0,3.46,.035,8.66,'#a19385')
      if(j<10)box(a,j*.76,-2.68,.773,.038,.86,sand)
    }
    for(const f of sides){
      box(u,5.38,4.37*f,1.93,10.26,.17,'#c3b6a7')
      for(let j=0;j<13;j++)box(u,.39+j*.79,4.48*f,1.89,.765,.16,j%4===0?'#d8ccbd':stone)
      box(u,8.62,4.77*f,.72,1.5,.58,sand)
      box(u,8.68,4.81*f,.7,1.35,.62,ivory)
      box(u,3.79,4.66*f,1.35,.9,.18,'#665542')
      if(s*f<0)sign('38',u,3.79,4.76*f,1.25,.78,f>0?0:Math.PI,'#fff4cd','#1f4572')
      else sign('浙江大学',u,3.79,4.76*f,1.27,.79,f>0?0:Math.PI,'#6c4128',gold)
    }
    for(let i=0;i<14;i++){
      const v=.36*i-2.4
      box(6.88*s,1.19,v,.099,2.38,.102,steel)
      box(6.88*s,2.43,v,.14,.27,.15,gold)
    }
    for(const y of [.21,.62,1.97,2.26])box(s*6.88,y,-.07,.13,.095,4.9,steel)
    light(s*4.5,6.96,1.3)
    // 侧边的值班室和门厅。
    box(s*13.94,6.08,-.85,7.1,1.2,9.65,'#cbbdaa')
    box(s*13.96,6.74,-.84,7.23,.23,9.92,ivory)
    box(s*13.96,6.88,-.84,6.62,.09,9.25,'#c1b9a9')
    box(s*14.09,7.17,-2.36,3.31,.53,2.12,'#a7aca7')
    for(let j=-3;j<=3;j++)box(s*14.09+.42*j,7.46,-2.36,.2,.07,1.85,'#848e8e')
    box(s*15.04,2.67,-1.7,4.65,5.34,9.31,granite)
    box(s*15.04,4.73,3.036,4.34,1.27,.25,'#dfcdb6')
    sign(s>0?'创新':'求是',s*15.04,4.7,3.18,3.98,1.18,0,'#8e7054')
    block(s*15.04,-1.7,5.02,9.69,6.7)
    for(const f of sides){
      const v=-1.7+4.7*f
      box(s*15.04,2.4,v,4.38,2.4,.17,steel)
      for(let i=-2;i<=2;i++)glow(s*15.04+i*.83,2.4,v+.11*f,.73,2.17,.11,glass)
      box(s*15.04,2.9,v+.19*f,4.36,.09,.08,ink)
      box(s*15.04,3.69,v+.2*f,4.78,.24,1.35,ivory)
      box(s*15.04,3.84,v+.21*f,4.84,.11,1.42,sand)
    }
    for(const v of [-5.8,-1,2.6])box(s*15.04,5.34,v,4.78,.66,.4,granite)
    flowerbed(box,s*14.92,5.44,4.95,2.3)
    for(const v of [-9.6,-34.8]){
      tree(s*(v===-9.6?14.9:9.3),v,1.84,v===-9.6?1:0)
      tree(s*(v===-9.6?8.5:4.4),v-2,1.42,3)
    }
    for(let j=-1;j<3;j++)tree(s*28,-11+j*8,1.64+.08*j,j===1?2:j%2?0:1)
    for(const v of [7.61,14.5]){
      box(s*16.79,2.43,v,.19,4.86,.19,steel)
      box(s*16.79,.4,v,.41,.8,.41,steel)
      box(s*16.79,4.51,v,.54,.17,.56,gold)
      glow(s*16.79,4.97,v,.72,.84,.72,'#fff3b1')
      box(s*16.79,5.47,v,.93,.18,.93,steel)
      box(s*16.79,5.64,v,.51,.18,.51,steel)
      light(s*16.79,4.97,v)
    }
    flowerbed(box,s*14.52,18.27,5.34,1.84)
    // 玉古路一侧的行道树和花坛框出广场边界。
    box(s*23.2,.09,19.7,6.49,.18,19.08,'#c9c5b7')
    box(s*23.21,.2,19.7,6.15,.17,18.71,'#7da445')
    for(let j=0;j<5;j++){
      const u=s*(25+3*j)
      tree(u,13,1.42+.12*(j%3),j%2)
      tree(u,25,1.26+.15*(j%3),j===4?2:1)
    }
    for(let j=0;j<6;j++){
      const v=12+j*3
      box(s*21.3,.68,v,1.81,.92,2.98,j%2?'#50843b':'#5b9544')
      box(s*21.3,1.08,v,1.4,.54,2.82,j%2?'#7aae45':'#96c04e')
    }
    for(let j=0;j<5;j++){
      const v=9.22+j*3.72
      box(8.65*s,.055,v,.18,.022,3.72,'#a38069')
      box(8.65*s,.072,v,.84,.012,.84,'#82604a',Math.PI/4)
      box(8.65*s,.083,v,.48,.008,.48,ivory,Math.PI/4)
    }
  }
  box(0,.02,7.5,34.6,.036,40,'#c6bba9')
  box(0,.012,31.42,70,.022,4.28,'#d3c9b4')
  for(let i=-13;i<=13;i++)box(i*2.58,.029,31.42,.06,.012,4.28,'#b1a897')
  for(let i=-8;i<=8;i++){
    const x=i*2.18
    box(x,.33,29.78,.29,.66,.29,steel)
    box(x,.55,29.78,.31,.11,.31,ivory)
    box(x,.71,29.78,.33,.11,.33,steel)
  }
  for(let i=-5;i<=5;i++)box(3.16*i,.043,7.5,.133,.008,40,'#fff4d9')
  for(let j=-3;j<=9;j++)box(0,.043,2.66*j,34.6,.008,.13,'#fff4d9')
  for(let i=-3;i<=3;i++)for(let j=3;j<10;j++){
    box(3.16*i,.051,2.66*j,.61,.007,.61,'#998a7f')
    box(3.16*i,.057,2.66*j,.37,.006,.37,'#e7dbbe')
  }
}

function cypress(box,x,z,k){
  box(x,1.3*k,z,.44*k,2.6*k,.42*k,'#704737')
  for(let i=0;i<5;i++){
    const r=(3.4-i*.63)*k
    box(x,(1.9+i)*k,z,r,1.72*k,r*.88,['#195943','#267149','#388953','#57a452','#78b64c'][i])
  }
}

function square({box,glow,tree,block,light}){
  const marble='#f4e0cf',shade='#c9ae9c'
  block(0,0,8.35,8.35,2.06)
  for(let i=0;i<6;i++)box(0,.11+i*.19,0,8.3-i*.36,.22,8.3-i*.36,i%2?'#cbbeb0':'#ede1ca')
  box(0,1.4,0,6.42,.56,6.42,'#977567')
  box(0,1.81,0,6.7,.28,6.7,'#ad8e7a')
  box(0,4.62,0,3.92,5.4,3.96,'#d1c2b4')
  box(0,4.62,0,4.18,5.48,3.36,stone)
  block(0,0,4.4,4.4,16.35)
  for(const s of sides){
    box(0,4.58,s*2.01,3.27,5.44,.15,'#dfd5cb')
    for(const f of sides)box(1.88*s,4.52,f*1.91,.22,5.36,.21,'#b5a18c')
    box(s*.5,7.66,.12,.85,.49,1.44,shade)
    box(s*.5,8.22,0,.81,1.02,.94,stone)
  }
  box(0,7.28,0,4.27,.29,4.27,sand)
  // 雕塑用浅色石材色块保留长衣和举手的轮廓。
  for(let i=0;i<6;i++)box(-.11+i*.018,9.06+i*.53,0,2.76-i*.12,.55,1.67-i*.065,i%2?'#ebd1bc':'#eed6c4')
  box(0,12.65,0,2.36,2.27,1.45,marble)
  box(0,13.58,0,2.56,.79,1.61,marble)
  box(0,13.97,0,1.47,.48,1.19,stone)
  box(0,14.64,.08,1.15,1.23,1.07,marble)
  box(0,15.29,0,1.19,.29,1.04,shade)
  box(0,15.47,-.1,.87,.15,.88,stone)
  box(0,14.63,.66,.26,.28,.23,marble)
  box(0,14.95,-.44,1.34,.62,.47,stone)
  box(.15,11.4,.775,.074,4.5,.11,shade)
  for(const f of sides){
    box(.6*f,12.84,.755,.72,.18,.11,stone)
    box(.72*f,11.39,.794,.77,.25,.13,'#ddc3b0')
    box(.57*f,10.08,.808,.21,2.4,.1,marble)
  }
  for(let j=0;j<5;j++)box(.16,13.62-j*.54,.862,.13,.13,.15,'#bd9e8b')
  box(1.4,12.83,.02,.72,1.98,.96,'#e5cbb6')
  box(1.57,11.31,.3,.69,1.64,.83,marble)
  box(1.59,10.21,.43,.52,.75,.62,stone)
  for(let i=0;i<4;i++)box(-1.26-.32*i,13.52+.22*i,.2+i*.2,.86,.88,.91,marble)
  box(-2.23,14.94,.83,.68,1.23,.68,marble)
  box(-2.19,15.76,.86,.42,.83,.47,stone)
  box(-2.07,16.2,.9,.35,.51,.39,marble)
  for(const f of sides){
    for(let i=0;i<3;i++){
      const u=f*(9.6+4.2*i)
      cypress(box,u,-7.8,1.16+.17*i)
      block(u,-7.8,.65,.65,6.8)
      tree(u,-16-i*2,1.42+i*.32,i%2)
      tree(u-2*f,-25-i*.9,1.57+.2*i,i%2?3:1)
    }
    for(const z of [-2.9,9.2,19.5]){
      tree(18.8*f,z,1.42,1)
      box(f*16.2,2.61,z,.19,5.21,.19,ink)
      box(f*15.2,5.22,z,2.18,.23,.27,ink)
      glow(f*14.4,5.08,z,.87,.27,.55,'#ffefa5')
      light(f*14.4,5.08,z)
    }
    flowerbed(box,7.8*f,-2.4,6.8,2.46)
    for(let i=0;i<4;i++)box(9.63*f,.18,.4+i*.5,9.8,.36,.46,i%2?sand:stone)
  }
}

function president({box,sign,block}){
  const copper='#644537',dark='#493b37',high='#957152'
  block(0,0,4.74,3.45,4.66)
  for(let i=0;i<3;i++)box(0,.09+i*.14,0,5.28-i*.47,.18,4-i*.42,i%2?sand:stone)
  box(0,.63,0,4.38,.46,2.98,'#343d42')
  sign('竺可桢',0,.62,1.5,1.15,.37,0,'#f2ca8d')
  for(const f of sides){
    box(.21*f,1.56,0,.34,1.45,.44,dark)
    box(.21*f,.96,.06,.37,.19,.62,copper)
    box(.18*f,3.07,.317,.16,.57,.13,high)
    for(let i=0;i<3;i++)cypress(box,(1+i*2)*f,-3.31,.63)
    flowerbed(box,f*3.52,.4,1.51,3.92)
  }
  box(0,2.81,0,.95,1.21,.65,copper)
  box(0,2.25,0,1.05,.43,.72,copper)
  box(0,3.57,0,.34,.43,.38,high)
  box(0,3.96,.05,.57,.66,.62,copper)
  box(0,4.29,-.04,.62,.18,.6,dark)
  box(0,4.02,.383,.63,.089,.06,high)
  box(-.57,2.73,0,.28,1.28,.39,copper)
  box(-.61,1.43,.26,.086,1.19,.086,high)
  box(.58,2.91,.09,.34,.89,.38,copper)
  box(.47,2.71,.4,.61,.35,.39,high)
  box(.75,2.06,.18,.38,1.33,.7,dark)
}

function monument({box,sign,block}){
  const red='#a17c63',bronze='#795844'
  box(0,.035,0,9.4,.066,8.4,stone)
  block(0,0,1.7,1.7,1.94)
  box(0,.18,0,2.14,.21,2.14,bronze)
  box(0,.62,0,1.61,.79,1.61,red)
  for(const side of sides)sign('求 是',0,.64,side*.818,1.46,.61,side<0?Math.PI:0,'#ffe3a7')
  for(let j=0;j<4;j++){
    box(0,1.11+j*.18,0,1.65,.17,1.34,ivory)
    box(0,1.11+j*.18,0,1.34,.17,1.65,'#cdc4b9')
  }
  for(const [x,z] of [[-3.31,1.62],[3.31,1.62],[0,-3.26]]){
    block(x,z,1.38,1.38,5.27)
    box(x,.17,z,1.97,.29,1.97,bronze)
    box(x,2.5,z,1.23,4.44,1.23,red)
    for(let j=0;j<7;j++){
      box(x,1.31+j*.46,z,1.55,.436,1.26,'#c39c83')
      box(x,1.31+j*.46,z,1.26,.436,1.55,'#b18c77')
    }
    for(let j=0;j<4;j++)box(x,4.75+.14*j,z,1.34+j*.17,.15,1.34+j*.17,j===3?bronze:red)
  }
}

function relief({box,sign,block}){
  block(0,-.92,12.5,3.32,4.21)
  box(0,.13,0,12.76,.23,2.29,stone)
  box(0,1.89,-1.45,13.07,3.8,2.29,'#235c46')
  for(let i=-4;i<=4;i++){
    box(1.4*i,3.72-.14*Math.abs(i),-1.48,1.47,.95,2.13,'#39804b')
    box(1.34*i,1.62,0,1.33,2.86,.74,'#ad9782')
    for(let j=0;j<4;j++)box(1.34*i,.47+j*.13+Math.sin(i)*.06,.41,1.34,.074,.12,'#d8c6b3')
  }
  // 石雕压为浅浮雕，用一组行人、流水和檐角标出西迁行程。
  for(const [x,h] of [[-5.33,1.18],[-4.46,1.27],[-3.56,1.24],[-2,1.31],[-1.24,1.52],[0,1.86],[.9,1.75],[2.18,1.44]]){
    box(x,.87+.44*h,.48,h*.41,.84*h,.31,'#c6b19d')
    box(x-.08,.86+.96*h,.54,h*.27,h*.26,.33,'#e1ccb3')
    box(x+.23,1+.57*h,.62,.28,h*.39,.19,'#ad9180')
    for(const f of sides)box(x+f*.14,.8+.13*h,.48,.2,.36*h,.32,'#cabca9')
  }
  for(const f of sides)box(4.41+f*.88,1.47,.55,.19,1.34,.24,'#cabca9')
  for(let i=0;i<5;i++)box(4.41,2.09+i*.14,.55,2.74-i*.44,.17,.36,i%2?stone:'#9c7f6e')
  box(-4.11,.51,1.05,3.24,.76,.26,'#655349')
  sign('西迁之路',-4.11,.52,1.19,3.03,.69)
}

// 图书馆的两座水池雕塑。“团结”的骨架取二十面体每条棱的两个三分点。
function pondArt(scene,{box}){
  // 碧玉池岸边留三簇睡莲，中央留给锦鲤。
  for(const a of [-2.6,-1.25,1.65]){
    for(let i=-3;i<=3;i++){
      const r=6.8+i%2*.56,x=1258+Math.cos(a+i*.16)*r,z=1242+Math.sin(a+i*.16)*r
      const k=i%2?.73:1.12
      box(x,.048,z,k,.09,k*.82,i%2?'#379963':'#89bf43',a+i)
      if(i%3)continue
      box(x,.16,z,.53,.15,.29,'#fff5db',a)
      box(x,.165,z,.27,.16,.52,'#ffb0c7',a)
      box(x,.28,z,.15,.12,.15,'#ffce55')
    }
  }
  const poly=new T.IcosahedronGeometry(4.75),attr=poly.attributes.position
  const struts=[],near=(a,b)=>a.clone().lerp(b,1/3)
  for(let i=0;i<attr.count;i+=3){
    const tri=[i,i+1,i+2].map(k=>new T.Vector3().fromBufferAttribute(attr,k))
    for(let j=0;j<3;j++){
      const a=tri[j],b=tri[(j+1)%3],c=tri[(j+2)%3]
      struts.push([near(a,b),near(a,c)])
      if(a.x<b.x||a.x===b.x&&(a.y<b.y||a.y===b.y&&a.z<b.z))struts.push([near(a,b),near(b,a)])
    }
  }
  poly.dispose()
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:'#f4f6e7'}),struts.length)
  const y=new T.Vector3(0,1,0),o=new T.Object3D()
  for(const [i,[a,b]] of struts.entries()){
    o.position.addVectors(a,b).multiplyScalar(.5)
    o.scale.set(.23,a.distanceTo(b)+.11,.23)
    o.quaternion.setFromUnitVectors(y,b.clone().sub(a).normalize())
    o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
  }
  mesh.position.set(1163.1,4.72,1180.4)
  mesh.castShadow=true;scene.add(mesh)
  box(1163.1,.55,1180.4,3.45,1.13,3.45,sand,1.23)
  const x=1144.9,z=1228.6
  box(x,.42,z,4.92,.81,4.92,stone,1.23)
  for(let j=0;j<40;j++){
    const a=j*Math.PI/20,h=.94+j*.326
    if(j%4===0)box(x,h,z,4.12,.18,.22,'#a9bab6',a)
    for(const f of sides)box(x+f*2.06*Math.cos(a),h,z-f*2.06*Math.sin(a),.5,.47,.68,ivory,a)
  }
}

// 沿测绘轮廓逐段排窗，让转角和退台保持原有的方向。
function sidesOf(r,{box,glow},build){
  let cross=0
  for(let i=0;i<r.length;i+=2)cross+=r[i]*r[(i+3)%r.length]-r[i+1]*r[(i+2)%r.length]
  const sign=Math.sign(cross)
  for(let i=0;i<r.length;i+=2){
    const x=r[i],z=r[i+1],dx=r[(i+2)%r.length]-x,dz=r[(i+3)%r.length]-z
    const w=Math.hypot(dx,dz),angle=Math.atan2(dz*sign,-dx*sign),cs=Math.cos(angle),sn=Math.sin(angle)
    const u=x+dx/2,v=z+dz/2
    const local=add=>(a,y,b,w,h,d,col)=>add(u+cs*a+sn*b,y,v+cs*b-sn*a,w,h,d,col,angle)
    build(local(box),local(glow),w,u,v,angle)
  }
}

function readingHall(tools){
  const {box,glow,sign,slab,p,light}=tools
  const roof='#899499',frame='#e8dfcd',brick='#c46b4b',shade='#994b37'
  // 门厅突出于主楼。保留楼体两翼和主楼之间的台阶形轮廓。
  const r=p[0],body=[]
  for(let i=0;i<r.length;i+=2)if(r[i+1]<-9)body.push(r[i],r[i+1])
  slab(p,0,8.37,'#e2d7c5','#b3b8b3')
  slab([body],8.37,28.4,brick,roof)
  sidesOf(body,tools,(wall,pane,w,x,z)=>{
    const count=Math.max(1,Math.round(w/4.43)),pitch=w/count
    wall(0,28.73,0,w+.32,1.57,.79,frame)
    wall(0,29.56,0,w+.42,.23,.93,ivory)
    for(let j=0;j<6;j++){
      const y=10.04+j*3.21
      wall(0,y,.08,w,2.37,.29,ink)
      wall(0,y-1.21,.14,w,.18,.41,frame)
      wall(0,y+1.26,.09,w,.27,.38,shade)
      for(let i=0;i<count;i++){
        const u=pitch*(i+.5-count/2)
        pane(u,y,.24,pitch-.28,2.08,.12,(i*7+j*3)%8?'#7196a4':'#a4c4c9')
        wall(u,y,.34,.12,2.17,.11,ink)
        wall(u,y+.73,.34,pitch,.09,.09,ink)
      }
    }
    for(let i=0;i<=count;i++)wall((i-count/2)*pitch,18.4,.44,.39,20.2,.46,ivory)
    if(z> -20&&Math.abs(x)<23)return
    for(let j=0;j<2;j++)for(let i=0;i<count;i++){
      const u=pitch*(i+.5-count/2)
      wall(u,2.17+j*4,.09,pitch-.61,2.96,.24,ink)
      pane(u,2.15+j*4,.24,pitch-.86,2.69,.14,glass)
      wall(u,2.15+j*4,.35,.16,2.76,.09,ink)
    }
  })
  box(0,2.07,.04,44.4,4.15,.25,ink)
  box(0,6.16,.14,45.75,4.33,.57,frame)
  for(let i=-10;i<=10;i++){
    const u=i*2.13
    glow(u,1.97,.19,1.92,3.49,.11,i%4?'#437486':'#6798a8')
    box(u,6.13,.52,1.94,3.41,.27,ink)
    glow(u,6.11,.69,1.67,3.15,.13,i%5?'#aed0d1':'#7faab3')
    box(u,6.12,.77,.09,3.2,.12,ink)
    box(u,5.84,.79,1.8,.09,.11,ink)
    box(u+1.038,6.16,.65,.25,4.23,.86,ivory)
    if(i%2===0)box(u,2.03,.38,.59,4.06,.77,sand)
  }
  box(0,4.01,.88,45.86,.3,1.21,ivory)
  box(0,8.82,.48,45.88,.99,.96,ivory)
  box(0,9.46,.48,46.13,.29,1.04,stone)
  for(let i=-7;i<=7;i++)box(i*2.88,8.4,-5.68,.052,.09,12,'#839291')
  for(const f of sides){
    flowerbed(box,15.4*f,4.47,8.5,1.88)
    for(let i=-2;i<=2;i++){
      box(23.53*f,5.94,-5.38+i*2.45,.22,3.84,2.27,ink)
      glow(23.69*f,6.01,-5.38+i*2.45,.17,3.39,1.99,'#7eabbb')
    }
  }
  for(const [i,ch] of [...'图书馆'].entries()){
    const u=(i-1)*4.8
    box(u,8.9,1.11,1.84,1.87,.41,'#453c39')
    sign(ch,u,8.92,1.34,1.75,1.83,0,'#ffe08b')
  }
  for(const f of sides){
    box(f*23.1,4.68,-6,.62,9.27,13.9,frame)
    box(f*23.1,9.41,-6,.72,.17,13.9,ivory)
    box(f*50.8,28.23,-34.73,10.3,4.4,42.47,frame)
    box(f*50.8,30.54,-34.73,10.67,.29,42.82,ivory)
    for(let j=0;j<4;j++){
      box(f*36,28.95,-22.8-j*8.27,6.71,.98,3.81,'#6a767b')
      box(f*36,29.53,-22.8-j*8.27,6.92,.21,3.95,'#c4d2d1')
    }
    light(8.52*f,3.79,1.54)
  }
  box(0,29.75,-34.53,34,5.3,44.9,frame)
  for(let j=0;j<4;j++)box(0,28.94+j*.85,-11.92,24-j*6,.85,.43,'#a9c2c7')
  box(0,32.85,-34.53,27,.97,38.46,glass)
  box(0,33.46,-34.53,27.86,.34,39.1,ivory)
  for(let i=0;i<9;i++)box(0,33.78+i*.237,-34.53,27.43-i*2.89,.25,38.81-i*2.89,i%2?'#db7045':'#e68253')
  box(0,35.91,-34.53,1.74,.36,15.71,shade)
}

function yongqian(tools){
  const {box,glow,sign,slab,p,light}=tools
  const blue='#426d7e',white='#f3efdc'
  slab(p,0,10.67,'#d8ccc1','#a6b4b6')
  sidesOf(p[0],tools,(panel,pane,w,x,z)=>{
    const n=Math.max(1,Math.round(w/3.4))
    panel(0,5.31,.14,w+.08,10.55,.34,ink)
    for(let j=0;j<3;j++)for(let i=0;i<n;i++){
      pane(w*((i+.5)/n-.5),2.11+3.24*j,.33,w/n-.14,3.03,.11,j===0?blue:'#7398ad')
    }
    panel(0,10.66,.57,w+.79,.72,1.31,white)
    panel(0,4.3,.89,w+1.32,.51,2.13,white)
    panel(0,5.04,1.78,w+1.16,1.16,.24,ivory)
    for(let j=0;j<3;j++)panel(0,5.88+.2*j,1.81,w+1.36,.074,.21,'#778994')
    for(let i=0;i<n;i++)panel(w*(i/n-.5),7.35,1.79,.39,6.12,.39,white)
    if(z>8&&x>0)panel(0,9.78,1.47,w+1.26,.26,1.12,white)
  })
  // 东侧圆弧观众厅与西侧的方形舞台塔。
  const drum=[]
  for(let i=0;i<26;i++){
    const a=i*Math.PI/13
    drum.push(35.6+19.8*Math.cos(a),-6.6+15.62*Math.sin(a))
  }
  slab([drum],10.68,15.27,ink,white)
  sidesOf(drum,tools,(wall,pane,w)=>{
    for(let i=0;i<2;i++){
      pane(0,11.75+i*1.8,.12,w-.19,1.42,.25,'#7f9ea7')
      wall(0,12.59+i*1.8,.2,w+.29,.29,.51,white)
    }
    wall(0,15,.24,w+.26,1.04,.58,white)
    wall(0,15.81,.07,w+.2,.15,.21,ink)
  })
  const stage=[[-35.7,31,-37.1,-3.7,-14.4,-24,-5,-21,-5,31]]
  slab(stage,10.67,14.82,'#d6bda6',white)
  sidesOf(stage[0],tools,(wall,pane,w)=>{
    wall(0,14.81,0,w+.29,.27,.57,white)
    for(let i=0;i<Math.floor(w/3.6);i++)wall(i*3.6-w/2+1.8,13.18,.12,2.81,1.12,.41,blue)
  })
  for(const x of [-27.76,-12.41])for(const z of [0,17]){
    box(x,15.45,z,7.37,1.3,9.5,blue)
    box(x,16.21,z,7.58,.23,9.72,'#c5d4d0')
    for(let i=-2;i<=2;i++)box(x+1.48*i,16.38,z,.11,.15,9.73,white)
  }
  for(const s of sides){
    for(const t of sides)box(3.7*s,14.32,9+6*t,.8,7.66,.81,stone)
    box(3.7*s,17.87,9,.9,.89,12.8,ivory)
    box(0,17.87,9+6*s,7.8,.89,.87,ivory)
  }
  box(31.67,5.46,14.4,13.2,1.79,.5,white)
  sign('永谦学生活动中心',31.67,5.46,14.68,12.8,1.66,0,'#963f36')
  for(const u of [24,40]){
    box(u,2.87,18.81,.47,5.74,.47,'#865934')
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a)
      box(u+1.2*c,5.87,18.81-1.2*s,2.71,.38,.65,i%2?'#399552':'#53ab47',a)
      box(u+2.28*c,5.42,18.81-2.28*s,1.38,.47,.62,'#337841',a)
    }
    box(u,6.4,18.81,.94,.81,.87,'#60bb46')
  }
  flowerbed(box,32.5,18.9,10.7,2.11)
  for(let i=0;i<9;i++){
    const a=.22+i*.196,u=21-18*Math.cos(a),v=33-18*Math.sin(a)
    box(u,3.09,v,.59,6.18,.59,'#d9b37e')
    if(i!==8)box(21-18*Math.cos(a+.098),6.36,33-18*Math.sin(a+.098),3.74,.69,.84,'#e7b77b',Math.PI/2-a-.098)
    if(i%2===1){glow(u,5.62,v,.89,.51,.89,'#ffea81');light(u,5.62,v)}
  }
}

function gym(tools){
  const {box,glow,slab,sign,p,h}=tools
  const wall='#cdb18c',steel='#4e5c65'
  slab(p,0,5.53,ink)
  slab(p,5.53,h,wall,'#9daaa9')
  sidesOf(p[0],tools,(panel,pane,w)=>{
    const n=Math.round(w/3.7)
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*w
      pane(u,2.55,.07,w/n-.28,4.47,.18,glass)
      panel(u,14.56,.15,w/n-.32,1.57,.35,ink)
      panel(u,14.54,.33,w/n-.51,1.22,.1,'#4c6d76')
      panel(u,9.5,.071,.086,7.95,.18,sand)
      if(i%2===0)panel(u,2.72,.66,.72,5.45,.76,wall)
    }
    panel(0,5.61,.47,w+2.51,1.17,1.68,steel)
    panel(0,6.78,.45,w+2.51,1.25,1.62,wall)
    panel(0,h-.62,0,w+.27,.53,.44,stone)
    panel(0,h+.26,0,w+.47,.67,.68,ivory)
  })
  for(let i=-7;i<=7;i++)box(i*3.58,h+.08,0,.22,.17,46.24,'#d7dfd4')
  for(const f of sides){
    box(0,h+.65,f*14.9,42.1,1.22,3.53,steel)
    for(let j=-7;j<=7;j++)box(j*2.76,h+1.33,f*14.9,2.61,.23,3.28,'#b6d3d1')
    sign('邵逸夫体育馆',0,9.7,f*23.77,18,2.94,f>0?0:Math.PI,'#63342b')
  }
}

function teachingSeven(tools){
  const {box,glow,sign,slab,p,h}=tools
  const brick='#ab684d',dark='#764436'
  // 南翼退到塔楼前方，保留老楼的深色砖墙、玻璃飘窗和竖向楼梯间。
  const south=[[-67.8,0,0,0,.4,-18,-18,-29.9,-28.9,-29.3,-29.4,-19.6,-67.5,-20.3]]
  const tower=[[.4,-18,39,-19.1,40,-56.3,13.4,-55.1,13,-48.2,-18.1,-48,-18,-29.9]]
  slab(p,0,.84,dark)
  for(const [shape,n] of [[south,5],[tower,9]]){
    const level=h/9,top=n*level
    slab(shape,.84,top,brick,'#898d88')
    sidesOf(shape[0],tools,(wall,pane,w,x,z)=>{
      wall(0,top+.24,0,w+.23,.56,.63,dark)
      wall(0,top+.56,0,w+.35,.16,.87,stone)
      const m=Math.max(1,Math.round(w/8.3))
      for(let i=0;i<m;i++){
        const u=w*((i+.5)/m-.5),span=w/m*.74
        for(let j=0;j<n;j++){
          const y=(j+.53)*level
          wall(u,y,.22,span,1.92,.71,ink)
          for(let k=-2;k<=2;k++)pane(u+k*span*.183,y,.63,span*.16,1.56,.18,(i+j+k)%6?'#6494a2':'#b1c8c8')
          wall(u,y-1,.51,span+.18,.19,.65,dark)
          wall(u,y+1,.45,span+.18,.19,.88,sand)
        }
      }
      if(w>12)for(const f of sides)wall((w/2-.49)*f,top/2,.28,.81,top,.83,dark)
    })
    for(let i=-1;i<2;i++){
      const u=(n===9?14:-34)+i*12,v=n===9?-36:-10
      box(u,top+.89,v,6.2,1.76,6.31,'#b7afa4')
      box(u,top+1.86,v,6.74,.25,6.78,'#585c5d')
    }
  }
  box(4.52,h*.5,-17.02,7.56,h,3.27,ink)
  for(let j=0;j<8;j++)box(1.04+j,h*.5,-15.33,.37,h+.71,.86,stone)
  box(4.52,h+.69,-18.71,8.09,1.1,7.62,'#905033')
  box(-5.57,2.08,.67,9.42,4.15,1.14,ink)
  for(let j=-2;j<=2;j++)glow(-5.57+j*1.71,2,1.27,1.52,3.67,.19,glass)
  box(-5.57,4.26,1.13,11.02,.54,3.32,stone)
  box(-5.57,5.56,1,10.91,1.9,.31,dark)
  sign('第七教学大楼',-5.57,5.56,1.2,10.72,1.78)
}
