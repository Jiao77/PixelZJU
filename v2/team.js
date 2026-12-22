import {Sprites} from './sprites.js'
import {classmates,colors,coat} from './peers.js'
import {openRoom} from './link.js'

const outfits=[0,1,6,3,7,2,4,5]
const names=['海蓝','珊瑚红','青绿','橘黄','紫藤','湖蓝','樱粉','草绿']
const words=['我在这里！','等我一下','一起看猫','去大食堂吧','来张合影！','出发！']
const nickname=s=>typeof s==='string'?Array.from(s.replace(/[\p{Cc}\p{Cf}]/gu,'').trim()).slice(0,8).join(''):''
const jacket=s=>typeof s==='string'&&/^#[\da-f]{6}$/i.test(s)?s:''
const style=s=>s==='male'||s==='female'?s:''
const storage='pixelzju.profile.v1'
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function readPeer({id,state:p},publicRoom){
  if(!p||!nickname(p.name)||![p.x,p.y,p.z,p.yaw].every(Number.isFinite)||
    publicRoom&&!/^小鱼\d{4}$/.test(p.name)||
    p.x<0||p.x>2700||p.z<0||p.z>2220||p.y< -2||p.y>65||
    !Number.isInteger(p.look)||!colors[p.look]||!Number.isSafeInteger(p.seq))return null
  const {x,y,z,yaw,look,seq}=p
  return {id,name:(publicRoom&&nickname(p.alias))||nickname(p.name),gender:style(p.gender),color:jacket(p.color),
    x,y,z,yaw,look,seq,yq:p.yq===true,emote:words.includes(p.emote)?p.emote:'',
    ride:p.ride===true,moving:p.moving===true,sprint:p.sprint===true,bus:p.bus===true,air:p.air===true}
}

function portrait(look){
  const face=document.createElement('canvas')
  face.width=32;face.height=36
  Sprites.person(face.getContext('2d'),16,33,'down',-1,outfits[look],false,colors[look])
  face.setAttribute('aria-hidden','true')
  return face
}

export function teamRoom({win,content,control,modal,notify,player,start,meet}){
  const models=classmates(control.scene)
  const button=document.querySelector('#teamButton')
  const $=q=>content.querySelector(q)
  const visible=()=>win.open&&win.dataset.type==='team'
  const invite=new URLSearchParams(location.search).get('room')
  const campus='campus',valid=code=>/^\d{6}$/.test(code)
  const random=(min,n)=>min+crypto.getRandomValues(new Uint32Array(1))[0]%n
  const publicName='小鱼'+random(1000,9000)
  const footprints=new Set(),rows=new Map()
  const delays=[1500,5000,12000]
  let saved=null
  if(!window.claude)try{saved=JSON.parse(localStorage.getItem(storage))}
  catch(e){if(e.name!=='SecurityError'&&e.name!=='SyntaxError')throw e}
  let alias=nickname(saved?.alias),privateName=nickname(saved?.privateName)
  let name=alias||publicName,look=Number.isInteger(saved?.look)&&colors[saved.look]?saved.look:random(0,8)
  let gender=style(saved?.gender),color=jacket(saved?.color)
  let room='',target='',peers=[],link=null,clock,retryTimer,retries=0,since=0
  let seq=0,emote='',until=0,last='',offline=''
  let local=[]
  function save(){
    if(window.claude)return
    try{localStorage.setItem(storage,JSON.stringify({alias,privateName,look,gender,color}))}
    catch(e){
      if(!['QuotaExceededError','SecurityError'].includes(e.name))throw e
      status('浏览器无法保存，角色设置仅在本次游玩中保留。')
    }
  }
  function syncCampus(){
    local=peers.filter(p=>p.yq===control.world.yq)
    models.sync(local)
  }

  function status(message){
    if(visible())$('#roomStatus').textContent=message
    else notify(message)
  }
  function count(){
    const n=room?peers.length+1:0
    button.dataset.count=n
    button.dataset.room=room
    button.dataset.name=name
    const label=room===campus?'公共校园':room
    button.querySelector('span').textContent=n?label+' · '+n+' 人':!target?'单人漫游':offline?'离线 · 重连':retries?'正在重连…':'连接校园…'
  }
  function roster(){
    if(!visible()||!$('#mates'))return
    const list=$('#mates')
    $('#waiting').hidden=!!peers.length
    const ids=new Set(peers.map(p=>p.id))
    for(const [id,row] of rows)if(!ids.has(id)){
      row.remove();rows.delete(id)
    }
    const pending=document.createDocumentFragment()
    for(const p of peers){
      let row=rows.get(p.id)
      if(!row){
        row=document.createElement('div')
        row.className='mate'
        row.innerHTML='<i></i><div><b></b><small></small></div><button class="toward">骑过去</button><button class="meet">会合</button>'
        row.querySelector('.meet').onclick=()=>{
          const error=meet(row.peer)
          if(error)status(error)
        }
        row.querySelector('.toward').onclick=()=>{
          const {x,z,name}=row.peer
          const plan=control.plan({x,z,name})
          if(plan.error)status(plan.error)
          else start(plan,true)
        }
        pending.append(row);rows.set(p.id,row)
      }
      const prev=row.peer
      row.peer=p
      // 名单打开时游戏暂停。只改变化的字段，保留滚动位置和正在点击的按钮。
      if(prev?.x!==p.x)row.dataset.x=p.x
      if(prev?.z!==p.z)row.dataset.z=p.z
      if(prev?.ride!==p.ride)row.dataset.ride=p.ride
      if(prev?.emote!==p.emote)row.dataset.emote=p.emote
      if(!prev||coat(prev)!==coat(p))row.querySelector('i').style.background=coat(p)
      if(prev?.name!==p.name)row.querySelector('b').textContent=p.name
      const action=p.bus?'乘车':p.air?'跳跃':p.ride?'骑车':p.moving?p.sprint?'奔跑':'步行':'停留'
      const away=p.yq!==control.world.yq
      const summary=(p.yq?'玉泉':'紫金港')+' · '+(p.emote||action)+(away?'':' · '+Math.round(distance(p,player))+' m')
      if(row.summary!==summary){
        row.querySelector('.toward').hidden=away
        row.querySelector('.meet').textContent=away?'跨校会合':'会合'
        row.querySelector('small').textContent=summary
        row.summary=summary
      }
    }
    if(pending.childElementCount)list.append(pending)
  }
  function receive(raw){
    const next=raw.map(p=>readPeer(p,room===campus)).filter(Boolean)
    if(room!==campus&&!win.open){
      const arrived=next.find(a=>!peers.some(b=>a.id===b.id))
      const left=peers.find(a=>!next.some(b=>a.id===b.id))
      const calling=next.find(a=>a.emote&&distance(a,player)>20&&peers.some(b=>a.id===b.id&&a.seq!==b.seq))
      if(arrived)notify(arrived.name+' 来啦！按 U 查看伙伴')
      else if(left)notify(left.name+' 离开了房间')
      else if(calling)notify(calling.name+' 说 · '+calling.emote)
    }
    const changed=next.length!==peers.length
    peers=next
    syncCampus()
    if(win.open&&win.dataset.type==='map')content.dispatchEvent(new Event('mates'))
    if(changed)count()
    roster()
  }
  function showFootprints(){
    if(!visible()||!$('#steps'))return
    const {places}=control.world
    $('#totalSteps').textContent=places.filter(p=>footprints.has(p.id)).length+' / '+places.length
    $('#steps').replaceChildren(...places.map(p=>{
      const tag=document.createElement('span')
      if(footprints.has(p.id))tag.className='lit'
      tag.textContent=(tag.className?'★ ':'☆ ')+p.name
      return tag
    }))
  }
  function state(){
    // 公共校园的随机编号保持不变，房间内的名字不带回公共校园。
    return {...control.pose(),name:target===campus?publicName:name,look,emote,seq,
      ...(target===campus&&alias&&{alias}),...(gender&&{gender}),...(color&&{color})}
  }
  function tick(){
    if(emote&&performance.now()>until)emote=''
    for(const site of control.world.places){
      if(footprints.has(site.id)||distance(site,player)>26)continue
      const friend=local.find(p=>distance(site,p)<=26)
      if(!friend)continue
      footprints.add(site.id);showFootprints()
      status('和 '+friend.name+' 点亮了 '+site.name+' 的双人足迹！')
    }
    const current=state(),key=JSON.stringify(current)
    if(last!==key&&link.send(current))last=key
  }
  function stop(){
    clearTimeout(retryTimer)
    clearInterval(clock)
    link?.close();link=null;room='';peers=[];emote=''
    models.clear();rows.clear();local=[]
    if(win.open&&win.dataset.type==='map')content.dispatchEvent(new Event('mates'))
  }
  function disconnected(reason,retry){
    if(room&&performance.now()-since>30000)retries=0
    stop()
    if(retry&&retries<delays.length){
      retryTimer=setTimeout(connect,delays[retries++])
    }else{
      offline=reason+'，可继续单人漫游。'
      if(!win.open)notify(offline+' 按 U 重新连接。',3400)
    }
    count()
    if(visible())show()
  }
  function connect(){
    const self=state()
    last=JSON.stringify(self)
    link=openRoom(target,self,initial=>{
      room=target;since=performance.now()
      peers=initial.map(p=>readPeer(p,room===campus)).filter(Boolean)
      syncCampus();count()
      if(win.open&&win.dataset.type==='map')content.dispatchEvent(new Event('mates'))
      if(visible())show()
      else if(!win.open){
        if(retries)notify('已重新连接')
        else if(room!==campus)notify('房间 '+room+(window.claude?' · 按 U 查看房号':' · 按 U 复制邀请链接'),3000)
      }
      clock=setInterval(tick,250)
    },receive,disconnected)
  }
  function enter(code){
    stop()
    if(target!==code)footprints.clear()
    target=code;offline='';retries=0
    name=(valid(code)?privateName:alias)||publicName
    if(visible())win.close()
    if(!window.claude){
      const url=new URL(location.href)
      if(valid(code))url.searchParams.set('room',code)
      else url.searchParams.delete('room')
      if(url.href!==location.href)history.replaceState(null,'',url)
    }
    count()
    if(target)connect()
    else notify('已切换至单人漫游，按 U 可重新联机')
  }
  function begin(){
    control.dress(look,gender,color)
    if(document.body.hasAttribute('data-offline'))count()
    else enter(valid(invite)?invite:campus)
  }
  function say(i){
    if(!room){notify('按 U 加入房间后就能打招呼');return}
    emote=words[i];seq++;until=performance.now()+3800
    if(visible())win.close()
    notify('你说 · '+emote,1600)
  }
  function wardrobe(){
    const picker=$('#coatColor'),buttons=[...$('#gender').children]
    function display(){
      picker.value=color||colors[look]
      for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.gender===gender)
      for(const b of $('#roles').children)b.setAttribute('aria-pressed',+b.dataset.look===look)
      control.portrait($('#portrait'),look,gender,color)
    }
    function change(){
      control.dress(look,gender,color)
      display()
      save()
    }
    for(const b of buttons)b.onclick=()=>{gender=b.dataset.gender;change()}
    picker.onchange=()=>{color=picker.value;change()}
    $('#resetCoat').onclick=()=>{color='';change()}
    for(let i=0;i<outfits.length;i++){
      const b=document.createElement('button')
      b.className='outfit';b.dataset.look=i;b.setAttribute('aria-label',names[i]+'外套')
      b.style.setProperty('--accent',colors[i])
      b.append(portrait(i))
      b.onclick=()=>{look=i;color='';change()}
      $('#roles').append(b)
    }
    display()
  }
  async function copy(){
    const box=$('#inviteText')
    if(window.claude){
      box.hidden=false;box.value=room;box.select()
      status('在本机另一个窗口打开此页，输入相同房号。')
      return
    }
    const url=new URL('/',location.origin)
    if(room!==campus)url.searchParams.set('room',room)
    if(control.world.yq)url.searchParams.set('campus','yuquan')
    const text=url.href
    if(navigator.clipboard){
      try{
        await navigator.clipboard.writeText(text)
        if(box.isConnected)status('邀请链接已复制')
        return
      }catch(error){if(error.name!=='NotAllowedError')throw error}
    }
    if(!box.isConnected)return
    box.hidden=false;box.value=text;box.select()
    status('已选中，长按或使用快捷键复制')
  }
  function rename(){
    const raw=$('#roomName').value.trim(),value=nickname(raw)
    if(raw!==value)return status('昵称限 8 个字，请勿使用控制字符。')
    const custom=value===publicName?'':value
    if(valid(target))privateName=custom
    else alias=custom
    name=value||publicName
    $('#roomName').value=name
    count()
    status(value?'昵称已更新':'已恢复随机昵称')
    save()
  }
  function enterGroup(code){
    if(!valid(code))return status('请输入六位数字房号。')
    const raw=$('#roomName').value.trim()
    if(raw!==nickname(raw))return status('昵称限 8 个字，请勿使用控制字符。')
    if(code===room)return rename()
    if(raw!==name||!privateName){privateName=raw===publicName?'':raw;save()}
    enter(code)
  }
  function show(){
    modal('team','我的角色与同行伙伴')
    const group=valid(room)
    content.innerHTML='<div class="roomHead"><strong id="roomCode"></strong><button id="copyCode">复制邀请</button><button id="leaveRoom">单人漫游</button></div>'+
      '<input hidden readonly id="inviteText" aria-label="邀请信息"><div id="roomStatus" role="status"></div>'+
      '<div class="closet"><canvas id="portrait" width="208" height="260" aria-label="角色预览"></canvas><div>'+
      '<div class="nickname"><label for="roomName">昵称</label><input id="roomName" maxlength="16" autocomplete="off" placeholder="最多 8 个字"><button id="renameRoom">改名</button></div>'+
      '<div class="fitLine">性别<div id="gender" role="group" aria-label="角色性别"><button data-gender="">默认</button><button data-gender="male">男</button><button data-gender="female">女</button></div></div>'+
      '<div class="fitLine"><label for="coatColor">外套颜色</label><input id="coatColor" type="color"><button id="resetCoat">原色</button></div></div></div>'+
      '<div id="roles" aria-label="八种预设造型"></div><div class="profileTip"></div>'+
      '<div class="joinLine"><button id="createRoom">创建房间</button><input inputmode="numeric" maxlength="6" id="joinCode" placeholder="六位房号" autocomplete="off" aria-label="六位房号"><button id="joinRoom">加入房间</button></div>'+
      '<div class="campusActions"><button id="retryRoom">重新连接</button><button id="returnCampus">回公共校园</button></div>'
    $('#roomCode').textContent=room===campus?'公共校园':group?room:!target?'单人漫游':offline?'当前离线':'正在连接…'
    $('#copyCode').hidden=!room||window.claude&&!group
    if(window.claude)$('#copyCode').textContent='查看房号'
    $('#copyCode').onclick=copy
    $('#leaveRoom').hidden=!target
    $('#leaveRoom').onclick=()=>enter('')
    $('#roomName').value=name
    $('#roomName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)rename()}
    $('#renameRoom').onclick=rename
    $('.profileTip').textContent=valid(target)?'房间昵称仅在小房间展示。':target?'公共昵称对全校玩家可见，留空改名可恢复随机昵称。':'选择造型后可单独调整外套颜色。'
    wardrobe()
    if(document.body.hasAttribute('data-offline')){
      for(const row of content.querySelectorAll('.joinLine,.campusActions'))row.remove()
      return
    }
    if(valid(target))$('#joinCode').value=target
    $('#createRoom').onclick=()=>enterGroup(String(random(100000,900000)))
    $('#joinRoom').onclick=()=>enterGroup($('#joinCode').value.trim())
    $('#joinCode').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#joinRoom').click()}
    $('#retryRoom').hidden=!offline
    $('#retryRoom').onclick=()=>enter(target)
    $('#returnCampus').hidden=target===campus
    $('#returnCampus').onclick=()=>enter(campus)
    if(offline)status(offline)
    if(!room)return
    const section=document.createElement('section')
    section.innerHTML='<div id="mates"></div><div id="waiting" class="roomTip"></div>'+
      '<h3>打个招呼</h3><div id="phrases"></div><h3>双人足迹 <span id="totalSteps"></span></h3>'+
      '<div id="steps"></div><div class="roomTip">和伙伴一起到达地标，点亮星星。靠近后按 P 合影。</div>'
    content.append(section)
    $('#waiting').textContent=window.claude?'在本机另一个窗口打开同一试玩页，即可进入公共校园或凭房号加入。':group?'把邀请链接发给朋友，对方点开就能加入。':'有其他玩家加入后，按 M 打开地图看位置。'
    words.forEach((text,i)=>{
      const btn=document.createElement('button')
      btn.innerHTML='<kbd>'+(i+1)+'</kbd>'
      btn.append(text);btn.onclick=()=>say(i)
      $('#phrases').append(btn)
    })
    rows.clear();roster();showFootprints()
  }
  window.addEventListener('pagehide',stop)
  window.addEventListener('pageshow',event=>{
    if(event.persisted&&target)enter(target)
  })
  return {begin,show,say,syncCampus,meet,update:models.update,mini:models.mini,get peers(){return local},get all(){return peers},get name(){return name}}
}
