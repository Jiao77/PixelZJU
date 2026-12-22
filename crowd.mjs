import assert from 'node:assert/strict'
import {once} from 'node:events'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {chromium} from './v2/node_modules/playwright/index.mjs'
import WebSocket from 'ws'
import {gameServer} from './game.mjs'

// 只在本机新建独立实例，避免占用线上席位。
const html=await readFile(new URL('./public/index.html',import.meta.url))
const {server,stop}=gameServer({html,origin:null})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const host='127.0.0.1:'+server.address().port
const origin='http://'+host
const clients=[],errors=[]
const total=500
async function join(i){
  const ws=new WebSocket('ws://'+host+'/play?room=campus',{origin})
  const t=2*Math.PI*i/(total-1),r=5+i%9*2
  const state={name:'小鱼'+(2000+i),x:1540.6+r*Math.sin(t),y:0,z:1961+r*Math.cos(t),
    yaw:t,look:i%8,moving:false,sprint:false,air:false,ride:false,bus:false,emote:'',seq:0}
  clients.push({ws,state})
  await once(ws,'open')
  ws.send(JSON.stringify({type:'join',room:'campus',state}))
  const [m]=await once(ws,'message')
  assert.equal(JSON.parse(m).type,'welcome')
}
async function timed(label,run){
  const start=performance.now()
  await run()
  console.log(label,Math.round(performance.now()-start),'ms')
}
let browser
try{
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.setDefaultTimeout(20000)
  // macOS 默认 TCP 连接排队长度仅为 128，分批建立连接，所有玩家一直保持在线。
  for(let i=0;i<total-101;i+=100){
    await Promise.all(Array.from({length:Math.min(100,total-101-i)},(_,j)=>join(i+j)))
  }
  await page.goto(origin)
  const count=n=>page.waitForFunction(n=>Number(document.querySelector('#teamButton').dataset.count)===n,n)
  const roster=n=>page.waitForFunction(n=>document.querySelectorAll('dialog[open] .mate').length===n,n)
  const dismiss=async()=>{
    await page.keyboard.press('Escape')
    await page.waitForSelector('#window[open]',{state:'detached'})
  }
  await count(total-100)
  await page.waitForSelector('#wait',{state:'hidden'})
  await page.keyboard.press('u')
  await roster(total-101)
  await timed('名单打开时再加入 100 人',async()=>{
    await Promise.all(Array.from({length:100},(_,i)=>join(total-101+i)))
    await count(total)
    await roster(total-1)
  })
  const names=await page.locator('.mate b').allTextContents()
  assert.deepEqual(names.sort(),clients.map(c=>c.state.name).sort())
  await timed('所有伙伴切换骑车至名单更新',async()=>{
    for(const {ws,state} of clients){
      ws.send(JSON.stringify({type:'state',state:{...state,ride:true,moving:true,x:state.x+1,seq:1}}))
    }
    await page.waitForFunction(n=>document.querySelectorAll('.mate[data-ride="true"]').length===n,total-1)
  })
  await dismiss()
  if(process.argv.includes('--shot'))await page.screenshot({path:fileURLToPath(new URL('./five-hundred.png',import.meta.url))})
  await timed('按 M 至地图出现伙伴图钉',async()=>{
    await page.keyboard.press('m')
    await page.waitForSelector('#mapbox .matePin:visible')
  })
  await timed('从 499 位同校区玩家中定位指定昵称',async()=>{
    await page.locator('.atlas-players').click()
    assert.equal(await page.locator('.playerRow').count(),total-1)
    const name=clients.at(-1).state.name
    await page.locator('.atlas-search input').fill(name)
    await page.locator('.playerRow .atlas-find').click()
    await page.locator('.matePin.tracked').waitFor()
    assert.equal(await page.locator('.matePin.tracked').textContent(),name)
    await page.locator('.atlas-players').click()
  })
  await timed('点选伙伴并展开导航',async()=>{
    await page.locator('#mapbox .matePin:visible').first().click()
    await page.waitForSelector('.atlas-nav .nav-title strong')
    assert.match(await page.locator('.atlas-nav .nav-title strong').textContent(),/小鱼\d{4}/)
  })
  await dismiss()
  await timed('按 U 至完整名单出现',async()=>{
    await page.keyboard.press('u')
    await roster(total-1)
  })
  await page.locator('.mate').last().scrollIntoViewIfNeeded()
  await timed('全部伙伴退出至名单清空',async()=>{
    for(const {ws} of clients)ws.close()
    await count(1)
    await roster(0)
  })
  await dismiss()
  assert.deepEqual(errors,[])
  console.log('本机 Chrome 加入 500 人校园，499 位伙伴名单、骑行、地图导航及离开正常，无页面错误')
}finally{
  for(const {ws} of clients)ws.terminate()
  await browser?.close()
  stop()
}
