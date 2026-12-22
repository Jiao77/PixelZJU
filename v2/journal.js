import {lines} from './transit.js'
import {sticker} from './keepsakes.js'
import {music} from './audio.js'
import {vendors} from './stalls.js'

function item(parent,tag,cls,words){
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(words)el.textContent=words
  parent.append(el)
  return el
}
function button(parent,cls,words,click){
  const b=item(parent,'button',cls,words)
  b.onclick=click
  return b
}
export function journal({win,content,modal,line,control,record,notify,setHour,clearTrip,run,atlas}){
  const {stroll,buses,world}=control,{found}=stroll
  const {cats,blooms,dates,sites}=stroll.album
  const tabs=[['校猫',cats],['花笺',blooms],['夜游',dates],[world.yq?'校车':'巴士',lines]]
  if(!world.yq)tabs.push(['小摊',vendors])
  const count=arr=>arr.filter(p=>found.has(p.id)).length
  const buddy=document.querySelector('#friend')
  document.querySelector('#journal i').replaceChildren(sticker(cats[world.yq?0:6]))
  buddy.hidden=!stroll.companion
  if(stroll.companion)buddy.replaceChildren(sticker(stroll.companion),stroll.companion.name+' · 同行中')
  buddy.onclick=()=>meet(stroll.companion)
  let page=0,service=0
  function task(){
    return stroll.ready?'星光已解锁 · 去夜游地点按 F 点亮星空':'点亮星空　认识猫咪 '+Math.min(1,count(cats))+'/1　收集花笺 '+Math.min(3,count(blooms))+'/3'
  }
  function invite(p){
    stroll.follow(p)
    buddy.hidden=!p
    buddy.replaceChildren()
    if(p)buddy.append(sticker(p),p.name+' · 同行中')
    win.close();music.fx('cat')
    notify(p?'和'+p.name+'一起出发！':'小猫回去打盹了')
  }
  function go(p){
    win.close();clearTrip()
    if(stroll.companion===p){stroll.follow(null);buddy.hidden=true}
    const cat=p.kind==='cat'
    const dest=cat?{x:p.x+.5,z:p.z+3.65,yaw:.56,zoom:.42}:{...p,zoom:p.kind==='night'?.6:.54}
    if(!control.to(dest)){notify('这里暂时无法落脚');return}
    notify(p.place+' · '+p.name,1450)
  }
  function show(i=page){
    if(i===3&&world.yq){run('transfer');return}
    page=i
    modal('journal','校园奇遇　'+count(sites)+' / '+sites.length)
    const row=item(content,'div','j-tabs')
    row.style.gridTemplateColumns='repeat('+tabs.length+',1fr)'
    tabs.forEach(([name,arr],k)=>{
      const b=button(row,k===i?'current':'',name,()=>show(k))
      b.dataset.tab=k;b.setAttribute('aria-pressed',k===i)
      if(k!==3)item(b,'small','',count(arr)+'/'+arr.length)
    })
    if(i===3){boardMenu();return}
    const intro=item(content,'div','j-goal')
    intro.append(sticker(dates[0]))
    item(intro,'span','',i===4?marketTask():task())
    const grid=item(content,'div','j-grid')
    for(const p of tabs[i][1]){
      const met=found.has(p.id),b=button(grid,'j-card'+(met?' met':''),'',()=>met?meet(p):go(p))
      b.dataset.spot=p.id;b.title=p.hint||p.place
      const icon=item(b,'div','j-sticker');icon.append(sticker(p))
      item(b,'span','',p.name);item(b,'small','',p.product||p.place)
      if(met)item(b,'span','j-check',p===stroll.companion?'♥':'✓')
    }
    if(world.yq)line(['三只原创小猫住在玉泉。认识一只后，就能邀请它在这里散步。','玉泉的花在游戏里同时盛开，收集三张花笺就能和猫一起去看星星。','在竺可桢像旁按 F，让星光照亮林荫大道。'][i],'note')
    else if(i===4)grid.classList.add('market')
    else line(['前六只取材自浙大动保协会 2014 年的档案，后三只是原创伙伴。相遇点为游戏设定。','花期参考紫金港赏花资料。这里的花会一起盛开，随时都能去看。','先到草地上走一走。解锁后按 F，让心形星光出现在身边。'][i],'note')
    line('点图案去附近，按 F 或点屏幕提示互动。亮起的图案可以重温。','note')
  }
  function boardMenu(station){
    button(content,'crosslink','校际班车　紫金港 → 玉泉　›',()=>run('transfer'))
    if(station){
      const first=lines.findIndex(l=>l.stops.some((s,i)=>s.name===station.name&&(l.loop||i<l.stops.length-1)))
      if(first>=0)service=first
    }
    const row=item(content,'div','j-routes')
    for(const l of lines){
      const b=button(row,l.id===service?'active':'',l.name,()=>{service=l.id;show(3)})
      b.style.setProperty('--route',l.color);b.dataset.line=l.id
    }
    const l=lines[service],head=item(content,'div','j-goal')
    head.append(sticker(l))
    item(head,'span','',l.type+' · '+(l.loop?'环线':'单程')+'　点选出发站上车')
    const network=item(content,'div','j-network')
    const diagram=item(network,'div','j-diagram')
    const map=item(diagram,'canvas')
    map.width=736;map.height=608
    const c=map.getContext('2d')
    c.drawImage(atlas,448,294,2116,1748,0,0,map.width,map.height)
    c.fillStyle='#fff8dd4d';c.fillRect(0,0,map.width,map.height)
    const x=u=>(u-448)*map.width/2116,z=v=>(v-294)*map.height/1748
    c.lineJoin=c.lineCap='round';c.beginPath()
    for(const [u,v] of l.path)c.lineTo(x(u),z(v))
    for(const [width,color] of [[16,'#1b314f'],[11,'#fff8dc'],[7,l.color]]){
      c.lineWidth=width;c.strokeStyle=color;c.stroke()
    }
    const stops=item(network,'div','j-stops')
    for(const [i,s] of l.stops.entries()){
      const end=!l.loop&&i===l.stops.length-1
      const row=button(stops,station?.name===s.name?'here':'','',()=>{
        if(end)return
        win.close();clearTrip();control.board(l,i);music.fx('bike')
      })
      row.dataset.stop=i;row.disabled=end
      item(row,'small','',end?'终':String(i+1).padStart(2,'0')).style.background=l.color
      item(row,'span','',s.name);item(row,'span','',end?'终点':'上车 ›')
      const pin=button(diagram,'j-station',String(i+1),()=>row.click())
      pin.style.left=x(s.x)/map.width*100+'%';pin.style.top=z(s.z)/map.height*100+'%'
      pin.title=s.name;pin.setAttribute('aria-label',s.name+(end?'终点':'上车'));pin.disabled=end
      pin.style.setProperty('--route',l.color)
      row.onpointerenter=()=>pin.classList.add('lit')
      row.onpointerleave=()=>pin.classList.remove('lit')
      pin.onpointerenter=()=>row.classList.add('lit')
      pin.onpointerleave=()=>row.classList.remove('lit')
    }
    line('到站后按 F 或点「下车」。线路参考 CC98 何塞林的巴士图，站点和分支已简化，车辆与速度为游戏设定。','note')
  }
  function busStop(p){
    page=3
    modal('journal','校园巴士 · '+p.name)
    boardMenu(p)
  }
  function celebrate(p){
    win.close()
    if(!stroll.companion)invite(cats.find(c=>found.has(c.id)))
    stroll.celebrate(p);setHour(2);music.fx('stamp')
    notify('星光亮了 · 按 P 拍一张双人明信片',2300)
  }
  function marketTask(){
    return stroll.rainbow?'彩虹车迹已解锁 · 骑车时在身后画出彩虹':'收集四份小礼物，解锁彩虹车迹　'+count(vendors)+'/4'
  }
  function meet(p,here=false){
    if(p.kind==='bus'){busStop(p);return}
    const cat=p.kind==='cat',night=p.kind==='night',shop=p.kind==='stall'
    page=cat?0:night?2:shop?4:1
    const fresh=here&&!found.has(p.id)
    if(fresh)record(p.id)
    modal('encounter',p.name+'　'+(fresh?(cat?'初次见面':night?'发现新景色':shop?'收到礼物':'花笺入册'):p.place))
    const top=item(content,'div','j-portrait '+p.kind)
    top.append(sticker(p))
    item(top,'small','',p.place+(shop?'  /  '+p.product:p.season?'  /  '+p.season:cat?p.source?'  /  旧照片里的猫':'  /  原创伙伴':''))
    music.fx(cat?'cat':fresh?'stamp':'photo')
    line(p.story)
    line(shop?marketTask():task(),'note')
    if(shop){
      button(content,'primary',stroll.rainbow?'去试试彩虹车迹':'继续逛摊',()=>{
        if(!stroll.rainbow){show(4);return}
        win.close()
        if(buses.active)control.alight()
        if(!document.querySelector('#keys button').classList.contains('on'))run('bike')
      })
    }else if(cat){
      const together=p===stroll.companion
      button(content,'primary',together?'送它回去':'一起散步',()=>invite(together?null:p))
    }else if(night&&stroll.ready){
      button(content,'primary','点亮星空',()=>{
        if(!here)go(p)
        celebrate(p)
      })
    }else if(!night&&here){
      button(content,'primary','接花瓣小游戏',()=>catchPetal(p))
    }else if(night)button(content,'primary','去找猫和花',()=>show(count(cats)?1:0))
    const opts=item(content,'div','j-links')
    if(!here)button(opts,'','去这里',()=>go(p))
    else button(opts,'','拍明信片',()=>{win.close();run('photo')})
    button(opts,'','查看手记',()=>show(page));button(opts,'','继续漫游',()=>win.close())
  }
  function catchPetal(p){
    modal('encounter','接住一片'+p.name)
    line('花朵飘进金色格子时，点「接住」。连续接住三次，就能带着花瓣去拍照。')
    const track=item(content,'div','j-track')
    item(track,'div','j-target')
    const flower=item(track,'div','j-runner');flower.append(sticker(p))
    const msg=item(content,'p','note','◇ ◇ ◇')
    let hits=0
    const catchIt=button(content,'primary','接住',()=>{
      const a=track.getBoundingClientRect(),b=flower.getBoundingClientRect()
      const winRound=Math.abs((b.left+b.right-a.left-a.right)*.5)<a.width*.17
      if(winRound){
        hits++;music.fx('stamp')
        flower.style.animationDuration=(1.8-hits*.22)+'s'
      }else hits=0
      // 每次都从花道边上重新出发，不能在中心连点三下。
      for(const motion of flower.getAnimations())motion.currentTime=0
      msg.textContent=(winRound?'接住了！ ':'差一点，再来。 ')+'◆ '.repeat(hits)+'◇ '.repeat(3-hits)
      if(hits===3){
        record('petal-'+p.id)
        catchIt.remove();track.remove()
        msg.textContent='花瓣相框已解锁，之后拍照会自动装饰明信片。'
        button(content,'primary','拍花瓣明信片',()=>{win.close();run('photo')}).focus()
      }
    })
    catchIt.focus()
    button(content,'j-back','返回花笺',()=>meet(p,true))
  }
  function decorate(c,pad,w,h){
    const bouquet=blooms.filter(p=>found.has('petal-'+p.id))
    const companion=stroll.companion
    if(!bouquet.length&&!companion&&!stroll.festival)return
    const size=Math.round(w*.064),gap=Math.round(size*.78)
    c.save();c.imageSmoothingEnabled=false
    const bloomsToDraw=bouquet.length?bouquet:stroll.festival?blooms.filter(p=>found.has(p.id)):[]
    for(const [i,p] of bloomsToDraw.slice(0,4).entries()){
      c.drawImage(sticker(p),pad*.28+gap*i,pad*.18,size,size)
      c.drawImage(sticker(p),w+pad*1.64-gap*i-size,pad*.18,size,size)
    }
    if(companion){
      c.drawImage(sticker(companion),pad*.27,h+pad*.64-size,size,size)
      if(stroll.festival)c.drawImage(sticker(dates[0]),pad*.41+size,h+pad*.64-size,size,size)
    }
    c.restore()
  }
  function mini(c,x,z){
    for(const p of [...sites,...buses.stations.values()]){
      const u=Math.round((p.x-x)/2),v=Math.round((p.z-z)/2)
      if(u<0||u>160||v<0||v>136||p===stroll.companion)continue
      c.fillStyle='#203347';c.fillRect(u-3,v-3,6,6)
      c.fillStyle=found.has(p.id)?'#ffe260':({night:'#caa6ff',flower:'#ff87bc',cat:'#ffab45',bus:'#6cdcff',stall:'#56ffd1'})[p.kind]
      c.fillRect(u-2,v-2,4,4)
    }
  }
  return {show,meet,mini,decorate}
}
