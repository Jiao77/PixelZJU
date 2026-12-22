import * as T from 'three'

export const flowers=[
  {id:'flower-plum',name:'梅花',place:'古籍图书馆北侧',season:'2月—3月初',color:'#e74d78',x:1313,z:1594,yaw:0,depth:7.6,
    hint:'从古籍图书馆向北过路，找那几枝红梅。',story:'风吹过书脊，也吹过花枝。一片红梅落在你摊开的书页上。'},
  {id:'flower-tulip',name:'郁金香',place:'段永平教学楼',season:'3月',color:'#ff8547',x:1100,z:846,yaw:-1.13,depth:8,
    hint:'走到北教几幢楼之间，看看彩色花坛。',story:'下课铃响，大家从花坛两边跑过。你停下来，数完了每一排颜色。'},
  {id:'flower-rape',name:'油菜花',place:'西区农业试验田',season:'3—4月',color:'#f6c72a',x:1361.4,z:796,yaw:1.729,depth:9.5,
    hint:'去西区农业试验田，沿田埂走到金黄的花田边。',story:'风从田埂那头跑来，黄花一排排点头。你闻到了晒过太阳的青草味。'},
  {id:'flower-crabapple',name:'海棠',place:'西区湖滨路',season:'3—4月',color:'#f07191',x:753.8,z:877.6,yaw:.401,depth:7.2,
    hint:'沿湖滨路走到银泉学园南面，留意路边的粉花。',story:'同一枝海棠，花苞还带着绯红，开足的几朵却渐渐白了。'},
  {id:'flower-cherry',name:'樱花',place:'志华园',season:'3月中下旬—4月上旬',color:'#fca8c7',x:1771,z:1959,yaw:-.124,depth:8.1,
    hint:'绕到医学院南边，在志华园小径上找樱花。',story:'花瓣飘了好久，才落到你的肩膀上。身旁的同学轻声说，先别动，拍一张。'},
  {id:'flower-violet',name:'二月兰',place:'启真湖畔',season:'3月',color:'#966ce1',x:2072,z:1338,yaw:.675,depth:6.4,
    hint:'沿启真湖东岸往南走，低头找一片紫色。',story:'湖边的小花有四片花瓣。蹲下来，才发现深紫和浅紫之间还藏着几朵白花。'},
  {id:'flower-camellia',name:'山茶花',place:'月牙楼前',season:'3—4月',color:'#e23c47',x:2059,z:871,yaw:1.688,depth:8.5,
    hint:'去月牙楼南面，看看东侧树丛里的山茶。',story:'深绿的叶面上停着一滴雨。你凑近看，水珠里还有一朵倒过来的红山茶。'},
  {id:'flower-poppy',name:'虞美人',place:'小剧场旁',season:'3—4月',color:'#ff7150',x:1990,z:945,yaw:-1.052,depth:8.1,
    hint:'沿小剧场东边的弯道，找扇形花圃。',story:'台上的幕布还没拉开，花圃里的小演员们已经随风跳起舞来。'}
]

// 花境中心在赏花落点前方，统一在局部坐标里种植，留出身前的停留空间。
export function gardens(scene,world,plants=flowers){
  const cube=new T.BoxGeometry()
  const body=new T.MeshLambertMaterial()
  const bloom=new T.MeshLambertMaterial({emissive:0xffbdab,emissiveIntensity:0})
  const glint=new T.MeshBasicMaterial({color:0xfff0a0})
  const swarm=new T.InstancedMesh(cube,new T.MeshLambertMaterial({emissive:0x271016}),7*5)
  swarm.frustumCulled=false;scene.add(swarm)
  for(let i=0;i<7;i++){
    const colors=['#fff5b3','#86e4ff','#ff9485','#fffaf2','#ccadfa','#ffcb54','#82eff1']
    for(let j=0;j<5;j++)swarm.setColorAt(5*i+j,new T.Color(j?colors[i]:'#443356'))
  }
  const temp=new T.Object3D(),tone=new T.Color(),sites=[]
  const tau=Math.PI*2
  // 蝴蝶绕花枝兜圈，前后翅绕同一条轴拍动，傍晚以后让位给萤火虫。
  function flutter(x,z,time){
    swarm.visible=true
    for(let i=0;i<7;i++){
      const t=time*(.54+i*.037)+i*3.86,a=t+i,wing=.46+.9*Math.sin(19*time+i)
      const u=x+Math.cos(a)*(2+i*.68),v=z+Math.sin(a)*3.6,y=1.91+.86*Math.cos(2.4*t)+.26*Math.sin(5.8*t)
      const bearing=Math.atan2(-(2+i*.68)*Math.sin(a),3.6*Math.cos(a)),c=Math.cos(bearing),s=Math.sin(bearing)
      temp.position.set(u,y,v);temp.scale.set(.069,.076,.36)
      temp.rotation.set(0,bearing,0,'YXZ');temp.updateMatrix();swarm.setMatrixAt(i*5,temp.matrix)
      for(const n of [-1,1])for(const j of [0,1]){
        const r=j?.117:.175,dx=n*r*Math.cos(wing),dz=j?-.105:.08
        temp.position.set(u+dx*c+dz*s,y+r*Math.sin(wing),v-dx*s+dz*c)
        temp.rotation.set(0,bearing,n*wing,'YXZ');temp.scale.set(2*r,.053,j?.158:.233)
        temp.updateMatrix();swarm.setMatrixAt(i*5+(n===1?1:3)+j,temp.matrix)
      }
    }
    swarm.instanceMatrix.needsUpdate=true
  }
  function batch(group,parts,material){
    const mesh=new T.InstancedMesh(cube,material,parts.length)
    for(const [i,[x,y,z,w,h,d,c,yaw,roll]] of parts.entries()){
      temp.position.set(x,y,z)
      temp.scale.set(w,h,d)
      temp.rotation.set(0,yaw,roll,'YXZ')
      temp.updateMatrix()
      mesh.setMatrixAt(i,temp.matrix)
      if(c)mesh.setColorAt(i,tone.set(c))
    }
    mesh.castShadow=material===body
    mesh.receiveShadow=material!==glint
    mesh.computeBoundingSphere()
    group.add(mesh)
    return mesh
  }
  for(const f of plants){
    const index=flowers.findIndex(v=>v.id===f.id)
    let seed=7268+index*997
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    const pick=xs=>xs[Math.floor(rand()*xs.length)]
    const wobble=k=>(rand()-.5)*k
    const garden=new T.Group(),detail=new T.Group(),small=new T.Group()
    const cx=f.x-Math.sin(f.yaw)*f.depth,cz=f.z-Math.cos(f.yaw)*f.depth
    garden.position.set(cx,0,cz);garden.rotation.y=f.yaw;garden.name=f.place+' · '+f.name
    scene.add(garden);garden.add(detail,small)
    const wood=[],petals=[],leaves=[],distant=[],lights=[]
    const box=(x,y,z,w,h,d,c,a=0,r=0)=>wood.push([x,y,z,w,h,d,c,a,r])
    const petal=(x,y,z,w,h,d,c,a=0,r=0)=>petals.push([x,y,z,w,h,d,c,a,r])
    const leaf=(x,y,z,w,h,d,c,a=0,r=0)=>leaves.push([x,y,z,w,h,d,c,a,r])
    const far=(x,y,z,w,h,d,c,a=0)=>distant.push([x,y,z,w,h,d,c,a,0])
    const inside=(x,z)=>world.can(cx+x*Math.cos(f.yaw)+z*Math.sin(f.yaw),cz-x*Math.sin(f.yaw)+z*Math.cos(f.yaw))
    const green=['#33753f','#488a3b','#659e42','#719e3b','#99b640']
    const bark=['#643c36','#714539','#855035','#734330']
    function boulder(x,z,s){
      box(x,s*.21,z,s,s*.54,s*.82,'#89938b',.26)
      box(x,s*.53,z,s*.79,s*.2,s*.65,'#b6b8a3',.26)
    }
    function fence(x,z,length,angle){
      const c=Math.cos(angle),s=Math.sin(angle),n=Math.ceil(length/2.35)
      for(let i=0;i<=n;i++){
        const u=(i/n-.5)*length
        box(x+c*u,.43,z-s*u,.18,.86,.18,'#986338',angle)
        box(x+c*u,.88,z-s*u,.21,.06,.21,'#f2cf93',angle)
      }
      for(const y of [.29,.63])box(x,y,z,length,.14,.12,'#dba768',angle)
    }
    function tuft(x,z,s){
      leaf(x,.145*s,z,s*.11,.27*s,s*.11,pick(green),0,.4)
      leaf(x+.12*s,.21*s,z+.05*s,s*.12,.42*s,s*.12,pick(green),0,-.25)
      leaf(x+.25*s,.1*s,z,s*.14,.19*s,s*.13,pick(green),0,-.75)
    }
    function seat(x,z,angle){
      const at=(u,y,v,w,h,d,c)=>box(x+u*Math.cos(angle)+v*Math.sin(angle),y,z-u*Math.sin(angle)+v*Math.cos(angle),w,h,d,c,angle)
      for(const sign of [-1,1]){
        at(sign*1.01,.28,0,.15,.51,.52,'#3f504b')
        at(sign*1.01,.68,-.28,.12,1.03,.13,'#3f504b')
      }
      for(let i=0;i<3;i++)at(0,.55,(i-1)*.21,2.62,.1,.19,'#c47b42')
      for(let i=0;i<2;i++)at(0,.88+.22*i,-.27,2.62,.18,.1,'#b56936')
    }
    function blossom(x,y,z,s,c,heart){
      for(let j=0;j<4;j++){
        const a=j*Math.PI/2,dx=Math.cos(a),dz=Math.sin(a)
        petal(x+dx*s*.28,y+wobble(.04),z+dz*s*.28,s*.49,s*.23,s*.45,c,a,dx*.13)
      }
      petal(x,y+s*.1,z,.26*s,.23*s,.26*s,heart)
    }
    function branch(x,y,z,u,v,t,width,c){
      const length=Math.hypot(u-x,v-y,t-z),n=Math.ceil(length/Math.max(.34,width*.84))
      for(let j=0;j<n;j++){
        const a=(j+.5)/n
        box(x+a*(u-x),y+a*(v-y),z+a*(t-z),width+Math.abs(u-x)/n,width+Math.abs(v-y)/n,width+Math.abs(t-z)/n,c)
      }
    }
    function tree(x,z,s,kind){
      const plum=kind==='plum',cherry=kind==='cherry'
      const colors=plum?['#ec3361','#ff6881','#ff8b95','#d32149']:cherry?['#ffb5cd','#ffe6e7','#ffd8e9','#ffcae2']:['#fe7988','#ffabab','#f95d87','#ffcad5']
      const leafs=['#398341','#497938','#80af46','#b3ca64']
      const lean=wobble(1.6),height=s*(cherry?3.2:2.7)
      branch(x,.2,z,x+lean,height,z+.28,.48*s,pick(bark))
      for(let j=0;j<4;j++){
        const a=tau*j/4,dx=Math.cos(a),dz=Math.sin(a)
        branch(x+dx*.62,.11,z+dz*.62,x,.75,z,.28*s,bark[0])
      }
      const count=cherry?8:7
      for(let j=0;j<count;j++){
        const a=j*2.4+wobble(.35)
        const r=s*(1.9+rand()*1.46),u=x+lean+Math.cos(a)*r,t=z+Math.sin(a)*r
        const y=height+s*(2.3+rand()*.78-r/s*.48),mid=(u+x+lean)/2
        branch(x+lean*.71,height*.72,z,mid,y-s,(t+z)/2,.26*s,pick(bark))
        branch(mid,y-s,(t+z)/2,u,y,t,.15*s,pick(bark))
        const w=(cherry?2.9:plum?1.5:2.2)*s
        const bed=plum?'#b92456':cherry?'#ea90b2':'#73a34d'
        box(u,y-.14,t,w,.76*s,w*.88,bed)
        box(u,y+.26*s,t,w*.82,.6*s,w*.69,pick(colors))
        for(let k=0;k<(plum?9:16);k++){
          const a=k*2.4,q=.31+rand()*.36,xx=u+w*Math.cos(a)*q,zz=t+w*Math.sin(a)*q
          const yy=y+s*(.45+wobble(1.2)),size=s*(.47+rand()*.46)*(plum?.67:1)
          if(!plum&&!cherry&&k%2)box(xx,yy-.26,zz,size,.5,size,pick(leafs))
          petal(xx,yy,zz,size,size*.8,size,pick(colors))
          if(k%3===0)blossom(xx,yy+size*.45,zz,size*.75,pick(colors),'#ffcd6a')
        }
        if(plum){
          const u1=u+Math.cos(a)*1.14,t1=t+Math.sin(a)*1.14
          branch(u,y,t,u1,y+1.34*s,t1,.095,bark[0])
          for(let k=0;k<4;k++){
            const f=k*.23
            blossom(u+(u1-u)*f,y+f*1.34*s+.3,t+(t1-t)*f,.41,pick(colors),'#ffcb67')
          }
        }
      }
      for(let i=0;i<65;i++){
        const a=tau*rand(),r=.52+rand()*3.62
        petal(x+Math.cos(a)*r,.063+rand()*.026,z+Math.sin(a)*r,.19,.05,.115,pick(colors),a)
      }
      for(let i=0;i<14;i++)tuft(x+wobble(4.8),z+wobble(4.6),.58+rand())
    }
    if(index===0||index===3||index===4){
      const kind=['plum','','','crabapple','cherry'][index]
      const k=index===4?1.14:1
      tree(-4.4*k,.1,1.1*k,kind);tree(4.6*k,-.3,.98*k,kind)
      if(index===4)tree(-.2,-3.55,1.1,kind)
      seat(.34,.37,-.09)
      for(let i=0;i<6;i++){
        const x=(i<3?-1:1)*(2.6+rand()*1.83),z=-1.77+rand()*2,s=.4+rand()*.54
        boulder(x,z,s)
      }
    }else if(index===6){
      // 山茶的深绿常绿叶与层叠花心。
      for(let j=0;j<12;j++){
        const x=(j%6-2.5)*1.96,z=Math.floor(j/6)*2.1-1.3-Math.cos(x*.61)*1.06
        const h=.95+rand()*1.34
        box(x,h*.43,z,1.9,h*.84,1.7,'#22613c')
        box(x,h*.87,z,1.58,h*.39,1.4,'#367847')
        for(let k=0;k<28;k++){
          const a=k*2.4,xx=x+1.03*Math.sin(a),zz=z+Math.cos(a),yy=h*(.28+rand()*.75)
          leaf(xx,yy,zz,.41,.33,.4,pick(['#215b41','#407b38','#629744','#428449']),a)
          if(k%3===0){
            const c=j%4===1?'#fff6e4':k%2?'#fc3d58':'#d8213f'
            blossom(xx,yy+.23,zz,.49,c,'#ffd264')
            petal(xx,yy+.18,zz,.33,.31,.34,c,a)
          }
        }
        for(let k=0;k<4;k++)blossom(x+wobble(1.43),h*1.074,z+wobble(1.3),.55,k%2?'#ff5269':'#f72b44','#fdde85')
      }
      seat(0,1.58,0)
      for(const s of [-1,1])for(let j=0;j<3;j++)boulder(s*(2.23+j*.65),1.94+.31*j,.65+j*.11)
    }else{
      const tulip=index===1,rape=index===2,violet=index===5
      const rows=tulip?9:rape?16:violet?14:10
      const palette=tulip?['#f23254','#ff7245','#fccd33','#fff4d5','#fc5f9f']:rape?['#ffdc1b','#ffe34d','#ffc61e','#f8ef4a']:violet?['#7954ce','#9575ea','#af9dfc','#c98ceb','#fff6ff']:['#ff402c','#ef5064','#ff9038','#ffcd54','#fff1db']
      const width=tulip?15:rape?20:violet?13:14
      const step=rape?.63:violet?.53:.59
      for(let j=0;j<rows;j++){
        const across=width*(index===7?.49+.51*j/(rows-1):1)
        for(let i=0;i<across/step;i++){
          const u=(i+.5)*step-across/2
          if(rape&&Math.abs(u-.88*Math.sin(j*.32))<.92)continue
          let x=u+wobble(step*.34)
          let z=(j-(rows-1)/2)*step+wobble(.28)+(tulip?.58*Math.cos(x*.56):violet?.91*Math.sin(x*.59):0)
          if(index===7){
            const angle=x/across*1.63,radius=4.4+j*.59
            x=Math.sin(angle)*radius
            z=Math.cos(angle)*radius-6.05
          }
          if(!inside(x,z))continue
          if(violet&&(Math.abs(x)>4+rand()*2.6||Math.abs(z)>2.4+rand()*2.3))continue
          const h=rape?.95+rand()*.6:violet?.27+rand()*.39:.66+rand()*.58
          const c=tulip?palette[Math.floor((j+1)/2)%5]:pick(palette)
          const g=pick(green)
          leaf(x,h*.5,z,.07,h,.07,g)
          leaf(x-.084,h*.37,z,.17,h*.53,.13,pick(green),0,.45)
          leaf(x+.095,h*.37,z,.16,h*.54,.15,g,0,-.44)
          if(i%2===0&&j%2===0)far(x,h*.8,z,step*1.55,.4,step*1.45,c)
          if(tulip){
            petal(x,h,z,.4,.38,.37,c)
            for(let k=0;k<4;k++){
              const a=k*Math.PI/2
              petal(x+.155*Math.cos(a),h+.2,z+.155*Math.sin(a),.14,.26,.25,c,a)
            }
            petal(x,h+.208,z,.155,.052,.155,'#fece4e')
          }else if(rape){
            for(let k=0;k<3;k++){
              const a=i+k*2.1
              petal(x+.174*Math.cos(a),h-wobble(.37),z+.177*Math.sin(a),.35,.28,.35,pick(palette),a)
            }
            petal(x,h+.25,z,.24,.18,.23,'#fff18a')
          }else{
            blossom(x,h,z,violet?.42:.61,c,violet?'#ffdf73':'#482f4a')
            if(!violet)petal(x,h-.12,z,.34,.18,.34,c)
          }
        }
      }
      if(tulip){
        for(const s of [-1,1])for(let i=0;i<17;i++){
          const x=(i-8)*.91
          box(x,.14,s*2.97+.58*Math.cos(x*.56),.92,.26,.21,'#ceae83')
        }
      }else if(rape){
        // 田埂两头保持通行。
        for(const s of [-1,1]){
          fence(s*10.45,0,10.2,Math.PI/2)
          fence(s*6.73,5.13,7.24,0)
        }
        for(let j=0;j<16;j++)box(.88*Math.sin(j*.32),.046,(j-7.5)*step,1.42,.063,.62,'#d5bc80')
      }else if(violet){
        for(const s of [-1,1]){
          for(let j=0;j<4;j++)boulder(s*(5.1+j*.48),s*2.5+wobble(.76),.46+rand())
          for(let j=0;j<11;j++)tuft(s*6+wobble(1.9),s*2.7+wobble(1.6),1.4+rand())
        }
      }else{
        for(const r of [3.94,10.27]){
          const n=Math.round(r*2.4)
          for(let i=0;i<n;i++){
            const a=((i+.5)/n-.5)*1.69
            box(r*Math.sin(a),.17,r*Math.cos(a)-6.05,.712,.31,.23,i%4?'#d4b08b':'#baa081',a)
          }
        }
        for(const s of [-1,1])for(let j=0;j<9;j++){
          const r=4.29+j*.696,a=.845*s
          box(r*Math.sin(a),.17,r*Math.cos(a)-6.05,.23,.31,.68,'#d4b08b',a)
        }
      }
      for(let i=0;i<43;i++)tuft(wobble(width),wobble(rows*.58),.64+rand()*.59)
    }
    if(wood.length)batch(garden,wood,body)
    batch(detail,leaves,body)
    batch(detail,petals,bloom)
    if(distant.length)batch(small,distant,bloom)
    const drift=[]
    if(index===0||index===3||index===4)for(let i=0;i<44;i++){
      drift.push([wobble(14),rand()*5.5,wobble(6),.21,.105,.16,i%3?'#ffe1e7':f.color,0,0])
    }
    for(let i=0;i<28;i++)lights.push([wobble(14),.8+rand()*2.85,wobble(7),.155,.155,.155,null,0,0])
    const fireflies=batch(detail,lights,glint)
    const falling=drift.length?batch(detail,drift,bloom):null
    fireflies.visible=false
    sites.push({garden,detail,small,fireflies,falling,drift,lights,cx,cz,index})
  }
  function hour(i){
    bloom.emissiveIntensity=[0,.026,.11][i]
    for(const {fireflies} of sites)fireflies.visible=i===2
  }
  function update(x,z,d,full){
    const time=performance.now()/1000
    swarm.visible=false
    for(const {garden,detail,small,fireflies,falling,drift,lights,cx,cz,index} of sites){
      const distance=Math.hypot(x-cx,z-cz)
      garden.visible=full||distance<Math.max(132,d*1.6)
      detail.visible=!full&&distance<105
      small.visible=!detail.visible
      if(!detail.visible||distance>55)continue
      if(!fireflies.visible&&distance<37)flutter(cx,cz,time)
      if(fireflies.visible){
        for(let i=0;i<lights.length;i++){
          const [u,y,v]=lights[i],t=time*(.72+i%5*.09)+i*7.32+index
          const s=.055+.16*Math.pow(.5+.5*Math.sin(t*2.4),2)
          temp.position.set(u+.74*Math.cos(t),y+.48*Math.sin(t*1.42),v+.65*Math.sin(t))
          temp.rotation.set(0,0,0);temp.scale.setScalar(s);temp.updateMatrix()
          fireflies.setMatrixAt(i,temp.matrix)
        }
        fireflies.instanceMatrix.needsUpdate=true
      }
      if(falling){
        for(let i=0;i<drift.length;i++){
          const [u,y,v]=drift[i],t=time*(.81+i%5*.075)+i*2.4
          const h=5.5-(time*(.55+.12*(i%4))+y)%5.5
          temp.position.set(u+.73*Math.sin(t)+.24*(5.5-h),h,v+.5*Math.cos(t))
          temp.rotation.set(t*.7,t,.6*Math.sin(t*1.8));temp.scale.set(.22,.073,.16);temp.updateMatrix()
          falling.setMatrixAt(i,temp.matrix)
        }
        falling.instanceMatrix.needsUpdate=true
      }
    }
  }
  return {update,hour}
}
