const ink='#28354d',cream='#fff8de',gold='#ffbc3c',pink='#ff8799'
const chalk='#fffef4',shade='#9ebbd3',fire='#ef5256',ruby='#ad394e',honey='#dc7b25'
const leaf='#429565',lime='#9ac949',pine='#266352',sky='#66c7df'

const medals={
  medal:['#b4324a',fire,pink,'#a65323','#ec8f27',gold,'#ffe87c'],
  silver:['#2c619d','#3d9ee3','#77e6ef','#48648a','#7f9dbb','#c1d5e3','#e5f6ff'],
  bronze:['#574487','#9561c6','#cea2eb','#773932','#b75f39','#ef935a','#ffc483'],
  wood:['#246358','#419970','#90d273','#603c31','#935636','#bf8051','#eeb873']
}

export function token(id){
  const card=document.createElement('canvas')
  card.width=card.height=32
  const c=card.getContext('2d')
  function dot(x,y,w,h,color=ink){
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function bevel(x,y,w,h,color=ink){
    dot(x+1,y,w-2,h,color)
    dot(x,y+1,w,h-2,color)
  }
  // 沿整像素网格画斜线和轮廓，放大时边缘不掺入半透明像素。
  function line(x,y,x1,y1,color=ink,size=1){
    const n=Math.max(Math.abs(x1-x),Math.abs(y1-y))
    const offset=Math.floor(size/2)
    for(let i=0;i<=n;i++){
      dot(Math.round(x+(x1-x)*i/n)-offset,Math.round(y+(y1-y)*i/n)-offset,size,size,color)
    }
  }
  function oval(x,y,w,h,color=ink){
    for(let i=0;i<h;i++){
      const dx=Math.round(w*.5*(1-Math.sqrt(1-((2*i+1)/h-1)**2)))
      dot(x+dx,y+i,w-2*dx,1,color)
    }
  }
  function glint(x,y,color){
    dot(x-2,y,5,1,color);dot(x,y-2,1,5,color);dot(x,y,1,1,chalk)
  }
  function mirror(draw){
    draw()
    c.save();c.translate(32,0);c.scale(-1,1);draw();c.restore()
  }
  function bouquet(){
    for(let j=0;j<17;j++){
      const u=Math.min(8,Math.floor(j*.54))
      dot(5+u,14+j,22-2*u,1)
      if(j<16){
        dot(6+u,14+j,20-2*u,1,'#cc8d59')
        dot(6+u,14+j,16-u*2,1,'#f6c883')
        if(j<11)dot(6+u,14+j,4,1,cream)
      }
    }
    line(9,10,14,22,pine,2);line(22,10,17,23,leaf,2)
    mirror(()=>{
      for(const [x,y] of [[3,4],[2,15],[8,7]]){
        line(x+1,y+1,x+5,y+5,ink,4)
        line(x+1,y+1,x+5,y+5,leaf,3)
        line(x,y,x+3,y+1,lime)
        line(x+2,y+3,x+5,y+5,pine)
      }
    })
    function flower(x,y,r){
      for(const edge of [1,0])for(let i=0;i<8;i++){
        const k=i*Math.PI/4
        const px=x+Math.round(r*Math.cos(k)),py=y+Math.round(r*Math.sin(k))
        bevel(px-2-edge,py-2-edge,5+2*edge,5+2*edge,edge?ink:i<4?gold:'#ffdb45')
        if(!edge)dot(px-1,py-1,2,1,i<4?'#ffda51':cream)
      }
      oval(x-3,y-3,7,7,'#803e30');oval(x-2,y-2,5,5,'#a8542f')
      dot(x-1,y-1,2,1,'#f4993f');dot(x+1,y,1,1,honey);dot(x-1,y+1,1,1,'#603335')
    }
    flower(8,13,3);flower(23,13,3);flower(16,8,4)
    for(let j=0;j<5;j++){
      dot(10+j,17+j,2,1,'#c88546')
      dot(20-j,17+j,2,1,cream)
    }
    dot(15,26,1,3,cream);dot(17,27,1,2,honey)
    mirror(()=>{
      line(14,24,10,28,ink,3);line(14,24,10,28,fire)
      bevel(9,21,7,5);bevel(10,22,5,3,fire);dot(11,22,2,1,pink)
    })
    bevel(13,21,6,6);bevel(14,22,4,4,ruby);dot(15,22,2,2,pink)
  }
  function latte(){
    for(const [x,y] of [[10,3],[15,1],[20,4]]){
      line(x,y,x-2,y+2,'#8795b4',2)
      line(x-2,y+2,x,y+4,'#8795b4',2)
      line(x,y,x-1,y+2,cream);line(x-1,y+2,x,y+4,cream)
    }
    oval(2,21,27,9);oval(3,22,25,7,shade);oval(3,22,25,5,cream)
    oval(6,22,19,4,'#63829e')
    bevel(20,11,11,10);bevel(21,12,9,8,cream)
    bevel(22,13,7,6);bevel(23,14,5,4,'#9dc1c9')
    c.clearRect(24,14,3,3)
    bevel(4,10,20,12);bevel(5,16,18,8);bevel(7,18,14,7)
    bevel(5,11,18,10,'#d3aca0');bevel(6,14,16,9,'#ddbe9c')
    bevel(5,11,16,10,cream);bevel(7,15,13,8,'#ffdfad')
    dot(7,13,2,7,chalk);dot(9,19,1,2,chalk)
    oval(4,7,20,9);oval(5,8,18,7,cream);oval(6,9,16,5,'#784132')
    oval(7,10,14,4,'#bf6c39')
    dot(10,10,3,1,cream);dot(15,10,3,1,cream);dot(11,11,6,1,cream);dot(13,12,2,1,cream)
    bevel(12,17,5,5,'#965239');line(15,17,13,21,'#ffb770')
    for(const [x,y] of [[21,20],[24,23]]){
      oval(x,y,7,7);oval(x+1,y+1,5,5,'#a25434');dot(x+1,y+1,4,2,'#e59b4f')
      dot(x+2,y,3,1);dot(x+2,y+1,2,1,cream);dot(x+1,y+4,5,1,'#75443b')
    }
  }
  function ice(){
    for(let j=0;j<16;j++){
      const inset=Math.min(7,Math.floor(j*.48))
      dot(8+inset,15+j,16-inset*2,1)
      if(j===15)break
      for(let x=9+inset;x<=22-inset;x++){
        const grid=(x+j)%5===0||(x-j)%5===0
        dot(x,15+j,1,1,grid?'#b46631':x>17?'#e18e3f':'#ffc765')
      }
    }
    bevel(7,14,18,5);dot(8,15,16,3,'#c2713b');dot(8,16,14,1,'#ffde86')
    oval(6,4,20,13);bevel(5,10,22,7)
    for(const [x,h] of [[6,5],[11,7],[17,5],[21,6]])bevel(x,12,5,h)
    oval(7,5,18,11,'#e35473');bevel(6,11,20,5,'#e35473')
    for(const [x,h] of [[6,5],[11,7],[17,5],[21,6]])bevel(x+1,12,3,h-1,'#e35473')
    oval(7,5,17,10,pink);bevel(6,11,16,4,pink);dot(12,14,2,3,pink)
    oval(9,6,11,6,'#ffb8bd');bevel(9,8,5,3,chalk)
    for(const [x,y,color] of [[8,13,cream],[15,11,fire],[20,13,cream],[12,13,'#d34457'],[23,11,cream],[16,8,gold]])dot(x,y,2,1,color)
    bevel(17,2,9,7);bevel(18,4,7,6);bevel(18,3,7,5,fire);bevel(19,5,5,4,'#e83249')
    for(const [x,y] of [[19,5],[22,5],[21,7]])dot(x,y,1,1,'#fff986')
    line(18,2,24,3,pine,2);dot(19,2,4,2,leaf);dot(21,1,2,2,lime)
    glint(5,6,gold);glint(26,20,sky)
  }
  function mail(){
    bevel(1,6,30,22);bevel(2,7,28,20,cream)
    for(let i=0;i<8;i++){
      const x=3+i*3
      line(x,26,x+1,25,i%2?fire:'#367dba')
    }
    dot(3,8,26,16,'#4282a8');dot(4,9,24,9,'#9be2e1')
    oval(17,10,7,7,'#ffcc50');dot(5,11,6,1,chalk);dot(9,10,4,1,chalk)
    for(const [x,y,w] of [[4,15,16],[6,13,5],[9,14,5],[20,14,8],[23,13,4]]){
      bevel(x,y,w,18-y,'#429172')
      dot(x+1,y,w-2,1,'#8bc46c')
    }
    dot(4,18,24,5,sky);dot(6,19,7,1,cream);dot(19,21,6,1,cream)
    dot(16,18,5,1,'#ffed93');dot(15,20,4,1,cream)
    // 湖中黑天鹅和右上角盖着小爱心的邮票。
    bevel(7,18,9,4);line(8,19,6,17,ink,2)
    dot(14,15,2,5);bevel(14,13,4,4);dot(16,14,1,1,chalk)
    dot(17,15,2,1,fire);dot(9,19,3,1,'#657f9d');dot(8,22,9,1,'#3c8cbc')
    bevel(21,3,10,11);bevel(22,4,8,9,cream)
    dot(23,5,6,7,'#f6bf99')
    dot(23,6,2,2,ruby);dot(27,6,2,2,ruby)
    dot(24,7,4,2,fire);dot(25,9,2,1,fire)
  }
  function race(){
    for(const [x,y,w,color] of [[4,6,8,sky],[1,9,8,gold],[5,12,7,fire],[0,12,3,fire],[0,15,4,sky]])dot(x,y,w,2,color)
    for(const x of [7,24]){
      oval(x-6,15,13,13)
      oval(x-5,16,11,11,'#98becb')
      oval(x-4,17,9,9,ink)
      for(let j=-3;j<=3;j++){
        const d=3-Math.max(0,Math.abs(j)-1)
        c.clearRect(x-d,21+j,d*2+1,1)
      }
      dot(x-3,21,7,1,shade);dot(x,18,1,7,shade)
      dot(x-2,16,5,1,'#c5e7e4')
    }
    for(const edge of [true,false]){
      const tube=(x,y,a,b,color)=>line(x,y,a,b,edge?ink:color,edge?3:1)
      tube(7,21,13,13,fire);tube(7,21,15,22,fire)
      tube(12,11,15,22,'#ff734e');tube(13,14,21,12,'#ff734e')
      tube(15,22,21,12,fire);tube(20,8,24,21,gold)
    }
    line(14,13,19,12,'#ffc24a');line(16,22,21,14,'#ff946b')
    line(8,20,13,20,'#ff946b')
    bevel(9,9,7,3);dot(10,9,4,1,'#5f7897')
    bevel(18,6,7,3);dot(22,7,3,4);dot(22,7,2,1,cream)
    for(const x of [7,24]){bevel(x-1,20,3,3);dot(x,21,1,1,cream)}
    bevel(13,20,5,5);bevel(14,21,3,3,gold)
    line(15,22,17,25);dot(16,25,4,1)
  }
  function wing(){
    mirror(()=>{
      const spans=[[1,2],[0,5],[0,7],[0,9],[1,9],[2,9],[1,10],[1,10],[2,10],[3,9],[3,9],[4,9],[5,8],[7,7]]
      for(const [j,[x,w]] of spans.entries())dot(x,9+j,w,1)
      for(let i=1;i<spans.length-1;i++){
        const [x,w]=spans[i]
        dot(x+1,9+i,w-1,1,i<5?chalk:'#c0e3f2')
      }
      line(2,11,8,14,cream,2);line(2,13,6,16,'#7cb5e0')
      line(3,15,9,18,chalk,2);line(4,17,8,19,'#7cb5e0')
      line(5,19,10,20,chalk)
    })
    const half=[1,2,2,3,3,4,4,8,10,10,9,8,7,6,6,7,7,7,8,7]
    mirror(()=>{
      for(let i=0;i<half.length;i++){
        const w=half[i],cut=i<16?0:Math.max(0,i-16)
        dot(16-w,5+i,w-cut,1)
        if(i===0||i===19)continue
        const side=Math.min(w-1,half[i-1],half[i+1])
        if(side<=cut)continue
        dot(16-side,i+5,side-cut-(cut?1:0),1,honey)
        const inner=Math.min(side,half[Math.max(0,i-2)])
        if(inner>cut+1)dot(16-inner,5+i,inner-cut-1,1,i<8?'#ffed74':gold)
      }
    })
    dot(15,7,2,6,'#fff491');dot(15,12,2,10,gold)
    dot(10,13,5,1,cream);dot(13,11,2,2,cream)
    for(const x of [12,18])dot(x,15,2,3,ink)
    dot(15,18,2,1,'#a35927');dot(11,18,2,1,'#fa875b');dot(19,18,2,1,'#fa875b')
    glint(8,6,gold);glint(25,25,gold)
  }
  function medal(){
    const [dark,ribbon,tint,low,rim,base,light]=medals[id]
    mirror(()=>{
      for(let j=0;j<13;j++){
        const x=4+Math.floor(j*.55)
        dot(x,1+j,10,1)
        if(j>0){dot(x+1,1+j,8,1,dark);dot(x+2,1+j,6,1,ribbon);dot(x+3,1+j,2,1,tint)}
      }
    })
    bevel(11,9,10,5);bevel(12,10,8,3,low);dot(13,10,6,1,light)
    oval(6,11,20,20);oval(7,12,18,18,low);oval(7,12,18,16,base)
    oval(8,12,15,14,light);oval(9,14,14,14,rim);oval(10,15,12,11,base)
    if(id==='wood'){
      for(const [x,y,w] of [[11,18,4],[14,16,4],[12,23,7],[16,21,6],[15,25,3]])dot(x,y,w,1,rim)
      line(16,24,16,19,low,2)
      line(16,20,19,17,low,3);line(15,21,12,19,low,3)
      line(16,19,19,17,light);line(12,19,14,20,light)
    }else{
      const mark=[1,1,2,6,5,4,3,4,4,5]
      mirror(()=>{
        for(const lift of [1,0])for(const [j,w] of mark.entries()){
          const gap=Math.max(0,j-6)
          dot(16-w,16+j+lift,w-gap,1,lift?low:j<5?chalk:cream)
        }
      })
    }
    dot(9,15,2,1,chalk);dot(11,14,2,1,chalk)
    glint(23,14,cream);dot(23,12,1,1,light)
  }
  const draw={
    'stall-flowers':bouquet,'stall-coffee':latte,'stall-ice':ice,'stall-mail':mail,
    race,wing,medal,silver:medal,bronze:medal,wood:medal
  }
  draw[id]()
  return card
}
