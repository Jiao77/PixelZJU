import * as T from 'three'
import {build} from './world.js'
import {lighting} from './sky.js'
import {play} from './play.js'

const el=document.querySelector('#game')
async function start(){
  await Promise.all([document.fonts.load('42px Scroll'),document.fonts.load('24px Pixel')])
  const renderer=new T.WebGLRenderer({canvas:el,antialias:false,alpha:false,powerPreference:'high-performance'})
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,800)
  function resize(){
    cam.aspect=innerWidth/innerHeight
    cam.updateProjectionMatrix()
    const factor=Math.min(1.5,2048/Math.max(innerWidth,innerHeight))
    renderer.setSize(Math.round(innerWidth*factor), Math.round(innerHeight*factor),false)
  }
  resize()
  window.addEventListener('resize',resize)
  const lights=lighting(scene,renderer)
  const world=build(scene)
  play({scene,cam,renderer,world,lights,el})
}
start().catch(error=>{
  document.querySelector('#wait').textContent='校园加载失败，请在支持 WebGL 2 的浏览器中打开。'
  throw error
})
