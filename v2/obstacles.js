import * as T from 'three'

// 正交相机离人物的距离恒定。由屏幕纵坐标和深度还原片元的相对高度，
// 只淡出人物与镜头之间的遮挡，地砖、倒影和人物身后的楼保持不变。
export function sightline(scene,msaa){
  const focus={value:new T.Vector4()},axis={value:new T.Vector3()}
  const materials=new Set()
  scene.traverse(node=>{
    if(!node.isMesh)return
    for(const m of [node.material].flat())if(m.isMeshLambertMaterial||m.isMeshBasicMaterial)materials.add(m)
  })
  for(const m of materials){
    const prepare=m.onBeforeCompile
    m.alphaToCoverage=msaa&&!m.transparent
    m.onBeforeCompile=(shader,renderer)=>{
      prepare.call(m,shader,renderer)
      shader.uniforms.campusFocus=focus
      shader.uniforms.campusAxis=axis
      shader.fragmentShader='uniform vec4 campusFocus; uniform vec3 campusAxis;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      float visibility=1.0;
      if(campusFocus.w>0.0){
        vec2 local=(gl_FragCoord.xy-campusFocus.xy)*campusFocus.z;
        float y=local.y-campusAxis.z;
        float radius=length(vec2(local.x,y-clamp(y,.36,2.25*campusAxis.x)));
        if(radius<campusFocus.w){
          float alongEye=339.0-799.0*gl_FragCoord.z;
          float forward=dot(vec2(alongEye,-local.y),campusAxis.xy);
          float above=dot(vec2(local.y,alongEye),campusAxis.xy);
          if(above>.26 && forward>.68){
            visibility=smoothstep(.62,1.0,radius/campusFocus.w);
            if(visibility<${msaa?'.001':'.50'})discard;
          }
        }
      }`).replace('#include <opaque_fragment>',`#include <opaque_fragment>
      gl_FragColor.a*=visibility;`)
    }
  }
  return (cam,canvas,angle,alt,riding)=>{
    if(!cam){focus.value.w=0;return}
    const h=cam.top-cam.bottom
    axis.value.set(Math.cos(angle),Math.sin(angle),alt*Math.cos(angle))
    const radius=T.MathUtils.clamp(h*.032,1.18,3)+(riding?.4:0)
    focus.value.set(-cam.left*canvas.width/(cam.right-cam.left),-cam.bottom*canvas.height/h,h/canvas.height,radius)
  }
}
