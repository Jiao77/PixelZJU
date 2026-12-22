import * as T from 'three'
import {canvas,texture} from './world.js'

// 将同一栋楼的墙和屋面合为一份顶点缓冲，窗框及其他重复构件分为普通和发光两批。
export function masonry(){
  const cube=new T.BoxGeometry(),solid=new T.MeshLambertMaterial()
  const glass=new T.MeshLambertMaterial({emissive:0xffbe75,emissiveIntensity:0})
  const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const temp=new T.Object3D(),tone=new T.Color()
  function make(b,builder){
    const group=new T.Group(),batches=[[],[]],coords=[],rgb=[]
    const box=(...args)=>batches[0].push(args)
    const glow=(...args)=>batches[1].push(args)
    function sign(text,x,y,z,w,h,angle=0,fg='#fff4cc',bg=null){
      const width=Math.min(2048,Math.max(80,Math.round(108*w/h)))
      const ctx=canvas(width,108)
      if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,width,108)}
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg
      ctx.font='bold 84px "PingFang SC","Microsoft Yahei",sans-serif'
      ctx.fillText(text,width/2,58,width*.952)
      const mat=new T.MeshLambertMaterial({map:texture(ctx),alphaTest:.42,emissive:0x201c14})
      const plaque=new T.Mesh(new T.PlaneGeometry(w,h),mat)
      plaque.rotation.y=angle;plaque.position.set(x,y,z);group.add(plaque)
    }
    function slab(p,y0,y1,sideColor,roofColor=sideColor){
      const rings=p.map(r=>{
        const pts=[]
        for(let j=0;j<r.length;j+=2)pts.push(new T.Vector2(r[j],r[j+1]))
        return pts
      })
      for(const [i,ring] of rings.entries())if(T.ShapeUtils.isClockWise(ring)!==(i===0))ring.reverse()
      const faces=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)),flat=rings.flat()
      function vertex(p,y){coords.push(p.x,y,p.y);rgb.push(tone.r,tone.g,tone.b)}
      tone.set(sideColor)
      for(const ring of rings)for(const [i,a] of ring.entries()){
        const c=ring[(i+1)%ring.length]
        vertex(a,y0);vertex(c,y0);vertex(c,y1)
        vertex(a,y0);vertex(c,y1);vertex(a,y1)
      }
      if(y0>.15)for(const [i,j,k] of faces){vertex(flat[i],y0);vertex(flat[j],y0);vertex(flat[k],y0)}
      tone.set(roofColor)
      for(const [i,j,k] of faces){vertex(flat[i],y1);vertex(flat[k],y1);vertex(flat[j],y1)}
    }
    builder(b,{box,glow,sign,slab})
    if(coords.length){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      g.computeVertexNormals()
      const skin=new T.Mesh(g,stone);skin.castShadow=skin.receiveShadow=true
      group.add(skin)
    }
    for(const [i,list] of batches.entries()){
      if(!list.length)continue
      const obj=new T.InstancedMesh(cube,i?glass:solid,list.length)
      list.forEach(([x,y,z,w,h,d,c,a=0],j)=>{
        temp.position.set(x,y,z);temp.rotation.y=a;temp.scale.set(w,h,d);temp.updateMatrix()
        obj.setMatrixAt(j,temp.matrix);obj.setColorAt(j,tone.set(c))
      })
      obj.castShadow=!i;obj.receiveShadow=true;obj.computeBoundingSphere()
      group.add(obj)
    }
    group.name=b.n||b.id
    return group
  }
  return {make,hour(i){glass.emissiveIntensity=[0,.25,.86][i]}}
}
