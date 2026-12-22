import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import WebSocket from 'ws'
import {gameServer} from './game.mjs'

let app,origin
before(async()=>{
  app=gameServer({html:Buffer.from('campus'),origin:null})
  app.server.listen(0,'127.0.0.1')
  await once(app.server,'listening')
  origin='http://127.0.0.1:'+app.server.address().port
})
after(()=>app.stop())
test('首页、带房号的入口和健康检查',async()=>{
  for(const path of ['/','/?room=123456']){
    const r=await fetch(origin+path)
    assert.equal(r.status,200)
    assert.equal(r.headers.get('content-type'),'text/html; charset=utf-8')
    assert.equal(r.headers.get('content-encoding'),'gzip')
    assert.equal(await r.text(),'campus')
  }
  assert.equal(await (await fetch(origin+'/healthz')).text(),'ok')
  assert.equal((await fetch(origin+'/server.mjs')).status,404)
})
const state={name:'小鱼1234',look:1,x:1540,y:0,z:1961,yaw:2,moving:false,sprint:false,air:false,ride:false,bus:false,emote:'',seq:0}
const address=room=>origin.replace('http:','ws:')+'/play?room='+room
const message=async s=>JSON.parse((await once(s,'message',{signal:AbortSignal.timeout(5000)}))[0].toString())
async function connect(t,room,p=state){
  const s=new WebSocket(address(room),{origin})
  t.after(()=>s.close())
  // 满房拒绝帧可能和握手响应一起到达。
  const reply=message(s)
  await once(s,'open')
  if(s.readyState===WebSocket.OPEN)s.send(JSON.stringify({type:'join',room,state:p}))
  return {s,reply:await reply}
}
test('跨域握手和无效房号在创建房间前拒绝',async()=>{
  for(const [room,from,code] of [['campus','https://example.org',403],['abc',origin,400]]){
    const s=new WebSocket(address(room),{origin:from})
    const [,res]=await once(s,'unexpected-response')
    assert.equal(res.statusCode,code)
    res.resume()
  }
})
test('公共昵称、地图坐标与短句在服务端校验',async t=>{
  for(const patch of [{name:'路人'},{x:-91},{emote:'随意文本'},{ride:'false'},{yq:'false'},
    {alias:'一二三四五六七八九'},{alias:'A\u202eB'},{alias:' '},{color:'#fff'},{color:['#110011']},{gender:'x'}]){
    const {reply}=await connect(t,'campus',{...state,...patch})
    assert.equal(reply.type,'error')
  }
})
test('公共展示名与造型能原地更新、加入时恢复并重置，旧移动包不覆盖新状态',async t=>{
  const a=await connect(t,'campus'),b=await connect(t,'campus')
  const send=patch=>a.s.send(JSON.stringify({type:'state',state:{...state,...patch}}))
  const profile={alias:'蓝莓同学',gender:'female',color:'#2266ae',x:1640,yq:true}
  const updated=message(b.s)
  send({x:1622})
  send(profile)
  assert.deepEqual(await updated,{type:'state',id:a.reply.id,state:{...state,...profile}})
  const c=await connect(t,'campus')
  assert.deepEqual(c.reply.peers.find(p=>p.id===a.reply.id).state,{...state,...profile})
  const reset=message(c.s)
  send({})
  assert.deepEqual(await reset,{type:'state',id:a.reply.id,state})
})
test('新伙伴收到最后一次状态，跨房不可见，离开后清除',async t=>{
  const a=await connect(t,'748342')
  const b=await connect(t,'748342',{...state,name:'小雨',unused:22})
  assert.deepEqual(b.reply.peers,[{id:a.reply.id,state}])
  const next=message(b.s)
  a.s.send(JSON.stringify({type:'state',state:{...state,x:1600,ride:true,yq:true,unused:1}}))
  const m=await next
  assert.equal(m.state.ride,true)
  assert.equal(m.state.yq,true)
  assert.equal(m.state.x,1600)
  assert.equal('unused' in m.state,false)
  const c=await connect(t,'748343')
  assert.deepEqual(c.reply.peers,[])
  const d=await connect(t,'748342')
  assert.equal(d.reply.peers.find(q=>q.id===a.reply.id).state.x,1600)
  const gone=message(d.s)
  a.s.close()
  assert.deepEqual(await gone,{type:'leave',id:a.reply.id})
})
test('过快更新及超长消息会被拒绝',async t=>{
  for(const raw of [true,false]){
    const {s}=await connect(t,raw?'810222':'810223')
    const next=message(s)
    if(raw)s.send('x'.repeat(2049))
    else for(let i=0;i<11;i++)s.send(JSON.stringify({type:'state',state}))
    assert.equal((await next).type,'error')
  }
})
test('十人房间满员时给出明确提示',async t=>{
  for(let i=0;i<10;i++)assert.equal((await connect(t,'122222')).reply.type,'welcome')
  const {reply}=await connect(t,'122222')
  assert.equal(reply.type,'error')
  assert.match(reply.message,/满/)
})
test('公共校园同批传递动作，远处也收到最后落点',async t=>{
  const a=await connect(t,'campus')
  const b=await connect(t,'campus',{...state,x:800})
  const next=message(b.s)
  a.s.send(JSON.stringify({type:'state',state:{...state,x:1550.125,moving:true,ride:true,emote:'出发！',seq:3}}))
  const batch=await next
  assert.equal(batch.type,'moves')
  assert.deepEqual(batch.updates,[[a.reply.id,1550.13,0,1961,2,1,9,'出发！',3]])
  const changed=message(b.s)
  a.s.send(JSON.stringify({type:'state',state:{...state,yq:true}}))
  assert.deepEqual((await changed).updates,[[a.reply.id,1540,0,1961,2,1,32,'',0]])
})
