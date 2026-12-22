import {canvas} from './world.js'
import {token} from './tokens.js'

const ink='#28354d',cream='#fff8de',pink='#ff8799',gold='#ffbc3c'
export function sticker(p){
  if(p.kind==='stall')return token(p.id)
  const c=canvas(26,24)
  const dot=(x,y,w,h,v=ink)=>{c.fillStyle=v;c.fillRect(x,y,w,h)}
  function bevel(x,y,w,h,v){
    dot(x+1,y,w-2,h,v);dot(x,y+1,w,h-2,v)
  }
  function heart(x,y,v){
    for(const [i,s] of [3,4,5,4,3,2,1].entries())dot(x-s,y+i,2*s,1,v)
    dot(x-4,y,2,1,v);dot(x+2,y,2,1,v);dot(x-1,y,2,1,cream)
  }
  const {coat,id,color}=p
  if(coat){
    const calico=coat==='calico',fur=calico?cream:color,dark=['tuxedo','black','gray'].includes(coat)
    for(const x of [4,15]){
      const b=calico?(x===4?'#39354a':'#eb993b'):fur
      for(let i=0;i<8;i++){
        const k=x===4?x:x+5-Math.min(i,5)
        dot(k,2+i,Math.min(i+2,7),1)
        if(i>0)dot(k+1,2+i,Math.min(i,5),1,b)
      }
      dot(x===4?5:19,5,2,4,pink)
    }
    bevel(3,7,20,14,ink);bevel(2,10,22,9,ink)
    bevel(4,8,18,12,fur);bevel(3,10,20,8,fur)
    if(calico){bevel(4,8,7,5,'#39354a');bevel(16,8,6,7,'#eb993b')}
    if(['tuxedo','gingerwhite'].includes(coat))bevel(11,10,4,6,cream)
    if(coat!=='black')bevel(7,15,12,5,cream)
    if(!calico&&coat!=='tuxedo')for(const x of [9,12,15])dot(x,8,2,x===12?3:2,dark?ink:coat==='white'?'#e3d9cb':'#c16b40')
    for(const x of [7,16]){
      dot(x,12,3,3,id==='cat-sugar'?(x===7?'#349ede':gold):dark?'#ffe674':ink)
      dot(x+1,13,1,2);dot(x,12,1,1,'#fff');dot(x-1,16,3,1,pink)
    }
    for(const x of [0,21]){dot(x,15,5,1);dot(x+1,18,3,1)}
    dot(12,15,2,1,'#dd6570');dot(12,16,2,1)
    dot(10,17,2,1);dot(14,17,2,1)
    dot(9,20,8,2,'#d74150');bevel(11,20,4,4,gold)
  }else if(p.kind==='flower'){
    dot(12,10,2,13,'#285942')
    for(let k=0;k<5;k++){
      dot(6+k,16+k,3,2,'#47935e');dot(14+k,19-k,3,2,'#39865a');dot(15+k,18-k,2,1,'#8cbd4d')
    }
    const n=id==='flower-rape'||id==='flower-violet'?4:id==='flower-camellia'?8:5
    if(id==='flower-tulip'){
      bevel(6,3,14,12,ink);bevel(7,4,12,10,color)
      for(const x of [7,11,15]){dot(x,2,3,3,color);dot(x+1,4,1,5,'#ffbf55')}
    }else{
      for(const rim of [1,0])for(let i=0;i<n;i++){
        const x=9+Math.round(5*Math.sin(i*Math.PI*2/n)),y=5-Math.round(4*Math.cos(i*Math.PI*2/n))
        bevel(x-rim,y-rim,8+2*rim,7+2*rim,rim?ink:color)
        if(!rim)dot(x+2,y+1,2,1,cream)
      }
      bevel(10,6,6,6,'#aa5337');bevel(11,7,4,4,gold);dot(12,7,2,2,cream)
    }
  }else if(p.kind==='bus'){
    bevel(2,3,22,17,ink);bevel(3,4,20,14,cream)
    dot(3,12,20,4,color);dot(4,17,4,5);dot(18,17,4,5)
    for(const x of [4,10,16]){dot(x,6,5,6);dot(x+1,7,4,4,'#7dcdef');dot(x+1,7,2,2,'#efffff')}
    dot(5,14,2,2,gold);dot(19,14,2,2,gold)
  }else{
    bevel(2,1,22,22,ink);bevel(3,2,20,20,'#354576')
    for(const [x,y] of [[7,6],[18,9],[9,16]]){dot(x-2,y,5,1,cream);dot(x,y-2,1,5,cream)}
    if(id==='night-rose')heart(13,8,pink)
    else if(id==='night-tent'){
      for(let i=0;i<11;i++){dot(12-i,9+i,i*2+1,1,i%2?'#ffbc70':gold);if(i>4)dot(17-i,i+9,(i-4)*2,1,'#934953')}
    }else if(id==='night-hill'){
      for(let i=0;i<9;i++){
        dot(12-i,12+i,2*i+1,1,'#428777')
        dot(16-i,14+i,i+1,1,'#6db35a')
      }
      dot(11,12,3,1,'#8dd7ae')
      dot(12,3,1,7,gold);dot(9,6,7,1,gold);dot(11,5,3,3,cream)
    }else if(id==='night-swing'){
      dot(5,5,16,2,'#e79665');dot(8,7,1,10,cream);dot(17,7,1,10,cream);dot(7,17,12,2,'#fca682')
    }else{
      for(let i=0;i<4;i++){c.save();c.translate(13,12);c.rotate(i*Math.PI/2);dot(0,-8,5,7,[pink,gold,'#8cdecc','#a586f1'][i]);c.restore()}
      bevel(11,10,4,4,cream)
    }
  }
  return c.canvas
}
