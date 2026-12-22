import * as T from 'three'
import {yuquanViews} from './yuquan.js'

// 正交等轴测视角。中心和取景范围为底部控制条及手机窄屏留出余量。
const diagonal=Math.PI/4, elevation=Math.atan(1/Math.sqrt(2))
export const views=[
  {name:'月牙楼',ref:'https://www.zju.edu.cn/_upload/article/images/a5/d1/81c3c4154aa9a25eb517e147766d/4f6a6b11-acd7-45ad-bba2-78ce35246c16.jpg',note:'双塔立在弧形外墙中央，玻璃连廊跨过宜山路',center:[1984,10,847],yaw:-3*diagonal,span:208,depth:133,angle:elevation,walk:[2006.6,888,.17]},
  {name:'东教',ref:'https://map.zju.edu.cn/upload/entity/thumb/139_20160923154418%28N-B%29.jpg',note:'东一的玻璃楼梯塔、屋顶格栅和庭院连桥',center:[2242,5,1157],yaw:diagonal,span:234,depth:167,angle:elevation,walk:[2223,1204,0]},
  {name:'西教',ref:'https://map.zju.edu.cn/upload/entity/thumb/80_20160923115255%28DN-XB%29.jpg',note:'褐砖挑檐层层伸出，连廊串起西一和西二',center:[1839,8,1187],yaw:-diagonal,span:232,depth:197,angle:elevation,walk:[1839,1185,0]},
  {name:'基础图书馆',ref:'https://libweb.zju.edu.cn/_upload/article/images/45/60/0d7ea2d048568b244771f7633cfe/5cda87e7-f16e-4f80-9357-0a2231ec26b3.jpg',note:'临湖的图书信息楼和基图入口的柱廊',center:[2180,17,991],yaw:3*diagonal,span:153,depth:181,angle:elevation,walk:[2222.55,933,Math.PI]},
  {name:'主图书馆',ref:'https://libweb.zju.edu.cn/_upload/article/images/bb/a3/e2a3e75e493f83bd53f999e6aed5/18cd41e3-f8c5-4503-9327-b69352d17af1.jpg',note:'从西侧草坪望向对称山墙与青灰色屋顶',center:[1403,10,1079],yaw:-diagonal,span:184,depth:162,angle:elevation,walk:[1326,1078,-1.48]},
  {name:'紫金港剧场',ref:'https://map.zju.edu.cn/upload/entity/thumb/74_20160923113739%28XN-DB%29.jpg',note:'弧形楼翼环抱着白色椭圆剧场',center:[1938,9,964],yaw:diagonal,span:146,depth:123,angle:elevation,walk:[1975,936,2.25]},
  {name:'咏曼阁',ref:'https://map.zju.edu.cn/upload/entity/thumb/138_20160923154205%28DN-XB%29.jpg',note:'临水报告厅的斜柱托起圆形屋面',center:[2168.4,4,1206.6],yaw:-diagonal,span:72,depth:56,angle:elevation,walk:[2200,1216,1.23]},
  {name:'启真湖两岸',ref:'https://www.zju.edu.cn/_upload/article/images/cc/5b/8692fd534c7080b191457815649f/5ef24a9d-65d7-4bd3-b3aa-e181e30c5635.jpg',note:'从东南望向西北，西教在左，东教在右',center:[2017,9,1128],yaw:diagonal,span:766,depth:525,angle:elevation,walk:[1990,1276,-Math.PI/2]}
]
export function gallery({scene,renderer,current,lights,onVisit,clear}){
  const el=s=>document.querySelector(s),panel=el('#gallery')
  const cam=new T.OrthographicCamera(-1,1,1,-1,1,3600)
  let index=-1,zoom=1,angle=0,dirty=false
  let collection
  function close(){
    document.body.classList.remove('viewing')
    panel.hidden=true;index=-1;clear()
  }
  function show(i){
    clear()
    collection=current().yq?yuquanViews:views
    index=(i+collection.length)%collection.length
    const v=collection[index]
    zoom=1;angle=v.yaw;dirty=true
    document.body.classList.add('viewing')
    panel.hidden=false
    panel.focus({preventScroll:true})
    el('#viewName').textContent=v.name
    el('#viewSource').href=v.ref
    el('#viewSource').setAttribute('aria-label','在新标签页打开'+v.name+'实景照片')
    el('#viewNumber').textContent='0'+(index+1)+' / 0'+collection.length
    el('#viewText').textContent=v.note
    el('#area').textContent=v.name
  }
  function visit(){
    const v=collection[index], [x,z,yaw]=v.walk
    close();onVisit({x,z,yaw,name:v.name})
  }
  el('#galleryOpen').onclick=()=>show(0)
  el('#galleryClose').onclick=close
  el('#galleryPrev').onclick=()=>show(index-1)
  el('#galleryNext').onclick=()=>show(index+1)
  el('#galleryVisit').onclick=visit
  window.addEventListener('resize',()=>{dirty=true})
  function render(force){
    if(!force&&!dirty)return
    const {center:[x,y,z],span,depth,angle:a}=collection[index],aspect=innerWidth/innerHeight
    const w=Math.max(span,depth*aspect)*zoom,h=w/aspect
    const scale=Math.max(80,w*.54,h/(1.85*Math.sin(a)))
    Object.assign(cam,{left:-w/2,right:w/2,top:h*.48,bottom:-h*.52})
    cam.updateProjectionMatrix()
    cam.position.set(x+Math.sin(angle)*Math.cos(a)*1800,y+Math.sin(a)*1800,z+Math.cos(angle)*Math.cos(a)*1800)
    cam.rotation.set(-a,angle,0,'YXZ')
    current().update(x,z,scale)
    lights.update(x,z,Math.max(82,w*.54,h*.52))
    renderer.render(scene,cam)
    dirty=false
  }
  return {render,get open(){return index!==-1},show,close,visit,
    next(k){show(index+k)},
    rotate(dx){angle+=dx*.006;dirty=true},
    magnify(k){zoom=T.MathUtils.clamp(zoom*k,.23,1.85);dirty=true}}
}
