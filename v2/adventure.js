import * as T from 'three'
import {cat} from './avatar.js'
import {canvas,texture} from './world.js'
import {campusCats} from './campusCats.js'
import {flowers} from './blossoms.js'
import {nights} from './picnics.js'
import {sticker} from './keepsakes.js'
import {vendors} from './stalls.js'
import {yuquanCats,yuquanFlowers,yuquanNights} from './yuquan.js'

const friends=[
  {id:'cat-orange',name:'小橘',place:'南大门',x:1543.6,z:1951,coat:'orange',color:'#ffa64c',hint:'刚进游戏，往校门方向看。小橘就在石板路右边。',story:'喵～ 它蹭了蹭你的鞋尖，低头去追地上的花瓣。'},
  {id:'cat-sesame',name:'芝麻',place:'大食堂',x:1817.7,z:574.6,coat:'gray',color:'#66697d',hint:'大食堂南边的遮阳伞下有一团灰色。',story:'它在遮阳伞旁打了个滚，把最凉快的那块地让给你。'},
  {id:'cat-rice',name:'年糕',place:'东教学楼',x:2228.2,z:1199.3,coat:'tabby',color:'#ecdac1',hint:'下课去东一门口看看，车架旁有谁在等你？',story:'它仰头看了你一眼。好吧，再摸一下就要去赶课了。'}
]
const tales={
  rose:'穿过玫瑰拱门，一阵风吹来。你的书包带上多了一朵小花。',
  tent:'草地铺好了格子布。把星星也请来野餐吧，留一块最软的垫子给猫。',
  swing:'风把秋千轻轻推向湖面。对岸的灯一闪一闪，好像在说晚安。',
  wheel:'小风车转了起来，今天的烦心事被吹到了很远的地方。'
}
export const cats=[...campusCats,...friends].map(p=>({...p,kind:'cat'}))
export const blooms=flowers.map(p=>({...p,kind:'flower'}))
export const dates=nights.map(p=>({...p,kind:'night',id:'night-'+p.id,story:tales[p.id],color:'#b992ff',yaw:Math.PI/4}))
export const sites=[...cats,...blooms,...dates,...vendors]
const yuquan={cats:yuquanCats,blooms:yuquanFlowers,dates:yuquanNights,sites:[...yuquanCats,...yuquanFlowers,...yuquanNights]}
const zijingang={cats,blooms,dates,sites}
function bubble(p){
  const c=canvas(34,36)
  function r(x,y,w,h,v){c.fillStyle=v;c.fillRect(x,y,w,h)}
  for(const j of [0,2]){
    const v=j?'#fff9df':'#23344a'
    r(j+3,j,28-2*j,30-2*j,v);r(j,j+3,34-2*j,24-2*j,v)
    for(let k=0;k<6-j;k++)r(11+j+k,30-j+k,12-2*j-2*k,1,v)
  }
  if(p)c.drawImage(sticker(p),4,3)
  else{
    for(let i=0;i<8;i++)r(9+i,13+i,16-2*i,1,'#ee5372')
    for(const x of [9,18])r(x,9,7,5,'#ee5372')
    r(11,10,3,2,'#fff3ee')
  }
  return new T.SpriteMaterial({map:texture(c,true),alphaTest:.5,transparent:true,depthWrite:false})
}
function constellation(scene){
  const unit=new T.Object3D(),light=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),186)
  light.frustumCulled=false;light.visible=false;scene.add(light)
  for(let i=0;i<light.count;i++)light.setColorAt(i,new T.Color(['#fff8bf','#ff8caa','#ffda65','#fff7ef'][i%4]))
  return (center,t,yaw)=>{
    light.visible=!!center
    if(!center)return
    for(let i=0;i<light.count;i++){
      const a=i*Math.PI*2/84,heart=i<84
      const dx=heart?4.8*Math.sin(a)**3:Math.sin(i*43.7+t*.09)*(6+i%15)
      const dy=heart?9.85+.27*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)):(i*.89+t*(.4+.03*(i%13)))%13
      const dz=heart?-5:Math.cos(i*71.3+t*.09)*(6+i%13)
      unit.position.set(center.x+dx*Math.cos(yaw)+dz*Math.sin(yaw),dy+.17*Math.sin(t*2+i),center.z-dx*Math.sin(yaw)+dz*Math.cos(yaw))
      const size=(heart?.17:.095)*(1+.46*Math.sin(i*.76+t*3))
      unit.scale.set(size,size*1.4,size);unit.rotation.set(t+i,i,t)
      unit.updateMatrix();light.setMatrixAt(i,unit.matrix)
    }
    light.instanceMatrix.needsUpdate=true
  }
}

export function adventure(scene,world){
  const album=world.yq?yuquan:zijingang
  const {cats,blooms,sites}=album
  const found=new Set(),flash=constellation(scene),done=bubble(null)
  const props=sites.map(p=>{
    const icon=bubble(p),pin=new T.Sprite(icon)
    const root=new T.Group();scene.add(root)
    root.add(pin);root.position.set(p.x,.06,p.z)
    const model=p.coat?cat(p):null
    if(model)root.add(model)
    return {root,model,p,pin,icon}
  })
  let companion,festival,joy=0
  function follow(p){
    if(companion){
      const prev=props.find(q=>q.p===companion)
      prev.root.position.set(companion.x,.06,companion.z)
    }
    companion=p
    joy=p?3.4:0
  }
  function tick(t,dt,pos,yaw,onBus,photo){
    let nearest,best=Infinity
    joy=Math.max(0,joy-dt)
    if(festival&&Math.hypot(pos.x-festival.x,pos.z-festival.z)>28)festival=null
    flash(festival,t,yaw)
    for(const {p,root,model,pin,icon} of props){
      const at=root.position,buddy=p===companion
      let dx=pos.x-at.x,dz=pos.z-at.z,d=Math.hypot(dx,dz)
      root.visible=buddy?!onBus:d<62
      if(!root.visible)continue
      if(buddy){
        // 传送后在身边落脚。拐过墙角时等到能走的草地再跟上。
        if(d>9||d<.2){
          for(let i=0;i<12;i++){
            const x=pos.x-2.04*Math.cos(yaw+i*.524),z=pos.z+2.04*Math.sin(yaw+i*.524)
            if(world.can(x,z)){at.set(x,.06,z);break}
          }
          dx=pos.x-at.x;dz=pos.z-at.z;d=Math.hypot(dx,dz)
        }
        if(d>1.72){
          const k=Math.min(1-1.72/d,dt*(8.6+Math.max(0,d-2.4)*11)/d)
          if(world.can(at.x+k*dx,at.z))at.x+=k*dx
          if(world.can(at.x,at.z+k*dz))at.z+=k*dz
        }
        at.y=.06+(d>1.85?.22*Math.abs(Math.sin(t*10)):0)+Math.max(0,joy-2.4)*.68*Math.abs(Math.sin(joy*7))
      }else if(d<best&&d<(model?5.5:11)){
        best=d;nearest=p
      }
      if(model){
        model.rotation.y=d<12?Math.atan2(dx,dz):.37
        model.userData.pose(t+p.x)
      }
      pin.visible=!photo&&(!buddy||joy>0)&&!onBus&&d<40&&(!festival||festival.id!==p.id)
      if(!pin.visible)continue
      const collected=found.has(p.id)
      pin.material=collected?done:icon
      const k=collected?1.12:Math.min(2.8,1.42+d*.081)
      pin.scale.set(k,k*1.06,1)
      const distance=p.kind==='flower'?3.15:p.kind==='night'?2.8:p.kind==='stall'?8:0
      pin.position.set(-distance*Math.sin(p.yaw||0),(model?2.59:1.97)+Math.sin(t*2.3+p.x)*.16,-distance*Math.cos(p.yaw||0))
      if(p.kind==='stall')pin.position.y+=5.2
    }
    return nearest
  }
  return {album,found,tick,follow,get companion(){return companion},get festival(){return festival},
    get rainbow(){return vendors.every(p=>found.has(p.id))},
    celebrate(p){festival=p},get ready(){return cats.some(p=>found.has(p.id))&&blooms.filter(p=>found.has(p.id)).length>=3}}
}
