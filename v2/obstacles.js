import * as T from 'three'

// 正交相机离人物的距离恒定。由屏幕纵坐标和深度还原片元的相对高度，
// 只淡出人物与镜头之间的遮挡，地砖、倒影和人物身后的楼保持不变。
export function sightline(scene){
  const focus={value:new T.Vector4()},axis={value:new T.Vector2()}
  const materials=new Set()
  scene.traverse(node=>{
    if(!node.isMesh)return
    for(const m of [node.material].flat())if(m.isMeshLambertMaterial||m.isMeshBasicMaterial)materials.add(m)
  })
  for(const m of materials){
    m.onBeforeCompile=shader=>{
      shader.uniforms.campusFocus=focus
      shader.uniforms.campusAxis=axis
      shader.fragmentShader='uniform vec4 campusFocus; uniform vec2 campusAxis;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      if(campusFocus.w>0.0){
        vec2 local=(gl_FragCoord.xy-campusFocus.xy)*campusFocus.z;
        vec2 delta=vec2(local.x,local.y-1.0);
        float radius=length(delta*vec2(.89,1.0));
        if(radius<campusFocus.w){
          float alongEye=339.0-799.0*gl_FragCoord.z;
          float forward=dot(vec2(alongEye,-local.y),campusAxis);
          float above=dot(vec2(local.y,alongEye),campusAxis);
          float coverage=1.0-smoothstep(campusFocus.w*.68,campusFocus.w,radius);
          vec2 tile=floor(gl_FragCoord.xy*.5);
          float noise=fract(52.982*fract(dot(tile,vec2(.06711,.005837))));
          if(above>.26 && forward>.68 && noise<coverage)discard;
        }
      }`)
    }
  }
  return (cam,canvas,angle)=>{
    if(!cam){focus.value.w=0;return}
    const h=cam.top-cam.bottom
    axis.value.set(Math.cos(angle),Math.sin(angle))
    focus.value.set(-cam.left*canvas.width/(cam.right-cam.left),-cam.bottom*canvas.height/h,h/canvas.height,Math.max(3.1,h*.078))
  }
}
