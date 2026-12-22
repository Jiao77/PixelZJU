import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {chromium} from './v2/node_modules/playwright/index.mjs'

const site=new URL(process.argv[2])
assert(site.origin==='https://zju.jiao77.com'||['localhost','127.0.0.1','[::1]'].includes(site.hostname),'仅限本项目域名或本机服务')
const home=new URL('/',site)
const errors=[]
const browser=await chromium.launch({channel:'chrome',headless:true,args:[
  '--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding'
]})

async function client(label,mobile=false){
  const page=await browser.newPage({
    viewport:mobile?{width:390,height:844}:{width:1180,height:760},
    deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile
  })
  page.setDefaultTimeout(20000)
  page.on('pageerror',err=>errors.push(label+' '+err.name))
  page.on('crash',()=>errors.push(label+' 页面崩溃'))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(label+' 控制台错误 '+msg.location().lineNumber)})
  const connections=[]
  page.on('websocket',ws=>{
    const u=new URL(ws.url())
    if(u.pathname==='/play')connections.push(u.searchParams.get('room'))
  })
  return {page,connections,team:page.locator('#teamButton')}
}

async function enter({page,connections,team},room='campus'){
  const url=new URL(home)
  if(room!=='campus')url.searchParams.set('room',room)
  connections.length=0
  const response=await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000})
  assert.equal(response.status(),200)
  await page.locator('#wait').waitFor({state:'hidden'})
  await team.waitFor()
  await page.waitForFunction(code=>{
    const {room,count}=document.querySelector('#teamButton').dataset
    return room===code&&Number(count)>0
  },room)
  assert.equal(await page.locator('dialog[open]').count(),0,'进校不应弹出房间面板')
  assert.deepEqual(connections,[room],'直接进入目标房间，不应经过其他房间')
}
async function count({page},n,minimum=false){
  await page.waitForFunction(({n,minimum})=>{
    const players=Number(document.getElementById('teamButton').dataset.count)
    return minimum?players>=n:players===n
  },{n,minimum})
}

// 仅在这次创建的两人房间检查移动。公共校园只读取人数，不读取或截图其他用户资料。
async function position({page},{from,ride}){
  const handle=await page.waitForFunction(({from,ride})=>{
    if(document.getElementById('teamButton').dataset.count!=='2')return false
    const rows=document.querySelectorAll('.mate')
    if(rows.length!==1||!rows[0].getClientRects().length)return false
    const d=rows[0].dataset,x=Number(d.x),z=Number(d.z)
    if(!Number.isFinite(x)||!Number.isFinite(z)||d.ride!==String(ride))return false
    if(from&&Math.hypot(x-from.x,z-from.z)<5)return false
    return {x,z}
  },{from,ride},{polling:100})
  return handle.jsonValue()
}
async function move(actor,observer,from,ride){
  const keyboard=actor.page.keyboard
  await keyboard.down('w')
  await keyboard.down('d')
  try{return await position(observer,{from,ride})}
  finally{await keyboard.up('d');await keyboard.up('w')}
}

let stage='直达公共校园'
try{
  const [a,b]=await Promise.all([client('桌面'),client('移动',true)])
  await enter(a)
  const alone=await a.team.getAttribute('data-count')==='1'
  await enter(b)
  await Promise.all([count(a,2,true),count(b,2,true)])
  const isolated=alone&&await b.team.getAttribute('data-count')==='2'
  console.log('桌面和手机模拟均直达公共校园，在线人数至少两人')

  stage='创建小房间并隔离公共校园'
  await a.team.click()
  await a.page.click('#createRoom')
  await a.page.waitForFunction(()=>!document.querySelector('dialog[open]')&&/^\d{6}$/.test(document.querySelector('#teamButton').dataset.room))
  const code=await a.team.getAttribute('data-room')
  assert.equal(await a.team.getAttribute('data-count'),'1','新房间应只有自己')
  assert.equal(await b.team.getAttribute('data-room'),'campus')
  if(isolated)await count(b,1)
  stage='通过邀请链接直达小房间'
  await enter(b,code)
  await Promise.all([count(a,2),count(b,2)])
  console.log('公共校园与新房间分离，手机模拟直达邀请房间，无过渡弹窗')

  stage='步行和骑行状态'
  await b.team.click()
  const initial=await position(b,{ride:false})
  const walk=await move(a,b,initial,false)
  await a.page.keyboard.press('b')
  const bike=await position(b,{ride:true})
  await move(a,b,bike,true)
  console.log('对端看到步行、上车和骑行位移，步行已移动',Math.round(Math.hypot(walk.x-initial.x,walk.z-initial.z)),'米')
  if(process.argv.includes('--shot')){
    await b.page.click('.mate .meet')
    await b.page.waitForSelector('dialog[open]',{state:'detached'})
    await a.page.waitForFunction(()=>document.getElementById('notice').hidden)
    assert.equal(await a.team.getAttribute('data-count'),'2')
    await a.page.screenshot({path:fileURLToPath(new URL('./smoke.png',import.meta.url))})
  }
  stage='断线移除'
  await b.page.close()
  await count(a,1)
  await a.team.click()
  await a.page.locator('#mates').waitFor({state:'attached'})
  assert.equal(await a.page.locator('.mate').count(),0)
  assert.deepEqual(errors,[])
  console.log('离开后人数恢复为一，队友列表为空，未捕获页面或控制台错误')
}catch(error){
  console.error('联机检查失败',stage,errors)
  throw error
}finally{
  await browser.close()
}
