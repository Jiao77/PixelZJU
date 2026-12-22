import * as T from 'three'
// 三种时段共用正交投影，随观察范围调整阴影覆盖。
export function lighting(scene,renderer){
  const hemi=new T.HemisphereLight(0xfffaff,0xefe1f6,1.75)
  const sun=new T.DirectionalLight(0xfff4de,2.18)
  sun.castShadow=true; sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{near:.5,far:215,left:-47,right:47,bottom:-47,top:47})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00025;sun.shadow.normalBias=.042;sun.shadow.radius=1.35
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  scene.add(hemi,sun,sun.target)
  let hour=0
  function setHour(i){
    hour=i
    const [top,bottom,ambient,key,power]=[
      [0xd4eeff,0xffefea,2.04,0xfff4e2,2.42],
      [0xf5c0d1,0xf0a1b4,1.64,0xffbc77,2.92],
      [0x7997e4,0x8d78ae,1.22,0xadceff,.76]
    ][i]
    hemi.color.set(top);hemi.groundColor.set(bottom);hemi.intensity=ambient
    sun.color.set(key);sun.intensity=power
    scene.background=new T.Color([0x378adf,0x5e4ba0,0x131632][i])
  }
  setHour(0)
  let extent=47
  function update(x,z,d){
    const span=d<39?47:d<66?80:d<108?134:d<176?218:d<320?410:d<630?780:1540
    if(span!==extent){
      extent=span
      Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,far:4.7*span})
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.normalBias=.042*span/47
    }
    const sx=Math.round(x/4)*4,sz=Math.round(z/4)*4
    sun.target.position.set(sx,0,sz)
    sun.position.set(sx-48*span/47,(hour===1?29:73)*span/47,sz+36*span/47)
  }
  return {setHour,update}
}
