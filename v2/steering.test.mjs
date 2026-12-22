import assert from 'node:assert/strict'
import map from './map.json' with {type:'json'}
import {steering} from './steering.js'

const keys={W:[0,-1],A:[-1,0],S:[0,1],D:[1,0]}
const pos=(x,z)=>({x,z}), road=(...p)=>[9,2,p,'',0,p.join(',')]
const diagonal=Math.PI/4
function near(p,x,z,label,r=.75){
  assert.ok(Math.hypot(p.x-x,p.z-z)<=r,`${label}：预期 (${x}, ${z})，实际 (${p.x.toFixed(2)}, ${p.z.toFixed(2)})`)
}
function move(s,p,key,meters,yaw=0,check){
  for(let n=0;n<meters*4;n++){
    const {x,z}=p
    p=s.step(p,...keys[key],yaw,.25)
    assert.ok(p,`${key} 在 (${x}, ${z}) 脱离道路`)
    assert.ok(Math.hypot(p.x-x,p.z-z)<.5,`${key} 在 (${x}, ${z}) 出现跳步`)
    check?.(p,x,z)
  }
  return p
}

// 斜路上从侧边起步，逐步归中，不左右摆动。
const line=steering([road(120,240,250,110)])
const centered=move(line,pos(143,220),'D',32,diagonal,(p,x,z)=>{
  assert.ok(p.x>x&&p.z<z,'斜路前进方向异常')
  assert.ok(Math.abs(p.x+p.z-360)<=Math.abs(x+z-360)+1e-6,'归中时横向误差增长')
})
assert.ok(Math.abs(centered.x+centered.z-360)<.25&&centered.x>162,'斜路未归中')
line.reset()
assert.equal(line.step(pos(375,380),0,-1,diagonal,.25),null,'空地不应吸附')

// 同一个方向键应连续越过多个小转角。
const bend=steering([road(100,350,100,320,103,296,109,272,118,250,130,226)])
near(move(bend,pos(100,340),'W',90),117,252.5,'缓弯',1.3)

// 岔路排在直行路之前，避免仅按输入顺序就能通过。
const crossing=steering([road(400,300,424,265),road(345,300,400,300,462,300),
  road(400,350,400,300),road(400,300,400,236)])
near(move(crossing,pos(400,330),'W',54),400,276,'路口直行')
crossing.reset()
const junction=move(crossing,pos(400,330),'W',30)
const turned=move(crossing,junction,'D',15)
near(turned,415,300,'路口换键右转')
near(move(crossing,turned,'A',10),405,300,'同路反向')
crossing.reset()
const early=move(crossing,pos(400,330),'W',18)
assert.deepEqual(crossing.turns(early).map(t=>t.key).sort(),['A','D'])
near(move(crossing,early,'D',24),412,300,'提前 12 米选右转')

// 指定路线拐向屏幕右侧，W 和 S 仍按路径里程进退。
crossing.route([400,328,400,300,436,300])
const guided=move(crossing,pos(400,324),'W',40)
near(guided,416,300,'金线前进')
near(move(crossing,guided,'S',30),400,314,'金线后退')
crossing.route(null)
near(move(crossing,pos(400,314),'W',26),400,288,'取消金线后直行')

const pair=steering([road(500,406,460,406,400,406),road(400,400,460,400,500,400),road(460,400,460,406)])
near(move(pair,pos(423,400.8),'D',61,0,p=>assert.ok(p.z<402,'跳到了并排车道')),484,400,'并排路')
pair.reset()
near(move(pair,pos(484,406),'A',61),423,406,'重置后选择另一车道')

// 使用完整路网，跨越道路、桥梁和路口之间的分段边界。
const campus=steering(map.roads)
const north=move(campus,pos(1008,968.07),'D',18,diagonal)
assert.deepEqual(campus.turns(north).map(t=>t.key).sort(),['S','W'])
near(move(campus,north,'W',42,diagonal),1021.7,928,'北一南口提前换键转弯')
for(const [name,x,z,key,len,toX,toZ] of [
  ['北一南口沿西溪路',1008,968.07,'D',60,1061.88,941.69],
  ['北一南口向东南',1021.68,927.97,'S',60,1048.34,981.72],
  ['西区湖滨路经观通桥',661,935,'D',144,790.3,871.8],
  ['东区宜山路经阳明桥',2032.2,901.3,'D',163,2192.3,871.2],
  ['迪臣路西幅向北',1750.6,845,'W',210,1716.1,637.9]
]){
  campus.reset()
  near(move(campus,pos(x,z),key,len,diagonal),toX,toZ,name,1.5)
}
console.log('单键道路吸附、路线进退及紫金港五条实景轨迹测试通过')
