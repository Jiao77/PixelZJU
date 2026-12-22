import * as T from 'three'
import {lighting} from './sky.js'
import {play} from './play.js'

const el=document.querySelector('#game')
async function start(){
  document.body.classList.toggle('hosted',!!window.claude)
  await Promise.all([document.fonts.load('42px Scroll'),document.fonts.load('24px Pixel')])
  const renderer=new T.WebGLRenderer({canvas:el,antialias:true,alpha:false,powerPreference:'high-performance'})
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,800)
  function resize(){
    cam.aspect=innerWidth/innerHeight
    cam.updateProjectionMatrix()
    // 高分屏按像素密度取样，超宽屏同时限制总像素和长边，避免多重采样挤占显存。
    const factor=Math.min(Math.max(1.5,devicePixelRatio),2,Math.sqrt(3840000/(innerWidth*innerHeight)),4096/Math.max(innerWidth,innerHeight))
    renderer.setSize(Math.round(innerWidth*factor), Math.round(innerHeight*factor),false)
  }
  resize()
  window.addEventListener('resize',resize)
  const lights=lighting(scene,renderer)
  play({scene,cam,renderer,lights,el})
}
start().catch(error=>{
  document.querySelector('#wait').textContent='校园加载失败，请在支持 WebGL 2 的浏览器中打开。'
  throw error
})
